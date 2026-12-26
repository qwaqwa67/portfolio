/* Страница проекта: чертёж этажа поднимается в объём. Стены, проёмы и мебель те же, что в 3D (plan.js, layout.js), рисуем их сами на обычном холсте.
   Проекция без перспективы: сверху это ровно чертёж, с наклоном — макет, срезанный на высоте CUT. Порядок рисования — от дальних к ближним (order) */
import{plan as make,SIDES,outline,cut}from'../plan.js';
import{places,rect}from'../layout.js';
import{clamp,mix,io,seg,calm,dec,h,loop,spring,board,colors,blend,alpha,drag,seenOnce}from'./lib.js';
const CUT=1.3,T=.3,UP=Math.PI/2,TILT=.72,YAW=-.52,GAP0=5.4;
/* предметы брусками: x вдоль стены, z от стены, y — высота, тон 0 светлый … 3 тёмный */
const legs=(w,d,H,x=0,z=0)=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[x+a*(w/2-.05)-.03,x+a*(w/2-.05)+.03,z+b*(d/2-.05)-.03,z+b*(d/2-.05)+.03,0,H,2]);
const seat=(x,z,f)=>[[x-.21,x+.21,z-.21,z+.21,.4,.46,1],[x-.21,x+.21,z-f*.21-.02,z-f*.21+.02,.46,.86,2]];
const IT={
  bed:(w,d)=>[[-w/2,w/2,0,.07,0,.95,2],[-w/2,w/2,.07,d,.1,.42,0],...(w>1.3?[-1,1]:[0]).map(s=>[s*w/4-.32,s*w/4+.32,.14,.52,.42,.55,0]),[-w/2-.02,w/2+.02,.66,d+.02,.2,.5,1]],
  sofa:(w,d)=>[[-w/2,w/2,0,d,.08,.42,1],[-w/2,w/2,0,.24,.42,.78,1],[-w/2,-w/2+.2,0,d,.08,.58,1],[w/2-.2,w/2,0,d,.08,.58,1]],
  table:(w,d)=>[...(w>1.3?[-.37,.37]:[-.29,.29]).flatMap(x=>[...seat(x,-(d/2-.28),1),...seat(x,d/2-.28,-1)]),[-w/2,w/2,-.41,.41,.7,.75,2]],
  coffee:(w,d)=>[[-w/2,w/2,-d/2,d/2,.32,.38,2]],
  kitchen:(w,d)=>[[-w/2,w/2,0,d,0,.86,0],[-w/2-.01,w/2+.01,0,d+.02,.86,.9,3]],
  wc:(w,d)=>[[-w/2,w/2,0,.18,0,.8,0],[-w/2,w/2,.18,d,.1,.42,0]],
  tub:(w,d)=>[[-w/2,w/2,0,d,0,.56,0],[-w/2+.09,w/2-.09,.09,d-.09,.56,.565,1]],
  desk:(w,d)=>[[-w/2,-w/2+.05,0,d,0,.7,1],[w/2-.05,w/2,0,d,0,.7,1],[-w/2,w/2,0,d,.7,.74,2],[-.3,.3,.12,.16,.76,1.12,3]],
  chair:(w,d)=>[[-w/2,w/2,0,d,.1,.42,1],[-w/2,w/2,0,.18,.42,.8,1]],
  rug:(w,d)=>[[-w/2,w/2,0,d,0,.012,4]],mat:(w,d)=>[[-w/2,w/2,-d/2,d/2,0,.012,4]],yoga:(w,d)=>[[-w/2,w/2,-d/2,d/2,0,.012,4]],
  plant:()=>[[-.16,.16,.05,.37,0,.36,2]],leaf:(w)=>[[-w/2,w/2,0,.05,0,CUT,1]],bench:(w,d)=>[[-w/2,w/2,0,d,.4,.46,2],...legs(w,d,.4,0,d/2)],
  shower:(w,d)=>[[-w/2,w/2,0,d,0,.06,1]],tv:(w,d)=>[[-w/2,w/2,0,d,.12,.46,2],[-.6,.6,.12,.17,.6,CUT,3]],night:(w,d)=>[[-w/2,w/2,0,d,0,.46,0]],mirror:()=>[],
  tread:(w,d)=>[[-w/2,w/2,.1,d,.04,.18,3],[-w/2,w/2,.1,.16,.18,1.2,3]],press:(w,d)=>[[-.2,.2,.2,d,.36,.44,3],[-w/2,w/2,.34,.38,1,1.04,3]]};
