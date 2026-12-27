/* Мебель, «шкаф из чертежа»: чертёж становится шкафом по введённым размерам, края тянут пальцем, внутри меняют наполнение,
   а «Детали» раскладывают шкаф на листы ЛДСП 2750 × 1830. Список деталей считает страница (partsOf), здесь он только оживает. */
import{live,slabs,basis,tex,Vector3,Quaternion,Mesh,clamp,mix,io,out,drag,calm,glide,h as mkEl}from'./live.js';
import{PlaneGeometry,MeshBasicMaterial,CanvasTexture}from'three';
import{things}from'./veshi.js';
const MM=.001,SHEET=[2750,1830],KERF=4,MAX=340,X=new Vector3(1,0,0),Y=new Vector3(0,1,0),Z=new Vector3(0,0,1),ID=new Quaternion;
/* раскладка на листы: полосы по ширине, внутри полосы детали по длине */
export const pack=L=>{const S=[];for(const d of[...L].sort((a,b)=>b.b-a.b||b.a-a.a)){let ok=null;for(const s of S){for(const r of s.rows)if(d.b<=r.b&&r.x+d.a<=SHEET[0]){ok=[s,r];break}if(ok)break;const y=s.rows.reduce((m,r)=>m+r.b+KERF,0);if(y+d.b<=SHEET[1]){const r={y,b:d.b,x:0};s.rows.push(r);ok=[s,r];break}}
    if(!ok){const r={y:0,b:d.b,x:0},s={rows:[r],i:S.length};S.push(s);ok=[s,r]}const[s,r]=ok;d.s=s.i;d.x=r.x+d.a/2;d.y=r.y+d.b/2;r.x+=d.a+KERF}return S.length};
