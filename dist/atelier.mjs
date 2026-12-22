import {paintStudy,plan,needed,TITLES,MOTIFS} from './studio.mjs?edition=5.0';import {random,hash,DEFAULT_SEED} from './atlas.mjs?edition=5.0';import {probe,summarize,score,childSpec,constrain,anchorCoarse,STEP,lensBox,boxAt} from './match.mjs?edition=5.0';import {uq,q} from './journey.mjs?edition=5.0';
import {geometry,markerCoordinates,rawMarks,clipStroke,rim,isInside} from './strokes.mjs?edition=5.0';
import {makeOutpaint} from './outpaint.mjs?edition=5.0';
import {makePigmentField} from './pigment-detail.mjs?edition=5.0';
import {natural,GRID,colorAt} from './match.mjs?edition=5.0';
const S={x:.31,y:.31,w:.38,h:.38};
export function renderWide(target,spec,assets,make,quality=1){paintStudy(target,spec,assets,quality);if(spec.guide){constrain(target,spec.guide,make);bindPigment(target,spec.guide,make)}return target}
function bindPigment(target,G,make){if(!G.context)return;const own=summarize(target,make),far=G.context,w=target.width,h=target.height,g=target.getContext('2d',{willReadFrequently:true}),pic=g.getImageData(0,0,w,h),a=pic.data,c=G.cut,N=13,d=new Float32Array(N*N*3);for(let i=0;i<d.length;i++)d[i]=far.field[i]-own.field[i];
 for(let y=0,i=0;y<h;y++){const v=(y+.5)/h,Y=Math.min(N-1,Math.max(0,v*N-.5)),j=Y|0,fy=Y-j;for(let x=0;x<w;x++,i+=4){const u=(x+.5)/w,X=Math.min(N-1,Math.max(0,u*N-.5)),k=X|0,fx=X-k,ix=(j*N+k)*3,jx=(j*N+Math.min(N-1,k+1))*3,iy=(Math.min(N-1,j+1)*N+k)*3,jy=(Math.min(N-1,j+1)*N+Math.min(N-1,k+1))*3,du=Math.abs((u-.5)/c.w),dv=Math.abs((v-.5)/c.h),edge=Math.min(1,Math.max(0,(Math.max(du,dv)-.24)/.48)),gain=.08+.92*edge*edge*(3-2*edge);for(let z=0;z<3;z++){a[i+z]+=gain*((d[ix+z]*(1-fx)+d[jx+z]*fx)*(1-fy)+(d[iy+z]*(1-fx)+d[jy+z]*fx)*fy)}}}g.putImageData(pic,0,0)}
