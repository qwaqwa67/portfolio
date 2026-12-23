/* Поле до леса: земля одной сеткой, трава карточками, дорога, лес на горизонте. Цвет луга считает одна формула и для земли, и для травы,
   поэтому граница, где кончается объёмная трава, не видна */
import{BufferGeometry,InstancedBufferGeometry,InstancedBufferAttribute,Float32BufferAttribute,Mesh,MeshLambertMaterial,ShaderMaterial,DoubleSide}from'three';
import{AIR,airy,pars,soft}from'./atmo.js';
import{forestCards,TREES}from'./cards.js';
import{rng,clamp,lerp,io,seg}from'./util.js';
/* дорога: середина и половина ширины; дальше начинается лес */
export const ROAD={z:41,w:2.6},FAR=150;
const LAWN=7;
/* расстояние до края газона: внутри меньше нуля. Та же формула в шейдере */
export const lawnD=(L,x,z)=>{const a=Math.abs(x-L[0])-L[2],b=Math.abs(z-L[1])-L[3];return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)+.9*Math.sin(x*.31+1)*Math.sin(z*.27)+.5*Math.sin(x*.8+z*.6)};
/* газон: 7 м от стен и пристроек */
export const lawn=P=>{const B=[...P.fp,P.gar,P.sau,P.ter].filter(Boolean),m=(f,k)=>f(...B.map(b=>b[k])),x0=m(Math.min,'x0')-LAWN,x1=m(Math.max,'x1')+LAWN,z0=m(Math.min,'z0')-LAWN,z1=m(Math.max,'z1')+LAWN-2;return[(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2]};
export const GROUND=`uniform vec4 uLw;uniform float uSnow,uAut;
float lawnD(vec2 p){vec2 q=abs(p-uLw.xy)-uLw.zw;return length(max(q,0.))+min(max(q.x,q.y),0.)+.9*sin(p.x*.31+1.)*sin(p.y*.27)+.5*sin(p.x*.8+p.y*.6);}
const vec3 G0=vec3(.162,.222,.088),G1=vec3(.110,.160,.062),G2=vec3(.262,.296,.117),G3=vec3(.392,.323,.112);
vec3 fieldC(vec2 p){float n=vn(p*.05+3.),m=vn(p*.19+11.),w=smoothstep(-.4,.6,lawnD(p));
vec3 me=mix(mix(G0,G1,smoothstep(.25,.75,m)),G2,smoothstep(.35,.8,n)*.75);me=mix(me,G3,uAut*.38*smoothstep(.3,.8,vn(p*.33+40.)));
float st=smoothstep(-.12,.12,sin(p.x*3.6))*2.-1.;vec3 la=mix(G0,G1,.32+.2*m)*(1.+.035*st);la=mix(la,G3,uAut*.08*m);
vec3 c=mix(la,me,w);return mix(c,vec3(.80,.84,.88),uSnow*.97);}`;
/* ----- земля: кольца от прямоугольника котлована до горизонта ----- */
const geo=(v,ix)=>{const g=new BufferGeometry,n=new Float32Array(v.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('normal',new Float32BufferAttribute(n,3));g.setIndex(ix);return g};
export const plate=(cx,px,pz)=>{const A=[];for(let i=0;i<72;i++)A.push(i/72*Math.PI*2);const k=Math.atan2(pz,px);A.push(k,Math.PI-k,Math.PI+k,Math.PI*2-k);A.sort((a,b)=>a-b);const n=A.length,RS=[0,3,8,16,30,55,95,FAR],v=[],ix=[];
  for(let i=0;i<=n;i++){const t=A[i%n],x=Math.cos(t),z=Math.sin(t),r0=Math.min(px/Math.abs(x||1e-9),pz/Math.abs(z||1e-9));for(const q of RS){const r=q===0?r0:Math.max(r0+q*.4,q+r0*.6);v.push(cx+x*r,0,z*r)}}
  const m=RS.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;ix.push(a,b,a+1,a+1,b,b+1)}return geo(v,ix)};
export const lidGeo=(cx,px,pz)=>geo([cx-px,0,-pz,cx+px,0,-pz,cx+px,0,pz,cx-px,0,pz],[0,2,1,0,3,2]);
/* дорога, обочина и тень под лесом нарисованы на той же земле */
const TOP=`vec2 gp=vWp.xz;vec3 gc=fieldC(gp);float gw=smoothstep(-.4,.6,lawnD(gp)),gl=length(vWp-cameraPosition),gd=1.-smoothstep(26.,60.,gl);
float gt=vn(gp*7.)*.5+vn(gp*19.)*.5;gc*=1.+(gt-.5)*(.16+.34*gw)*gd;gc=mix(gc,vec3(.13,.095,.06),(1.-uSnow)*gw*.4*smoothstep(.56,.8,vn(gp*2.3+7.))*gd);
gc*=1.-(.42-.2*uSnow)*smoothstep(62.,74.,length(gp));
float rd=abs(gp.y-${ROAD.z.toFixed(1)})-${ROAD.w.toFixed(1)};gc=mix(gc,mix(vec3(.25,.23,.2),vec3(.7,.74,.78),uSnow*.7),smoothstep(1.1,.5,rd+.4*(gt-.5)));gc=mix(gc,mix(vec3(.082,.086,.09)*(.9+.2*gt),vec3(.42,.45,.48),uSnow*.6),smoothstep(.06,-.06,rd));
diffuseColor.rgb=gc;`;
export const groundMat=o=>airy(new MeshLambertMaterial(o||{}),{head:GROUND,col:TOP+(o&&o.transparent?'':''),key:'ground'});
/* ----- трава ----- */
let SEED=null;
/* заранее рассыпанные точки: одинаковые для любого дома, поэтому при смене размера трава не прыгает */
const seeds=()=>{if(SEED)return SEED;const R=rng(4051),n=34000,a=new Float32Array(n*4);for(let i=0;i<n;i++){const r=3+56*Math.sqrt(R())*(.42+.58*R()),t=R()*Math.PI*2;a[i*4]=Math.cos(t)*r*1.12;a[i*4+1]=Math.sin(t)*r;a[i*4+2]=R();a[i*4+3]=R()}return SEED=a};
const quad2=()=>{const p=[],u=[],ix=[];[0,1.9].forEach((a,k)=>{const x=Math.cos(a)*.5,z=Math.sin(a)*.5;p.push(-x,0,-z,x,0,z,x,1,z,-x,1,-z);u.push(0,0,1,0,1,1,0,1);const b=k*4;ix.push(b,b+1,b+2,b,b+2,b+3)});return{p,u,ix}};
/* трава вокруг дома P. busy(x,z) — дорожки и пристройки, edges — отрезки, вдоль которых трава чуть выше */
export function*grass(P,tex,{share=1,busy,edges=[]}){const L=lawn(P),S=seeds(),pos=[],ext=[],put=(x,z,w,h,rot,cell,tint)=>{pos.push(x,z,w,h);ext.push(Math.cos(rot),Math.sin(rot),cell,tint)};
  const max=Math.round(26000*share),wide=share<1?1.42:1;let n=0;
  for(let i=0;i<34000&&n<max;i++){const x=S[i*4],z=S[i*4+1],q=S[i*4+2],h=S[i*4+3],d=lawnD(L,x,z);if(i%6000===5999)yield;if(d<-.1||Math.abs(z-ROAD.z)<ROAD.w+.7||busy(x,z))continue;
    const k=clamp(d*.45+.35),ear=Math.sin(x*.9)*Math.sin(z*.8+1)>.45&&h>.45;if(q>.5+.5*k)continue;put(x,z,lerp(.5,.92,q)*wide,(ear?lerp(.44,.6,h):lerp(.2,.42,h))*lerp(.6,1,k),q*39,ear?2:h<.5?0:1,.86+q*.3);n++}
  yield;/* газон стриженый, его рисует земля; настоящие травинки только вдоль плиток и стен */
  {const R=rng(88);for(const[x0,z0,x1,z1]of edges){const l=Math.hypot(x1-x0,z1-z0),c=Math.ceil(l/(share<1?.34:.2));for(let i=0;i<c;i++){const t=(i+R())/c,a=x0+(x1-x0)*t+(R()-.5)*.16,b=z0+(z1-z0)*t+(R()-.5)*.16;if(!busy(a,b))put(a,b,.34*wide,.075+R()*.045,R()*6.3,3,.86+R()*.16)}}}
  const q=quad2(),g=new InstancedBufferGeometry;g.setAttribute('position',new Float32BufferAttribute(q.p,3));g.setAttribute('uv',new Float32BufferAttribute(q.u,2));g.setAttribute('normal',new Float32BufferAttribute(q.p.map((_,i)=>i%3===1?1:0),3));g.setIndex(q.ix);
  g.setAttribute('aP',new InstancedBufferAttribute(new Float32Array(pos),4));g.setAttribute('aQ',new InstancedBufferAttribute(new Float32Array(ext),4));g.instanceCount=pos.length/4;yield;
  const m=airy(new MeshLambertMaterial({map:tex.grass[0],alphaMap:tex.grass[1],alphaTest:.42,...soft,side:DoubleSide}),{key:'grass',vh:NV+GROUND+'uniform float uPv;attribute vec4 aP,aQ;varying vec3 vGc;\n',
    /* дальние пучки чуть шире: тоньше пикселя они рябят. Зимой остаётся каждый восьмой, сухой */
    vert:`float gz=length(cameraPosition.xz-aP.xy),gk=fract(aQ.w*97.3),gs=mix(1.,step(gk,.125)*.7,step(.5,uSnow))*(1.-step(2.5,aQ.z)*step(uPv,.5));vec2 gx=vec2(aQ.x*position.x-aQ.y*position.z,aQ.y*position.x+aQ.x*position.z)*aP.z*(1.+smoothstep(25.,70.,gz)*.5);
transformed=vec3(gx.x+aP.x,position.y*aP.w*gs-.012,gx.y+aP.y);vGc=mix(fieldC(aP.xy),vec3(.33,.26,.14),step(.5,uSnow))*aQ.w*1.72;`,
    head:'varying vec3 vGc;\n',col:'diffuseColor.rgb*=vGc;'}),old=m.onBeforeCompile;
  m.onBeforeCompile=s=>{old(s);s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv.x=(vMapUv.x+aQ.z)*.25;vAlphaMapUv.x=(vAlphaMapUv.x+aQ.z)*.25;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(aQ.x*.12,1.,aQ.y*.12));').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*objectNormal;');
    /* на дальних уровнях текстуры прозрачность размывается, и трава редеет: возвращаем плотность */
    s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>','vec2 tq=fwidth(vAlphaMapUv)*vec2(1024.,256.);diffuseColor.a*=texture2D(alphaMap,vAlphaMapUv,-.5).g*(1.+max(0.,log2(max(tq.x,tq.y)))*.24);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;')};
  const o=new Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.userData.n=g.instanceCount;return{mesh:o,dispose(){g.dispose();m.dispose()}}}
