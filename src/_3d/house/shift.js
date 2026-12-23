/* Дом, у которого второй этаж сдвинут вправо: первый этаж в вертикальной доске, верхний — белый объём с рамой вперёд, слева открытая терраса на крыше.
   Время каждой детали то же, что у обычного дома: фасад растёт снизу вверх, потом доска, терраса и свет */
import{Group,Mesh,Shape,Path,ExtrudeGeometry,BoxGeometry,PlaneGeometry,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Plane,Vector3,Color,DoubleSide,AdditiveBlending}from'three';
import{SIDES,ROW,Y0,FAC,RIM,cut}from'./plan.js';
import{quat}from'./parts.js';
import{seg,lerp,io,rng}from'./util.js';
const FRAME='#23272a',SOF='#a8794e',ST='#2b2f33';
/* неподвижные куски с одним материалом рисуются одним вызовом: тени считаются отдельно, поэтому выигрыш двойной */
const weld=(g,mat,keep)=>{const V=[],N=[],U=[];for(const m of[...g.children]){if(m.material!==mat)continue;m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);const a=q.attributes;for(const[o,k]of[[V,'position'],[N,'normal'],[U,'uv']])for(const x of a[k].array)o.push(x);q.dispose();g.remove(m)}
  const G=keep(new BufferGeometry);G.setAttribute('position',new Float32BufferAttribute(V,3));G.setAttribute('normal',new Float32BufferAttribute(N,3));G.setAttribute('uv',new Float32BufferAttribute(U,2));const m=new Mesh(G,mat);m.castShadow=m.receiveShadow=true;g.add(m);return m};
