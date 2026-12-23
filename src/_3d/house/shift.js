/* Дом, у которого второй этаж сдвинут вправо: первый этаж в вертикальной доске, верхний — белый объём с рамой вперёд, слева открытая терраса на крыше.
   Время каждой детали то же, что у обычного дома: фасад растёт снизу вверх, потом доска, терраса и свет */
import{Group,Mesh,Shape,Path,ExtrudeGeometry,BoxGeometry,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Plane,Vector3,Color,DoubleSide}from'three';
import{SIDES,ROW,Y0,FAC,RIM}from'./plan.js';
import{quat}from'./parts.js';
import{seg,lerp,rng}from'./util.js';
import{weld,clad,holes,lamps,tuck,LAP}from'./skin.js';
import{railing,boards,SOF,ST,FRAME}from'./roof.js';
/* высоты: YB — низ верхнего объёма, верх рамы у парапета */
const lv=P=>({YB:P.floorY(1)-P.slab-.03,YT:P.wallTop+P.para});
export function*facade(P,{b,inst,solid,keep,lam,tex,each,root,cl,cutP,facMat,FUV,mats,getUp}){
  const SS=SIDES(P),{YB,YT}=lv(P),[a,c]=P.fp,hz=P.W/2,Z=hz+FAC,xl=c.x0-FAC,xr=c.x1+FAC,al=a.x0-FAC,ar=a.x1+FAC;
  const clip=new Plane(new Vector3(0,-1,0),0),fm=mats.facade=facMat({clippingPlanes:cutP?[clip,cutP]:[clip],clipShadows:true}),fac=new Group;root.add(fac);
  /* верхний этаж: четыре стены с проёмами. Проём гостиной начинается от самого низа, поэтому он вырезан в контуре */
  for(const k in SS[1]){const s=SS[1][k],e=s.ax?s.len/2+LAP:s.len/2+FAC-(k==='front'?.05:0),sg=k==='right'||k==='back'?-1:1,ops=P.op.filter(o=>o.fl===1&&o.side===k),sh=new Shape,/* боковые стены цельные до края рамы, передняя кончается внутри них */R1=FAC+RIM-LAP-.006,L=k==='right'?-e-R1:-e,H=k==='left'?e+R1:e;sh.moveTo(L,YB);
    for(const o of ops.filter(o=>o.tall)){const u=o.u*sg,h=P.floorY(1)+o.n*ROW;sh.lineTo(u-o.w/2,YB);sh.lineTo(u-o.w/2,h);sh.lineTo(u+o.w/2,h);sh.lineTo(u+o.w/2,YB)}sh.lineTo(H,YB);sh.lineTo(H,YT);sh.lineTo(L,YT);sh.closePath();
    for(const o of ops){if(o.tall)continue;const y=P.floorY(1)+o.sill*ROW,h=o.n*ROW,u=o.u*sg,q=new Path;q.moveTo(u-o.w/2,y);q.lineTo(u-o.w/2,y+h);q.lineTo(u+o.w/2,y+h);q.lineTo(u+o.w/2,y);q.closePath();sh.holes.push(q)}
    const g=keep(new ExtrudeGeometry(sh,{depth:FAC,bevelEnabled:false})),uv=g.attributes.uv,q=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(q.getX(i)+q.getZ(i))/FUV,q.getY(i)/FUV);
    if(k==='back')tuck(g,L,H,1,1);const me=new Mesh(g,fm),[x,z]=s.at(0,0);me.position.set(x,0,z);me.rotation.y=s.ry;me.castShadow=me.receiveShadow=true;fac.add(me)}
  yield;
  /* рама: пол, потолок и бока верхнего объёма выступают вперёд. Над гостиной нижняя балка прервана */
  const TH=.27,Tb=.3;{const R=new Shape,go=q=>q.forEach(([x,y],i)=>R[i?'lineTo':'moveTo'](x,y)),yb=YB+Tb,yt=YT-TH,l=xl+TH,r=xr-TH;
    if(P.light)go([[xl,YB],[P.slot.x0,YB],[P.slot.x0,yb],[l,yb],[l,yt],[r,yt],[r,yb],[P.slot.x1,yb],[P.slot.x1,YB],[xr,YB],[xr,YT],[xl,YT]]);
    else{go([[xl,YB],[xr,YB],[xr,YT],[xl,YT]]);const q=new Path;q.moveTo(l,yb);q.lineTo(l,yt);q.lineTo(r,yt);q.lineTo(r,yb);q.closePath();R.holes.push(q)}R.closePath();
    const g=tuck(keep(new ExtrudeGeometry(R,{depth:RIM,bevelEnabled:false})),xl,xr,1,1),n=g.attributes.normal,q=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?q.getZ(i)+Z:q.getX(i))/FUV,(Math.abs(n.getY(i))>.5?q.getZ(i)+Z:q.getY(i))/FUV);
    const me=new Mesh(g,fm);me.position.z=Z;me.castShadow=me.receiveShadow=true;fac.add(me)}
  weld(fac,fm,keep);
  each.push(p=>{const k=seg(p,.708,.764);fac.visible=k>0;clip.constant=lerp(YB-.3,YT+.1,k)+getUp()});mats.clip=y=>{clip.constant+=y};
  {const rv=[];for(const o of P.op){const s=SS[o.fl][o.side],y0=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,q=quat(0,s.ry,0),up=o.fl,put=(u,y,su,sy)=>{const[x,z]=s.at(u,FAC/2-.11);rv.push({x,y,z,sx:su,sy,sz:.3,q,t0:.716,t1:.726,c:up?P.facadeColor:P.acc==='dark'?FRAME:'#8c6540',own:!up})};
    for(const e of[-1,1])put(o.u+e*(o.w/2-.01),y0+h/2,.025,h);if(!(o.tall&&!up))put(o.u,y0+h-.012,o.w,.025)}const m=mats.reveal=lam({}),pr=inst(keep(new BoxGeometry(1,1,1)),m,rv);
    /* цвет откосов меняется вместе с фасадом, доска остаётся своей */const C=new Color;m.color={set(v){rv.forEach((i,k)=>{if(!i.own)pr.mesh.setColorAt(k,C.set(v))});pr.mesh.instanceColor.needsUpdate=true;return this},isColor:true,r:1,g:1,b:1}}
  yield;
  /* первый этаж целиком во втором материале: доска или графитовые панели */
  const L0=SS[0],Z0=Object.keys(L0).map(k=>{const s=L0[k],e=s.len/2+(s.ax?FAC-.045:FAC);return{s,u0:-e,u1:e,y0:Y0,y1:YB,ops:holes(P,0,k)}});clad(P,{inst,keep,lam,tex,each,root},Z0);yield;
  /* подшивка навеса и низа рамы: доска */
  {const W=[],R=rng(616),n=(P.W+2*FAC+RIM)/.128|0,z0=-Z,z1=Z+RIM,w=(z1-z0)/n;for(let i=0;i<n;i++){const z=z0+(i+.5)*w,front=z>Z-.02,x0=front?xl:ar-.02,L=front&&P.light?[[xl,P.slot.x0],[P.slot.x1,xr]]:[[x0,xr]];for(const[p,q]of L)W.push({x:(p+q)/2,y:YB-.012,z,sx:q-p-.01,sy:.024,sz:w-.008,c:SOF,v:.88+R()*.2,t0:.765,t1:.775,dy:-.4})}inst(keep(new BoxGeometry(1,1,1)),lam({map:tex.plank}),W)}
  /* терраса на крыше первого этажа: тёмная кромка, доски и стеклянное ограждение */
  {const x0=al,x1=xl,yf=P.floorY(1),t=.77,e=.05,h=.36,y=YB+h/2;b((x0-e+x1)/2,y,Z+e/2-.06,x1-x0+e,h,.12+e,ST,t,t+.008,{dy:.4,vr:0});b((x0-e+x1)/2,y,-Z-e/2+.06,x1-x0+e,h,.12+e,ST,t,t+.008,{dy:.4,vr:0});b(x0+.06-e/2,y,0,.12+e,h,2*Z-.2,ST,t,t+.008,{dy:.4,vr:0});
   if(P.deck){boards(b,x0+.12,x1-.12,-Z+.13,Z-.13,yf+.03);const yy=YB+h+.02;railing(P,{b,inst,keep,cl},[[(x0+x1)/2,Z-.02,x1-x0,0],[(x0+x1)/2,-Z+.02,x1-x0,0],[x0+.02,0,2*Z-.04,1]],yy)}
   else b((x0+x1)/2,yf+.02,0,x1-x0-.24,.06,2*Z-.26,'#a4a6a6',t+.004,t+.012,{vr:0})}
  yield;
  /* мягкие тени в углах: под навесом, под рамой, у земли, в нише верхнего этажа */
  const v=[],cc=[],q4=(p0,p1,p2,p3,a0,a1)=>{for(const[q,A]of[[p0,a0],[p1,a0],[p2,a1],[p0,a0],[p2,a1],[p3,a1]]){v.push(...q);cc.push(.03,.035,.04,A)}},g=.012,yw=YB-.03,fz=Z+.008;
  /* передняя стена первого этажа */q4([al,yw,fz],[xr-2.4,yw,fz],[xr-2.4,yw-1.05,fz],[al,yw-1.05,fz],.5,0);q4([al,Y0,fz],[ar,Y0,fz],[ar,Y0+.6,fz],[al,Y0+.6,fz],.4,0);
  /* правая стена под навесом: темнее вся, у потолка сильнее */q4([ar+.008,yw,-Z],[ar+.008,yw,Z],[ar+.008,Y0,Z],[ar+.008,Y0,-Z],.62,.26);
  /* подшивка */q4([ar,YB-.027,-Z],[ar,YB-.027,Z],[xr,YB-.027,Z],[xr,YB-.027,-Z],.62,.16);
  /* ниша верхнего этажа */const n0=Z+g,yt=YT-TH,yb=YB+Tb;q4([xl+TH,yt,n0],[xr-TH,yt,n0],[xr-TH,yt-.75,n0],[xl+TH,yt-.75,n0],.42,0);q4([xl+TH,yb,n0],[xl+TH,yt,n0],[xl+TH+.6,yt,n0],[xl+TH+.6,yb,n0],.3,0);q4([xr-TH,yb,n0],[xr-TH,yt,n0],[xr-TH-.6,yt,n0],[xr-TH-.6,yb,n0],.3,0);
  /* левая стена верхнего этажа над террасой */q4([xl-g,P.floorY(1),-Z],[xl-g,P.floorY(1),Z],[xl-g,P.floorY(1)+.7,Z],[xl-g,P.floorY(1)+.7,-Z],.36,0);
  for(const[z,s]of[[-Z-.012,1]])q4([al,Y0,z],[ar,Y0,z],[ar,Y0+.6,z],[al,Y0+.6,z],.36*s,0);q4([al-.03,Y0,-Z],[al-.03,Y0,Z],[al-.03,Y0+.6,Z],[al-.03,Y0+.6,-Z],.36,0);
  const ag=keep(new BufferGeometry);ag.setAttribute('position',new Float32BufferAttribute(v,3));ag.setAttribute('color',new Float32BufferAttribute(cc,4));const am=keep(new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:DoubleSide,...cl})),me=new Mesh(ag,am);me.renderOrder=1;root.add(me);each.push(p=>{am.opacity=seg(p,.76,.79);me.visible=p>.76&&!getUp()});
  return{over:me}}
