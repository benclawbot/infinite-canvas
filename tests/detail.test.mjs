import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';import {readFileSync} from 'node:fs';
import {natural,analyze,childSpec,constrain,summarize,probe,boxAt,lensBox,GRID} from '../dist/match.mjs';import {makeJourney,pack,unpack,travel,q} from '../dist/journey.mjs';import {makePlayer,makeAtelier,renderSpec} from '../dist/atelier.mjs';import {pigmentIds,plan} from '../dist/studio.mjs';
const require=createRequire(import.meta.url);let napi;try{napi=require('@napi-rs/canvas')}catch{}const withRaster={skip:napi?false:'Optional: install @napi-rs/canvas'};
const synthetic=()=>({field:Array(GRID*GRID*3).fill(120),focus:[120,120,120],fx:.5,fy:.5,family:'grove',mean:[120,120,120]});
const mock={derive:(p,x,y)=>({spec:childSpec(p,x,y,synthetic()),guide:synthetic()}),matchOuter:()=>({x:976,y:1573,guide:synthetic()})};
test('new single-painting navigator: 2,048 outward then back at the same aim returns exact original scene',()=>{
 const j=makeJourney('Aurelia',mock),id=j.node.spec.id;travel(j,-2048,.19,.77);assert.equal(j.node.spec.level,'-2048');travel(j,2048,.19,.77);assert.equal(j.p,0);assert.equal(j.node.spec.id,id);
});
test('2,048 inward then outward retraces; reselect a nearby point to make a different branch',()=>{
 const j=makeJourney('Aurelia',mock);travel(j,2048,.56,.67);assert.equal(j.node.spec.level,'2048');travel(j,-2048,.56,.67);assert.equal(j.node.spec.id,'opening:Aurelia');const old=j.edge.to.spec.id;travel(j,1,.57,.67,true);assert.notEqual(j.node.spec.id,old);
});
test('deep shares round-trip selected detail path, fractional progress and negative natural return chain',()=>{
 const j=makeJourney('Aurelia',mock);travel(j,-22,.13,.4);const outer=unpack(pack(j),mock);travel(outer,22,.13,.4);assert.equal(outer.node.spec.id,'opening:Aurelia');travel(j,1,.72,.2,true);travel(j,2.724,.25,.58,true);const a=pack(j),b=unpack(a,mock);assert.deepEqual(pack(b),a);assert.equal(b.edge.to.spec.id,j.edge.to.spec.id);assert.throws(()=>unpack({...a,e:[-4,3]},mock))
});
let promise;async function data(){if(promise)return promise;promise=(async()=>{const make=napi.createCanvas,load=f=>napi.loadImage(fileURLToPath(new URL('../dist/assets/'+f,import.meta.url))),opening=await load('opening.webp'),sprite=await load('pigments-mini.webp'),meta=JSON.parse(readFileSync(new URL('../dist/assets/pigments-mini.json',import.meta.url),'utf8')),materials={},full={};for(const [id,r] of Object.entries(meta)){const a=make(r[2],r[3]);a.getContext('2d').drawImage(sprite,...r,0,0,r[2],r[3]);materials[id]=a}
 await Promise.all(pigmentIds.map(async id=>{full[id]=await load('pigments/'+id+'.webp')}));return {make,opening,full,studio:makeAtelier({make,materials,opening})}})();return promise}