/* высоты: YB — низ верхнего объёма, верх рамы у парапета */
const lv=P=>({YB:P.floorY(1)-P.slab-.03,YT:P.wallTop+P.para});
export function*facade(P,{b,inst,solid,keep,lam,tex,each,root,cl,cutP,facMat,FUV,mats,getUp}){
  const SS=SIDES(P),{YB,YT}=lv(P),[a,c]=P.fp,hz=P.W/2,Z=hz+FAC,xl=c.x0-FAC,xr=c.x1+FAC,al=a.x0-FAC,ar=a.x1+FAC,over=new Group;root.add(over);
  const clip=new Plane(new Vector3(0,-1,0),0),fm=mats.facade=facMat({clippingPlanes:cutP?[clip,cutP]:[clip],clipShadows:true}),fac=new Group;root.add(fac);
  /* верхний этаж: четыре стены с проёмами. Проём гостиной начинается от самого низа, поэтому он вырезан в контуре */
  for(const k in SS[1]){const s=SS[1][k],e=s.ax?s.len/2:s.len/2+FAC,sg=k==='right'||k==='back'?-1:1,ops=P.op.filter(o=>o.fl===1&&o.side===k),sh=new Shape;sh.moveTo(-e,YB);
    for(const o of ops.filter(o=>o.tall)){const u=o.u*sg,h=P.floorY(1)+o.n*ROW;sh.lineTo(u-o.w/2,YB);sh.lineTo(u-o.w/2,h);sh.lineTo(u+o.w/2,h);sh.lineTo(u+o.w/2,YB)}sh.lineTo(e,YB);sh.lineTo(e,YT);sh.lineTo(-e,YT);sh.closePath();
    for(const o of ops){if(o.tall)continue;const y=P.floorY(1)+o.sill*ROW,h=o.n*ROW,u=o.u*sg,q=new Path;q.moveTo(u-o.w/2,y);q.lineTo(u-o.w/2,y+h);q.lineTo(u+o.w/2,y+h);q.lineTo(u+o.w/2,y);q.closePath();sh.holes.push(q)}
    const g=keep(new ExtrudeGeometry(sh,{depth:FAC,bevelEnabled:false})),uv=g.attributes.uv,q=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(q.getX(i)+q.getZ(i))/FUV,q.getY(i)/FUV);
    const me=new Mesh(g,fm),[x,z]=s.at(0,0);me.position.set(x,0,z);me.rotation.y=s.ry;me.castShadow=me.receiveShadow=true;fac.add(me)}
  yield;
  /* рама: пол, потолок и бока верхнего объёма выступают вперёд. Над гостиной нижняя балка прервана */
  const rim=(x0,x1,y0,y1)=>solid(x1-x0,y1-y0,RIM,(x0+x1)/2,(y0+y1)/2,Z+RIM/2,fm,fac,FUV),TH=.27,Tb=.3,sl=P.light?[[xl+TH,P.slot.x0],[P.slot.x1,xr-TH]]:[[xl+TH,xr-TH]];
  rim(xl,xl+TH,YB,YT);rim(xr-TH,xr,YB,YT);rim(xl+TH,xr-TH,YT-TH,YT);for(const[x0,x1]of sl)rim(x0,x1,YB,YB+Tb);weld(fac,fm,keep);
  each.push(p=>{const k=seg(p,.708,.764);fac.visible=k>0;clip.constant=lerp(YB-.3,YT+.1,k)+getUp()});mats.clip=y=>{clip.constant+=y};
  {const rv=[];for(const o of P.op){const s=SS[o.fl][o.side],y0=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,q=quat(0,s.ry,0),up=o.fl,put=(u,y,su,sy)=>{const[x,z]=s.at(u,FAC/2-.11);rv.push({x,y,z,sx:su,sy,sz:.3,q,t0:.716,t1:.726,c:up?P.facadeColor:'#8c6540'})};
    for(const e of[-1,1])put(o.u+e*(o.w/2-.01),y0+h/2,.025,h);if(!(o.tall&&!up))put(o.u,y0+h-.012,o.w,.025)}const m=mats.reveal=lam({}),pr=inst(keep(new BoxGeometry(1,1,1)),m,rv);
    /* цвет откосов меняется вместе с фасадом, доска остаётся своей */const C=new Color;m.color={set(v){rv.forEach((i,k)=>{if(i.c!=='#8c6540')pr.mesh.setColorAt(k,C.set(v))});pr.mesh.instanceColor.needsUpdate=true;return this},isColor:true,r:1,g:1,b:1}}
  yield;
  /* доска первого этажа: планки 12 см с зазором 8 мм, соседние чуть разного тона */
  const W=[],R=rng(616),pl=.12,gp=.008,plankMat=lam({map:tex.plank});const tone=()=>.88+R()*.2;
  for(const k in SS[0]){const s=SS[0][k],e=s.len/2+(s.ax?FAC-.045:FAC),n=Math.round(e*2/(pl+gp)),w=e*2/n,q=quat(0,s.ry,0),ops=P.op.filter(o=>o.fl===0&&o.side===k);
    for(let i=0;i<n;i++){const u=-e+(i+.5)*w,v=tone();let iv=[[Y0,YB]];for(const o of ops)if(u>o.u-o.w/2-.04&&u<o.u+o.w/2+.04){const y=P.floorY(0)+o.sill*ROW;iv=cut(iv,y,o.tall?9:y+o.n*ROW)}
      for(const[y0,y1]of iv){const[x,z]=s.at(u,FAC-.02),t=.75+i/n*.026;W.push({x,y:(y0+y1)/2,z,sx:w-gp,sy:y1-y0,sz:.045,q,c:P.accColor,v,t0:t,t1:t+.01,dy:.5})}}
    /* подложка за планками, чтобы в зазорах была тень, а не кладка */}
  {const back=lam({color:'#2a211a'});for(const k in SS[0]){const s=SS[0][k],e=s.len/2+(s.ax?FAC-.05:FAC-.05);let iv=[[-e,e]];for(const o of P.op)if(o.fl===0&&o.side===k)iv=cut(iv,o.u-o.w/2,o.u+o.w/2);const g=[];const add=(u0,u1,y0,y1)=>{if(y1-y0<.03)return;const m=new Mesh(keep(new PlaneGeometry(u1-u0,y1-y0)),back),[x,z]=s.at((u0+u1)/2,FAC-.05);m.position.set(x,(y0+y1)/2,z);m.rotation.y=s.ry;m.castShadow=m.receiveShadow=true;over.add(m)};
      iv.forEach(([u0,u1])=>add(u0,u1,Y0,YB));for(const o of P.op)if(o.fl===0&&o.side===k&&!o.tall){const y=P.floorY(0)+o.sill*ROW;add(o.u-o.w/2,o.u+o.w/2,y+o.n*ROW,YB);if(o.sill)add(o.u-o.w/2,o.u+o.w/2,Y0,y)}}weld(over,back,keep);each.push(p=>{over.visible=p>.745})}
  /* подшивка навеса и низа рамы */
  {const n=Math.round(P.W+2*FAC+RIM)/(pl+gp)|0,z0=-Z,z1=Z+RIM,w=(z1-z0)/n;for(let i=0;i<n;i++){const z=z0+(i+.5)*w,front=z>Z-.02,x0=front?xl:ar-.02,L=front&&P.light?[[xl,P.slot.x0],[P.slot.x1,xr]]:[[x0,xr]];for(const[p,q]of L)W.push({x:(p+q)/2,y:YB-.012,z,sx:q-p-.01,sy:.024,sz:w-gp,c:SOF,v:tone(),t0:.765,t1:.775,dy:-.4})}}
  const wood=inst(keep(plankGeo()),plankMat,W);yield;
  /* терраса на крыше первого этажа: тёмная кромка, доски и стеклянное ограждение */
  {const x0=al,x1=xl,yf=P.floorY(1),t=.77,e=.05,h=.36,y=YB+h/2;b((x0-e+x1)/2,y,Z+e/2-.06,x1-x0+e,h,.12+e,ST,t,t+.008,{dy:.4,vr:0});b((x0-e+x1)/2,y,-Z-e/2+.06,x1-x0+e,h,.12+e,ST,t,t+.008,{dy:.4,vr:0});b(x0+.06-e/2,y,0,.12+e,h,2*Z-.2,ST,t,t+.008,{dy:.4,vr:0});
   if(P.deck){const n=Math.round((x1-x0-.24)/.145),w=(x1-x0-.24)/n;for(let i=0;i<n;i++)b(x0+.12+(i+.5)*w,yf+.03,0,w-.006,.05,2*Z-.26,'#7d6148',t+.004+i*.0006,t+.012+i*.0006,{dy:.6,vr:.06});
      const gm=keep(new MeshBasicMaterial({color:'#8fa1aa',transparent:true,opacity:.2,depthWrite:false,side:DoubleSide,...cl})),G=[],yy=YB+h+.02,H=1.02,pan=(x,z,l,r)=>{const m=Math.max(1,Math.round(l/1.45)),g=l/m;for(let i=0;i<m;i++){const o=-l/2+(i+.5)*g;G.push({x:x+(r?0:o),y:yy+H/2,z:z+(r?o:0),sx:g-.03,sy:H,sz:1,q:r?quat(0,Math.PI/2,0):undefined,t0:.782,t1:.79,dy:.5})}b(x,yy+H+.012,z,r?.035:l,.025,r?l:.035,ST,.786,.792,{vr:0,dy:.4})};
      pan((x0+x1)/2,Z-.02,x1-x0,0);pan((x0+x1)/2,-Z+.02,x1-x0,0);pan(x0+.02,0,2*Z-.04,1);const q=inst(keep(new PlaneGeometry(1,1)),gm,G,{cast:false,receive:false});q.mesh.renderOrder=4;const C=new Color;q.mesh.onBeforeRender=()=>{}}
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
  mats.wood=wood;return{over:me}}
