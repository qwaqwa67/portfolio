/* Воздух: небо, дымка и свет от неба. Одни и те же формулы рисуют купол, красят дымку, отражаются в окнах и освещают дом,
   поэтому на горизонте нет границы, а стекло показывает ровно то небо, которое видно над крышей */
import{Color,Vector3,Vector4,Mesh,SphereGeometry,ShaderMaterial,BackSide,HemisphereLight,CustomBlending,OneFactor,ZeroFactor}from'three';
import{clamp,lerp}from'./util.js';
import{D2R}from'./env.js';
export const AIR={uZen:{value:new Color},uHor:{value:new Color},uGlo:{value:new Color},uBak:{value:new Color},uRg:{value:.33},uSd:{value:new Vector3(0,.2,1)},uGk:{value:0},uCl:{value:0},uNit:{value:0},uLit:{value:new Color},uAmb:{value:new Color},uSnow:{value:0},uAut:{value:1},uLw:{value:new Vector4(0,0,10,10)},uPv:{value:1},uHz:{value:.0038},uFar:{value:0}};
/* мягкий край у листвы и травы: прозрачность уходит в сглаживание, а сам холст остаётся непрозрачным, иначе вокруг листьев светлая кайма */
export const soft={alphaToCoverage:true,blending:CustomBlending,blendSrc:OneFactor,blendDst:ZeroFactor,blendSrcAlpha:ZeroFactor,blendDstAlpha:OneFactor};
export const NOISE=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}`;
/* air — сколько дымки на расстоянии m. Когда камера отходит дальше 90 м (большой дом на узком экране), лишние метры не считаются: участок остаётся чистым */
export const SKY=`uniform vec3 uZen,uHor,uGlo,uBak,uSd;uniform float uRg,uGk,uCl,uNit,uHz,uFar;
vec3 skyB(vec3 d){float e=max(d.y,0.),t=smoothstep(-.02,uRg,e),b=dot(normalize(d.xz+1e-5),normalize(uSd.xz+1e-5)),s=max(b,0.);vec3 c=mix(mix(sqrt(uHor),sqrt(uBak),smoothstep(.75,-.45,b)),sqrt(uZen),t);c*=c;return mix(c,uGlo,uGk*s*s*exp(-e*13.));}
float air(float m){m=max(0.,m-max(0.,length(cameraPosition.xz)-90.));return 1.-exp(-pow(m*uHz,1.8)-uFar*pow(m*.0048,4.));}`;
/* небо целиком: полосы облаков днём и редкие звёзды ночью */
const FULL=`vec3 skyF(vec3 d){vec3 c=skyB(d);float e=d.y;if(e>.01){vec2 p=d.xz/(e+.16);float n=vn(p*vec2(.55,2.1)+4.)*.6+vn(p*vec2(1.3,5.2)+9.)*.3+vn(p*vec2(3.,11.))*.1;c=mix(c,mix(mix(uHor,uZen,mix(.86,.3,uCl)),vec3(1.),.3*uCl),smoothstep(.52,.86,n)*smoothstep(.015,.16,e)*(1.-smoothstep(.5,.9,e))*.5*uCl);
if(uNit>.02){vec2 q=d.xz/(e+.35)*70.,g=floor(q);float r=h21(g+17.);c+=vec3(.75,.82,.9)*uNit*step(.955,r)*smoothstep(.09,0.,length(fract(q)-.5-(vec2(h21(g),h21(g+5.))-.5)*.7))*(r-.95)*16.*smoothstep(.05,.3,e);}}return c;}`;
export const pars=NOISE+SKY;
/* купол едет за камерой, поэтому до него нельзя дойти */
export const dome=()=>{const m=new ShaderMaterial({uniforms:AIR,side:BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader:pars+FULL+`varying vec3 vD;void main(){gl_FragColor=vec4(skyF(normalize(vD)),1.);
#include <colorspace_fragment>
gl_FragColor.rgb+=(h21(gl_FragCoord.xy)-.5)/140.;}`}),o=new Mesh(new SphereGeometry(10,48,32),m);o.frustumCulled=false;o.renderOrder=-10;o.matrixAutoUpdate=false;return{mesh:o,dispose(){o.geometry.dispose();m.dispose()}}};
/* материал, который знает свою точку в мире и тает в дымке. head — свои функции, col — код цвета, vert — код вершины */
export const airy=(m,{head='',col='',vert='',vh='',key='air',uni={}}={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,AIR,uni);
  s.vertexShader='varying vec3 vWp;\n'+vh+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert).replace('#include <project_vertex>',`#include <project_vertex>
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWp=(modelMatrix*wq).xyz;`);
  s.fragmentShader='varying vec3 vWp;\n'+pars+head+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+col).replace('#include <tonemapping_fragment>',`#include <tonemapping_fragment>
