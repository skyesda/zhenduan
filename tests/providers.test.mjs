import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.SAIG31_DATA_DIR = mkdtempSync(join(tmpdir(), 'saig31-providers-'))
delete process.env.DEEPSEEK_API_KEY
delete process.env.SAIG31_MASTER_KEY
const { seal, unseal, mask } = await import('../server/secrets.mjs')
const { validateDraft, extractJson, chat, probe } = await import('../server/providers.mjs')
const store = await import('../server/store.mjs')

test('密钥以 AES-256-GCM 加密保存，篡改后无法解密', () => {
  const box = seal('sk-secret-123456')
  assert.equal(unseal(box), 'sk-secret-123456')
  assert.equal(box.ct.includes('secret'), false)
  assert.throws(() => unseal({ ...box, tag: box.tag.replace(/^./, (c) => (c === 'A' ? 'B' : 'A')) }))
  assert.equal(mask('sk-secret-123456'), '••••3456')
  assert.equal(mask('short'), '••••')
  assert.equal(typeof seal('').iv, 'string')
})

test('配置校验拦截不安全地址、缺失密钥和非法参数', () => {
  const base = {
    preset: 'custom',
    label: '网关',
    baseUrl: 'https://api.example.com/v1',
    model: 'm1',
    key: 'k',
  }
  assert.equal(validateDraft(base).baseUrl, 'https://api.example.com/v1')
  assert.equal(
    validateDraft({ ...base, baseUrl: 'https://api.example.com/v1/chat/completions' }).baseUrl,
    'https://api.example.com/v1',
  )
  for (const [patch, pattern] of [
    [{ baseUrl: 'ftp://api.example.com' }, /http/],
    [{ baseUrl: 'http://api.example.com' }, /https/],
    [{ baseUrl: 'https://user:pass@api.example.com' }, /账号密码/],
    [{ baseUrl: 'https://api.example.com?x=1' }, /查询参数/],
    [{ baseUrl: 'https://169.254.169.254' }, /不允许/],
    [{ model: '模型 名称' }, /模型名/],
    [{ key: 'k\nk' }, /密钥/],
    [{ timeoutMs: 1000 }, /超时/],
  ])
    assert.throws(() => validateDraft({ ...base, ...patch }), pattern, JSON.stringify(patch))
  assert.throws(() => validateDraft({ preset: 'nope' }), /服务商/)
  const local = validateDraft({ preset: 'ollama', baseUrl: 'http://127.0.0.1:11434/v1', model: 'qwen2.5:7b' })
  assert.equal(local.keyOptional, true)
})

test('解析模型输出时剥离代码块与前后说明，保留字符串中的花括号', () => {
  assert.deepEqual(extractJson('好的：\n```json\n{"a":1}\n```'), { a: 1 })
  assert.deepEqual(extractJson('前言 {"text":"} { 不是结构","b":[1,2]} 后记'), {
    text: '} { 不是结构',
    b: [1, 2],
  })
  assert.throws(() => extractJson('no json here'), /FORMAT:JSON/)
  assert.throws(() => extractJson(''), /FORMAT:EMPTY/)
})

test('OpenAI、Azure 与 Anthropic 分别使用正确的地址、鉴权头和请求体', async (t) => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, headers: options.headers, body: JSON.parse(options.body) })
    const ok = url.includes('/v1/messages')
      ? {
          content: [{ type: 'text', text: '{"ok":true}' }],
          stop_reason: 'end_turn',
          usage: { input_tokens: 2, output_tokens: 3 },
        }
      : {
          choices: [{ message: { content: '{"ok":true}' }, finish_reason: 'stop' }],
          usage: { prompt_tokens: 2, completion_tokens: 3 },
        }
    return new Response(JSON.stringify(ok), { status: 200 })
  })
  const messages = [
    { role: 'system', content: '只输出 JSON' },
    { role: 'user', content: 'hi' },
  ]
  const openai = validateDraft({
    preset: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4.1-mini',
    key: 'sk-a',
  })
  const out = await chat({ ...openai, id: 'o', key: 'sk-a' }, messages, {})
  assert.equal(out.finishReason, 'stop')
  assert.deepEqual(out.usage, { in: 2, out: 3 })
  assert.equal(calls[0].url, 'https://api.openai.com/v1/chat/completions')
  assert.equal(calls[0].headers.Authorization, 'Bearer sk-a')
  assert.equal(calls[0].body.response_format.type, 'json_object')

  const azure = validateDraft({
    preset: 'azure',
    baseUrl: 'https://demo.openai.azure.com',
    model: 'deploy-1',
    key: 'az-key',
    apiVersion: '2024-10-21',
  })
  await chat({ ...azure, id: 'a', key: 'az-key' }, messages, {})
  assert.equal(
    calls[1].url,
    'https://demo.openai.azure.com/openai/deployments/deploy-1/chat/completions?api-version=2024-10-21',
  )
  assert.equal(calls[1].headers['api-key'], 'az-key')
  assert.equal(calls[1].headers.Authorization, undefined)

  const anthropic = validateDraft({
    preset: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    model: 'claude-sonnet-4-5',
    key: 'an-key',
  })
  const claude = await chat({ ...anthropic, id: 'n', key: 'an-key' }, messages, {})
  assert.equal(calls[2].url, 'https://api.anthropic.com/v1/messages')
  assert.equal(calls[2].headers['x-api-key'], 'an-key')
  assert.equal(calls[2].body.system.includes('只输出 JSON'), true)
  assert.equal(calls[2].body.messages.length, 1)
  assert.equal(claude.finishReason, 'end_turn')
})

