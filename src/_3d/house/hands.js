/* Дом руками: что лежит под пальцем, подсветка детали и контур нового размера.
   Нажатия проверяются по простым выпуклым объёмам из plan(): срезы, анимация и мелкие детали на них не влияют. */
import{Group,Mesh,InstancedMesh,BoxGeometry,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Vector3,Matrix4,Quaternion,DoubleSide}from'three';
import{Y0,FAC,RIM}from'./plan.js';
/* объём: плоскости [nx,ny,nz,d], точка внутри, если n·p ≤ d */
const box=(k,x0,x1,y0,y1,z0,z1)=>({k,f:[[1,0,0,x1],[-1,0,0,-x0],[0,1,0,y1],[0,-1,0,-y0],[0,0,1,z1],[0,0,-1,-z0]]});
const skin=P=>P.ready==='box'?0:FAC;
/* форма дома без мелочей: стены и крыша */
const slopes=(P,up)=>{const t=Math.tan(P.pitch),hx=P.L/2,hz=P.W/2,x=hx+P.ov,z=hz+P.ov,c=1/Math.cos(P.pitch),y=P.wallTop+.1+hz*t+up*c;return{t,hx,hz,x,z,y}};
/* дом со сдвигом: два объёма друг на друге */
const sides=(k,q,e,y0,y1,z)=>box(k,q.x0-e,q.x1+e,y0,y1,q.z0-e,q.z1+e+(z||0));
const add=(P,V)=>{if(P.ter)V.push(box('terrace',P.ter.x0,P.ter.x1,0,.62,P.ter.z0,P.ter.z1));if(P.gar)V.push(box('garage',P.gar.x0,P.gar.x1,0,2.66,P.gar.z0,P.gar.z1),box('garage',P.gar.x0-.18,P.gar.x1+.18,2.66,2.93,P.gar.z0-.18,P.gar.z1+.18));
  if(P.sau){const{x0,x1,z0,z1}=P.sau,c=(x0+x1)/2,h=(x1-x0)/2+.4,k=.627,r=2.4+k*h;V.push(box('sauna',x0-.2,x1+.2,.05,2.4,z0-.2,z1+.2),{k:'sauna',f:[[k,1,0,r+k*c],[-k,1,0,r-k*c],[0,-1,0,-2.2],[0,0,1,z1+.5],[0,0,-1,-z0+.45]]})}return V};
export const volumes=P=>{if(P.shape==='shift'){const e=skin(P),[a,c]=P.fp,m=P.floorY(1)-P.slab,T=P.wallTop;return add(P,[sides('roof',c,e+.05,T-.05,T+P.para+.06,RIM),sides('wall',c,e,m,T-.05,RIM),sides('wall',a,e,Y0+.32,m),sides('base',a,e+.05,0,Y0+.32)])}
  const e=skin(P),hx=P.L/2+e,hz=P.W/2+e,T=P.wallTop,V=[],b=Y0+.32,q=.5;
  if(P.roof==='flat')V.push(box('roof',-hx-.1,hx+.1,T-.12,P.ridge+.06,-hz-.1,hz+.1));
  else{const{t,x,z,y}=slopes(P,.3);
    if(P.roof==='hip')V.push({k:'roof',f:[[0,1,t,y],[0,1,-t,y],[t,1,0,y+t*(P.L-P.W)/2],[-t,1,0,y+t*(P.L-P.W)/2],[0,-1,0,-(T+.02-P.ov*t)],[1,0,0,x],[-1,0,0,x],[0,0,1,z],[0,0,-1,z]]});
    else{const d=.42/Math.cos(P.pitch);for(const s of[1,-1])V.push({k:'roof',f:[[0,1,s*t,y],[0,-1,-s*t,-(y-d)],[1,0,0,x],[-1,0,0,x],[0,0,s,z],[0,0,-s,0]]});
      V.push({k:'wall',f:[[0,1,t,y-d],[0,1,-t,y-d],[1,0,0,hx],[-1,0,0,hx],[0,-1,0,-T]]})}}
  V.push(box('wall',-hx,hx,b,T,-hz,hz),box('base',-hx-.05,hx+.05,0,b,-hz-.05,hz+.05));
  for(const sx of[1,-1])for(const sz of[1,-1])V.push(box('base',Math.min(sx*(hx-q),sx*(hx+.05)),Math.max(sx*(hx-q),sx*(hx+.05)),b,T-.1,Math.min(sz*(hz-q),sz*(hz+.05)),Math.max(sz*(hz-q),sz*(hz+.05))));
  return add(P,V)};
