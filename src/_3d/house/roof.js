/* Крыша: двускатная по частям дома со стыками, вальма, плоская по контуру. И терраса на плоской крыше с надстройкой над лестницей */
import{Mesh,BoxGeometry,PlaneGeometry,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Vector3,Color,Matrix4,Quaternion,DoubleSide}from'three';
import{quat}from'./parts.js';
import{T,FAC,RIM,rects,strips}from'./plan.js';
import{seg,lerp,io}from'./util.js';
export const WOOD='#c49a6c',FRAME='#23272a',SOF='#a8794e',ST='#2b2f33';
const SL='#c6c3bb',mk=new Matrix4,vx=new Vector3,vy=new Vector3,vz=new Vector3,UP=new Vector3(0,1,0);
/* поворот: ось x вдоль v, y как можно ближе к вертикали */
const along=(A,B)=>{vx.copy(B).sub(A).normalize();vz.crossVectors(vx,UP).normalize();vy.crossVectors(vz,vx).normalize();return new Quaternion().setFromRotationMatrix(mk.makeBasis(vx,vy,vz))};
/* точка ската части g: сторона sd, вдоль конька x, вверх по скату s, наружу n */
const slopeAt=(P,g,sd,x,s,n)=>{const ca=Math.cos(P.pitch),sa=Math.sin(P.pitch),z=sd*(g.hz-s*ca+n*sa),y=P.wallTop+.1+s*sa+n*ca;return g.ry?[g.cx-z,y,x]:[g.cx+x,y,g.cz+z]};
/* карнизные кромки: отрезки, вдоль которых идут желоб, доска и тень. at(x) → мир */
export const eaves=P=>P.gab.flatMap(g=>[1,-1].flatMap(sd=>g.span(sd,-P.ov).filter(q=>q[1]-q[0]>.3).map(([a,b])=>({g,sd,a,b,at:(x,d,n)=>slopeAt(P,g,sd,x,d,n),q:g.ry?quat(0,g.ry,0):undefined}))));
/* сплошной скат нужной толщины: многоугольник с вырезами под крылья. Из него же снег */
const sheet=(P,g,sd,n0,n1,inset=0)=>{const ca=Math.cos(P.pitch),t1=g.hz,ts=[-P.ov+inset];for(let i=0;i<=8;i++)ts.push(lerp(0,t1,i/8));if(g.o1)ts.push(-g.o1);if(P.B&&!g.ry)ts.push(P.B/2);ts.sort((a,b)=>a-b);const v=[],u=[],p=(x,t,n)=>slopeAt(P,g,sd,x,t/ca,n),
    quad=(a,b,c,d)=>{for(const q of sd>0?[a,b,c,a,c,d]:[a,c,b,a,d,c]){v.push(...q);u.push((q[0]+q[2])/3,q[1]/3)}};
  for(let i=0;i<ts.length-1;i++){const A=ts[i],B=ts[i+1];if(B-A<.01)continue;const a=g.span(sd,A+.0001),b=g.span(sd,B-.0001);if(a.length!==b.length)for(const[x,y]of g.span(sd,(A+B)/2)){quad(p(x,A,n1),p(y,A,n1),p(y,B,n1),p(x,B,n1))}else a.forEach(([x,y],k)=>{const[e,f]=b[k];quad(p(x+inset,A,n1),p(y-inset,A,n1),p(f-inset,B,n1),p(e+inset,B,n1));quad(p(e+inset,B,n0),p(f-inset,B,n0),p(y-inset,A,n0),p(x+inset,A,n0));if(!i)quad(p(x+inset,A,n0),p(y-inset,A,n0),p(y-inset,A,n1),p(x+inset,A,n1));quad(p(x+inset,A,n0),p(x+inset,A,n1),p(e+inset,B,n1),p(e+inset,B,n0));quad(p(y-inset,A,n1),p(y-inset,A,n0),p(f-inset,B,n0),p(f-inset,B,n1))})}
  const o=new BufferGeometry;o.setAttribute('position',new Float32BufferAttribute(v,3));o.setAttribute('uv',new Float32BufferAttribute(u,2));o.computeVertexNormals();return o};
