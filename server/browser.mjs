import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { printReport } from '../src/print.mjs'
export async function openBrowser() {
  const executablePath = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((p) => p && existsSync(p))
  return chromium.launch({ executablePath, headless: true, timeout: 45000 })
}
export async function renderPdf(html) {
  const browser = await openBrowser()
  try {
    const page = await browser.newPage({ javaScriptEnabled: false })
    await page.route('**/*', (route) => route.abort())
    await page.setContent(html)
    await page.emulateMedia({ media: 'print' })
    // Maintain one sheet per section for longer business descriptions.
    for (let attempt = 0; attempt < 14; attempt++) {
      const fits = await page.evaluate(() => {
        let done = true
        for (const s of globalThis.document.querySelectorAll('section')) {
          const main = s.querySelector('main')
          if (main && s.getBoundingClientRect().height > 1120) {
            done = false
            main.style.zoom = String((Number(main.style.zoom) || 1) * 0.96)
          }
        }
        return done
      })
      if (fits) break
    }
    return await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true })
  } finally {
    await browser.close()
  }
}
export const reportPdf = (r) => renderPdf(printReport(r))
