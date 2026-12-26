/* Разрезы на странице «Технологии»: кусок стены, угол фундамента и край крыши, которые разбираются по слоям.
   Свой файл, грузится только там. Three.js и общие части берёт из основного файла (House3D.$), рисует тем же полотном, что и дом.
   Толщины стены приходят со страницы из того же списка, по которому рисуется плоский разрез; размеры фундамента и крыши повторяют рисунок */
import{Scene,PerspectiveCamera,Group,Mesh,BufferGeometry,BufferAttribute,PlaneGeometry,CylinderGeometry,MeshLambertMaterial,MeshBasicMaterial,ShadowMaterial,CanvasTexture,SRGBColorSpace,RepeatWrapping,HemisphereLight,DirectionalLight,Vector3,Color,DoubleSide}from'three';
import{clamp,lerp,io,rng}from'./util.js';
import{renderer,away}from'./world.js';
const D2R=Math.PI/180;
/* ---------- текстуры ---------- */
/* рисуем по частям (yield): длинная картинка целиком задержала бы страницу */
function*mk(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;yield*draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=RepeatWrapping;return t}
/* точки и штрихи повторяются через край, поэтому стыка не видно */
const tile=(w,h,a,b,s,f)=>{for(const p of[-w,0,w])for(const q of[-h,0,h])if(a+p>-s&&a+p<w+s&&b+q>-s&&b+q<h+s)f(a+p,b+q)};
const T={
  fine:()=>mk(512,512,function*(x,w,h){const r=rng(9);x.fillStyle='#f6f6f5';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){if(!(i&127))yield;const v=214+r()*41|0,s=.5+r()*1.3,a=r()*w,b=r()*h;x.fillStyle=`rgba(${v},${v},${v},.8)`;tile(w,h,a,b,3,(X,Y)=>x.fillRect(X,Y,s,s))}}),
  pore:()=>mk(512,512,function*(x,w,h){const r=rng(5);x.fillStyle='#fbfbfa';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){if(!(i&127))yield;const s=.7+r()**3*4.2,a=r()*w,b=r()*h,k=.10+r()*.24;tile(w,h,a,b,6,(X,Y)=>{x.fillStyle=`rgba(108,105,98,${k})`;x.beginPath();x.ellipse(X,Y,s,s*(.7+r()*.3),r()*3,0,7);x.fill();if(s>2){x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(X+s*.25,Y+s*.35,s*.6,s*.4,0,0,7);x.fill()}})}}),
  /* вата: длинные волокна почти в одну сторону */
  wool:()=>mk(512,512,function*(x,w,h){const r=rng(3);x.fillStyle='#eee';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){if(!(i&127))yield;const a=r()*w,b=r()*h,l=16+r()*52,k=(r()-.5)*9,m=(r()-.5)*15,d=r()<.52;x.strokeStyle=d?`rgba(82,66,34,${.05+r()*.15})`:`rgba(255,255,250,${.08+r()*.26})`;x.lineWidth=.6+r()*1.3;tile(w,h,a,b,70,(X,Y)=>{x.beginPath();x.moveTo(X-l/2,Y);x.quadraticCurveTo(X,Y+m,X+l/2,Y+k);x.stroke()})}}),
  conc:()=>mk(512,512,function*(x,w,h){const r=rng(8);x.fillStyle='#e6e6e4';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){if(!(i&127))yield;const v=196+r()*56|0,s=.6+r()*1.6,a=r()*w,b=r()*h;x.fillStyle=`rgba(${v},${v},${v-3},.75)`;tile(w,h,a,b,3,(X,Y)=>x.fillRect(X,Y,s,s))}
    for(let i=0;i<300;i++){if(!(i&31))yield;const s=3+r()*9,a=r()*w,b=r()*h,v=r()<.6?150+r()*46|0:222,n=5+r()*3|0,q=[...Array(n)].map((_,j)=>[j/n*6.283+r()*.5,s*(.6+r()*.45)]);tile(w,h,a,b,14,(X,Y)=>{x.fillStyle=`rgba(${v},${v-2},${v-7},.8)`;x.beginPath();q.forEach(([t,m],j)=>x[j?'lineTo':'moveTo'](X+Math.cos(t)*m,Y+Math.sin(t)*m*.8));x.fill()})}}),
  sand:()=>mk(512,512,function*(x,w,h){const r=rng(13);x.fillStyle='#efefec';x.fillRect(0,0,w,h);for(let i=0;i<15000;i++){if(!(i&127))yield;const v=178+r()*77|0,s=.7+r()*1.5,a=r()*w,b=r()*h;x.fillStyle=`rgba(${v},${v-5},${v-16},.7)`;tile(w,h,a,b,3,(X,Y)=>x.fillRect(X,Y,s,s))}}),
  gravel:()=>mk(512,512,function*(x,w,h){const r=rng(17);x.fillStyle='#5b5a57';x.fillRect(0,0,w,h);const S=[];for(let i=0;i<4000&&S.length<760;i++){if(!(i&127))yield;const s=7+r()*11,a=r()*w,b=r()*h;if(S.some(q=>{const dx=Math.min(Math.abs(q[0]-a),w-Math.abs(q[0]-a)),dy=Math.min(Math.abs(q[1]-b),h-Math.abs(q[1]-b));return dx*dx+dy*dy<(q[2]+s)**2*.62}))continue;S.push([a,b,s])}
    let c=0;for(const[a,b,s]of S){if(!(c++&31))yield;const n=6+r()*3|0,q=[...Array(n)].map((_,j)=>[j/n*6.283+r()*.35,s*(.82+r()*.26)]),v=176+r()*66|0,p=(X,Y,k)=>{x.beginPath();q.forEach(([t,m],j)=>x[j?'lineTo':'moveTo'](X+Math.cos(t)*m*k,Y+Math.sin(t)*m*.84*k));x.closePath();x.fill()};tile(w,h,a,b,22,(X,Y)=>{x.fillStyle=`rgb(${v-52},${v-54},${v-59})`;p(X,Y+1.6,1);x.fillStyle=`rgb(${v},${v-1},${v-5})`;p(X,Y,.94);x.fillStyle='rgba(255,255,255,.22)';p(X-s*.16,Y-s*.2,.5)})}}),
  soil:()=>mk(512,512,function*(x,w,h){const r=rng(19);x.fillStyle='#d8d6d1';x.fillRect(0,0,w,h);for(let i=0;i<8000;i++){if(!(i&127))yield;const v=138+r()*112|0,s=.8+r()*2.8,a=r()*w,b=r()*h;x.fillStyle=`rgba(${v},${v-4},${v-9},.45)`;tile(w,h,a,b,5,(X,Y)=>{x.beginPath();x.ellipse(X,Y,s*1.4,s*.8,0,0,7);x.fill()})}for(let i=0;i<46;i++){const s=3+r()*7,a=r()*w,b=r()*h,v=196+r()*46|0;tile(w,h,a,b,12,(X,Y)=>{x.fillStyle=`rgb(${v-60},${v-62},${v-66})`;x.beginPath();x.ellipse(X,Y+1.5,s,s*.7,0,0,7);x.fill();x.fillStyle=`rgb(${v},${v-2},${v-6})`;x.beginPath();x.ellipse(X,Y,s*.95,s*.64,0,0,7);x.fill()})}}),
  /* дерево: волокно вдоль */
  wood:()=>mk(512,256,function*(x,w,h){const r=rng(31);x.fillStyle='#f1efec';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){if(!(i&31))yield;const b=r()*h,m=(r()-.5)*9;x.strokeStyle=r()<.7?`rgba(92,62,32,${.05+r()*.15})`:'rgba(255,252,244,.3)';x.lineWidth=.6+r()*2.4;for(const q of[-h,0,h]){x.beginPath();x.moveTo(0,b+q);x.bezierCurveTo(w*.3,b+q+m,w*.7,b+q-m,w,b+q);x.stroke()}}}),
  /* керамический блок: бороздки сбоку и ячейки сверху */
  ribs:()=>mk(256,256,function*(x,w,h){const r=rng(15);x.fillStyle='#f4f2f1';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){const g=x.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'rgba(60,20,8,.34)');g.addColorStop(.3,'rgba(60,20,8,.04)');g.addColorStop(.8,'rgba(255,240,230,.1)');g.addColorStop(1,'rgba(60,20,8,.3)');x.fillStyle=g;x.fillRect(i*16,0,16,h)}for(let i=0;i<1700;i++){if(!(i&127))yield;x.fillStyle=`rgba(60,24,10,${r()*.12})`;x.fillRect(r()*w,r()*h,1.6,1.6)}}),
  /* сверху блока 250 × 300 мм: стенки и сквозные щели */
  cells:()=>mk(500,600,function*(x,w,h){x.fillStyle='#f4f1ef';x.fillRect(0,0,w,h);for(let j=0;j<13;j++){const n=j%2?3:4,y=26+j*43;for(let i=0;i<n;i++){const W=(w-44)/n-16,X=22+i*((w-44)/n)+8;x.fillStyle='#4b1f10';x.fillRect(X,y,W,27);x.fillStyle='rgba(255,236,226,.2)';x.fillRect(X,y+23,W,4)}}}),
  net:()=>mk(256,256,function*(x,w,h){x.clearRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=5;for(let i=0;i<8;i++){x.beginPath();x.moveTo(i*32+16,0);x.lineTo(i*32+16,h);x.moveTo(0,i*32+16);x.lineTo(w,i*32+16);x.stroke()}}),
  grass:()=>mk(256,256,function*(x,w,h){const r=rng(23);x.fillStyle='#cfd2c6';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){if(!(i&127))yield;const v=150+r()*105|0,a=r()*w,b=r()*h,l=3+r()*7;x.strokeStyle=`rgba(${v-14},${v},${v-40},.55)`;x.lineWidth=1;tile(w,h,a,b,10,(X,Y)=>{x.beginPath();x.moveTo(X,Y);x.lineTo(X+(r()-.5)*4,Y-l);x.stroke()})}})
};
/* ---------- коробки одного материала одной сеткой; картинка ложится в метрах, поэтому масштаб везде одинаковый ---------- */
const FACE=[[0,1,1],[0,-1,1],[1,1,1],[1,-1,1],[2,1,1],[2,-1,1]];
class Box{constructor(){this.p=[];this.n=[];this.u=[];this.i=[];this.lo=[1e9,1e9,1e9];this.hi=[-1e9,-1e9,-1e9]}
  /* x0…z1; o.k — сколько метров в картинке, o.v — картинка вдоль другой оси, o.f(вершина) — сдвиг вершин, o.o — сдвиг картинки */
  add(x0,x1,y0,y1,z0,z1,{k=.6,v=0,f=null,o=0,only=null}={}){const A=[[x0,x1],[y0,y1],[z0,z1]];for(const[a,s]of FACE){if(only&&!only(a,s))continue;const b=(a+1)%3,c=(a+2)%3,j=this.p.length/3;
      for(const[q,w]of[[0,0],[1,0],[1,1],[0,1]]){const P=[0,0,0];P[a]=A[a][s>0?1:0];P[b]=A[b][q];P[c]=A[c][w];const X=f?f(P.slice()):P,h=a===0?[P[2],P[1]]:a===1?[P[0],P[2]]:[P[0],P[1]],t=v?[h[1],h[0]]:h,kk=Array.isArray(k)?k:[k,k];
        this.p.push(...X);const N=[0,0,0];N[a]=s;this.n.push(...N);this.u.push(t[0]/kk[0]+o,t[1]/kk[1]+o*.37);for(let i=0;i<3;i++){this.lo[i]=Math.min(this.lo[i],X[i]);this.hi[i]=Math.max(this.hi[i],X[i])}}
      s>0?this.i.push(j,j+1,j+2,j,j+2,j+3):this.i.push(j,j+2,j+1,j,j+3,j+2)}return this}
  geo(){const g=new BufferGeometry;g.setAttribute('position',new BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(this.n),3));g.setAttribute('uv',new BufferAttribute(new Float32Array(this.u),2));g.setIndex(this.i);return g}}
