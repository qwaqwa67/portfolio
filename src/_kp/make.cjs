// Коммерческое предложение Ильи: node _kp/make.cjs → src/_kp/Илья-сайты-КП.pdf (3 листа A4).
// Тексты и цены должны совпадать с сайтом (_seo/site.cjs): прайс, «Дополнительно», «Входит в любой сайт», этапы, условия.
// Карточки демо берутся из _seo/site.cjs (DEMO, DIRS), скриншоты — src/img/<демо>.jpg (обновляет полная сборка).
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const {chromium}=require('playwright');
const SRC=path.join(__dirname,'..'),OUT=path.join(__dirname,'Илья-сайты-КП.pdf');
const SITE='https://ilyaweb.by/';
const esc=s=>String(s).replace(/&nbsp;/g,'\u00a0').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const S=require('../_seo/site.cjs');
const demos=S.DIRS.flatMap(d=>d.demos.map(id=>{const [sphere,brand,desc,tags,note]=S.DEMO[id];return {id,sphere,brand,desc,tags,price:'от '+S.nb(d.price)+'\u00a0BYN'+(note?', 3D от\u00a0500':'')}}));
const CNT=demos.length;
const GROUPS=[['Онлайн-запись',['salon','dental','fitness','autoservice']],['Интернет-магазины',['flowers','clothes','pets','tiles']],
  ['Лендинги',['ceilings','tutor','photographer']],['Сайты компаний',['house','renovation','bakery','law','furniture']]];
if(GROUPS.flatMap(g=>g[1]).length!==CNT)throw new Error('GROUPS: не все демо из site.cjs');

const PRICES=[['Сайт-визитка','Одна страница с услугами, ценами, контактами и картой','250'],['Лендинг','Продающая страница под одну услугу или акцию','400'],
  ['Сайт с онлайн-записью','Выбор услуги, мастера и удобного времени','500'],['Сайт компании','Несколько страниц: услуги, работы, отзывы и контакты','700'],
  ['Интернет-магазин','Каталог, корзина и оформление заказа','800']];
const EXTRA=[['Онлайн-оплата','bePaid, ЕРИП, рассрочка «Халва»','от 250 BYN'],['Регистрация и личный кабинет','история заказов и записей, бонусы, документы','от 100 BYN'],
  ['Интеграции','CRM, YCLIENTS, 1С, Google Таблицы, рассылки','от 100 BYN'],['Дополнительный язык','английский или белорусский','от 50 BYN'],
  ['Дополнительная страница','услуга, акция, статья или вакансии','от 50 BYN'],['Поддержка','правки, обновления и резервные копии','от 50 BYN / мес'],
  ['3D-сцена','клиент примеряет, собирает или проверяет вашу услугу на экране и сразу видит цену','от 500 BYN']];
const INCL=[['Адаптивная версия','для телефонов, планшетов и компьютеров'],['Приём заявок','в Telegram, WhatsApp, Viber или на почту'],
  ['Тексты по брифу','структура и тексты под ваши услуги'],['Базовое SEO','заголовки, описания, карта сайта, микроразметка, Яндекс Вебмастер и Google'],
  ['Политика и согласие','на обработку персональных данных'],['Карта, кнопки связи, реквизиты','всё, чтобы клиент мог связаться'],
  ['Публикация на домене','с защищённым соединением HTTPS'],['Правки после запуска','неделю бесплатно, ошибки исправляю месяц']];
const STEPS=[['Бриф','Обсуждаем задачи бизнеса, услуги и цены: звонок, мессенджер или почта.'],['Концепция','Готовлю главный экран, чтобы вы оценили стиль и структуру до основной разработки.'],
  ['Разработка','Собираю разделы, подключаю приём заявок в мессенджер или на почту, карту и кнопки связи.'],['Запуск','Публикую сайт на вашем домене, проверяю на устройствах и показываю, как работать с заявками.']];
