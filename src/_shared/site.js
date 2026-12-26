/* Слой «настоящего сайта» для демо: плашка портфолио, страницы с адресами, подвал, личный кабинет,
   оплата и доставка по-белорусски. Ставится сборкой после kit.js. Настройки демо — window.SITE (см. CLAUDE.md). */
(()=>{
const kit=window.kit;if(!kit||kit.site)return;kit.site=1;
const S=window.SITE||{};S.pages=S.pages||{};
const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SLUG=kit.slug||'';const TYPE=S.type||'company';const NAME=S.name||D.title;
const LIVE='https://ilyaweb.by/';
const ADMV='__ADMV__';
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const money=n=>(Math.round(n*100)/100).toLocaleString('ru-RU',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})+' р.';
const ru=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;return n>10&&n<20?c:m>1&&m<5?b:m===1?a:c};
const dt=(t,o={day:'numeric',month:'long'})=>new Date(t).toLocaleDateString('ru-RU',o);
const I={
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3 1 2.6 1.1 2.8.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>',
  tg:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 4.3 18.3 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.5 12.9 2 11.5c-1-.3-1-1 .2-1.5l17.7-6.8c.8-.3 1.6.2 1.5 1.1Z"/></svg>',
  vb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c5.4 0 8.5 2.6 8.5 8 0 5.6-3.1 8-8.5 8l-3.5-.3L5 21v-3.4C3.6 16.3 3.5 14 3.5 10.5c0-5.4 3.1-8 8.5-8Z"/><path d="M9.2 7.3c.4-.2.8 0 1 .4l.6 1.3c.1.4 0 .7-.3 1l-.4.3c.4 1.2 1.4 2.2 2.6 2.7l.3-.4c.3-.3.7-.4 1-.2l1.3.6c.4.2.6.6.4 1-.4 1-1.4 1.5-2.4 1.2a8 8 0 0 1-5.3-5.3c-.3-1 .2-2 1.2-2.6Z"/></svg>',
  ph:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 5.9 5.9l1.5-2.3L20 14.5V18a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>',
  ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M3 9h18M8 22h8M12 18v4"/><path d="M7 13.5h4"/></svg>',
  out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>'};

/* ===== 1. Плашка портфолио ===== */
const DEMOS={salon:['Студия «Чёлка и Ко»','салон красоты','b'],dental:['Клиника «Тридцать два»','стоматология','b'],fitness:['Студия «Планка»','фитнес-студия','b'],autoservice:['«Подкапотье»','автосервис','b'],
  flowers:['«Стебелёк»','цветы с доставкой','s'],clothes:['«Рукав»','магазин одежды','s'],pets:['«Миска полна»','зоомагазин','s'],tiles:['«Шов в шов»','салон плитки','s'],
  ceilings:['«Ровно над головой»','натяжные потолки','l'],tutor:['«Без двоек»','курсы ЦЭ и ЦТ','l'],photographer:['Алина Вспышкина','свадебный фотограф','l'],
  house:['«Дом с нуля»','строительство домов','c'],renovation:['«Ровные стены»','ремонт квартир','c'],bakery:['«Пышка и Чашка»','пекарня','c'],law:['«Статья и точка»','юристы','c'],furniture:['«Шкаф и сын»','мебель на заказ','c']};
const GROUPS=[['b','Онлайн-запись'],['s','Интернет-магазины'],['l','Лендинги'],['c','Сайты компаний']];
const ME={wa:'375257419434',tg:'qwaqwatg',tel:'+375257419434',telH:'+375 (25) 741-94-34'};
const bar=()=>{const me=DEMOS[SLUG];if(!me)return;
  const msg=`Здравствуйте, Илья! Посмотрел демо «${me[0].replace(/[«»]/g,'')}» (${me[1]}) в вашем портфолио. Хочу похожий сайт для своего бизнеса: ${LIVE+SLUG}/`,m=encodeURIComponent(msg);
  const b=D.createElement('div');b.className='kit-bar';b.dataset.kitGen='';
  b.innerHTML=`<div class="kit-bar-in"><a class="kit-bar-me" href="../" title="Портфолио Ильи: разработка сайтов"><i>И</i><span>Илья<small>разработка сайтов</small></span></a>
<p class="kit-bar-t"><b>Демо-сайт</b><span> Компания вымышлена, функции работают по-настоящему</span></p>
<div class="kit-bar-a"><a class="kit-bar-b kit-bar-adm" href="${URLOK?href('admin'):'#admin'}" data-kit-go="admin" title="Кабинет владельца: заявки, записи, заказы, отчёты">${I.key}<span>Кабинет<i> владельца</i></span></a><div class="kit-dd"><button type="button" class="kit-bar-b" aria-expanded="false" aria-controls="kit-dd-all">Все демо${I.down}</button>
<div class="kit-dd-p kit-dd-all" id="kit-dd-all" hidden>${GROUPS.map(([g,t])=>`<div><p>${t}</p>${Object.entries(DEMOS).filter(x=>x[1][2]===g).map(([k,v])=>`<a href="../${k}/"${k===SLUG?' aria-current="page"':''}><b>${esc(v[0])}</b><small>${v[1]}</small></a>`).join('')}</div>`).join('')}<a class="kit-dd-home" href="../raboty/">Все сайты в портфолио →</a></div></div>
<div class="kit-dd"><button type="button" class="kit-bar-cta" aria-expanded="false" aria-controls="kit-dd-want">Хочу такой сайт</button>
<div class="kit-dd-p kit-dd-want" id="kit-dd-want" hidden><p class="kit-dd-h">Сделаю похожий сайт для вашего бизнеса</p><p class="kit-dd-s">Напишите, текст сообщения уже готов. В рабочее время обычно отвечаю за 5 минут, обсудим задачу и цену.</p>
<a class="kit-w wa" href="https://wa.me/${ME.wa}?text=${m}" target="_blank" rel="noopener">${I.wa}WhatsApp</a><a class="kit-w tg" href="https://t.me/${ME.tg}?text=${m}" target="_blank" rel="noopener">${I.tg}Telegram</a><a class="kit-w vb" href="viber://chat?number=%2B${ME.wa}&amp;draft=${m}">${I.vb}Viber</a><a class="kit-w ph" href="tel:${ME.tel}">${I.ph}${ME.telH}</a>
<a class="kit-dd-home" href="../ceny/">Цены на сайты →</a></div></div></div></div>`;
  const old=$('body>.demo');old?old.replaceWith(b):D.body.prepend(b);
  const dds=$$('.kit-dd',b);const set=(d,o)=>{const p=$('.kit-dd-p',d),t=$('button',d);p.hidden=!o;t.setAttribute('aria-expanded',String(o));d.classList.toggle('on',o)};
  dds.forEach(d=>$('button',d).addEventListener('click',()=>{const o=$('.kit-dd-p',d).hidden;dds.forEach(x=>set(x,false));set(d,o);if(o){const f=$('a',$('.kit-dd-p',d));f&&f.focus({preventScroll:true})}}));
  D.addEventListener('pointerdown',e=>{if(!b.contains(e.target))dds.forEach(x=>set(x,false))});
  D.addEventListener('keydown',e=>{if(e.key==='Escape'&&dds.some(x=>x.classList.contains('on'))){const o=dds.find(x=>x.classList.contains('on'));set(o,false);$('button',o).focus()}})};

/* ===== 2. Страницы ===== */
const main=$('main');
const pg=p=>{const v=S.pages[p];return v==null?null:typeof v==='string'?{t:v}:v};
const has=p=>p==='home'||!!pg(p);
const secs=()=>main?[...main.children].filter(n=>!n.classList.contains('kit-bc')):[];
const pagesOf=n=>{if(n.dataset.page)return n.dataset.page.split(/\s+/);const id=n.id,r=[];
  for(const p in S.pages){const v=pg(p);if((v.sec||[p]).includes(id))r.push(p)}
  if(!r.length||(S.home||[]).includes(id))r.unshift('home');return r};
const ROOT=(()=>{const a=location.pathname.split('/'),i=a.indexOf(SLUG);return i<0?null:a.slice(0,i+1).join('/')+'/'})();
const URLOK=location.protocol!=='file:'&&!!ROOT&&!!history.pushState;
/* адрес меняется через History API без перезагрузки: без <base> относительные пути (img/…, ../<демо>/) после перехода
   считались бы от новой страницы и давали 404. Закрепляем базу на корне демо (у запечённых страниц она уже есть). */
if(URLOK&&!document.querySelector('base')){const e=document.createElement('base');e.href=ROOT;document.head.prepend(e)}
const qs=q=>{const k=Object.keys(q||{}).filter(x=>q[x]!=null&&q[x]!=='');return k.length?'?'+k.map(x=>x+'='+encodeURIComponent(q[x])).join('&'):''};
const href=(p,q)=>(ROOT||'')+(p==='home'?'':p+'/')+qs(q);
const fromURL=()=>{let p='home';if(ROOT&&location.pathname.startsWith(ROOT)){const s=location.pathname.slice(ROOT.length).split('/')[0];if(s&&s!=='index.html'&&has(s))p=s}
  const q={};new URLSearchParams(location.search).forEach((v,k)=>q[k]=v);return{p,q}};
const T0=D.title;let cur={p:null,q:{}};
const label=(p,q)=>{const v=pg(p);if(!v)return'';return v.label&&q&&Object.keys(q).length?v.label(q)||v.t:v.t};
const crumbs=(p,q)=>{$$('main>.kit-bc').forEach(n=>n.remove());if(p==='home'||!main)return;const v=pg(p),list=[['home','Главная']];
  if(v.parent&&has(v.parent))list.push([v.parent,label(v.parent)]);
  const c=D.createElement('div');c.className='kit-bc';c.dataset.kitGen='';
  c.innerHTML=`<div class="wrap"><ol>${list.map(([k,t])=>`<li><a href="${URLOK?href(k):'#'}" data-kit-go="${k}">${esc(t)}</a></li>`).join('')}<li aria-current="page">${esc(label(p,q))}</li></ol></div>`;main.prepend(c)};
const navCur=p=>$$('nav .links a,.kit-foot a[data-kit-go]').forEach(a=>{const h=a.dataset.kitGo||(a.getAttribute('href')||'').slice(1);const on=h===p||(pg(p)&&pg(p).parent===h);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
const show=(p,q={})=>{if(!has(p))p='home';cur={p,q};D.documentElement.dataset.kitPage=p;
  for(const n of secs()){const on=pagesOf(n).includes(p);if(on)n.removeAttribute('data-kit-off');else n.setAttribute('data-kit-off','')}
  crumbs(p,q);align();secs().forEach(n=>n.classList.remove('kit-first'));if(p!=='home'){const f=secs().find(n=>!n.hasAttribute('data-kit-off'));f&&f.classList.add('kit-first')}
  D.title=p==='home'?T0:label(p,q)+' — '+NAME;navCur(p);
  const nav=$('nav');nav&&nav.classList.remove('kit-open');
  D.dispatchEvent(new CustomEvent('kit:page',{detail:{page:p,q}}));dispatchEvent(new Event('resize'))};
/* хлебные крошки выравниваются по контейнеру первой секции страницы */
const align=()=>{const c=main&&$('main>.kit-bc>.wrap');if(!c)return;const ref=secs().filter(n=>!n.hasAttribute('data-kit-off')).map(n=>$('.wrap',n)).find(Boolean);if(!ref)return;
  c.style.cssText='';const a=ref.getBoundingClientRect(),b=c.getBoundingClientRect(),cs=getComputedStyle(ref);
  const l=a.left+parseFloat(cs.paddingLeft)-b.left,r=b.right-(a.right-parseFloat(cs.paddingRight));if(Math.abs(l)>1||Math.abs(r)>1)c.style.cssText=`padding-left:${Math.max(0,parseFloat(getComputedStyle(c).paddingLeft)+l)}px!important;padding-right:${Math.max(0,parseFloat(getComputedStyle(c).paddingRight)+r)}px!important`};
{let W=innerWidth;addEventListener('resize',e=>{if(e.isTrusted&&innerWidth===W)return;W=innerWidth;requestAnimationFrame(align)})}
const SIV=Element.prototype.scrollIntoView;
const scrollEl=(el,smooth)=>SIV.call(el,{behavior:smooth&&!RM.matches?'smooth':'auto',block:'start'});
const pageFor=el=>{const s=main&&main.contains(el)?el.closest('main>*'):null;if(!s)return null;const ps=pagesOf(s);return ps.includes(cur.p)?cur.p:(ps.find(x=>x!=='home')||ps[0])};
const focusMain=()=>{const h=$$('main>*:not([data-kit-off]) h1, main>*:not([data-kit-off]) h2').find(x=>x.offsetParent);if(h){if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}};
/* плавная смена страницы (view transition): старая мягко растворяется в новой. SITE.vt={old(страница,ссылка),new(страница)} — если что-то ещё и превращается во что-то.
   Новое нажатие обрывает прежний переход и сразу начинает свой */
let dst=null,vts=0;
const flip=(p,q,a,run)=>{const v=S.vt||{};if(!D.startViewTransition||RM.matches||D.hidden||window.__kitBake)return run();
  dst={p,q};const n=++vts,R=D.documentElement,A=v.old&&v.old(p,a);if(A)A.style.viewTransitionName='scena';R.classList.add('kit-vt');let B=null;
  const t=D.startViewTransition(()=>{if(A)A.style.viewTransitionName='';dst=null;run();B=A&&v.new(p);if(B)B.style.viewTransitionName='scena'});
  const end=()=>{if(B)B.style.viewTransitionName='';if(n===vts)R.classList.remove('kit-vt')};t.ready.catch(()=>{});t.updateCallbackDone.catch(()=>{});t.finished.then(end,end)};
const go=kit.go=(p,q={},o={})=>{if(!has(p))p='home';const at=dst||cur,same=p===at.p&&qs(q)===qs(at.q);if(dst&&same)return;
  if(same){if(o.el)scrollEl(o.el,true);else if(!o.keep)scrollTo({top:0,behavior:RM.matches?'auto':'smooth'});return}
  if(URLOK){try{history.replaceState(Object.assign({},history.state,{kitY:scrollY}),'');history[o.replace?'replaceState':'pushState']({kitP:p,kitY:0},'',href(p,q))}catch(e){}}
  const run=()=>{show(p,q);
    if(o.el)requestAnimationFrame(()=>scrollEl(o.el));else if(!o.keep)scrollTo({top:0,behavior:'instant'});
    if(!o.el&&!o.keep)focusMain()};
  o.keep||o.replace?run():flip(p,q,o.a,run)};
kit.page=()=>cur;kit.href=href;
/* элемент на другой странице: сначала переход */
Element.prototype.scrollIntoView=function(o){const p=main&&this.isConnected?pageFor(this):null;
  if(p&&p!==cur.p){go(p,{},{keep:true});const el=this;requestAnimationFrame(()=>SIV.call(el,o));return}return SIV.call(this,o)};
const jump=id=>{if(!id)return;if(id==='top'||id==='kit-home'){go('home');return}
  if(has(id)&&id!=='home'){go(id);return}const el=D.getElementById(id);if(!el)return;const p=pageFor(el);
  if(p&&p!==cur.p)go(p,{},{el});else scrollEl(el,true)};
kit.jump=jump;
D.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest&&e.target.closest('a');if(!a)return;
  if(a.dataset.kitGo!=null){e.preventDefault();let q={};try{q=a.dataset.kitQ?JSON.parse(a.dataset.kitQ):{}}catch(x){}go(a.dataset.kitGo,q,{a});return}
  const h=a.getAttribute('href');if(!h||h[0]!=='#')return;e.preventDefault();jump(decodeURIComponent(h.slice(1)))});
/* «Назад» закрывает открытые окна, корзину и меню: иначе они остаются висеть над другой страницей */
addEventListener('popstate',e=>{document.querySelectorAll('.kit-modal').forEach(m=>m.close&&m.close());document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  const {p,q}=fromURL(),y=e.state&&e.state.kitY||0,run=()=>{show(p,q);scrollTo({top:y,behavior:'instant'});requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'}));
  if(location.hash)requestAnimationFrame(()=>jump(decodeURIComponent(location.hash.slice(1))))};
  /* жест «назад» на iPhone уже показал свою анимацию */e.hasUAVisualTransition?run():flip(p,q,null,run)});
kit.routes=()=>Object.keys(S.pages).filter(p=>!pg(p).nostub).map(p=>({p,t:label(p),d:pg(p).d,hidden:!!pg(p).hidden}));

/* ===== 3. Аккаунт: хранилище ===== */
const AU=Object.assign({kind:{booking:'sms',landing:'contract',shop:'shop',company:'company'}[TYPE]||'shop',idLabel:'Номер договора',demoId:'2026-0418'},S.auth||{});
const K={users:'kit-users-'+SLUG,acc:'kit-acc-'+SLUG,data:id=>'kit-data-'+SLUG+'-'+id};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619);return(h>>>0).toString(36)};
const digits=v=>String(v||'').replace(/\D/g,'').replace(/^375/,'');
const DEMO_U=Object.assign({id:'demo',name:'Анна Ковалёва',phone:'+375 (29) 111-22-33',email:'demo@example.com',pass:hash('demo2026'),cid:AU.demoId,birth:'1993-05-14',news:true,created:Date.now()-400*864e5},S.demoUser||{});
const users=()=>{const L=ls.get(K.users,[]);return L.some(u=>u.id==='demo')?L:[DEMO_U,...L]};
const saveUser=u=>{const L0=users(),isNew=!L0.some(x=>x.id===u.id);const L=L0.filter(x=>x.id!==u.id);L.push(u);ls.set(K.users,L);
  if(isNew&&u.id!=='demo')admIn('reg',{name:u.name,phone:u.phone,email:u.email})};
