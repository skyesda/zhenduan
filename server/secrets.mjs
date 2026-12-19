import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { dataDir } from './config.mjs'

// AES-256-GCM at rest. The master key lives outside the app folder and is
// never returned by any API; deployments may inject SAIG31_MASTER_KEY instead.
const file = join(dataDir, 'master.key')
let cached
function master() {
  if (cached) return cached
  const injected = process.env.SAIG31_MASTER_KEY
  if (injected) {
    const bytes = /^[0-9a-f]{64}$/i.test(injected)
      ? Buffer.from(injected, 'hex')
      : Buffer.from(injected, 'base64')
    if (bytes.length !== 32) throw new Error('MASTER_KEY')
    return (cached = bytes)
  }
  mkdirSync(dataDir, { recursive: true })
  if (existsSync(file)) {
    const bytes = Buffer.from(readFileSync(file, 'utf8').trim(), 'hex')
    if (bytes.length !== 32) throw new Error('MASTER_KEY')
    return (cached = bytes)
  }
  const bytes = randomBytes(32)
  writeFileSync(file, bytes.toString('hex'), { mode: 0o600 })
  try {
    chmodSync(file, 0o600)
  } catch {
    // Windows ACLs cannot be tightened through chmod; the file stays user-scoped.
  }
  return (cached = bytes)
}
export function seal(text) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', master(), iv)
  const body = Buffer.concat([cipher.update(String(text), 'utf8'), cipher.final()])
  return {
    v: 1,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ct: body.toString('base64'),
  }
}
export function unseal(box) {
  if (!box || box.v !== 1) throw new Error('SEALED')
  const decipher = createDecipheriv('aes-256-gcm', master(), Buffer.from(box.iv, 'base64'))
  decipher.setAuthTag(Buffer.from(box.tag, 'base64'))
  return Buffer.concat([decipher.update(Buffer.from(box.ct, 'base64')), decipher.final()]).toString('utf8')
}
export const mask = (text) => (!text ? '' : text.length <= 8 ? '••••' : '••••' + text.slice(-4))
