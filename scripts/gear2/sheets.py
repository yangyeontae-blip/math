# Codex 이미지로 4종씩 2x2 시트를 그려 잘라 gear2에 저장. 사용: python3 sheets.py run|cut [키...]
import json,sys,subprocess,pathlib
from concurrent.futures import ThreadPoolExecutor
W=pathlib.Path('/Users/yeontae/뽀짝/베리숲 앱만들기/math-gear-art-1215')
S=pathlib.Path('/tmp/g2/sheets');S.mkdir(parents=True,exist_ok=True)
KIND={'weapon':'handheld weapon/tool','outfit':'costume outfit floating alone (no body), front view','pet':'cute chibi 3-head-tall animal pet, front 3/4 view, big eyes with white highlights, ears and tail visible, happy','ride':'rideable mount/vehicle, side view with clear saddle/seat','potion':'potion bottle or food item'}
RAR={'common':'simple, no glow','rare':'extra detail, faint mint sparkle','epic':'richer ornament, soft blue shimmer, two tiny sparkles','unique':'ornate, glowing purple-pink aura, several sparkles','legendary':'most luxurious: gold filigree, radiant golden aura, floating stars, jewel highlights'}
items=json.load(open(W/'scripts/gear2/items.json'))
done={p.stem for p in (W/'public/art/gear2').glob('*.webp')}
def keyof(i):return f"{i['kind']}-{i['id']}"
def batches(sel):
    todo=[i for i in items if i['kind'] in KIND and keyof(i) not in done and (not sel or keyof(i) in sel)]
    todo.sort(key=lambda i:(i['kind'],i['id']))
    return [todo[n:n+4] for n in range(0,len(todo),4)]
def run(b,n):
    out=S/f'{keyof(b[0])}.png'
    if out.exists():return
    lines=[]
    for pos,i in zip(['top-left','top-right','bottom-left','bottom-right'],b):
        k=keyof(i)
        lines.append(f"- {pos}: \"{i['name']}\" ({KIND[i['kind']]}). {i['desc']}. main color {i['color'].split('/')[0].strip()}. rarity feel: {RAR[i['rar']]}. Old rough icon to keep the same design/motif: {W}/public/art/berry-items-v3/{k}.webp (open and look at it first)")
    p=("Use your image generation tool to make ONE image: a clean 2x2 grid sheet of 4 separate premium mobile-game item icons (Animal Crossing Pocket Camp / Brawl Stars quality). Style: hand-painted gouache + soft watercolor storybook, soft warm brown outline of consistent thickness, gentle cel shading, rich material texture, strong silhouette. "
    "Each icon is a single object, centered in its own quadrant, filling ~75% of the quadrant, plain pure white background everywhere, wide white gap between icons so they never touch, NO shadows on ground, NO text/letters/numbers/frames/grid lines. The four items:\n"+"\n".join(lines)+
    f"\nSave the final image as PNG to {out} (square). Reply only 'done'.")
    (S/(keyof(b[0])+'.json')).write_text(json.dumps([keyof(i) for i in b]))
    rq=S/f'{keyof(b[0])}.txt';rq.write_text(p)
    for t in range(2):
        r=subprocess.run(['python3','-X','utf8',str(pathlib.Path.home()/'.claude/scripts/codex_worker.py'),'--cd',str(S),'--prompt-file',str(rq)],capture_output=True,text=True,timeout=900)
        if out.exists():print('ok',n,[keyof(i) for i in b],flush=True);return
        print('retry',n,r.stdout[-200:],flush=True)
    print('FAIL',n,flush=True)
def cutall():
    import importlib.util
    from PIL import Image
    sys.argv=[sys.argv[0]]
    spec=importlib.util.spec_from_file_location('c',str(W/'scripts/gear2/cutlib.py'));c=importlib.util.module_from_spec(spec);spec.loader.exec_module(c)
    O=W/'public/art/gear2'
    for f in sorted(S.glob('*.png')):
        names=json.loads((S/(f.stem+'.json')).read_text()) if (S/(f.stem+'.json')).exists() else None
        if not names:continue
        im=Image.open(f).convert('RGB');w,h=im.size
        for k,(x,y) in zip(names,[(0,0),(1,0),(0,1),(1,1)]):
            q=im.crop((x*w//2,y*h//2,(x+1)*w//2,(y+1)*h//2));r=c.cut_img(q)
            if r:r.save(O/f'{k}.webp',quality=90,method=6);print('cut',k)

if __name__=='__main__':
    sel=sys.argv[2:]
    bs=batches(sel)
    if sys.argv[1]=='cut':cutall()
    if sys.argv[1]=='run':
        with ThreadPoolExecutor(4) as ex:list(ex.map(lambda a:run(*a),[(b,n) for n,b in enumerate(bs)]))
