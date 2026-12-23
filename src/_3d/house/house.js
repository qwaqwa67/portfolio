/* Дом и участок по параметрам. Время каждой детали записано в её окне [t0,t1].
   Дом состоит из секций (SEC). Главная строит их вместе одной сценой, конструктор — каждую отдельно, поэтому меняет только нужную. */
import{Group,Mesh,BoxGeometry,PlaneGeometry,BufferGeometry,Float32BufferAttribute,ExtrudeGeometry,Shape,Path,MeshLambertMaterial,MeshBasicMaterial,
  InstancedBufferAttribute,DynamicDrawUsage,Plane,Vector3,Color,Matrix4,Quaternion,DoubleSide,AdditiveBlending}from'three';
import{Parts,quat}from'./parts.js';
import{masonry,cut,SIDES,ROW,T,Y0,FAC,RIM}from'./plan.js';
import{rng,seg,lerp,out3,io,clamp}from'./util.js';
import*as TX from'./textures.js';
import{site}from'./site.js';
import{facade as shiftFacade,out as shiftOut,terrace as shiftTerrace,snow as shiftSnow}from'./shift.js';
import{grassCards,twigCards}from'./cards.js';
import{glassMat,glassGeo}from'./glass.js';
import{places}from'./layout.js';
import{Geo,furnish}from'./furnish.js';
export const SEC=['site','shell','roof','win','facade','out','terrace','garage','sauna','inner','snow'];
export const WOOD='#c49a6c',FRAME='#23272a',PAVE='#b9b8b3';

