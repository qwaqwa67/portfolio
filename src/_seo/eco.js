/* Экосистема портфолио: меню, появление блоков, эффекты прокрутки, галерея, заявки на «экране блокировки», подвал */
(()=>{
const D=document,$=s=>D.querySelector(s),$$=s=>[...D.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IO='IntersectionObserver' in window;
/* изменилась ширина окна. На iPhone «resize» приходит и при прокрутке (прячется адресная строка), там пересчитывать нечего */
let WW=innerWidth;const RS=[];addEventListener('resize',()=>{if(innerWidth===WW)return;WW=innerWidth;RS.forEach(f=>f())});const onW=f=>RS.push(f);
/* тяжёлое (расчёт раскладки, Intl) запускается, только когда блок подходит к экрану: первая отрисовка не ждёт */
const near=(el,fn,m='700px 0px')=>{if(!IO)return fn();const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();fn()}},{rootMargin:m});o.observe(el)};

/* меню на телефоне: отдельный слой, закрывается крестиком, по Esc, по ссылке и при расширении окна */
const gb=$('.gn-b'),gm=$('#gn-m');
if(gb&&gm){const gx=gm.querySelector('.gn-x'),R=D.documentElement;
  const set=(o,f)=>{if(R.classList.contains('menu-open')===o)return;R.classList.toggle('menu-open',o);gm.inert=!o;gb.setAttribute('aria-expanded',o);
    if(f)(o?gx:gb).focus({preventScroll:true})};
  gb.addEventListener('click',()=>set(true,true));gx.addEventListener('click',()=>set(false,true));
  D.addEventListener('keydown',e=>{if(e.key==='Escape')set(false,true)});
  onW(()=>{if(innerWidth>833)set(false)});
  $$('.gn-ml a').forEach((a,i)=>{a.style.setProperty('--i',i);a.addEventListener('click',()=>set(false))})}

/* появление блоков */
const show=el=>el.classList.add('on');
const rv=$$('.rv,.fan');
if(IO&&!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px',threshold:.05});rv.forEach(el=>io.observe(el))}
else rv.forEach(show);
setTimeout(()=>rv.forEach(el=>{if(el.getBoundingClientRect().top<innerHeight)show(el)}),1500);

/* эффекты прокрутки: устройства на первом экране приближаются, слова проявляются */
const SDA=window.CSS&&CSS.supports&&CSS.supports('animation-timeline:view()');
const st=SDA?[]:$$('[data-sc]');
const says=$$('.say p').map(p=>{const w=p.textContent.trim().split(/\s+/);p.innerHTML=w.map(x=>`<span>${x}</span>`).join(' ');return {p,s:[...p.children]}});
let tick=false;
const frame=()=>{tick=false;const vh=innerHeight;
  for(const s of st){const r=s.getBoundingClientRect(),k=Math.min(1,Math.max(0,(vh-r.top)/(vh*.7)));s.style.setProperty('--s',(.94+.06*k).toFixed(4))}
  for(const {p,s} of says){const r=p.getBoundingClientRect(),k=Math.min(1,Math.max(0,(vh*.78-r.top)/(r.height+vh*.3)));const n=Math.round(k*s.length);s.forEach((x,i)=>x.classList.toggle('lit',i<n))}};
if(calm){st.forEach(s=>s.style.setProperty('--s',1));says.forEach(({s})=>s.forEach(x=>x.classList.add('lit')))}
else if(st.length||says.length){addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});addEventListener('resize',frame);requestAnimationFrame(frame)}

