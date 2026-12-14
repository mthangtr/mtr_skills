import { createRequire } from 'node:module'
import { root } from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const { chromium } = createRequire(root + 'package.json')('playwright-core')
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const path = resolve(process.argv[2])
  const program = JSON.parse(fs.readFileSync(path + '/program.json'))
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(pathToFileURL(path + '/index.html').href)
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 920 })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('a,video')].flatMap((el) =>
      el.href ? [el.href] : [el.poster, el.src],
    ),
  )
  for (const url of links) assert(fs.existsSync(new URL(url)), url)
  await page.setViewportSize({
    width: 1440,
    height: await page.evaluate(() => document.documentElement.scrollHeight),
  })
  await page.screenshot({ path: path + '/room.png' })
  const videos = page.locator('video')
  assert.equal(await videos.count(), program.length)
  for (let i = 0; i < program.length; i++) {
    await videos.nth(i).evaluate(async (v) => {
      v.muted = true
      await v.play()
    })
    assert.equal(
      await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused).length),
      1,
    )
  }
  const jumps = await page.evaluate(async () => {
    const buttons = [...document.querySelectorAll('button[data-time]')]
    for (const btn of buttons) {
      const v = btn.closest('article').querySelector('video')
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('seek timeout')), 4000)
        v.onseeked = () => {
          clearTimeout(timer)
          resolve()
        }
        btn.click()
      })
      if (Math.abs(v.currentTime - Number(btn.dataset.time)) > 0.05) throw Error('bad timestamp')
    }
    return buttons.length
  })
  if (jumps) console.log(jumps, 'script jumps OK')
  assert.deepEqual(errors, [])
  console.log(program.length, 'films, mobile + desktop, posters, links, exclusive playback OK')
} finally {
  await browser.close()
}