const NV=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
`;
/* ----- лес: два слоя, дальний светлее ----- */
export function*forest(k=1){const T=yield*forestCards(k),R=rng(912),p=[],u=[],c=[],ix=[];let q=0;
  const tree=(a,r,h,cell,v)=>{const x=Math.cos(a)*r,z=Math.sin(a)*r,w=h*.5,tx=-Math.sin(a)*w/2,tz=Math.cos(a)*w/2,f=R()<.5,U0=(cell+(f?.99:.01))/TREES,U1=(cell+(f?.01:.99))/TREES;p.push(x-tx,-.25,z-tz,x+tx,-.25,z+tz,x+tx,h,z+tz,x-tx,h,z-tz);u.push(U0,0,U1,0,U1,1,U0,1);for(let i=0;i<4;i++)c.push(v,i<2?0:1);ix.push(q,q+1,q+2,q,q+2,q+3);q+=4};
  /* опушка: молодые деревья закрывают просвет между стволами. Дальние слои идут первыми */
  for(const[n,r0,r1,h0,h1,v]of[[210,104,118,17,22,.8],[230,88,98,15,20,.92],[230,76,84,12.500,17.500,1],[190,72,76,3.500,6.500,.84]]){for(let i=0;i<n;i++){const a=(i+R()*.9)/n*Math.PI*2,g=Math.sin(a*3+1)*Math.sin(a*5+2)*2.2,cell=R()<.3?(R()<.5?2:5):[0,1,3,4][R()*4|0];tree(a,lerp(r0,r1,R()),lerp(h0,h1,R())+g,cell,v*(.88+R()*.24))}yield}
  const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(u,2));g.setAttribute('aV',new Float32BufferAttribute(c,2));g.setIndex(ix);
  const m=new ShaderMaterial({uniforms:{...AIR,tC:{value:T[0]},tA:{value:T[1]}},side:DoubleSide,...soft,vertexShader:'attribute vec2 aV;varying vec2 vU,vV;varying vec3 vWp;void main(){vU=uv;vV=aV;vWp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    /* свет простой: небо плюс солнце с той стороны, где стоит дерево. Осенью берёзы желтеют */
    fragmentShader:pars+`uniform sampler2D tC,tA;uniform vec3 uLit,uAmb;uniform float uSnow,uAut;varying vec2 vU,vV;varying vec3 vWp;void main(){vec2 tq=fwidth(vU)*vec2(${1536*k}.,${512*k}.);float a=texture2D(tA,vU,-.6).g*(1.+max(0.,log2(max(tq.x,tq.y)))*.16);a=(a-.42)/max(fwidth(a),.001)+.5;if(a<=.02)discard;
vec3 c=texture2D(tC,vU).rgb*vV.x;float cell=floor(vU.x*${TREES}.),bi=step(1.5,cell)*step(cell,2.5)+step(4.5,cell);c=mix(c,c*vec3(1.75,1.2,.42),bi*uAut*.6*step(.3,vU.y));c=mix(c,vec3(.72,.76,.8),uSnow*(.32+.4*bi)*step(.3,vU.y));
vec3 n=normalize(vec3(-vWp.x,0.,-vWp.z));float s=max(0.,dot(n,normalize(uSd))*.55+.45);c*=(uAmb*.92+uLit*s*1.15)*(.5+.5*smoothstep(-.05,.6,vV.y));gl_FragColor=vec4(c,min(a,1.));
#include <tonemapping_fragment>
vec3 q=vWp-cameraPosition;float l=length(q);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyB(normalize(vec3(q.x,max(q.y,l*.03),q.z))),air(l));
#include <colorspace_fragment>
}`}),o=new Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;return{mesh:o,dispose(){g.dispose();m.dispose();T.forEach(t=>t.dispose())}}}
