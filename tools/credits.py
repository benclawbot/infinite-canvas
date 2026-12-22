"""Build public attribution (HTML + Markdown) from the museum-supplied metadata."""
import json,html
from pathlib import Path
P=Path(__file__).resolve().parents[1]
met=json.loads((P/'docs/plates.json').read_text());nga=json.loads((P/'docs/nga.json').read_text())
used={p.name.split('-')[0] for p in (P/'dist/assets/pigments').glob('*-*.webp')}|{'52189'}
groups=[('The Metropolitan Museum of Art',[(x['title'],x['artistDisplayName']+', '+x['objectDate'],x['objectURL']) for x in met if str(x['objectID']) in used]),('National Gallery of Art',[(x['title'].rsplit(' by ',1)[0],x['title'].rsplit(' by ',1)[-1],x['source']) for x in nga if x['id'] in used])]
intro='The atlas combines independently masked or cropped public-domain source paintings with seeded compositions, new pigment treatments, hand-coded detail and directional brush marks. The scene titles in the atlas describe new compositions, not museum titles. Museums and artists are not affiliated with the app.'
e=html.escape
out=['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#192322"><title>Artist credits · Infinite Canvas</title><style>html{background:#172423;color:#f4edda;font:17px/1.6 system-ui,sans-serif}main{max-width:800px;margin:auto;padding:clamp(25px,6vw,90px) 24px 100px}h1,h2{font-family:Georgia,serif;font-weight:normal;line-height:1.12}h1{font-size:clamp(42px,8vw,78px);margin:25px 0}h2{margin-top:42px;font-size:32px}a{color:#f5ce92;text-underline-offset:4px}a:hover{color:white}p{color:#d2d7c5}li{padding:6px 0}small{color:#adb5a8;display:block}a:focus-visible{outline:2px solid #f5ce92}</style><main><a href="./">← Return to the painting</a><h1>Artist credits</h1><p>'+e(intro)+'</p>']
md=['# Pigment sources','',intro,'','The Met catalogue flags each used image as public domain. Each NGA artwork page linked below identifies its downloadable media as free and in the public domain. See [The Met Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access) and the [NGA Open Access policy](https://www.nga.gov/open-access-images.html).','']
for name,works in groups:
 out+=['<h2>'+e(name)+'</h2><ul>'];md+=['## '+name,'']
 for title,artist,url in works:
  out+=['<li><a href="'+e(url)+'">'+e(title)+'</a><small>'+e(artist)+'</small></li>'];md+=['- ['+title+']('+url+') · '+artist]
 out+=['</ul>'];md+=['']
out+=['<p>Catalog metadata and processing scripts are available in the <a href="https://github.com/benclawbot/infinite-canvas">project repository</a>.</p></main></html>']
(P/'dist/credits.html').write_text('\n'.join(out));(P/'docs/CREDITS.md').write_text('\n'.join(md)+'\n')
