import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'
export const root = dirname(dirname(fileURLToPath(import.meta.url)))
// Runtime state (encrypted provider keys, audit ledger) stays outside the app
// directory so the delivery package never carries credentials.
export const dataDir =
  process.env.SAIG31_DATA_DIR || join(process.env.LOCALAPPDATA || join(homedir(), '.config'), 'SAIG31')
for (const f of [join(root, '.env.local'), join(dataDir, 'deepseek.env')]) {
  if (existsSync(f)) process.loadEnvFile(f)
}
// deepseek-flash is the default model of the official DeepSeek account. The
// provider layer turns off hidden thinking so reasoning models answer inside
// the output budget instead of returning empty content.
export const model = process.env.DEEPSEEK_MODEL || 'deepseek-flash'
export const key = process.env.DEEPSEEK_API_KEY
export const port = Number(process.env.PORT || 3131)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT 必须是 1 到 65535 之间的整数')
