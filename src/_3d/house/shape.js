/* Форма дома: из каких прямоугольников он сложен, где наружные стены и где смотрят внутрь двора. Ничего не знает о Three.js. Метры, габарит стоит центром в нуле, фасад смотрит на +z */
export const MOD=.6,ROW=.25,T=.3,Y0=.25,FAC=.13;
/* второй этаж со сдвигом: на сколько уехал вправо, насколько рама верхнего этажа выступает вперёд */
export const OFF=2.4,RIM=.55;
export const snap=(v,s)=>Math.round(v/s)*s,mm=(x,a,b)=>Math.max(a,Math.min(b,x));
/* размеры: L, W — габарит, D — глубина основной части, B и C — ширина и вылет крыла. Те же формулы в HOUSE.dims на странице, их сверяет shape.test.cjs */
export const dims=o=>{const F=o.area/o.floors,q=Math.sqrt(F),s=v=>snap(v,.3);
  if(o.shape==='ell'||o.shape==='uu'){const u=o.shape==='uu',D=mm(s(q*(u?.48:.56)),6.6,u?10.2:10.8),B=mm(s(D*(u?.75:.85)),u?4.8:5.7,u?7.5:9),C=mm(s(D*(u?.65:.7)),4.5,u?6.6:7.5),A=s((F-(u?2:1)*B*C)/D);return{L:A,l:A,W:D+C,D,B,C,yard:u?A-2*B:0}}
  const z=o.shape==='shift',l=s(Math.sqrt(F*(z?1.9:1.36))),W=s(F/l);return{L:l+(z?OFF:0),l,W,D:W,B:0,C:0,yard:0}};
/* части дома: основная, левое и правое крыло, а у дома со сдвигом нижний и верхний этаж. f0…f1 — этажи */
export const parts=P=>{const X=P.L/2,Z=P.W/2,n=P.floors-1,zm=Z-P.C;
  if(P.shape==='shift')return[{k:'low',x0:-X,x1:X-OFF,z0:-Z,z1:Z,f0:0,f1:0},{k:'up',x0:-X+OFF,x1:X,z0:-Z,z1:Z,f0:1,f1:1}];
  const A=[{k:'main',x0:-X,x1:X,z0:-Z,z1:zm,f0:0,f1:n}];if(P.B){A.push({k:'wl',x0:-X,x1:-X+P.B,z0:zm,z1:Z,f0:0,f1:n});if(P.shape==='uu')A.push({k:'wr',x0:X-P.B,x1:X,z0:zm,z1:Z,f0:0,f1:n})}return A};
/* наружные стены этажа. u — вдоль стены от её середины (растёт вправо или вперёд), d — наружу; at(u,d) → мир, ry — поворот, чтобы +z смотрел наружу.
   a, b — углы в начале и в конце: 1 — наружный, −1 — внутренний, со стороны двора; w — номер стены комнаты в layout.js */
const wall=(w,c,p,len,a=1,b=1)=>{const ax=w&1,n=w>1?1:-1;return{len,c,p,ax,w,n,a,b,ry:[Math.PI,-Math.PI/2,0,Math.PI/2][w],at:ax?(u,d)=>[p+n*d,c+u]:(u,d)=>[c+u,p+n*d]}};
export const SIDE=(P,f=0)=>{const q=P.fp[Math.min(f,P.fp.length-1)],{x0,x1,z0,z1}=q,m=(a,b)=>(a+b)/2;
  if(!P.B)return{front:wall(2,q.cx,z1,q.L),back:wall(0,q.cx,z0,q.L),right:wall(3,0,x1,P.W),left:wall(1,0,x0,P.W)};
  const zm=z1-P.C,a=x0+P.B,u=P.shape==='uu',b=u?x1-P.B:x1,S={front:wall(2,m(a,b),zm,b-a,-1,u?-1:1),back:wall(0,q.cx,z0,q.L),right:u?wall(3,0,x1,P.W):wall(3,m(z0,zm),x1,zm-z0),left:wall(1,0,x0,P.W),wf:wall(2,m(x0,a),z1,P.B),wi:wall(3,m(zm,z1),a,P.C,-1,1)};
  if(u){S.vf=wall(2,m(b,x1),z1,P.B);S.vi=wall(1,m(zm,z1),b,P.C,-1,1)}return S};
export const SIDES=P=>P.fp.map((_,f)=>SIDE(P,f));
/* контур этажа по часовой стрелке, если смотреть сверху; o — отступ наружу */
export const outline=(P,f=0,o=0)=>{const{x0,x1,z0,z1}=P.fp[f],X0=x0-o,X1=x1+o,Z0=z0-o,Z1=z1+o;if(!P.B)return[[X0,Z0],[X1,Z0],[X1,Z1],[X0,Z1]];const zm=z1-P.C+o,a=x0+P.B+o,b=x1-P.B-o;
  return P.shape==='uu'?[[X0,Z0],[X1,Z0],[X1,Z1],[b,Z1],[b,zm],[a,zm],[a,Z1],[X0,Z1]]:[[X0,Z0],[X1,Z0],[X1,zm],[a,zm],[a,Z1],[X0,Z1]]};
