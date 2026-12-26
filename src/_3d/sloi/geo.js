/* Заготовки для деталей: тела вращения и выдавливания вдоль оси X, секторы вокруг неё, склейка в один кусок */
import{LatheGeometry,ExtrudeGeometry,Shape,Path,Vector2,CylinderGeometry,TubeGeometry,CatmullRomCurve3,Vector3,BufferGeometry}from'three';
import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
const T=Math.PI*2;
/* профиль [[x,r],…] вокруг оси X */
export const lathe=(p,n=72)=>{const g=new LatheGeometry(p.map(([x,r])=>new Vector2(Math.max(r,1e-4),x)),n);g.rotateZ(-Math.PI/2);return g};
/* профиль с фасками: у каждого угла маленькая грань, иначе металл выглядит бумажным */
export const turned=(p,b=.012,n=72)=>{const q=[];p.forEach((c,i)=>{const a=p[i-1],d=p[i+1];if(!a||!d){q.push(c);return}const f=(u,v)=>{const dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)||1,k=Math.min(b,l*.4)/l;return[u[0]+dx*k,u[1]+dy*k]};q.push(f(c,a),f(c,d))});const o=[];q.forEach((c,i)=>{if(i&&i<q.length-1)o.push(c,c);else o.push(c)});/* двойные точки дают чёткие грани */const g=lathe(o.map((c,i)=>i%2?c:c),n);return g};
/* фигура в плоскости YZ, выдавленная по X от x0 на толщину d */
export const slab=(sh,x0,d,b=.015,seg=2,cs=24)=>{const g=new ExtrudeGeometry(sh,{depth:Math.max(d-2*b,1e-3),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:cs});g.rotateY(Math.PI/2);/* z→x, x→−z */g.translate(x0+b,0,0);return g};
/* в фигуре x = −z, y = y. Сектор кольца со скруглёнными углами, a — от оси Y к зрителю (+z) */
export const pol=(r,a)=>[-Math.sin(a)*r,Math.cos(a)*r];
export const sector=(r0,r1,a0,a1,c=.05,n=20)=>{const s=new Shape,k0=c/r0,k1=c/r1,P=(r,a)=>pol(r,a),arc=(r,a,b)=>{for(let i=0;i<=n;i++)s.lineTo(...P(r,a+(b-a)*i/n))};s.moveTo(...P(r1,a0+k1));arc(r1,a0+k1,a1-k1);s.quadraticCurveTo(...P(r1,a1),...P(r1-c,a1));s.lineTo(...P(r0+c,a1));s.quadraticCurveTo(...P(r0,a1),...P(r0,a1-k0));arc(r0,a1-k0,a0+k0);s.quadraticCurveTo(...P(r0,a0),...P(r0+c,a0));s.lineTo(...P(r1-c,a0));s.quadraticCurveTo(...P(r1,a0),...P(r1,a0+k1));return s};
const circ=(P,x,y,r,n,d)=>{for(let i=0;i<=n;i++){const a=d*i/n*T,p=[x+Math.cos(a)*r,y+Math.sin(a)*r];i?P.lineTo(...p):P.moveTo(...p)}return P};
export const ring=(r0,r1,n=112)=>{const s=circ(new Shape,0,0,r1,n,1);s.holes.push(circ(new Path,0,0,r0,Math.round(n*.7),-1));return s};
export const hole=(s,x,y,r,n=14)=>{s.holes.push(circ(new Path,x,y,r,n,-1));return s};
export const rod=(x0,x1,r,n=32,b=.012)=>turned([[x0,0],[x0,r],[x1,r],[x1,0]],b,n);
export const hex=(x0,x1,r)=>{const g=new CylinderGeometry(r,r,x1-x0,6,1);g.rotateZ(-Math.PI/2);g.translate((x0+x1)/2,0,0);return g.toNonIndexed()};
export const tube=(p,r,n=48,m=14)=>new TubeGeometry(new CatmullRomCurve3(p.map(v=>new Vector3(...v))),n,r,m);
export const at=(g,x,y,z)=>{g.translate(x,y,z);return g};
export const join=(...l)=>{const g=mergeGeometries(l.flat().map(g=>{let q=g.index?g.toNonIndexed():g;const o=new BufferGeometry;o.setAttribute('position',q.attributes.position);o.setAttribute('normal',q.attributes.normal);return o}));return g};
/* гладкие нормали там, где угол между гранями меньше заданного */
export{toCreasedNormals as crease}from'three/examples/jsm/utils/BufferGeometryUtils.js';
