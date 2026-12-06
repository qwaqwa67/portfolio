/* Интерактивные 3D-телефоны для портфолио.
   Каждый слот [data-phone] получает свой canvas. Телефон вращается мышью или пальцем,
   клик по экрану открывает сайт (ссылка слота), клик по задней крышке разворачивает телефон экраном к вам.
   Если WebGL недоступен, остаётся плоский телефон-картинка из разметки. */
import * as THREE from './three.module.min.js';
import {RoomEnvironment} from './RoomEnvironment.js';

const slots=[...document.querySelectorAll('[data-phone]')];
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(pointer: coarse)').matches;

const FIN={
  orange:{frame:0xd0561c,back:0xe06a2e,plate:0xd85e22,ring:0xb54813,rim:0xffb38a},
  graphite:{frame:0x2c2d32,back:0x3a3b41,plate:0x303136,ring:0x1f2024,rim:0x9fa6b8},
  silver:{frame:0xd2d0cb,back:0xe9e7e2,plate:0xdcdad5,ring:0xb9b7b1,rim:0xffffff},
  sand:{frame:0xb59c7c,back:0xcdbb9f,plate:0xbea586,ring:0x9c8466,rim:0xffe8c7}
};

function glOK(){try{const c=document.createElement('canvas');return!!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}}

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

function buildPhone(f,screenMat){
  const W=71.9,H=150,D=8.75,R=11.6,B=1.45;
  const fw=W-2*B,fh=H-2*B;
  const g=new THREE.Group();
  const metal=new THREE.MeshPhysicalMaterial({color:f.frame,metalness:1,roughness:.3,clearcoat:.5,clearcoatRoughness:.25});
  const black=new THREE.MeshPhysicalMaterial({color:0x050506,metalness:0,roughness:.05,clearcoat:1,clearcoatRoughness:.03});
  const ink=new THREE.MeshStandardMaterial({color:0x08080a,roughness:.6});
  /* корпус */
  g.add(new THREE.Mesh(slab(rr(fw,fh,R-B),D-2*B,B,10,48),metal));
  /* антенные линии */
  const ant=new THREE.MeshStandardMaterial({color:0x6b6b6b,roughness:.7,metalness:.2});
  for(const sx of[-1,1])for(const sy of[-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.5,1.1,D*.62),ant);m.position.set(sx*(W/2-.12),sy*(H/2-17),0);g.add(m)}
  /* фронт: стекло, экран, Dynamic Island */
  const glass=new THREE.Mesh(flat(rr(fw-.2,fh-.2,R-B-.1)),black);glass.position.z=D/2+.02;g.add(glass);
  const bz=1.3,sw=fw-2*bz,sh=fh-2*bz;
  const screen=new THREE.Mesh(flat(rr(sw,sh,R-B-bz)),screenMat);screen.position.z=D/2+.05;screen.name='screen';g.add(screen);
  const isl=new THREE.Mesh(flat(rr(20,6,3),24),new THREE.MeshPhysicalMaterial({color:0x000000,roughness:.15,clearcoat:1}));isl.position.set(0,sh/2-5.2,D/2+.09);g.add(isl);
  const lensDot=new THREE.Mesh(new THREE.CircleGeometry(1.15,24),new THREE.MeshPhysicalMaterial({color:0x0b1020,roughness:0,clearcoat:1,iridescence:1,iridescenceIOR:1.8}));lensDot.position.set(6.2,sh/2-5.2,D/2+.1);g.add(lensDot);
  /* спина */
  const bk=new THREE.Group();bk.rotation.y=Math.PI;bk.position.z=-D/2;g.add(bk);
  const backMat=new THREE.MeshPhysicalMaterial({color:f.back,metalness:.25,roughness:.55,clearcoat:.35,clearcoatRoughness:.5});
  const back=new THREE.Mesh(flat(rr(fw-.2,fh-.2,R-B-.1)),backMat);back.position.z=.02;back.name='back';bk.add(back);
  const PH=35,pc=fh/2-.8-PH/2;
  const plateMat=new THREE.MeshPhysicalMaterial({color:f.plate,metalness:1,roughness:.32,clearcoat:.6,clearcoatRoughness:.2});
  const plate=new THREE.Mesh(slab(rr(fw-1.4,PH,R-B-.6),1.1,.65,5,40),plateMat);plate.position.set(0,pc,1.1);plate.name='back';bk.add(plate);
  const top=2.3;
  const ringMat=new THREE.MeshPhysicalMaterial({color:f.ring,metalness:1,roughness:.22,clearcoat:1});
  const glassL=new THREE.MeshPhysicalMaterial({color:0x07080b,roughness:.08,clearcoat:1});
  const coat=new THREE.MeshPhysicalMaterial({color:0x0a1124,metalness:.3,roughness:0,clearcoat:1,iridescence:1,iridescenceIOR:1.7,iridescenceThicknessRange:[200,600]});
  const cyl=new THREE.CylinderGeometry(6,6.2,1.5,64);cyl.rotateX(Math.PI/2);
  const lensPos=[[-fw/2+13,pc+7.4],[-fw/2+13,pc-7.4],[-fw/2+26,pc]];
  for(const[x,y]of lensPos){
    const ring=new THREE.Mesh(cyl,ringMat);ring.position.set(x,y,top+.8);bk.add(ring);
    const gl=new THREE.Mesh(new THREE.CircleGeometry(5.1,48),glassL);gl.position.set(x,y,top+1.57);bk.add(gl);
    const tor=new THREE.Mesh(new THREE.TorusGeometry(3.3,.2,8,48),new THREE.MeshStandardMaterial({color:0x2a2c33,metalness:.8,roughness:.3}));tor.position.set(x,y,top+1.6);bk.add(tor);
    const le=new THREE.Mesh(new THREE.CircleGeometry(2.5,40),coat);le.position.set(x,y,top+1.62);bk.add(le);
    const hl=new THREE.Mesh(new THREE.CircleGeometry(.7,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));hl.position.set(x-1.1,y+1.1,top+1.64);bk.add(hl);
  }
  const flash=new THREE.Mesh(new THREE.CircleGeometry(2.5,32),new THREE.MeshStandardMaterial({color:0xfff3d6,emissive:0x3a2f18,roughness:.25}));flash.position.set(fw/2-11,pc+6.5,top+.08);bk.add(flash);
  const lidar=new THREE.Mesh(new THREE.CircleGeometry(2.5,32),glassL);lidar.position.set(fw/2-11,pc-6.5,top+.08);bk.add(lidar);
  const mic=new THREE.Mesh(new THREE.CircleGeometry(.75,16),ink);mic.position.set(fw/2-18,pc,top+.08);bk.add(mic);
  /* кнопки */
  const btnGeo=(len)=>{const c=new THREE.CapsuleGeometry(1,len,6,16);c.scale(.55,1,1.15);return c};
  const btns=[[1,26,18,metal],[1,-20,13,new THREE.MeshPhysicalMaterial({color:0x1b1c20,metalness:.4,roughness:.08,clearcoat:1})],[-1,44,6,metal],[-1,28,10,metal],[-1,14,10,metal]];
  for(const[s,y,len,m]of btns){const b=new THREE.Mesh(btnGeo(len),m);b.position.set(s*(W/2-.05),y,0);g.add(b)}
  /* низ: USB-C и динамики */
  const port=new THREE.Mesh(new THREE.CapsuleGeometry(1.05,6.4,4,16),ink);port.rotation.z=Math.PI/2;port.scale.set(1,1,.9);port.position.set(0,-H/2+.25,0);g.add(port);
  const hole=new THREE.CylinderGeometry(.5,.5,.6,12);
  for(const sx of[-1,1])for(let i=0;i<5;i++){const h=new THREE.Mesh(hole,ink);h.position.set(sx*(9+i*2.2),-H/2+.12,0);g.add(h)}
  return g;
}

