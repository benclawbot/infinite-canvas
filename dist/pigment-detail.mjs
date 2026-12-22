/* A sparse world-space brush field at successive physical sizes. Every bristle
   is locked to (painting seed, octave, cell); movement changes only projection.
   It follows the underlying pigment's local direction and neighboring color.
   Tiles are an internal cache, not a grid of pictures or a screen-space filter. */
import {limit} from './atlas.mjs?edition=4.1';
function mix(a,b,c,d){let n=(a^Math.imul(b+1031,1103515245)^Math.imul(c+887,1597334677)^Math.imul(d+29,3812015801))>>>0;n=Math.imul(n^(n>>>16),2246822507)>>>0;return Math.imul(n^(n>>>13),3266489909)>>>0}
const lerp=(a,b,t)=>a+(b-a)*t,frac=n=>((n>>>0)&65535)/65536,SS=128,SH=85,TW=176,TH=117,N=21;
const bell=d=>{d=Math.abs(d);if(d>=1.45)return 0;const t=1-d/1.45;return t*t*(3-2*t)};
export function makePigmentField(make){const tiles=new Map,samples=new Map,drop=(m,n)=>{while(m.size>n)m.delete(m.keys().next().value)};
 function sample(sp,src){if(samples.has(sp.id))return samples.get(sp.id);const a=make(SS,SH),c=a.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(src,0,0,SS,SH);const data=c.getImageData(0,0,SS,SH).data;samples.set(sp.id,data);drop(samples,36);return data}
 function tile(sp,src,L,X,Y){const key=sp.id+'/'+L+'/'+X+'/'+Y;if(tiles.has(key)){const t=tiles.get(key);tiles.delete(key);tiles.set(key,t);return t}const pix=sample(sp,src),res=2**L,can=make(TW,TH),c=can.getContext('2d'),img=c.createImageData(TW,TH),dst=img.data;
  const ix=(U,V)=>4*(limit(Math.round(V*(SH-1)),0,SH-1)*SS+limit(Math.round(U*(SS-1)),0,SS-1)),lum=i=>.24*pix[i]+.64*pix[i+1]+.12*pix[i+2],seed=sp.seed|0;
  for(let yy=-1;yy<=N;yy++)for(let xx=-1;xx<=N;xx++){const gx=X*N+xx,gy=Y*N+yy,v=mix(seed,L,gx,gy),e=mix(seed^21223,L+8,gy,gx),q=mix(e,L,gy+5,gx-3),x=(xx+frac(v))/N*TW,y=(yy+frac(v>>>14))/N*TH,U=(X+x/TW)/res,V=(Y+y/TH)/res,i=ix(U,V),xxg=lum(ix(U+1/SS,V))-lum(ix(U-1/SS,V)),yyg=lum(ix(U,V+1/SH))-lum(ix(U,V-1/SH)),c0=frac(e),angle=Math.abs(xxg)+Math.abs(yyg)>6?Math.atan2(-xxg,yyg):-.29+.67*Math.sin(13*U+8*V+seed%5)+.38*Math.cos(19*V-8*U),a=angle+(c0-.5)*.61,len=(1.8+4.8*frac(q))*((v&31)===0?1.47:1),dx=Math.cos(a)*len,dy=Math.sin(a)*len*.83,w=.50+1.35*frac(q>>>13);
   const d=(frac(e>>>10)-.48)*(67+Math.min(42,Math.abs(xxg)+Math.abs(yyg))),r=limit(pix[i]+d*1.10,0,255)|0,g=limit(pix[i+1]+d,0,255)|0,b=limit(pix[i+2]+d*.88,0,255)|0;
   // Rasterize a tapered pigment filament once. No retained vector command
   // list and no screen-space noise; cached cells remain cheap on phone CPUs.
   const X0=Math.max(0,Math.floor(x-Math.abs(dx)-3)),X1=Math.min(TW-1,Math.ceil(x+Math.abs(dx)+3)),Y0=Math.max(0,Math.floor(y-Math.abs(dy)-3)),Y1=Math.min(TH-1,Math.ceil(y+Math.abs(dy)+3)),mag=Math.hypot(dx,dy)||1,ux=dx/mag,uy=dy/mag,half=.65+w*.63;
   for(let py=Y0;py<=Y1;py++)for(let px=X0;px<=X1;px++){const vx=px+.5-x,vy=py+.5-y,t=(vx*ux+vy*uy)/mag;if(t<-.65||t>1)continue;const cross=-vx*uy+vy*ux+Math.sin((t+.55)*2.3)*.28,taper=Math.min(1,(t+.65)*3.0,(1-t)*3.8),coverage=Math.max(0,Math.min(1,(half*taper+.51-Math.abs(cross))));if(!coverage)continue;const hi=(!(v&3)?30:12)*Math.exp(-((cross+.48)**2)*4.1),ao=coverage*.70,n=4*(py*TW+px),old=dst[n+3]/255,alpha=ao+old*(1-ao),f=ao/alpha;dst[n]=dst[n]+f*(r+hi-dst[n]);dst[n+1]=dst[n+1]+f*(g+hi*.92-dst[n+1]);dst[n+2]=dst[n+2]+f*(b+hi*.77-dst[n+2]);dst[n+3]=255*alpha}
  }c.putImageData(img,0,0);tiles.set(key,can);drop(tiles,220);return can}
 return function paint(g,sp,src,b,pixelWidth,extent=b){if(!src||pixelWidth<64||!Number.isFinite(b.w)||b.w<=0)return;const ratio=Math.min(980,pixelWidth)/b.w,lv=Math.max(0,Math.log2(ratio/(TW*1.15))),low=Math.max(0,Math.floor(lv)),high=Math.min(14,Math.ceil(lv));let a=Math.max(b.x,extent.x),d=Math.max(b.y,extent.y),z=Math.min(b.x+b.w,extent.x+extent.w),k=Math.min(b.y+b.h,extent.y+extent.h);if(a>=z||d>=k)return;
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';for(let L=low;L<=high;L++){const fraction=lv-Math.floor(lv),t=fraction*fraction*(3-2*fraction),gain=low===high?1:(L===low?1-t:t),res=2**L;if(gain<.05)continue;g.globalAlpha=(.38+.39*Math.min(1,Math.max(0,Math.log2(ratio/650)/2.2)))*gain;const x0=Math.floor(a*res),y0=Math.floor(d*res),x1=Math.ceil(z*res),y1=Math.ceil(k*res);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const t=tile(sp,src,L,x,y);g.drawImage(t,x/res,y/res,1/res,1/res)}}g.restore()}
}
