from pathlib import Path
import sys,subprocess,base64
s=Path(sys.argv[1]).read_text()
rgba=subprocess.check_output(['ffmpeg','-v','error','-i','can.png','-vf','scale=384:960','-pix_fmt','rgba','-f','rawvideo','-'])
code=Path(sys.argv[2]).read_text().replace('LABELDATA',base64.b64encode(rgba).decode())
s=s[:s.index('function createStage(')]+code+s[s.index('export function makePlayer'):]
s=s.replace('    for (const c of s.titles)',"""    let w=p.width,h=p.height
    let grad=g.createRadialGradient(w/2,h*.48,h*.18,w/2,h*.48,w*.58)
    grad.addColorStop(0,'#02081a00');grad.addColorStop(1,'#01041794')
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    if(i===p.shots.length-1){
      g.save();g.globalAlpha=ease((n-18)/16)
      g.fillStyle='#ffffff';g.font='italic 900 '+(h*.087)+'px Helvetica';g.textAlign='center'
      g.fillText('MỘT TIẾNG',w*.225,h*.53);g.fillText('BẬT.',w*.775,h*.53)
      g.fillStyle='#fc1844';g.fillRect(w*.225-38,h*.58,76,6);g.fillRect(w*.775-38,h*.58,76,6);g.restore()
    }
    for (const c of s.titles)""")
Path('engine/scripts/stage.js').write_text(s)
