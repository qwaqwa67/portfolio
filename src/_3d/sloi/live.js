/* Живое 3D для сцен, где форма меняется (мебель, тормоз, домино, кубик): Three.js и свой свет.
   Пока что-то движется, пять ламп дают обычные тени. Как только всё замерло, каждый кадр лампы чуть сдвигаются и кадры складываются:
   за полсекунды тени становятся мягкими, как на студийном снимке. Фон прозрачный, тень ложится прямо на страницу. */
import{WebGLRenderer,Scene,PerspectiveCamera,OrthographicCamera,DirectionalLight,WebGLRenderTarget,HalfFloatType,LinearSRGBColorSpace,NoToneMapping,PCFShadowMap,Mesh,PlaneGeometry,ShaderMaterial,
  CustomBlending,NoBlending,AddEquation,ConstantAlphaFactor,OneMinusConstantAlphaFactor,Vector2,Vector3,Color,MeshStandardMaterial,MeshLambertMaterial,MeshDepthMaterial,RGBADepthPacking,PMREMGenerator,
  BoxGeometry,MeshBasicMaterial,BackSide,ShaderChunk,InstancedMesh,BufferGeometry,Float32BufferAttribute,InstancedBufferAttribute,TextureLoader,RepeatWrapping,SRGBColorSpace,NoColorSpace,Matrix4,Quaternion}from'three';
import{watch,grade,loop,clamp,mix,calm,noGpu}from'../house/str/lib.js';
export*from'../house/str/lib.js';
export{Vector2,Vector3,Color,Matrix4,Quaternion,Mesh};
const FS='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}';
/* дать странице вздохнуть между тяжёлыми кусками сборки */
export const rest=async()=>{await new Promise(r=>setTimeout(r));await(window.HOLD?.()||0)};
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
/* тени в движении: широкое мягкое пятно вместо пяти резких контуров. Точек больше только там, где пятно широкое.
   Глубина каждой точки поправлена на наклон самой поверхности, иначе широкое пятно оставляет на ней грязь */
{const k='shadowmap_pars_fragment',s=ShaderChunk[k],a=s.indexOf('float shadow = 1.0;'),b=s.indexOf('vec2 radius = shadowRadius'),c=s.indexOf(') * 0.2;',b);if(a>0&&b>a&&c>b&&!s.includes('zS'))ShaderChunk[k]=s.slice(0,a)+`vec3 sX=dFdx(shadowCoord.xyz),sY=dFdy(shadowCoord.xyz);float dT=sX.x*sY.y-sX.y*sY.x;vec2 zS=abs(dT)>1e-12?clamp(vec2(sX.z*sY.y-sX.y*sY.z,sX.x*sY.z-sX.z*sY.x)/dT,-2.5,2.5):vec2(0.);
`+s.slice(a,b)+`vec2 radius=shadowRadius*texelSize;float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2;int nT=shadowRadius>9.?14:shadowRadius>4.5?9:5;float zB=shadowRadius>4.5?length(radius)*.12:0.;shadow=0.;for(int i=0;i<nT;i++){vec2 o=vogelDiskSample(i,nT,phi)*radius;shadow+=texture(shadowMap,vec3(shadowCoord.xy+o,shadowCoord.z+dot(o,zS)-zB));}shadow/=float(nT);`+s.slice(c+8)}
/* без рассеянного света от окружения: его дают лампы с тенями, окружение остаётся только в отражениях */
const noAmb=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>','#ifdef USE_ENVMAP\nfloat occ=mix(clamp(dot(reflectedLight.directDiffuse,vec3(.333))/max(dot(BRDF_Lambert(material.diffuseColor),vec3(.333))*2.2,1e-3),.22,1.),1.,metalnessFactor);radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*occ;\n#endif')};
/* материал: краска, металл, резина, стекло */
export const pbr=(o={})=>{const{patch,...p}=o,m=new MeshStandardMaterial({roughness:.6,metalness:0,...p});m.onBeforeCompile=s=>{noAmb(s);patch&&patch(s)};m.customProgramCacheKey=()=>'p'+(patch?patch.toString().length+patch.toString().slice(0,60):'');return m};
export const tex=(u,{wrap=true,srgb=true,ani=4}={})=>new Promise((ok,no)=>new TextureLoader().load(u,t=>{if(wrap)t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=srgb?SRGBColorSpace:NoColorSpace;t.anisotropy=ani;ok(t)},0,no));
/* камера трогается и останавливается мягко: C[k] идёт к to, скорость хранится в V. w — насколько быстро */
export const glide=(C,V,k,to,w,d,e=.0008)=>{let s=V[k]||0;if(Math.abs(to-C[k])<e&&Math.abs(s)<e*w){V[k]=0;C[k]=to;return false}const n=Math.ceil(d/.01),q=d/n;for(let i=0;i<n;i++){s+=((to-C[k])*w*w-2*w*s)*q;C[k]+=s*q}V[k]=s;return true};
/* студия вокруг предмета: светлые панели, которые видно в металле и лаке */
export const studioEnv=(R,panels,amb=.35)=>{const s=new Scene,g=new BoxGeometry(1,1,1);const w=new Mesh(g,new MeshBasicMaterial({color:new Color(amb,amb,amb),side:BackSide}));w.scale.set(12,8,12);s.add(w);
  for(const[x,y,z,a,b,c,v]of panels){const m=new Mesh(g,new MeshBasicMaterial({color:new Color(v,v,v*.97)}));m.position.set(x,y,z);m.scale.set(a,b,c);s.add(m)}const P=new PMREMGenerator(R),t=P.fromScene(s,.03).texture;P.dispose();s.traverse(m=>m.material&&m.material.dispose());g.dispose();return t};

