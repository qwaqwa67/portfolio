/* Генератор страниц Ильи в едином стиле («экосистема»): главная, «Портфолио», 4 направления, «Цены», «Обо мне», «Вопросы»,
   страницы по сферам (src/sajt/**) и 404. Тексты — _seo/site.cjs (портфолио) и _seo/niches.cjs (сферы), стили и скрипт — _seo/eco.css|js
   (вставляются в каждую страницу). Запуск: node _seo/gen.cjs (сборка build.cjs вызывает его сама). Готовые index.html руками не править. */
const fs=require('fs'),path=require('path');
const {TYPES,GROUPS,N}=require('./niches.cjs');
const S=require('./site.cjs'),{DEMO,NAMES,DIRS,PRICES,INCL,EXTRA,ABOUT,TERMS,STEPS,FAQ,nb}=S;
const BASE='https://ilyaweb.by/';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const typo=s=>String(s).replace(/(^|[\s(«])([А-Яа-яЁё]{1,2}) /g,'$1$2\u00a0');
const nbsp=s=>String(s).replace(/(\d) (BYN|%|мин|минут|мес)/g,'$1&nbsp;$2').replace(/от (\d)/g,'от&nbsp;$1');

const I={
 arrow:'<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
 left:'<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
 right:'<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
 check:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 12.3l2.6 2.6L16 9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="15" r="1.6" fill="currentColor"/>',
 user:'<circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 card:'<rect x="3" y="5.5" width="18" height="13" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 10h18M7 15h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 bell:'<path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2H4.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 20.5a2 2 0 004 0" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 home:'<path d="M4 10.5L12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 chart:'<path d="M4 20V4M4 20h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8 16l4-5 3 3 5-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
 tg:'<path d="M20.7 4.3L3.6 11c-.9.4-.9 1.6 0 1.9l4.2 1.4 1.6 5c.3.8 1.3 1 1.9.4l2.4-2.3 4.3 3.2c.7.5 1.6.1 1.8-.7l2.9-13.5c.2-1-.8-1.7-2-1.2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 14.3l9-6.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 wa:'<path d="M12 3.5a8.5 8.5 0 00-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1012 3.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8.5c.3-.6 1-.6 1.2 0l.6 1.5c.1.3 0 .6-.2.8l-.5.5c.6 1.2 1.6 2.2 2.8 2.8l.5-.5c.2-.2.5-.3.8-.2l1.5.6c.6.2.6.9 0 1.2-1 .6-2 .7-3.2.1-1.9-.9-3.3-2.3-4.2-4.2-.4-1.1-.3-2 .2-2.6z" fill="currentColor"/>',
 vb:'<path d="M12 2.9c5.3 0 8.8 2.4 8.8 8.1 0 5.8-3.5 8-8.8 8-.9 0-1.8-.1-2.6-.2L6.5 21v-2.9c-2.4-1.2-3.4-3.5-3.4-7.1 0-5.7 3.6-8.1 8.9-8.1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path fill="currentColor" d="M8.9 7.4c.3-.3.8-.3 1.1 0l1.1 1.6c.2.3.1.7-.1.9l-.6.6c.5 1.1 1.4 2 2.5 2.5l.6-.6c.2-.2.6-.3.9-.1l1.6 1.1c.3.2.3.8 0 1.1l-.6.6c-.6.6-1.7.7-2.6.2-1.9-1-3.4-2.5-4.4-4.4-.5-.9-.4-2 .2-2.6z"/><path d="M13.3 6.2a4.7 4.7 0 014.4 4.4M13.3 8.3a2.6 2.6 0 012.3 2.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
 mail:'<rect x="3.5" y="5.5" width="17" height="13" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 7l7.5 6 7.5-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 win:'<rect x="3" y="4.5" width="18" height="15" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 9h18" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="6.8" r=".9" fill="currentColor"/><circle cx="8.8" cy="6.8" r=".9" fill="currentColor"/>',
 tag:'<path d="M3.5 12.6V5a1.5 1.5 0 011.5-1.5h7.6l8 8a1.5 1.5 0 010 2.1l-7 7a1.5 1.5 0 01-2.1 0z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8.3" cy="8.3" r="1.6" fill="currentColor"/>',
 chat:'<path d="M4 5.5h16v10.5H9.5L5 19.5V16H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 ntg:'<path fill="#fff" d="M3.1 11.3l16.6-6.5c.8-.3 1.5.2 1.2 1.4l-2.8 13.3c-.2 1-.8 1.2-1.6.7l-4.4-3.2-2.1 2c-.2.2-.4.4-.9.4l.3-4.5 8.2-7.4c.4-.3-.1-.5-.5-.2L7.1 13.7l-4.3-1.4c-.9-.3-1-.9.3-1z"/>',
 nwa:'<path d="M12 3.2a8.8 8.8 0 00-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1012 3.2z" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"/><path fill="#fff" d="M9.1 7.6c.3-.4.9-.4 1.1 0l1 1.9c.2.3.1.7-.1 1l-.6.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.6c.3-.3.7-.3 1-.1l1.9 1c.4.2.4.8 0 1.1l-.6.6c-.7.7-1.8.8-2.8.3-2-1-3.6-2.6-4.6-4.6-.5-1-.4-2.1.3-2.8z"/>',
 nvb:'<path d="M12 2.9c5.3 0 8.8 2.4 8.8 8.1 0 5.8-3.5 8-8.8 8-.9 0-1.8-.1-2.6-.2L6.5 21v-2.9c-2.4-1.2-3.4-3.5-3.4-7.1 0-5.7 3.6-8.1 8.9-8.1z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path fill="#fff" d="M8.9 7.4c.3-.3.8-.3 1.1 0l1.1 1.6c.2.3.1.7-.1.9l-.6.6c.5 1.1 1.4 2 2.5 2.5l.6-.6c.2-.2.6-.3.9-.1l1.6 1.1c.3.2.3.8 0 1.1l-.6.6c-.6.6-1.7.7-2.6.2-1.9-1-3.4-2.5-4.4-4.4-.5-.9-.4-2 .2-2.6z"/><path d="M13.3 6.2a4.7 4.7 0 014.4 4.4M13.3 8.3a2.6 2.6 0 012.3 2.3" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
 nml:'<rect x="2.5" y="5.5" width="19" height="13" rx="2.4" fill="#fff"/><path d="M3.4 6.8l8.6 6.6 8.6-6.6" fill="none" stroke="#1a7cf5" stroke-width="1.6" stroke-linejoin="round"/>',
 torch:'<path d="M8 3h8v4l-2 3v10a2 2 0 01-4 0V10L8 7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.3" fill="currentColor"/>',
 cam:'<path d="M3.5 8.5A2 2 0 015.5 6.5h2l1.5-2h6l1.5 2h2a2 2 0 012 2v9a2 2 0 01-2 2h-13a2 2 0 01-2-2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 phone:'<path d="M6.6 3.8l2.4-.3 1.6 4-1.9 1.4a11 11 0 006.4 6.4l1.4-1.9 4 1.6-.3 2.4a2 2 0 01-2.1 1.8C10.4 18.6 5.4 13.6 4.8 5.9a2 2 0 011.8-2.1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'};
const sprite='<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+Object.entries(I).map(([k,v])=>`<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')+'</svg>';
const ic=(k,c='')=>`<svg class="ico${c?' '+c:''}" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const FAV='<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%2216%22 fill=%22%231d1d1f%22/%3E%3Ctext x=%2216%22 y=%2222%22 font-size=%2217%22 text-anchor=%22middle%22 fill=%22%23fff%22 font-family=%22Arial,sans-serif%22 font-weight=%22600%22%3EИ%3C/text%3E%3C/svg%3E">';
const FONT='https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';
const ld=g=>`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':g}).replace(/</g,'\\u003c')}</script>`;

function gen(SRC){
  const CSS=fs.readFileSync(path.join(__dirname,'eco.css'),'utf8'),JS=fs.readFileSync(path.join(__dirname,'eco.js'),'utf8');
  const CNT=DIRS.flatMap(d=>d.demos).length; /* «16 рабочих сайтов» во всех текстах */
  for(const n of N)if(!DEMO[n.demo])throw new Error('нет демо '+n.demo+' в site.cjs');
  const head=(title,desc,graph,extra='')=>`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${FAV}${extra}
<meta name="theme-color" content="#ffffff">
<meta name="yandex-verification" content="d43b07e1ee509b4a">
<meta name="google-site-verification" content="FjbjLzDJ57k_BDq1wINC8a1EXYaOtbDAi8IX2ONLUOw">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${FONT}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${FONT}"></noscript>
<style>${CSS}</style>
${graph?ld(graph):''}
</head>
<body>
${sprite}`;

  const NAV=[['raboty','Портфолио'],...DIRS.map(d=>[d.p,d.short]),['ceny','Цены'],['obo-mne','Обо мне'],['voprosy','Вопросы']];
  const gnav=(root,cur,stick)=>`<nav class="gn${stick?' stick':''}" aria-label="Разделы сайта"><div class="in">
  <a class="gn-logo" href="${root||'./'}" aria-label="Илья, разработка сайтов. На главную"><i>И</i>Илья</a>
  <ul class="gn-l">${NAV.map(([p,t])=>`<li><a href="${root}${p}/"${p===cur?' aria-current="page"':''}>${t}</a></li>`).join('')}<li><a href="#kontakty">Контакты</a></li></ul>
  <button class="gn-b" type="button" aria-expanded="false" aria-controls="gn-m" aria-label="Открыть меню"><span></span><span></span></button>
</div></nav>
<div class="gn-m" id="gn-m" inert>
  <div class="gn-mt"><a class="gn-logo" href="${root||'./'}" aria-label="Илья, разработка сайтов. На главную"><i>И</i>Илья</a><button class="gn-x" type="button" aria-label="Закрыть меню"><span></span><span></span></button></div>
  <div class="gn-ml">${NAV.map(([p,t])=>`<a href="${root}${p}/"${p===cur?' aria-current="page"':''}>${t}</a>`).join('')}<hr><a class="sm" href="#kontakty">Контакты</a><a class="sm" href="https://t.me/qwaqwatg">Telegram</a><a class="sm" href="https://wa.me/375257419434">WhatsApp</a><a class="sm" href="tel:+375257419434">+375 (25) 741-94-34</a></div>
</div>`;
  const lnav=(title,items,cta='Обсудить')=>`<nav class="ln" aria-label="${esc(title)}"><div class="in"><a class="ln-t" href="#top">${esc(title)}</a>
  <ul class="ln-l">${items.map(([h,t])=>`<li><a href="${h}">${t}</a></li>`).join('')}</ul>
  <a class="pill s" href="#kontakty">${cta}</a></div></nav>`;
  const cta=(h,p,wa,root='../')=>`<section class="cta" id="kontakty"><div class="in rv">
  <h2>${h}</h2><p>${p}</p>
  <div class="links"><a class="pill" href="https://t.me/qwaqwatg">Написать в Telegram</a><a class="more" href="https://wa.me/375257419434${wa?'?text='+encodeURIComponent(wa):''}">Написать в WhatsApp</a></div>
  <p class="calc"><a class="more" href="${root}kalkulyator/">Посчитать стоимость за минуту</a></p>
  <div class="ch"><a href="viber://chat?number=%2B375257419434">${ic('vb')}Viber</a><a href="tel:+375257419434">${ic('phone')}+375 (25) 741-94-34</a><a href="mailto:qwaqwawork@gmail.com">${ic('mail')}qwaqwawork@gmail.com</a></div>
</div></section>`;
  const fcol=(t,links,c='')=>`<div${c?` class="${c}"`:''}><button class="fh" type="button" aria-expanded="false">${t}</button><b>${t}</b><div class="fl">${links.map(([h,x])=>`<a href="${h}">${x}</a>`).join('')}</div></div>`;
  const footer=(root,crumb)=>`<footer class="ft"><div class="in">
  <p class="ft-n">Все компании в демо вымышлены, функции работают по-настоящему. Цены указаны в белорусских рублях, точная стоимость — после брифа.</p>
  <div class="ft-c">
    ${fcol('Портфолио',[[root+'raboty/','Все сайты'],...DIRS.map(d=>[root+d.p+'/',d.t])])}
    ${fcol('Сайты по сферам',[[root+'sajt/','Все сферы'],...N.map(n=>[root+'sajt/'+n.slug+'/',n.k])],'col2')}
    ${fcol('Услуги',[[root+'ceny/','Цены'],[root+'kalkulyator/','Калькулятор стоимости'],[root+'ceny/#vhodit','Что входит в сайт'],[root+'ceny/#dop','Дополнительно'],[root+'obo-mne/','Обо мне и условия'],[root+'voprosy/','Частые вопросы']])}
    ${fcol('Связаться',[['https://t.me/qwaqwatg','Telegram'],['https://wa.me/375257419434','WhatsApp'],['viber://chat?number=%2B375257419434','Viber'],['tel:+375257419434','+375 (25) 741-94-34'],['mailto:qwaqwawork@gmail.com','qwaqwawork@gmail.com']])}
  </div>
  <div class="ft-b"><span>© 2026 Илья. Разработка сайтов для малого бизнеса. Беларусь и Россия.</span><span>${crumb.map(([h,t])=>h!=null?`<a href="${h}">${t}</a>`:t).join(' › ')}</span></div>
</div></footer>
<script>${JS}</script>
</body>
</html>
`;
  /* later=true: слайд витрины, который ещё не виден, — адреса в data-*, eco.js подставляет их после загрузки страницы (не отнимают канал у первого скриншота) */
  const shot=(d,root,c='',lazy=true,later=false)=>{const a=later?'data-':'';return `<div class="shot${c?' '+c:''}"><picture><source media="(max-width:600px)" ${a}srcset="${root}img/m-${d}.jpg"><img ${later?'src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" data-':''}src="${root}img/${d}.jpg" ${a}srcset="${root}img/${d}.jpg 1088w, ${root}img/${d}@2.jpg 2176w" sizes="(max-width:1060px) 92vw, 980px" alt="${d==='house'?'Построенный дом на сайте':'Первый экран сайта'}: ${esc(NAMES[d])}" width="1088" height="680"${lazy?' loading="lazy"':' fetchpriority="high"'} decoding="async"></picture></div>`};
  const show=(items,root,label)=>`<div class="show" data-show data-sc aria-roledescription="карусель" aria-label="${label}">
  <div class="show-f">${items.map(([d],i)=>`<a class="show-i${i?'':' cur'}" href="${root}${d}/"${i?' tabindex="-1" aria-hidden="true"':''} aria-label="${esc(NAMES[d])}: открыть сайт">${shot(d,root,'',i>0,i>0)}</a>`).join('')}</div>
  <div class="show-c">${items.map(([d],i)=>`<p${i?' hidden':''}>${esc(NAMES[d])}<a class="more" href="${root}${d}/">Открыть сайт</a></p>`).join('')}</div>
  <div class="show-n"><div class="seg" role="group" aria-label="${label}">${items.map(([d,t],i)=>`<button type="button" aria-pressed="${i?'false':'true'}">${t}<i></i></button>`).join('')}</div>
  <button class="show-p" type="button" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pa" d="M8 6v12M16 6v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path class="pl" d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button></div>
</div>`;
  const dcard=(x,root,price)=>{const [k,n,t,ch,nt]=DEMO[x];return `<article class="card" data-demo="${x}"><a class="shot" href="${root}${x}/" tabindex="-1" aria-hidden="true"><img src="${root}img/${x}.jpg" srcset="${root}img/${x}.jpg 1088w, ${root}img/${x}@2.jpg 2176w" sizes="(max-width:600px) 82vw, 372px" alt="" width="1088" height="680" loading="lazy" decoding="async"></a>
    <div class="tx"><span class="k">${k}</span><h3>${n}</h3><p>${t}</p><div class="chips">${ch.map(c=>`<span>${c}</span>`).join('')}</div>${price?`<p class="pr">Такой сайт от&nbsp;${nb(price)}&nbsp;BYN</p>`:''}${nt?`<p class="pnote">${nt}</p>`:''}
    <div class="act"><a class="more" href="${root}${x}/">Открыть сайт</a><a class="more" href="${root}${x}/index.html#admin">Кабинет владельца</a></div></div></article>`};
  const mp=(rows)=>`<ul class="mp">${rows.map(([a,b])=>`<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul>`;
  const priceRows=PRICES.map(([a,,p])=>[a,'от&nbsp;'+nb(p)+'&nbsp;BYN']);
  const crumbs=(u,t)=>({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:BASE},{'@type':'ListItem',position:2,name:t,item:BASE+u}]});
  const me={'@type':'Person','@id':BASE+'#ilya',name:'Илья',jobTitle:'Разработчик сайтов',url:BASE,telephone:'+375257419434',email:'qwaqwawork@gmail.com',
    address:{'@type':'PostalAddress',addressCountry:'BY'},knowsLanguage:'ru',areaServed:[{'@type':'Country',name:'Беларусь'},{'@type':'Country',name:'Россия'}],sameAs:['https://t.me/qwaqwatg','https://wa.me/375257419434']};
  const svc={'@type':'Service','@id':BASE+'#service',name:'Разработка сайтов для малого бизнеса',serviceType:'Разработка сайта',provider:{'@id':BASE+'#ilya'},
    areaServed:[{'@type':'Country',name:'Беларусь'},{'@type':'Country',name:'Россия'}],url:BASE+'ceny/',
    hasOfferCatalog:{'@type':'OfferCatalog',name:'Стоимость',itemListElement:PRICES.map(([n,d,p])=>({'@type':'Offer',name:n,description:d,price:String(p),priceCurrency:'BYN',
      priceSpecification:{'@type':'PriceSpecification',minPrice:String(p),priceCurrency:'BYN'},itemOffered:{'@type':'Service',name:n,description:d}}))}};
  const faqLd=FAQ.map(([q,a],i)=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:i?a:PRICES.map(([n,,p])=>`${n} — от ${nb(p)} BYN`).join('. ')+'. '+a}}));
  /* к каждому srcset со скриншотом 1088 добавляем вариант 680 (s-<демо>.jpg): карточкам на телефоне хватает его */
  /* «500 BYN» не рвётся на две строки; скрипты, стили и шапку страницы не трогаем */
  const nbByn=h=>{const i=h.indexOf('<body');return h.slice(0,i)+h.slice(i).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|(\d) BYN/g,(m,d)=>d?d+'\u00a0BYN':m)};
  const write=(rel,html)=>{html=nbByn(html);const f=path.join(SRC,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html.replace(/srcset="([^"]*?)img\/([a-z]+)\.jpg 1088w/g,'srcset="$1img/s-$2.jpg 680w, $1img/$2.jpg 1088w'))};
  const made=[];

  /* ---------- главная ---------- */
  {const root='';
  write('index.html',head('Илья — сайты для малого бизнеса в Беларуси','Разрабатываю сайты с онлайн-записью, интернет-магазины, лендинги и сайты компаний. '+CNT+' рабочих демо, цены от 250 BYN. Работаю по всей Беларуси и России.',
    [{'@type':'WebSite','@id':BASE+'#site',url:BASE,name:'Илья — разработка сайтов',inLanguage:'ru',publisher:{'@id':BASE+'#ilya'}},me])+gnav(root,'',true)+`
<main id="top">
<section class="hero"><div class="in">
  <h1 class="rv">Сайты, которые приводят клиентов.</h1>
  <p class="sub rv" style="--d:.1s">Онлайн-запись, интернет-магазины, лендинги и сайты компаний. С заявками сразу в ваш мессенджер.</p>
  <div class="links rv" style="--d:.2s"><a class="pill" href="raboty/">Смотреть портфолио</a><a class="more" href="#kontakty">Обсудить проект</a></div>
</div>
<div class="in rv" style="--d:.25s">${show([['salon','Запись'],['flowers','Магазины'],['ceilings','Лендинги'],['house','Компании']],root,'Примеры сайтов')}</div>
</section>

<section class="why"><div class="wide">
  <h2 class="rv">Почему со мной удобно.</h2>
  <div class="why-g">${[['win',CNT+' рабочих демо','Запишитесь, оформите заказ или зайдите в кабинет владельца — всё работает как на настоящем сайте.'],
    ['tag','Цена известна заранее','Фиксирую стоимость после брифа и не меняю её по ходу работы. Сайт — от&nbsp;250&nbsp;BYN.'],
    ['chat','Отвечаю лично','Работаю один, без менеджеров. В рабочее время обычно отвечаю в течение 5&nbsp;минут.'],
    ['bell','Заявки сразу в телефон','Каждая запись и заказ приходят в Telegram, WhatsApp, Viber или на почту.']].map(([i,b,t],n)=>`<div class="wc rv" style="--d:${n*.06}s"><span class="ic">${ic(i)}</span><b>${b}</b><p>${t}</p></div>`).join('')}</div>
</div></section>

<div class="tiles">
${[[0,'','dental'],[1,' dark','tiles']].map(([i,c,d])=>`  <section class="tile${c}"><div class="rv"><h2>${DIRS[i].t}</h2><p class="sub">${DIRS[i].tile}</p>
    <div class="links"><a class="pill" href="${DIRS[i].p}/">Подробнее</a><a class="more" href="${DIRS[i].p}/#demo">Смотреть демо</a></div></div>
    <div class="pic rv" style="--d:.1s">${shot(d,root,'bleed')}</div></section>`).join('\n')}
  <div class="row2">
${[[2,' white','tutor'],[3,'','renovation']].map(([i,c,d])=>`    <section class="tile half${c}"><div class="rv"><h2>${DIRS[i].t}</h2><p class="sub">${DIRS[i].tile}</p>
      <div class="links"><a class="pill" href="${DIRS[i].p}/">Подробнее</a><a class="more" href="${DIRS[i].p}/#demo">Демо</a></div></div>
      <div class="pic rv" style="--d:.1s">${shot(d,root,'bleed')}</div></section>`).join('\n')}
  </div>

  <section class="tile dark" id="zayavki"><div class="inbox">
    <div class="rv"><h2>Заявка сразу у вас в телефоне.</h2><p>Клиент записывается или оформляет заказ, а вам приходит готовая заявка: что нужно, когда и как связаться. Выберите, куда её отправлять.</p>
      <div class="seg dk" role="group" aria-label="Куда приходят заявки"><button type="button" data-ch="tg" aria-pressed="true">Telegram</button><button type="button" data-ch="wa" aria-pressed="false">WhatsApp</button><button type="button" data-ch="vb" aria-pressed="false">Viber</button><button type="button" data-ch="ml" aria-pressed="false">Почта</button></div>
      <div><button class="pill ib-go" type="button" id="ib-go">Отправить тестовую заявку</button></div></div>
    <div class="lock rv" style="--d:.1s" role="img" aria-label="Экран телефона с уведомлениями о заявках"><div class="lk">
      <i class="lk-i" aria-hidden="true"></i>
      <div class="lk-top"><small class="lk-d">пятница, 18 декабря</small><time class="lk-t">9:41</time></div>
      <div class="stack" aria-live="polite"></div>
      <div class="lk-b" aria-hidden="true"><span>${ic('torch')}</span><span>${ic('cam')}</span></div><i class="lk-h" aria-hidden="true"></i>
    </div></div>
  </div></section>
  <div class="row2">
    <section class="tile half white txt"><div class="rv"><h2>Цены</h2><p class="sub">Понятно заранее. Без доплат по ходу.</p>
      <div class="links"><a class="pill" href="ceny/">Смотреть цены</a><a class="more" href="kalkulyator/">Посчитать за минуту</a></div></div>
      <div class="pic rv" style="--d:.1s">${mp(priceRows)}</div></section>
    <section class="tile half txt"><div class="rv"><h2>Обо мне</h2><p class="sub">Работаю один. Вы общаетесь с тем, кто делает сайт.</p>
      <div class="links"><a class="pill" href="obo-mne/">Подробнее</a><a class="more" href="obo-mne/#usloviya">Условия</a></div></div>
      <div class="pic rv" style="--d:.1s"><div class="me"><span class="mono" aria-hidden="true">И</span>${mp([['Ответ','обычно за 5&nbsp;минут'],['Предоплата','50&nbsp;%, остальное после запуска'],['Гарантия','месяц на исправление ошибок'],['География','вся Беларусь и Россия']])}</div></div></section>
  </div>
</div>

${cta('Обсудим ваш сайт?','Расскажите о бизнесе и задаче. В ответ предложу структуру, сроки и стоимость. Консультация ни к чему не обязывает.',null,root)}
</main>
`+footer(root,[['Главная']].map(([t])=>[null,t])))}

  /* ---------- направления ---------- */
  for(const [di,d] of DIRS.entries()){const root='../';
    const others=DIRS.filter(x=>x!==d);
    const feats=d.feats.map((f,i)=>[...f,i===0?'w4 dk':i>=5?'w3':'']);
    write(d.p+'/index.html',head(d.title,d.desc,[{'@type':'Service',name:d.type,serviceType:'Разработка сайта',url:BASE+d.p+'/',provider:{'@type':'Person',name:'Илья',url:BASE},
      areaServed:[{'@type':'Country',name:'Беларусь'},{'@type':'Country',name:'Россия'}],offers:{'@type':'Offer',price:String(d.price),priceCurrency:'BYN',priceSpecification:{'@type':'PriceSpecification',minPrice:String(d.price),priceCurrency:'BYN'}}},crumbs(d.p+'/',d.t)])+
    gnav(root,d.p,false)+lnav(d.t,[['#demo','Демо'],['#funkcii','Функции'],['#cena','Цена']])+`
<main id="top">
<section class="ph-hero"><div class="in">
  <h1 class="rv">${d.t}</h1>
  <p class="sub rv" style="--d:.08s">${d.sub}</p>
  <p class="price rv" style="--d:.14s">${d.type} от&nbsp;${nb(d.price)}&nbsp;BYN</p>
  <div class="links rv" style="--d:.2s"><a class="pill" href="#demo">Смотреть демо</a><a class="more" href="#kontakty">Обсудить проект</a></div>
</div>
<div class="in rv" style="--d:.25s">${show(d.demos.map((x,i)=>[x,d.labels[i]]),root,'Демо: '+d.t.toLowerCase())}</div>
</section>

<section class="say"><div class="in"><p>${d.say}</p></div></section>

<section class="sec gray" id="demo"><div class="in hd rv"><h2>${d.galH}</h2><p>${d.galP}</p></div>
  <div class="gal" id="g${di}">${d.demos.map(x=>dcard(x,root)).join('')}</div>
  <div class="gnav" data-gal="g${di}"><button type="button" aria-label="Назад">${ic('left')}</button><button type="button" aria-label="Дальше">${ic('right')}</button></div>
</section>

<section class="sec" id="funkcii"><div class="in"><div class="hd rv"><h2>${d.funH}</h2><p>${d.funP}</p></div>
  <div class="bento">${feats.map(([i,b,s,c],n)=>`<div class="bx${c?' '+c:''} rv" style="--d:${(n%3)*.06}s">${c.includes('w4')?`<span class="num">${d.big}</span>`:`<span class="ic">${ic(i)}</span>`}<b>${b}</b><span>${s}</span></div>`).join('')}</div>
</div></section>

<section class="sec gray" id="cena"><div class="in buy">
  <div class="rv"><h2>${d.type}</h2><p class="big"><small>от </small>${nb(d.price)}<small style="vertical-align:0;margin:0 0 0 .1em"> BYN</small></p>
    <p>Точная цена зависит от функций. Опишите задачу, и я рассчитаю стоимость бесплатно и без обязательств.</p>
    <div class="links"><a class="pill" href="#kontakty">Обсудить проект</a><a class="more" href="${root}kalkulyator/">Посчитать стоимость</a></div></div>
  <ul class="rv" style="--d:.1s">${INCL.filter((x,i)=>[0,1,2,3,6,7].includes(i)).map(([a,b])=>`<li>${ic('check')}<span>${a}<small>${b}</small></span></li>`).join('')}</ul>
</div></section>

<section class="sec"><div class="in"><div class="hd rv"><h2>Другие направления</h2><a class="more" href="${root}raboty/">Все ${CNT} сайтов</a></div>
  <div class="oth">${others.map((x,i)=>`<a class="oc rv" style="--d:${i*.06}s" href="${root}${x.p}/"><b>${x.t}</b><span>от&nbsp;${nb(x.price)}&nbsp;BYN</span><em>Подробнее ›</em>${shot(x.p==='kompanii'?'house':x.demos[1],root,'flat')}</a>`).join('')}</div>
</div></section>

${cta(d.ctaH,d.ctaP,null,root)}
</main>
`+footer(root,[['../','Главная'],[null,d.t]]));
    made.push({rel:d.p+'/',img:d.demos[0]})}

  /* ---------- портфолио: все демо ---------- */
  {const root='../';
  write('raboty/index.html',head(`Портфолио: ${CNT} рабочих сайтов для бизнеса | Илья`,'Демо-сайты с онлайн-записью, интернет-магазины, лендинги и сайты компаний. Всё работает: запись, корзина, оплата и кабинет владельца.',
    [{'@type':'CollectionPage',name:`Портфолио: ${CNT} рабочих сайтов`,url:BASE+'raboty/',mainEntity:{'@type':'ItemList',itemListElement:DIRS.flatMap(d=>d.demos).map((x,i)=>({'@type':'ListItem',position:i+1,url:BASE+x+'/',name:DEMO[x][1]}))}},crumbs('raboty/','Портфолио')])+
    gnav(root,'raboty',false)+lnav('Портфолио',DIRS.map(d=>['#t-'+d.p,d.short]))+`
<main id="top">
<section class="ph-hero solo"><div class="in">
  <h1 class="rv">Портфолио.</h1>
  <p class="sub rv" style="--d:.08s">${CNT} рабочих сайтов. Откройте любой.</p>
  <p class="lead rv" style="--d:.14s">Демо для вымышленных компаний по четырём направлениям. Внутри направления сайты отличаются функциями, а не только оформлением: запишитесь, оформите заказ, зайдите в кабинет владельца.</p>
  <div class="links rv" style="--d:.2s">${DIRS.map(d=>`<a class="more" href="#t-${d.p}">${d.t}</a>`).join('')}</div>
</div></section>
${DIRS.map((d,i)=>`<section class="sec${i%2?'':' gray'}" id="t-${d.p}"><div class="in">
  <div class="hd st rv"><h2>${d.t}</h2><div class="hd-r"><p>${d.tile}</p><span class="pr">${d.type} от&nbsp;${nb(d.price)}&nbsp;BYN</span><a class="more" href="${root}${d.p}/">Подробнее о направлении</a></div></div>
  <div class="dgr n${d.demos.length}">${d.demos.map((x,j)=>j||d.demos.length!==5?dcard(x,root):dcard(x,root).replace('sizes="(max-width:600px) 82vw, 372px"','sizes="(max-width:760px) 82vw, 600px"')).join('')}</div>
</div></section>`).join('\n')}
${cta('Хотите такой же сайт?','Выберите демо, которое ближе к вашему бизнесу, и напишите мне. Предложу структуру и функции под вашу задачу.',null,root)}
</main>
`+footer(root,[['../','Главная'],[null,'Портфолио']]));
  made.push({rel:'raboty/',img:'og'})}

  /* ---------- цены ---------- */
  {const root='../';
  write('ceny/index.html',head('Стоимость сайта: цены от 250 BYN | Илья','Цены на сайты: визитка от 250 BYN, лендинг от 400, сайт с онлайн-записью от 500, сайт компании от 700, интернет-магазин от 800 BYN. Что входит и дополнительные функции.',
    [svc,crumbs('ceny/','Цены')])+gnav(root,'ceny',false)+lnav('Цены',[['#ceny','Цены'],['#vhodit','Что входит'],['#dop','Дополнительно'],['../kalkulyator/','Калькулятор']])+`
<main id="top">
<section class="ph-hero solo"><div class="in">
  <h1 class="rv">Цены.</h1>
  <p class="sub rv" style="--d:.08s">Понятно заранее. Без доплат по ходу.</p>
  <p class="lead rv" style="--d:.14s">Ориентировочные цены по основным типам сайтов. Точную сумму фиксирую после брифа и не меняю её по ходу работы.</p>
  <div class="links rv" style="--d:.2s"><a class="pill" href="${root}kalkulyator/">Посчитать стоимость за минуту</a></div>
</div></section>
<section class="sec" id="ceny" style="padding-top:0"><div class="in rv">
  <ul class="prl">${PRICES.map(([a,b,p,dir])=>`<li><b>${a}</b><span>${b}</span><em><small>от </small>${nb(p)}<small style="margin:0 0 0 .15em"> BYN</small>${dir?`<a class="more" href="${root}${dir}/">Примеры</a>`:''}</em></li>`).join('')}</ul>
  <p class="note">Опишите задачу, и я рассчитаю точную стоимость и сроки. Это бесплатно и ни к чему не обязывает.</p>
</div></section>
<section class="sec gray" id="vhodit"><div class="in"><div class="hd rv"><h2>Входит в любой сайт.</h2><p>Без этого сайт не запускаю — поэтому это не доплата, а часть цены.</p></div>
  <ul class="chk rv">${INCL.map(([a,b])=>`<li>${ic('check')}<span>${a}<small>${b}</small></span></li>`).join('')}</ul>
</div></section>
<section class="sec" id="dop"><div class="in"><div class="hd rv"><h2>Дополнительно.</h2><p>Подключаю, если нужно вашему бизнесу. Каждую функцию можно попробовать в демо.</p></div>
  <ul class="exl rv">${EXTRA.map(([a,b,p,ex])=>`<li><em>${nbsp(p)}</em><b>${a}</b><span>${b}</span>${ex?`<a class="more" href="${root}${ex[0]}/">${ex[1]}</a>`:''}</li>`).join('')}</ul>
</div></section>
${cta('Рассчитаем ваш сайт?','Расскажите, что нужно сайту уметь. Назову точную стоимость до начала работы.',null,root)}
</main>
`+footer(root,[['../','Главная'],[null,'Цены']]));
  made.push({rel:'ceny/',img:'og'})}

  /* ---------- калькулятор стоимости (квиз) ---------- */
  {const root='../';
  /* сфера = слаг демо: подпись, примеры; тип сайта берётся из DIRS (в каком направлении демо), имя демо — из NAMES */
  const SPH=[['salon','Салон красоты, барбершоп','стрижки, ногти, брови'],['dental','Стоматология, клиника','врачи, приём, анкета'],
    ['fitness','Фитнес, йога, танцы','группы, расписание, абонементы'],['autoservice','Автосервис, ремонт техники','запись в бокс, расчёт работ'],
    ['flowers','Цветы и подарки','букеты, доставка ко времени'],['clothes','Одежда и обувь','каталог, размеры, избранное'],['pets','Зоотовары','корма, подписка, повтор заказа'],
    ['tiles','Стройматериалы, интерьер','плитка, обои, сантехника'],['ceilings','Одна услуга с расчётом','потолки, окна, клининг'],
    ['tutor','Обучение, репетиторы','курсы, группы, пробный урок'],['photographer','Фото, видео, мероприятия','съёмки, бронь дат'],
    ['house','Строительство домов','проекты, расчёт дома, ход стройки'],['renovation','Ремонт и отделка','объекты, сметы, до и после'],['bakery','Пекарня, кафе, торты','меню, предзаказ'],
    ['law','Юристы, бухгалтерия, услуги','консультации, документы'],['furniture','Мебель, производство','каталог, расчёт, вакансии']];
  for(const [d] of SPH)if(!DEMO[d]||!DIRS.some(x=>x.demos.includes(d)))throw new Error('калькулятор: нет демо '+d);
  const num=t=>+(String(t).match(/\d[\d\s]*/)||['0'])[0].replace(/\s/g,'');
  const ex=k=>{const r=EXTRA.find(x=>x[0].startsWith(k));if(!r)throw new Error('калькулятор: нет допуслуги '+k);return r};
  const QZ={root,page:num(ex('Дополнительная страница')[2]),sup:ex('Поддержка')[2].replace(/\s*\/\s*мес/,'\u00a0/\u00a0мес').replace(/ BYN/,'\u00a0BYN'),
    types:PRICES.map(([n,d,p,dir])=>[dir||'viz',n,d,p]),
    add:[['pay','Онлайн-оплата'],['cab','Регистрация и личный кабинет'],['int','Интеграции'],['lang','Дополнительный язык']].map(([id,k])=>{const r=ex(k);return [id,r[0],r[1].replace(/^./,c=>c.toUpperCase()),num(r[2])]}),
    sph:[...SPH.map(([d,t,s])=>[d,t,s,DIRS.find(x=>x.demos.includes(d)).p,NAMES[d],DEMO[d][5]||'']),['other','Другое','расскажу в сообщении','viz','']],
    inc:INCL.map(([a,b])=>[a,b])};
  const QCSS=fs.readFileSync(path.join(__dirname,'quiz.css'),'utf8'),QJS=fs.readFileSync(path.join(__dirname,'quiz.js'),'utf8');
  write('kalkulyator/index.html',head('Калькулятор стоимости сайта: цена за минуту | Илья','Ответьте на 5 вопросов о бизнесе и функциях — калькулятор сразу покажет цену сайта в BYN: визитка от 250, лендинг от 400, запись от 500, сайт компании от 700, магазин от 800.',
    [crumbs('kalkulyator/','Калькулятор стоимости')],`<style>${QCSS}</style>`)+gnav(root,'',false)+`
<main id="top">
<section class="ph-hero solo qzh"><div class="in">
  <h1 class="rv">Сколько стоит ваш сайт.</h1>
  <p class="lead rv" style="--d:.08s">Пять коротких вопросов, около минуты. Цена видна сразу, без звонков и почты.</p>
</div></section>
<section class="sec gray" id="kalkulyator" style="padding-top:clamp(32px,4vw,56px)"><div class="in">
  <div class="qz" id="qz"><noscript><p class="lead">Калькулятор работает с включённым JavaScript. Цены — на странице <a href="${root}ceny/">«Цены»</a>.</p></noscript></div>
</div></section>
<div class="qz-live off" id="qz-live" aria-hidden="true">Сейчас: <b>от 500 BYN</b></div>
<script>window.QZ=${JSON.stringify(QZ).replace(/</g,'\\u003c')}</script>
<script>${QJS}</script>
${cta('Остались вопросы?','Напишите, чем занимается ваш бизнес. Отвечу сам и подскажу, что нужно сайту.',null,root).replace(/<p class="calc">.*?<\/p>\s*/,'')}
</main>
`+footer(root,[['../','Главная'],[null,'Калькулятор стоимости']]));
  made.push({rel:'kalkulyator/',img:'og'})}

  /* ---------- обо мне ---------- */
  {const root='../';
  write('obo-mne/index.html',head('Обо мне и условия работы | Илья','Работаю один, по всей Беларуси и России. Предоплата 50 %, цена фиксируется после брифа, гарантия месяц. Как проходит работа: бриф, концепция, разработка, запуск.',
    [me,crumbs('obo-mne/','Обо мне и условия')])+gnav(root,'obo-mne',false)+lnav('Обо мне',[['#usloviya','Условия'],['#etapy','Как работаю']])+`
<main id="top">
<section class="ph-hero solo"><div class="in">
  <span class="mono rv" aria-hidden="true">И</span>
  <h1 class="rv">Илья.</h1>
  <p class="sub rv" style="--d:.08s">Работаю один. Вы общаетесь с тем, кто делает сайт.</p>
  <p class="geo rv" style="--d:.12s">Разработка сайтов для малого бизнеса · вся Беларусь и Россия</p>
</div></section>
<section class="say" style="padding-top:0"><div class="in"><p>${ABOUT.lead}</p></div></section>
<section class="sec" style="padding-top:0"><div class="in"><div class="pts">${ABOUT.points.map(([i,b,t],n)=>`<div class="wc rv" style="--d:${n*.06}s"><span class="ic">${ic(i)}</span><b>${b}</b><p>${t}</p></div>`).join('')}</div></div></section>
<section class="sec gray" id="usloviya"><div class="in"><div class="hd rv"><h2>Условия.</h2><p>Договорились — значит так и будет. Всё, что важно знать до начала работы.</p></div>
  <div class="trm">${TERMS.map(([k,b,t],n)=>`<div class="rv" style="--d:${(n%3)*.06}s"><small>${k}</small><b>${nbsp(b)}</b><span>${nbsp(t)}</span></div>`).join('')}</div>
</div></section>
<section class="sec" id="etapy"><div class="in"><div class="hd rv"><h2>Как проходит работа.</h2><p>Четыре этапа с понятным результатом на каждом. Вы согласуете решения до того, как начнётся следующий шаг.</p></div>
  <ol class="stp">${STEPS.map(([b,t],n)=>`<li class="rv" style="--d:${n*.06}s"><i>${n+1}</i><b>${b}</b><span>${t}</span></li>`).join('')}</ol>
</div></section>
${cta('Начнём с брифа?','Напишите, чем занимается ваш бизнес и что должен уметь сайт. Отвечу сам.',null,root)}
</main>
`+footer(root,[['../','Главная'],[null,'Обо мне']]));
  made.push({rel:'obo-mne/',img:'og'})}

  /* ---------- вопросы ---------- */
  {const root='../';
  write('voprosy/index.html',head('Частые вопросы о разработке сайта | Илья','Сколько стоит сайт, куда приходят заявки, что делать без текстов и фото, правки после запуска и оплата.',
    [{'@type':'FAQPage',mainEntity:faqLd},crumbs('voprosy/','Частые вопросы')])+gnav(root,'voprosy',true)+`
<main id="top">
<section class="ph-hero solo" style="padding-bottom:clamp(40px,5vw,64px)"><div class="in">
  <h1 class="rv">Частые вопросы.</h1>
  <p class="sub rv" style="--d:.08s">Коротко о цене, сроках и работе.</p>
</div></section>
<section class="sec" style="padding-top:0"><div class="in"><div class="faq rv">
${FAQ.map(([q,a],i)=>`  <details${i?'':' open'}><summary>${q}</summary><div class="a">${i?'':mp(priceRows)}<p>${nbsp(a)}</p></div></details>`).join('\n')}
</div></div></section>
${cta('Не нашли ответ?','Спросите меня напрямую. В рабочее время обычно отвечаю за 5&nbsp;минут.',null,root)}
</main>
`+footer(root,[['../','Главная'],[null,'Частые вопросы']]));
  made.push({rel:'voprosy/',img:'og'})}

  /* ---------- страницы по сферам ---------- */
  const out=path.join(SRC,'sajt');fs.rmSync(out,{recursive:true,force:true});
  const price=t=>`от&nbsp;${nb(TYPES[t].p)}&nbsp;BYN`,priceT=t=>`от ${nb(TYPES[t].p)} BYN`;
  const person={'@type':'Person',name:'Илья',jobTitle:'Разработчик сайтов',url:BASE,telephone:'+375257419434',email:'qwaqwawork@gmail.com'};
  for(const n of N){const T=TYPES[n.type],brand=DEMO[n.demo][1],root='../../',url=BASE+'sajt/'+n.slug+'/';
    const faq=[[`Сколько стоит сайт для ${n.gen}?`,`${T.t} — ${priceT(n.type)}. Точная цена зависит от функций и количества страниц. Опишите задачу, и я рассчитаю стоимость и сроки.`],...n.faq,
      ['Куда будут приходить заявки?','В любой удобный вам канал: Telegram, Viber, WhatsApp или на электронную почту. Можно подключить несколько сразу.']];
    const g=[{'@type':'Service','@id':url+'#service',name:n.h1,serviceType:'Разработка сайта',description:n.desc,url,provider:person,areaServed:[{'@type':'Country',name:'Беларусь'},{'@type':'Country',name:'Россия'}],
        offers:{'@type':'Offer',priceCurrency:'BYN',price:T.p,priceSpecification:{'@type':'PriceSpecification',minPrice:T.p,priceCurrency:'BYN'},url}},
      {'@type':'FAQPage',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))},
      {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:BASE},{'@type':'ListItem',position:2,name:'Сайты по сферам',item:BASE+'sajt/'},{'@type':'ListItem',position:3,name:n.k,item:url}]}];
    write('sajt/'+n.slug+'/index.html',head(n.title+' | Илья',n.desc,g)+gnav(root,'',false)+lnav(n.k,[['#demo','Демо'],['#funkcii','Функции'],['#kabinet','Кабинет'],['#cena','Цена'],['#voprosy','Вопросы']])+`
<main id="top">
<section class="ph-hero" id="demo"><div class="in">
  <h1 class="rv long">${typo(esc(n.h1))}</h1>
  <p class="lead rv" style="--d:.08s">${typo(esc(n.lead))}</p>
  <p class="price rv" style="--d:.14s">${esc(T.t)} ${price(n.type)}${n.pn?', '+esc(n.pn):''}</p>
  <div class="links rv" style="--d:.2s"><a class="pill" href="#kontakty">Обсудить сайт</a><a class="more" href="${root}${n.demo}/">Открыть демо</a></div>
</div>
<div class="in rv" style="--d:.25s"><a class="nshot" href="${root}${n.demo}/" aria-label="Открыть демо-сайт: ${esc(brand)}">${shot(n.demo,root,'',false)}</a>
  <p class="ncap"><span>Демо: ${esc(brand)}. Компания вымышлена, функции работают.</span><a class="more" href="${root}${n.demo}/admin/">Кабинет владельца</a></p></div>
</section>

<section class="sec" id="funkcii"><div class="in"><div class="hd rv"><h2>Что будет на сайте.</h2><p>Функции из демо ${esc(brand)}. Набор подбираю под вашу задачу: лишнее убираю, недостающее добавляю.</p></div>
  <div class="bento">${n.feats.map(([b,s],i)=>`<div class="bx${i===0?' w4 dk':i>=2?' w3':''} rv" style="--d:${(i%3)*.06}s"><span class="ic">${ic('check')}</span><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
</div></section>

<section class="sec dark" id="kabinet"><div class="in adm">
  <div class="rv"><h2 style="font-size:clamp(36px,4.6vw,56px);line-height:1.05">Кабинет владельца.</h2>
    <p>Заявки, записи и цены в одном месте: с компьютера и с телефона. В демо всё работает на вымышленных данных, можно нажимать что угодно.</p>
    <a class="pill" href="${root}${n.demo}/admin/">Открыть кабинет владельца</a>
    <p style="font-size:14px">Вход в демо: логин admin, пароль demo2026. Состав кабинета подбираю под ваш бизнес, стоимость называю после брифа.</p></div>
  <ul class="chk rv" style="--d:.1s;grid-template-columns:minmax(0,1fr)">${n.adm.map(a=>`<li>${ic('check')}<span>${esc(a)}</span></li>`).join('')}</ul>
</div></section>

<section class="sec gray" id="cena"><div class="in buy">
  <div class="rv"><h2>${esc(T.t)}</h2><p class="big"><small>от </small>${nb(T.p)}<small style="vertical-align:0;margin:0 0 0 .1em"> BYN</small></p>
    <p>${esc(n.note||'3D-сцена, которую вы видите в\u00a0демо, в эту цену не входит: она стоит от\u00a0500\u00a0BYN и добавляется по желанию.')}</p><p>${esc(T.s)}. Опишите задачу, и я рассчитаю точную стоимость и сроки. Это бесплатно и ни к чему не обязывает.</p>
    <div class="links"><a class="pill" href="${root}kalkulyator/?s=${n.demo}">Рассчитать стоимость</a><a class="more" href="${root}ceny/">Все цены</a></div></div>
  <ul class="rv" style="--d:.1s">${INCL.map(([a,b])=>`<li>${ic('check')}<span>${a}<small>${b}</small></span></li>`).join('')}</ul>
</div></section>

<section class="sec" id="etapy"><div class="in"><div class="hd rv"><h2>Как проходит работа.</h2><p>Четыре этапа. Вы согласуете решения до того, как начнётся следующий шаг.</p></div>
  <ol class="stp">${STEPS.map(([b,t],i)=>`<li class="rv" style="--d:${i*.06}s"><i>${i+1}</i><b>${b}</b><span>${t}</span></li>`).join('')}</ol>
</div></section>

<section class="sec gray" id="voprosy"><div class="in"><div class="hd rv"><h2>Частые вопросы.</h2></div><div class="faq rv">
${faq.map(([q,a],i)=>`  <details${i?'':' open'}><summary>${esc(q)}</summary><div class="a"><p>${nbsp(esc(a))}</p></div></details>`).join('\n')}
</div></div></section>

<section class="sec" id="drugie"><div class="in"><div class="hd rv"><h2>Сайты для других сфер.</h2><a class="more" href="../">Все сферы</a></div>
  <nav class="chips2 rv" aria-label="Другие сферы">${N.filter(x=>x!==n).map(x=>`<a href="../${x.slug}/">${esc(x.k)}<small>${price(x.type)}</small></a>`).join('')}</nav>
</div></section>

${cta(`Обсудим сайт для ${esc(n.gen)}?`,'Расскажите о бизнесе и задаче сайта. В ответ предложу структуру, сроки и стоимость. Консультация ни к чему не обязывает.',n.wa,root)}
</main>
`+footer(root,[['../../','Главная'],['../','Сайты по сферам'],[null,esc(n.k)]]));
    made.push({rel:'sajt/'+n.slug+'/',img:n.demo})}

  /* общая страница сфер */
  {const root='../',hubUrl=BASE+'sajt/';
  write('sajt/index.html',head('Сайты для бизнеса по сферам: салоны, магазины, услуги | Илья','Сайты для салонов, клиник, автосервисов, магазинов, строителей, пекарен, юристов и мастерских. У каждой сферы рабочее демо, кабинет владельца и цена. По всей Беларуси.',
    [{'@type':'CollectionPage',name:'Сайты для бизнеса по сферам',url:hubUrl,about:'Разработка сайтов для малого бизнеса в Беларуси',
      mainEntity:{'@type':'ItemList',itemListElement:N.map((n,i)=>({'@type':'ListItem',position:i+1,url:BASE+'sajt/'+n.slug+'/',name:n.h1}))}},crumbs('sajt/','Сайты по сферам')])+
    gnav(root,'',false)+lnav('Сайты по сферам',GROUPS.map(([t,l])=>['#'+t,l.replace('Интернет-магазины','Магазины').replace('Сайты компаний','Компании').replace('Онлайн-запись','Запись')]))+`
<main id="top">
<section class="ph-hero solo"><div class="in">
  <h1 class="rv">Сайты по сферам.</h1>
  <p class="sub rv" style="--d:.08s">Найдите свой бизнес.</p>
  <p class="lead rv" style="--d:.14s">На странице каждой сферы — функции сайта, рабочее демо, кабинет владельца и цена. Работаю удалённо с бизнесом из любого города Беларуси и России.</p>
</div></section>
${GROUPS.map(([t,l],i)=>`<section class="sec${i%2?'':' gray'}" id="${t}"><div class="in">
  <div class="hd st rv"><h2>${l}</h2><div class="hd-r"><span class="pr">${esc(TYPES[t].t)} ${price(t)}</span></div></div>
  <div class="dgr n${N.filter(n=>n.type===t).length}">${N.filter(n=>n.type===t).map(n=>`<a class="card rv" href="${n.slug}/"><div class="shot"><img src="../img/${n.demo}.jpg" srcset="../img/${n.demo}.jpg 1088w, ../img/${n.demo}@2.jpg 2176w" sizes="(max-width:600px) 92vw, ${t==='company'&&n.demo==='house'?600:372}px" alt="Демо-сайт: ${esc(DEMO[n.demo][1])}" width="1088" height="680" loading="lazy" decoding="async"></div>
    <div class="tx"><span class="k">${esc(n.k)}</span><h3>Сайт для ${esc(n.gen)}</h3><p>${esc(n.feats.slice(0,3).map(f=>f[0]).join(' · '))}</p><span class="more">${price(n.type)}${n.pn?', '+esc(n.pn):''}</span></div></a>`).join('')}</div>
</div></section>`).join('\n')}
${cta('Не нашли свою сферу?','Сделаю сайт и для другого бизнеса. Расскажите, чем вы занимаетесь.','Здравствуйте! Хочу обсудить сайт',root)}
</main>
`+footer(root,[['../','Главная'],[null,'Сайты по сферам']]));
  made.push({rel:'sajt/',img:'og'})}

  /* ---------- 404 (адреса от корня сайта) ---------- */
  {const root='/';
  write('404.html',head('Страница не найдена | Илья, разработка сайтов','Такой страницы нет. Портфолио, цены и контакты Ильи.',null,'\n<meta name="robots" content="noindex">')+gnav(root,'',true)+`
<main id="top">
<section class="ph-hero solo e404"><div class="in">
  <p class="big rv" aria-hidden="true">404</p>
  <h1 class="rv" style="font-size:clamp(32px,4.4vw,52px);margin-top:16px">Такой страницы нет.</h1>
  <p class="lead rv" style="--d:.08s">Скорее всего, ссылка устарела. Ниже то, что есть на сайте. Если искали что-то конкретное, напишите мне: отвечу и пришлю нужную ссылку.</p>
  <div class="links rv" style="--d:.14s"><a class="pill" href="${root}">На главную</a><a class="more" href="${root}raboty/">Портфолио</a><a class="more" href="${root}ceny/">Цены</a></div>
</div></section>
${cta('Напишите мне','Telegram, WhatsApp, Viber, телефон или почта — как удобнее.',null,root)}
</main>
`+footer(root,[[root,'Главная'],[null,'404']]))}

  return made;
}
gen.PAGES=['raboty','ceny','kalkulyator','obo-mne','voprosy',...DIRS.map(d=>d.p)];
module.exports=gen;
if(require.main===module)console.log(gen(path.resolve(__dirname,'..')).length+' страниц');
