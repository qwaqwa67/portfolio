/* Солнце в комнатах: какие окна освещены, сколько света попадает внутрь и где на полу лежат пятна. Без соседних домов, деревьев и рельефа */
import{Mesh,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial}from'three';
import{T,ROW,SIDE}from'./plan.js';
import{clamp}from'./util.js';
const R=Math.PI/180,TURN={front:0,right:90,back:180,left:-90};
/* azimuth сцены: 0 — на фасад, + к правой стене. face и az — стороны света в градусах от севера */
export const toScene=(face,az)=>face-az;
const inRoom=(o,r,P)=>{if(o.fl!==r.fl)return false;const X=P.L/2-T,Z=P.W/2-T,e=.05;return o.side==='front'?r.z1>Z-e&&o.u>r.x0&&o.u<r.x1:o.side==='back'?r.z0<e-Z&&o.u>r.x0&&o.u<r.x1:o.side==='right'?r.x1>X-e&&o.u>r.z0&&o.u<r.z1:r.x0<e-X&&o.u>r.z0&&o.u<r.z1};
/* проём с учётом толщины стены: что остаётся от окна для косого луча. s — азимут солнца в сцене */
const slit=(o,el,s)=>{let d=((s-TURN[o.side])%360+540)%360-180;if(el<1||Math.abs(d)>86)return null;const y0=o.sill*ROW,y1=y0+o.n*ROW,k=o.side==='front'||o.side==='left'?-1:1,du=k*T*Math.tan(d*R),a=Math.max(o.u-o.w/2,o.u-o.w/2+du),b=Math.min(o.u+o.w/2,o.u+o.w/2+du),h=y1-T*Math.tan(el*R)/Math.cos(d*R);
  return b-a>.03&&h-y0>.03?{a,b,y0,y1:h,w:(b-a)*(h-y0)*Math.cos(el*R)*Math.cos(d*R)*clamp((el-1)/7)}:null};
/* сколько солнца в каждой комнате: сумма по моментам sun=[{el,az}] */
export const rooms=(P,face,sun)=>P.rooms.map(r=>({n:r.n,k:r.k,fl:r.fl,w:sun.reduce((q,t)=>q+P.op.reduce((m,o)=>{const x=inRoom(o,r,P)&&slit(o,t.el,toScene(face,t.az));return x?m+x.w:m},0),0)/sun.length}));
/* отсечь многоугольник прямоугольником комнаты */
const clip=(p,r)=>{for(const[i,s,v]of[[0,1,r.x1],[0,-1,-r.x0],[1,1,r.z1],[1,-1,-r.z0]]){const q=[];p.forEach((a,n)=>{const b=p[(n+1)%p.length],u=v-s*a[i],w=v-s*b[i];if(u>=0)q.push(a);if(u*w<0){const t=u/(u-w);q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});p=q;if(p.length<3)return[]}return p};
export const lit=scene=>{const g=new BufferGeometry,m=new MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:0,vertexColors:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}),me=new Mesh(g,m);me.renderOrder=3;me.frustumCulled=false;me.visible=false;scene.add(me);let key='';
  return{/* fl — этаж, el и s — высота и азимут солнца в сцене, k — насколько снята крыша */
    set(P,fl,el,s,k){me.visible=k>.9&&el>1;if(!me.visible)return;m.opacity=clamp((k-.9)*10);const q=[P.L,P.W,P.floors,fl,el.toFixed(1),s.toFixed(1)].join();if(q===key)return;key=q;const v=[],c=[],y=P.floorY(fl)+.035,S=SIDE(P),dx=-Math.sin(s*R),dz=-Math.cos(s*R),t=1/Math.tan(el*R),f=(p,a,h)=>{for(let i=1;i<p.length-1;i++)for(const n of[p[0],p[i],p[i+1]]){v.push(n[0],h,n[1]);c.push(1,1,1,a)}};
      for(const r of P.rooms){if(r.fl!==fl)continue;let w=0;for(const o of P.op){if(!inRoom(o,r,P))continue;const x=slit(o,el,s);if(!x)continue;w+=x.w;const pt=(u,h)=>{const[a,b]=S[o.side].at(u,-T);return[a+dx*h*t,b+dz*h*t]};f(clip([pt(x.a,x.y0),pt(x.b,x.y0),pt(x.b,x.y1),pt(x.a,x.y1)],r),.8,y+.004)}
        if(w>.05)f([[r.x0,r.z0],[r.x0,r.z1],[r.x1,r.z1],[r.x1,r.z0]],Math.min(.2,.07+w*.06),y)}
      g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('color',new Float32BufferAttribute(c,4))},
    dispose(){g.dispose();m.dispose();me.removeFromParent()}}};
