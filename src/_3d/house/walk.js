/* Прогулка внутри дома. Комнаты строятся только при входе и удаляются при выходе. Свет из окон и от ламп запечён в вершины,
   солнце настоящее: стены и потолки сами отбрасывают тень, поэтому на полу лежат пятна от окон */
import{Group,Mesh,Sphere,InstancedMesh,PlaneGeometry,MeshLambertMaterial,MeshBasicMaterial,CanvasTexture,SRGBColorSpace,RepeatWrapping,Matrix4,Quaternion,Vector3,Color,DoubleSide}from'three';
import{T,ROW,FAC,SIDE,cut}from'./plan.js';
import{tourSteps,EYE,DOOR,stairBox}from'./layout.js';
import{Geo,furnish}from'./furnish.js';
import{clamp,lerp,io,seg,rng}from'./util.js';
import{noise}from'./textures.js';
/* пол чуть выше плиты фундамента, чтобы они не мерцали */const UP=.014,D2R=Math.PI/180,PI=Math.PI,WH='#f4f1ea',WOOD='#c49a6c',FRAME='#34383c',OAK='#c79f72',WAL={live:'#f1ede4',bed:'#ece8e0',work:'#e6e9e6',hall:'#f1ede4',land:'#f1ede4',ward:'#efeae1',bath:'#eef1ef',boil:'#e9ebeb'};
const mk=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=RepeatWrapping;return t};
/* пол: доски 18 см со сдвигом стыков, рисунок повторяется через 2,16 м */
const floorTex=()=>mk(1024,1024,(x,w,h)=>{const r=rng(81),n=12,s=h/n;for(let i=0;i<n;i++){const o=r()*w,l=w/2;for(let j=-1;j<3;j++){const v=r(),X=o+j*l-w*(o>w/2?.5:0);x.save();x.beginPath();x.rect(X,i*s,l,s);x.clip();x.fillStyle=`rgb(${205+v*34|0},${168+v*30|0},${124+v*28|0})`;x.fillRect(X,i*s,l,s);for(let k=0;k<26;k++){x.strokeStyle=`rgba(${r()<.7?'96,62,32':'255,236,205'},${.04+r()*.1})`;x.lineWidth=.6+r()*2;const y=i*s+r()*s,a=(r()-.5)*7;x.beginPath();x.moveTo(X,y);x.bezierCurveTo(X+l*.3,y+a,X+l*.7,y-a,X+l,y+a*.5);x.stroke()}
    x.fillStyle='rgba(60,38,20,.5)';x.fillRect(X,i*s,1.6,s);x.fillRect(X,i*s+s-1.6,l,1.6);x.restore()}}});
/* плитка 60×60 на полу и 30×60 на стене, рисунок повторяется через 1,2 м */
const tileTex=(c,g,nx,ny,seed)=>mk(512,512,(x,w,h)=>{const r=rng(seed),a=w/nx,b=h/ny;x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){x.fillStyle=c[0];x.globalAlpha=1;x.fillRect(i*a+1.4,j*b+1.4,a-2.8,b-2.8);x.fillStyle=c[1];x.globalAlpha=r()*.5;x.fillRect(i*a+1.4,j*b+1.4,a-2.8,b-2.8);x.globalAlpha=1;for(let k=0;k<60;k++){x.fillStyle=`rgba(${r()<.5?'90,98,104':'255,255,255'},${r()*.016})`;x.beginPath();x.ellipse(i*a+a*r(),j*b+b*r(),12+r()*30,6+r()*14,r()*3,0,7);x.fill()}}});
/* голая кладка: два ряда со сдвигом, 0,6×0,5 м. Каркас — листы */
const bondTex=(img,osb)=>mk(512,osb?512:428,(x,w,h)=>{if(osb){x.drawImage(img,0,0,w,h);return}x.fillStyle='#b9b4aa';x.fillRect(0,0,w,h);x.drawImage(img,1,1,w-2,h/2-2);for(const o of[-.5,.5])x.drawImage(img,o*w+1,h/2+1,w-2,h/2-2)});
/* круг на полу, куда можно перейти */
const ringTex=()=>mk(256,256,(x,w)=>{const c=w/2,q=(r,f)=>{x.beginPath();x.arc(c,c,r,0,7);x.fillStyle=f;x.fill()},g=x.createRadialGradient(c,c,60,c,c,126);g.addColorStop(0,'rgba(20,34,44,.42)');g.addColorStop(1,'rgba(20,34,44,0)');q(126,g);x.clearRect(0,0,0,0);q(84,'rgba(255,255,255,.96)');x.globalCompositeOperation='destination-out';q(64,'#000');x.globalCompositeOperation='source-over';q(64,'rgba(255,255,255,.34)');q(26,'rgba(255,255,255,.98)')});

