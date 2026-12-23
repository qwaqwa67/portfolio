/* Прогулка: мебель, точки, где можно встать, и проходы между ними. Ничего не знает о Three.js, поэтому проверяется в node (walk.test.cjs).
   Стена комнаты a: 0 — задняя (z0), 1 — левая (x0), 2 — передняя (z1), 3 — правая (x1). Мебель стоит к стене спиной, w вдоль стены, d в глубину */
import{T,ROW,SIDES,rects,cut}from'./plan.js';
export const BODY=.2,EYE=1.6,DOOR=.42;
const hit=(a,b,g=0)=>a.x0<b.x1+g&&a.x1>b.x0-g&&a.z0<b.z1+g&&a.z1>b.z0-g;
const away=(x,z,q)=>Math.hypot(Math.max(q.x0-x,0,x-q.x1),Math.max(q.z0-z,0,z-q.z1));
export const rect=(r,a,u,w,d,g=0)=>a===0?{x0:u-w/2,x1:u+w/2,z0:r.z0+g,z1:r.z0+g+d}:a===2?{x0:u-w/2,x1:u+w/2,z0:r.z1-g-d,z1:r.z1-g}:a===1?{x0:r.x0+g,x1:r.x0+g+d,z0:u-w/2,z1:u+w/2}:{x0:r.x1-g-d,x1:r.x1-g,z0:u-w/2,z1:u+w/2};
export const stairBox=P=>P.stair&&P.stair.st&&{x0:P.stair.x0-.06,x1:P.stair.x1,z0:P.stair.z0-P.stair.n*P.stair.st,z1:P.stair.z0};
/* лестница: где на неё встают (lo), где сходят этажом выше (hi) и путь между ними, h — доля высоты этажа */
export const climb=P=>{const S=P.stair;if(!S)return null;if(S.st){const x=(S.x0+S.x1)/2,z=S.z0-S.n*S.st,lo=[x,S.z0+.4],hi=[x,z-.38];return{lo,hi,way:[[...lo,0],[x,S.z0,0],[x,z,1],[...hi,1]]}}
  const ax=S.ax==='x',[u0,u1]=ax?[S.x0,S.x1]:[S.z0,S.z1],[v0,v1]=ax?[S.z0,S.z1]:[S.x0,S.x1],wd=(v1-v0)/2-.03,s=S.s,far=s<0?u0:u1,ue=s<0?u1:u0,ld=u1-u0-8*.27,a=v0+wd/2,b=v1-wd/2,q=(u,v,h)=>ax?[u,v,h]:[v,u,h],m=9/17,L=far-s*ld,M=far-s*ld*.5,E=ue-s*.36;
  return{lo:q(E,a,0).slice(0,2),hi:q(E,b,0).slice(0,2),way:[q(E,a,0),q(ue,a,0),q(L,a,m),q(M,a,m),q(M,b,m),q(L,b,m),q(ue+s*.27,b,1),q(E,b,1)]}};
/* проёмы без двери: между частями холла, у лестницы (gap) и у второго света (rail). A стоит перед осью c, B за ней, ea и eb — где кончаются их полы */
export const joins=(P,all)=>[...(P.gaps||[]).map(g=>[g,'gap']),...(P.rail||[]).map(g=>[g,'rail'])].flatMap(([g,t])=>{const k=g.ax?['x','z']:['z','x'],on=(r,e)=>r.fl===g.fl&&Math.abs(r[k[0]+e]-g.c)<.12&&Math.min(r[k[1]+1],g.b)-Math.max(r[k[1]+0],g.a)>.05,out=[];
  for(const A of all)if(on(A,1))for(const B of all)if(on(B,0)){const lo=Math.max(g.a,A[k[1]+0],B[k[1]+0]),hi=Math.min(g.b,A[k[1]+1],B[k[1]+1]);if(hi-lo>.05)out.push({fl:g.fl,ax:g.ax,c:g.c,lo,hi,A,B,ea:A[k[0]+1],eb:B[k[0]+0],t,st:A.k==='well'||B.k==='well'})}return out})
  /* на углу, где сходятся два открытых проёма, стены нет: столб там не нужен. fa, fb — такой угол в начале и в конце */
  .map((j,_,L)=>{const free=u=>{const[x,z]=j.ax?[j.c,u]:[u,j.c],h=.095;if(P.inner.some(w=>w.fl===j.fl&&(w.ax?Math.abs(x-w.c)<h&&z>w.a-.005&&z<w.b+.005:Math.abs(z-w.c)<h&&x>w.a-.005&&x<w.b+.005)))return false;if(!rects(P,Math.min(j.fl,P.fp.length-1),-T).some(q=>x>q.x0+.05&&x<q.x1-.05&&z>q.z0+.05&&z<q.z1-.05))return false;return L.some(o=>o!==j&&o.fl===j.fl&&(o.ax===j.ax?Math.abs(o.c-j.c)<.03&&Math.min(Math.abs(o.lo-.1-u),Math.abs(o.hi+.1-u))<.03:Math.abs(o.c-u)<.13&&Math.min(Math.abs(o.lo-.1-j.c),Math.abs(o.hi+.1-j.c),Math.abs(o.lo-j.c),Math.abs(o.hi-j.c))<.13))};j.fa=free(j.lo-.1);j.fb=free(j.hi+.1);return j});
