// Build a portable screening room from finished, verified production folders.
import fs from 'node:fs'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'
import { inspect } from '../../plugins/mtr/skills/creative-previs/scripts/inspect.mjs'
import { hash } from '../../plugins/mtr/skills/creative-previs/scripts/contract.mjs'
const dir = resolve(process.argv[2])
const items = JSON.parse(fs.readFileSync(join(dir, 'program.json')))
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const digests = new Set()
const reports = {}
const cards = items.map(({ name, genre, poster }, index) => {
  assert(/^[a-z][a-z0-9_-]*$/.test(name))
  const base = join(dir, name, 'out')
  const read = (file) => JSON.parse(fs.readFileSync(join(base, file + '.json')))
  const p = read('project'),
    manifest = read('manifest')
  const digest = hash(fs.readFileSync(join(base, 'master.mp4')))
  assert.equal(digest, manifest.files['master.mp4'])
  assert(!digests.has(digest), 'Repeated master')
  digests.add(digest)
  const board = name + '-' + digest.slice(0, 12) + '.jpg'
  const path = join(dir, board)
  const data = inspect(base, fs.existsSync(path) ? undefined : path)
  assert(data.seconds >= 45 && data.seconds <= 90)
  assert(data.audio && Number.isFinite(Number(data.audio.integratedLUFS)))
  assert.equal(manifest.seekChecks, p.shots.length)
  reports[name] = { title: p.title, digest, ...data }
  const shot = p.shots[poster]
  const image = shot.id + '-' + Math.floor(shot.frames / 2) + '.jpg'
  assert(fs.existsSync(join(base, image)))
  console.log(p.title, data.seconds, p.shots.length, data.audio)
  return `<article>
  <div><b>0${index + 1}　/　${esc(genre)}</b><span>${data.seconds} s　·　${p.shots.length} shot</span></div>
  <video aria-label="${esc(p.title)}" controls playsinline preload="none" poster="${name}/out/${esc(image)}" src="${name}/out/master.mp4"></video>
  <h2>${esc(p.title)}</h2><p>${esc(p.direction.concept)}</p>
  <nav><a href="${name}/out/index.html">Xem từng cảnh ↗</a><a href="${board}">Bảng ảnh</a><a href="${name}/out/master.mp4" download="${name}.mp4">Tải MP4 ↓</a></nav>
  </article>`
})
fs.writeFileSync(join(dir, 'observations.json'), JSON.stringify(reports, null, 2) + '\n')
fs.writeFileSync(
  join(dir, 'index.html'),
  `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Suất chiếu thử · Creative Previs</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:4vw;max-width:1520px;background:#101211;color:#f6f3e9;font:16px/1.5 system-ui}header,div,nav{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
header{border-bottom:1px solid #41433e;padding-bottom:18px}header,b,span,nav{font-size:13px}header,b{color:#d3ed9f;letter-spacing:.05em;text-transform:uppercase}
main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:54px 3vw}h1,h2{font-family:Georgia,serif;font-weight:400}h1{font-size:clamp(38px,6vw,90px);line-height:1.12;letter-spacing:-.045em;margin:.66em 0}h2{font-size:clamp(25px,2.6vw,42px);margin:12px 0 0}p,span{color:#bdc2bb}p{margin:0 0 18px}article{display:flex;flex-direction:column}video{display:block;width:100%;aspect-ratio:2;background:black;margin-top:12px}nav{margin-top:auto;border-top:1px solid #41433e;padding-top:14px}a{color:inherit;text-underline-offset:4px}a:hover{color:#d3ed9f}footer{margin:55px 0 20px;color:#bdc2bb} @media(max-width:820px){main{grid-template-columns:100%}body{padding:6vw 4vw}}
</style><header>Creative Previs　 /　 Three.js <a href="observations.json">Số liệu kiểm tra</a></header>
<h1>Suất chiếu thử</h1><main>${cards.join('')}</main>
<footer>Bản dựng thử với âm thanh tạm. Chọn “Xem từng cảnh” để xem storyboard, mốc cắt và tệp nguồn.</footer>
<script>for(const v of document.querySelectorAll('video'))v.onplay=()=>{for(const other of document.querySelectorAll('video'))if(other!==v)other.pause()}</script></html>`,
)
