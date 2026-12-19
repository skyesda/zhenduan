import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { dataDir, key as envKey, model as envModel } from './config.mjs'
import { presets, validateDraft } from './providers.mjs'
import { mask, seal, unseal } from './secrets.mjs'

// Provider configurations live in a separate user-scoped file. Keys are sealed
// before writing and are never serialized back to the browser.
const file = join(dataDir, 'providers.json')
let cache = null
const empty = () => ({ version: 1, active: null, items: [] })
const validItem = (item) =>
  item &&
  typeof item.id === 'string' &&
  presets.some((p) => p.id === item.preset) &&
  typeof item.baseUrl === 'string' &&
  typeof item.model === 'string' &&
  typeof item.label === 'string'
export async function readStore() {
  if (cache) return cache
  try {
    const raw = JSON.parse(await readFile(file, 'utf8'))
    const items = Array.isArray(raw?.items) ? raw.items.filter(validItem) : []
    cache = {
      version: 1,
      active: items.some((item) => item.id === raw.active) ? raw.active : null,
      items: items.map((item) => ({
        ...item,
        keyOptional: Boolean(item.keyOptional),
        timeoutMs: Number(item.timeoutMs) || 45000,
        maxTokens: Number(item.maxTokens) || 3600,
      })),
    }
  } catch {
    cache = empty()
  }
  return cache
}
async function persist(next) {
  await mkdir(dataDir, { recursive: true })
  const stage = file + '.tmp'
  await writeFile(stage, JSON.stringify(next, null, 2), { mode: 0o600 })
  await rename(stage, file)
  cache = next
}
function plainKey(item) {
  try {
    return unseal(item.key)
  } catch {
    return ''
  }
}
function publicView(item) {
  const key = plainKey(item)
  return {
    id: item.id,
    preset: item.preset,
    label: item.label,
    baseUrl: item.baseUrl,
    model: item.model,
    timeoutMs: item.timeoutMs,
    maxTokens: item.maxTokens,
    maskedKey: key ? mask(key) : '',
    hasKey: Boolean(key) || Boolean(item.keyOptional),
    updatedAt: item.updatedAt || null,
    verified: item.verified || null,
  }
}
export async function listProviders() {
  const store = await readStore()
  return { active: store.active, items: store.items.map(publicView) }
}
export async function saveProvider(input) {
  const draft = validateDraft(input)
  const store = await readStore()
  const editing = input.id ? store.items.find((item) => item.id === input.id) : null
  if (input.id && !editing) throw new Error('配置不存在')
  const incoming = draft.key === undefined || draft.key === '' ? null : draft.key
  const key = incoming ?? (editing ? plainKey(editing) : '')
  if (!key && !draft.keyOptional) throw new Error('请填写 API 密钥')
  let id = editing?.id || draft.presetId
  if (!editing && store.items.some((item) => item.id === id)) {
    let suffix = 2
    while (store.items.some((item) => item.id === draft.presetId + '-' + suffix)) suffix++
    id = draft.presetId + '-' + suffix
  }
  const item = {
    id,
    preset: draft.presetId,
    protocol: draft.protocol,
    label: draft.label,
    baseUrl: draft.baseUrl,
    model: draft.model,
    timeoutMs: draft.timeoutMs,
    maxTokens: draft.maxTokens,
    keyOptional: draft.keyOptional,
    apiVersion: draft.apiVersion,
    key: seal(key),
    updatedAt: new Date().toISOString(),
    verified: editing?.verified || null,
  }
  const items = editing
    ? store.items.map((entry) => (entry.id === id ? item : entry))
    : [...store.items, item]
  await persist({ version: 1, active: input.activate === false ? store.active : id, items })
  return publicView(item)
}
export async function activateProvider(id) {
  const store = await readStore()
  if (!store.items.some((item) => item.id === id)) throw new Error('配置不存在')
  await persist({ ...store, active: id })
  return { active: id }
}
export async function removeProvider(id) {
  const store = await readStore()
  const items = store.items.filter((item) => item.id !== id)
  if (items.length === store.items.length) throw new Error('配置不存在')
  await persist({ ...store, items, active: store.active === id ? null : store.active })
  return { active: store.active === id ? null : store.active }
}
export async function markVerified(id, detail) {
  const store = await readStore()
  const items = store.items.map((item) =>
    item.id === id ? { ...item, verified: { at: new Date().toISOString(), ...detail } } : item,
  )
  await persist({ ...store, items })
}
function runtime(item) {
  return {
    id: item.id,
    label: item.label,
    protocol: item.protocol || presets.find((p) => p.id === item.preset)?.protocol || 'openai',
    baseUrl: item.baseUrl,
    model: item.model,
    key: plainKey(item),
    keyOptional: Boolean(item.keyOptional),
    timeoutMs: item.timeoutMs,
    maxTokens: item.maxTokens,
    apiVersion: item.apiVersion,
    source: 'store',
  }
}
export async function configFor(id) {
  const store = await readStore()
  const item = store.items.find((entry) => entry.id === id)
  return item ? runtime(item) : null
}
export async function resolve() {
  const store = await readStore()
  const active = store.items.find((item) => item.id === store.active)
  if (active) {
    const config = runtime(active)
    if (config.key || config.keyOptional) return config
    return null
  }
  if (!envKey) return null
  return {
    id: 'env-deepseek',
    label: 'DeepSeek（环境变量）',
    protocol: 'openai',
    baseUrl: 'https://api.deepseek.com',
    model: envModel,
    key: envKey,
    keyOptional: false,
    timeoutMs: 45000,
    maxTokens: 3600,
    source: 'env',
  }
}
export function environment() {
  return { configured: Boolean(envKey), model: envModel }
}
export function resetCache() {
  cache = null
}