export const live=(el,cv,o={})=>{
  const small=matchMedia('(pointer:coarse)').matches,q0=window.__q||{}/* проверки: быстрее */,N=q0.n||o.frames||44,L4=o.dome||4,max=q0.px||o.max||(small?1.3e6:1.9e6);
  let R;try{R=new WebGLRenderer({canvas:cv,alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'})}catch(e){throw Error('webgl2')}if(noGpu(R.getContext())){R.dispose();throw Error('webgl2: без видеокарты')}
  R.outputColorSpace=LinearSRGBColorSpace;R.toneMapping=NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=PCFShadowMap;R.setClearColor(0,0);R.autoClear=true;R.info.autoReset=false;
  const scene=new Scene,cam=new PerspectiveCamera(o.fov||28,1,.05,60),S={R,scene,cam,w:0,h:0,k:1,n:0,dead:false,small,lost:0};
  scene.environment=studioEnv(R,o.panels||[[0,3.9,0,5,.1,4,5],[-5.9,1.4,1,.1,4,5,3.2],[5.9,1.2,2,.1,3,3,1.6],[0,1.2,5.9,6,2.2,.1,1.2]],o.amb);scene.environmentIntensity=o.env??1;
  /* лампы: одна главная с круглым пятном и купол из четырёх частей */
  const c=new Vector3(...(o.center||[0,0,0])),K={dir:[-.5,.9,.65],pow:1.6,soft:.16,color:'#fff3e2',...o.key},D={pow:1.05,axis:[0,.8,.55],color:['#ffffff','#f4f7ff','#fff6ea','#ffffff'],...o.sky};let rad=o.r||2;S.K=K;S.D=D;/* силу ламп можно менять на ходу */
  const mk=col=>{const l=new DirectionalLight(col,1),sh=l.shadow;l.castShadow=true;sh.mapSize.set(small?1024:1536,small?1024:1536);sh.radius=2.4;sh.bias=-.0006;scene.add(l,l.target);return l},key=mk(K.color),dome=Array.from({length:L4},(_,i)=>mk(D.color[i%D.color.length]));
  const size=()=>{for(const l of[key,...dome]){const s=l.shadow.camera;s.left=s.bottom=-rad;s.right=s.top=rad;s.near=.1;s.far=rad*4;s.updateProjectionMatrix();l.shadow.normalBias=rad*(o.nb||.0055)}};size();
  const ax=new Vector3(...D.axis).normalize(),ax1=new Vector3(0,1,0).cross(ax).lengthSq()<1e-4?new Vector3(1,0,0):new Vector3(0,1,0).cross(ax).normalize(),ax2=new Vector3().crossVectors(ax,ax1),kd=new Vector3(...K.dir).normalize(),k1=new Vector3(0,1,0).cross(kd).normalize(),k2=new Vector3().crossVectors(kd,k1),v=new Vector3;
  const put=(l,d)=>{l.target.position.copy(c);l.position.copy(c).addScaledVector(d,rad*2);l.updateMatrixWorld();l.target.updateMatrixWorld()};
  const soft=(n,a,b)=>mix(a,b,clamp(n/18));/* первые кадры складываются из мягких теней, дальше они уже не нужны */
  /* o.turn: тени купола обновляются по очереди, одна лампа за кадр. Деталей может быть вдвое больше, а греется телефон меньше. S.all просит обновить все сразу */
  let tc=0;S.all=true;
  const lamps=(n,draw)=>{const a=n?halton(n,2)*6.283:0,r=n?Math.sqrt(halton(n,3))*K.soft:0;put(key,v.copy(kd).addScaledVector(k1,Math.cos(a)*r).addScaledVector(k2,Math.sin(a)*r).normalize());key.intensity=K.pow;key.shadow.radius=n?soft(n,o.blur||6,2.4):o.blur||6;
    dome.forEach((l,i)=>{const sh=l.shadow;if(o.turn&&draw){sh.autoUpdate=false;const due=S.all||tc%L4===i;sh.radius=n?soft(n,(o.blur||6)*3.6,6):(o.blur||6)*3.6;if(!due)return;sh.needsUpdate=true}const j=o.turn&&n?1+(n-1>>2):n,u=n?halton(j+i*7,2):.5,w=n?halton(j+i*11,3)*.84:.42,f=(i+u)/L4*6.283+.6,s=Math.sqrt(w),z=Math.sqrt(1-w);put(l,v.copy(ax).multiplyScalar(z).addScaledVector(ax1,Math.cos(f)*s).addScaledVector(ax2,Math.sin(f)*s).normalize());l.intensity=D.pow*3.1416/(L4*Math.max(z,.3));if(!o.turn)sh.radius=n?soft(n,(o.blur||6)*3.6,4.4):(o.blur||6)*3.6});if(draw){tc++;S.all=false}};
  /* пол: видна только тень, краска страницы остаётся своей */
  S.floor=(w=20,{y=0,k=.62,color='#2a1c10',rot=true}={})=>{const m=new MeshLambertMaterial({color:'#fff',transparent:true,depthWrite:false});const u={l0:{value:1},sk:{value:k},sc:{value:new Color(color)}};S.fl=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform float l0,sk;uniform vec3 sc;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>','').replace('#include <opaque_fragment>','float sL=dot(outgoingLight,vec3(.333))/l0;float sa=clamp(1.-sL,0.,1.)*sk;gl_FragColor=vec4(sc*sa,sa);').replace('#include <premultiplied_alpha_fragment>','')};
    m.premultipliedAlpha=true;const f=new Mesh(new PlaneGeometry(w,w),m);if(rot)f.rotation.x=-Math.PI/2;f.position.y=y;f.receiveShadow=true;f.renderOrder=-1;scene.add(f);S.ground=f;return f};
  /* круг света на тёмном полу: к краям сходит в цвет страницы */
  S.pool=(color,{y=0,w=16,r=[2.1,3.75],rough=.46,nrm=null,rep=7,k=.5,sx=1,sy=1.06}={})=>{if(nrm)nrm.repeat.set(rep,rep);const m=pbr({color:S.tint(color,S.lit(0,1,0),3/* яркий пол должен совпасть со страницей */),roughness:rough,...(nrm?{normalMap:nrm}:{}),transparent:true,patch:s=>{s.uniforms.uR={value:new Vector2(r[1],r[0])};s.uniforms.uS={value:new Vector2(sx,sy)};s.vertexShader='varying vec2 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position.xy;');s.fragmentShader='uniform vec2 uR,uS;varying vec2 vR;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=smoothstep(uR.x,uR.y,length(vR*uS));\n#include <opaque_fragment>')}});if(nrm)m.normalScale.set(k,k);const f=new Mesh(new PlaneGeometry(w,w),m);f.rotation.x=-Math.PI/2;f.position.y=y;f.receiveShadow=true;f.renderOrder=-1;scene.add(f);return f};
  const lum=()=>{if(!S.fl)return;/* сколько света приходит на открытый пол */let s=0;for(const l of[key,...dome]){v.copy(l.position).sub(l.target.position).normalize();const q=S.ground.rotation.x?v.y:v.z;s+=Math.max(0,q)*l.intensity*(l.color.r+l.color.g+l.color.b)/3}S.fl.l0.value=s/3.1416};
  /* накопление кадров и вывод */
  const quad=new Mesh(new PlaneGeometry(2,2)),qs=new Scene,qc=new OrthographicCamera;quad.frustumCulled=false;qs.add(quad);let cur,acc,old=null,fd=0,ft=0,fl=280,got=0;
  const add=new ShaderMaterial({uniforms:{t:{value:null}},vertexShader:FS,fragmentShader:'varying vec2 q;uniform sampler2D t;void main(){gl_FragColor=min(texture2D(t,q),vec4(24.));}',depthTest:false,depthWrite:false,blending:CustomBlending,blendEquation:AddEquation,blendSrc:ConstantAlphaFactor,blendDst:OneMinusConstantAlphaFactor,blendSrcAlpha:ConstantAlphaFactor,blendDstAlpha:OneMinusConstantAlphaFactor});
  const end=new ShaderMaterial({uniforms:{t:{value:null},ex:{value:o.ex||1},sat:{value:o.sat??1.04},o:{value:null},fk:{value:0}},vertexShader:FS,fragmentShader:`varying vec2 q;uniform sampler2D t,o;uniform float ex,sat,fk;float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec3 film(vec3 x){x=max(x,0.);float l=dot(x,vec3(.2126,.7152,.0722));x=mix(x,vec3(l),smoothstep(1.2,9.,l)*.5);x=max(mix(vec3(l),x,sat),0.);x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}
void main(){vec4 c=texture2D(t,q);if(fk>0.)c=mix(c,texture2D(o,q),fk);float a=clamp(c.a,0.,1.);if(a<.0015){gl_FragColor=vec4(0.);return;}vec3 s=film(c.rgb/a*ex)+(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(clamp(s,0.,1.)*a,a);}`,depthTest:false,depthWrite:false,blending:NoBlending,transparent:true});
  /* сколько света получает открытая плоскость и какая краска нужна, чтобы на экране вышел ровно этот цвет */
  S.lit=(x,y,z)=>{lamps(0);const nn=new Vector3(x,y,z).normalize();let s=0;for(const l of[key,...dome])s+=Math.max(0,v.copy(l.position).sub(l.target.position).normalize().dot(nn))*l.intensity;return s/3.1416*(o.ex||1)};
  S.tint=(hex,lit=1,cap=.94)=>{const f=k=>{const y=Math.min(.93,(parseInt(hex.slice(k,k+2),16)/255)**2.2),a=2.51-2.43*y,b=.03-.59*y,c=-.14*y;return Math.min(cap,(-b+Math.sqrt(b*b-4*a*c))/(2*a)/lit)};return new Color(f(1),f(3),f(5))};
  S.look=(k,v)=>{end.uniforms[k].value=v};
  const pass=(m,t)=>{quad.material=m;m.uniforms.t.value=cur.texture;R.setRenderTarget(t);R.autoClear=false;R.render(qs,qc);R.autoClear=true};
  S.render=moving=>{if(S.dead||!cur)return;R.info.reset();/* первый кадр покоя — тот же свет, что в движении: на остановке ничего не мигает */const n=moving?0:S.n;if(!n&&got>6&&!(fd>0)&&!window.__frz)S.fade(170);/* покой → движение: мягкие тени не пропадают за один кадр */got=n+1;lamps(n,1);lum();if(!moving&&n){const j=n%64+1;cam.setViewOffset(cur.width,cur.height,halton(j,2)-.5,halton(j,3)-.5,cur.width,cur.height)}else cam.clearViewOffset();
    R.setRenderTarget(cur);R.render(scene,cam);cam.clearViewOffset();const a=n?Math.min(.2,1.2/(n+1)):1;add.blendAlpha=a;pass(add,acc);if(fd>0){const t=performance.now();fd=Math.max(0,fd-Math.min(50,t-ft)/fl);ft=t}end.uniforms.fk.value=fd>0?fd*fd*(3-2*fd):0;end.uniforms.o.value=fd>0?old.texture:null;end.uniforms.t.value=acc.texture;quad.material=end;R.setRenderTarget(null);R.render(qs,qc);S.n=moving?0:n+1;S.seen=true};
  /* резкая перемена (другая начинка, другой рисунок): прежняя картинка мягко уходит в новую. Звать до перемены */
  S.fade=(ms=280)=>{if(S.dead||!S.seen||calm()||window.__frz)return;if(!old)old=new WebGLRenderTarget(cur.width,cur.height,{type:HalfFloatType,depthBuffer:false});else if(old.width!==cur.width||old.height!==cur.height)old.setSize(cur.width,cur.height);[acc,old]=[old,acc];fd=1;fl=ms;ft=performance.now();S.n=0};
  S.fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||S.dead)return;const k=Math.min(devicePixelRatio||1,2,Math.sqrt(max/(w*h)))*grade();if(w===S.w&&h===S.h&&k===S.k&&cur)return;const re=w!==S.w||h!==S.h;S.w=w;S.h=h;S.k=k;if(re)fd=got=0;const a=Math.round(w*k),b=Math.round(h*k);R.setPixelRatio(1);R.setSize(a,b,false);
    if(!cur){cur=new WebGLRenderTarget(a,b,{type:HalfFloatType,samples:4});acc=new WebGLRenderTarget(a,b,{type:HalfFloatType,depthBuffer:false})}else{cur.setSize(a,b);acc.setSize(a,b)}cam.aspect=w/h;cam.updateProjectionMatrix();S.n=0;re&&S.size&&S.size();if(S.seen)S.render(true);/* без пустого кадра, когда поменялся размер или чёткость */S.go&&S.go()};
  /* tick(d) двигает сцену и говорит, есть ли движение */
  S.run=tick=>{const still=calm();let q0=0;S.tk=tick;S.go=loop(el,d=>{if(S.dead||window.__frz/* снимок в проверках */)return false;const m=tick(d);if(m&&!still){S.render(true);return true}if(m)S.n=0;if(!S.n)q0=performance.now();S.render(false);if(still)while(S.n<Math.min(N,20))S.render(false);/* слабая видеокарта: тени уже мягкие, дальше греть телефон незачем */return(S.n<N&&(S.n<14||window.__q||performance.now()-q0<2600)||fd>0)&&2});const kick=S.go;S.kick=()=>{S.n=0;kick()};S.go=S.kick;return S.kick};
  S.view=(r,x,y,z)=>{rad=r;c.set(x,y,z);size()};
  /* снимок: дождаться чистых теней */
  S.settle=(n=N)=>{S.n=0;fd=got=0;while(S.n<n)S.render(false)};
  S.shot=(w=640,bg)=>{S.settle();const q=document.createElement('canvas');q.width=w;q.height=Math.round(w*S.h/S.w);const x=q.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,q.width,q.height)}x.drawImage(cv,0,0,q.width,q.height);return q};
  /* точка сцены → точка на экране */
  S.px=(x,y,z)=>{v.set(x,y,z).project(cam);return[(v.x*.5+.5)*S.w,(.5-v.y*.5)*S.h]};
  const ro=new ResizeObserver(()=>S.fit()),un=watch(S);ro.observe(cv);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();S.stop();el.classList.remove('live');el.classList.add('flat')});
  S.stop=()=>{if(S.dead)return;S.dead=true;S.go&&S.go.stop&&S.go.stop();ro.disconnect();un();R.dispose()};
  S.ready=async()=>{S.fit();await(window.HOLD?.()||0);await R.compileAsync(scene,cam)};/* размер известен сразу: иначе первый расчёт камеры делит ноль на ноль и сцена пустая */S.fit();if(!S.w){S.w=innerWidth;S.h=Math.round(innerHeight*.6)}return S};

