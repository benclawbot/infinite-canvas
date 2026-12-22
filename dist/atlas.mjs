/* Spatial coordinates, independent of screen precision. No terminal node in either direction. */
export const B=4, ASPECT=1.5, DEFAULT_SEED='Aurelia';
export const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
export const ease=t=>t*t*(3-2*t);
export function mix32(n){n=Math.imul(n^(n>>>16),0x21f0aaad); n=Math.imul(n^(n>>>15),0x735a2d97);return (n^(n>>>15))>>>0}
export function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return mix32(h)}
export const random=s=>()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296};
export const key=(l,i,j)=>`${l}/${i}/${j}`;
const bi=BigInt, bigB=bi(B), mod=(a,b)=>(a%b+b)%b;export const floorDiv=(a,b)=>(a-mod(a,b))/b;
// The translation changes on every level so zooming outward never pins the origin to a corner.
export function offset(seed,l){const h=hash(seed+':'+l);return [1+(h&1),1+((h>>>2)&1)]}
export function parent(seed,l,i,j){const a=offset(seed,l-1n);return [l-1n,floorDiv(i+bi(a[0]),bigB),floorDiv(j+bi(a[1]),bigB)]}
export function child(seed,l,i,j,c,r){const a=offset(seed,l);return [l+1n,i*bigB+bi(c-a[0]),j*bigB+bi(r-a[1])]}
export function tileSpec(seed,l,i,j){const id=key(l,i,j),n=hash(seed+'|'+id),r=random(n),a=offset(seed,l-1n),col=Number(mod(i+bi(a[0]),bigB)),row=Number(mod(j+bi(a[1]),bigB));let kind;
 if(l===0n&&i===0n&&j===0n)kind='riviera';else {const pool=row===0?['alpine','alpine','fjord','nocturne','mesa','aurora']:row===1?['riviera','alpine','fjord','mesa','nocturne','vineyard']:row===2?['riviera','vineyard','fjord','mesa','grove','arcade']:['grove','vineyard','riviera','arcade','aurora','alpine'];kind=pool[(Math.floor(r()*pool.length)+col)%pool.length]}
 return {id,seed:n,kind,variant:r(),l:l.toString(),i:i.toString(),j:j.toString()}}
const FRAC=44n, STEP=2**Number(FRAC), D=1n<<FRAC;
export const fresh=seed=>({seed,l:0n,i:0n,j:0n,x:.5,y:.5,z:1,_q:FRAC,_X:D/2n,_Y:D/2n});
function ensure(c){if(typeof c._q!=='bigint'){c._q=FRAC;c._X=bi(Math.round(c.x*STEP));c._Y=bi(Math.round(c.y*STEP))}}
function add(c,u,v){const k=c._q-FRAC;c._X+=bi(Math.round(u*STEP))<<k;c._Y+=bi(Math.round(v*STEP))<<k}
function split(c){const q=1n<<c._q;c.i+=floorDiv(c._X,q);c.j+=floorDiv(c._Y,q);c._X=mod(c._X,q);c._Y=mod(c._Y,q)}
function publish(c){const s=c._q-FRAC;c.x=Number(c._X>>s)/STEP;c.y=Number(c._Y>>s)/STEP;return c}
export function normalize(c){ensure(c);split(c);
 while(c.z>=B){const o=offset(c.seed,c.l);c.i=c.i*bigB-bi(o[0]);c.j=c.j*bigB-bi(o[1]);if(c._q>=FRAC+2n)c._q-=2n;else {c._X*=bigB;c._Y*=bigB}split(c);c.l++;c.z/=B}
 while(c.z<1){const o=offset(c.seed,c.l-1n),i=c.i+bi(o[0]),j=c.j+bi(o[1]),q=1n<<c._q;c._X+=mod(i,bigB)*q;c._Y+=mod(j,bigB)*q;c._q+=2n;c.i=floorDiv(i,bigB);c.j=floorDiv(j,bigB);c.l--;c.z*=B}return publish(c)}
export function pan(c,dx,dy){ensure(c);add(c,dx,dy);return normalize(c)}
// Keep the point under the gesture as a dyadic exact coordinate while rebasing.
// No fixed-scale double or rounded-away outward breadcrumb, even across thousands of layers.
export function zoom(c,f,u=0,v=0){if(!(f>0&&Number.isFinite(f)))return c;ensure(c);add(c,u/c.z,v/c.z);c.z*=f;normalize(c);add(c,-u/c.z,-v/c.z);split(c);return publish(c)}
export function nestedView(c){const n={...c};n.z*=B;normalize(n);n.z/=B;return n}
export function storeView(c){ensure(c);return {s:c.seed,l:String(c.l),i:String(c.i),j:String(c.j),x:c.x,y:c.y,z:c.z,...(c._q>FRAC?{q:String(c._q),a:c._X.toString(16),b:c._Y.toString(16)}:{})}}
export function loadView(v){if(typeof v.s!=='string'||!v.s||v.s.length>60||![v.l,v.i,v.j].every(s=>typeof s==='string'&&/^-?\d+$/.test(s)&&s.length<5000)||![v.x,v.y,v.z].every(Number.isFinite)||v.x<0||v.x>=1||v.y<0||v.y>=1||v.z<1||v.z>=B)throw Error('Invalid view');let c={seed:v.s,l:bi(v.l),i:bi(v.i),j:bi(v.j),x:v.x,y:v.y,z:v.z};ensure(c);if(v.q!==undefined){if(!/^\d{1,5}$/.test(v.q)||+v.q<Number(FRAC)||+v.q>20000||![v.a,v.b].every(x=>typeof x==='string'&&/^[a-f0-9]{1,5000}$/.test(x)))throw Error('Invalid precision');c._q=bi(v.q);c._X=bi('0x'+v.a);c._Y=bi('0x'+v.b);if(c._X>>c._q||c._Y>>c._q)throw Error('Invalid fraction')}return publish(c)}
