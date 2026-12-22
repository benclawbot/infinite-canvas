import {limit} from './atlas.mjs?edition=5.0';import {natural,STEP,boxAt,lensBox} from './match.mjs?edition=5.0';
export const q=x=>Math.round(limit(x,0,1)*(STEP-1)),uq=x=>x/(STEP-1);
const near=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2<.035**2,point=(x,y)=>({x,y});
export function makeJourney(seed,api,level=0n){return {seed,api,node:{spec:natural(seed,level),up:null},p:0,edge:null,last:point(.5,.5)}}
export function connect(j,n,x,y){const m=j.api.hit?.(n.spec,uq(x),uq(y));if(m){x=m.x;y=m.y}const e=j.api.derive(n.spec,x,y),target={spec:e.spec,up:null};
 const edge={base:n,to:target,box:e.guide.stroke?.box||boxAt(uq(x),uq(y)),guide:e.guide,x,y,auto:!!e.auto};target.up=edge;return edge}
function autoEdge(j,n,target=null){const child=target||{spec:natural(j.seed,BigInt(n.spec.level)+1n),up:null},match=j.api.matchOuter(n.spec,child.spec);const {x,y,guide}=match;const edge={base:n,to:child,box:guide.stroke?.box||boxAt(uq(x),uq(y)),guide,x,y,auto:true};child.up=edge;return edge}
export function crop(j){return j.edge?lensBox(j.p,j.edge.box):{x:0,y:0,w:1,h:1}}
function recovered(j,n,gesture){const e=n.resume;if(e&&((n.back&&near(n.back,gesture))||near({x:uq(e.x),y:uq(e.y)},gesture)))return e;if(n.autoBack&&near(n.autoBack,gesture)&&BigInt(n.spec.level)<0n)return autoEdge(j,n);return null}
function makeEdgeAt(j,fx,fy){const b=crop(j);return connect(j,j.node,q(b.x+fx*b.w),q(b.y+fy*b.h))}
export function travel(j,delta,fx=.5,fy=.5,reaim=false){if(!Number.isFinite(delta)||!delta)return j;fx=limit(fx,0,1);fy=limit(fy,0,1);let gesture=point(fx,fy);
 if(delta>0&&j.edge&&(reaim||j.p===0)&&(j.p===0?Math.hypot(j.last.x-fx,j.last.y-fy)>.0025:!near(j.last,gesture))&&j.p<.11){j.edge=makeEdgeAt(j,fx,fy)}
 if(delta>0&&!j.edge)j.edge=recovered(j,j.node,gesture)||makeEdgeAt(j,fx,fy);let p=j.p+delta;j.last=gesture;
 while(p>=1-1e-10){if(!j.edge)j.edge=recovered(j,j.node,gesture)||connect(j,j.node,q(fx),q(fy));const previous=j.edge;j.node=previous.to;j.edge=null;if(previous.auto)j.node.autoBack=gesture;p-=1;if(p<1e-10){p=0;break}j.p=0;if(p>0)j.edge=recovered(j,j.node,gesture)||connect(j,j.node,q(fx),q(fy))}
 while(p< -1e-10){let old=j.node,edge=old.up;if(!edge){const outer={spec:natural(j.seed,BigInt(old.spec.level)-1n),up:null};edge=autoEdge(j,outer,old)}j.node=edge.base;j.edge=edge;j.node.resume=edge;j.node.back=gesture;p+=1}
 j.p=limit(p,0,1-Number.EPSILON);return j}
export function drag(j,dx,dy){if(!j.edge||j.p<.025||j.p>.70)return;const b=crop(j),nx=q(uq(j.edge.x)-dx*b.w),ny=q(uq(j.edge.y)-dy*b.h);if(nx!==j.edge.x||ny!==j.edge.y)j.edge=connect(j,j.node,nx,ny)}
export function pack(j){let n=j.node,path=[];while(n.up&&!n.up.auto){path.push([n.up.x,n.up.y]);n=n.up.base}path.reverse();return {v:2,s:j.seed,b:n.spec.level,a:path,e:j.edge?(j.edge.auto?'@':[j.edge.x,j.edge.y]):null,p:j.p,f:[j.last.x,j.last.y]}}
export function unpack(v,api){if(!v||v.v!==2||typeof v.s!=='string'||!v.s||v.s.length>60||typeof v.b!=='string'||!/^-?\d{1,15}$/.test(v.b)||BigInt(v.b)>0n||!Array.isArray(v.a)||v.a.length>4096||!Number.isFinite(v.p)||v.p<0||v.p>=1)throw Error('Invalid view');const valid=v=>Array.isArray(v)&&v.length===2&&v.every(u=>Number.isInteger(u)&&u>=0&&u<STEP);
 if(!v.a.every(valid)||v.e!==null&&v.e!=='@'&&!valid(v.e)||v.e==='@'&&v.a.length||v.p>0&&!v.e||!Array.isArray(v.f)||v.f.length!==2||!v.f.every(u=>Number.isFinite(u)&&u>=0&&u<=1))throw Error('Invalid focus');
 const j=makeJourney(v.s,api,BigInt(v.b));for(const [x,y] of v.a)j.node=connect(j,j.node,x,y).to;
 if(v.e==='@'){if(BigInt(j.node.spec.level)>=0n)throw Error('Invalid natural step');j.edge=autoEdge(j,j.node)}else if(v.e)j.edge=connect(j,j.node,...v.e);j.p=v.p;j.last=point(...v.f);return j}
