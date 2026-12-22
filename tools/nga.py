"""Prepare public domain pigment studies from official NGA artworks. Run only for asset maintenance."""
from urllib.request import urlopen
from PIL import Image,ImageDraw
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import re,io,json,html
P=Path(__file__).resolve().parents[1];D=P/'source-material';D.mkdir(exist_ok=True)
urls=['52189-artists-garden-vetheuil','163323-green-wheat-fields-auvers','46655-seine-giverny','61374-bridge-argenteuil','46089-dogana-and-santa-maria-della-salute-venice','52186-argenteuil','61378-waterloo-bridge-london-sunset']
def run(u):
 url='https://www.nga.gov/artworks/'+u
 try:
  s=urlopen(url,timeout=22).read().decode()
  if not re.search(r'free and in the public domain',s,re.I):print('rights unverified',u,flush=True);return
  guid=re.search(r'<meta property="og:image" content="https://api.nga.gov/iiif/([^/]+)',s)[1]
  title=html.unescape(re.search(r'<meta property="og:title" content="([^"]+)',s)[1])
  src='https://api.nga.gov/iiif/'+guid+'/full/!1500,1200/0/default.jpg'
  b=urlopen(src,timeout=25).read();im=Image.open(io.BytesIO(b)).convert('RGB');im.thumbnail((1400,1120));im.save(D/(u.split('-')[0]+'.webp'),quality=91)
  print(u,im.size,title,flush=True);return dict(id=u.split('-')[0],title=title,source=url,image=src,rights='Public domain per NGA artwork media statement')
 except Exception as e: print(u,str(e),flush=True)
with ThreadPoolExecutor(max_workers=5) as ex: results=[x for x in ex.map(run,urls) if x]
(P/'docs/nga.json').write_text(json.dumps(results,indent=2))
l=sorted(D.glob('*.webp'));o=Image.new('RGB',(800,max(1,(len(l)+3)//4)*170),'#252422');d=ImageDraw.Draw(o)
for j,path in enumerate(l):
 im=Image.open(path);im.thumbnail((198,145));x=(j%4)*200;y=(j//4)*170;o.paste(im,(x,y));d.text((x,y+145),path.stem)
o.save('/tmp/inf-all.jpg')
