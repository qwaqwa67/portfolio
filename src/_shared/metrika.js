/* Яндекс Метрика портфолио (счётчик 115173793, аккаунт Ильи) и согласие на cookie.
   Сборка вставляет этот файл в <head> каждой страницы: главная, 404, страницы по сферам, демо и их внутренние страницы.
   Метрика грузится только после «Принять» (выбор в localStorage kit-cookie: '1' согласие, '0' отказ; общий для всего сайта).
   Под автотестами и при сборке (navigator.webdriver) ни плашки, ни Метрики нет.
   Цели (JavaScript-события, их нужно один раз завести в интерфейсе Метрики): contact_tg, contact_wa, contact_viber,
   contact_tel, contact_mail (только контакты Ильи), want (кнопка «Хочу такой сайт» в плашке демо), demo_open (переход в демо
   с главной или со страницы по сфере), admin_open (кабинет владельца), test_zayavka (тестовая заявка на главной), quiz_done (калькулятор стоимости дошёл до цены).
   У целей параметр demo — с какого демо (или «главная», «сферы»). Переходы внутри демо (History API) — отдельные просмотры. */
(function(){
  var ID=115173793,K='kit-cookie',W=window,D=document,on=false;
  if(navigator.webdriver)return;
  var get=function(){try{return localStorage.getItem(K)}catch(e){return null}};
  var set=function(v){try{localStorage.setItem(K,v)}catch(e){}};
  /* где мы: слаг демо из адреса /<демо>/… (раньше /portfolio/<демо>/…) */
  var where=function(){var a=location.pathname.split('/').filter(Boolean),i=a.indexOf('portfolio'),s=a[i<0?0:i+1]||'';
    return !s||/\.html$/.test(s)||/^(raboty|ceny|kalkulyator|obo-mne|voprosy|zapis|magaziny|lendingi|kompanii)$/.test(s)?'главная':s==='sajt'?'сферы':s};
  var start=function(){if(on)return;on=true;
    W.ym=W.ym||function(){(W.ym.a=W.ym.a||[]).push(arguments)};W.ym.l=1*new Date();
    var s=D.createElement('script');s.async=1;s.src='https://mc.yandex.ru/metrika/tag.js?id='+ID;(D.head||D.documentElement).appendChild(s);
    W.ym(ID,'init',{ssr:true,webvisor:true,clickmap:true,accurateTrackBounce:true,trackLinks:true,params:{demo:where()}})};
  W.pfMetrika={start:start,id:ID};
  /* цели */
  var goal=function(g){if(on)W.ym(ID,'reachGoal',g,{demo:where()})};
  W.pfMetrika.goal=goal;
  D.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('a,button'):null;if(!t)return;
    var h=t.getAttribute('href')||'';
    if(/t\.me\/qwaqwatg/.test(h))goal('contact_tg');
    else if(/wa\.me\/375257419434/.test(h))goal('contact_wa');
    else if(/^viber:.*375257419434/.test(h))goal('contact_viber');
    else if(/^tel:\+?375257419434/.test(h.replace(/[\s()-]/g,'')))goal('contact_tel');
    else if(/^mailto:qwaqwawork@/.test(h))goal('contact_mail');
    else if(t.classList.contains('kit-bar-cta'))goal('want');
    else if(t.id==='ib-go')goal('test_zayavka');
    else if(t.classList.contains('kit-bar-adm')||/(#|\/)admin\/?$/.test(h))goal('admin_open');
    else if(where()==='главная'||where()==='сферы'){var m=h.match(/(?:^|\/)(salon|dental|fitness|autoservice|flowers|clothes|pets|tiles|ceilings|tutor|photographer|house|renovation|bakery|law|furniture)\/(index\.html)?$/);
      if(m&&on)W.ym(ID,'reachGoal','demo_open',{demo:m[1]})}},true);
  /* просмотры при переходах внутри демо */
  var last=location.href;
  D.addEventListener('kit:page',function(){if(!on||location.href===last)return;var ref=last;last=location.href;
    W.ym(ID,'hit',last,{title:D.title,referer:ref})});
  /* согласие */
  var v=get();if(v==='1'){start();return}if(v==='0')return;
  var css='.pf-ck{position:fixed;left:16px;bottom:16px;z-index:140;max-width:400px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:14px 14px 14px 16px;border-radius:14px;background:#11141b;color:#d7dbe3;font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 18px 40px -16px rgba(0,0,0,.55);animation:pf-ck .3s cubic-bezier(.2,.7,.2,1)}'
   +'.pf-ck p{margin:0;flex:1 1 220px}.pf-ck a{color:#fff}.pf-ck div{display:flex;gap:8px;flex:none}'
   +'.pf-ck button{border:0;border-radius:10px;padding:9px 14px;font:600 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;background:#fff;color:#11141b}'
   +'.pf-ck button+button{background:transparent;color:#d7dbe3;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}'
   +'.pf-ck.out{opacity:0;transform:translateY(8px);transition:opacity .25s,transform .25s}'
   +'@keyframes pf-ck{from{opacity:0;transform:translateY(10px)}}'
   +'@media(max-width:560px){.pf-ck{left:10px;right:10px;bottom:10px;max-width:none}.pf-ck div{width:100%}.pf-ck button{flex:1}}'
   +'@media print{.pf-ck{display:none}}';
  var show=function(){if(D.querySelector('.pf-ck'))return;var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
    var c=D.createElement('div');c.className='pf-ck';c.setAttribute('role','region');c.setAttribute('aria-label','Cookie');
    c.innerHTML='<p>Сайт использует cookie и Яндекс Метрику, чтобы считать посещения. <a href="https://yandex.ru/legal/metrica_termsofuse/" target="_blank" rel="noopener">Подробнее</a></p><div><button type="button">Принять</button><button type="button">Отказаться</button></div>';
    var b=c.querySelectorAll('button'),close=function(x){set(x);c.classList.add('out');setTimeout(function(){c.remove()},300);if(x==='1')start()};
    b[0].addEventListener('click',function(){close('1')});b[1].addEventListener('click',function(){close('0')});
    D.body.appendChild(c)};
  var go=function(){setTimeout(show,1200)};
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',go);else go();
})();
