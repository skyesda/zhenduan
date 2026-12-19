import test from 'node:test'
import http from 'node:http'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Hermetic runtime state: no developer key, no saved provider, isolated data dir.
process.env.SAIG31_DATA_DIR = mkdtempSync(join(tmpdir(), 'saig31-http-'))
delete process.env.DEEPSEEK_API_KEY
delete process.env.DEEPSEEK_MODEL
delete process.env.SAIG31_MASTER_KEY
const { listen } = await import('../server/http.mjs')
const { examples } = await import('../src/interview.mjs')

test('本机服务能独立启动，拒绝无效输入，返回完整的八轮诊断', async (t) => {
  const server = await listen()
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  const url = 'http://127.0.0.1:' + server.address().port
  const status = await (await fetch(url + '/api/status')).json()
  assert.equal(typeof status.configured, 'boolean')
  assert.equal(status.configured, false)
  for (const key of ['model', 'provider', 'providerLabel', 'source', 'breaker']) assert.ok(key in status)
  const submit = (answers) =>
    fetch(url + '/api/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offline: true, answers }),
    })
  assert.equal((await submit([])).status, 400)
  const result = await submit(examples[0].answers)
  assert.match(result.headers.get('content-type'), /ndjson/)
  const events = (await result.text()).trim().split('\n').map(JSON.parse)
  assert.equal(events.at(-1).result.mode, 'local')
  assert.equal(events.at(-1).result.plans.length, 3)
})

test('模型配置接口完成校验、加密保存、启用、连通测试与删除', async (t) => {
  const server = await listen()
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  const base = 'http://127.0.0.1:' + server.address().port
  const post = async (path, body) => {
    const response = await fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    return { status: response.status, body: await response.json() }
  }
  const empty = await (await fetch(base + '/api/providers')).json()
  assert.equal(empty.active, null)
  assert.deepEqual(empty.items, [])
  assert.ok(empty.presets.length >= 8)
  assert.equal(empty.environment.configured, false)

  const rejected = await post('/api/providers/save', {
    preset: 'custom',
    label: '错误地址',
    baseUrl: 'ftp://example.com',
    model: 'x',
    key: 'sk-test-abcd1234',
  })
  assert.equal(rejected.status, 400)
  assert.match(rejected.body.error, /http/)
  const noKey = await post('/api/providers/save', {
    preset: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4.1-mini',
  })
  assert.equal(noKey.status, 400)
  assert.match(noKey.body.error, /密钥/)

  // Use an address that is guaranteed to be closed for the connectivity check.
  const probeServer = await listen()
  const deadPort = probeServer.address().port
  probeServer.close()
  probeServer.closeAllConnections()
  const saved = await post('/api/providers/save', {
    preset: 'custom',
    label: '本机网关',
    baseUrl: 'http://127.0.0.1:' + deadPort + '/v1',
    model: 'gateway-model',
    key: 'sk-test-abcd1234',
  })
  assert.equal(saved.status, 200)
  assert.equal(saved.body.item.maskedKey, '••••1234')
  assert.ok(!JSON.stringify(saved.body).includes('sk-test-abcd1234'))

  const listed = await (await fetch(base + '/api/providers')).json()
  assert.equal(listed.active, 'custom')
  assert.equal(listed.items.length, 1)
  assert.equal(listed.items[0].hasKey, true)

  const status = await (await fetch(base + '/api/status')).json()
  assert.equal(status.configured, true)
  assert.equal(status.provider, 'custom')
  assert.equal(status.model, 'gateway-model')
  assert.equal(status.source, 'store')

  const failed = await post('/api/providers/test', { id: 'custom' })
  assert.equal(failed.status, 200)
  assert.equal(failed.body.ok, false)
  assert.ok(failed.body.error)

  assert.equal((await post('/api/providers/activate', { id: 'missing' })).status, 400)
  const removed = await post('/api/providers/delete', { id: 'custom' })
  assert.equal(removed.status, 200)
  assert.equal(removed.body.active, null)
  assert.equal((await (await fetch(base + '/api/status')).json()).configured, false)

  const audit = await (await fetch(base + '/api/audit')).json()
  assert.ok(Array.isArray(audit.items))
})

test('反向代理场景仅放行显式配置的 Host，并校验来源与 Host 一致', async (t) => {
  const previous = process.env.SAIG31_ALLOWED_HOSTS
  process.env.SAIG31_ALLOWED_HOSTS = 'demo.example:8131, demo.example'
  t.after(() => {
    if (previous === undefined) delete process.env.SAIG31_ALLOWED_HOSTS
    else process.env.SAIG31_ALLOWED_HOSTS = previous
  })
  const server = await listen()
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  const port = server.address().port
  const request = (headers) =>
    new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port, path: '/api/status', headers }, (res) => {
        res.resume()
        res.on('end', () => resolve(res.statusCode))
      })
      req.on('error', reject)
      req.end()
    })
  assert.equal(await request({ Host: 'demo.example:8131' }), 200)
  assert.equal(await request({ Host: 'demo.example' }), 200)
  assert.equal(await request({ Host: 'evil.example' }), 403)
  const post = (origin) =>
    new Promise((resolve, reject) => {
      const req = http.request(
        {
          host: '127.0.0.1',
          port,
          path: '/api/providers/activate',
          method: 'POST',
          headers: {
            Host: 'demo.example:8131',
            'Content-Type': 'application/json',
            ...(origin ? { Origin: origin } : {}),
          },
        },
        (res) => {
          res.resume()
          res.on('end', () => resolve(res.statusCode))
        },
      )
      req.on('error', reject)
      req.end('{}')
    })
  assert.equal(await post('http://demo.example:8131'), 400)
  assert.equal(await post('https://demo.example:8131'), 400)
  assert.equal(await post('http://evil.example'), 403)
})

test('配置接口拒绝跨站来源和非 JSON 请求', async (t) => {
  const server = await listen()
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  const base = 'http://127.0.0.1:' + server.address().port
  const cross = await fetch(base + '/api/providers/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://evil.example' },
    body: JSON.stringify({ preset: 'custom' }),
  })
  assert.equal(cross.status, 403)
  const form = await fetch(base + '/api/providers/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'preset=custom',
  })
  assert.equal(form.status, 403)
})
