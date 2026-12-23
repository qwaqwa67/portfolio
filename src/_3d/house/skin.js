/* Фасад прямоугольного дома, буквы Г и П: стены с проёмами по каждой стороне, второй материал, мягкие тени, козырёк, водосток, свет, терраса */
import{Group,Mesh,Shape,Path,ExtrudeGeometry,BoxGeometry,PlaneGeometry,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Plane,Vector3,Color,DoubleSide,AdditiveBlending}from'three';
import{SIDES,ROW,Y0,FAC,T,cut,crest,rects}from'./plan.js';
import{quat}from'./parts.js';
import{eaves,FRAME,SOF,ST}from'./roof.js';
import{seg,lerp,io,rng}from'./util.js';
/* неподвижные куски с одним материалом рисуются одним вызовом: тени считаются отдельно, поэтому выигрыш двойной */
export const weld=(g,mat,keep)=>{const V=[],N=[],U=[];for(const m of[...g.children]){if(m.material!==mat)continue;m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);const a=q.attributes;/* края соседних плит должны совпасть до последнего знака, иначе между ними проскакивает фон */for(const x of a.position.array)V.push(Math.round(x*1e4)/1e4);for(const[o,k]of[[N,'normal'],[U,'uv']])for(const x of a[k].array)o.push(x);q.dispose();g.remove(m)}
  const G=keep(new BufferGeometry);G.setAttribute('position',new Float32BufferAttribute(V,3));G.setAttribute('normal',new Float32BufferAttribute(N,3));G.setAttribute('uv',new Float32BufferAttribute(U,2));const m=new Mesh(G,mat);m.castShadow=m.receiveShadow=true;g.add(m);return m};
/* планка: рисунок волокон идёт вдоль длинной стороны */
const plankGeo=()=>{const g=new BoxGeometry(1,1,1),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.12,uv.getY(i));return g};
/* второй материал на участках стен Z=[{s — сторона, fl, u0, u1, y0, y1, ops — проёмы [u0,u1,y0,y1]}]: планки 12 см с зазором 8 мм или матовые панели 60 × 120.
   more — ещё детали тем же материалом. Под облицовкой тёмная подложка, в зазорах видна тень */
export const clad=(P,{inst,keep,lam,tex,each,root},Z,{t0=.75,more=[]}={})=>{const wood=P.acc!=='dark',W=[...more],R=rng(616),gp=wood?.008:.007,back=lam({color:wood?'#2a211a':'#15181a'}),G=new Group,D=FAC-.02;
  for(const z of Z){const{s,u0,u1,y0,y1,ops}=z,w0=wood?.128:.6,n=Math.max(1,Math.round((u1-u0)/w0)),w=(u1-u0)/n,q=quat(0,s.ry,0),out=z.out||0,add=(a,b,c,d)=>{if(b-a<.02||d-c<.03)return;const m=new Mesh(keep(new PlaneGeometry(b-a,d-c)),back),[x,zz]=s.at((a+b)/2,D-.03+out);m.position.set(x,(c+d)/2,zz);m.rotation.y=s.ry;m.castShadow=m.receiveShadow=true;G.add(m)};
    const put=(a,b,c,d,t,v)=>{if(b-a<.03||d-c<.02)return;const[x,zz]=s.at((a+b)/2,D+out);W.push({x,y:(c+d)/2,z:zz,sx:b-a-gp,sy:d-c-(wood?0:gp),sz:.045,q,c:P.accColor,v,t0:t,t1:t+.01,dy:.5})};
    for(let i=0;i<n;i++){const a=u0+i*w,b=a+w,t=t0+i/n*.026,v=wood?.88+R()*.2:0;
      if(wood){let iv=[[y0,y1]];for(const o of ops)if(a+w/2>o[0]-.04&&a+w/2<o[1]+.04)iv=cut(iv,o[2],o[3]);for(const[c,d]of iv)put(a,b,c,d,t,v)}
      else{/* панели обрезаны по проёмам */const xs=[a,b];for(const o of ops)for(const e of[o[0],o[1]])if(e>a+.03&&e<b-.03)xs.push(e);xs.sort((p,q)=>p-q);for(let k=0;k<xs.length-1;k++){let iv=[[y0,y1]];const m=(xs[k]+xs[k+1])/2;for(const o of ops)if(m>o[0]&&m<o[1])iv=cut(iv,o[2],o[3]);for(const[c,d]of iv){let y=c;while(d-y>.02){let e=Math.min(d,y0+(Math.floor((y-y0)/1.2+1e-4)+1)*1.2);if(d-e<.25)e=d;put(xs[k],xs[k+1],y,e,t,.95+R()*.1);y=e}}}}}
    const xs=[u0,u1];for(const o of ops)for(const e of[o[0],o[1]])if(e>u0+.02&&e<u1-.02)xs.push(e);xs.sort((p,q)=>p-q);for(let k=0;k<xs.length-1;k++){const m=(xs[k]+xs[k+1])/2;let iv=[[y0,y1]];for(const o of ops)if(m>o[0]&&m<o[1])iv=cut(iv,o[2],o[3]);for(const[c,d]of iv)add(xs[k],xs[k+1],c,d)}}
  if(G.children.length){weld(G,back,keep);root.add(G);each.push(p=>{G.visible=p>t0-.005})}
  return W.length?inst(keep(wood?plankGeo():new BoxGeometry(1,1,1)),wood?lam({map:tex.plank}):lam({color:'#ffffff'}),W):null};
