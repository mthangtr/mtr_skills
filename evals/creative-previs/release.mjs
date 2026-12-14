// Assemble the two already verified review directories into an offline screening room.
import fs from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { root, hash } from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
const out = resolve(process.argv[2])
const read = (f) => JSON.parse(fs.readFileSync(f))
const items = [
  {
    id: 'kieu-cuoi',
    title: 'Kiểu cuối',
    type: 'Phim kể chuyện',
    poster: 'S10-71',
    copy: 'Hà còn một kiểu phim để chụp cho em gái. An muốn chị bước vào bức ảnh.',
    focus: 'Khi nghe câu hỏi về bố, Hà đã quyết định điều gì?',
    cues: ['line7', 'press', 'flash'],
  },
  {
    id: 'redline',
    title: 'Một tiếng bật',
    type: 'Red Bull · Quảng cáo sản phẩm',
    poster: 'S41-10',
    copy: 'Từ khoen lon đến bánh xe. Tiếng mở nắp nối vào cú xuất phát trên đường đua.',
    focus: 'Khi đổi góc liên tiếp, bạn có theo được chiếc xe nào vượt lên?',
    cues: ['open', 'chase', 'pass', 'finish', 'hero'],
  },
]
for (const m of items) {
  const folder = out + '/' + m.id + '/'
  const manifest = read(folder + 'manifest.json'),
    timeline = read(folder + 'timeline.json')
  assert.equal(hash(fs.readFileSync(folder + 'master.mp4')), manifest.files['master.mp4'])
  assert.equal(manifest.seekChecks, timeline.starts.length)
  assert(fs.existsSync(folder + m.poster + '.jpg'))
  m.duration = manifest.master.seconds
  m.count = timeline.starts.length
  m.points = m.cues.map((k) => ({ time: timeline.events[k] / timeline.fps, label: timeline.markers[k] }))
}
const cards = items
  .map(
    (m, i) => `<article>
<header><span>0${i + 1}　 /　 ${m.type}</span><span>${m.duration}s　•　${m.count} shot</span></header>
<video controls playsinline preload="metadata" src="${m.id}/master.mp4" poster="${m.id}/${m.poster}.jpg"></video>
<h2>${m.title}</h2><p>${m.copy}</p>
<nav>${m.points.map(({ time, label }) => `<button data-time="${time}">▶　${label}</button>`).join('')}</nav>
<p class="question">${m.focus}</p>
<footer><a class="main" href="${m.id}/index.html">Duyệt từng shot　↗</a><a href="${m.id}/master.mp4" download="${m.id}.mp4">MP4 ↓</a><a href="${m.id}/preview.html">Three.js</a><a href="${m.id}/film.json">Nguồn</a></footer>
</article>`,
  )
  .join('')
fs.writeFileSync(
  out + '/index.html',
  `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phòng duyệt · Creative Previs</title><style>
*{box-sizing:border-box}body{margin:0;background:#101213;color:#f3eee4;font:16px/1.55 -apple-system,BlinkMacSystemFont,Arial,sans-serif}main{max-width:1680px;margin:auto;padding:5vh 5vw 4vh}header,nav,footer{display:flex;align-items:center;flex-wrap:wrap;gap:12px}header{justify-content:space-between;font:12px/1.4 monospace;color:#edc482;letter-spacing:.055em;text-transform:uppercase}h1,h2{font:normal clamp(34px,4vw,72px)/1.12 Georgia,serif;letter-spacing:-.035em;margin:18px 0 32px}h2{font-size:clamp(30px,3vw,54px);margin:19px 0 8px}section{display:grid;grid-template-columns:1fr 1fr;gap:4vw}article{display:flex;flex-direction:column;border-top:1px solid #51493e;padding:21px 0 32px}video{width:100%;aspect-ratio:2;display:block;background:black;margin-top:14px}button{cursor:pointer;color:#f5d8a3;background:#292927;font:inherit;font-size:14px;border:0;border-radius:6px;padding:7px 10px}button:hover,.main:hover{background:#fff;color:#191811}nav{margin:18px 0 8px;gap:8px}a{color:#f0ce98;font-size:14px;text-underline-offset:4px}p{margin:0;color:#ccc9c2}footer{margin-top:auto;gap:20px}.main{background:#edc482;color:#191811;font-weight:600;text-decoration:none;padding:10px 14px;border-radius:6px}.question{color:#fff;margin:11px 0 23px}aside{border-top:1px solid #51493e;padding-top:18px;color:#aaa;font-size:14px}@media(max-width:850px){section{display:block}h1{margin-bottom:20px}header{font-size:11px}}
</style><main><header>CREATIVE PREVIS　/　V2 <span>THREE.JS　·　24 FPS</span></header><h1>Phòng duyệt phim</h1><section>${cards}</section>
<aside>Hai bản dựng thử có tiếng. Khẩu hình ước lượng theo âm lượng. Đường đua và xe hư cấu. Concept Red Bull độc lập. Bản Three.js và clip rời chỉ có hình.</aside>
</main><script>
for(const el of document.querySelectorAll('article')){
 const player=el.querySelector('video')
 player.onplay=()=>document.querySelectorAll('video').forEach(v=>{if(v!==player)v.pause()})
 for(const b of el.querySelectorAll('button'))b.onclick=()=>{player.currentTime=+b.dataset.time;player.play()}
}
</script></html>`,
)
const browser = await createRequire(root + 'package.json')('playwright-core').chromium.launch({
  channel: 'chrome',
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.goto(pathToFileURL(out + '/index.html').href)
  await page.screenshot({ path: out + '/preview.png' })
  for (const a of await page.locator('a').all())
    assert(fs.existsSync(resolve(out, await a.getAttribute('href'))))
  for (const button of await page.locator('button').all()) {
    await button.click()
    await page.waitForFunction(() => [...document.querySelectorAll('video')].every((v) => !v.seeking))
    const error = await button.evaluate((b) => {
      const v = b.closest('article').querySelector('video')
      v.pause()
      return Math.abs(v.currentTime - Number(b.dataset.time))
    })
    assert(error < 0.25)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  console.log('OK gallery and markers')
} finally {
  await browser.close()
}