test('DeepSeek 地址关闭深度思考，其他兼容网关不受影响', async (t) => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) })
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), {
      status: 200,
    })
  })
  const messages = [{ role: 'user', content: 'hi' }]
  const deepseek = validateDraft({
    preset: 'deepseek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-v4-pro',
    key: 'sk-d',
  })
  assert.deepEqual(
    validateDraft({
      preset: 'deepseek',
      baseUrl: 'https://api.deepseek.com',
      model: 'deepseek-flash',
      key: 'k',
    }).model,
    'deepseek-flash',
  )
  await chat({ ...deepseek, id: 'd', key: 'sk-d' }, messages, {})
  assert.deepEqual(calls[0].body.thinking, { type: 'disabled' })
  const other = validateDraft({
    preset: 'custom',
    baseUrl: 'https://api.example.com/v1',
    model: 'm1',
    key: 'k',
  })
  await chat({ ...other, id: 'c', key: 'k' }, messages, {})
  assert.equal(calls[1].body.thinking, undefined)
})

test('网关拒绝深度思考参数时自动去掉并重试', async (t) => {
  let call = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    call++
    const body = JSON.parse(options.body)
    if (call === 1) {
      assert.deepEqual(body.thinking, { type: 'disabled' })
      return new Response('{"error":{"message":"unknown field thinking"}}', { status: 400 })
    }
    assert.equal(body.thinking, undefined)
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), {
      status: 200,
    })
  })
  const deepseek = validateDraft({
    preset: 'deepseek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-flash',
    key: 'sk-d',
  })
  const out = await chat({ ...deepseek, id: 'd', key: 'sk-d' }, [{ role: 'user', content: 'x' }], {})
  assert.equal(out.text, '{"ok":true}')
  assert.equal(call, 2)
})

test('网关不支持 JSON 模式时自动降级重试，错误码保留状态', async (t) => {
  let call = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    call++
    if (call === 1)
      return new Response('{"error":{"message":"response_format unsupported"}}', { status: 400 })
    const body = JSON.parse(options.body)
    assert.equal(body.response_format, undefined)
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), {
      status: 200,
    })
  })
  const config = validateDraft({
    preset: 'qwen',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    key: 'k',
  })
  await chat({ ...config, id: 'q', key: 'k' }, [{ role: 'user', content: 'x' }], {})
  assert.equal(call, 2)
  t.mock.restoreAll()
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response('{"error":{"message":"bad key"}}', { status: 401 }),
  )
  await assert.rejects(chat({ ...config, id: 'q', key: 'k' }, [{ role: 'user', content: 'x' }]), /HTTP_401/)
})

test('连通测试返回延迟，异常内容被判为失败', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), { status: 200 }),
  )
  const config = validateDraft({
    preset: 'deepseek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-flash',
    key: 'k',
  })
  const result = await probe({ ...config, id: 'd', key: 'k' })
  assert.equal(typeof result.latencyMs, 'number')

  t.mock.restoreAll()
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: '不是 JSON' } }] }), { status: 200 }),
  )
  await assert.rejects(probe({ ...config, id: 'd', key: 'k' }), /FORMAT/)
})

test('配置存储不会回传明文密钥，删除后回退到未配置', async () => {
  store.resetCache()
  const item = await store.saveProvider({
    preset: 'custom',
    label: '测试网关',
    baseUrl: 'https://api.example.com/v1',
    model: 'test-model',
    key: 'sk-plain-abcdef1234',
  })
  assert.equal(item.maskedKey, '••••1234')
  const listed = await store.listProviders()
  assert.equal(listed.active, item.id)
  assert.ok(!JSON.stringify(listed).includes('sk-plain-abcdef1234'))
  const raw = readFileSync(join(process.env.SAIG31_DATA_DIR, 'providers.json'), 'utf8')
  assert.ok(!raw.includes('sk-plain-abcdef1234'))
  const resolved = await store.resolve()
  assert.equal(resolved.key, 'sk-plain-abcdef1234')
  assert.equal(resolved.model, 'test-model')
  await store.removeProvider(item.id)
  assert.equal(await store.resolve(), null)
  assert.deepEqual(await store.listProviders(), { active: null, items: [] })
})