/* галерея: стрелки */
$$('[data-gal]').forEach(nav=>{const g=D.getElementById(nav.dataset.gal);if(!g)return;const [prev,next]=nav.querySelectorAll('button');
  const step=()=>{const c=g.querySelector('.card');return c?c.offsetWidth+20:300};
  const upd=()=>{prev.disabled=g.scrollLeft<4;next.disabled=g.scrollLeft+g.clientWidth>=g.scrollWidth-4};
  prev.addEventListener('click',()=>g.scrollBy({left:-step(),behavior:calm?'auto':'smooth'}));
  next.addEventListener('click',()=>g.scrollBy({left:step(),behavior:calm?'auto':'smooth'}));
  g.addEventListener('scroll',upd,{passive:true});onW(upd);upd()});

/* заявки на экране блокировки */
const box=$('#zayavki');
if(box)near(box,()=>{const stack=box.querySelector('.stack'),seg=[...box.querySelectorAll('.seg button')];
  const CH={tg:['linear-gradient(#37aee2,#1e96c8)','ntg'],wa:['linear-gradient(#5ff777,#27b43e)','nwa'],vb:['linear-gradient(#8f6ff0,#665cac)','nvb'],ml:['linear-gradient(#5fc5ff,#1a7cf5)','nml']};
  const L=[['Чёлка и Ко','Новая запись: стрижка и укладка к Марине, пт 14:30','Анна, +375 29 •••-••-31'],['Пышка и Чашка','Предзаказ: 6 круассанов к 8:30, самовывоз','Ольга, +375 33 •••-••-48'],
    ['Подкапотье','Запись на ТО-2: бокс 2, сб 10:00','Дмитрий, +375 44 •••-••-12'],['Тридцать два','Запись к терапевту, вт 9:00. Анкета заполнена','Игорь, +375 29 •••-••-85'],
    ['Стебелёк','Заказ: букет «Утро» и открытка, доставка 18:00–19:00','Кирилл, +375 25 •••-••-07'],['Планка','Пробная тренировка, ср 19:00','Мария, +375 33 •••-••-60'],
    ['Шов в шов','Расчёт: 24 м², коллекция «Мрамор», 3 склада','Сергей, +375 29 •••-••-19'],['Ровно над головой','Замер в субботу, 2 комнаты','Елена, +375 44 •••-••-73']];
  const tm=box.querySelector('.lk-t'),dt=box.querySelector('.lk-d');
  const clock=()=>{const d=new Date();if(tm)tm.textContent=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');
    if(dt)dt.textContent=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})};
  const ago=()=>stack.querySelectorAll('.nt').forEach(n=>{const m=Math.floor((Date.now()-n.dataset.t)/60000);n.querySelector('em').textContent=m<1?'сейчас':m+' мин назад'});
  clock();setInterval(()=>{clock();ago()},15000);
  let ch='tg',k=0,vis=false,pause=0;
  /* сколько уведомлений помещается над кнопками фонарика и камеры (на узком телефоне — 2) */
  const lkb=box.querySelector('.lk-b'),fits=()=>{if(!lkb)return 3;let room=lkb.offsetTop-stack.offsetTop-10,n=0;
    for(const x of stack.querySelectorAll('.nt:not(.out)')){room-=x.offsetHeight+(n?8:0);if(room<0)break;n++}return Math.max(1,Math.min(3,n))};
  const push=(back=0)=>{const [n,t,who]=L[k++%L.length],[g,icn]=CH[ch],a=D.createElement('div');a.className='nt';a.dataset.t=Date.now()-back;
    a.innerHTML=`<i style="background:${g}"><svg aria-hidden="true"><use href="#i-${icn}"/></svg></i><b>${ch==='ml'?'Заявка с сайта «'+n+'»':n}</b><em></em><span>${t}. ${who}</span>`;
    const old=[...stack.children],r0=old.map(x=>x.getBoundingClientRect().top);
    stack.prepend(a);ago();
    if(calm||!a.animate){[...stack.querySelectorAll('.nt:not(.out)')].slice(fits()).forEach(x=>x.remove());return}
    old.forEach((x,i)=>{const dy=r0[i]-x.getBoundingClientRect().top;if(dy)x.animate([{transform:`translate3d(0,${dy}px,0)`},{transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.9,.25,1)'})});
    a.animate([{opacity:0,transform:'translate3d(0,-28px,0) scale(.9)'},{opacity:1,transform:'none'}],{duration:700,easing:'cubic-bezier(.32,1.25,.5,1)'});
    [...stack.querySelectorAll('.nt:not(.out)')].slice(fits()).forEach(x=>{x.classList.add('out');x.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.92)'}],{duration:450,easing:'ease',fill:'forwards'}).onfinish=()=>x.remove()})};
  const hold=()=>{pause=Date.now()+9000};
  seg.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.ch===ch)return;ch=b.dataset.ch;seg.forEach(x=>x.setAttribute('aria-pressed',x===b));push();hold()}));
  box.querySelector('.ib-go').addEventListener('click',()=>{push();hold()});
  push(7*60000);push(0);
  if(IO&&!calm){new IntersectionObserver(es=>{vis=es[0].isIntersecting},{threshold:.3}).observe(box);setInterval(()=>{if(vis&&!D.hidden&&Date.now()>pause)push()},4000)}});

