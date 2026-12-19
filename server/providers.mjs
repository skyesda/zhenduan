// Vendor-neutral provider layer. Every third-party service is reached through
// an explicit, validated configuration; no call site hardcodes a vendor.
export const presets = [
  {
    id: 'deepseek',
    label: 'DeepSeek',
    protocol: 'openai',
    baseUrl: 'https://api.deepseek.com',
    models: ['deepseek-flash', 'deepseek-v4-pro'],
  },
  {
    id: 'openai',
    label: 'OpenAI',
    protocol: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4.1-mini', 'gpt-4.1', 'gpt-4o-mini'],
  },
  {
    id: 'azure',
    label: 'Azure OpenAI',
    protocol: 'azure',
    baseUrl: '',
    models: [],
    note: '填写资源终结点，模型位置填部署名',
  },
  {
    id: 'qwen',
    label: '通义千问',
    protocol: 'openai',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: ['qwen-plus', 'qwen-max', 'qwen-turbo'],
  },
  {
    id: 'moonshot',
    label: 'Moonshot',
    protocol: 'openai',
    baseUrl: 'https://api.moonshot.cn/v1',
    models: ['moonshot-v1-32k', 'moonshot-v1-8k'],
  },
  {
    id: 'zhipu',
    label: '智谱 GLM',
    protocol: 'openai',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    models: ['glm-4-plus', 'glm-4-air'],
  },
  {
    id: 'siliconflow',
    label: '硅基流动',
    protocol: 'openai',
    baseUrl: 'https://api.siliconflow.cn/v1',
    models: ['deepseek-ai/DeepSeek-V3', 'Qwen/Qwen2.5-72B-Instruct'],
  },
  {
    id: 'anthropic',
    label: 'Anthropic',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    models: ['claude-sonnet-4-5', 'claude-haiku-4-5'],
  },
  {
    id: 'ollama',
    label: 'Ollama 本地',
    protocol: 'openai',
    baseUrl: 'http://127.0.0.1:11434/v1',
    models: ['qwen2.5:7b', 'qwen2.5:14b'],
    keyOptional: true,
    local: true,
  },
  {
    id: 'custom',
    label: '自定义兼容接口',
    protocol: 'openai',
    baseUrl: '',
    models: [],
    note: '任意 OpenAI 兼容的对话补全地址',
  },
]
const localHost = /^(?:localhost|127\.0\.0\.1|\[::1\]|::1)$/i
const blockedHost = /^(?:169\.254\.169\.254|metadata\.google\.internal|metadata\.azure\.com)$/i

