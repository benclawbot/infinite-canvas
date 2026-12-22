import {test} from 'node:test';
import assert from 'node:assert/strict';
import {B,DEFAULT_SEED,child,parent,key,fresh,zoom,pan,tileSpec,offset,storeView,loadView,nestedView} from '../dist/atlas.mjs';
import {plan,needed,pigmentIds} from '../dist/studio.mjs';
const seed=DEFAULT_SEED;
test('all 16 subregions belong to each signed parent, including enormous coordinates',()=>{
 for(const l of [-87654n,-1n,0n,42718n])for(const i of [-(1n<<1024n),-1n,0n,1n,1n<<1024n]){
  const p=[l,i,i-17n],all=new Set;
  for(let x=0;x<B;x++)for(let y=0;y<B;y++){const ch=child(seed,...p,x,y);assert.deepEqual(parent(seed,...ch),p);all.add(key(...ch))}
  assert.equal(all.size,16)
 }
});
test('every location, including sky, margins, background and centre, enters its own generated painting',()=>{
 const seen=new Set,points=[[-.44,-.44],[.47,-.43],[.34,.38],[-.34,.36],[.027,.017]];
 for(const [x,y] of points){const c=fresh(seed);pan(c,x,y);const row=Math.floor(c.y*B),col=Math.floor(c.x*B);const node=child(seed,0n,0n,0n,col,row);
  zoom(c,B);assert.deepEqual([c.l,c.i,c.j],node);const a=tileSpec(seed,...node);seen.add(a.id);assert.deepEqual(a,tileSpec(seed,...node));assert.ok(needed(plan(a)).every(k=>pigmentIds.includes(k)))}
 assert.equal(seen.size,points.length)
});
test('2,048 outward levels then inward at an off-centre focus returns EXACT initial view',()=>{
 const c=fresh(seed),original=storeView(c);
 for(let i=0;i<2048;i++)zoom(c,.25,.38741,-.17117);
 assert.equal(c.l,-2048n);
 const restored=loadView(JSON.parse(JSON.stringify(storeView(c))));
 for(let i=0;i<2048;i++)zoom(restored,4,.38741,-.17117);
 assert.deepEqual(storeView(restored),original)
});
test('2,048 inward levels then out: arbitrary point stays in the original painting',()=>{
 const c=fresh(seed);pan(c,-.31817,.20261);
 const original=storeView(c);for(let i=0;i<2048;i++)zoom(c,4,-.21703,.14911);assert.equal(c.l,2048n);
 for(let i=0;i<2048;i++)zoom(c,.25,-.21703,.14911);
 assert.equal(c.l,0n);assert.equal(c.i,0n);assert.equal(c.j,0n);
 assert.ok(Math.abs(c.x-original.x)<2e-13);assert.ok(Math.abs(c.y-original.y)<2e-13)
});
test('rendering the incoming paint grid has the same anchored geometry as a real rebasing',()=>{
 const c=fresh(seed);pan(c,.17,-.41);zoom(c,2.7213,.184,-.281);const n=nestedView(c),cross={...c};zoom(cross,4);
 assert.deepEqual([n.l,n.i,n.j,n.x,n.y],[cross.l,cross.i,cross.j,cross.x,cross.y]);assert.equal(n.z*B,cross.z);
});
test('pan into signed tiles and back; same seed, scene, composition, and coordinates',()=>{
 const c=fresh(seed),orig=storeView(c);pan(c,-114.25,78.75);assert.ok(c.i<0n);assert.ok(c.j>0n);pan(c,114.25,-78.75);assert.deepEqual(storeView(c),orig)
});
test('two roots with different seeds produce different pigment plans and repeat independently',()=>{
 const a=tileSpec('Gold',2n,-8n,7n),b=tileSpec('Copper',2n,-8n,7n);
 assert.notEqual(a.seed,b.seed);assert.notDeepEqual(plan(a),plan(b));assert.deepEqual(plan(a),plan(tileSpec('Gold',2n,-8n,7n)))
});
test('seeded lattice is not pinned to a corner while traveling out',()=>{
 const c=fresh(seed);const xy=new Set;
 for(let i=0;i<80;i++){zoom(c,.25);assert.ok(c.x>0&&c.x<1&&c.y>0&&c.y<1);xy.add(offset(seed,c.l).join(','))}
 assert.equal(xy.size,4)
});
test('view parsing rejects broken/nonfinite/oversized coordinates without trusting display data',()=>{
 const a=storeView(fresh(seed));
 for(const v of [null,{...a,s:''},{...a,l:'0.5'},{...a,x:1},{...a,z:0},{...a,z:Infinity},{...a,q:'-99',a:'99',b:'2'},{...a,q:'60',a:'f'.repeat(20),b:'0'}]){
  assert.throws(()=>loadView(v))
 }
 const c=fresh(seed);for(const f of [0,-1,NaN,Infinity])zoom(c,f);assert.deepEqual(storeView(c),a)
});
