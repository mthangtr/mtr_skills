// Assemble a portable, offline review gallery from the five acceptance projects.
import fs from 'node:fs'
import { resolve } from 'node:path'
import { read, write } from '../../plugins/mtr/skills/creative-previs/scripts/render.mjs'
const path = resolve(process.argv[2])
const items = [
  [
    'product-commercial',
    'SOIR',
    'Quảng cáo sản phẩm',
    'Ánh sáng dẫn mắt từ mép kính đến nhãn chai. Bạn đọc được tên chai ở giây thứ mấy?',
    3,
  ],
  [
    'narrative-film',
    'The Last Sun',
    'Phim kể chuyện',
    'Hai người và một quả bóng. Có nhận ra lúc người giữ bóng đổi ý khi không có lời thoại?',
    5,
  ],
  [
    'brand-film',
    'Roundkind',
    'Brand film',
    'Một vòng tròn tìm chỗ đứng. Hình hiệu ở cuối phim gợi cảm giác gì?',
    3,
  ],
  [
    'ugc',
    'Xoay nhẹ một góc',
    'UGC',
    'Thử tắt tiếng và xem trên điện thoại. Có thấy rõ khối chuyển từ một mặt sang hai mặt?',
    1,
  ],
  [
    'motion-graphics',
    'Đến lúc nghỉ',
    'Motion graphics',
    'Đồ họa dừng trước khi chữ xuất hiện. Khoảng nghỉ có đủ để đọc trọn câu?',
    1,
  ],
].map(([id, title, category, note, i]) => {
  const p = read(path + '/' + id + '/project.json'),
    s = p.shots[i]
  const poster = id + '/' + s.id + '-' + Math.floor(s.frames / 2) + '.jpg'
  for (const file of [
    poster,
    id + '/animatic.mp4',
    id + '/index.html',
    id + '/preview.html',
    id + '/project.json',
  ]) {
    if (!fs.statSync(path + '/' + file).size) throw Error(file)
  }
  return {
    id,
    title,
    category,
    note,
    poster,
    info: [
      p.width + ' × ' + p.height,
      p.fps + ' fps',
      p.shots.length + ' shot',
      p.total / p.fps + ' giây',
    ].join('　·　'),
  }
})
write(
  path + '/index.html',
  `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Phòng duyệt phim · Creative Previs</title>
<style>
*{box-sizing:border-box}body{background:#121312;color:#f6f4ec;font:16px/1.5 -apple-system,BlinkMacSystemFont,Arial,sans-serif;margin:auto;padding:3vh 4vw;max-width:1680px}
header,footer,nav{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}header{padding:0 0 2vh;border-bottom:1px solid #383b36}
header span{letter-spacing:.16em;font-weight:650;font-size:14px}small,#meta,header i{color:#bdc5b6;font:12px/1.5 monospace}
main{display:grid;grid-template-columns:minmax(320px,36%) 1fr;gap:5vw;align-items:center;padding:3vh 0}
h1{font:normal clamp(34px,3.5vw,68px)/1.12 Georgia,serif;letter-spacing:-.03em;margin:12px 0}
article{display:grid;place-items:center;min-height:72vh;border-radius:8px;background:#0a0b0a}
video{display:block;max-width:100%;max-height:77vh;width:100%;height:77vh}
p{color:#d2d4cc;min-height:3em;margin:18px 0 26px}
button{display:flex;width:100%;align-items:center;gap:18px;background:transparent;color:inherit;border:0;border-top:1px solid #353732;text-align:left;padding:11px 6px;cursor:pointer;font:inherit}
button img{width:54px;height:54px;object-fit:cover;border-radius:3px}
button span{flex:1}button b{display:block;font-weight:500}button[aria-current=true],button:hover{color:#f9cf92;background:#24241f}
nav{margin:18px 0 0;justify-content:flex-start}a{color:#f8d8a6;font-size:14px;text-underline-offset:5px}
footer{border-top:1px solid #383b36;padding-top:16px;font-size:13px;color:#a7ae9f}
@media(max-width:790px){main{display:flex;flex-direction:column-reverse;gap:1em}main>*{width:100%}article,video{height:48vh;min-height:0}button{padding:8px}p{min-height:auto;margin-bottom:14px}header i{display:none}}
</style>
<header><span>CREATIVE PREVIS</span><i>THREE.JS　 /　 05 STUDIES</i></header>
<main><div><small id="type"></small><h1></h1><small id="meta"></small><p></p>
<div id="menu">${items.map((s, i) => '<button><img src="' + s.poster + '" alt=""><span><small>0' + (i + 1) + '　' + s.category + '</small><b>' + s.title + '</b></span>↗</button>').join('')}</div>
<nav><a id="shots">Duyệt từng shot</a><a id="source">Three.js</a><a id="movie" download>Tải MP4 ↓</a></nav>
</div><article><video playsinline controls preload="auto"></video></article></main>
<footer>Bản dựng im lặng để duyệt bố cục, diễn xuất mô phỏng và nhịp cắt. Hình ảnh cuối được tạo riêng.<a href="product-commercial/prompts.md">Prompt ảnh SOIR</a></footer>
<script>
const films=${JSON.stringify(items)},pick=q=>document.querySelector(q),video=pick('video'),buttons=document.querySelectorAll('button')
function select(i){
 const f=films[i]
 video.pause();video.poster=f.poster;video.src=f.id+'/animatic.mp4'
 pick('#movie').href=video.src;pick('#source').href=f.id+'/preview.html';pick('#shots').href=f.id+'/index.html'
 pick('h1').textContent=f.title;pick('p').textContent=f.note;pick('#type').textContent=f.category.toUpperCase();pick('#meta').textContent=f.info
 buttons.forEach((b,n)=>b.setAttribute('aria-current',n===i))
}
buttons.forEach((b,i)=>b.onclick=()=>select(i));select(0)
</script></html>`,
)