const findU=v=>{const d=digits(v),e=String(v||'').trim().toLowerCase();return users().find(u=>(d.length===9&&digits(u.phone)===d)||(e.includes('@')&&String(u.email).toLowerCase()===e))};
kit.user=()=>{const id=ls.get(K.acc,null);return id?users().find(u=>u.id===id)||null:null};
const data=()=>{const u=kit.user();if(!u)return null;let d=ls.get(K.data(u.id),null);if(!d){d=u.id==='demo'&&S.sample?S.sample():{};ls.set(K.data(u.id),d)}return d};
kit.db=(k,v)=>{const u=kit.user();if(!u)return v===undefined?[]:void 0;const d=data();if(v===undefined)return d[k]??[];d[k]=v;ls.set(K.data(u.id),d)};
kit.push=(k,rec)=>{const L=kit.db(k);const a=Array.isArray(L)?L:[];a.unshift(rec);kit.db(k,a);return rec};
const login=u=>{ls.set(K.acc,u.id);data();accBtn();D.dispatchEvent(new CustomEvent('kit:auth',{detail:u}));if(pend.length){pend.splice(0).forEach(f=>f(u))}};
const pend=[];
kit.auth={};
kit.auth.logout=()=>{ls.del(K.acc);accBtn();D.dispatchEvent(new CustomEvent('kit:auth',{detail:null}));kit.toast('Вы вышли из кабинета');if(cur.p==='kabinet')drawCab()};

/* ===== 4. Формы входа и регистрации ===== */
const fld=(n,l,t='text',a='',hint='')=>`<label class="kit-fld"><span>${l}</span>${t==='password'?`<span class="kit-pw"><input name="${n}" type="password" ${a}><button type="button" class="kit-eye" aria-label="Показать пароль" aria-pressed="false">${I.eye}</button></span>`:`<input name="${n}" type="${t}" ${a}>`}${hint?`<small>${hint}</small>`:''}</label>`;
const err=(f,name,msg)=>{const i=f.elements[name];if(!i)return false;i.setAttribute('aria-invalid','true');const e=D.createElement('span');e.className='kit-err';e.id=(i.id||(i.id='ki'+Math.random().toString(36).slice(2,7)))+'-err';e.textContent=msg;i.setAttribute('aria-describedby',e.id);i.closest('.kit-fld').after(e);i.focus();return false};
const clr=f=>{$$('.kit-err',f).forEach(e=>e.remove());$$('[aria-invalid]',f).forEach(i=>i.removeAttribute('aria-invalid'))};
const mailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
const strength=v=>{let s=0;if(v.length>=8)s++;if(/[a-zа-я]/i.test(v)&&/\d/.test(v))s++;if(/[A-ZА-Я]/.test(v)&&/[a-zа-я]/.test(v))s++;if(/[^\wа-яё]/i.test(v)||v.length>=12)s++;return v?Math.max(1,s):0};
const meter='<div class="kit-meter" aria-hidden="true"><i></i><i></i><i></i><i></i></div><small class="kit-meter-t">Не короче 8 символов, буквы и цифры</small>';
const bindPw=root=>{root.addEventListener('click',e=>{const b=e.target.closest('.kit-eye');if(!b)return;const i=b.previousElementSibling,on=i.type==='password';i.type=on?'text':'password';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Скрыть пароль':'Показать пароль')});
  root.addEventListener('input',e=>{const i=e.target;if(i.name!=='pass'||!i.closest('[data-meter]'))return;const s=strength(i.value),m=$('.kit-meter',i.closest('form'));if(!m)return;m.dataset.s=s;$('.kit-meter-t',i.closest('form')).textContent=['Не короче 8 символов, буквы и цифры','Слабый пароль','Средний пароль','Хороший пароль','Надёжный пароль'][s]})};
const smsCode=()=>String(1000+Math.floor(Math.random()*9000));
const SUB={sms:'Записи, история визитов и бонусы в одном месте',contract:'Статус работ, документы и платежи по договору',shop:'Заказы, адреса доставки и бонусы',company:'Заказы, документы и история обращений'};
const SUBT=AU.sub||SUB[AU.kind];
const perks=()=>AU.perks||({sms:['История визитов и повторная запись в один клик','Перенос и отмена без звонка','Бонусы и скидка в день рождения'],contract:['Этапы работ и сроки по договору','Документы и платежи','Связь с менеджером'],shop:['История заказов и повтор в один клик','Адреса доставки и быстрый заказ','Бонусы с каждой покупки'],company:['Статус заказа и документы','История обращений','Персональные предложения']}[AU.kind]);
/* открывает окно входа; resolve(user|null) */
kit.auth.open=(mode='in',why='')=>new Promise(res=>{let done=null;
  const m=kit.modal(`<div class="kit-au" data-kind="${AU.kind}"></div>`,'kit-auth');const box=$('.kit-au',m);bindPw(box);
  m.addEventListener('kit:close',()=>res(done));
  const finish=u=>{done=u;login(u);m.close();kit.toast(u._new?'Аккаунт создан':'Вы вошли',u._new?(AU.welcome||'Добро пожаловать, '+u.name.split(' ')[0]+'!'):u.name);delete u._new};
  const head=(t,s)=>`<h3>${t}</h3>${s?`<p class="kit-au-s">${s}</p>`:''}${why?`<p class="kit-au-why">${esc(why)}</p>`:''}`;
  const demo=`<button type="button" class="kit-demo">Заполнить демо-данными</button>`;
  const tabs=a=>`<div class="kit-seg" role="tablist"><button type="button" role="tab" aria-selected="${a==='in'}" data-to="in">Вход</button><button type="button" role="tab" aria-selected="${a==='up'}" data-to="up">Регистрация</button></div>`;
  const fill=(f,o)=>{for(const k in o)if(f.elements[k]){f.elements[k].value=o[k];f.elements[k].dispatchEvent(new Event('input',{bubbles:true}))}const c=$('.kit-consent input',f);if(c){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))}};
  /* ввод кода из SMS; ok(code) после верного кода */
  const sms=(phone,back,ok,title='Введите код из SMS')=>{let code=smsCode(),left=59,t;
    box.innerHTML=`${head(title,`Отправили 4-значный код на номер <b>${esc(phone)}</b>`)}<form class="kit-f kit-noconsent" novalidate><label class="kit-fld kit-code"><span>Код из SMS</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="4" pattern="\\d{4}" required></label>
<p class="kit-au-demo">Это демо: SMS не отправляется. Ваш код <b class="kit-c">${code}</b></p><button class="btn kit-go" type="submit">Подтвердить</button><div class="kit-au-row"><button type="button" class="kit-lnk kit-back">Изменить номер</button><button type="button" class="kit-lnk kit-re" disabled>Новый код через <span>59</span> с</button></div></form>`;
    let off=kit.toast('SMS-код: '+code,'Демо: сообщение не отправлено, код показан здесь',6000);
    const f=$('form',box),i=f.elements.code,re=$('.kit-re',box);
    const tick=()=>{clearInterval(t);left=59;re.disabled=true;re.textContent='Новый код через 59 с';t=setInterval(()=>{left--;if(!box.isConnected||left<=0){clearInterval(t);if(box.isConnected){re.disabled=false;re.textContent='Отправить код ещё раз'}return}re.textContent=`Новый код через ${left} с`},1000)};tick();
    re.addEventListener('click',()=>{code=smsCode();$('.kit-c',box).textContent=code;off();off=kit.toast('Новый SMS-код: '+code,'Демо: код показан здесь',6000);tick();i.focus()});
    $('.kit-back',box).addEventListener('click',()=>{clearInterval(t);back()});
    const check=()=>{clr(f);if(i.value.replace(/\D/g,'')!==code)return err(f,'code',i.value.length<4?'Введите 4 цифры из SMS':'Неверный код. Проверьте SMS или запросите новый');clearInterval(t);off();ok()};
    i.addEventListener('input',()=>{i.value=i.value.replace(/\D/g,'').slice(0,4);if(i.value.length===4)check()});
    f.addEventListener('submit',e=>{e.preventDefault();check()});setTimeout(()=>i.focus(),60)};
  /* анкета нового клиента */
  const profile=(base,after)=>{const ex=AU.extra||[];
    box.innerHTML=`${head('Как к вам обращаться?','Последний шаг. Данные можно изменить в кабинете.')}<form class="kit-f kit-noconsent" novalidate>${fld('name','Имя и фамилия','text','required autocomplete="name"')}${fld('email','E-mail, необязательно','email','autocomplete="email" inputmode="email"','Пришлём подтверждения и чеки')}${AU.birth!==false?fld('birth','Дата рождения, необязательно','date','max="'+new Date().toISOString().slice(0,10)+'"',AU.birthHint||'Поздравим и подарим скидку'):''}${ex.map(x=>fld(x.n,x.l,x.t||'text',x.a||'',x.h||'')).join('')}<button class="btn kit-go" type="submit">Готово</button>${demo}</form>`;
    const f=$('form',box);setTimeout(()=>f.elements.name.focus(),60);
    $('.kit-demo',box).addEventListener('click',()=>fill(f,Object.assign({name:'Мария Иванова',email:'maria@example.com',birth:'1995-03-08'},AU.extraDemo||{})));
    f.addEventListener('submit',e=>{e.preventDefault();clr(f);const v=Object.fromEntries(new FormData(f));
      if(v.name.trim().length<2)return err(f,'name','Укажите имя');if(v.email&&!mailOk(v.email))return err(f,'email','Проверьте адрес почты');
      const u=Object.assign({id:'u'+Date.now().toString(36),created:Date.now(),news:false},base,{name:v.name.trim(),email:v.email.trim(),birth:v.birth||'',extra:Object.fromEntries(ex.map(x=>[x.n,v[x.n]||'']))});saveUser(u);u._new=1;after(u)})};
  /* вход по телефону и SMS (запись) */
  const phoneStep=()=>{box.innerHTML=`${head('Вход в личный кабинет',SUB.sms)}<form class="kit-f" novalidate>${fld('phone','Номер телефона','tel','required autocomplete="tel"','Пришлём SMS с кодом. Нет аккаунта — создадим')}<button class="btn kit-go" type="submit">Получить код</button>${demo}</form>`;
    const f=$('form',box);setTimeout(()=>f.elements.phone.focus(),60);
    $('.kit-demo',box).addEventListener('click',()=>fill(f,{phone:DEMO_U.phone}));
    f.addEventListener('submit',e=>{e.preventDefault();clr(f);if(!kit.check(f))return;const ph=f.elements.phone.value;if(!kit.phoneOk(ph))return err(f,'phone','Номер в формате +375 (XX) XXX-XX-XX');
      const u=findU(ph);sms(ph,phoneStep,()=>u?finish(u):profile({phone:ph},finish))})};
  /* вход по договору и SMS (лендинги) */
  const contract=()=>{box.innerHTML=`${head('Кабинет клиента',SUB.contract)}<form class="kit-f" novalidate>${fld('cid',AU.idLabel,'text','required autocomplete="off" autocapitalize="characters"',AU.idHint||'Указан в договоре и в SMS после замера')}${fld('phone','Телефон из договора','tel','required autocomplete="tel"')}<button class="btn kit-go" type="submit">Получить код</button>${demo}</form><p class="kit-au-f">Ещё нет договора? <a href="#${AU.lead||'top'}" class="kit-lead">${AU.leadText||'Оставьте заявку'}</a>, и доступ придёт в SMS.</p>`;
    const f=$('form',box);setTimeout(()=>f.elements.cid.focus(),60);
    $('.kit-lead',box).addEventListener('click',()=>m.close());
    $('.kit-demo',box).addEventListener('click',()=>fill(f,{cid:DEMO_U.cid,phone:DEMO_U.phone}));
    f.addEventListener('submit',e=>{e.preventDefault();clr(f);if(!kit.check(f))return;const v=f.elements.cid.value.trim().toUpperCase().replace(/\s/g,''),ph=f.elements.phone.value;
      const u=users().find(x=>String(x.cid||'').toUpperCase().replace(/\s/g,'')===v);if(!u)return err(f,'cid','Договор не найден. Проверьте номер или позвоните нам');
      if(digits(u.phone)!==digits(ph))return err(f,'phone','Этот номер не указан в договоре');sms(ph,contract,()=>finish(u))})};
  /* восстановление пароля */
  const forgot=()=>{box.innerHTML=`${head('Восстановление пароля','Укажите телефон или e-mail из аккаунта, пришлём код')}<form class="kit-f kit-noconsent" novalidate>${fld('login','Телефон или e-mail','text','required autocomplete="username"')}<button class="btn kit-go" type="submit">Получить код</button><button type="button" class="kit-lnk kit-back">Вернуться ко входу</button></form>`;
    const f=$('form',box);setTimeout(()=>f.elements.login.focus(),60);$('.kit-back',box).addEventListener('click',()=>pass('in'));
    f.addEventListener('submit',e=>{e.preventDefault();clr(f);const v=f.elements.login.value.trim();if(!v)return err(f,'login','Заполните поле');const u=findU(v);if(!u)return err(f,'login','Аккаунт с такими данными не найден');
      sms(v.includes('@')?v:u.phone,forgot,()=>{box.innerHTML=`${head('Новый пароль','')}<form class="kit-f kit-noconsent" data-meter novalidate>${fld('pass','Новый пароль','password','required autocomplete="new-password" minlength="8"')}${meter}<button class="btn kit-go" type="submit">Сохранить и войти</button></form>`;
        const g=$('form',box);setTimeout(()=>g.elements.pass.focus(),60);g.addEventListener('submit',ev=>{ev.preventDefault();clr(g);const p=g.elements.pass.value;if(strength(p)<2||p.length<8)return err(g,'pass','Не короче 8 символов, буквы и цифры');u.pass=hash(p);saveUser(u);finish(u)})},v.includes('@')?'Код из письма':'Введите код из SMS')})};
  /* магазин и компания: вход и регистрация с паролем */
  const pass=a=>{const shop=AU.kind==='shop';
    if(a==='in'){box.innerHTML=`${head(shop?'Вход в аккаунт':'Вход в личный кабинет',SUBT)}${tabs('in')}<form class="kit-f kit-noconsent" novalidate>${fld('login',shop?'Телефон или e-mail':'E-mail или телефон','text','required autocomplete="username"')}${fld('pass','Пароль','password','required autocomplete="current-password"')}<button type="button" class="kit-lnk kit-fg">Забыли пароль?</button><button class="btn kit-go" type="submit">Войти</button>${demo}</form>${shop?`<div class="kit-or"><span>или</span></div><button type="button" class="kit-alt">Войти по коду из SMS</button>`:''}`;
      const f=$('form',box);setTimeout(()=>f.elements.login.focus(),60);
      $('.kit-demo',box).addEventListener('click',()=>fill(f,{login:DEMO_U.email,pass:'demo2026'}));$('.kit-fg',box).addEventListener('click',forgot);
      const alt=$('.kit-alt',box);alt&&alt.addEventListener('click',()=>{box.innerHTML=`${head('Вход по SMS','')}<form class="kit-f kit-noconsent" novalidate>${fld('phone','Номер телефона','tel','required autocomplete="tel"')}<button class="btn kit-go" type="submit">Получить код</button><button type="button" class="kit-lnk kit-back">Войти с паролем</button></form>`;
        const g=$('form',box);setTimeout(()=>g.elements.phone.focus(),60);$('.kit-back',box).addEventListener('click',()=>pass('in'));
        g.addEventListener('submit',e=>{e.preventDefault();clr(g);const ph=g.elements.phone.value;if(!kit.phoneOk(ph))return err(g,'phone','Номер в формате +375 (XX) XXX-XX-XX');const u=findU(ph);if(!u)return err(g,'phone','Аккаунт с этим номером не найден. Зарегистрируйтесь');sms(ph,()=>pass('in'),()=>finish(u))})});
      f.addEventListener('submit',e=>{e.preventDefault();clr(f);const v=f.elements.login.value.trim(),p=f.elements.pass.value;if(!v)return err(f,'login','Заполните поле');if(!p)return err(f,'pass','Введите пароль');
        const u=findU(v);if(!u||u.pass!==hash(p))return err(f,'pass','Неверный логин или пароль');finish(u)})}
    else{const idf=AU.kind==='company';box.innerHTML=`${head(shop?'Регистрация':'Регистрация клиента',AU.upSub||(shop?'Бонусы с первой покупки и история заказов':'Для клиентов по договору'))}${tabs('up')}<form class="kit-f" data-meter novalidate>${idf?fld('cid',AU.idLabel+(AU.idOptional?', необязательно':''),'text',(AU.idOptional?'':'required ')+'autocomplete="off" autocapitalize="characters"',AU.idHint||''):''}${fld('name','Имя и фамилия','text','required autocomplete="name"')}${fld('phone','Телефон','tel','required autocomplete="tel"')}${fld('email','E-mail','email','required autocomplete="email" inputmode="email"')}${fld('pass','Пароль','password','required autocomplete="new-password" minlength="8"')}${meter}${shop?'<label class="kit-chk"><input type="checkbox" name="news" checked><span>Сообщать о скидках и новинках на e-mail</span></label>':''}<button class="btn kit-go" type="submit">Зарегистрироваться</button>${demo}</form>`;
      const f=$('form',box);setTimeout(()=>f.elements[idf?'cid':'name'].focus(),60);
      $('.kit-demo',box).addEventListener('click',()=>fill(f,Object.assign({name:'Мария Иванова',phone:'+375 (33) 765-43-21',email:'maria@example.com',pass:'Maria2026!'},idf&&!AU.idOptional?{cid:AU.newId||'2026-0532'}:{})));
      f.addEventListener('submit',e=>{e.preventDefault();clr(f);const v=Object.fromEntries(new FormData(f));
        if(idf&&!AU.idOptional&&!v.cid.trim())return err(f,'cid','Укажите '+AU.idLabel.toLowerCase());
        if(idf&&v.cid.trim()&&AU.idCheck&&!AU.idCheck(v.cid.trim()))return err(f,'cid',AU.idErr||'Номер не найден');
        if(v.name.trim().length<2)return err(f,'name','Укажите имя');if(!kit.phoneOk(v.phone))return err(f,'phone','Номер в формате +375 (XX) XXX-XX-XX');
        if(!mailOk(v.email))return err(f,'email','Проверьте адрес почты');if(v.pass.length<8||strength(v.pass)<2)return err(f,'pass','Не короче 8 символов, буквы и цифры');
        if(findU(v.phone))return err(f,'phone','Этот номер уже зарегистрирован. Войдите или восстановите пароль');if(findU(v.email))return err(f,'email','Эта почта уже зарегистрирована');
        if(!kit.check(f))return;
        sms(v.phone,()=>pass('up'),()=>{const u={id:'u'+Date.now().toString(36),created:Date.now(),name:v.name.trim(),phone:v.phone,email:v.email.trim(),pass:hash(v.pass),news:!!v.news,cid:(v.cid||'').trim().toUpperCase()};saveUser(u);u._new=1;finish(u)},'Подтвердите телефон')})}
    box.querySelectorAll('.kit-seg button').forEach(b=>b.addEventListener('click',()=>{if(b.getAttribute('aria-selected')!=='true')pass(b.dataset.to)}))};
  if(AU.kind==='sms')phoneStep();else if(AU.kind==='contract')contract();else pass(mode)});
