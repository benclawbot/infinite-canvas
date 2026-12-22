import {random,limit} from './atlas.mjs?edition=5.0';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const TITLES={riviera:'The Gilded Riviera',alpine:'The Alpine Garden',fjord:'A Northern Passage',mesa:'Valley of Ochre',vineyard:'The Sunlit Terraces',nocturne:'A Violet Nocturne',aurora:'The Emerald Night',grove:'The Water Garden',arcade:'The Painted Arcade'};
export const MOTIFS=Object.freeze({
 canal:{front:'438100',back:'61374',ridge:'10497',title:'The Ochre Grand Canal'},
 terrace:{front:'10482',back:'10482',title:'The Sunlit Colonnade'},
 cypresses:{front:'436535',back:'436535',title:'The Cypress Meadows'},
 garden:{front:'46655',back:'52186',title:'Garden on the Seine'},
 lagoon:{front:'46089',back:'61378',title:'The Painted Lagoon'},
 waterfall:{front:'10481',back:'10154',title:'The Hidden Cascades'},
 valley:{front:'10497',back:'10497',title:'The Winding Valley'},
 gorge:{front:'10480',back:'10482',title:'The Mountain Gorge'},
 ruins:{front:'10500',back:'10497',title:'The Broken Arch'},
 meadow:{front:'163323',back:'163323',title:'The Flowering Hills'},
 harbor:{front:'436598',back:'438100',title:'The Quiet Harbor'},
 sailboat:{front:'61374',back:'61374',title:'The Sailboat Passage'},
 avenue:{front:'52186',back:'52186',title:'The Tree-Lined Avenue'},
 piazza:{front:'435839',back:'438100',title:'The Obelisk Square'},
 mist:{front:'61378',back:'61378',title:'The Misty Shores'},
 peaks:{front:'10154',back:'10154',title:'The Snowbound Peaks'}
});
const sky=['10154','10497','46089','61374','61378','436535','10482','52186','163323','438100'], mountains=['10154','10481','10497','10500'],town=['438100','436598','435839','46089','10482'],green=['436535','52186','46655','163323','61374'];
export function plan(a){let r=random(a.seed),k=a.kind,opening=a.seed===2751371825,back=pick(r,sky),ridge=pick(r,mountains),front=pick(r,k==='arcade'?town:k==='grove'||k==='vineyard'?green:k==='mesa'?['10482','10500','10480']:k==='alpine'?['10481','52186','163323','10154']:['61374','438100','436598','46089','46655','52186','61378']);if(a.guide){const s=random(a.seed^1875479);
  if(k==='fjord'){ridge=pick(s,['10154','10481','10500']);front=pick(s,['436598','438100','46089','52186','61374']);back=pick(s,['61374','10154','46089','10497'])}
  if(k==='grove'){ridge=pick(s,['10154','10481','10500']);front=pick(s,['46655','436535','52186']);back=pick(s,['10482','10154','61374','46089'])}
  if(k==='alpine'){ridge=pick(s,['10154','10481','10500']);front=pick(s,['10481','10154','46655','436598'])}
 }if(a.guide&&a.avoidFront===front+'-ground'){const alternatives=k==='fjord'?['438100','436598','46089','52186']:k==='grove'?['46655','52186','436535']:k==='mesa'?['10480','10482','10500']:k==='alpine'?['10481','10154','10500','46655']:k==='vineyard'?['436535','163323','46655','52186']:['438100','46089','46655','52186'];front=pick(r,alternatives.filter(s=>s!==front))}
 if(MOTIFS[a.motif]){const m=MOTIFS[a.motif];front=m.front;back=m.back;if(m.ridge)ridge=m.ridge}
 if(front===ridge)ridge='10497';if(opening){back='61374';ridge='10154';front='61374'}let flower=!['mesa','aurora','nocturne','fjord'].includes(k)&&r()>.19;if(opening)flower=true;return {back:back+'-sky',ridge:ridge+'-ground',front:front+'-ground',flower,skyHue:r(),rFlip:opening?false:r()>.50,fFlip:opening?false:r()>.50,bFlip:r()>.5,rZoom:1.06+r()*.37,fZoom:1.04+r()*.26,rPos:r(),fPos:r(),rY:.005+.08*r(),fY:opening?.25:.17+.12*r(),sY:r(),fHeight:opening?.85:.86+.13*r(),flowR:r(),sun:.2+.61*r(),phase:r()*Math.PI*2,glaze:r(),temp:r(),markSeed:Math.floor(r()*2**32)}}
