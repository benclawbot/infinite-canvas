import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {pigmentIds,needed,plan,TITLES} from '../dist/studio.mjs';
import {tileSpec,DEFAULT_SEED} from '../dist/atlas.mjs';
const url=p=>new URL(p,import.meta.url);
test('all 27 declared runtime fragments actually exist and have a preview sprite cell',async()=>{
 const map=JSON.parse(await readFile(url('../dist/assets/pigments-mini.json'),'utf8'));
 assert.equal(Object.keys(map).length,27);assert.deepEqual(new Set(Object.keys(map)),new Set(pigmentIds));
 for(let id of pigmentIds){assert.ok((await stat(url('../dist/assets/pigments/'+id+'.webp'))).size>3000);assert.deepEqual(map[id].slice(2),[224,152])}
});
test('all nine scene families are reachable and all 2,000 planned material combinations are loadable',()=>{
 let seen=new Set;for(let x=0;x<40;x++)for(let y=-25;y<25;y++){const s=tileSpec(DEFAULT_SEED,BigInt(x-20),BigInt(x+y),BigInt(y));seen.add(s.kind);for(const k of needed(plan(s)))assert.ok(pigmentIds.includes(k))}
 assert.deepEqual(seen,new Set(Object.keys(TITLES)))
});
test('each shipped pigment has an attributed museum record',async()=>{
 const met=JSON.parse(await readFile(url('../docs/plates.json'),'utf8'));const nga=JSON.parse(await readFile(url('../docs/nga.json'),'utf8'));
 const ids=new Set([...met.filter(v=>v.isPublicDomain).map(v=>String(v.objectID)),...nga.filter(v=>v.rights.includes('Public domain')).map(v=>v.id)]);
 for(const k of pigmentIds)assert.ok(ids.has(k==='flowers'?'52189':k.split('-')[0]),k)
});
