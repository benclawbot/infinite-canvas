"""Prepare attributed CC0 Open Access pigment source plates. No images fetched at runtime."""
import urllib.request as q, json, io, concurrent.futures, os, sys
from pathlib import Path
from PIL import Image,ImageEnhance,ImageDraw
p=Path(__file__).resolve().parents[1]; dest=p/'source-material';dest.mkdir(exist_ok=True)
ids=[10154,10481,10480,10482,10497,10500,438100,436598,435839,436535,459711,437672]
def run(i):
 try:
  a=json.load(q.urlopen(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{i}',timeout=16))
  if not a.get('isPublicDomain') or not a.get('primaryImage'):return
  b=q.urlopen(a['primaryImage'],timeout=24).read()
  im=Image.open(io.BytesIO(b)).convert('RGB');im.thumbnail((1300,1050)); dx=int(im.width*.039);dy=int(im.height*.055);im=im.crop((dx,dy,im.width-dx,im.height-dy)); im.save(dest/f'{i}.webp',quality=90)
  print(i,a['title'],im.size,flush=True)
  return {k:a.get(k) for k in ('objectID','title','artistDisplayName','objectDate','objectURL','isPublicDomain','primaryImage')}
 except Exception as e:print(i,e,flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=7) as e: records=[r for r in e.map(run,ids) if r]
(p/'docs/plates.json').write_text(json.dumps(records,indent=2))
l=sorted(dest.glob('*.webp'));o=Image.new('RGB',(800,max(1,(len(l)+3)//4)*170),'#252422');d=ImageDraw.Draw(o)
for j,path in enumerate(l):
 im=Image.open(path); im.thumbnail((198,145));x=(j%4)*200;y=(j//4)*170;o.paste(im,(x,y));d.text((x,y+145),path.stem)
o.save('/tmp/inf-plates.jpg')
