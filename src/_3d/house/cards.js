/* Картинки растений для карточек: трава, лес на горизонте, ветки ближних деревьев. Рисуются кодом при запуске.
   Каждая картинка из двух холстов: цвет без прозрачности (иначе у листьев тёмная кайма) и отдельно форма. */
import{CanvasTexture,SRGBColorSpace,NoColorSpace}from'three';
import{rng,lerp}from'./util.js';
const TAU=Math.PI*2,hex=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return`rgb(${x.map((v,i)=>v+(y[i]-v)*t|0)})`};
/* draw(кисть, цвет) вызывается дважды с одинаковым зерном: сначала красим, потом тем же движением рисуем форму белым */
function*two(w,h,bg,steps){const cs=[0,1].map(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}),X=cs.map(c=>c.getContext('2d'));X[0].fillStyle=bg;X[0].fillRect(0,0,w,h);X[1].fillStyle='#000';X[1].fillRect(0,0,w,h);
  for(const s of steps){for(const k of[0,1])s(X[k],k?()=>'#fff':c=>c);yield}
  return cs.map((c,k)=>{const t=new CanvasTexture(c);t.colorSpace=k?NoColorSpace:SRGBColorSpace;t.anisotropy=k?1:4;return t})}
/* трава: четыре клетки в ряд. 0, 1 — луг, 2 — луг с колосками, 3 — газон. Цвет серый, оттенок задаёт сама травинка */
export function*grassCards(){const S=256,g=v=>`rgb(${v|0},${v|0},${v*.97|0})`;
  const blade=(x,c,R,cx,base,len,lean,w)=>{const a=cx+lean,b=base-len;x.fillStyle=(()=>{const l=x.createLinearGradient(0,base,0,b);l.addColorStop(0,c(g(118)));l.addColorStop(.45,c(g(188)));l.addColorStop(1,c(g(246)));return l})();x.beginPath();x.moveTo(cx-w,base);x.quadraticCurveTo(cx-w*.8+lean*.15,base-len*.6,a,b);x.quadraticCurveTo(cx+w*.8+lean*.15,base-len*.6,cx+w,base);x.fill()};
  const cell=(i,n,l0,l1,sp,ears)=>(x,c)=>{const R=rng(100+i),o=i*S;x.save();x.beginPath();x.rect(o+1,0,S-2,S);x.clip();for(let k=0;k<n;k++){const f=R(),q=(R()+R()-1)*.5;blade(x,c,R,o+S*(.5+q*sp),S+4,S*lerp(l0,l1,f)*(1-Math.abs(q)*.7),(q*1.1+(R()-.5)*.35)*S*.42*f,2.6+R()*2.4)}
    for(let k=0;k<ears;k++){const q=(R()-.5)*.62,h=S*(.8+R()*.17),a=o+S*(.5+q)+q*34,b=o+S*(.5+q*.6);x.strokeStyle=c('#cdc7ae');x.lineWidth=2.6;x.beginPath();x.moveTo(b,S);x.quadraticCurveTo(b,S-h*.6,a,S-h);x.stroke();x.fillStyle=c('#e9dfc0');for(let j=0;j<7;j++){x.beginPath();x.ellipse(a-q*j*2.4+(j&1?3:-3),S-h+j*6.4,2.9,5.4,(j&1?-.4:.4),0,TAU);x.fill()}}x.restore()};
  return yield*two(S*4,S,g(170),[cell(0,46,.4,.95,.86,0),cell(1,38,.3,.8,.92,0),cell(2,34,.35,.72,.86,5),cell(3,74,.5,.96,.97,0)])}
