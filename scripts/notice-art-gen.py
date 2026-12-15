import base64, json, subprocess, time, urllib.request, urllib.error, pathlib, itertools
from concurrent.futures import ThreadPoolExecutor
D = pathlib.Path('/tmp/np/raw'); D.mkdir(exist_ok=True)
P = 'project-51b564b4-feb3-4f29-986'
LOCS = ['us-central1','us-east1','us-west1','europe-west4','us-east5','us-south1','europe-west1','us-west4','europe-north1','global','us-east4']
rot = itertools.count(); tok = {'t':None,'at':0}
def token():
    if time.time()-tok['at']>1500:
        tok['t']=subprocess.run(['gcloud','auth','print-access-token'],capture_output=True,text=True).stdout.strip(); tok['at']=time.time()
    return tok['t']
def url(loc):
    host='aiplatform.googleapis.com' if loc=='global' else f'{loc}-aiplatform.googleapis.com'
    return f'https://{host}/v1/projects/{P}/locations/{loc}/publishers/google/models/gemini-2.5-flash-image:generateContent'
R=[base64.b64encode(open('/tmp/np/ref0.jpg','rb').read()).decode()]
STYLE=("Warm storybook watercolor and gouache illustration for a children's math adventure game, soft sunlit colors, gentle outlines, Ghibli-like cozy meadow feeling. "
"The cute light caramel-apricot toy poodle from the attached reference image is the hero character (same fur, cream muzzle, big glossy dark eyes), drawn large. "
"ABSOLUTELY NO text, letters, numbers or signs with writing anywhere. No humans' faces. Composition: ")
J={'move':"wide 4:3 scene. The poodle with a tiny red backpack stands proudly on a flower path in front of a charming new cottage with a round door and strawberry-shaped roof on a green hill, a small wooden moving cart with a glowing golden treasure chest beside it, sunrise sky, sparkles, lots of empty sky space at top for a title.",
'thanks':"wide 4:3 scene. The poodle happily hugging a big pink heart-shaped letter beside a bright red mailbox, a little blue bird perched on the mailbox, flowers and floating hearts and strawberries, soft sky with empty space at top for a title.",
's1':"square icon-like illustration on a plain soft cream background: a big round brass gear (settings cog) with small green leaves, a tiny poodle paw touching it.",
's2':"square icon-like illustration on a plain soft cream background: a wooden treasure box receiving a glowing golden download arrow-less beam of light from above, a small paper scroll file with a strawberry stamp inside.",
's3':"square icon-like illustration on a plain soft cream background: a cozy cottage door with a strawberry roof and a small golden key, poodle ear peeking from the side."}
def gen(name,k):
    out=D/f'{name}_{k}.png'
    if out.exists(): return
    parts=[{'inlineData':{'mimeType':'image/jpeg','data':r}} for r in R]+[{'text':STYLE+J[name]}]
    body={'contents':[{'role':'user','parts':parts}],'generationConfig':{'responseModalities':['IMAGE'],'temperature':0.9}}
    for attempt in range(14):
        loc=LOCS[next(rot)%len(LOCS)]
        req=urllib.request.Request(url(loc),data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+token(),'Content-Type':'application/json'})
        try:
            r=json.load(urllib.request.urlopen(req,timeout=150))
            for c in r.get('candidates',[]):
                for p in c.get('content',{}).get('parts',[]):
                    if 'inlineData' in p: out.write_bytes(base64.b64decode(p['inlineData']['data'])); print('ok',out.name,loc,flush=True); return
            print('빈응답',name,loc,flush=True)
        except urllib.error.HTTPError as e: print('HTTP',e.code,loc,name,flush=True); time.sleep(2)
        except Exception as e: print('ERR',e,name,flush=True); time.sleep(2)
jobs=[(n,k) for n in J for k in range(2 if n in('move','thanks') else 1)]
with ThreadPoolExecutor(3) as ex: list(ex.map(lambda a: gen(*a),jobs))
