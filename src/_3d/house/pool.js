/* Бассейн 8 × 4 м: борт из плит 60 × 60, спокойная вода с отражением неба, зимой серая накрывка */
import{Mesh,PlaneGeometry,ShaderMaterial}from'three';
import{AIR,pars}from'./atmo.js';
import{tiles}from'./site.js';
import{ST}from'./roof.js';
import{seg,io}from'./util.js';
export const pool=(P,{b,inst,keep,lam,tex,each,root,box})=>{const{x0,x1,z0,z1}=P.wat,e=.6,T0=.79,T=[...tiles(x0-e,x1+e,z0-e,z0,.035,T0),...tiles(x0-e,x1+e,z1,z1+e,.035,T0+.004),...tiles(x0-e,x0,z0,z1,.035,T0),...tiles(x1,x1+e,z0,z1,.035,T0)];inst(box,lam({map:tex.conc}),T,{cast:false});
  const on={value:0},m=keep(new ShaderMaterial({uniforms:{...AIR,uOn:on},vertexShader:'varying vec3 vWp;varying vec2 vP;void main(){vP=uv;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);}',fragmentShader:pars+`uniform vec3 uLit,uAmb;uniform float uSnow,uOn;varying vec3 vWp;varying vec2 vP;void main(){vec3 q=vWp-cameraPosition,v=normalize(q);vec2 w=vec2(vn(vWp.xz*1.7),vn(vWp.xz*1.7+31.))-.5;vec3 n=normalize(vec3(w.x*.035,1.,w.y*.035)),r=reflect(v,n);
vec3 li=uAmb*.92+uLit*max(0.,normalize(uSd).y)*.8;vec2 a=min(vP,1.-vP)*vec2(8.,4.);float ed=smoothstep(0.,.5,min(a.x,a.y));
/* дно видно под прямым углом, вдали отражается небо */vec3 c=vec3(.042,.26,.32)*(1.06-.16*ed)*li;c=mix(c,vec3(.10,.42,.45),uOn*.55);float F=.03+.92*pow(1.-max(0.,dot(-v,n)),4.);r.y=abs(r.y)+.05;c=mix(c,mix(vec3(.05,.065,.045)*uAmb*1.6,skyB(r),smoothstep(.1,.18,r.y)),F);
c=mix(c,vec3(.30,.32,.335)*(.97+.05*step(.5,fract(vP.x*8.)))*li,smoothstep(.05,.35,uSnow));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
gl_FragColor.rgb=mix(gl_FragColor.rgb,skyB(normalize(vec3(q.x,length(q)*.035,q.z))),air(length(q)));
#include <colorspace_fragment>
}`})),g=keep(new PlaneGeometry(x1-x0,z1-z0)),o=new Mesh(g,m);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,.03,(z0+z1)/2);root.add(o);each.push((p,l)=>{o.visible=p>T0;on.value=io(seg(l,.875,.895))*(P.ready==='eng'?1:0)});
  /* поручни лестницы */for(const d of[-.28,.28]){const x=x1-1.1+d;b(x,.42,z0-.22,.045,.72,.045,ST,.81,.818,{vr:0,dy:.4});b(x,.77,z0-.02,.045,.045,.44,ST,.81,.818,{vr:0,dy:.4});b(x,.4,z0+.18,.045,.74,.045,ST,.81,.818,{vr:0,dy:.4})}};
