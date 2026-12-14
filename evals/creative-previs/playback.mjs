// Exercise a locally rendered review package, including real time MP4 playback.
import { createRequire } from 'node:module'
import { root } from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
import { read } from '../../plugins/mtr/skills/creative-previs/scripts/render.mjs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const { chromium } = createRequire(root + 'package.json')('playwright-core')
const folder = resolve(process.argv[2])
const p = read(folder + '/project.json')
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
})
try {
  const page = await browser.newPage()
  await page.goto(pathToFileURL(folder + '/index.html').href)
  assert.equal(await page.locator('button[data-frame]').count(), p.shots.length)
  assert.equal(await page.locator('textarea').count(), p.assets.filter((a) => a.prompt).length)
  await page.locator('button[data-frame]').last().click()
  const { starts } = read(folder + '/manifest.json')
  assert.ok(
    Math.abs((await page.locator('video').evaluate((v) => v.currentTime)) - starts.at(-1) / p.fps) < 0.05,
  )
  // Exclude frames discarded by the intentional seek test.
  await page.reload()
  const quality = await page.evaluate(async () => {
    const v = document.querySelector('video')
    v.muted = true
    v.playbackRate = 1
    await v.play()
    await new Promise((ok, no) => {
      v.onended = ok
      v.onerror = no
      setTimeout(() => no(Error('playback timeout')), v.duration * 1300 + 5000)
    })
    const q = v.getVideoPlaybackQuality()
    return { duration: v.duration, frames: q.totalVideoFrames, dropped: q.droppedVideoFrames }
  })
  assert.ok(Math.abs(quality.duration * p.fps - p.total) < 0.5)
  console.log(quality)
  await page.goto(pathToFileURL(folder + '/preview.html').href)
  await page.locator('input[aria-label="Frame"]').fill(String(p.total - 1))
  assert.ok((await page.locator('output').innerText()).includes(p.shots.at(-1).id))
  const file = folder + '/animatic.mp4'
  const raw = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', file, '-vf', 'scale=72:128,format=gray', '-f', 'rawvideo', '-'],
    { maxBuffer: 100e6 },
  )
  const pixels = 72 * 128
  assert.equal(raw.length, p.total * pixels)
  const deltas = []
  for (let f = 1; f < p.total; f++) {
    let sum = 0
    for (let i = f * pixels; i < (f + 1) * pixels; i++) sum += Math.abs(raw[i] - raw[i - pixels])
    deltas.push([f, +(sum / pixels).toFixed(3)])
  }
  console.log('Motion by shot (start, end exclusive, max mean luminance delta, seam delta)')
  for (const [i, f] of starts.entries()) {
    const end = starts[i + 1] || p.total
    const local = deltas.filter(([n]) => n > f && n < end).map((v) => v[1])
    console.log(f, end, Math.max(...local), deltas[f - 1]?.[1] || 0)
  }
} finally {
  await browser.close()
}
