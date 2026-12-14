import { createRequire } from 'node:module'
import { root } from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const { chromium } = createRequire(root + 'package.json')('playwright-core')
const b = await chromium.launch({ channel: 'chrome' })
try {
  await Promise.all(
    process.argv.slice(2).map(async (name) => {
      const page = await b.newPage({ viewport: { width: 1440, height: 860 } })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      const path = resolve(name)
      await page.goto(pathToFileURL(path + '/index.html').href)
      await page.waitForFunction(() => document.querySelector('video').readyState >= 1)
      const { fps, total } = JSON.parse(fs.readFileSync(path + '/project.json'))
      const count = await page.evaluate(async (fps) => {
        const v = document.querySelector('video'),
          a = [...document.querySelectorAll('[data-frame],[data-seek]')]
        if ([...document.images].some((i) => !i.naturalWidth)) throw Error('image failed')
        for (const btn of a) {
          await new Promise((r, reject) => {
            const timer = setTimeout(() => reject(Error('seek timeout')), 5000)
            v.onseeked = () => {
              clearTimeout(timer)
              r()
            }
            btn.click()
          })
          if (Math.abs(v.currentTime * fps - Number(btn.dataset.frame ?? btn.dataset.seek)) > 0.08)
            throw Error('bad seek')
        }
        return a.length
      }, fps)
      console.log(name, 'seek', count)
      await page.reload()
      await page.screenshot({ path: path + '-review.png' })
      const quality = await page.evaluate(async () => {
        const v = document.querySelector('video')
        v.muted = true
        await v.play()
        await new Promise((r, j) => {
          v.onended = r
          v.onerror = j
          setTimeout(() => j(Error('timeout')), v.duration * 1500 + 5000)
        })
        const q = v.getVideoPlaybackQuality()
        return { frames: q.totalVideoFrames, dropped: q.droppedVideoFrames, seconds: v.duration }
      })
      console.log(name, quality)
      assert(Math.abs(quality.seconds - total / fps) < 1 / fps)
      assert.equal(quality.frames, total)
      assert.deepEqual(errors, [])
    }),
  )
} finally {
  await b.close()
}
