/* Сцена «стройка по прокрутке»: камера, свет, качество и связь с интерфейсом. window.House3D.story(canvasBox,opts) */
import{WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,PointLight,PCFShadowMap,NoToneMapping,Vector3}from'three';
import{plan,DEF}from'./plan.js';
import{buildHouse}from'./house.js';
import{curve,clamp,lerp,io,seg}from'./util.js';
import{look,lookInit,story as sc,hand,K}from'./env.js';
import{sky}from'./sky.js';
export{studio}from'./studio.js';
import{rooms as lit}from'./lit.js';
/* комнаты дома списком: для текста рядом с 3D */
export const rooms=c=>plan(c).rooms.map(({fl,n,s})=>({fl,n,s}));
/* сколько солнца в каждой комнате дома c в моменты sun=[{el,az}] */
export const sunny=(c,sun)=>lit(plan(c),(c.face??5)*45,sun);
const D2R=Math.PI/180;
/* ключи камеры: [прогресс, азимут°, высота°, расстояние, цель x,y,z]; азимут 0 — на фасад, + к правой стене */
const CAM=[[0,-24,11.5,52,.9,1.4,0],[.1,-29,15,31,0,-.1,0],[.135,-27,28,25,-.7,-.3,.6],[.21,-24,31,24.5,-.7,-.1,.5],[.262,-24,24,28,0,1.4,0],[.34,18,24,32,0,2.9,0],[.41,50,22,35,0,4,0],[.5,38,32,34,0,4.4,0],[.555,44,25,33,0,4.2,0],
  [.6,24,9,14.5,5.6,1.7,2.3],[.655,20,9,14.5,5.6,1.7,2.3],[.715,42,12,32,0,3.7,0],[.82,30,12,34,.2,3.7,.4],[.9,20,9.5,35,.2,3.8,.4],[1,14,8.5,35.5,.2,3.9,.4]];
