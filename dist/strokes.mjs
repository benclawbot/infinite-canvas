/* Physical impasto: the sheet and its irregular bristle silhouette live in parent
   paint coordinates. Zoom never changes their opacity, scale, or registration. */
import {hash,random,limit,DEFAULT_SEED} from './atlas.mjs?edition=4.1';
import {STEP} from './match.mjs?edition=4.1';
const unit=i=>i/(STEP-1), Q=v=>Math.round(limit(v,0,1)*(STEP-1));
export const WINDOW=.31;
export function rawMarks(sp){if(sp.id==='opening:'+DEFAULT_SEED)return [[.551,.790,.265]];
 const r=random(hash(sp.id+'|impasto marks'));return [[.32+r()*.37,.42+r()*.34,.205+r()*.064]]}
function geom(sp,x,y,w,angle,major=-1){const U=unit(x),V=unit(y),oh=w*.745,iw=w*WINDOW,cx=limit(U,iw/2,1-iw/2),cy=limit(V,iw/2,1-iw/2),box={x:cx-iw/2,y:cy-iw/2,w:iw,h:iw},r=random(hash(sp.id+'|bristle'+x+','+y)),jitter=r()*.08;return{x,y,major,seed:hash(sp.id+'@mark'+x+','+y),outer:{x:cx-w/2,y:cy-oh/2,w,h:oh},box,cut:{x:(1-WINDOW)/2,y:(1-iw/oh)/2,w:WINDOW,h:iw/oh},t:limit(angle,-.29,.29),phase:r()*6.28,curve:(r()-.5)*.055,bulk:.302+jitter*.24}}
export function geometry(sp,x,y,major=-1,inclination=0){const arr=rawMarks(sp),v=major<0?null:arr[major];return geom(sp,x,y,v?v[2]:.038+.008*random(hash(sp.id+'|fine'+x+','+y))(),inclination,major)}
export function bounds(m,u){const a=limit((u-.025)/.95,0,1),f=4*a*(1-a),env=Math.pow(Math.max(0,f),.66),p=m.phase,v=.5+m.t*(u-.5)+m.curve*Math.sin((u-.5)*4),rough=(Math.sin(u*76+p)*.006+Math.sin(u*199+2*p)*.003+Math.sin(u*19-p)*.011)*env;return[v-env*m.bulk+rough,v+env*m.bulk+.75*rough+env*.011*Math.sin(31*u+p)]}
export function isInside(m,X,Y){let u=(X-m.outer.x)/m.outer.w,v=(Y-m.outer.y)/m.outer.h;if(u<.025||u>.975)return false;const [t,b]=bounds(m,u);return v>=t&&v<=b}
export function markerCoordinates(sp){return rawMarks(sp).map(([x,y])=>[Q(x),Q(y)])}
export function clipStroke(g,m){const p=m.phase;g.beginPath();for(let i=0;i<=47;i++){let x=.135+.705*i/47,y=bounds(m,x)[0]+.006*Math.sin(150*x+p);if(i)g.lineTo(x,y);else g.moveTo(x,y)}
 // The split dry-brush tail is drawn by bristle length rather than a rounded cap.
 for(let k=0;k<=76;k++){let v=k/76,t=2*v-1,j=.017*Math.sin(23*v+p)+.015*Math.sin(97*v+p)+.020*Math.sin(43*v*p+2),u=.84+.122*(1-t*t)+j,at=bounds(m,.84);g.lineTo(u,at[0]+(at[1]-at[0])*v+m.t*(u-.84))}
 for(let i=47;i>=0;i--){let x=.135+.705*i/47;g.lineTo(x,bounds(m,x)[1]+.005*Math.sin(142*x+p))}
 for(let k=76;k>=0;k--){let v=k/76,t=2*v-1,j=.018*Math.sin(v*67+p)+.021*Math.sin(v*37-p)+.013*Math.sin(v*129+p),u=.135-.10*(1-t*t)+j,at=bounds(m,.135);g.lineTo(u,at[0]+(at[1]-at[0])*v+m.t*(u-.135))}g.closePath()}
export function rim(g,m,guide){const rgb=guide?.rgb||[125,146,127],r=random(m.seed),col=(d,a)=>'rgba('+rgb.map((x,i)=>Math.round(limit(x+d*(i===2?.85:1),0,255))).join(',')+','+a+')';g.save();g.lineCap='round';const stroke=(from,to,side,offset,w,d,alpha,phase)=>{g.beginPath();const N=32;for(let k=0;k<=N;k++){let u=from+(to-from)*k/N,v=bounds(m,u)[side]+offset+.0025*Math.sin(19*u+phase),y=v+(k===0||k===N?.00065:0);if(!k)g.moveTo(u,y);else g.lineTo(u,y)}g.strokeStyle=col(d,alpha);g.lineWidth=w;g.stroke()};
 // Split, streaked edge paint. Never haze masking or a rectangular keyline.
 for(let i=0;i<32;i++){let side=i%2,f=.135+r()*.59,t=Math.min(.844,f+.028+r()*.15),off=(r()-.45)*.035;stroke(f,t,side,off,.0014+r()*.0065,(side?-.4:.5)*51+(r()-.45)*44,.21+r()*.41,r()*7)}
 for(let i=0;i<108;i++){let left=i%2===0,u=left?.13:.84,sg=left?-1:1,yf=r(),at=bounds(m,u),v=at[0]+(at[1]-at[0])*yf,span=(left?.052:.076)+r()*.105*(1-(2*yf-1)**2),st=u-sg*r()*.062,end=u+sg*span;g.strokeStyle=col((r()-.54)*47,.12+r()*.27);g.lineWidth=.0017+r()*.007;g.beginPath();g.moveTo(st,v+m.t*(st-u));g.quadraticCurveTo(u,v+.007*Math.sin(yf*11),end,v+m.t*(end-u)+.007*Math.sin(yf*8+m.phase));g.stroke()}g.restore()}
export function localRegion(R,b){return{x:(R.x-b.x)/b.w,y:(R.y-b.y)/b.h,w:R.w/b.w,h:R.h/b.h}}
