/* Главная, договор: посетитель расписывается сам, пальцем или мышью. Чернила: быстрая линия тоньше, медленная толще, лист чуть наклоняется за рукой.
   Место подписи невысокое. Если палец просто листает страницу и начал с этого места, штрих убираем и листаем дальше */
import{clamp,mix,calm,h,loop,spring}from'./lib.js';
const INK='#1d2f6f';
export function start(box,{sheet,date}){
  const cv=h('canvas'),ln=h('div','sg-l','<span class="sg-n">Заказчик</span><span class="sg-h" role="status">Распишитесь здесь</span>'),er=h('button','sg-x','Стереть');er.type='button';er.hidden=true;box.append(cv,ln,er);cv.setAttribute('role','img');cv.setAttribute('aria-label','Место для вашей подписи: рисуйте пальцем или мышью');box.classList.add('on');
  const x=cv.getContext('2d'),slow=calm(),tip=ln.querySelector('.sg-h');let L=[],cur=null,id=null,k=1,W=0,H=0,x0=0,y0=0,yl=0,scr=false,tm=0;const rx=spring(0,90,14,.01),ry=spring(0,90,14,.01);
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W)return;k=Math.min(devicePixelRatio||1,3);cv.width=W*k;cv.height=H*k;all()};
  const seg=(s,i)=>{const a=s[Math.max(0,i-2)],b=s[i-1],c=s[i],p=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=[(b[0]+c[0])/2,(b[1]+c[1])/2];/* ширина меняется вдоль кривой: делим её на короткие куски */const n=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/2));let u=p;for(let j=1;j<=n;j++){const t=j/n,v=[(1-t)**2*p[0]+2*t*(1-t)*b[0]+t*t*q[0],(1-t)**2*p[1]+2*t*(1-t)*b[1]+t*t*q[1]];x.lineWidth=mix(b[2],c[2],t);x.beginPath();x.moveTo(u[0],u[1]);x.lineTo(v[0],v[1]);x.stroke();u=v}};
  const pen=()=>{x.setTransform(k,0,0,k,0,0);x.strokeStyle=x.fillStyle=INK;x.lineCap=x.lineJoin='round'},all=()=>{pen();x.clearRect(0,0,W,H);for(const s of L){if(s.length<2){dot(s[0]);continue}for(let i=1;i<s.length;i++)seg(s,i)}},dot=p=>{x.beginPath();x.arc(p[0],p[1],1.7,0,7);x.fill()};
  const go=loop(box,d=>{const m=rx.step(d),n=ry.step(d);sheet.style.setProperty('--rx',rx.v.toFixed(2)+'deg');sheet.style.setProperty('--ry',ry.v.toFixed(2)+'deg');return m||n});
  const len=()=>L.reduce((a,s)=>a+s.reduce((b,p,i)=>i?b+Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]):0,0),0),ready=()=>{clearTimeout(tm);if(len()<70)return;er.hidden=false;tm=setTimeout(()=>{box.classList.add('ok');tip.innerHTML='Подписано<span class="sg-d"> '+date+'</span>'},650)};
  const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  cv.addEventListener('pointerdown',e=>{if(e.button||id!==null)return;id=e.pointerId;try{cv.setPointerCapture(id)}catch(q){}clearTimeout(tm);if(!W)size();const p=at(e);cur=[[...p,2.2]];cur.t=e.timeStamp;L.push(cur);x0=e.clientX;y0=yl=e.clientY;scr=false;box.classList.add('act');pen()});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(scr){scrollBy(0,yl-e.clientY);yl=e.clientY;return}
    const Y=e.clientY-y0,b=cv.getBoundingClientRect();if(e.pointerType!=='mouse'&&Math.abs(e.clientX-x0)<Math.abs(Y)*.35&&(L.length===1?Math.abs(Y)>H*.62&&cur.length<14:Math.abs(Y)>H*.4&&(e.clientY<b.top||e.clientY>b.bottom))){L.pop();cur=null;scr=true;yl=e.clientY;box.classList.toggle('act',L.length>0);all();return}
    for(const q of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]){const p=at(q),o=cur[cur.length-1],l=Math.hypot(p[0]-o[0],p[1]-o[1]);if(l<1.4)continue;const v=l/Math.max(1,q.timeStamp-cur.t);cur.t=q.timeStamp;p.push(mix(o[2],clamp(3.6-v*1.5,1.1,3.6),.32));cur.push(p);seg(cur,cur.length-1)}
    if(!slow){const p=at(e);ry.to=(p[0]/W-.5)*7;rx.to=-(p[1]/H-.5)*3.5;go()}});
  const up=e=>{if(e.pointerId!==id)return;id=null;rx.to=ry.to=0;go();if(cur){if(cur.length<2)dot(cur[0]);cur=null;ready();if(er.hidden&&!box.classList.contains('ok'))tm=setTimeout(()=>{if(id===null&&len()<70){L=[];all();box.classList.remove('act')}},1600)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  er.onclick=()=>{L=[];all();er.hidden=true;box.classList.remove('ok','act');tip.textContent='Распишитесь здесь'};
  let w0=0;new ResizeObserver(()=>{if(cv.clientWidth!==w0){w0=cv.clientWidth;const o=W;size();if(o&&W&&o!==W){for(const s of L)for(const p of s)p[0]*=W/o;all()}}}).observe(cv);size()}