/* нужен вход: сразу продолжает, если уже вошли */
kit.auth.require=why=>kit.user()?Promise.resolve(kit.user()):kit.auth.open('in',why);
/* кнопка кабинета в шапке */
const accBtn=()=>{const w=$('nav .wrap');if(!w)return;let b=$('.kit-acc',w);if(!b){b=D.createElement('a');b.className='kit-acc';b.dataset.kitGen='';b.href=URLOK?href('kabinet'):'#';const bg=$('.kit-burger',w);bg?bg.before(b):w.appendChild(b)}
  const ln=$('nav .links');if(ln&&!$('.kit-acc-l',ln)){const l=D.createElement('a');l.className='kit-acc-l';l.dataset.kitGen='';l.dataset.kitGo='kabinet';l.href=URLOK?href('kabinet'):'#';l.textContent=AU.kind==='contract'?'Кабинет клиента':'Личный кабинет';ln.appendChild(l)}
  const u=kit.user();b.classList.toggle('in',!!u);
  b.innerHTML=u?`<i>${esc(u.name.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase())}</i><span>${esc(u.name.split(' ')[0])}</span>`:`${I.user}<span>${AU.kind==='contract'?'Кабинет':'Войти'}</span>`;
  b.setAttribute('aria-label',u?'Личный кабинет: '+u.name:'Войти в личный кабинет');
  if(!b.kitOn){b.kitOn=1;b.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();kit.user()?go('kabinet'):kit.auth.open().then(u=>u&&go('kabinet'))})}
  dispatchEvent(new Event('resize'))};

/* ===== 5. Личный кабинет ===== */
const ui=kit.ui={
  empty:(t,s='',btn='')=>`<div class="kit-empty"><b>${t}</b>${s?`<p>${s}</p>`:''}${btn}</div>`,
  badge:(t,tone='')=>`<span class="kit-badge ${tone}">${esc(t)}</span>`,
  kv:rows=>`<dl class="kit-kv">${rows.filter(r=>r&&r[1]!=null&&r[1]!=='').map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`,
  steps:(list,at)=>`<ol class="kit-steps">${list.map((s,i)=>`<li class="${i<at?'done':i===at?'now':''}"><i></i><span>${esc(s)}</span></li>`).join('')}</ol>`,
  go:(p,t,q,cls='btn')=>`<a class="${cls}" href="${URLOK?href(p,q):'#'}" data-kit-go="${p}"${q?` data-kit-q='${esc(JSON.stringify(q))}'`:''}>${t}</a>`,
  money,dt,ru,esc};
const ST={wait:['Ожидает','warn'],soon:['Предстоит','info'],done:['Завершён','ok'],cancel:['Отменён','mute'],paid:['Оплачен','ok'],new:['Принят','info'],way:['В пути','info'],ready:['Готов к выдаче','warn']};
const TABS={
  zapisi:{t:'Мои записи',draw(el){const L=kit.db('book');const now=Date.now();
    const fut=L.filter(r=>r.st!=='cancel'&&r.start&&r.start>now).sort((a,b)=>a.start-b.start),past=L.filter(r=>!fut.includes(r));
    const card=r=>{const st=r.st==='cancel'?'cancel':r.start&&r.start>now?'soon':'done';return `<article class="kit-card" data-no="${r.no}"><header><b>${esc(r.title)}</b>${ui.badge(ST[st][0],ST[st][1])}</header>${r.start?`<p class="kit-when">${dt(r.start,{weekday:'long',day:'numeric',month:'long'})}, ${new Date(r.start).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</p>`:''}${ui.kv((r.rows||[]).filter(x=>!/дата|время|день|когда|начало/i.test(x[0])).concat([['Запись',' № '+r.no],r.pay?['Предоплата',r.paid?money(r.pay)+', оплачено':money(r.pay)+' при визите']:null]))}
<footer>${st==='soon'?`<button type="button" class="kit-lnk" data-act="cancel">Отменить запись</button>${ui.go(S.bookPage||'zapis','Перенести',null,'kit-lnk')}`:ui.go(S.bookPage||'zapis',S.again||'Записаться снова',null,'kit-lnk')}</footer></article>`};
    el.innerHTML=L.length?`${fut.length?`<h3 class="kit-h3" aria-level="2">Предстоящие</h3>${fut.map(card).join('')}`:''}${past.length?`<h3 class="kit-h3" aria-level="2">История</h3>${past.map(card).join('')}`:''}`:ui.empty('Записей пока нет','Запишитесь онлайн, запись появится здесь. Отменить или перенести её можно без звонка.',ui.go(S.bookPage||'zapis','Записаться'));
    el.onclick=e=>{const b=e.target.closest('[data-act=cancel]');if(!b)return;const no=+b.closest('[data-no]').dataset.no;if(!confirm('Отменить запись № '+no+'?'))return;kit.db('book',kit.db('book').map(r=>r.no===no?Object.assign(r,{st:'cancel'}):r));kit.toast('Запись отменена','Время освободилось для других клиентов');TABS.zapisi.draw(el)}}},
  zakazy:{t:'Мои заказы',draw(el){const L=kit.db('orders');
    el.innerHTML=L.length?L.map(o=>{const st=ST[o.st]||ST.new;const flow=o.flow||['Принят','Собираем','В пути','Получен'];return `<article class="kit-card" data-no="${esc(o.no)}"><header><b>Заказ № ${esc(o.no)}</b>${ui.badge(st[0],st[1])}</header><p class="kit-when">${dt(o.date,{day:'numeric',month:'long',year:'numeric'})} · ${money(o.sum)}</p>
<ul class="kit-items">${(o.items||[]).map(i=>`<li><span>${esc(i.t)}</span><em>${i.q>1?i.q+' × ':''}${money(i.p)}</em></li>`).join('')}</ul>${o.st!=='cancel'?ui.steps(flow,o.step??0):''}${ui.kv([['Доставка',o.ship],['Оплата',o.pay]])}
<footer>${o.st==='wait'?`<button type="button" class="kit-lnk" data-act="pay">Оплатить ${money(o.sum)}</button>`:''}${S.reorder?`<button type="button" class="kit-lnk" data-act="again">Повторить заказ</button>`:''}</footer></article>`}).join(''):ui.empty('Заказов пока нет','Оформленные заказы появятся здесь вместе со статусом доставки.',ui.go(S.shopPage||'katalog','Перейти в каталог'));
    el.onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const no=b.closest('[data-no]').dataset.no,o=kit.db('orders').find(x=>String(x.no)===no);if(!o)return;
      if(b.dataset.act==='again')S.reorder(o);
      if(b.dataset.act==='pay')kit.pay({amount:o.sum,order:'Заказ № '+o.no,methods:['card','erip']}).then(r=>{if(!r.paid)return;kit.db('orders',kit.db('orders').map(x=>String(x.no)===no?Object.assign(x,{st:'paid',pay:r.label}):x));TABS.zakazy.draw(el)})}}},
  adresa:{t:'Адреса',draw(el){const L=kit.db('addr');
    el.innerHTML=`${L.length?L.map((a,i)=>`<article class="kit-card kit-addr"><header><b>${esc(a.t||'Адрес')}</b>${i===0?ui.badge('Основной','ok'):`<button type="button" class="kit-lnk" data-main="${i}">Сделать основным</button>`}</header><p>${esc(a.a)}</p><footer><button type="button" class="kit-lnk" data-del="${i}">Удалить</button></footer></article>`).join(''):ui.empty('Адресов пока нет','Сохраните адрес, и при заказе его не придётся вводить заново.')}
<form class="kit-f kit-addf kit-noconsent" novalidate><h3 class="kit-h3" aria-level="2">Новый адрес</h3><div class="kit-row">${fld('t','Название','text','placeholder="Дом, работа" maxlength="30"')}${fld('city','Город','text','required value="Минск" autocomplete="address-level2"')}</div>${fld('a','Улица, дом, квартира','text','required autocomplete="street-address" placeholder="ул. Сурганова, 24, кв. 15"')}<div class="kit-row">${fld('ent','Подъезд, этаж','text','placeholder="2 подъезд, 5 этаж"')}${fld('code','Домофон','text','placeholder="15"')}</div><button class="btn" type="submit">Сохранить адрес</button></form>`;
    el.onclick=e=>{const d=e.target.closest('[data-del]'),mn=e.target.closest('[data-main]');if(d){const A=kit.db('addr');A.splice(+d.dataset.del,1);kit.db('addr',A);TABS.adresa.draw(el)}if(mn){const A=kit.db('addr');A.unshift(A.splice(+mn.dataset.main,1)[0]);kit.db('addr',A);TABS.adresa.draw(el)}};
    $('form',el).addEventListener('submit',e=>{e.preventDefault();const f=e.target;clr(f);const v=Object.fromEntries(new FormData(f));if(!v.city.trim())return err(f,'city','Укажите город');if(v.a.trim().length<5)return err(f,'a','Укажите улицу и дом');
      kit.push('addr',{t:v.t.trim()||'Адрес',a:[v.city.trim(),v.a.trim(),v.ent.trim(),v.code.trim()?'домофон '+v.code.trim():''].filter(Boolean).join(', ')});const A=kit.db('addr');if(A.length>1)A.push(A.shift());kit.db('addr',A);kit.toast('Адрес сохранён');TABS.adresa.draw(el)})}},
  bonusy:{t:'Бонусы',draw(el){const b=kit.db('bonus');const bal=b.bal||0,lv=AU.levels||[['Старт',0,3],['Серебро',300,5],['Золото',800,7]];const spent=b.spent||0;const li=lv.reduce((a,x,i)=>spent>=x[1]?i:a,0),nx=lv[li+1];
    el.innerHTML=`<div class="kit-bcard"><div><small>${esc(AU.cardName||'Бонусная карта')}</small><b>${bal} ${ru(bal,'бонус','бонуса','бонусов')}</b><span>1 бонус = 1 рубль скидки</span></div><div class="kit-bno"><small>Карта</small><b>${esc(b.card||'2026 0418 0042')}</b><span>${lv[li][0]} · кешбэк ${lv[li][2]}%</span></div></div>
${nx?`<div class="kit-prog"><p>До уровня «${nx[0]}» осталось ${money(nx[1]-spent)} покупок</p><i style="--p:${Math.min(100,Math.round(spent/nx[1]*100))}%"></i></div>`:''}
<h3 class="kit-h3" aria-level="2">Как это работает</h3><ul class="kit-ul">${lv.map(x=>`<li><b>${x[0]}</b> — кешбэк ${x[2]}% ${x[1]?'от '+money(x[1])+' покупок':'с первой покупки'}</li>`).join('')}<li>Бонусами можно оплатить до 30% заказа</li></ul>
<h3 class="kit-h3" aria-level="2">История</h3>${(b.log||[]).length?`<ul class="kit-log">${b.log.map(x=>`<li><span>${esc(x.t)}<small>${dt(x.d)}</small></span><em class="${x.v>0?'plus':''}">${x.v>0?'+':''}${x.v}</em></li>`).join('')}</ul>`:ui.empty('Начислений пока нет','Бонусы начислятся после первой покупки.')}`}},
  profil:{t:'Профиль',draw(el){const u=kit.user();const pw=AU.kind==='shop'||AU.kind==='company';const n=u.notify||{sms:true,email:!!u.email,viber:false,tg:false};
    el.innerHTML=`<form class="kit-f kit-noconsent kit-pf" novalidate><h3 class="kit-h3" aria-level="2">Личные данные</h3><div class="kit-row">${fld('name','Имя и фамилия','text','required autocomplete="name" value="'+esc(u.name)+'"')}${fld('birth','Дата рождения','date','value="'+esc(u.birth||'')+'"')}</div><div class="kit-row">${fld('phone','Телефон','tel','readonly value="'+esc(u.phone)+'"','Сменить номер можно через администратора')}${fld('email','E-mail','email','autocomplete="email" value="'+esc(u.email||'')+'"')}</div>${(AU.extra||[]).map(x=>fld(x.n,x.l,x.t||'text','value="'+esc((u.extra||{})[x.n]||'')+'"')).join('')}
<h3 class="kit-h3" aria-level="2">Уведомления</h3><div class="kit-sw">${[['sms','SMS'],['email','E-mail'],['viber','Viber'],['tg','Telegram']].map(([k,t])=>`<label class="kit-tg"><input type="checkbox" name="n_${k}"${n[k]?' checked':''}><i></i><span>${t}</span></label>`).join('')}</div><p class="kit-note">${AU.notifyText||'Напоминания о записях, статусы заказов и чеки.'}</p>
${AU.kind==='shop'?`<label class="kit-chk"><input type="checkbox" name="news"${u.news?' checked':''}><span>Получать скидки и новинки на e-mail</span></label>`:''}<button class="btn" type="submit">Сохранить</button></form>
${pw?`<form class="kit-f kit-noconsent kit-pf2" data-meter novalidate><h3 class="kit-h3" aria-level="2">Пароль</h3><div class="kit-row">${fld('old','Текущий пароль','password','autocomplete="current-password"')}${fld('pass','Новый пароль','password','autocomplete="new-password"')}</div>${meter}<button class="btn kit-sec" type="submit">Сменить пароль</button></form>`:''}
<div class="kit-danger"><button type="button" class="kit-lnk" data-act="out">${I.out}Выйти</button><button type="button" class="kit-lnk kit-red" data-act="del">Удалить аккаунт</button></div>`;
    bindPw(el);
    $('.kit-pf',el).addEventListener('submit',e=>{e.preventDefault();const f=e.target;clr(f);const v=Object.fromEntries(new FormData(f));if(v.name.trim().length<2)return err(f,'name','Укажите имя');if(v.email&&!mailOk(v.email))return err(f,'email','Проверьте адрес почты');
      Object.assign(u,{name:v.name.trim(),birth:v.birth,email:v.email.trim(),news:!!v.news,notify:{sms:!!v.n_sms,email:!!v.n_email,viber:!!v.n_viber,tg:!!v.n_tg},extra:Object.assign({},u.extra,Object.fromEntries((AU.extra||[]).map(x=>[x.n,v[x.n]||''])))});saveUser(u);accBtn();head();kit.toast('Изменения сохранены')});
    const f2=$('.kit-pf2',el);f2&&f2.addEventListener('submit',e=>{e.preventDefault();clr(f2);const o=f2.elements.old.value,p=f2.elements.pass.value;if(hash(o)!==u.pass)return err(f2,'old','Неверный текущий пароль');if(p.length<8||strength(p)<2)return err(f2,'pass','Не короче 8 символов, буквы и цифры');u.pass=hash(p);saveUser(u);f2.reset();$('.kit-meter',f2).dataset.s=0;kit.toast('Пароль изменён')});
    el.onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='out')kit.auth.logout();
      if(b.dataset.act==='del'&&confirm('Удалить аккаунт и все данные в нём? Это действие нельзя отменить.')){ls.del(K.data(u.id));if(u.id!=='demo')ls.set(K.users,users().filter(x=>x.id!==u.id));else ls.set(K.users,users().filter(x=>x.id!=='demo'));kit.auth.logout()}}}}};
