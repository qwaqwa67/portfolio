/* Стороны света на участке: тонкое кольцо по краю луга, засечки и буквы. Видно, пока поворачивают компас */
import{Group,Mesh,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,PlaneGeometry,CanvasTexture,SRGBColorSpace,DoubleSide}from'three';
import{island}from'./land.js';
const R=Math.PI/180,Q=.88,Y=.12;
const plate=(t,on)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=on?'#10273a':'#fff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle=on?'#fff':'#10273a';x.font='700 76px "Wix Madefor Display",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,64,69);const q=new CanvasTexture(c);q.colorSpace=SRGBColorSpace;q.anisotropy=4;return q};
export const compass=scene=>{const G=new Group,mat=new MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,side:DoubleSide,depthTest:false,depthWrite:false,toneMapped:false}),pg=new PlaneGeometry(1,1),ring=new Mesh(new BufferGeometry,mat),L=['С','В','Ю','З'].map((t,i)=>{const m=new Mesh(pg,new MeshBasicMaterial({map:plate(t,!i),transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false}));m.renderOrder=12;G.add(m);return m});let key='',I=null;
  ring.renderOrder=11;ring.frustumCulled=false;G.add(ring);G.visible=false;scene.add(G);
  const at=(s,q)=>{const a=s*R,x=Math.sin(a),z=Math.cos(a),e=I.edge(Math.atan2(z,x))*q;return[x*e,z*e]};
  return{/* face — куда смотрит фасад, az — откуда смотрит камера, k — видимость */
    set(P,face,az,k){G.visible=k>.004;if(!G.visible)return;mat.opacity=k*.85;const q=[P.plot.x,P.plot.z].join();if(!I||I.q!==q){I=island(P.plot);I.q=q;key=''}
      const size=Math.max(2.4,P.plot.x*.2);L.forEach((m,i)=>{const[x,z]=at(face-i*90,Q);m.position.set(x,Y+.02,z);m.rotation.set(-Math.PI/2,az*R,0,'YXZ');m.scale.setScalar(size);m.material.opacity=k});
      const n=q+face.toFixed(1);if(n===key)return;key=n;const v=[],quad=(a,b,c,d)=>{for(const p of[a,b,c,b,d,c])v.push(p[0],Y,p[1])};
      for(let i=0;i<120;i++)quad(at(i*3,Q-.004),at(i*3+3,Q-.004),at(i*3,Q+.004),at(i*3+3,Q+.004));
      for(let i=0;i<8;i++)if(i&1){const s=face-i*45;quad(at(s-.5,Q-.035),at(s+.5,Q-.035),at(s-.5,Q+.035),at(s+.5,Q+.035))}
      ring.geometry.setAttribute('position',new Float32BufferAttribute(v,3))},
    dispose(){ring.geometry.dispose();mat.dispose();pg.dispose();for(const m of L){m.material.map.dispose();m.material.dispose()}G.removeFromParent()}}};