const hip=P=>{const A=P.pitch,ca=Math.cos(A),sa=Math.sin(A),X=P.L/2+P.ov,ZZ=P.W/2+P.ov,ye=P.wallTop+.1-P.ov/ca*sa;return{A,ca,sa,X,ZZ,ye,
  /* шатёр: четыре грани на высоте n над стропилами, с юбкой вниз */geo(n,skirt,inset=0){const x=X-inset,z=ZZ-inset,y=ye+n/ca,t=y+z*Math.tan(A),r=x-z,v=[],u=[];const f=(...q)=>{for(const[a,c,d]of q){v.push(a,c,d);u.push((a+d)/3,c/3)}};
    for(const e of[1,-1]){const a=[-x*e,y,z*e],c=[x*e,y,z*e],d=[r*e,t,0],g=[-r*e,t,0];f(a,c,d,a,d,g);f([x*e,y,z*e],[x*e,y,-z*e],[r*e,t,0]);
      const w=y-skirt;f([-x*e,w,z*e],[x*e,w,z*e],[x*e,y,z*e],[-x*e,w,z*e],[x*e,y,z*e],[-x*e,y,z*e]);f([x*e,w,z*e],[x*e,w,-z*e],[x*e,y,-z*e],[x*e,w,z*e],[x*e,y,-z*e],[x*e,y,z*e])}
    const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('uv',new Float32BufferAttribute(u,2));g.computeVertexNormals();return g}}};
