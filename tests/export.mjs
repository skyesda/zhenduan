import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { renderPdf, reportPdf } from '../server/browser.mjs'
const reports = JSON.parse(await readFile('public/samples.json', 'utf8'))
const logo = await readFile('public/brand.svg', 'utf8')
const guide = (await readFile('tests/guide.html', 'utf8')).replace('LOGO_HERE', logo)
await mkdir('output/pdf', { recursive: true })
for (const [i, r] of reports.entries()) {
  const output = 'output/pdf/样例0' + (i + 1) + '_' + r.name + '.pdf'
  await writeFile(output, await reportPdf(r))
  console.log(output)
}
await writeFile('output/pdf/一页说明.pdf', await renderPdf(guide))
await mkdir('交付材料/关键截图', { recursive: true })
await mkdir('交付材料/样例报告', { recursive: true })
await copyFile('output/pdf/一页说明.pdf', '交付材料/一页说明.pdf')
for (const [i, report] of reports.entries()) {
  const file = '样例0' + (i + 1) + '_' + report.name + '.pdf'
  await copyFile('output/pdf/' + file, '交付材料/样例报告/' + file)
}
for (const file of ['01_诊断工作台', '02_访谈与画像', '03_诊断总览', '04_实施与验收', '05_工期与报价']) {
  await copyFile('output/playwright/' + file + '.png', '交付材料/关键截图/' + file + '.png')
}