/* козырёк, светильники в подшивке и у дорожки. Настоящих источников до трёх, остальное — накладки */
export const out=(P,{inst,keep,lam,tex,b,box,root,low,only,plain,cl,each})=>{const{YB}=lv(P),hz=P.W/2,Z=hz+FAC,ar=P.fp[0].x1+FAC,xr=P.fp[1].x1+FAC,gr=only?[]:plain,xd=P.xd,o={dy:.4,vr:0};
  b(xd,.1,hz+.85,2.1,.2,1.3,'#b9b8b3',.772,.782,{g:2,to:gr,vr:0});b(xd,2.63,Z+.7,2.2,.08,1.4,ST,.782,.792,{dz:1.2,vr:0});b(xd,.215,hz+.9,1,.03,.6,'#3a3d40',.79,.795,{to:gr,vr:0});
  /* d — светильник в потолке: диск и полоса света на стене; f — низкий фонарь у дорожки */
  const bu=[],ha=[],wa=[],bg=only?[]:bu,hg=only?[]:ha,flat=quat(-Math.PI/2,0,0),down=quat(Math.PI/2,0,0),side=quat(0,Math.PI/2,0),n=P.W>8?3:2;
  for(let i=0;i<n;i++){const z=lerp(-hz+1.1,hz-.7,n>1?i/(n-1):.5),x=ar+.62;bu.push({x,y:YB-.03,z,sx:.13,sy:.13,sz:1,q:down,t0:.79,t1:.8});wa.push({x:ar+.02,y:YB-1.25,z,sx:1.9,sy:2.9,sz:1,q:side});ha.push({x,y:.075,z,sx:2.6,sy:2.6,sz:1,q:flat});bu.push({x:xr-.5,y:YB-.03,z,sx:.13,sy:.13,sz:1,q:down,t0:.79,t1:.8})}
  for(const x of[(P.fp[1].x0+xd-1.2)/2,xd-.72,P.slot.x0-.3]){bu.push({x,y:YB-.03,z:Z+.3,sx:.12,sy:.12,sz:1,q:down,t0:.79,t1:.8});wa.push({x,y:YB-1.4,z:Z+.02,sx:1.7,sy:2.7,sz:1})}bu.push({x:xd,y:2.585,z:Z+.75,sx:.12,sy:.12,sz:1,q:down,t0:.79,t1:.8});ha.push({x:xd,y:.225,z:hz+1.1,sx:2.4,sy:2.4,sz:1,q:flat});
  for(let i=0;i<6;i++){const z=hz+3.2+i*3,x=xd+(i&1?.95:-.95),T0=.8+i*.003,T1=T0+.01;b(x,.2,z,.08,.44,.08,FRAME,T0,T1,{...o,to:gr});b(x,.5,z,.16,.03,.16,FRAME,T0,T1,{...o,to:gr});for(const r of[0,Math.PI/2])bg.push({x,y:.45,z,sx:.075,sy:.07,sz:1,q:quat(0,r+.4,0),t0:T0,t1:T1});hg.push({x,y:.06,z,sx:2.7,sy:2.7,sz:1,q:flat})}
  lamps(P,{inst,keep,lam,tex,box,low,only,cl,each},{bu,ha,wa,bg,hg,gr})};
/* снег на террасе над первым этажом */
export const snow=(P,{solid},m)=>{const[a,c]=P.fp;solid(c.x0-a.x0-.1,.12,P.W-.1,(a.x0+c.x0)/2-FAC,P.floorY(1)+.11,0,m)};
