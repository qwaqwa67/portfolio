/* Сцена «стройка по прокрутке»: камера, свет, качество и связь с интерфейсом. window.House3D.story(canvasBox,opts) */
import{Scene,PerspectiveCamera,Vector3}from'three';
import{plan}from'./plan.js';
import{buildHouse}from'./house.js';
import{rest as landed}from'./parts.js';
import{curve,clamp,lerp,io,seg}from'./util.js';
import{look,lookInit,story as sc,hand,HERO,D2R}from'./env.js';
import{world,renderer,corners,away,eye}from'./world.js';
export{studio}from'./studio.js';
import{rooms as lit}from'./lit.js';
/* комнаты дома списком: для текста рядом с 3D */
export const rooms=c=>plan(c).rooms.map(({fl,n,s})=>({fl,n,s}));
/* сколько солнца в каждой комнате дома c в моменты sun=[{el,az}] */
export const sunny=(c,sun)=>lit(plan(c),(c.face??5)*45,sun);
/* ключи камеры: [прогресс, азимут°, высота°, доля кадра (1 — дом целиком), цель x,y,z]; азимут 0 — на фасад, + к правой стене */
const CAM=[[0,-26,11,1.12,-1,1.2,0],[.1,-30,15,.95,-1.2,.4,0],[.135,-30,25,.86,-1.2,-.1,.4],[.21,-26,28,.86,-1.2,.1,.4],[.262,-22,20,.98,-1.2,1.4,0],[.34,18,18,1.06,0,2.6,0],[.41,40,16,1.1,0,3,0],[.5,38,28,1.12,.8,3.6,0],[.555,40,20,1.08,.8,3.3,0],
  [.6,30,7,.4,8.1,1.7,2.4],[.655,26,7,.4,8.1,1.7,2.4],[.715,42,10,1.02,0,3,0],[.82,32,8,1,0,3,.4],[.9,26,6,.98,0,3,.4],[1,22,5,.95,0,3,.4]];