/* комнаты и то, что рисуется вместе с ними: лестничная клетка (well) и второй свет (void) */
export const cells=P=>{const rooms=P.rooms.map((r,i)=>({...r,n:r.n||'Холл',sub:r.n?0:1,i})),all=[...rooms];for(const[k,L]of[['well',P.wells],['void',P.void]])for(const q of L||[])all.push({fl:q.fl,k,n:'',...q.in,i:all.length});return{rooms,all,J:joins(P,all)}};
/* четыре стены комнаты с проёмами: t — win, slide, front, door, gap, rail. Высоты считаются от пола этажа */
export const walls=(P,r,J=[])=>{const e=.03,S=[{a:0,lo:r.x0,hi:r.x1},{a:1,lo:r.z0,hi:r.z1},{a:2,lo:r.x0,hi:r.x1},{a:3,lo:r.z0,hi:r.z1}].map(s=>({...s,holes:[],out:false})),E=[r.z0,r.x0,r.z1,r.x1],SS=SIDES(P);
  for(const fl of r.k==='void'?[r.fl-1,r.fl]:[r.fl]){const Q=SS[Math.min(fl,SS.length-1)];for(const k in Q){const s=Q[k];if(Math.abs(E[s.w]-(s.p-s.n*T))>e)continue;const q=S[s.w];if(Math.min(q.hi,s.c+s.len/2)-Math.max(q.lo,s.c-s.len/2)<.05)continue;q.out=true;const dy=(fl-r.fl)*(P.fh+P.slab);
    for(const o of P.op){const u=o.u+s.c;if(o.side!==k||o.fl!==fl||u<=q.lo||u>=q.hi)continue;const y1=(o.sill+o.n)*ROW+dy;if(fl<r.fl&&y1<-P.slab+.02)continue;q.holes.push({a:u-o.w/2,b:u+o.w/2,y0:o.sill*ROW+dy,y1,t:o.type==='door'?'front':o.type,o,s})}}}
  for(const w of P.inner){if(w.fl!==r.fl)continue;for(const[k,c]of w.ax?[[1,r.x0-.1],[3,r.x1+.1]]:[[0,r.z0-.1],[2,r.z1+.1]])if(Math.abs(w.c-c)<e)for(const d of w.doors)if(d>S[k].lo&&d<S[k].hi)S[k].holes.push({a:d-DOOR,b:d+DOOR,y0:0,y1:2,t:'door',w})}
  for(const j of J)for(const[q,k]of[[j.A,j.ax?3:2],[j.B,j.ax?1:0]])if(q===r)S[k].holes.push({a:j.lo-(j.fa?.1:0),b:j.hi+(j.fb?.1:0),y0:0,y1:99,t:j.t,j});
  return S};
const inside=(r,x,z,g)=>x>=r.x0+g&&x<=r.x1-g&&z>=r.z0+g&&z<=r.z1-g;
/* шаг от двери внутрь комнаты */
const step=(r,a,u,d)=>a===0?[u,r.z0+d]:a===2?[u,r.z1-d]:a===1?[r.x0+d,u]:[r.x1-d,u];

