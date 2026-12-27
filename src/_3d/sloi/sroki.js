/* Юристы, «домино сроков»: кольцо костяшек, каждая — день (или месяц) срока. Прошедшие лежат, оставшиеся стоят, последняя — конец срока.
   Наклон каждой костяшки считается по касанию со следующей, поэтому волна точная в любой момент и идёт в обе стороны */
import{live,pbr,tex,Vector3,Matrix4,Mesh,Color,clamp,mix,calm}from'./live.js';
import{InstancedMesh,PlaneGeometry,CanvasTexture,InstancedBufferAttribute,SRGBColorSpace,TorusGeometry}from'three';
import{RoundedBoxGeometry}from'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const R=2.55,GAP=.62,A0=-Math.PI/2+.36,COLS=8,ROWS=5;
export async function start(el,o){
  const cv=el.querySelector('canvas'),still=calm(),S=live(el,cv,{fov:22,r:3.5,center:[0,.2,0],ex:1.05,env:.75,key:{dir:[-.75,.8,-.35],pow:2.6,soft:.13,color:'#ffe2b8'},sky:{pow:.5,axis:[0,1,.25],color:['#f4f3ff','#e9ecff','#ffffff','#fff8ec']},panels:[[-3,3.9,-1,3,.1,2.4,6],[5.9,1.6,1,.1,2.4,3,1.1],[-5.9,1,2,.1,2,2,.7]],amb:.12});
  S.pool('#263154',{nrm:await tex(o.url+'kozha.jpg',{srgb:false})});
  const ivory=pbr({color:'#fff',roughness:.34}),wax=pbr({color:S.tint('#a63a30',S.lit(-.3,.5,.8)),roughness:.3}),brass=pbr({color:'#d9b06a',roughness:.24,metalness:1});
  const line=new Mesh(new TorusGeometry(R,.012,6,160,Math.PI*2-GAP/R),brass);line.rotation.x=-Math.PI/2;line.rotation.z=A0+GAP/R/2;line.position.y=.004;line.receiveShadow=true;S.scene.add(line);
  let n=0,p=0,t=0,h=0,w=0,st=null,face=null,red=null,plate=null,seal=null,W=0,to=0,vel=0,f0=0,ang=[],th=0,tab=[];
  /* наклон костяшки, которая опирается на соседку с наклоном f */
  const lean=f=>{const px=t/2,qx=p+t/2,bx=qx-t*Math.cos(f)+h*Math.sin(f),by=t*Math.sin(f)+h*Math.cos(f),dx=bx-px;if(Math.hypot(dx,by)<=h)return Math.atan2(dx,by);let a=0,b=Math.PI/2;const cx=qx-t*Math.cos(f),cy=t*Math.sin(f);for(let i=0;i<22;i++){const m=(a+b)/2,x=px+h*Math.sin(m)-cx,y=h*Math.cos(m)-cy;x*Math.cos(f)-y*Math.sin(f)<0?a=m:b=m}return a};
  const M=new Matrix4,Q=new Matrix4,V=new Vector3;
  const spot=i=>{const a=A0-(GAP/2+(i+.5)*p)/R;return[Math.cos(a)*R,-Math.sin(a)*R,a]};
  /* рамка костяшки: x — вдоль хода, y — вверх, z — наружу */
  const mat=(i,th,sh=0)=>{const[x,z,a]=spot(i),tx=Math.sin(a),tz=Math.cos(a);M.makeBasis(V.set(tx,0,tz).clone(),new Vector3(0,1,0),new Vector3(-tz,0,tx));M.setPosition(x+tx*sh,0,z+tz*sh);if(th){Q.makeTranslation(t/2,0,0);M.multiply(Q);Q.makeRotationZ(-th);M.multiply(Q);Q.makeTranslation(-t/2,0,0);M.multiply(Q)}return M};
  const make=c=>{for(const m of[st,face,red,plate,seal])if(m){S.scene.remove(m);m.geometry.dispose()}n=c.n;const len=2*Math.PI*R-GAP;p=len/(n+1);t=clamp(p*.27,.1,.17);h=clamp(p*2.3,.92,1.28);const wd=h*.56;
    const g=new RoundedBoxGeometry(t,h,wd,3,t*.2);g.translate(0,h/2,0);st=new InstancedMesh(g,ivory,n);st.castShadow=st.receiveShadow=true;st.frustumCulled=false;const lt=S.lit(-.2,.35,.9);for(let i=0;i<n;i++){const k=((i*37)%11)/11;st.setColorAt(i,S.tint(k>.6?'#f3eee1':k>.3?'#eee7d6':'#f7f3e9',lt))}
    /* цифры: гравировка с чернилами */
    const K=128,cn=document.createElement('canvas');cn.width=COLS*K;cn.height=ROWS*K;const x=cn.getContext('2d');x.fillStyle='#141a2e';x.textAlign='center';x.textBaseline='middle';x.font='600 74px Spectral,Georgia,serif';for(let i=0;i<n;i++){const cx=(i%COLS+.5)*K,cy=((i/COLS|0)+.5)*K;x.fillText(String(i+1),cx,cy);x.fillRect(cx-22,cy+42,44,3)}
    const tx=new CanvasTexture(cn);tx.colorSpace=SRGBColorSpace;tx.anisotropy=8;const pg=new PlaneGeometry(wd*.86,wd*.86);pg.rotateY(Math.PI/2);pg.translate(t/2+.0015,h*.6,0);const id=new Float32Array(n).map((_,i)=>i);pg.setAttribute('aI',new InstancedBufferAttribute(id,1));
    face=new InstancedMesh(pg,pbr({map:tx,transparent:true,roughness:.5,depthWrite:false,patch:s=>{s.vertexShader='attribute float aI;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>\nvMapUv=(uv+vec2(mod(aI,${COLS}.),${ROWS-1}.-floor(aI/${COLS}.)))/vec2(${COLS}.,${ROWS}.);`)}}),n);face.receiveShadow=true;face.frustumCulled=false;
    const rg=new RoundedBoxGeometry(t*1.7,h*1.22,wd*1.22,4,t*.3);rg.translate(0,h*.61,0);red=new Mesh(rg,wax);red.castShadow=red.receiveShadow=true;red.matrixAutoUpdate=false;
    const sc=document.createElement('canvas');sc.width=sc.height=256;const y=sc.getContext('2d');y.fillStyle='#ecd2a0';y.textAlign='center';y.textBaseline='middle';y.font='600 190px Spectral,Georgia,serif';y.fillText('§',128,132);const stx=new CanvasTexture(sc);stx.colorSpace=SRGBColorSpace;stx.anisotropy=8;const sg=new PlaneGeometry(wd,wd);sg.rotateY(Math.PI/2);sg.translate(t*.85+.002,h*.66,0);seal=new Mesh(sg,pbr({map:stx,transparent:true,roughness:.35,metalness:.4,depthWrite:false}));seal.matrixAutoUpdate=false;
    const bg=new RoundedBoxGeometry(.03,h*1.3,wd*1.24,2,.012);bg.translate(0,h*.65,0);plate=new Mesh(bg,brass);plate.castShadow=true;plate.matrixAutoUpdate=false;
    S.scene.add(st,face,red,seal,plate);f0=lean(0)};
  const pose=()=>{const e=clamp(W,0,n+1),i0=Math.floor(e),u=e-i0,all=e>=n+.999;ang.length=n+1;ang.fill(0);if(i0<=n){const top=i0===n?Math.PI/2:f0;ang[i0]=top*Math.pow(u,i0===n?2.2:1.7)}if(all)ang[n]=Math.PI/2;
    for(let i=Math.min(i0,n)-1;i>=0;i--){ang[i]=lean(ang[i+1])}
    for(let i=0;i<n;i++){const m=mat(i,ang[i]);st.setMatrixAt(i,m);face.setMatrixAt(i,m)}st.instanceMatrix.needsUpdate=face.instanceMatrix.needsUpdate=true;red.matrix.copy(mat(n,ang[n]));red.matrixWorldNeedsUpdate=true;seal.matrix.copy(red.matrix);seal.matrixWorldNeedsUpdate=true;
    /* «сегодня»: латунная пластина держит следующую костяшку */const k=clamp(i0,0,n),on=!all&&k<=n;plate.visible=on;if(on){plate.matrix.copy(mat(k,0,-t/2-.02-(k===n?t*.35:0)));plate.matrixWorldNeedsUpdate=true}};
  const C={sway:0,to:0};
  const place=()=>{const A=S.w/S.h,small=S.w<560,el0=small?.72:.66,f=S.cam.fov*Math.PI/360,half=Math.max((R+.85)/A,(R*Math.sin(el0)+h*.85)*1.1),d=half/Math.tan(f)+1.1,a=C.sway;S.cam.position.set(Math.sin(a)*Math.cos(el0)*d,Math.sin(el0)*d+.3,Math.cos(a)*Math.cos(el0)*d);S.cam.lookAt(0,.3,0);S.cam.updateMatrixWorld()};
  const nw=el.querySelector('.now'),fn=el.querySelector('.fin'),lab=(e,x,y,z,k,dy=0)=>{const q=S.px(x,y,z);e.style.transform=`translate(${q[0].toFixed(1)}px,${(q[1]+dy).toFixed(1)}px) translate(-50%,${(k*100).toFixed(1)}%)`;return q};
  const labels=()=>{const[a,b]=spot(n),f=lab(fn,a*1.05,-.14,b*1.12,0),k=clamp(Math.floor(W),0,n),[x,z]=spot(k-.5),v=clamp((z/R-.25)/.4),g=v*v*(3-2*v),q=S.px(x*(1+.16*g),mix(h*1.42,-.14,g),z*(1+.16*g)),/* «Сегодня» не ложится на дату и не выходит за сцену: ниже начинается заголовок */H=28,ty=q[1]+(g-1)*H,cl=Math.abs(q[0]-f[0])<108&&Math.abs(ty-f[1])<H+4,ny=Math.min(cl?f[1]+H+5:ty,S.h+12-H);lab(nw,x*(1+.16*g),mix(h*1.42,-.14,g),z*(1+.16*g),g-1,ny-ty);el.classList.toggle('late',W>=n+.99)};
  const tick=d=>{let mv=false;const e=to-W;if(Math.abs(e)>.002){const v=still?1e6:clamp(4+Math.abs(e)*2.2,6,o.speed||19);W+=clamp(e,-v*d,v*d);mv=true}else W=to;const s=C.to-C.sway;if(Math.abs(s)>.0006){C.sway+=s*Math.min(1,5*d);mv=true}pose();place();labels();mv&&o.step&&o.step(W);return mv};
  make(o.state);const go=S.run(tick);
  /* палец по кольцу: ближайшая костяшка — столько времени прошло */
  const ray=new Vector3,pick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;ray.set(x,y,.5).unproject(S.cam).sub(S.cam.position).normalize();const k=(h*.4-S.cam.position.y)/ray.y,px=S.cam.position.x+ray.x*k,pz=S.cam.position.z+ray.z*k,rr=Math.hypot(px,pz);let a=A0-Math.atan2(-pz,px);while(a<0)a+=Math.PI*2;return{r:rr,i:clamp(Math.round((a*R-GAP/2)/p),0,n)}};
  let dn=null,lk=-1;cv.addEventListener('pointerdown',e=>{if(e.button)return;const q=pick(e);if(Math.abs(q.r-R)>.95)return;dn={id:e.pointerId,x:e.clientX,y:e.clientY,on:e.pointerType==='mouse'};lk=-1;if(dn.on){cv.setPointerCapture(e.pointerId);lk=q.i;o.pick(q.i)}});
  cv.addEventListener('pointermove',e=>{if(!dn||e.pointerId!==dn.id){if(e.pointerType==='mouse'){const q=pick(e);cv.style.cursor=Math.abs(q.r-R)<.95?'pointer':'';const r=cv.getBoundingClientRect();if(!still){C.to=((e.clientX-r.left)/r.width-.5)*-.16;go()}}return}if(!dn.on){const dx=Math.abs(e.clientX-dn.x),dy=Math.abs(e.clientY-dn.y);if(dx<7||dx<dy)return;dn.on=true;cv.setPointerCapture(e.pointerId)}const q=pick(e);if(q.i!==lk){lk=q.i;o.pick(q.i)}});
  const up=e=>{if(!dn||e.pointerId!==dn.id)return;if(!dn.on&&e.type==='pointerup'&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<8)o.pick(pick(e).i);dn=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const api={S,/* сколько костяшек прошло из n */set(s,fast){if(s.n!==n){S.fade();make(s);W=Math.min(W,s.k)*0;S.R.compile(S.scene,S.cam)}const k=s.k>n?n+1:clamp(s.k,0,n);if(k===to&&!fast&&W===to)return;to=k;if(fast)W=to;go()},end(){W=to;C.sway=C.to;for(let i=0;i<3;i++)tick(.1);S.settle()},shot:S.shot,stop:S.stop};
  S.size=place;await S.ready();tick(0);S.render(true);el.classList.add('live');go();return api}
