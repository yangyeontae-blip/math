import base64,json,subprocess,sys,time,urllib.request,urllib.error,pathlib,itertools,io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
W=pathlib.Path('/Users/yeontae/뽀짝/베리숲 앱만들기/math-gear-art-1215')
D=pathlib.Path('/tmp/g2/raw')
P='project-51b564b4-feb3-4f29-986'
LOCS=['us-central1','us-east1','us-west1','europe-west4','us-east5','us-south1','europe-west1','us-west4','europe-north1','global','us-east4']
rot=itertools.count();tok={'t':None,'at':0}
def token():
    if time.time()-tok['at']>1500:
        tok['t']=subprocess.run(['gcloud','auth','print-access-token'],capture_output=True,text=True).stdout.strip();tok['at']=time.time()
    return tok['t']
def url(loc):
    host='aiplatform.googleapis.com' if loc=='global' else f'{loc}-aiplatform.googleapis.com'
    return f'https://{host}/v1/projects/{P}/locations/{loc}/publishers/google/models/gemini-2.5-flash-image:generateContent'
KIND={'weapon':'a handheld weapon/tool item','outfit':'a costume outfit shown floating on its own (no body), front view','pet':'a cute chibi 3-head-tall animal pet character, front 3/4 view, big eyes with white highlights, tiny blush, happy expression, ears and tail clearly visible','ride':'a rideable mount/vehicle shown in side view with a clear saddle or seat spot','potion':'a potion bottle or food item'}
RAR={'common':'simple and clean, no glow','rare':'a little extra detail and a faint mint sparkle','epic':'richer ornament and a soft blue shimmer, two tiny sparkles','unique':'ornate details, glowing purple-pink aura and several sparkles','legendary':'most luxurious: gold filigree, radiant golden aura, floating stars and light rays, jewel highlights'}
def prompt(it):
    return (f"Redraw the attached game item icon as a polished, premium mobile-game icon (Animal Crossing Pocket Camp / Brawl Stars quality) with the SAME design, SAME main colors and SAME motif, but crisper and more beautiful: hand-painted gouache + soft watercolor storybook style, soft warm brown outline of consistent thickness, clean cel-shaded highlights and gentle soft shading, richer material texture, a strong silhouette. "
    f"Item: {it['name']} — {it['desc']} ({KIND[it['kind']]}). Main color {it['color'].split('/')[0].strip()}. Rarity feel: {RAR[it['rar']]}. "
    "Single object, centered, filling about 82% of the square canvas, slight 3/4 angle, plain pure white background, NO shadow on the ground, ABSOLUTELY NO text, letters, numbers or frames.")
def gen(it,k=0):
    key=f"{it['kind']}-{it['id']}"
    out=D/f'{key}_{k}.png'
    if out.exists():return
    ref=Image.open(W/f'public/art/berry-items-v3/{key}.webp').convert('RGBA')
    bg=Image.new('RGBA',ref.size,(255,255,255,255));bg.alpha_composite(ref);bg=bg.convert('RGB').resize((512,512),Image.LANCZOS)
    b=io.BytesIO();bg.save(b,'PNG')
    parts=[{'inlineData':{'mimeType':'image/png','data':base64.b64encode(b.getvalue()).decode()}},{'text':prompt(it)}]
    body={'contents':[{'role':'user','parts':parts}],'generationConfig':{'responseModalities':['IMAGE'],'temperature':0.8}}
    for a in range(14):
        loc=LOCS[next(rot)%len(LOCS)]
        req=urllib.request.Request(url(loc),data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+token(),'Content-Type':'application/json'})
        try:
            r=json.load(urllib.request.urlopen(req,timeout=150))
            for c in r.get('candidates',[]):
                for p in c.get('content',{}).get('parts',[]):
                    if 'inlineData' in p:out.write_bytes(base64.b64decode(p['inlineData']['data']));print('ok',key,loc,flush=True);return
            print('빈응답',key,loc,flush=True)
        except urllib.error.HTTPError as e:print('HTTP',e.code,loc,key,flush=True);time.sleep(6)
        except Exception as e:print('ERR',e,key,flush=True);time.sleep(6)
    print('실패',key,flush=True)
if __name__=='__main__':
    items=json.load(open('/tmp/g2/items.json'))
    sel=sys.argv[1:]
    todo=[i for i in items if i['kind'] in ('weapon','outfit','pet','ride','potion') and (not sel or f"{i['kind']}-{i['id']}" in sel or sel==['all'])]
    n=3
    with ThreadPoolExecutor(n) as ex:list(ex.map(gen,todo))