const pixels=c=>Buffer.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data);
test('arbitrary sky, hillside, shore and foliage are independent local pigment branches, not snapped to a featured stroke',withRaster,async()=>{const {make,studio}=await data(),root=natural('Aurelia'),ids=new Set,pts=[[.13,.085],[.115,.49],[.645,.895],[.92,.82]],colors=[];for(const [x,y] of pts){const e=studio.derive(root,q(x),q(y));assert.equal(e.guide.stroke.major,-1);assert.equal(e.guide.stroke.x,q(x));assert.equal(e.guide.stroke.y,q(y));assert.equal(e.spec.id,studio.derive(root,q(x),q(y)).spec.id);ids.add(e.spec.id);colors.push(e.guide.mean);const out=summarize(studio.canonical(e.spec),make);assert.ok(out.energy>1);assert.ok(Math.max(...out.mean.map((v,i)=>Math.abs(v-e.guide.mean[i])))<77,'local colour bound of the final focal composition')};assert.equal(ids.size,4);assert.ok(colors.some(c=>Math.abs(c[0]-colors[0][0])>40||Math.abs(c[2]-colors[0][2])>40))});
test('same two pigments in opposing silhouettes transfer different shapes, not just a global tint',withRaster,async()=>{
 const {make,opening}=await data();function guide(sign){const a=[];for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++){const u=x/(GRID-1),v=y/(GRID-1);a.push(...(v>(sign?u:1-u)*.75+.125?[165,184,102]:[56,109,84]))}return analyze(a,[110,150,88])}const A=guide(true),B=guide(false);assert.ok(Math.abs(A.angle-B.angle)>.5);
 function rendered(g){const c=make(360,240);c.getContext('2d').drawImage(opening,0,0,360,240);constrain(c,g,make);return summarize(c,make)}
 const a=rendered(A),b=rendered(B),d=(a,b)=>a.field.reduce((s,v,i)=>s+Math.abs(v-b.field[i]),0)/a.field.length;assert.ok(d(a,A)+6<d(a,B));assert.ok(d(b,B)+6<d(b,A));assert.ok(d(a,b)>9)
});
test('the main stroke already exists, grows in parent coordinates, fills the frame and exactly retraces a fractional view',withRaster,async()=>{const {make,studio,opening}=await data(),j=makeJourney('Aurelia',studio),m=studio.marks(j.node.spec)[0],X=m.x/4095,Y=m.y/4095,paint=makePlayer(make),out=make(336,224),get=(sp,wide)=>sp.id==='opening:Aurelia'?opening:wide?studio.wide(sp):studio.canonical(sp),frame=()=>{paint(out,j,get);return pixels(out)};const root=frame(),bare=makeJourney('Aurelia',{...studio,marks:()=>[]});paint(out,bare,get);const flat=pixels(out);let inside=0,outside=0,total=0;for(let y=0,i=0;y<224;y++)for(let x=0;x<336;x++,i+=4){const d=Math.max(...[0,1,2].map(k=>Math.abs(root[i+k]-flat[i+k])));if(d<3)continue;total++;if(x/336>=m.outer.x-.002&&x/336<=m.outer.x+m.outer.w+.002&&y/224>=m.outer.y-.002&&y/224<=m.outer.y+m.outer.h+.002)inside++;else outside++}assert.ok(inside>275);assert.ok(outside<8,'a physical stroke does not alter parent pixels elsewhere');travel(j,.44,X,Y);const mid=frame();assert.ok(mid.equals(frame()),'pause does not shimmer');const b=lensBox(.44,j.edge.box);assert.ok(Math.abs(b.w-j.edge.box.w**.44)<1e-9);travel(j,.56,X,Y);const land=frame();const independent=makeJourney('Aurelia',studio);independent.node=j.node;paint(out,independent,get);assert.ok(land.equals(pixels(out)),'all four corners are in the child at handoff');travel(j,-.56,X,Y);assert.ok(mid.equals(frame()),'reverse movement returns identical pixels');travel(j,-.44,X,Y);assert.ok(root.equals(frame()),'exact original stroke remains present')});
test('outward parent has the known seed painting pre-embedded in its primary stroke; handoff is continuous',withRaster,async()=>{const {make,studio,opening}=await data(),j=makeJourney('Aurelia',studio),paint=makePlayer(make),out=make(270,180),get=(s,w)=>s.id==='opening:Aurelia'?opening:w?studio.wide(s):studio.canonical(s),frame=()=>{paint(out,j,get);return pixels(out)};const start=frame();travel(j,-.00001,.5,.5);assert.equal(j.node.spec.level,'-1');const near=frame();let e=0;for(let i=0;i<start.length;i++)e+=Math.abs(start[i]-near[i]);assert.ok(e/start.length<6,'near-identical natural join: '+e/start.length);travel(j,-.99999,.5,.5);const m=studio.marks(j.node.spec)[0],e0=studio.derive(j.node.spec,m.x,m.y);assert.equal(e0.spec.id,'opening:Aurelia');travel(j,1,.5,.5);assert.equal(j.node.spec.id,'opening:Aurelia');assert.ok(frame().equals(start))});

test('warm repeated-color routes do not revisit the same source painting for eight generations',withRaster,async()=>{
 const {make,studio}=await data(),root=natural('Aurelia');
 const base=studio.derive(root,q(.12),q(.80)).spec;
 const start={...base,id:base.id+'-warm-temple-regression',motif:'terrace',recentMotifs:[]};
 const motifs=new Set, families=new Set, history=['terrace'];let sp=start;
 for(let i=0;i<32;i++){
  // Seek the warmest actual visible patch, just as continuously following gold paint.
  const c=studio.canonical(sp),g=c.getContext('2d'),{data:rgba}=g.getImageData(0,0,c.width,c.height);
  let best=-Infinity,point;
  for(let y=45;y<c.height-25;y+=18)for(let x=25;x<c.width-25;x+=18){const k=(y*c.width+x)*4,r=rgba[k],v=rgba[k+1],b=rgba[k+2],score=r+v-1.65*b;if(score>best){best=score;point=[q(x/c.width),q(y/c.height)]}}
  const e=studio.derive(sp,...point),next=e.spec;
  assert.ok(!history.slice(-8).includes(next.motif),`repeat after ${history.join(',')}: ${next.motif}`);
  assert.notEqual(plan(sp).front,plan(next).front);
  motifs.add(next.motif);families.add(e.guide.family);history.push(next.motif);
  assert.equal(studio.derive(sp,...point).spec.motif,next.motif);
  sp=next;
 }
 assert.ok(motifs.size>=10,`only ${motifs.size} motifs`);
 // Reconstruct after the LRU caches have been exercised: not session-random.
 assert.equal(studio.derive(root,q(.12),q(.80)).spec.motif,base.motif);
});

test('history is branch-local and reproducible from a packed deep link',withRaster,async()=>{
 const {studio}=await data(),j=makeJourney('Aurelia',studio);
 for(let i=0;i<12;i++)travel(j,1,.52,.68,true);
 const a=pack(j),b=unpack(a,studio);
 assert.equal(b.node.spec.motif,j.node.spec.motif);
 assert.deepEqual(b.node.spec.recentMotifs,j.node.spec.recentMotifs);
 const original=j.node.spec.id,motif=j.node.spec.motif;
 travel(j,-1,.52,.68);travel(j,1,.52,.68);
 assert.equal(j.node.spec.id,original);assert.equal(j.node.spec.motif,motif);
});
