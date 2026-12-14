import numpy as np, json, wave
from scipy.signal import butter,sosfilt
p=json.load(open('project.json'))
R=48000
N=p['total']*2000
rng=np.random.default_rng(144)
M=np.zeros((N,2))
pi=np.pi
def tsec(d):return np.arange(int(d*R))/R
def osc(x):return np.sin(pi*2*x)
def noise(t,lo,hi):return sosfilt(butter(2,[lo,hi],fs=R,btype='band',output='sos'),rng.standard_normal(len(t)))
def play(f,x,pan=0):
 start=int(round(f*2000));n=min(len(x),N-start)
 if n<=0:return
 M[start:start+n,0]+=x[:n]*np.sqrt((1-pan)*.5)
 M[start:start+n,1]+=x[:n]*np.sqrt((1+pan)*.5)
def note(f,hz,d,g,pan=0):
 t=tsec(d);a=np.minimum(t*125,1)*np.exp(-5*t/d)
 x=(osc(t*hz)+.26*osc(t*hz*2.003)+.1*osc(t*hz*4.02))*a*g
 play(f,x,pan)
 play(f+7.5,.21*x,-pan)
 play(f+15,.12*x,pan)
def kick(f,g=1):
 t=tsec(.39)
 play(f,g*(.78*osc(48*t+3.6*(1-np.exp(-49*t)))*np.exp(-11*t)+.28*noise(t,2200,8100)*np.exp(-157*t)))
def burst(f,g=.18,d=.31):
 t=tsec(d)
 play(f,g*noise(t,340,10800)*np.exp(-t*5/d))
def rush(f,d,pan):
 t=tsec(d)
 u=t/d
 x=(.31*noise(t,120,2300)+.085*osc(440*t-155*t*u))*np.sin(pi*u)**3
 play(f,x,(u*2-1)*pan)
def tab(f):
 burst(f,.69,.09);burst(f+2,.33,.17)
 for h in (1144,2180,3271):note(f,h,.18,.086)
 t=tsec(.95)
 play(f+1,noise(t,3500,14200)*.24*np.exp(-3.4*t))
for j in range(5):note(99+4*j,590+30*j,.12,.098)
for f in [0,40,60,80,120,640,1260,1320]:
 kick(f,.89);note(f,55,1.48,.33)
for f in [40,140,1280]:tab(f+4)
for b in range(16,124):
 if b in (64,65,66,67,68,97,98,99,100,101):continue
 f=b*10
 kick(f,.92)
 if b%2:
  burst(f,.37,.23);note(f,184,.14,.18)
 t=tsec(.13)
 play(f+5,noise(t,6800,15300)*np.exp(-43*t)*.24,(-1)**b*.45)
 if b>=80:burst(f+7.5,.08,.045)
 hz=55*2**([0,0,-2,3,0,7,3,-2][b//4%8]/12)
 t=tsec(.285)
 x=np.tanh(2.1*osc(hz*t)+.56*osc(hz*2*t)+.28*osc(hz*3*t))*.257*np.minimum(35*t,1)*np.exp(-8*t)
 play(f+3,x)
 if b%4 in [0,3] or b>=96:
  note(f+5,hz*(4 if b%4!=3 else 8),.46,.102,(-1)**b*.53)
for f in [501,511,992,1001,1011,1140,1150]:kick(f,.8);burst(f,.18,.17)
for j,h in enumerate([220,330,440,659.25]):note(1320+j*3,h,3.81,.19,j*.26-.39)
# Continuous fictional engine, shaped by distance, gear changes and camera placement.
s0=0;phase=0
for s in p['shots']:
 v=s['cut'].split(' · ')[-1]
 t=tsec(s['frames']/24);f=t*24+s0;u=t/(s['frames']/24)
 gear=(f-160)%39
 hz=np.where(f<160,105+65*np.sin(f*.063)**4,295+gear*3+33*osc(f/167))
 if v in ['fly','line','sweep']:hz*=1.15-.34*u;rush(s0,s['frames']/24,.85)
 phi=phase+np.cumsum(hz/R);phase=phi[-1]
 a=(osc(phi)+.46*osc(phi*2.01)+.27*osc(phi*3)+.55*osc(phi*.5)+.28*osc(phi*.25))*(.92+.08*osc(f*1.31))
 gain=.129 if v in ('pov','rear','eyes','kerb','launch') else .083
 if s['actors'][0]['ref']=='rb':gain=0
 elif s0<160:gain=.039
 if v in ('pair','top','aerial'):gain*=.58
 if v in ('fly','line'):gain*=.42+1.5*np.sin(pi*u)**4
 env=gain*np.minimum(1,np.minimum(u,1-u)*31)*np.where(gear<2,.28,1.)
 x=(a+.63*noise(t,90,2100))*env
 play(s0,x,np.sin(u*pi)*.24)
 if 800<=s0<1160:play(s0,.46*env*osc(phi*1.07),-.67)
 if v in ['kerb','arc','rubber'] and s0>160:play(s0,.052*np.sin(pi*u)*osc(905*t+osc(t*5)))
 s0+=s['frames']
for f in [151,314,468,785,945,1115,1237,1305]:rush(f,.64,.8)
M[-R:]*=np.linspace(1,0,R)[:,None]
A=np.tanh(M*1.27)*.94
with wave.open('mix.wav','wb') as w:
 w.setparams((2,2,R,0,'NONE',''));w.writeframes((A*32767).astype('<i2').tobytes())