export function*roof(P,K){const{b,inst,solid,keep,lam,tex,each,root,box,mats,vary,cl}=K,A=P.pitch,rc=P.roofColor,tm=mats.roof=lam({color:rc}),tt2=mats.tiles=lam({color:rc,map:tex.slate}),cap=[],slab=P.walls==='frame'?WOOD:SL;
  /* у черепицы нет невидимых граней: снизу и под следующим рядом */const tileG=keep(new BoxGeometry(1,1,1));{const a=[...tileG.index.array];tileG.setIndex([...a.slice(0,18),...a.slice(24,30)])}
  if(P.roof==='gable'){const ca=Math.cos(A),tiles=[],nG=P.gab.length;
    for(const g of P.gab){const s0=-P.ov/ca,sE=g.hz/ca,len=sE-s0,nr=Math.ceil(len/.33),st=len/nr,tr=r=>.487+r/nr*.044,x0=g.a0-g.o0,x1=g.a1+g.o1,Q=g.ry?quat(0,g.ry,0):null,sq=(sd,d=0)=>{const q=quat(sd*(A-d),0,0);return Q?Q.clone().multiply(q):q};yield;
      const on=(sd,x,s,n,sx,sy,sz,c,t0,t1,o={})=>{const[a,y,z]=slopeAt(P,g,sd,x,s,n);return b(a,y,z,sx,sy,sz,c,t0,t1,Object.assign({q:o.sq||sq(sd)},o))};
      /* стропила: у стыка укороченные */const X0=Math.max(x0+.1,g.a0-g.o0+.1),n=Math.max(2,Math.round((x1-X0-.1)/.75));
      for(let i=0;i<=n;i++){const x=lerp(X0,x1-.1,i/n),t=.422+i/n*.03;let lo=9;for(const sd of[-1,1]){const a=g.rise(sd,x)/ca,l=sE-a;if(l<.25)continue;on(sd,x,(a+sE)/2,.1,.09,.2,l,WOOD,t,t+.01,{dy:1.5,vr:.07});lo=Math.min(lo,l)}
        /* затяжка */if(lo>len*.7){const[a,y,z]=slopeAt(P,g,1,x,0,0),m=P.wallTop+g.hz*Math.tan(A)*.42;b(g.ry?g.cx:a,m,g.ry?x:g.cz,g.ry?g.hz*1.16:.05,.14,g.ry?.05:g.hz*1.16,WOOD,t+.005,t+.013,{dy:1.2,vr:.07})}}
      for(const sd of[-1,1]){const nb=Math.max(4,Math.round(len/.62));for(let i=0;i<nb;i++){const s=s0+.12+i*(len-.2)/(nb-1);for(const[p,q]of g.span(sd,s*ca))on(sd,(p+q)/2,s,.225,q-p,.045,.08,'#d4ad80',.458+i/nb*.028,.468+i/nb*.028,{dy:1,vr:.06})}
        /* настил и черепица волной снизу вверх */const nt=Math.round((x1-x0)/.335),w=(x1-x0)/nt,half=(x1-x0)/2,mid=(x0+x1)/2,qt=sd>0?sq(1,.085):(q=>Q?Q.clone().multiply(q):q)(quat(0,Math.PI,0).multiply(quat(A-.085,0,0)));
        for(let r=0;r<nr;r++){const s=s0+(r+.5)*st,iv=g.span(sd,s*ca);for(const[p,q]of iv){on(sd,(p+q)/2,s,.255,q-p,.02,st+.005,'#5b4c3d',tr(r)-.004,tr(r)+.002,{dy:.3});
            const off=r&1?w/2:0;for(let i=Math.max(0,Math.floor((p-x0+off)/w));i<=nt;i++){const a=Math.max(x0+i*w-off,p),e=Math.min(x0+i*w-off+w,q);if(a>=q)break;if(e-a<.03)continue;const x=(a+e)/2,[xx,y,z]=slopeAt(P,g,sd,x,s+.02,.297),t=tr(r)+Math.abs(x-mid)/half*.004;tiles.push({x:xx,y,z,sx:e-a-.012,sy:.03,sz:st+.09,q:qt,dy:.7,t0:t,t1:t+.006,v:vary(.09)})}}if(r%10===9)yield}
        /* подшивка свесов снизу: тёплое дерево */for(const[p,q]of g.span(sd,-P.ov*.5)){if(P.ready!=='box')on(sd,(p+q)/2,s0*.5+.02,-.012,q-p-.04,.022,-s0-.04,SOF,.55,.558,{dy:-.3,vr:0})}
        for(const[e,o,B]of[[-1,g.o0,x0],[1,g.o1,x1]])if(o&&P.ready!=='box')on(sd,B-e*o/2,(s0+sE)/2,-.012,o-.02,.022,len-.1,SOF,.55,.558,{dy:-.3,vr:0})}
      /* конёк, торцевые и карнизные доски */
      const kx=g.a0-g.o0,nk=Math.round((x1-kx)/.42);for(let i=0;i<nk;i++){const x=kx+(i+.5)*(x1-kx)/nk;for(const sd of[-1,1])on(sd,x,sE+.1,.345,(x1-kx)/nk+.01,.03,.3,rc,.536+i/nk*.01,.543+i/nk*.01,{dy:.7,vr:.05,to:cap})}
      for(const[e,o,B]of[[-1,g.o0,x0],[1,g.o1,x1]])if(o){for(const sd of[-1,1])on(sd,B+e*.012,(s0+sE)/2,.14,.03,.3,len+.04,FRAME,.548,.556,{dy:.6,vr:0});const y=P.wallTop+.1+sE*Math.sin(A)+.14/ca-.02;b(g.ry?g.cx:B+e*.012,y,g.ry?B+e*.012:g.cz,g.ry?.4:.032,.26,g.ry?.032:.4,FRAME,.548,.556,{dy:.6,vr:0})}
      for(const sd of[-1,1])for(const[p,q]of g.span(sd,-P.ov))if(q-p>.05)on(sd,(p+q)/2,s0-.012,.14,q-p+(g.o0||nG<2?.04:0),.24,.03,FRAME,.548,.556,{dy:.6,vr:0});
      /* ендова: металлический лоток там, где скат крыла входит в скат дома */
      if(g.ry)for(const e of[-1,1]){const zm=g.a0+g.hz,X=e<0?g.x0:g.x1,y=t=>P.wallTop+.1+t*Math.tan(A)+.33/ca,lo=e<0&&g.k==='wl'||e>0&&g.k==='wr'?-P.ovE:-P.ov,E=new Vector3(X-e*lo,y(lo),zm-lo),V=new Vector3(g.cx,y(g.hz)+.02,zm-g.hz),l=E.distanceTo(V);b((E.x+V.x)/2,(E.y+V.y)/2,(E.z+V.z)/2,l,.03,.3,FRAME,.54,.55,{q:along(E,V),dy:.6,vr:0})}}
    inst(tileG,tt2,tiles,{cast:false});
    /* тень на стены отбрасывает цельный скат, а не тысячи плиток */}
  if(P.roof==='hip'){const{ca,sa,X,ZZ,ye,geo}=hip(P),ov=P.ov,L=P.L; /* вальма: четыре ската, черепица обрезается по рёбрам */
    const F=[[0,ZZ,X],[Math.PI/2,X,ZZ],[Math.PI,ZZ,X],[-Math.PI/2,X,ZZ]],sl=ZZ/ca,qx=quat(A,0,0),qt=quat(A-.085,0,0),tiles=[];
    const pt=(ry,D,a,s,n)=>{const y=ye+s*sa+n*ca,z=D-s*ca+n*sa,c=Math.cos(ry),d=Math.sin(ry);return[a*c+z*d,y,-a*d+z*c]},qy=ry=>quat(0,ry,0);
    const pc=(ry,D,a,s,n,sx,sy,sz,c,t0,t1,o)=>{const[x,y,z]=pt(ry,D,a,s,n);return b(x,y,z,sx,sy,sz,c,t0,t1,Object.assign({q:qy(ry).multiply(qx)},o))};
    F.forEach(([ry,D,H],fi)=>{const n=Math.round((H-ov)*2/.75);for(let i=0;i<=n;i++){const a=-(H-ov)+i*(H-ov)*2/n,sm=Math.min(sl,(H-Math.abs(a))/ca);if(sm<.4)continue;const t=.422+i/n*.03;pc(ry,D,a,sm/2,.1,.08,.18,sm,WOOD,t,t+.01,{dy:1.5,vr:.07})}
      const nb=Math.ceil(sl/.62);for(let i=0;i<nb;i++){const s=.12+i*(sl-.3)/nb,h=H-s*ca;if(h>.2)pc(ry,D,0,s,.215,h*2-.1,.04,.08,'#d4ad80',.458+i*.0026,.468+i*.0026,{dy:1,vr:.06})}
      const nr=Math.ceil(sl/.33),st=sl/nr,tw=.335;for(let r=0;r<nr;r++){const h=H-(r+.5)*st*ca;if(h<.06)continue;const off=r&1?tw/2:0,i0=Math.floor((-h+off)/tw),i1=Math.ceil((h+off)/tw);
        for(let i=i0;i<i1;i++){const a=Math.max(-h,i*tw-off),e=Math.min(h,i*tw-off+tw);if(e-a<.03)continue;const x=(a+e)/2,q=pt(ry,D,x,(r+.5)*st+.02,.297),t=.487+r/nr*.044+Math.abs(x)/H*.004;
          tiles.push({x:q[0],y:q[1],z:q[2],sx:e-a-.012,sy:.03,sz:st+.09,q:qy(ry).multiply(qt),dy:.7,t0:t,t1:t+.006,v:vary(.09)})}}
      pc(ry,D,0,-.012,.14,H*2+.05,.26,.03,FRAME,.548,.556,{dy:.6,vr:0});
      const[xs,,zs]=pt(ry,D-ov/2,0,0,0);b(xs,ye+.03,zs,fi&1?ov:X*2,.03,fi&1?ZZ*2:ov,SOF,.545,.553,{dy:.3,vr:0})});yield;
    inst(tileG,tt2,tiles,{cast:false});
    const dk=new Mesh(keep(geo(.255,.05,.02)),tm);dk.castShadow=dk.receiveShadow=true;root.add(dk);each.push(p=>{const k=seg(p,.483,.527);dk.visible=k>0});
    for(const a of[-1,1])for(const c of[-1,1])b(a*(X+.01),ye+.13,c*(ZZ+.01),.13,.36,.13,FRAME,.55,.557,{dy:.5,vr:0});
    /* коньковые планки по рёбрам и коньку */
    const top=ye+ZZ*Math.tan(A),r=X-ZZ;
    for(const a of[-1,1])for(const c of[-1,1]){const E=new Vector3(a*X,ye,c*ZZ),V=new Vector3(a*r,top,0),ln=E.distanceTo(V),k=Math.round(ln/.42),q=along(E,V),ny=vy.clone();
      for(let i=0;i<k;i++){const m=(i+.5)/k,t=.534+i/k*.01;b(lerp(E.x,V.x,m)+ny.x*.29,lerp(E.y,V.y,m)+ny.y*.29,lerp(E.z,V.z,m)+ny.z*.29,ln/k+.02,.17,.26,rc,t,t+.007,{q:q.clone(),dy:.7,vr:.05,to:cap})}}
    if(r>.1){const k=Math.max(1,Math.round(r*2/.42));for(let i=0;i<k;i++)for(const sd of[-1,1])b(-r+(i+.5)*r*2/k,top+.315/ca-.02,sd*.12,r*2/k+.01,.03,.3,rc,.544,.55,{q:quat(sd*A,0,0),dy:.7,vr:.05,to:cap})}}
  if(P.roof==='flat'){ /* плоская: плиты, светлая мембрана и парапет с тонкой металлической накрывкой */
    const f=P.floors-1,y=P.wallTop,R=rects(P,f,0);mats.memb=lam({color:'#ffffff',map:tex.grain});mats.memb.color.copy(new Color(rc)).lerp(new Color('#b6b7b5'),.84);
    for(const q of R){const w=q.k[0]==='w',x0=q.x0+.3,x1=q.x1-.3,z0=q.z0+(w?-.3:.3),z1=q.z1-.3,n=Math.max(1,Math.round((x1-x0)/1.2)),d=(x1-x0)/n;for(let i=0;i<n;i++)b(x0+(i+.5)*d,y+.02,(z0+z1)/2,d-.01,.1,z1-z0-.05,slab,.43+i*.003,.436+i*.003,{dy:2});
      const me=solid(x1-x0,.1,z1-z0,(x0+x1)/2,y+.12-(w?.002:0),(z0+z1)/2,mats.memb);each.push(p=>{const k=io(seg(p,.487,.53));me.visible=k>0;me.scale.x=Math.max(k,.001);me.position.x=(x0+x1)/2-(1-k)*(x1-x0)/2})}
    /* накрывка парапета: полоса вдоль каждой стороны контура */
    const t=.536,h=.035,o=FAC+.03,rim=P.shape==='shift'?RIM:0;for(const q of strips(P,f,o,T+.06+o)){const r=q.hor&&q.s<0?rim:0;b((q.x0+q.x1)/2,y+P.para+h/2,(q.z0+q.z1+r)/2,q.x1-q.x0,h,q.z1-q.z0+r,rc,t+(q.hor?0:.004),t+(q.hor?.01:.014),{dy:.6,vr:0,to:cap})}
    /* дымоход: тёмная металлическая труба, рядом низкий короб вентиляции */
    const q=P.chim,vs=q.x+2.6<P.parts[P.shape==='shift'?1:0].x1-1&&!P.top?2.6:0;b(q.x,(q.y0+q.y1)/2,q.z,.3,q.y1-q.y0,.3,FRAME,.55,.557,{dy:.6,vr:0});b(q.x,q.y1+.06,q.z,.4,.05,.4,FRAME,.553,.559,{dy:.6,vr:0});if(vs)b(q.x+vs,y+.42,q.z-.6,.9,.5,.7,'#8f9395',.55,.557,{dy:.6,vr:0});
    if(P.top)deck(P,K)}
  cap.forEach(i=>{i.c='#ffffff'});inst(box,tm,cap);
  /* труба */
  if(P.roof!=='flat'){const{x:cx,z:cz,y0,y1}=P.chim,n2=Math.max(3,Math.ceil((y1-y0)/.1));for(let i=0;i<n2;i++){const o=i&1?.02:0;b(cx,y0+(i+.5)*.1,cz,.62-o,.098,.5-o,FRAME,.53+i/n2*.018,.536+i/n2*.018,{dy:.6,vr:.02})}b(cx,y0+n2*.1+.04,cz,.76,.06,.64,FRAME,.55,.556,{dy:.5,vr:0})}}