/* ---------- образцы ---------- m(ключ материала) → Box этого слоя; a — точка для номера, mv — куда уезжает слой */
const OUT={plaster:['#e9e7e2','fine'],gas:['#dddbd5','pore'],wool:['#c4b389','wool'],ceram:['#b67a62','ribs'],top:['#c08a73','cells'],mortar:['#aeaba4','fine'],wood:['#c7a680','wood'],oak:['#b8946c','wood'],film:['#41484f',0],vap:['#a9b0b5',0],gyps:['#e6e7e6','fine'],card:['#c9cbc9',0],conc:['#c3c2be','conc'],steel:['#6a625d',0],gravel:['#b3b0a8','gravel'],sand:['#dccfae','sand'],soil:['#a39683','soil'],grass:['#8b9374','grass'],slate:['#53585e','fine'],memb:['#8f959a','fine'],metal:['#3b4147',0],base:['#b4b1a9','fine'],net:['#8b9094','net'],gap:['#121417',0]};
/* кладка: ряды с перевязкой, швы — тонкая полоса раствора чуть глубже лица. st — нижняя граница, H — верх */
const masonry=(M,mat,x0,x1,y0,H,z0,z1,l,h,j,top)=>{const m=M('mortar'),g=.0025;let y=y0,i=0;while(y<H-.02){const y1=H-y<h+.02?H:y+h-j;let x=x0-(i%2?l/2:0),k=0;while(x<x1-.01){const a=Math.max(x0,x),b=x+l+.012>x1?x1:x+l-j;if(b-a>.02){const o=(i*7+k*3)*.173;M(mat).add(a,b,y,y1,z0,z1,{k:mat==='ceram'?.25:.6,o:mat==='ceram'?0:o,only:top?(ax,s)=>!(ax===1&&s>0):null});if(top)M(top).add(a,b,y1-.0005,y1,z0,z1,{k:[.25,.3],only:(ax,s)=>ax===1&&s>0,o:0})}x+=l;k++}
    m.add(x0+g,x1-g,y,Math.min(H,y+h)-(H-y<h+.02?.004:0),z0+g,z1-g,{k:.6});y+=h;i++}};
