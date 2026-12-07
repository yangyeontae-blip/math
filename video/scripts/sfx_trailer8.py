import numpy as np, wave, sys
SR=48000; FPS=30
B=30*60/128
def beats(n): return int(np.floor(n*B+0.5))
HOOK=0

total_f=beats(96); N=int(total_f/FPS*SR)+SR
L=np.zeros(N);R=np.zeros(N)
T=lambda b: b*60/128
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
def impact(t,g=1.0):
    n=int(2.6*SR); tt=np.arange(n)/SR
    f=38+90*np.exp(-tt*9); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/0.9)
    b=lp(noise(n),0.25)*np.exp(-tt/0.35)*0.8
    c=(noise(n)-lp(noise(n),0.3))*np.exp(-tt/0.06)*0.5
    x=s+b*0.6+c; x[:int(0.002*SR)]*=np.linspace(0,1,int(0.002*SR))
    put(x,t,g)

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
# riser b36 -> b68
t0=T(36); t1=T(68); n=int((t1-t0)*SR); t=np.arange(n)/SR; p=t/(t1-t0)
f=160*(1+p**2*8); ph=2*np.pi*np.cumsum(f)/SR
r=np.sin(ph)*0.5+np.sin(ph*1.5)*0.2
nz=noise(n); r=r+(nz-lp(nz,0.02))*0.22*p
r*=p**2.2*np.minimum((1-p)*40,1); put(r,t0,0.28)
impact(T(69),0.9)
for b in (8,16,28,36,41,47,52,57,62,64,66,73,80,88): whoosh(T(b)-0.1,0.3,0.16)
for i,b in enumerate((17,18,19,20)): tick(T(b)+0.0,0.4,1400+i*120)   # keypad
bell(T(24.5),0.28,1046); bell(T(24.5)+0.12,0.2,1568)                  # correct chime
for i in range(3): tick(T(30)+i*0.09,0.3,2200+i*300)                  # coins
tick(T(44),0.45,900)                                                  # outfit change
for i in range(6): step(T(47)+0.3+i*0.46,0.3,(-0.2 if i%2 else 0.2))
bell(T(54),0.3,784); bell(T(58),0.22,988)                             # xmas bells
tick(T(63),0.5,1500); tick(T(65),0.3,1700); tick(T(67),0.5,1300); whoosh(T(67)+0.1,0.3,0.3)
for i in range(18): tick(T(80)+0.2+i*0.12,0.2,1200+i*40)
bell(T(88)+0.2,0.28,1046); bell(T(88)+0.35,0.18,1568)
m=max(abs(L).max(),abs(R).max()); L/=max(m,1);R/=max(m,1)
out=(np.stack([L,R],1)*0.9*32767).astype('<i2')
with wave.open('public/audio/sfx_trailer8.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(out.tobytes())
print(total_f/FPS)
