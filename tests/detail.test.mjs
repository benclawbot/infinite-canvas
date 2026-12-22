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
test('real blue sky, amber hillside, blue water and green foliage produce contrasting, pigment-matched whole paintings',withRaster,async()=>{
 const {make,full,studio}=await data(),root=natural('Aurelia'),ids=new Set,pts=[[.13,.085,'fjord'],[.115,.49,'mesa'],[.645,.895,'fjord'],[.92,.82,'grove']];
 for(const [x,y,f] of pts){const e=studio.derive(root,q(x),q(y)),c=make(450,300);renderSpec(c,e.spec,full,make,1);const end=summarize(c,make);assert.equal(e.guide.family,f);assert.ok(Math.max(...end.mean.map((v,i)=>Math.abs(v-e.guide.mean[i])))<24);assert.equal(e.spec.id,studio.derive(root,q(x),q(y)).spec.id);assert.notEqual(plan(e.spec).front,plan(root).front);ids.add(e.spec.id)}assert.equal(ids.size,4)
});
test('same two pigments in opposing silhouettes transfer different shapes, not just a global tint',withRaster,async()=>{
 const {make,opening}=await data();function guide(sign){const a=[];for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++){const u=x/(GRID-1),v=y/(GRID-1);a.push(...(v>(sign?u:1-u)*.75+.125?[165,184,102]:[56,109,84]))}return analyze(a,[110,150,88])}const A=guide(true),B=guide(false);assert.ok(Math.abs(A.angle-B.angle)>.5);
 function rendered(g){const c=make(360,240);c.getContext('2d').drawImage(opening,0,0,360,240);constrain(c,g,make);return summarize(c,make)}
 const a=rendered(A),b=rendered(B),d=(a,b)=>a.field.reduce((s,v,i)=>s+Math.abs(v-b.field[i]),0)/a.field.length;assert.ok(d(a,A)+6<d(a,B));assert.ok(d(b,B)+6<d(b,A));assert.ok(d(a,b)>9)
});
test('before the selected crop fills the viewport only the original painting is drawn; the handoff is one complete child',withRaster,async()=>{
 const {make,studio,opening}=await data(),j=makeJourney('Aurelia',studio);travel(j,.001,.115,.49);const child=studio.canonical(j.edge.to.spec),get=sp=>sp.id===j.node.spec.id?opening:child,paint=makePlayer(make),out=make(450,300);const ids=[];
 j.p=.58;paint(out,j,s=>{ids.push(s.id);return get(s)});assert.deepEqual(ids,[j.node.spec.id]);const b=lensBox(j.p,j.edge.box),ref=make(450,300),rc=ref.getContext('2d');rc.imageSmoothingEnabled=true;rc.imageSmoothingQuality='high';rc.drawImage(opening,b.x*opening.width,b.y*opening.height,b.w*opening.width,b.h*opening.height,0,0,450,300);assert.deepEqual(pixels(ref),pixels(out));
 j.p=1;paint(out,j,get);rc.clearRect(0,0,450,300);rc.drawImage(child,0,0,450,300);const a=pixels(out),z=pixels(ref);let err=0;for(let i=0;i<a.length;i++)err+=Math.abs(a[i]-z[i]);assert.ok(err/a.length<1);
 j.p=.77;paint(out,j,get);const frame=pixels(out);travel(j,.95,.115,.49);travel(j,-.95,.115,.49);paint(out,j,get);assert.deepEqual(pixels(out),frame)
});
