import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';import {readFileSync,writeFileSync} from 'node:fs';
const require=createRequire(import.meta.url);let napi;try{napi=require('@napi-rs/canvas')}catch{}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('390×844 app entry responds to real two-pointer pinch, wheel, drift, hide, copy and home handlers', {skip:napi?false:'Optional: npm install --no-save @napi-rs/canvas'},async()=>{
 const {createCanvas,Image}=napi,dom={},windowEvents={},local=new Map,frames=new Map;let now=1000,seq=0,clipboard='';
 const base=new URL('../dist/',import.meta.url);
 function element(x={}){const ev={},cs=new Set,at={};return Object.assign(x,{hidden:false,textContent:'',dataset:{},classList:{add(k){cs.add(k)},toggle(k,on){if(on)cs.add(k);else cs.delete(k)}},setAttribute(k,v){at[k]=v},getAttribute:k=>at[k],focus(){},setPointerCapture(){},addEventListener(k,f){(ev[k]??=[]).push(f)},emit(k,v){for(const f of ev[k]||[])f({type:k,preventDefault(){},...v})}})}
 const canvas=element(createCanvas(390,844));canvas.clientWidth=390;canvas.clientHeight=844;dom.art=canvas;
 function el(k){if(!dom[k])dom[k]=element();return dom[k]}
 el('menu').hidden=true;
 const doc=Object.assign(element(),{getElementById:el,createElement:()=>createCanvas(1,1),documentElement:element(),body:element(),hidden:false});
 const G=globalThis;G.document=doc;G.window={devicePixelRatio:1,addEventListener(k,f){windowEvents[k]=f}};G.location=new URL('https://example.test/');G.history={replaceState(){}};
 G.localStorage={getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)};G.matchMedia=()=>({matches:true});G.requestAnimationFrame=f=>{frames.set(++seq,f);return seq};
 Object.defineProperty(G,'navigator',{configurable:true,value:{clipboard:{writeText:async v=>{clipboard=v}}}});Object.defineProperty(G,'performance',{configurable:true,value:{now:()=>now}});
 const oldTimeout=G.setTimeout;G.setTimeout=(...v)=>{const t=oldTimeout(...v);t.unref?.();return t};
 G.fetch=async url=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL(url,base),'utf8'))});
 G.Image=class extends Image {set src(s){super.src=readFileSync(new URL(s,base))}get src(){return super.src}};
 async function pump(fr=1){for(let i=0;i<fr;i++){await tick();now+=30;const jobs=[...frames.values()];frames.clear();for(const fn of jobs)fn(now);await tick()}}
 try{
 await import('../dist/app.mjs?interaction');for(let i=0;i<140&&!canvas.dataset.ready;i++){await new Promise(r=>oldTimeout(r,10));await pump()}
 assert.equal(canvas.dataset.ready,'true',el('notice').textContent);assert.equal(el('layer').textContent,'Layer 0');assert.equal(canvas.width,390);assert.equal(canvas.height,844);
 const sample=()=>Buffer.from(canvas.getContext('2d').getImageData(100,360,90,95).data);
 const initial=sample();if(process.env.IC_QA_MOBILE)writeFileSync(process.env.IC_QA_MOBILE,canvas.toBuffer('image/jpeg',90));
 const pos=(id,x,y)=>({pointerId:id,clientX:x,clientY:y});
 for(let gesture=0;gesture<4&&Number(canvas.dataset.layer)<1;gesture++){canvas.emit('pointerdown',pos(1,170,338));canvas.emit('pointerdown',pos(2,214,338));
 canvas.emit('pointermove',pos(1,26,302));canvas.emit('pointermove',pos(2,361,382));canvas.emit('pointerup',pos(1,26,302));canvas.emit('pointerup',pos(2,361,382));await pump(8);}
 assert.equal(canvas.dataset.layer,'1','pinch anywhere crosses to an inner painting');assert.notDeepEqual(sample(),initial);
 for(let group=0;group<4&&Number(canvas.dataset.layer)>=0;group++){for(let n=0;n<6;n++)canvas.emit('wheel',{deltaY:240,deltaMode:0,clientX:295,clientY:650});await pump(30)}
 assert.ok(Number(canvas.dataset.layer)<0,'outward wheel continues beyond opening');
 el('menuButton').onclick();assert.equal(el('menu').hidden,false);await el('save').onclick();assert.match(clipboard,/https:\/\/example.test\/\?v=/);
 const v=JSON.parse(new URL(clipboard).searchParams.get('v'));assert.ok(Number(v.b)<0);
 el('home').onclick();await pump(12);assert.equal(el('layer').textContent,'Layer 0');assert.ok(sample().equals(initial),'original opening pixels restore at the same viewport');
 el('drift').onclick();assert.equal(el('drift').getAttribute('aria-pressed'),'true');canvas.emit('pointerdown',pos(4,90,310));canvas.emit('pointerup',pos(4,90,310));assert.equal(el('drift').getAttribute('aria-pressed'),'false');
 el('menuButton').onclick();el('clean').onclick();assert.equal(el('restore').hidden,false);el('restore').onclick();assert.equal(el('restore').hidden,true);
 }finally{G.setTimeout=oldTimeout}
});
