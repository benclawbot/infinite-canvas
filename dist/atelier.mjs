import {paintStudy,plan,needed,TITLES} from './studio.mjs';import {random,hash,DEFAULT_SEED} from './atlas.mjs';import {probe,summarize,score,childSpec,constrain,revealMap,STEP,lensBox} from './match.mjs';import {uq,q} from './journey.mjs';
export function renderSpec(target,spec,assets,make,quality=1){paintStudy(target,spec,assets,quality);if(spec.guide)constrain(target,spec.guide,make);return target}
export const detailTitles={fjord:'The Cerulean Passage',grove:'Beneath the Green Canopy',alpine:'The Pearl Summits',mesa:'The Ochre Bluffs',vineyard:'The Golden Terraces',nocturne:'A Violet Nocturne',riviera:'The Painted Anchorage',arcade:'The Garden Arcade',aurora:'Emerald Afterglow'};
export function titleFor(sp){return sp.guide?detailTitles[sp.kind]:TITLES[sp.kind]}
export function makeAtelier({make,materials,opening}){const low=new Map,pairs=new Map,outer=new Map,trim=(m,n)=>{while(m.size>n)m.delete(m.keys().next().value)},take=(m,k)=>{if(!m.has(k))return null;const v=m.get(k);m.delete(k);m.set(k,v);return v};
 function canonical(sp){let a=take(low,sp.id);if(a)return a;a=make(390,260);if(sp.id==='opening:'+DEFAULT_SEED)a.getContext('2d').drawImage(opening,0,0,390,260);else renderSpec(a,sp,materials,make,.5);low.set(sp.id,a);trim(low,18);return a}
 function derive(sp,x,y){const id=sp.id+'|'+x+','+y;let cached=take(pairs,id);if(cached)return cached;const guide=probe(canonical(sp),uq(x),uq(y),make);let best=Infinity,choice;
  for(let k=0;k<6;k++){const opt=childSpec(sp,x,y,guide,k),thumb=make(111,74);opt.avoidFront=plan(sp).front;paintStudy(thumb,opt,materials,0);let info=summarize(thumb,make),cost=score(info,guide)+Math.max(0,13-info.energy)*.85;if(cost<best){best=cost;choice=opt}}
  const value={spec:choice,guide};pairs.set(id,value);trim(pairs,52);return value}
 function matchOuter(sp,target){const id=sp.id+'^'+target.id;let c=take(outer,id);if(c)return c;const art=canonical(sp),desired=summarize(canonical(target),make),rx=random(hash(id));let best=Infinity,find;
  for(let y=0;y<4;y++)for(let x=0;x<6;x++){const X=q(.10+.8*(x+rx()*.65)/5.65),Y=q(.10+.8*(y+rx()*.65)/3.65),g=probe(art,uq(X),uq(Y),make),v=score(g,desired);if(v<best){find={x:X,y:Y,guide:g};best=v}}outer.set(id,find);trim(outer,18);return find}
 return{canonical,derive,matchOuter}
}
export function makePlayer(make){let ink=make(1,1),mask=make(50,50),mctx=mask.getContext('2d'),mdata=mctx.createImageData(50,50),lastPaint=null,lastStep=-1;
 // One active painting plus its selected detail only; this module has no neighbor/grid rendering.
 return function draw(target,j,get){const ctx=target.getContext('2d'),W=target.width,H=target.height,p=j.p,E=j.edge,base=get(j.node.spec),child=E&&p>.625?get(E.to.spec):null;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const sw=Math.min(W,H*1.5),sh=sw/1.5,ox=(W-sw)/2,oy=(H-sh)/2;
  // A quiet, single-pigment gallery matte preserves the complete horizontal composition on a phone.
  const shade=E&&p>.35?E.guide.mean:[48,58,59],grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'rgb('+shade.map(v=>Math.round(v*.18+6)).join(',')+')');grad.addColorStop(.5,'rgb('+shade.map(v=>Math.round(v*.36+8)).join(',')+')');grad.addColorStop(1,'rgb('+shade.map(v=>Math.round(v*.12+5)).join(',')+')');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  const box=E?lensBox(p,E.box):{x:0,y:0,w:1,h:1};ctx.drawImage(base,box.x*base.width,box.y*base.height,box.w*base.width,box.h*base.height,ox,oy,sw,sh);
  if(child){const iw=Math.min(1070,Math.max(320,Math.round(sw))),ih=Math.round(iw/1.5);if(ink.width!==iw){ink=make(iw,ih);lastStep=-1}const prog=Math.round(p*200);
   if(lastPaint!==child||lastStep!==prog){let ig=ink.getContext('2d');ig.setTransform(1,0,0,1,0,0);ig.globalCompositeOperation='source-over';ig.clearRect(0,0,iw,ih);ig.drawImage(child,0,0,iw,ih);if(p<.997){mdata.data.set(revealMap(E.guide,p,50));mctx.putImageData(mdata,0,0);ig.globalCompositeOperation='destination-in';ig.drawImage(mask,0,0,iw,ih);ig.globalCompositeOperation='source-over'}lastPaint=child;lastStep=prog}
   ctx.drawImage(ink,ox,oy,sw,sh)
  }ctx.restore();return {x:ox,y:oy,w:sw,h:sh}
 }
}