/* контур будущего дома: коробка и цельная крыша со свесами */
const outline=P=>{if(P.shape==='shift'){const[a,c]=P.fp,m=P.floorY(1)-P.slab;return[sides('o',c,FAC,m,P.wallTop+P.para,RIM),sides('o',a,FAC,Y0,m)]}const hx=P.L/2+FAC,hz=P.W/2+FAC,V=[box('o',-hx,hx,Y0,P.roof==='flat'?P.ridge:P.wallTop,-hz,hz)];if(P.roof==='flat')return V;const{t,x,z,y}=slopes(P,.2),f=[[0,1,t,y],[0,1,-t,y],[0,-1,0,-(P.wallTop+.02-P.ov*t)],[1,0,0,x],[-1,0,0,x],[0,0,1,z],[0,0,-1,z]];
  V.push({k:'o',f:P.roof==='hip'?[...f,[t,1,0,y+t*(P.L-P.W)/2],[-t,1,0,y+t*(P.L-P.W)/2]]:f});return V};
/* луч и объём: ближняя точка входа */
const hit=(v,o,d)=>{let a=0,b=1e9;for(const[x,y,z,w]of v.f){const n=x*d.x+y*d.y+z*d.z,s=w-(x*o.x+y*o.y+z*o.z);if(Math.abs(n)<1e-9){if(s<0)return null;continue}const t=s/n;if(n<0){if(t>a)a=t}else if(t<b)b=t;if(a>b)return null}return a};
/* грани выпуклого объёма: пересечения троек плоскостей */
const faces=v=>{const F=v.f,ln=F.map(f=>Math.hypot(f[0],f[1],f[2])),out=F.map(()=>[]);
  for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++)for(let k=j+1;k<F.length;k++){const[a,b,c]=[F[i],F[j],F[k]],D=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);if(Math.abs(D)<1e-7)continue;
    const x=(a[3]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[3]*c[2]-b[2]*c[3])+a[2]*(b[3]*c[1]-b[1]*c[3]))/D,y=(a[0]*(b[3]*c[2]-b[2]*c[3])-a[3]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[3]-b[3]*c[0]))/D,z=(a[0]*(b[1]*c[3]-b[3]*c[1])-a[1]*(b[0]*c[3]-b[3]*c[0])+a[3]*(b[0]*c[1]-b[1]*c[0]))/D;
    if(F.some((f,n)=>(f[0]*x+f[1]*y+f[2]*z-f[3])/ln[n]>1e-4))continue;for(const n of[i,j,k])if(!out[n].some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)+Math.abs(p.z-z)<1e-3))out[n].push(new Vector3(x,y,z))}
  return out.map((p,i)=>{if(p.length<3)return null;const n=new Vector3(F[i][0],F[i][1],F[i][2]).normalize(),c=p.reduce((s,q)=>s.add(q),new Vector3).multiplyScalar(1/p.length),u=p[0].clone().sub(c).normalize(),w=n.clone().cross(u);
    return{n,p:p.map(q=>{const d=q.clone().sub(c);return[Math.atan2(d.dot(w),d.dot(u)),q]}).sort((a,b)=>a[0]-b[0]).map(a=>a[1])}}).filter(Boolean)};
