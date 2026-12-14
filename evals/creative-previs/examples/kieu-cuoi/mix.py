import json, subprocess as sp, numpy as np, wave, tempfile
p=json.load(open('project.json'))
rate=48000
def at(frame): return int(frame*rate/24)
mix=np.zeros(at(p['total']))
rng=np.random.default_rng(12)
def put(f,a):
 i=at(f); mix[i:i+len(a)]+=a
def strike(f,hz,d,g):
 t=np.arange(int(d*rate))/rate
 put(f,(np.sin(6.283*hz*t)+.45*np.sin(6.283*hz*2.004*t))*np.exp(-5*t/d)*np.minimum(t*150,1)*g)
t=np.arange(len(mix))/rate
mix+=.003*rng.normal(size=len(t))+.005*np.sin(2*np.pi*94*t)*(.6+.4*np.sin(t))
for f,h in [(0,220),(13,330),(324,196),(488,164.81),(551,220),(564,329.63),(646,440),(684,330)]:
 strike(f,h,min(2.7,(720-f)/24),.037)
for f in [526,550,574,598,622,646,658,670,676]:
 strike(f,1174,.095,.065)
for f in [526,684,686]:
 r=np.arange(4200)/rate
 put(f,.16*rng.normal(size=len(r))*np.exp(-r*72)+.22*np.sin(6.283*330*r)*np.exp(-r*80))
base=0
for s in p['shots']:
 for title in s['titles']:
  older=s['cues'][0]['ref']=='Ha'
  with tempfile.TemporaryDirectory() as tmp:
   path=tmp+'/line.aiff'
   sp.run(['say','-v','Linh','-r','170' if older else '183','-o',path,title['copy'].strip('…')],check=True)
   def read(filt):
    return np.frombuffer(sp.check_output(['ffmpeg','-loglevel','error','-i',path,'-af',filt,'-ar',str(rate),'-ac','1','-f','f32le','-']),dtype='<f4')
   filt='aresample=48000,asetrate='+str(43700 if older else 50300)+',aresample=48000,highpass=f=85'
   a=read(filt); target=at(title['stop']-title['start']-2)
   if len(a)>target:a=read(filt+',atempo='+str(len(a)/target))
   print(s['id'],round(len(a)/rate,2),round(target/rate,2))
   a=a*.61/max(abs(a))
   put(base+title['start'],a)
   put(base+title['start']+1.4,a*.08)
 base+=s['frames']
mix[-rate:]*=np.linspace(1,0,rate)
with wave.open('mix.wav','wb') as w:
 w.setparams((1,2,rate,0,'NONE',''));w.writeframes((mix.clip(-1,1)*32767).astype('<i2').tobytes())