/* полосы шириной w внутрь от контура: отмостка у стен и накрывка парапета. Углы закрывают горизонтальные полосы, накладок нет. s — куда смотрит дом от полосы */
export const strips=(P,f,o,w)=>{const O=outline(P,f,o),n=O.length,inn=i=>{const p=O[(i+n-1)%n],q=O[i%n],r=O[(i+1)%n];return(q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])<0};
  return O.map(([ax,az],i)=>{const[bx,bz]=O[(i+1)%n],hor=Math.abs(az-bz)<1e-6,a=inn(i),b=inn(i+1);if(hor){const s=Math.sign(bx-ax),lo=s>0?a:b,hi=s>0?b:a;return{hor,s,x0:Math.min(ax,bx)-(lo?w:0),x1:Math.max(ax,bx)+(hi?w:0),z0:s>0?az:az-w,z1:s>0?az+w:az,e:[ax,az,bx,bz]}}
    const s=-Math.sign(bz-az),lo=s<0?a:b,hi=s<0?b:a;return{hor,s,x0:s>0?ax:ax-w,x1:s>0?ax+w:ax,z0:Math.min(az,bz)+(lo?0:w),z1:Math.max(az,bz)-(hi?0:w),e:[ax,az,bx,bz]}})};
/* двор буквы Г и П: земля внутри общего габарита */
export const court=(P,o=0)=>P.B?{x0:-P.L/2+P.B+o,x1:P.shape==='uu'?P.L/2-P.B-o:P.L/2+o,z0:P.W/2-P.C+o,z1:P.W/2+o}:null;
/* прямоугольники этажа с отступом o: основная часть и крылья. Стык лежит на линии фасада основной части, накладок нет */
export const rects=(P,f=0,o=0)=>P.parts.filter(q=>f>=q.f0&&f<=q.f1).map(q=>({k:q.k,x0:q.x0-o,x1:q.x1+o,z0:q.k[0]==='w'?q.z0+o:q.z0-o,z1:q.z1+o}));
export const inHouse=(P,x,z,o=0,f=0)=>rects(P,f,o).some(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1);
export const cut=(iv,a,b)=>iv.flatMap(([x,y])=>b<=x||a>=y?[[x,y]]:[[x,Math.max(x,a)],[Math.min(y,b),y]].filter(q=>q[1]-q[0]>.02));

/* двускатные крыши: у каждой части свой конёк. Местная ось x идёт вдоль конька, z поперёк, ry поворачивает её в мир; a0…a1 — торцы стен, o0 и o1 — свесы с торцов.
   Скат нигде не лежит под соседним: span(sd,t) — отрезки вдоль конька на расстоянии t от стены, rise(sd,x) — от какого t начинается скат в этом месте */
export const gables=P=>{const X=P.L/2,Z=P.W/2,zm=Z-P.C,e=P.ovE,W=P.parts.filter(q=>q.k==='wl'||q.k==='wr'),G=[{k:'main',cx:0,cz:(zm-Z)/2,ry:0,hz:(P.B?P.D:P.W)/2,a0:-X,a1:X,o0:e,o1:e,
    span:(sd,t)=>{let iv=[[-X-e,X+e]];if(sd>0)for(const w of W)iv=cut(iv,w.x0+t,w.x1-t);return iv},rise:(sd,x)=>{let t=-P.ov;if(sd>0)for(const w of W)t=Math.max(t,Math.min(x-w.x0,w.x1-x));return t}}];
  for(const w of W){const h=P.B/2;G.push({k:w.k,cx:(w.x0+w.x1)/2,cz:0,ry:-Math.PI/2,hz:h,a0:zm-h,a1:Z,o0:0,o1:e,x0:w.x0,x1:w.x1,span:(sd,t)=>[[zm-t,Z+e]],rise:(sd,z)=>Math.max(-P.ov,zm-z)})}return G};
/* верх стены: ломаная [вдоль стены, прибавка к высоте]. На торцах под двускатной крышей треугольник, остальное — ровно */
export const crest=(P,k,s)=>{const h=s.len/2,tg=Math.tan(P.pitch),flat=[[-h,0],[h,0]];if(P.roof!=='gable')return flat;if(k==='wf'||k==='vf')return[[-h,0],[0,h*tg],[h,0]];if(!s.ax||k==='wi'||k==='vi')return flat;
  if(!P.B)return[[-h,0],[0,h*tg],[h,0]];const d=P.D/2,m=[[-h,0],[-h+d,d*tg],[-h+P.D,0]];return s.len>P.D+.1?[...m,[h,0]]:m};
