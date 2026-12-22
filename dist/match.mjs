/* The detail lens. Its input is the exact selected pigment and the surrounding image,
   never the wall-clock, a tile row, a nearby hotspot, or a preselected scene. */
import {limit as clamp,ease,hash,random,DEFAULT_SEED,tileSpec} from './atlas.mjs?edition=5.0';
export const GRID=13,SPAN=.175,STEP=4096;
const smooth=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1)), lum=(r,g,b)=>.25*r+.62*g+.13*b;
export const boxAt=(x,y,span=SPAN)=>({x:clamp(x-span/2,0,1-span),y:clamp(y-span/2,0,1-span),w:span,h:span});
export function lensBox(p,box){const w=Math.exp(Math.log(box.w)*clamp(p,0,1)),k=(1-w)/(1-box.w);return{x:box.x*k,y:box.y*k,w,h:w}}
export function probe(source,x,y,out,P=GRID,span=SPAN){
 const c=out(P,P),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const bx=boxAt(x,y,span);
 g.drawImage(source,bx.x*source.width,bx.y*source.height,bx.w*source.width,bx.h*source.height,0,0,P,P);
 const px=g.getImageData(0,0,P,P).data,field=[];
 for(let i=0;i<px.length;i+=4)field.push(px[i],px[i+1],px[i+2]);
 // A second, tight sample lets a tiny blue petal dominate over the surrounding green grass.
 const focal=out(3,3),fg=focal.getContext('2d',{willReadFrequently:true});let ww=Math.min(source.width,Math.max(2,source.width*.012)),hh=Math.min(source.height,Math.max(2,source.height*.012));
 fg.drawImage(source,clamp(x*source.width-ww/2,0,source.width-ww),clamp(y*source.height-hh/2,0,source.height-hh),ww,hh,0,0,3,3);
 const fp=fg.getImageData(0,0,3,3).data,focus=[fp[16],fp[17],fp[18]],fx=(x-bx.x)/bx.w,fy=(y-bx.y)/bx.h;
 return analyze(field,focus,fx,fy)
}
export function analyze(field,focus,fx=.5,fy=.5){
 const N=Math.round(Math.sqrt(field.length/3)),ind=(x,y)=>3*(clamp(y,0,N-1)*N+clamp(x,0,N-1)),L=(x,y)=>lum(field[ind(x,y)],field[ind(x,y)+1],field[ind(x,y)+2]),mean=[0,0,0],ridge=[],T=[];
 let xx=0,yy=0,xy=0,en=0,tot=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=ind(x,y),gx=(L(x+1,y)-L(x-1,y))/2,gy=(L(x,y+1)-L(x,y-1))/2,e=Math.hypot(gx,gy),r=(x/(N-1)-fx)**2+(y/(N-1)-fy)**2,w=.27+Math.exp(-r*15);xx+=gx*gx*w;yy+=gy*gy*w;xy+=gx*gy*w;en+=e*w;tot+=w;for(let j=0;j<3;j++)mean[j]+=field[i+j]*w;T.push(Math.min(1,e/48))}
 for(let j=0;j<3;j++)mean[j]/=tot;
 for(let x=0;x<N;x++){let sum=0,n=0;for(let y=1;y<N-1;y++){const i=ind(x,y),before=ind(x,y-1),after=ind(x,y+1),w=(Math.abs(L(x,y+1)-L(x,y-1))+.16*(Math.abs(field[before]-field[after])+Math.abs(field[before+2]-field[after+2]))+3)*Math.exp(-((y/(N-1)-.48)**2)*5);sum+=y/(N-1)*w*w;n+=w*w}ridge.push(sum/n)}
 const a=(Math.atan2(2*xy,xx-yy)+Math.PI)/2,coh=Math.hypot(xx-yy,2*xy)/(xx+yy+1),energy=en/tot,rgb=mean.map((m,j)=>Math.round(m*.32+focus[j]*.68)),[r,g,b]=rgb,yLum=lum(r,g,b),sat=Math.max(r,g,b)-Math.min(r,g,b);
 let family;if(sat<34&&yLum>147)family='alpine';else if(yLum<78)family=b>=r*.95?'nocturne':'grove';else if(g>r*1.05&&g>b*1.12)family='grove';else if(b>r*1.02&&b>g*.97||g>r*1.07&&b>=g*.79)family='fjord';else if(r>b*1.22&&r>g*1.14)family='mesa';else if(r>b*1.19&&g>b*1.16)family='vineyard';else if(b>g*1.09)family='nocturne';else family=energy>17?'arcade':'riviera';
 return {field,focus,fx,fy,mean:mean.map(Math.round),rgb,energy,angle:a,coherence:coh,ridge,texture:T,family}
}
export function signatureSeed(parent,qx,qy){return hash(parent.id+'@'+qx+','+qy)}
export function natural(seed,level=0n){const n=level===0n?tileSpec(seed,0n,0n,0n):tileSpec(seed+'~outer',level,0n,0n);return{id:level===0n?'opening:'+seed:'outer:'+seed+':'+level,seed:n.seed,kind:n.kind,kindID:n.kind,level:String(level),world:seed,guide:null}}
export function childSpec(parent,qx,qy,guide,variant=0){const n=signatureSeed(parent,qx,qy),seed=variant?hash(n+'|'+variant):n;return{id:n.toString(36)+'-'+hash(parent.id.slice(0,26)+'/'+qx+'/'+qy+'/2').toString(36),seed,kind:guide.family,kindID:guide.family,level:String(BigInt(parent.level)+1n),world:parent.world,guide,variant}}
export function colorAt(G,u,v,channel){const N=GRID,x=clamp(u,0,1)*(N-1),y=clamp(v,0,1)*(N-1),ix=x|0,iy=y|0,dx=x-ix,dy=y-iy,at=(j,k)=>G.field[(Math.min(N-1,k)*N+Math.min(N-1,j))*3+channel];return(at(ix,iy)*(1-dx)+at(ix+1,iy)*dx)*(1-dy)+(at(ix,iy+1)*(1-dx)+at(ix+1,iy+1)*dx)*dy}
function gaussLine(ridge,i){let s=0,w=0;for(let k=-2;k<=2;k++){let f=3-Math.abs(k);s+=ridge[clamp(i+k,0,ridge.length-1)]*f;w+=f}return s/w}
export function score(candidate,G){let N=GRID;let distance=0,edges=0;const A=candidate.field,B=G.field;for(let i=0;i<A.length;i+=3){const k=i/3,x=k%N/(N-1),y=(k/N|0)/(N-1),wp=.45+Math.exp(-7*((x-G.fx)**2+(y-G.fy)**2));for(let j=0;j<3;j++)distance+=wp*(Math.abs(A[i+j]-B[i+j])*.52+Math.abs((A[i+j]-candidate.mean[j])-(B[i+j]-G.mean[j]))*.48);edges+=wp*Math.abs(candidate.texture[k]-G.texture[k])*31}for(let x=0;x<N;x++)edges+=1100*Math.abs(gaussLine(candidate.ridge,x)-gaussLine(G.ridge,x));return distance/(N*N*3)+edges/(N*N)}
export function summarize(cnv,make,region){const small=make(GRID,GRID),c=small.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(region)c.drawImage(cnv,region.x*cnv.width,region.y*cnv.height,region.w*cnv.width,region.h*cnv.height,0,0,GRID,GRID);else c.drawImage(cnv,0,0,GRID,GRID);const a=c.getImageData(0,0,GRID,GRID).data,field=[];for(let i=0;i<a.length;i+=4)field.push(a[i],a[i+1],a[i+2]);return analyze(field,field.slice(3*84,3*84+3))}
export function constrain(cnv,G,make){if(!G)return cnv;const w=cnv.width,h=cnv.height,ctx=cnv.getContext('2d',{willReadFrequently:true}),src=summarize(cnv,make),raw=ctx.getImageData(0,0,w,h).data,out=ctx.createImageData(w,h),d=out.data,H=[];
 for(let j=0;j<GRID;j++){const delta=(gaussLine(G.ridge,j)-gaussLine(src.ridge,j)),max=.17+.09*G.coherence;H[j]=clamp(delta*1.35,-max,max)*clamp((G.energy+9)/29,.38,1)}
 // One CPU warp, bounded storage. Repeatedly drawing a multi-megapixel
 // mutable surface per strip can cause drivers to retain hundreds of snapshots.
 const mid=new Float32Array(w),up=new Float32Array(w),down=new Float32Array(w),srcMid=new Float32Array(w);for(let x=0;x<w;x++){const a=x/(w-1)*(GRID-1),k=a|0,v=a-k,off=(H[k]*(1-v)+H[Math.min(GRID-1,k+1)]*v)*h,sy=clamp(gaussLine(src.ridge,k)*(1-v)+gaussLine(src.ridge,Math.min(GRID-1,k+1))*v,.24,.74)*h,dy=clamp(sy+off,h*.025,h*.975);mid[x]=dy;srcMid[x]=sy;up[x]=sy/dy;down[x]=(h-sy)/(h-dy)}
 for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n+=4){const yy=clamp(y<mid[x]?y*up[x]:srcMid[x]+(y-mid[x])*down[x],0,h-1),y0=yy|0,f=yy-y0,i=4*(y0*w+x),j=4*(Math.min(h-1,y0+1)*w+x);for(let k=0;k<3;k++)d[n+k]=raw[i+k]*(1-f)+raw[j+k]*f;d[n+3]=255}ctx.putImageData(out,0,0);
 const own=summarize(cnv,make),pix=ctx.getImageData(0,0,w,h),a=pix.data,N=GRID;const f=G.field,o=own.field;const tm=G.rgb,preserve=clamp(.72+.002*(G.energy-10)+.12*G.coherence,.68,.89),gL=G.mean.reduce((s,x,i)=>s+[.25,.62,.13][i]*x,0);
 // Original fine oil details and contrast remain; low-frequency color geometry is inherited.
 const map=new Float32Array(N*N*3);for(let i=0;i<N*N;i++){const xx=(i%N)/(N-1)-G.fx,yy=(i/N|0)/(N-1)-G.fy,wf=.58*Math.exp(-34*(xx*xx+yy*yy)),j=i*3;for(let k=0;k<3;k++){const target=f[j+k]*(1-wf)+G.focus[k]*wf,rec=(G.energy<13?.39:.29)*(1-.44*G.coherence)*(lum(o[j],o[j+1],o[j+2])-lum(...own.mean));map[j+k]=preserve*(target-o[j+k])+.065*(tm[k]-own.mean[k])+rec}}
 for(let y=0,i=0;y<h;y++){const Y=y/(h-1)*(N-1),iy=Y|0,v=Y-iy;for(let x=0;x<w;x++,i+=4){const X=x/(w-1)*(N-1),ix=X|0,u=X-ix,j=(iy*N+ix)*3,jr=(iy*N+Math.min(ix+1,N-1))*3,jb=(Math.min(iy+1,N-1)*N+ix)*3,jbr=(Math.min(iy+1,N-1)*N+Math.min(ix+1,N-1))*3;
  // Keep the parent pigment integral at the stroke's perimeter. Inside its
  // tiny landscape, preserve the original subject palette rather than
  // recursively adding near-white/yellow glaze until it saturates every pixel.
  const cut=G.paletteRelease&&G.cut,rad=cut?Math.max(Math.abs(x/(w-1)-.5)/cut.w,Math.abs(y/(h-1)-.5)/cut.h):1,gain=cut?.36+.64*smooth(.4,.95,rad):1;
  for(let k=0;k<3;k++){const d=(map[j+k]*(1-u)+map[jr+k]*u)*(1-v)+(map[jb+k]*(1-u)+map[jbr+k]*u)*v;a[i+k]=clamp(a[i+k]+d*gain,0,255)}
 }}ctx.putImageData(pix,0,0);return cnv}

export function anchorCoarse(cnv,G,make){if(!G)return cnv;const N=GRID,w=cnv.width,h=cnv.height,g=cnv.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),a=im.data;
 for(let it=0;it<3;it++){const t=summarize(cnv,make),d=new Float32Array(N*N*3);
  for(let k=0;k<d.length;k++)d[k]=(G.field[k]-t.field[k])*(it===0?.91:.69);
  for(let y=0,i=0;y<h;y++){let Y=clamp((y+.5)/h*N-.5,0,N-1),iy=Y|0,v=Y-iy;for(let x=0;x<w;x++,i+=4){let X=clamp((x+.5)/w*N-.5,0,N-1),ix=X|0,u=X-ix,j=(iy*N+ix)*3,jr=(iy*N+Math.min(ix+1,N-1))*3,jb=(Math.min(iy+1,N-1)*N+ix)*3,jbr=(Math.min(iy+1,N-1)*N+Math.min(ix+1,N-1))*3;
   for(let k=0;k<3;k++)a[i+k]+=(d[j+k]*(1-u)+d[jr+k]*u)*(1-v)+(d[jb+k]*(1-u)+d[jbr+k]*u)*v}}g.putImageData(im,0,0)
 }return cnv}