/* вкладки для договоров: ход работ, документы, платежи */
Object.assign(TABS,{
  hod:{t:'Ход работ',draw(el){const h=kit.db('hod');if(!h||!h.steps){el.innerHTML=ui.empty('Работ пока нет','После подписания договора здесь появятся этапы и даты.');return}
    el.innerHTML=`<div class="kit-card"><header><b>${esc(h.t)}</b>${ui.badge(h.steps[h.at]||'Готово','info')}</header>${ui.steps(h.steps,h.at)}${ui.kv(h.kv||[])}</div><h3 class="kit-h3" aria-level="2">Лента событий</h3><ul class="kit-log">${(h.log||[]).map(x=>`<li><span>${esc(x.t)}<small>${dt(x.d,{day:'numeric',month:'long'})}${x.w?' · '+esc(x.w):''}</small></span></li>`).join('')}</ul>${h.contact?`<div class="kit-bk-save" style="margin-top:18px"><p><b>${esc(h.contact[0])}</b>${esc(h.contact[1])}</p><a class="kit-lnk" href="tel:${esc(h.contact[2])}">Позвонить</a></div>`:''}`}},
  docs:{t:'Документы',draw(el){const L=kit.db('docs');el.innerHTML=L.length?`<ul class="kit-log">${L.map(x=>`<li><span>${esc(x.t)}<small>${esc(x.s||'')}${x.d?' · '+dt(x.d,{day:'numeric',month:'long',year:'numeric'}):''}</small></span><button type="button" class="kit-lnk" data-doc>PDF</button></li>`).join('')}</ul>`:ui.empty('Документов пока нет','Договор, акты и чеки появятся здесь.');
    el.onclick=e=>{if(e.target.closest('[data-doc]'))kit.toast('Документ скачивается','Демо: файла нет, но в настоящем кабинете здесь PDF')}}},
  plat:{t:'Платежи',draw(el){const L=kit.db('pays');const due=L.filter(x=>!x.paid);
    el.innerHTML=L.length?`${due.length?`<div class="kit-bk-save"><p><b>К оплате ${money(due.reduce((s,x)=>s+x.sum,0))}</b>${esc(due[0].t)}${due[0].till?', до '+dt(due[0].till):''}</p><button type="button" class="btn" data-pay style="width:auto;min-height:44px">Оплатить</button></div>`:''}<ul class="kit-log" style="margin-top:12px">${L.map(x=>`<li><span>${esc(x.t)}<small>${x.paid?'Оплачено'+(x.d?' '+dt(x.d):''):'Ожидает оплаты'}</small></span><em class="${x.paid?'plus':''}">${money(x.sum)}</em></li>`).join('')}</ul>`:ui.empty('Платежей пока нет','');
    el.onclick=e=>{if(!e.target.closest('[data-pay]'))return;const x=due[0];kit.pay({amount:x.sum,order:x.t,methods:['card','erip']}).then(r=>{if(!r.paid)return;kit.db('pays',kit.db('pays').map(y=>y.t===x.t?Object.assign(y,{paid:true,d:Date.now()}):y));TABS.plat.draw(el)})}}}});
kit.tabs=TABS;
const cab=()=>{if(!main||!has('kabinet'))return;let s=$('#kabinet');if(!s){s=D.createElement('section');s.id='kabinet';s.className='band kit-cab';s.dataset.page='kabinet';s.dataset.kitGen='';s.innerHTML='<div class="wrap"></div>';main.appendChild(s)}};
let head=()=>{};
const drawCab=()=>{const s=$('#kabinet');if(!s)return;const w=$('.wrap',s),u=kit.user();
  if(!u){/* окно входа уже есть в готовой странице: заново не рисуем, чтобы текст не мигал */if(!$('.kit-gate',w))w.innerHTML=`<div class="kit-gate"><div><h1 class="kit-h1">${AU.kind==='contract'?'Кабинет клиента':'Личный кабинет'}</h1><p class="kit-lead2">${SUBT}</p><ul class="kit-ul kit-ticks">${perks().map(x=>`<li>${I.ok}${esc(x)}</li>`).join('')}</ul></div><div class="kit-gate-c"><p>${AU.kind==='sms'?'Войдите по номеру телефона. Пароль не нужен.':AU.kind==='contract'?'Вход по номеру договора и коду из SMS.':'Войдите или создайте аккаунт за минуту.'}</p><button type="button" class="btn" data-in>${AU.kind==='sms'?'Войти по телефону':AU.kind==='contract'?'Войти в кабинет':'Войти'}</button>${AU.kind==='shop'||AU.kind==='company'?'<button type="button" class="kit-lnk" data-up>Зарегистрироваться</button>':''}<p class="kit-au-demo">Демо: на шаге входа есть кнопка «Заполнить демо-данными», аккаунт уже с историей.</p></div></div>`;
    w.onclick=e=>{if(e.target.closest('[data-in]'))kit.auth.open('in');if(e.target.closest('[data-up]'))kit.auth.open('up')};return}
  const tabs=(S.cab||['profil']).map(t=>typeof t==='string'?Object.assign({id:t},TABS[t]):t).filter(t=>t&&t.draw);if(!tabs.some(t=>t.id==='profil'))tabs.push(Object.assign({id:'profil'},TABS.profil));
  const at=tabs.find(t=>t.id===cur.q.tab)||tabs[0];
  w.innerHTML=`<div class="kit-cab-h"><div class="kit-ava">${esc(u.name.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase())}</div><div><h1 class="kit-h1">${esc(u.name)}</h1><p class="kit-cab-c"><span>${esc(u.phone)}</span>${u.email?`<span>${esc(u.email)}</span>`:''}${u.cid&&(AU.kind==='contract'||AU.kind==='company')?`<span>${esc(AU.idShort||'договор')} № ${esc(u.cid)}</span>`:''}</p></div><button type="button" class="kit-lnk kit-out" aria-label="Выйти">${I.out}<span>Выйти</span></button></div>
<div class="kit-cab-g"><div class="kit-tabs" role="tablist" aria-label="Разделы кабинета">${tabs.map(t=>`<button type="button" role="tab" id="kt-${t.id}" aria-controls="kp" aria-selected="${t===at}" data-tab="${t.id}">${esc(t.t)}</button>`).join('')}</div><div class="kit-panel" id="kp" role="tabpanel" aria-labelledby="kt-${at.id}"></div></div>`;
  head=()=>{const h=$('.kit-cab-h .kit-h1',w);if(h)h.textContent=kit.user().name};
  $('.kit-out',w).onclick=()=>kit.auth.logout();
  $('.kit-tabs',w).onclick=e=>{const b=e.target.closest('[data-tab]');if(!b||b.getAttribute('aria-selected')==='true')return;go('kabinet',b.dataset.tab===tabs[0].id?{}:{tab:b.dataset.tab},{replace:true,keep:true});$('#kt-'+b.dataset.tab).focus()};
  $('.kit-tabs',w).onkeydown=e=>{if(!/Arrow(Left|Right|Up|Down)/.test(e.key))return;e.preventDefault();const B=$$('[data-tab]',w),i=B.findIndex(x=>x.getAttribute('aria-selected')==='true'),n=B[(i+(/Right|Down/.test(e.key)?1:-1)+B.length)%B.length];n.click()};
  const p=$('.kit-panel',w);p.onclick=null;try{at.draw(p,{user:u,ui,kit})}catch(e){console.error(e);p.innerHTML=ui.empty('Раздел временно недоступен','')}
  const sel=$('[aria-selected=true]',w);sel&&sel.scrollIntoView&&SIV.call(sel,{block:'nearest',inline:'nearest'})};
kit.cab=drawCab;
D.addEventListener('kit:page',e=>{if(e.detail.page==='kabinet')drawCab()});
D.addEventListener('kit:auth',()=>{if(cur.p==='kabinet')drawCab()});
/* записи из kit.book сохраняются в кабинет */
const pendBook=[];
kit.onBook=rec=>{admIn('book',JSON.parse(JSON.stringify(rec)));rec.st='soon';rec.title=String(rec.title||'Запись').replace(/^[^:]{2,40}:\s+/,'');rec.rows=(rec.rows||[]).filter(r=>!(r[0]==='Услуга'&&r[1]===rec.title));if(kit.user())kit.push('book',rec);else pendBook.push(rec)};
kit.onBookDone=(slot,rec)=>{if(!has('kabinet'))return;const u=kit.user();
  if(u){slot.innerHTML=`<p class="kit-bk-saved">${I.ok}Запись сохранена в <a href="${URLOK?href('kabinet'):'#'}" data-kit-go="kabinet">личном кабинете</a>. Там её можно перенести или отменить.</p>`;slot.onclick=e=>{if(e.target.closest('a')){const m=slot.closest('.kit-modal');m&&m.close&&m.close()}};return}
  slot.innerHTML=`<div class="kit-bk-save"><p><b>Сохраните запись в кабинете</b>Чтобы перенести или отменить её без звонка. Вход по номеру телефона.</p><button type="button" class="kit-lnk">Сохранить</button></div>`;
  $('button',slot).onclick=()=>kit.auth.open('in','Запись № '+rec.no+' появится в кабинете после входа').then(u=>{if(!u)return;pendBook.splice(0).forEach(r=>kit.push('book',r));slot.innerHTML=`<p class="kit-bk-saved">${I.ok}Запись сохранена в <a href="${URLOK?href('kabinet'):'#'}" data-kit-go="kabinet">личном кабинете</a>.</p>`;slot.onclick=e=>{if(e.target.closest('a')){const m=slot.closest('.kit-modal');m&&m.close&&m.close()}}})};
/* заказы из магазина */
kit.order=o=>{const rec=Object.assign({no:String(Math.floor(100000+Math.random()*899999)),date:Date.now(),st:'new',step:0},o);if(kit.user()){kit.push('orders',rec);
  if(o.bonus!==false&&AU.bonus!==false){const b=kit.db('bonus');const add=Math.floor(rec.sum*((AU.cash||3)/100));if(add>0){b.bal=(b.bal||0)+add;b.spent=(b.spent||0)+rec.sum;b.log=[{t:'Заказ № '+rec.no,d:Date.now(),v:add}].concat(b.log||[]);kit.db('bonus',b)}}}return rec};

/* ===== 6. Оплата: bePaid, ЕРИП, рассрочка, при получении ===== */
const MARK={visa:'<span class="kit-pm p-visa">VISA</span>',mc:'<span class="kit-pm p-mc"><i></i><i></i></span>',belkart:'<span class="kit-pm p-bk">БЕЛКАРТ</span>',erip:'<span class="kit-pm p-erip">ЕРИП</span>',bepaid:'<span class="kit-pm p-bp">bePaid</span>'};
kit.payMarks=()=>`<div class="kit-pms" aria-label="Принимаем к оплате">${MARK.visa}${MARK.mc}${MARK.belkart}${MARK.erip}${MARK.bepaid}</div>`;
const METH={card:['Картой онлайн','Visa, Mastercard, Белкарт через bePaid'],erip:['ЕРИП','В банкинге, банкомате или кассе банка'],halva:['Рассрочка 0%','Картой «Халва» или «Карта покупок»'],cod:['При получении','Наличными или картой курьеру']};
kit.payLabel=m=>(METH[m]||[m])[0];
kit.pay=o=>new Promise(res=>{let done={paid:false,method:null};const meth=(o.methods||['card','erip','halva','cod']).filter(x=>METH[x]);
  const host=o.into||$('.kit-pay',kit.modal('<div class="kit-pay"></div>','kit-paym'));const modal=!o.into&&host.closest('.kit-modal');
  if(modal)modal.addEventListener('kit:close',()=>res(done));
  const end=r=>{done=r;if(modal)setTimeout(()=>modal.close(),r.paid?1100:0);else res(r)};
  const sum=money(o.amount);
  const top=`<div class="kit-pay-h"><span>${MARK.bepaid}<small>Защищённая оплата</small></span><b>${sum}</b></div><p class="kit-pay-o">${esc(o.order||'Оплата заказа')}</p>`;
  const choose=()=>{if(meth.length===1)return run(meth[0]);
    host.innerHTML=`${top}<div class="kit-pay-l" role="radiogroup" aria-label="Способ оплаты">${meth.map((k,i)=>`<label class="kit-opt"><input type="radio" name="kpm" value="${k}"${i?'':' checked'}><span><b>${METH[k][0]}</b><small>${METH[k][1]}</small></span>${k==='card'?`<em>${MARK.visa}${MARK.mc}${MARK.belkart}</em>`:k==='erip'?`<em>${MARK.erip}</em>`:''}</label>`).join('')}</div><button type="button" class="btn kit-go">Продолжить</button>`;
    $('.kit-go',host).onclick=()=>run($('input:checked',host).value)};
  const run=k=>({card:()=>card(),erip,halva,cod:()=>end({paid:false,method:'cod',label:'При получении'})})[k]();
  const back=()=>meth.length>1?`<button type="button" class="kit-lnk kit-pb">← Другой способ</button>`:'';
  const bindBack=()=>{const b=$('.kit-pb',host);b&&(b.onclick=choose)};
  const card=(plan)=>{host.innerHTML=`${top}${plan?`<p class="kit-pay-plan">${esc(plan)}</p>`:''}<form class="kit-f kit-card-f kit-noconsent" novalidate autocomplete="on"><div class="kit-cc"><label class="kit-fld kit-ccn"><span>Номер карты</span><input name="cn" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" maxlength="23" required><i class="kit-brand"></i></label>
<div class="kit-row"><label class="kit-fld"><span>Срок</span><input name="ex" inputmode="numeric" autocomplete="cc-exp" placeholder="ММ/ГГ" maxlength="5" required></label><label class="kit-fld"><span>CVC</span><input name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="•••" maxlength="3" type="password" required></label></div>
<label class="kit-fld"><span>Имя на карте</span><input name="hn" autocomplete="cc-name" placeholder="IVAN IVANOV" autocapitalize="characters"></label></div>
<p class="kit-au-demo">Демо: деньги не списываются. Тестовая карта <button type="button" class="kit-lnk kit-test">4200 0000 0000 0000</button>, любой срок в будущем и CVC.</p>
<button class="btn kit-go" type="submit">${I.lock}Оплатить ${sum}</button></form><p class="kit-pay-sec">Данные карты передаются по защищённому соединению и не хранятся на сайте продавца. 3-D Secure.</p>${back()}`;bindBack();
    const f=$('form',host),cn=f.elements.cn,ex=f.elements.ex,cvc=f.elements.cvc,br=$('.kit-brand',host);
    const brand=v=>/^4/.test(v)?'visa':/^(5[1-5]|2[2-7])/.test(v)?'mc':/^9112/.test(v)?'belkart':'';
    cn.addEventListener('input',()=>{const d=cn.value.replace(/\D/g,'').slice(0,19);kit.put(cn,d.replace(/(\d{4})(?=\d)/g,'$1 '));const b=brand(d);br.innerHTML=b?MARK[b]:'';if(d.length===16)ex.focus()});
    ex.addEventListener('input',e=>{let d=ex.value.replace(/\D/g,'').slice(0,4);if(d.length===1&&+d>1)d='0'+d;ex.value=d.length>2?d.slice(0,2)+'/'+d.slice(2):d;if(d.length===4)cvc.focus()});
    cvc.addEventListener('input',()=>{cvc.value=cvc.value.replace(/\D/g,'').slice(0,3)});
    f.elements.hn.addEventListener('input',e=>{const i=e.target;kit.put(i,i.value.toUpperCase().replace(/[^A-Z\s-]/g,''))});
    $('.kit-test',host).onclick=()=>{cn.value='4200 0000 0000 0000';cn.dispatchEvent(new Event('input'));const d=new Date();ex.value='12/'+String(d.getFullYear()+2).slice(2);cvc.value='123';f.elements.hn.value='IVAN IVANOV';clr(f)};
    const luhn=d=>{let s=0;for(let i=0;i<d.length;i++){let n=+d[d.length-1-i];if(i%2){n*=2;if(n>9)n-=9}s+=n}return s%10===0};
    f.addEventListener('submit',e=>{e.preventDefault();clr(f);const d=cn.value.replace(/\D/g,'');if(d.length<16||!luhn(d))return err(f,'cn','Проверьте номер карты');
      const [mm,yy]=ex.value.split('/').map(Number);const now=new Date();if(!mm||mm>12||!yy||new Date(2000+yy,mm)<=now)return err(f,'ex','Проверьте срок действия');if(cvc.value.length<3)return err(f,'cvc','3 цифры с обратной стороны');
      const last=d.slice(-4);const b=$('.kit-go',f);b.disabled=true;b.innerHTML='<span class="kit-spin"></span>Проверяем карту…';
      setTimeout(()=>s3d(last,brand(d)),700)})};
  const s3d=(last,b)=>{const code=smsCode();host.innerHTML=`<div class="kit-3ds"><p class="kit-3ds-b">${MARK[b]||MARK.visa}<span>Подтверждение платежа</span></p>${ui.kv([['Магазин',NAME],['Сумма',sum],['Карта','•••• '+last]])}<form class="kit-f kit-noconsent" novalidate><label class="kit-fld kit-code"><span>Код из SMS банка</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="4" required></label><p class="kit-au-demo">Демо: код подтверждения <b>${code}</b></p><button class="btn kit-go" type="submit">Подтвердить</button></form></div>`;
    const f=$('form',host),i=f.elements.code;setTimeout(()=>i.focus(),60);
    const ok=()=>{clr(f);if(i.value!==code)return err(f,'code','Неверный код');const bt=$('.kit-go',f);bt.disabled=true;bt.innerHTML='<span class="kit-spin"></span>Проводим оплату…';
      setTimeout(()=>{host.innerHTML=`<div class="kit-paid"><i>${I.ok}</i><b>Оплачено ${sum}</b><p>Карта •••• ${last}. Чек отправим на e-mail.</p></div>`;end({paid:true,method:'card',label:'Картой онлайн, •••• '+last,last})},900)};
    i.addEventListener('input',()=>{i.value=i.value.replace(/\D/g,'').slice(0,4);if(i.value.length===4)ok()});f.addEventListener('submit',e=>{e.preventDefault();ok()})};
  function erip(){const no=String(Math.floor(10000000+Math.random()*89999999));const qr=[...Array(441)].map((_,i)=>{const x=i%21,y=i/21|0;const fin=(a,b)=>x>=a&&x<a+7&&y>=b&&y<b+7;const inF=fin(0,0)||fin(14,0)||fin(0,14);if(inF){const cx=x<7?x:x-14,cy=y<7?y:y-14;const r=Math.max(Math.abs(cx-3),Math.abs(cy-3));return r!==2}return (Math.sin(i*12.9898+no%97)*43758.5453%1+1)%1>.52}).map((v,i)=>v?`<rect x="${i%21}" y="${i/21|0}" width="1" height="1"/>`:'').join('');
    host.innerHTML=`${top}<div class="kit-erip"><svg class="kit-qr" viewBox="-1 -1 23 23" aria-label="QR-код для оплаты"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/>${qr}</svg><div><p class="kit-erip-n"><small>Номер заказа для оплаты</small><b>${no}</b><button type="button" class="kit-lnk kit-cp">Скопировать</button></p><p class="kit-note">Счёт действует 3 дня. Отсканируйте QR в приложении банка или найдите услугу в дереве ЕРИП:</p></div></div>
<ol class="kit-path"><li>Система «Расчёт» (ЕРИП)</li><li>Интернет-магазины и сервисы</li><li>${esc(AU.eripGroup||'B')}</li><li>bePaid</li><li>${esc(NAME)}</li></ol><button type="button" class="btn kit-go">Я оплатил, проверить</button><button type="button" class="kit-lnk kit-later">Оплачу позже, заказ сохранится</button>${back()}`;bindBack();
    $('.kit-cp',host).onclick=e=>{navigator.clipboard&&navigator.clipboard.writeText(no).catch(()=>{});e.target.textContent='Скопировано'};
    $('.kit-later',host).onclick=()=>end({paid:false,method:'erip',label:'ЕРИП, счёт № '+no,pending:true,erip:no});
    $('.kit-go',host).onclick=e=>{const b=e.currentTarget;b.disabled=true;b.innerHTML='<span class="kit-spin"></span>Проверяем оплату…';setTimeout(()=>{host.innerHTML=`<div class="kit-paid"><i>${I.ok}</i><b>Оплата получена</b><p>ЕРИП, счёт № ${no}. Демо: оплата имитирована.</p></div>`;end({paid:true,method:'erip',label:'ЕРИП, счёт № '+no,erip:no})},1100)}}
  function halva(){const plans=AU.plans||[['Халва',[2,3]],['Карта покупок',[2,3,4]]];let pi=0,mi=0;
    const draw=()=>{const [n,ms]=plans[pi];mi=Math.min(mi,ms.length-1);const per=o.amount/ms[mi];
      host.innerHTML=`${top}<div class="kit-seg" role="tablist">${plans.map((p,i)=>`<button type="button" role="tab" aria-selected="${i===pi}" data-p="${i}">${p[0]}</button>`).join('')}</div><p class="kit-note">Без переплаты, сумма делится на равные платежи. Нужна рассрочная карта банка-партнёра.</p>
<div class="kit-terms">${ms.map((x,i)=>`<label class="kit-opt sm"><input type="radio" name="kt" value="${i}"${i===mi?' checked':''}><span><b>${x} ${ru(x,'месяц','месяца','месяцев')}</b><small>${money(o.amount/x)} в месяц</small></span></label>`).join('')}</div>
${ui.kv([['Первый платёж сегодня',money(per)],['Переплата','0 р.'],['Итого',sum]])}<button type="button" class="btn kit-go">Оплатить картой «${n}»</button>${back()}`;bindBack();
      $$('[data-p]',host).forEach(b=>b.onclick=()=>{pi=+b.dataset.p;draw()});$$('[name=kt]',host).forEach(r=>r.onchange=()=>{mi=+r.value;draw()});
      $('.kit-go',host).onclick=()=>{const plan=`Рассрочка «${n}» на ${ms[mi]} ${ru(ms[mi],'месяц','месяца','месяцев')}: ${money(per)} в месяц`;card(plan)}};draw()}
  choose()});