function setup(slot,i,pmremEnvCache){
  const f=FIN[slot.dataset.finish]||FIN.graphite;
  const canvas=document.createElement('canvas');canvas.className='ph-gl';canvas.setAttribute('aria-hidden','true');
  slot.querySelectorAll('canvas.ph-gl').forEach(c=>c.remove());
  slot.appendChild(canvas);
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){canvas.remove();return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.6:2));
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
  const screenMat=new THREE.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveIntensity:1,roughness:.22,metalness:0});
  const phone=buildPhone(f,screenMat);scene.add(phone);
  const st={slot,renderer,scene,cam,phone,i,rotY:-.42+i*.05,rotX:.06,vY:0,drag:false,moved:0,px:0,py:0,idle:-1e9,flip:false,vis:false,ready:false,w:0,h:0};
  const fit=()=>{const r=slot.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(w===st.w&&h===st.h)return;st.w=w;st.h=h;renderer.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(THREE.MathUtils.degToRad(13));const d=Math.max(150*1.07/(2*t),71.9*1.5/(2*t*cam.aspect));cam.position.set(0,0,d);cam.near=d*.2;cam.far=d*3;cam.lookAt(0,0,0);cam.updateProjectionMatrix()};
  st.fit=fit;fit();
  new ResizeObserver(()=>{fit();st.dirty=true}).observe(slot);
  new THREE.TextureLoader().load(slot.dataset.screen,tex=>{
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
    const sA=(71.9-2.9-2.6)/(150-2.9-2.6),iA=tex.image.width/tex.image.height;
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

let raf=0,list=[];
const loop=t=>{raf=0;let any=false;for(const st of list){if(st.vis&&st.ready){st.fit();render(st,t);any=true}}if(any&&!document.hidden)raf=requestAnimationFrame(loop)};
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};

if(!slots.length){}else if(!glOK()){root.classList.add('no-gl')}else{
  try{
    list=slots.map((s,i)=>setup(s,i)).filter(Boolean);
    const io=new IntersectionObserver(es=>{for(const e of es){const st=list.find(x=>x.slot===e.target);if(st)st.vis=e.isIntersecting}kick()},{rootMargin:'120px'});
    list.forEach(st=>io.observe(st.slot));
    document.addEventListener('visibilitychange',kick);
    root.classList.add('gl-on');
  }catch(e){root.classList.add('no-gl');console.warn(e)}
}