export function cutWide(target,wide,spec){const r=spec.guide?.cut||{x:0,y:0,w:1,h:1},c=target.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(wide,r.x*wide.width,r.y*wide.height,r.w*wide.width,r.h*wide.height,0,0,target.width,target.height);return target}
export function renderSpec(target,spec,assets,make,quality=1){if(!spec.guide)return renderWide(target,spec,assets,make,quality);const w=Math.ceil(target.width/S.w);return cutWide(target,renderWide(make(w,Math.round(w/1.5)),spec,assets,make,quality),spec)}
export const detailTitles={fjord:'The Cerulean Passage',grove:'Beneath the Green Canopy',alpine:'The Pearl Summits',mesa:'The Ochre Bluffs',vineyard:'The Golden Terraces',nocturne:'A Violet Nocturne',riviera:'The Painted Anchorage',arcade:'The Garden Arcade',aurora:'Emerald Afterglow'};
export function titleFor(sp){return MOTIFS[sp.motif]?.title||(sp.guide?detailTitles[sp.kind]:TITLES[sp.kind])}
export function makeAtelier({make,materials,opening}){const low=new Map,wides=new Map,pairs=new Map,markCache=new Map,trim=(m,n)=>{while(m.size>n)m.delete(m.keys().next().value)},take=(m,k)=>{if(!m.has(k))return null;const v=m.get(k);m.delete(k);m.set(k,v);return v};
 function canonical(sp){let a=take(low,sp.id);if(a)return a;a=make(390,260);if(sp.id==='opening:'+DEFAULT_SEED)a.getContext('2d').drawImage(opening,0,0,390,260);else if(sp.guide)cutWide(a,wide(sp),sp);else renderWide(a,sp,materials,make,.5);low.set(sp.id,a);trim(low,20);return a}
 function wide(sp){if(!sp.guide)return canonical(sp);let a=take(wides,sp.id);if(a)return a;a=renderWide(make(438,292),sp,materials,make,.43);wides.set(sp.id,a);trim(wides,28);return a}
 function probeAt(sp,x,y,span){return probe(canonical(sp),uq(x),uq(y),make,GRID,span)}
 function marker(sp,x,y,major){const t=geometry(sp,x,y,major),g=probeAt(sp,x,y,t.outer.w*.57);let ang=.22*Math.sin(2*g.angle);if(sp.id==='opening:'+DEFAULT_SEED)ang=major===0?.047:ang;return geometry(sp,x,y,major,ang)}
 function marks(sp){let ans=take(markCache,sp.id);if(ans)return ans;ans=markerCoordinates(sp).map(([x,y],i)=>marker(sp,x,y,i));markCache.set(sp.id,ans);trim(markCache,32);return ans}
 function hit(sp,x,y){return marks(sp).find(m=>isInside(m,x,y))||null}
 function derive(sp,x,y){const id=sp.id+'|'+x+','+y;let cached=take(pairs,id);if(cached)return cached;
  const m=marks(sp).find(t=>t.x===x&&t.y===y)||marker(sp,x,y,-1),guide=probeAt(sp,x,y,m.outer.w*.60);guide.cut=m.cut;guide.stroke=m;guide.context=summarize(canonical(sp),make,m.outer);
  if(m.major===0&&BigInt(sp.level)<0n){const v={spec:natural(sp.world,BigInt(sp.level)+1n),guide,auto:true};pairs.set(id,v);trim(pairs,55);return v}
  // Color and contour guide the glaze, not the subject. Keep a bounded,
  // deterministic history in each branch so a yellow stroke cannot select the
  // same temple forever. Every subject has a distinct dominant source plate.
  let best=Infinity,choice;const history=[...new Set([sp.motif,...(sp.recentMotifs||[])].filter(Boolean))].slice(0,8);
  const avoid=plan(sp).front, openingCanal=sp.id==='opening:'+DEFAULT_SEED&&m.major===0;
  const preferred={fjord:['canal','lagoon','garden','sailboat','harbor'],alpine:['peaks','valley','waterfall','mist'],grove:['cypresses','garden','avenue','meadow'],vineyard:['cypresses','terrace','meadow','ruins','valley'],mesa:['terrace','gorge','ruins','piazza'],riviera:['canal','lagoon','sailboat','valley'],arcade:['canal','terrace','piazza','harbor'],nocturne:['lagoon','garden','mist','harbor'],aurora:['garden','lagoon','mist','peaks']};
  const fav=preferred[guide.family]||preferred.riviera, rng=random(hash(id+'|subject-v5'));
  const ranked=Object.keys(MOTIFS).filter(name=>!history.includes(name)&&MOTIFS[name].front+'-ground'!==avoid).map(name=>({name,rank:rng()+(fav.includes(name)?0:.35)})).sort((a,b)=>a.rank-b.rank);
  const candidates=openingCanal?Array(3).fill('canal'):ranked.slice(0,5).map(o=>o.name);
  for(let k=0;k<candidates.length;k++){const opt=childSpec(sp,x,y,guide,k),thumb=make(96,64);
   opt.motif=candidates[k];opt.recentMotifs=history;
   paintStudy(thumb,opt,materials,0);const info=summarize(thumb,make,S);
   const cost=score(info,guide)+Math.max(0,13-info.energy)*.68+(openingCanal||fav.includes(opt.motif)?0:2.0);
   if(cost<best){best=cost;choice=opt}}

  guide.paletteRelease=!openingCanal;const val={spec:choice,guide};pairs.set(id,val);trim(pairs,55);return val}
 function matchOuter(sp){const m=marks(sp)[0],v=derive(sp,m.x,m.y);return{x:m.x,y:m.y,guide:v.guide}}
 return{canonical,wide,marks,hit,derive,matchOuter}
}
const FULL={x:0,y:0,w:1,h:1};
function inside(R,a,b){return a>=R.x&&a<=R.x+R.w&&b>=R.y&&b<=R.y+R.h}
function intersects(A,B){return A.x<B.x+B.w&&A.x+A.w>B.x&&A.y<B.y+B.h&&A.y+A.h>B.y}
function sourcePieces(g,im,cut,raw){g.drawImage(im,0,0,1,1)}
export function makePlayer(make){const rims=new Map,grain=makePigmentField(make),envelope=makeOutpaint(make);function edges(g,m,v){let r=rims.get(m.seed);if(!r){r=make(520,347);const t=r.getContext('2d');t.scale(r.width,r.height);rim(t,m,v.guide);rims.set(m.seed,r);while(rims.size>25)rims.delete(rims.keys().next().value)}g.drawImage(r,0,0,1,1)}
 return function draw(target,j,get){const ctx=target.getContext('2d'),W=target.width,H=target.height,E=j.edge,p=j.p,sw=Math.min(W,H*1.5),sh=sw/1.5,ox=(W-sw)/2,oy=(H-sh)/2,api=j.api;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#152320';ctx.fillRect(0,0,W,H);ctx.translate(ox,oy);ctx.beginPath();ctx.rect(0,0,sw,sh);ctx.clip();ctx.scale(sw,sh);
  function landscape(sp,b,options={}){const im=get(sp),g=ctx;g.drawImage(im,b.x*im.width,b.y*im.height,b.w*im.width,b.h*im.height,0,0,1,1);g.save();g.scale(1/b.w,1/b.h);g.translate(-b.x,-b.y);if(api.canonical)grain(g,sp,api.canonical(sp),b,sw,FULL);
   const M=api.marks?.(sp)||[],extra=options.extra,found=extra&&M.some(m=>m.x===extra.x&&m.y===extra.y);for(const m of extra&&!found?[...M,extra]:M){if(!intersects(m.outer,b))continue;const active=options.edge&&options.edge.x===m.x&&options.edge.y===m.y?options.edge:null,rec=active?{spec:active.to.spec,guide:active.guide}:api.derive(sp,m.x,m.y);drawMark(m,rec,b,active||null,options.depth??0)}g.restore()}
  function drawMark(m,v,parentView,active,depth){const g=ctx,O=m.outer,cp=m.cut;g.save();g.translate(O.x,O.y);g.scale(O.w,O.h);g.save();clipStroke(g,m);g.clip();const apparent=sw*O.w/parentView.w,wide=apparent<235&&api.wide?api.wide(v.spec):get(v.spec,true);if(v.spec.guide)sourcePieces(g,wide,cp,true);else{g.drawImage(envelope(v.spec,wide,cp),0,0,1,1);g.drawImage(wide,cp.x,cp.y,cp.w,cp.h)}
   // A miniature contains its own next strokes before its enclosing brush edge
   // ever leaves the screen. Sub-pixel marks are culled only for sampling cost.
   const size=sw*m.box.w/parentView.w,R=m.box,nextBounds={x:(parentView.x-R.x)/R.w,y:(parentView.y-R.y)/R.h,w:parentView.w/R.w,h:parentView.h/R.h};if(depth===0&&size>80&&api.canonical){g.save();g.translate(cp.x,cp.y);g.scale(cp.w,cp.h);const ext={x:-cp.x/cp.w,y:-cp.y/cp.h,w:1/cp.w,h:1/cp.h};grain(g,v.spec,api.canonical(v.spec),nextBounds,sw,ext);g.restore()}if(depth===0&&size>8&&api.marks){const R=m.box,nextBounds={x:(parentView.x-R.x)/R.w,y:(parentView.y-R.y)/R.h,w:parentView.w/R.w,h:parentView.h/R.h};g.save();g.translate(cp.x,cp.y);g.scale(cp.w,cp.h);g.beginPath();g.rect(0,0,1,1);g.clip();for(const child of api.marks(v.spec)){if(intersects(child.outer,nextBounds))drawMark(child,api.derive(v.spec,child.x,child.y),nextBounds,null,1)}g.restore()}
   g.restore();edges(g,m,v);g.restore()}
  const b=E?lensBox(p,E.box):FULL;if(E&&p>=1-1e-9){landscape(E.to.spec,FULL,{depth:0})}else{const resume=j.node.resume,selected=E||resume;landscape(j.node.spec,b,{edge:selected,extra:selected?.guide?.stroke,depth:0})}ctx.restore();return{x:ox,y:oy,w:sw,h:sh}
 }
}