/* стеклянное ограждение 1,1 м: прозрачные щиты и тонкий поручень. runs — отрезки [x,z,длина,1 — вдоль z], y — от настила */
export const railing=(P,{b,inst,keep,cl},runs,y,t=.782)=>{const gm=keep(new MeshBasicMaterial({color:'#8fa1aa',transparent:true,opacity:.2,depthWrite:false,side:DoubleSide,...cl})),G=[],H=1.06;
  for(const[x,z,l,r]of runs){const m=Math.max(1,Math.round(l/1.45)),g=l/m;for(let i=0;i<m;i++){const o=-l/2+(i+.5)*g;G.push({x:x+(r?0:o),y:y+H/2,z:z+(r?o:0),sx:g-.03,sy:H,sz:1,q:r?quat(0,Math.PI/2,0):undefined,t0:t,t1:t+.008,dy:.5})}b(x,y+H+.012,z,r?.035:l,.03,r?l:.035,ST,t+.004,t+.01,{vr:0,dy:.4})}
  if(G.length){const q=inst(keep(new PlaneGeometry(1,1)),gm,G,{cast:false,receive:false});q.mesh.renderOrder=4}};
/* доски настила вдоль z */
export const boards=(b,x0,x1,z0,z1,y,t=.774)=>{const n=Math.round((x1-x0)/.145),w=(x1-x0)/n;for(let i=0;i<n;i++)b(x0+(i+.5)*w,y,(z0+z1)/2,w-.006,.05,z1-z0,'#7d6148',t+i*.0006,t+.008+i*.0006,{dy:.6,vr:.06})};
/* терраса на крыше обычного дома: настил, ограждение, надстройка с дверью. В одноэтажном доме — наружная винтовая лестница */
const deck=(P,K)=>{const{b,solid,mats,facMat,each,root,FUV}=K,q=P.top,y=P.wallTop+.22,B=P.box,mz=(q.z0+q.z1)/2,cx=(q.x0+q.x1)/2,w=q.x1-q.x0,d=q.z1-q.z0,runs=[],raw=P.ready==='box';
  b(cx,y-.03,mz,w,.06,d,'#3b2f26',.772,.778,{vr:0});boards(b,q.x0+.02,q.x1-.02,q.z0+.02,q.z1-.02,y+.02);
  runs.push([cx,q.z1,w,0],[cx,q.z0,w,0],[q.rt||!B?q.x1:q.x0,mz,d,1]);const o=q.rt?q.x0:q.x1;if(B){const l=q.z1-B.z1;if(l>.2)runs.push([o,q.z1-l/2,l,1])}else runs.push([q.x0,mz,d,1]);
  /* у винтовой лестницы в ограждении оставлен проход */if(P.spiral){const s=P.spiral,i=runs.findIndex(r=>r[3]&&Math.abs(r[0]-q.x1)<.01),a=s.z-.55,c=s.z+.55;runs.splice(i,1);if(a-q.z0>.15)runs.push([q.x1,(q.z0+a)/2,a-q.z0,1]);runs.push([q.x1,(c+q.z1)/2,q.z1-c,1]);
    const n=17,R=.86,top=y+.02,x0=q.x1,h=top/n;b(s.x,top/2+.55,s.z,.12,top+1.1,.12,ST,.774,.78,{vr:0});for(let i=0;i<n;i++){const a=Math.PI+(n-1-i)*(-Math.PI*1.75)/(n-1),t=.776+i*.0008;b(s.x+Math.cos(a)*R/2,h*(i+1)-.02,s.z+Math.sin(a)*R/2,R,.04,.27,ST,t,t+.006,{q:quat(0,-a,0),vr:0});b(s.x+Math.cos(a)*(R-.03),h*(i+1)+.5,s.z+Math.sin(a)*(R-.03),.025,1,.025,ST,t,t+.006,{vr:0});b(s.x+Math.cos(a)*(R-.03),h*(i+1)+1.02,s.z+Math.sin(a)*(R-.03),.035,.05,.36,ST,t,t+.006,{q:quat(0,-a,0),vr:0})}b((x0+s.x)/2,top-.02,s.z,s.x-x0+.1,.04,1,ST,.79,.796,{vr:0})}
  if(B){const h=2.45,yb=P.wallTop+.15,m=raw?lamRaw(P,K):mats.box=facMat(),k=raw?1:FUV,W=[],x=(B.x0+B.x1)/2,z=(B.z0+B.z1)/2,L=B.x1-B.x0,D=B.z1-B.z0;W.push(solid(L,h,D,x,yb+h/2,z,m,root,k));each.push(p=>{const e=seg(p,.768,.78);for(const q of W){q.visible=e>0;q.scale.y=Math.max(e,.001);q.position.y=yb+h/2*e}});
    b(x,yb+h+.05,z,L+.24,.1,D+.24,P.roofColor,.778,.786,{dy:.6,vr:0});const e=q.rt?1:-1,dx=q.rt?B.x1:B.x0,dz=Math.min(B.z1-.75,q.z1-.8);b(dx+e*.02,y+1.1,dz,.06,2.1,1,'#9a6a40',.782,.79,{vr:0});b(dx+e*.07,y+1.05,dz+.32,.03,.9,.03,ST,.784,.79,{vr:0});b(dx+e*.35,y+2.28,dz,.8,.05,1.3,ST,.784,.792,{vr:0});
    b(x,yb+1.45,B.z1+.02,1.4,1.2,.05,FRAME,.782,.79,{vr:0});b(x,yb+1.45,B.z1+.035,1.28,1.08,.05,'#39474f',.782,.79,{vr:0})}
  railing(P,K,runs,y+.045);
  /* два кресла и низкий стол */const u=q.rt?q.x1-1.5:q.x0+1.5,v=q.z1-1.5,c='#c2beb4',B2=(x,Y,z,a,h,d,k)=>b(x,y+Y,z,a,h,d,k,.796,.802,{dy:.5,vr:0});if(w>3){B2(u,.36,v,.7,.05,.7,'#8a6a4c');B2(u,.18,v,.08,.34,.08,ST);for(const s of[-1,1]){B2(u,.36,v+s*.95,.74,.14,.7,c);B2(u,.62,v+s*1.26,.74,.42,.1,c);for(const i of[-1,1])B2(u+i*.33,.2,v+s*.95,.04,.36,.62,ST)}}};