const TERMS=[['Оплата','50 % предоплата, остальное после запуска, когда сайт работает на вашем домене.'],['Цена','Фиксирую после брифа и называю до начала работы, без доплат по ходу.'],
  ['Правки','Входят в цену: вношу на каждом этапе, пока вы не согласуете результат.'],['Гарантия','Месяц после запуска: ошибки в работе сайта исправляю бесплатно.'],
  ['Поддержка','Неделя бесплатно, дальше от 50 BYN в месяц, по желанию.'],['Сайт ваш','Домен оформляется на вас, все пароли и доступы передаю после запуска.']];
const CONTACTS=[['Портфолио',CNT+' рабочих сайтов →',SITE],['Telegram','@qwaqwatg','https://t.me/qwaqwatg'],['WhatsApp','+375 25 741-94-34','https://wa.me/375257419434'],
  ['Viber','+375 25 741-94-34','viber://chat?number=%2B375257419434'],['Телефон','+375 (25) 741-94-34','tel:+375257419434'],['Почта','qwaqwawork@gmail.com','mailto:qwaqwawork@gmail.com']];

const qr=url=>execFileSync('python3',['-c',`import qrcode,qrcode.image.svg,sys
q=qrcode.QRCode(border=0,box_size=10,error_correction=qrcode.constants.ERROR_CORRECT_M);q.add_data(sys.argv[1]);q.make()
sys.stdout.write(q.make_image(image_factory=qrcode.image.svg.SvgPathImage).to_string().decode())`,url]).toString().replace(/<\?xml[^>]*>/,'');
const img=id=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(SRC,'img',id+'.jpg')).toString('base64');

const contactsHtml=CONTACTS.map(([k,v,u])=>`<a href="${u}"><span>${k}</span><b>${esc(v)}</b></a>`).join('');
const foot=n=>`<div class="pfoot"><span>Илья · разработка сайтов · ${SITE.replace('https://','').replace(/\/$/,'')}</span><span>${n} / 3</span></div>`;
const card=d=>`<a class="dm" href="${SITE}${d.id}/"><img src="${img(d.id)}" alt=""><div class="dm-t"><span class="sp">${esc(d.sphere)}</span><b>${esc(d.brand)}</b><span class="tg">${d.tags.map(esc).join(' · ')}</span><span class="pr">${esc(d.price)}</span></div></a>`;