/* внешний угол: боковая стена заходит под переднюю на LAP, а внутренняя кромка передней утоплена на 5 см. Если кромка лежит в плоскости соседней стены или на пару миллиметров глубже, она видна чёрточками: точки экрана округляются */
export const LAP=.11,tuck=(g,L,H,a,c)=>{const q=g.attributes.position;for(let i=0;i<q.count;i++)if(q.getZ(i)<1e-4){const x=q.getX(i);if(a&&Math.abs(x-L)<1e-4)q.setX(i,L+.05);else if(c&&Math.abs(x-H)<1e-4)q.setX(i,H-.05)}return g};
/* проёмы стены в абсолютных высотах. Окно второго света продолжает нижнее */
export const holes=(P,f,k)=>P.op.filter(o=>o.side===k&&(f===null||o.fl===f)).map(o=>{const y=P.floorY(o.fl)+o.sill*ROW;return[o.u-o.w/2,o.u+o.w/2,y,o.tall&&!o.fl?P.floorY(1)+10*ROW:y+o.n*ROW,o]}).filter(h=>!(h[4].tall&&h[4].fl));
/* где второй материал: полоса у входа и простенки между окнами гостиной. Не больше трети своей стены */
const zones=(P,SS)=>{if(P.acc==='none'||P.ready==='box')return[];const A=[],add=(k,u0,u1,y0,y1)=>{const s=SS[0][k],e=s.len/2+(s.ax?0:FAC);A.push({k,s,u0:Math.max(u0,-s.len/2+(s.a>0?.3:FAC)),u1:Math.min(u1,s.len/2-(s.b>0?.3:FAC)),y0,y1})},top=P.roof==='gable'?P.wallTop-.06:P.wallTop+(P.para?P.para-.02:-.02);
  const d=P.op.find(o=>o.type==='door'),du=d.u;{/* край полосы не режет окно над входом: сдвигается к ближнему краю окна */let a=du-1.35,c=du+1.35;for(const o of P.op)if(o.side===d.side&&o.fl){const p=o.u-o.w/2,q=o.u+o.w/2;if(a>p+.02&&a<q-.02)a=a-p<q-a||q>du-.7?p:q;if(c>p+.02&&c<q-.02)c=q-c<c-p||p<du+.7?q:p}add(d.side,a,c,Y0,top)}
  const s=SS[0][P.side],a=Math.min(...P.pane.map(p=>p[0]))-s.c,b=Math.max(...P.pane.map(p=>p[1]))-s.c,y=P.light?P.floorY(1)+10*ROW+.25:P.floorY(0)+P.fh+(P.floors>1?.1:-.02);if(P.pane.length>1)add(P.side,a-.3,b+.3,Y0,Math.min(y,top));else{add(P.side,a-.9,a+.01,Y0,Math.min(y,top));add(P.side,b-.01,b+.9,Y0,Math.min(y,top))}
  /* соседние полосы сливаются, если между ними меньше полуметра */for(let i=1;i<A.length;i++){const q=A[0],z=A[i];if(z.k===q.k&&z.u0<q.u1+.5&&z.u1>q.u0){if(z.u0<q.u1)z.u0=q.u1}}
  return A.filter(z=>z.u1-z.u0>.15).map(z=>({...z,out:.028,ops:holes(P,null,z.k)}))};