/* запечённый свет. Сколько неба видно из точки через окна, плюс отражённый от стен */
const lightOf=(P,G,box)=>{const N=G.rooms.length,S=SIDE(P),A=G.rooms.map((r,i)=>{const w=[];for(const s of G.walls[i])for(const h of s.holes)if(h.o&&h.t!=='front'){const o=h.o,n=o.w>1.4?3:2;for(let k=0;k<n;k++)for(const e of[.27,.75]){const[x,z]=S[o.side].at(o.u-o.w/2+o.w*(k+.5)/n,-T*.4);w.push({x,z,y:P.floorY(r.fl)+(o.sill+o.n*e)*ROW,a:o.w*o.n*ROW/n/2,nx:s.a===1?1:s.a===3?-1:0,nz:s.a===0?1:s.a===2?-1:0})}}return w}),
    B=G.rooms.map((r,i)=>{const w=r.x1-r.x0,d=r.z1-r.z0;return A[i].reduce((q,k)=>q+k.a,0)*1.5/(2*w*d+5.5*(w+d))}),near=G.rooms.map((r,i)=>{const L=[];for(const s of G.walls[i])for(const h of s.holes)if(h.t==='door')for(const q of G.rooms)if(q.fl===r.fl&&q.i!==r.i&&G.walls[q.i].some(t=>t.holes.some(k=>k.t==='door'&&k.w===h.w&&Math.abs(k.a-h.a)<.01)))L.push(q.i);if(P.stair&&(r.k==='hall'||r.k==='land'))for(const q of G.rooms)if(q.k===(r.k==='hall'?'land':'hall'))L.push(q.i);return L}),
    B2=B.map((b,i)=>Math.max(.125,b+(near[i].length?near[i].reduce((q,k)=>q+B[k],0)/near[i].length*.55:0))),
    LP=G.rooms.map(r=>{const w=r.x1-r.x0,d=r.z1-r.z0,n=Math.max(1,Math.round(d/3.6)),m=Math.max(1,Math.round(w/4.2)),L=[],y=P.floorY(r.fl)+P.fh;const t=G.items.find(q=>q.r===r.i&&(q.k==='table'));for(let i=0;i<n;i++)for(let j=0;j<m;j++)L.push({x:r.x0+w*(j+.5)/m,z:r.z0+d*(i+.5)/n,y:y-.1});if(P.stair&&(r.k==='hall'||r.k==='land'))for(const q of L)q.x=(r.x0+P.stair.x0)/2;if(t){let b=L[0];for(const q of L)if(Math.hypot(q.x-t.x,q.z-t.z)<Math.hypot(b.x-t.x,b.z-t.z))b=q;Object.assign(b,{x:t.x,z:t.z,y:y-1.02,hang:1})}return L}),
    amb=LP.map((l,i)=>{const r=G.rooms[i];return .3*l.length*8/((r.x1-r.x0)*(r.z1-r.z0)+6)});
  return{LP,of:i=>{const w=A[i],l=LP[i],b=B2[i],q=[0,0];return(x,y,z,nx,ny,nz)=>{let F=0;for(const k of w){const dx=k.x-x,dy=k.y-y,dz=k.z-z,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2)||1,cs=(dx*nx+dy*ny+dz*nz)/d,cw=-(dx*k.nx+dz*k.nz)/d;if(cw>0&&cs>-.12)F+=k.a*(cs+.12)/1.12*cw/(PI*(d2+.22))}
      let E=amb[i];if(!box)for(const k of l){const dx=k.x-x,dy=k.y-y,dz=k.z-z,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2)||1;E+=Math.max(0,(dx*nx+dy*ny+dz*nz)/d*.85+.15)*1.25/(d2+.55)}q[0]=1.12*(1-Math.exp(-6.2*(F+b)));q[1]=box?0:1.02*(1-Math.exp(-1.7*E));return q}}}};

/* плоскость комнаты с проёмами: сетка точек гуще у краёв, там запекается мягкое затенение */
const shade=(d)=>1-.3*Math.exp(-d/.15);
function plane(g,{o,u,v,n,w,h,holes=[],c,uv,ao=[1,1,1,1],m=.52}){const br=(len,k0,k1,ed)=>{const s=new Set([0,len]);if(ed)for(const e of[.09,.28])if(len>e*2.2){s.add(e);s.add(len-e)}const hard=[];for(const q of holes)for(const e of[q[k0],q[k1]])if(e>.001&&e<len-.001)hard.push(e);const A=[...s].filter(a=>a===0||a===len||!hard.some(b=>Math.abs(a-b)<.05)).concat(hard).sort((a,b)=>a-b).filter((a,i,L)=>!i||a-L[i-1]>.0005),R=[];A.forEach((a,i)=>{if(i){const p=A[i-1],k=Math.ceil((a-p)/m-1e-6);for(let j=1;j<k;j++)R.push(p+(a-p)*j/k)}R.push(a)});return R},
    U=br(w,'a','b',true),V=br(h,'y0','y1',true),cr=u[1]*v[2]-u[2]*v[1],cy=u[2]*v[0]-u[0]*v[2],cz=u[0]*v[1]-u[1]*v[0],pos=cr*n[0]+cy*n[1]+cz*n[2]>0,K=U.length,col=new Color(c).toArray();g.o={x:0,z:0,s:0,k:1,y:0};let base=-1;
  for(const b0 of V)for(const a0 of U){/* края заходят в толщу стен: через стыки не просвечивает солнце */const e=m>9?0:.05,a=a0<=0?-e:a0>=w?w+e:a0,b=b0<=0?-e:b0>=h?h+e:b0,k=(ao[0]?shade(a0):1)*(ao[1]?shade(w-a0):1)*(ao[2]?shade(b0):1)*(ao[3]?shade(h-b0):1),q=uv(a,b),i=g.p(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b,...n,q[0],q[1],col);g.l[i*2]*=k;g.l[i*2+1]*=k;if(base<0)base=i}
  for(let j=0;j<V.length-1;j++)for(let i=0;i<K-1;i++){const a=(U[i]+U[i+1])/2,b=(V[j]+V[j+1])/2;if(holes.some(q=>a>q.a&&a<q.b&&b>q.y0&&b<q.y1))continue;const k=base+j*K+i;pos?g.quad(k,k+1,k+1+K,k+K):g.quad(k,k+K,k+1+K,k+1)}}

