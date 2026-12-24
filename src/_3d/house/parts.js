/* «Детали на экземплярах»: одна геометрия, у каждой детали своё окно времени [t0,t1] в общем прогрессе 0…1 (и, если нужно, уход [o0,o1]). */
import{InstancedMesh,Matrix4,Quaternion,Vector3,Euler,Color,DynamicDrawUsage}from'three';
import{seg,out3}from'./util.js';
const M=new Matrix4,V=new Vector3,S=new Vector3,E=new Euler,C=new Color,Q0=new Quaternion;
/* ползунок недель остановился: детали, которые были в пути, садятся на место, ничего не висит в воздухе. 0 — летят, 1 — все на месте */
let R=0;export const rest=v=>{R=v};
export const quat=(x=0,y=0,z=0)=>new Quaternion().setFromEuler(E.set(x,y,z));
/* деталь: x,y,z — центр; sx,sy,sz — размер; q — поворот; dx,dy,dz — откуда приезжает; g: 0 — сразу, 1 — растёт целиком, 2 — растёт вверх от низа; c — цвет */
export class Parts{
  constructor(geo,mat,items,{cast=true,receive=true}={}){this.items=items;const n=items.length;
    const m=this.mesh=new InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(DynamicDrawUsage);m.castShadow=cast;m.receiveShadow=receive;m.frustumCulled=false;
    this.a=new Float32Array(n).fill(-1);this.b=new Float32Array(n).fill(-1);
    items.forEach((i,k)=>m.setColorAt(k,C.set(i.c||'#ffffff').multiplyScalar(i.v||1)))}
  /* рисуются только экземпляры до последнего видимого: детали, до которых очередь не дошла, видеокарта не считает */
  update(p){let ch=false,last=0;const{items,a,b,mesh}=this;
    for(let k=0;k<items.length;k++){const i=items[k];let t=i.t1===undefined?1:seg(p,i.t0,i.t1),o=i.o1===undefined?0:seg(p,i.o0,i.o1);if(R){if(t>0)t+=(1-t)*R;if(o>0)o+=(1-o)*R}
      if(t>0&&o<1)last=k+1;if(t===a[k]&&o===b[k])continue;a[k]=t;b[k]=o;ch=true;
      const e=out3(t),w=(1-e)+out3(o);let pop=t<=0||o>=1?0:Math.min(1,t*6,(1-o)*6);
      V.set(i.x+(i.dx||0)*w,i.y+(i.dy||0)*w,i.z+(i.dz||0)*w);
      if(i.g===1){const s=Math.max(0,e*(1-o));S.set(i.sx*s,i.sy*s,i.sz*s)}
      else if(i.g===2){const s=Math.max(0,e*(1-o));S.set(i.sx*(s>0?1:0),i.sy*s,i.sz*(s>0?1:0));V.y=i.y-i.sy/2+i.sy*s/2}
      else S.set(i.sx*pop,i.sy*pop,i.sz*pop);
      mesh.setMatrixAt(k,M.compose(V,i.q||Q0,S))}
    if(mesh.count!==last){mesh.count=last;ch=true}if(ch)mesh.instanceMatrix.needsUpdate=true;return ch}
}