export function*facade(P,{b,inst,solid,keep,lam,tex,each,root,cl,cutP,facMat,FUV,mats,getUp}){
  const SS=SIDES(P),A=P.pitch,box=keep(new BoxGeometry(1,1,1)),clip=new Plane(new Vector3(0,-1,0),0),fm=mats.facade=facMat({clippingPlanes:cutP?[clip,cutP]:[clip],clipShadows:true}),top=P.ridge+.2,fac=new Group;root.add(fac);
  for(const k in SS[0]){const s=SS[0][k],/* ax — боковая стена */lo=-s.len/2-(s.a>0?s.ax?LAP:FAC:s.ax?-FAC:0),hi=s.len/2+(s.b>0?s.ax?LAP:FAC:s.ax?-FAC:0),C=crest(P,k,s),yt=P.wallTop+(P.roof==='flat'?P.para:P.roof==='gable'&&C.some(c=>c[1])?.08:.02),
      /* локальный x стены смотрит в другую сторону, чем мировая ось */sg=s.ry===Math.PI||s.ry===Math.PI/2?-1:1,ops=holes(P,null,k).map(o=>[Math.min(o[0]*sg,o[1]*sg),Math.max(o[0]*sg,o[1]*sg),o[2],o[3]]).sort((p,q)=>p[0]-q[0]),L=Math.min(lo*sg,hi*sg),H=Math.max(lo*sg,hi*sg),sh=new Shape;
    /* проёмы от самого пола вырезаны в контуре, остальные — отверстия */sh.moveTo(L,Y0);for(const[a,c,y0,y1]of ops)if(y0<Y0+.01){sh.lineTo(a,Y0);sh.lineTo(a,y1);sh.lineTo(c,y1);sh.lineTo(c,Y0)}sh.lineTo(H,Y0);
    /* верх стены по ломаной, обрезанной по её краям */const pts=C.map(([u,h])=>[u*sg,h]).sort((p,q)=>q[0]-p[0]),up=x=>{for(let i=1;i<pts.length;i++)if(x<=pts[i-1][0]+1e-6&&x>=pts[i][0]-1e-6)return lerp(pts[i][1],pts[i-1][1],(x-pts[i][0])/(pts[i-1][0]-pts[i][0]));return 0};sh.lineTo(H,yt+up(H));for(const[u,h]of pts)if(u<H-.001&&u>L+.001)sh.lineTo(u,yt+h);sh.lineTo(L,yt+up(L));sh.closePath();
    for(const[a,c,y0,y1]of ops)if(y0>=Y0+.01){const q=new Path;q.moveTo(a,y0);q.lineTo(a,y1);q.lineTo(c,y1);q.lineTo(c,y0);q.closePath();sh.holes.push(q)}
    const g=keep(new ExtrudeGeometry(sh,{depth:FAC,bevelEnabled:false})),uv=g.attributes.uv,q=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(q.getX(i)+q.getZ(i))/FUV,q.getY(i)/FUV);
    if(!s.ax)tuck(g,L,H,(sg>0?s.a:s.b)>0,(sg>0?s.b:s.a)>0);const me=new Mesh(g,fm),[x,z]=s.at(0,0);me.position.set(x,0,z);me.rotation.y=s.ry;me.castShadow=me.receiveShadow=true;fac.add(me);yield}
  weld(fac,fm,keep);each.push(p=>{const k=seg(p,.708,.764);fac.visible=k>0;clip.constant=lerp(Y0,top,k)+getUp()});mats.clip=y=>{clip.constant+=y};
  /* откосы */
  {const rv=[],Z=zones(P,SS);for(const o of P.op){const s=SS[o.fl][o.side],y0=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,q=quat(0,s.ry,0),put=(u,y,su,sy)=>{const[x,z]=s.at(u,FAC/2-.11);rv.push({x,y,z,sx:su,sy,sz:.3,q,t0:.716,t1:.726})};for(const e of[-1,1])put(o.u+e*(o.w/2-.01),y0+h/2,.025,h);if(!(o.tall&&!o.fl))put(o.u,y0+h-.012,o.w,.025)}
    inst(box,mats.reveal=lam({color:P.facadeColor}),rv);yield;if(Z.length)clad(P,{inst,keep,lam,tex,each,root},Z,{t0:.758})}
  yield;
  /* мягкая тень под свесом и у цоколя: накладка с убывающей плотностью */
  const v=[],c=[],q4=(p0,p1,p2,p3,a0,a1)=>{for(const[q,a]of[[p0,a0],[p1,a0],[p2,a1],[p0,a0],[p2,a1],[p3,a1]]){v.push(...q);c.push(.03,.035,.04,a)}},d=FAC+(P.acc==='none'?.012:.056),wt=P.wallTop;
  for(const k in SS[0]){const s=SS[0][k],lo=-s.len/2-(s.a>0?FAC:-FAC),hi=s.len/2+(s.b>0?FAC:-FAC),at=(u,y)=>{const[x,z]=s.at(u,d);return[x,y,z]},band=(a,e,y0,y1,p,q)=>q4(at(a,y0),at(e,y0),at(e,y1),at(a,y1),p,q);
    band(lo,hi,Y0,Y0+.6,.36,0);const C=crest(P,k,s);if(P.roof==='flat')continue;const w=k!=='right'&&k!=='left'&&k!=='wf'&&k!=='vf'||P.roof==='hip';if(w)band(lo,hi,wt+.02,wt-.95,.5,0);
    else for(let i=0;i<C.length-1;i++){const[a,h0]=C[i],[e,h1]=C[i+1];if(h0===h1){band(a,e,wt+.02,wt-.95,.5,0);continue}q4(at(a,wt+.08+h0),at(e,wt+.08+h1),at(e,wt+.08+h1-.62),at(a,wt+.08+h0-.62),.34,0)}
    /* внутренний угол двора: у стыка стен темнее */if(s.a<0)q4(at(lo,Y0),at(lo,wt),at(lo+1.1,wt),at(lo+1.1,Y0),.24,0);if(s.b<0)q4(at(hi,Y0),at(hi,wt),at(hi-1.1,wt),at(hi-1.1,Y0),.24,0)}
  const ag=keep(new BufferGeometry);ag.setAttribute('position',new Float32BufferAttribute(v,3));ag.setAttribute('color',new Float32BufferAttribute(c,4));const am=keep(new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:DoubleSide,...cl})),me=new Mesh(ag,am);me.renderOrder=1;root.add(me);each.push(p=>{am.opacity=seg(p,.76,.79);me.visible=p>.76&&!getUp()});
  return{over:me}}