const WALLT=9,GLASS=8;

/* всё, что стоит на этаже: прямоугольник на полу и бруски внутри него */
const build=(P,G)=>{const SS=SIDES(P),L=[];
  for(let k=0;k<P.floors;k++){const F={k,W:[],O:outline(P,k,0),I:outline(P,k,-T),rooms:G.rooms.filter(r=>r.fl===k),holes:[]};
    const put=(x0,x1,z0,z1,b)=>F.W.push({x0,x1,z0,z1,b}),S=SS[Math.min(k,SS.length-1)];
    /* наружные стены: отрезки между проёмами, под окном — низкая стенка и стекло */
    for(const n in S){const s=S[n],ax=s.ax,c0=s.c-s.len/2,c1=s.c+s.len/2,p0=Math.min(s.p,s.p-s.n*T),p1=p0+T;/* угол принадлежит стенам вдоль x */const e0=ax?.3:0,op=P.op.filter(o=>o.side===n&&o.fl===k).map(o=>({a:o.u+s.c-o.w/2,b:o.u+s.c+o.w/2,sill:Math.min(CUT,o.sill*.25),t:o.type}));
      const add=(a,b,B)=>b-a>.01&&(ax?put(p0,p1,a,b,B):put(a,b,p0,p1,B));let iv=[[c0+e0,c1-e0]];for(const o of op)iv=cut(iv,o.a,o.b);for(const[a,b]of iv)add(a,b,[[0,CUT,WALLT]]);
      for(const o of op){const B=[];if(o.sill>.05)B.push([0,o.sill,WALLT]);if(o.t==='win'||o.t==='slide')B.push([Math.max(.03,o.sill),CUT,GLASS]);if(B.length)add(o.a,o.b,B);
        if(o.t==='door'){const w=o.b-o.a;/* входная дверь распахнута внутрь */ax?put(s.p-s.n*T-(s.n>0?w:0),s.p-s.n*T+(s.n>0?0:w),o.a-.05,o.a,[[0,CUT,2]]):put(o.a-.05,o.a,s.p-s.n*T-(s.n>0?w:0),s.p-s.n*T+(s.n>0?0:w),[[0,CUT,2]])}}}
    for(const w of P.inner){if(w.fl!==k)continue;let iv=[[w.a,w.b]];for(const d of w.doors)iv=cut(iv,d-.42,d+.42);for(const[a,b]of iv)w.ax?put(w.c-.055,w.c+.055,a,b,[[0,CUT,WALLT]]):put(a,b,w.c-.055,w.c+.055,[[0,CUT,WALLT]])}
    for(const w of P.rail||[])if(w.fl===k)w.ax?put(w.c-.03,w.c+.03,w.a,w.b,[[0,.95,GLASS]]):put(w.a,w.b,w.c-.03,w.c+.03,[[0,.95,GLASS]]);
    /* лестница: вверх — ступени до среза, на верхнем этаже — проём со ступенями вниз */
    const st=P.stair;if(st&&P.floors>1){const R=3/17;if(st.st){for(let i=0;i<st.n;i++){const y=(i+1)*3/(st.n+1);if(k<P.floors-1)put(st.x0,st.x1,st.z0-(i+1)*st.st,st.z0-i*st.st,[[0,Math.min(y,CUT),0]])}if(k)F.holes.push([st.x0,st.x1,st.z0-st.n*st.st,st.z0,st.n,0])}
      else{const ax=st.ax==='x',[u0,u1]=ax?[st.x0,st.x1]:[st.z0,st.z1],[v0,v1]=ax?[st.z0,st.z1]:[st.x0,st.x1],near=st.s<0?u1:u0,m=(v0+v1)/2;if(k<P.floors-1)for(let i=0;i<8;i++){const a=near+st.s*i*.27,b=a+st.s*.27,lo=Math.min(a,b),hi=Math.max(a,b),y=Math.min((i+1)*R,CUT);ax?put(lo,hi,v0,m-.03,[[0,y,0]]):put(v0,m-.03,lo,hi,[[0,y,0]])}
        if(k)F.holes.push([st.x0,st.x1,st.z0,st.z1,8,ax?1:0])}}
    for(const v of P.void||[])if(v.fl===k)F.holes.push([v.in.x0,v.in.x1,v.in.z0,v.in.z1,-1,0]);
    /* мебель */
    for(const i of G.items){if(i.fl!==k)continue;const r=G.rooms[i.r],free=i.x!==undefined,g=i.g||0,R=free?null:rect(r,i.a,i.u,i.w,i.d,g),fz=free&&i.flat?0:0,ox=free?i.x:i.a===1?R.x0:i.a===3?R.x1:i.u,oz=free?i.z-fz:i.a===0?R.z0:i.a===2?R.z1:i.u,a=free&&i.k==='coffee'?0:i.a||0,s=[0,1,0,-1][a],c=[1,0,-1,0][a],B=(IT[i.k]||((w,d,H)=>[[-w/2,w/2,0,d,0,Math.min(H,CUT),0]]))(i.w,i.d,i.h);if(!B.length)continue;
      const b=B.map(([x0,x1,z0,z1,y0,y1,t])=>{const p=ox+x0*c+z0*s,q=ox+x1*c+z1*s,m=oz-x0*s+z0*c,n=oz-x1*s+z1*c;return{x0:Math.min(p,q),x1:Math.max(p,q),z0:Math.min(m,n),z1:Math.max(m,n),y0,y1,t}});
      F.W.push({x0:Math.min(...b.map(q=>q.x0)),x1:Math.max(...b.map(q=>q.x1)),z0:Math.min(...b.map(q=>q.z0)),z1:Math.max(...b.map(q=>q.z1)),parts:b,flat:i.k==='rug'||i.k==='mat'||i.k==='yoga',plant:i.k==='plant',leafy:i.k==='leaf',fur:1})}
    /* бруски стен — в общий вид */
    for(const w of F.W)if(w.b)w.parts=w.b.map(([y0,y1,t])=>({x0:w.x0,x1:w.x1,z0:w.z0,z1:w.z1,y0,y1,t}));
    if(!k&&P.ter)F.ter=P.ter;L.push(F)}
  return L};