vec3 vq=vWp-cameraPosition;float vl=length(vq);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyB(normalize(vec3(vq.x,vl*.035,vq.z))),air(vl));`)};m.customProgramCacheKey=()=>key;return m};
/* трава и листва: их много, и они перекрывают друг друга, поэтому свет, лампы и дымку считаем в вершинах, а в точке остаётся одна проба тени */
const LIGHT=`uniform vec3 ambientLightColor;
#if NUM_DIR_LIGHTS > 0
struct DirectionalLight{vec3 direction;vec3 color;};uniform DirectionalLight directionalLights[NUM_DIR_LIGHTS];
#endif
#if NUM_POINT_LIGHTS > 0
struct PointLight{vec3 position;vec3 color;float distance;float decay;};uniform PointLight pointLights[NUM_POINT_LIGHTS];
vec3 lampQ(PointLight l,vec3 p,vec3 n){vec3 v=l.position-p;float d=length(v),k=1./max(pow(d,l.decay),.01);if(l.distance>0.)k*=pow2(saturate(1.-pow4(d/l.distance)));return l.color*k*saturate(dot(n,v/max(d,1e-4)));}
#endif
#if NUM_HEMI_LIGHTS > 0
struct HemisphereLight{vec3 direction;vec3 skyColor;vec3 groundColor;};uniform HemisphereLight hemisphereLights[NUM_HEMI_LIGHTS];
#endif
`;
export const quick=m=>{const old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);const put=(k,a,b)=>{if(!s[k].includes(a))throw Error('quick: '+a);s[k]=s[k].replace(a,b)};
  put('vertexShader','void main() {',LIGHT+SKY+'varying vec3 qI,qS;varying vec4 qF;\nvoid main() {');
  put('vertexShader','#include <fog_vertex>',`#include <fog_vertex>
vec3 qn=normalize(transformedNormal);qI=ambientLightColor;qS=vec3(0.);
#if NUM_HEMI_LIGHTS > 0
#pragma unroll_loop_start
for(int i=0;i<NUM_HEMI_LIGHTS;i++){qI+=mix(hemisphereLights[i].groundColor,hemisphereLights[i].skyColor,.5*dot(qn,hemisphereLights[i].direction)+.5);}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHTS > 0
#pragma unroll_loop_start
for(int i=0;i<NUM_POINT_LIGHTS;i++){qI+=lampQ(pointLights[i],mvPosition.xyz,qn);}
#pragma unroll_loop_end
#endif
#if NUM_DIR_LIGHTS > 0
qS=directionalLights[0].color*saturate(dot(qn,directionalLights[0].direction));
#endif
vec3 fq=vWp-cameraPosition;float fl=length(fq);qF=vec4(skyB(normalize(vec3(fq.x,fl*.035,fq.z))),air(fl));`);
  put('fragmentShader','varying vec3 vWp;','varying vec3 vWp,qI,qS;varying vec4 qF;');
  put('fragmentShader','#include <lights_lambert_fragment>','');put('fragmentShader','#include <lights_fragment_maps>','');put('fragmentShader','#include <lights_fragment_end>','');
  put('fragmentShader','#include <lights_fragment_begin>',`float qk=1.;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
