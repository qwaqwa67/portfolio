/* Движок «слоёв»: сцена заранее снята в Blender по частям (свет, цвет, форма), а браузер складывает её заново на каждом кадре.
   Один прямоугольник и один шейдер, без Three.js: на телефоне это дешевле обычного видео, картинка при этом как на фото. */
import{watch,grade,mix,clamp,noGpu}from'../house/str/lib.js';
export*from'../house/str/lib.js';
const VS=`#version 300 es
out vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
export const HEAD=`#version 300 es
precision highp float;precision highp int;in vec2 q;out vec4 o;
float h12(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 film(vec3 x){x=max(x,0.);float l=lum(x);x=mix(x,vec3(l),smoothstep(1.2,9.,l)*.55);x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}
vec3 dith(vec3 c){return c+(h12(gl_FragCoord.xy)-.5)/255.;}
`;
/* фото по адресу: раскрывается заранее, чтобы загрузка в видеокарту не дёргала прокрутку */
const pic=async u=>{const i=new Image;i.decoding='async';i.src=u;await i.decode();return i};
const rest=()=>window.HOLD?.()||new Promise(ok=>requestAnimationFrame(()=>ok()));
export const stage=(cv,frag,{max=1.7e6,alpha=true}={})=>{
  const g=cv.getContext('webgl2',{alpha,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'low-power'});if(!g)return null;if(noGpu(g))return null;
  let gone=false;const S={g,w:0,h:0,k:1,get dead(){return gone||g.isContextLost()},T:new Map,draw:()=>{}};
  const sh=(t,c)=>{const s=g.createShader(t);g.shaderSource(s,c);g.compileShader(s);return s},P=g.createProgram(),a=sh(g.VERTEX_SHADER,VS),b=sh(g.FRAGMENT_SHADER,HEAD+frag);
  g.attachShader(P,a);g.attachShader(P,b);g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.warn(g.getShaderInfoLog(b)||g.getProgramInfoLog(P));return null}
  g.useProgram(P);g.bindVertexArray(g.createVertexArray());g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
  const L=new Map,loc=n=>{let l=L.get(n);if(l===undefined)L.set(n,l=g.getUniformLocation(P,n));return l};
  /* f('имя', число | массив 2–4) и v('имя', размер, длинный массив) */
  S.f=(n,...v)=>{const l=loc(n);if(l)g['uniform'+v.length+'f'](l,...v)};S.v=(n,k,v)=>{const l=loc(n+'[0]')||loc(n);if(l)g['uniform'+k+'fv'](l,v)};S.i=(n,v)=>{const l=loc(n);if(l)g.uniform1i(l,v)};S.m=(n,v)=>{const l=loc(n);if(l)g.uniformMatrix3fv(l,false,v)};
  const fresh=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);return t};
  const par=(mip,wrap)=>{g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);const w=wrap?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w)};
  S.load=async(u,{mip=true,wrap=false}={})=>{const i=await pic(u);await rest();if(S.dead)return null;g.activeTexture(g.TEXTURE15);const t=fresh();g.texImage2D(g.TEXTURE_2D,0,g.RGB8,g.RGB,g.UNSIGNED_BYTE,i);if(mip)g.generateMipmap(g.TEXTURE_2D);par(mip,wrap);t.w=i.naturalWidth;t.h=i.naturalHeight;return t};
  S.dot=(c=[0,0,0])=>{g.activeTexture(g.TEXTURE15);const t=fresh();g.texImage2D(g.TEXTURE_2D,0,g.RGB8,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array(c));par(false);return t};
  S.bind=(n,slot,t)=>{g.activeTexture(g.TEXTURE0+slot);g.bindTexture(g.TEXTURE_2D,t);S.i(n,slot)};S.drop=t=>t&&g.deleteTexture(t);
  /* ещё одна программа в той же сцене (сетка поверх слоёв) и картинка, в которую можно рисовать */
  S.sub=(vs,fs)=>{const Q=g.createProgram(),x=sh(g.VERTEX_SHADER,vs),y=sh(g.FRAGMENT_SHADER,HEAD+fs);g.attachShader(Q,x);g.attachShader(Q,y);g.linkProgram(Q);if(!g.getProgramParameter(Q,g.LINK_STATUS)){console.warn(g.getShaderInfoLog(x)||g.getShaderInfoLog(y)||g.getProgramInfoLog(Q));return null}
    const M=new Map,at=n=>{let l=M.get(n);if(l===undefined)M.set(n,l=g.getUniformLocation(Q,n));return l};return{use(){g.useProgram(Q)},f:(n,...v)=>{const l=at(n);if(l)g['uniform'+v.length+'f'](l,...v)},i:(n,v)=>{const l=at(n);if(l)g.uniform1i(l,v)},m:(n,v)=>{const l=at(n);if(l)g.uniformMatrix3fv(l,false,v)}}};
  S.use=()=>g.useProgram(P);
  S.rt=()=>{const f=g.createFramebuffer();g.activeTexture(g.TEXTURE15);const t=fresh();par(false);let w=0,h=0;return{t,size(a,b){if(a===w&&b===h)return false;w=a;h=b;g.activeTexture(g.TEXTURE15);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.bindFramebuffer(g.FRAMEBUFFER,null);return true},on(){g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,w,h)},off(){g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,cv.width,cv.height)}}};
  /* данные со скрипта (поле скоростей и т. п.): маленькая плавающая картинка; fine — точные числа без сглаживания */
  S.grid=(w,h,fine)=>{g.activeTexture(g.TEXTURE15);const t=fresh();par(false);if(fine){g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}g.texImage2D(g.TEXTURE_2D,0,fine?g.RGBA32F:g.RGBA16F,w,h,0,g.RGBA,g.FLOAT,null);t.put=a=>{if(S.dead)return;g.activeTexture(g.TEXTURE15);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texSubImage2D(g.TEXTURE_2D,0,0,0,w,h,g.RGBA,g.FLOAT,a);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true)};return t};
  S.fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||S.dead)return;const k=Math.min(devicePixelRatio||1,2,Math.sqrt(max/(w*h)))*grade();if(w===S.w&&h===S.h&&k===S.k)return;S.w=w;S.h=h;S.k=k;cv.width=Math.round(w*k);cv.height=Math.round(h*k);g.viewport(0,0,cv.width,cv.height);S.draw(true)};
  S.paint=()=>{g.drawArrays(g.TRIANGLES,0,3)};
  const ro=new ResizeObserver(()=>S.fit()),un=watch(S);ro.observe(cv);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();S.stop();S.lost&&S.lost()});
  S.stop=()=>{if(gone)return;gone=true;ro.disconnect();un()};return S};
/* цвет лампы по температуре: 2700 тёплый … 6000 холодный, яркость одинаковая */
export const kelvin=(k,wb=3750)=>{const c=t=>{t/=100;const r=t<=66?255:329.7*Math.pow(t-60,-.1332),g=t<=66?99.47*Math.log(t)-161.1:288.1*Math.pow(t-60,-.0755),b=t>=66?255:t<=19?0:138.5*Math.log(t-10)-305;return[r,g,b].map(v=>Math.pow(clamp(v/255),2.2))},a=c(k),w=c(wb),q=a.map((v,i)=>v/w[i]),l=q[0]*.2126+q[1]*.7152+q[2]*.0722;return q.map(v=>v/l)};
/* значение, которое догоняет цель; true, пока меняется */
export const ease=(v,s=6,e=.002)=>({v,to:v,step(d){const k=1-Math.exp(-s*d);this.v=mix(this.v,this.to,k);if(Math.abs(this.v-this.to)<e){this.v=this.to;return false}return true}});