const cam=[1,2,3,4,5,6].map(i=>curve(CAM.map(k=>[k[0],k[i]])));
/* первый экран: широкий и высокий. Дом справа и ниже середины, слева и сверху небо под текст */
const EYE={wide:{az:27,y:2,hf:40,fill:.58,cx:.665,by:.8},tall:{az:44,y:2.4,hf:24,fill:.93,cx:.5,by:.86},/* телефон лёжа: слева текст на половину экрана */low:{az:27,y:2,hf:40,fill:.45,cx:.745,by:.8}},LOW='(max-height:480px) and (min-aspect-ratio:16/9)';
export async function story(box,{cfg,small=false,onFrame,onLost,stacked,pad,shot=false,progress=0,hero=0,alive=()=>true}={}){
  /* работа кусками: не дольше ~8 мс подряд, потом кадр странице. shot — без пауз */let t0=performance.now();const rest=async()=>{if(shot||performance.now()-t0<8)return;await new Promise(f=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();requestAnimationFrame(()=>setTimeout(f,0))};c.port2.postMessage(0)});t0=performance.now()};
  landed(0);/* на главной детали летят вместе с прокруткой */
  const{canvas,r}=renderer(),scene=new Scene,camera=new PerspectiveCamera(26,1,.5,420),O=lookInit();
  /* солнце рукой: hw — сколько от ручного света осталось, прокрутка возвращает сценарий */let hu=.6,hv=.6,hw=0,hg=0,hp=0,S=HERO;const mx=(a,b,k)=>({el:lerp(a.el,b.el,k),az:lerp(a.az,b.az,k),morn:k>.5?b.morn:a.morn}),mix=(q,H)=>{let a=sc(q);if(H)a=mx(a,HERO,io(H));return hw?mx(a,hand(hu),io(hw)):a};
  const W=await world(scene,{small,shot,rest}),P=plan(cfg),G=buildHouse(P,{grass:small&&!shot?.4:1});let H;for(;;){const s=G.next();if(s.done){H=s.value;break}await rest()}scene.add(H.root);
  const PT=corners(P);let w=0,h=0,side=true,/* на компьютере слева карточка этапа до PD пикселей: дом стоит правее неё */PD=0,p=-1,hr=-1,goal=progress,gh=hero,yaw=0,yawGoal=0,raf=0,last=0,boot=true,live=true,dead=false,lost=false,dpr=shot?shot===true?4:shot:Math.min(devicePixelRatio||1,small?1.75:2),lvl=0,acc=0,cnt=0,cool=0,E=null;
  const tgt=new Vector3,v=new Vector3,A=new Vector3,B=new Vector3;
  const resize=()=>{w=box.clientWidth;h=box.clientHeight;if(!w||!h)return;side=stacked?!stacked():w>=1000&&w/h>1.25;PD=side&&pad?pad():0;E=eye(P,w,h,side?matchMedia(LOW).matches?EYE.low:EYE.wide:EYE.tall);r.setPixelRatio(dpr);r.setSize(w,h,false);p=-1;kick()};
  const T13=Math.tan(13*D2R);
  const place=(q,H)=>{const[az,el,k,x,y,z]=cam.map(c=>c(q)),ed=side?0:io(seg(q,.9,.97)),fl=Math.min(.6,(1-PD/w)*.94),a=(az+yaw)*D2R,e=el*D2R,fv=side?T13:Math.tan(18*D2R),d=away(PT,[0,2.8,0],az+yaw,el,fv*w/h*(side?fl:.9),fv*(side?.74:.5))*k;
    tgt.set(x,y,z);A.set(x+Math.sin(a)*Math.cos(e)*d,Math.max(.8,y+Math.sin(e)*d),z+Math.cos(a)*Math.cos(e)*d);let fov=2*Math.atan(fv)/D2R,ox=side?-Math.max(.12*w,PD+fl*w/2-w/2):0,oy=side?0:(-.03+.1*ed)*h;
    if(H>0){const m=io(H),c=E,s=Math.sin(yaw*D2R),n=Math.cos(yaw*D2R);B.set(c.pos[0]*n+c.pos[2]*s,c.pos[1],c.pos[2]*n-c.pos[0]*s);A.lerp(B,m);tgt.lerp(B.set(...c.tgt),m);fov=lerp(fov,c.fov,m);ox=lerp(ox,c.ox,m);oy=lerp(oy,c.oy,m)}
    camera.position.copy(A);camera.fov=fov;camera.aspect=w/h;camera.setViewOffset(w,h,ox,oy,w,h);camera.updateProjectionMatrix();camera.lookAt(tgt)};
  const draw=(q,Hh)=>{S=mix(q,Hh);look(O,S);const b=Hh>=1?1:q;H.update(b,Hh>0?lerp(q,O.l,io(Hh)):O.l);place(q,Hh);
    W.set(O,P,{aut:.3,on:b>.86?1:0,R:21,top:15,bot:-14,pv:b>.8});
    if(q!==p||Hh!==hr||hw)r.shadowMap.needsUpdate=true;p=q;hr=Hh;r.render(scene,camera);onFrame&&onFrame(q,api)};
  /* качество снижается само: плотность → трава → тени; обратно не поднимаем, чтобы картинка не прыгала */
  const quality=dt=>{if(dt>200)return;acc+=dt;if(++cnt<45)return;const ms=acc/cnt;acc=cnt=0;if(ms<24||performance.now()<cool||lvl>4)return;cool=performance.now()+2500;lvl++;
    if(lvl<3){dpr=Math.max(1,dpr*.75);r.setPixelRatio(dpr);r.setSize(w,h,false)}else if(lvl===3)H.thin();else{W.sun.shadow.mapSize.setScalar(768);if(W.sun.shadow.map){W.sun.shadow.map.dispose();W.sun.shadow.map=null}}p=-1};
  const tick=t=>{raf=0;if(!live||dead||lost||!w)return;const dt=last?t-last:16;last=t;const k=1-Math.exp(-Math.min(dt,60)/95);
    let q=p<0?goal:lerp(p,goal,k),n=hr<0?gh:lerp(hr,gh,k);if(Math.abs(goal-q)<.00008)q=goal;if(Math.abs(gh-n)<.0004)n=gh;const y0=yaw;yaw=lerp(yaw,yawGoal,k);if(Math.abs(yaw-yawGoal)<.02)yaw=yawGoal;
    let sm=false;if(hg&&Math.abs(goal-hp)>.012)hg=0;if(hw!==hg||(hg&&hu!==hv)){sm=true;hw=lerp(hw,hg,k*.8);if(Math.abs(hw-hg)<.004)hw=hg;hu=lerp(hu,hv,k);if(Math.abs(hu-hv)<.0015)hu=hv}
    draw(q,n);if(q!==goal||n!==gh||yaw!==yawGoal||yaw!==y0||sm){quality(dt);kick()}else{last=0;acc=cnt=0}};
  const kick=()=>{if(!boot&&!raf&&live&&!dead&&!lost)raf=requestAnimationFrame(tick)};
  const vis=()=>{last=0;if(!document.hidden)kick()};document.addEventListener('visibilitychange',vis);
  const onL=e=>{e.preventDefault();lost=true;onLost&&onLost()};canvas.addEventListener('webglcontextlost',onL);
  const ro=new ResizeObserver(resize);
  /* горизонтальный жест крутит дом, вертикальный листает страницу (touch-action: pan-y) */
  let dx=null,base=0;const dn=e=>{if(e.button)return;dx=e.clientX;base=yawGoal},mv=e=>{if(dx===null)return;const d=e.clientX-dx;if(Math.abs(d)<4)return;yawGoal=clamp(base-d*.35,-75,75);kick()},up=()=>{dx=null};
  canvas.addEventListener('pointerdown',dn);addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  const api={canvas,camera,get p(){return p},get hero(){return hr},get level(){return lvl},/* высота солнца и утро или вечер: страница выбирает по ним набор цветов */get light(){return S},info:()=>({calls:r.info.render.calls,tris:r.info.render.triangles,geo:r.info.memory.geometries,tex:r.info.memory.textures,dpr,lvl}),
    /* q — стройка 0…1, n — первый экран: 1 готовый дом на закате, 0 сценарий */
    set(q,n=0){q=clamp(q);if(Math.abs(q-goal)>.012||n!==gh)yawGoal=0;goal=q;gh=n;kick()},
    /* солнце рукой, 0…1; вернёт сценарий прокрутка */sun(u){if(!hg&&!hw)hu=u;hv=u;hg=1;hp=goal;kick()},
    snap(q,n=0,y=0){goal=clamp(q);gh=n;yaw=yawGoal=y;draw(goal,n)},
    live(on){if(on===live)return;live=on;last=0;if(on)kick()},
    marks(){return H.marks.map(m=>{v.copy(m).project(camera);return[(v.x+1)/2*w,(1-v.y)/2*h]})},
    dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',vis);removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);H.dispose();W.dispose();r.dispose();canvas.removeEventListener('webglcontextlost',onL);const x=r.getContext().getExtension('WEBGL_lose_context');x&&x.loseContext();canvas.remove()}};
  resize();camera.position.set(0,5,30);
  /* шейдеры собираем по одному материалу, затем первый кадр по частям: сначала тени и крупное */
  H.update(1);const seen=new Set,ms=[];scene.traverse(o=>{if(o.material&&!seen.has(o.material)){seen.add(o.material);ms.push(o)}});
  for(const o of ms){if(!alive()||lost)break;try{await r.compileAsync(o,camera,scene)}catch(e){}await rest()}
  if(!alive()||lost){api.dispose();return null}
  Object.assign(canvas.style,{position:'absolute',inset:0,width:'100%',height:'100%'});boot=false;box.appendChild(canvas);ro.observe(box);draw(goal,gh);return api;
}
/* части для прогулки и разрезов, которые грузятся отдельными файлами */export{$}from'share:walk';
