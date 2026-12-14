// Pair clean picture-only edits with their handoffs in a portable folder.
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { compile } from '../../../plugins/mtr/skills/creative-previs/scripts/timeline.mjs'
import { exportPrompts } from '../../../plugins/mtr/skills/creative-previs/scripts/prompt-export.mjs'
const [projects, pictures, out] = process.argv.slice(2)
const read = (f) => JSON.parse(fs.readFileSync(f))
const program = read(new URL('../trailers/program.json', import.meta.url))
const esc = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
fs.mkdirSync(out)
fs.writeFileSync(join(out, 'program.json'), JSON.stringify(program))
const cards = program.map(({ name, genre, poster }) => {
  const folder = join(out, name)
  fs.mkdirSync(folder)
  const job = compile(read(join(projects, name, 'film.json')))
  const p = job.project
  const src = join(name === 'orbit' ? projects : pictures, name, 'out')
  const original = read(join(src, 'project.json'))
  if (JSON.stringify(original) !== JSON.stringify(p)) throw Error('Mismatched cut ' + name)
  const video = join(src, 'animatic.mp4')
  const streams = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', video]),
  ).streams
  if (streams.length !== 1 || streams[0].codec_type !== 'video' || +streams[0].nb_frames !== p.total)
    throw Error(name)
  fs.copyFileSync(video, join(folder, 'picture.mp4'))
  for (const f of ['film.json', 'scene.mjs']) fs.copyFileSync(join(projects, name, f), join(folder, f))
  const shot = p.shots[poster]
  fs.copyFileSync(
    join(src, shot.id + '-' + Math.floor(shot.frames / 2) + '.jpg'),
    join(folder, 'poster.jpg'),
  )
  exportPrompts(job, folder)
  const script = fs.readFileSync(join(folder, 'screenplay.md'), 'utf8').split('\n## ')
  const prompts = fs.readFileSync(join(folder, 'seedance-2.5.md'), 'utf8').split('\n## ')
  const head = script.shift().split('\n').slice(4).join('\n').trim()
  prompts.shift()
  const rows = script
    .map((s, i) => {
      const [label, ...rest] = s.split('\n')
      return `<section><button data-time="${job.timeline.starts[i] / p.fps}">▷　${esc(label)}</button><p>${esc(rest.join('\n').trim())}</p><details><summary>Prompt Seedance 2.5</summary><p>${esc(prompts[i])}</p></details></section>`
    })
    .join('')
  return `<article><small>${esc(genre)}　·　${p.total / p.fps} s　·　${p.shots.length} shot</small>
 <h2>${esc(p.title)}</h2>
 <video aria-label="${esc(p.title)}" src="${name}/picture.mp4" poster="${name}/poster.jpg" controls preload="metadata" playsinline></video>
 <nav><a href="${name}/picture.mp4" download="${name}.mp4">MP4 ↓</a><a href="${name}/screenplay.md">Kịch bản</a><a href="${name}/seedance-2.5.md">Seedance</a><a href="${name}/generic.md">Prompt chung</a><a href="${name}/sound-direction.json">JSON</a></nav>
 <details><summary>Giọng, không gian và nhạc</summary><p>${esc(head)}</p></details>
 <details><summary>Thoại và prompt từng cảnh</summary><div class="rows">${rows}</div></details></article>`
})
fs.writeFileSync(
  join(out, 'index.html'),
  `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hình và kịch bản</title><style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1480px;padding:4vw;background:#101211;color:#f6f3e9;font:16px/1.5 system-ui}small{color:#c4de9f;text-transform:uppercase;letter-spacing:.08em}h1,h2{font-family:Georgia,serif;font-weight:400;margin:.3em 0}h1{font-size:clamp(36px,5vw,72px)}h2{font-size:clamp(24px,2.3vw,40px)}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:44px 3vw;align-items:start;margin-top:40px}video{width:100%;aspect-ratio:2;background:black}nav{display:flex;gap:16px;flex-wrap:wrap;font-size:14px;padding:14px 0}a{color:inherit;text-underline-offset:4px}p{white-space:pre-wrap;overflow-wrap:anywhere;color:#ccd0c6}details{border-top:1px solid #3c433a;padding:10px 0}summary,button{cursor:pointer;color:#c4de9f}button{font:inherit;background:#252b24;border:none;padding:8px 12px}section{padding:18px 0}.rows{max-height:50vh;overflow:auto} @media(max-width:850px){main{grid-template-columns:100%}}
</style><small>Creative Previs　 /　 Three.js</small><h1>Hình và kịch bản</h1><p>Sáu bản hình câm. Chọn mốc trong kịch bản để tua video. Thời gian trong prompt tính từ đầu từng cảnh.</p><main>${cards.join('')}</main>
<script>for(const v of document.querySelectorAll('video'))v.onplay=()=>{for(const o of document.querySelectorAll('video'))if(o!==v)o.pause()};for(const b of document.querySelectorAll('button'))b.onclick=()=>{const v=b.closest('article').querySelector('video');v.pause();v.currentTime=Number(b.dataset.time);v.scrollIntoView({block:'center'})}</script></html>`,
)