/* Плиты: любое число прямоугольных деталей одним вызовом. У каждой свой размер, фаска, цвет, шероховатость и направление волокон */
export const slabs=(n,{map=null,scale=1,patch}={})=>{
  const sg=[],nr=[],ix=[],F=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]],id=(f,a,b)=>f*4+(a>0?1:0)+(b>0?2:0),VI={};
  F.forEach(([ax,s],f)=>{const u=(ax+1)%3,w=(ax+2)%3;for(const b of[-1,1])for(const a of[-1,1]){const p=[0,0,0];p[ax]=s;p[u]=a;p[w]=b;VI[p.join()+'|'+ax]=sg.length/3;sg.push(...p);const q=[0,0,0];q[ax]=s;nr.push(...q)}const i=f*4;s>0?ix.push(i,i+1,i+3,i,i+3,i+2):ix.push(i,i+3,i+1,i,i+2,i+3)});
  const at=(p,ax)=>VI[p.join()+'|'+ax],tri=(a,b,c)=>{/* наружу */const P=k=>new Vector3(sg[k*3]*.9+nr[k*3]*.1,sg[k*3+1]*.9+nr[k*3+1]*.1,sg[k*3+2]*.9+nr[k*3+2]*.1),A=P(a),B=P(b),C=P(c),N=B.clone().sub(A).cross(C.clone().sub(A));N.dot(A.add(B).add(C))>=0?ix.push(a,b,c):ix.push(a,c,b)};
  for(let e=0;e<3;e++){const u=(e+1)%3,w=(e+2)%3;for(const s of[-1,1])for(const t of[-1,1]){const p=[0,0,0],q=[0,0,0];p[u]=q[u]=s;p[w]=q[w]=t;p[e]=-1;q[e]=1;const a=at(p,u),b=at(q,u),c=at(q,w),d=at(p,w);tri(a,b,c);tri(a,c,d)}}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])tri(at([x,y,z],0),at([x,y,z],1),at([x,y,z],2));
  const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(sg,3));g.setAttribute('normal',new Float32BufferAttribute(nr,3));g.setIndex(ix);
  const A=(k,d)=>{const a=new InstancedBufferAttribute(new Float32Array(n*k).fill(d),k);return a},half=A(3,.1),mt=A(4,0),gr=A(4,0);g.setAttribute('aH',half);g.setAttribute('aM',mt);/* фаска, шероховатость, металл, доля волокон */g.setAttribute('aG',gr);/* ось волокон, сдвиг рисунка, номер рисунка */
  const VP='attribute vec3 aH;attribute vec4 aM,aG;varying vec2 vU;varying vec4 vM;varying float vE,vK;\n',BP='vec3 bS=position;vec3 transformed=bS*(aH-aM.x)+normal*aM.x;vM=aM;vK=aG.w;{vec3 l=bS*aH,an=abs(normal);int g=int(aG.x+.5);float al=g==0?l.x:g==1?l.y:l.z;vec2 cr=g==0?l.yz:g==1?l.xz:l.xy;vec2 cn=g==0?an.yz:g==1?an.xz:an.xy;float ed=g==0?an.x:g==1?an.y:an.z;vE=ed;vU=vec2(al,cn.x>.5?cr.y:cr.x)*wS+aG.yz;}';
  const m=pbr({color:'#fff',patch:s=>{s.uniforms.wT={value:map};s.uniforms.wS={value:scale};s.vertexShader='uniform float wS;'+VP+s.vertexShader.replace('#include <begin_vertex>',BP);s.fragmentShader='uniform sampler2D wT;varying vec2 vU;varying vec4 vM;varying float vE,vK;\n'+s.fragmentShader.replace('#include <map_fragment>',map?'{vec3 w=texture2D(wT,vU).rgb;float k=vK<.5?w.r:vK<1.5?w.g:w.b;diffuseColor.rgb*=mix(1.,k*2.,vM.w*(1.-.8*vE));}':'').replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.z;');patch&&patch(s)}});
  const dm=new MeshDepthMaterial({depthPacking:RGBADepthPacking});dm.onBeforeCompile=s=>{s.vertexShader='uniform float wS;'+VP+s.vertexShader.replace('#include <begin_vertex>',BP);s.uniforms.wS={value:1};if(!/attribute vec3 normal/.test(s.vertexShader))s.vertexShader=s.vertexShader};
  const M=new InstancedMesh(g,m,n);M.customDepthMaterial=dm;M.castShadow=M.receiveShadow=true;M.frustumCulled=false;M.count=0;const c=new Color,mx=new Matrix4,one=new Vector3(1,1,1);
  return{mesh:M,/* место, поворот, половины размеров */set(i,p,q,h){mx.compose(p,q,one);M.setMatrixAt(i,mx);half.setXYZ(i,h.x,h.y,h.z)},paint(i,{color='#fff',rough=.6,metal=0,wood=0,bevel=.0012,grain=1,u=0,v=0,kind=0}){M.setColorAt(i,c.set(color));mt.setXYZW(i,bevel,rough,metal,wood);gr.setXYZW(i,grain,u,v,kind)},
    done(k,all){M.count=k;M.instanceMatrix.needsUpdate=half.needsUpdate=true;if(all){M.instanceColor.needsUpdate=mt.needsUpdate=gr.needsUpdate=true}}}};
/* ось волокон, поворот из трёх столбцов */
export const basis=(q,x,y,z)=>q.setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