/* вход, водосток и свет. Настоящих источников до трёх, остальное — накладки */
export const out=(P,{inst,keep,lam,tex,b,box,low,only,plain,cl,each})=>{const S=SIDES(P)[0],gr=only?[]:plain,o={dy:.4,vr:0},s=S[P.door.side],xd=P.xd,Z=s.p+s.n*FAC;
  /* порог, коврик, плоский козырёк */b(xd,.1,Z+.72,2.1,.2,1.3,'#b9b8b3',.772,.782,{g:2,to:gr,vr:0});b(xd,2.66,Z+.7,2.2,.08,1.4,ST,.782,.792,{dz:1.2,vr:0});b(xd,.215,Z+.75,1,.03,.6,'#3a3d40',.79,.795,{to:gr,vr:0});
  /* желоба вдоль карнизов и квадратные трубы по углам */
  if(P.roof==='gable'){for(const e of eaves(P)){const p=e.at((e.a+e.b)/2,-P.ov/Math.cos(P.pitch)-.09,.06),l=e.b-e.a;b(p[0],p[1],p[2],e.g.ry?.11:l,.1,e.g.ry?l:.11,FRAME,.786,.796,{dy:.5,vr:0})}
    const X=P.L/2,Zb=-P.W/2,Zf=P.W/2,zm=Zf-P.C,pp=[],y=P.wallTop+.1-P.ov*Math.tan(P.pitch),pipe=(x,z,dx,dz)=>{const px=x+dx*(FAC+.06),pz=z+dz*(FAC+.06);b(px,(y+.1)/2,pz,.075,y-.1,.075,FRAME,.79,.8,{g:2,vr:0});const l=P.ov-FAC;b(px+dx*l/2,y-.02,pz+dz*l/2,dx?l+.075:.075,.075,dz?l+.075:.075,FRAME,.79,.8,{vr:0})};
    pipe(-X+.12,Zb,0,-1);pipe(X-.12,Zb,0,-1);if(!P.B){pipe(-X+.12,Zf,0,1);pipe(X-.12,Zf,0,1)}else{pipe(-X,Zf-.12,-1,0);if(P.shape==='uu')pipe(X,Zf-.12,1,0);else pipe(X-.12,zm,0,1);pipe(-X+P.B,Zf-.12,1,0);if(P.shape==='uu')pipe(X-P.B,Zf-.12,-1,0)}}
  if(P.roof==='hip'){const X=P.L/2+P.ov,Q=P.W/2+P.ov,y=P.wallTop+.1-P.ov*Math.tan(P.pitch);for(const e of[-1,1]){b(0,y+.02,e*(Q+.09),X*2+.2,.1,.12,FRAME,.786,.796,{dy:.5,vr:0});b(e*(X+.09),y+.02,0,.12,.1,Q*2+.08,FRAME,.786,.796,{dy:.5,vr:0});for(const a of[-1,1]){const px=a*(P.L/2-.12),pz=e*(P.W/2+FAC+.06),l=P.ov-FAC;b(px,(y+.1)/2,pz,.075,y-.1,.075,FRAME,.79,.8,{g:2,vr:0});b(px,y-.02,pz+e*l/2,.075,.075,l,FRAME,.79,.8,{vr:0})}}}
  /* светильник в козырьке, настенные лампы, низкие фонари у дорожки */
  const bu=[],ha=[],wa=[],bg=only?[]:bu,hg=only?[]:ha,flat=quat(-Math.PI/2,0,0),down=quat(Math.PI/2,0,0);bu.push({x:xd,y:2.615,z:Z+.75,sx:.12,sy:.12,sz:1,q:down,t0:.79,t1:.8});ha.push({x:xd,y:.225,z:Z+.85,sx:2.4,sy:2.4,sz:1,q:flat});wa.push({x:xd,y:1.35,z:Z+.075,sx:2,sy:2.5,sz:1});
  const wall=(k,u)=>{const q=S[k],e=quat(0,q.ry,0),[x,z]=q.at(u,FAC+.07),[x2,z2]=q.at(u,FAC+.075);b(x,2.25,z,.09,.26,.09,ST,.79,.8,{vr:0,dy:.4});for(const y of[2.383,2.117])bu.push({x,y,z,sx:.075,sy:.075,sz:1,q:y>2.2?flat:down,t0:.79,t1:.8});wa.push({x:x2,y:1.12,z:z2,sx:1.5,sy:2.3,sz:1,q:e})};
  {const q=S[P.side],a=Math.min(...P.pane.map(p=>p[0]))-q.c-.45,e=Math.max(...P.pane.map(p=>p[1]))-q.c+.45;if(e<q.len/2-.25)wall(P.side,e);if(a>-q.len/2+.25&&!(P.side===P.door.side&&Math.abs(a+q.c-xd)<1.35))wall(P.side,a)}
  for(let i=0;i<6;i++){const z=Z+2.9+i*3,x=xd+(i&1?.95:-.95),T0=.8+i*.003,T1=T0+.01;b(x,.2,z,.08,.44,.08,FRAME,T0,T1,{...o,to:gr});b(x,.5,z,.16,.03,.16,FRAME,T0,T1,{...o,to:gr});for(const r of[0,Math.PI/2])bg.push({x,y:.45,z,sx:.075,sy:.07,sz:1,q:quat(0,r+.4,0),t0:T0,t1:T1});hg.push({x,y:.06,z,sx:2.7,sy:2.7,sz:1,q:flat})}
  lamps(P,{inst,keep,lam,tex,box,low,only,cl,each},{bu,ha,wa,bg,hg,gr})};
