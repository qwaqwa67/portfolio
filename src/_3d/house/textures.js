/* маленькие текстуры, нарисованные кодом */
import{CanvasTexture,SRGBColorSpace,RepeatWrapping}from'three';
import{rng,clamp}from'./util.js';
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
/* кирпич: цвет подобран так, чтобы стена вместе со швами в среднем совпала с образцом */
export const brick=c=>mk(512,512,(x,w,h)=>{const r=rng(41),R=26,C=8,bh=h/R,bw=w/C,lin=v=>(v/255)**2.2,srgb=v=>255*clamp(v)**(1/2.2),A=[1,3,5].map(i=>lin(parseInt(c.slice(i,i+2),16))),lum=(A[0]+A[1]+A[2])/3,mo=A.map((v,i)=>v*.62+(lum>.3?.2:.05)*[1,.95,.88][i]*.6),f=1-(bw-2.6)*(bh-2.6)/(bw*bh),Br=A.map((v,i)=>Math.max(0,(v-f*mo[i])/(1-f)));
  x.fillStyle=`rgb(${mo.map(v=>srgb(v)|0)})`;x.fillRect(0,0,w,h);
  for(let i=0;i<R;i++){const ks=Array.from({length:C},()=>.78+r()*.44);for(let j=-1;j<C;j++){const k=ks[(j+C)%C],X=(j+(i&1?.5:0))*bw;if(j<0&&!(i&1))continue;x.fillStyle=`rgb(${Br.map(v=>srgb(v*k)|0)})`;x.fillRect(X+1.3,i*bh+1.3,bw-2.6,bh-2.6)}}},true);

/* луг: короткие штрихи травы, яркость почти ровная */
export const lawn=()=>mk(256,256,(x,w,h)=>{const r=rng(4);x.fillStyle=g(238);x.fillRect(0,0,w,h);x.lineCap='round';for(let i=0;i<3400;i++){const v=202+r()*53|0,a=r()*w,b=r()*h,d=r()*6-3,l=3+r()*5;x.strokeStyle=`rgba(${v},${v},${v},.55)`;x.lineWidth=.8+r();for(const p of a<9?[0,w]:a>w-9?[0,-w]:[0])for(const q of b<9?[0,h]:b>h-9?[0,-h]:[0]){x.beginPath();x.moveTo(a+p,b+q);x.lineTo(a+p+d,b+q-l);x.stroke()}}},true);
/* срез земли: дёрн, чернозём, суглинок, глина с прослойками. 8 × 3,6 м, по ширине без шва */
export const soil=()=>mk(1024,460,(x,w,h)=>{const r=rng(52),m=h/3.6,wv=(d,a,n,s)=>i=>(d+a*Math.sin(i/w*6.2832*n+s)+a*.5*Math.sin(i/w*6.2832*(n*2+3)+s*2))*m;
  const lay=(f,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=4)x.lineTo(i,f(i));x.lineTo(w,h);x.fill()};
  x.fillStyle='#4b3a2d';x.fillRect(0,0,w,h);const L=[wv(.52,.05,3,1),wv(.94,.07,2,2.4),wv(1.42,.08,3,.4),wv(1.98,.07,2,4),wv(2.5,.06,3,3)];['#7d5b41','#a57b55','#c0966a','#a98d72','#8d8075'].forEach((c,i)=>lay(L[i],c));
  for(let i=0;i<9;i++){const f=wv(.78+i*.21+r()*.08,.035,2+i%3,r()*6);x.strokeStyle=i%2?'rgba(70,46,28,.2)':'rgba(255,232,196,.2)';x.lineWidth=2+r()*4;x.beginPath();for(let k=0;k<=w;k+=6)x.lineTo(k,f(k));x.stroke()}
  for(let i=0;i<2600;i++){x.fillStyle=`rgba(${r()<.5?'45,30,20':'255,236,206'},${.05+r()*.13})`;const s=1+r()*2.4;x.fillRect(r()*w,r()*h,s,s*.7)}
  for(let i=0;i<64;i++){const a=r()*w,b=(.6+r()*r()*2.8)*m,s=3+r()*8;for(const p of[-w,0,w]){x.fillStyle='rgba(52,36,26,.4)';x.beginPath();x.ellipse(a+p+1,b+2,s,s*.68,.2,0,7);x.fill();x.fillStyle=['#a99c8c','#c4b8a6','#8f8478'][i%3];x.beginPath();x.ellipse(a+p,b,s,s*.66,.2,0,7);x.fill();x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.ellipse(a+p-s*.2,b-s*.22,s*.55,s*.26,.2,0,7);x.fill()}}
  x.lineWidth=1.3;for(let i=0;i<70;i++){let a=r()*w,b=.1*m;x.strokeStyle='rgba(196,164,122,.38)';x.beginPath();x.moveTo(a,b);for(let k=0;k<5;k++){a+=r()*12-6;b+=(.04+r()*.06)*m;x.lineTo(a,b)}x.stroke()}
  for(let i=0;i<w;i+=2){const l=(.13+r()*.13)*m;x.fillStyle=['#7f9f4c','#6d8c42','#93b45c'][r()*3|0];x.beginPath();x.moveTo(i-3,0);x.lineTo(i+4,0);x.lineTo(i+r()*5-2,l);x.fill()}},true);
