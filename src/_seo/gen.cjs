/* Генератор: главная и её страницы (src/index.html, raboty/, ceny/, obo-mne/, voprosy/) из _seo/glavnaya.html и страницы под поиск по нишам: src/sajt/index.html (все сферы) и src/sajt/<slug>/index.html.
   Стили и иконки берутся из _seo/glavnaya.html, поэтому страницы выглядят как главная и меняются вместе с ней.
   Запуск: node _seo/gen.cjs (сборка build.cjs вызывает его сама). Править тексты — в _seo/niches.cjs, не в src/sajt. */
const fs=require('fs'),path=require('path');
const {TYPES,GROUPS,N}=require('./niches.cjs');
const BASE='https://qwaqwa67.github.io/portfolio/';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nb=n=>n.toLocaleString('ru-RU').replace(/\s/g,' ');
const price=t=>`от ${nb(TYPES[t].p)} BYN`;
const PHONE='+375 (25) <span style="white-space:nowrap">741-94-34</span>';
const ic=(id,c='ico')=>`<svg class="${c}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

function gen(SRC){
  const MASTER=path.join(SRC,'_seo','glavnaya.html'),main=fs.readFileSync(MASTER,'utf8');
  const css=main.slice(main.indexOf('<style>')+7,main.indexOf('</style>'));
  const sprite=main.match(/<svg width="0" height="0"[\s\S]*?<\/svg>\n/)[0];
  const fav=main.match(/<link rel="icon"[^>]*>/)[0];
  /* названия демо и подписи сфер — с карточек главной, чтобы совпадали */
  const card={};for(const m of main.matchAll(/<article class="dc" data-demo="([a-z]+)"[\s\S]*?<h4>([^<]+)<\/h4>/g))card[m[1]]=m[2];
  for(const n of N)if(!card[n.demo])throw new Error('нет карточки демо на главной: '+n.demo);
  /* «Входит в любой сайт» и «Дополнительно» целиком с главной; ссылки на демо — от корня */
  const incl=main.match(/<div class="incl">[\s\S]*?<\/ul><\/div><\/div>/)[0];
  const inclAt=root=>incl.replace(/href="(?!https?:|#|mailto:|tel:|viber:)/g,'href="'+root);
  const steps=main.match(/<ol class="steps">[\s\S]*?<\/ol>/)[0];

  const CSS=`
