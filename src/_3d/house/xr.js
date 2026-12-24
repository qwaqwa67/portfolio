/* Свой дом через камеру на Android: WebXR. Отдельный файл assets/3d-house-xr.<хэш>.js, грузится, только если браузер это умеет. M — модель из ar.js */
import{WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,ShadowMaterial,PlaneGeometry,RingGeometry,MeshBasicMaterial,HemisphereLight,DirectionalLight,Texture,RepeatWrapping,SRGBColorSpace,PCFShadowMap,Vector3,Matrix4,Color}from'three';
/* вызывать прямо из нажатия: разрешение на камеру браузер даёт только тогда. root — слой с кнопками поверх камеры */
export async function show(M,L,p,{root,on=()=>{},end=()=>{}}){
  const S=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root}});
  const r=new WebGLRenderer({antialias:true,alpha:true}),trash=[],keep=x=>(trash.push(x),x);let src=null,put=false,yaw=0,over=false;
  const stop=()=>{if(over)return;over=true;r.setAnimationLoop(null);src?.cancel?.();trash.forEach(x=>x.dispose());r.dispose();r.forceContextLoss();root.removeEventListener('touchmove',mv);root.removeEventListener('touchstart',dn);end()};
  /* два пальца не нужны: один палец поворачивает дом */
  let x0=0;const dn=e=>{x0=e.touches[0].clientX},mv=e=>{const x=e.touches[0].clientX;if(put){yaw+=(x-x0)*.008;home.rotation.y=yaw}x0=x},home=new Group;
  S.addEventListener('end',stop);
  try{
    r.xr.enabled=true;r.xr.setReferenceSpaceType('local');r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;r.setPixelRatio(1);const scene=new Scene,cam=new PerspectiveCamera(60,1,.01,200),in1=new Group;scene.add(home);home.add(in1);home.visible=false;in1.scale.setScalar(p.s);in1.position.set(p.x*p.s,p.y*p.s,p.z*p.s);
    for(const b of L){const g=keep(new BufferGeometry);g.setAttribute('position',new Float32BufferAttribute(b.p,3));g.setAttribute('normal',new Float32BufferAttribute(b.n,3));if(b.t)g.setAttribute('uv',new Float32BufferAttribute(b.t,2));g.setIndex(b.i);
      const m=keep(new MeshStandardMaterial({color:b.m.color||'#fff',roughness:b.m.rough,metalness:b.name==='glass'?.2:0}));
      if(b.m.file){const u=URL.createObjectURL(new Blob([b.m.file])),im=new Image;im.src=u;await im.decode();URL.revokeObjectURL(u);const t=keep(new Texture(im));t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;m.map=t}
      const q=new Mesh(g,m);q.castShadow=q.receiveShadow=true;in1.add(q)}
    const R=Math.hypot(M.hi[0]-M.lo[0],M.hi[1],M.hi[2]-M.lo[2])/2*p.s,sun=new DirectionalLight('#fff',2.6),c=sun.shadow.camera;sun.position.set(R*1.1,R*2.2,R*1.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(c,{left:-R*1.3,right:R*1.3,top:R*1.3,bottom:-R*1.3,near:R*.1,far:R*6});sun.shadow.normalBias=R*.0015;home.add(sun,sun.target);scene.add(new HemisphereLight('#fff','#b8ad9c',1.7));
    if(!p.y)sun.target.position.set(0,0,-R);
    const gr=new Mesh(keep(new PlaneGeometry(R*6,R*6).rotateX(-Math.PI/2)),keep(new ShadowMaterial({opacity:.3})));gr.receiveShadow=true;home.add(gr);
    const k=p.s<1?.09:.35,ring=new Mesh(keep(new RingGeometry(k*.82,k,40).rotateX(-Math.PI/2)),keep(new MeshBasicMaterial({color:'#c9431a'})));ring.matrixAutoUpdate=false;ring.visible=false;scene.add(ring);
    await r.xr.setSession(S);if(over)return null;const view=await S.requestReferenceSpace('viewer');src=await S.requestHitTestSource({space:view});
    const v=new Vector3,w=new Vector3,m=new Matrix4;let seen=false;
    const set=()=>{if(put||!ring.visible)return;v.setFromMatrixPosition(ring.matrix);w.setFromMatrixPosition(r.xr.getCamera().matrixWorld);home.position.copy(v);home.rotation.y=yaw=Math.atan2(w.x-v.x,w.z-v.z);home.visible=put=true;ring.visible=false;on('put')};
    S.addEventListener('select',set);root.addEventListener('touchstart',dn,{passive:true});root.addEventListener('touchmove',mv,{passive:true});
    r.setAnimationLoop((t,f)=>{if(f&&!put&&src){const h=f.getHitTestResults(src)[0],q=h&&h.getPose(r.xr.getReferenceSpace());ring.visible=!!q;if(q){ring.matrix.fromArray(q.transform.matrix);if(!seen){seen=true;on('floor')}}}r.render(scene,cam)});
    on('look');return{stop:()=>S.end().catch(()=>{}),again(){put=false;home.visible=false;on('floor')},get put(){return put},home}
  }catch(e){S.end().catch(()=>{});stop();throw e}}
