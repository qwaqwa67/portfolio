/* Стекло: сквозь него видна нарисованная комната (пол, потолок, шторы, силуэт мебели), сверху отражается небо и лес.
   Настоящих комнат за окном нет: шейдер сам считает, куда упёрся взгляд, поэтому глубина меняется при движении камеры */
import{ShaderMaterial,InstancedBufferAttribute,PlaneGeometry}from'three';
import{AIR,pars}from'./atmo.js';
export const glassMat=(cl={})=>{const m=new ShaderMaterial({uniforms:AIR,clipping:!!cl.clippingPlanes,...cl,vertexShader:`#include <common>
#include <clipping_planes_pars_vertex>
attribute vec4 aR;attribute float aL;varying vec4 vR;varying float vL;varying vec2 vS,vQ;varying vec3 vWp,vN,vT;void main(){vec3 transformed=position;vec4 q=instanceMatrix*vec4(position,1.);mat3 im=mat3(instanceMatrix);vS=vec2(length(im[0]),length(im[1]));vQ=uv*vS;vN=normalize(mat3(modelMatrix)*im[2]);vT=normalize(mat3(modelMatrix)*im[0]);vR=aR;vL=aL;
vWp=(modelMatrix*q).xyz;vec4 mvPosition=viewMatrix*vec4(vWp,1.);gl_Position=projectionMatrix*mvPosition;
#include <clipping_planes_vertex>
}`,fragmentShader:`#include <common>
#include <clipping_planes_pars_fragment>
`+pars+`uniform vec3 uAmb,uLit;varying vec4 vR;varying float vL;varying vec2 vS,vQ;varying vec3 vWp,vN,vT;
float bx(vec2 p,vec2 a,vec2 b){vec2 q=step(a,p)*step(p,b);return q.x*q.y;}
void main(){
#include <clipping_planes_fragment>
vec3 vd=normalize(vWp-cameraPosition),n=normalize(vN);float c=abs(dot(vd,n)),sd=vR.x,H=vR.z,D=3.8+sd*1.8,mx=.4+fract(sd*7.)*1.4;
vec3 o=vec3(vQ.x,vQ.y+vR.y,0.),d=vec3(dot(vd,vT),vd.y,max(.02,-dot(vd,n)));
float tx=(d.x>0.?vS.x+mx-o.x:mx+o.x)/max(abs(d.x),1e-4),ty=(d.y>0.?H-o.y:o.y)/max(abs(d.y),1e-4),tz=D/d.z,t=min(tx,min(ty,tz));vec3 p=o+d*t,al;
if(t==ty){al=d.y>0.?vec3(.82,.80,.77):vec3(.30,.20,.12)*(.92+.16*h21(vec2(floor(p.x*5.),floor(p.z*.8+h21(vec2(floor(p.x*5.),1.))*3.))));}
else if(t==tz){al=mix(vec3(.60,.57,.52),vec3(.27,.185,.12),step(.5,fract(sd*3.7)));float q=vS.x*.5+(fract(sd*13.)-.5)*1.2;al=mix(al,vec3(.17,.18,.19),bx(p.xy,vec2(q-.6,1.25),vec2(q+.6,2.05))*step(fract(sd*5.),.6));al=mix(al,vec3(.42,.3,.2),bx(p.xy,vec2(q+1.3,0.),vec2(q+2.15,2.1)));}
else al=vec3(.63,.605,.56);
/* лампа под потолком, свет от окна гаснет вглубь */
vec3 lp=vec3(vS.x*.5,H-.55,D*.52);float la=1.5/(1.+dot(p-lp,p-lp)*.34)+.12;
float zf=D*.6,tf=zf/d.z;vec3 pf=o+d*tf;float kd=fract(sd*11.),a=vS.x*.5+(kd-.5)*1.4,fu=0.;vec3 fc=vec3(.17,.175,.18);
if(tf<t){if(kd<.62){fu=max(bx(pf.xy,vec2(a-1.2,.12),vec2(a+1.2,.46)),max(bx(pf.xy,vec2(a-1.2,.4),vec2(a+1.2,.82)),0.));fc=vec3(.33,.31,.285)*(.8+.2*step(.44,pf.y));}
 else{fu=max(bx(pf.xy,vec2(a-1.,.7),vec2(a+1.,.76)),max(bx(pf.xy,vec2(a-.85,0.),vec2(a-.79,.72)),bx(pf.xy,vec2(a+.79,0.),vec2(a+.85,.72))));fu=max(fu,max(bx(pf.xy,vec2(a-.6,.1),vec2(a-.18,.95)),bx(pf.xy,vec2(a+.18,.1),vec2(a+.6,.95))));fc=vec3(.2,.15,.105);}}
float lz=la;al=mix(al,fc,fu);if(fu>0.){p=pf;lz=la*.8;}
/* подвес над столом */float tl=lp.z/d.z;vec3 pl=o+d*tl;float bulb=tl<t&&fu<1.?smoothstep(.2,.14,length((pl.xy-vec2(lp.x+(kd-.5)*.9,H-.95))*vec2(.7,1.))):0.;
vec3 wm=mix(vec3(1.,.53,.2),vec3(1.,.7,.4),fract(sd*17.)),day=(uAmb*1.05+uLit*.12)*(.62*exp(-p.z*.5)+.07);
vec3 col=al*(day+wm*lz*vL*1.75)+bulb*(wm*vL*2.2+uAmb*.25);
/* шторы по краям; в спальнях закрыты сильнее */float tc=.16/d.z,cx=o.x+d.x*tc,cy=o.y+d.y*tc,cw=min(.42,vS.x*.17)+step(.72,fract(sd*23.))*vS.x*.2,cu=max(step(cx,cw)*step(-.3,cx),step(vS.x-cw,cx)*step(cx,vS.x+.3));if(vR.w>.5)cu=0.;
float fo=.78+.22*sin(cx*38.)+.06*sin(cx*91.);vec3 cc=vec3(.66,.64,.6)*fo*(uAmb*.62+uLit*.12+wm*vL*(.62+.3*smoothstep(0.,2.4,cy)));col=mix(col,cc,cu*.93);
/* отражение */vec3 r=reflect(vd,n);float an=atan(r.x,r.z),th=.1+.05*vn(vec2(an*16.,3.))+.03*vn(vec2(an*46.,8.));vec3 sk=skyB(vec3(r.x,abs(r.y)+.02,r.z)),fr=vec3(.05,.065,.045)*uAmb*1.6+sk*.12,gr=vec3(.13,.18,.075)*(uAmb+uLit*.35);
sk=r.y<0.?mix(gr,fr,smoothstep(-.05,0.,r.y)):mix(fr,sk,smoothstep(th-.012,th+.012,r.y));float F=.13+.78*pow(1.-c,3.4);
gl_FragColor=vec4(mix(col,sk,F),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});return m};
/* rooms: на каждое окно [зерно, высота подоконника, высота комнаты, 1 — без штор] */
export const glassGeo=(rooms,lit)=>{const g=new PlaneGeometry(1,1),a=new Float32Array(rooms.length*4);rooms.forEach((r,i)=>a.set(r,i*4));g.setAttribute('aR',new InstancedBufferAttribute(a,4));g.setAttribute('aL',lit);return g};
