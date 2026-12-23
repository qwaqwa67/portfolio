/* Деревья и кусты двора: ствол и ветки из трубочек, крона из карточек с нарисованными листьями. Настоящий рост: берёза до 10 м, сосна до 14 */
import{BufferGeometry,Float32BufferAttribute,Vector3,Quaternion,MeshLambertMaterial,DoubleSide,Color,CylinderGeometry}from'three';
import{rng,lerp}from'./util.js';
import{airy,soft}from'./atmo.js';
const Y=new Vector3(0,1,0),d=new Vector3,v=new Vector3,ax=new Vector3,q=new Quaternion;
/* leaf: [x,y,z,размер,нормаль x y z,оттенок] по видам: 0 берёза, 1 сосна, 2 куст */
export const grove=()=>{const R=rng(20261222),rods=[],lf=[[],[],[]],shade=[],J=k=>(R()-.5)*k;
  const rod=(a,b,w0,w1,c)=>{rods.push([a,b,w0,w1,c])};
  /* облачко карточек: нормаль смотрит от середины кроны, поэтому крона освещена как одно целое */
  const puff=(k,c,x,y,z,rx,ry,rz,n,s)=>{for(let i=0;i<n;i++){const h=1-2*(i+.5)/n,a=i*2.39996+J(.8),r=Math.sqrt(1-h*h),m=.45+.55*Math.cbrt(R()),X=x+Math.cos(a)*r*rx*m,Q=z+Math.sin(a)*r*rz*m,H=y+h*ry*m;v.set(X-c[0],(H-c[1])*1.1,Q-c[2]).normalize();lf[k].push([X,H,Q,s*(.75+R()*.5),v.x,v.y,v.z,(.8+.24*(h*.5+.5))*(.93+R()*.14),R()*6.28])}};
  return{birch(x,z,h){const lx=J(.05)*h,lz=J(.04)*h,w=h*.013;rod([x,-.05,z],[x+lx*.4,h*.5,z+lz*.3],w,w*.7,'#d8d5cc');rod([x+lx*.4,h*.5,z+lz*.3],[x+lx,h*.95,z+lz],w*.7,w*.2,'#cfcbc1');shade.push([x,z,h*.27]);const c=[x+lx*.6,h*.56,z+lz*.6];
      for(let i=0;i<30;i++){const f=i/29,a=i*2.4+J(.6),y=h*lerp(.27,.95,f),r=h*.2*Math.sin(Math.PI*(.14+.8*(1-f)))*(.7+R()*.45),m=.35+.65*f,X=x+lx*m+Math.cos(a)*r,Q=z+lz*m+Math.sin(a)*r,e=h*(.075+.03*(1-f));if(i<28)rod([x+lx*m*.9,y-h*.1,z+lz*m*.9],[X,y,Q],w*.26,w*.1,'#8f887c');puff(0,c,X,y-e*.5,Q,e*.92,e*1.5,e*.92,16,h*.082)}},
    pine(x,z,h){const w=h*.015,lx=J(.05)*h;rod([x,-.05,z],[x+lx*.5,h*.5,z],w,w*.75,'#6f5241');rod([x+lx*.5,h*.5,z],[x+lx,h*.94,z],w*.75,w*.3,'#a5714a');shade.push([x,z,h*.2]);const c=[x+lx*.8,h*.68,z];
      for(let i=0;i<22;i++){const f=i/21,a=i*2.4+J(.7),y=h*lerp(.5,.96,f),r=h*.17*Math.sin(Math.PI*(.2+.74*(1-f)))*(.75+R()*.4),X=x+lx*(.5+.5*f)+Math.cos(a)*r,Q=z+Math.sin(a)*r;rod([x+lx*(.5+.45*f),y-h*.045,z],[X,y-h*.005,Q],w*.3,w*.12,'#8a5f43');puff(1,c,X,y,Q,h*.075,h*.026,h*.075,15,h*.085)}},
    bush(x,z,s){shade.push([x,z,s*.8]);puff(2,[x,s*.2,z],x,s*.5,z,s*.6,s*.44,s*.6,70,s*.36)},
    rods,lf,shade}};