/* порядок «дальние раньше»: два бруска сравниваем на общей линии взгляда */
const order=(A,s,c)=>{const n=A.length,U=A.map(q=>{const a=[q.x0*c-q.z0*s,q.x1*c-q.z0*s,q.x0*c-q.z1*s,q.x1*c-q.z1*s];return[Math.min(...a),Math.max(...a)]}),span=(q,u)=>{let a=-1e9,b=1e9;/* точка (u·c+n·s, −u·s+n·c) */if(Math.abs(s)>1e-6){const p=(q.x0-u*c)/s,r=(q.x1-u*c)/s;a=Math.max(a,Math.min(p,r));b=Math.min(b,Math.max(p,r))}if(Math.abs(c)>1e-6){const p=(q.z0+u*s)/c,r=(q.z1+u*s)/c;a=Math.max(a,Math.min(p,r));b=Math.min(b,Math.max(p,r))}return(a+b)/2};
  const E=Array.from({length:n},()=>[]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const lo=Math.max(U[i][0],U[j][0]),hi=Math.min(U[i][1],U[j][1]);if(hi-lo<.012)continue;const u=(lo+hi)/2;if(span(A[i],u)<span(A[j],u))E[j].push(i);else E[i].push(j)}
  const done=new Uint8Array(n),out=[],go=i=>{if(done[i])return;done[i]=1;for(const j of E[i])go(j);out.push(A[i])};for(let i=0;i<n;i++)go(i);return out};

/* мебель большого дома расставляется долго, поэтому считаем её в отдельном потоке: этот же файл запускается ещё раз без страницы.
   Потока нет — считаем частями. На месте макета в это время стоит чертёж */
const SELF=typeof document!=='undefined'&&document.currentScript&&document.currentScript.src;if(typeof document==='undefined')self.onmessage=e=>{const g=places(make(e.data));let q;while(!(q=g.next()).done);postMessage(JSON.parse(JSON.stringify({rooms:q.value.rooms,items:q.value.items})))};
const apart=par=>new Promise((ok,no)=>{const w=new Worker(SELF),t=setTimeout(()=>{w.terminate();no()},6000),end=()=>{clearTimeout(t);w.terminate()};w.onmessage=e=>{end();ok(e.data)};w.onerror=()=>{end();no()};w.postMessage(par)});

const rest=()=>new Promise(r=>setTimeout(r)),spread=async g=>{let t=performance.now();for(;;){const q=g.next();if(q.done)return q.value;if(performance.now()-t>5){await rest();t=performance.now()}}};

