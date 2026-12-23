/* Дом и участок по параметрам. Время каждой детали записано в её окне [t0,t1].
   Дом состоит из секций (SEC). Главная строит их вместе одной сценой, конструктор — каждую отдельно, поэтому меняет только нужную. */
import{Group,Mesh,BoxGeometry,BufferGeometry,BufferAttribute,PlaneGeometry,MeshLambertMaterial,MeshBasicMaterial,InstancedBufferAttribute,DynamicDrawUsage,Vector3,Color,DoubleSide,AdditiveBlending}from'three';
import{Parts,quat}from'./parts.js';
import{masonry,cut,SIDES,ROW,T,Y0,FAC,rects}from'./plan.js';
import{rng,seg,lerp,out3,io,clamp}from'./util.js';
import*as TX from'./textures.js';
import{site}from'./site.js';
import{facade as shiftFacade,out as shiftOut,snow as shiftSnow}from'./shift.js';
import{facade,out,terrace}from'./skin.js';
import{roof,snow,eaves,WOOD,FRAME}from'./roof.js';
import{pool}from'./pool.js';
import{grassCards,twigCards}from'./cards.js';
import{glassMat,glassGeo}from'./glass.js';
import{planCut}from'./cutaway.js';
export const SEC=['site','shell','roof','win','facade','out','terrace','garage','sauna','pool','inner','snow'];
/* кладка, собранная в прямоугольные куски: сначала вдоль ряда, потом ряд на ряд. Углы перевязаны через ряд, поэтому край у них общий */
const slabs=(B,P)=>{const G=new Map,out=[];
  for(const o of B){const h=o.h||ROW,c=o.ax?o.z:o.x,l=o.ax?o.x:o.z,k=[o.ax?1:0,l.toFixed(2),o.th,Math.floor(o.row/(P.rows+1))].join();let g=G.get(k);if(!g)G.set(k,g={ax:o.ax,l,th:o.th,r:new Map,lo:1e9,hi:-1e9});
    const y0=o.y-h/2,y1=o.y+h/2,q=y0.toFixed(2)+'_'+y1.toFixed(2),a=c-o.l/2,b=c+o.l/2;if(!g.r.has(q))g.r.set(q,{y0,y1,v:[]});g.r.get(q).v.push([a,b]);g.lo=Math.min(g.lo,a);g.hi=Math.max(g.hi,b)}
  for(const g of G.values()){let act=[];for(const{y0,y1,v}of[...g.r.values()].sort((a,b)=>a.y0-b.y0||a.y1-b.y1)){v.sort((a,b)=>a[0]-b[0]);const m=[];for(const[a,b]of v){const e=m[m.length-1];if(e&&a-e[1]<.03)e[1]=Math.max(e[1],b);else m.push([a,b])}
      for(const e of m){if(g.th===T&&y0<P.wallTop-.05){if(e[0]-g.lo<T+.02)e[0]=g.lo;if(g.hi-e[1]<T+.02)e[1]=g.hi}
        const u=act.find(s=>Math.abs(s.y1-y0)<.03&&Math.abs(s.a-e[0])<.012&&Math.abs(s.b-e[1])<.012);if(u)u.y1=y1;else{const s={ax:g.ax,l:g.l,th:g.th,a:e[0],b:e[1],y0,y1};act.push(s);out.push(s)}}act=act.filter(s=>s.y1>y0-.03)}}
  const n=out.length,p=new Float32Array(n*72),N=new Float32Array(n*72),U=new Float32Array(n*48),I=new Uint16Array(n*36),bx=new BoxGeometry(1,1,1),q=bx.attributes.position,w=bx.attributes.normal,ix=bx.index;
  out.forEach((s,i)=>{const L=s.b-s.a,H=s.y1-s.y0,c=(s.a+s.b)/2,y=(s.y0+s.y1)/2,sx=s.ax?s.th:L,sz=s.ax?L:s.th,x=s.ax?s.l:c,z=s.ax?c:s.l;for(let k=0;k<24;k++){const j=(i*24+k)*3,X=q.getX(k)*sx+x,Y=q.getY(k)*H+y,Z=q.getZ(k)*sz+z,nx=w.getX(k),ny=w.getY(k);p[j]=X;p[j+1]=Y;p[j+2]=Z;N[j]=nx;N[j+1]=ny;N[j+2]=w.getZ(k);const e=(i*24+k)*2;U[e]=(nx?Z:X)/1.2;U[e+1]=(ny?Z:Y)/1.2}for(let k=0;k<36;k++)I[i*36+k]=ix.getX(k)+i*24});
  bx.dispose();const g=new BufferGeometry;g.setAttribute('position',new BufferAttribute(p,3));g.setAttribute('normal',new BufferAttribute(N,3));g.setAttribute('uv',new BufferAttribute(U,2));g.setIndex(new BufferAttribute(I,1));return g};