const html=`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Илья: сайты для малого бизнеса. Коммерческое предложение</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap">
<style>
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font:400 10pt/1.5 "Inter Tight",sans-serif;color:#0d1016;-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
.page{position:relative;width:210mm;height:297mm;padding:12mm 14mm 12mm;background:#f5f4f1;overflow:hidden;page-break-after:always;display:flex;flex-direction:column}
.page:last-child{page-break-after:auto}
.pfoot{position:absolute;left:14mm;right:14mm;bottom:7mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#8a8e95}
h1{font-weight:600;font-size:31pt;line-height:1;letter-spacing:-.045em}
h1 em,h2 em{font-style:normal;color:#8a8e95}
h2{font-weight:600;font-size:18pt;letter-spacing:-.035em;line-height:1.05;margin-bottom:3.5mm}
h3{font-weight:600;font-size:11pt;letter-spacing:-.01em;margin-bottom:3mm}
.lead{font-size:11.5pt;color:#4b5059;line-height:1.55}
.top{display:flex;align-items:center;gap:4mm;margin-bottom:5mm}
.av{width:13mm;height:13mm;border-radius:50%;background:#0d1016;color:#fff;display:grid;place-items:center;font-weight:600;font-size:17pt;letter-spacing:-.04em}
.top .geo{margin-left:auto;font-size:10pt;font-weight:500;color:#4b5059}
.top b{font-size:12pt;display:block}.top small{color:#8a8e95;font-size:9pt}
.top .site{margin-left:auto;text-align:right;font-size:9pt;color:#4b5059}
.hero{display:grid;grid-template-columns:1.35fr 1fr;gap:10mm;align-items:end;margin-bottom:5mm}
.feat{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-bottom:5mm}
.pf{display:grid;grid-template-columns:1fr auto;gap:6mm;align-items:center;background:#24375a;color:#fff;border-radius:4mm;padding:4mm 6mm;margin-bottom:4.5mm}
.pf b{display:block;font-size:15pt;font-weight:600;letter-spacing:-.03em;line-height:1.1;margin-bottom:1.5mm}
.pf p{font-size:9pt;color:#c9d3e6;line-height:1.45;max-width:118mm}
.pf .btn{display:inline-block;margin-top:3mm;background:#fff;color:#0d1016;border-radius:10mm;padding:2mm 5mm;font-size:9.5pt;font-weight:600}
.pf .btn small{font-weight:500;color:#4b5059;margin-left:2mm}
.pf svg{width:24mm;height:24mm;background:#fff;padding:1.6mm;border-radius:2mm;display:block}
.pf .q{text-align:center;font-size:7.5pt;color:#c9d3e6}.pf .q svg{margin-bottom:1.5mm}
.feat div{background:#fff;border-radius:3mm;padding:2.6mm 3mm;box-shadow:0 .3mm 1mm rgba(13,16,22,.06)}
.feat b{display:block;font-size:10pt;margin-bottom:.6mm;letter-spacing:-.01em}.feat span{color:#4b5059;font-size:8.5pt;line-height:1.45;display:block}
.prices{background:#fff;border-radius:4mm;padding:.5mm 6mm;margin-bottom:5mm}
.pr-r{display:grid;grid-template-columns:48mm 1fr auto;gap:0 5mm;align-items:center;padding:1.8mm 0;border-bottom:.2mm solid rgba(13,16,22,.09)}
.pr-r:last-child{border:0}
.pr-r b{font-size:11pt;letter-spacing:-.015em}.pr-r span{color:#4b5059;font-size:8.8pt;line-height:1.35}
.pr-r i{font-style:normal;text-align:right;font-weight:600;font-size:15pt;letter-spacing:-.03em;color:#24375a;white-space:nowrap}
.pr-r i small{font-size:9pt;color:#8a8e95;font-weight:500;letter-spacing:0}
.extra{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm}
.ex{display:grid;grid-template-columns:1fr auto;gap:0 4mm;padding:1.35mm 0;border-top:.2mm solid rgba(13,16,22,.12)}
.ex:last-child:nth-child(odd){grid-column:1/-1}
.ex b{font-size:9.5pt;font-weight:600}.ex span{color:#4b5059;font-size:8.3pt;grid-column:1}.ex i{font-style:normal;grid-row:1/3;grid-column:2;font-weight:600;font-size:9.5pt;white-space:nowrap}
.note{margin-top:auto;padding-top:3mm;font-size:8.5pt;color:#4b5059}
.grp{margin-bottom:2mm}
.grp h3{display:flex;align-items:baseline;gap:3mm;margin-bottom:2mm}
.grp h3 small{font-weight:500;color:#8a8e95;font-size:8.5pt}
.dg{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}
.dg.n5{grid-template-columns:repeat(5,1fr);gap:2.4mm}.dg.n5 .dm-t{padding:1.8mm 2mm 2.2mm}.dg.n5 .dm b{font-size:8.6pt}
.dm{display:block;background:#fff;border-radius:2.6mm;overflow:hidden;box-shadow:0 .3mm 1mm rgba(13,16,22,.07)}
.dm img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;object-position:top;border-bottom:.2mm solid rgba(13,16,22,.08)}
.dm-t{padding:1.8mm 2.6mm 2.2mm;display:grid;gap:.3mm}
.dm .sp{font-size:7.3pt;color:#8a8e95}.dm b{font-size:9pt;letter-spacing:-.01em;line-height:1.25}
.dm .tg{font-size:7.2pt;color:#4b5059;line-height:1.3}.dm .pr{font-size:8pt;font-weight:600;color:#24375a;margin-top:.6mm}
.qrbox{display:grid;grid-template-columns:1fr;gap:2.5mm;align-content:center;justify-items:start;background:#0b0e14;color:#eef0f4;border-radius:2.6mm;padding:4mm}
.qrbox svg{width:20mm;height:20mm;background:#fff;padding:1.6mm;border-radius:1.5mm}
.qrbox b{font-size:10pt;display:block;margin-bottom:1mm}.qrbox span{font-size:8pt;color:#98a0ae;line-height:1.4;display:block}
.incl{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm;margin-bottom:6mm}
.incl div{padding:1.6mm 0 1.6mm 5mm;border-top:.2mm solid rgba(13,16,22,.12);position:relative;font-size:8.8pt;color:#4b5059}
.incl div::before{content:"";position:absolute;left:0;top:3.3mm;width:2mm;height:2mm;border-radius:50%;background:#b39a72}
.incl b{color:#0d1016;font-weight:600}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin-bottom:6mm;border-top:.3mm solid rgba(13,16,22,.16);padding-top:3.5mm}
.steps .n{font-size:7.5pt;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#24375a}
.steps b{display:block;font-size:11pt;margin:1.2mm 0;letter-spacing:-.015em}.steps span{font-size:8.5pt;color:#4b5059;line-height:1.45;display:block}
.terms{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-bottom:6mm}
.terms div{background:#fff;border-radius:2.6mm;padding:3mm;box-shadow:0 .3mm 1mm rgba(13,16,22,.06)}
.terms b{display:block;font-size:9.5pt;margin-bottom:1mm}.terms span{font-size:8.3pt;color:#4b5059;line-height:1.45;display:block}
.cta{margin-top:auto;background:#0b0e14;color:#eef0f4;border-radius:4mm;padding:6mm;display:grid;grid-template-columns:1fr auto;gap:8mm;align-items:center}
.cta h2{color:#fff;margin-bottom:2mm}.cta h2 em{color:#6f7a8c}.cta p{color:#98a0ae;font-size:9.5pt;margin-bottom:4mm}
.cts{display:grid;grid-template-columns:repeat(3,auto);gap:1mm 6mm}
.cts a{display:grid;gap:.3mm;padding:1.6mm 0;border-top:.2mm solid rgba(238,240,244,.12)}
.cts span{font-size:7.5pt;color:#98a0ae}.cts b{font-size:9.5pt;font-weight:500}
.cta .qr{text-align:center;font-size:7.5pt;color:#98a0ae}
.cta .qr svg{width:27mm;height:27mm;background:#fff;padding:2mm;border-radius:2mm;display:block;margin-bottom:2mm}
</style></head><body>

<section class="page">
  <div class="top"><span class="av">И</span><div><b>Илья</b><small>Разработка сайтов для малого бизнеса</small></div><span class="geo">Работаю по всей Беларуси и России</span></div>
  <div class="hero"><h1>Делаю сайты, которые приводят <em>клиентов</em></h1>
    <p class="lead">Интернет-магазины, сайты с онлайн-записью, лендинги и сайты компаний. С рабочими функциями и заявками в удобный вам мессенджер.</p></div>
  <div class="feat">
    <div><b>Заявки в телефон</b><span>Telegram, WhatsApp, Viber или почта</span></div>
    <div><b>Запись и оплата</b><span>Картой, через ЕРИП или в рассрочку</span></div>
    <div><b>Калькуляторы</b><span>Клиент видит цену сразу</span></div>
    <div><b>Кабинет владельца</b><span>Заказы и клиенты в одном месте</span></div>
  </div>
  <a class="pf" href="${SITE}"><div><b>Посмотрите портфолио: ${CNT} рабочих сайтов</b>
    <p>Салоны, клиники, магазины, лендинги и сайты компаний. Это не картинки: на каждом можно записаться, собрать заказ, оплатить тестовой картой и зайти в кабинет владельца.</p>
    <span class="btn">Открыть портфолио →<small>${SITE.replace('https://','').replace(/\/$/,'')}</small></span></div>
    <span class="q">${qr(SITE)}Наведите камеру</span></a>
  <h2>Стоимость</h2>
  <div class="prices">${PRICES.map(([t,d,p])=>`<div class="pr-r"><b>${t}</b><span>${d}</span><i><small>от </small>${p}<small> BYN</small></i></div>`).join('')}</div>
  <h3>Дополнительно</h3>
  <div class="extra">${EXTRA.map(([t,d,p])=>`<div class="ex"><b>${t}</b><span>${d}</span><i>${p}</i></div>`).join('')}</div>
  <p class="note">Точная цена зависит от функций. Опишите задачу, и я рассчитаю стоимость бесплатно и без обязательств. Домен и хостинг — по тарифу регистратора, оформляются на вас.</p>
</section>

<section class="page">
  <h2>Портфолио: ${CNT} рабочих сайтов <em>— откройте и попробуйте</em></h2>
  ${GROUPS.map(([g,ids])=>`<div class="grp"><h3>${g}</h3><div class="dg n${ids.length}">${ids.map(id=>card(demos.find(d=>d.id===id))).join('')}${ids.length===3?`<a class="qrbox" href="${SITE}raboty/">${qr(SITE+'raboty/')}<div><b>Открыть портфолио</b><span>Наведите камеру телефона или нажмите на карточку: запись, корзина, оплата и кабинет работают по-настоящему. Бренды и адреса вымышлены.</span></div></a>`:''}</div></div>`).join('')}
</section>

<section class="page">
  <h2>Входит в любой сайт</h2>
  <div class="incl">${INCL.map(([t,d])=>`<div><b>${t}</b> ${d}</div>`).join('')}</div>
  <h2>Как проходит работа</h2>
  <div class="steps">${STEPS.map(([t,d],i)=>`<div><span class="n">Этап ${i+1}</span><b>${t}</b><span>${d}</span></div>`).join('')}</div>
  <h2>Условия</h2>
  <div class="terms">${TERMS.map(([t,d])=>`<div><b>${t}</b><span>${d}</span></div>`).join('')}</div>
  <div class="cta"><div><h2>Обсудим ваш сайт? <em>Отвечаю сам</em></h2><p>В рабочее время обычно за 5 минут. Работаю один: вы общаетесь напрямую с тем, кто делает сайт.</p>
    <div class="cts">${contactsHtml}</div></div>
    <a class="qr" href="https://t.me/qwaqwatg">${qr('https://t.me/qwaqwatg')}Написать в Telegram</a></div>
</section>
</body></html>`;

(async()=>{
  fs.writeFileSync(path.join(__dirname,'kp.html'),html);
  const b=await chromium.launch(),p=await b.newPage();
  await p.goto('file://'+path.join(__dirname,'kp.html'),{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);
  const over=await p.$$eval('.page',ps=>ps.map((pg,i)=>pg.scrollHeight>pg.clientHeight+1?i+1:0).filter(Boolean));
  const ov=await p.$$eval(".page",ps=>ps.map(pg=>pg.scrollHeight-pg.clientHeight));console.log("переполнение px",ov);if(over.length)console.warn('ВНИМАНИЕ: не помещается лист',over.join(', '));
  await p.pdf({path:OUT,format:'A4',printBackground:true,preferCSSPageSize:true});
  if(process.argv.includes('--png'))for(const [i,el] of (await p.$$('.page')).entries())await el.screenshot({path:path.join(__dirname,`p${i+1}.png`)});
  await b.close();fs.unlinkSync(path.join(__dirname,'kp.html'));
  console.log('готово:',OUT,(fs.statSync(OUT).size/1024|0)+' КБ');
})();