const wall=(L,key)=>{const n=L.length,X=.6,tot=L.reduce((s,l)=>s+l[1],0)/1e3,step=n>4?.13:.19,top=1.5,S=[];let z=tot/2;L.forEach(([,mm],i)=>{const d=Math.max(mm,5)/1e3,z1=z,z0=z-mm/1e3,h=top-(n-1-i)*step,last=i===n-1;z=z0;
    S.push({mv:[0,0,((n-1)/2-i)*(n>4?.3:.4)],a:[X,h,(z0+z1)/2],up:1,b(M){
      if(key!=='frame'){if(i===0){M('plaster').add(-X,X,0,h,z1-d,z1);/* сетка видна над краем штукатурки */M('base').add(-X,X,h,h+.07,z1-d,z1-.004);M('net').add(-X,X,h+.004,h+.15,z1-.0065,z1-.006,{k:.32,only:(a,s)=>a===2&&s>0})}
        else if(i===1){for(let y=0,r=0;y<h-.01;y+=.6,r++)for(let x=-X-(r%2?.5:0);x<X;x+=1){const a=Math.max(-X,x)+.001,b=Math.min(X,x+1)-.001;if(b-a>.03)M('wool').add(a,b,y+.001,Math.min(h,y+.6)-.001,z0,z1,{k:.5,o:r*.31+x*.17})}}
        else if(i===2)key==='gas'?masonry(M,'gas',-X,X,0,h,z0,z1,.6,.25,.004):masonry(M,'ceram',-X,X,0,h,z0,z1,.25,.227,.008,'top');
        else M('plaster').add(-X,X,0,h,z1-d,z1,{o:.4})}
      else if(i===0)for(let y=0;y<h-.04;y+=.148)M('oak').add(-X,X,y,Math.min(h,y+.14),z0,z1,{k:[1.1,.42],o:y*3.1});
      else if(i===1)for(const c of[-.575,0,.575])M('wood').add(c-.025,c+.025,0,h,z0,z1,{k:[.8,.3],v:1,o:c});
      else if(i===2)M('film').add(-X,X,0,h,z1-d,z1);
      else if(i===3){for(const c of[-.575,0,.575])M('wood').add(c-.025,c+.025,.05,h+.09,z0,z1,{k:[.8,.3],v:1,o:c*1.7});M('wood').add(-X,X,0,.05,z0,z1,{k:[1,.3]});for(const c of[-.55,.025])M('wool').add(c+.001,c+.524,.051,h,z0+.002,z1-.002,{k:.5,o:c})}
      else if(i===4)M('vap').add(-X,X,0,h,z1-d,z1);
      else{M('gyps').add(-X,X,0,h,z0,z1);M('card').add(-X,X,0,h,z1,z1+.0006,{only:(a,s)=>a===2&&s>0})}}});return last});return{S,az:33,el:15,lim:0}};