export async function start(el,o){
  const cv=el.querySelector('canvas'),still=calm();o.map=await tex(o.url+'wood.jpg',{srgb:false});
  const S=live(el,cv,{fov:24,r:2.4,center:[0,1.2,.3],env:.55,ex:1.12,key:{dir:[-.62,.72,.8],pow:1.75,soft:.2,color:'#fff0dc'},sky:{pow:1.05,axis:[0,.62,.8]},panels:[[-5.9,1.6,2.5,.1,4.4,4,4.4],[5.9,1.4,3,.1,3,1.2,2],[0,3.9,1,6,.1,4,2.6],[-1.6,1.4,5.9,2.2,4,.1,2.8],[2.6,1.2,5.9,.5,4,.1,2.2]],amb:.42});
  const B=slabs(MAX,{map:o.map,scale:.8});S.scene.add(B.mesh);const TH=things(S,S.lit(0,0,1));S.floor(26,{k:.5,color:'#3a2413'});
  let st={...o.state},mode='front',P=new Map,T=0,ord=[],paint=true,secs=[],sheets=0,cut=null,labels=[],lab=0,labTo=0,ready=false,auto=true;
  const lf=S.lit(0,0,1),lt=S.lit(0,1,0),tn={},tint=(h,l)=>tn[h+l]=tn[h+l]||S.tint(h,l);
  const wood=c=>c==='#c9a27a'?{hex:'#d3ae86',wood:1,kind:0}:c==='#5a4232'?{hex:'#6e5140',wood:1,kind:1}:{hex:c==='#f1eee8'?'#f4f1ea':'#74787d',wood:.25,kind:2};
  const MAT=(m,c)=>{if(m==='mir')return{color:'#dfe7e8',rough:.03,metal:1};if(m==='gls')return{color:tint('#dbe5e0',lf),rough:.22};if(m==='hdf')return{color:tint('#ece6db',lf),rough:.7};if(m==='al')return{color:'#aeb1b4',rough:.32,metal:1};if(m==='dark')return{color:'#2b2a29',rough:.4,metal:.6};const w=wood(c);return m==='base'?{color:tint({'#c9a27a':'#a98660','#5a4232':'#4a352a','#f1eee8':'#d3cdc2','#6f7378':'#54585d'}[c],lt),rough:.8,wood:w.wood*.5,kind:w.kind}:{color:tint(w.hex,mode==='cut'?lt:lf),rough:.5,wood:w.wood,kind:w.kind}};
  /* --- положение деталей в каждом виде --- */
  const q0=new Quaternion,grainOf=p=>{const s=[p.w,p.h,p.d],t=s.indexOf(Math.min(...s));let g=p.v?1:0;if(g===t)g=t===0?1:0;return{t,g,o:3-t-g}};
  const layout=()=>{const L=[];for(const p of P.values()){if(p.dead||!(p.m==='c'||p.m==='f'))continue;const g=grainOf(p.d0),s=[p.d0.w,p.d0.h,p.d0.d];L.push({p,g,a:Math.round(s[g.g]),b:Math.round(s[g.o])})}
    sheets=pack(L);const asp=S.w/S.h,gap=170;let best=null;for(let c=1;c<=sheets;c++){const r=Math.ceil(sheets/c),w=c*SHEET[0]+(c-1)*gap,h=r*SHEET[1]+(r-1)*gap,k=Math.max(w/asp,h);if(!best||k<best.k)best={c,r,w,h,k}}cut={...best,L,at:i=>[-best.w/2+(i%best.c)*(SHEET[0]+gap),-best.h/2+Math.floor(i/best.c)*(SHEET[1]+gap)]};return cut};
  const aim=(p,m)=>{const d=p.d0,a={p:new Vector3(d.x,d.y,d.z).multiplyScalar(MM),q:q0.clone(),h:new Vector3(d.w,d.h,d.d).multiplyScalar(MM/2)};const H=st.H*MM;
    if(m==='open'&&d.door!=null){a.p.y+=H*1.5+1.4;a.p.z+=.35}
    if(m==='cut'){const c=cut.L.find(e=>e.p===p);if(!c){a.p.y+=H*1.6+2.6;a.p.x*=1.6}else{const[x0,y0]=cut.at(c.s),x=(x0+c.x)*MM,z=(y0+c.y)*MM,ax=[X,Y,Z];/* волокна вдоль листа, толщина вверх */const col=[null,null,null];col[c.g.g]=X.clone();col[c.g.t]=Y.clone();const s=[X,Y,Z];const third=new Vector3;const i=c.g.o;/* правая тройка */third.crossVectors(col[(i+1)%3],col[(i+2)%3]);col[i]=third;basis(a.q,...col);a.p.set(x,.024+[d.w,d.h,d.d][c.g.t]*MM/2,z);a.p.z=z}}
    return a};
  const cur=p=>{const k=p.e(clamp((T-p.t0)/p.dur)),r={p:p.a.p.clone().lerp(p.b.p,k),q:p.a.q.clone().slerp(p.b.q,k),h:p.a.h.clone().lerp(p.b.h,k)};if(p.lift)r.p.y+=Math.sin(Math.PI*k)*p.lift;return r};
  const send=(p,b,dur,delay=0,e=out,lift=0)=>{p.a=p.a?cur(p):b;p.b=b;p.t0=T+delay;p.dur=still?1e-4:dur;if(still)p.t0=T-1;p.e=e;p.lift=still?0:lift};
  /* новый список деталей: старые меняют размер, лишние исчезают, новые вырастают */
  const build=()=>{const L=o.parts(st),seen=new Set;for(const d of L){seen.add(d.k);let p=P.get(d.k);const nw=!p||p.dead;if(!p){p={k:d.k,u:(P.size*.377)%1,v:(P.size*.619)%1};P.set(d.k,p)}p.d0=d;p.m=d.m;p.dead=false;p.nw=nw}
    for(const p of P.values())if(!seen.has(p.k)&&!p.dead){p.dead=true;const c=cur(p);send(p,{p:c.p,q:c.q,h:new Vector3(1e-5,1e-5,1e-5)},.2)}
    if(mode==='cut')layout();for(const p of P.values()){if(p.dead)continue;const b=aim(p,mode);if(p.nw){p.a={p:b.p.clone(),q:b.q.clone(),h:new Vector3(1e-5,1e-5,1e-5)};p.b=p.a;p.t0=T;p.dur=1e-4;p.e=out;p.lift=0;p.nw=false}send(p,b,.26)}
    secs=o.secs(st);TH.lay(L,secs,st);paint=true;tags();if(mode==='cut'){base();text()}aimCam()};
  /* --- листы под деталями и подписи размеров --- */
  const bases=[];const base=()=>{for(let i=0;i<Math.max(sheets,bases.length);i++){let b=bases[i];if(!b)b=bases[i]={k:'base'+i,m:'base',u:.2*i,v:.3*i,d0:{w:SHEET[0],h:12,d:SHEET[1]},a:null};const on=mode==='cut'&&i<sheets,[x,z]=on?cut.at(i):[b.x||0,b.z||0];b.x=x;b.z=z;const c={p:new Vector3((x+SHEET[0]/2)*MM,on?.006:-.09,(z+SHEET[1]/2)*MM),q:q0.clone(),h:on?new Vector3(SHEET[0],12,SHEET[1]).multiplyScalar(MM/2).addScalar(.006).setY(.006):new Vector3(1e-5,1e-5,1e-5)};if(!b.a)b.a={p:c.p.clone(),q:q0.clone(),h:new Vector3(1e-5,1e-5,1e-5)},b.b=b.a,b.t0=T,b.dur=1e-4,b.e=out;send(b,c,on?.5:.3)}};
  const text=()=>{for(const l of labels){S.scene.remove(l);l.material.map.dispose();l.material.dispose();l.geometry.dispose()}labels=[];if(mode!=='cut')return;const K=S.small?.42:.5,dark=st.c==='#5a4232'||st.c==='#6f7378',px=Math.max(76,2.2*cut.k/S.h*(S.small?6.6:7.4));
    for(let i=0;i<sheets;i++){const c=document.createElement('canvas');c.width=SHEET[0]*K;c.height=SHEET[1]*K;const x=c.getContext('2d');x.scale(K,K);x.fillStyle=dark?'#fff':'#000';x.textAlign='center';x.textBaseline='middle';for(const e of cut.L)if(e.s===i){const s=`${e.a} × ${e.b}`,f=Math.min(px,e.b*.62,e.a/(s.length*.5));if(f<px*.5||f*Math.min(S.h*.72/cut.h,S.w/1.08/cut.w)<7.5)continue;x.font=`700 ${f}px "Alegreya Sans",sans-serif`;x.fillText(s,e.x,e.y+f*.04)}
      const t=new CanvasTexture(c);t.anisotropy=4;const m=new Mesh(new PlaneGeometry(SHEET[0]*MM,SHEET[1]*MM),new MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;const[a,b]=cut.at(i);m.position.set((a+SHEET[0]/2)*MM,.0425,(b+SHEET[1]/2)*MM);m.renderOrder=3;S.scene.add(m);labels.push(m)}};
  /* --- камера: одна и та же, меняются угол и «объектив» --- */
  const C={x:0,y:1.3,z:0,s:1.6,az:0,el:0,f:4},G={...C};let sway=0,swayTo=0,tilt=0,tiltTo=0,cz=5;
  const aimCam=()=>{if(!S.w)return;const W=st.W*MM,H=st.H*MM,D=st.D*MM,A=S.w/S.h;
    if(mode==='front'){const r=o.paper();/* шкаф на чертеже и в 3D совпадают по месту и размеру */const m=H/r.h;Object.assign(G,{s:m*S.h/2,x:(S.w/2-(r.x+r.w/2))*m,y:H/2+((r.y+r.h/2)-S.h/2)*m,z:D,az:0,el:0,f:4})}
    else if(mode==='cut'){const bot=86,head=S.small?34:44,s=Math.max(cut.h*MM/2*1.03*S.h/(S.h-bot-head),cut.w*MM/2/A*1.08);Object.assign(G,{x:0,y:0,z:s*(bot-head)/S.h,s,az:0,el:1.36,f:22});}
    else{const az=mode==='open'?-.2:-.42,w=W*Math.cos(az)+D*Math.abs(Math.sin(az)),top=S.w<600?20:58,bot=S.w<600?112:138,av=S.h-top-bot,s=Math.max(H*1.05*S.h/(2*av),w/2*(S.w<600?1.42:1.36)/A,1.05);Object.assign(G,{x:S.w<600?-s*A*.07:0,y:H/2-(S.h/2-top-av/2)*2*s/S.h,z:D*.5,s,az,el:mode==='open'?.1:.15,f:24})}
    const r=mode==='cut'?Math.hypot(cut.w,cut.h)*MM*.56:Math.hypot(W,H,D)*.6+.25;S.view(r,0,mode==='cut'?0:H/2,mode==='cut'?0:D/2)};
  const place=()=>{const f=C.f*Math.PI/360,d=C.s/Math.tan(f)+(st.D*MM)/2*(mode==='front'?0:1),az=C.az+sway,e=clamp(C.el+tilt,0,1.5),c=S.cam;c.fov=C.f;c.near=Math.max(.05,d-6);c.far=d+9;c.position.set(C.x+Math.sin(az)*Math.cos(e)*d,C.y+Math.sin(e)*d,C.z+Math.cos(az)*Math.cos(e)*d);c.up.set(0,1,0);if(e>1.2)c.up.set(-Math.sin(az),.2,-Math.cos(az)).normalize();c.lookAt(C.x,C.y,C.z);c.updateProjectionMatrix();c.updateMatrixWorld();cz=d};
  /* --- размеры и кнопки поверх --- */
  const ui=mkEl('div','m3u','<svg aria-hidden="true"><path/></svg><button type="button" class="dm w" role="slider" aria-label="Ширина, мм" aria-valuemin="600" aria-valuemax="4800"></button><button type="button" class="dm h" role="slider" aria-label="Высота, мм" aria-valuemin="1200" aria-valuemax="3000"></button><div class="tg"></div>');el.append(ui);const ln=ui.querySelector('path'),bW=ui.querySelector('.w'),bH=ui.querySelector('.h'),tg=ui.querySelector('.tg');
  const FN={rod:'Штанга',shelf:'Полки',draw:'Ящики',hall:'Вешалка'},FI={rod:'M11 8.6V7.4a2 2 0 1 0-2-2M11 8.6l8 6c.9.7.4 2-.6 2H3.6c-1 0-1.5-1.3-.6-2z',shelf:'M4 3v16M18 3v16M4 8h14M4 14h14',draw:'M4 4h14v14H4zM4 11h14M9 7.5h4M9 14.5h4'};
  const tags=()=>{tg.innerHTML=mode==='open'?secs.map((s,i)=>s.t==='hall'?'':`<button type="button" data-i="${i}" aria-label="${FN[s.t]}, секция ${i+1}. Поменять наполнение" title="${FN[s.t]}"><span>${FN[s.t]}</span><svg viewBox="0 0 22 22" aria-hidden="true"><path d="${FI[s.t]}"/></svg></button>`).join(''):''};
  tg.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){o.on('fill',+b.dataset.i);tg.querySelector(`[data-i="${b.dataset.i}"]`)?.focus({preventScroll:true})}});
  const over=()=>{const W=st.W*MM/2,H=st.H*MM,D=st.D*MM,on=mode==='shut'||mode==='open';ui.classList.toggle('on',on&&ready);if(!on)return;const a=S.px(-W,0,D),b=S.px(W,0,D),bk=S.px(-W,0,0),zl=bk[0]<a[0]?0:D/* высоту меряем по самому левому ребру, иначе линия ложится на боковину */,al=zl?a:bk,c=S.px(-W,H,zl);
    const dx=(b[0]-a[0]),dy=(b[1]-a[1]),l=Math.hypot(dx,dy)||1,nx=-dy/l*24,ny=dx/l*24,a2=[a[0]+nx,a[1]+ny],b2=[b[0]+nx,b[1]+ny],h1=[al[0]-20,al[1]],h2=[c[0]-20,c[1]];
    ln.setAttribute('d',`M${a[0]} ${a[1]+4}L${a2[0]} ${a2[1]+6}M${b[0]} ${b[1]+4}L${b2[0]} ${b2[1]+6}M${a2}L${b2}M${al[0]-4} ${al[1]}L${h1[0]-6} ${h1[1]}M${c[0]-4} ${c[1]}L${h2[0]-6} ${h2[1]}M${h1}L${h2}`);
    bW.style.transform=`translate(${(a2[0]+b2[0])/2}px,${Math.min((a2[1]+b2[1])/2,S.h-26)}px) translate(-50%,-50%)`;bH.style.transform=`translate(${Math.max((h1[0]+h2[0])/2,38)}px,${(h1[1]+h2[1])/2}px) translate(-50%,-50%)`;
    if(mode==='open')tg.classList.toggle('sm',Math.hypot(dx,dy)/secs.length<82),tg.style.setProperty('--tw',Math.min(36,Math.floor(Math.hypot(dx,dy)/secs.length-4))+'px'),tg.querySelectorAll('button').forEach(b=>{const s=secs[+b.dataset.i],q=S.px(s.x*MM,(st.H-178)*MM/* в верхнем отсеке: вещи и полки остаются на виду */,D*.96);b.style.transform=`translate(${q[0]}px,${q[1]}px) translate(-50%,-50%)`})};
  const nums=()=>{bW.textContent=st.W;bH.textContent=st.H;bW.setAttribute('aria-valuenow',st.W);bH.setAttribute('aria-valuenow',st.H)};
  /* тянуть за размер: шкаф меняется сразу */
  const pull=(b,k,lo,hi,dir)=>{let v0=0,p0=0,id=null;b.addEventListener('pointerdown',e=>{if(e.button)return;id=e.pointerId;b.setPointerCapture(id);v0=st[k];p0=k==='W'?e.clientX:e.clientY;auto=false;b.classList.add('on');e.preventDefault();b.focus({preventScroll:true})});
    b.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const mm=C.s*2/S.h*1000*dir,d=((k==='W'?e.clientX:e.clientY)-p0)*mm,v=clamp(Math.round((v0+d)/10)*10,lo,hi);if(v!==st[k])o.on(k,v)});const up=e=>{if(e.pointerId===id){id=null;b.classList.remove('on')}};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
    b.addEventListener('keydown',e=>{const n={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10}[e.key];if(!n)return;e.preventDefault();o.on(k,clamp(st[k]+n*10,lo,hi))})};
  pull(bW,'W',600,4800,2);pull(bH,'H',1200,3000,-1);
  drag(cv,{start(){auto=false;return mode!=='front'},move(dx){swayTo=clamp(swayTo-dx/S.w*2.2,mode==='cut'?-.25:-.5,mode==='cut'?.25:1.15);S.go()},end(){}});
  if(matchMedia('(hover:hover)').matches&&!still)el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||S.dead)return;const r=cv.getBoundingClientRect();tiltTo=-((e.clientY-r.top)/r.height-.5)*.09;S.go()},{passive:true});
  const D3=new Vector3,CV={};let last=0;
  const tick=d=>{T+=d;let mv=false,i=0;for(const n in C){if(still){if(C[n]!==G[n])mv=true;C[n]=G[n]}else if(glide(C,CV,n,G[n],mode==='front'?9.5:6.4,d,n==='f'?.02:.0008))mv=true}
    for(const[a,b,s]of[[sway,swayTo,0],[tilt,tiltTo,1]]){const e=b-a;if(Math.abs(e)>.0006){s?tilt+=still?e:e*Math.min(1,7*d):sway+=still?e:e*Math.min(1,9*d);mv=true}}
    place();if(TH.step(d,still))mv=true;const all=[...P.values(),...bases];ord=[];for(const p of all){const c=cur(p),dn=T-p.t0>=p.dur;if(!dn)mv=true;if(dn&&p.dead){P.delete(p.k);paint=true;continue}if(c.h.x<2e-4&&c.h.y<2e-4)continue;if(i>=MAX)break;B.set(i,c.p,c.q,c.h);if(paint){const g=grainOf(p.d0);B.paint(i,{...MAT(p.m,st.c),bevel:p.m==='mir'||p.m==='gls'?.0016:.0011,grain:g.g,u:p.u,v:p.v})}i++}
    const n=i;if(paint||n!==last){let j=0;for(const p of all){if(P.has(p.k)||p.k.startsWith('base')){const c=p.b;if(j<n&&cur(p).h.x>=2e-4||cur(p).h.y>=2e-4){const g=grainOf(p.d0);B.paint(j++,{...MAT(p.m,st.c),bevel:.0012,grain:g.g,u:p.u,v:p.v})}}}}B.done(n,paint||n!==last);paint=false;last=n;
    if(labels.length){const t=labTo&&!mv?1:labTo&&T-labT>1.2?1:0,e=t-lab;if(Math.abs(e)>.01){lab+=still?e:e*Math.min(1,8*d);mv=true}else lab=t;for(const l of labels)l.material.opacity=lab;if(!labTo&&lab<.02){labels.forEach(l=>S.scene.remove(l));labels=[]}else if(labTo&&t===0)mv=true}
    over();return mv};
  let labT=0;const go=S.run(tick);
  /* --- смена вида --- */
  const to=m=>{if(m===mode)return;const was=mode;mode=m;TH.show(m==='open'||m==='shut');paint=true;swayTo=0;el.dataset.mode=m;if(m==='cut'){layout();labT=T;labTo=1;lab=0}else labTo=0;const L=[...P.values()].filter(p=>!p.dead),n=L.length;
    if(m==='cut'||was==='cut'){base();const ord=cut.L.length?new Map(cut.L.map((c,i)=>[c.p,i])):new Map;L.forEach((p,i)=>{const j=ord.get(p)??i;send(p,aim(p,m),.95,(m==='cut'?j:n-j)*.018,io,.55)});if(m==='cut')text()}
    else L.forEach((p,i)=>send(p,aim(p,m),p.d0.door!=null?.85:.4,p.d0.door!=null?p.d0.door*.07:0,io));
    tags();aimCam();go()};
  const api={to,/* сразу к концу движения, для снимков */end(){T+=20;for(let i=0;i<40;i++)tick(.2);S.settle()},get mode(){return mode},get sheets(){return sheets},set(s){if(s.c&&s.c!==st.c)S.fade();st={...st,...s};nums();build();go()},go,S,/* занятость листов */use(){const c=cut||layout();return{n:sheets,k:c.L.length,p:Math.round(100*c.L.reduce((a,e)=>a+e.a*e.b,0)/(sheets*SHEET[0]*SHEET[1]))}},plan(){layout();const u=api.use();return u},shot:(w,bg)=>S.shot(w,bg),stop:S.stop};
  S.size=()=>{if(mode==='cut'){layout();build()}aimCam();Object.assign(C,G)};
  el.dataset.mode='front';nums();build();return S.ready().then(()=>{aimCam();Object.assign(C,G);ready=true;for(let i=0;i<3;i++)tick(.3);S.render(true);el.classList.add('live');go();return api})}
