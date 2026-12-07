/* Интерактивные 3D-телефоны для портфолио.
   Каждый слот [data-phone] получает свой canvas. Телефон вращается мышью или пальцем,
   клик по экрану открывает сайт (ссылка слота), клик по задней крышке разворачивает телефон экраном к вам.
   Если WebGL недоступен, остаётся плоский телефон-картинка из разметки. */
import * as THREE from './three.module.min.js';
import {RoomEnvironment} from './RoomEnvironment.js';

const slots=[...document.querySelectorAll('[data-phone]')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(pointer: coarse)').matches;

/* Настоящие цвета iPhone 17 Pro: анодированный алюминиевый корпус и матовое стекло на спине.
   Deep Blue почти чёрно-синий в тени и раскрывается глубоким синим на свету. */
const FIN={
  deepblue:{frame:0x4a5160,plate:0x474f5e,glass:0x3c4352,ring:0x363d4b,lens:0x0d1220,rim:0x9fb2d4,rough:.44,metal:.88,logo:0xf2f5fb},
  silver:{frame:0xdedfe1,plate:0xe4e5e7,glass:0xeeeeec,ring:0xcfd0d3,lens:0x101216,rim:0xffffff,rough:.4,metal:.55,logo:0xc9cacd}
};

function rr(w,h,r){
  const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0,false);
  s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2,false);
  s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI,false);
  s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5,false);
  return s;
}
function flat(shape,seg=40){
  const g=new THREE.ShapeGeometry(shape,seg);g.computeBoundingBox();
  const b=g.boundingBox,p=g.attributes.position,uv=g.attributes.uv,w=b.max.x-b.min.x,h=b.max.y-b.min.y;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-b.min.x)/w,(p.getY(i)-b.min.y)/h);
  uv.needsUpdate=true;return g;
}
function slab(shape,depth,bev,seg=6,curve=40){
  const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:seg,curveSegments:curve});
  g.center();return g;
}

/* лёгкая «зернистость» анодирования и матового стекла */
let grain=null;
function grainTex(){
  if(grain)return grain;
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256);
  for(let i=0;i<d.data.length;i+=4){const v=118+Math.random()*20|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
  x.putImageData(d,0,0);grain=new THREE.CanvasTexture(c);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(6,12);return grain;
}

