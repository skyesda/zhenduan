import { openBrowser } from '../server/browser.mjs'
import { port } from '../server/config.mjs'
import { mkdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { examples } from '../src/interview.mjs'
const reportTabs = [
  '诊断总览',
  '全链路场景',
  '智能体方案',
  '转型路线图',
  '工期与报价',
  '价值测算',
  '访谈记录',
]
const browser = await openBrowser()
const base = process.env.UI_TEST_URL || 'http://127.0.0.1:' + port
const live = process.argv.includes('--live')
await mkdir('output/playwright', { recursive: true })
const capture = async (page, label) =>
  page.screenshot({ path: 'output/playwright/' + label + '.png', fullPage: true, animations: 'disabled' })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 890 }, colorScheme: 'light' })
  page.on('pageerror', (err) => errors.push(err.message))
  const btn = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => btn(name).click()
  const theme = async (mode) => {
    await page.locator('html[data-theme="' + mode + '"]').waitFor()
    assert.equal(await page.locator('html').evaluate((el) => el.style.colorScheme), mode)
  }
  const status = page.waitForResponse('**/api/status')
  await page.goto(base)
  const { configured } = await (await status).json()
  await btn('生产制造').waitFor()
  await theme('light')
  await capture(page, '01_诊断工作台')
  await page.emulateMedia({ colorScheme: 'dark' })
  await theme('dark')
  await capture(page, 'dark-home')
  await click('使用指南')
  await page.getByRole('dialog', { name: '使用指南' }).waitFor()
  await capture(page, 'dark-dialog')
  await page.keyboard.press('Escape')
  await click('切换到浅色模式')
  await theme('light')
  await click('模型配置')
  const settings = page.getByRole('dialog', { name: '模型配置' })
  await settings.waitFor()
  await settings.getByRole('button', { name: 'Ollama 本地', exact: true }).waitFor()
  await settings.getByRole('textbox', { name: '接口地址' }).waitFor()
  await capture(page, 'model-config')
  await page.keyboard.press('Escape')
  await settings.waitFor({ state: 'detached' })
  const start = Date.now()
  await click('生产制造')
  await click('51–200 人')
  await click('询价与报价慢')
  await page.reload()
  await theme('light')
  assert.equal(await page.getByRole('textbox', { name: '输入回答' }).inputValue(), '')
  await page.emulateMedia({ colorScheme: 'light' })
  await click('切换到深色模式')
  await theme('dark')
  const answer = async (text) => {
    await page.getByRole('textbox', { name: '输入回答' }).fill(text)
    await click('发送')
  }
  await answer(examples[0].answers[3])
  await answer(examples[0].answers[4])
  await capture(page, '02_访谈与画像')
  await click('仅限企业内网')
  await click('3–5 万元')
  await click('版本冲突退回')
  await page.getByPlaceholder('选填', { exact: false }).fill('澄川精密制造（演示）')
  await page.locator('.answers button').last().click()
  await page.getByRole('textbox', { name: '修改回答' }).fill(examples[0].answers[7])
  await click('保存修改')
  await capture(page, 'review')
  if (!live && configured) await page.getByRole('checkbox').check()
  if (!configured) await page.getByText(/当前使用本地规则初筛/).waitFor()
  const response = page.waitForResponse('**/api/diagnose')
  await click('生成诊断报告')
  const eventStream = (await (await response).text()).trim().split('\n').map(JSON.parse)
  const r = eventStream.at(-1).result
  console.log(
    'Interview + result',
    Date.now() - start,
    'ms',
    r.mode,
    r.reason || '',
    r.plans.map((p) => p.title),
  )
  if (live) assert.notEqual(r.mode, 'local')
  else assert.equal(r.mode, 'local')
  await theme('dark')
  await click('智能体方案')
  for (let i = 0; i < 3; i++) await page.locator('.chooser button').nth(i).click()
  await click('工期与报价')
  await page.getByText('全部串行实施合计').waitFor()
  for (const label of ['下载网页版', '下载 PDF']) {
    const pending = page.waitForEvent('download', { timeout: 75000 })
    await click(label)
    const download = await pending
    const bytes = await readFile(await download.path())
    if (label === '下载 PDF') assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
    else assert.match(bytes.toString(), /name="color-scheme" content="light"/)
    assert.ok(bytes.length > 5000)
    console.log(label, bytes.length)
  }
  await click('报告中心')
  await page.getByRole('textbox', { name: '搜索企业、行业或方案' }).fill('不会命中的内容')
  await click('清空搜索')
  await click('查看诊断报告')
  await click('访谈记录')
  await click('修改回答并重新诊断')
  await click('重新开始')
  await page.getByRole('dialog').getByRole('button', { name: '重新开始' }).click()
  await click('报告中心')
  await page.getByTitle('删除报告').click()
  await click('删除')
  await page.getByText('暂时没有诊断报告').waitFor()
  await click('样例报告')
  await page.locator('.libCard .see').first().click()
  await capture(page, '03_诊断总览')
  await click('智能体方案')
  await page.locator('.chooser button').first().click()
  await click('切换到浅色模式')
  await theme('light')
  await capture(page, '04_实施与验收')
  await click('工期与报价')
  await capture(page, '05_工期与报价')
  await click('全链路场景')
  await page.getByText('四域全链路场景地图').waitFor()
  await capture(page, '06_全链路场景')
  await click('转型路线图')
  await page.getByText('三阶段转型路线图').waitFor()
  await capture(page, '07_转型路线图')
  await click('价值测算')
  await page.getByText('投入产出测算沙盘').waitFor()
  await capture(page, '08_价值测算')
  await click('方案价值')
  await page.getByText('让企业 AI 转型方案可诊断、可复算、可落地').waitFor()
  await capture(page, '09_方案价值')
  await click('样例报告')
  await page.locator('.libCard .see').first().click()
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await click('切换到深色模式')
    await theme(mode)
    for (const width of [320, 360, 390, 768, 1024, 1366]) {
      await page.setViewportSize({ width, height: 820 })
      const fit = async (label) => {
        const overflow = await page.evaluate(() => {
          const doc = globalThis.document
          return [
            doc.documentElement,
            ...doc.querySelectorAll(
              '.topWrap,.chatHeader,.priceTable,.tabBar,.tools,.thread,.chooser button',
            ),
          ]
            .filter((el) => el.scrollWidth > el.clientWidth + 1)
            .map((el) => [el.className, el.scrollWidth, el.clientWidth])
        })
        assert.deepEqual(overflow, [], [width, mode, label].join(' '))
      }
      for (const label of reportTabs) {
        await click(label)
        await fit(label)
        if (width === 390 && label === '工期与报价') await capture(page, mode + '-mobile-price')
        if (width === 390 && label === '全链路场景') await capture(page, mode + '-mobile-chain')
        if (width === 390 && label === '价值测算') await capture(page, mode + '-mobile-value')
      }
      await click('方案价值')
      await fit('方案价值')
      if (width === 390) await capture(page, mode + '-mobile-plan')
      await click('诊断工作台')
      await fit('工作台')
      if (width === 390) await capture(page, mode + '-mobile')
      await page.locator('.sample').first().click()
    }
  }
  await page.reload()
  await theme('dark')
  const isolated = await browser.newPage({ colorScheme: 'light' })
  await isolated.addInitScript(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      get() {
        throw new Error('Storage denied')
      },
    })
  })
  await isolated.goto(base)
  await isolated.getByRole('button', { name: '切换到深色模式' }).click()
  await isolated.locator('html[data-theme="dark"]').waitFor()
  await isolated.close()
  assert.deepEqual(errors, [])
  console.log('UI, downloads, storage, two themes × 6 widths OK')
} finally {
  await browser.close()
}
