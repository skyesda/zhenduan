import assert from 'node:assert/strict'
import { dirname, join } from 'node:path'
import { readFile, readdir, writeFile, mkdir, rename } from 'node:fs/promises'
import { zipSync } from 'fflate'
import { editions } from './archives.mjs'

assert.ok(process.platform === 'win32' && process.arch === 'x64', '免安装版需在 Windows x64 构建')
const base = dirname(process.execPath)
await mkdir('release', { recursive: true })
const read = async (path) => {
  const data = await readFile(path)
  if (/\.(?:txt|js|mjs|json|jsx|md|html|css|cmd|example)$/i.test(path)) {
    assert.doesNotMatch(data.toString('utf8'), /\bsk-[a-zA-Z0-9_-]{20,}/, '发现未脱敏密钥，已停止打包')
  }
  return data
}
async function folder(root, filter = () => true) {
  const entries = {}
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = dir + '/' + entry.name
      if (entry.isDirectory()) await walk(file)
      else if (entry.isFile() && filter(file)) {
        assert.ok(!entry.name.startsWith('.env') && !/\.(?:log|bak|tmp|map|zip)$/.test(file), file)
        entries[file] = await read(file)
      }
    }
  }
  await walk(root)
  return entries
}
async function list(names) {
  const entries = {}
  for (const path of names) entries[path] = await read(path)
  return entries
}
function textFile(bytes) {
  return Buffer.from(bytes.toString('utf8').replace(/\r?\n/g, '\r\n'))
}
async function pack(edition, files) {
  const entries = {}
  for (const [name, value] of Object.entries(files)) {
    const level = /\.(?:pdf|png)$/.test(name) ? 0 : 6
    entries[edition.dir + '/' + name] = [value, { level }]
  }
  const bytes = zipSync(entries)
  const stage = edition.file + '.tmp'
  await writeFile(stage, bytes)
  await rename(stage, edition.file)
  console.log(edition.file, Object.keys(entries).length, 'files', bytes.length, 'bytes')
}

const app = {
  ...(await folder('server', (f) => f.endsWith('.mjs'))),
  ...(await folder('dist', (f) => /\.(?:js|json|css|html|svg)$/.test(f))),
  ...(await folder('node_modules/playwright-core')),
  ...(await list([
    '.env.example',
    'THIRD_PARTY_NOTICES.txt',
    'src/print.mjs',
    'src/interview.mjs',
    'src/format.mjs',
    'src/feasibility.mjs',
    'src/insight.mjs',
    'src/evidence.mjs',
  ])),
}
const materials = await folder('交付材料', (f) => /\.(?:pdf|png)$/.test(f))
const count = (pattern) => Object.keys(materials).filter((path) => pattern.test(path)).length
assert.equal(count(/\/关键截图\/.*\.png$/), 5)
assert.equal(count(/\/样例报告\/.*\.pdf$/), 3)
assert.equal(Object.keys(materials).length, 9)
assert.ok(materials['交付材料/一页说明.pdf'])
const launch = textFile(await read('双击启动.cmd'))
const source = {
  ...app,
  ...materials,
  ...(await folder('src', (f) => /\.(?:jsx|css|mjs)$/.test(f))),
  ...(await folder('public', (f) => /\.(?:js|svg|json)$/.test(f))),
  ...(await folder('tests', (f) => /\.(?:mjs|html)$/.test(f))),
  ...(await folder('scripts', (f) => f.endsWith('.mjs'))),
  ...(await list([
    '.editorconfig',
    '.gitignore',
    '.prettierignore',
    '.prettierrc.json',
    'README.md',
    'eslint.config.mjs',
    'package.json',
    'package-lock.json',
    'index.html',
    'docs/使用说明.txt',
  ])),
  '双击启动.cmd': launch,
}
const desktop = {
  '双击启动.cmd': launch,
  '使用说明.txt': textFile(source['docs/使用说明.txt']),
  'app/runtime/node.exe': await read(process.execPath),
  'app/runtime/LICENSE': await read(join(base, 'LICENSE')),
}
for (const [file, value] of Object.entries(app)) desktop['app/' + file] = value
await pack(editions.source, source)
await pack(editions.desktop, desktop)