/* мазок хвои или листвы: облачко штрихов, снизу темнее, сверху светлее */
const puff=(x,c,R,X,Y,rx,ry,n,len,lw,lo,hi,up)=>{x.lineCap='round';for(let i=0;i<n;i++){const a=R()*TAU,k=Math.sqrt(R()),px=X+Math.cos(a)*k*rx,py=Y+Math.sin(a)*k*ry,t=Math.max(0,Math.min(1,.5-(py-Y)/ry*.42+(R()-.5)*.5-(px-X)/rx*.12)),b=up?-Math.PI/2+(px-X)/rx*1.1+(R()-.5)*1.5:R()*TAU,l=len*(.6+R()*.7);x.strokeStyle=c(hex(lo,hi,t));x.lineWidth=lw*(.7+R()*.6);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(b)*l,py+Math.sin(b)*l);x.stroke()}};
const limb=(x,c,x0,y0,x1,y1,w0,w1,col)=>{const a=Math.atan2(y1-y0,x1-x0)+Math.PI/2,C=Math.cos(a),S=Math.sin(a);x.fillStyle=col;x.beginPath();x.moveTo(x0-C*w0,y0-S*w0);x.lineTo(x1-C*w1,y1-S*w1);x.lineTo(x1+C*w1,y1+S*w1);x.lineTo(x0+C*w0,y0+S*w0);x.fill()};
/* лес: шесть деревьев в ряд, четыре сосны и две берёзы */
export const TREES=6;
export function*forestCards(k=1){const w=256*k,h=512*k,st=[];
  const pine=(i,s)=>(x,c)=>{const R=rng(300+i*7+s),o=(i+.5)*w,lean=(R()-.5)*w*.1,X=t=>o+lean*t*t,Y=t=>h*(1-t*.97);if(!s){const l=x.createLinearGradient(0,h,0,h*.2);l.addColorStop(0,c('#4a4038'));l.addColorStop(.35,c('#7a5b45'));l.addColorStop(.8,c('#a8754c'));limb(x,c,X(0),h,X(.5),Y(.5),w*.03,w*.02,l);limb(x,c,X(.5),Y(.5),X(.93),Y(.93),w*.02,w*.007,l);
      for(let j=0;j<9;j++){const t=.5+j*.045,d=j&1?1:-1;limb(x,c,X(t),Y(t),X(t)+d*w*(.2+R()*.12)*(1.1-t*.6),Y(t+.035),w*.008,w*.003,c('#7a5a44'))}return}
    const n=15;for(let j=0;j<n;j++){if(j%3!==s-1)continue;const t=.5+j/n*.47,q=Math.sin(Math.PI*(.12+.8*(j/n)))*.34*w*(.8+R()*.4),a=X(t)+(R()-.5)*2*q*.8,rx=w*(.13+R()*.07)*(1.15-t*.4);puff(x,c,R,a,Y(t),rx,h*(.026+R()*.014),230,h*.013,1.5*k,'#2c3d33','#71855e',1)}};
  const birch=(i,s)=>(x,c)=>{const R=rng(500+i*9+s),o=(i+.5)*w,lean=(R()-.5)*w*.12,X=t=>o+lean*t*t,Y=t=>h*(1-t*.9);if(!s){limb(x,c,X(0),h,X(.9),Y(.9),w*.02,w*.004,c('#cfccc3'));x.fillStyle=c('#4a4844');for(let j=0;j<16;j++)x.fillRect(X(.03+j*.05)-w*.014+R()*w*.012,Y(.03+j*.05),w*.012,h*.004);return}
    const n=18;for(let j=0;j<n;j++){if(j%3!==s-1)continue;const t=.3+j/n*.66,q=Math.sin(Math.PI*(.2+.76*(j/n)))*.3*w,a=X(t)+(R()-.5)*2*q;puff(x,c,R,a,Y(t),w*(.12+R()*.06),h*(.045+R()*.02),210,h*.008,1.9*k,'#46573a','#9aa76c',0)}};
  for(let i=0;i<TREES;i++)for(let s=0;s<4;s++)st.push(i===2||i===5?birch(i,s):pine(i,s));
  return yield*two(w*TREES,h,'#4f6048',st)}
/* ветка растёт снизу вверх: стебель, боковые побеги, на них листья или хвоя. 0 — берёза, 1 — сосна, 2 — куст */
export function*twigCards(){const S=256,leaf=(x,X,Y,a,l,w,col)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.4,-w,l,0);x.quadraticCurveTo(l*.4,w,0,0);x.fill();x.restore()};
  const spray=(i,n,len,lw,draw)=>(x,c)=>{const R=rng(700+i),o=i*S;x.save();x.beginPath();x.rect(o+1,1,S-2,S-2);x.clip();x.lineCap='round';const P=(t,b)=>[o+S*.5+b*t*S*.12+Math.sin(t*3+i)*5,S-t*S*.86];
    for(let k=0;k<n;k++){const f=k/(n-1),t=.1+f*.86,d=k&1?1:-1,[X,Y]=P(t,1),a=-Math.PI/2+d*lerp(1.15,.25,f)*(.8+R()*.4),l=S*len*(.65+R()*.5)*(1.08-f*.5),ex=X+Math.cos(a)*l,ey=Y+Math.sin(a)*l+l*.12;x.strokeStyle=c('#7b6a55');x.lineWidth=2.2;x.beginPath();x.moveTo(X,Y);x.lineTo(ex,ey);x.stroke();draw(x,c,R,X,Y,ex,ey,a,l)}
    x.strokeStyle=c('#6d5a47');x.lineWidth=lw;x.beginPath();x.moveTo(...P(0,1));for(let t=.1;t<=.96;t+=.1)x.lineTo(...P(t,1));x.stroke();x.restore()};
  const leaves=(n,l,w,lo,hi)=>(x,c,R,X,Y,ex,ey,a)=>{for(let k=0;k<n;k++){const f=(k+.6)/n,s=k&1?1:-1,b=a+s*(.5+R()*.9)+.15;leaf(x,X+(ex-X)*f+(R()-.5)*7,Y+(ey-Y)*f+(R()-.5)*7,b,l*(.7+R()*.55),w*(.75+R()*.5),c(hex(lo,hi,R()*.7+f*.3)))}};
  const needles=(x,c,R,X,Y,ex,ey,a,l)=>{const n=Math.round(l*.95);x.lineWidth=2;for(let k=0;k<n;k++){const f=k/n,s=k&1?1:-1,b=a+s*(.35+R()*.5)*(1.1-f*.6),m=S*(.075+R()*.045),q=X+(ex-X)*f,r=Y+(ey-Y)*f;x.strokeStyle=c(hex('#3a5240','#7f9566',R()*.75+f*.25));x.beginPath();x.moveTo(q,r);x.lineTo(q+Math.cos(b)*m,r+Math.sin(b)*m);x.stroke()}};
  return yield*two(S*3,S,'#667a49',[spray(0,11,.4,3,leaves(9,25,8.5,'#5b7340','#a5b374')),spray(1,11,.36,5,needles),spray(2,13,.36,3,leaves(10,23,8,'#4c653d','#8a9c62'))])}