export async function start(box,{par,lists,hint}){
  const P=make(par),G=await(SELF?apart(par):Promise.reject()).catch(()=>spread(places(P)));if(!box.isConnected)return null;const FL=build(P,G),n=FL.length,R=new AbortController;/* доехало до экрана — стены растут */
  const cv=h('canvas'),fig=h('div','pl3c');fig.append(cv);const bar=h('div','pl3b'),segs=h('div','opt pl3f');bar.append(segs);const tip=h('p','pl3h',hint);tip.setAttribute('aria-hidden','true');fig.append(tip);
  cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Макет планировки. Стрелки поворачивают, вверх и вниз меняют наклон');
  const side=h('div','pl3r'),info=h('p','pl3i');info.setAttribute('aria-live','polite');box.append(bar,fig,side);
  let GAP=GAP0;let view=n>1?'all':0,flat=calm(),sel=null,dirty=true,ord=[],oy=9;
  const S={g:spring(0,26,9.5,.001),tilt:spring(flat?UP:UP,60,14),yaw:spring(0,60,14),fl:FL.map((_,i)=>spring(n>1?(i?1.6:0):0,42,11)),op:FL.map(()=>spring(1,90,18)),s:spring(1,60,14,.01),cx:spring(0,60,14,.01),cy:spring(0,60,14,.01),pad:spring(0,60,14,.01)};
  const btn=(t,on,f)=>{const b=h('button','pb',t);b.type='button';b.setAttribute('aria-pressed',on);b.onclick=f;return b};
  let m=null;const paint=()=>{segs.innerHTML='';if(n>1)for(const v of[...FL.keys(),'all'])segs.append(btn(v==='all'?'Вместе':v+1+' этаж',String(view===v),()=>{view=v;if(sel&&v!=='all'&&sel.fl!==v)sel=null;paint();fit();go()}));
    if(!m){m=btn('','false',()=>{flat=!flat;used();paint();fit();go()});m.classList.add('pl3m');m.removeAttribute('aria-pressed');fig.append(m)}m.textContent=flat?'Поднять стены':'Показать чертёж';bar.hidden=n<2;
    side.innerHTML='';for(const f of FL){if(view!=='all'&&f.k!==view)continue;const u=h('ul');if(n>1&&view==='all')side.append(h('h3','',f.k+1+' этаж'));for(const r of lists[f.k]){const q=f.rooms.find(z=>z.n===r[1]&&Math.abs(z.x0-r[2])<.03&&Math.abs(z.z0-r[4])<.03),l=h('li'),b=h('button','',`<span>${r[1]}</span><b>${r[6]} м²</b>`);b.type='button';b.setAttribute('aria-pressed',String(!!q&&q===sel));if(q&&q===sel)b.append(h('small','',`${dec(q.x1-q.x0)} × ${dec(q.z1-q.z0)} м`));b.onclick=()=>pick(q,true);l.append(b);u.append(l)}side.append(u)}};
  const pick=(q,list)=>{if(!q)return;sel=sel===q?null:q;const id=[...side.querySelectorAll('button')].indexOf(document.activeElement);paint();if(list&&id>=0){const b=side.querySelectorAll('button')[id];b&&b.focus({preventScroll:true})}go()};
  let hinted=false;const used=()=>{if(!hinted){hinted=true;tip.classList.add('off')}};
  /* масштаб: этаж целиком на экране при любом повороте */
  const B=board(cv,()=>{dirty=true;fit(true);go()}),C=colors(box,['ink','mut','plan','soft','line','pap','acc','card','ter'],()=>go());
  function fit(now){if(!B.w)return;const f=view==='all'?FL:[FL[view]],a=S.tilt.to=flat?UP:TILTv,yaw=S.yaw.to=flat?0:YAWv,sn=Math.sin(yaw),cs=Math.cos(yaw),sp=Math.sin(a),cp=Math.cos(a),vw=()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of FL)for(const[X,Z]of q.ter?[...q.O,[q.ter.x0,q.ter.z1],[q.ter.x1,q.ter.z1]]:q.O){const u=X*cs-Z*sn,v=(X*sn+Z*cs)*sp;a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)}return[b-a+.5,d-c+CUT*cp+.5]},gap=flat?0:(()=>{if(view!=='all'||n<2)return GAP;const[wd,ht]=vw(),q=wd*(B.h-70)/(B.w-20);return GAP=clamp((q-ht)/cp/(n-1),n>2?4.6:5.4,8.2)})();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    FL.forEach((q,i)=>{const vis=view==='all'||view===i;S.op[i].to=vis?1:0;S.fl[i].to=view==='all'?i:view===i?0:i<view?-.55:.75});
    /* чертёж всех этажей сразу раскладываем рядом: сверху они закрыли бы друг друга */
    if(flat&&view==='all'){const w=Math.max(...FL.map(q=>Math.max(...q.O.map(p=>p[0]))-Math.min(...q.O.map(p=>p[0])))),d=Math.max(...FL.map(q=>Math.max(...q.O.map(p=>p[1]))-Math.min(...q.O.map(p=>p[1])))),col=B.w/B.h>w/d*.9;lay=FL.map((_,i)=>col?[(i-(n-1)/2)*(w+1.4),0]:[0,(i-(n-1)/2)*(d+1.4)])}else lay=FL.map(()=>[0,0]);
    f.forEach(q=>{const i=q.k,yy=(view==='all'?i:0)*gap,[lx,lz]=lay[i],pts=[...q.O];if(q.ter)pts.push([q.ter.x0,q.ter.z1],[q.ter.x1,q.ter.z1]);for(const[X,Z]of pts)for(const Y of[yy,yy+(flat?0:CUT)]){const u=X*cs-Z*sn+lx,v=(X*sn+Z*cs)*sp-Y*cp+lz;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)}});
    const mg=flat?1.1:.5;S.s.to=Math.min((B.w-20)/(x1-x0+mg),(B.h-(flat?110:view==='all'&&n>2?120:76))/(y1-y0+mg));S.cx.to=(x0+x1)/2;S.cy.to=(y0+y1)/2;S.pad.to=flat?26:0;S.g.to=flat||!grown?0:1;if(now===true)for(const k of['s','cx','cy','pad'])S[k].jump(S[k].to)}
  let lay=FL.map(()=>[0,0]),LAYv=FL.map(()=>[spring(0,60,14,.01),spring(0,60,14,.01)]),TILTv=TILT,YAWv=YAW,grown=false,spin=0,held=false;
  const x=B.x;let PJ;
  const step=d=>{let m=false;if(!held&&Math.abs(spin)>.02){YAWv+=spin*d;spin*=Math.exp(-d*3.2);S.yaw.to=YAWv;S.yaw.v=YAWv;fitSoft();m=true}
    for(const k of['g','tilt','yaw','s','cx','cy','pad'])m=S[k].step(d)||m;for(const q of[...S.fl,...S.op])m=q.step(d)||m;LAYv.forEach((q,i)=>{q[0].to=lay[i][0];q[1].to=lay[i][1];m=q[0].step(d)||m;m=q[1].step(d)||m});draw();return m||held};
  const fitSoft=()=>{const g=S.g.to;fit();S.g.to=g};
  function draw(){const{w,h:H,k}=B;if(!w)return;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,w,H);const a=S.tilt.v,y=S.yaw.v,sn=Math.sin(y),cs=Math.cos(y),sp=Math.sin(a),cp=Math.cos(a),s=S.s.v,X0=w/2-S.cx.v*s,Y0=H/2+S.pad.v-S.cy.v*s;
    if(oy!==y){oy=y;ord=FL.map(f=>({fl:f.W.filter(q=>q.flat),up:order(f.W.filter(q=>!q.flat),sn,cs)}))}
    const ink=C.ink,pl=C.plan,pal=k=>({w:blend(pl,ink,k),t:[.05,.12,.3,.62].map(v=>blend(pl,ink,v*k)),s:[.16,.3].map(v=>blend(pl,ink,v*(k<1?.7:1))),f:[[.12,.2],[.2,.28],[.38,.46],[.7,.78]].map(q=>q.map(v=>blend(pl,ink,v*k)))}),PN=pal(1),PQ=pal(.42),tone=[blend(pl,ink,.05),blend(pl,ink,.12),blend(pl,ink,.3),blend(pl,ink,.62),blend(pl,ink,.07)],sideX=sn>0?1:-1,sideZ=cs>0?1:-1,g=S.g.v,LN=1/Math.max(1,k*.8);
    const lb=[];
    FL.forEach((f,i)=>{const op=clamp(S.op[i].v);if(op<.01)return;const lift=S.fl[i].v*(cp>.001?GAP:0),[lx,lz]=[LAYv[i][0].v,LAYv[i][1].v],px=(X,Z)=>X0+(X*cs-Z*sn+lx)*s,py=(X,Z,Y=0)=>Y0+((X*sn+Z*cs)*sp-(Y+lift)*cp+lz)*s;PJ=PJ||[];PJ[i]={px,py,op};x.globalAlpha=op;
      const poly=(p,Y=0)=>{p.forEach(([X,Z],j)=>x[j?'lineTo':'moveTo'](px(X,Z),py(X,Z,Y)));x.closePath()},box4=q=>[[q.x0,q.z0],[q.x1,q.z0],[q.x1,q.z1],[q.x0,q.z1]];
      /* волна: стены растут слева направо */
      const grow=q=>{const u=((q.x0+q.x1)/2-f.O[0][0])/(P.L||10);return io(clamp(g*1.55-clamp(u)*.55))*(flat&&g<.001?0:1)};
      /* плита под верхним этажом */if(i&&view==='all'&&cp>.02){x.fillStyle=blend(pl,ink,.2);x.beginPath();poly(f.O,-.22);x.fill();for(let j=0;j<f.O.length;j++){const p=f.O[j],q=f.O[(j+1)%f.O.length];x.beginPath();x.moveTo(px(...p),py(...p));x.lineTo(px(...q),py(...q));x.lineTo(px(...q),py(...q,-.22));x.lineTo(px(...p),py(...p,-.22));x.fill()}}
      if(f.ter){x.beginPath();poly(box4(f.ter));x.fillStyle=C.ter;x.fill();x.strokeStyle=blend(C.ter,ink,.16);x.lineWidth=1;x.beginPath();for(let v=f.ter.z0+.3;v<f.ter.z1;v+=.3){x.moveTo(px(f.ter.x0,v),py(f.ter.x0,v));x.lineTo(px(f.ter.x1,v),py(f.ter.x1,v))}x.stroke()}
      x.beginPath();poly(f.O);x.fillStyle=pl;x.fill();
      for(const r of f.rooms)if(r===sel){x.beginPath();poly(box4(r));x.fillStyle=blend(pl,ink,.14);x.fill()}
      for(const[a0,a1,b0,b1,m,ax]of f.holes){const q={x0:a0,x1:a1,z0:b0,z1:b1};x.beginPath();poly(box4(q));x.fillStyle=blend(pl,ink,m<0?.09:.16);x.fill();x.strokeStyle=blend(pl,ink,.34);x.lineWidth=LN;x.beginPath();if(m<0){x.moveTo(px(a0,b0),py(a0,b0));x.lineTo(px(a1,b1),py(a1,b1));x.moveTo(px(a1,b0),py(a1,b0));x.lineTo(px(a0,b1),py(a0,b1))}else for(let j=1;j<m;j++){const t=j/m;if(ax){const X=mix(a0,a1,t);x.moveTo(px(X,b0),py(X,b0));x.lineTo(px(X,b1),py(X,b1))}else{const Z=mix(b0,b1,t);x.moveTo(px(a0,Z),py(a0,Z));x.lineTo(px(a1,Z),py(a1,Z))}}x.stroke()}
      const O=ord[i];
      for(const q of O.fl){const b=q.parts[0];x.beginPath();poly(box4(b));x.fillStyle=tone[4];x.fill();x.strokeStyle=blend(pl,ink,.2);x.lineWidth=LN;x.stroke()}
      /* тень: сдвиг каждого бруска по солнцу, всё одним контуром, поэтому без двойных тёмных мест */
      if(g>.01){x.beginPath();const sx=.62,sz=.34;for(const q of O.up){if(q.leafy)continue;const z=grow(q),t=Math.max(...q.parts.map(b=>b.t===GLASS?0:b.y1))*z;if(t<.03)continue;const dx=sx*t,dz=sz*t,p=[[q.x0,q.z0],[q.x1,q.z0],[q.x1+dx,q.z0+dz],[q.x1+dx,q.z1+dz],[q.x0+dx,q.z1+dz],[q.x0,q.z1]];p.forEach(([X,Z],j)=>x[j?'lineTo':'moveTo'](px(X,Z),py(X,Z)));x.closePath()}x.fillStyle=alpha(C.shade||'#0b0e12',.13);x.fill()}
      for(const q of O.up){const z=grow(q);for(const b of q.parts){const wall=b.t===WALLT,gl=b.t===GLASS,y0=b.y0*z,y1=Math.max(b.y1*z,q.fur?0:.001),dim=sel&&sel.fl===i&&!(q.x1>sel.x0-.35&&q.x0<sel.x1+.35&&q.z1>sel.z0-.35&&q.z0<sel.z1+.35);if(!q.fur||g>.02||1){
          const T3=dim?PQ:PN,top=wall?T3.w:gl?null:T3.t[Math.min(3,b.t)],sd=wall?T3.s:T3.f[Math.min(3,b.t)];
          if(gl){/* окно: стекло и линия рамы */if(z<.05){x.fillStyle=pl;x.beginPath();poly(box4(b));x.fill();x.strokeStyle=ink;x.lineWidth=LN;x.stroke();const wx=b.x1-b.x0>b.z1-b.z0;x.beginPath();if(wx){const m=(b.z0+b.z1)/2;x.moveTo(px(b.x0,m),py(b.x0,m));x.lineTo(px(b.x1,m),py(b.x1,m))}else{const m=(b.x0+b.x1)/2;x.moveTo(px(m,b.z0),py(m,b.z0));x.lineTo(px(m,b.z1),py(m,b.z1))}x.stroke()}
            else{const wx=b.x1-b.x0>b.z1-b.z0,m=wx?(b.z0+b.z1)/2:(b.x0+b.x1)/2,p=wx?[[b.x0,m],[b.x1,m]]:[[m,b.z0],[m,b.z1]];x.beginPath();x.moveTo(px(...p[0]),py(...p[0],y0));x.lineTo(px(...p[1]),py(...p[1],y0));x.lineTo(px(...p[1]),py(...p[1],y1));x.lineTo(px(...p[0]),py(...p[0],y1));x.closePath();x.fillStyle=alpha(blend('#7fa3b8',pl,.25),.34);x.fill();x.strokeStyle=blend(pl,ink,.55);x.lineWidth=LN;x.stroke()}}
          else{if(cp>.02&&y1-y0>.004){const X=sideX>0?b.x1:b.x0,Z=sideZ>0?b.z1:b.z0;
              if(Math.abs(cs)>.01){x.fillStyle=sd[0];x.beginPath();x.moveTo(px(b.x0,Z),py(b.x0,Z,y0));x.lineTo(px(b.x1,Z),py(b.x1,Z,y0));x.lineTo(px(b.x1,Z),py(b.x1,Z,y1));x.lineTo(px(b.x0,Z),py(b.x0,Z,y1));x.closePath();x.fill();x.strokeStyle=sd[0];x.lineWidth=.6;x.stroke()}
              if(Math.abs(sn)>.01){x.fillStyle=sd[1];x.beginPath();x.moveTo(px(X,b.z0),py(X,b.z0,y0));x.lineTo(px(X,b.z1),py(X,b.z1,y0));x.lineTo(px(X,b.z1),py(X,b.z1,y1));x.lineTo(px(X,b.z0),py(X,b.z0,y1));x.closePath();x.fill();x.strokeStyle=sd[1];x.lineWidth=.6;x.stroke()}}
            x.beginPath();poly(box4(b),y1);x.fillStyle=top;x.fill();if(wall){x.strokeStyle=top;x.lineWidth=.6;x.stroke()}else{x.strokeStyle=blend(pl,ink,.36);x.lineWidth=LN;x.stroke()}}
          if(q.plant){const X=(q.x0+q.x1)/2,Z=(q.z0+q.z1)/2,r=.36*s,cy=py(X,Z,.62*z);x.fillStyle=blend('#7f9477',pl,.18);for(const[u,v,m]of[[0,0,1],[-.5,.1,.62],[.48,-.05,.66],[.05,-.55,.6]]){x.beginPath();x.arc(px(X,Z)+u*r,cy+v*r*mix(1,1.5,g),r*m*.8,0,7);x.fill()}}
          x.globalAlpha=op}}}
      /* названия: где помещаются; у выбранной комнаты — размеры */
      for(const r of f.rooms){if(!r.n||r.sub)continue;const w=(r.x1-r.x0)*s,d=(r.z1-r.z0)*s*sp;lb.push({r,op,X:px((r.x0+r.x1)/2,(r.z0+r.z1)/2),Y:py((r.x0+r.x1)/2,(r.z0+r.z1)/2),w,d})}
      if(sel&&sel.fl===i){const r=sel,y1=.02;x.strokeStyle=C.acc;x.lineWidth=2;x.beginPath();poly(box4({x0:r.x0+.08,x1:r.x1-.08,z0:r.z0+.08,z1:r.z1-.08}),y1);x.stroke()}});
    x.globalAlpha=1;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    for(const l of lb.sort((a,b)=>(b.r===sel)-(a.r===sel)||b.w*b.d-a.w*a.d)){const on=l.r===sel;if(!on&&view==='all'&&!flat)continue;const fs=clamp(s*.42,12,17);x.font=`600 ${fs}px Geist,"Geist alt",sans-serif`;const T=l.r.n==='Кухня-гостиная'&&l.w<150?['Кухня-','гостиная']:l.r.n.split(' ').length>1&&l.w<140?l.r.n.split(' '):[l.r.n],tw=Math.max(...T.map(q=>x.measureText(q).width));if(!on&&(tw>l.w*.94||fs*(T.length+1)*1.1>l.d*1.05))continue;const A=[...T,on?`${dec(l.r.x1-l.r.x0)} × ${dec(l.r.z1-l.r.z0)} м`:l.r.s+' м²'],lh=fs*1.18;x.globalAlpha=l.op;
      if(on||g>.3){const w2=Math.max(...A.map(q=>x.measureText(q).width))/2+7,h2=A.length*lh/2+3;x.fillStyle=alpha(C.card,on?.96:.78*seg(g,.3,.8));x.beginPath();x.roundRect?x.roundRect(l.X-w2,l.Y-h2,w2*2,h2*2,5):x.rect(l.X-w2,l.Y-h2,w2*2,h2*2);x.fill()}
      A.forEach((q,j)=>{const last=j===A.length-1;x.font=`${last?400:600} ${last?fs*.92:fs}px Geist,"Geist alt",sans-serif`;x.fillStyle=last?C.mut:C.ink;x.fillText(q,l.X,l.Y+(j-(A.length-1)/2)*lh+.5)})}
    x.globalAlpha=1}
  const go=loop(fig,step);
  /* какая комната под пальцем: верхний этаж проверяем первым */
  const under=e=>{const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;for(let i=n;i--;){const p=PJ&&PJ[i];if(!p||p.op<.5)continue;for(const r of FL[i].rooms){if(!r.n||r.sub)continue;const q=[[r.x0,r.z0],[r.x1,r.z0],[r.x1,r.z1],[r.x0,r.z1]].map(([a,c])=>[p.px(a,c),p.py(a,c,.0)]);let s=0,ok=true;for(let j=0;j<4;j++){const[a,c]=q[j],[g,h]=q[(j+1)%4],z=(g-a)*(Y-c)-(h-c)*(X-a);if(!s)s=Math.sign(z);else if(Math.sign(z)&&Math.sign(z)!==s){ok=false;break}}if(ok)return r}}return null};
  let vt=0;drag(cv,{start(){held=!flat;spin=0;vt=performance.now();go()},move(dx,dy,e,far){if(flat||far<4)return;used();const t=performance.now(),q=dx/B.w*3.4;YAWv+=q;spin=mix(spin,q/Math.max(.008,(t-vt)/1000),.4);vt=t;S.yaw.to=S.yaw.v=YAWv;if(e.pointerType==='mouse'){TILTv=clamp(TILTv+dy*.005,.42,1.35);S.tilt.to=S.tilt.v=TILTv}fitSoft();go()},end(){if(performance.now()-vt>90)spin=0;held=false;go()},tap(e){const r=under(e);if(r){used();pick(r)}else if(sel){sel=null;paint();go()}}});
  if(matchMedia('(hover:hover)').matches)cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!held)cv.style.cursor=under(e)?'pointer':flat?'default':'grab'});
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(!k||flat)return;e.preventDefault();used();YAWv+=k[0];TILTv=clamp(TILTv+k[1],.42,1.35);fit();go()});
  paint();S.tilt.jump(UP);S.yaw.jump(0);fit(true);
  const rise=()=>{grown=true;fit();go()};
  if(flat){grown=true;go()}else{/* сначала чертёж, потом он встаёт */const y=flat;flat=true;fit(true);flat=y;S.g.jump(0);go();seenOnce(fig,()=>setTimeout(rise,350),.55)}
  box.classList.add('on');
  return{rise,stop(){go.stop();B.stop();C.stop()}}}