vec3 qc=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;qc.z+=directionalLightShadows[0].shadowBias;if(receiveShadow&&all(lessThan(abs(qc-.5),vec3(.5))))qk=mix(1.,texture(directionalShadowMap[0],qc),directionalLightShadows[0].shadowIntensity);
#endif
reflectedLight.directDiffuse=diffuseColor.rgb*(qI+qS*qk)*RECIPROCAL_PI;`);
  s.fragmentShader=s.fragmentShader.replace(/vec3 vq=vWp-cameraPosition;[^\n]*/,'gl_FragColor.rgb=mix(gl_FragColor.rgb,qF.rgb,qF.a);')};return m};
/* ----- свет неба: то же небо, сложенное в два полусферических источника (сверху вниз и от солнца к тени). Это первые четыре сферические гармоники ----- */
const DIR=[],N=160;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963;DIR.push([Math.cos(a)*r,y,Math.sin(a)*r])}
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},g=new Color;
export const probe=()=>{const U=new HemisphereLight('#fff','#fff',1),V=new HemisphereLight('#fff','#fff',1);V.visible=true;return{L:[U,V],
  /* k — общая сила. Земля отдаёт вверх часть света неба и солнца, снег — намного больше */
  set(o,k,snow){const sx=AIR.uSd.value.x,sz=AIR.uSd.value.z,sl=Math.hypot(sx,sz)||1,gk=AIR.uGk.value,up=Math.sin(o.el*D2R)*o.i/Math.PI,c0=[0,0,0],cy=[0,0,0],ch=[0,0,0];
    const zr=o.zen,hr=o.hor;g.copy(hr).lerp(zr,.45).multiplyScalar(o.a);const G=[.115,.135,.075].map((v,i)=>lerp(v,.72,snow)*([g.r,g.g,g.b][i]+[o.sc.r,o.sc.g,o.sc.b][i]*up)*1.15);
    for(const[x,y,z]of DIR){let q;const e=(x*sx+z*sz)/sl;if(y<0)q=G;else{const t=ss(-.02,AIR.uRg.value,y),h=Math.hypot(x,z)||1,s=Math.max(0,e/h),bk=1-ss(-.45,.75,e/h),w=gk*s*s*Math.exp(-y*13),m=k=>{const a=lerp(lerp(Math.sqrt(hr[k]),Math.sqrt(o.bak[k]),bk),Math.sqrt(zr[k]),t);return lerp(a*a,o.glo[k],w)*o.a};q=[m('r'),m('g'),m('b')]}
      const f=4*Math.PI/N;for(let i=0;i<3;i++){c0[i]+=q[i]*f*.282095;cy[i]+=q[i]*f*.488603*y;ch[i]+=q[i]*f*.488603*e}}
    /* тени чуть спокойнее неба: иначе бетон и газон в тени синие */const D=q=>{const m=q[0]*.3+q[1]*.55+q[2]*.15;for(let i=0;i<3;i++)q[i]=lerp(q[i],m,.45)};D(c0);D(cy);D(ch);
    const E=(s,a,b,m)=>s.setRGB(...[0,1,2].map(i=>a*c0[i]*.886227+m*b[i]*1.023328));U.position.set(0,1,0);E(U.color,1,cy,1);E(U.groundColor,1,cy,-1);V.position.set(sx/sl,0,sz/sl);E(V.color,0,ch,1);E(V.groundColor,0,ch,-1);
    U.intensity=V.intensity=k;AIR.uAmb.value.setRGB(c0[0]*.282095*k,c0[1]*.282095*k,c0[2]*.282095*k)}}};
/* небо и дымка под нынешний свет */
export const air=(o,snow,aut)=>{const e=o.sel*D2R,a=o.saz*D2R;AIR.uZen.value.copy(o.zen);AIR.uHor.value.copy(o.hor);AIR.uGlo.value.copy(o.glo);AIR.uBak.value.copy(o.bak);AIR.uRg.value=lerp(lerp(.2,.17,o.night),.38,o.day);/* днём воздух прозрачный, в дымке тает только то, что за лесом */AIR.uHz.value=lerp(.0033,.0021,o.day);AIR.uFar.value=o.day*.65;AIR.uSd.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
  AIR.uGk.value=lerp(.85,.35,o.day)*(1-o.night*.85);AIR.uCl.value=o.day*.9+.25*(1-o.day)*(1-o.night);AIR.uNit.value=o.night;AIR.uSnow.value=snow;AIR.uAut.value=aut*(1-snow);AIR.uLit.value.copy(o.sc).multiplyScalar(o.i/Math.PI)};
