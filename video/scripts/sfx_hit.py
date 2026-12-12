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
# impact frame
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
N=int(2.6*SR)+10
L=np.zeros(N);R=np.zeros(N)
impact(0,0.8)
m=max(abs(L).max(),1); L/=m;R/=m
out=(np.stack([L,R],1)*0.8*32767).astype('<i2')
with wave.open('public/audio/sfx_hit.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(out.tobytes())