/* лампы, круги света на земле и полосы на стене. Общее для всех домов */
export const lamps=(P,{inst,keep,lam,tex,box,low,only,cl,each},{bu,ha,wa,bg,hg,gr})=>{const add={transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,...cl},bm=keep(new MeshBasicMaterial({color:'#dcd8cf',side:DoubleSide,...cl})),hm=keep(new MeshBasicMaterial({map:tex.spot,color:'#000',...add})),wm=keep(new MeshBasicMaterial({map:tex.scal,color:'#000',...add})),pl=keep(new PlaneGeometry(1,1)),no={cast:false,receive:false};
  inst(pl,bm,bu,no);if(only){inst(pl,bm,bg,no,low);inst(box,keep(lam({})),gr,undefined,low)}const hl=[inst(pl,hm,ha,no),inst(pl,wm,wa,no),only&&inst(pl,hm,hg,no,low)].filter(Boolean),off=new Color('#a9a7a0'),lit=new Color('#ffe6bd'),am=new Color('#ffb06a');hl.forEach(h=>h.mesh.renderOrder=2);
  each.push((p,l)=>{const k=io(seg(l,.875,.895))*(P.ready==='eng'?1:0);bm.color.copy(off).multiplyScalar(lerp(1,.3,seg(l,.82,.875))).lerp(lit,k);hm.color.copy(am).multiplyScalar(k*.2);wm.color.copy(am).multiplyScalar(k*.5);for(const h of hl)h.mesh.visible=k>0})};
