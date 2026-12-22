"""Separate sky, silhouette, and brushwork samples for the collage synthesizer.
All source media are museum-verified public domain; stock plates are not runtime scenes.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageOps,ImageEnhance
import numpy as np,json
P=Path(__file__).resolve().parents[1];D=P/'source-material';out=P/'dist/assets/pigments';out.mkdir(exist_ok=True,parents=True)
# Approximate skyline in original normalized coordinates, refined against real brush edges.
horiz={
'10154':[.31,.26,.20,.26,.2,.29,.22,.14,.25,.22,.19,.18,.19,.14,.13,.17,.16],
'10480':[.03,.04,.09,.27,.38,.39,.52,.51,.66,.64,.66,.79,.77,.72,.60,.59,.60],
'10481':[.28,.30,.22,.13,.30,.27,.20,.10,.14,.10,.12,.16,.15,.10,.16,.06,.01],
'10497':[.48,.50,.54,.50,.55,.56,.53,.60,.60,.61,.60,.61,.60,.61,.59,.59,.60],
'10482':[.46,.44,.43,.42,.33,.34,.26,.25,.24,.24,.24,.26,.27,.45,.44,.10,.04],
'10500':[.42,.36,.31,.32,.31,.24,.31,.28,.35,.34,.37,.38,.04,.11,.25,.25,.22],
'435839':[.46,.47,.50,.55,.58,.62,.62,.64,.62,.58,.22,.09,.64,.57,.52,.49,.43],
'436535':[.72,.69,.62,.60,.57,.63,.63,.60,.60,.55,.49,.52,.52,.30,.05,.20,.51],
'436598':[.63,.62,.56,.55,.55,.53,.55,.51,.40,.51,.34,.55,.60,.60,.62,.60,.63],
'438100':[.05,.31,.42,.43,.45,.47,.48,.49,.52,.51,.50,.48,.40,.39,.37,.36,.34],
'46089':[.65,.61,.57,.57,.59,.52,.58,.63,.67,.66,.70,.74,.72,.70,.70,.70,.65],
'52186':[.68,.67,.68,.68,.69,.67,.68,.71,.67,.70,.67,.65,.62,.31,.06,.01,.01],
'61374':[.392,.376,.395,.413,.392,.395,.395,.405,.421,.392,.368,.400,.366,.313,.258,.216,.168],
'61378':[.44,.44,.41,.41,.43,.44,.46,.48,.45,.45,.46,.44,.47,.45,.46,.46,.43],
'46655':[.36,.33,.35,.39,.41,.41,.40,.44,.43,.39,.20,.19,.17,.18,.21,.36,.50],
'163323':[.41,.41,.40,.42,.44,.43,.42,.43,.45,.44,.42,.41,.44,.44,.45,.45,.44]}
# Handmade source mask uses a smooth coarse guide + color/texture boundary refinement.
for name,g in horiz.items():
 if not (D/f'{name}.webp').exists():continue
 im=Image.open(D/f'{name}.webp').convert('RGB');im.thumbnail((1100,900));w,h=im.size;im=ImageEnhance.Color(im).enhance(1.23);im=ImageEnhance.Contrast(im).enhance(1.03)
 px=np.asarray(im,dtype=float);blur=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)),dtype=float);ed=np.linalg.norm(np.diff(blur,axis=0,prepend=blur[0:1]),axis=2)
 guide=np.interp(np.arange(w),np.linspace(0,w-1,len(g)),g)*h;mask=np.zeros((h,w),np.uint8);grid=np.arange(h)
 # Greedy adaptive contour with a soft prior; robust to cottony cloud texture.
 cuts=[]
 for x in range(w):
  noise=.025*h; score=ed[:,x]-((grid-guide[x])/noise)**2*4
  cuts.append(float(np.argmax(score)))
 # Smooth ridge traces along their own geometry; avoid isolated vertical comb artifacts.
 padded=np.pad(np.array(cuts),9,mode='edge');cuts=np.array([np.median(padded[x:x+19]) for x in range(w)]);gk=np.exp(-np.arange(-12,13)**2/36);gk/=gk.sum();cuts=np.convolve(np.pad(cuts,12,mode='edge'),gk,mode='valid')
 for x,cut in enumerate(cuts):
  a=np.clip((grid-cut+3)/13,0,1);a=a*a*(3-2*a);mask[:,x]=(255*a).astype(np.uint8)
 if name=='61374':
  # Keep both isolated boat masts above the masked shoreline. Use warm pigment only,
  # so the original blue sky cannot leave a halo against the newly composed skyline.
  Y,X=np.mgrid[0:h,0:w];u=X/w;v=Y/h
  warmth=np.clip((px[:,:,0]-px[:,:,2]-9)/55,0,1)
  for ax,ay,bx,by in [(.366,.155,.398,.730),(.302,.346,.338,.858)]:
   cen=ax+(v-ay)*(bx-ax)/(by-ay)
   shaft=np.clip((.008-np.abs(u-cen))/.004,0,1)*np.clip((v-ay)/.008,0,1)*np.clip((by-v)/.01,0,1)*warmth
   mask=np.maximum(mask,np.uint8(255*shaft))
 fg=im.convert('RGBA');m=Image.fromarray(mask).filter(ImageFilter.GaussianBlur(1.25));fg.putalpha(m);fg.save(out/(name+'-ground.webp'),quality=89,method=6)
 # Sky is image-wide only for sections whose top portion actually contains sky.
 if name in {'10154','10497','46089','61374','61378','436535','10482','52186','163323','438100'}:
  sy=.23 if name in {'438100','436535','52186','163323'} else .29
  lx=.18 if name in {'438100','10497'} else .05;rx=.74 if name in {'52186','436535'} else .96
  sky=im.crop((int(w*lx),0,int(w*rx),int(h*sy)));sky.thumbnail((900,420));sky.save(out/(name+'-sky.webp'),quality=86)
# Painterly flower bank (we use half of the painted garden, not a complete Monet).
im=Image.open(D/'52189.webp').convert('RGB');w,h=im.size;im=im.crop((0,int(h*.19),int(w*.44),int(h*.91)));w,h=im.size;a=np.asarray(im,dtype=float)
X,Y=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h));s=.16+.64*X**1.5+.04*np.sin(X*18)+.025*np.sin(X*55);edge=np.clip((Y-s)*10+.15,0,1)*np.clip((1-X)*7,0,1);im=ImageEnhance.Color(im).enhance(1.38).convert('RGBA');im.putalpha(Image.fromarray(np.uint8(edge*255)).filter(ImageFilter.GaussianBlur(1.3)));im.save(out/'flowers.webp',quality=91)
print('Prepared',len(list(out.glob('*.webp'))),'source fragments')

# A single tiny atlas is loaded only for the immediate-resolution pass while a
# worker paints the full canvases. The live renderer uses matching cell coordinates.
src=sorted(out.glob('*.webp'));tw,th,cols=224,152,6
sheet=Image.new('RGBA',(tw*cols,th*((len(src)+cols-1)//cols)));lookup={}
for idx,f in enumerate(src):
 im=Image.open(f).convert('RGBA').resize((tw,th),Image.Resampling.LANCZOS)
 x=idx%cols*tw;y=idx//cols*th;sheet.paste(im,(x,y));lookup[f.stem]=[x,y,tw,th]
sheet.save(out.parent/'pigments-mini.webp',quality=80,method=6)
(out.parent/'pigments-mini.json').write_text(json.dumps(lookup))