/* витрина: сайты сменяются сами, пока блок на экране; кнопка паузы; без анимаций — только вручную */
/* отложенные слайды витрины: адреса из data-* подставляются после загрузки страницы или перед показом */
const wake=x=>x.querySelectorAll('[data-srcset],[data-src]').forEach(e=>{const im=e.tagName==='IMG';if(im){e.classList.remove('ld');e.loading='eager'}
  if(e.dataset.srcset){e.srcset=e.dataset.srcset;e.removeAttribute('data-srcset')}if(e.dataset.src){e.src=e.dataset.src;e.removeAttribute('data-src')}});
/* после загрузки страницы — только следующий слайд (раньше все сразу: ~600 КБ лишнего на телефоне) */
const wakeNext=()=>$$('[data-show]').forEach(sh=>{const x=sh.querySelectorAll('.show-i')[1];x&&wake(x)});
D.readyState==='complete'?setTimeout(wakeNext,300):addEventListener('load',()=>setTimeout(wakeNext,300),{once:true});
$$('[data-show]').forEach(sh=>{const it=[...sh.querySelectorAll('.show-i')],cap=[...sh.querySelectorAll('.show-c p')],bt=[...sh.querySelectorAll('.seg button')],pb=sh.querySelector('.show-p');
  const T=5000;let cur=0,vis=false,paused=calm,timer=0;sh.style.setProperty('--t',T/1000+'s');
  const go=n=>{cur=(n+it.length)%it.length;
    it.forEach((x,i)=>{const on=i===cur;x.classList.toggle('cur',on);x.tabIndex=on?0:-1;if(on)x.removeAttribute('aria-hidden');else x.setAttribute('aria-hidden','true');
      if(i===(cur+1)%it.length)wake(x)});
    cap.forEach((p,i)=>p.hidden=i!==cur);bt.forEach((b,i)=>b.setAttribute('aria-pressed',i===cur));
    restart()};
  const restart=()=>{clearTimeout(timer);/* перезапуск полоски: принудительный пересчёт раскладки только если она уже шла (при загрузке — без него) */
    if(sh.classList.contains('run')){sh.classList.remove('run');void sh.offsetWidth}
    if(vis&&!paused&&!D.hidden){sh.classList.add('run');timer=setTimeout(next,T)}};
  /* автопрокрутка ждёт, пока следующая картинка загрузится (медленный интернет) — без пустых кадров */
  const next=()=>{const x=it[(cur+1)%it.length],im=x.querySelector('img'),n=cur;wake(x);
    if(im&&!(im.complete&&im.naturalWidth>1)){const f=()=>{im.removeEventListener('load',f);im.removeEventListener('error',f);if(cur===n&&vis&&!paused&&!D.hidden)go(cur+1)};im.addEventListener('load',f);im.addEventListener('error',f);return}
    go(cur+1)};
  const setP=p=>{paused=p;pb.classList.toggle('paused',p);pb.setAttribute('aria-label',p?'Воспроизвести':'Пауза');restart()};
  bt.forEach((b,i)=>{b.addEventListener('click',()=>go(i));['pointerenter','focus','touchstart'].forEach(ev=>b.addEventListener(ev,()=>wake(it[i]),{once:true,passive:true}))});
  pb.addEventListener('click',()=>setP(!paused));
  if(calm){pb.hidden=true}
  else if(IO){new IntersectionObserver(es=>{vis=es[0].isIntersecting;restart()},{threshold:.2}).observe(sh)}
  D.addEventListener('visibilitychange',restart);
  setP(paused)});