const cam=[1,2,3,4,5,6].map(i=>curve(CAM.map(k=>[k[0],k[i]])));
export async function story(box,{small=false,onFrame,onLost,stacked,shot=false,progress=0,alive=()=>true}={}){
  /* работа кусками: не дольше ~8 мс подряд, потом кадр странице. shot — без пауз */let t0=performance.now();const rest=async()=>{if(shot||performance.now()-t0<8)return;await new Promise(f=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();requestAnimationFrame(()=>setTimeout(f,0))};c.port2.postMessage(0)});t0=performance.now()};
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  const r=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.toneMapping=NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;r.shadowMap.autoUpdate=false;r.localClippingEnabled=true;r.debug.checkShaderErrors=false;
  const scene=new Scene,camera=new PerspectiveCamera(26,1,2,220),O=lookInit(),SB=sky(box);r.setClearColor(0,0);
  /* солнце рукой: hw — сколько от ручного света осталось, прокрутка возвращает сценарий */let hu=.6,hv=.6,hw=0,hg=0,hp=0,S=sc(0);const mix=q=>{const a=sc(q);if(!hw)return a;const b=hand(hu),k=io(hw);return{el:lerp(a.el,b.el,k),az:lerp(a.az,b.az,k),morn:k>.5?b.morn:a.morn}};
  const hemi=new HemisphereLight('#fff','#b8ad9c',1.6),sun=new DirectionalLight('#fff',2.6),lamp=new PointLight('#ffb163',0,11,1.6);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(small&&!shot?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;
  scene.add(hemi,sun,sun.target,lamp);
  const P=plan(DEF),G=buildHouse(P,{grass:small&&!shot?.5:1});let H;for(;;){const s=G.next();if(s.done){H=s.value;break}await rest()}scene.add(H.root);sun.target.position.set(0,1.5,.5);lamp.position.set(.5,2.3,P.W/2+1.9);
  let w=0,h=0,side=true,p=-1,goal=progress,yaw=0,yawGoal=0,raf=0,last=0,boot=true,live=true,dead=false,lost=false,dpr=shot?4:Math.min(devicePixelRatio||1,small?1.75:2),lvl=0,acc=0,cnt=0,cool=0;
  const tgt=new Vector3,v=new Vector3;
  const resize=()=>{w=box.clientWidth;h=box.clientHeight;if(!w||!h)return;side=stacked?!stacked():w>=1000&&w/h>1.25;r.setPixelRatio(dpr);r.setSize(w,h,false);p=-1;kick()};
  const place=q=>{let[az,el,di,x,y,z]=cam.map(c=>c(q)),a=(az+yaw)*D2R,e=el*D2R,A=side?16/9:1,k=Math.min(1,w/h/A),wide=Math.max(1,w/h/A),ed=io(seg(q,.9,.97)),dd=di*(side?1:1.06+.22*Math.max(0,1-Math.abs(q-.17)/.1)+.43*Math.max(0,1-q/.1)+.2*ed);y+=(side?1.5:3.4)*Math.max(0,1-q/.1);if(!side)y-=1.7*ed;/* внизу остаётся место для дуги солнца */
    tgt.set(x,y,z);camera.position.set(x+Math.sin(a)*Math.cos(e)*dd,Math.max(.7,y+Math.sin(e)*dd),z+Math.cos(a)*Math.cos(e)*dd);camera.lookAt(tgt);
    camera.aspect=w/h;camera.fov=2*Math.atan(Math.tan(13*D2R)/Math.min(wide,1.18))/D2R;camera.updateProjectionMatrix();
    if(side){camera.projectionMatrix.elements[8]=-.2/(k<1?k:Math.min(wide,1.18)===wide?1:wide/1.18);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
    return dd};
  const draw=q=>{S=mix(q);look(O,S);const ch=H.update(q,O.l);place(q);
    sun.color.copy(O.sc);hemi.color.copy(O.sk);hemi.groundColor.copy(O.gn);sun.intensity=O.i*K;hemi.intensity=O.h*K;lamp.intensity=seg(O.l,.9,.98)*2;const az0=cam[0](q)+yaw;SB.set(O,0,az0);
    const a=O.az*D2R,e=O.el*D2R,c=sun.shadow.camera,R=15;sun.position.set(Math.sin(a)*Math.cos(e)*40,1.5+Math.sin(e)*40,.5+Math.cos(a)*Math.cos(e)*40);
    if(c.right!==R){c.left=-R;c.right=R;c.top=12;c.bottom=-10;c.near=8;c.far=75;c.updateProjectionMatrix()}
    if(q!==p||hw)r.shadowMap.needsUpdate=true;p=q;r.render(scene,camera);onFrame&&onFrame(q,api)};
  /* качество снижается само: плотность → тени → трава; обратно не поднимаем, чтобы картинка не прыгала */
  const quality=dt=>{if(dt>200)return;acc+=dt;if(++cnt<45)return;const ms=acc/cnt;acc=cnt=0;if(ms<24||performance.now()<cool||lvl>4)return;cool=performance.now()+2500;lvl++;
    if(lvl<3){dpr=Math.max(1,dpr*.75);r.setPixelRatio(dpr);r.setSize(w,h,false)}else if(lvl===3){sun.shadow.mapSize.setScalar(768);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}else H.thin();p=-1};
  const tick=t=>{raf=0;if(!live||dead||lost||!w)return;const dt=last?t-last:16;last=t;const k=1-Math.exp(-Math.min(dt,60)/95);
    let q=p<0?goal:lerp(p,goal,k);if(Math.abs(goal-q)<.00008)q=goal;const y0=yaw;yaw=lerp(yaw,yawGoal,k);if(Math.abs(yaw-yawGoal)<.02)yaw=yawGoal;
    let sm=false;if(hg&&Math.abs(goal-hp)>.012)hg=0;if(hw!==hg||(hg&&hu!==hv)){sm=true;hw=lerp(hw,hg,k*.8);if(Math.abs(hw-hg)<.004)hw=hg;hu=lerp(hu,hv,k);if(Math.abs(hu-hv)<.0015)hu=hv}
    draw(q);if(q!==goal||yaw!==yawGoal||yaw!==y0||sm){quality(dt);kick()}else{last=0;acc=cnt=0}};
  const kick=()=>{if(!boot&&!raf&&live&&!dead&&!lost)raf=requestAnimationFrame(tick)};
  const vis=()=>{last=0;if(!document.hidden)kick()};document.addEventListener('visibilitychange',vis);
  const onL=e=>{e.preventDefault();lost=true;onLost&&onLost()};canvas.addEventListener('webglcontextlost',onL);
  const ro=new ResizeObserver(resize);
  /* горизонтальный жест крутит дом, вертикальный листает страницу (touch-action: pan-y) */
  let dx=null,base=0;const dn=e=>{if(e.button)return;dx=e.clientX;base=yawGoal},mv=e=>{if(dx===null)return;const d=e.clientX-dx;if(Math.abs(d)<4)return;yawGoal=clamp(base-d*.35,-75,75);kick()},up=()=>{dx=null};
  canvas.addEventListener('pointerdown',dn);addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  const api={canvas,get p(){return p},get level(){return lvl},/* высота солнца и утро или вечер: страница выбирает по ним набор цветов */get light(){return S},info:()=>({calls:r.info.render.calls,tris:r.info.render.triangles,geo:r.info.memory.geometries,tex:r.info.memory.textures,dpr,lvl}),
    set(q){q=clamp(q);if(Math.abs(q-goal)>.012)yawGoal=0;goal=q;kick()},
    /* солнце рукой, 0…1; вернёт сценарий прокрутка */sun(u){if(!hg&&!hw)hu=u;hv=u;hg=1;hp=goal;kick()},
    snap(q){goal=clamp(q);yaw=yawGoal=0;draw(goal)},
    live(on){if(on===live)return;live=on;last=0;if(on)kick()},
    marks(){return H.marks.map(m=>{v.copy(m).project(camera);return[(v.x+1)/2*w,(1-v.y)/2*h]})},
    dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',vis);removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);H.dispose();SB.dispose();sun.shadow.map&&sun.shadow.map.dispose();r.dispose();canvas.removeEventListener('webglcontextlost',onL);const x=r.getContext().getExtension('WEBGL_lose_context');x&&x.loseContext();canvas.remove()}};
  resize();camera.position.set(0,5,30);
  /* шейдеры собираем по одному материалу, затем первый кадр по частям: сначала тени и крупное */
  H.update(1);const seen=new Set,ms=[];scene.traverse(o=>{if(o.material&&!seen.has(o.material)){seen.add(o.material);ms.push(o)}});
  for(const o of ms){if(!alive()||lost)break;try{await r.compileAsync(o,camera,scene)}catch(e){}await rest()}
  if(!alive()||lost){api.dispose();return null}
  canvas.style.position='absolute';boot=false;box.appendChild(canvas);ro.observe(box);draw(goal);return api;
}
