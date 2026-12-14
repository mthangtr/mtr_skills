from pathlib import Path
p=Path('engine/scripts/render.mjs')
s=p.read_text()
s=s.replace('s.id + ".mp4\'")', '''s.id + ".mp4'\\nduration " + (s.frames / p.fps).toFixed(9))''')
p.write_text(s)