/* арматура: две сетки с шагом 200 мм */
const bars=(m,x0,x1,z0,z1,y)=>{const r=.0065;for(let x=x0+.08;x<x1;x+=.2)m.add(x-r,x+r,y-r,y+r,z0,z1);for(let z=z0+.08;z<z1-.03;z+=.2)m.add(x0,x1,y+r,y+3*r,z-r,z+r)};
/* стена на фундаменте: углом слева и сзади, снаружи вата и штукатурка */
const stub=(M,x,z,x1,z1,y,h)=>{const T=.3,w=.1;masonry(M,'gas',x+w,x+w+T,y,y+h,z+w,z1,.6,.25,.004);masonry(M,'gas',x+w+T,x1,y,y+h,z+w,z+w+T,.6,.25,.004);M('wool').add(x+.01,x+w,y,y+h-.12,z+.01,z1,{k:.5});M('wool').add(x+w,x1,y,y+h-.12,z+.01,z+w,{k:.5});M('plaster').add(x,x+.01,y,y+h-.24,z,z1);M('plaster').add(x+.01,x1,y,y+h-.24,z,z+.01)};
const base=key=>{const S=[];let ground;
  if(key===0){const x=-1.1,z=-.9,X=1.4;/* песок, щебень и вата выходят из-под плиты на 10 см, спереди слои сняты ступенями */
    const slab={mv:[0,1.2,0],a:[X,-.05,.3],b(M){M('conc').add(x,X,-.2,.1,z,.3,{k:.8});for(const y of[.03,-.14])bars(M('steel'),x+.05,X,z+.05,.52,y);stub(M,x,z,X,.3,.1,.62)}},
      ins={mv:[0,.8,0],a:[X,-.25,.58],b(M){for(let a=x;a<X;a+=1.2)M('wool').add(a+.001,Math.min(X,a+1.2)-.001,-.3,-.2,z,.58,{k:.5,o:a})}},
      gr={mv:[0,.4,0],a:[X,-.375,.84],b(M){M('gravel').add(x-.1,X,-.45,-.3,z-.1,.84,{k:.62})}},sa={mv:[0,0,0],a:[X,-.55,1.1],b(M){M('sand').add(x-.1,X,-.65,-.45,z-.1,1.1,{k:.6})}};
    S.push(slab,ins,gr,sa);ground=M=>{const s=M('soil'),b=-1.02,x0=-1.6,z0=-1.4;s.add(x0,X,b,-.65,z0,1.1,{k:1});s.add(x0,x-.1,-.65,-.03,z0,1.1,{k:1});s.add(x-.1,X,-.65,-.03,z0,z-.1,{k:1});const g=M('grass');g.add(x0,x-.1,-.03,0,z0,1.1,{k:.5});g.add(x-.1,X,-.03,0,z0,z-.1,{k:.5})}}
  else if(key===1){const x=-1.05,z=-.95,w=.4,X=1.35,Z=1.05;
    S.push({mv:[0,1.05,0],a:[x+w/2,-.5,Z],lf:1,b(M){const c=M('conc');c.add(x,x+w,-1.3,.3,z,Z,{k:.8});c.add(x+w,X,-1.3,.3,z,z+w,{k:.8});stub(M,x+.07-.1,z+.07-.1,X,Z-.25,.3,.5)}},
      {mv:[0,0,0],a:[x+w/2,-1.4,Z],lf:1,b(M){const s=M('sand');s.add(x-.1,x+w+.1,-1.5,-1.3,z-.1,Z,{k:.6});s.add(x+w+.1,X,-1.5,-1.3,z-.1,z+w+.1,{k:.6});s.add(x+w,X,-.18,.02,z+w,Z,{k:.6})}},
      {mv:[0,.72,0],a:[X,.18,.35],b(M){M('conc').add(x+w,X,.12,.24,z+w,.35,{k:.8});bars(M('steel'),x+w+.05,X,z+w+.05,.5,.17)}},{mv:[0,.36,0],a:[X,.07,.7],b(M){M('wool').add(x+w,X,.02,.12,z+w,.7,{k:.5})}});
    ground=M=>{const s=M('soil'),b=-1.72,x0=-1.6,z0=-1.45;s.add(x0,X,b,-1.5,z0,Z,{k:1});s.add(x0,x-.1,-1.5,-.03,z0,Z,{k:1});s.add(x-.1,X,-1.5,-.03,z0,z-.1,{k:1});s.add(x-.1,x,-1.3,-.03,z,Z,{k:1});s.add(x-.1,X,-1.3,-.03,z-.1,z,{k:1});s.add(x+w+.1,X,-1.5,-1.3,z+w+.1,Z,{k:1});s.add(x+w,X,-1.3,-.18,z+w,Z,{k:1});const g=M('grass');g.add(x0,x,-.03,0,z0,Z,{k:.5});g.add(x,X,-.03,0,z0,z,{k:.5})}}
  else{const x=-1,z=-.8,w=.4,X=1.35,Z=1.05,P=[[x+w/2,.72],[x+w/2,z+w/2],[.9,z+w/2]],D=-1.75;/* грунт срезан по осям свай, поэтому сваи видны до низа */
    S.push({mv:[0,.75,0],a:[X,.26,z+w],b(M){const c=M('conc');c.add(x,x+w,.06,.46,z,Z,{k:.8});c.add(x+w,X,.06,.46,z,z+w,{k:.8});stub(M,x-.03,z-.03,X,Z-.25,.46,.5)}},
      {mv:[0,0,0],a:[P[2][0]+.16,-.7,P[2][1]+.05],b(M,R){for(const[a,c]of P)R('conc',a,c,.16,D,.06)}},{mv:[0,0,0],a:[X,.03,z+w],gap:1,b(M){const g=M('gap');g.add(x,x+w,.002,.058,z,Z);g.add(x+w,X,.002,.058,z,z+w)}});
    ground=M=>{const s=M('soil'),b=-1.95,x0=-1.55,z0=-1.35,c=x+w/2,d=z+w/2;s.add(x0,X,b,D,z0,Z,{k:1});s.add(x0,c,D,-.03,z0,Z,{k:1});s.add(c,X,D,-.03,z0,d,{k:1});const g=M('grass');g.add(x0,c,-.03,0,z0,Z,{k:.5});g.add(c,X,-.03,0,z0,d,{k:.5})}}
  return{S,ground,az:32,el:key?14:22,lim:44}};