export function validateDraft(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('配置内容不完整')
  const preset = presets.find((p) => p.id === input.preset)
  if (!preset) throw new Error('请选择服务商')
  const label = String(input.label ?? preset.label).trim()
  if (!label || label.length > 30) throw new Error('名称需为 1 到 30 个字符')
  let baseUrl = String(input.baseUrl ?? preset.baseUrl)
    .trim()
    .replace(/\/+$/, '')
  baseUrl = baseUrl.replace(/\/chat\/completions$/i, '')
  if (!/^https?:\/\/\S+$/i.test(baseUrl)) throw new Error('接口地址需以 http:// 或 https:// 开头')
  let url
  try {
    url = new URL(baseUrl)
  } catch {
    throw new Error('接口地址格式不正确')
  }
  if (url.username || url.password) throw new Error('接口地址不能包含账号密码')
  if (url.search) throw new Error('接口地址不要包含查询参数')
  if (blockedHost.test(url.hostname)) throw new Error('该地址不允许使用')
  if (url.protocol !== 'https:' && !localHost.test(url.hostname)) throw new Error('非本机地址必须使用 https')
  const model = String(input.model ?? preset.models[0] ?? '').trim()
  if (!/^[A-Za-z0-9._:/-]{1,80}$/.test(model)) throw new Error('模型名只能包含字母、数字和 . _ : / -')
  const keyOptional = Boolean(preset.keyOptional)
  let key = input.key
  if (key !== undefined && key !== null) {
    key = String(key).trim()
    const invalid = [...key].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127)
    if (key.length > 200 || invalid) throw new Error('密钥格式不正确')
  } else key = undefined
  if (!key && !keyOptional && !input.id) throw new Error('请填写 API 密钥')
  const timeoutMs = Number(input.timeoutMs ?? 45000)
  if (!Number.isInteger(timeoutMs) || timeoutMs < 5000 || timeoutMs > 90000)
    throw new Error('超时需为 5000 到 90000 毫秒')
  const maxTokens = Number(input.maxTokens ?? 3600)
  if (!Number.isInteger(maxTokens) || maxTokens < 256 || maxTokens > 8000)
    throw new Error('输出上限需为 256 到 8000')
  return {
    presetId: preset.id,
    protocol: preset.protocol,
    label,
    baseUrl,
    model,
    key,
    keyOptional,
    timeoutMs,
    maxTokens,
    apiVersion: preset.protocol === 'azure' ? String(input.apiVersion || '2024-10-21') : undefined,
  }
}
export function extractJson(text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('FORMAT:EMPTY')
  let body = text.trim()
  const fence = body.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) body = fence[1].trim()
  const start = body.indexOf('{')
  if (start < 0) throw new Error('FORMAT:JSON')
  let depth = 0,
    inString = false,
    escaped = false
  for (let i = start; i < body.length; i++) {
    const ch = body[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) {
        try {
          return JSON.parse(body.slice(start, i + 1))
        } catch {
          throw new Error('FORMAT:JSON')
        }
      }
    }
  }
  throw new Error('FORMAT:JSON')
}
function target(config) {
  if (config.protocol === 'azure')
    return (
      config.baseUrl +
      '/openai/deployments/' +
      encodeURIComponent(config.model) +
      '/chat/completions?api-version=' +
      encodeURIComponent(config.apiVersion || '2024-10-21')
    )
  if (config.protocol === 'anthropic') return config.baseUrl + '/v1/messages'
  return config.baseUrl + '/chat/completions'
}
function headers(config) {
  if (config.protocol === 'azure') return { 'api-key': config.key, 'Content-Type': 'application/json' }
  if (config.protocol === 'anthropic')
    return { 'x-api-key': config.key, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' }
  const out = { 'Content-Type': 'application/json' }
  if (config.key) out.Authorization = 'Bearer ' + config.key
  return out
}
// DeepSeek's reasoning models spend the output budget on hidden reasoning and
// return empty content unless thinking is turned off. This task only needs
// structured extraction, so thinking is disabled for DeepSeek endpoints.
function deepseekHost(config) {
  try {
    return (
      config.protocol !== 'azure' &&
      config.protocol !== 'anthropic' &&
      /(^|\.)deepseek\.com$/i.test(new URL(config.baseUrl).hostname)
    )
  } catch {
    return false
  }
}
function payload(config, messages, maxTokens, json, thinkOff) {
  if (config.protocol === 'anthropic') {
    const system = messages
      .filter((m) => m.role === 'system')
      .map((m) => m.content)
      .join('\n')
    return {
      model: config.model,
      max_tokens: maxTokens,
      temperature: 0.2,
      system: json ? system + '\n只输出一个 JSON 对象，不要代码块或解释。' : system,
      messages: messages.filter((m) => m.role !== 'system'),
    }
  }
  const body = { model: config.model, temperature: 0.2, max_tokens: maxTokens, messages }
  if (json) body.response_format = { type: 'json_object' }
  if (thinkOff) body.thinking = { type: 'disabled' }
  return body
}
function usageOf(json) {
  const input = json?.usage?.prompt_tokens ?? json?.usage?.input_tokens ?? 0
  const output = json?.usage?.completion_tokens ?? json?.usage?.output_tokens ?? 0
  return { in: Number(input) || 0, out: Number(output) || 0 }
}
export async function chat(config, messages, options = {}) {
  const timeout = options.timeoutMs ?? config.timeoutMs ?? 45000
  const maxTokens = options.maxTokens ?? config.maxTokens ?? 3600
  const signal = options.signal
    ? AbortSignal.any([options.signal, AbortSignal.timeout(timeout)])
    : AbortSignal.timeout(timeout)
  const send = (flags) =>
    fetch(target(config), {
      method: 'POST',
      redirect: 'error',
      headers: headers(config),
      body: JSON.stringify(payload(config, messages, maxTokens, flags.json, flags.think)),
      signal,
    })
  const flags = { json: true, think: deepseekHost(config) }
  let response = await send(flags)
  let text = await response.text()
  // Some OpenAI-compatible gateways reject response_format or the thinking
  // switch; drop the rejected field once and rely on the prompt contract
  // plus the parser.
  if (response.status === 400 && flags.think && /think|reason/i.test(text)) {
    flags.think = false
    response = await send(flags)
    text = await response.text()
  }
  if (response.status === 400 && /response_format|json/i.test(text)) {
    flags.json = false
    response = await send(flags)
    text = await response.text()
  }
  if (!response.ok) {
    let detail = ''
    try {
      const body = JSON.parse(text)
      detail = String(body?.error?.message || body?.message || '').slice(0, 140)
    } catch {
      // Non-JSON error page.
    }
    throw new Error('HTTP_' + response.status + (detail ? ':' + detail : ''))
  }
  let json
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error('FORMAT:JSON')
  }
  let content
  let finishReason
  if (config.protocol === 'anthropic') {
    content = (json.content || [])
      .filter((part) => part?.type === 'text')
      .map((part) => part.text)
      .join('')
    finishReason = json.stop_reason === 'max_tokens' ? 'length' : json.stop_reason
  } else {
    content = json.choices?.[0]?.message?.content
    finishReason = json.choices?.[0]?.finish_reason
  }
  if (Array.isArray(content))
    content = content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('')
  if (typeof content !== 'string' || !content.trim()) throw new Error('EMPTY')
  return { text: content, finishReason, usage: usageOf(json) }
}
export async function probe(config) {
  const started = Date.now()
  const out = await chat(
    config,
    [
      { role: 'system', content: '你是连通性检测器。只输出 JSON，不要解释。' },
      { role: 'user', content: '返回 {"ok":true}' },
    ],
    { maxTokens: 64, timeoutMs: Math.min(config.timeoutMs || 45000, 15000) },
  )
  if (extractJson(out.text)?.ok !== true) throw new Error('FORMAT:PROBE')
  return { latencyMs: Date.now() - started, model: config.model }
}