/* страницы ниш */
.nh{padding:clamp(40px,6vw,88px) 0 clamp(72px,9vw,128px)}
.nh-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:clamp(32px,5vw,80px);align-items:center}
.nh h1{font-size:clamp(40px,5.2vw,76px);line-height:1;letter-spacing:-.052em}
.nh .lead{margin-top:clamp(20px,2.4vw,28px);max-width:34em}
.np{display:flex;align-items:baseline;gap:6px 14px;flex-wrap:wrap;margin:clamp(24px,3vw,34px) 0 clamp(24px,3vw,32px)}
.np b{font:600 clamp(30px,3vw,40px)/1 var(--sans);letter-spacing:-.045em;white-space:nowrap;font-variant-numeric:tabular-nums}
.np span{color:var(--ink-3);font-size:15px}
.nshot{display:block;text-decoration:none;color:inherit;padding:clamp(14px,1.8vw,24px) clamp(14px,1.8vw,24px) 0;border-radius:var(--r-xl);background:linear-gradient(160deg,#f1f0ec,#e6e5df);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden}
.nshot .browser{border-radius:10px 10px 0 0;box-shadow:0 30px 60px -34px rgba(13,16,22,.55),0 0 0 1px var(--line);transition:transform .7s var(--ease)}
@media(hover:hover){.nshot:hover .browser{transform:translateY(-4px)}}
.ncap{display:flex;justify-content:space-between;align-items:center;gap:8px 18px;flex-wrap:wrap;margin-top:14px;font-size:14px;color:var(--ink-3)}
.nf{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:var(--line-2);border:1px solid var(--line-2);border-radius:var(--r-xl);overflow:hidden}
.nf li{background:var(--bg);padding:clamp(24px,2.6vw,36px);display:grid;gap:10px;align-content:start;transition:background .4s var(--ease)}
.nf li:hover{background:var(--surface)}
.nf .ico{width:22px;height:22px;color:var(--acc);margin-bottom:4px}
.nf b{font-size:18px;font-weight:600;letter-spacing:-.02em;line-height:1.25}
.nf span{color:var(--ink-2);font-size:15px;line-height:1.6}
.nk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,5vw,80px);align-items:start}
.nk ul{list-style:none;margin:0;padding:0;display:grid;border-top:1px solid var(--line-d)}
.nk li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:14px;padding:16px 0;border-bottom:1px solid var(--line-d);font-size:16px;color:var(--on-dark)}
.nk li .ico{width:20px;height:20px;color:#a9bde3;margin-top:2px}
.nk-a{display:grid;gap:18px;justify-items:start}
.nk-a .btn{--b:#fff;--f:var(--ink)}
.nk-a .btn::before{background:#dfe6f2}
.nk-a p{color:var(--on-dark-2);font-size:15px}
.np1{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:20px clamp(24px,4vw,56px);background:var(--surface);border-radius:var(--r-xl);box-shadow:inset 0 0 0 1px var(--line);padding:clamp(24px,3vw,40px);margin-bottom:clamp(16px,2vw,24px)}
.np1>div{display:grid;gap:8px}
.np1 b{font-size:clamp(20px,2vw,26px);font-weight:600;letter-spacing:-.03em}
.np1 span{color:var(--ink-2);font-size:15px;line-height:1.6;max-width:36em}
.np1 em{font:600 clamp(44px,5vw,64px)/1 var(--sans);font-style:normal;letter-spacing:-.055em;white-space:nowrap;font-variant-numeric:tabular-nums}
.np1 em small{font:500 16px var(--sans);letter-spacing:0;color:var(--ink-3);margin-right:8px}
.np1 em .cur{margin:0 0 0 8px}
.oth{display:flex;flex-wrap:wrap;gap:8px}
.oth a{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--line);text-decoration:none;font-size:15px;font-weight:500;color:var(--ink-2);transition:box-shadow var(--t),color var(--t)}
.oth a small{color:var(--ink-3);font-size:13px;font-weight:500}
@media(hover:hover){.oth a:hover{color:var(--ink);box-shadow:inset 0 0 0 1px var(--line-2),var(--sh-1)}}
.hg+.hg{margin-top:clamp(56px,7vw,96px)}
.hg-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px 24px;flex-wrap:wrap;margin-bottom:clamp(20px,2.4vw,32px);padding-bottom:16px;border-bottom:1px solid var(--line-2)}
.hg-h h2{font-size:clamp(28px,3vw,42px)}
.hg-h span{color:var(--ink-3);font-size:15px}
.hgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,1.6vw,20px)}
.hc{display:flex;flex-direction:column;text-decoration:none;color:inherit;background:var(--surface);border-radius:var(--r-l);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;transition:box-shadow .45s var(--ease),transform .45s var(--ease)}
@media(hover:hover){.hc:hover{box-shadow:inset 0 0 0 1px var(--line-2),var(--sh-2);transform:translateY(-3px)}}
.hc img{width:100%;height:auto;aspect-ratio:1088/680;object-fit:cover;object-position:top;background:#f1f0ec;border-bottom:1px solid var(--line)}
.hc>span{display:grid;gap:6px;padding:16px 18px 18px;flex:1;align-content:start}
.hc b{font-size:17px;font-weight:600;letter-spacing:-.02em;line-height:1.25}
.hc small{font-size:14px;color:var(--ink-2);line-height:1.5}
.hc i{margin-top:auto;padding-top:8px;font-style:normal;font-weight:600;font-size:15px;color:var(--acc)}
@media(max-width:1120px){.hgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:900px){.np1{grid-template-columns:minmax(0,1fr) auto}.np1>div{grid-column:1/-1}.nh-g,.nk{grid-template-columns:minmax(0,1fr)}.nf,.hgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.nf,.hgrid{grid-template-columns:minmax(0,1fr)}.nh h1{font-size:clamp(34px,10vw,46px)}.np b{font-size:30px}.np1{grid-template-columns:minmax(0,1fr)}.np1 .btn{justify-self:start}}
@media(max-width:420px){.nk-a,.nk-a .btn{width:100%}.nk-a .btn{justify-content:center;white-space:normal;text-align:center;padding-left:18px;padding-right:18px}}
@media(max-width:360px){.nh h1{font-size:31px;-webkit-hyphens:auto;hyphens:auto}}
`;
  const JS=`<script>
(()=>{const nav=document.getElementById('nav'),prog=document.getElementById('prog');
const onS=()=>{nav.classList.toggle('sc',scrollY>8);const h=document.documentElement.scrollHeight-innerHeight;prog.style.setProperty('--p',h>0?(scrollY/h).toFixed(4):0)};addEventListener('scroll',onS,{passive:true});onS();
const rv=[...document.querySelectorAll('.rv')];
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px',threshold:.06});rv.forEach(e=>io.observe(e))}else rv.forEach(e=>e.classList.add('in'));
document.querySelectorAll('.q>button').forEach(b=>b.addEventListener('click',()=>{const q=b.parentElement,open=!q.hasAttribute('data-open');q.toggleAttribute('data-open',open);b.setAttribute('aria-expanded',String(open))}));
})();
</script>`;
  const head=(title,desc,ld)=>`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
${fav}
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#f5f4f1">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap"></noscript>
<style>${css}${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
</head>
<body>
${sprite}`;
  const header=(root,menu)=>`<header class="nav" id="nav"><div class="wrap">
  <a class="logo" href="${root}" aria-label="Илья, разработка сайтов. На главную"><span class="mark">И</span><span><b>Илья</b><small>Разработка сайтов</small></span></a>
  <nav class="menu" aria-label="Разделы">${menu.map(([h,t])=>`<a href="${h}">${t}</a>`).join('')}</nav>
  <a class="btn acc" href="#kontakty">Обсудить проект</a>
  <span class="prog" id="prog" aria-hidden="true"></span>
</div></header>`;
  const contacts=(h2,wa)=>`<section class="contact" id="kontakty"><div class="cbox"><div class="wrap cg">
  <div class="rv"><h2>${h2}</h2><p class="lead">Расскажите о бизнесе и задаче сайта. В ответ предложу структуру, сроки и стоимость. Консультация ни к чему не обязывает.</p></div>
  <div class="cl rv" style="--d:.12s">
    <a class="cr" href="https://t.me/qwaqwatg" target="_blank" rel="noopener"><span class="ci" style="--c:#2aabee">${ic('tg')}</span><span><small>Telegram</small><b>@qwaqwatg</b></span>${ic('arrow','ico go')}</a>
    <a class="cr" href="https://wa.me/375257419434${wa?'?text='+encodeURIComponent(wa):''}" target="_blank" rel="noopener"><span class="ci" style="--c:#25d366">${ic('wa')}</span><span><small>WhatsApp</small><b>@ilyaqwa · ${PHONE}</b></span>${ic('arrow','ico go')}</a>
    <a class="cr" href="viber://chat?number=%2B375257419434"><span class="ci" style="--c:#7360f2">${ic('viber')}</span><span><small>Viber</small><b>${PHONE}</b></span>${ic('arrow','ico go')}</a>
    <a class="cr" href="mailto:qwaqwawork@gmail.com"><span class="ci">${ic('mail')}</span><span><small>Электронная почта</small><b>qwaqwawork<wbr>@gmail.com</b></span>${ic('arrow','ico go')}</a>
    <a class="cr" href="tel:+375257419434"><span class="ci">${ic('phone')}</span><span><small>Телефон</small><b>${PHONE}</b></span>${ic('arrow','ico go')}</a>
  </div>
</div></div></section>`;
  const footer=root=>`<footer><div class="wrap"><span>© 2026 Илья. Разработка сайтов для бизнеса</span><nav aria-label="Контакты"><a href="https://t.me/qwaqwatg" target="_blank" rel="noopener">${ic('tg')}Telegram</a><a href="https://wa.me/375257419434" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><a href="viber://chat?number=%2B375257419434">${ic('viber')}Viber</a><a href="mailto:qwaqwawork@gmail.com">${ic('mail')}Почта</a><a href="tel:+375257419434">${ic('phone')}${PHONE}</a></nav></div></footer>`;
  const person={'@type':'Person',name:'Илья',jobTitle:'Разработчик сайтов',url:BASE,telephone:'+375257419434',email:'qwaqwawork@gmail.com'};
  const out=path.join(SRC,'sajt');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  const files=[];

  for(const n of N){const T=TYPES[n.type],brand=card[n.demo],root='../../',url=BASE+'sajt/'+n.slug+'/';
    const faq=[[`Сколько стоит сайт для ${n.gen}?`,`${T.t} — ${price(n.type)}. Точная цена зависит от функций и количества страниц. Опишите задачу, и я рассчитаю стоимость и сроки.`],...n.faq,
      ['Куда будут приходить заявки?','В любой удобный вам канал: Telegram, Viber, WhatsApp или на электронную почту. Можно подключить несколько сразу.']];
    const ld={'@context':'https://schema.org','@graph':[
      {'@type':'Service','@id':url+'#service',name:n.h1,serviceType:'Разработка сайта',description:n.desc,url,provider:person,areaServed:[{'@type':'Country',name:'Беларусь'},{'@type':'Country',name:'Россия'}],
        offers:{'@type':'Offer',priceCurrency:'BYN',price:T.p,priceSpecification:{'@type':'PriceSpecification',minPrice:T.p,priceCurrency:'BYN'},url}},
      {'@type':'FAQPage',mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))},
      {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:BASE},{'@type':'ListItem',position:2,name:'Сайты по сферам',item:BASE+'sajt/'},{'@type':'ListItem',position:3,name:n.k,item:url}]}]};
    const others=N.filter(x=>x!==n);
    const html=head(n.title+' | Илья',n.desc,ld)+`
${header(root,[['#demo','Демо'],['#funkcii','Функции'],['#kabinet','Кабинет'],['#cena','Стоимость'],['#voprosy','Вопросы'],['#kontakty','Контакты']])}

<main id="top">
<section class="nh" id="demo"><div class="wrap nh-g">
  <div>
    <h1>${esc(n.h1)}</h1>
    <p class="lead">${esc(n.lead)}</p>
    <p class="np"><b>${price(n.type)}</b><span>${esc(T.t)}</span></p>
    <div class="cta"><a class="btn acc" href="#kontakty">Обсудить сайт${ic('arrow','ico go')}</a><a class="btn line" href="${root}${n.demo}/">Открыть демо</a></div>
  </div>
  <div>
    <a class="nshot" href="${root}${n.demo}/" aria-label="Открыть демо-сайт: ${esc(brand)}"><div class="browser"><div class="bar"><i></i><i></i><i></i><span>${esc(n.host)}</span></div><img src="${root}img/${n.demo}.jpg" alt="Первый экран демо-сайта: ${esc(brand)}" width="1088" height="680" decoding="async" fetchpriority="high"></div></a>
    <p class="ncap"><span>Демо: ${esc(brand)}. Компания вымышлена, функции работают.</span><a class="link" href="${root}${n.demo}/admin/">Кабинет владельца${ic('arrow')}</a></p>
  </div>
</div></section>

<section class="band" id="funkcii" style="padding-top:0"><div class="wrap">
  <div class="sh rv"><h2>Что будет на&nbsp;<em>сайте</em></h2><p class="lead">Функции из демо-сайта ${esc(brand)}. Всё можно открыть и попробовать. Набор подбираю под вашу задачу: лишнее убираю, недостающее добавляю.</p></div>
  <ul class="nf rv">${n.feats.map(([b,s])=>`<li>${ic('check')}<b>${esc(b)}</b><span>${esc(s)}</span></li>`).join('')}</ul>
</div></section>

<section class="band dark" id="kabinet"><div class="wrap">
  <div class="sh rv"><h2>Кабинет <em>владельца</em></h2><p class="lead">Заявки, записи и цены в одном месте: с компьютера и с телефона. В демо всё работает на вымышленных данных, можно нажимать что угодно.</p></div>
  <div class="nk rv">
    <ul>${n.adm.map(a=>`<li>${ic('check')}<span>${esc(a)}</span></li>`).join('')}</ul>
    <div class="nk-a"><a class="btn" href="${root}${n.demo}/admin/">Открыть кабинет владельца${ic('arrow','ico go')}</a><p>Вход в демо: логин admin, пароль demo2026. Состав кабинета подбираю под ваш бизнес, стоимость называю после брифа.</p></div>
  </div>
</div></section>

<section class="band" id="cena"><div class="wrap">
  <div class="sh rv"><h2>Стоимость</h2><p class="lead">Ориентировочная цена. Точная сумма зависит от объёма работ и функций.</p></div>
  <div class="rv">
    <div class="np1"><div><b>${esc(T.t)}</b><span>${esc(T.s)}. Опишите задачу, и я рассчитаю точную стоимость и сроки. Это бесплатно и ни к чему не обязывает.</span></div><em><small>от</small>${nb(T.p)}<small class="cur">BYN</small></em><a class="btn acc" href="#kontakty">Рассчитать стоимость${ic('arrow','ico go')}</a></div>
    ${inclAt(root)}
  </div>
</div></section>

<section class="band" id="etapy" style="padding-top:0"><div class="wrap">
  <div class="sh rv"><h2>Как проходит работа</h2><p class="lead">Четыре этапа с понятным результатом на каждом. Вы согласуете решения до того, как начнётся следующий шаг.</p></div>
  ${steps}
</div></section>

<section class="band" id="voprosy" style="padding-top:0"><div class="wrap faq-g">
  <div class="rv"><h2>Частые вопросы</h2></div>
  <div class="qa rv" style="--d:.1s">
${faq.map(([q,a],i)=>`    <div class="q"${i?'':' data-open'}><button type="button" aria-expanded="${!i}" aria-controls="q${i+1}">${esc(q)}<span class="pm" aria-hidden="true"></span></button><div class="qb" id="q${i+1}"><div><p>${esc(a)}</p></div></div></div>`).join('\n')}
  </div>
</div></section>

<section class="band" id="drugie" style="padding-top:0"><div class="wrap">
  <div class="sh rv"><h2>Сайты для других <em>сфер</em></h2><p class="lead">У каждой сферы своё демо со своими функциями. <a class="link" href="../">Все сферы${ic('arrow')}</a></p></div>
  <nav class="oth rv" aria-label="Другие сферы">${others.map(x=>`<a href="../${x.slug}/">${esc(x.k)}<small>${price(x.type)}</small></a>`).join('')}</nav>
</div></section>

${contacts(`Обсудим сайт для <em>${esc(n.gen)}</em>`,n.wa)}
</main>
${footer(root)}
${JS}
</body>
</html>
`;
    fs.mkdirSync(path.join(out,n.slug),{recursive:true});fs.writeFileSync(path.join(out,n.slug,'index.html'),html);files.push('sajt/'+n.slug+'/')}

  /* общая страница: все сферы по направлениям */
  const hubUrl=BASE+'sajt/';
  const hubLd={'@context':'https://schema.org','@graph':[
    {'@type':'CollectionPage',name:'Сайты для бизнеса по сферам',url:hubUrl,about:'Разработка сайтов для малого бизнеса в Беларуси',
      mainEntity:{'@type':'ItemList',itemListElement:N.map((n,i)=>({'@type':'ListItem',position:i+1,url:BASE+'sajt/'+n.slug+'/',name:n.h1}))}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:BASE},{'@type':'ListItem',position:2,name:'Сайты по сферам',item:hubUrl}]}]};
  const hub=head('Сайты для бизнеса по сферам: салоны, магазины, услуги | Илья','Сайты для салонов, клиник, автосервисов, магазинов, пекарен, юристов и мастерских. У каждой сферы рабочее демо, кабинет владельца и цена. По всей Беларуси.',hubLd)+`
${header('../',GROUPS.map(([t,l])=>['#'+t,l]).concat([['#kontakty','Контакты']]))}

<main id="top">
<section class="nh" style="padding-bottom:clamp(40px,5vw,72px)"><div class="wrap">
  <h1>Сайты для бизнеса <em style="font-style:normal;color:var(--ink-3)">по&nbsp;сферам</em></h1>
  <p class="lead">Выберите свою сферу: на странице функции сайта, рабочее демо, кабинет владельца и цена. Работаю удалённо с бизнесом из любого города Беларуси и России.</p>
</div></section>
<section class="band" style="padding-top:0"><div class="wrap">
${GROUPS.map(([t,l])=>`  <div class="hg rv" id="${t}"><div class="hg-h"><h2>${l}</h2><span>${esc(TYPES[t].t)} ${price(t)}</span></div>
  <div class="hgrid">${N.filter(n=>n.type===t).map(n=>`<a class="hc" href="${n.slug}/"><img src="../img/${n.demo}.jpg" alt="Демо-сайт: ${esc(card[n.demo])}" width="1088" height="680" loading="lazy" decoding="async"><span><b>Сайт для ${esc(n.gen)}</b><small>${esc(n.feats.slice(0,3).map(f=>f[0]).join(' · '))}</small><i>${price(n.type)}</i></span></a>`).join('')}</div></div>`).join('\n')}
</div></section>
${contacts('Обсудим ваш <em>проект</em>','Здравствуйте! Хочу обсудить сайт')}
</main>
${footer('../')}
${JS}
</body>
</html>
`;
  fs.writeFileSync(path.join(out,'index.html'),hub);files.unshift('sajt/');
  /* ссылки на сферы в подвале главной (между метками), чтобы список совпадал с niches.cjs */
  const block=`<!--сферы--><div class="wrap fsf"><b><a href="sajt/" style="color:inherit">Сайты по сферам</a></b><nav aria-label="Сайты по сферам">${N.map(n=>`<a href="sajt/${n.slug}/">${esc(n.k)}</a>`).join('')}</nav></div><!--/сферы-->`;
  const fresh=main.replace(/<!--сферы-->[\s\S]*?<!--\/сферы-->/,()=>block);
  if(fresh===main&&!main.includes(block))throw new Error('glavnaya.html: нет меток <!--сферы--><!--/сферы--> в подвале');
  /* микроразметка главной (между метками <!--ld--> в <head>): Илья, услуга «Разработка сайтов» с прайсом и «Частые вопросы» —
     всё разбирается из самой главной, поэтому цены и ответы в разметке всегда совпадают с видимыми */
  const strip=h=>h.replace(/<\/span><b>/g,' — ').replace(/<\/li>/g,'. ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').replace(/\s+([.,])/g,'$1').trim();
  const pl=[...fresh.match(/<ul class="plist"[\s\S]*?<\/ul>/)[0].matchAll(/<li><b>([^<]+)<\/b><span>([^<]+)<\/span><em><small>от<\/small>([\d\s ]+)<small/g)].map(m=>[m[1],m[2],+m[3].replace(/\D/g,'')]);
  const qa=[...fresh.match(/<div class="qa[^"]*"[^>]*id="qa">[\s\S]*?\n  <\/div>/)[0].matchAll(/<button[^>]*>([^<]+)<span[\s\S]*?<div class="qb"[^>]*><div>([\s\S]*?)<\/div><\/div><\/div>/g)].map(m=>[m[1].trim(),strip(m[2])]);
  if(pl.length!==5||qa.length<3)throw new Error('glavnaya.html: не разобраны прайс ('+pl.length+') или вопросы ('+qa.length+') для микроразметки');
  const me={'@type':'Person','@id':BASE+'#ilya',name:'Илья',jobTitle:'Разработчик сайтов',url:BASE,telephone:'+375257419434',email:'qwaqwawork@gmail.com',
    address:{'@type':'PostalAddress',addressCountry:'BY'},knowsLanguage:'ru',sameAs:['https://t.me/qwaqwatg','https://wa.me/375257419434']};
  const svc={'@type':'Service','@id':BASE+'#service',name:'Разработка сайтов для малого бизнеса',serviceType:'Разработка сайта',provider:{'@id':BASE+'#ilya'},
      areaServed:[{'@type':'Country',name:'Беларусь'},{'@type':'Country',name:'Россия'}],url:BASE+'ceny/',
      hasOfferCatalog:{'@type':'OfferCatalog',name:'Стоимость',itemListElement:pl.map(([n,d,p])=>({'@type':'Offer',name:n,description:d,price:String(p),priceCurrency:'BYN',
        priceSpecification:{'@type':'PriceSpecification',minPrice:String(p),priceCurrency:'BYN'},itemOffered:{'@type':'Service',name:n,description:d}}))}};
  const site={'@type':'WebSite','@id':BASE+'#site',url:BASE,name:'Илья — разработка сайтов',inLanguage:'ru',publisher:{'@id':BASE+'#ilya'}};
  const crumbs=(u,t)=>({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:BASE},{'@type':'ListItem',position:2,name:t,item:BASE+u}]});
  if(fresh!==main)fs.writeFileSync(MASTER,fresh);

  /* Главная разрезана на страницы: исходник один — _seo/glavnaya.html, у секций data-p="<страница>" (без него — главная,
     "*" — на всех страницах). Генератор пишет src/index.html и src/<страница>/index.html; руками их не править. */
  const PG=gen.PAGES;
  const sections=[...fresh.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>\n*/g)].map(m=>({h:m[0],id:(m[0].match(/^<section[^>]*\bid="([^"]+)"/)||[])[1],p:(m[0].match(/^<section[^>]*\bdata-p="([^"]*)"/)||[,''])[1]}));
  const owner={};for(const s of sections)if(s.p!=='*')for(const m of s.h.matchAll(/\bid="([^"]+)"/g))owner[m[1]]=s.p;
  const first={};for(const s of sections)if(s.p!=='*'&&!(s.p in first))first[s.p]=s.id;
  const top=fresh.slice(0,fresh.indexOf('<main id="top">')+'<main id="top">'.length),tail=fresh.slice(fresh.indexOf('</main>'));
  const made=[];
  for(const [p,t] of [['','']].concat(PG.map(x=>[x.p,x.t]))){
    const cfg=PG.find(x=>x.p===p),root=p?'../':'';
    let secs=sections.filter(s=>s.p===p||s.p==='*').map(s=>s.h);
    if(p){secs[0]=secs[0].replace(/^<section class="([^"]*)"([^>]*?) style="padding-top:0"/,'<section class="$1"$2').replace(/^<section class="/,'<section class="pg1 ')
      .replace(/<h2>([\s\S]*?)<\/h2>/,'<h1>$1</h1>')}
    let html=top+'\n'+secs.join('')+tail;
    /* меню: ссылки на страницы, текущая отмечена */
    html=html.replace(/<nav class="menu" aria-label="Разделы">[\s\S]*?<\/nav>/,()=>'<nav class="menu" aria-label="Разделы">'+PG.filter(x=>x.menu).map(x=>`<a href="${root}${x.p}/"${x.p===p?' aria-current="page"':''}>${x.menu}</a>`).join('')+'<a href="#kontakty">Контакты</a></nav>')
      .replace('<a class="logo" href="#top"',`<a class="logo" href="${root||'./'}"`);
    /* превью направлений на главной ведут на вкладку портфолио */
    html=html.replace(/href="#sajty" data-tab="([^"]+)"/g,(m,tab)=>p==='raboty'?m:`href="${root}raboty/#${tab}"`);
    /* якоря на секции других страниц */
    html=html.replace(/href="#([^"]+)"/g,(m,id)=>{if(id.startsWith('i-')||id==='top'||id==='kontakty'||!(id in owner)||owner[id]===p)return m;
      const q=owner[id];return `href="${root}${q?q+'/':''}${first[q]===id?'':'#'+id}"`});
    /* относительные адреса на внутренних страницах — от корня сайта */
    if(p){const b=html.indexOf('<body>');html=html.slice(0,b)+html.slice(b).replace(/(\s(?:href|src))="(?!https?:|#|mailto:|tel:|viber:|data:|\/|javascript:|\.\.\/)([^"]*)"/g,(m,a,u)=>`${a}="${root}${u}"`)}
    /* заголовок, описание и микроразметка страницы */
    if(cfg)html=html.replace(/<title>[^<]*<\/title>/,()=>`<title>${esc(cfg.title)}</title>`).replace(/<meta name="description" content="[^"]*">/,()=>`<meta name="description" content="${esc(cfg.desc)}">`);
    const graph=p===''?[site,me]:p==='ceny'?[svc,crumbs('ceny/',t)]:p==='voprosy'?[{'@type':'FAQPage',mainEntity:qa.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))},crumbs('voprosy/',t)]
      :p==='obo-mne'?[me,crumbs('obo-mne/',t)]:[crumbs(p+'/',t)];
    html=html.replace(/<!--ld-->[\s\S]*?<!--\/ld-->/,()=>`<!--ld--><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script><!--/ld-->`);
    if(/data-p="/.test(html))html=html.replace(/ data-p="[^"]*"/g,'');
    const dir=path.join(SRC,p);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),html);if(p)made.push({rel:p+'/',img:'og'});
  }
  for(const x of PG)if(!made.find(o=>o.rel===x.p+'/'))throw new Error('пустая страница: '+x.p);
  return made.concat(files.map(f=>({rel:f,img:f==='sajt/'?'og':N.find(n=>f==='sajt/'+n.slug+'/').demo})));
}
gen.PAGES=[
  {p:'raboty',menu:'Портфолио',t:'Портфолио',title:'Портфолио: 15 рабочих сайтов для бизнеса | Илья',desc:'Демо-сайты с онлайн-записью, интернет-магазины, лендинги и сайты компаний. Всё работает: запись, корзина, оплата и кабинет владельца.'},
  {p:'ceny',menu:'Цены',t:'Цены',title:'Стоимость сайта: цены от 450 BYN | Илья',desc:'Цены на сайты: визитка от 450 BYN, лендинг от 550, сайт с онлайн-записью от 650, сайт компании от 950, интернет-магазин от 1 250 BYN. Что входит и дополнительные функции.'},
  {p:'obo-mne',menu:'Обо мне',t:'Обо мне и условия',title:'Обо мне и условия работы | Илья',desc:'Работаю один, по всей Беларуси и России. Предоплата 50 %, цена фиксируется после брифа, гарантия месяц. Как проходит работа: бриф, концепция, разработка, запуск.'},
  {p:'voprosy',menu:'Вопросы',t:'Частые вопросы',title:'Частые вопросы о разработке сайта | Илья',desc:'Сколько стоит сайт, куда приходят заявки, что делать без текстов и фото, правки после запуска и оплата.'}];
module.exports=gen;
if(require.main===module)console.log(gen(path.resolve(__dirname,'..')).length+' страниц: главная разрезана и src/sajt');
