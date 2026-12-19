import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { dirname, join, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { unzipSync } from 'fflate'
import { editions } from './archives.mjs'

const execute = promisify(execFile)

// Run the extracted application in a separate process with no user configuration.
// A second launch on the same port exercises the real .cmd entry point.
async function smoke() {
  const { listen } = await import('./server/http.mjs')
  const { default: assert } = await import('node:assert/strict')
  const server = await listen()
  try {
    const port = server.address().port
    const url = 'http://127.0.0.1:' + port
    const status = await (await fetch(url + '/api/status')).json()
    assert.equal(status.configured, false)
    const html = await (await fetch(url)).text()
    assert.match(html, /theme\.js/)
    for (const [, path] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
      assert.equal((await fetch(url + path)).status, 200, path)
    }
    const samples = await (await fetch(url + '/samples.json')).json()
    assert.equal(samples.length, 3)
    const post = (path, data) =>
      fetch(url + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
    const ndjson = await (await post('/api/diagnose', { answers: samples[0].answers, offline: true })).text()
    const report = JSON.parse(ndjson.trim().split('\n').at(-1)).result
    assert.equal(report.mode, 'local')
    assert.equal(report.plans.length, 3)
    const pdf = await post('/api/pdf', report)
    assert.equal(pdf.status, 200)
    const bytes = Buffer.from(await pdf.arrayBuffer())
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
    console.log('PDF bytes', bytes.length)
    if (process.platform === 'win32') {
      // Do not block the event loop serving /api/status during the launcher check.
      const { spawn } = await import('node:child_process')
      const { once } = await import('node:events')
      const proc = spawn(process.env.ComSpec, ['/d', '/c', '双击启动.cmd'], {
        cwd: process.env.EDITION_ROOT,
        windowsHide: true,
        timeout: 20000,
        env: { ...process.env, PORT: String(port), NO_OPEN: '1' },
        stdio: ['ignore', 'inherit', 'inherit'],
      })
      assert.equal((await once(proc, 'exit'))[0], 0)
    }
  } finally {
    server.close()
    server.closeAllConnections()
  }
}

for (const edition of Object.values(editions)) {
  const desktop = edition === editions.desktop
  const temp = await mkdtemp(join(tmpdir(), 'zx-verify-'))
  try {
    const base = join(temp, edition.dir)
    const app = desktop ? join(base, 'app') : base
    const files = unzipSync(await readFile(edition.file))
    for (const [name, bytes] of Object.entries(files)) {
      const path = resolve(temp, name)
      assert.ok(path.startsWith(base + sep))
      assert.doesNotMatch(name, /\/(?:\.env\.local|deepseek\.env|tmp|output|\.git)(?:\/|$)/)
      if (desktop) assert.doesNotMatch(name, /\/(?:tests|交付材料|scripts)\//)
      await mkdir(dirname(path), { recursive: true })
      await writeFile(path, bytes)
    }
    const node = desktop ? join(app, 'runtime', 'node.exe') : process.execPath
    const env = { ...process.env, LOCALAPPDATA: temp, EDITION_ROOT: base, DEEPSEEK_API_KEY: '', NO_OPEN: '1' }
    if (desktop) {
      for (const key of Object.keys(env)) if (key.toLowerCase() === 'path') delete env[key]
      env.PATH = join(process.env.SystemRoot, 'System32')
    }
    const options = { env, cwd: app, windowsHide: true, timeout: 100000 }
    if (!desktop) await execute(node, ['--test', 'tests/*.test.mjs'], options)
    const { stdout } = await execute(
      node,
      ['--input-type=module', '-e', 'await (' + smoke.toString() + ')()'],
      options,
    )
    console.log(edition.file, 'OK', stdout.trim())
  } finally {
    await rm(temp, { recursive: true, force: true, maxRetries: 4 })
  }
}
