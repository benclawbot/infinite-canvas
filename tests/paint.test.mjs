import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
import {paintStudy,plan,needed} from '../dist/studio.mjs';import {tileSpec,DEFAULT_SEED} from '../dist/atlas.mjs';
const require=createRequire(import.meta.url);let napi;try{napi=require('@napi-rs/canvas')}catch{}
test('actual painted pixels repeat exactly on a revisit; different arbitrary addresses produce different rich images',{skip:napi?false:'Optional: install @napi-rs/canvas'},async()=>{
 const s=(x,y)=>tileSpec(DEFAULT_SEED,1n,BigInt(x),BigInt(y));const cache={};const frame=async spec=>{for(const id of needed(plan(spec)))cache[id]??=await napi.loadImage(fileURLToPath(new URL('../dist/assets/pigments/'+id+'.webp',import.meta.url)));const c=napi.createCanvas(330,220);paintStudy(c,spec,cache);return Buffer.from(c.getContext('2d').getImageData(0,0,330,220).data)};
 const a=await frame(s(0,1)),b=await frame(s(2,2)),revisit=await frame(s(0,1));assert.deepEqual(a,revisit);let d=0,colors=new Set;for(let i=0;i<a.length;i+=4){d+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);colors.add(((a[i]>>4)<<8)|((a[i+1]>>4)<<4)|(a[i+2]>>4))}assert.ok(d/(330*220*3)>20);assert.ok(colors.size>150)
});
