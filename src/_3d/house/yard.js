/* Двор: что где стоит на участке. Одни и те же прямоугольники берут мощение, трава, деревья и проверка shape.test.cjs, поэтому ничего не пересекается. Ничего не знает о Three.js */
import{rects,FAC}from'./shape.js';
/* край дороги, к которой ведут дорожка и подъезд */
export const ROAD={z:41,w:2.6},ZR=ROAD.z-ROAD.w-.35;
const far=(q,x,z)=>Math.hypot(Math.max(q.x0-x,0,x-q.x1),Math.max(q.z0-z,0,z-q.z1));
/* зоны без травы: k — имя, y — это стоит на земле и мешает другим */
export const zones=P=>{const A=rects(P,0,.7).map(q=>({...q,k:'house',y:1})),add=(k,q,o)=>q&&A.push({...q,...o,k,y:1}),xd=P.xd||0,s=P.gar;
  const zf=P.door.side==='wf'?P.W/2:P.B?P.W/2-P.C:P.W/2;A.push({k:'path',x0:xd-.6,x1:xd+.6,z0:zf+.7,z1:ZR+1,y:1});
  if(s){const x=(s.x0+s.x1)/2;add('garage',s,{x0:s.x0-.2,x1:s.x1+.2,z0:s.z0-.2,z1:s.z1+.2});A.push({k:'gap',x0:s.x1,x1:-P.L/2,z0:s.z0-.2,z1:s.z1+.2});const w=s.gate>2?2.75:1.5;A.push({k:'drive',x0:x-w,x1:x+w,z0:s.z1+.2,z1:ZR+1,y:1})}
  add('sauna',P.sau,P.sau&&{x0:P.sau.x0-.3,x1:P.sau.x1+.3,z0:P.sau.z0-.3,z1:P.sau.z1+1.2});if(P.ter)A.push({...P.ter,k:'terrace',y:1});if(P.over)A.push({...P.over,k:'over'});
  if(P.wat)add('pool',P.wat,{x0:P.wat.x0-.62,x1:P.wat.x1+.62,z0:P.wat.z0-.62,z1:P.wat.z1+.62});if(P.spiral)A.push({k:'spiral',x0:P.spiral.x-.95,x1:P.spiral.x+.95,z0:P.spiral.z-.95,z1:P.spiral.z+.95});return A};
/* деревья и кусты: [вид, x, z, рост]. Места одни и те же, мешающие зонам пропускаются */
export const trees=P=>{const Z=zones(P),L=P.L/2,hz=P.W/2,lx=P.gar?P.gar.x0:-L,rx=P.sau?P.sau.x1:L+(P.spiral?1.5:0),T=[['birch',lx-5.6,-2.4,9.4],['pine',rx+5.8,-hz-1.5,12.6],['birch',lx-9.5,-hz-3,8.2],['pine',-L*.35,-hz-7.5,13.4],['birch',rx+9.5,-1.5,8.6],['birch',L*.5,-hz-6.2,9.8]].filter(t=>!(t[1]===rx+9.5&&P.sau));
  const ok=(t,m,n)=>Z.every(q=>far(q,t[1],t[2])>(q.k==='path'||q.k==='drive'||q.k==='terrace'?n:m));
  const xl=P.fp[0].x0,B=[[xl-1.9,hz-1.2,1.1],[xl-2.4,hz-3.1,.9],[rx+4.2,-hz+1,1.2],[lx-3.6,-hz+.4,1.3]].map(([x,z,s])=>['bush',x,z,s]);return[...T.filter(t=>ok(t,2.6,1.4)),...B.filter(t=>ok(t,t[3]*.75,t[3]*.75))]};
/* пересечения для проверки: пары имён, которых быть не должно */
export const clash=P=>{const Z=zones(P).filter(q=>q.y),bad=[],touch={house:['path','terrace','house'],garage:['drive'],drive:['garage'],path:['house'],terrace:['house']};
  for(let i=0;i<Z.length;i++)for(let j=i+1;j<Z.length;j++){const a=Z[i],b=Z[j],w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0);if(w<.02||h<.02)continue;if((touch[a.k]||[]).includes(b.k)||(touch[b.k]||[]).includes(a.k)){/* отмостка подходит под террасу и порог, но сами стены нет */const o=.7-FAC;if(a.k==='house'&&b.k==='house')continue;const s=a.k==='house'?{x0:a.x0+o,x1:a.x1-o,z0:a.z0+o,z1:a.z1-o}:a,q=b;if(a.k!=='house'||Math.min(s.x1,q.x1)-Math.max(s.x0,q.x0)<.02||Math.min(s.z1,q.z1)-Math.max(s.z0,q.z0)<.02)continue}bad.push(a.k+' и '+b.k)}return bad};