const mesh=(vs,push=.03)=>{const a=[];for(const v of vs)for(const{n,p}of faces(v))for(let i=1;i<p.length-1;i++)for(const q of[p[0],p[i],p[i+1]])a.push(q.x+n.x*push,q.y+n.y*push,q.z+n.z*push);const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(a,3));return g};
const NEAR=4.5;/* дальше этого расстояния от места пристройки нажатие на траву ничего не значит */
export const SPOTS=['terrace','garage','sauna'];
export function hands(scene,camera){
  const mat=(o,x)=>new MeshBasicMaterial({color:'#fff',transparent:true,opacity:o,depthWrite:false,side:DoubleSide,toneMapped:false,...x}),mG=mat(.32,{color:'#c4e3ff'}),mF=mat(.16),mE=mat(.95,{depthTest:false}),unit=new BoxGeometry(1,1,1),o=new Vector3,d=new Vector3,v=new Vector3;
  let V=[],P=null,lit=null,glow=null,gh=null;
  const spot=k=>P&&P.spot[k],free=k=>!P[{terrace:'ter',garage:'gar',sauna:'sau'}[k]];
  const drop=m=>{if(!m)return;scene.remove(m);m.traverse(x=>{if(x.geometry&&x.geometry!==unit)x.geometry.dispose();if(x.isInstancedMesh)x.dispose()})};
  const part=k=>k[0]==='+'?(q=>[box(k,q.x0,q.x1,.03,.06,q.z0,q.z1)])(spot(k.slice(1))):V.filter(x=>x.k===k);
  const light=k=>{if(k===lit)return false;lit=k;drop(glow);glow=null;if(k){const p=part(k);if(p.length){glow=new Mesh(mesh(p),mG);glow.renderOrder=8;scene.add(glow)}}return true};
  return{/* ночью подсветка слабее, иначе деталь выглядит выцветшей */tone(k){mG.opacity=.1+.22*k},
    set(Q){P=Q;V=volumes(Q);const k=lit;lit=null;light(k&&(k[0]==='+'?free(k.slice(1)):part(k).length)?k:null)},light,get lit(){return lit},
    /* x,y — от −1 до 1; ответ: деталь и точка на ней. «+garage» — свободное место под пристройку */
    /* W — свои объёмы: разобранный дом */pick(x,y,W){if(!P)return null;o.copy(camera.position);d.set(x,y,.5).unproject(camera).sub(o).normalize();let k=null,t=1e9;for(const q of W||V){const a=hit(q,o,d);if(a!==null&&a>0&&a<t){t=a;k=q.k}}
      const g=!W&&d.y<0?(.03-o.y)/d.y:1e9;if(g<t){t=g;k=null;v.copy(d).multiplyScalar(g).add(o);if(Math.abs(v.x)<P.plot.x&&Math.abs(v.z)<P.plot.z){let b=NEAR;for(const s of SPOTS){if(!free(s))continue;const r=spot(s),m=Math.hypot(Math.max(r.x0-v.x,0,v.x-r.x1),Math.max(r.z0-v.z,0,v.z-r.z1));if(m<b){b=m;k='+'+s}}}}
      return k?{k,at:v.copy(d).multiplyScalar(t).add(o).toArray()}:null},
    /* углы детали: чтобы карточка её не закрыла */
    corners:k=>part(k).flatMap(q=>faces(q).flatMap(f=>f.p)),
    ghost(Q){drop(gh);gh=null;if(!Q)return;gh=new Group;const vs=outline(Q),E=[],seen=new Set;gh.add(new Mesh(mesh(vs,0),mF));for(const q of vs)for(const{p}of faces(q))p.forEach((a,i)=>{const b=p[(i+1)%p.length];/* верх стен закрывает крыша, вторая линия рядом только мешает */if(Q.shape!=='shift'&&q===vs[0]&&vs[1]&&Math.min(a.y,b.y)>Q.wallTop-.01)return;const k=[a,b].map(c=>c.toArray().map(n=>n.toFixed(2)).join()).sort().join('|');if(!seen.has(k)){seen.add(k);E.push([a,b])}});
      const I=new InstancedMesh(unit,mE,E.length),m=new Matrix4,z=new Vector3(0,0,1),r=new Quaternion;E.forEach(([a,b],i)=>{const e=b.clone().sub(a),l=e.length();m.compose(a.clone().add(b).multiplyScalar(.5),r.setFromUnitVectors(z,e.normalize()),new Vector3(.055,.055,l+.05));I.setMatrixAt(i,m)});I.frustumCulled=false;gh.children[0].renderOrder=9;I.renderOrder=10;gh.add(I);scene.add(gh)},
    dispose(){drop(glow);drop(gh);unit.dispose();mG.dispose();mF.dispose();mE.dispose()}}}