const lamRaw=(P,{lam,tex})=>lam({color:P.walls==='gas'?'#eeece6':P.walls==='ceram'?'#cb8a68':'#dcbb8a',map:P.walls==='frame'?tex.osb:tex.block});
/* ---------- снег на крышах, пристройках и террасах ---------- */
export const snow=(P,{solid,lam,tex,keep,root,low})=>{const m=lam({color:'#f1f4f6',map:tex.plaster,emissive:'#1b2024',side:DoubleSide}),top=(q,y,h,o=0,to)=>solid(q.x1-q.x0-o*2,h,q.z1-q.z0-o*2,(q.x0+q.x1)/2,y,(q.z0+q.z1)/2,m,to);
  if(P.roof==='gable')for(const g of P.gab)for(const sd of[-1,1]){const o=new Mesh(keep(sheet(P,g,sd,.3,.46,.02)),m);o.castShadow=o.receiveShadow=true;root.add(o)}
  if(P.roof==='hip'){const o=new Mesh(keep(hip(P).geo(.475,.17,-.03)),m);o.castShadow=o.receiveShadow=true;root.add(o)}
  if(P.roof==='flat'){const y=P.wallTop;for(const q of rects(P,P.floors-1,-.31))top({...q,z0:q.k[0]==='w'?q.z0-.6:q.z0},y+.24+(P.top?.08:0),.14);const rim=P.shape==='shift'?RIM:0;for(const q of strips(P,P.floors-1,FAC,.42)){const r=q.hor&&q.s<0?rim:0;solid(q.x1-q.x0,q.hor?.07:.071,q.z1-q.z0+r,(q.x0+q.x1)/2,y+P.para+.08,(q.z0+q.z1+r)/2,m)}if(P.box)top(P.box,y+2.75,.12,-.1)}
  if(P.gar)top({...P.gar,x0:P.gar.x0-.15,x1:P.roof==='hip'&&P.floors===1?P.gar.x1+.12:-P.L/2-FAC-.02,z0:P.gar.z0-.15,z1:P.gar.z1+.15},2.97,.13,0,low);
  if(P.sau){const{x0,x1,z0,z1}=P.sau,w=x1-x0,hw=w/2+.35,pa=.56,rs=hw/Math.cos(pa),xc=(x0+x1)/2,ry=2.4+Math.tan(pa)*(w/2)+.06;for(const s of[-1,1]){const g=solid(rs+.02,.12,z1-z0+.88,0,0,0,m,low);g.position.set(xc+s*(hw/2+.08),ry-Math.sin(pa)*rs/2+.17,(z0+z1)/2+.1);g.rotation.z=-s*pa}}
  if(P.ter)top(P.ter,.3,.07,.03,low);return m};
