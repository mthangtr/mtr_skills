// The review page is self-contained apart from its sibling media. No server.
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function reviewPage(p, starts, timeline, audio = false) {
  const vi = p.locale === 'vi'
  const tr = (en, vn) => (vi ? vn : en)
  const e = escape
  const time = (n) =>
    String(Math.floor(n / p.fps / 60)).padStart(2, '0') +
    ':' +
    String(Math.floor(n / p.fps) % 60).padStart(2, '0') +
    ':' +
    String(n % p.fps).padStart(2, '0')
  const poster = timeline ? p.shots[0] : p.shots.at(-1)
  const thumbnail = (s, i) => {
    const n = Math.floor(s.frames / 2)
    return timeline?.overlays.some(
      (o) => o.type === 'flash' && starts[i] + n >= o.start && starts[i] + n < o.start + 9,
    )
      ? s.frames - 1
      : n
  }
  const master = timeline ? 'master.mp4' : 'animatic.mp4'
  const jump = (n, label) => `<button data-seek="${n}">${e(label)}</button>`
  const markers = timeline
    ? Object.entries(timeline.markers)
        .sort(([a], [b]) => timeline.events[a] - timeline.events[b])
        .map(([id, title]) => jump(timeline.events[id], title))
        .join('')
    : ''
  const dialogue =
    timeline?.lines
      .map(
        (l) =>
          `<button class="cue" data-seek="${l.start}"><small>${time(l.start)}　 ${e(l.speaker)} ${l.offscreen ? tr('off screen', 'ngoài hình') : ''}</small><strong>${e(l.text)}</strong></button>`,
      )
      .join('') || ''
  const boards = timeline
    ? p.shots
        .map(
          (s, i) =>
            `<section><small>${s.id}　·　${time(starts[i])}　·　${s.camera.fov}°</small><strong>${e(s.beat)}</strong><div class="strip">${[0, Math.floor(s.frames / 2), s.frames - 1].map((n) => `<button data-seek="${starts[i] + n}"><img alt="${s.id} F${n}" src="${s.id}-${n}.jpg"></button>`).join('')}</div><p>${e(s.intent)} · ${e(s.cut)}</p></section>`,
        )
        .join('')
    : ''
  const shotRows = p.shots
    .map(
      (s, i) => `<div class="shot"><button data-frame="${starts[i]}">
 <img alt="" src="${s.id}-${thumbnail(s, i)}.jpg">
 <span><small>${s.id}　 ${time(starts[i])}　 ${s.frames} f</small>
 <strong>${e(s.beat)}</strong>${e(s.action)}</span></button>
 <a href="${s.id}.mp4" download aria-label="MP4 ${s.id}">↓</a></div>`,
    )
    .join('')
  const cues = p.shots
    .flatMap((s, i) =>
      [...(s.cues || [])]
        .sort((a, b) => a.start - b.start)
        .map(
          (c) =>
            `<button class="cue" data-seek="${starts[i] + c.start}">
      <small>${s.id} · F${c.start}–${c.stop - 1} · ${e(c.ref)}</small>
      <strong>${e(c.task)}</strong> ${e(c.visible)}</button>`,
        ),
    )
    .join('')
  const prompts = p.assets
    .filter((a) => a.prompt)
    .map(
      (a) => `<section><div class="row"><b>${e(a.id)}</b>
 <button class="copy">${tr('Copy', 'Sao chép')}</button></div><textarea readonly aria-label="${e(a.id)}">${e(a.prompt)}</textarea></section>`,
    )
    .join('')
  return `<!doctype html><html lang="${vi ? 'vi' : 'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${e(p.title)}</title>
 <style>
 *{box-sizing:border-box}body{margin:0;background:#121111;color:#f2eee6;font:15px/1.55 -apple-system,BlinkMacSystemFont,Arial,sans-serif}
 main{margin:auto;max-width:1280px;display:grid;grid-template-columns:1.1fr 1fr;gap:5vw;padding:4vh 5vw}
 aside{position:sticky;top:4vh;height:92vh;display:flex;align-items:center;justify-content:center}
 video{display:block;max-height:100%;max-width:100%;background:#090909;border-radius:5px}
 article{padding:3vh 0}header,small{font:12px/1.5 monospace;color:#dfb786;letter-spacing:.06em}
 h1{font:normal clamp(34px,4vw,62px)/1.08 Georgia,serif;letter-spacing:-.025em;margin:24px 0 16px}
 h2{font-size:17px;margin:32px 0 12px}
 p{color:#c6c1bb}a{color:#e8c798;text-decoration-thickness:1px;text-underline-offset:4px}
 nav{display:flex;flex-wrap:wrap;gap:18px;font-size:14px}
 .shot,.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
 .shot{border-top:1px solid #393434;padding:12px 0}
 button{color:inherit;background:none;font:inherit;border:none;padding:0;cursor:pointer;text-align:left}
 .shot button{display:flex;align-items:center;gap:18px;flex:1;color:#bab3ac;font-size:14px}
 .shot button:hover strong,.shot.active strong,.copy{color:#f2bc7e}
 .cue{display:block;width:100%;padding:10px 0;border-top:1px solid #393434}.cue:hover{color:#f2bc7e}.cue small{display:block}
 .shot img{width:58px;height:84px;object-fit:cover;border-radius:3px}
 .shot a{text-decoration:none;padding:9px;font-size:20px}
 strong{display:block;color:#f4eee9;font-size:17px;font-weight:550;margin:3px 0}
 section{margin:14px 0}textarea{width:100%;background:#201e1d;color:#d5cfc9;min-height:135px;border:1px solid #393534;border-radius:4px;padding:12px;font-family:inherit;font-size:14px;line-height:1.5;margin-top:9px}
 @media(max-width:720px){main{display:block}aside{position:static;height:auto}video{max-height:68vh}}
 ${
   timeline
     ? `body{background:#0b111a;color:#f3f4fa}main{max-width:1800px;grid-template-columns:1.6fr 1fr;gap:4vw;padding:3vh 4vw}
 aside{display:flex;flex-direction:column;align-items:stretch;gap:15px;top:2vh;height:94vh}
 video{max-height:68vh;width:100%}h1{font-size:clamp(28px,3.5vw,68px);margin:12px 0}
 .controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 .controls button,summary{background:#17263a;border-radius:5px;padding:7px 12px;color:#f5d6aa;cursor:pointer}
 .controls button:hover,summary:hover{background:#324962}
 details{margin:14px 0}summary{font-weight:600}
 .strip{display:flex;gap:4px}.strip button{flex:1;min-width:0}.strip img{width:100%;display:block}
 .shot img{width:32%;height:auto;aspect-ratio:${p.width}/${p.height};max-height:155px}
 .shot.active{background:#17263a;border-left:3px solid #efaf5b;padding-left:9px}
 .strip button:hover{outline:2px solid #efaf5b}
 @media(max-width:900px){main{display:block}aside{height:auto;position:static}}`
     : ''
 }
 </style><main><aside><video src="${master}"  controls playsinline preload="auto" poster="${poster.id}-${Math.floor(poster.frames / 2)}.jpg"></video>
 ${
   timeline
     ? `<div class="controls"><output>00:00:00</output><button data-step="-1">−1 F</button><button data-step="1">+1 F</button><a href="animatic.mp4">${tr('Silent cut', 'Bản hình')}</a></div>
 <div class="controls">${markers}</div><small id="current"></small>`
     : ''
 }</aside>
 <article><header>PREVIS　 /　 ${p.width} × ${p.height}　 ${p.fps} FPS　 ${Number((p.total / p.fps).toFixed(3))} S</header>
 <h1>${e(p.title)}</h1>
 ${timeline ? `<p>${audio ? tr('Scratch mix', 'Âm thanh tạm') : tr('Silent previs', 'Bản hình câm')}</p><nav><a href="screenplay.md">${tr('Screenplay', 'Kịch bản')}</a><a href="sound-direction.json">${tr('Sound design', 'Thiết kế âm thanh')}</a><a href="generic.md">Prompt</a><a href="seedance-2.5.md">Seedance 2.5</a></nav>` : ''}<p>${e(p.direction.concept)}</p>
 <nav><a href="${master}" download>↓ MP4</a><a href="preview.html">Three.js ↗</a><a href="${timeline ? 'film.json' : 'project.json'}" download>${tr('Source', 'Nguồn')} JSON</a><a href="shots.md" download>${tr('Shot cards', 'Phiếu từng shot')}</a><a href="manifest.json">${tr('Checks', 'Kiểm tra')}</a></nav>
 ${
   timeline
     ? `<p>${timeline.grid.length ? timeline.grid[0].bpm + ' BPM · ' : ''}${p.shots.length} shot · <a href="timeline.json">Timeline</a></p>
 ${dialogue ? '<details open><summary>' + tr('Dialogue', 'Thoại') + '</summary>' + dialogue + '</details>' : ''}
 <details><summary>Storyboard</summary>${boards}</details>
 <details><summary>${tr('Shot direction', 'Chỉ dẫn dựng')}</summary>${cues}</details>`
     : ''
 }
 <h2>${tr('Shot list', 'Danh sách shot')}</h2>${shotRows}
 ${!timeline && cues ? '<h2>' + tr('Direction notes · click to seek', 'Chỉ dẫn dự kiến · bấm để xem mốc dựng') + '</h2>' + cues : ''}
 ${prompts ? '<h2>' + tr('Image prompts', 'Prompt ảnh tham chiếu') + '</h2>' + prompts : ''}
 <p>${p.assumptions.map(e).join('<br>')}</p></article></main>
 <script>
 const video=document.querySelector('video'),buttons=[...document.querySelectorAll('[data-frame]')]
 for(const b of buttons)b.onclick=()=>{video.pause();video.currentTime=+b.dataset.frame/${p.fps}}
 for(const b of document.querySelectorAll('[data-seek]'))b.onclick=()=>{video.pause();video.currentTime=+b.dataset.seek/${p.fps}}
 for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>{video.pause();video.currentTime=(Math.min(${p.total - 1},Math.max(0,Math.floor(video.currentTime*${p.fps}+.001)+Number(b.dataset.step)))+.02)/${p.fps}}
 video.ontimeupdate=()=>{
 const selected=buttons.filter(b=>+b.dataset.frame<=video.currentTime*${p.fps}+.01).pop()
 const clock=document.querySelector('output')
 if(clock){
 const f=Math.min(${p.total - 1},Math.round(video.currentTime*${p.fps}))
 clock.textContent=[Math.floor(f/${p.fps}/60),Math.floor(f/${p.fps})%60,f%${p.fps}].map(x=>String(x).padStart(2,'0')).join(':')
 document.querySelector('#current').textContent=selected?.querySelector('strong').textContent||''
 }
 for(const b of buttons)b.closest('.shot').classList.toggle('active',b===selected)}
 for(const b of document.querySelectorAll('.copy'))b.onclick=async()=>{
 const t=b.closest('section').querySelector('textarea');t.select()
 try{await navigator.clipboard.writeText(t.value);b.textContent='${tr('Copied', 'Đã chép')}'}catch{b.textContent='Ctrl / ⌘ + C'}}
 </script></html>`
}
