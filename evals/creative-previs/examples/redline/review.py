from pathlib import Path
import json
p=json.load(open('project.json'))
shots=p['shots']
starts=[];f=0
for s in shots:
 starts.append(f);f+=s['frames']
def tm(f):return '%02d:%02d:%02d'%(f//1440,f//24%60,f%24)
def shot(i,s):
 n=s['frames'];a=starts[i]
 return f"""<button data-f="{a}"><img src="film/{s['id']}-{n//2}.jpg" alt=""><div><small>{s['id']}　/　{tm(a)}　·　{n} F</small><strong>{s['beat']}</strong>{s['intent']}</div></button>"""
html="""<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Red Bull / Một tiếng bật</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#070d20;color:#fbfbff;font:15px/1.55 -apple-system,BlinkMacSystemFont,Arial,sans-serif}main{display:grid;grid-template-columns:1.75fr 1fr;gap:4vw;padding:4vh 4vw;max-width:1800px;margin:auto}aside{position:sticky;top:4vh;align-self:start}h1{font:italic 1000 clamp(34px,4.45vw,85px)/1 Helvetica,Arial,sans-serif;letter-spacing:-.055em;margin:18px 0 24px}i{color:#ff244e}small,output{font:12px/1.5 monospace;letter-spacing:.06em;color:#ffc741}video{display:block;width:100%;aspect-ratio:2;background:#020412}header,nav{display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap}nav{justify-content:flex-start;margin:20px 0}button{color:inherit;background:transparent;border:none;font:inherit;cursor:pointer;padding:0}section button{display:flex;text-align:left;gap:18px;align-items:center;border-top:1px solid #293453;width:100%;padding:12px 6px;color:#a4b2d6;font-size:13px}strong{display:block;font-size:17px;color:white}section img{width:39%}section button.active{background:#182849;box-shadow:inset 3px 0 #f42c4f}button:hover,button:hover strong,a{color:#ffd358}a{text-underline-offset:4px}p{color:#bdcae6;max-width:65ch}h2{font-size:18px;margin:0 0 18px}progress{display:block;width:100%;accent-color:#f1234f;height:5px}nav button{background:#182544;padding:6px 12px;border-radius:4px}@media(max-width:850px){main{display:block}aside{position:static}section img{max-width:230px}}
</style><main><aside><header><small>RED BULL　 /　 CONCEPT FILM</small><small>60 S　 ·　 24 FPS　 ·　 144 BPM</small></header>
<h1>MỘT TIẾNG <i>BẬT.</i></h1>
<video controls playsinline poster="film/S10-10.jpg" src="Red-Bull-Mot-tieng-bat.mp4"></video><progress max="1440" value="0"></progress>
<nav><output>00:00:00</output><button id="prev">−1 F</button><button id="next">+1 F</button><button id="pass">▶ Pha vượt</button><button id="end">▶ Đoạn kết</button></nav>
<p id="note"></p><p>Khoen bạc chuyển thành bánh xe. Tiếng mở lon nối vào cú đề pa. Góc trên cao trả lại vị trí hai xe trước khi lao qua vạch đích.</p>
<nav><a href="Red-Bull-Mot-tieng-bat.mp4" download>Phim có tiếng</a><a href="film/preview.html">Three.js</a><a href="film/index.html">Clip từng shot</a><a href="film/shots.md">Phiếu dựng</a><a href="film/project.json">JSON</a></nav>
<p>Previs độc lập, xe và trường đua hư cấu. Nhãn tham chiếu từ <a href="https://www.redbull.com/int-en/energydrink/products/red-bull-energy-drink">Red Bull</a>. Nhạc và hiệu ứng âm thanh tổng hợp. Các clip rời và bản 3D không có tiếng.</p>
</aside><section><h2>59 SHOT　/　Bấm để xem mốc cắt</h2>"""+''.join(shot(i,s) for i,s in enumerate(shots))+"""</section></main><script>
const v=document.querySelector('video'),bs=[...document.querySelectorAll('[data-f]')],notes="""+json.dumps([s['id']+'　·　'+s['action'] for s in shots])+"""
function seek(f){v.pause();v.currentTime=(Math.max(0,Math.min(1439,f))+.02)/24}
bs.forEach(b=>b.onclick=()=>seek(+b.dataset.f))
document.querySelector('#prev').onclick=()=>seek(Math.floor(v.currentTime*24)-1)
document.querySelector('#next').onclick=()=>seek(Math.floor(v.currentTime*24)+1)
document.querySelector('#pass').onclick=()=>{seek(800);v.play()}
document.querySelector('#end').onclick=()=>{seek(1240);v.play()}
function update(){
const f=Math.min(1439,Math.floor(v.currentTime*24))
document.querySelector('output').textContent='00:'+String(Math.floor(f/24)).padStart(2,'0')+':'+String(f%24).padStart(2,'0')
document.querySelector('progress').value=f
const i=bs.findLastIndex(b=>Number(b.dataset.f)<=f)
document.querySelector('#note').textContent=notes[i]
bs.forEach((b,j)=>b.classList.toggle('active',i===j))}
update();v.ontimeupdate=update;v.onseeked=update
</script></html>"""
Path('index.html').write_text(html)
