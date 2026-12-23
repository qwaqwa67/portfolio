/* Дом руками: что лежит под пальцем, подсветка детали и контур нового размера.
   Нажатия проверяются по простым выпуклым объёмам из plan(): срезы, анимация и мелкие детали на них не влияют. */
import{Group,Mesh,InstancedMesh,BoxGeometry,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Vector3,Matrix4,Quaternion,DoubleSide}from'three';
import{Y0,FAC,RIM,ROW,SIDES,rects,outline as ring}from'./plan.js';
/* объём: плоскости [nx,ny,nz,d], точка внутри, если n·p ≤ d */
const box=(k,x0,x1,y0,y1,z0,z1)=>({k,f:[[1,0,0,x1],[-1,0,0,-x0],[0,1,0,y1],[0,-1,0,-y0],[0,0,1,z1],[0,0,-1,-z0]]});
const skin=P=>P.ready==='box'?0:FAC;
/* скаты одной части дома: s·t·v + y ≤ Y, где v — поперёк конька. up — толщина кровли. Крыло ограничено ендовой, поэтому не залезает на соседний скат */
const slope=(P,g,s,up)=>{const t=Math.tan(P.pitch),Y=P.wallTop+.1+g.hz*t+up/Math.cos(P.pitch);return g.ry?[s*t,1,0,Y+s*t*g.cx]:[0,1,s*t,Y+s*t*g.cz]};
const ends=(P,g,e)=>{const a=g.a0-(g.o0?e:0),b=g.a1+e;return g.ry?[[0,0,1,b],[0,0,-1,-a]]:[[1,0,0,b],[-1,0,0,-a]]},wide=(g,s,w)=>g.ry?[s,0,0,s*g.cx+w]:[0,0,s,s*g.cz+w];
/* ендова: дальше от карниза крыло тянется ближе к коньку дома */const valley=(P,g,s)=>g.ry?[[s,0,-1,-(P.W/2-P.C)+g.hz+s*g.cx]]:[];
/* вальмовая крыша */
const hipF=(P,up)=>{const t=Math.tan(P.pitch),x=P.L/2+P.ov,z=P.W/2+P.ov,y=P.wallTop+.1+P.W/2*t+up/Math.cos(P.pitch);return[[0,1,t,y],[0,1,-t,y],[t,1,0,y+t*(P.L-P.W)/2],[-t,1,0,y+t*(P.L-P.W)/2],[0,-1,0,-(P.wallTop+.02-P.ov*t)],[1,0,0,x],[-1,0,0,x],[0,0,1,z],[0,0,-1,z]]};
/* дом со сдвигом: два объёма друг на друге */
const sides=(k,q,e,y0,y1,z)=>box(k,q.x0-e,q.x1+e,y0,y1,q.z0-e,q.z1+e+(z||0));
const add=(P,V)=>{if(P.wat)V.push(box('pool',P.wat.x0-.6,P.wat.x1+.6,0,.12,P.wat.z0-.6,P.wat.z1+.6));if(P.ter)V.push(box('terrace',P.ter.x0,P.ter.x1,0,.62,P.ter.z0,P.ter.z1));if(P.gar)V.push(box(P.gar.k,P.gar.x0,P.gar.x1,0,2.66,P.gar.z0,P.gar.z1),box(P.gar.k,P.gar.x0-.18,P.gar.x1+.18,2.66,2.93,P.gar.z0-.18,P.gar.z1+.18));
  if(P.sau){const{x0,x1,z0,z1}=P.sau,c=(x0+x1)/2,h=(x1-x0)/2+.4,k=.627,r=2.4+k*h;V.push(box('sauna',x0-.2,x1+.2,.05,2.4,z0-.2,z1+.2),{k:'sauna',f:[[k,1,0,r+k*c],[-k,1,0,r-k*c],[0,-1,0,-2.2],[0,0,1,z1+.5],[0,0,-1,-z0+.45]]})}return V};