/* терраса у гостиной: доска 14 см, обеденный стол и кашпо. На маленькой — столик на двоих */
export const terrace=(P,{b})=>{const{x0,x1,z0,z1}=P.ter,n=Math.round((z1-z0)/.145),w=(z1-z0)/n,t=.812,G='#c2beb4';b((x0+x1)/2,.1,(z0+z1)/2,x1-x0-.12,.2,z1-z0-.12,'#3b2f26',.806,.812,{g:2,vr:0});
  for(let i=0;i<n;i++){const q=.79+i/n*.018;b((x0+x1)/2,.235,z0+(i+.5)*w,x1-x0,.05,w-.006,'#86684c',q,q+.008,{dx:2.2,vr:.07})}
  const y=.26,B=(x,Y,z,a,h,d,c)=>b(x,y+Y,z,a,h,d,c,t,t+.008,{dy:.5,vr:0}),L=x1-x0,D=z1-z0,WD='#8a6a4c',big=L>=4.6&&D>=2.8,s0=P.slot.x0,s1=P.slot.x1,/* стол сбоку от раздвижной двери, если место есть */cx=P.shape==='shift'?(s1+x1)/2-.2:big?x1-Math.max(1.75,Math.min(2.4,(x1-s1)/2+.9)):x1-1.3,cz=P.shape==='shift'?(z0+z1)/2+.25:D>4?z0+D*.6:(z0+z1)/2+.3,tw=big?2.3:.8;
  B(cx,.735,cz,tw,.035,big?.95:.8,WD);for(const a of[-1,1])for(const c of[-1,1])B(cx+a*(tw/2-.12),.36,cz+c*(big?.38:.3),.05,.72,.05,ST);if(big)B(cx,.69,cz,2.02,.05,.05,ST);
  const chair=(x,z,dx,dz)=>{B(x,.44,z,.46,.035,.44,G);B(x+dx*.21,.7,z+dz*.21,dx?.03:.46,.36,dz?.03:.44,G);for(const e of[-1,1])for(const f of[-1,1])B(x+e*.2,.21,z+f*.19,.025,.44,.025,ST)};if(big)for(const a of[-.72,0,.72])for(const c of[-1,1])chair(cx+a,cz+c*.72,0,c);else for(const a of[-1,1])chair(cx+a*.72,cz,a,0);
  /* кашпо со злаками */const R=rng(33),pots=[[x0+.42,z1-.42],[x1-.42,z0+.5]];for(const[px,pz]of pots){B(px,.26,pz,.5,.52,.5,ST);for(let i=0;i<44;i++){const a=R()*6.3,r=R()*.18,h=.45+R()*.5;b(px+Math.cos(a)*r*1.5,y+.52+h/2,pz+Math.sin(a)*r*1.5,.012,h,.012,R()<.3?'#a89f6b':'#66784a',t,t+.008,{q:quat(Math.sin(a)*.22,0,-Math.cos(a)*.22),vr:.1,dy:.5})}}};