/* генератор: между частями дома отдаёт управление странице, чтобы прокрутка не замирала */
export const TEXN=['block','ceram','osb','plaster','wood','wool','glue','mesh','spot','scal','soft','slate','plank'];
/* карточки травы и веток: рисуются дольше остальных, поэтому по частям */
export const TEXC={grass:grassCards,twig:twigCards};
/* only — одна секция; tex — общие текстуры; cutP — плоскость «снять крышу»: добавляется материалам дома */
export function*buildHouse(P,{grass=1,only=null,tex=null,cutP=null}={}){
  const on=k=>only?only===k:k!=='inner'&&k!=='snow',ownTex=!tex;
  const root=new Group,low=new Group;root.add(low);let up=0,over=null;
  const R=rng(20261222),{L,W}=P,hx=L/2,hz=W/2,parts=[],each=[],trash=[],shift=P.shape==='shift',SS=SIDES(P),S=SS[0],roofF=P.fp[P.floors-1];
  const keep=o=>(trash.push(o),o);
  const box=keep(new BoxGeometry(1,1,1));
  const cl=cutP&&only!=='site'?{clippingPlanes:[cutP],clipShadows:true}:{};
  const lam=o=>keep(new MeshLambertMaterial(Object.assign({},cl,o)));const mats={};
  if(ownTex){tex={};for(const k of TEXN){tex[k]=keep(TX[k]());yield}for(const k in TEXC){const q=tex[k]=yield*TEXC[k]();q.forEach(keep)}tex.grain=keep(TX.noise(1,206,255,2,3800));tex.gravel=keep(TX.noise(2,150,255,4.5,2600));tex.conc=keep(TX.noise(6,226,255,2,3000))}
  const{grain,gravel:gravelT}=tex;
  const vary=(s=.05)=>1-s+R()*s*2;
  const plain=[]; /* все простые деревянные, металлические и бетонные детали — одним вызовом отрисовки */
  const b=(x,y,z,sx,sy,sz,c,t0,t1,o={})=>{const i=Object.assign({x,y,z,sx,sy,sz,c,t0,t1,v:vary(o.vr===undefined?.03:o.vr)},o);(o.to||plain).push(i);return i};
  const inst=(geo,mat,items,o,to=root)=>{if(!items.length)return null;const p=new Parts(geo,mat,items,o);parts.push(p);to.add(p.mesh);return p};
  const solid=(w,h,d,x,y,z,mat,to=root,k=3)=>{const g=new BoxGeometry(w,h,d),uv=g.attributes.uv,n=g.attributes.normal,q=g.attributes.position;
    for(let i=0;i<uv.count;i++){const X=q.getX(i)+x,Y=q.getY(i)+y,Z=q.getZ(i)+z;if(Math.abs(n.getY(i))>.5)uv.setXY(i,X/k,Z/k);else if(Math.abs(n.getX(i))>.5)uv.setXY(i,Z/k,Y/k);else uv.setXY(i,X/k,Y/k)}
    keep(g);const m=new Mesh(g,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;to.add(m);return m};

  /* скат: сторона sd, вдоль дома x, вверх по скату s, наружу n */
  const A=P.pitch,ca=Math.cos(A),sa=Math.sin(A),ov=P.ov,sEnd=hz/ca,s0=-ov/ca,len=sEnd-s0,X=hx+ov,ZZ=hz+ov,ye=P.wallTop+.1+s0*sa;
  const slope=(sd,x,s,n)=>[x,P.wallTop+.1+s*sa+n*ca,sd*(hz-s*ca+n*sa)],sq=sd=>quat(sd*A,0,0);
  const on2=(sd,x,s,n,sx,sy,sz,c,t0,t1,o={})=>{const[a,y,z]=slope(sd,x,s,n);return b(a,y,z,sx,sy,sz,c,t0,t1,Object.assign({q:o.tilt?quat(sd*(A-o.tilt),0,0):sq(sd)},o))};
  /* шатёр вальмы: четыре грани на высоте n над стропилами, с юбкой вниз */
  const hipGeo=(n,skirt,inset=0)=>{const x=X-inset,z=ZZ-inset,y=ye+n/ca,t=y+z*Math.tan(A),r=x-z,v=[],u=[];const f=(...q)=>{for(const[a,c,d]of q){v.push(a,c,d);u.push((a+d)/3,c/3)}};
    for(const e of[1,-1]){const a=[-x*e,y,z*e],c=[x*e,y,z*e],d=[r*e,t,0],g=[-r*e,t,0];f(a,c,d,a,d,g);f([x*e,y,z*e],[x*e,y,-z*e],[r*e,t,0]);
      const w=y-skirt;f([-x*e,w,z*e],[x*e,w,z*e],[x*e,y,z*e],[-x*e,w,z*e],[x*e,y,z*e],[-x*e,y,z*e]);f([x*e,w,z*e],[x*e,w,-z*e],[x*e,y,-z*e],[x*e,w,z*e],[x*e,y,-z*e],[x*e,y,z*e])}
    const g=keep(new BufferGeometry);g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('uv',new Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
  /* отделка стен: штукатурка и доска красятся материалом, кирпич рисуется сразу своего цвета */
  const FT=P.facade,FUV=FT==='brick'?2.08:2.2;const facMat=o=>{if(FT==='brick'){if(ownTex||!tex.brick||tex.brickC!==P.facadeColor){const t=TX.brick(P.facadeColor);if(ownTex)tex.brick=keep(t);else{if(tex.brick)(tex.old||(tex.old=[])).push(tex.brick);tex.brick=t}tex.brickC=P.facadeColor}if(!tex.brickB){tex.brickB=TX.brickB();if(ownTex)keep(tex.brickB)}return lam(Object.assign({map:tex.brick,bumpMap:tex.brickB,bumpScale:2.2},o))}
    return lam(Object.assign({color:P.facadeColor,map:FT==='wood'?tex.wood:tex.plaster,bumpMap:FT==='wood'?tex.wood:tex.plaster,bumpScale:FT==='wood'?3:1.6},o))};
  const WT=P.walls==='gas'?['#eeece6',tex.block]:P.walls==='ceram'?['#cb8a68',tex.ceram]:['#dcbb8a',tex.osb];
  const px=hx+.7,pz=hz+.7;

  if(on('site'))yield*site(P,{b,inst,solid,lam,keep,tex,each,box,root,share:grass});
  if(on('shell')){yield;  /* ---------- стены ---------- */
  const m=masonry(P),tr=row=>{/* время ряда: 1-й этаж, плиты, 2-й этаж, фронтоны */const f=P.rows,g=P.rows+1;return row<f?.262+row/f*.052:row<g+f?.336+(row-g)/f*.05:.388+(row-m.rowsAll)*.0024};
  yield;
  const bl=m.blocks.map(o=>{const t=tr(o.row)+Math.min(1,o.d/(L/2))*.0055+R()*.0008,al=o.ax;return{x:o.x,y:o.y,z:o.z,sx:o.l,sy:o.h||ROW,sz:o.th,q:al?quat(0,Math.PI/2,0):undefined,dy:.9,t0:t,t1:t+.0065,c:'#eeece6',v:vary(.045)}});
  yield;
  /* внутри готового дома стены уже оштукатурены: блоки снаружи закрыл фасад */
  const fin=!!cutP&&P.ready!=='box';if(fin||P.walls!=='gas')bl.forEach(i=>i.c=fin?'#f1eee8':WT[0]);
  const st=P.walls==='frame'?bl.filter((x,i)=>m.blocks[i].strip):[],main=st.length?bl.filter((x,i)=>!m.blocks[i].strip):bl;
  const wm=lam({map:fin?tex.plaster:WT[1]}),sm=st.length&&lam({map:fin?tex.plaster:tex.grain}),wi=[inst(box,wm,main),st.length&&inst(box,sm,st)];let rw=false;
  /* в разобранном доме стены показываем до штукатурки: блоки или плиты каркаса */
  if(fin)mats.raw=on=>{if(on===rw)return false;rw=on;wm.map=on?WT[1]:tex.plaster;if(sm)sm.map=on?tex.grain:tex.plaster;const c=new Color;for(const q of wi)if(q){q.items.forEach((i,k)=>q.mesh.setColorAt(k,c.set(on?WT[0]:'#f1eee8').multiplyScalar(i.v)));q.mesh.instanceColor.needsUpdate=true}return true};
  for(const l of m.lintels)b(l.x,l.y,l.z,l.ax?T:l.l,ROW,l.ax?l.l:T,'#bdbab2',tr(l.row)+.001,tr(l.row)+.0075,{dy:.9});
  if(P.floors>1){const n=Math.round(L/1.2),w=(L-(P.walls==='frame'?.02:0))/n,dW=P.walls==='frame'?W-.02:W,y=P.floorY(0)+P.fh+P.slab/2,/* над гостиной высотой в два этажа перекрытия нет */dz=(a,e,d)=>shift&&P.light&&e>P.slot.x0-.1&&a<P.slot.x1+.1?[-1.2,w-.02,P.slab,d-2.4]:[0,w-.02,P.slab,d];for(let i=0;i<n;i++)b(-hx+(i+.5)*w,y,...dz(-hx+i*w,-hx+(i+1)*w,dW),P.walls==='frame'?WOOD:'#c6c3bb',.316+i*.0021,.322+i*.0021,{dy:2.2})}
  if(P.roof!=='flat')for(const s of[-1,1])b(0,P.wallTop+.05,s*(hz-.15),L,.1,.2,WOOD,.404,.414,{dy:.8});

  }
  if(on('roof')){yield;  /* ---------- крыша ---------- */
  const nr=Math.ceil(len/.33),st=len/nr,tr2=r=>.487+r/nr*.044,rc=P.roofColor,tm=mats.roof=lam({color:rc}),tt2=mats.tiles=lam({color:rc,map:tex.slate}),cap=[];/* у черепицы нет невидимых граней: снизу и под следующим рядом */const tileG=keep(new BoxGeometry(1,1,1));{const a=[...tileG.index.array];tileG.setIndex([...a.slice(0,18),...a.slice(24,30)])}
  if(P.roof==='gable'){const n=Math.round((L+.0)/.75);for(let i=0;i<=n;i++){const x=-hx+.05+i*(L-.1)/n,t=.422+i/n*.03;
    for(const sd of[-1,1])on2(sd,x,(s0+sEnd)/2,.1,.09,.2,len,WOOD,t,t+.01,{dy:1.5,vr:.07});
    b(x,P.wallTop+P.rise*.42,0,.05,.14,(hz*(1-.42))*2,WOOD,t+.005,t+.013,{dy:1.2,vr:.07})}
   for(const e of[-1,1])for(const sd of[-1,1])on2(sd,e*(X-.05),(s0+sEnd)/2,.1,.09,.2,len,WOOD,.455,.465,{dy:1.5});
   const nb=11;for(let i=0;i<nb;i++)for(const sd of[-1,1])on2(sd,0,s0+.12+i*(len-.2)/(nb-1),.225,X*2,.045,.08,'#d4ad80',.458+i*.0026,.468+i*.0026,{dy:1,vr:.06});
   /* настил и черепица волной снизу вверх */
   const tw=.335,nt=Math.round(X*2/tw),w=X*2/nt;
   for(let r=0;r<nr;r++)for(const sd of[-1,1])on2(sd,0,s0+(r+.5)*st,.255,X*2,.02,st+.005,'#b98d61',tr2(r)-.004,tr2(r)+.002,{dy:.3});
   const tiles=[];
   for(let r=0;r<nr;r++)for(const sd of[-1,1]){const off=r&1?w/2:0,cnt=r&1?nt+1:nt;for(let i=0;i<cnt;i++){let a=-X+i*w-off,e=a+w;a=Math.max(a,-X);e=Math.min(e,X);const x=(a+e)/2,[xx,y,z]=slope(sd,x,s0+(r+.5)*st+.02,.297),t=tr2(r)+Math.abs(x)/X*.004;
     tiles.push({x:xx,y,z,sx:e-a-.012,sy:.03,sz:st+.09,q:sd>0?quat(A-.085,0,0):quat(0,Math.PI,0).multiply(quat(A-.085,0,0)),dy:.7,t0:t,t1:t+.006,v:vary(.09)})}}
   inst(tileG,tt2,tiles,{cast:false});
   const nk=Math.round(X*2/.42);for(let i=0;i<nk;i++){const x=-X+(i+.5)*X*2/nk;for(const sd of[-1,1])on2(sd,x,sEnd-.1+.2,.345,X*2/nk+.01,.03,.3,rc,.536+i/nk*.01,.543+i/nk*.01,{dy:.7,vr:.05,to:cap})}
   /* торцевые и карнизные доски */
   for(const e of[-1,1])for(const sd of[-1,1])on2(sd,e*(X+.012),(s0+sEnd)/2,.14,.03,.32,len+.04,FRAME,.548,.556,{dy:.6,vr:0});
   for(const sd of[-1,1])on2(sd,0,s0-.012,.14,X*2+.05,.26,.03,FRAME,.548,.556,{dy:.6,vr:0});
   for(const e of[-1,1])b(e*(X+.012),P.wallTop+.1+sEnd*sa+.14/ca-.02,0,.032,.42,.26,FRAME,.548,.556,{dy:.6,vr:0});
  }
  if(P.roof==='hip'){ /* вальма: четыре ската, черепица обрезается по рёбрам */
    const F=[[0,ZZ,X],[Math.PI/2,X,ZZ],[Math.PI,ZZ,X],[-Math.PI/2,X,ZZ]],sl=ZZ/ca,qx=quat(A,0,0),qt=quat(A-.085,0,0),tiles=[];
    const pt=(ry,D,a,s,n)=>{const y=ye+s*sa+n*ca,z=D-s*ca+n*sa,c=Math.cos(ry),d=Math.sin(ry);return[a*c+z*d,y,-a*d+z*c]},qy=ry=>quat(0,ry,0);
    const pc=(ry,D,a,s,n,sx,sy,sz,c,t0,t1,o)=>{const[x,y,z]=pt(ry,D,a,s,n);return b(x,y,z,sx,sy,sz,c,t0,t1,Object.assign({q:qy(ry).multiply(qx)},o))};
    F.forEach(([ry,D,H],fi)=>{const n=Math.round((H-ov)*2/.75);for(let i=0;i<=n;i++){const a=-(H-ov)+i*(H-ov)*2/n,sm=Math.min(sl,(H-Math.abs(a))/ca);if(sm<.4)continue;const t=.422+i/n*.03;pc(ry,D,a,sm/2,.1,.08,.18,sm,WOOD,t,t+.01,{dy:1.5,vr:.07})}
      const nb=Math.ceil(sl/.62);for(let i=0;i<nb;i++){const s=.12+i*(sl-.3)/nb,h=H-s*ca;if(h>.2)pc(ry,D,0,s,.215,h*2-.1,.04,.08,'#d4ad80',.458+i*.0026,.468+i*.0026,{dy:1,vr:.06})}
      const nr=Math.ceil(sl/.33),st=sl/nr,tw=.335;for(let r=0;r<nr;r++){const h=H-(r+.5)*st*ca;if(h<.06)continue;const off=r&1?tw/2:0,i0=Math.floor((-h+off)/tw),i1=Math.ceil((h+off)/tw);
        for(let i=i0;i<i1;i++){const a=Math.max(-h,i*tw-off),e=Math.min(h,i*tw-off+tw);if(e-a<.03)continue;const x=(a+e)/2,q=pt(ry,D,x,(r+.5)*st+.02,.297),t=.487+r/nr*.044+Math.abs(x)/H*.004;
          tiles.push({x:q[0],y:q[1],z:q[2],sx:e-a-.012,sy:.03,sz:st+.09,q:qy(ry).multiply(qt),dy:.7,t0:t,t1:t+.006,v:vary(.09)})}}
      pc(ry,D,0,-.012,.14,H*2+.05,.26,.03,FRAME,.548,.556,{dy:.6,vr:0});
      const[xs,,zs]=pt(ry,D-ov/2,0,0,0);b(xs,ye+.03,zs,fi&1?ov:X*2,.03,fi&1?ZZ*2:ov,'#d8d4cb',.545,.553,{dy:.3,vr:0})});
    inst(tileG,tt2,tiles,{cast:false});
    const dk=new Mesh(hipGeo(.255,.05,.02),tm);dk.castShadow=dk.receiveShadow=true;root.add(dk);each.push(p=>{const k=seg(p,.483,.527);dk.visible=k>0});
    for(const a of[-1,1])for(const c of[-1,1])b(a*(X+.01),ye+.13,c*(ZZ+.01),.13,.36,.13,FRAME,.55,.557,{dy:.5,vr:0});
    /* коньковые планки по рёбрам и коньку */
    const top=ye+ZZ*Math.tan(A),r=X-ZZ,mk=new Matrix4,vx=new Vector3,vy=new Vector3,vz=new Vector3;
    for(const a of[-1,1])for(const c of[-1,1]){const E=new Vector3(a*X,ye,c*ZZ),V=new Vector3(a*r,top,0),ln=E.distanceTo(V),k=Math.round(ln/.42);vx.copy(V).sub(E).normalize();vz.crossVectors(vx,new Vector3(0,1,0)).normalize();vy.crossVectors(vz,vx).normalize();const q=new Quaternion().setFromRotationMatrix(mk.makeBasis(vx,vy,vz));
      for(let i=0;i<k;i++){const m=(i+.5)/k,t=.534+i/k*.01;b(lerp(E.x,V.x,m)+vy.x*.29,lerp(E.y,V.y,m)+vy.y*.29,lerp(E.z,V.z,m)+vy.z*.29,ln/k+.02,.17,.26,rc,t,t+.007,{q:q.clone(),dy:.7,vr:.05,to:cap})}}
    if(r>.1){const k=Math.max(1,Math.round(r*2/.42));for(let i=0;i<k;i++)for(const sd of[-1,1])b(-r+(i+.5)*r*2/k,top+.315/ca-.02,sd*.12,r*2/k+.01,.03,.3,rc,.544,.55,{q:sq(sd),dy:.7,vr:.05,to:cap})}}
  if(P.roof==='flat'){ /* плоская: плиты, светлая мембрана и парапет с тонкой металлической накрывкой */
    const y=P.wallTop,L=roofF.L,cx=roofF.cx,hx=L/2,n=Math.round(L/1.2),w=(L-.7)/n;for(let i=0;i<n;i++)b(cx-hx+.35+(i+.5)*w,y+.02,0,w-.01,.1,W-.7,P.walls==='frame'?WOOD:'#c6c3bb',.43+i*.003,.436+i*.003,{dy:2});
    const me=solid(L-.62,.1,W-.62,cx,y+.12,0,mats.memb=lam({color:'#ffffff',map:grain}));mats.memb.color.copy(new Color(rc)).lerp(new Color('#b6b7b5'),.84);each.push(p=>{const k=io(seg(p,.487,.53));me.visible=k>0;me.scale.x=Math.max(k,.001);me.position.x=cx-(1-k)*(L-.62)/2});
    const o=FAC+.03,t=.536,f=shift?RIM:0,h=.035;for(const e of[-1,1]){const q=e>0?f:0;b(cx,y+P.para+h/2,e*(hz+(o+q-T-.06)/2),L+o*2,h,T+.06+o+q,rc,t,t+.01,{dy:.6,vr:0,to:cap});b(cx+e*(hx+(o-T-.06)/2),y+P.para+h/2,0,T+.06+o,h,W-T*2-.12,rc,t+.004,t+.014,{dy:.6,vr:0,to:cap})}
    /* дымоход: тёмная металлическая труба, рядом низкий короб вентиляции */
    const q=P.chim;b(q.x,(q.y0+q.y1)/2,q.z,.3,q.y1-q.y0,.3,FRAME,.55,.557,{dy:.6,vr:0});b(q.x,q.y1+.06,q.z,.4,.05,.4,FRAME,.553,.559,{dy:.6,vr:0});b(q.x+2.6,y+.42,q.z-.6,.9,.5,.7,'#8f9395',.55,.557,{dy:.6,vr:0})}
  cap.forEach(i=>{i.c='#ffffff'});inst(box,tm,cap);
   /* труба */
  if(P.roof!=='flat'){const{x:cx,z:cz,y0,y1}=P.chim,n2=Math.max(3,Math.ceil((y1-y0)/.1));for(let i=0;i<n2;i++){const o=i&1?.02:0;b(cx,y0+(i+.5)*.1,cz,.72-o,.098,.56-o,'#a85a3b',.53+i/n2*.018,.536+i/n2*.018,{dy:.6,vr:.09})}
   b(cx,y0+n2*.1+.04,cz,.86,.08,.7,'#77797a',.55,.556,{dy:.5})}
  }
  const marks=[];if(!only){yield;  /* ---------- стена в разрезе: пирог на правой стене у угла ---------- */
  const z0=hz-1.9,cw=1.85,zc=z0+cw/2,yc=Y0+1.3,ch=2.5;
  {const add=(th,off,far,mat,h,d)=>{const g=keep(new BoxGeometry(th,h,cw-d)),uv=g.attributes.uv,q=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,q.getZ(i)/1+.5,q.getY(i)/1+.5);const me=new Mesh(g,mat);me.castShadow=me.receiveShadow=true;root.add(me);
      const y=yc-(ch-h)/2;marks.push([far,y+h/2,zc]);
      each.push(p=>{const a=seg(p,.566,.60),z=seg(p,.655,.682),k=io(a)*(1-io(z));me.visible=p>.558&&p<.76;const s=Math.min(1,seg(p,.558,.566));me.position.set(P.fp[0].x1+off+far*k,y,zc);me.scale.set(1,lerp(.02,1,out3(s)),1);if(s<1)me.position.y=y-h/2+h/2*lerp(.02,1,out3(s))})};
    marks.push([0,yc+ch/2,zc]);
    add(.012,.008,.5,lam({color:'#b9b6ae',map:tex.glue}),ch,0);add(.1,.064,1.15,lam({color:'#dcc379',map:tex.wool}),ch-.18,0);
    const mm=lam({color:'#f3f7fa',map:tex.mesh,transparent:true,alphaTest:.35,side:DoubleSide});add(.004,.117,1.8,mm,ch-.36,0);add(.012,.125,2.4,lam({color:P.facadeColor,map:tex.plaster}),ch-.54,0)}

  }
  if(on('win')){yield;  /* ---------- окна, двери ---------- */
  const glassI=[],rooms=[],spotI=[],sr=rng(451);let wi=0,no=0;
  const wins=P.op.map((o,i)=>i).sort((a,c)=>P.op[a].fl-P.op[c].fl);
  for(const oi of wins){const o=P.op[oi],s=SS[o.fl][o.side],y0=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,t=.684+wi++/wins.length*.022,q=quat(0,s.ry,0),[da,dz]=s.at(0,1.6),[ba,bz]=s.at(0,0),go={q,t0:t,t1:t+.013,dx:da-ba,dz:dz-bz};
    const put=(u,y,d,su,sy,sd,c,x={})=>{const[a,z]=s.at(u,d);return b(a,y,z,su,sy,sd,c,t,t+.013,Object.assign({q,dx:da-ba,dz:dz-bz,vr:0},x))};
    const pane=(u,y,w,h,sill,H,open)=>{const[x,z]=s.at(u,-.1);glassI.push({x,y,z,sx:w,sy:h,sz:1,...go});rooms.push([sr(),sill,H,open?1:0])};
    const D=-.1,f=.06,door=o.type==='door';
    if(o.sill)put(o.u,y0+.012,FAC/2,o.w+.1,.03,.28,FRAME,{t0:.77,t1:.776,dx:0,dz:0,dy:0});
    for(const e of[-1,1])put(o.u+e*(o.w/2-f/2),y0+h/2,D,f,h,.09,FRAME);if(!(o.tall&&o.fl))put(o.u,y0+f/2,D,o.w,f,.09,FRAME);if(!(o.tall&&!o.fl))put(o.u,y0+h-f/2,D,o.w,f,.09,FRAME);
    if(door){put(o.u-.12,y0+h/2,D,.8,h-.1,.06,'#9a6a40');for(let k=0;k<7;k++)put(o.u-.46+k*.113,y0+h/2,D+.033,.012,h-.14,.01,'#5f3f25');put(o.u+.2,y0+1.1,D+.08,.03,1.1,.03,'#23272a');put(o.u+.31,y0+h/2,D,.05,h,.09,FRAME);pane(o.u+.44,y0+h/2,.2,h-.1,0,P.fh-.1,1);continue}
    const cols=o.w>3.2?3:o.w>1.3?2:1;for(let k=1;k<cols;k++)put(o.u-o.w/2+o.w*k/cols,y0+h/2,D,.06,h,.085,FRAME);
    if(o.tall){if(o.fl){put(o.u,P.floorY(1)-.14,D,o.w,.07,.09,FRAME);pane(o.u,(Y0+y0+h)/2,o.w-.08,y0+h-Y0-.08,0,y0+h-Y0+.15,1)}}
    else pane(o.u,y0+h/2,o.w-.08,h-.08,o.sill*ROW,P.fh-.1,o.fl===0&&o.w>2.8);
    if(o.fl===0){const[xs,zs]=s.at(o.u,FAC+1.25);spotI.push({x:xs,y:o.type==='slide'&&o.side==='front'?.305:.075,z:zs,sx:s.ax?3.4:o.w*1.9,sy:s.ax?o.w*1.9:3.4,sz:1,q:quat(-Math.PI/2,0,0),k:rooms.length-(o.tall?0:1)})}}
  const lit=new InstancedBufferAttribute(new Float32Array(rooms.length),1);lit.setUsage(DynamicDrawUsage);
  const gl=inst(keep(glassGeo(rooms,lit)),keep(glassMat(cl)),glassI,{cast:false,receive:false});if(gl){gl.mesh.renderOrder=1}
  const addM=o=>keep(new MeshBasicMaterial(Object.assign({blending:AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false},cl,o)));
  yield;
  const sp=inst(keep(new PlaneGeometry(1,1)),addM({map:tex.spot}),spotI,{cast:false,receive:false});
  /* окна загораются по одному: сначала первый этаж. Сила света разная, две-три комнаты остаются тёмными */
  const R7=rng(77),N=rooms.length,seq=rooms.map((o,i)=>[i,(glassI[i].y>P.fh?.5:0)+R7()]).sort((a,c)=>a[1]-c[1]).map(x=>x[0]),pow=rooms.map(r=>r[2]>4||r[3]?.95:.62+R7()*.5);
  if(N>6)for(let k=0,m=N>12?3:2;k<m;k++){const i=(5+k*Math.floor(N/m*.9)+1)%N;if(!rooms[i][3])pow[i]=.03}
  const tc=new Color;let lk=-1;each.push((p0,p)=>{const key=p<.87?0:p;if(key===lk)return;lk=key;for(let i=0;i<N;i++){const n=seq.indexOf(i),t=.872+n/N*.05;lit.array[i]=io(seg(p,t,t+.012))*pow[i]}lit.needsUpdate=true;
    if(sp){sp.mesh.visible=p>.87;spotI.forEach((i,n)=>sp.mesh.setColorAt(n,tc.set('#ffb067').multiplyScalar(lit.array[Math.min(i.k,N-1)]*.13)));sp.mesh.instanceColor.needsUpdate=true}});
  }
  if(on('facade')&&shift){yield;const q=yield*shiftFacade(P,{b,inst,solid,keep,lam,tex,each,root,box,cl,cutP,facMat,FUV,mats,getUp:()=>up});over=q.over;
  }else if(on('facade')){yield;  /* ---------- фасад: поднимается снизу вверх плоскостью отсечения ---------- */
  const clip=new Plane(new Vector3(0,-1,0),0),fm=mats.facade=facMat({clippingPlanes:cutP?[clip,cutP]:[clip],clipShadows:true}),top=P.ridge+.2;
  const fac=new Group;root.add(fac);
  for(const k in S){const s=S[k],e=s.ax?s.len/2:s.len/2+FAC,sh=new Shape;sh.moveTo(-e,Y0);sh.lineTo(e,Y0);
    if(P.roof!=='gable'){const yt=P.wallTop+(P.para||.02);sh.lineTo(e,yt);sh.lineTo(-e,yt)}else if(s.ax){const yt=P.wallTop+.08;sh.lineTo(e,yt);sh.lineTo(0,yt+e*Math.tan(A));sh.lineTo(-e,yt)}else{const yt=P.wallTop+.02;sh.lineTo(e,yt);sh.lineTo(-e,yt)}sh.closePath();
    const sg=k==='right'||k==='back'?-1:1; /* локальный x стены смотрит в другую сторону, чем мировая ось */
    for(const o of P.op){if(o.side!==k)continue;const y=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,u=o.u*sg,q=new Path;q.moveTo(u-o.w/2,y);q.lineTo(u-o.w/2,y+h);q.lineTo(u+o.w/2,y+h);q.lineTo(u+o.w/2,y);q.closePath();sh.holes.push(q)}
    const g=keep(new ExtrudeGeometry(sh,{depth:FAC,bevelEnabled:false})),uv=g.attributes.uv,q=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(q.getX(i)+q.getZ(i))/FUV,q.getY(i)/FUV);
    const me=new Mesh(g,fm),[x,z]=s.at(0,0);me.position.set(x,0,z);me.rotation.y=s.ry;me.castShadow=me.receiveShadow=true;fac.add(me)}
  each.push(p=>{const k=seg(p,.708,.764);fac.visible=k>0;clip.constant=lerp(Y0,top,k)+up});mats.clip=y=>{clip.constant+=y};
  {const rv=[];for(const o of P.op){const s=SS[o.fl][o.side],y0=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,q=quat(0,s.ry,0),put=(u,y,su,sy)=>{const[x,z]=s.at(u,FAC/2-.11);rv.push({x,y,z,sx:su,sy,sz:.3,q,t0:.716,t1:.726})};
    for(const e of[-1,1])put(o.u+e*(o.w/2-.01),y0+h/2,.025,h);put(o.u,y0+h-.012,o.w,.025)}inst(box,mats.reveal=lam({color:P.facadeColor}),rv)}
  yield;  /* мягкая тень под свесом и у цоколя: накладка с убывающей плотностью */
  {const v=[],c=[],q4=(A4,a0,a1)=>{const[p0,p1,p2,p3]=A4;for(const[q,a]of[[p0,a0],[p1,a0],[p2,a1],[p0,a0],[p2,a1],[p3,a1]]){v.push(...q);c.push(.05,.07,.1,a)}},ex=hx+FAC,ez=hz+FAC,g=.055,h=.95;
    const wall=(ax,e,y0,y1,a0,a1)=>ax?q4([[e*(ex+.012),y0,-ez],[e*(ex+.012),y0,ez],[e*(ex+.012),y1,ez],[e*(ex+.012),y1,-ez]],a0,a1):q4([[-ex,y0,e*(ez+g)],[ex,y0,e*(ez+g)],[ex,y1,e*(ez+g)],[-ex,y1,e*(ez+g)]],a0,a1);
    for(const e of[-1,1]){wall(0,e,.03,.8,.26,0);wall(1,e,.03,.8,.26,0);if(P.roof!=='flat')wall(0,e,P.wallTop+.02,P.wallTop-h,.46,0);if(P.roof==='hip')wall(1,e,P.wallTop+.02,P.wallTop-h,.46,0);
      if(P.roof==='gable')for(const s of[-1,1]){const x=e*(ex+.012),y=P.wallTop+.08,t=y+ez*Math.tan(A);q4([[x,y,s*ez],[x,t,0],[x,t-h*1.1,0],[x,y-h*1.1,s*ez]],.42,0)}}
    const ag=keep(new BufferGeometry);ag.setAttribute('position',new Float32BufferAttribute(v,3));ag.setAttribute('color',new Float32BufferAttribute(c,4));const am=keep(new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:DoubleSide,...cl})),me=new Mesh(ag,am);me.renderOrder=1;root.add(me);over=me;each.push(p=>{am.opacity=seg(p,.76,.79);me.visible=p>.76&&!up})}
  yield;  /* деревянная вставка: вертикальные рейки вокруг входа */
  {const w=.115,x1=1.05,n=Math.round(x1*2/w),y1=P.wallTop-.02,WI=FT==='wood'?'#4a4038':WOOD;for(let i=0;i<n;i++){const x=-x1+(i+.5)*x1*2/n;let iv=[[Y0,y1]];
      for(const o of P.op)if(o.side==='front'&&x>o.u-o.w/2-.03&&x<o.u+o.w/2+.03){const y=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW;iv=iv.flatMap(([a,c])=>y>=c||y+h<=a?[[a,c]]:[[a,y],[y+h,c]].filter(v=>v[1]-v[0]>.05))}
      for(const[a,c]of iv){const t=.762+i/n*.02;b(x,(a+c)/2,hz+FAC+.025,x1*2/n-.018,c-a,.045,WI,t,t+.01,{dz:1.1,vr:.09})}}}
  }
  if(on('out')&&shift){yield;shiftOut(P,{b,inst,keep,lam,tex,each,box,root,low,only,plain,cl})}else if(on('out')){yield;  /* крыльцо, козырёк, водосток; крыльцо и лампы у дорожки стоят на земле, когда фасад поднят */
  const gr=only?[]:plain;b(0,.1,hz+.85,2.3,.2,1.3,PAVE,.772,.782,{g:2,to:gr});b(0,2.72,hz+.78,2.5,.12,1.25,FRAME,.782,.792,{dz:1.2,vr:0});for(const e of[-1,1])b(e*1.12,1.4,hz+1.3,.07,2.52,.07,FRAME,.778,.788,{g:2,vr:0});
  if(P.roof!=='flat')for(const sd of[-1,1]){const[,y,z]=slope(sd,0,s0,.05);b(0,y,z+sd*.09,X*2+.08,.1,.12,FRAME,.786,.796,{dy:.5,vr:0});
    for(const e of[-1,1]){const x=e*(hx-.12);b(x,(y+.1)/2,sd*(hz+FAC+.06),.075,y-.1,.075,FRAME,.79,.8,{g:2,vr:0});b(x,y-.02,sd*(hz+FAC+.06+(Math.abs(z)-hz-FAC)/2),.075,.075,Math.abs(z)-hz-FAC,FRAME,.79,.8,{vr:0})}}
  /* фонарь у двери и две низкие лампы у дорожки. Светятся накладками, настоящий источник один — у входа */
  {const LP=[[.86,2.08,hz+FAC+.12,.62],[-1.02,.56,hz+3.1,1],[1.02,.56,hz+5,1]],bu=[],ha=[],bg=only?[]:bu,hg=only?[]:ha,o={dy:.4,vr:0};LP.forEach(([x,y,z],i)=>{const T0=.806+i*.004,T1=T0+.01;if(i){b(x,.24,z,.09,.5,.09,FRAME,T0,T1,{...o,to:gr});b(x,.66,z,.17,.035,.17,FRAME,T0,T1,{...o,to:gr})}else{b(x,y+.15,z,.15,.035,.15,FRAME,T0,T1,o);b(x,y-.13,z,.15,.035,.15,FRAME,T0,T1,o);b(x,y-.02,hz+FAC+.05,.05,.3,.05,FRAME,T0,T1,o)}
      (i?bg:bu).push({x,y,z,sx:.1,sy:i?.16:.24,sz:.1,t0:T0,t1:T1,...o});(i?hg:ha).push({x,y,z:z+.08,sx:1.1,sy:1.1,sz:1});hg.push({x,y:i?.07:.215,z:z+(i?0:.5),sx:i?3:2.6,sy:i?3:2.2,sz:1,q:quat(-Math.PI/2,0,0)})});
    const bm=keep(new MeshBasicMaterial({color:'#dcd8cf',...cl})),hm=keep(new MeshBasicMaterial({map:tex.spot,color:'#000',transparent:true,depthWrite:false,blending:AdditiveBlending,toneMapped:false,...cl}));inst(box,bm,bu,{cast:false,receive:false});if(only){inst(box,bm,bg,{cast:false,receive:false},low);inst(box,keep(lam({})),gr,undefined,low)}const pl=keep(new PlaneGeometry(1,1)),hl=[inst(pl,hm,ha,{cast:false,receive:false}),only&&inst(pl,hm,hg,{cast:false,receive:false},low)].filter(Boolean),off=new Color('#dcd8cf'),lit=new Color('#ffe9bd'),am=new Color('#ff9f45');
    each.push((p,l)=>{const k=io(seg(l,.875,.895));bm.color.copy(off).multiplyScalar(lerp(1,.32,seg(l,.82,.875))).lerp(lit,k);hm.color.copy(am).multiplyScalar(k*.5);for(const h of hl)h.mesh.visible=k>0})}
  if(P.roof==='hip')for(const e of[-1,1])b(e*(X+.09),ye+.05*ca,0,.12,.1,ZZ*2+.08,FRAME,.786,.796,{dy:.5,vr:0});
  }
  yield;
  /* терраса */
  if(P.ter&&on('terrace')&&shift)shiftTerrace(P,{b});
  else if(P.ter&&on('terrace')){const{x0,x1,z0:za,z1:zb}=P.ter,n=Math.round((zb-za)/.145),w=(zb-za)/n;b((x0+x1)/2,.1,(za+zb)/2,x1-x0-.12,.2,zb-za-.12,'#6d5237',.806,.812,{g:2});
    for(let i=0;i<n;i++){const t=.79+i/n*.018;b((x0+x1)/2,.235,za+(i+.5)*w,x1-x0,.05,w-.016,WOOD,t,t+.008,{dx:2.2,vr:.08})}
    /* стол и два стула */
    const c='#8d5c37',tx=x1-1.25,tz=zb-1.1,t=.812;b(tx,.98,tz,1.1,.05,.75,c,t,t+.008,{dy:.5});for(const e of[-1,1])b(tx+e*.42,.61,tz,.05,.7,.55,FRAME,t,t+.008,{dy:.5,vr:0});for(const e of[-1,1]){b(tx+e*.95,.7,tz,.45,.05,.45,c,t+.003,t+.01,{dy:.5});b(tx+e*1.16,.95,tz,.05,.55,.45,c,t+.003,t+.01,{dy:.5});for(const d of[-1,1])b(tx+e*.95+d*.18,.47,tz,.04,.45,.4,FRAME,t+.003,t+.01,{dy:.5,vr:0})}}
  if(P.gar&&on('garage')){const{x0,x1,z0,z1}=P.gar,H=2.85,w=x1-x0,d=z1-z0,xc=(x0+x1)/2,zc=(z0+z1)/2,t=.79,raw=P.ready==='box',gm2=mats.garage=raw?lam({color:WT[0],map:P.walls==='frame'?tex.osb:tex.block}):facMat(),k=raw?(P.walls==='frame'?1.2:.6):FUV,gx=1.5,gh=2.2;
    const W2=[];W2.push(solid(w,H-.2,.2,xc,(H-.2)/2,z0+.1,gm2,root,k),solid(.2,H-.2,d-.4,x0+.1,(H-.2)/2,zc,gm2,root,k),solid(.2,H-.2,d-.4,x1-.1,(H-.2)/2,zc,gm2,root,k),solid(w/2-gx,H-.2,.2,x0+(w/2-gx)/2,(H-.2)/2,z1-.1,gm2,root,k),solid(w/2-gx,H-.2,.2,x1-(w/2-gx)/2,(H-.2)/2,z1-.1,gm2,root,k),solid(gx*2,H-.2-gh,.2,xc,gh+(H-.2-gh)/2,z1-.1,gm2,root,k));
    each.push(p=>{const e=out3(seg(p,.79,.80));for(const m of W2){m.visible=e>0;m.scale.y=Math.max(e,.001);m.position.y=(m._y||(m._y=m.position.y))*e}});
    b(xc,.03,zc,w+.3,.1,d+.3,PAVE,t,t+.004,{vr:0});for(let i=0;i<5;i++)b(xc,.1+gh/5*(i+.5),z1-.13,gx*2-.06,gh/5-.025,.05,'#8f959a',t+.008+i*.001,t+.013+i*.001,{dz:.8,vr:.02});
    /* плоская крыша продолжается навесом до стены дома; у одноэтажной вальмы там карниз */
    const xr=P.roof==='hip'&&P.floors===1?x1+.15:-hx-FAC-.01;b((x0-.15+xr)/2,H-.09,zc,xr-x0+.15,.18,d+.3,'#cfccc4',.803,.812,{dy:1,vr:0});b((x0-.2+xr)/2,H+.03,zc,xr-x0+.2,.07,d+.4,FRAME,.806,.814,{dy:1,vr:0});
    b((x1-hx)/2-.3,.015,zc,1.1,.06,d,PAVE,t,t+.005,{vr:0})}
  if(P.sau&&on('sauna')){const{x0,x1,z0,z1}=P.sau,w=x1-x0,d=z1-z0,xc=(x0+x1)/2,zc=(z0+z1)/2,y0=.2,n=11,rh=.2,LG='#b98a5b',t=.79,top=y0+n*rh,hw=w/2+.35,pa=.56,rs=hw/Math.cos(pa),dd=d+.9;
    b(xc,.05,zc+.35,w+.3,.3,d+1.1,PAVE,t,t+.004,{vr:0});
    for(let i=0;i<n;i++){const y=y0+(i+.5)*rh,T0=t+.003+i*.0009,o={dy:.8,vr:.09},e=i&1?.16:0;for(const s of[-1,1]){b(xc,y,zc+s*(d/2-.1),w+e*2,rh-.022,.2,LG,T0,T0+.005,o);b(xc+s*(w/2-.1),y,zc,.2,rh-.022,d-.4+(.16-e)*2*1.2,LG,T0,T0+.005,o)}}
    for(let i=0;;i++){const y=(i+.5)*rh,h=w/2-y/Math.tan(pa)-.05;if(h<.15)break;for(const s of[-1,1])b(xc,top+y,zc+s*(d/2-.1),h*2,rh-.022,.2,LG,.804,.81,{dy:.6,vr:.08})}
    const ry=top+Math.tan(pa)*(w/2)+.06;for(const s of[-1,1]){const qz=quat(0,0,-s*pa),cx=xc+s*hw/2,cy=ry-Math.sin(pa)*rs/2;b(cx,cy,zc+.1,rs+.04,.09,dd,'#8d6a48',.808,.816,{q:qz,dy:1,vr:0});for(let i=0;i<8;i++){const m=(i+.5)/8;b(xc+s*hw*m,ry+.075-Math.sin(pa)*rs*m,zc+.1,rs/8+.03,.03,dd+.06,P.roofColor,.811+i*.0005,.817+i*.0005,{q:quat(0,0,-s*(pa-.06)),dy:1,vr:.05})}}
    b(xc-.55,y0+.98,z1+.03,.95,1.96,.07,'#6b4a30',.812,.818,{dz:.6,vr:0});b(xc-.25,y0+.98,z1+.08,.04,.3,.05,'#d8d5cd',.813,.818,{vr:0});b(xc+1,y0+1.35,z1+.03,1,.8,.07,FRAME,.812,.818,{dz:.6,vr:0});b(xc+1,y0+1.35,z1+.055,.84,.64,.04,'#4d6470',.812,.818,{dz:.6,vr:0});
    b(xc+.9,ry+.45,zc-.8,.24,1.3,.24,'#6f7375',.815,.82,{dy:.5,vr:0});b(xc+.9,ry+1.13,zc-.8,.36,.06,.36,FRAME,.815,.82,{dy:.5,vr:0})}
  if(on('inner')){yield;  /* ---------- планировка: пол, лестница, мебель и срез стен (видно, когда крыша снята) ---------- */
    const FL={live:'#d9b88f',bed:'#d9b88f',work:'#d9b88f',ward:'#d9b88f',hall:'#cfccc5',land:'#d9b88f',bath:'#b9cdd2',boil:'#c3c5c6'},CU='#3a3e43',HF=1.55,ex=P.ready==='box'?0:FAC;const caps=[];
    for(const r of P.rooms)b((r.x0+r.x1)/2,P.floorY(r.fl)+.006,(r.z0+r.z1)/2,r.x1-r.x0+.16,.012,r.z1-r.z0+.16,FL[r.k],undefined,undefined,{vr:.02});
    /* та же мебель, что в прогулке, но не выше среза стен */
    if(P.ready!=='box'){const g=new Geo;g.top=1.5;g.lo=true;yield*furnish(g,yield*places(P),{floorY:f=>P.floorY(f)+.013});const m=new Mesh(keep(g.geometry()),lam({vertexColors:true}));m.castShadow=m.receiveShadow=true;root.add(m)}
    if(P.stair&&P.ready!=='box'){const S0=P.stair,x=(S0.x0+S0.x1)/2,w=S0.x1-S0.x0,rise=S0.up/(S0.n+1);for(let i=0;i<S0.n;i++){const h=Math.min(1.5,(i+1)*rise),z=S0.z0-(i+.5)*S0.st;b(x,Y0+h/2,z,w,h,S0.st-.015,h<1.5?WOOD:'#9a7a56',undefined,undefined,{vr:0});
        const dn=(S0.n-i)/S0.n;b(x,P.floorY(1)+.02,z,w,.012,S0.st-.02,'#'+new Color('#c49a6c').multiplyScalar(1-dn*.62).getHexString(),undefined,undefined,{vr:0})}
      b(S0.x0-.03,P.floorY(1)+.5,S0.z0-S0.n*S0.st/2,.05,1,S0.n*S0.st,FRAME,undefined,undefined,{vr:0});b((S0.x0+S0.x1)/2,P.floorY(1)+.5,S0.z0+.03,w,1,.05,FRAME,undefined,undefined,{vr:0})}
    for(let fl=0;fl<P.floors;fl++){const y=P.floorY(fl)+HF-.012,it=[],c=(x,z,sx,sz)=>it.push({x,y,z,sx:sx+.012,sy:.012,sz:sz+.012,c:CU});
      for(const k in S){const s=S[k],h=s.ax?s.len/2-T:s.len/2+ex;let iv=[[-h,h]];for(const o of P.op)if(o.side===k&&o.fl===fl)iv=cut(iv,o.u-o.w/2,o.u+o.w/2);for(const[a,e]of iv){const[x,z]=s.at((a+e)/2,(ex-T)/2);s.ax?c(x,z,T+ex,e-a):c(x,z,e-a,T+ex)}}
      for(const w of P.inner){if(w.fl!==fl)continue;let iv=[[w.a,w.b]];for(const d of w.doors)iv=cut(iv,d-.42,d+.42);for(const[a,e]of iv)w.ax?c(w.c,(a+e)/2,.2,e-a):c((a+e)/2,w.c,e-a,.2)}
      if(fl===0)for(const[q,t]of[[P.gar,.2],[P.sau,.2]])if(q){const xc=(q.x0+q.x1)/2,zc=(q.z0+q.z1)/2,w=q.x1-q.x0,d=q.z1-q.z0;b(xc,(q===P.sau?.21:.09)+.006,zc,w-t*2,.012,d-t*2,q===P.sau?'#c9a274':'#c3c5c6',undefined,undefined,{vr:0});
        c(xc,q.z0+t/2,w,t);c(q.x0+t/2,zc,t,d-t*2);c(q.x1-t/2,zc,t,d-t*2);const g=q===P.gar?1.5:.48,gx=q===P.gar?xc:xc-.55;c((q.x0+gx-g)/2,q.z1-t/2,gx-g-q.x0,t);c((q.x1+gx+g)/2,q.z1-t/2,q.x1-gx-g,t)}
      caps.push(inst(box,keep(new MeshLambertMaterial({})),it,{cast:false}))}
    mats.caps=caps}
  if(on('snow')&&shift)shiftSnow(P,{solid,lam,tex});else if(on('snow')){ /* ---------- снег на крышах ---------- */
    const m=lam({color:'#fbfcfd',map:tex.plaster,emissive:'#23282e'});
    if(P.roof==='gable')for(const sd of[-1,1]){const g=solid(X*2-.04,.13,len+.02,0,0,0,m),[x,y,z]=slope(sd,0,(s0+sEnd)/2+.03,.4);g.position.set(x,y,z);g.quaternion.copy(sq(sd))}
    if(P.roof==='hip'){const g=new Mesh(hipGeo(.475,.17,-.03),m);g.castShadow=g.receiveShadow=true;root.add(g)}
    if(P.roof==='flat'){solid(L-.62,.14,W-.62,0,P.wallTop+.24,0,m);for(const e of[-1,1]){solid(L+.3,.07,T+.12,0,P.wallTop+P.para+.09,e*(hz-.05),m);solid(T+.12,.07,W-.8,e*(hx-.05),P.wallTop+P.para+.09,0,m)}}
    if(P.gar){const xr=P.roof==='hip'&&P.floors===1?P.gar.x1+.12:-hx-FAC-.02;solid(xr-P.gar.x0+.15,.13,P.gar.z1-P.gar.z0+.3,(xr+P.gar.x0-.15)/2,2.97,(P.gar.z0+P.gar.z1)/2,m,low)}
    if(P.sau){const{x0,x1,z0,z1}=P.sau,w=x1-x0,hw=w/2+.35,pa=.56,rs=hw/Math.cos(pa),xc=(x0+x1)/2,ry=2.4+Math.tan(pa)*(w/2)+.06;for(const s of[-1,1]){const g=solid(rs+.02,.12,z1-z0+.88,0,0,0,m,low);g.position.set(xc+s*(hw/2+.08),ry-Math.sin(pa)*rs/2+.17,(z0+z1)/2+.1);g.rotation.z=-s*pa}}
    solid(2.44,.08,1.18,0,2.82,hz+.78,m)}
  yield;
  inst(box,lam({}),plain);

  return{root,P,mats,marks:marks.map(([far,y,z])=>new Vector3(P.fp[0].x1+far,y,z)),
    /* p — стройка, l — время суток на той же шкале (на главной это одно и то же) */
    update(p,l=p,sm=1){let ch=false;for(const a of parts)ch=a.update(p)||ch;for(const f of each)f(p,l,sm);return ch},
    thin(){root.traverse(o=>{if(o.userData.n)o.geometry.instanceCount=Math.floor(o.userData.n*.55)})},
    /* поднять секцию вместе с её плоскостью среза; то, что стоит на земле, остаётся */
    lift(y){if(y===up)return false;if(mats.clip)mats.clip(y-up);up=y;root.position.y=y;low.position.y=-y;if(over)over.visible=!y;return true},
    dispose(){for(const a of parts)a.mesh.dispose();root.removeFromParent();trash.forEach(x=>x.dispose())}};
}
