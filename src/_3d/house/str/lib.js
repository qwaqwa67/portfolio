/* Общее для интерактива страниц (папка str). Каждый файл — своё действие одной страницы, грузится, только когда до него почти долистали */
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,seg=(x,a,b)=>clamp((x-a)/(b-a)),io=t=>t*t*(3-2*t),out=t=>1-(1-t)**3;
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const F=new Intl.NumberFormat('ru-RU');export const num=n=>F.format(Math.round(n));
export const dec=(v,k=1)=>v.toFixed(k).replace('.',',');
export const h=(t,c,x='')=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.innerHTML=x;return e};
/* слабый телефон: если в движении кадры долго идут реже 40 в секунду, холсты на время движения рисуются мельче, а в покое снова чётко.
   Не помогло (например, режим экономии заряда сам держит 30 кадров) — возвращаем качество и больше не трогаем */
const G={q:1,m:1,e:0,c:0,p:0,t:0,off:false,run:0,tm:0,t0:performance.now(),B:new Set,L:new Set};
const qual=q=>{if(q!==G.q){G.q=q;for(const b of G.B)b.fit()}},pace=(t,d)=>{if(G.off||window.__q/* проверки */||t===G.t||t-G.t0<1500)return;G.t=t;G.e=G.c?mix(G.e,d,.15):d;if(++G.c<14)return;if(G.p){if(G.e>G.p*.85){G.m=1;G.off=true;qual(1);return}G.p=0}if(G.e>25&&G.m>.5){G.p=G.e;G.c=0;G.m=G.m>.8?.7:.5;qual(G.m)}};
/* кадры идут, только пока блок на экране и step говорит, что ещё есть движение. step вернул 2 — движения нет, картинка только дорисовывается: чёткость уже полная */
export const loop=(el,step)=>{let r=0,l=0,seen=true,on=false;const rest=()=>{if(!on)return;on=false;if(!--G.run){G.c=0;clearTimeout(G.tm);G.tm=setTimeout(()=>{if(G.q<1){qual(1);for(const f of G.L)f()}},260)}},tick=t=>{r=0;const q=t-l,d=clamp(q/1000,.001,.05);l=t;if(on)pace(t,q);const m=step(d,t);if(m&&seen){if(m===2)rest();else if(!on){on=true;G.run++;clearTimeout(G.tm);qual(G.m)}if(!r)r=requestAnimationFrame(tick)}else rest()},go=()=>{if(!r&&seen){if(!on)l=performance.now()-16;r=requestAnimationFrame(tick)}},still=()=>{if(seen&&!r&&step(.001,performance.now()))go()};G.L.add(still);
  const o=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)go()});o.observe(el);go.stop=()=>{o.disconnect();G.L.delete(still);cancelAnimationFrame(r);seen=false};return go};
/* пружина: v идёт к to; возвращает true, пока движется */
export const spring=(v,k=150,c=22,e=.0005)=>({v,to:v,s:0,step(d){for(let n=Math.ceil(d/.008),q=d/n;n--;){this.s+=((this.to-this.v)*k-this.s*c)*q;this.v+=this.s*q}if(Math.abs(this.to-this.v)<e&&Math.abs(this.s)<e*20){this.v=this.to;this.s=0;return false}return true},jump(x){this.v=this.to=x;this.s=0}});
/* холст по размеру блока, не плотнее 2,5 точек */
export const board=(cv,draw)=>{const x=cv.getContext('2d'),B={x,w:0,h:0,k:1};const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight,k=Math.min(devicePixelRatio||1,2.5)*G.q;if(!w||!h||w===B.w&&h===B.h&&k===B.k)return;B.w=w;B.h=h;B.k=k;cv.width=Math.round(w*k);cv.height=Math.round(h*k);draw()};B.fit=fit;const o=new ResizeObserver(fit);o.observe(cv);B.stop=()=>{o.disconnect();G.B.delete(B)};G.B.add(B);fit();return B};
/* цвета страницы: меняются, когда переключают день и вечер */
export const colors=(el,names,on)=>{const C={},get=()=>{const s=getComputedStyle(el);for(const n of names)C[n]=s.getPropertyValue('--'+n).trim()};get();const o=new MutationObserver(()=>{get();on()});o.observe(document.documentElement,{attributes:true,attributeFilter:['data-t']});C.stop=()=>o.disconnect();return C};
const rgb=c=>{const m=c.match(/^#(..)(..)(..)$/i);if(m)return m.slice(1).map(q=>parseInt(q,16));const s=c.match(/^#(.)(.)(.)$/);if(s)return s.slice(1).map(q=>parseInt(q+q,16));return(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number)};
export const blend=(a,b,k)=>{const p=rgb(a),q=rgb(b);return`rgb(${p.map((v,i)=>Math.round(mix(v,q[i],k))).join()})`};
export const alpha=(a,k)=>`rgba(${rgb(a).join()},${k})`;
/* тянуть пальцем или мышью. Вертикальное движение пальца листает страницу (touch-action: pan-y у блока) */
export const drag=(el,{start,move,end,tap})=>{let id=null,x0=0,y0=0,x1=0,y1=0,t0=0,on=false,far=0;
  el.addEventListener('pointerdown',e=>{if(e.button||id!==null)return;if(start&&start(e)===false)return;id=e.pointerId;x0=x1=e.clientX;y0=y1=e.clientY;t0=e.timeStamp;far=0;on=true;try{el.setPointerCapture(id)}catch(q){}});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dx=e.clientX-x1,dy=e.clientY-y1;x1=e.clientX;y1=e.clientY;far=Math.max(far,Math.hypot(x1-x0,y1-y0));move&&move(dx,dy,e,far)});
  const up=e=>{if(e.pointerId!==id)return;id=null;on=false;const t=e.type==='pointerup'&&far<8&&e.timeStamp-t0<450;end&&end(e,t);if(t&&tap)tap(e)};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);return{get on(){return on}}};
/* один раз, когда блок показался на экране */
export const seenOnce=(el,f,k=.45)=>{const o=new IntersectionObserver(e=>{if(e.some(q=>q.isIntersecting)){o.disconnect();f()}},{threshold:k});o.observe(el);return()=>o.disconnect()};
/* чужое полотно (WebGL) слушается того же регулятора качества */
export const watch=b=>{G.B.add(b);return()=>G.B.delete(b)},grade=()=>G.q;
/* видеоускорения нет, WebGL считает процессор (SwiftShader, llvmpipe, Basic Render): кадр идёт секунду и держит всю страницу, лучше сразу обычный вид.
   window.__q — проверки в песочнице, там видеокарты нет */
export const noGpu=g=>{if(window.__q)return false;const n=[];try{n.push(g.getParameter(g.RENDERER));const x=g.getExtension('WEBGL_debug_renderer_info');x&&n.push(g.getParameter(x.UNMASKED_RENDERER_WEBGL))}catch(e){}return/swiftshader|llvmpipe|softpipe|software|basic render/i.test(n.join())};