/* мебель одной комнаты. fix — то, что уже стоит (лестница) */
const room=(P,r,ri,fix,J,LD)=>{const SD=walls(P,r,J),w=r.x1-r.x0,d=r.z1-r.z0,box=P.ready==='box',it=[],solid=fix.map(q=>({...q})),front=[],zone=[],spots=[],k=r.k,cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;
  /* края комнаты: там, где проём без стены, пройти можно */const bars=SD.flatMap(s=>{let iv=[[s.lo,s.hi]];for(const h of s.holes)if(h.t==='gap')iv=cut(iv,h.a,h.b);return iv.map(([a,b])=>s.a&1?{x0:s.a>1?r.x1:r.x0,x1:s.a>1?r.x1:r.x0,z0:a,z1:b}:{x0:a,x1:b,z0:s.a?r.z1:r.z0,z1:s.a?r.z1:r.z0})});
  let fd=null;for(const s of SD)for(const h of s.holes)if(h.t==='front'){fd=step(r,s.a,(h.a+h.b)/2,.4);fd.a=s.a;fd.u=(h.a+h.b)/2;spots.push(fd)}
  for(const s of SD)for(const h of s.holes)if(h.t!=='win'&&h.t!=='rail'){const u=(h.a+h.b)/2;zone.push(rect(r,s.a,u,h.b-h.a+.06,h.t==='front'?1:h.t==='gap'?h.j.st?.85:.5:.72));if(h.t!=='front'&&!(h.t==='gap'&&h.j.st))spots.push(step(r,s.a,u,.4))}
  if(LD&&!P.stair.st)for(const q of[r.fl<P.floors-1&&LD.lo,r.fl&&LD.hi])if(q&&inside(r,...q,.1))spots.push(q);
  if(P.stair&&P.stair.st&&(k==='hall'||k==='land')){const S=P.stair,x=(S.x0+S.x1)/2;spots.push(k==='hall'?[x,S.z0+.4]:[x,S.z0-S.n*S.st-.38]);zone.push(k==='hall'?{x0:S.x0,x1:S.x1,z0:S.z0,z1:S.z0+.8}:{x0:S.x0,x1:S.x1,z0:S.z0-S.n*S.st-.8,z1:S.z0-S.n*S.st})}
  /* полотно двери открыто и лежит вдоль стены, если рядом есть место */
  if(!box&&k!=='live'&&k!=='hall'&&k!=='land')for(const s of SD)for(const h of [...s.holes])if(h.t==='door')for(const e of[1,-1]){const a=e>0?h.b+.03:h.a-.85,b=a+.82;if(a<s.lo+.02||b>s.hi-.02||s.holes.some(q=>q!==h&&q.a<b+.05&&q.b>a-.05))continue;it.push({k:'leaf',a:s.a,u:(a+b)/2,w:.82,d:.05,h:2,e,r:ri,fl:r.fl});s.holes.push({a:a-.04,b:b+.04,y0:0,y1:2,t:'leaf'});solid.push(rect(r,s.a,(a+b)/2,.82,.07));break}
  /* свободное место комнаты связно: из любой двери можно дойти до любой другой */
  let mask=null;const BR=w*d>10&&(P.big||P.floors>2||P.area>250)?BODY+.07:BODY,S0=.1,nx=Math.max(1,Math.round(w/S0)),nz=Math.max(1,Math.round(d/S0)),at=(x,z)=>Math.min(nx-1,Math.max(0,Math.floor((x-r.x0)/w*nx)))+nx*Math.min(nz-1,Math.max(0,Math.floor((z-r.z0)/d*nz))),fine=()=>{const ok=new Uint8Array(nx*nz);let wide=0;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=r.x0+(i+.5)*w/nx,z=r.z0+(j+.5)*d/nz,c=Math.min(...bars.map(q=>away(x,z,q)),...solid.map(q=>away(x,z,q)));if(c>=BR)ok[i+nx*j]=1}
    if(!spots.length)return true;const st=[at(...spots[0])];if(!ok[st[0]])return false;ok[st[0]]=2;while(st.length){const c=st.pop(),i=c%nx,j=c/nx|0;wide++;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>=nx||J>=nz)continue;const q=I+nx*J;if(ok[q]===1){ok[q]=2;st.push(q)}}}
    mask=ok;return spots.every(s=>ok[at(...s)]===2)&&wide*w*d/nx/nz>.35},reach=(x,z)=>!spots.length||mask[at(x,z)]===2;
  const keep=(q,R,F)=>{solid.push(R);if(!fine()){solid.pop();return null}if(F)front.push(F);it.push({fl:r.fl,r:ri,...q});return it[it.length-1]};
  /* поставить к стене: первая подходящая ширина, лучшее место по оценке s. f — сколько места нужно перед мебелью */
  const put=(k,ws,dd,h,{on=[0,1,2,3],f=.5,s=q=>-q.e,g=0}={})=>{for(const W of[].concat(ws)){const L=[];for(const a of on){const q=SD[a],dep=a&1?w:d;if(dep<dd+f)continue;for(let u=q.lo+W/2+.02;u<=q.hi-W/2-.019;u+=.05){if(q.holes.some(o=>o.a<u+W/2+.03&&o.b>u-W/2-.03&&(o.t!=='win'||h>o.y0+.01)))continue;
        const R=rect(r,a,u,W,dd,g);if(zone.some(z=>hit(R,z))||solid.some(z=>hit(R,z,.015))||front.some(z=>hit(R,z)))continue;const F=rect(r,a,u,W,dd+f,g);if(solid.some(z=>hit(F,z,-.02)))continue;L.push({a,u,R,F,v:s({a,u,R,e:Math.min(u-W/2-q.lo,q.hi-u-W/2),lo:q.lo,hi:q.hi,W})})}}
      L.sort((a,b)=>b.v-a.v);for(const q of L.slice(0,6)){const x=keep({k,a:q.a,u:q.u,w:W,d:dd,h,g},q.R,q.F);if(x)return x}}return null};
  /* поставить посреди комнаты поближе к точке */
  const free=(k,W,D,h,x,z,a=0,gap=.42)=>{let b=null;const g=k==='table'?gap:.02;for(let X=r.x0+W/2+g;X<=r.x1-W/2-g+1e-6;X+=.1)for(let Z=r.z0+D/2+g;Z<=r.z1-D/2-g+1e-6;Z+=.1){const R={x0:X-W/2,x1:X+W/2,z0:Z-D/2,z1:Z+D/2};if(zone.some(q=>hit(R,q))||solid.some(q=>hit(R,q,g))||(k!=='coffee'&&front.some(q=>hit(R,q))))continue;const v=-Math.hypot(X-x,Z-z);if(!b||v>b.v)b={X,Z,R,v}}
    return b&&keep({k,a,x:b.X,z:b.Z,w:W,d:D,h},b.R)};
  const mid=q=>-Math.abs(q.u-(q.lo+q.hi)/2),door=spots[0]||[cx,cz],far=q=>Math.hypot((q.R.x0+q.R.x1)/2-door[0],(q.R.z0+q.R.z1)/2-door[1]),win=a=>SD[a].holes.some(h=>h.t==='win'||h.t==='slide'),flat=(q,y=.5,f)=>it.push({fl:r.fl,r:ri,flat:1,h:.02,...q});
  if(!box){
    if(k==='bed'){const b=put('bed',w*d<9?[1.4,1.2,.9]:[1.6,1.4,1.2,.9],2.08,1.05,{f:.55,s:q=>far(q)*.7+mid(q)*.9-(win(q.a)?1.2:0)+q.W*.2})||put('bed',[1.4,1.2,.9],2.02,.74,{f:.3,s:q=>far(q)-q.e})||put('bed',[.9,.8],1.92,.74,{f:.05,s:q=>-q.e});
      if(b){for(const e of[-1,1]){const u=b.u+e*(b.w/2+.25),q=SD[b.a];if(u-.22<q.lo||u+.22>q.hi)continue;const R=rect(r,b.a,u,.42,.4);if(zone.some(z=>hit(R,z))||solid.some(z=>hit(R,z,.01))||q.holes.some(o=>o.a<u+.22&&o.b>u-.22&&o.t!=='win'))continue;keep({k:'night',a:b.a,u,w:.42,d:.4,h:.5},R)}
        flat({k:'rug',a:b.a,u:b.u,w:Math.min(b.w+1,2.4),d:1.5,g:.95})}
      put('wardrobe',[2.4,1.8,1.2,.9],.6,2.3,{f:.6});if(w*d>13)put('desk',[1.2,1],.55,.74,{f:.7,s:q=>(win(q.a)?1:0)-q.e*.3})||put('drawers',[1,.8],.42,.85,{f:.5});if(w*d>11)put('plant',.36,.36,1.1,{f:0,s:q=>-q.e*3+far(q)*.2})}
    /* диван, напротив телевизор, между ними столик и ковёр. zc — середина уголка по глубине комнаты */
    const seat=(ws,zc)=>{const sq={f:1.25,on:[3,1,0,2],s:q=>-Math.abs((q.R.z0+q.R.z1)/2-zc)*1.4-(q.a===2?1.5:0)-(win(q.a)?.3:0)+(q.a===3?.35:0)},so=put('sofa',ws,.95,.72,sq)||put('sofa',[2,1.7,1.5],.9,.72,{...sq,f:.85})||put('sofa',[1.7,1.5],.85,.72,{...sq,f:.6});
      if(so){const R=rect(r,so.a,so.u,so.w,so.d),fx=(so.a===1?1:so.a===3?-1:0),fz=(so.a===0?1:so.a===2?-1:0),mx=(R.x0+R.x1)/2,mz=(R.z0+R.z1)/2;const op=(so.a+2)%4;put('tv',[1.8,1.5,1.2],.4,1.35,{f:.4,on:[op],s:q=>-Math.abs(q.u-so.u)});free('coffee',fx?.6:.95,fx?.95:.6,.38,mx+fx*1.05,mz+fz*1.05,so.a);flat({k:'rug',a:so.a,u:so.u,w:Math.min(so.w+.6,2.8),d:1.7,g:.7})}return so};
    if(k==='live'){const large=w*d>36,kit=put('kitchen',w*d<22?[2.4,1.8]:large?[4.2,3.6,3,2.4]:[3.6,3,2.4,1.8],.62,.92,{f:.95,on:[0,3,1],s:q=>(q.a===0?3:0)-q.e*1.5-Math.abs((q.R.z0+q.R.z1)/2-r.z0)*.6}),KR=kit&&rect(r,kit.a,kit.u,kit.w,kit.d),kx=kit?(KR.x0+KR.x1)/2:cx;
      if(kit)put('fridge',.62,.66,1.95,{f:.6,s:kit.a&1?q=>-away((q.R.x0+q.R.x1)/2,(q.R.z0+q.R.z1)/2,KR)*2-(q.a===kit.a?0:.5):q=>-Math.hypot((q.R.x0+q.R.x1)/2-kx,(q.R.z0+q.R.z1)/2-r.z0)});
      const isl=large&&kit&&!(kit.a&1)&&Math.min(w,d)>5?free('island',2,.9,.92,kx,KR.z1+1.55):null,tz=isl?isl.z+1.95:r.z0+Math.min(2.5,d*.4);
      seat(large?[2.7,2.3,2,1.7]:[2.3,2,1.7],r.z0+d*(isl?.8:.68));
      free('table',large?1.7:1.5,1.75,.75,cx,tz)||free('table',1.2,1.6,.75,cx,isl?tz:r.z0+Math.min(2.4,d*.4),0,.32)||put('table2',1.5,.72,.75,{f:.35,s:q=>-Math.abs((q.R.z0+q.R.z1)/2-(r.z0+d*.45))+(win(q.a)?.3:0)});
      put('plant',.42,.42,1.5,{f:0,s:q=>-q.e*3+((q.a===2||q.a===3)?.6:0)});if(large){put('shelf',[1.4,1,.8],.34,2.15,{f:.6,s:q=>-q.e+far(q)*.1});put('chair',.8,.82,.8,{f:.5,s:q=>-q.e*1.5+(q.R.z0+q.R.z1)/2*.4});const p0=it.find(i=>i.r===ri&&i.k==='plant'),pq=p0&&rect(r,p0.a,p0.u,p0.w,p0.d),p1=pq&&{x:pq.x0,z:pq.z0};put('plant',.42,.42,1.5,{f:0,s:q=>-q.e*3+(p1?(Math.hypot((q.R.x0+q.R.x1)/2-p1.x,(q.R.z0+q.R.z1)/2-p1.z)<2.5?-9:0):0)+far(q)*.3})}}
    if(k==='lounge'){seat([2.7,2.3,2,1.7],cz);put('shelf',[1.8,1.4,1,.8],.34,2.15,{f:.6,s:q=>-q.e});put('chair',.8,.82,.8,{f:.5,s:q=>-q.e*2+far(q)*.3});put('plant',.42,.42,1.5,{f:0,s:q=>-q.e*3})}
    if(k==='gym'){const mi=put('mirror',[2.4,1.8,1.2],.03,2,{f:.9,s:q=>mid(q)-(win(q.a)?2:0)});put('tread',.82,1.75,1.35,{f:.5,s:q=>(win(q.a)?1.4:0)-q.e*.5});if(w*d>17)put('tread',.82,1.75,1.35,{f:.5,s:q=>(win(q.a)?1.4:0)-q.e*.5});put('dumb',[1.4,1],.45,.9,{f:.7,s:q=>-q.e+(mi&&q.a===mi.a?.6:0)});put('press',1.3,1.5,1.15,{f:.4,s:q=>-q.e+far(q)*.2});flat({k:'yoga',x:cx,z:cz,w:.62,d:1.8,a:0});if(w>4)flat({k:'yoga',x:cx+.85,z:cz,w:.62,d:1.8,a:0})}
    if(k==='wash'){put('wash',.6,.6,.86,{f:.55,s:q=>-q.e*2+far(q)*.3-(win(q.a)?.4:0)});put('wash',.6,.6,.86,{f:.55,s:q=>-q.e*2+far(q)*.3-(win(q.a)?.4:0)});put('sink',[.6,.5],.42,.86,{f:.45,s:q=>-q.e*.5});put('racks',[1.4,1,.8],.45,2.3,{f:.5,s:q=>-q.e})}
    if(k==='store'){const o=[w>=d?0:1,w>=d?2:3];put('racks',[2.4,1.8,1.4,1,.8],.45,2.3,{f:.55,on:o,s:q=>-q.e})||put('racks',[1.4,1,.8],.4,2.3,{f:.45});if(Math.min(w,d)>1.75)put('racks',[2.4,1.8,1.4,1,.8],.45,2.3,{f:.5})}
    if(k==='work'){put('desk',[1.5,1.3,1.1],.65,.74,{f:.8,s:q=>(win(q.a)?1.2:0)+mid(q)*.6});put('shelf',[1.8,1.4,1,.8],.34,2.15,{f:.5,s:q=>-q.e});if(w*d>14)put('sofa',[2,1.7],.95,.72,{f:.7,s:q=>-Math.abs(q.e-.3)+far(q)*.1})||put('chair',.8,.82,.8,{f:.45,s:q=>-q.e*2+far(q)*.3});else if(w*d>9)put('chair',.8,.82,.8,{f:.45,s:q=>-q.e*2+far(q)*.3});put('plant',.36,.36,1.2,{f:0,s:q=>-q.e*3});flat({k:'rug',x:cx,z:cz,w:Math.min(w-1,2.1),d:Math.min(d-1,1.5),a:0})}
    if(k==='bath'){const base=[it.length,solid.length,front.length],small=()=>{it.length=base[0];solid.length=base[1];front.length=base[2];put('wc',.38,.62,.8,{f:.35,s:q=>far(q)*.2-Math.abs(q.e-.2)});put('sink',[.6,.5,.4],.42,.86,{f:.4,s:q=>mid(q)*.2-far(q)*.1})||put('sink',[.45,.36],.28,.86,{f:.3});put('shower',.9,.9,2.05,{f:.2,s:q=>-q.e*3})||put('shower',.8,.8,2.05,{f:.1,s:q=>-q.e*3})||put('shower',.7,.7,2.05,{f:.05,s:q=>-q.e*3})};
      put('tub',[1.7,1.5],.75,.58,{f:.45,s:q=>far(q)-q.e*2})||put('shower',.9,.9,2.05,{f:.35,s:q=>-q.e*3+far(q)*.4})||put('shower',.8,.8,2.05,{f:.2,s:q=>-q.e*3});put('sink',[.9,.6,.5],.46,.86,{f:.5,s:q=>mid(q)-(win(q.a)?.6:0)});put('wc',.38,.62,.8,{f:.4,s:q=>-Math.abs(q.e-.25)*.6+far(q)*.1});if(!it.some(i=>i.k==='wc')||!it.some(i=>i.k==='sink'))small();if(w*d>5&&!P.rooms.some(q=>q.k==='wash'))put('wash',.6,.6,.86,{f:.45})}
    if(k==='boil'){put('boiler',.6,.5,1.9,{f:.5,s:q=>-q.e*2+far(q)*.4});put('tank',.62,.62,1.55,{f:.2,s:q=>-q.e*2+far(q)*.4});if(!P.rooms.some(q=>q.k==='wash'))put('wash',.6,.6,.86,{f:.45})}
    if(k==='ward'){const o=[w>=d?0:1,w>=d?2:3,0,1,2,3];put('racks',[3,2.4,1.8,1.4,1,.8],.56,2.3,{f:.6,on:o.slice(0,2),s:q=>-q.e})||put('racks',[1.4,1,.8],.5,2.3,{f:.45});if(Math.min(w,d)>1.95)put('racks',[2.4,1.8,1.4,1,.8],.5,2.3,{f:.5})}
    if(k==='hall'&&fd){const nr=n=>q=>-(fd.a&1?Math.abs((q.R.x0+q.R.x1)/2-fd[0]):Math.abs((q.R.z0+q.R.z1)/2-fd[1]))*1+n;const by=v=>q=>-Math.abs(Math.hypot((q.R.x0+q.R.x1)/2-fd[0],(q.R.z0+q.R.z1)/2-fd[1])-v)-q.e*.2;put('coat',[1.4,1.1,.8],.4,2.2,{f:.55,s:by(1.7)})||put('coat',[1.1,.8],.32,2.2,{f:.5,s:by(1.7)});put('bench',[1,.8],.34,.46,{f:.5,s:by(2.4)});put('plant',.32,.32,1.1,{f:0,s:q=>-q.e*2});flat({k:'mat',x:fd[0],z:fd[1]-.1,w:.95,d:.6,a:0})}
    else if(k==='hall'||k==='land'){const wd=Math.min(w,d);if((!r.sub||w*d>7)&&wd>1.3){if(wd>2.6&&w*d>11)put('chair',.8,.82,.8,{f:.6,s:q=>-q.e*2+(win(q.a)?.4:0)});put('drawers',[1.2,1,.8],.36,.85,{f:wd<1.75?.7:.55,s:q=>-q.e-(win(q.a)?.6:0)});put('plant',.34,.34,1.2,{f:0,s:q=>-q.e*3+(win(q.a)?.4:0)})}}
  }
  fine();return{it,solid,SD,spots,reach,fd}};