export const pigmentIds=[...new Set([...sky.map(x=>x+'-sky'),...[...mountains,...town,...green,'10480','61378'].map(x=>x+'-ground'),'flowers'])];
export const needed=p=>[p.back,p.ridge,p.front,...(p.flower?['flowers']:[])];
function frame(c,img,x,y,w,h,flip){if(!img)return;c.save();if(flip){c.translate(x+w,y);c.scale(-1,1);c.drawImage(img,0,0,w,h)}else c.drawImage(img,x,y,w,h);c.restore()}
function mark(c,x,y,r,a,col){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.ellipse(0,0,r*1.7,r*.47,0,0,Math.PI*2);c.fill();c.restore()}
// Independently seeded sky, mountain silhouette, lower world and foreground. Not a slideshow.
export function paintStudy(cnv,spec,assets,quality=1){let c=cnv.getContext('2d',{willReadFrequently:true}),w=cnv.width,h=cnv.height,p=plan(spec),r=random(p.markSeed),night=spec.kind==='aurora'||spec.kind==='nocturne',s=spec.kind==='mesa';c.save();c.setTransform(w/1200,0,0,h/800,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';let grad=c.createLinearGradient(0,0,0,800);grad.addColorStop(0,night?'#28366e':'#479dc3');grad.addColorStop(.55,night?'#efb69e':'#f4c78e');grad.addColorStop(1,'#387a80');c.fillStyle=grad;c.fillRect(0,0,1200,800);
 frame(c,assets[p.back],-55-p.sY*150,-12,1500,825,p.bFlip);let air=c.createLinearGradient(0,220,0,765);air.addColorStop(0,'rgba(241,216,173,0)');air.addColorStop(.62,night?'rgba(167,154,177,.39)':'rgba(241,216,173,.44)');air.addColorStop(1,night?'rgba(130,134,156,.84)':'rgba(221,201,164,.85)');c.fillStyle=air;c.fillRect(0,0,1200,800);c.globalCompositeOperation='soft-light';grad=c.createLinearGradient(0,0,900,430);grad.addColorStop(0,'#7672c8');grad.addColorStop(.52,'#ffb68c');grad.addColorStop(1,'#f8bf67');c.fillStyle=grad;c.fillRect(0,0,1200,800);c.globalCompositeOperation='source-over';
 let rx=-(p.rZoom-1)*1200*p.rPos;if(!spec.motif)frame(c,assets[p.ridge],rx,p.rY*800,p.rZoom*1200,815,p.rFlip);else if(spec.motif==='terrace')frame(c,assets[p.ridge],rx,-215,p.rZoom*1200,650,p.rFlip);
 const fx=-(p.fZoom-1)*1200*p.fPos;if(spec.motif){const classic=['canal','garden','terrace','cypresses','lagoon'].includes(spec.motif),h=spec.motif==='canal'?1055:spec.motif==='garden'?1000:classic?960:940+p.fHeight*120,dy=spec.motif==='canal'?-169:spec.motif==='cypresses'?-211:classic?-145:-140-p.rPos*85;frame(c,assets[p.front],-165+p.fPos*98,dy,1430,h,p.fFlip)}else frame(c,assets[p.front],fx,p.fY*800,p.fZoom*1200,p.fHeight*800,p.fFlip);
 if(p.flower){const sz=305+p.flowR*185;let f=p.flowR>.47;frame(c,assets.flowers,f?1225-sz:-18,800-sz*.91,sz,sz*1.03,f);if(p.flowR<.30)frame(c,assets.flowers,1043,660,183,164,true)}
 // Marks from an original micro-scene grammar: aerial flocks, hovering butterflies and fireflies.
 for(let j=0;j<3+Math.floor(r()*6);j++){const x=120+r()*960,y=70+r()*114,rad=1.7+3*r();c.strokeStyle=night?'rgba(230,226,200,.66)':'rgba(51,58,82,.60)';c.lineWidth=.7+rad*.075;c.beginPath();c.moveTo(x-rad,y-rad*.2);c.quadraticCurveTo(x-rad*.5,y-rad*.45,x,y+rad*.17);c.quadraticCurveTo(x+rad*.39,y-rad*.40,x+rad,y-rad*.24);c.stroke()}
 if(p.flower){for(let j=0;j<8;j++){const v=r(),x=p.flowR>.47?915+r()*254:30+r()*230,y=615+r()*98,z=.8+2.7*r();mark(c,x-z*.54,y,z,-.88,v>.5?'#f09a43':'#8bbfbd');mark(c,x+z*.65,y-.2,z*1.05,.72,v>.5?'#ed6b36':'#528fa7')}}
 c.globalCompositeOperation='soft-light';grad=c.createLinearGradient(0,0,1200,800);grad.addColorStop(0,night?'#4d428f':s?'#f5a46a':'#f2ae93');grad.addColorStop(.48,night?'#6874a9':'#e6bc83');grad.addColorStop(1,night?'#963b72':s?'#aa567a':'#4288a4');c.fillStyle=grad;c.fillRect(0,0,1200,800);c.globalCompositeOperation='source-over';
 if(night){c.fillStyle=spec.kind==='nocturne'?'rgba(24,26,86,.39)':'rgba(15,62,77,.32)';c.fillRect(0,0,1200,800);for(let j=0;j<110;j++){const x=r()*1200,y=r()*144,z=.14+r()*.96;mark(c,x,y,z,0,'rgba(255,244,204,'+(.22+r()*.60)+')')}}
 c.restore();if(!quality)return cnv;
 const im=c.getImageData(0,0,w,h),d=im.data,rr=random(spec.seed^93241),str=night?.16:.30;for(let y=0,i=0;y<h;y++){let Y=y/h;for(let x=0;x<w;x++,i+=4){const R=d[i],G=d[i+1],B=d[i+2],l=.29*R+.59*G+.12*B,lum=l/255,mid=Math.sin(lum*Math.PI),warm=(p.temp-.36)*11+(!night&&Y<.45?5:0),g=(rr()-.5)*4*.75+(x%3===0?.5:-.2)+(y%3===0?.45:-.15),sat=1+str*(.3+.7*mid);d[i]=limit(l+(R-l)*sat+warm*mid+g+4.0*mid,0,255);d[i+1]=limit(l+(G-l)*sat+(1.5+3*mid)+g,0,255);d[i+2]=limit(l+(B-l)*sat-warm*.74*mid+6*(1-lum)*mid+g,0,255)}}c.putImageData(im,0,0);if(quality<1)return cnv;
 // Directional brush and bristle highlights are laid onto the assembled canvas, not stamped plates.
 c.save();c.lineCap='round';const count=Math.floor(Math.min(25500,w*20));for(let j=0;j<count;j++){let x=rr()*w,y=rr()*h,ix=Math.max(1,Math.min(w-2,x|0)),iy=Math.max(1,Math.min(h-2,y|0)),i=(iy*w+ix)*4,gx=(d[i+4]-d[i-4])+.6*(d[i+5]-d[i-3]),gy=(d[i+4*w]-d[i-4*w])+.6*(d[i+4*w+1]-d[i-4*w+1]),a=Math.abs(gx)+Math.abs(gy)>7?Math.atan2(gx,-gy):-.24+.51*Math.sin(x*.014+y*.008+p.phase),z=(.5+rr()*3.3)*w/950,dx=Math.cos(a)*z,dy=Math.sin(a)*z,v=(rr()-.5)*23;c.beginPath();c.strokeStyle='rgba('+((limit(d[i]+v,0,255))|0)+','+((limit(d[i+1]+v,0,255))|0)+','+((limit(d[i+2]+v,0,255))|0)+',.41)';c.lineWidth=Math.max(.43,z*.44);c.moveTo(x-dx,y-dy);c.quadraticCurveTo(x+dy*.13,y-dx*.13,x+dx,y+dy);c.stroke()}c.restore();return cnv}