/* ===== 7. Доставка: курьер, Европочта, Белпочта, самовывоз ===== */
const EP=[['Минск','Отделение № 1, ул. Кальварийская, 24'],['Минск','Отделение № 7, пр. Независимости, 117'],['Минск','Отделение № 12, ул. Притыцкого, 29'],['Минск','Отделение № 21, ул. Есенина, 6'],['Минск','Отделение № 34, ул. Мстиславца, 11'],['Брест','Отделение № 1, ул. Московская, 210'],['Витебск','Отделение № 2, пр. Победы, 8'],['Гомель','Отделение № 3, ул. Советская, 97'],['Гродно','Отделение № 1, ул. Горького, 91'],['Могилёв','Отделение № 4, пр. Мира, 21'],['Барановичи','Отделение № 1, ул. Советская, 79'],['Борисов','Отделение № 2, ул. Строителей, 26'],['Пинск','Отделение № 1, ул. Брестская, 14'],['Солигорск','Отделение № 1, ул. Козлова, 21'],['Молодечно','Отделение № 1, ул. Великий Гостинец, 46'],['Лида','Отделение № 1, ул. Советская, 23']];
const SHIPS={courier:['Курьером','По Минску, на следующий день'],europost:['Европочта','До отделения, 1–3 дня по Беларуси'],belpost:['Белпочта','Посылка в почтовое отделение, 2–5 дней'],pickup:['Самовывоз','Из магазина, сегодня']};
/* kit.ship(container,{methods,prices:{courier:7,...},free:100,days:{}},onchange) → {get()} */
kit.ship=(el,o={},cb=()=>{})=>{const ms=(o.methods||['courier','europost','belpost','pickup']).filter(x=>SHIPS[x]);const P=Object.assign({courier:7,europost:4.5,belpost:5,pickup:0},o.prices||{});const T=Object.assign({},...ms.map(k=>({[k]:SHIPS[k][1]})),o.days||{});
  let st={m:ms[0],point:null,addr:''};const free=k=>o.free&&o.sum&&o.sum()>=o.free&&k!=='pickup';
  const price=k=>free(k)?0:P[k];
  const draw=()=>{const u=kit.user(),A=u?kit.db('addr'):[];
    el.innerHTML=`<div class="kit-ship" role="radiogroup" aria-label="Способ доставки">${ms.map(k=>`<label class="kit-opt"><input type="radio" name="ksh" value="${k}"${k===st.m?' checked':''}><span><b>${SHIPS[k][0]}</b><small>${esc(T[k])}</small></span><em>${price(k)?money(price(k)):k==='pickup'?'бесплатно':'0 р.'}</em></label>`).join('')}</div>
<div class="kit-ship-x">${st.m==='courier'?(A.length?`<label class="kit-fld"><span>Адрес доставки</span><select name="kaddr" class="kit-sel">${A.map(a=>`<option>${esc(a.a)}</option>`).join('')}<option value="">Другой адрес…</option></select></label>`:'')+`<label class="kit-fld kit-addr-i"${A.length?' hidden':''}><span>Адрес доставки</span><input name="kaddr2" autocomplete="street-address" placeholder="Минск, ул. Сурганова, 24, кв. 15"></label>`
      :st.m==='europost'?`<div class="kit-pt">${st.point?`<p><b>${esc(st.point[0])}</b>${esc(st.point[1])}</p><button type="button" class="kit-lnk kit-pick">Изменить</button>`:`<button type="button" class="kit-pick-b kit-pick">Выбрать отделение Европочты</button>`}</div>`
      :st.m==='belpost'?`<div class="kit-row"><label class="kit-fld"><span>Индекс</span><input name="kidx" inputmode="numeric" maxlength="6" placeholder="220000"></label><label class="kit-fld"><span>Город</span><input name="kcity" placeholder="Гомель"></label></div><label class="kit-fld"><span>Улица, дом, квартира</span><input name="kst" placeholder="ул. Советская, 10, кв. 4"></label>`
      :`<p class="kit-note">${esc(o.pickup||'Заказ будет готов через 2 часа, придёт SMS. Храним 3 дня.')}</p>`}${o.free&&!free('courier')&&st.m!=='pickup'?`<p class="kit-note">Бесплатная доставка от ${money(o.free)}</p>`:''}</div>`;
    const s=$('.kit-sel',el),i=$('.kit-addr-i',el);s&&(s.onchange=()=>{i.hidden=!!s.value;if(!s.value)$('input',i).focus()});
    $$('.kit-pick',el).forEach(b=>b.onclick=pick)};
  const pick=()=>{const m=kit.modal(`<div class="kit-au kit-eps"><h3>Отделения Европочты</h3><label class="kit-sq">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'}<input type="search" placeholder="Город или улица" aria-label="Город или улица"></label><div class="kit-epl" role="list"></div></div>`,'kit-top');
    const i=$('input',m),l=$('.kit-epl',m);const dr=()=>{const q=i.value.trim().toLowerCase().replace(/ё/g,'е');const L=EP.filter(x=>(x[0]+' '+x[1]).toLowerCase().replace(/ё/g,'е').includes(q));
      l.innerHTML=L.length?L.map(x=>`<button type="button" role="listitem" data-i="${EP.indexOf(x)}"><b>${x[0]}</b><span>${x[1]}</span><small>Пн–Пт 9:00–20:00, Сб 10:00–16:00</small></button>`).join(''):'<p class="kit-sh">Не нашли. Попробуйте другой город</p>'};
    i.oninput=dr;dr();setTimeout(()=>i.focus(),80);l.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;st.point=EP[+b.dataset.i];m.close();draw();cb()}};
  el.addEventListener('change',e=>{if(e.target.name==='ksh'){st.m=e.target.value;draw();cb()}});draw();
  return{get(){const r={m:st.m,label:SHIPS[st.m][0],price:price(st.m)};
      if(st.m==='courier'){const s=$('.kit-sel',el);r.addr=s&&s.value?s.value:($('[name=kaddr2]',el)||{}).value||'';if(r.addr.trim().length<6)return{error:'Укажите адрес доставки',el:$('[name=kaddr2]',el)}}
      if(st.m==='europost'){if(!st.point)return{error:'Выберите отделение Европочты',el:$('.kit-pick',el)};r.addr=st.point.join(', ')}
      if(st.m==='belpost'){const x=$('[name=kidx]',el).value,c=$('[name=kcity]',el).value,s2=$('[name=kst]',el).value;if(!/^\d{6}$/.test(x))return{error:'Индекс из 6 цифр',el:$('[name=kidx]',el)};if(c.trim().length<2||s2.trim().length<4)return{error:'Укажите город и адрес',el:$('[name=kcity]',el)};r.addr=`${x}, ${c}, ${s2}`}
      if(st.m==='pickup')r.addr=o.pickupAddr||kit.LG[2];r.text=r.label+(r.addr?': '+r.addr:'');return r},price:()=>price(st.m),redraw:draw}};

/* оформление заказа: получатель, доставка, оплата, подтверждение. o={items:[{t,q,p}],sum,discount,ship:{...},pay:[методы],flow,note} */
kit.checkout=o=>new Promise(res=>{const u=kit.user(),disc=o.discount||0,base=o.sum-disc;let ship,result=null;
  const pm=(o.pay||['card','erip','halva','cod']).filter(k=>METH[k]&&(k!=='halva'||base>=60));
  const m=kit.modal(`<div class="kit-co"><h3>Оформление заказа</h3><ul class="kit-items kit-co-i">${o.items.map(i=>`<li><span>${esc(i.t)}${i.q>1?' × '+i.q:''}</span><em>${money(i.p*(i.q||1))}</em></li>`).join('')}</ul>
<form class="kit-f" novalidate data-adm-only>${u?`<p class="kit-co-u">${I.user}<span>Вы вошли как <b>${esc(u.name)}</b>. Бонусы начислятся после оплаты</span></p>`:`<p class="kit-co-u">${I.user}<span>Есть аккаунт? <button type="button" class="kit-lnk" data-in>Войдите</button>, чтобы получить бонусы и не вводить данные</span></p>`}
<h4 class="kit-h3">Получатель</h4><div class="kit-row">${fld('name','Имя','text','required autocomplete="name"')}${fld('phone','Телефон','tel','required autocomplete="tel"')}</div>${fld('email','E-mail для чека','email','autocomplete="email" inputmode="email"')}
<h4 class="kit-h3">Доставка</h4><div class="kit-co-ship"></div>
<h4 class="kit-h3">Оплата</h4><div class="kit-co-pay" role="radiogroup" aria-label="Способ оплаты">${pm.map((k,i)=>`<label class="kit-opt"><input type="radio" name="pm" value="${k}"${i?'':' checked'}><span><b>${METH[k][0]}</b><small>${METH[k][1]}</small></span>${k==='card'?`<em>${MARK.visa}${MARK.mc}${MARK.belkart}</em>`:k==='erip'?`<em>${MARK.erip}</em>`:''}</label>`).join('')}</div>
${fld('cm','Комментарий к заказу','text','maxlength="200" placeholder="Например, позвонить за час"')}<div class="kit-co-tot"></div><button class="btn kit-go" type="submit">Оформить заказ</button></form></div>`,'kit-wide kit-com');
  const box=$('.kit-co',m),f=$('form',box);m.addEventListener('kit:close',()=>res(result));
  const fillU=v=>{if(!v)return;f.elements.name.value=v.name;f.elements.phone.value=v.phone;f.elements.email.value=v.email||''};fillU(u);
  const total=()=>base+(ship?ship.price():0);
  const upd=()=>{$('.kit-co-tot',box).innerHTML=`<div><span>Товары</span><span>${money(o.sum)}</span></div>${disc?`<div><span>Скидка</span><span>−${money(disc)}</span></div>`:''}<div><span>Доставка</span><span>${ship&&ship.price()?money(ship.price()):'бесплатно'}</span></div><div class="kit-co-sum"><span>Итого</span><b>${money(total())}</b></div>`;$('.kit-go',box).textContent='Оформить заказ на '+money(total())};
  ship=kit.ship($('.kit-co-ship',box),Object.assign({sum:()=>base},o.ship||{}),upd);upd();
  const inb=$('[data-in]',box);inb&&(inb.onclick=()=>kit.auth.open('in').then(v=>{if(!v)return;fillU(v);inb.closest('.kit-co-u').innerHTML=`${I.user}<span>Вы вошли как <b>${esc(v.name)}</b>. Бонусы начислятся после оплаты</span>`;ship.redraw();upd()}));
  f.addEventListener('submit',e=>{e.preventDefault();clr(f);if(!kit.check(f))return;if(f.elements.email.value&&!mailOk(f.elements.email.value))return err(f,'email','Проверьте адрес почты');
    const sh=ship.get();if(sh.error){kit.toast('Проверьте доставку',sh.error);sh.el&&sh.el.focus&&sh.el.focus();return}
    const k=f.elements.pm.value,sum=total(),no=String(Math.floor(100000+Math.random()*899999));
    const fin=r=>{const rec={no,items:o.items,sum,ship:sh.text,pay:r.label,st:r.paid?'paid':r.pending?'wait':'new',step:r.paid?1:0,flow:o.flow};
      admIn('order',Object.assign({},rec,{name:f.elements.name.value.trim(),phone:f.elements.phone.value,email:f.elements.email.value.trim(),rows:f.elements.cm.value.trim()?[['Комментарий',f.elements.cm.value.trim()]]:[]}));
      result=kit.user()?kit.order(rec):(pendOrder.push(rec),rec);o.done&&o.done(rec);
      box.innerHTML=`<div class="kit-bk"><div class="kit-bk-ic">${I.ok}</div><h3>Заказ № ${no} принят</h3><p class="kit-bk-no">${r.paid?'Оплачен':r.pending?'Ожидает оплаты в ЕРИП':'Оплата при получении'}</p><dl class="kit-bk-dl"><dt>Сумма</dt><dd>${money(sum)}</dd><dt>Доставка</dt><dd>${esc(sh.text)}</dd><dt>Получатель</dt><dd>${esc(f.elements.name.value)}, ${esc(f.elements.phone.value)}</dd></dl><p class="kit-bk-n">${esc(o.note||'Менеджер позвонит, чтобы подтвердить заказ. Это демо: заказ никуда не отправлен.')}</p><div class="kit-bk-acc"></div><div class="kit-bk-a"><button type="button" class="kit-bk-ok">Готово</button></div></div>`;
      const sl=$('.kit-bk-acc',box);
      if(kit.user())sl.innerHTML=`<p class="kit-bk-saved">${I.ok}Заказ и его статус в <a href="${URLOK?href('kabinet',{tab:'zakazy'}):'#'}" data-kit-go="kabinet" data-kit-q='{"tab":"zakazy"}'>личном кабинете</a>.</p>`;
      else{sl.innerHTML=`<div class="kit-bk-save"><p><b>Следите за заказом в кабинете</b>Статус доставки, история и бонусы с этой покупки.</p><button type="button" class="kit-lnk">Создать аккаунт</button></div>`;
        $('button',sl).onclick=()=>kit.auth.open('up','Заказ № '+no+' появится в кабинете').then(v=>{if(!v)return;sl.innerHTML=`<p class="kit-bk-saved">${I.ok}Заказ сохранён в <a href="${URLOK?href('kabinet',{tab:'zakazy'}):'#'}" data-kit-go="kabinet" data-kit-q='{"tab":"zakazy"}'>личном кабинете</a>.</p>`})}
      sl.addEventListener('click',e=>{if(e.target.closest('a'))m.close()});$('.kit-bk-ok',box).onclick=()=>m.close();$('.kit-bk-ok',box).focus({preventScroll:true})};
    if(k==='cod')return fin({paid:false,method:'cod',label:'При получении'});
    box.innerHTML='<div class="kit-bk-host"></div>';kit.pay({amount:sum,order:'Заказ № '+no,methods:[k],into:$('.kit-bk-host',box)}).then(fin)})});