/* планка: рисунок волокон идёт вдоль длинной стороны */
const plankGeo=()=>{const g=new BoxGeometry(1,1,1),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.12,uv.getY(i));return g};
/* козырёк, светильники в подшивке и у дорожки. Настоящих источников до трёх, остальное — накладки */
export const out=(P,{inst,keep,lam,tex,b,box,root,low,only,plain,cl,each})=>{const{YB}=lv(P),hz=P.W/2,Z=hz+FAC,ar=P.fp[0].x1+FAC,xr=P.fp[1].x1+FAC,gr=only?[]:plain,xd=P.xd,o={dy:.4,vr:0};
  b(xd,.1,hz+.85,2.1,.2,1.3,'#b9b8b3',.772,.782,{g:2,to:gr,vr:0});b(xd,2.63,Z+.7,2.2,.08,1.4,ST,.782,.792,{dz:1.2,vr:0});b(xd,.215,hz+.9,1,.03,.6,'#3a3d40',.79,.795,{to:gr,vr:0});
  /* d — светильник в потолке: диск и полоса света на стене; f — низкий фонарь у дорожки */
  const bu=[],ha=[],wa=[],bg=only?[]:bu,hg=only?[]:ha,flat=quat(-Math.PI/2,0,0),down=quat(Math.PI/2,0,0),side=quat(0,Math.PI/2,0),n=P.W>8?3:2;
  for(let i=0;i<n;i++){const z=lerp(-hz+1.1,hz-.7,n>1?i/(n-1):.5),x=ar+.62;bu.push({x,y:YB-.03,z,sx:.13,sy:.13,sz:1,q:down,t0:.79,t1:.8});wa.push({x:ar+.02,y:YB-1.25,z,sx:1.9,sy:2.9,sz:1,q:side});ha.push({x,y:.075,z,sx:2.6,sy:2.6,sz:1,q:flat});bu.push({x:xr-.5,y:YB-.03,z,sx:.13,sy:.13,sz:1,q:down,t0:.79,t1:.8})}
  for(const x of[(P.fp[1].x0+xd-1.2)/2,xd-.72,P.slot.x0-.3]){bu.push({x,y:YB-.03,z:Z+.3,sx:.12,sy:.12,sz:1,q:down,t0:.79,t1:.8});wa.push({x,y:YB-1.4,z:Z+.02,sx:1.7,sy:2.7,sz:1})}bu.push({x:xd,y:2.585,z:Z+.75,sx:.12,sy:.12,sz:1,q:down,t0:.79,t1:.8});ha.push({x:xd,y:.225,z:hz+1.1,sx:2.4,sy:2.4,sz:1,q:flat});
  for(let i=0;i<6;i++){const z=hz+3.2+i*3,x=xd+(i&1?.95:-.95),T0=.8+i*.003,T1=T0+.01;b(x,.2,z,.08,.44,.08,FRAME,T0,T1,{...o,to:gr});b(x,.5,z,.16,.03,.16,FRAME,T0,T1,{...o,to:gr});for(const r of[0,Math.PI/2])bg.push({x,y:.45,z,sx:.075,sy:.07,sz:1,q:quat(0,r+.4,0),t0:T0,t1:T1});hg.push({x,y:.06,z,sx:2.7,sy:2.7,sz:1,q:flat})}
  const bm=keep(new MeshBasicMaterial({color:'#dcd8cf',side:DoubleSide,...cl})),hm=keep(new MeshBasicMaterial({map:tex.spot,color:'#000',transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,...cl})),pl=keep(new PlaneGeometry(1,1)),no={cast:false,receive:false};
  inst(pl,bm,bu,no);if(only){inst(pl,bm,bg,no,low);inst(box,keep(lam({})),gr,undefined,low)}const wm=keep(new MeshBasicMaterial({map:tex.scal,color:'#000',transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,...cl})),hl=[inst(pl,hm,ha,no),inst(pl,wm,wa,no),only&&inst(pl,hm,hg,no,low)].filter(Boolean),off=new Color('#a9a7a0'),lit=new Color('#ffe6bd'),am=new Color('#ffb06a');hl.forEach(h=>h.mesh.renderOrder=2);
  each.push((p,l)=>{const k=io(seg(l,.875,.895))*(P.ready==='eng'?1:0);bm.color.copy(off).multiplyScalar(lerp(1,.3,seg(l,.82,.875))).lerp(lit,k);hm.color.copy(am).multiplyScalar(k*.2);wm.color.copy(am).multiplyScalar(k*.5);for(const h of hl)h.mesh.visible=k>0})};