function buildPhone(f,screenMat){
  const W=71.9,H=150,D=8.75,R=11.6,B=1.6;
  const fw=W-2*B,fh=H-2*B;
  const g=new THREE.Group();
  const gt=grainTex();
  const metal=new THREE.MeshPhysicalMaterial({color:f.frame,metalness:f.metal,roughness:f.rough,roughnessMap:gt,clearcoat:.25,clearcoatRoughness:.35,sheen:.35,sheenColor:new THREE.Color(f.rim),sheenRoughness:.5});
  const black=new THREE.MeshPhysicalMaterial({color:0x020203,metalness:0,roughness:.04,clearcoat:1,clearcoatRoughness:.02});
  const ink=new THREE.MeshStandardMaterial({color:0x07080a,roughness:.7});
  /* алюминиевый корпус-юнибоди */
  g.add(new THREE.Mesh(slab(rr(fw,fh,R-B),D-2*B,B,12,56),metal));
  /* антенные вставки в цвет корпуса, чуть темнее */
  const ant=new THREE.MeshStandardMaterial({color:new THREE.Color(f.frame).multiplyScalar(.55),roughness:.8,metalness:.1});
  for(const sx of[-1,1])for(const sy of[-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.4,.9,D*.56),ant);m.position.set(sx*(W/2-.1),sy*(H/2-19),0);g.add(m)}
  /* фронт: стекло, тонкая рамка, экран с бликом, Dynamic Island */
  const glass=new THREE.Mesh(flat(rr(fw-.1,fh-.1,R-B-.05)),black);glass.position.z=D/2+.02;g.add(glass);
  const bz=1.15,sw=fw-2*bz,sh=fh-2*bz;
  const screen=new THREE.Mesh(flat(rr(sw,sh,R-B-bz)),screenMat);screen.position.z=D/2+.05;screen.name='screen';g.add(screen);
  const isl=new THREE.Mesh(flat(rr(19.5,5.8,2.9),24),new THREE.MeshPhysicalMaterial({color:0x000000,roughness:.2,clearcoat:1}));isl.position.set(0,sh/2-5,D/2+.09);g.add(isl);
  const lensDot=new THREE.Mesh(new THREE.CircleGeometry(1.05,24),new THREE.MeshPhysicalMaterial({color:0x0b1020,roughness:0,clearcoat:1,iridescence:1,iridescenceIOR:1.8}));lensDot.position.set(6,sh/2-5,D/2+.1);g.add(lensDot);
  /* стеклянный слой поверх экрана: только отражения окружения */
  const cover=new THREE.Mesh(flat(rr(fw-.1,fh-.1,R-B-.05)),new THREE.MeshPhysicalMaterial({color:0x000000,metalness:0,roughness:.02,transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending,clearcoat:1}));
  cover.position.z=D/2+.14;cover.name='screen';cover.renderOrder=2;g.add(cover);
  /* спина */
  const bk=new THREE.Group();bk.rotation.y=Math.PI;bk.position.z=-D/2;g.add(bk);
  const backMetal=new THREE.Mesh(flat(rr(fw-.1,fh-.1,R-B-.05)),metal);backMetal.position.z=.01;backMetal.name='back';bk.add(backMetal);
  /* плато камер во всю ширину */
  const PH=38,pc=fh/2-PH/2-.2;
  const plateMat=new THREE.MeshPhysicalMaterial({color:f.plate,metalness:f.metal,roughness:f.rough-.04,roughnessMap:gt,clearcoat:.3,clearcoatRoughness:.3});
  const plate=new THREE.Mesh(slab(rr(fw-.6,PH,R-B-.4),.9,.9,8,48),plateMat);plate.position.set(0,pc,1.05);plate.name='back';bk.add(plate);
  /* матовая стеклянная вставка ниже плато */
  const gH=fh-PH-5.2,gW=fw-5.6;
  const glassMat=new THREE.MeshPhysicalMaterial({color:f.glass,metalness:.05,roughness:.62,clearcoat:.4,clearcoatRoughness:.55});
  const gp=new THREE.Mesh(flat(rr(gW,gH,R-B-2.6)),glassMat);gp.position.set(0,-fh/2+2.6+gH/2,.06);gp.name='back';bk.add(gp);
  const gEdge=new THREE.Mesh(flat(rr(gW+.5,gH+.5,R-B-2.4)),new THREE.MeshStandardMaterial({color:new THREE.Color(f.frame).multiplyScalar(.6),metalness:.6,roughness:.5}));gEdge.position.set(0,-fh/2+2.6+gH/2,.04);bk.add(gEdge);
  /* надпись «ква» на месте логотипа: полированный металл, как гравировка в стекле */
  const lc=document.createElement('canvas');lc.width=512;lc.height=256;const lx=lc.getContext('2d');
  lx.fillStyle='#000';lx.fillRect(0,0,512,256);lx.fillStyle='#fff';lx.textAlign='center';lx.textBaseline='middle';
  lx.font='600 150px "Inter Tight","Helvetica Neue",Arial,sans-serif';lx.fillText('ква',256,118);
  const lt=new THREE.CanvasTexture(lc);
  const logoMat=new THREE.MeshPhysicalMaterial({color:f.logo||0xe8e8ea,metalness:f===FIN.silver?1:.6,roughness:.18,emissive:f===FIN.silver?0:0x46526e,clearcoat:1,clearcoatRoughness:.05,alphaMap:lt,transparent:true,depthWrite:false});
  const logo=new THREE.Mesh(new THREE.PlaneGeometry(22,11),logoMat);logo.position.set(0,-fh/2+2.6+gH/2+2,.1);logo.name='back';bk.add(logo);
  if(document.fonts&&document.fonts.load)document.fonts.load('600 150px "Inter Tight"').then(()=>{lx.fillStyle='#000';lx.fillRect(0,0,512,256);lx.fillStyle='#fff';lx.fillText('ква',256,118);lt.needsUpdate=true}).catch(()=>{});
  /* камеры: треугольник из трёх модулей */
  const top=1.95;
  const ringMat=new THREE.MeshPhysicalMaterial({color:f.ring,metalness:1,roughness:.18,clearcoat:1,clearcoatRoughness:.08});
  const sapph=new THREE.MeshPhysicalMaterial({color:0x05070b,roughness:.04,clearcoat:1,clearcoatRoughness:0});
  const coat=new THREE.MeshPhysicalMaterial({color:f.lens,metalness:.4,roughness:0,clearcoat:1,iridescence:1,iridescenceIOR:1.6,iridescenceThicknessRange:[180,520]});
  const inner=new THREE.MeshStandardMaterial({color:0x1c1f26,metalness:.9,roughness:.25});
  const cyl=new THREE.CylinderGeometry(6.35,6.6,1.9,72);cyl.rotateX(Math.PI/2);
  const bevel=new THREE.TorusGeometry(6.2,.28,10,72);
  const lensPos=[[-fw/2+12.6,pc+7.7],[-fw/2+12.6,pc-7.7],[-fw/2+26,pc]];
  for(const[x,y]of lensPos){
    const ring=new THREE.Mesh(cyl,ringMat);ring.position.set(x,y,top+.95);bk.add(ring);
    const bv=new THREE.Mesh(bevel,ringMat);bv.position.set(x,y,top+1.9);bk.add(bv);
    const gl=new THREE.Mesh(new THREE.CircleGeometry(5.7,64),sapph);gl.position.set(x,y,top+1.91);bk.add(gl);
    const tor=new THREE.Mesh(new THREE.TorusGeometry(3.9,.32,10,64),inner);tor.position.set(x,y,top+1.93);bk.add(tor);
    const tor2=new THREE.Mesh(new THREE.TorusGeometry(2.9,.14,8,48),inner);tor2.position.set(x,y,top+1.94);bk.add(tor2);
    const le=new THREE.Mesh(new THREE.CircleGeometry(2.6,48),coat);le.position.set(x,y,top+1.95);bk.add(le);
    const pupil=new THREE.Mesh(new THREE.CircleGeometry(1.1,32),sapph);pupil.position.set(x,y,top+1.96);bk.add(pupil);
    const hl=new THREE.Mesh(new THREE.CircleGeometry(.55,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));hl.position.set(x-1.4,y+1.4,top+1.97);bk.add(hl);
  }
  const fx=fw/2-11.5;
  const flash=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),new THREE.MeshStandardMaterial({color:0xfff6e4,emissive:0x2a2416,roughness:.3}));flash.position.set(fx,pc+7,top+.07);bk.add(flash);
  const fring=new THREE.Mesh(new THREE.TorusGeometry(2.7,.18,8,40),ringMat);fring.position.set(fx,pc+7,top+.08);bk.add(fring);
  const lidar=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),sapph);lidar.position.set(fx,pc-7,top+.07);bk.add(lidar);
  const lring=new THREE.Mesh(new THREE.TorusGeometry(2.7,.18,8,40),ringMat);lring.position.set(fx,pc-7,top+.08);bk.add(lring);
  const mic=new THREE.Mesh(new THREE.CircleGeometry(.6,16),ink);mic.position.set(fx-7,pc,top+.07);bk.add(mic);
  /* кнопки: громкость, Action, питание, Camera Control (сапфир) */
  const btnGeo=(len)=>{const c=new THREE.CapsuleGeometry(1,len,6,16);c.scale(.5,1,1.05);return c};
  const camCtl=new THREE.MeshPhysicalMaterial({color:new THREE.Color(f.frame).multiplyScalar(.5),metalness:.3,roughness:.06,clearcoat:1});
  const btns=[[1,27,17,metal],[1,-21,14,camCtl],[-1,44,6.5,metal],[-1,29,10,metal],[-1,15,10,metal]];
  for(const[s,y,len,m]of btns){const b=new THREE.Mesh(btnGeo(len),m);b.position.set(s*(W/2-.02),y,0);g.add(b)}
  /* низ: USB-C и динамики */
  const port=new THREE.Mesh(new THREE.CapsuleGeometry(1.05,6.4,4,16),ink);port.rotation.z=Math.PI/2;port.scale.set(1,1,.9);port.position.set(0,-H/2+.25,0);g.add(port);
  const hole=new THREE.CylinderGeometry(.45,.45,.6,12);
  for(const sx of[-1,1])for(let i=0;i<5;i++){const h=new THREE.Mesh(hole,ink);h.position.set(sx*(9+i*2.1),-H/2+.12,0);g.add(h)}
  return g;
}