/* собрать интерьер по частям */
export function*interior(P,tex,lo=false){const box=P.ready==='box',eng=P.ready==='eng',G=yield*tourSteps(P),S=SIDE(P),root=new Group,trash=[],keep=o=>(trash.push(o),o),L=lightOf(P,G,box),g={wall:new Geo,floor:new Geo,tile:new Geo,wtile:new Geo,ceil:new Geo,misc:new Geo},glass=new Geo,glow=new Geo,sh=[],fh=P.fh,st=P.stair,hole=st&&{x0:st.x0,x1:st.x1,z0:st.z0-st.n*st.st,z1:st.z0-3*st.st};yield;
  const WT=P.walls==='gas'?['#eeece6',tex.block]:P.walls==='ceram'?['#cb8a68',tex.ceram]:['#dcbb8a',tex.osb],W3=(a,b)=>[a/1.3,b/1.3],mw=box?.52:.52;
  for(const r of G.rooms){const f=L.of(r.i),y=P.floorY(r.fl),w=r.x1-r.x0,d=r.z1-r.z0,wet=!box&&(r.k==='bath'||r.k==='boil'),c=box?WT[0]:WAL[r.k];g.misc.part(r.i);for(const k in g)g[k].lit=f;
    const hc=hole&&(r.k==='hall'||r.k==='land')?[{a:hole.x0-r.x0,b:hole.x1-r.x0+.01,y0:hole.z0-r.z0,y1:hole.z1-r.z0}]:[];
    const fl=box?'floor':wet||r.k==='hall'?'tile':'floor';plane(g[fl],{o:[r.x0,y+UP,r.z0],u:[1,0,0],v:[0,0,1],n:[0,1,0],w,h:d,holes:r.k==='land'?hc:[],c:box?'#c9c7c2':r.k==='hall'?'#efeae1':wet?'#dfe4e2':'#ffffff',uv:box?(a,b)=>[(a+r.x0)/2.4,(b+r.z0)/2.4]:fl==='tile'?(a,b)=>[(a+r.x0)/1.2,(b+r.z0)/1.2]:(a,b)=>[(b+r.z0)/2.16,(a+r.x0)/2.16]});
    plane(g.ceil,{o:[r.x0,y+fh,r.z0],u:[1,0,0],v:[0,0,1],n:[0,-1,0],w,h:d,holes:r.k==='hall'?hc:[],c:box?'#c6c4bf':'#fbfaf6',uv:(a,b)=>[(a+r.x0)/2.4,(b+r.z0)/2.4]});
    for(const s of G.walls[r.i]){const q=s.a,len=s.hi-s.lo,holes=s.holes.filter(h=>h.t!=='leaf').map(h=>({a:h.a-s.lo,b:h.b-s.lo,y0:h.y0,y1:h.y1})),o=q===0?[r.x0,y,r.z0]:q===2?[r.x0,y,r.z1]:q===1?[r.x0,y,r.z0]:[r.x1,y,r.z0],u=q&1?[0,0,1]:[1,0,0],n=[q===1?1:q===3?-1:0,0,q===0?1:q===2?-1:0];
      plane(g[!box&&r.k==='bath'?'wtile':'wall'],{o,u,v:[0,1,0],n,w:len,h:fh,holes,c,uv:box?P.walls==='frame'?(a,b)=>[a/1.2,b/1.25]:(a,b)=>[(a+s.lo)/.6,b/.5]:r.k==='bath'?(a,b)=>[(a+s.lo)/1.2,b/1.2]:(a,b)=>W3(a+s.lo,b)});
      /* плинтус и наличники */
      const M=g.misc,rot=q,put=(uu,yy,dd,su,sy,sd,cc)=>{M.at(q===1?r.x0:q===3?r.x1:uu,q===0?r.z0:q===2?r.z1:uu,rot,y);M.box(0,yy,dd,su,sy,sd,cc)};if(!box){if(r.k!=='bath'){let iv=[[s.lo,s.hi]];for(const h of s.holes)if(h.y0<.1&&h.t!=='leaf')iv=cut(iv,h.a-(h.t==='door'?.07:0),h.b+(h.t==='door'?.07:0));if(st&&(q===3)&&(r.k==='hall'))iv=cut(iv,hole.z0,st.z0);for(const[a,b]of iv)put((a+b)/2,.0,.007,b-a,.075,.014,'#ffffff')}
        for(const h of s.holes)if(h.t==='door'){for(const e of[h.a-.035,h.b+.035])put(e,0,.008,.07,2.07,.016,'#ffffff');put((h.a+h.b)/2,2,.008,h.b-h.a,.07,.016,'#ffffff')}else if(h.t==='win'&&eng&&h.y0>.6&&!G.items.some(i=>i.r===r.i&&!i.flat&&i.a===q&&i.u!==undefined&&i.u-i.w/2<h.b&&i.u+i.w/2>h.a&&i.k!=='desk')){const W=Math.min(h.b-h.a-.2,1.3),k=Math.round(W/.075);put((h.a+h.b)/2,.13,.055,W,.5,.03,'#f7f7f4');for(let i=0;i<k;i++)put((h.a+h.b)/2-W/2+W*(i+.5)/k,.12,.075,W/k-.018,.52,.05,'#fdfdfa')}}
      /* занавески в спальнях и гостиной */
      if(!box&&(r.k==='bed'||r.k==='live'))for(const h of s.holes)if(h.t==='win'||h.t==='slide')for(const e of[-1,1]){const a=e<0?h.a-.3:h.b,b=a+.3;if(a<s.lo+.02||b>s.hi-.02||s.holes.some(k=>k!==h&&k.a<b&&k.b>a))continue;const low=G.items.filter(i=>i.r===r.i&&!i.flat&&i.a===q&&i.u!==undefined&&i.u-i.w/2<b&&i.u+i.w/2>a);if(low.some(i=>i.h>1||i.k==='bed'))continue;const y0=low.length?Math.max(...low.map(i=>i.h))+.06:.03,cc=new Color(r.k==='live'?'#e6ddcb':r.i%2?'#d5dad3':'#e3d8ca').toArray(),H=fh-.06-y0;M.at(q===1?r.x0:q===3?r.x1:(a+b)/2,q===0?r.z0:q===2?r.z1:(a+b)/2,rot,y);const N=16,ids=[];for(let j=0;j<=N;j++){const t=j/N,z=.075+.028*Math.sin(t*PI*7),sl=.028*PI*7*Math.cos(t*PI*7)/.3,l=Math.hypot(sl,1);for(const yy of[y0,y0+H])ids.push(M.p(-.15+.3*t,yy,z,-sl/l,0,1/l,0,0,cc,.82+.18*(z-.047)/.056))}for(let j=0;j<N;j++){const k=j*2;M.quad(ids[k],ids[k+2],ids[k+3],ids[k+1])}put((a+b)/2,fh-.06,.075,.34,.03,.03,FRAME)}}
    yield}
  /* наружные проёмы: откосы, рамы, стёкла, двери */
  {let k=0;for(const o of P.op){const s=S[o.side],y0=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,ry={front:2,left:1,back:0,right:3}[o.side],[x,z]=s.at(o.u,0),r=G.rooms.find(r=>r.fl===o.fl&&G.walls[r.i].some(q=>q.holes.some(e=>e.o===o)));if(!r)continue;
    /* в координатах проёма: z внутрь, 0 — наружная плоскость стены */
    const M=g.misc;M.part(r.i);const fr=L.of(r.i),lit=(X,Y,Z)=>{const q=fr(X,Y,Z,0,.2,0);return[.93,q[1]*.8]},F2=(g2,a,b,c2,d2,n,col)=>{const cc=new Color(col).toArray(),e=[1,2].map(i=>[a,b,c2][i].map((v,j)=>v-a[j])),nn=[e[0][1]*e[1][2]-e[0][2]*e[1][1],e[0][2]*e[1][0]-e[0][0]*e[1][2],e[0][0]*e[1][1]-e[0][1]*e[1][0]],id=[a,b,c2,d2].map((p,i)=>g2.p(...p,...n,i%3?1:0,i>1?1:0,cc));nn[0]*n[0]+nn[1]*n[1]+nn[2]*n[2]>0?g2.quad(...id):g2.quad(id[3],id[2],id[1],id[0])};
    M.at(x,z,ry,y0);M.lit=lit;const w=o.w,out=box?-.01:-FAC,jc=box?WT[0]:'#ffffff';for(const[a,b,cc]of box?[[out,T+.002,jc]]:[[out,.1,P.facadeColor],[.1,T+.002,jc]]){for(const e of[-1,1])F2(M,[e*w/2,0,a],[e*w/2,h,a],[e*w/2,h,b],[e*w/2,0,b],[-e,0,0],cc);F2(M,[-w/2,h,a],[w/2,h,a],[w/2,h,b],[-w/2,h,b],[0,-1,0],cc);F2(M,[-w/2,0,a],[w/2,0,a],[w/2,0,b],[-w/2,0,b],[0,1,0],o.sill?cc:box?'#c9c7c2':'#8d9194')}
    if(!box){const f=.07;if(o.sill)M.box(0,-.012,T/2+.09,w+.06,.028,.26,'#ffffff');const fx=(a,b,ww,hh,dd=.075,c2=FRAME)=>M.box(a,b,.1,ww,hh,dd,c2);for(const e of[-1,1])fx(e*(w/2-f/2),0,f,h);fx(0,h-f,w,f);fx(0,0,w,f);
      if(o.type==='door'){const m=ry===2?-1:1;M.box(-.12*m,.03,.1,.82,h-.09,.06,'#8d5c37');for(let i=0;i<4;i++)M.box(-.12*m,.25+i*.52,.133,.62,.36,.008,'#9c6a42');M.box(.22*m,.98,.16,.12,.022,.02,'#d8d5cd');M.box(.25*m,.98,.14,.02,.02,.05,'#d8d5cd');M.box(.31*m,0,.1,.05,h,.075,FRAME);glass.at(x,z,ry,y0);glass.box(.44*m,.05,.1,.2,h-.12,.01,'#e8f2f4')}
      else{const cols=o.w>1.3?2:1;for(let i=1;i<cols;i++)fx(-w/2+w*i/cols,0,.09,h);if(o.type==='slide'){M.box(.09,.95,.15,.025,.3,.03,'#d8d5cd')}else for(let i=0;i<cols;i++)M.box(i?.045+.03:cols>1?-.075:w/2-.05,h*.42,.145,.02,.12,.03,'#d8d5cd');glass.at(x,z,ry,y0);glass.box(0,f,.1,w-f*2,h-f*2,.012,'#e8f2f4')}}
    if(k++%4===0)yield}}
  /* проходы между комнатами: откосы и порог */
  for(const w of P.inner)for(const c of w.doors){const y=P.floorY(w.fl),M=g.misc;M.part(-1);const r=G.rooms.find(r=>r.fl===w.fl&&(w.ax?Math.abs(r.x1+.1-w.c)<.03&&c>r.z0&&c<r.z1:Math.abs(r.z1+.1-w.c)<.03&&c>r.x0&&c<r.x1));M.lit=L.of(r?r.i:0);M.at(w.ax?w.c:c,w.ax?c:w.c,w.ax?1:0,y);const j=box?WT[0]:'#ffffff',e=.001;for(const s of[-1,1])M.box(s*(DOOR+.01),0,0,.02,2,.2+e,j);M.box(0,2,0,DOOR*2,.02,.2+e,j);M.box(0,-.02,0,DOOR*2,.0215+UP,.2,box?'#c9c7c2':'#b98f63')}
  /* лестница: ступени, стойки, поручень и край перекрытия */
  g.misc.part(-1);if(st){const M=g.misc,hall=G.rooms.find(r=>r.k==='hall'),up=st.up/st.n,w=st.x1-st.x0,x=(st.x0+st.x1)/2,y0=P.floorY(0),y1=P.floorY(1),lh=L.of(hall.i),ll=L.of(G.rooms.find(r=>r.k==='land').i),mix=(X,Y,Z,a,b,c)=>{const q=[...lh(X,Math.min(Y,y0+2.6),Z,a,b,c)],p=ll(X,Math.max(Y,y1+.3),Z,a,b,c),t=clamp((Y-y0-.6)/2.4);return[Math.max(.16,lerp(q[0],p[0],t)),lerp(q[1],p[1],t)]};M.lit=mix;
    /* бок лестницы полосами одной высоты, чтобы свет на нём был ровным */
    const sc=new Color(box?'#c6c4bf':'#f4f1ea').toArray(),side=(z,h)=>{for(let a=0;a<h-.001;a+=.5){const b=Math.min(h,a+.5),I=[[a,1],[a,-1],[b,-1],[b,1]].map(([Y,e])=>M.p(-w/2,Y,-e*st.st/2,-1,0,0,0,0,sc,.8+.2*Math.min(1,Y/.5)));M.quad(...I)}};
    for(let i=0;i<st.n;i++){const z=st.z0-(i+.5)*st.st,h=(i+1)*up;M.at(x,z,0,y0);M.box(.004,0,0,w-.008,h-.03,st.st,box?'#c6c4bf':'#f4f1ea');side(z,h-.03);M.box(0,h-.03,.012,w+(box?0:.03),.03,st.st+.024,box?'#cfcdc8':OAK)}
    const xr=st.x0+.035,H=.92,at=i=>[xr,y0+(i+1)*up+H,st.z0-(i+.5)*st.st],rail=box?'#b98f63':OAK;M.at(0,0,0,0);for(let i=0;i<st.n;i++){const[a,b,c]=at(i);M.box(a,b-H,c,i%6===0||i===st.n-1?.045:.016,H,i%6===0||i===st.n-1?.045:.016,FRAME)}M.beam(at(-.3),at(st.n-.6),.055,.045,rail);
    const xe=hole.x0-.03,za=hole.z0,zb=hole.z1+.03,n=Math.round((zb-za)/.13);M.lit=ll;for(let i=0;i<=n;i++)M.box(xe,y1,za+(zb-za)*i/n,i%8===0||i===n?.045:.016,H,i%8===0||i===n?.045:.016,FRAME);const m=Math.round(w/.13);for(let i=1;i<=m;i++)M.box(xe+(st.x1-xe)*i/m-.02,y1,zb,.016,H,.016,FRAME);M.beam([xe,y1+H,za-.03],[xe,y1+H,zb+.02],.055,.045,rail);M.beam([xe-.02,y1+H,zb],[st.x1,y1+H,zb],.055,.045,rail);
    const fc=box?'#c6c4bf':WH,yb=y0+fh;M.lit=mix;const X0=hole.x0,X1=hole.x1,q=(a,b,c,d,n)=>{const cc=new Color(fc).toArray(),I=[a,b,c,d].map(p=>M.p(...p,...n,0,0,cc)),e=[0,1,2].map(i=>b[i]-a[i]),f=[0,1,2].map(i=>c[i]-a[i]),k=(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2];k>0?M.quad(...I):M.quad(I[3],I[2],I[1],I[0])};
    q([X0,yb,za],[X0,yb,hole.z1],[X0,y1,hole.z1],[X0,y1,za],[1,0,0]);q([X0,yb,hole.z1],[X1,yb,hole.z1],[X1,y1,hole.z1],[X0,y1,hole.z1],[0,0,-1]);q([X0,yb,za],[X1,yb,za],[X1,y1,za],[X0,y1,za],[0,0,1]);q([X1,yb,za],[X1,yb,hole.z1],[X1,y1,hole.z1],[X1,y1,za],[-1,0,0])}
  yield;
  /* мебель и мягкие тени под ней */
  g.misc.lo=lo;yield*furnish(g.misc,G,{mk:i=>L.of(i),gl:glass,glow,sh:(R,y,k)=>sh.push([R,y,k]),floorY:f=>P.floorY(f)+UP});
  /* светильники */
  if(!box)G.rooms.forEach((r,i)=>{for(const l of L.LP[i]){const y=P.floorY(r.fl)+fh;g.misc.part(i);g.misc.lit=()=>[.6,.6];g.misc.at(l.x,l.z,0,0);glow.at(l.x,l.z,0,0);if(l.hang){g.misc.cyl(0,l.y+.16,0,.006,.006,y-l.y-.16,FRAME,6);g.misc.cyl(0,l.y,0,.21,.06,.17,FRAME,24);glow.cyl(0,l.y-.004,0,.19,.19,.006,'#ffffff',24)}else{g.misc.cyl(0,y-.03,0,.19,.19,.03,'#ffffff',24);glow.cyl(0,y-.055,0,.15,.17,.026,'#ffffff',24)}}});
  yield;
  /* свес крыши над окнами: виден изнутри и даёт тень */
  if(!box){const M=g.wall,y=P.wallTop+.03,X=P.L/2+P.ov,Z=P.W/2+P.ov,a=P.L/2+FAC,b=P.W/2+FAC;M.lit=()=>[.55,0];M.o={x:0,z:0,s:0,k:1,y:0};const c=new Color('#e8e4da').toArray();for(const[x0,x1,z0,z1]of[[-X,X,b,Z],[-X,X,-Z,-b],[-X,-a,-b,b],[a,X,-b,b]]){const i=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(p=>M.p(p[0],y,p[1],0,-1,0,0,0,c));M.quad(...i)}}
  /* наружная коробка: изнутри не видна, но не пускает солнце в щели между стенами и перекрытиями */
  {const M=g.wall,w=P.L-.04,d=P.W-.04,y=P.floorY(0)-.05,H=P.wallTop+.06-y;M.lit=()=>[0,0];for(const k in S){const s=S[k],l=s.ax?d:w,[x,z]=s.at(-l/2,-.02),u=s.ax?[0,0,1]:[1,0,0],n={front:[0,0,-1],back:[0,0,1],left:[1,0,0],right:[-1,0,0]}[k];plane(M,{o:[x,y,z],u,v:[0,1,0],n,w:l,h:H,m:99,c:'#888888',ao:[0,0,0,0],uv:()=>[0,0],holes:P.op.filter(o=>o.side===k).map(o=>({a:o.u-o.w/2+l/2-.012,b:o.u+o.w/2+l/2+.012,y0:P.floorY(o.fl)+o.sill*ROW-y-.012,y1:P.floorY(o.fl)+(o.sill+o.n)*ROW-y+.012}))})}
    plane(M,{o:[-w/2,y+H,-d/2],u:[1,0,0],v:[0,0,1],n:[0,-1,0],w,h:d,m:99,c:'#888888',ao:[0,0,0,0],uv:()=>[0,0]})}
  /* ---------- материалы ---------- */
  const uS={value:new Color},uL={value:new Color},lam=(o,k='in')=>{const m=keep(new MeshLambertMaterial({vertexColors:true,...o}));m.onBeforeCompile=s=>{s.uniforms.uS=uS;s.uniforms.uL=uL;s.vertexShader='attribute vec2 aL;varying vec2 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL;');s.fragmentShader='uniform vec3 uS,uL;varying vec2 vL;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nirradiance=vL.x*uS+vL.y*uL;')};m.customProgramCacheKey=()=>'walk'+k;return m};
  const T1=box?{f:tex.conc,w:keep(bondTex(WT[1].image,P.walls==='frame')),c:tex.conc}:{f:keep(floorTex()),w:keep(noise(12,247,255,1,2600))};if(!box)T1.c=T1.w;yield;if(!box){T1.t=keep(tileTex(['#ffffff','#f0f0ee'],'#cfcdc7',2,2,5));T1.b=keep(tileTex(['#ffffff','#f4f6f5'],'#d3d7d4',2,4,8));yield}
  const M={wall:lam({map:T1.w}),floor:lam({map:T1.f,shadowSide:DoubleSide}),tile:T1.t&&lam({map:T1.t,shadowSide:DoubleSide}),wtile:T1.b&&lam({map:T1.b}),ceil:lam({map:T1.c}),misc:lam({side:0})};
  const put=(q,m)=>{const me=new Mesh(keep(q),m);me.castShadow=me.receiveShadow=true;root.add(me);return me};
  for(const k in g)if(k!=='misc'&&g[k].i.length){put(g[k].geometry(),M[k]);yield}
  /* мебель и детали по комнатам: рисуем только те, что видны отсюда через двери */
  const RM=[],NB=G.rooms.map(()=>[]);for(const[k,q]of g.misc.parts()){const r=G.rooms[k];if(r)q.boundingSphere=new Sphere(new Vector3((r.x0+r.x1)/2,P.floorY(r.fl)+1.4,(r.z0+r.z1)/2),Math.hypot(r.x1-r.x0,r.z1-r.z0,3.2)/2+.5);RM.push([k,put(q,M.misc)]);yield}
  for(const w of P.inner)for(const c of w.doors){const[a,b]=[-.3,.3].map(e=>G.roomAt(w.fl,w.ax?w.c+e:c,w.ax?c:w.c+e));if(a&&b){NB[a.i].push([b.i,w.ax+'_'+w.c]);NB[b.i].push([a.i,w.ax+'_'+w.c])}}
  const seen=i=>{const S=new Set([-1,i]);for(const[a,l]of NB[i]){S.add(a);for(const[b,m]of NB[a])if(m!==l)S.add(b)}const H=G.rooms.filter(r=>st&&(r.k==='hall'||r.k==='land')).map(r=>r.i);if(H.some(h=>S.has(h)))H.forEach(h=>S.add(h));return S};
  const mg=keep(new MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.07,depthWrite:false}));if(glass.i.length){const me=new Mesh(keep(glass.geometry()),mg);me.renderOrder=4;root.add(me)}
  const lg=keep(new MeshBasicMaterial({color:'#fff'}));if(glow.i.length)root.add(new Mesh(keep(glow.geometry()),lg));
  if(sh.length){const s=new Geo;for(const[R,y,k]of sh){const e=.13,c=[k,k,k],q=[[R.x0-e,R.z1+e,0,0],[R.x1+e,R.z1+e,1,0],[R.x1+e,R.z0-e,1,1],[R.x0-e,R.z0-e,0,1]].map(p=>s.p(p[0],y+.003,p[1],0,1,0,p[2],p[3],c));s.quad(...q)}const me=new Mesh(keep(s.geometry()),keep(new MeshBasicMaterial({map:tex.soft,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})));me.renderOrder=1;root.add(me)}
  yield;
  /* круги на полу */
  const N=G.pts.map(p=>({x:p.x,z:p.z,fl:p.fl,to:p.id,r:p.r}));const mr=keep(new MeshBasicMaterial({map:keep(ringTex()),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,toneMapped:false})),rings=new InstancedMesh(keep(new PlaneGeometry(1,1)),mr,24);rings.renderOrder=3;rings.frustumCulled=false;rings.count=0;root.add(rings);trash.push(rings);
  const c1=new Color,c2=new Color;
  return{root,G,nodes:N,rings,L,hole,dirty:false,
    /* показать комнаты, видимые из этих */show(A){const S=new Set(A.flatMap(i=>[...seen(i)]));for(const[k,m]of RM){const v=S.has(k),c=v&&(!lo||k<0||A.includes(k));/* на телефоне тень даёт мебель той комнаты, где стоим */if(m.visible!==v||m.castShadow!==c){m.visible=v;m.castShadow=c;this.dirty=true}}},
    /* цвет света внутри: небо, лампы и отражённое солнце */
    tone(O){const day=lerp(lerp(.66,1,O.day),.15,O.night),on=eng?seg(O.l,.872,.93):0;c1.copy(O.sk).lerp(c2.set('#ffffff'),.55-.35*O.night);const m=Math.max(c1.r,c1.g,c1.b);uS.value.copy(c1).multiplyScalar(PI*day/m*(1-.25*on));uS.value.add(c2.copy(O.sc).multiplyScalar(PI*.05*Math.min(1,O.i/2.7)));uL.value.set('#ffe3c2').multiplyScalar(PI*1.12*on);lg.color.set('#cfcbc2').multiplyScalar(lerp(1,.35,O.night)).lerp(c2.set('#fff1d6'),on);
      mg.opacity=lerp(.05,.1,O.night)},
    dispose(){root.removeFromParent();trash.forEach(t=>t.dispose&&t.dispose())}}}