/* терраса у гостиной: тёмная доска, обеденный стол и кашпо */
export const terrace=(P,{b})=>{const{x0,x1,z0,z1}=P.ter,n=Math.round((z1-z0)/.145),w=(z1-z0)/n,t=.812,G='#c2beb4';b((x0+x1)/2,.1,(z0+z1)/2,x1-x0-.12,.2,z1-z0-.12,'#3b2f26',.806,.812,{g:2,vr:0});
  for(let i=0;i<n;i++){const q=.79+i/n*.018;b((x0+x1)/2,.235,z0+(i+.5)*w,x1-x0,.05,w-.006,'#86684c',q,q+.008,{dx:2.2,vr:.07})}
  const y=.26,B=(x,Y,z,a,h,d,c)=>b(x,y+Y,z,a,h,d,c,t,t+.008,{dy:.5,vr:0}),cx=(P.slot.x1+x1)/2-.2,cz=(z0+z1)/2+.25,WD='#8a6a4c';
  /* обеденный стол на шестерых: тонкая столешница, тёмные ножки */B(cx,.735,cz,2.3,.035,.95,WD);for(const a of[-1,1])for(const c of[-1,1])B(cx+a*1.02,.36,cz+c*.38,.05,.72,.05,ST);B(cx,.69,cz,2.02,.05,.05,ST);
  for(const a of[-.72,0,.72])for(const c of[-1,1]){const x=cx+a,z=cz+c*.72;B(x,.44,z,.46,.035,.44,G);B(x,.7,z+c*.21,.46,.36,.03,G);for(const e of[-1,1])for(const f of[-1,1])B(x+e*.2,.21,z+f*.19,.025,.44,.025,ST)}
  /* кашпо со злаками */const R=rng(33);for(const[px,pz]of[[x0+.45,z1-.4],[x1-.4,z0+.55]]){B(px,.26,pz,.5,.52,.5,ST);for(let i=0;i<44;i++){const a=R()*6.3,r=R()*.18,h=.45+R()*.5;b(px+Math.cos(a)*r*1.5,y+.52+h/2,pz+Math.sin(a)*r*1.5,.012,h,.012,R()<.3?'#a89f6b':'#66784a',t,t+.008,{q:quat(Math.sin(a)*.22,0,-Math.cos(a)*.22),vr:.1,dy:.5})}}};
/* снег зимой */
export const snow=(P,{solid,lam,tex})=>{const m=lam({color:'#f1f4f6',map:tex.plaster,emissive:'#1b2024'}),[a,c]=P.fp,{YT}=lv(P),hz=P.W/2;solid(c.L-.62,.14,P.W-.62,c.cx,P.wallTop+.24,0,m);solid(c.L+.3,.07,.42,c.cx,YT+.08,-hz-.02,m);solid(c.L+.3,.07,.42+RIM,c.cx,YT+.08,hz+RIM/2,m);for(const e of[-1,1])solid(.4,.07,P.W-.6,c.cx+e*(c.L/2-.03),YT+.08,0,m);
  solid(OFFW(P)-.1,.12,P.W-.1,(a.x0+c.x0)/2-FAC,P.floorY(1)+.11,0,m);if(P.ter){const t=P.ter;solid(t.x1-t.x0-.05,.07,t.z1-t.z0-.05,(t.x0+t.x1)/2,.3,(t.z0+t.z1)/2,m)}};
const OFFW=P=>P.fp[1].x0-P.fp[0].x0;
