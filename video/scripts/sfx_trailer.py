import numpy as np, wave, sys
SR=48000; FPS=30
B=30*60/128
def beats(n): return int(np.floor(n*B+0.5))
HOOK=beats(10)            # impact frame
cutlen=[beats(8)]*10+[beats(10)]
starts=[HOOK]
for L in cutlen[:-1]: starts.append(starts[-1]+L)
total=HOOK+sum(cutlen)
N=int(total/FPS*SR)+SR
L=np.zeros(N);R=np.zeros(N)
rng=np.random.default_rng(7)
def put(sig,t,g=1.0,pan=0.0):
    i=int(t*SR); n=min(len(sig),N-i)
    if n<=0: return
    L[i:i+n]+=sig[:n]*g*(1-max(pan,0)); R[i:i+n]+=sig[:n]*g*(1+min(pan,0))
def env(n,a,d): 
    t=np.arange(n)/SR; e=np.minimum(t/a,1)*np.exp(-t/d); return e
def lp(x,k):  # simple one-pole
    a=np.broadcast_to(np.asarray(k,float),x.shape); y=np.zeros_like(x); v=0.0
    for i in range(len(x)):
        v+=a[i]*(x[i]-v); y[i]=v
    return y
def noise(n): return rng.standard_normal(n)
# riser 1.0s -> 4.2s, then silence till impact
t0=1.0; t1=HOOK/FPS-0.5
n=int((t1-t0)*SR); t=np.arange(n)/SR; p=t/(t1-t0)
f=180*(1+p**2*7); ph=2*np.pi*np.cumsum(f)/SR
r=np.sin(ph)*0.5+np.sin(ph*1.5)*0.2
nz=noise(n); hp=nz-lp(nz,0.02+0.4*0.0)  # bright noise
r=r+hp*0.25*p
r*=p**2.2*np.minimum((1-p)*40,1)
put(r,t0,0.30)
# low drone (very quiet) 0..4.2
n=int(t1*SR); t=np.arange(n)/SR
d=(np.sin(2*np.pi*55*t)+0.5*np.sin(2*np.pi*82.5*t))*np.minimum(t/1.5,1)*np.minimum((t1-t)*20,1)
put(d,0,0.05)
# impact
def impact(t,g=1.0):
    n=int(2.6*SR); tt=np.arange(n)/SR
    f=38+90*np.exp(-tt*9); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/0.9)
    b=lp(noise(n),0.25)*np.exp(-tt/0.35)*0.8
    c=(noise(n)-lp(noise(n),0.3))*np.exp(-tt/0.06)*0.5
    x=s+b*0.6+c; x[:int(0.002*SR)]*=np.linspace(0,1,int(0.002*SR))
    put(x,t,g)
impact(HOOK/FPS,0.85)
def tick(t,g=0.5,fr=1800):
    n=int(0.05*SR); tt=np.arange(n)/SR; put(np.sin(2*np.pi*fr*tt)*np.exp(-tt/0.008),t,g)
def step(t,g=0.5,pan=0):
    n=int(0.14*SR); tt=np.arange(n)/SR
    put(lp(noise(n),0.08)*np.exp(-tt/0.035)+np.sin(2*np.pi*70*tt)*np.exp(-tt/0.05)*0.7,t,g,pan)
def bell(t,g=0.4,f0=880):
    n=int(2.2*SR); tt=np.arange(n)/SR
    x=sum(a*np.sin(2*np.pi*f0*m*tt)*np.exp(-tt/(1.2/m**0.6)) for m,a in [(1,1),(2.76,.5),(5.4,.25),(8.9,.12)])
    put(x,t,g)
def whoosh(t,dur=0.7,g=0.4):
    n=int(dur*SR); tt=np.arange(n)/SR; p=tt/dur
    x=lp(noise(n),0.02+0.3*p)*np.sin(np.pi*p)**1.5; put(x*3,t,g)
S=lambda k: starts[k]/FPS
# per cut sfx (k index: 0 plaza hook,1 walk,2 battle,3 shop,4 potion,5 count2000,6 xmas,7 phone,8 wipe,9 count152 -> note cuts list is 10 incl end)
for k in range(1,11): whoosh(S(k)-0.12,0.35,0.22)
for i in range(6): step(S(1)+0.5+i*0.46,0.35,(-0.2 if i%2 else 0.2))
for i in range(3): impact_t=S(2)+0.9+i*0.9; put(lp(noise(9600),0.1)*np.exp(-np.arange(9600)/SR/0.06)*3,impact_t,0.4); tick(impact_t,0.35,300)
bell(S(3)+0.6,0.30,1046)
tick(S(4)+0.7,0.5); tick(S(4)+1.5,0.4,2400); bell(S(4)+1.5,0.2,1568)
for i in range(18): tick(S(5)+0.4+i*0.11,0.22,1200+i*40)
bell(S(6)+0.5,0.28,784)
tick(S(7)+0.6,0.5,1500); tick(S(7)+1.1,0.35,1500)
whoosh(S(8)+1.0,0.6,0.35); tick(S(8)+1.6,0.4,2000)
for i in range(14): tick(S(9)+0.4+i*0.13,0.22,1200+i*40)
# end card chord
for f0,g in [(523,0.22),(659,0.18),(784,0.18)]: bell(S(10-1)+0.0 if False else starts[9]/FPS+0.0,g,f0) if False else None
bell(total/FPS-4.2+0.2,0.28,1046); bell(total/FPS-4.2+0.35,0.18,1568)
m=max(abs(L).max(),abs(R).max()); L/=max(m,1);R/=max(m,1)
out=(np.stack([L,R],1)*0.9*32767).astype('<i2')
with wave.open('public/audio/sfx_trailer.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(out.tobytes())
print(total, total/FPS, starts)