/* переключатели: бегунок скользит к выбранной кнопке */
$$('.seg').forEach(sg=>{const th=D.createElement('span');th.className='thumb';th.setAttribute('aria-hidden','true');sg.prepend(th);sg.classList.add('noanim');
  const place=()=>{const b=sg.querySelector('button[aria-pressed=true]');if(!b)return;sg.style.setProperty('--tx',b.offsetLeft+'px');sg.style.setProperty('--tw',b.offsetWidth+'px')};
  /* первая расстановка — в кадре отрисовки, а не во время загрузки скрипта (без лишнего пересчёта раскладки) */
  requestAnimationFrame(()=>{place();sg.classList.add('th');requestAnimationFrame(()=>sg.classList.remove('noanim'))});
  new MutationObserver(place).observe(sg,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
  onW(()=>{sg.classList.add('noanim');place();requestAnimationFrame(()=>sg.classList.remove('noanim'))});
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(place)});

/* картинки проявляются после загрузки */
$$('.shot img,.oc img').forEach(im=>{const ok=()=>im.classList.add('ld');im.addEventListener('load',ok);im.addEventListener('error',ok);if(im.complete&&im.naturalWidth)ok()});
setTimeout(()=>$$('.shot img,.oc img').forEach(im=>{if(im.complete)im.classList.add('ld')}),4000);

/* вопросы: высота едет плавно, а не прыгает; пока закрывается, стоит data-cl (крестик поворачивается сразу) */
D.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('summary'),d=s&&s.parentElement;
  if(!d||d.localName!=='details'||e.defaultPrevented||!d.animate||calm)return;e.preventDefault();
  const h0=d.offsetHeight,to=d._to===undefined?!d.open:!d._to;if(d._an)d._an.cancel();d._to=to;d.style.overflow='hidden';d.open=to;const h1=d.offsetHeight;d.open=true;d.toggleAttribute('data-cl',!to);
  const a=d._an=d.animate({height:[h0+'px',h1+'px']},{duration:Math.min(460,240+Math.abs(h1-h0)*.6),easing:'cubic-bezier(.25,.8,.25,1)'});
  a.onfinish=()=>{d.open=to;d.removeAttribute('data-cl');d.style.overflow='';delete d._to;delete d._an}});

/* чтобы :active срабатывал на iPhone */
D.addEventListener('touchstart',()=>{},{passive:true});

/* подвал: разделы раскрываются на телефоне */
$$('.ft-c .fh').forEach(b=>b.addEventListener('click',()=>{const c=b.parentElement,o=!c.classList.contains('op');c.classList.toggle('op',o);b.setAttribute('aria-expanded',o)}));
})();
/* предзагрузка: страница портфолио или демо начинает грузиться при наведении или касании ссылки, переход открывается почти сразу */
(()=>{const done=new Set([location.pathname]);const go=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.origin!==location.origin||a.target||a.hasAttribute('download')||done.has(a.pathname))return;
  done.add(a.pathname);const l=document.createElement('link');l.rel='prefetch';l.href=a.origin+a.pathname;document.head.appendChild(l)};
  addEventListener('pointerover',go,{passive:true});addEventListener('touchstart',go,{passive:true})})();