/* кора берёзы, она же едва заметна на сосне и ветках */
export const bark=()=>mk(64,256,(x,w,h)=>{const r=rng(61);x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<46;i++){x.fillStyle=`rgba(38,34,32,${.35+r()*.5})`;const s=4+r()*20;x.fillRect(r()*w-s/2,r()*h,s,1.5+r()*4)}for(let i=0;i<26;i++){x.fillStyle='rgba(120,110,100,.14)';x.fillRect(0,r()*h,w,1+r()*3)}},true);
/* черепица: сверху тень от следующего ряда, внизу светлая кромка */
export const slate=()=>mk(64,64,(x,w,h)=>{const r=rng(71),l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,g(150));l.addColorStop(.3,g(222));l.addColorStop(.86,g(244));l.addColorStop(.95,g(255));l.addColorStop(1,g(205));x.fillStyle=l;x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(${r()<.5?0:255},${r()<.5?0:255},${r()<.5?0:255},.05)`;x.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,0,1.5,h);x.fillRect(w-1.5,0,1.5,h)});
/* рельеф кирпичной кладки: шов глубже */
export const brickB=()=>mk(512,512,(x,w,h)=>{const r=rng(43),R=26,C=8,bh=h/R,bw=w/C;x.fillStyle=g(90);x.fillRect(0,0,w,h);for(let i=0;i<R;i++)for(let j=-1;j<C;j++){if(j<0&&!(i&1))continue;x.fillStyle=g(214+r()*36|0);x.fillRect((j+(i&1?.5:0))*bw+1.6,i*bh+1.6,bw-3.2,bh-3.2)}},true);
/* планка: вертикальные волокна без сучков, чтобы повтор не бросался в глаза */
export const plank=()=>mk(128,512,(x,w,h)=>{const r=rng(83);x.fillStyle=g(236);x.fillRect(0,0,w,h);for(let i=0;i<150;i++){const a=r()*w,v=r()<.5?'92,60,32':'255,246,232';x.strokeStyle=`rgba(${v},${.05+r()*.13})`;x.lineWidth=.7+r()*2.2;x.beginPath();x.moveTo(a,-4);x.bezierCurveTo(a+r()*9-4,h*.3,a+r()*9-4,h*.7,a+r()*7-3,h+4);x.stroke()}},true);
/* пятно от светильника на стене: узкое сверху, шире и слабее книзу */
export const scal=()=>mk(128,256,(x,w,h)=>{const d=x.createImageData(w,h);for(let j=0;j<h;j++){const v=j/h,s=.09+.3*Math.sqrt(v),f=Math.min(1,v/.05)*Math.pow(1-v,1.5);for(let i=0;i<w;i++){const u=(i+.5)/w-.5,q=Math.exp(-Math.pow(Math.abs(u)/s,2.6)*1.5)*f*Math.min(1,(.5-Math.abs(u))/.08),k=(j*w+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255*q;d.data[k+3]=255}}x.putImageData(d,0,0)});
