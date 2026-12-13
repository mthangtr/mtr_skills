import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const { chromium } = createRequire(resolve('plugins/mtr/skills/creative-previs/package.json'))(
  'playwright-core',
)
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(pathToFileURL(resolve(process.argv[2], 'index.html')).href)
  const menu = page.locator('#menu button')
  assert.equal(await menu.count(), 5)
  for (const [width, height] of [
    [1366, 860],
    [390, 850],
  ]) {
    await page.setViewportSize({ width, height })
    for (const i of [0, 1, 2, 3, 4]) {
      await menu.nth(i).click()
      await page.waitForFunction(() => document.querySelector('video').readyState >= 3)
      const info = await page.evaluate(() => ({
        links: [...document.querySelectorAll('a')].map((a) => a.href),
        overflow: document.body.scrollWidth > innerWidth,
        category: document.querySelector('#type').innerText,
        duration: document.querySelector('video').duration,
      }))
      assert.equal(info.overflow, false)
      for (const u of info.links) assert.ok(fs.existsSync(new URL(u)))
      assert.equal(info.duration, [15, 8, 8, 8, 6][i])
      console.log(width, info.category, info.duration)
      if (i === 0 && process.argv[3])
        await page.screenshot({ path: resolve(process.argv[3], 'gallery-' + width + '.png') })
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
