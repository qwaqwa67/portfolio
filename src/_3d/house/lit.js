/* Солнце в комнатах: какие окна освещены, сколько света попадает внутрь и где на полу лежат пятна. Без соседних домов, деревьев и рельефа */
import{Mesh,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial}from'three';
import{T,ROW,SIDES,rects}from'./plan.js';
import{clamp}from'./util.js';
const R=Math.PI/180,TURN=[180,-90,0,90];/* по номеру стены: куда смотрит */
/* azimuth сцены: 0 — на фасад, + к правой стене. face и az — стороны света в градусах от севера */
export const toScene=(face,az)=>face-az;
/* проём в наружной стене этой комнаты? s — стена из SIDES */
const inRoom=(o,r,s)=>{if(o.fl!==r.fl||!s)return false;const e=.06,u=o.u+s.c,c=s.p-s.n*T;return s.ax?u>r.z0&&u<r.z1&&Math.abs((s.n>0?r.x1:r.x0)-c)<e:u>r.x0&&u<r.x1&&Math.abs((s.n>0?r.z1:r.z0)-c)<e};
/* крылья и нависающий этаж закрывают солнце от окон двора: луч из середины окна */
const shade=(P,o,s,el,a)=>{if(!P.B&&P.shape!=='shift')return false;const[x,z]=s.at(o.u,.2),dx=Math.sin(a*R),dz=Math.cos(a*R),y=P.floorY(o.fl)+(o.sill+o.n/2)*ROW,t=Math.tan(el*R);
  for(let f=o.fl;f<P.floors;f++)for(const q of rects(P,f,0)){let i=0,j=1e9;for(const[p,d,l,h]of[[x,dx,q.x0,q.x1],[z,dz,q.z0,q.z1]]){if(Math.abs(d)<1e-6){if(p<=l||p>=h)j=-1;continue}const u=(l-p)/d,v=(h-p)/d;i=Math.max(i,Math.min(u,v));j=Math.min(j,Math.max(u,v))}if(j<=i)continue;const lo=y+i*t,hi=y+j*t,b=f?P.floorY(f)-P.slab:0,c=f<P.floors-1?P.floorY(f+1):P.wallTop+P.rise*.4;if(lo<c&&hi>b)return true}return false};
/* проём с учётом толщины стены: что остаётся от окна для косого луча. s — азимут солнца в сцене */
const slit=(o,q,el,s)=>{let d=((s-TURN[q.w])%360+540)%360-180;if(el<1||Math.abs(d)>86)return null;const y0=o.sill*ROW,y1=y0+o.n*ROW,k=q.w===2||q.w===1?-1:1,du=k*T*Math.tan(d*R),a=Math.max(o.u-o.w/2,o.u-o.w/2+du),b=Math.min(o.u+o.w/2,o.u+o.w/2+du),h=y1-T*Math.tan(el*R)/Math.cos(d*R);
  return b-a>.03&&h-y0>.03?{a,b,y0,y1:h,w:(b-a)*(h-y0)*Math.cos(el*R)*Math.cos(d*R)*clamp((el-1)/7)}:null};
/* сколько солнца в каждой комнате: сумма по моментам sun=[{el,az}] */
export const rooms=(P,face,sun)=>{const SS=SIDES(P);return P.rooms.map(r=>({n:r.n,k:r.k,fl:r.fl,w:sun.reduce((q,t)=>q+P.op.reduce((m,o)=>{const q=SS[o.fl][o.side],a=toScene(face,t.az),x=inRoom(o,r,q)&&!shade(P,o,q,t.el,a)&&slit(o,q,t.el,a);return x?m+x.w:m},0),0)/sun.length}))};
/* отсечь многоугольник прямоугольником комнаты */
const clip=(p,r)=>{for(const[i,s,v]of[[0,1,r.x1],[0,-1,-r.x0],[1,1,r.z1],[1,-1,-r.z0]]){const q=[];p.forEach((a,n)=>{const b=p[(n+1)%p.length],u=v-s*a[i],w=v-s*b[i];if(u>=0)q.push(a);if(u*w<0){const t=u/(u-w);q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});p=q;if(p.length<3)return[]}return p};
export const lit=scene=>{const g=new BufferGeometry,m=new MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:0,vertexColors:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}),me=new Mesh(g,m);me.renderOrder=3;me.frustumCulled=false;me.visible=false;scene.add(me);let key='';
  return{/* fl — этаж, el и s — высота и азимут солнца в сцене, k — насколько снята крыша */
    set(P,fl,el,s,k){me.visible=k>.9&&el>1;if(!me.visible)return;m.opacity=clamp((k-.9)*10);const q=[P.shape,P.area,P.win,P.light,P.L,P.W,P.floors,fl,el.toFixed(1),s.toFixed(1)].join();if(q===key)return;key=q;const v=[],c=[],y=P.floorY(fl)+.035,S=SIDES(P)[fl],dx=-Math.sin(s*R),dz=-Math.cos(s*R),t=1/Math.tan(el*R),f=(p,a,h)=>{for(let i=1;i<p.length-1;i++)for(const n of[p[0],p[i],p[i+1]]){v.push(n[0],h,n[1]);c.push(1,1,1,a)}};
      for(const r of P.rooms){if(r.fl!==fl)continue;let w=0;for(const o of P.op){const q=S[o.side];if(!inRoom(o,r,q)||shade(P,o,q,el,s))continue;const x=slit(o,q,el,s);if(!x)continue;w+=x.w;const pt=(u,h)=>{const[a,b]=S[o.side].at(u,-T);return[a+dx*h*t,b+dz*h*t]};f(clip([pt(x.a,x.y0),pt(x.b,x.y0),pt(x.b,x.y1),pt(x.a,x.y1)],r),.8,y+.004)}
        if(w>.05)f([[r.x0,r.z0],[r.x0,r.z1],[r.x1,r.z1],[r.x1,r.z0]],Math.min(.2,.07+w*.06),y)}
      g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('color',new Float32BufferAttribute(c,4))},
    dispose(){g.dispose();m.dispose();me.removeFromParent()}}};
