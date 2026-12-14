import json,html
from pathlib import Path
p=json.load(open('cut/project.json'))
starts=json.load(open('cut/manifest.json'))['starts']
def time(f):return '%02d:%02d:%02d'%(f//1440,(f//24)%60,f%24)
e=html.escape
def button(f,body):return f'<button data-frame="{f}">{body}</button>'
lines=[];boards=[]
for i,(s,f) in enumerate(zip(p['shots'],starts)):
 n=s['frames'];id=s['id'];cue=s['cues'][0]
 who='Hà' if cue['ref']=='Ha' else 'An'
 if i==6:who+=' · ngoài hình'
 if s['titles']:body=who+'　“'+e(s['titles'][0]['copy'])+'”'
 else:body='Không thoại　·　'+s['beat']
 lines.append(button(f+cue['start'],f'<small>{id}　{time(f+cue["start"])}</small><b>{body}</b><span>{e(cue["visible"])}</span>'))
 imgs=''.join(button(f+k,f'<img src="cut/{id}-{k}.jpg" alt="{id} frame {k}">') for k in [0,n//2,n-1])
 notes=''.join(button(f+c['start'],f'<small>{time(f+c["start"])}　{("Hà" if c["ref"]=="Ha" else "An")}</small>{e(c["task"])} → {e(c["visible"])}') for c in s['cues'])
 boards.append(f'<section><small>{id}　/　{time(f)}　·　{n} F　·　FOV {s["camera"]["fov"]}°</small><h3>{s["beat"]}</h3><div class="frames">{imgs}</div><p>{s["action"]} {s["cut"]}.</p>{notes}<a href="cut/{id}.mp4">Clip hình ↗</a></section>')
refs=''.join('<section><h3>'+a['role']+'</h3><p>'+a['prompt']+'</p></section>' for a in p['assets'])
page='''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kiểu cuối · Phòng dựng</title>
<style>
*{box-sizing:border-box}body{background:#142524;color:#f5e8cc;margin:0;font:16px/1.55 -apple-system,system-ui,sans-serif}main{display:grid;grid-template-columns:1.3fr 1fr;gap:4vw;margin:0 auto;max-width:1750px;padding:5vh 4vw}
aside{position:sticky;top:5vh;align-self:start}h1,h2,h3{font-family:Georgia,serif;font-weight:400;line-height:1.1}h1{font-size:clamp(50px,6vw,105px);margin:12px 0 22px}h2{font-size:32px}h3{font-size:24px;margin:8px 0 16px}video,img{width:100%;display:block}video{background:#0c1412;aspect-ratio:2}
small,output{font:12px/1.6 monospace;letter-spacing:.09em;color:#edb773;display:block}
button{font:inherit;text-align:left;display:block;background:none;color:inherit;border:none;cursor:pointer;padding:14px 0;width:100%}b,span{display:block}span,p{color:#c4d0c6}a{color:#edb773;text-underline-offset:4px}
nav,.bar{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:14px 0}nav button,.bar button{width:auto;padding:4px 0;font-size:14px}nav button.active,button:hover{color:#ffc274}nav button.active{border-bottom:2px solid}
section,article>button{border-top:1px solid #405350;padding:18px 0}.frames{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}.frames button{padding:0}button:hover img{outline:2px solid #edb773}
article>button.live{border-left:3px solid #ffbd73;padding-left:14px;background:#203534}
@media(max-width:920px){main{display:block}aside{position:static}article{margin-top:28px}}
</style><main><aside><small>TIỆM ẢNH　 / 　01　　　30 GIÂY　 ·　 24 FPS</small><h1>Kiểu cuối</h1>
<video controls playsinline preload="auto" src="Kieu-cuoi.mp4" poster="cut/S01-42.jpg"></video>
<div class="bar"><output>00:00:00</output><button id="prev">− 1 frame</button><button id="next">+ 1 frame</button><button id="turn">↺ Xem đoạn quyết định</button></div>
<p>Chỉ còn một kiểu phim. Hà muốn chụp cho em gái. An muốn chị bước ra khỏi chỗ đứng quen thuộc của bố.</p>
<div class="bar"><a href="Kieu-cuoi.mp4">Phim có tiếng</a><a href="cut/preview.html">Dựng 3D</a><a href="cut/project.json">JSON</a><a href="cut/shots.md">Phiếu shot</a></div>
</aside><div><nav>''' + ''.join(f'<button>{x}</button>' for x in ['Kịch bản','Dàn cảnh','Storyboard','Tham chiếu','Duyệt'])+'''</nav>
<article><h2>Hai chị em</h2><p>Bấm vào lời thoại để tìm đúng mốc. Đồng hồ hiển thị phút, giây và frame.</p>'''+''.join(lines)+'''</article>
<article><h2>Từ ý tưởng đến điểm cắt</h2>
<section><small>01　/　HƯỚNG KỂ</small><p>Phương án tranh bán tiệm cần giải thích quyền sở hữu. Một kiểu phim cuối đặt cả lựa chọn lẫn cái giá của nó vào một lần bấm máy.</p>
<p>Thử thách của An là rủ được chị mà không phải nói “em sợ sau này cũng không có ảnh chị”. Hà đáp bằng cách bật hẹn giờ.</p></section>
<section><small>02　/　VỊ TRÍ MÁY</small>
<svg viewBox="0 0 400 225" style="font:12px system-ui;fill:#f3dfb7"><path stroke="#a6c7b8" stroke-dasharray="4 4" d="M15 42H385"/><path d="M38 87L270 42M362 87L130 42M200 195L130 42M200 195L270 42" fill="none" stroke="#628784"/><circle cx="130" cy="42" r="13" fill="#23857d"/><circle cx="270" cy="42" r="13" fill="#d16941"/><text x="117" y="19">Hà</text><text x="263" y="19">An</text><text x="14" y="102">S02</text><text x="348" y="102">S03</text><rect x="152" y="113" width="23" height="16" fill="#daac67"/><text x="185" y="126">Máy hẹn giờ</text><text x="165" y="211">S01 · S09</text></svg>
<p>Sơ đồ nhìn từ trên. Hà ở trái, An ở phải. Hai góc qua vai đều ở phía trước đường nối hai người. Chỉ khi cả hai quay về máy mới chuyển sang góc chụp chung.</p></section>
<section><small>03　/　DIỄN XUẤT</small><p>Hà ngẩng cằm khi chống chế. An giảm tốc ở câu hỏi về bố. Từ giây 17, giọng An tiếp tục trên hình Hà. Giữ sự im lặng đến lúc Hà nhìn xuống máy.</p></section>
<section><small>04　/　DỰNG THỬ</small><p>Dựng bối cảnh và nhân vật bằng Three.js. Kiểm tra ba hình mỗi shot, sửa cằm ở S07 và bỏ thân máy khỏi góc nhìn S10. Sau khi khóa hình, phối tám câu thoại và tiếng hẹn giờ.</p></section></article>
<article><h2>10 góc dựng</h2><p>Bấm vào ảnh đầu, giữa hoặc cuối để xem điểm cắt.</p>'''+''.join(boards)+'''</article>
<article><h2>Bốn prompt ảnh</h2><p>Dùng khi chuyển sang tạo ảnh tham chiếu. Bản phim này sử dụng hình khối 3D.</p>'''+refs+'''</article>
<article><h2>Điều cần duyệt</h2><p>Ở giây 17–21, bạn đã đoán được Hà sẽ bước vào ảnh trước khi tay chị chạm nút chưa?</p>
<section><h3>Thử tắt tiếng</h3><p>Đối chiếu hướng nhìn qua hai vai ở S02–03, chuyển từ mặt xuống tay ở S07–08 và khoảng cách hai người ở S09. Phụ đề nằm trong hình.</p></section>
<section><h3>Phạm vi mô phỏng</h3><p>Hai vai dùng cùng giọng Linh với cao độ và tốc độ khác nhau. Miệng chuyển động theo khoảng thoại, chưa khớp âm vị. Các bước chân, ngón tay và biểu cảm chỉ là ký hiệu. Bản Three.js và clip rời không có tiếng.</p>
<a href="cut/index.html">Mở giao diện gốc của skill ↗</a></section></article></div></main>
<script>
const v=document.querySelector('video'),tabs=[...document.querySelectorAll('nav button')],panels=[...document.querySelectorAll('article')],starts='''+json.dumps(starts)+'''
function tab(i){tabs.forEach((t,j)=>{t.classList.toggle('active',i===j);panels[j].hidden=i!==j})}
tabs.forEach((b,i)=>b.onclick=()=>tab(i));tab(0)
function seek(f){v.pause();v.currentTime=(Math.max(0,Math.min(719,f))+.05)/24}
for(const b of document.querySelectorAll('[data-frame]'))b.onclick=()=>seek(+b.dataset.frame)
document.querySelector('#prev').onclick=()=>seek(Math.floor(v.currentTime*24)-1)
document.querySelector('#next').onclick=()=>seek(Math.floor(v.currentTime*24)+1)
document.querySelector('#turn').onclick=()=>{seek(348);v.play()}
v.ontimeupdate=()=>{const f=Math.min(719,Math.floor(v.currentTime*24))
document.querySelector('output').textContent='00:'+String(Math.floor(f/24)).padStart(2,'0')+':'+String(f%24).padStart(2,'0')
panels[0].querySelectorAll('button').forEach((b,i)=>b.classList.toggle('live',starts[i]<=f&&f<(starts[i+1]||720)))}
</script></html>'''
Path('index.html').write_text(page)