function setup(slot,i,pmremEnvCache){
  const f=FIN[slot.dataset.finish]||FIN.deepblue;
  const canvas=document.createElement('canvas');canvas.className='ph-gl';canvas.setAttribute('aria-hidden','true');
  slot.querySelectorAll('canvas.ph-gl').forEach(c=>c.remove());
  slot.appendChild(canvas);
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){canvas.remove();return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.5:1.75));
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();
  scene.environmentIntensity=.9;
  const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(80,140,180);scene.add(key);
  const rim=new THREE.DirectionalLight(f.rim,1.1);rim.position.set(-160,60,-140);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffffff,.5);fill.position.set(-120,-60,120);scene.add(fill);
  const cam=new THREE.PerspectiveCamera(26,1,10,3000);
  const screenMat=new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveIntensity:.97,roughness:.3,metalness:0});
  const phone=buildPhone(f,screenMat);scene.add(phone);
  const st={slot,renderer,scene,cam,phone,i,rotY:-.42+i*.05,rotX:.06,vY:0,drag:false,moved:0,px:0,py:0,idle:-1e9,flip:false,vis:false,ready:false,w:0,h:0};
  const fit=()=>{const r=slot.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(w===st.w&&h===st.h)return;st.w=w;st.h=h;renderer.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(THREE.MathUtils.degToRad(13));const d=Math.max(150*1.07/(2*t),71.9*1.5/(2*t*cam.aspect));cam.position.set(0,0,d);cam.near=d*.2;cam.far=d*3;cam.lookAt(0,0,0);cam.updateProjectionMatrix()};
  st.fit=fit;fit();
  new ResizeObserver(()=>{fit();st.dirty=true;kick()}).observe(slot);
  new THREE.TextureLoader().load(slot.dataset.screen,tex=>{
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const sA=(71.9-3.2-2.3)/(150-3.2-2.3),iA=tex.image.width/tex.image.height;
    if(iA<sA){tex.repeat.set(1,iA/sA);tex.offset.set(0,1-iA/sA)}else{tex.repeat.set(sA/iA,1);tex.offset.set((1-sA/iA)/2,0)}
    screenMat.emissiveMap=tex;screenMat.needsUpdate=true;st.ready=true;render(st,performance.now());slot.classList.add('gl');
  },undefined,()=>{st.ready=true;render(st,performance.now());slot.classList.add('gl')});
  /* жесты */
  canvas.addEventListener('pointerdown',e=>{st.drag=true;st.moved=0;st.px=e.clientX;st.py=e.clientY;st.vY=0;slot.classList.add('grab');try{canvas.setPointerCapture(e.pointerId)}catch(_){} });
  canvas.addEventListener('pointermove',e=>{if(!st.drag)return;const dx=e.clientX-st.px,dy=e.clientY-st.py;st.px=e.clientX;st.py=e.clientY;st.moved+=Math.abs(dx)+Math.abs(dy);st.rotY+=dx*.011;st.rotX=Math.max(-.55,Math.min(.55,st.rotX+dy*.006));st.vY=dx*.011;st.idle=performance.now();st.flip=false;kick()});
  const end=()=>{if(!st.drag)return;st.drag=false;st.idle=performance.now();slot.classList.remove('grab')};
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  slot.addEventListener('click',e=>{
    if(e.detail===0)return; /* клавиатура: обычный переход по ссылке */
    if(st.moved>6){e.preventDefault();st.moved=0;return}
    const r=canvas.getBoundingClientRect();
    const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),cam);
    const hit=ray.intersectObject(phone,true)[0];
    if(hit&&hit.object.name==='screen')return; /* клик по экрану: открываем сайт */
    e.preventDefault();
    if(hit){st.flip=true;st.idle=performance.now();kick()}
  });
  return st;
}

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function render(st,t){
  const {phone,renderer,scene,cam}=st;
  if(!st.drag){
    st.rotY+=st.vY;st.vY*=.92;
    const since=t-st.idle;
    if(st.flip){const d=wrap(0-st.rotY);st.rotY+=d*.12;st.rotX+=(.04-st.rotX)*.12;if(Math.abs(d)<.01)st.flip=false}
    else if(!reduce){const k=Math.max(0,Math.min(1,(since-1800)/2000));if(k>0){const tgt=-.38+Math.sin(t*.00042+st.i*1.7)*.42;st.rotY+=wrap(tgt-st.rotY)*.018*k;st.rotX+=(.05+Math.sin(t*.0006+st.i)*.05-st.rotX)*.02*k}}
  }
  phone.rotation.set(st.rotX,st.rotY,0);
  phone.position.y=reduce?0:Math.sin(t*.0011+st.i*1.3)*1.6;
  renderer.render(scene,cam);
}