const roof=(key,nL)=>{const S=[];if(key==='flat'){/* снизу вверх: плита 200 мм, остальное в тех же долях, что на рисунке */const Z=.75,x0=-.95,X=[-.05,.28,.61,.8,1.05],Y=[.2,.214,.46],gp=.36,tp=x=>.5+(x-x0)*.09;
    S.push({mv:[0,4*gp,0],a:[X[0],.62,Z],b(M){const f=p=>[p[0],p[1]+tp(p[0]),p[2]];M('memb').add(x0+.012,X[0],0,.014,-Z,Z,{f});M('memb').add(x0,x0+.012,.46,.9,-Z,Z);M('metal').add(x0-.235,x0+.03,.9,.918,-Z,Z);M('metal').add(x0-.235,x0-.225,.84,.9,-Z,Z);M('metal').add(x0+.02,x0+.03,.86,.9,-Z,Z)}},
      {mv:[0,3*gp,0],a:[X[1],.52,Z],b(M){M('wool').add(x0,X[1],Y[2],Y[2]+.04,-Z,Z,{k:.5,o:.3,f:p=>p[1]>Y[2]+.01?[p[0],tp(p[0]),p[2]]:p})}},
      {mv:[0,2*gp,0],a:[X[2],.34,Z],b(M){for(let z=-Z;z<Z;z+=.6)M('wool').add(x0,X[2],Y[1],Y[2],z+.001,Math.min(Z,z+.6)-.001,{k:.5,o:z})}},
      {mv:[0,gp,0],a:[X[3],.207,Z],b(M){M('vap').add(x0,X[3],Y[0],Y[0]+.008,-Z,Z)}},
      {mv:[0,0,0],a:[X[4],.1,Z],b(M){M('conc').add(x0-.2,X[4],0,.2,-Z,Z,{k:.8});masonry(M,'gas',x0-.2,x0,.2,.9,-Z,Z,.6,.25,.004)}});return{S,az:28,el:20,lim:62}}
  /* скат: x вдоль карниза, z вниз по скату, y поперёк. Каждый нижний слой виден справа из-под верхнего */
  const a=(key==='hip'?27:35)*D2R,L=.78,X=[-.12,.1,.1,.32,.6,.8,1],x0=-.95,gp=.2,R=[-.9,-.32,.26],Y=[.03,.036,.236,.241,.287,.333];
  const put=(i,yy,b)=>S.push({mv:[0,gp*(nL-1-i),0],a:[X[i],yy,L],b});
  put(0,.35,M=>{const m=M('slate');for(let r=0,z=L+.05;z>-L+.02;z-=.31,r++)for(let x=x0-(r%2?.15:0);x<X[0]-.02;x+=.3){const c=Math.max(x0,x)+.002,d=Math.min(X[0],x+.3)-.002,q=Math.max(-L,z-.39);if(d-c>.03)m.add(c,d,0,.016,q,z,{k:.7,o:r*.3+x,f:p=>[p[0],p[1]+Y[5]+.006+(p[2]-q)/.39*.026,p[2]]})}/* водосточный жёлоб у карниза */M('metal').add(x0,X[0]+.12,.2,.215,L+.02,L+.15);M('metal').add(x0,X[0]+.12,.2,.3,L+.14,L+.15);M('metal').add(x0,X[0]+.12,.2,.3,L+.02,L+.03)});
  put(1,.31,M=>{for(let z=L-.03;z>-L;z-=.31)M('wood').add(x0,X[1],Y[4],Y[5],z-.05,z,{k:[.8,.3],o:z})});
  put(2,.264,M=>{for(const x of R)M('wood').add(x,x+.05,Y[3],Y[4],-L,L,{k:[.8,.3],o:x,v:1})});
  put(3,.24,M=>M('film').add(x0,X[3],Y[2],Y[3],-L,L));
  put(4,.136,M=>{for(const x of[...R,.84-.29])M('wood').add(x,x+.05,Y[1],Y[2],-L,L,{k:[.8,.3],o:x*1.3,v:1});for(const x of R.slice(0,2).concat(.26))M('wool').add(x+.051,Math.min(X[4]-.05,x+.579),Y[1]+.002,Y[2]-.002,-L+.002,L-.002,{k:.5,o:x})});
  put(5,.033,M=>M('vap').add(x0,X[5],Y[0],Y[1],-L,L));
  put(6,.015,M=>{for(let z=-L;z<L-.02;z+=.156)M('oak').add(x0,X[6],0,.028,z+.002,z+.154,{k:[1.1,.42],o:z*2})});
  return{S,tilt:a,az:30,el:24,lim:64}};

