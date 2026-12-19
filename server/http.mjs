import http from 'node:http'
import { once } from 'node:events'
import { join, resolve as locate, sep, extname } from 'node:path'
import { readFile } from 'node:fs/promises'
import { root } from './config.mjs'
import { diagnose, validateInput, validateReport } from './engine.mjs'
import { reportPdf } from './browser.mjs'
import { presets, probe, validateDraft } from './providers.mjs'
import {
  activateProvider,
  configFor,
  environment,
  listProviders,
  markVerified,
  removeProvider,
  resolve as activeProvider,
  saveProvider,
} from './store.mjs'
import { breakerState } from './runtime/guard.mjs'
import { recent } from './runtime/audit.mjs'

const dist = join(root, 'dist')
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
}
async function parse(req) {
  const chunks = []
  let bytes = 0
  for await (const c of req) {
    bytes += c.length
    if (bytes > 100000) throw new Error('INPUT')
    chunks.push(c)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
async function providerState() {
  const list = await listProviders()
  const active = await activeProvider()
  return {
    ...list,
    current: active
      ? { id: active.id, label: active.label, model: active.model, source: active.source }
      : null,
    environment: environment(),
    breaker: breakerState(active?.id),
    presets: presets.map((preset) => ({
      id: preset.id,
      label: preset.label,
      protocol: preset.protocol,
      baseUrl: preset.baseUrl,
      models: preset.models,
      note: preset.note || '',
      keyOptional: Boolean(preset.keyOptional),
      local: Boolean(preset.local),
    })),
  }
}
function describe(error) {
  const message = String(error?.message || '')
  if (error?.name === 'TimeoutError') return '连接超时，请检查网络或接口地址'
  const status = message.match(/^HTTP_(\d{3})/)?.[1]
  if (status)
    return (
      {
        401: '密钥无效或已过期',
        402: '账户余额不足',
        403: '密钥无权访问该模型',
        404: '接口地址或模型不存在',
        429: '请求过于频繁，请稍后再试',
      }[status] ||
      (status.startsWith('5') ? '服务端暂时不可用（' + status + '）' : '接口拒绝了请求（' + status + '）')
    )
  if (message.startsWith('FORMAT')) return '返回内容不是约定的 JSON，请更换模型后重试'
  return '无法连接该地址，请检查地址与网络'
}
async function testProvider(payload) {
  let config
  if (!payload.preset) {
    // Testing a saved entry without editing: reuse its sealed key.
    if (!payload.id) throw new Error('请选择服务商')
    config = await configFor(payload.id)
    if (!config) throw new Error('配置不存在')
  } else {
    const draft = validateDraft({ ...payload, key: payload.key || undefined })
    config = { ...draft, id: payload.id || 'probe', key: draft.key || '' }
    if (!config.key && payload.id) {
      const stored = await configFor(payload.id)
      if (stored)
        config = { ...stored, ...draft, key: stored.key, apiVersion: draft.apiVersion || stored.apiVersion }
    }
    if (!config.key && !config.keyOptional) throw new Error('请填写 API 密钥')
  }
  try {
    const result = await probe(config)
    if (payload.id) await markVerified(payload.id, { latencyMs: result.latencyMs })
    return { ok: true, ...result }
  } catch (error) {
    return { ok: false, error: describe(error) }
  }
}
export async function listen(port = 0) {
  let active = 0
  // Extra Host values accepted behind a reverse proxy (comma-separated). Unset
  // keeps the server loopback-only.
  const extraHosts = new Set(
    String(process.env.SAIG31_ALLOWED_HOSTS || '')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
  )
  const app = http.createServer(async (req, res) => {
    const reply = (code, body, type = 'application/json; charset=utf-8') => {
      res.writeHead(code, { 'Content-Type': type })
      res.end(Buffer.isBuffer(body) ? body : JSON.stringify(body))
    }
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    )
    const host = req.headers.host
    const boundPort = req.socket.localPort
    if (!['127.0.0.1:' + boundPort, 'localhost:' + boundPort].includes(host) && !extraHosts.has(host))
      return reply(403, {})
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://' + host).pathname)
      if (req.method === 'GET') {
        if (path === '/api/status') {
          const provider = await activeProvider()
          return reply(200, {
            configured: Boolean(provider),
            model: provider?.model || '',
            provider: provider?.id || null,
            providerLabel: provider?.label || null,
            source: provider?.source || null,
            breaker: breakerState(provider?.id),
          })
        }
        if (path === '/api/providers') return reply(200, await providerState())
        if (path === '/api/audit') return reply(200, { items: recent(20) })
        const file = locate(dist, '.' + (path === '/' ? '/index.html' : path))
        const type = mime[extname(file)]
        if (!file.startsWith(dist + sep) || !type) return reply(404, {})
        const content = await readFile(file).catch(() => null)
        return content ? reply(200, content, type) : reply(404, {})
      }
      let originHost = host
      if (req.headers.origin) {
        try {
          const origin = new URL(req.headers.origin)
          originHost = origin.protocol === 'http:' || origin.protocol === 'https:' ? origin.host : ''
        } catch {
          originHost = ''
        }
      }
      if (
        req.method !== 'POST' ||
        originHost !== host ||
        !req.headers['content-type']?.startsWith('application/json')
      )
        return reply(403, {})
      if (active >= 4) return reply(429, {})
      const data = await parse(req)
      if (active >= 4) return reply(429, {})
      active++
      try {
        if (path.startsWith('/api/providers/')) {
          const action = path.slice('/api/providers/'.length)
          try {
            if (action === 'save') return reply(200, { item: await saveProvider(data) })
            if (action === 'activate') return reply(200, await activateProvider(String(data.id || '')))
            if (action === 'delete') return reply(200, await removeProvider(String(data.id || '')))
            if (action === 'test') return reply(200, await testProvider(data))
          } catch (error) {
            return reply(400, { error: error.message || '配置未通过校验' })
          }
          return reply(404, {})
        }
        if (path === '/api/pdf') {
          validateReport(data)
          const pdf = await reportPdf(data)
          res.setHeader('Content-Disposition', 'attachment; filename="AI-report.pdf"')
          return reply(200, pdf, 'application/pdf')
        }
        if (path !== '/api/diagnose') return reply(404, {})
        validateInput(data)
        const controller = new AbortController()
        res.once('close', () => controller.abort())
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8' })
        const send = (msg) => res.write(JSON.stringify(msg) + '\n')
        const result = await diagnose(
          data,
          (stage) => send({ stage }),
          controller.signal,
          data.offline === true,
        )
        send({ result })
        res.end()
      } finally {
        active--
      }
    } catch (e) {
      if (res.headersSent || res.destroyed) return res.end()
      reply(e.message === 'INPUT' || e instanceof SyntaxError ? 400 : 500, { error: '请求未完成' })
    }
  })
  app.listen(port, '127.0.0.1')
  await once(app, 'listening')
  return app
}
