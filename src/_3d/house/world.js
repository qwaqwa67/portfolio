/* Общее для всех сцен: солнце с тенями, свет неба, вечерние светильники, купол и лес. И две функции кадра: дом целиком и дом с уровня глаз */
import{DirectionalLight,PointLight,PCFShadowMap,CustomToneMapping,ShaderChunk,WebGLRenderer}from'three';
import{probe,air,dome,AIR}from'./atmo.js';
import{forest,lawn}from'./field.js';
import{clamp,lerp,seg}from'./util.js';
import{D2R}from'./env.js';
import{SIDE}from'./plan.js';
/* тональная кривая Khronos Neutral без вычитания в тенях: там она рассчитана на блик, которого у матовых материалов нет, и тёмные цвета выходили чернее и ярче образцов */
ShaderChunk.tonemapping_pars_fragment=ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\s*\(\s*vec3 color\s*\)\s*\{[^}]*\}/,`vec3 CustomToneMapping(vec3 color){color*=toneMappingExposure;float p=max(color.r,max(color.g,color.b));if(p<.76)return saturate(color);float n=1.-.0576/(p-.52);color*=n/p;float g=1.-1./(.15*(p-n)+1.);return saturate(mix(color,vec3(n),g));}`);
export const renderer=()=>{const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');const r=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  r.toneMapping=CustomToneMapping;r.toneMappingExposure=1;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;r.shadowMap.autoUpdate=false;r.localClippingEnabled=true;r.debug.checkShaderErrors=!!globalThis.__dbg;r.setClearColor('#e6ecf0',1);return{canvas,r}};
/* до трёх точечных светильников: вход, навес или терраса, гостиная */
const spots=P=>P.shape==='shift'?[[P.xd,2.4,P.W/2+1.5,1.5,9],[P.fp[0].x1+1.5,2.6,.8,2.1,9],[(P.slot.x0+P.slot.x1)/2,2.2,P.W/2+2.6,2.6,12]]:(S=>[[P.xd,2.3,S[P.door.side].p+1.5,1.7,9],[(P.slot.x0+P.slot.x1)/2,2.2,S[P.face].p+2.5,1.9,11]])(SIDE(P));
export async function world(scene,{small,shot,rest}){
  const pr=probe(),sun=new DirectionalLight('#fff',2.6),dm=dome(),L=[0,1,2].map(()=>new PointLight('#ffc48c',0,10,1.7));sun.castShadow=true;sun.shadow.mapSize.setScalar(small&&!shot?1024:2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(...pr.L,sun,sun.target,dm.mesh,...L);
  const g=forest(small&&!shot?.75:1);let fr;for(;;){const s=g.next();if(s.done){fr=s.value;break}await rest()}scene.add(fr.mesh);
  return{sun,dome:dm,forest:fr,lamps:L,
    /* O — свет из look(); snow и aut — снег и осень 0…1; on — горит ли свет в доме; up — на сколько поднят фасад в разборе; flat — ровный свет для планировки */
    set(O,P,{snow=0,aut=1,on=1,up=0,flat=0,az=O.az,el=O.el,R=18,top=14,bot=-12,cx=0,pv=true}={}){air(O,snow,aut);AIR.uLw.value.set(...lawn(P));AIR.uPv.value=pv?1:0;pr.set(O,1+.25*flat,snow);sun.color.copy(O.sc);sun.intensity=O.i;
      const k=seg(O.l,.9,.98)*on;spots(P).forEach(([x,y,z,i,d],n)=>{L[n].position.set(x,y+up,z);L[n].intensity=k*i;L[n].distance=d});for(let n=spots(P).length;n<3;n++)L[n].intensity=0;
      const a=az*D2R,e=el*D2R;sun.target.position.set(cx,1.5,.5);sun.position.set(cx+Math.sin(a)*Math.cos(e)*50,1.5+Math.sin(e)*50,.5+Math.cos(a)*Math.cos(e)*50);
      const c=sun.shadow.camera;if(c.right!==R||c.top!==top||c.bottom!==bot){c.left=-R;c.right=R;c.top=top;c.bottom=bot;c.near=8;c.far=100;c.updateProjectionMatrix()}},
    dispose(){dm.dispose();fr.dispose();sun.shadow.map&&sun.shadow.map.dispose()}}}
/* углы дома вместе с пристройками */
export const corners=(P,y1=P.ridge)=>{const B=[...P.fp,P.gar,P.sau].filter(Boolean),x0=Math.min(...B.map(b=>b.x0))-.2,x1=Math.max(...B.map(b=>b.x1))+.2,z0=Math.min(...B.map(b=>b.z0))-.2,z1=Math.max(...B.map(b=>b.z1))+.2,o=[];for(const x of[x0,x1])for(const y of[0,y1])for(const z of[z0,z1])o.push([x,y,z]);return o};
/* сколько отойти, чтобы точки поместились в долю кадра: ta и tv — тангенсы половин угла */
export const away=(pts,[cx,cy,cz],az,el,ta,tv)=>{const a=az*D2R,e=el*D2R,f=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],rt=[Math.cos(a),0,-Math.sin(a)],u=[-Math.sin(a)*Math.sin(e),Math.cos(e),-Math.cos(a)*Math.sin(e)];let d=0;for(const[x,y,z]of pts){const p=[x-cx,y-cy,z-cz],dt=q=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],zf=dt(f);d=Math.max(d,Math.abs(dt(rt))/ta+zf,Math.abs(dt(u))/tv+zf)}return d};
/* кадр с уровня глаз: камера смотрит ровно, вертикали не заваливаются, дом ставится в нужное место сдвигом объектива.
   fill — доля ширины под дом, cx — где середина дома, by — где земля у дома (доли экрана) */
export const eye=(P,w,h,{az,y,hf,vf,fill,cx,by})=>{const fov=vf||2*Math.atan(Math.tan(hf*D2R/2)*h/w)/D2R,tv=Math.tan(fov*D2R/2),ta=tv*w/h,pts=corners(P),a=az*D2R,s=Math.sin(a),c=Math.cos(a);let d=30,b;
  for(let i=0;i<14;i++){b=[9,-9,9,-9];for(const[x,Y,z]of pts){const q=x*s+z*c,r=x*c-z*s,m=d-q;b[0]=Math.min(b[0],r/m/ta);b[1]=Math.max(b[1],r/m/ta);b[2]=Math.min(b[2],(Y-y)/m/tv);b[3]=Math.max(b[3],(Y-y)/m/tv)}d*=(b[1]-b[0])/2/fill}
  return{pos:[s*d,y,c*d],tgt:[0,y,0],fov,ox:((b[0]+b[1])/2/2+.5-cx)*w,oy:((1-b[2])/2-by)*h,d}};