let raf=0,list=[],last=0,slow=0,lite=false;
/* idle-анимация ~30 fps; если кадр рендерится дольше 40 мс (слабое устройство, программный WebGL), анимация только по жесту */
const active=st=>st.drag||st.flip||Math.abs(st.vY)>.0005;
const loop=t=>{raf=0;let any=false,need=false;const step=t-last>=31;
  for(const st of list){if(!(st.vis&&st.ready))continue;const a=active(st);if(lite&&!a&&!st.dirty)continue;any=true;need=true;
    if(a||st.dirty||step){const t0=performance.now();st.fit();render(st,t);st.dirty=false;const dt=performance.now()-t0;if(!lite){slow=dt>40?slow+1:Math.max(0,slow-1);if(slow>8)lite=true}}}
  if(step)last=t;
  if(any&&need&&!document.hidden)raf=requestAnimationFrame(loop)};
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
const idle=(fn,to)=>('requestIdleCallback' in window)?requestIdleCallback(fn,{timeout:to}):setTimeout(fn,60);

export function init(){
  const io=new IntersectionObserver(es=>{for(const e of es){const st=list.find(x=>x.slot===e.target);if(st){st.vis=e.isIntersecting;st.dirty=true}}kick()},{rootMargin:'120px'});
  let i=0;const next=()=>{if(i>=slots.length)return;try{const st=setup(slots[i],i);if(st){list.push(st);io.observe(st.slot)}}catch(e){console.warn(e)}i++;idle(next,600)};next();
  document.addEventListener('visibilitychange',kick);
  addEventListener('pointerdown',kick,{passive:true});
}
