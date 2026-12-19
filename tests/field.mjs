// Standalone, out-of-sample, live browser acceptance run. Uses the configured model.
import { openBrowser } from '../server/browser.mjs'
import { port } from '../server/config.mjs'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const name = '栖桥联合办公（虚构）'
const answers = [
  '共享办公空间运营，两个园区提供会议室预订服务',
  '26 人，前台轮班，运营主管确认预订',
  '最急的是查出会议室撞单，两个园区有同名会议室，改期和取消后容易误判。',
  '前台每天从企业微信手抄约 40 条申请。按园区和房间查表，已确认的时段不能重叠，首尾相接可以。改期要排除原单，取消单不占用，最后主管确认。',
  '只提供每日脱敏的预订表 CSV 快照，字段有订单号、园区、会议室、日期、开始、结束、状态。另有手工复制的申请文本。没有人员信息、历史版本或实时接口。',
  '内网有可用的本地模型。只读导入，禁止写回、自动发消息或代客户确认。只可交前台复核。',
  '首个试点最多 1.2 万元',
  '10 个工作日内试用。回放 30 条，覆盖跨园区同名、相邻时段、取消和改期。真冲突需列出对方订单号，缺少园区须退回，不许默认补齐。',
]
const label = process.argv[2] || 'after'
assert.match(label, /^[a-z0-9-]+$/)
const dir = 'output/field/' + label
await mkdir(dir, { recursive: true })
const browser = await openBrowser()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const shot = (tag) => page.screenshot({ path: dir + '/' + tag + '.png', fullPage: true })
  const click = (label) => page.getByRole('button', { name: label, exact: true }).click()
  const t = Date.now()
  await page.goto('http://127.0.0.1:' + port + '/')
  const questions = []
  for (let i = 0; i < answers.length; i++) {
    questions.push(await page.locator('.current .bubble strong').innerText())
    await page.getByRole('textbox', { name: '输入回答' }).fill(answers[i])
    await click('发送')
    if (i === 3) await page.reload()
  }
  await page.getByPlaceholder('选填', { exact: false }).fill(name)
  await shot('01')
  const response = page.waitForResponse('**/api/diagnose', { timeout: 160000 })
  await click('生成诊断报告')
  const events = (await (await response).text()).trim().split('\n').map(JSON.parse)
  const r = events.at(-1).result
  await page.locator('.report .summary').waitFor({ timeout: 10000 })
  const reportMs = Date.now() - t
  const stages = events.slice(0, -1).map((e) => e.stage)
  console.log({ mode: r.mode, reason: r.reason, stages, questions, reportMs, analysisMs: r.ms })
  console.log(r.summary, r.cause, r.gap)
  for (const p of r.plans) console.log(p.title, p.reason, p.detail, p.estimate.cost, p.estimate.duration)
  await shot('02')
  await click('智能体方案')
  for (let i = 0; i < 3; i++) {
    await page.locator('.chooser button').nth(i).click()
    assert.ok((await page.locator('.detail').innerText()).includes(r.plans[i].detail.accept))
    await shot('03-' + i)
  }
  await click('工期与报价')
  for (let i = 0; i < 3; i++) await page.locator('tbody tr button').nth(i).click()
  await shot('04')
  for (const [button, ext] of [
    ['下载 PDF', 'pdf'],
    ['下载网页版', 'html'],
  ]) {
    const pending = page.waitForEvent('download', { timeout: 60000 })
    await click(button)
    const file = await pending
    await file.saveAs(dir + '/report.' + ext)
    const bytes = await readFile(dir + '/report.' + ext)
    if (ext === 'pdf') assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
    else for (const p of r.plans) assert.ok(bytes.toString().includes(p.title))
  }
  const downloadsMs = Date.now() - t
  await page.reload()
  await click('报告中心')
  await click('查看诊断报告')
  await click('访谈记录')
  const records = await page.locator('.detail dd').allTextContents()
  const meta = { questions, stages, reportMs, downloadsMs, records, errors, result: r }
  await writeFile(dir + '/evidence.json', JSON.stringify(meta, null, 2))
  console.log('Both files saved after', downloadsMs, 'ms. History restored, errors:', errors)
  assert.deepEqual(errors, [])
  assert.equal(questions.length, 8)
  assert.equal(r.plans.length, 3)
  assert.ok(reportMs < 1200000)
  assert.notEqual(r.mode, 'local')
  assert.deepEqual(stages, ['analysis', 'ranking', 'workflow', 'check'])
  assert.equal(r.plans[0].slot, 'core')
  assert.match(r.plans[0].title, /冲突|撞单|重叠|时段核查/)
  assert.equal(r.limit, 12000)
  assert.deepEqual(r.plans[0].estimate.cost, [11000, 16500])
  assert.deepEqual(r.plans[0].estimate.duration, [13, 15])
  const saved = await readFile(dir + '/report.html', 'utf8')
  for (const term of ['5,000', '7,500', '6–7', '快照后的变更', '先做离线回放'])
    assert.ok(saved.includes(term), term)
  assert.deepEqual(records, answers)
} finally {
  await browser.close()
}
