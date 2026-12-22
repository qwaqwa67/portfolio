/* маленькие текстуры, нарисованные кодом */
import{CanvasTexture,SRGBColorSpace,RepeatWrapping}from'three';
import{rng}from'./util.js';
const mk=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=RepeatWrapping}return t};
const g=v=>`rgb(${v},${v},${v})`;
export const noise=(seed,lo,hi,dot,n,rep=true)=>mk(256,256,(x,w,h)=>{const r=rng(seed);x.fillStyle=g((lo+hi)/2|0);x.fillRect(0,0,w,h);
  for(let i=0;i<n;i++){const v=lo+r()*(hi-lo)|0,s=dot*(.5+r()),a=r()*w,b=r()*h;x.fillStyle=g(v);for(const p of[-w,0,w])for(const q of[-h,0,h]){if(a+p<-s||a+p>w+s||b+q<-s||b+q>h+s)continue;x.beginPath();x.ellipse(a+p,b+q,s,s*(.6+r()*.4),r()*3,0,7);x.fill()}}},rep);
export const block=()=>mk(128,64,(x,w,h)=>{const r=rng(5);x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<520;i++){x.fillStyle=`rgba(120,116,105,${.05+r()*.16})`;x.fillRect(r()*w,r()*h,1+r()*1.6,1+r()*1.6)}
  x.strokeStyle='rgba(112,106,96,.75)';x.lineWidth=2.4;x.strokeRect(0,0,w,h)});
export const plaster=()=>noise(9,240,255,1.4,5200);
export const wool=()=>mk(256,256,(x,w,h)=>{const r=rng(3);x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){x.strokeStyle=`rgba(${r()<.5?'110,90,40':'255,255,255'},${.10+r()*.22})`;x.lineWidth=1;const a=r()*w,b=r()*h;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+r()*30-15,b+r()*12-6,a+r()*46-23,b+r()*16-8);x.stroke()}},true);
export const glue=()=>mk(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle=i%2?'#d3d0ca':'#f6f4f0';x.fillRect(0,i*8,w,8);x.fillStyle='rgba(0,0,0,.14)';x.fillRect(0,i*8+6.5,w,1.5)}},true);
export const mesh=()=>mk(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,h);x.moveTo(0,i*16);x.lineTo(w,i*16);x.stroke()}},true);
export const glass=()=>mk(128,128,(x,w,h)=>{const l=x.createLinearGradient(0,0,w*.7,h);l.addColorStop(0,'#b9c8cc');l.addColorStop(.42,'#8b9ea6');l.addColorStop(.43,'#a9bac0');l.addColorStop(.58,'#9fb2b8');l.addColorStop(.59,'#7f929a');l.addColorStop(1,'#66777f');x.fillStyle=l;x.fillRect(0,0,w,h)});
/* свет в окне вечером: лампа, шторы, подоконник */
export const glow=()=>mk(128,128,(x,w,h)=>{const l=x.createRadialGradient(w*.56,h*.3,4,w*.5,h*.45,w*.8);l.addColorStop(0,'#fff3cf');l.addColorStop(.3,'#ffd58d');l.addColorStop(1,'#c9823a');x.fillStyle=l;x.fillRect(0,0,w,h);
  for(const[a,b]of[[0,.17],[.84,1]]){for(let i=0;i<4;i++){x.fillStyle=i%2?'rgba(140,84,36,.34)':'rgba(170,104,48,.24)';x.fillRect((a+(b-a)*i/4)*w,0,(b-a)*w/4+1,h)}}
  x.fillStyle='rgba(120,70,30,.4)';x.fillRect(0,h*.86,w,h*.14)});
/* мягкая тень участка на столе: прямоугольник с размытым краем */
export const soft=()=>mk(128,128,(x,w,h)=>{const d=x.createImageData(w,h),m=26;for(let i=0;i<w*h;i++){const X=Math.max(0,m-Math.min(i%w,w-1-i%w)),Y=Math.max(0,m-Math.min(i/w|0,h-1-(i/w|0))),k=Math.max(0,1-Math.hypot(X,Y)/m);d.data[i*4+3]=255*k*k*(3-2*k)}x.putImageData(d,0,0)});
export const spot=()=>mk(128,128,(x,w,h)=>{const l=x.createRadialGradient(64,64,0,64,64,64);l.addColorStop(0,'rgba(255,255,255,1)');l.addColorStop(.45,'rgba(255,255,255,.38)');l.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=l;x.fillRect(0,0,w,h)});
/* керамический блок с бороздками, лист OSB, доска и кирпич */
export const ceram=()=>mk(128,64,(x,w,h)=>{const r=rng(15);x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle=`rgba(80,30,12,${i%2?.2:.05})`;x.fillRect(i*8,0,4,h)}for(let i=0;i<200;i++){x.fillStyle=`rgba(70,30,15,${r()*.14})`;x.fillRect(r()*w,r()*h,2,2)}x.strokeStyle='rgba(120,108,98,.85)';x.lineWidth=3;x.strokeRect(0,0,w,h)});
export const osb=()=>mk(256,256,(x,w,h)=>{const r=rng(21);x.fillStyle='#fbf3e6';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.save();x.translate(r()*w,r()*h);x.rotate(r()*3.1);x.fillStyle=`rgba(${r()<.6?'140,98,48':'255,250,238'},${.06+r()*.16})`;x.fillRect(-13,-2.5,26,5);x.restore()}x.strokeStyle='rgba(96,66,34,.6)';x.lineWidth=2.5;x.strokeRect(0,0,w,h)});
export const wood=()=>mk(256,256,(x,w,h)=>{const r=rng(31),n=16,s=h/n;for(let i=0;i<n;i++){const v=226+r()*29|0;x.fillStyle=g(v);x.fillRect(0,i*s,w,s);for(let k=0;k<7;k++){x.fillStyle=`rgba(70,44,20,${.03+r()*.07})`;x.fillRect(0,i*s+r()*s,w,1)}x.fillStyle='rgba(40,26,14,.42)';x.fillRect(0,i*s+s-2,w,2)}},true);
export const brick=c=>mk(512,512,(x,w,h)=>{const r=rng(41),R=26,C=8,bh=h/R,bw=w/C,[a,b,d]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));x.fillStyle=(a+b+d)/3>150?'#d8d2c6':'#bdb5a9';x.fillRect(0,0,w,h);
  for(let i=0;i<R;i++){const ks=Array.from({length:C},()=>.86+r()*.24);for(let j=-1;j<C;j++){const k=ks[(j+C)%C],X=(j+(i&1?.5:0))*bw;if(j<0&&!(i&1))continue;x.fillStyle=`rgb(${Math.min(255,a*k)|0},${Math.min(255,b*k)|0},${Math.min(255,d*k)|0})`;x.fillRect(X+1.3,i*bh+1.3,bw-2.6,bh-2.6)}}},true);
