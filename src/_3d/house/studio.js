/* Конструктор: дом из секций, при выборе пересобираются только изменившиеся. window.House3D.studio(box,opts) */
import{Scene,PerspectiveCamera,Color,Vector3,Plane}from'three';
import{plan,SIDE}from'./plan.js';
import{buildHouse,SEC,TEXN,TEXC}from'./house.js';
import{rest as landed}from'./parts.js';
import{world,renderer}from'./world.js';
import*as TX from'./textures.js';
import{look,lookInit,NOON,D2R}from'./env.js';
import{clamp,lerp,io,seg}from'./util.js';
import{hands}from'./hands.js';
import{LAYER,lifts,bounds as lb,names,lifted}from'./layers.js';
import{lit}from'./lit.js';
import{compass}from'./compass.js';
const HOME={az:28,el:9,zoom:1},EL={lay:17,turn:46};/* высота камеры в разборе и пока поворачивают компас */
/* от чего зависит секция: ключ не изменился — секцию не трогаем */
const keys=P=>{const box=P.ready==='box',S=[P.L,P.W,P.D,P.B,P.C,P.floors,P.shape].join(),d=[S,P.deck&&P.roof==='flat'?1:0,P.light?1:0,P.win].join(),br=P.facade==='brick'?P.facadeColor:'',g=P.gar?P.gar.gate:0,x=[g,!!P.sau,!!P.wat].join(),sk=P.shape!=='shift'&&P.box&&!box?[P.facade,br].join():'';return{
  site:[S,x,!!P.ter,P.xd,P.door.side,!!P.spiral].join(),shell:[d,P.walls,P.roof,box].join(),roof:[d,P.roof,P.walls,box,sk].join(),win:box?null:[d,P.roof==='flat'].join(),facade:box?null:[d,P.facade,P.roof,br,P.acc].join(),out:box?null:[d,P.roof].join(),
  terrace:P.ter?d:null,garage:P.gar?[S,g,box?'b'+P.walls:P.facade+br,P.roof==='hip'&&P.floors===1].join():null,sauna:P.sau?S:null,pool:P.wat?d:null,inner:[d,x,box,!!P.guest,P.roof].join(),snow:[d,x,!!P.ter,P.roof].join()}};
