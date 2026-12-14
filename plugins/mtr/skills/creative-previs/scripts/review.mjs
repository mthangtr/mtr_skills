// The review page is self-contained apart from its sibling media. No server.
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function reviewPage(p, starts) {
  const vi = p.locale === 'vi'
  const tr = (en, vn) => (vi ? vn : en)
  const e = escape
  const poster = p.shots.at(-1)
  const time = (n) =>
    String(Math.floor(n / p.fps / 60)).padStart(2, '0') +
    ':' +
    String(Math.floor(n / p.fps) % 60).padStart(2, '0') +
    ':' +
    String(n % p.fps).padStart(2, '0')
  const shotRows = p.shots
    .map(
      (s, i) => `<div class="shot"><button data-frame="${starts[i]}">
 <img alt="" src="${s.id}-${Math.floor(s.frames / 2)}.jpg">
 <span><small>${s.id}　 ${time(starts[i])}　 ${s.frames} f</small>
 <strong>${e(s.beat)}</strong>${e(s.action)}</span></button>
 <a href="${s.id}.mp4" download aria-label="MP4 ${s.id}">↓</a></div>`,
    )
    .join('')
  const cues = p.shots.flatMap((s, i) =>
    [...(s.cues || [])].sort((a, b) => a.start - b.start).map(c =>
      `<button class="cue" data-seek="${starts[i] + c.start}">
      <small>${s.id} · F${c.start}–${c.stop - 1} · ${e(c.ref)}</small>
      <strong>${e(c.task)}</strong> ${e(c.visible)}</button>`,
    ),
  ).join('')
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
 </style><main><aside><video src="animatic.mp4" controls playsinline preload="auto" poster="${poster.id}-${Math.floor(poster.frames / 2)}.jpg"></video></aside>
 <article><header>PREVIS　 /　 ${p.width} × ${p.height}　 ${p.fps} FPS　 ${Number((p.total / p.fps).toFixed(3))} S</header>
 <h1>${e(p.title)}</h1><p>${e(p.direction.concept)}</p>
 <nav><a href="animatic.mp4" download>↓ MP4</a><a href="preview.html">Three.js ↗</a><a href="project.json" download>${tr('Source', 'Nguồn')} JSON</a><a href="shots.md" download>${tr("Shot cards", "Phiếu từng shot")}</a><a href="manifest.json">${tr('Checks', 'Kiểm tra')}</a></nav>
 <h2>${tr('Shot list', 'Danh sách shot')}</h2>${shotRows}
 ${cues ? '<h2>' + tr('Direction notes · click to seek', 'Chỉ dẫn dự kiến · bấm để xem mốc dựng') + '</h2>' + cues : ''}
 ${prompts ? '<h2>' + tr('Image prompts', 'Prompt ảnh tham chiếu') + '</h2>' + prompts : ''}
 <p>${p.assumptions.map(e).join('<br>')}</p></article></main>
 <script>
 const video=document.querySelector('video'),buttons=[...document.querySelectorAll('[data-frame]')]
 for(const b of buttons)b.onclick=()=>{video.pause();video.currentTime=+b.dataset.frame/${p.fps}}
 for(const b of document.querySelectorAll('[data-seek]'))b.onclick=()=>{video.pause();video.currentTime=+b.dataset.seek/${p.fps}}
 video.ontimeupdate=()=>{
 const selected=buttons.filter(b=>+b.dataset.frame<=video.currentTime*${p.fps}+.01).pop()
 for(const b of buttons)b.closest('.shot').classList.toggle('active',b===selected)}
 for(const b of document.querySelectorAll('.copy'))b.onclick=async()=>{
 const t=b.closest('section').querySelector('textarea');t.select()
 try{await navigator.clipboard.writeText(t.value);b.textContent='${tr('Copied', 'Đã chép')}'}catch{b.textContent='Ctrl / ⌘ + C'}}
 </script></html>`
}