/* ---------- сцена ---------- g — полотно и рисовальщик от дома (или null), o.onFrame(метки), o.onLost() */
export async function cut(box,{gpu=null,small=false,still=false,back='#e2e6e9',dark=false,onFrame,onLost,onPick,onHover,alive=()=>true}={}){
  const own=!gpu,{canvas,r}=gpu||renderer(),scene=new Scene,cam=new PerspectiveCamera(26,1,.1,60),tex={},root=new Group;scene.add(root);
  const hemi=new HemisphereLight('#ffffff','#a8a49c',1.75),sun=new DirectionalLight('#fffaf2',2.5);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=4;scene.add(hemi,sun,sun.target);
  const floorM=new ShadowMaterial({opacity:.2}),floor=new Mesh(new PlaneGeometry(30,30),floorM);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  let t0=performance.now(),dead=false,lost=false,live=true,raf=0,last=0,w=0,h=0,A=null,sel=-1,hv=-1,bg=new Color(back),n=0;const dpr=Math.min(devicePixelRatio||1,small?1.75:2),gone=()=>dead||lost||!alive(),rest=async()=>{if(performance.now()-t0<8)return;await new Promise(f=>requestAnimationFrame(()=>setTimeout(f,0)));await window.HOLD?.();t0=performance.now()};
  const cur={az:30,el:15,e:0,d:5,y:0},goal={...cur},v=new Vector3;
  const mat=async k=>{const[c,t]=OUT[k];if(t&&!tex[t]){const g=T[t]();for(;;){const s=g.next();if(s.done){tex[t]?s.value.dispose():tex[t]=s.value;break}await rest()}await rest()}const q=k==='net'?new MeshBasicMaterial({color:c,map:tex.net,transparent:true,depthWrite:false}):k==='gap'?new MeshBasicMaterial({color:c,transparent:true,opacity:.34,depthWrite:false}):new MeshLambertMaterial({color:c,map:t?tex[t]:null,side:k==='vap'?DoubleSide:0});q.userData.c=new Color(c);return q};
  /* слой целиком: группа, материалы, коробка для нажатий */
  const layer=async(d,i)=>{const G=new Group,B={},R=[],ms=[];d.b(k=>B[k]||(B[k]=new Box),(k,x,z,rad,y0,y1)=>R.push([k,x,z,rad,y0,y1]));const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],grow=(a,b)=>{for(let q=0;q<3;q++){lo[q]=Math.min(lo[q],a[q]);hi[q]=Math.max(hi[q],b[q])}};
    for(const k in B){const m=new Mesh(B[k].geo(),await mat(k));m.castShadow=k!=='net'&&k!=='gap';m.receiveShadow=true;G.add(m);ms.push(m.material);grow(B[k].lo,B[k].hi);if(k==='gap')m.visible=false;await rest()}
    for(const[k,x,z,rad,y0,y1]of R){const g=new CylinderGeometry(rad,rad,y1-y0,28,1);const m=new Mesh(g,ms.find(q=>q.userData.k===k)||Object.assign(await mat(k),{userData:{k,c:new Color(OUT[k][0])}}));m.position.set(x,(y0+y1)/2,z);m.castShadow=m.receiveShadow=true;G.add(m);if(!ms.includes(m.material))ms.push(m.material);grow([x-rad,y0,z-rad],[x+rad,y1,z+rad])}
    return{G,ms,lo,hi,d,i,k:1}};
  const drop=a=>{if(!a)return;root.remove(a.R);a.R.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})};
  const corners=(a,e)=>{const o=[];for(const l of a.L){const s=l.d?l.d.mv:[0,0,0];for(const x of[l.lo[0],l.hi[0]])for(const y of[l.lo[1],l.hi[1]])for(const z of[l.lo[2],l.hi[2]])o.push(v.set(x+s[0]*e,y+s[1]*e,z+s[2]*e).applyMatrix4(a.R.matrix).toArray())}return o};
  /* расстояние одинаковое при любом повороте, чтобы образец не дышал */
  const fit=()=>{if(!A||!w)return;const ta=Math.tan(13*D2R)*w/h*.86,tv=Math.tan(13*D2R)*.8,q=e=>{const c=corners(A,e),y0=Math.min(...c.map(p=>p[1])),y1=Math.max(...c.map(p=>p[1])),y=(y0+y1)/2;let d=0;for(const a of A.lim?[-A.lim,-A.lim/2,0,A.lim/2,A.lim].map(k=>A.az+k*.7):[0,45,90,135])d=Math.max(d,away(c,[0,y,0],a,A.el,ta,tv));return[d,y]};A.f=[q(0),q(1)]};
  const paint=()=>{if(!A)return;for(const l of A.L){const on=sel<0||l.i===sel,soft=sel<0&&hv===l.i;for(const m of l.ms){m.color.copy(m.userData.c);if(!on)m.color.lerp(bg,.72).multiplyScalar(.9);else if(soft)m.color.multiplyScalar(1.12)}if(l.d&&l.d.gap)l.G.children[0].visible=l.i===sel||hv===l.i}};
  const place=()=>{const e=io(cur.e),q=A.f,d=lerp(q[0][0],q[1][0],e),y=lerp(q[0][1],q[1][1],e),a=cur.az*D2R,b=cur.el*D2R;cam.aspect=w/h;cam.position.set(Math.sin(a)*Math.cos(b)*d,y+Math.sin(b)*d,Math.cos(a)*Math.cos(b)*d);cam.lookAt(0,y,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    for(const l of A.L)if(l.d)l.G.position.set(l.d.mv[0]*e,l.d.mv[1]*e,l.d.mv[2]*e);A.R.updateMatrixWorld(true);sun.target.position.set(0,y,0);sun.position.set(-3.2,y+6.4,4.6);const c=sun.shadow.camera,s=A.size;if(c.right!==s){c.left=c.bottom=-s;c.right=c.top=s;c.near=.5;c.far=20;c.updateProjectionMatrix()}};
  /* где на экране край слоя: туда страница ставит номер */
  const tags=()=>A.L.filter(l=>l.d).map(l=>{v.set(...l.d.a).applyMatrix4(l.G.matrixWorld).project(cam);return{i:l.i,x:(v.x+1)/2*w,y:(1-v.y)/2*h,up:!!l.d.up,lf:!!l.d.lf}});
  const draw=()=>{if(!A||!w)return;place();r.shadowMap.needsUpdate=true;r.setClearColor(bg,1);r.render(scene,cam);onFrame&&onFrame(tags(),api)};
  const tick=t=>{raf=0;if(!live||gone()||!A||!w)return;const dt=last?Math.min(t-last,60):16;last=t;let more=false;const k=1-Math.exp(-dt/110);for(const n of['az','el'])if(cur[n]!==goal[n]){cur[n]=still||Math.abs(goal[n]-cur[n])<.02?goal[n]:lerp(cur[n],goal[n],k);more=true}
    if(cur.e!==goal.e){const m=dt*(goal.fast?1/160:1/1050),d=goal.e-cur.e;cur.e=still||Math.abs(d)<=m?goal.e:cur.e+Math.sign(d)*m;more=true}draw();more?kick():last=0};
  const kick=()=>{if(!raf&&live&&!gone())raf=requestAnimationFrame(tick)};
  const resize=()=>{const W=box.clientWidth,H=box.clientHeight;if(!W||!H||W===w&&H===h)return;w=W;h=H;r.setPixelRatio(dpr);r.setSize(w,h,false);fit();draw()};
  /* нажатие: луч против коробок слоёв; среди пересечённых ближайшая */
  const hit=(x,y)=>{if(!A)return-1;const o=cam.position,d=v.set(x/w*2-1,1-y/h*2,.5).unproject(cam).sub(o).normalize().clone();let b=[1e9,-1];for(const l of A.L){if(!l.d)continue;const m=l.G.matrixWorld.clone().invert(),p=o.clone().applyMatrix4(m),q=o.clone().add(d).applyMatrix4(m).sub(p);let t0=0,t1=1e9;const O=p.toArray(),Q=q.toArray();for(let i=0;i<3;i++){const pad=.012;if(Math.abs(Q[i])<1e-6){if(O[i]<l.lo[i]-pad||O[i]>l.hi[i]+pad)t1=-1;continue}const a=(l.lo[i]-pad-O[i])/Q[i],c=(l.hi[i]+pad-O[i])/Q[i];t0=Math.max(t0,Math.min(a,c));t1=Math.min(t1,Math.max(a,c))}if(t1>=t0&&t0<b[0])b=[t0,l.i]}return b[1]};
  let g=null;const xy=e=>{const b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},dn=e=>{if(e.button||g)return;g={id:e.pointerId,x:e.clientX,y:e.clientY,az:goal.az,el:goal.el,far:0,t:e.timeStamp};try{box.setPointerCapture(e.pointerId)}catch(x){}},
    mv=e=>{if(!g){if(e.pointerType==='mouse'){const i=hit(...xy(e));if(i!==hv){hv=i;box.style.cursor=i<0?'grab':'pointer';paint();kick();onHover&&onHover(i)}}return}if(e.pointerId!==g.id)return;g.far=Math.max(g.far,Math.hypot(e.clientX-g.x,e.clientY-g.y));if(g.far<8)return;turn(g.az-(e.clientX-g.x)*.35,e.pointerType==='mouse'?g.el+(e.clientY-g.y)*.25:goal.el)},
    up=e=>{if(!g||e.pointerId!==g.id)return;const q=g;g=null;if(e.type==='pointerup'&&q.far<8&&e.timeStamp-q.t<400)onPick&&onPick(hit(...xy(e)))},lv=()=>{if(hv>=0){hv=-1;paint();kick();onHover&&onHover(-1)}};
  const turn=(az,el=goal.el)=>{goal.az=A&&A.lim?clamp(az,A.az-A.lim,A.az+A.lim):az;goal.el=clamp(el,4,58);kick()};
  box.addEventListener('pointerdown',dn);box.addEventListener('pointermove',mv);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);box.addEventListener('pointerleave',lv);
  const onL=e=>{e.preventDefault();lost=true;onLost&&onLost()};canvas.addEventListener('webglcontextlost',onL);const ro=new ResizeObserver(resize),vis=()=>{last=0;if(!document.hidden)kick()};document.addEventListener('visibilitychange',vis);
  const api={canvas,get apart(){return goal.e},get now(){return cur.e},get size(){return A?A.L.length:0},
    /* показать образец: kind — wall, base, roof; key — материал; L — слои со страницы */
    async show(kind,key,L){const my=++n,q=kind==='wall'?wall(L,key):kind==='base'?base(key):roof(key,L.length),R=new Group,a={R,L:[],az:q.az,el:q.el,lim:q.lim};if(q.tilt){R.rotation.x=q.tilt;R.updateMatrix()}
      for(let i=0;i<q.S.length;i++){const l=await layer(q.S[i],i);if(gone()||my!==n){l.G.traverse(m=>{m.geometry&&m.geometry.dispose();m.material&&m.material.dispose()});drop(a);return false}a.L.push(l);R.add(l.G)}
      if(q.ground){const l=await layer({b:q.ground,mv:[0,0,0]},-1);if(gone()||my!==n){R.add(l.G);drop(a);return false}l.d=null;l.i=-2;a.L.push(l);R.add(l.G)}
      /* образец стоит по центру, низ на полу */R.updateMatrix();a.L.forEach(l=>{if(!l.d)l.d0=1});const c=corners(a,0),mm=i=>[Math.min(...c.map(p=>p[i])),Math.max(...c.map(p=>p[i]))],[x0,x1]=mm(0),[y0]=mm(1),[z0,z1]=mm(2);R.position.set(-(x0+x1)/2,-y0,-(z0+z1)/2);R.updateMatrix();a.size=Math.hypot(x1-x0,z1-z0)*.75+1.2;
      const o=A,same=o&&o.kind===kind;a.kind=kind;A=a;drop(o);root.add(R);sel=hv=-1;if(!same){goal.az=cur.az=a.az;goal.el=cur.el=a.el;cur.e=goal.e}else turn(goal.az);fit();paint();
      const ms=[];R.traverse(m=>m.material&&ms.push(m));for(const m of ms){if(gone()||my!==n)return false;try{await r.compileAsync(m,cam,scene)}catch(e){}await rest()}for(const k in tex){r.initTexture(tex[k]);await rest()}t0=0;await rest();if(gone()||my!==n)return false;draw();return true},
    spread(e,fast){goal.e=clamp(e);goal.fast=!!fast;kick()},pick(i){sel=i;paint();kick()},light(i){hv=i;paint();kick()},turn(d){turn(goal.az+d)},home(){goal.az=A.az;goal.el=A.el;kick()},
    theme(c,d){bg.set(c);hemi.color.set(d?'#dfe6ec':'#ffffff');hemi.groundColor.set(d?'#4c5257':'#a8a49c');hemi.intensity=d?1.25:1.75;sun.intensity=d?2.1:2.5;floorM.opacity=d?.42:.2;paint();kick()},
    live(on){if(on===live)return;live=on;last=0;if(on)kick()},info:()=>({calls:r.info.render.calls,tris:r.info.render.triangles,geo:r.info.memory.geometries,tex:r.info.memory.textures}),
    /* уходя, отдаём полотно обратно: детали и картинки образца удалены. own — полотно было своё, его можно передать дому */
    dispose(){if(dead)return null;dead=true;cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',vis);canvas.removeEventListener('webglcontextlost',onL);for(const[t,f]of[['pointerdown',dn],['pointermove',mv],['pointerup',up],['pointercancel',up],['pointerleave',lv]])box.removeEventListener(t,f);box.style.cursor='';drop(A);A=null;for(const k in tex)tex[k].dispose();floor.geometry.dispose();floorM.dispose();sun.shadow.map&&sun.shadow.map.dispose();r.renderLists.dispose();canvas.remove();canvas.style.pointerEvents='';return lost||!own?null:{canvas,r}}};
  api.theme(back,dark);Object.assign(canvas.style,{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none',touchAction:''});box.appendChild(canvas);ro.observe(box);resize();t0=0;await rest();return gone()?(api.dispose(),null):api}
