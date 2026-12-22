"""Typeset the social/README banner over an actual engine render, not a mockup."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
import numpy as np
P=Path(__file__).resolve().parents[1]; W,H=1600,660
im=Image.open(P/'dist/assets/opening.webp').convert('RGB')
im=ImageOps.fit(im,(W,H),method=Image.Resampling.LANCZOS,centering=(.5,.78))
xx,yy=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H));alpha=np.clip((.78-xx)/.71,0,1)
alpha=(alpha*alpha*(3-2*alpha))*.92
tint=np.zeros((H,W,3));tint[:]=[19,29,36]
a=np.asarray(im)*(1-alpha[...,None])+tint*alpha[...,None];out=Image.fromarray(np.uint8(a)).convert('RGB')
d=ImageDraw.Draw(out)
def font(s,n,fallback):
 path=Path('/usr/share/fonts/truetype/artifacts')/s
 if not path.exists():path=Path('/usr/share/fonts/truetype/dejavu')/fallback
 return ImageFont.truetype(str(path),n)
roman=font('playfair-display/PlayfairDisplay_400Regular.ttf',146,'DejaVuSerif.ttf')
it=font('playfair-display/PlayfairDisplay_400Regular_Italic.ttf',146,'DejaVuSerif-Italic.ttf')
sans=font('jost/Jost_500Medium.ttf',20,'DejaVuSans.ttf');desc=font('jost/Jost_400Regular.ttf',32,'DejaVuSans.ttf')
def tracked(x,y,txt,f,spacing,color):
 for ch in txt:
  d.text((x,y),ch,font=f,fill=color,anchor='ls');x+=d.textlength(ch,font=f)+spacing
gold='#f1c486';cream='#fff5df';d.line((77,104,133,104),fill=gold,width=2)
tracked(151,111,'ATLAS OF PAINTED WORLDS',sans,3.5,gold)
d.text((71,285),'Infinite',font=roman,fill=cream,anchor='ls',stroke_width=0)
d.text((71,423),'Canvas',font=it,fill=cream,anchor='ls',stroke_width=0)
d.text((82,506),'Into any brushstroke.',font=desc,fill=cream,anchor='ls')
d.text((82,549),'Beyond every frame.',font=desc,fill=cream,anchor='ls')
out.save(P/'dist/assets/hero.jpg',quality=91,subsampling=0,optimize=True)