const pendOrder=[];
D.addEventListener('kit:auth',e=>{if(e.detail&&pendOrder.length)pendOrder.splice(0).forEach(r=>kit.order(r))});
/* ===== 8. Информационные страницы ===== */
const INFO={
  politika:['Политика конфиденциальности',()=>`<div class="kit-doc kit-docp">${kit.privacyHTML().replace(/<h4>/g,'<h4 aria-level="2">')}</div>`],
  oplata:['Оплата и доставка',()=>{const sh=S.ship||{};const ms=(sh.methods||['courier','europost','belpost','pickup']).filter(x=>SHIPS[x]);const P=Object.assign({courier:7,europost:4.5,belpost:5,pickup:0},sh.prices||{});
    return `<div class="kit-info"><div><h2 class="kit-h2">Оплата</h2><ul class="kit-cards">
<li><b>Картой онлайн</b><p>Visa, Mastercard и Белкарт через платёжную систему bePaid. Подтверждение по 3-D Secure, чек придёт на e-mail.</p>${MARK.visa}${MARK.mc}${MARK.belkart}</li>
<li><b>ЕРИП</b><p>После заказа придёт номер для оплаты. Путь в дереве: Интернет-магазины и сервисы → bePaid → ${esc(NAME)}. Счёт действует 3 дня.</p>${MARK.erip}</li>
<li><b>Рассрочка 0%</b><p>Картами «Халва» и «Карта покупок» на 2–4 месяца без переплаты.</p></li>
<li><b>При получении</b><p>Наличными или картой курьеру и в пункте самовывоза.</p></li></ul></div>
<div><h2 class="kit-h2">Доставка</h2><table class="kit-tbl"><thead><tr><th>Способ</th><th>Срок</th><th>Стоимость</th></tr></thead><tbody>${ms.map(k=>`<tr><td>${SHIPS[k][0]}</td><td>${esc((sh.days||{})[k]||SHIPS[k][1])}</td><td>${P[k]?money(P[k]):'бесплатно'}</td></tr>`).join('')}</tbody></table>${sh.free?`<p class="kit-note">Бесплатная доставка ${(sh.methods||[]).some(m=>m==='europost'||m==='belpost')?'курьером и в отделения':'курьером'} от ${money(sh.free)}</p>`:''}${sh.note?`<p class="kit-note">${esc(sh.note)}</p>`:''}</div></div>`}],
  vozvrat:['Обмен и возврат',()=>`<div class="kit-doc kit-docp">${S.returns||`<p>Обмен и возврат товаров проводятся по Закону Республики Беларусь «О защите прав потребителей».</p><h4>Товар надлежащего качества</h4><p>Можно вернуть или обменять в течение 14 дней, не считая дня покупки, если товар не был в использовании, сохранены вид, ярлыки и чек. Деньги вернём тем же способом, которым вы платили, в течение 7 дней.</p><h4>Товар с недостатком</h4><p>Заменим, починим или вернём деньги. Напишите нам, приложите фото и номер заказа: ответим в течение рабочего дня.</p><h4>Как оформить</h4><p>Позвоните или напишите в мессенджер, укажите номер заказа. Курьер заберёт товар бесплатно, либо привезите его в пункт самовывоза.</p>`}</div>`],
  oferta:['Публичный договор',()=>`<div class="kit-doc kit-docp"><p>${esc(kit.LG[0])}, УНП ${kit.LG[1]} (далее продавец) предлагает заключить договор розничной купли-продажи товаров через сайт на следующих условиях.</p><h4>1. Предмет договора</h4><p>Продавец передаёт товар в собственность покупателя, а покупатель оплачивает и принимает его. Описание и цены указаны на сайте.</p><h4>2. Заказ</h4><p>Заказ считается принятым после подтверждения на сайте или звонком менеджера. Цена фиксируется на момент оформления.</p><h4>3. Оплата</h4><p>Банковской картой через bePaid, через ЕРИП, в рассрочку или при получении. Чек отправляется на e-mail.</p><h4>4. Доставка</h4><p>Сроки и стоимость доставки указаны на странице «Оплата и доставка». Риск случайной гибели переходит к покупателю с момента передачи товара.</p><h4>5. Возврат</h4><p>Обмен и возврат по Закону «О защите прав потребителей», подробно на странице «Обмен и возврат».</p><h4>6. Персональные данные</h4><p>Обрабатываются по политике конфиденциальности, только для выполнения заказа.</p><p class="kit-muted">Демо-сайт из портфолио: продавец и реквизиты вымышлены, договор не заключается.</p></div>`]};
const infoPages=()=>{if(!main)return;const want=(S.info||(TYPE==='shop'?['oplata','vozvrat','oferta','politika']:['politika'])).filter(k=>INFO[k]);
  for(const k of want){if(!pg(k))S.pages[k]={t:INFO[k][0],foot:1};let s=$('#'+k);if(!s){s=D.createElement('section');s.id=k;s.className='band kit-infop';s.dataset.page=k;s.dataset.kitGen='';main.appendChild(s)}}
  D.addEventListener('kit:page',e=>{const k=e.detail.page;if(!INFO[k]||!want.includes(k))return;const s=$('#'+k);if(s&&!s.dataset.done){s.innerHTML=`<div class="wrap"><h1 class="kit-h1">${INFO[k][0]}</h1>${INFO[k][1]()}</div>`;s.dataset.done=1}})};

/* ===== 8б. Карта и маршрут: виджет Яндекс Карт с меткой, «Построить маршрут», вкладки для нескольких адресов.
   Координаты [долгота, широта] сверены по Яндекс Картам и OpenStreetMap 14.12.2026 (расхождение до 50 м — центр здания и вход).
   Метро: ближайший вход по Яндекс Картам, по прямой, только если ближе 1 км. Линии: 1 — Московская (синяя), 2 — Автозаводская (красная). */
const MLINE={1:['#1f5fb8','Московская линия'],2:['#d62f2f','Автозаводская линия']};
/* m: [станция, метров по прямой от точки до ближайшего входа (OSM, округлено до 10), линия]; проверено 15.12.2026 */
const GEO={
  salon:{pm:'vv',rt:'mt',pts:[{a:'Минск, ул. Кальварийская, 17',n:'Вход со двора, 2 этаж',ll:[27.529474,53.905912],m:['Молодёжная',220,2]}]},
  dental:{pm:'gn',rt:'mt',pts:[{a:'Минск, ул. Притыцкого, 32',ll:[27.492571,53.90979],m:['Пушкинская',130,2]}]},
  fitness:{pm:'gn',rt:'mt',pts:[{a:'Минск, пр. Дзержинского, 104',n:'2 этаж',ll:[27.480363,53.861915],m:['Петровщина',360,1]}]},
  autoservice:{pm:'rd',rt:'auto',pts:[{a:'Минск, ул. Тимирязева, 114',ll:[27.45804,53.934329]}]},
  flowers:{pm:'pn',rt:'mt',pts:[{a:'Минск, ул. Немига, 12',ll:[27.549192,53.90291],m:['Немига',460,2]}]},
  clothes:{pm:'nt',rt:'mt',pts:[{a:'Минск, ул. Октябрьская, 19',n:'Шоурум',ll:[27.572162,53.891206],m:['Первомайская',290,2]}]},
  pets:{pm:'or',rt:'mt',pts:[{a:'Минск, ул. Притыцкого, 83',ll:[27.450135,53.905615],m:['Кунцевщина',210,2]}]},
  tiles:{pm:'do',rt:'auto',pts:[
    {t:'Минск, Уручье',a:'Минск, пр. Независимости, 186',n:'Салон и склад',ll:[27.697315,53.947664],m:['Уручье',550,1],h:'Пн–Сб 9:00–20:00, Вс 10:00–18:00',tel:'+375296667788'},
    {t:'Минск, Шабаны',a:'Минск, ул. Селицкого, 21, корп. 1',n:'Склад-магазин',ll:[27.694,53.814421],h:'Пн–Пт 8:00–19:00, Сб 9:00–15:00',tel:'+375296667789'},
    {t:'Гродно',a:'Гродно, ул. Победы, 31',n:'Салон и склад',ll:[23.829502,53.655459],h:'Пн–Сб 10:00–19:00',tel:'+375296667790'}]},
  ceilings:{pm:'db',rt:'auto',pts:[{a:'Минск, ул. Тимирязева, 72',n:'Офис 4',ll:[27.511615,53.924723]}]},
  tutor:{pm:'vv',rt:'mt',pts:[{a:'Минск, ул. Платонова, 10',n:'3 этаж',ll:[27.592967,53.907222]}]},
  renovation:{pm:'dg',rt:'auto',pts:[{a:'Минск, ул. Тимирязева, 67',n:'Офис 1102',ll:[27.508175,53.925269]}]},
  house:{pm:'do',rt:'auto',pts:[{a:'Минск, ул. Каховская, 37',n:'Офис 3, вход со двора',ll:[27.5599,53.929259]}]},
  bakery:{pm:'yw',rt:'mt',pts:[{a:'Минск, ул. Сурганова, 43',n:'Вход с улицы',ll:[27.589391,53.92687],m:['Академия наук',770,1]}]},
  law:{pm:'db',rt:'mt',pts:[{a:'Минск, ул. Энгельса, 34А',n:'Офис 412',ll:[27.565577,53.897551],m:['Купаловская',350,2]}]},
  furniture:{pm:'do',rt:'auto',pts:[{a:'Борисов, ул. Дёмина, 5',n:'Мастерская и шоурум',ll:[28.515276,54.198627]}]}};
const G=GEO[SLUG];
const MI={pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  route:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="5" r="2.2"/><path d="M8.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8"/></svg>',
  ext:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>'};
const yRoute=(p,rt)=>`https://yandex.by/maps/?rtext=~${p.ll[1]},${p.ll[0]}&rtt=${rt||'auto'}`;
const yOpen=p=>`https://yandex.by/maps/?ll=${p.ll[0]},${p.ll[1]}&z=17&pt=${p.ll[0]},${p.ll[1]},pm2${G.pm}l`;
const yWidget=p=>`https://yandex.by/map-widget/v1/?ll=${p.ll[0]},${p.ll[1]}&z=16&pt=${p.ll[0]},${p.ll[1]},pm2${G.pm}l&lang=ru_RU`;
/* часы: день и время не разрываются на две строки */
const hrs=s=>String(s).split(', ').map((x,i,a)=>`<span class="kit-nw">${esc(x)}${i<a.length-1?',':''}</span>`).join(' ');
const metro=p=>p.m?`<span class="kit-metro"><i style="background:${MLINE[p.m[2]][0]}" title="${MLINE[p.m[2]][1]}"></i>м. ${esc(p.m[0])} · ${p.m[1]} м</span>`:'';
kit.geo=G?{pts:G.pts.map(p=>Object.assign({},p)),route:p=>yRoute(p,G.rt),open:yOpen}:null;
const mapBox=el=>{if(!G||!el)return;let k=Math.min(+(el.dataset.kitPoint||0),G.pts.length-1);const one=el.hasAttribute('data-kit-one')||G.pts.length<2;
  el.classList.add('kit-map');
  el.innerHTML=`${one?'':`<div class="kit-map-tabs" role="tablist" aria-label="Адреса">${G.pts.map((p,i)=>`<button type="button" role="tab" aria-selected="${i===k}" data-i="${i}">${esc(p.t||p.a)}</button>`).join('')}</div>`}
<div class="kit-map-f"><div class="kit-map-ph" aria-hidden="true">${MI.pin}<span>Карта загружается</span></div></div>
<div class="kit-map-bar"><div class="kit-map-a"><b></b><span></span></div><div class="kit-map-btns"><a class="btn kit-map-go" target="_blank" rel="noopener">${MI.route}Построить маршрут</a><a class="kit-map-open" target="_blank" rel="noopener">${MI.ext}Открыть в Яндекс Картах</a></div></div>`;
  const f=$('.kit-map-f',el);let on=false;
  const set=i=>{k=i;const p=G.pts[i];$$('.kit-map-tabs button',el).forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.i===i)));
    $('.kit-map-a b',el).textContent=p.a;$('.kit-map-a span',el).innerHTML=[p.n?esc(p.n):'',metro(p),!one&&p.h?esc(p.h):''].filter(Boolean).map(x=>x.startsWith('<')?x:`<i>${x}</i>`).join('');
    $('.kit-map-go',el).href=yRoute(p,G.rt);$('.kit-map-open',el).href=yOpen(p);if(on)load()};
  const load=()=>{on=true;const p=G.pts[k];let fr=$('iframe',f);if(!fr){fr=D.createElement('iframe');fr.title='Карта: '+p.a;fr.loading='lazy';fr.setAttribute('allowfullscreen','');fr.referrerPolicy='no-referrer-when-downgrade';fr.onload=()=>f.classList.add('on');f.appendChild(fr)}
    const u=yWidget(p);if(fr.getAttribute('src')!==u){f.classList.remove('on');fr.title='Карта: '+p.a;fr.src=u}};
  $$('.kit-map-tabs button',el).forEach(b=>b.onclick=()=>set(+b.dataset.i));
  set(k);
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();load()}},{rootMargin:'300px'});io.observe(el)}else load()};
kit.map=mapBox;
/* страница «Контакты» для демо, где её нет: адрес, метро, телефон, часы, реквизиты и карта */
let MP=null;
const contacts=()=>{if(!main||!G)return;const st=$$('[data-kit-map]');st.forEach(mapBox);
  if(st.length){const sec=st[0].closest('main>*');MP=sec?pagesOf(sec).find(x=>x!=='home')||null:null;return}
  const ex=$('#kontakty');if(pg('kontakty')||(ex&&ex.dataset.kitGen==null))return;
  S.pages.kontakty={t:'Контакты',foot:1};MP='kontakty';let s=ex;if(!s){s=D.createElement('section');s.id='kontakty';s.className='band kit-infop';s.dataset.page='kontakty';s.dataset.kitGen='';main.appendChild(s)}
  D.addEventListener('kit:page',e=>{if(e.detail.page!=='kontakty'||s.dataset.done)return;s.dataset.done=1;const F=S.foot||{},p=G.pts[0];
    const tel=F.tel||'',telH=tel.replace(/^\+375(\d\d)(\d{3})(\d\d)(\d\d)$/,'+375 ($1) $2-$3-$4');
    s.innerHTML=`<div class="wrap"><h1 class="kit-h1">Контакты</h1><div class="kit-ct"><div>
<ul class="kit-ct-l"><li>${MI.pin}<div><small>Адрес</small><b>${esc(p.a)}</b>${p.n||p.m?`<span>${[p.n?esc(p.n):'',metro(p)].filter(Boolean).join(' · ')}</span>`:''}</div></li>
${tel?`<li>${I.ph}<div><small>Телефон</small><a href="tel:${tel}">${telH}</a></div></li>`:''}
${F.hours?`<li>${MI.clock}<div><small>Часы работы</small><b>${hrs(F.hours)}</b></div></li>`:''}
${F.mail?`<li>${MI.mail}<div><small>Почта</small><a href="mailto:${F.mail}">${F.mail}</a></div></li>`:''}</ul>
<div class="kit-ct-b"><button type="button" class="btn kit-ct-cb">Заказать звонок</button></div>
<p class="kit-note">${esc(kit.LG[0])}, УНП ${kit.LG[1]}. Юридический адрес: ${esc(kit.LG[2])}.</p></div>
<div data-kit-map data-kit-one></div></div></div>`;
    $('.kit-ct-cb',s).onclick=()=>kit.callback();mapBox($('[data-kit-map]',s))})};
