import { execFile } from 'node:child_process'
import { port } from './config.mjs'
import { setTimeout as wait } from 'node:timers/promises'
const url = 'http://127.0.0.1:' + port + '/'
async function ready() {
  try {
    const r = await fetch(url + 'api/status', { signal: AbortSignal.timeout(900) })
    const status = await r.json()
    return r.ok && typeof status.configured === 'boolean' && typeof status.model === 'string'
  } catch {
    return false
  }
}
if (!(await ready())) {
  await import('./index.mjs')
  if (process.exitCode) process.exit(process.exitCode)
  for (let i = 0; i < 25 && !(await ready()); i++) await wait(200)
  if (!(await ready())) throw new Error('服务启动失败，请检查本机端口。')
}
if (process.platform === 'win32' && process.env.NO_OPEN !== '1') execFile('explorer.exe', [url], () => {})