export const volumes=P=>{if(P.shape==='shift'){const e=skin(P),[a,c]=P.fp,m=P.floorY(1)-P.slab,T=P.wallTop;return add(P,[sides('roof',c,e+.05,T-.05,T+P.para+.06,RIM),sides('wall',c,e,m,T-.05,RIM),sides('wall',a,e,Y0+.32,m),sides('base',a,e+.05,0,Y0+.32)])}
  const e=skin(P),T=P.wallTop,V=[],b=Y0+.32,q=.5,A=rects(P,0,e);
  if(P.roof==='flat'){for(const r of rects(P,0,e+.1))V.push(box('roof',r.x0,r.x1,T-.12,T+P.para+.06,r.z0,r.z1));if(P.box)V.push(box('roof',P.box.x0,P.box.x1,T,T+2.7,P.box.z0,P.box.z1))}
  else if(P.roof==='hip')V.push({k:'roof',f:hipF(P,.3)});
  else{const d=.42/Math.cos(P.pitch);for(const g of P.gab){for(const s of[1,-1]){const u=slope(P,g,s,.3),l=u.map(x=>-x);l[3]+=d;V.push({k:'roof',f:[u,l,...ends(P,g,P.ovE),wide(g,s,g.hz+P.ov),wide(g,-s,0),...valley(P,g,s)]})}
      const w=[1,-1].map(s=>{const u=slope(P,g,s,.3);u[3]-=d;return u});V.push({k:'wall',f:[...w,...ends(P,g,e),[0,-1,0,-T]]})}}
  for(const r of A)V.push(box('wall',r.x0,r.x1,b,T,r.z0,r.z1),box('base',r.x0-.05,r.x1+.05,0,b,r.z0-.05,r.z1+.05));
  /* наружные углы дома: за них тянут размер */const O=ring(P,0,e),n=O.length;O.forEach(([x,z],i)=>{const a=O[(i+n-1)%n],c=O[(i+1)%n];if((x-a[0])*(c[1]-z)-(z-a[1])*(c[0]-x)<0)return;const sx=Math.sign(x-a[0]+x-c[0]),sz=Math.sign(z-a[1]+z-c[1]),m=(v,s)=>[v-s*q,v+s*.05].sort((p,q)=>p-q);V.push(box('base',...m(x,sx),b,T-.1,...m(z,sz)))});
  return add(P,V)};