/* все ветки одной сеткой */
export const rodGeo=rods=>{const p=[],n=[],c=[],ix=[],C=new Color;let o=0;for(const[a,b,w0,w1,k]of rods){d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);q.setFromUnitVectors(Y,d.clone().normalize());C.set(k);const m=w0>.05?8:5;for(let i=0;i<=m;i++){const t=i/m*Math.PI*2;v.set(Math.cos(t),0,Math.sin(t)).applyQuaternion(q);p.push(a[0]+v.x*w0,a[1]+v.y*w0,a[2]+v.z*w0,b[0]+v.x*w1,b[1]+v.y*w1,b[2]+v.z*w1);n.push(v.x,v.y,v.z,v.x,v.y,v.z);c.push(C.r,C.g,C.b,C.r,C.g,C.b);if(i<m){const e=o+i*2;ix.push(e,e+1,e+2,e+2,e+1,e+3)}}o+=(m+1)*2}
  const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(n,3));g.setAttribute('color',new Float32BufferAttribute(c,3));g.setIndex(ix);return g};
/* карточки листьев одной сеткой: каждая повёрнута по-своему, а освещена по нормали кроны */
export const leafGeo=lf=>{const p=[],n=[],u=[],c=[],ix=[],R=rng(5);let o=0;lf.forEach((L,k)=>{for(const[x,y,z,s,nx,ny,nz,t,r]of L){/* ветка смотрит наружу и вверх, у берёзы чуть свисает */ax.set(nx+(R()-.5)*.9,ny*.8+(k===1?.45:k?.5:-.55)+(R()-.5)*(k?.9:.6),nz+(R()-.5)*.9).normalize();q.setFromUnitVectors(Y,ax);const C=Math.cos(r)*s*.5,S=Math.sin(r)*s*.5;[[-1,-.35,0,0],[1,-.35,1,0],[1,.65,1,1],[-1,.65,0,1]].forEach(([a,b,e,f])=>{v.set(a*C,b*s,a*S).applyQuaternion(q);p.push(x+v.x,y+v.y,z+v.z);n.push(nx,ny*.8+.35,nz);u.push((k+e*.98+.01)/3,f);c.push(t,k,(r*7.7)%1)});ix.push(o,o+1,o+2,o,o+2,o+3);o+=4}});
  const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('normal',new Float32BufferAttribute(n,3));g.setAttribute('uv',new Float32BufferAttribute(u,2));g.setAttribute('aL',new Float32BufferAttribute(c,3));g.setIndex(ix);return g};
export const leafMat=tex=>{const m=airy(new MeshLambertMaterial({map:tex.twig[0],alphaMap:tex.twig[1],alphaTest:.4,...soft,side:DoubleSide}),{key:'leaf',vh:'attribute vec3 aL;varying vec3 vL;\n',vert:'vL=aL;',head:'varying vec3 vL;uniform float uSnow,uAut;\n',
    /* осенью часть берёзы желтеет, зимой она голая, а на хвое и кустах лежит снег */
    col:'if(vL.y<.5&&vL.z<uSnow*1.2-.1)discard;if(vL.y>1.5&&vL.z<uSnow*.55)discard;diffuseColor.rgb*=vL.x;float yl=uAut*(vL.y<.5?.25+.55*smoothstep(.45,.1,vL.z):vL.y>1.5?.2:0.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.6,1.06,.42),yl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.86),uSnow*(vL.y<.5?0.:.5));'}),old=m.onBeforeCompile;
  m.onBeforeCompile=s=>{old(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;').replace('#include <alphamap_fragment>','vec2 tq=fwidth(vAlphaMapUv)*vec2(768.,256.);diffuseColor.a*=texture2D(alphaMap,vAlphaMapUv,-.7).g*(1.+max(0.,log2(max(tq.x,tq.y)))*.14);')};return m};
