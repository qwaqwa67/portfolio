/* Калькулятор стоимости (страница kalkulyator/). Данные — window.QZ из _seo/site.cjs (цены те же, что в прайсе), пишет gen.cjs.
   ?s=<демо> — сфера выбрана заранее (ссылки со страниц «Сайт для …»). Ответы помнятся в localStorage qz-cena. */
(()=>{
const Q=window.QZ,ME={tg:'qwaqwatg',wa:'375257419434'},N=5,KEY='qz-cena';
const root=document.getElementById('qz'),live=document.getElementById('qz-live');if(!Q||!root)return;
const TYPES=Object.fromEntries(Q.types.map(t=>[t[0],t])),ADD=Q.add,SPH=Q.sph;
const WHEN=[['asap','Как можно скорее'],['month','В течение месяца'],['look','Пока присматриваюсь']];
const SUP=[['no','Справлюсь сам','Неделя поддержки бесплатно, ошибки исправляю месяц'],['yes','Нужна поддержка','Правки, обновления и резервные копии, '+Q.sup]];
const fresh=()=>({step:0,sph:'',type:'',add:[],pages:0,sup:'',when:''});
let S=fresh();
const $=s=>root.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
const sph=()=>SPH.find(x=>x[0]===S.sph),addOf=k=>ADD.find(x=>x[0]===k);
const price=()=>{const t=TYPES[S.type];return t?t[3]+S.add.reduce((a,k)=>a+(addOf(k)?addOf(k)[3]:0),0)+S.pages*Q.page:0};
const opt=(id,on,b,s,extra='',cls='')=>`<button type="button" class="o${cls}" data-k="${id}" aria-pressed="${on}"><b>${b}</b>${s?`<span>${s}</span>`:''}${extra}</button>`;
const ok=()=>[!!S.sph,!!TYPES[S.type],true,true,!!S.sup&&!!S.when][S.step];
const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const goal=g=>{try{window.pfMetrika&&pfMetrika.goal&&pfMetrika.goal(g)}catch(_){}};
function view(){
  if(S.step>=N){root.innerHTML=result();live.classList.add('off');bindRes();save();return}
  let h='';
  if(S.step===0)h=`<h2>Чем вы занимаетесь?</h2><p class="hint">По сфере подскажу, какой сайт обычно нужен, и покажу похожий пример.</p>
    <div class="opts">${SPH.map(x=>opt('s-'+x[0],S.sph===x[0],x[1],x[2])).join('')}</div>`;
  if(S.step===1){const r=sph()&&sph()[3];h=`<h2>Что главное должен делать сайт?</h2><p class="hint">${S.sph!=='other'?'Отметил вариант, который обычно выбирают в вашей сфере. Можно выбрать другой.':'Выберите, что ближе к вашей задаче.'}</p>
    <div class="opts wide">${Q.types.map(t=>opt('t-'+t[0],S.type===t[0],t[1],t[2],`<em>от ${fmt(t[3])}</em>${t[0]===r&&S.sph!=='other'?'<i class="tag">Обычно выбирают</i>':''}`,' p')).join('')}</div>`}
  if(S.step===2)h=`<h2>Что добавить?</h2><p class="hint">Можно выбрать несколько или пропустить этот шаг.</p>
    <div class="opts wide">${ADD.map(a=>opt('a-'+a[0],S.add.includes(a[0]),a[1],a[2],`<em>+${fmt(a[3])}</em>`,' p')).join('')}</div>`;
  if(S.step===3)h=`<h2>Нужны ещё страницы?</h2><p class="hint">Основные страницы уже входят в цену. Здесь — отдельные: под акцию, статью, вакансии или ещё одну услугу.</p>
    <div class="st"><button type="button" class="pm" aria-label="Меньше страниц"${S.pages?'':' disabled'}>−</button><output aria-live="polite">${S.pages}</output><button type="button" class="pp" aria-label="Больше страниц"${S.pages>=20?' disabled':''}>+</button>
    <p>${S.pages?`+${fmt(S.pages*Q.page)} BYN, по ${Q.page} за страницу`:'Пока без дополнительных страниц'}</p></div>
    <div class="ex"><span>Акция к празднику</span><span>Страница услуги</span><span>Статья</span><span>Вакансии</span><span>Отзывы</span></div>`;
  if(S.step===4)h=`<h2>Последнее.</h2><p class="hint">Это не меняет цену сайта, но поможет мне ответить точнее.</p>
    <div class="grp"><h3>Поддержка после запуска</h3><div class="opts wide">${SUP.map(x=>opt('u-'+x[0],S.sup===x[0],x[1],x[2])).join('')}</div></div>
    <div class="grp"><h3>Когда нужен сайт?</h3><div class="opts">${WHEN.map(x=>opt('w-'+x[0],S.when===x[0],x[1],'')).join('')}</div></div>`;
  root.innerHTML=`<div class="bar" aria-hidden="true">${Array.from({length:N},(_,i)=>`<span class="${i<=S.step?'on':''}"></span>`).join('')}</div>
    <p class="stepn">Вопрос ${S.step+1} из ${N}</p><div class="box${motion?' fade':''}">${h}
    <div class="nav"><button type="button" class="back"${S.step?'':' hidden'}>Назад</button>
    <button type="button" class="next"${ok()?'':' disabled'}>${S.step===N-1?'Показать цену':S.step===2&&!S.add.length?'Пропустить':S.step===3&&!S.pages?'Не нужны':'Дальше'}</button></div></div>`;
  bind();upd();save()}
function upd(){if(!TYPES[S.type]||S.step>=N){live.classList.add('off');return}live.querySelector('b').textContent='от '+fmt(price())+' BYN';live.classList.remove('off')}
function go(d){S.step=Math.max(0,Math.min(N,S.step+d));view();if(S.step>=N)goal('quiz_done');
  const y=root.getBoundingClientRect().top+scrollY-90;if(scrollY>y)scrollTo({top:y,behavior:motion?'smooth':'auto'})}
function bind(){
  $('.next').onclick=()=>ok()&&go(1);$('.back').onclick=()=>go(-1);
  root.querySelectorAll('.o').forEach(e=>e.onclick=()=>{const k=e.dataset.k,p=k[0],v=k.slice(2);
    if(p==='s'){const ch=S.sph!==v;S.sph=v;if(ch||!S.type)S.type=sph()[3];view();setTimeout(()=>S.step===0&&go(1),260);return}
    if(p==='t')S.type=v;
    if(p==='a')S.add=S.add.includes(v)?S.add.filter(x=>x!==v):[...S.add,v];
    if(p==='u')S.sup=v;if(p==='w')S.when=v;
    view();const f=root.querySelector(`[data-k="${k}"]`);f&&f.focus({preventScroll:true})});
  const pm=$('.pm'),pp=$('.pp');if(pm){pm.onclick=()=>{S.pages=Math.max(0,S.pages-1);view();$('.pm')&&!$('.pm').disabled&&$('.pm').focus()};pp.onclick=()=>{S.pages=Math.min(20,S.pages+1);view();$('.pp').focus()}}}
function msg(){const t=TYPES[S.type],s=sph();
  return ['Здравствуйте, Илья! Посчитал сайт в калькуляторе.','Сфера: '+(s?s[1]:'—'),'Сайт: '+t[1],
    'Дополнительно: '+(S.add.length?S.add.map(k=>addOf(k)[1].toLowerCase()).join(', '):'нет'),'Доп. страниц: '+S.pages,
    'Поддержка: '+(S.sup==='yes'?'нужна':'не нужна'),'Когда: '+(WHEN.find(x=>x[0]===S.when)||['',''])[1].toLowerCase(),
    'Предварительно: от '+fmt(price())+' BYN'].join('\n')}
const IC={tg:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 4.2 2.9 11.3c-1 .4-1 1.6 0 1.9l4.6 1.5 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.5 4.6 3.4c.6.4 1.4.1 1.6-.6l3.1-15.2c.2-1-.8-1.9-1.8-1.6zM9.8 14.6l-.4 3.6-1.3-4.3 9.6-6.5z"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.9L2.3 21.8l4.8-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.4z"/></svg>',
  vb:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.4 1.5c-2 0-6.2.3-8.4 2.4C1.3 5.6.8 8 .7 11c-.1 3-.1 8.6 5.2 10.1v2.3s0 .9.6 1.1c.7.2 1.1-.5 1.8-1.2l1.3-1.5c3.7.3 6.5-.4 6.8-.5.7-.2 4.9-.8 5.6-6.4.7-5.8-.3-9.4-2.2-11.1-.6-.5-3-2.2-8.4-2.3zm.1 1.7c4.6 0 6.7 1.4 7.2 1.9 1.6 1.4 2.4 4.6 1.8 9.4-.6 4.6-3.9 4.9-4.5 5.1-.3.1-2.8.7-5.9.5L7 23.4v-3.6c-4.4-1.2-4.6-5.8-4.5-8.6.1-2.6.5-4.6 1.9-5.9 1.8-1.7 5.4-2.1 7.1-2.1zm.2 2.4a.4.4 0 1 0 0 .8c1.5 0 2.7.5 3.7 1.4 1 1 1.5 2.3 1.5 4a.4.4 0 1 0 .8 0c0-1.9-.6-3.4-1.8-4.6a5.9 5.9 0 0 0-4.2-1.6zm-3.6.9c-.3 0-.6 0-.9.3-.6.5-1.2 1.1-1 1.9.6 2.2 2 4.3 3.8 6 1.4 1.3 3 2.3 4.7 2.9.7.3 1.4-.2 1.8-.7l.3-.4c.3-.4.2-.9-.2-1.2l-1.5-1.1c-.4-.3-1-.2-1.2.2l-.4.5c-.2.3-.6.3-.6.3-2.9-.7-3.6-3.6-3.6-3.6s0-.4.3-.6l.5-.4c.4-.3.4-.8.2-1.2L9 6.9c-.2-.4-.6-.5-.9-.4zm4.1.9a.4.4 0 1 0 0 .8c1.8.1 2.8 1.2 2.9 3a.4.4 0 1 0 .8 0c-.1-2.2-1.4-3.7-3.7-3.8zm.3 1.6a.4.4 0 1 0 0 .8c.6 0 1 .4 1 1a.4.4 0 1 0 .8 0c0-1-.8-1.8-1.8-1.8z"/></svg>'};
function result(){const t=TYPES[S.type],s=sph(),m=encodeURIComponent(msg());
  const rows=[[t[1],fmt(t[3])],...S.add.map(k=>[addOf(k)[1],'+'+fmt(addOf(k)[3])]),...(S.pages?[['Дополнительные страницы: '+S.pages,'+'+fmt(S.pages*Q.page)]]:[])];
  return `<div class="box res${motion?' fade':''}">
    <p class="kick">Ваш сайт будет стоить</p><p class="sum" aria-live="polite">от ${fmt(price())} BYN</p><p class="type">${esc(t[1])}</p>
    <p class="note">Это цена «от». Точную назову после короткого брифа и зафиксирую: дальше она не растёт. Предоплата 50&nbsp;%, остальное после запуска.</p>
    <div class="rows">${rows.map(r=>`<div><span>${esc(r[0])}</span><span>${r[1]} BYN</span></div>`).join('')}
      ${S.sup==='yes'?`<div class="m"><span>Поддержка после запуска</span><span>${esc(Q.sup)}</span></div>`:''}</div>
    ${s&&s[4]?`<div class="demo"><div><b>${esc(s[4])}</b><span>Похожий сайт в портфолио${s[5]?'. '+esc(s[5]):''}</span></div><a href="${Q.root}${s[0]}/">Открыть ›</a></div>`:''}
    <div class="inc"><h3>Уже входит в цену</h3><ul>${Q.inc.map(x=>`<li><span>${esc(x[0])}<small>${esc(x[1])}</small></span></li>`).join('')}</ul></div>
    <div class="cta2"><h3>Отправить расчёт</h3><p>Ответы уже собраны в сообщение. В рабочее время обычно отвечаю за 5&nbsp;минут.</p>
      <div class="bs"><a class="tg" href="https://t.me/${ME.tg}?text=${m}" target="_blank" rel="noopener">${IC.tg}Telegram</a>
      <a class="wa" href="https://wa.me/${ME.wa}?text=${m}" target="_blank" rel="noopener">${IC.wa}WhatsApp</a>
      <a class="vb" href="viber://chat?number=%2B${ME.wa}&amp;draft=${m}">${IC.vb}Viber</a></div>
      <button type="button" class="copy">Скопировать текст сообщения</button></div>
    <button type="button" class="again">Пройти заново</button></div>`}
function bindRes(){
  $('.again').onclick=()=>{S=fresh();view()};
  $('.copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(msg());b.textContent='Скопировано'}catch(_){b.textContent='Не получилось скопировать'}};
  const el=$('.sum'),to=price();if(!motion)return;const t0=performance.now();
  const f=t=>{const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);el.textContent='от '+fmt(k<1?Math.round(to*e/10)*10:to)+' BYN';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}}
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&typeof v.step==='number'&&Array.isArray(v.add)){S=Object.assign(fresh(),v);S.add=S.add.filter(addOf);if(S.type&&!TYPES[S.type])S.type='';if(!TYPES[S.type]&&S.step>0||S.step>=N&&!(S.sup&&S.when)||S.step>N)S.step=0}}catch(_){}
const pre=new URLSearchParams(location.search).get('s');
if(pre&&SPH.some(x=>x[0]===pre)&&S.sph!==pre){S=fresh();S.sph=pre;S.type=sph()[3];S.step=1}
view();
})();