/* окна: тонкие коробки у самой стены. Нажатие попадает в стену, поэтому окно узнаём по ближайшей точке */
const wins=P=>P.ready==='box'?[]:P.op.filter(o=>o.type!=='door').map(o=>{const s=SIDES(P)[o.fl][o.side],y=P.floorY(o.fl)+o.sill*ROW,a=s.at(o.u-o.w/2,FAC-.25),b=s.at(o.u+o.w/2,FAC+.12);return box('win',Math.min(a[0],b[0]),Math.max(a[0],b[0]),y,y+o.n*ROW,Math.min(a[1],b[1]),Math.max(a[1],b[1]))});
/* контур будущего дома: стены и цельная крыша со свесами. V — прозрачные объёмы, E — отрезки рёбер */
const outline=P=>{if(P.shape==='shift'){const[a,c]=P.fp,m=P.floorY(1)-P.slab;return{V:[sides('o',c,FAC,m,P.wallTop+P.para,RIM),sides('o',a,FAC,Y0,m)]}}
  const T=P.wallTop,fl=P.roof==='flat',h=fl?T+P.para:T,V=rects(P,0,FAC).map(r=>box('o',r.x0,r.x1,Y0,h,r.z0,r.z1)),E=[],v=(x,y,z)=>new Vector3(x,y,z),O=ring(P,0,FAC),t=Math.tan(P.pitch),up=.2/Math.cos(P.pitch)+.1;
  O.forEach(([x,z],i)=>{const[a,c]=O[(i+1)%O.length];E.push([v(x,Y0,z),v(x,h,z)],[v(x,Y0,z),v(a,Y0,c)]);if(fl)E.push([v(x,h,z),v(a,h,c)])});
  if(P.roof==='hip'){V.push({k:'o',f:hipF(P,.2)});const X=P.L/2+P.ov,Z=P.W/2+P.ov,y=T+up-P.ov*t,r=y+Z*t;E.push([v(X-Z,r,0),v(Z-X,r,0)]);for(const a of[1,-1]){E.push([v(-X,y,a*Z),v(X,y,a*Z)],[v(a*X,y,-Z),v(a*X,y,Z)]);for(const c of[1,-1])E.push([v(a*X,y,c*Z),v(a*(X-Z),r,0)])}}
  if(P.roof==='gable')for(const g of P.gab){const y=T+up-P.ov*t,r=T+up+g.hz*t,at=(a,s,d,H)=>g.ry?v(g.cx+s*(g.hz-d),H,a):v(a,H,g.cz+s*(g.hz-d)),a0=g.a0-g.o0,a1=g.a1+g.o1;for(const s of[1,-1])V.push({k:'o',f:[slope(P,g,s,.2),[0,-1,0,-(y-.02)],...ends(P,g,P.ovE),wide(g,s,g.hz+P.ov),wide(g,-s,0),...valley(P,g,s)]});
    E.push([at(a0,1,g.hz,r),at(a1,1,g.hz,r)]);for(const s of[1,-1]){for(const[a,o]of[[a0,g.o0],[a1,g.o1]])if(o)E.push([at(a,s,-P.ov,y),at(a,s,g.hz,r)]);if(!g.ry)for(const[a,c]of g.span(s,-P.ov))E.push([at(a,s,-P.ov,y),at(c,s,-P.ov,y)]);else{/* ендова и карниз крыла */const zm=P.W/2-P.C,edge=s<0&&g.k==='wl'||s>0&&g.k==='wr';E.push([at(zm+(edge?0:P.ov),s,edge?0:-P.ov,edge?T+up:y),at(a0,s,g.hz,r)],[at(zm+(edge?0:P.ov),s,-P.ov,y),at(a1,s,-P.ov,y)])}}}
  return{V,E}};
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
const OWN={terrace:'ter',garage:'gar',sauna:'sau',pool:'wat'};export const SPOTS=Object.keys(OWN);
export function hands(scene,camera){
  const mat=(o,x)=>new MeshBasicMaterial({color:'#fff',transparent:true,opacity:o,depthWrite:false,side:DoubleSide,toneMapped:false,...x}),mG=mat(.32,{color:'#c4e3ff'}),mF=mat(.16),mE=mat(.95,{depthTest:false}),unit=new BoxGeometry(1,1,1),o=new Vector3,d=new Vector3,v=new Vector3;
  let V=[],O=[],P=null,lit=null,glow=null,gh=null;
  const spot=k=>P&&P.spot[k],free=k=>!P[OWN[k]]&&(k!=='pool'||P.area>=200);
  const drop=m=>{if(!m)return;scene.remove(m);m.traverse(x=>{if(x.geometry&&x.geometry!==unit)x.geometry.dispose();if(x.isInstancedMesh)x.dispose()})};
  const part=k=>k[0]==='+'?(q=>[box(k,q.x0,q.x1,.03,.06,q.z0,q.z1)])(spot(k.slice(1))):k==='win'?O:V.filter(x=>x.k===k);
  const light=k=>{if(k===lit)return false;lit=k;drop(glow);glow=null;if(k){const p=part(k);if(p.length){glow=new Mesh(mesh(p),mG);glow.renderOrder=8;scene.add(glow)}}return true};
  return{/* ночью подсветка слабее, иначе деталь выглядит выцветшей */tone(k){mG.opacity=.1+.22*k},
    set(Q){P=Q;V=volumes(Q);O=wins(Q);const k=lit;lit=null;light(k&&(k[0]==='+'?free(k.slice(1)):part(k).length)?k:null)},light,get lit(){return lit},
    /* x,y — от −1 до 1; ответ: деталь и точка на ней. «+garage» — свободное место под пристройку */
    /* W — свои объёмы: разобранный дом */pick(x,y,W){if(!P)return null;o.copy(camera.position);d.set(x,y,.5).unproject(camera).sub(o).normalize();let k=null,t=1e9;for(const q of W||V){const a=hit(q,o,d);if(a!==null&&a>0&&a<t){t=a;k=q.k}}if(k==='wall'&&!W)for(const q of O){const a=hit(q,o,d);if(a!==null&&a<t+.3){k='win';break}}
      const g=!W&&d.y<0?(.03-o.y)/d.y:1e9;if(g<t){t=g;k=null;v.copy(d).multiplyScalar(g).add(o);if(Math.abs(v.x)<P.plot.x&&Math.abs(v.z)<P.plot.z){let b=NEAR;for(const s of SPOTS){if(!free(s))continue;const r=spot(s),m=Math.hypot(Math.max(r.x0-v.x,0,v.x-r.x1),Math.max(r.z0-v.z,0,v.z-r.z1));if(m<b){b=m;k='+'+s}}}}
      return k?{k,at:v.copy(d).multiplyScalar(t).add(o).toArray()}:null},
    ghost(Q){drop(gh);gh=null;if(!Q)return;gh=new Group;const{V:vs,E:ed}=outline(Q),E=ed||[],seen=new Set;gh.add(new Mesh(mesh(vs,0),mF));if(!ed)for(const q of vs)for(const{p}of faces(q))p.forEach((a,i)=>{const b=p[(i+1)%p.length];const k=[a,b].map(c=>c.toArray().map(n=>n.toFixed(2)).join()).sort().join('|');if(!seen.has(k)){seen.add(k);E.push([a,b])}});
      const I=new InstancedMesh(unit,mE,E.length),m=new Matrix4,z=new Vector3(0,0,1),r=new Quaternion;E.forEach(([a,b],i)=>{const e=b.clone().sub(a),l=e.length();m.compose(a.clone().add(b).multiplyScalar(.5),r.setFromUnitVectors(z,e.normalize()),new Vector3(.055,.055,l+.05));I.setMatrixAt(i,m)});I.frustumCulled=false;gh.children[0].renderOrder=9;I.renderOrder=10;gh.add(I);scene.add(gh)},
    dispose(){drop(glow);drop(gh);unit.dispose();mG.dispose();mF.dispose();mE.dispose()}}}