/* ===== 9. Подвал ===== */
const foot=()=>{const ft=$('body>footer');if(!ft||S.foot===false)return;const F=S.foot||{};
  const tel=F.tel||(($('a[href^="tel:"]',ft)||$('main a[href^="tel:"]')||{}).getAttribute?.('href')||'').slice(4);
  const telH=t=>t.replace(/^\+375(\d\d)(\d{3})(\d\d)(\d\d)$/,'+375 ($1) $2-$3-$4');
  const nav=Object.keys(S.pages).filter(p=>!pg(p).hidden&&!pg(p).foot&&p!=='kabinet');
  const svc=[has('kabinet')?['kabinet',AU.kind==='contract'?'Кабинет клиента':'Личный кабинет']:null,...Object.keys(S.pages).filter(p=>pg(p).foot).map(p=>[p,pg(p).t])].filter(Boolean);
  [...ft.childNodes].forEach(n=>n.remove());const logo=$('nav .logo');
  const w=D.createElement('div');w.className='wrap kit-foot';w.dataset.kitGen='';
  w.innerHTML=`<div class="kit-fcols"><div class="kit-fbrand">${logo?`<a class="kit-flogo" href="${URLOK?href('home'):'#'}" data-kit-go="home" aria-label="${esc(NAME)}, на главную">${logo.innerHTML}</a>`:''}<p>${esc(F.about||'')}</p><div class="kit-soc">${(F.soc||['ig','tg','vb']).map(k=>`<a href="#" class="kit-s" aria-label="${{ig:'Instagram',tg:'Telegram',vb:'Viber'}[k]}" data-demo-link>${I[k]}</a>`).join('')}</div></div>
<div><p class="kit-fh">${esc(F.navTitle||'Разделы')}</p><ul>${nav.length?nav.map(p=>`<li><a href="${URLOK?href(p):'#'}" data-kit-go="${p}">${esc(pg(p).t)}</a></li>`).join(''):$$('nav .links a:not(.kit-cta):not(.kit-acc-l)').map(a=>`<li><a href="${esc(a.getAttribute('href'))}">${esc(a.textContent.trim())}</a></li>`).join('')}</ul></div>
<div><p class="kit-fh">${esc(F.svcTitle||(TYPE==='shop'?'Покупателям':'Клиентам'))}</p><ul>${svc.map(([p,t])=>`<li><a href="${URLOK?href(p):'#'}" data-kit-go="${p}">${esc(t).replace('конфиденциальности','конфиденци&shy;альности')}</a></li>`).join('')}${(F.links||[]).map(([h,t])=>`<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul></div>
<div class="kit-fc"><p class="kit-fh">Контакты</p>${tel?`<a class="kit-ftel" href="tel:${tel}">${telH(tel)}</a>`:''}${F.tel2?`<a href="tel:${F.tel2}">${telH(F.tel2)}</a>`:''}${MP?`<p><a class="kit-faddr" href="${URLOK?href(MP):'#'}" data-kit-go="${MP}">${esc(F.addr||kit.LG[2])}</a></p>`:`<p>${esc(F.addr||kit.LG[2])}</p>`}${F.hours?`<p>${hrs(F.hours)}</p>`:''}${F.mail?`<a href="mailto:${F.mail}">${F.mail}</a>`:''}<button type="button" class="kit-cb">Заказать звонок</button></div></div>
<div class="kit-fbot"><span>© ${new Date().getFullYear()} ${esc(NAME)}. ${esc(kit.LG[0])}, УНП ${kit.LG[1]}, ${esc(kit.LG[2])}${F.reg?'. '+esc(F.reg):''}</span>${TYPE==='shop'||F.pay?kit.payMarks():''}<a class="kit-fadm" href="${URLOK?href('admin'):'#admin'}" data-kit-go="admin">${I.key}Вход для владельца</a><a class="kit-made" href="../">Сайт сделал Илья · хочу такой же</a></div>`;
  ft.appendChild(w);ft.classList.add('kit-ft');
  $('.kit-cb',w).onclick=()=>kit.callback();
  w.addEventListener('click',e=>{if(e.target.closest('[data-demo-link]')){e.preventDefault();kit.toast('Здесь будет ссылка на соцсеть','В демо-сайте соцсетей нет')}})};
/* обратный звонок */
kit.callback=(t='Перезвоним за 15 минут')=>{const m=kit.modal(`<div class="kit-au"><h3>${esc(t)}</h3><p class="kit-au-s">${(h=>!h?'Оставьте номер, администратор позвонит и ответит на вопросы':/^(Пн|Вт|Ср|Чт|Пт|Сб|Вс|Ежедневно)/.test(h)?'Работаем: '+hrs(h.replace(/^Е/,'е')):hrs(h))((S.foot||{}).hours)}</p><form class="kit-f" novalidate data-adm-t="Обратный звонок">${fld('name','Имя','text','required autocomplete="given-name"')}${fld('phone','Телефон','tel','required autocomplete="tel"')}<div class="kit-seg kit-when-s" role="radiogroup" aria-label="Когда позвонить">${['Сейчас','Через час','Вечером'].map((x,i)=>`<label><input type="radio" name="when" value="${x}"${i?'':' checked'}><span>${x}</span></label>`).join('')}</div><button class="btn kit-go" type="submit">Жду звонка</button></form></div>`,'kit-auth');
  const f=$('form',m),u=kit.user();if(u){f.elements.name.value=u.name.split(' ')[0];f.elements.phone.value=u.phone}setTimeout(()=>f.elements.name.focus(),60);
  f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;m.close();kit.toast('Заявка принята','Перезвоним '+f.elements.when.value.toLowerCase()+'. Это демо: звонка не будет.')})};

/* шапка на ПК: если пункты не помещаются в строку, сначала прячем подпись кабинета, потом телефон, потом сжимаем меню */
let nk='',ff=0;/* подгонка нужна, только если изменились ширина, меню или шрифт: на iPhone «resize» приходит и тогда, когда при прокрутке прячется адресная строка */
const nkey=(nav,w)=>innerWidth+'|'+ff+'|'+nav.className.replace('kit-open','').trim()+'|'+w.outerHTML,
nfit=()=>{const nav=$('nav'),w=nav&&$('.wrap',nav);if(!w||nk===nkey(nav,w))return;nfit0(nav,w);nk=nkey(nav,w)},
nfit0=(nav,w)=>{nav.classList.remove('kit-c1','kit-c2','kit-c3','kit-m1');
  if(innerWidth<=900){kit.fit&&kit.fit();const lg=$('.logo',w);if(w.scrollWidth>w.clientWidth+1||(lg&&lg.style.fontSize)){nav.classList.add('kit-m1');kit.fit&&kit.fit()}
    /* кнопка в шапке скрыта на телефоне — к правому краю прижимаются вход и меню */const ac=$('.kit-acc',w);if(ac)ac.style.marginLeft=[...w.children].some(e=>e.matches('.btn')&&e.offsetWidth)?'':'auto';const bg=$('.kit-burger',w);if(bg)bg.style.marginLeft=ac&&ac.offsetWidth&&ac.style.marginLeft?'0':'';return}
  {const ac=$('.kit-acc',w),bg=$('.kit-burger',w);if(ac)ac.style.marginLeft='';if(bg)bg.style.marginLeft=''}
  const bad=()=>{const k=[...w.children].filter(n=>n.offsetParent&&getComputedStyle(n).position!=='absolute').map(n=>n.getBoundingClientRect()).filter(r=>r.height);if(!k.length)return false;return Math.max(...k.map(r=>r.top))>=Math.min(...k.map(r=>r.bottom))-2||w.scrollWidth>w.clientWidth+1};
  for(const c of ['kit-c1','kit-c2','kit-c3']){if(!bad())break;nav.classList.add(c)}};
kit.refit=nfit;/* позвать, если в шапке появилось что-то новое */addEventListener('resize',nfit);D.fonts&&D.fonts.ready.then(()=>{ff=1;nfit()});setTimeout(nfit,0);
/* бесконечные анимации (мигание, пар, уши) за экраном стоят: не занимают телефон во время прокрутки */
{const far=()=>{if(!D.getAnimations||!('IntersectionObserver' in window)||window.__kitBake)return;const B=new Set;for(const a of D.getAnimations()){const t=a.effect&&a.effect.target;if(t&&t.closest&&a.effect.getTiming().iterations===Infinity)B.add(t.closest('svg')||t.parentElement||t)}
  const io=new IntersectionObserver(E=>E.forEach(e=>e.target.classList.toggle('kit-far',!e.isIntersecting)));B.forEach(e=>io.observe(e))};D.readyState==='complete'?setTimeout(far,400):addEventListener('load',()=>setTimeout(far,400))}
/* ===== 9. Кабинет владельца: страница admin и заявки с сайта ===== */
/* Заявки, записи, заказы и регистрации из этого браузера складываются в kit-adm-in-<демо>; кабинет (assets/admin.js)
   забирает их при открытии и по событию storage, если открыт в соседней вкладке. Данные формы берутся в момент успешной
   проверки kit.check: имя, телефон, почта и остальные поля с подписями. Если за проверкой следует запись (kit.book) или заказ
   (kit.order), они забирают эти данные себе; иначе через 1,5 с уходит заявка. window.ADM.lead(form) в демо может добавить
   данные (дата замера, группа, пакет) или вернуть false (форма не заявка), {only:1} — форма только для записи/заказа. */
const KIN='kit-adm-in-'+SLUG,SENT=new Set();let pendL=null,pendT=0,pendN=0;
const take=()=>{const p=pendL;pendL=null;clearTimeout(pendT);return p};
const admIn=(kind,o)=>{if(!DEMOS[SLUG]||!o)return;
  const p=kind==='book'||kind==='order'?take():null;
  if(kind==='reg'){const k='r-'+(o.phone||'')+'|'+(o.email||'');if(SENT.has(k))return;SENT.add(k)}/* одна регистрация — одна запись */
  const id=kind[0]+'-'+(o.no||Date.now().toString(36)+Math.random().toString(36).slice(2,6));if(SENT.has(id))return;SENT.add(id);
  const r=Object.assign({},o,{id,kind,t:Date.now()});
  if(p){for(const k of ['name','phone','email'])if(!r[k]&&p[k])r[k]=p[k];
    if(kind==='order'&&!o.rows&&p.rows&&p.rows.length)r.rows=p.rows;
    if(kind==='book'&&p.txt&&p.txt.length)r.rows=(r.rows||[]).concat(p.txt.filter(x=>!(r.rows||[]).some(y=>y[0]===x[0])))}
  const u=kit.user&&kit.user();if(u&&kind!=='reg'){if(!r.name)r.name=u.name;if(!r.phone)r.phone=u.phone;if(!r.email&&u.email)r.email=u.email}
  delete r.flow;
  const L=ls.get(KIN,[]);if(L.some(x=>x.id===id))return;L.push(r);ls.set(KIN,L.slice(-80))};
kit.admIn=admIn;
{const ord=kit.order;kit.order=o=>{const r=ord(o);admIn('order',r);return r}}
const flush=()=>{if(!pendL)return;if(pendL.only){if(pendN++<400)pendT=setTimeout(flush,1500);else take();return}
  if($('.kit-pay')&&pendN++<200){pendT=setTimeout(flush,1500);return}const p=take();delete p.only;admIn('lead',p)};
const lbl=el=>{let t=el.getAttribute('aria-label')||'';
  if(!t&&el.labels&&el.labels[0]){const c=el.labels[0].cloneNode(true);$$('input,select,textarea,.cs,small,output,button',c).forEach(n=>n.remove());$$('*',c).forEach(n=>n.before(' '));t=c.textContent}
  if(!t)t=el.placeholder||el.name||'';t=t.replace(/\s+/g,' ').replace(/[:*]\s*$/,'').trim();return t.length>48?t.slice(0,46)+'…':t};
const optT=el=>{const l=el.labels&&el.labels[0];if(!l)return el.value;const c=l.cloneNode(true);$$('input,small',c).forEach(n=>n.remove());$$('*',c).forEach(n=>n.before(' '));const t=c.textContent.replace(/\s+/g,' ').trim();return t||el.value};
const snap=f=>{if(!f||!f.elements||!DEMOS[SLUG]||f.closest('#kabinet,#admin,.kit-adm-dr,.kit-adm-dlg,.kit-noadm,.kit-cab,.kit-au'))return;
  const ex=window.ADM&&typeof window.ADM.lead==='function'?(()=>{try{return window.ADM.lead(f)}catch(e){return undefined}})():undefined;if(ex===false)return;
  const r={rows:[],txt:[]},opt=[],grp={};
  for(const el of f.elements){const ty=(el.type||'').toLowerCase(),v=(el.value||'').trim();if(el.disabled||el.closest('.kit-consent'))continue;
    if(['submit','button','reset','hidden','image','password'].includes(ty)||el.tagName==='BUTTON'||el.tagName==='FIELDSET')continue;
    if(ty==='tel'){if(v&&!r.phone)r.phone=v;continue}
    if(ty==='email'||/почт|e-?mail/i.test(lbl(el))&&v.includes('@')){if(v&&!r.email)r.email=v;continue}
    if(ty==='radio'){if(!el.checked)continue;const g=el.closest('[role=radiogroup],fieldset');const k=(g&&(g.getAttribute('aria-label')||($('legend',g)||{}).textContent))||'';
      if(grp[el.name])continue;grp[el.name]=1;const t=optT(el);if(k)r.rows.push([k.trim(),t]);else opt.push(t);continue}
    if(ty==='checkbox'){if(el.checked)opt.push(optT(el));continue}
    if(ty==='file'){if(el.files&&el.files.length)r.rows.push(['Файл',[...el.files].map(x=>x.name).join(', ')]);continue}
    if(el.tagName==='SELECT'){const o=el.options[el.selectedIndex];if(o&&o.value!=='')r.rows.push([lbl(el)||'Выбор',o.textContent.trim()]);continue}
    if(!v)continue;const k=lbl(el);
    if(!r.name&&/имя|имена|как вас|фио|ученик|контактное лицо/i.test(k)&&!/питом|клички|собак|кошк/i.test(k)){r.name=v;continue}
    if(!k&&(ty==='range'||ty==='number'||!(el.placeholder||'').trim()))continue;/* поле без подписи (ползунок, дубль выбора) — не шум в заявке */
    const row=[k||el.placeholder.trim(),v.length>400?v.slice(0,398)+'…':v];r.rows.push(row);if(el.tagName==='TEXTAREA'||ty==='text'||ty==='')r.txt.push(row)}
  if(opt.length)r.rows.push(['Отмечено',opt.filter(Boolean).join(', ')]);
  if(!r.phone&&!r.email&&!(ex&&ex.only))return;
  const m=f.closest('.kit-modal'),sec=f.closest('main>*');
  const h=f.dataset.admT||(m&&$('h3,h2',m)&&$('h3,h2',m).textContent)||(sec&&$('h2,h1',sec)&&$('h2,h1',sec).textContent)||'Заявка с сайта';
  r.title=h.replace(/\s+/g,' ').trim().slice(0,90);
  if(f.hasAttribute('data-adm-only'))r.only=1;
  if(ex&&typeof ex==='object'){if(ex.rows&&ex.replace)r.rows=ex.rows;else if(ex.rows){r.rows=ex.rows.concat(r.rows.filter(x=>!ex.rows.some(y=>y[0]===x[0])));}Object.assign(r,Object.assign({},ex,{rows:r.rows}))}
  take();pendL=r;pendN=0;pendT=setTimeout(flush,1500)};
{const chk=kit.check;kit.check=f=>{const ok=chk(f);if(ok)try{snap(f)}catch(e){}return ok}}
/* страница кабинета: скрыта от поиска и из меню, файлы грузятся только при открытии */
const adminPage=()=>{if(!main||!DEMOS[SLUG])return;S.pages.admin={t:'Кабинет владельца',hidden:true};
  let s=$('#admin');if(!s){s=D.createElement('section');s.id='admin';s.className='kit-adm-sec';s.dataset.page='admin';s.dataset.kitGen='';main.appendChild(s)}
  let st=0;
  const fail=()=>{st=0;s.innerHTML=`<div class="kit-adm-load"><p><b>Кабинет не загрузился</b>Проверьте интернет и попробуйте ещё раз.</p><button type="button" class="btn">Повторить</button></div>`;$('button',s).onclick=open};
  /* после загрузки admin.js сам открывается и дальше слушает kit:page */
  const open=()=>{if(window.__kitBake||kit.admin||st)return;st=1;
    s.innerHTML='<div class="kit-adm-load" role="status"><i class="kit-spin"></i><p>Открываю кабинет владельца…</p></div>';
    const add=(tag,a)=>new Promise((ok,no)=>{const e=D.createElement(tag);Object.assign(e,a);e.dataset.kitGen='';e.onload=ok;e.onerror=no;D.head.appendChild(e)});
    const v='?v='+ADMV;
    add('link',{rel:'stylesheet',href:'../assets/admin.css'+v}).then(()=>add('script',{src:'../assets/admin.js'+v})).catch(fail)};
  D.addEventListener('kit:page',e=>{const on=e.detail.page==='admin';$$('.kit-bar-adm').forEach(a=>{a.classList.toggle('on',on);a.dataset.kitGo=on?'home':'admin';a.setAttribute('href',on?(URLOK?href('home'):'#top'):(URLOK?href('admin'):'#admin'));$('span',a).innerHTML=on?'Открыть<i> сайт</i>':'Кабинет<i> владельца</i>'});
    if(on)open()})};
/* ===== 10. Запуск ===== */
/* шрифт заголовков демо для общих блоков. Сборка уже записала его в <html style>, поэтому на сайте только сверяем после загрузки:
   чтение стиля при запуске заставляло браузер лишний раз пересчитать всю страницу. Кавычки одинарные (двойные в атрибуте портит минификация) и без пробелов после запятых, как после неё, иначе значение меняется зря */
const theme=()=>{const r=D.documentElement,set=()=>{const h=$('main h2')||$('h2');if(!h)return;const c=getComputedStyle(h),ls=parseFloat(c.letterSpacing)/parseFloat(c.fontSize),
    v={'--kit-hf':c.fontFamily.replace(/"/g,"'").replace(/,\s+/g,','),'--kit-hw':c.fontWeight,'--kit-htt':c.textTransform,'--kit-hls':isFinite(ls)&&ls?Math.max(-.025,Math.min(.1,ls)).toFixed(3)+'em':'normal'};
    for(const k in v)if(r.style.getPropertyValue(k)!==v[k])r.style.setProperty(k,v[k])};
  if(!r.style.getPropertyValue('--kit-hf')||window.__kitBake||D.readyState==='complete')set();else window.addEventListener('load',()=>setTimeout(set,200))};
/* ===== Микроразметка schema.org (JSON-LD) =====
   Один <script type="application/ld+json" id="kit-ld"> в <head>, обновляется на каждой странице (сборка его запекает).
   Организация (тип по сфере, адрес, координаты, часы, телефон, реквизиты) есть на всех страницах; каталог услуг или товаров
   с ценами — только там, где этот прайс виден (LDC[демо].on); карточка товара — на своей странице; «хлебные крошки» и вопросы.
   Данные берутся из тех же массивов, что рисуют страницу, поэтому цены в разметке совпадают с видимыми.
   Отзывы со звёздами не размечаю: Google не разрешает компании размечать отзывы о себе на своём сайте. */
const gvx=n=>{const A=window.ADM;try{if(A&&n in A){const v=A[n];if(v!==undefined)return v}}catch(e){}try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const LDT={salon:'BeautySalon',dental:'Dentist',fitness:'ExerciseGym',autoservice:'AutoRepair',flowers:'Florist',clothes:'ClothingStore',pets:'PetStore',
  tiles:'HomeGoodsStore',ceilings:'HomeAndConstructionBusiness',tutor:['EducationalOrganization','LocalBusiness'],photographer:'ProfessionalService',
  renovation:'GeneralContractor',bakery:'Bakery',law:'LegalService',furniture:'FurnitureStore',house:'GeneralContractor'};
const SITEURL=LIVE+SLUG+'/',ORGID=SITEURL+'#org';
const pnum=s=>{if(typeof s==='number')return s;const m=String(s).replace(/[\s\u00a0\u202f]/g,'').replace(',','.').match(/\d+(\.\d+)?/);return m?+m[0]:null};
const abs=u=>{try{return new URL(u,ROOT?location.origin+ROOT:location.href).href.replace(location.origin+(ROOT||'/'),SITEURL)}catch(e){return u}};
/* Offer: from — цена «от», unit — [код UN/CEFACT, подпись] за единицу */
const offer=(p,o={})=>{if(p==null||isNaN(p))return null;const x={'@type':'Offer',price:String(Math.round(p*100)/100),priceCurrency:'BYN'};
  if(o.name)x.name=o.name;if(o.url)x.url=o.url;if(o.av!=null)x.availability='https://schema.org/'+(o.av?'InStock':'OutOfStock');
  if(o.from||o.unit){const ps={'@type':o.unit?'UnitPriceSpecification':'PriceSpecification',priceCurrency:'BYN'};if(o.from)ps.minPrice=x.price;else ps.price=x.price;
    if(o.unit){ps.unitCode=o.unit[0];ps.unitText=o.unit[1]}x.priceSpecification=ps}
  x.seller={'@id':ORGID};return x};
const svcItem=(n,d,p,o={})=>{const s={'@type':'Service',name:n};if(d)s.description=d;s.provider={'@id':ORGID};const of=offer(p,o);if(of)of.itemOffered=s;return of||{'@type':'Offer',itemOffered:s}};
const prod=(n,o)=>{const x={'@type':'Product',name:n};if(o.d)x.description=o.d;if(o.img)x.image=o.img;if(o.sku)x.sku=o.sku;if(o.cat)x.category=o.cat;if(o.url)x.url=o.url;
  const of=(o.offers||[]).filter(Boolean);if(of.length)x.offers=of.length===1?of[0]:of;return x};
const grp=(name,items)=>({'@type':'OfferCatalog',name,itemListElement:items.filter(Boolean)});
const tovURL=(pg,id)=>SITEURL+pg+'/?id='+encodeURIComponent(id);
/* каталоги по демо: on — страницы, где прайс виден; list() — [[группа,[Offer|Product]]]; one(id) — товар для страницы карточки */
const LDC={
  salon:{on:['home','uslugi'],list:()=>(gvx('svc')||[]).map(g=>[g.t,g.p.map(([n,p,m])=>svcItem(n,m?m+' мин':'',pnum(p),{from:/от/.test(p)}))])},
  dental:{on:['ceny'],list:()=>(gvx('P')||[]).map(([c,,a])=>[c,a.map(([n,d,p])=>svcItem(n,d,p))])},
  autoservice:{on:['home','uslugi'],list:()=>[['Услуги',(gvx('svc')||[]).map(([,n,d,p])=>svcItem(n,d,pnum(p),{from:/от/.test(p)}))]]},
  flowers:{on:['home','katalog'],list:()=>{const B=gvx('B')||[],FA=gvx('FA')||[],pr=gvx('price'),SZ=gvx('SZ'),sc=gvx('sizeComp');if(typeof pr!=='function'||!SZ||!sc)return[];
    return[['Букеты',B.map(b=>prod(b[0],{d:b[1].map(([id,n])=>{const f=FA.find(x=>x[0]===id);return (f?f[1].toLowerCase():id)+' '+n}).join(', '),
      img:SITEURL+'img/'+b[6]+'-s.jpg',offers:SZ.map(([z,k])=>offer(Math.round(pr(sc(b[1],k),b[2])),{name:'Размер '+z,av:true}) /* на карточке цена округлена до рубля */)}))]]}},
  clothes:{on:['home','katalog'],page:'tovar',list:()=>{const P=gvx('P')||[],TY=gvx('TYPES')||{};
    return Object.keys(TY).map(t=>[TY[t],P.filter(x=>x[2]===t).map(x=>prod(x[1],{d:x[9],sku:x[0],cat:TY[t],url:tovURL('tovar',x[0]),offers:[offer(x[3],{av:(x[6]||[]).some(v=>v>0),url:tovURL('tovar',x[0])})]}))]).filter(g=>g[1].length)},
    one:id=>{const x=(gvx('P')||[]).find(y=>y[0]===id);return x&&{n:x[1],d:x[9],sku:x[0],cat:(gvx('TYPES')||{})[x[2]],offers:[offer(x[3],{av:(x[6]||[]).some(v=>v>0),url:tovURL('tovar',x[0])})]}}},
  pets:{on:['home','katalog'],list:()=>{const P=gvx('P')||[],CAT=gvx('CAT')||{};
    return Object.keys(CAT).filter(c=>c!=='all').map(c=>[CAT[c],P.filter(x=>x[3]===c).map(x=>prod(x[1],{sku:x[0],cat:CAT[c],offers:(x[7]||[]).map(([,p])=>offer(p,{av:true}))}))]).filter(g=>g[1].length)}},
  tiles:{on:['home','kollekcii'],page:'plitka',list:()=>[['Плитка и керамогранит',(gvx('T')||[]).map(x=>prod(x[1],{sku:x[0],d:x[4]+'×'+x[5]+' см',url:tovURL('plitka',x[0]),
      offers:[offer(x[7],{unit:['MTK','м²'],av:(x[9]||[]).some(v=>v>0),url:tovURL('plitka',x[0])})]}))]],
    one:id=>{const x=(gvx('T')||[]).find(y=>y[0]===id);return x&&{n:x[1],d:x[4]+'×'+x[5]+' см',sku:x[0],offers:[offer(x[7],{unit:['MTK','м²'],av:(x[9]||[]).some(v=>v>0),url:tovURL('plitka',x[0])})]}}},
  ceilings:{on:['home'],list:()=>[['Натяжные потолки с монтажом',(gvx('TY')||[]).map(([,n,p])=>svcItem('Натяжной потолок: '+n.toLowerCase(),'полотно, профиль, монтаж и уборка',p,{unit:['MTK','м²']}))]]},
  tutor:{on:['home'],list:()=>[['Тарифы',(gvx('T')||[]).map(([id,n,d,p])=>svcItem(n,d,id==='solo'?p*8:p,{unit:['MON','месяц']}))]]},
  photographer:{on:['home'],list:()=>[['Свадебная съёмка',(gvx('PK')||[]).map(([,n,d,p])=>svcItem(n,d,p))],['Дополнительно',(gvx('EX')||[]).map(([,n,p])=>svcItem(n,'',p))]]},
  renovation:{on:['home','ceny'],list:()=>[['Ремонт квартир, цена работ за м²',$$('#ceny .pr').map(c=>{const h=$('h3',c),pp=$('.p',c);if(!h||!pp)return null;
    return svcItem('Ремонт: '+h.textContent.trim().toLowerCase(),$$('li',c).map(l=>l.textContent.trim()).join(', '),pnum(pp.textContent),{from:/от/.test(pp.textContent),unit:['MTK','м²']})})]]},
  law:{on:['home','dela'],page:'usluga',list:()=>[['Направления',(gvx('C')||[]).map(c=>svcItem(c[1],(c[2]||[]).join(', '),pnum(c[3]),{from:/от/.test(c[3]),url:tovURL('usluga',c[0])}))]],
    svc:id=>{const c=(gvx('C')||[]).find(x=>x[0]===id),sv=(gvx('SV')||{})[id];return c&&sv&&grp(c[1],sv.map(([n,d,p])=>svcItem(n,d,p)))}},
  house:{on:['home','proekty','etapy'],page:'proekt',list:()=>{const P=gvx('PROJ')||[],H=gvx('HOUSE');return[['Готовые проекты домов',P.map(p=>prod('Проект дома «'+p.n+'»',{d:p.o.area+' м², '+p.l,cat:'Строительство домов',img:LIVE+'house/img/proj-'+p.id+'.jpg',url:tovURL('proekt',p.id),offers:[offer(p.c.sum,{from:true,url:tovURL('proekt',p.id)})]}))],
    ['Строительство дома',H?Object.entries(H.R.ready).map(([k,n])=>svcItem('Строительство дома 120 м²: '+n.toLowerCase(),'Два этажа, газобетон, двускатная крыша',H.calc({...H.DEF,extra:[],ready:k}).sum,{from:true})):[]]]},
    one:id=>{const p=(gvx('PROJ')||[]).find(x=>x.id===id);return p&&{n:'Проект дома «'+p.n+'»',d:p.o.area+' м², '+p.l,cat:'Строительство домов',offers:[offer(p.c.sum,{from:true,url:tovURL('proekt',id)})]}}},
  furniture:{on:['home','katalog'],page:'izdelie',list:()=>[['Мебель на заказ',(gvx('ITEMS')||[]).map((x,i)=>prod(x[1],{d:x[2],cat:(gvx('KT')||{})[x[0]],url:tovURL('izdelie',i+1),offers:[offer(x[5],{from:true,url:tovURL('izdelie',i+1)})]}))]],
    one:id=>{const x=(gvx('ITEMS')||[])[+id-1];return x&&{n:x[1],d:x[2],cat:(gvx('KT')||{})[x[0]],offers:[offer(x[5],{from:true,url:tovURL('izdelie',id)})]}}}};
/* меню пекарни — отдельной схемой Menu */
const bakeryMenu=()=>{const m=gvx('menu');if(!m)return null;return{'@type':'Menu',name:'Меню',hasMenuSection:Object.keys(m).map(k=>({'@type':'MenuSection',name:k,
  hasMenuItem:m[k].map(([n,d,p])=>({'@type':'MenuItem',name:n,description:d,offers:offer(p)}))}))}};
/* часы: «Пн–Пт 8:00–21:00, Сб 9:00–18:00», «Ежедневно 9:00–21:00»; «Сб по записи» пропускается (это не часы работы);
   если что-то другое не разобрано — часов в разметке нет. Вопросы для FAQPage — только из блоков .faq (не фильтры и не отзывы) */
const DW=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],DWE=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const hoursLD=h=>{if(!h)return null;const out=[];for(const part of String(h).split(/,\s*/)){if(/по записи/.test(part))continue;const m=part.trim().match(/^(Ежедневно|[А-Я][а-я](?:\s*[–-]\s*[А-Я][а-я])?)\s+(\d{1,2}):(\d\d)\s*[–-]\s*(\d{1,2}):(\d\d)$/);if(!m)return null;
  let days;if(m[1]==='Ежедневно')days=DWE.slice();else{const [a,b]=m[1].split(/\s*[–-]\s*/).map(x=>DW.indexOf(x));if(a<0||(b!=null&&b<0))return null;days=b==null?[DWE[a]]:DWE.slice(a,b+1)}
  out.push({'@type':'OpeningHoursSpecification',dayOfWeek:days.map(d=>'https://schema.org/'+d),opens:m[2].padStart(2,'0')+':'+m[3],closes:m[4].padStart(2,'0')+':'+m[5]})}return out.length?out:null};
const addrLD=a=>{const i=a.indexOf(', ');return{'@type':'PostalAddress',streetAddress:i<0?'':a.slice(i+2),addressLocality:i<0?a:a.slice(0,i),addressCountry:'BY'}};
const org=()=>{const F=S.foot||{},o={'@type':LDT[SLUG]||'LocalBusiness','@id':ORGID,name:NAME,url:SITEURL,image:LIVE+'img/'+SLUG+'.jpg'};
  if(F.about)o.description=F.about;if(F.tel)o.telephone=F.tel;if(F.mail)o.email=F.mail;
  const p=G&&G.pts[0];if(p){o.address=addrLD(p.a);o.geo={'@type':'GeoCoordinates',latitude:p.ll[1],longitude:p.ll[0]};o.hasMap='https://yandex.by/maps/?ll='+p.ll[0]+','+p.ll[1]+'&z=17&pt='+p.ll[0]+','+p.ll[1]}
  else{o.address={'@type':'PostalAddress',addressLocality:'Минск',addressCountry:'BY'};o.areaServed={'@type':'Country',name:'Беларусь'}}
  const hh=hoursLD(F.hours);if(hh)o.openingHoursSpecification=hh;
  if(kit.lg){o.legalName=kit.lg[0];o.taxID=kit.lg[1]}
  o.currenciesAccepted='BYN';
  if(G&&G.pts.length>1)o.department=G.pts.slice(1).map((q,i)=>{const d={'@type':LDT[SLUG]||'LocalBusiness','@id':SITEURL+'#point'+(i+2),name:NAME+(q.t?', '+q.t:''),address:addrLD(q.a),geo:{'@type':'GeoCoordinates',latitude:q.ll[1],longitude:q.ll[0]}};
    if(q.tel)d.telephone=q.tel;const h=hoursLD(q.h);if(h)d.openingHoursSpecification=h;return d});
  if(G&&G.pts[0].h&&!hh){const h=hoursLD(G.pts[0].h);if(h)o.openingHoursSpecification=h}
  return o};
const vis=n=>{const s=n.closest('main>*');return !s||!s.hasAttribute('data-kit-off')};
const faqLD=()=>{const qa=$$('main .faq details').filter(d=>vis(d)&&$('summary',d)).map(d=>{const q=$('summary',d).textContent.trim(),c=d.cloneNode(true);$('summary',c).remove();return[q,c.textContent.replace(/\s+/g,' ').trim()]}).filter(([q,a])=>q&&a);
  return qa.length>=2?{'@type':'FAQPage',mainEntity:qa.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}:null};
const ld=(p,q)=>{if(!SLUG||p==='admin')return;let el=$('#kit-ld');if(!el){el=D.createElement('script');el.type='application/ld+json';el.id='kit-ld';D.head.appendChild(el)}
  const graph=[],o=org(),C=LDC[SLUG];
  try{if(C&&C.on.includes(p)){const g=C.list().filter(x=>x[1].length);if(g.length)o.hasOfferCatalog=grp('Цены',g.map(([n,i])=>grp(n,i)))}
    if(SLUG==='bakery'&&['home','menu'].includes(p)){const m=bakeryMenu();if(m)o.hasMenu=m}}catch(e){}
  graph.push(o);
  const url=p==='home'?SITEURL:SITEURL+p+'/'+qs(q);
  if(p!=='home'&&pg(p)){const v=pg(p),it=[[NAME,SITEURL]];if(v.parent&&has(v.parent))it.push([label(v.parent),SITEURL+v.parent+'/']);it.push([label(p,q)||v.t,url]);
    graph.push({'@type':'BreadcrumbList',itemListElement:it.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:u}))})}
  try{if(C&&C.page===p&&q&&q.id){if(C.one){const x=C.one(q.id);if(x){const im=$$('main>*:not([data-kit-off]) img').find(i=>i.offsetParent&&/\/img\//.test(i.currentSrc||i.src));
      graph.push(prod(x.n,{d:x.d,sku:x.sku,cat:x.cat,url,img:im?abs(im.currentSrc||im.src).replace(/-(s|t)\.jpg$/,'.jpg'):undefined,offers:x.offers}))}}
    if(C.svc){const s=C.svc(q.id);if(s)graph.push(Object.assign({'@type':'Service',name:label(p,q),provider:{'@id':ORGID},url,hasOfferCatalog:s}))}}}catch(e){}
  const f=faqLD();if(f)graph.push(f);
  el.textContent=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')};
D.addEventListener('kit:page',e=>{const {page,q}=e.detail;setTimeout(()=>ld(page,q),0)});
kit.ld=()=>ld(cur.p,cur.q);
const init=()=>{$$('[data-kit-gen]').forEach(n=>{if(n.tagName!=='SECTION')n.remove()});$$('main>[data-kit-gen]').forEach(n=>{if(n.id!=='kabinet'||!$('.kit-gate',n))n.innerHTML=n.id==='kabinet'?'<div class="wrap"></div>':'';delete n.dataset.done});$$('[data-kit-off]').forEach(n=>n.removeAttribute('data-kit-off'));
  if(TYPE&&S.auth!==false&&!pg('kabinet'))S.pages.kabinet={t:AU.kind==='contract'?'Кабинет клиента':'Личный кабинет',nostub:0};
  theme();bar();cab();infoPages();contacts();adminPage();foot();accBtn();
  if(URLOK)try{history.scrollRestoration='manual'}catch(e){}
  const {p,q}=fromURL();show(p,q);
  if(URLOK)try{history.replaceState(Object.assign({},history.state,{kitP:p}),'')}catch(e){}
  /* обновление страницы и возврат с другого сайта: остаёмся там, где были (восстановление браузером выключено выше) */
  const nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type,PY='kit-y',y0=URLOK&&/reload|back_forward/.test(nav)&&(()=>{try{return JSON.parse(sessionStorage.getItem(PY)||'{}')[location.href]}catch(e){}})()||0;
  if(y0){let moved=false;const ev=['wheel','touchstart','keydown','pointerdown'],off=()=>{moved=true;ev.forEach(n=>removeEventListener(n,off))},to=()=>{if(!moved)scrollTo({top:y0,behavior:'instant'})};ev.forEach(n=>addEventListener(n,off,{passive:true}));
    requestAnimationFrame(()=>requestAnimationFrame(to));if(D.readyState==='complete')setTimeout(off,300);else addEventListener('load',()=>{to();off()},{once:true})}
  else if(location.hash){const id=decodeURIComponent(location.hash.slice(1));requestAnimationFrame(()=>jump(id))}
  if(URLOK)addEventListener('pagehide',()=>{try{const m=JSON.parse(sessionStorage.getItem(PY)||'{}');m[location.href]=Math.round(scrollY);sessionStorage.setItem(PY,JSON.stringify(m))}catch(e){}});
  /* записи, сделанные до входа: если вошли в другом окне */
  D.addEventListener('kit:auth',e=>{if(e.detail&&pendBook.length&&kit.user())pendBook.splice(0).forEach(r=>kit.push('book',r))})};
init();
})();
