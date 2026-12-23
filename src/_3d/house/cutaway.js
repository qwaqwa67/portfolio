/* Планировка: пол комнат, лестница, мебель и тёмный срез стен. Видно, когда крыша снята */
import{Mesh,MeshLambertMaterial,Color}from'three';
import{SIDES,T,Y0,FAC,cut}from'./plan.js';
import{places}from'./layout.js';
import{Geo,furnish}from'./furnish.js';
import{WOOD,FRAME}from'./roof.js';
const OAK='#d9b88f',FL={live:OAK,lounge:OAK,bed:OAK,work:OAK,ward:OAK,gym:'#c9ccce',hall:'#cfccc5',land:OAK,bath:'#b9cdd2',wash:'#b9cdd2',boil:'#c3c5c6',store:'#cfccc5'};
export function*planCut(P,{b,inst,lam,keep,mats,box,root}){const CU='#3a3e43',HF=1.55,ex=P.ready==='box'?0:FAC,SS=SIDES(P),caps=[],no=undefined;
  for(const r of P.rooms)b((r.x0+r.x1)/2,P.floorY(r.fl)+.006,(r.z0+r.z1)/2,r.x1-r.x0+.16,.012,r.z1-r.z0+.16,r.k==='land'&&!r.fl?FL.hall:FL[r.k],no,no,{vr:.02});
  /* пол под проёмами на границе открытых помещений */for(const g of P.gaps||[])b(g.ax?g.c:(g.a+g.b)/2,P.floorY(g.fl)+.004,g.ax?(g.a+g.b)/2:g.c,g.ax?.3:g.b-g.a,.012,g.ax?g.b-g.a:.3,g.fl?FL.land:FL.hall,no,no,{vr:0});
  /* та же мебель, что в прогулке, но не выше среза стен */
  if(P.ready!=='box'){const g=new Geo;g.top=1.5;g.lo=true;yield*furnish(g,yield*places(P),{floorY:f=>P.floorY(f)+.013});const m=new Mesh(keep(g.geometry()),lam({vertexColors:true}));m.castShadow=m.receiveShadow=true;root.add(m)}
  if(P.stair&&P.ready!=='box')steps(P,b);
  /* ограждение у второго света */for(const r of P.rail||[]){const y=P.floorY(r.fl),l=r.b-r.a,m=(r.a+r.b)/2;b(r.ax?r.c:m,y+.55,r.ax?m:r.c,r.ax?.05:l,1.1,r.ax?l:.05,FRAME,no,no,{vr:0})}
  for(let fl=0;fl<P.floors;fl++){const y=P.floorY(fl)+HF-.012,it=[],c=(x,z,sx,sz)=>it.push({x,y,z,sx:sx+.012,sy:.012,sz:sz+.012,c:CU}),S=SS[fl];
    for(const k in S){const s=S[k],lo=-s.len/2-(s.a>0?s.ax?-T:ex:s.ax?0:T),hi=s.len/2+(s.b>0?s.ax?-T:ex:s.ax?0:T);let iv=[[lo,hi]];for(const o of P.op)if(o.side===k&&o.fl===fl)iv=cut(iv,o.u-o.w/2,o.u+o.w/2);for(const[a,e]of iv){const[x,z]=s.at((a+e)/2,(ex-T)/2);s.ax?c(x,z,T+ex,e-a):c(x,z,e-a,T+ex)}}
    for(const w of P.inner){if(w.fl!==fl)continue;let iv=[[w.a,w.b]];for(const d of w.doors)iv=cut(iv,d-.42,d+.42);for(const[a,e]of iv)w.ax?c(w.c,(a+e)/2,.2,e-a):c((a+e)/2,w.c,e-a,.2)}
    if(fl===0)for(const[q,t]of[[P.gar,.2],[P.sau,.2]])if(q){const xc=(q.x0+q.x1)/2,zc=(q.z0+q.z1)/2,w=q.x1-q.x0,d=q.z1-q.z0;b(xc,(q===P.sau?.21:.09)+.006,zc,w-t*2,.012,d-t*2,q===P.sau?'#c9a274':'#c3c5c6',no,no,{vr:0});
      c(xc,q.z0+t/2,w,t);c(q.x0+t/2,zc,t,d-t*2);c(q.x1-t/2,zc,t,d-t*2);const g=q===P.gar?q.gate:.48,gx=q===P.gar?xc:xc-.55;c((q.x0+gx-g)/2,q.z1-t/2,gx-g-q.x0,t);c((q.x1+gx+g)/2,q.z1-t/2,q.x1-gx-g,t)}
    caps.push(inst(box,keep(new MeshLambertMaterial({})),it,{cast:false}))}
  mats.caps=caps}
/* ступени: снизу поднимаются до среза, на верхнем этаже уходят вниз и темнеют. Прямой марш прежних домов или два марша с площадкой */
const steps=(P,b)=>{const S=P.stair,no=undefined,H=P.fh+P.slab,W=new Color(WOOD),dark=k=>'#'+W.clone().multiplyScalar(k).getHexString(),box=(x,y,z,a,h,d,c)=>b(x,y,z,a,h,d,c,no,no,{vr:0});
  if(S.st){const x=(S.x0+S.x1)/2,w=S.x1-S.x0,rise=S.up/(S.n+1);for(let i=0;i<S.n;i++){const h=Math.min(1.5,(i+1)*rise),z=S.z0-(i+.5)*S.st;box(x,Y0+h/2,z,w,h,S.st-.015,h<1.5?WOOD:'#9a7a56');box(x,P.floorY(1)+.02,z,w,.012,S.st-.02,dark(1-(S.n-i)/S.n*.62))}
    box(S.x0-.03,P.floorY(1)+.5,S.z0-S.n*S.st/2,.05,1,S.n*S.st,FRAME);box((S.x0+S.x1)/2,P.floorY(1)+.5,S.z0+.03,w,1,.05,FRAME);return}
  for(let f=0;f<P.floors;f++)for(const s of flight(P)){const up=(s.i+1)*H/17,y=P.floorY(f);if(f<P.floors-1){const h=Math.min(1.5,up);box(s.x,y+h/2,s.z,s.w,h,s.d,up<1.5?WOOD:'#9a7a56')}/* верхний этаж: лестница уходит вниз */else box(s.x,y+.02,s.z,s.w,.012,s.d,dark(.42+.5*up/H))}};
/* ступени лестницы с двумя маршами: 17 подъёмов, площадка у стены. x, z — середина, i — номер */
export const flight=P=>{const S=P.stair,L=[],ax=S.ax==='x',u0=ax?S.x0:S.z0,u1=ax?S.x1:S.z1,v0=ax?S.z0:S.x0,v1=ax?S.z1:S.x1,wd=(v1-v0)/2-.03,/* s — у какого конца площадка: −1 у начала */s=S.s,st=.27,far=s<0?u0:u1,ld=u1-u0-8*st,add=(i,u,d,v,w)=>L.push(ax?{i,x:u,z:v,w:d,d:w}:{i,x:v,z:u,w,d});
  for(let k=0;k<8;k++)add(k,far-s*(ld+(7.5-k)*st),st-.012,v0+wd/2,wd);add(8,far-s*ld/2,ld-.012,(v0+v1)/2,v1-v0);for(let k=0;k<7;k++)add(9+k,far-s*(ld+(k+.5)*st),st-.012,v1-wd/2,wd);return L};
