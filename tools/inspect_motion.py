"""Create an actual-scale detail strip and measure high-frequency content of the sampled passage."""
from PIL import Image,ImageDraw,ImageFont
import numpy as np, json,sys
from pathlib import Path
p=Path(sys.argv[1]);d=Path(__file__).resolve().parents[1]/'docs'
fontloc='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font=lambda n:ImageFont.truetype(fontloc,n)
dark='#182521';white='#f6edda';accent='#e6be71'
stages=[0,5,15,34,48,68,82,92,97];labels=['Opening','5%','15%','35%','50%','70%','85%','95%','100% • fully inside']
size=(1016,963);s=Image.new('RGB',size,dark);g=ImageDraw.Draw(s)
g.text((15,10),'THE PAINTED STROKE',font=font(23),fill=white)
g.text((16,42),'One physical brushmark: Riviera water → Venetian canal. Actual renderer frames.',font=font(14),fill=accent)
rows=[];cW=326
for k,(i,label) in enumerate(zip(stages,labels)):
 im=Image.open(p/f'frame-{i}.png').convert('RGB');W,H=im.size
 xp=14+k%3*335;yp=70+k//3*226
 s.paste(im.resize((cW,196),Image.Resampling.LANCZOS),(xp,yp));g.text((xp+3,yp+199),label,font=font(13),fill=white)
 a=np.asarray(im,dtype=np.float32);L=.24*a[:,:,0]+.64*a[:,:,1]+.12*a[:,:,2];lap=np.abs(4*L[1:-1,1:-1]-L[:-2,1:-1]-L[2:,1:-1]-L[1:-1,:-2]-L[1:-1,2:]);blocks=[]
 for y in range(4,lap.shape[0]-46,48):
  for x in range(4,lap.shape[1]-46,48):blocks.append(float(np.mean(lap[y:y+48,x:x+48])))
 rows.append({'progress':round(min(i/(167*.58),1),3),'mean_laplacian':round(float(lap.mean()),2),'median_48px_patch':round(float(np.median(blocks)),2)})
g.text((16,749),'Native 1:1 crops (no resizing or sharpening)',font=font(15),fill=accent)
for k,(i,cx,cy,n) in enumerate([(0,.63,.52,'Starting foliage'),(48,.66,.25,'Foliage at 50%'),(68,.62,.63,'Canal at 70%'),(97,.56,.56,'Canal at 100%')]):
 im=Image.open(p/f'frame-{i}.png').convert('RGB');x=int(im.width*cx);y=int(im.height*cy);crop=im.crop((x-119,y-71,x+120,y+71));xp=16+k*249;s.paste(crop,(xp,779));g.text((xp,927),n,font=font(13),fill=white)
s.save(d/'detail-journeys.jpg',quality=94,optimize=True);(d/'sharpness.json').write_text(json.dumps({'description':'Mean absolute four-neighbour Laplacian on uncompressed 8-bit luminance; spatial detail indicator, not a perception or motion guarantee.','sample':'640x426, established seed Aurelia, single water brushstroke, source frame sequence; 48 px patch median.','samples':rows},indent=2)+'\n')
print(rows)
