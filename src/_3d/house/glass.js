/* Стекло отражает нынешнее небо и тёмную полосу деревьев. Цвета неба общие для всех окон, их обновляет mirror() из sky.js */
import{MeshBasicMaterial,Color}from'three';
export const SKYU={uT:{value:new Color('#79b8ec')},uM:{value:new Color('#aed5f5')},uB:{value:new Color('#e3f2fc')},uD:{value:1}};
export const glassMat=o=>{const m=new MeshBasicMaterial(o);m.onBeforeCompile=s=>{Object.assign(s.uniforms,SKYU);
  s.vertexShader='varying vec3 vWp,vWn;varying vec2 vQ;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
mat4 wm=modelMatrix;
#ifdef USE_INSTANCING
wm=wm*instanceMatrix;
#endif
vWp=(wm*vec4(transformed,1.)).xyz;vWn=mat3(wm)*normal;vQ=uv;`);
  s.fragmentShader='varying vec3 vWp,vWn;varying vec2 vQ;uniform vec3 uT,uM,uB;uniform float uD;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec3 vd=normalize(vWp-cameraPosition),wn=normalize(vWn),rr=reflect(vd,wn);float al=dot(vWp,vec3(wn.z,0.,-wn.x));
float tt=clamp(.6+rr.y*.75+(vQ.y-.5)*.5,0.,1.);vec3 sk=tt<.5?mix(uB,uM,tt*2.):mix(uM,uT,tt*2.-1.);
float hh=.33+.055*sin(al*1.9+rr.x*3.)+.03*sin(al*5.3+1.);sk=mix(sk,uM*vec3(.2,.3,.24),.72*smoothstep(hh+.03,hh-.03,tt));
sk+=.07*smoothstep(.46,.5,fract(vQ.x*.6+vQ.y*.45+.1))*uB;
float fr=.5+.5*pow(1.-abs(dot(vd,wn)),2.);diffuseColor.rgb=mix(vec3(.03,.045,.055)+uM*.05,sk,fr)*uD;`)};m.customProgramCacheKey=()=>'glass';return m};