export{WOOD,FRAME};export const PAVE='#b9b8b3';

/* генератор: между частями дома отдаёт управление странице, чтобы прокрутка не замирала */
export const TEXN=['block','ceram','osb','plaster','wood','wool','glue','mesh','spot','scal','soft','slate','plank'];
/* карточки травы и веток: рисуются дольше остальных, поэтому по частям */
export const TEXC={grass:grassCards,twig:twigCards};
/* only — одна секция; tex — общие текстуры; cutP — плоскость «снять крышу»: добавляется материалам дома */
export function*buildHouse(P,{grass=1,only=null,tex=null,cutP=null}={}){
  const on=k=>only?only===k:k!=='inner'&&k!=='snow',ownTex=!tex;
  const root=new Group,low=new Group;root.add(low);let up=0,over=null;
  const R=rng(20261222),{L,W}=P,hx=L/2,hz=W/2,parts=[],each=[],trash=[],shift=P.shape==='shift',SS=SIDES(P);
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

  /* отделка стен: штукатурка и доска красятся материалом, кирпич рисуется сразу своего цвета */
  const FT=P.facade,FUV=FT==='brick'?2.08:2.2;const facMat=o=>{if(FT==='brick'){if(ownTex||!tex.brick||tex.brickC!==P.facadeColor){const t=TX.brick(P.facadeColor);if(ownTex)tex.brick=keep(t);else{if(tex.brick)(tex.old||(tex.old=[])).push(tex.brick);tex.brick=t}tex.brickC=P.facadeColor}if(!tex.brickB){tex.brickB=TX.brickB();if(ownTex)keep(tex.brickB)}return lam(Object.assign({map:tex.brick,bumpMap:tex.brickB,bumpScale:2.2},o))}
    return lam(Object.assign({color:P.facadeColor,map:FT==='wood'?tex.wood:tex.plaster,bumpMap:FT==='wood'?tex.wood:tex.plaster,bumpScale:FT==='wood'?3:1.6},o))};
  const WT=P.walls==='gas'?['#eeece6',tex.block]:P.walls==='ceram'?['#cb8a68',tex.ceram]:['#dcbb8a',tex.osb];
  const ctx={b,inst,solid,keep,lam,tex,each,root,low,box,cl,cutP,facMat,FUV,mats,vary,only,plain,getUp:()=>up};

  if(on('site'))yield*site(P,{b,inst,solid,lam,keep,tex,each,box,root,share:grass});
  if(on('shell')){yield;  /* ---------- стены ---------- */
  /* время: этажи и плиты по очереди, потом фронтоны. Три этажа укладываются в то же время, что и два */const m=masonry(P),st3=P.floors>2?.0415:.074,sw=P.floors>2?.029:.052,tr=row=>{const g=P.rows+1,f=Math.floor(row/g);return row>=m.rowsAll?.388+(row-m.rowsAll)*.0024:.262+f*st3+(row-f*g)/P.rows*sw};
  yield;
  const bl=m.blocks.map(o=>{const t=tr(o.row)+Math.min(1,o.d/(L/2))*.0055+R()*.0008,al=o.ax;return{x:o.x,y:o.y,z:o.z,sx:o.l,sy:o.h||ROW,sz:o.th,q:al?quat(0,Math.PI/2,0):undefined,dy:.9,t0:t,t1:t+.0065,c:'#eeece6',v:vary(.045)}});
  yield;
  const gas=P.walls==='gas';if(!gas)bl.forEach(i=>i.c=WT[0]);const st=P.walls==='frame'?bl.filter((x,i)=>m.blocks[i].strip):[],byT=(p,q)=>p.t0-q.t0,main=(st.length?bl.filter((x,i)=>!m.blocks[i].strip):[...bl]).sort(byT);st.sort(byT);
  let laid=null;const lay=()=>laid||(laid=[inst(box,lam({map:WT[1]}),main),st.length?inst(box,lam({map:tex.grain}),st):0].filter(Boolean));
  {/* вместо тысяч блоков стоят цельные куски стены: в конструкторе сразу, на главной после фасада. Блоки нужны, только пока дом строится, в разборе по слоям и в «Коробке», но тень и там дают цельные куски */
    const fin=P.ready!=='box',wm=lam({color:'#f1eee8',map:tex.plaster}),g=keep(slabs(m.blocks,P)),W=new Mesh(g,wm),te=cutP?bl.reduce((a,i)=>Math.max(a,i.t1),0):.77;W.castShadow=W.receiveShadow=true;root.add(W);let rw=false,lp=-1;yield;
    /* блоки поверх готовой стены: в середине хватает двух граней, у углов нужен блок целиком */
    let over2=null;const shell=()=>{if(over2)return over2;const pz=keep(box.clone());pz.setIndex([...box.index.array].slice(24));const e=[],f=[];bl.forEach((i,k)=>{const o=m.blocks[k];(o.d<.7&&o.th===T||o.h===P.para?e:f).push({x:i.x,y:i.y,z:i.z,sx:i.sx,sy:i.sy,sz:i.sz+.01,q:i.q,c:i.c,v:i.v})});const w1=lam({map:WT[1]});return over2=[inst(box,w1,e,{cast:false}),inst(pz,w1,f,{cast:false})].filter(Boolean)};
    const show=()=>{const up=lp>=te,b=up&&(rw||!fin);W.visible=up;if(b)wm.color.set(WT[0]).multiplyScalar(.86);else wm.color.set('#f1eee8');if(!up)for(const q of lay())q.update(lp);if(b)for(const q of shell())q.update(1);if(laid)for(const q of laid)q.mesh.visible=!up;if(over2)for(const q of over2)q.mesh.visible=b};
    each.push(p=>{if(p!==lp){lp=p;show()}});if(fin)mats.raw=on=>{if(on===rw)return false;rw=on;show();return true}}
  for(const l of m.lintels)b(l.x,l.y,l.z,l.ax?T:l.l,ROW,l.ax?l.l:T,'#bdbab2',tr(l.row)+.001,tr(l.row)+.0075,{dy:.9});
  /* перекрытия: полосы по частям дома. Над гостиной высотой в два этажа их нет */
  for(let f=1;f<P.floors;f++){const y=P.floorY(f)-P.slab/2,tt=.262+(f-1)*st3+sw+.002,fr=P.walls==='frame',R0=shift?[{x0:-hx,x1:hx,z0:-hz,z1:hz}]:rects(P,f,0),V=P.void.filter(v=>v.fl===f);
    for(const q of R0){const n=Math.max(1,Math.round((q.x1-q.x0)/1.2)),xs=[];for(let i=0;i<=n;i++)xs.push(lerp(q.x0,q.x1,i/n));for(const v of V)for(const x of[v.x0,v.x1])if(x>q.x0+.05&&x<q.x1-.05)xs.push(x);xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length-1;i++){const a=xs[i],c=xs[i+1];if(c-a<.03)continue;let iv=[[q.z0,q.z1]];for(const v of V)if((a+c)/2>v.x0&&(a+c)/2<v.x1)iv=cut(iv,v.z0,v.z1>hz-P.C-T-.2?99:v.z1);const t=tt+i/xs.length*.012;for(const[z0,z1]of iv)b((a+c)/2,y,(z0+z1)/2,c-a-.01,P.slab,z1-z0-(fr?.02:0),fr?WOOD:'#c6c3bb',t,t+.006,{dy:2.2})}}}
  if(P.roof==='gable')for(const g of P.gab)for(const s of[-1,1])for(const[a,e]of g.span(s,.15)){const m=(a+e)/2,l=e-a-(g.o0?P.ovE:0)-P.ovE,k=(g.o0?0:-P.ovE/2);b(g.ry?g.cx-s*(g.hz-.15):m,P.wallTop+.05,g.ry?m+k:g.cz+s*(g.hz-.15),g.ry?.2:l,.1,g.ry?l:.2,WOOD,.404,.414,{dy:.8})}
  if(P.roof==='hip')for(const s of[-1,1])b(0,P.wallTop+.05,s*(hz-.15),L,.1,.2,WOOD,.404,.414,{dy:.8});

  }
  if(on('roof')){yield;yield*roof(P,ctx)}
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
  if(on('facade')){yield;over=(yield*(shift?shiftFacade:facade)(P,ctx)).over}
  if(on('out')){yield;(shift?shiftOut:out)(P,ctx)}
  yield;
  /* терраса */
  if(P.ter&&on('terrace'))terrace(P,ctx);
  if(P.wat&&on('pool'))pool(P,ctx);
  if(P.gar&&on('garage')){const{x0,x1,z0,z1}=P.gar,H=2.85,w=x1-x0,d=z1-z0,xc=(x0+x1)/2,zc=(z0+z1)/2,t=.79,raw=P.ready==='box',gm2=mats.garage=raw?lam({color:WT[0],map:P.walls==='frame'?tex.osb:tex.block}):facMat(),k=raw?(P.walls==='frame'?1.2:.6):FUV,gx=P.gar.gate,gh=2.2;
    const W2=[];W2.push(solid(w,H-.2,.2,xc,(H-.2)/2,z0+.1,gm2,root,k),solid(.2,H-.2,d-.4,x0+.1,(H-.2)/2,zc,gm2,root,k),solid(.2,H-.2,d-.4,x1-.1,(H-.2)/2,zc,gm2,root,k),solid(w/2-gx,H-.2,.2,x0+(w/2-gx)/2,(H-.2)/2,z1-.1,gm2,root,k),solid(w/2-gx,H-.2,.2,x1-(w/2-gx)/2,(H-.2)/2,z1-.1,gm2,root,k),solid(gx*2,H-.2-gh,.2,xc,gh+(H-.2-gh)/2,z1-.1,gm2,root,k));
    each.push(p=>{const e=out3(seg(p,.79,.80));for(const m of W2){m.visible=e>0;m.scale.y=Math.max(e,.001);m.position.y=(m._y||(m._y=m.position.y))*e}});
    b(xc,.03,zc,w+.3,.1,d+.3,PAVE,t,t+.004,{vr:0});for(let i=0;i<5;i++)b(xc,.1+gh/5*(i+.5),z1-.13,gx*2-.06,gh/5-.025,.05,'#3a4045',t+.008+i*.001,t+.013+i*.001,{dz:.8,vr:.02});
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
  if(on('inner')){yield;yield*planCut(P,ctx)}
  if(on('snow')){const m=snow(P,ctx);if(shift)shiftSnow(P,ctx,m)}
  yield;
  inst(box,lam({}),plain);

  return{root,P,mats,marks:marks.map(([far,y,z])=>new Vector3(P.fp[0].x1+far,y,z)),
    /* p — стройка, l — время суток на той же шкале (на главной это одно и то же) */
    update(p,l=p,sm=1){let ch=false;for(const a of parts)ch=a.update(p)||ch;for(const f of each)f(p,l,sm);return ch},
    thin(k=.55){root.traverse(o=>{if(o.userData.n)o.geometry.instanceCount=Math.floor(o.userData.n*k)})},
    /* поднять секцию вместе с её плоскостью среза; то, что стоит на земле, остаётся */
    lift(y){if(y===up)return false;if(mats.clip)mats.clip(y-up);up=y;root.position.y=y;low.position.y=-y;if(over)over.visible=!y;return true},
    dispose(){for(const a of parts)a.mesh.dispose();root.removeFromParent();trash.forEach(x=>x.dispose())}};
}
