import sys,pathlib,json
from PIL import Image,ImageFilter
from collections import deque
R=pathlib.Path('/tmp/g2/raw');O=pathlib.Path('/tmp/g2/out')
def cut(f):
    im=Image.open(f).convert('RGBA');w,h=im.size;px=im.load()
    seen=bytearray(w*h);q=deque([(0,0),(w-1,0),(0,h-1),(w-1,h-1)])
    while q:
        x,y=q.popleft()
        if x<0 or y<0 or x>=w or y>=h or seen[y*w+x]:continue
        seen[y*w+x]=1
        r,g,b,a=px[x,y]
        if min(r,g,b)<238:continue
        px[x,y]=(r,g,b,0);q.extend([(x+1,y),(x-1,y),(x,y+1),(x,y-1)])
    # soften edge: slight alpha blur
    a=im.getchannel('A').filter(ImageFilter.GaussianBlur(0.8));im.putalpha(a)
    bb=im.getbbox()
    if not bb:return None
    im=im.crop(bb);s=max(im.size);c=Image.new('RGBA',(s,s),(0,0,0,0));c.paste(im,((s-im.width)//2,(s-im.height)//2))
    pad=int(s*0.06);cc=Image.new('RGBA',(s+2*pad,s+2*pad),(0,0,0,0));cc.paste(c,(pad,pad))
    return cc.resize((256,256),Image.LANCZOS)
for f in sorted(R.glob('*_0.png')):
    k=f.stem[:-2];im=cut(f)
    if im:im.save(O/f'{k}.webp',quality=90,method=6)
