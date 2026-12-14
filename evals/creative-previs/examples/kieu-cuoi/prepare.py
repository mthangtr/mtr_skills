from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
s=s[:s.index('function createStage(')]+Path('studio.js').read_text()+s[s.index('export function makePlayer'):]
s=s.replace('    for (const c of s.titles)', '''    const grad=g.createLinearGradient(0,p.height*.71,0,p.height)
    grad.addColorStop(0,'#0a091200');grad.addColorStop(1,'#0a0912c9')
    g.fillStyle=grad;g.fillRect(0,0,p.width,p.height)
    if(s.id==='S10'&&n>=36){
      g.fillStyle='rgba(255,241,208,'+Math.max(0,1-(n-36)/9)+')';g.fillRect(0,0,p.width,p.height)
      g.strokeStyle='#fbe8c4';g.lineWidth=34;g.strokeRect(0,0,p.width,p.height)
    }
    for (const c of s.titles)''')
Path(sys.argv[2]).write_text(s)