/* показ сборки при смене: какой отрезок стройки проиграть */
const PLAY={roof:[.42,.557],facade:[.708,.83],terrace:[.785,.822],garage:[.785,.822],sauna:[.785,.822],pool:[.785,.822]};
/* куда смотреть при входе: туда, где дальше видно, но не назад к двери */
const first=(G,h)=>{const W={hall:1,land:1,stair:1.15,live:1.7,lounge:1.5},far=a=>{let s=0;for(let d=.4;d<9;d+=.3){const x=h.x+Math.sin(a)*d,z=h.z-Math.cos(a)*d;if(!G.see(h.fl,[h.x,h.z],[x,z]))break;const i=G.roomAt(h.fl,x,z),r=G.all[i&&i.i!==undefined?i.i:i];/* вид в санузел или кладовую не считается */s+=.3*(r?W[r.k]??.25:.6)}return s};let b=[-1,0];for(let i=-6;i<=6;i++){const a=i*.26;let s=0;for(let k=-2;k<=2;k++)s+=far(a+k*.2)*(k?1:1.4);s-=Math.abs(i)*.5;if(s>b[0])b=[s,a]}return b[1]};
export async function studio(box,{cfg,small=false,shot=false,still=false,p=1,sunAt=null,sun:S0={n:265,m:780},inset=()=>[0,0],touch:TC=null,walk:WK=()=>window.HouseWalk,gpu=null,onFrame,onLost,alive=()=>true}={}){
  /* макет на сайте один: со страницы на страницу переезжает это же полотно, см. adopt и park внизу */
  let t0=performance.now();const rest=async()=>{if(shot||performance.now()-t0<8)return;await new Promise(f=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();requestAnimationFrame(()=>setTimeout(f,0))};c.port2.postMessage(0)});await window.HOLD?.();t0=performance.now()};
  const{canvas,r}=gpu||renderer();let own=0;
  const scene=new Scene,camera=new PerspectiveCamera(26,1,1,420),O=lookInit(),WD=await world(scene,{small,shot,rest}),sun=WD.sun;
  const tex={},cutP=new Plane(new Vector3(0,-1,0),1e3),SN={};
  for(const k of TEXN){tex[k]=TX[k]();await rest()}
  for(const k in TEXC){const g=TEXC[k]();for(;;){const s=g.next();if(s.done){tex[k]=s.value;break}await rest()}}
  tex.grain=TX.noise(1,206,255,2,3800);await rest();tex.gravel=TX.noise(2,150,255,4.5,2600);await rest();tex.conc=TX.noise(6,226,255,2,3000);
  let P=null,next=cfg,busy=null,MO=null,dead=false,lost=false,live=true,boot=true,raf=0,last=0,w=0,h=0,dpr=shot?globalThis.__d||2:Math.min(devicePixelRatio||1,small?1.75:2),lvl=0,acc=0,cnt=0,cool=0,shade=true;
  let land=1,moved=0,bld=p,bldTo=p;/* сколько построено: 1 — готовый дом, меньше — этап в кабинете клиента */
  /* k — планировка, e — разбор по слоям, c — вид на участок с компасом, f — куда смотрит фасад в градусах, ix iy — сдвиг кадра от панелей */
  const cur={...HOME,n:S0.n,m:S0.m,s:S0.snow?1:0,k:0,e:0,c:0,f:(cfg.face??5)*45,ix:0,iy:0,x:0,y:3,z:0,d:40,ox:0,oz:0},goal={...cur},fl={v:0,cut:0};
  let sel=null,LV=null,keep=null;const MK=compass(scene),LT=lit(scene);
  const v=new Vector3,tgt=new Vector3,HD=shot?null:hands(scene,camera);let held=false,cor=0;
  const gone=()=>dead||lost||!alive();
  /* прогулка: wk — комнаты и человек, inn — камера внутри, fly — подлёт к двери. Дом снаружи на это время спрятан */
  let wk=null,inn=false,fly=null,wsay=null;const HIDE=['shell','roof','facade','win','inner','snow'];
  const inside=on=>{inn=on;for(const n of HIDE)if(SN[n])SN[n].H.root.visible=!on;if(wk)wk.W.root.visible=on;/* из окон телефона хватит редкой травы и деревьев без тени */if(small&&SN.site){SN.site.H.thin(on?.25:lvl>2?.55:1);SN.site.H.root.traverse(o=>{if(o.isMesh&&(o.castShadow||o.userData.sh)){o.userData.sh=1;o.castShadow=!on}})}camera.near=on?.05:1;camera.fov=26;camera.far=420;ln='';pk=-1;pc=-1;shade=true};
  const room=async()=>{let g;try{g=await WK()}catch(e){return null}if(!g||gone())return null;const{interior,walker}=g;g=interior(P,tex,small);let W;for(;;){const s=g.next();if(s.done){W=s.value;break}await rest();if(gone())return null}scene.add(W.root);W.root.visible=false;return{W,man:walker(W,P,{camera,still}),P}};
  /* светлая вспышка: под ней меняется картинка */
  const fade=document.createElement('div');fade.className='wfade';fade.setAttribute('aria-hidden','true');fade.style.cssText='position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;background:var(--flash,#fff);transition:opacity .26s';
  const flash=async f=>{if(still){f();return}fade.style.opacity='1';await new Promise(q=>setTimeout(q,280));if(gone())return;f();draw();await new Promise(q=>setTimeout(q,60));fade.style.opacity='0'};
  /* ---------- сборка ---------- */
  const need=k=>k==='inner'?goal.k>0||cur.k>0:k==='snow'?goal.s>0||cur.s>0:true;
  const sync=async(play)=>{while(next&&!gone()){const c=next;next=null;const Q=plan(c),KY=keys(Q),fresh=[];
      for(const k of SEC){const old=SN[k];if(!need(k)||KY[k]===null||(old&&old.key===KY[k]))continue;const g=buildHouse(Q,{only:k,tex,cutP,grass:small&&!shot?.4:1});let H;for(;;){const s=g.next();if(s.done){H=s.value;break}await rest();if(gone())return}fresh.push([k,H])}
      if(gone())return;const same=P&&P.L===Q.L&&P.W===Q.W&&P.floors===Q.floors,turn=play&&P&&P.shape!==Q.shape&&!still&&!boot&&!goal.k&&!cur.k&&!goal.e&&!cur.e&&!inn&&!fly,early=turn&&MO&&MO.t<.4;P=Q;
      /* форму сменили ещё раз: старый дом продолжает разбираться с того же места, недостроенный начинает разбираться */if(turn&&!early){const a=MO?lerp(.2,1,io((MO.t-.4)/.6)):1;if(MO)MO.end();MO={t:0,a,o:[],end(){for(const s of MO.o)s.H.dispose();MO=null;for(const n in SN){SN[n].H.root.visible=true;SN[n].dirty=true}}}}
      for(const k of SEC)if(SN[k]&&(KY[k]===null||fresh.some(f=>f[0]===k))){if(turn&&!early&&k!=='inner'&&k!=='snow')MO.o.push(SN[k]);else SN[k].H.dispose();delete SN[k]}
      for(const[k,H]of fresh){if(MO)H.root.visible=false;const an=play&&same&&!still&&!MO&&PLAY[k];SN[k]={key:KY[k],H,q:an?an[0]:1,to:an?an[1]:1,dirty:true};scene.add(H.root)}
      if(tex.old){tex.old.forEach(t=>t.dispose());tex.old=null}
      LV=null;if(sel&&!names(P).includes(sel))sel=null;if(!goal.c)spin((P.face??5)*45);HD&&HD.set(P);paint();if(wk&&wk.P!==P)await again();if(gone())return;place();shade=true;kick()}};
  /* дом поменяли, пока человек внутри: комнаты строятся заново, он остаётся в той же комнате */
  const again=async()=>{const o=wk,q=o.man.room,n=await room();if(!n)return;const G=n.W.G,s=o.man.s,A=G.pts.filter(p=>G.rooms[p.r].k===q.k),B=(A.length?A:G.pts).slice().sort((a,b)=>Math.abs(a.fl-s.fl)*9+Math.hypot(a.x-s.x,a.z-s.z)-Math.abs(b.fl-s.fl)*9-Math.hypot(b.x-s.x,b.z-s.z));o.W.dispose();wk=n;n.man.stand(B[0].id,s.a);if(inn)inside(true);wsay&&wsay()};
  /* цвет меняется без пересборки */
  const paint=()=>{const f=SN.facade,g=SN.garage,q=SN.roof,c=P.facadeColor;if(P.facade!=='brick'){if(f)f.H.mats.facade.color.set(c);if(g&&P.ready!=='box')g.H.mats.garage.color.set(c)}if(f)f.H.mats.reveal.color.set(c);
    if(q){q.H.mats.roof.color.set(P.roofColor);q.H.mats.tiles.color.set(P.roofColor);if(q.H.mats.box&&P.facade!=='brick')q.H.mats.box.color.set(c);if(q.H.mats.memb)q.H.mats.memb.color.set(P.roofColor).lerp(new Color('#b6b7b5'),.84)}};
  const set=(c,{play=true}={})=>{next={...c};if(!busy)busy=sync(play).finally(()=>{busy=null;if(next&&!gone())set(next)});return busy};
  /* ближайший по кругу угол: от запада к северу идём через 45°, а не через весь круг */
  const spin=a=>{goal.f=a+Math.round((cur.f-a)/360)*360;if(boot)cur.f=goal.f};
  /* ---------- камера ---------- */
  const T13=Math.tan(13*D2R);
  const bounds=()=>{const up=goal.k>0,f=fl.v;if(!P)return[0,0,0,0,0,0];if(goal.e&&sel)return lb(P,sel,lifts(P,1));if(goal.c&&!up&&!goal.e)return[-P.plot.x*.93,P.plot.x*.93,0,P.ridge*.6,-P.plot.z*.93,P.plot.z*.93];const hx=P.L/2+(up?.3:.5),hz=P.W/2+(up?.3:.5),e=(up?f>0||w<700?[]:[P.gar,P.sau]:[P.gar,P.sau,P.ter,P.wat]).filter(Boolean);
    const y1=up?P.floorY(f)+1.6:goal.e?lb(P,'roof',lifts(P,1))[3]:P.roof==='flat'?Math.max(P.top1,P.ridge+1):P.ridge+.7;return[Math.min(-hx,...e.map(q=>q.x0)),Math.max(hx,...e.map(q=>q.x1)),up?P.floorY(f):0,y1,Math.min(-hz,...e.map(q=>q.z0)),Math.max(hz,...e.map(q=>q.z1))]};
  /* ins — сколько места справа, снизу и слева занято панелью, дугой солнца и подписями: дом встаёт по центру свободной части */let ins=[0,0,0,0],ln='';const lens=(W,H,x,y)=>{const k=[W,H,x,y].join();if(k===ln)return;ln=k;camera.aspect=W/H;if(x||y)camera.setViewOffset(W,H,x,y,W,H);else camera.clearViewOffset();camera.updateProjectionMatrix()};
  const fit=()=>{ins=inset();ins[2]=ins[2]||0;ins[3]=ins[3]||0;goal.ix=(ins[0]-ins[2])/2;goal.iy=(ins[1]-ins[3])/2};
  const place=()=>{if(!P||!w||held)return;const[x0,x1,y0,y1,z0,z1]=bounds(),up=goal.k>0,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2,W0=w-ins[0]-ins[2],pad=W0<700&&!ins[0]&&!goal.e?36:0,ta=T13*Math.max(W0-pad,W0*.6)/h*.95,tv=T13*(1-(ins[1]+ins[3])/h)*(up?w>=700&&h>420?1-150/h:.93:goal.e&&!sel?.93:h<420?.84:.86);let d=0;
    for(const a of up?[0]:[...Array(12).keys()].map(i=>i*30+28)){const el=(up?80:goal.e?EL.lay:goal.c?EL.turn:14)*D2R,az=a*D2R,f=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],rt=[Math.cos(az),0,-Math.sin(az)],u=[-Math.sin(az)*Math.sin(el),Math.cos(el),-Math.cos(az)*Math.sin(el)];
      for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1]){const p=[x-cx,y-cy,z-cz],dt=(q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],zf=dt(f);d=Math.max(d,Math.abs(dt(rt))/ta+zf,Math.abs(dt(u))/tv+zf)}}
    goal.x=cx;goal.y=cy;goal.z=cz;goal.d=d;if(boot)Object.assign(cur,{x:cx,y:cy,z:cz,d})};
  const cutTop=()=>Math.max(P.ridge,P.top1)+3;
  const cam=(c=cur)=>{if(inn&&!std){const x=c.ix;wk.man.cam(w,h,Math.max(200,w-ins[0]-ins[2]));camera.aspect=w/h;if(x)camera.setViewOffset(w,h,x,0,w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();ln='';return 1}if(fly&&!std){const k=io(fly.t);lens(w,h,c.ix*(1-k),c.iy*(1-k));camera.position.copy(fly.a).lerp(fly.b,k);tgt.copy(fly.c).lerp(fly.d,k);camera.lookAt(tgt);return 1}const a=c.az*D2R,e=c.el*D2R,d=Math.max(c.d/c.zoom,8);if(!std)lens(w,h,c.ix,c.iy);const x=c.x+c.ox,z=c.z+c.oz;tgt.set(x,c.y,z);camera.position.set(x+Math.sin(a)*Math.cos(e)*d,Math.max(.7,c.y+Math.sin(e)*d),z+Math.cos(a)*Math.cos(e)*d);camera.lookAt(tgt);return d};
  /* где солнце: по часам и дате, а для картинок и без часов — обычный день. face — куда смотрит фасад */
  let std=false,moving=false;const FLAT={walls:0,facade:0,roof:0};let up3=FLAT;const sd=new Vector3;const at=()=>{if(std||!sunAt)return std&&std.el!==undefined?std:NOON;const a=sunAt(cur.n,cur.m);return{el:a.el,az:cur.f-a.az,morn:a.morn}};const aut=()=>clamp(1-Math.abs(cur.n-265)/70);
  const lights=(s=cur.s,k=cur.k)=>{look(O,at());const R=inn?Math.hypot(P.L,P.W)/2+1.4:Math.max(P.L/2+(P.gar||P.sau?P.gar&&P.gar.gate>2?10:8:5.5),16),far=Math.max(0,P.W/2-4.5)*.7;
    WD.set(O,P,{snow:s,aut:aut(),on:!inn&&P.ready==='eng'&&bld===1&&k<.5?1:0,up:up3.facade,flat:k,el:lerp(O.el,Math.max(58,O.el),k),R,top:inn?R:14+far+up3.roof,bot:inn?-R:-13-far,pv:bld>.8});
    if(inn){sun.intensity*=1.25;wk.W.tone(O)}HD&&HD.tone(O.day);
    /* тень пересчитываем, когда солнце сдвинулось заметно, и один раз точно после остановки */v.copy(sun.position).sub(sun.target.position).normalize();const da=v.angleTo(sd);if(da>.012||(da>1e-5&&!moving)){sd.copy(v);shade=true}};
  /* свет в окнах есть только в доме с инженерией, а в кабинете клиента — только на последнем этапе стройки */const wl=()=>P.ready==='eng'&&bld>.9?O.l:Math.min(O.l,.86);
  let pl=-1,ps=-1,pk=-1,pc=-1,pe=-1;
  const state=()=>{landed(bld<1&&!MO?io(land):0);const l=wl(),sm=cur.k>0?0:1;for(const n in SN){const s=SN[n];if(MO){if(MO.t>=.4)s.H.update(Math.min(lerp(.2,1,io((MO.t-.4)/.6)),bld),l,sm);s.dirty=true;continue}if(s.dirty||((n==='win'||n==='roof'||n==='out')&&(l!==pl||cur.k!==pk))){s.H.update(Math.min(s.q>=s.to?1:s.q,bld),l,sm);s.dirty=false;shade=true}}if(MO){shade=true;const a=MO.t<.4;for(const s of MO.o){s.H.root.visible=a;if(a)s.H.update(Math.min(lerp(MO.a,.2,io(MO.t/.4)),bld),l,sm)}for(const n in SN)if(n!=='inner'&&n!=='snow')SN[n].H.root.visible=!a}
    if(cur.s!==ps||shade){if(SN.snow){SN.snow.H.root.visible=cur.s>.02;SN.snow.H.root.position.y=(cur.s-1)*.16+up3.roof}}
    if(cur.e!==pe||shade){pe=cur.e;for(const n in SN){const H=SN[n].H;if(LAYER[n]&&H.lift(up3[LAYER[n]]))shade=true}if(SN.shell&&SN.shell.H.mats.raw&&SN.shell.H.mats.raw(cur.e>0))shade=true;if(SN.snow)SN.snow.H.root.position.y=(cur.s-1)*.16+up3.roof}
    const k=io(clamp(cur.k)),cy=lerp(cutTop(),fl.cut,k);cutP.constant=k?cy:1e3;if(cy!==pc)shade=true;if(SN.inner){const i=SN.inner.H;i.root.visible=k>0;i.mats.caps.forEach((c,n)=>c.mesh.visible=k>.995&&n===fl.v)}
    if(l!==pl||cur.s!==ps)shade=true;pl=l;ps=cur.s;pk=cur.k;pc=cy;if(inn)for(const n of HIDE)if(SN[n])SN[n].H.root.visible=false};
  const aux=()=>{const a=std?null:at();MK.set(P,cur.f,cur.az,std?0:cur.c);LT.set(P,fl.v,a?a.el:0,a?a.az:0,a&&sunAt?cur.k:0)};
  const draw=()=>{if(!P)return;up3=cur.e?lifts(P,cur.e):FLAT;cam();/* без движения рисуется один кадр: свет должен быть известен до него */if(still)look(O,at());state();lights();aux();if(shade){r.shadowMap.needsUpdate=true;shade=false}r.render(scene,camera);onFrame&&onFrame(api)};
  const quality=dt=>{if(dt>200)return;acc+=dt;if(++cnt<45)return;const ms=acc/cnt;acc=cnt=0;if(ms<24||performance.now()<cool||lvl>4)return;cool=performance.now()+2500;lvl++;
    if(lvl<3){dpr=Math.max(1,dpr*.75);r.setPixelRatio(dpr);r.setSize(w,h,false)}else if(lvl===3){SN.site&&SN.site.H.thin()}else{sun.shadow.mapSize.setScalar(768);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}shade=true}};
  let tm=260;const LIN={s:1/900,k:1/650,e:1/1250,c:1/380};
  const step=dt=>{let more=false;if(MO){MO.t+=dt/880;if(MO.t>=1)MO.end();more=true}if(inn){const a=wk.man.s.tr;more=wk.man.step(dt);if(wk.W.dirty){wk.W.dirty=false;shade=true}if(a&&!wk.man.s.tr&&wsay)wsay()}if(fly&&fly.t<1){fly.t=Math.min(1,fly.t+dt/fly.ms);more=true;if(fly.t>=1)fly.done()}const e=1-Math.exp(-dt/110);
    for(const k of['az','el','zoom','x','y','z','d','ox','oz','ix','iy','f']){const g=goal[k];if(cur[k]===g)continue;cur[k]=still?g:lerp(cur[k],g,e);if(Math.abs(cur[k]-g)<(k==='zoom'?.002:.01))cur[k]=g;else more=true}
    {const f=1-Math.exp(-dt/tm);for(const k of['n','m']){const g=goal[k];if(cur[k]===g)continue;cur[k]=still?g:lerp(cur[k],g,f);if(Math.abs(cur[k]-g)<.4)cur[k]=g;else more=true}}
    for(const k in LIN){const g=goal[k];if(cur[k]===g)continue;/* крыша не может быть сразу снята и поднята: сначала дом собирается */if((k==='e'&&g&&cur.k)||(k==='k'&&g&&cur.e)){more=true;continue}const m=dt*LIN[k];cur[k]=still||Math.abs(g-cur[k])<=m?g:cur[k]+Math.sign(g-cur[k])*m;if(cur[k]!==g)more=true}
    if(fl.cut!==fl.g){fl.cut=still||cur.k===0||Math.abs(fl.g-fl.cut)<.02?fl.g:lerp(fl.cut,fl.g,e);if(fl.cut!==fl.g)more=true}
    for(const n in SN){const s=SN[n];if(s.q<s.to){s.q=Math.min(s.to,s.q+(s.to-PLAY[n][0])*dt/800);s.dirty=true;more=true}}
    if(bld!==bldTo){const m=dt/1900,d=bldTo-bld;bld=still||Math.abs(d)<=m?bldTo:bld+Math.sign(d)*m;for(const n in SN)SN[n].dirty=true;more=more||bld!==bldTo}
    /* стройка остановилась: детали, которые были в пути, садятся на место */if(bld<1||land<1){const q=still||bld===bldTo&&performance.now()-moved>200?1:0;if(land!==q){const m=dt/(q?420:120);land=still||Math.abs(q-land)<=m?q:land+Math.sign(q-land)*m;for(const n in SN)SN[n].dirty=true;more=true}else if(!q)more=true}
    return more};
  const tick=t=>{raf=0;if(!live||dead||lost||!w)return;const dt=last?t-last:16;last=t;const m=moving=step(Math.min(dt,60));draw();if(m){MO||quality(dt);kick()}else{last=0;acc=cnt=0}};
  const kick=()=>{if(!boot&&!raf&&live&&!dead&&!lost)raf=requestAnimationFrame(tick)};
  const resize=()=>{const W=box.clientWidth,H=box.clientHeight;if(!boot&&W===w&&H===h)return;w=W;h=H;if(!w||!h)return;r.setPixelRatio(dpr);r.setSize(w,h,false);fit();place();Object.assign(cur,{ix:goal.ix,iy:goal.iy});if(!boot){cur.d=goal.d;draw()}};
  /* ---------- жесты: пальцем вбок крутим, вертикально листается страница; два пальца или Ctrl + колесо приближают ---------- */
  const pt=new Map;let g0=null,tap=null;const xy=e=>{const b=canvas.getBoundingClientRect();return[(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2,e.clientX-b.left,e.clientY-b.top]},
    /* мышь над домом: деталь светлеет */hov=e=>{if(inn){if(e.pointerType==='mouse'&&!pt.size){const[,,x,y]=xy(e),n=wk.man.pick(x,y);canvas.style.cursor=n?'pointer':'grab';if(wk.man.hover(n))kick()}return}if(!TC||!HD||fly||e.pointerType!=='mouse'||pt.size||held||goal.k||cur.k||goal.c)return;const[a,b,x,y]=xy(e);if(goal.e||cur.e){TC.hover(lay(a,b),1);return}if(TC.idle)return;const q=HD.pick(a,b);if(HD.light(q&&q.k))kick();TC.hover(q&&{k:q.k,x,y})},/* что под пальцем в разобранном доме */lay=(a,b)=>cur.e<1||!goal.e?null:HD.pick(a,b,LV||(LV=lifted(P))),out=()=>{if(TC&&HD){if(HD.light(null))kick();TC.hover(null)}};const elMin=6;
  /* в приближённой планировке палец двигает план, иначе вращает дом */const pan=()=>goal.k>0&&goal.zoom>1.05,touch=()=>{canvas.style.touchAction=inn||pan()?'none':'pan-y';if(!pan())goal.ox=goal.oz=0};
  const base=()=>{const a=[...pt.values()];g0={ox:goal.ox,oz:goal.oz,pan:pan(),az:goal.az,el:goal.el,zoom:goal.zoom,x:a.reduce((s,q)=>s+q.x,0)/a.length,y:a.reduce((s,q)=>s+q.y,0)/a.length,d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}};
  const dn=e=>{if(e.button||fly)return;pt.set(e.pointerId,{x:e.clientX,y:e.clientY});try{canvas.setPointerCapture(e.pointerId)}catch(x){}tap=pt.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null;base()},
    mv=e=>{if(!pt.has(e.pointerId))return hov(e);/* пока сдвиг меньше 8 px, это может быть нажатие */if(tap){if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8)return;tap=null;pt.set(e.pointerId,{x:e.clientX,y:e.clientY});base();if(inn){wk.man.hover(null);wk.q=[e.clientX,e.clientY];wsay&&wsay('turn')}else if(TC&&HD){HD.light(null);TC.turn()}return}if(inn){const q=wk.q||[e.clientX,e.clientY],k=2*Math.tan(camera.fov*D2R/2)/h;pt.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pt.size>1){wk.q=null;return}wk.man.look(-(e.clientX-q[0])*k*1.15,(e.clientY-q[1])*k*1.05);wk.q=[e.clientX,e.clientY];kick();return}pt.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...pt.values()],x=a.reduce((s,q)=>s+q.x,0)/a.length,y=a.reduce((s,q)=>s+q.y,0)/a.length;
      if(a.length>1&&g0.d)goal.zoom=clamp(g0.zoom*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/g0.d,.7,2.6);
      if(g0.pan&&pan()){const m=goal.d/goal.zoom*2*T13/h,s=goal.az*D2R,X=-(x-g0.x)*m,Z=-(y-g0.y)*m,b=bounds();goal.ox=clamp(g0.ox+X*Math.cos(s)+Z*Math.sin(s),b[0]-goal.x,b[1]-goal.x);goal.oz=clamp(g0.oz-X*Math.sin(s)+Z*Math.cos(s),b[4]-goal.z,b[5]-goal.z);kick();return}
      goal.az=g0.az-(x-g0.x)*.35;if(e.pointerType==='mouse'||a.length>1)goal.el=clamp(g0.el+(y-g0.y)*.25,goal.k?48:elMin,goal.k?85:62);kick()},
    up=e=>{const t=tap;tap=null;if(pt.delete(e.pointerId)&&pt.size)base();touch();if(inn){if(wk)wk.q=null;if(t&&e.type==='pointerup'&&e.timeStamp-t.t<450){const[,,x,y]=xy(e),n=wk.man.pick(x,y,e.pointerType==='mouse'?1:1.35);if(n)api.go(n.to)}return}if(TC&&HD&&t&&e.type==='pointerup'&&e.timeStamp-t.t<350&&!goal.k&&!cur.k&&!goal.c){const[a,b,x,y]=xy(e);if(goal.e||cur.e)TC.tap(lay(a,b),x,y,1);else if(!TC.idle)TC.tap(HD.pick(a,b),x,y)}},wh=e=>{if(inn||!e.ctrlKey&&!e.metaKey)return;e.preventDefault();goal.zoom=clamp(goal.zoom*Math.exp(-e.deltaY*.006),.7,2.6);touch();kick()},two=e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()};
  canvas.addEventListener('pointerdown',dn);canvas.addEventListener('pointermove',mv);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',out);canvas.addEventListener('wheel',wh,{passive:false});canvas.addEventListener('touchmove',two,{passive:false});
  const vis=()=>{last=0;if(!document.hidden)kick()};document.addEventListener('visibilitychange',vis);
  const onL=e=>{e.preventDefault();lost=true;onLost&&onLost()};canvas.addEventListener('webglcontextlost',onL);const ro=new ResizeObserver(resize);
  const near360=()=>{const f=Math.round(cur.az/360)*360;cur.az-=f;goal.az-=f};
  const api={canvas,get cfg(){return P},get busy(){return!!busy},get moving(){return!!raf},cur,goal,scene,info:()=>({calls:r.info.render.calls,tris:r.info.render.triangles,geo:r.info.memory.geometries,tex:r.info.memory.textures,dpr,lvl}),
    set,keysOf:()=>Object.fromEntries(Object.entries(SN).map(([k,s])=>[k,s.H.root.uuid])),
    /* этап стройки 0…1 на шкале главной страницы */
    stage(q,fast){if(clamp(q)!==bldTo)moved=performance.now();bldTo=clamp(q);if(fast&&bld!==bldTo){bld=bldTo;for(const n in SN)SN[n].dirty=true}kick()},get built(){return bld},
    /* часы и дата: n — день года, m — минуты, snow — снег; fast — солнце тянут рукой */
    time({n=goal.n,m=goal.m,snow=!!goal.s},fast){tm=fast?70:260;goal.n=n;goal.m=m;const s=snow?1:0,on=s&&!goal.s;goal.s=s;kick();return on&&P?set(next||cfgNow(),{play:false}):Promise.resolve()},get look(){return O},
    /* этаж 0/1 — снять крышу; -1 — вернуть */
    async plan(f){if(HD)HD.light(null);if(f<0){goal.k=0;near360();goal.az=HOME.az;goal.el=HOME.el;goal.zoom=1}else{f=Math.min(f,P.floors-1);fl.v=f;fl.g=P.floorY(f)+1.55;if(cur.k===0)fl.cut=fl.g;if(!goal.k){goal.k=1;near360();goal.az=0;goal.el=80;goal.zoom=1}if(!SN.inner)await set(next||cfgNow(),{play:false})}touch();place();kick()},
    turn(a){goal.az+=a;kick()},camPos:()=>camera.position.clone(),zoom(m){goal.zoom=clamp(goal.zoom*m,.7,2.6);touch();kick()},home(){near360();sel=null;goal.az=goal.k?0:HOME.az;goal.el=goal.k?80:goal.e?EL.lay:HOME.el;goal.zoom=1;touch();place();kick()},
    /* руками: подсветка детали, контур нового размера, замерший кадр на время движения, точки ручек на экране */
    light(k){if(HD&&HD.light(k))kick()},ghost(c){const Q=c&&plan(c);if(HD){HD.ghost(Q);kick()}return Q&&{L:Q.L,W:Q.W}},hold(on){held=on;if(!on){place();kick()}},screen(p){const q=v.set(...p).project(camera);return[(q.x+1)/2*w,(1-q.y)/2*h]},
    get dims(){return P&&{x:P.L/2,z:P.W/2}},/* место под панелями сцены изменилось */refit(){fit();place();kick()},
    handles(){if(inn||fly||!P||!w||goal.k||cur.k||goal.e||cur.e||goal.c||cur.c>.5)return null;const a=cur.az*D2R,sx=Math.sin(a),cz=Math.cos(a),C=[[1,1],[1,-1],[-1,-1],[-1,1]],sc=([x,z])=>x*sx*P.L+z*cz*P.W;if(!held){let b=cor;C.forEach((c,i)=>{if(sc(c)>sc(C[b])+1.2)b=i});cor=b}
      const[x,z]=C[cor],q=s=>api.screen([x*(P.L/2*s+.55),1.15,z*(P.W/2*s+.55)]),p=q(1),n=q(1.2);return{size:p,dx:(n[0]-p[0])*5,dy:(n[1]-p[1])*5,top:api.screen([P.shape==='shift'?P.fp[1].cx:0,P.roof==='flat'?Math.max(P.top1+.5,P.ridge+1.2):P.ridge+1,P.B?-P.C/2:0])}},
    /* разобрать дом по слоям; k — слой, к которому подъехать, null — все сразу */
    layers(on,k=null){if(HD)HD.light(null);const was=goal.e;goal.e=on?1:0;sel=on?k:null;if(on!==!!was){near360();goal.az=HOME.az;goal.el=on?EL.lay:HOME.el}else if(on)goal.el=k==='base'||k==='terrace'?30:EL.lay;goal.zoom=1;fit();place();kick()},get layer(){return sel},get apart(){return cur.e},
    /* точки для подписей: край слоя, ближний к левому краю экрана */
    tags(){if(inn||!P||!cur.e)return[];const o=lifts(P,cur.e);return names(P).map(k=>{const b=lb(P,k,o),y=k==='base'?.12:k==='roof'?P.wallTop+o.roof+(P.ridge-P.wallTop)*.3:(b[2]+b[3])/2;let q=null;for(const x of[b[0],b[1]])for(const z of[b[4],b[5]]){const s=api.screen([x,y,z]);if(!q||s[0]<q[0])q=s}const c=api.screen([(b[0]+b[1])/2,y,(b[4]+b[5])/2]);return{k,x:q[0]+(c[0]-q[0])*(k==='roof'?.16:.04),y:q[1]+(c[1]-q[1])*.04}})},
    /* компас: a — направление фасада в градусах, busy — ещё поворачивают: дом виден сверху под углом, на земле стороны света */
    face(a,busy){spin(a);if(busy){if(!goal.c){goal.c=1;if(HD)HD.light(null);if(!goal.k&&!goal.e){keep={el:goal.el,zoom:goal.zoom};goal.el=EL.turn;goal.zoom=1}place()}}else if(goal.c){goal.c=0;if(keep){goal.el=keep.el;goal.zoom=keep.zoom;keep=null}place()}kick()},
    /* прогулка: зайти, выйти, перейти к точке или в комнату. say — позвать, когда человек дошёл или дом перестроился */
    async walk(on,say){if(on){if(inn||fly||!P)return false;wsay=say||null;if(HD){HD.light(null);HD.ghost(null)}if(goal.k||goal.e){goal.k=goal.e=0;sel=null}cam();const hz=SIDE(P)[P.door.side].p,xd=P.xd,a=camera.position.clone(),d=tgt.clone();let go;const near=new Promise(q=>go=q);fly={t:still?1:0,ms:1150,a,b:new Vector3(xd+.1,1.95,hz+5.4),c:d,d:new Vector3(xd,1.75,hz-2),done:()=>go()};if(still)go();fade.isConnected||box.appendChild(fade);kick();const n=await room();if(gone())return false;if(!n){fly=null;kick();return'net'}await near;if(!fly){n.W.dispose();return false}wk=n;const G=n.W.G,h=G.pts.filter(p=>!p.fl&&G.rooms[p.r].k==='hall').sort((a,b)=>Math.hypot(a.x-xd,a.z-hz)-Math.hypot(b.x-xd,b.z-hz))[0]||G.pts[0];await flash(()=>{fly=null;/* вышли, пока дом открывался */if(wk!==n)return;n.man.stand(h.id,first(G,h));inside(true);touch()});if(gone()||wk!==n)return false;kick();return true}
      if(fly&&!inn){fly=null;kick();return true}if(!inn)return false;const f=()=>{const o=wk;/* второй выход подряд или страница уже сменилась */if(!o)return;inside(false);wk=null;o.W.dispose();near360();Object.assign(goal,{az:HOME.az,el:HOME.el,zoom:1});place();Object.assign(cur,goal);canvas.style.cursor='';touch();pl=-1;shade=true};wsay=null;await flash(f);kick();return true},
    /* id — точка; {room} — комната; {fl} — этаж. Рядом идём пешком, далеко переносимся */
    go(q){if(!inn||!wk)return;const{man,W}=wk,G=W.G;let id=q;if(typeof q==='object'){if(q.fl!==undefined){if(q.fl===man.s.fl&&!man.s.tr)return;const to=q.fl>man.s.fl?G.lad.hi:G.lad.lo,D=p=>(G.rooms[p.r].k===(q.fl?'land':'hall')?0:99)+Math.hypot(p.x-to[0],p.z-to[1]);id=G.pts.filter(p=>p.fl===q.fl).sort((a,b)=>D(a)-D(b))[0].id}else{const A=G.pts.filter(p=>p.r===q.room);if(!A.length)return;id=A[0].id;if(man.room.i===q.room&&!man.s.tr){id=(A.find(p=>p.id!==man.s.id)||A[0]).id}}}
      if(man.s.tr)return;const f=G.pts[id].fl,ok=man.go(id,typeof q==='object'?(f===man.s.fl?8.5:0):60);if(!ok){flash(()=>{man.stand(id);touch();wsay&&wsay()});if(still)wsay&&wsay()}else wsay&&wsay();kick()},
    peek(a,b){if(inn){wk.man.look(a*D2R,b*D2R);wsay&&wsay();kick()}},ahead(){if(!inn)return null;const n=wk.man.ahead();if(n)api.go(n.to);return n},
    get in(){return inn},get flying(){return!!fly},get man(){if(!inn)return null;const s=wk.man.s;return{x:s.x,z:s.z,a:s.a,p:s.p,fl:s.fl,room:wk.man.room,busy:!!s.tr,id:s.id}},get tour(){return wk&&wk.W.G},rings(){return inn?wk.man.screen():[]},
    /* подписи комнат: точка на экране и ширина комнаты в пикселях */
    labels(){if(inn||fly||!P||cur.k<.98||!goal.k)return[];const f=fl.v,y=P.floorY(f)+.4,q=(x,z)=>{v.set(x,y,z).project(camera);return[(v.x+1)/2*w,(1-v.y)/2*h]},L=P.rooms.filter(o=>o.fl===f&&o.n).map(o=>({n:o.n,s:o.s,a:o}));
      if(!f){if(P.gar)L.push({n:'Гараж',s:Math.round((P.gar.x1-P.gar.x0-.4)*(P.gar.z1-P.gar.z0-.4)),a:P.gar});if(P.sau)L.push({n:'Баня',s:Math.round((P.sau.x1-P.sau.x0-.4)*(P.sau.z1-P.sau.z0-.4)),a:P.sau});if(P.ter)L.push({n:'Терраса',s:Math.round((P.ter.x1-P.ter.x0)*(P.ter.z1-P.ter.z0)),a:P.ter});if(P.wat)L.push({n:'Бассейн',s:32,a:P.wat})}
      return L.map(({n,s,a})=>{const c=q((a.x0+a.x1)/2,(a.z0+a.z1)/2),p0=q(a.x0,(a.z0+a.z1)/2),p1=q(a.x1,(a.z0+a.z1)/2),q0=q((a.x0+a.x1)/2,a.z0),q1=q((a.x0+a.x1)/2,a.z1);return{n,s,x:c[0],y:c[1],w:Math.abs(p1[0]-p0[0]),h:Math.abs(q1[1]-q0[1])}})},
    /* картинка дома для заявки и сравнения: всегда днём, с одного ракурса, без среза и снега; о другом свете просит только съёмка */
    shot(W=640,H=400,q=.82,type='image/jpeg',light=true,only){if(!P||lost)return'';if(MO)MO.end();if(HD){HD.light(null);HD.ghost(null)}const wi=inn,wf=fly;if(wi)inside(false);fly=null;const sv={...cur},gk=goal.k,sw=w,sh=h,si=ins,sg={e:goal.e,c:goal.c},ss=sel;let C=[],where;ins=[0,0,0,0];sel=null;std=light;goal.k=goal.e=goal.c=0;w=W;h=H;if(!only){r.setPixelRatio(1);r.setSize(W,H,false)}lens(W,H,0,0);for(const n in SN)if(SN[n].q<SN[n].to){SN[n].q=SN[n].to;SN[n].dirty=true}
      const bt=boot;boot=true;place();boot=bt;Object.assign(cur,HOME,{k:0,s:0,e:0,c:0,ox:0,oz:0});{/* кадр подогнан под этот ракурс: дом по ширине на 90 %, середина чуть ниже центра */const B=bounds();B[3]=P.top1;for(const x of[B[0],B[1]])for(const y of[0,B[3]])for(const z of[B[4],B[5]])C.push([x,y,z]);let q;for(let i=0;i<9;i++){cam();camera.updateMatrixWorld();q=[9,-9,9,-9];for(const c of C){v.set(...c).project(camera);q[0]=Math.min(q[0],v.x);q[1]=Math.max(q[1],v.x);q[2]=Math.min(q[2],v.y);q[3]=Math.max(q[3],v.y)}cur.d*=Math.max((q[1]-q[0])/2/.9,(q[3]-q[2])/2/.7)}cur.ix=(q[0]+q[1])/4*W;cur.iy=(-(q[2]+q[3])/4-.035)*H}if(only){where=only(C);std=false;w=sw;h=sh;ins=si;goal.k=gk;Object.assign(goal,sg);sel=ss;place();Object.assign(cur,sv);fly=wf;ln='';return where}up3=FLAT;pk=-1;shade=true;cam();look(O,at());state();lights();aux();shade=false;r.shadowMap.needsUpdate=true;r.render(scene,camera);const c2=document.createElement('canvas');c2.width=W;c2.height=H;const x2=c2.getContext('2d');x2.drawImage(canvas,0,0);const u=c2.toDataURL(type,q);std=false;ins=si;
      goal.k=gk;Object.assign(goal,sg);sel=ss;w=sw;h=sh;r.setPixelRatio(dpr);r.setSize(w,h,false);place();Object.assign(cur,sv);pk=-1;shade=true;fly=wf;if(wi)inside(true);draw();return u},
    /* где стоит дом на картинке W×H и где в живом кадре: картинка перед заменой встаёт на место макета, см. viewer в index.html */
    match(W=800,H=500){if(inn||MO||!w)return null;const box=(C,X,Y)=>{camera.updateMatrixWorld();const b=[1e9,-1e9,1e9,-1e9];for(const c of C){v.set(...c).project(camera);const x=(v.x+1)/2*X,y=(1-v.y)/2*Y;b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],y)}return b};
      let pts;const a=api.shot(W,H,0,'',true,C=>{pts=C;cam();return box(C,W,H)});if(!a)return null;Object.assign(cur,goal);cam();const b=box(pts,w,h),k=(b[1]-b[0])/(a[1]-a[0]);kick();return{k,x:(b[0]+b[1]-k*(a[0]+a[1]))/2,y:(b[2]+b[3]-k*(a[2]+a[3]))/2}},
    jump(){if(MO)MO.end();for(const n in SN)if(SN[n].q<SN[n].to){SN[n].q=SN[n].to;SN[n].dirty=true}Object.assign(cur,goal);fl.cut=fl.g??fl.cut;bld=bldTo;for(const n in SN)SN[n].dirty=true;draw()},
    live(on){if(on===live)return;live=on;last=0;if(on)kick()},
    /* ушли со страницы: полотно снято с неё и отдыхает, дом и текстуры остаются в памяти видеокарты */
    park(){if(dead||lost)return false;own++;calmly();alive=()=>true;onFrame=onLost=TC=null;inset=()=>[0,0];api.live(false);cancelAnimationFrame(raf);raf=0;ro.disconnect();canvas.remove();return true},
    /* пришли на другую: то же полотно, другой дом, свои кнопки и отступы. Отдаёт себя, когда первый кадр готов */
    async adopt(b2,o){if(!api.park())return null;const my=++own;box=b2;alive=o.alive||(()=>true);onFrame=onLost=null;TC=null;sunAt=o.sunAt||null;inset=o.inset||(()=>[0,0]);if(o.walk)WK=o.walk;still=!!o.still;
      bld=bldTo=o.p??1;land=1;if(o.sun){goal.n=o.sun.n;goal.m=o.sun.m;goal.s=o.sun.snow?1:0}for(const n in SN)SN[n].dirty=true;Object.assign(goal,HOME,{k:0,e:0,c:0,ox:0,oz:0});cor=0;await set(o.cfg,{play:false});if(my!==own||gone())return null;
      onFrame=o.onFrame;onLost=o.onLost;TC=o.touch||null;boot=true;w=h=0;resize();goal.f=(P.face??5)*45;Object.assign(cur,goal);fl.v=0;boot=false;touch();canvas.style.cursor='';Object.assign(canvas.style,{position:'absolute',inset:0,width:'100%',height:'100%'});box.appendChild(canvas);r.setClearColor('#e6ecf0',1);live=true;last=0;shade=true;pl=ps=pk=pc=pe=-1;ln='';if(w)draw();ro.observe(box);return api},
    /* полотно взаймы: разрезы на странице «Технологии» рисуются им же */get gpu(){return dead||lost?null:{canvas,r}},
    dispose(){if(dead)return;dead=true;if(MO)MO.end();if(wk){wk.W.dispose();wk=null}fade.remove();HD&&HD.dispose();MK.dispose();LT.dispose();cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',vis);for(const k in SN)SN[k].H.dispose();for(const k in tex)[].concat(tex[k]).forEach(t=>t&&t.dispose&&t.dispose());WD.dispose();r.dispose();canvas.removeEventListener('webglcontextlost',onL);const x=r.getContext().getExtension('WEBGL_lose_context');x&&x.loseContext();canvas.remove()}};
  /* любой режим закрывается сразу, без движения */
  const calmly=()=>{if(MO)MO.end();fly=null;wsay=null;fade.remove();fade.style.opacity='0';if(inn)inside(false);if(wk){wk.W.dispose();wk=null}if(HD){HD.light(null);HD.ghost(null)}held=false;sel=keep=null;tap=null;pt.clear();near360();Object.assign(goal,HOME,{k:0,e:0,c:0,ox:0,oz:0});for(const n in SN)if(SN[n].q<SN[n].to){SN[n].q=SN[n].to;SN[n].dirty=true}};
  const cfgNow=()=>{const c={};for(const k of['area','floors','roof','walls','facade','facadeColor','roofColor','terrace','garage','garage2','sauna','pool','ready','guest','face','shape','win','acc','accColor','deck','light'])c[k]=P[k];return c};
  await sync(false);if(gone()){api.dispose();return null}
  resize();cam();for(const n in SN){SN[n].H.update(1,.86,1);SN[n].dirty=true}
  const seen=new Set,ms=[];scene.traverse(o=>{if(o.material&&!seen.has(o.material)){seen.add(o.material);ms.push(o)}});
  for(const o of ms){if(gone())break;try{await r.compileAsync(o,camera,scene)}catch(e){}await rest()}
  if(gone()){api.dispose();return null}
  /* первый кадр частями: текстуры, потом тени в маленьком кадре, потом весь кадр. Одним куском это заметно тормозит страницу */
  for(const k in tex){if(gone())break;for(const t of[].concat(tex[k]))if(t&&t.isTexture)r.initTexture(t);await rest()}
  if(!gone()&&w){r.setSize(8,8,false);for(const n in SN){const o=SN[n].H.root,v=o.visible;for(const m in SN)SN[m].H.root.userData.v=SN[m].H.root.visible,SN[m].H.root.visible=m===n&&v;cam();lights();r.shadowMap.needsUpdate=true;r.render(scene,camera);for(const m in SN)SN[m].H.root.visible=SN[m].H.root.userData.v;t0=0;await rest();if(gone())break}}
  if(gone()){api.dispose();return null}
  r.setPixelRatio(dpr);r.setSize(w,h,false);/* размер задаём здесь же: иначе на чётком экране холст вдвое больше места */Object.assign(canvas.style,{position:'absolute',inset:0,width:'100%',height:'100%'});boot=false;box.appendChild(canvas);shade=true;draw();ro.observe(box);return api;
}