/* только мебель: этого хватает планировке */
export function*places(P){const st=stairBox(P),{rooms,all,J}=cells(P),LD=climb(P),R=[];for(const r of rooms){R.push(room(P,r,r.i,st&&(r.k==='hall'||r.k==='land')?[st]:[],J,LD));yield}return{rooms,all,J,R,LD,items:R.flatMap(q=>q.it),walls:all.map(q=>R[q.i]?R[q.i].SD:walls(P,q,J))}}
/* весь дом: мебель, точки, стены для взгляда и путь между точками */
export function*tourSteps(P){const{rooms,all,J,R,LD,walls:WL}=yield*places(P),st=stairBox(P);const items=R.flatMap(q=>q.it),F=Array.from({length:P.floors},(_,f)=>rooms.filter(r=>r.fl===f)),SS=SIDES(P);
  /* всё, сквозь что нельзя пройти, по этажам: w — стены, сквозь них и не видно. Комнаты и проёмы между ними остаются свободными */
  const solid=F.map((A,f)=>{const L=A.flatMap(r=>R[r.i].solid),Q=SS[Math.min(f,SS.length-1)];
    for(const k in Q){const s=Q[k],a=s.c-s.len/2-(s.a<0?T:0),b=s.c+s.len/2+(s.b<0?T:0),p=[s.p-s.n*T,s.p].sort((x,y)=>x-y);L.push(s.ax?{x0:p[0],x1:p[1],z0:a,z1:b,w:1}:{x0:a,x1:b,z0:p[0],z1:p[1],w:1})}
    for(const w of P.inner)if(w.fl===f){let iv=[[w.a,w.b]];for(const d of w.doors)iv=cut(iv,d-DOOR,d+DOOR);for(const[a,b]of iv)L.push(w.ax?{x0:w.c-.1,x1:w.c+.1,z0:a,z1:b,w:1}:{x0:a,x1:b,z0:w.c-.1,z1:w.c+.1,w:1})}
    for(const g of P.rail||[])if(g.fl===f)L.push(g.ax?{x0:g.c-.05,x1:g.c+.05,z0:g.a,z1:g.b}:{x0:g.a,x1:g.b,z0:g.c-.05,z1:g.c+.05});
    for(const q of[...(P.void||[]),...(P.wells||[])])if(q.fl===f)L.push({x0:q.in.x0,x1:q.in.x1,z0:q.in.z0,z1:q.in.z1,air:1});return L}),
    /* по клеткам 0,5 м: рядом с точкой немного препятствий */C=.5,X0=-P.L/2,Z0=-P.W/2,NX=Math.ceil(P.L/C),NZ=Math.ceil(P.W/C),bk=solid.map(()=>[]),at=(f,x,z)=>{const i=Math.floor((x-X0)/C),j=Math.floor((z-Z0)/C);if(i<0||j<0||i>=NX||j>=NZ)return null;const k=i+NX*j,b=bk[f];return b[k]||(b[k]=solid[f].filter(q=>q.x0<X0+i*C+C+1&&q.x1>X0+i*C-1&&q.z0<Z0+j*C+C+1&&q.z1>Z0+j*C-1))},
    IN=F.map((_,f)=>rects(P,f,-T)),inn=(f,x,z)=>IN[f].some(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1),
    dist=(f,x,z)=>{const L=at(f,x,z);if(!L||!inn(f,x,z))return 0;let d=1;for(const q of L){const e=away(x,z,q);if(e<d)d=e}return d};
  /* можно ли здесь стоять: не ближе g к стене и мебели */
  const ok=(f,x,z,g=BODY)=>dist(f,x,z)>=g-1e-6;const gap=(r,x,z)=>dist(r.fl,x,z);
  const roomAt=(f,x,z)=>F[f].find(r=>inside(r,x,z,0))||F[f].find(r=>inside(r,x,z,-.11));
  /* видно ли по прямой: сквозь стены нельзя, в проёмы можно */
  const open=(f,x,z)=>{const L=at(f,x,z);return!!L&&inn(f,x,z)&&!L.some(q=>q.w&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)};
  const see=(f,a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08);for(let i=1;i<n;i++)if(!open(f,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
  /* какие комнаты видны отсюда: лучи во все стороны. Из второго света видно этаж ниже и выше, с лестницы — соседние этажи */
  const VO=all.filter(r=>r.k==='void'),WE=all.filter(r=>r.k==='well'),beside=(q,f)=>J.filter(j=>(j.A===q||j.B===q)&&j.fl===f).map(j=>j.A===q?j.B:j.A).filter(r=>rooms[r.i]===r);
  const view=(f,x,z)=>{const S=new Set,A=roomAt(f,x,z);if(A)S.add(A.i);const over=VO.filter(q=>q.fl===f+1);for(let i=0;i<120;i++){const a=i*Math.PI/60,dx=Math.sin(a)*.2,dz=Math.cos(a)*.2;let X=x,Z=z,last=null;for(let n=0;n<110;n++){X+=dx;Z+=dz;if(!open(f,X,Z))break;if(last&&inside(last,X,Z,0))continue;const r=roomAt(f,X,Z);if(r){S.add(r.i);last=r;continue}last=null;for(const q of VO)if(q.fl===f&&inside(q,X,Z,0))S.add(P.live2??(P.live2=rooms.find(r=>r.fl===f-1&&r.k==='live').i));for(const q of WE)if(q.fl===f&&inside(q,X,Z,0))for(const e of[f-1,f+1])for(const w of WE)if(w.fl===e)beside(w,e).forEach(r=>S.add(r.i))}}
    if(over.length)for(const i of[...S])if(rooms[i].k==='live')for(const q of over)beside(q,f+1).forEach(r=>S.add(r.i));if(st)for(const i of[...S])if(rooms[i].k==='hall'||rooms[i].k==='land')for(const r of rooms)if(r.k==='hall'||r.k==='land')S.add(r.i);return[...S]};
  /* куда смотреть: мебель и окна своей комнаты, простор впереди, но не в упор на шкаф и не в дверь */
  const VAL={island:1.6,tread:1.6,press:1.4,dumb:1,mirror:.6,bed:2.6,sofa:2.4,kitchen:2.6,table:1.8,table2:1.4,desk:2,shelf:1.3,tub:2,shower:1.4,sink:2,wc:.9,boiler:2,tank:1,racks:1.8,coat:1.6,wardrobe:.9,tv:1,plant:.7,chair:1,drawers:1,leaf:-1.2,fridge:.6},
    mid=R.map(q=>q.it.filter(i=>VAL[i.k]).map(i=>{const b=i.x===undefined?rect(rooms[i.r],i.a,i.u,i.w,i.d,i.g||0):{x0:i.x,x1:i.x,z0:i.z,z1:i.z};return{x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2,v:VAL[i.k],w:Math.max(i.w,i.d)}})),
    tall=R.map(q=>q.it.filter(i=>i.h>1.3&&!i.flat).map(i=>i.x===undefined?rect(rooms[i.r],i.a,i.u,i.w,i.d,i.g||0):{x0:i.x-i.w/2,x1:i.x+i.w/2,z0:i.z-i.d/2,z1:i.z+i.d/2}));
  if(st)for(const r of rooms)if(r.k==='hall')tall[r.i].push(st);const ray=(r,x,z,a)=>{const dx=Math.sin(a),dz=-Math.cos(a);let t=.1;for(;t<9;t+=.1){const X=x+dx*t,Z=z+dz*t;if(!open(r.fl,X,Z)||tall[r.i].some(q=>X>q.x0&&X<q.x1&&Z>q.z0&&Z<q.z1))break}return t};
  const face=(r,x,z)=>{let b=0,v=-1e9;for(let i=0;i<24;i++){const a=i*Math.PI/12;let s=0;for(let j=-3;j<=3;j++){const t=ray(r,x,z,a+j*.17);s+=Math.min(t,3.6)*(1-Math.abs(j)*.12)*.55-(t<1?.5:0)}
      const see=(X,Z,k,w)=>{const D=Math.hypot(X-x,Z-z),e=Math.abs(Math.atan2(Math.sin(Math.atan2(X-x,-(Z-z))-a),Math.cos(Math.atan2(X-x,-(Z-z))-a)));if(e<.62&&D>.5)s+=k*(1-e*.8)*Math.min(1,D/1.9)*(D<1?.5:1)};
      for(const m of mid[r.i])see(m.x,m.z,m.v);for(const q of R[r.i].SD)for(const h of q.holes)if(h.t==='win'||h.t==='slide'||h.t==='front'){const u=(h.a+h.b)/2;see(...(q.a===0?[u,r.z0]:q.a===2?[u,r.z1]:q.a===1?[r.x0,u]:[r.x1,u]),h.t==='slide'?2.4:h.t==='front'?.8:1.9)}
      if(P.stair&&(r.k==='hall'||r.k==='land')){const c=st?[(P.stair.x0+P.stair.x1)/2,P.stair.z0-P.stair.n*P.stair.st/2]:[(P.stair.x0+P.stair.x1)/2,(P.stair.z0+P.stair.z1)/2];if(st||Math.hypot(c[0]-x,c[1]-z)<5)see(...c,1.6)};if(s>v){v=s;b=a}}return[b,v]};
  /* точки: первая недалеко от входа в комнату, вторая в другом её конце */
  const pts=[];for(const r of rooms){yield;const w=r.x1-r.x0,d=r.z1-r.z0,C=[];for(let x=r.x0+.25;x<=r.x1-.249;x+=.1)for(let z=r.z0+.25;z<=r.z1-.249;z+=.1){const c=gap(r,x,z);if(c>=.24&&R[r.i].reach(x,z))C.push({x,z,c})}
    const s=R[r.i].spots[0]||[(r.x0+r.x1)/2,(r.z0+r.z1)/2],e=R[r.i].fd&&P.stair&&st?[s[0]-.12,s[1]]:s,wide=C.some(q=>q.c>=.36)?.36:.24,L=C.filter(q=>q.c>=wide);if(!L.length)continue;
    const near=Math.min(1.1,Math.max(w,d)*.35),best=(A,v)=>A.reduce((b,q)=>!b||v(q)>v(b)?q:b,null),p=best(L,q=>-Math.abs(Math.hypot(q.x-e[0],q.z-e[1])-near)+Math.min(q.c,.7)*1.1);
    const add=q=>{const[a]=face(r,q.x,q.z),t=Math.min(...[-.2,0,.2].map(e=>ray(r,q.x,q.z,a+e)));pts.push({id:pts.length,r:r.i,fl:r.fl,x:q.x,z:q.z,a,p:-Math.max(.1,Math.min(.4,.06+.5/t))})};/* в маленькой комнате точка одна: берём место, откуда видно больше всего */const big=w*d>=(r.k==='hall'||r.k==='land'?7:13)||Math.max(w,d)>5;let one=p;if(!big&&L.length>1){let v=-1e9;const k=Math.max(1,Math.ceil(L.length/14));for(let i=0;i<L.length;i+=k){const q=L[i],e=face(r,q.x,q.z)[1]+Math.min(q.c,.5);if(e>v){v=e;one=q}}yield}add(one);
    /* в длинном холле и большой гостиной точек больше: до следующей не дальше 4 м */if(big)for(let n=0,A=[p];n<4;n++){const D=q=>Math.min(...A.map(a=>Math.hypot(q.x-a.x,q.z-a.z))),M=L.filter(q=>D(q)>=(n?3:1.7));if(!M.length||n&&Math.max(w,d)<6.5)break;const q=best(M,q=>Math.min(D(q),4)*.6+Math.min(q.c,.8)*1.6);A.push(q);add(q)}}
  /* кратчайший путь по этажу. Сетка 12 см, потом лишние повороты убираем */
  const H=.12,nx=Math.ceil(P.L/H),nz=Math.ceil(P.W/H),G=[];
  const grid=f=>G[f]||(G[f]=Uint8Array.from({length:nx*nz},(_,k)=>ok(f,-P.L/2+(k%nx+.5)*H,-P.W/2+((k/nx|0)+.5)*H)?1:0));
  const cell=(f,x,z)=>{const g=grid(f),i=Math.floor((x+P.L/2)/H),j=Math.floor((z+P.W/2)/H);let b=-1,v=9;for(let a=-4;a<=4;a++)for(let c=-4;c<=4;c++){const I=i+a,J=j+c;if(I<0||J<0||I>=nx||J>=nz||!g[I+nx*J])continue;const q=Math.hypot(a,c);if(q<v){v=q;b=I+nx*J}}return b};
  const line=(f,a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);for(let i=1;i<n;i++)if(!ok(f,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,BODY-.03))return false;return true};
  const path=(f,a,b)=>{if(line(f,a,b))return[a,b];const g=grid(f),s=cell(f,...a),e=cell(f,...b);if(s<0||e<0)return null;const D=new Float64Array(nx*nz).fill(1e9),from=new Int32Array(nx*nz).fill(-1),Q=[[s]];D[s]=0;
    for(let l=0;l<Q.length;l++)for(const c of Q[l]||[]){if(Math.round(D[c]*2)<l)continue;if(c===e){l=Q.length;break}const i=c%nx,j=c/nx|0;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++){if(!x&&!y)continue;const I=i+x,J=j+y;if(I<0||J<0||I>=nx||J>=nz)continue;const q=I+nx*J;if(!g[q]||(x&&y&&(!g[i+x+nx*j]||!g[i+nx*(j+y)])))continue;const v=D[c]+(x&&y?1.414:1);if(v<D[q]-1e-4){D[q]=v;from[q]=c;const k=Math.round(v*2);(Q[k]||(Q[k]=[])).push(q)}}}
    if(D[e]>1e8)return null;const L=[b];for(let c=e;c!==s;c=from[c])L.push([-P.L/2+(c%nx+.5)*H,-P.W/2+((c/nx|0)+.5)*H]);L.push(a);L.reverse();const O=[L[0]];for(let i=0;i<L.length-1;){let j=L.length-1;while(j>i+1&&!line(f,L[i],L[j]))j--;O.push(L[j]);i=j}return O};
  return{items,rooms,all,J,st:P.stair?(P.stair.st?{x0:P.stair.x0,x1:P.stair.x1,z0:P.stair.z0-P.stair.n*P.stair.st,z1:P.stair.z0}:P.stair):null,pts,lad:LD,walls:WL,see,ok,open,view,path,roomAt,gap:p=>dist(p.fl,p.x,p.z)}}
export const tour=P=>{const g=tourSteps(P);let q;while(!(q=g.next()).done);return q.value};