/* человек внутри: где стоит, куда смотрит, куда идёт */
const wrap=a=>a-Math.round(a/(2*PI))*2*PI;
export function walker(W,P,{camera,still}){const{G}=W,st=P.stair,v=new Vector3,m4=new Matrix4,q0=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),-PI/2),sc=new Vector3,cache=new Map;let fr={w:1,h:1,ix:0,vis:1},hov=-1,shown=[];
  const s={x:0,y:0,z:0,a:0,p:-.03,ga:0,gp:-.03,fl:0,id:0,tr:null,free:false};
  const roomOf=()=>G.rooms[s.tr&&s.tr.t<.999?(G.roomAt(s.fl,s.x,s.z)||G.rooms[G.pts[s.id].r]).i:G.pts[s.id].r];
  /* какие круги видны с точки: своя комната и соседние, дверные проёмы и лестница */
  const nodes=id=>{if(cache.has(id))return cache.get(id);const c=G.pts[id],A=[],from=[c.x,c.z],D=(x,z)=>Math.hypot(x-c.x,z-c.z);for(const p of G.pts)if(p.id!==id&&p.fl===c.fl&&D(p.x,p.z)<9&&(p.r===c.r||G.see(c.fl,from,[p.x,p.z])))A.push({x:p.x,z:p.z,to:p.id});
    for(const w of P.inner)if(w.fl===c.fl)for(const d of w.doors){const x=w.ax?w.c:d,z=w.ax?d:w.c,o=[1,-1].map(e=>G.roomAt(c.fl,x+(w.ax?e*.3:0),z+(w.ax?0:e*.3))).filter(Boolean),t=o.find(r=>r.i!==c.r);if(!t||!o.some(r=>r.i===c.r)||A.some(n=>G.pts[n.to].r===t.i)||!G.see(c.fl,from,[x,z]))continue;const L=G.pts.filter(p=>p.r===t.i);if(L.length)A.push({x,z,to:L[0].id})}
    if(st){const z=c.fl?G.lad.z1:G.lad.z0,x=G.lad.x;if(G.see(c.fl,from,[x,z])&&D(x,z)<9){const L=G.pts.filter(p=>p.fl===1-c.fl&&G.rooms[p.r].k===(c.fl?'hall':'land'));L.sort((a,b)=>Math.hypot(a.x-x,a.z-(c.fl?G.lad.z0:G.lad.z1))-Math.hypot(b.x-x,b.z-(c.fl?G.lad.z0:G.lad.z1)));if(L.length){const i=A.findIndex(n=>Math.hypot(n.x-x,n.z-z)<.55);if(i>=0)A.splice(i,1);A.push({x,z,to:L[0].id,stair:1})}}}
    cache.set(id,A);return A};
  const rings=()=>{W.show(s.tr?s.tr.A.map(p=>G.roomAt(p[1]>P.floorY(0)+.5?1:0,p[0],p[2])?.i).concat(G.pts[s.id].r,G.pts[s.tr.to].r).filter(i=>i>=0):[G.pts[s.id].r]);const A=s.tr?[]:nodes(s.id);shown=A;W.rings.count=A.length;A.forEach((n,i)=>{const k=i===hov?.66:.54;W.rings.setMatrixAt(i,m4.compose(v.set(n.x,P.floorY(s.fl)+.03,n.z),q0,sc.set(k,k,1)))});W.rings.instanceMatrix.needsUpdate=true;W.rings.computeBoundingSphere()};
  const stand=(id,a)=>{const p=G.pts[id];Object.assign(s,{x:p.x,z:p.z,fl:p.fl,y:P.floorY(p.fl),id,tr:null,a:a??p.a,p:a===undefined?p.p:-.1,gp:a===undefined?p.p:-.1});s.ga=s.a;hov=-1;rings()};
  const len=L=>L.reduce((q,p,i)=>i?q+Math.hypot(p[0]-L[i-1][0],p[2]-L[i-1][2]):0,0);
  /* путь до точки: по этажу или через лестницу */
  const route=id=>{const p=G.pts[id],f=s.fl,y=P.floorY(f),on=(A,Y)=>A&&A.map(q=>[q[0],Y,q[1]]);if(p.fl===f){const A=on(G.path(f,[s.x,s.z],[p.x,p.z]),y);return A&&{A}}const{x,z0,z1}=G.lad,[a,b]=f?[z1,z0]:[z0,z1],y2=P.floorY(p.fl),A=on(G.path(f,[s.x,s.z],[x,a]),y),B=on(G.path(p.fl,[x,b],[p.x,p.z]),y2);return A&&B&&{A:[...A,...B],k:A.length-1}};
  const pos=(t,o)=>{const{A,L,S}=t;let d=o*L,i=1;while(i<A.length-1&&d>S[i]){d-=S[i];i++}const k=S[i]?clamp(d/S[i]):1,a=A[i-1],b=A[i],z=lerp(a[2],b[2],k);let y=lerp(a[1],b[1],k);if(a[1]!==b[1]){const e=clamp((st.z0-z)/(st.n*st.st));y=P.floorY(0)+st.up*e}return[lerp(a[0],b[0],k),y,z]};
  const api={s,nodes,rings,stand,get room(){return roomOf()},
    /* true — пошёл, false — слишком далеко пешком, лучше перенестись */
    go(id,far){if(id===s.id&&!s.tr)return true;const r=route(id);if(!r)return false;const L=len(r.A);if(still||L>far){return false}if(L<.05){stand(id);return true}s.tr={A:r.A,L,S:r.A.map((p,i,A)=>i?Math.hypot(p[0]-A[i-1][0],p[2]-A[i-1][2]):0),t:0,ms:Math.max(620,420+L*400),to:id};s.free=false;hov=-1;rings();return true},
    look(da,dp){s.ga+=da;s.gp=clamp(s.gp+dp,-1.05,.95);if(s.tr)s.free=true},
    /* поставить картину после поворота с клавиатуры: шаг вперёд — к кругу, на который смотрят */
    ahead(){let b=null,k=.75;for(const n of nodes(s.id)){const d=Math.abs(wrap(Math.atan2(n.x-s.x,-(n.z-s.z))-s.ga));if(d<k){k=d;b=n}}return b},
    step(dt){let more=false;const t=s.tr;if(t){t.t=Math.min(1,t.t+dt/t.ms);const o=io(t.t),[x,y,z]=pos(t,o);s.x=x;s.y=y;s.z=z;s.fl=P.floors>1&&y>P.floorY(0)+st.up*.5?1:0;const p=G.pts[t.to];if(!s.free){if(t.t<.72||t.L<1){const q=pos(t,Math.min(1,o+Math.min(.9/t.L,.4)));if(Math.hypot(q[0]-x,q[2]-z)>.12)s.ga=s.a+wrap(Math.atan2(q[0]-x,-(q[2]-z))-s.a)}else s.ga=s.a+wrap(p.a-s.a);const up=t.A.some(a=>a[1]!==t.A[0][1])&&t.t<.7&&t.t>.2;s.gp=up?(p.fl?.12:-.3):t.t<.72?-.1:p.p}
        if(t.t>=1){s.id=t.to;s.tr=null;s.x=p.x;s.z=p.z;s.fl=p.fl;s.y=P.floorY(p.fl);if(!s.free)s.ga=s.a+wrap(p.a-s.a);rings()}more=true}
      const e=1-Math.exp(-dt/(t?230:95));for(const[k,g]of[['a','ga'],['p','gp']])if(s[k]!==s[g]){s[k]=still||Math.abs(s[g]-s[k])<.0008?s[g]:lerp(s[k],s[g],e);if(s[k]!==s[g])more=true}
      return more},
    /* обзор 70° по широкой стороне свободной части кадра */
    cam(w,h,free,top){const k=Math.tan(35*D2R);let tv=free>=h?k*h/free:k;fr={w,h};camera.fov=2*Math.atan(tv)/D2R;camera.position.set(s.x,s.y+EYE,s.z);const c=Math.cos(s.p);camera.lookAt(s.x+Math.sin(s.a)*c,s.y+EYE+Math.sin(s.p),s.z-Math.cos(s.a)*c)},
    pick(px,py,k=1){let b=-1,d=1e9;const y=P.floorY(s.fl)+.02;shown.forEach((n,i)=>{v.set(n.x,y,n.z).project(camera);if(v.z>1||v.z<-1)return;const x=(v.x+1)/2*fr.w,Y=(1-v.y)/2*fr.h,D=Math.hypot(n.x-s.x,n.z-s.z),R=Math.max(30*k,fr.h*.3/D*.62),q=Math.hypot(x-px,(Y-py)*1.5)/R;if(q<d){d=q;b=i}});if(d<=1)return shown[b];
      /* нажали на пол: идём к ближайшему кругу */v.set(px/fr.w*2-1,1-py/fr.h*2,.5).unproject(camera).sub(camera.position).normalize();if(v.y>-.04)return null;const t=(s.y-camera.position.y)/v.y,X=camera.position.x+v.x*t,Z=camera.position.z+v.z*t;if(t>9||!G.see(s.fl,[s.x,s.z],[X,Z]))return null;let g=null,e=1.5;for(const n of shown){const D=Math.hypot(n.x-X,n.z-Z);if(D<e){e=D;g=n}}return g},
    hover(n){const i=n?shown.indexOf(n):-1;if(i===hov)return false;hov=i;rings();return true},
    /* где на экране круги: для проверок */
    screen(){return shown.map(n=>{v.set(n.x,P.floorY(s.fl)+.02,n.z).project(camera);return{x:(v.x+1)/2*fr.w,y:(1-v.y)/2*fr.h,on:v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1,to:n.to}})}};
  return api}
