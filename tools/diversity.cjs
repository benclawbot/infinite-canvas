/* A reproducible visual regression for the gold-on-gold branch. */
const {createCanvas:make,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path');
(async()=>{const P=path.resolve(__dirname,'..'),{makeAtelier,renderWide,cutWide,titleFor}=await import('../dist/atelier.mjs'),{natural}=await import('../dist/match.mjs'),{q}=await import('../dist/journey.mjs'),{pigmentIds}=await import('../dist/studio.mjs'),opening=await loadImage(path.join(P,'dist/assets/opening.webp')),assets={},materials={};
await Promise.all(pigmentIds.map(async id=>assets[id]=await loadImage(path.join(P,'dist/assets/pigments/'+id+'.webp'))));
const meta=JSON.parse(fs.readFileSync(path.join(P,'dist/assets/pigments-mini.json'))),sprite=await loadImage(path.join(P,'dist/assets/pigments-mini.webp'));for(const [id,r] of Object.entries(meta)){let c=make(r[2],r[3]);c.getContext('2d').drawImage(sprite,...r,0,0,r[2],r[3]);materials[id]=c}
const A=makeAtelier({make,materials,opening}),base=A.derive(natural('Aurelia'),q(.12),q(.80)).spec;
let sp={...base,id:base.id+'-warm-temple-regression',motif:'terrace',recentMotifs:[]};
const w=432,h=288,margin=12,row=h+36,sheet=make(w*3+margin*4,row*3+margin*4),g=sheet.getContext('2d');g.fillStyle='#192421';g.fillRect(0,0,sheet.width,sheet.height);g.font='16px sans-serif';
for(let i=0;i<9;i++){const wide=renderWide(make(1137,758),sp,assets,make,1),im=cutWide(make(w,h),wide,sp),x=margin+(i%3)*(w+margin),y=margin+Math.floor(i/3)*(row+margin);g.drawImage(im,x,y);g.fillStyle='#f4e2bd';g.fillText((i+1)+' · '+titleFor(sp),x,y+h+22);console.log(i+1,sp.motif,sp.kind);
 const c=A.canonical(sp),rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let best=-Infinity,point;
 for(let yy=45;yy<c.height-25;yy+=18)for(let xx=25;xx<c.width-25;xx+=18){const k=(yy*c.width+xx)*4,score=rgba[k]+rgba[k+1]-1.65*rgba[k+2];if(score>best){best=score;point=[q(xx/c.width),q(yy/c.height)]}}
 sp=A.derive(sp,...point).spec}
fs.writeFileSync(process.env.IC_DIVERSITY_SHEET||'/tmp/infinite-canvas-diversity.jpg',sheet.toBuffer('image/jpeg',92))})()
