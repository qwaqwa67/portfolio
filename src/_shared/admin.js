/* Кабинет владельца демо-сайта: /<демо>/admin/. Грузится site.js только на этой странице (сборка кладёт файл в assets/).
   Данные берутся из самого демо (мастера, услуги, товары, занятость окон), поэтому занятые на сайте окна совпадают с записями
   в кабинете. Записи, заказы, заявки и регистрации, сделанные на сайте в этом браузере, приходят сюда через localStorage
   (kit-adm-in-<демо>, пишет site.js). Состояние кабинета — kit-adm-<демо>. Вход: admin / demo2026. */
(()=>{
const kit=window.kit;if(!kit||kit.admin)return;
const S=window.SITE||{},SLUG=kit.slug,TYPE=S.type||'company',NAME=S.name||document.title;
const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
/* данные демо: window.ADM (геттеры в конце скрипта демо), запасной путь — глобальные имена */
const gv=n=>{const A=window.ADM;try{if(A&&n in A){const v=A[n];if(v!==undefined)return v}}catch(e){}try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const DAY=864e5,MIN=6e4;
const day0=(t=Date.now())=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const addD=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d};
const num=v=>{const m=String(v??'').replace(/\s/g,'').replace(',','.').match(/\d+(\.\d+)?/);return m?+m[0]:0};
const nf=n=>Math.round(n).toLocaleString('ru-RU');
const money=n=>(Math.round(n*100)/100).toLocaleString('ru-RU',{minimumFractionDigits:Number.isInteger(Math.round(n*100)/100)?0:2,maximumFractionDigits:2})+' р.';
const ru=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;return n>10&&n<20?c:m>1&&m<5?b:m===1?a:c};
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONS=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const MONN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const WD=['вс','пн','вт','ср','чт','пт','сб'],WDF=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const hm=t=>{const d=new Date(t);return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')};
const dlab=t=>{const d=day0(t),z=day0();if(d===z)return'сегодня';if(d===addD(z,1))return'завтра';if(d===addD(z,-1))return'вчера';const x=new Date(t);return x.getDate()+' '+MON[x.getMonth()]};
const dfull=t=>{const x=new Date(t);return WDF[x.getDay()]+', '+x.getDate()+' '+MON[x.getMonth()]};
const ago=t=>{const s=(Date.now()-t)/MIN;if(s<1)return'только что';if(s<60)return Math.round(s)+' мин назад';if(s<60*24&&day0(t)===day0())return'сегодня в '+hm(t);return dlab(t)+(day0(t)>=addD(day0(),-1)?' в '+hm(t):'')};
const toMin=s=>{const [h,m]=String(s).split(':').map(Number);return h*60+(m||0)};
const hhmm=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
const dur=m=>m<60?m+' мин':Math.floor(m/60)+' ч'+(m%60?' '+m%60+' мин':'');
const telH=p=>{const d=String(p||'').replace(/\D/g,'').replace(/^375/,'');return d.length===9?`+375 (${d.slice(0,2)}) ${d.slice(2,5)}-${d.slice(5,7)}-${d.slice(7)}`:String(p||'')};
const telD=p=>'+375'+String(p||'').replace(/\D/g,'').replace(/^375/,'');
/* детерминированные случайные числа: одинаковые данные при каждом открытии */
const hs=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const rng=seed=>{let a=hs(seed);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const I={
  home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  inbox:'<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6Z"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bag:'<path d="M5 8h14l-1 12H6Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  box:'<path d="m3 7 9-4 9 4-9 4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  board:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
  money:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  out:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
  site:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>',
  ph:'<path d="M5 3h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 5.9 5.9l1.5-2.3L20 14.5V18a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  wa:'<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1Z"/><path d="M9 9.5c.3 2 2.3 4.2 4.6 4.8l1.2-1.2 1.8.8c-.2 1.3-1.3 2-2.5 1.8-3.3-.6-5.7-3.1-6.2-6.2-.2-1.2.5-2.3 1.8-2.5l.8 1.8Z"/>',
  vb:'<path d="M12 2.5c5.4 0 8.5 2.6 8.5 8 0 5.6-3.1 8-8.5 8l-3.5-.3L5 21v-3.4C3.6 16.3 3.5 14 3.5 10.5c0-5.4 3.1-8 8.5-8Z"/>',
  tg:'<path d="M21 4 3 11l6 2.3M21 4l-3 16-9-6.7M21 4 9 13.3V19l3.2-3.2"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  down:'<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
  left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m14 6 4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  truck:'<path d="M2 6h12v10H2zM14 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  file:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12h18"/>',
  cake:'<path d="M4 21h16v-8H4zM4 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5M12 13V9"/><path d="M12 6.5c-.8-.8-.8-1.8 0-3 .8 1.2.8 2.2 0 3Z"/>',
  hammer:'<path d="m14 6 4 4M3 21l9-9M13.5 3.5l7 7-3 3-7-7Z"/>',
  camera:'<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>',
  grad:'<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
  repeat:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  car:'<path d="M3 16v-4l2.5-5h13l2.5 5v4zM3 16v3h3v-3M18 16v3h3v-3M3 12h18"/><circle cx="7" cy="14" r="1"/><circle cx="17" cy="14" r="1"/>',
  pin:'<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  check:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>'};
const ic=(k,c='')=>`<svg class="ai ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]||''}</svg>`;

/* ===== 1. Люди и источники для демо-данных ===== */
const FN=['Анна','Мария','Ольга','Татьяна','Екатерина','Наталья','Юлия','Ирина','Светлана','Алина','Дарья','Виктория','Елена','Кристина','Полина','Вероника','Анастасия','Марина','Людмила','Алеся','Яна','Валерия','Софья','Евгения'];
const FS=['Ковальчук','Новик','Жук','Лапицкая','Мельник','Сидоревич','Козлова','Шевчук','Бондарь','Ярош','Кравченко','Гурская','Дубовик','Лис','Король','Савицкая','Климович','Тарасевич','Пашкевич','Войтович','Рябцева','Шуба','Бобровская','Мисюк','Гринь','Станкевич','Литвинова','Карпович','Зайцева','Юхневич'];
const MN=['Андрей','Сергей','Дмитрий','Павел','Алексей','Игорь','Максим','Артём','Николай','Владимир','Евгений','Денис','Олег','Илья','Кирилл','Виталий','Роман','Антон'];
const MS=['Ковалёв','Мисюк','Гринь','Тарасевич','Пашкевич','Жданович','Войтович','Рябцев','Шуба','Климович','Бобров','Станкевич','Карпович','Литвин','Новицкий','Зайцев','Юхневич','Савицкий','Козлов','Мельник'];
const SRC=[['Яндекс',30],['Google',16],['Instagram',17],['Яндекс Карты',13],['По рекомендации',11],['Повторный визит',9],['Telegram',4]];
const srcPick=r=>{let x=r()*100;for(const [n,w] of SRC){x-=w;if(x<=0)return n}return SRC[0][0]};
const OPS=['29','33','44','25'];

/* ===== 2. Хранилище ===== */
const KEY='kit-adm-'+SLUG,KIN='kit-adm-in-'+SLUG,KAUTH='kit-adm-auth-'+SLUG,VER=4;
const TF=['t','due','till','last','created','next','done','paidT','from','to','date','dl','dday','start','photo'];
let st=null,C=null;
const save=()=>ls.set(KEY,st);
const uid=p=>(p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* сдвиг демо-данных: если кабинет открыли через несколько дней, история «переезжает» на сегодня */
const shiftAll=delta=>{const walk=o=>{if(Array.isArray(o)){o.forEach(walk);return}if(!o||typeof o!=='object')return;
  if(o.s===1)for(const k of TF)if(typeof o[k]==='number'&&o[k]>1e12)o[k]=addD(o[k],delta);
  for(const k in o)if(o[k]&&typeof o[k]==='object')walk(o[k])};walk(st)};
const mkClients=()=>{const r=rng(SLUG+'cl'),L=[],seen=new Set();const n=C.clients||64;
  while(L.length<n){const f=r()<(C.female??.7);const fn=pick(r,f?FN:MN),sn=pick(r,f?FS:MS);const name=fn+' '+(f?sn:sn.replace(/ая$/,'ий'));if(seen.has(name))continue;seen.add(name);
    const ph='375'+pick(r,OPS)+String(Math.floor(1e6+r()*8999999)).slice(0,7);
    L.push({id:'c'+L.length,name,phone:ph,email:r()<.45?translit(fn).toLowerCase()+'.'+translit(sn).toLowerCase().slice(0,6)+'@'+pick(r,['gmail.com','mail.ru','yandex.by','tut.by']):'',
      created:addD(day0(),-Math.floor(r()*420)-2),src:srcPick(r),tags:r()<.12?['VIP']:[],note:'',s:1,bd:r()<.6?[Math.floor(1+r()*28),Math.floor(r()*12)]:null})}
  return L};
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const translit=s=>String(s).toLowerCase().split('').map(c=>TR[c]??c).join('');
const seed=()=>{st={v:VER,day:day0(),seeded:Date.now(),clients:[],leads:[],book:[],orders:[],deals:[],reviews:[],ov:{},cat:{},promo:[],x:{},log:[],imp:[],
  set:{notif:{tg:true,wa:true,vb:false,mail:true,sms:false},tgName:'@'+(C.tgOwner||'owner_'+SLUG),mail:C.mail||('owner@'+SLUG+'.demo'),staff:null}};
  st.clients=mkClients();const r=rng(SLUG+'seed');
  seedLeads(r);seedReviews(r);
  if(C.seed)C.seed(r,st);
  st.log=[{t:Date.now()-36*MIN,txt:'Вход в кабинет с нового устройства',s:1}];save()};
const LEADT={booking:[['Обратный звонок','Перезвоните, хочу уточнить цену'],['Вопрос с сайта','Есть ли свободное время в выходные?'],['Обратный звонок','Хочу подарочный сертификат'],['Вопрос с сайта','Можно ли прийти с ребёнком?']],
  shop:[['Обратный звонок','Помогите выбрать, не знаю размер'],['Вопрос с сайта','Когда будет поступление?'],['Обратный звонок','Хочу оформить заказ по телефону'],['Вопрос с сайта','Можно ли оплатить при получении?']],
  landing:[['Заявка на расчёт','Посчитайте, пожалуйста, стоимость'],['Обратный звонок','Перезвоните после 18:00'],['Вопрос с сайта','Работаете ли по выходным?']],
  company:[['Обратный звонок','Хочу обсудить заказ'],['Вопрос с сайта','Сколько по времени займёт?'],['Заявка с сайта','Нужна консультация']]};
const LEADS={salon:[['Обратный звонок','Перезвоните, хочу уточнить цену окрашивания'],['Вопрос с сайта','Есть ли свободное время в субботу утром?'],['Обратный звонок','Хочу подарочный сертификат'],['Вопрос с сайта','Делаете ли укладку на выпускной?']],
  flowers:[['Обратный звонок','Нужен букет на завтра к 9 утра'],['Вопрос с сайта','Можно ли доставить анонимно?'],['Обратный звонок','Хочу собрать букет из пионов'],['Вопрос с сайта','Доставляете ли в Боровляны?']],
  clothes:[['Обратный звонок','Помогите выбрать размер худи'],['Вопрос с сайта','Когда будет поступление чиносов?'],['Обратный звонок','Хочу оформить заказ по телефону'],['Вопрос с сайта','Можно примерить при курьере?']],
  pets:[['Обратный звонок','Помогите подобрать корм для стерилизованной кошки'],['Вопрос с сайта','Когда будет «Мурлыка Деликат» 6 кг?'],['Обратный звонок','Хочу оформить подписку по телефону'],['Вопрос с сайта','Можно оплатить при получении?']],
  tiles:[['Обратный звонок','Помогите посчитать плитку на ванную'],['Вопрос с сайта','Есть ли «Дуб натуральный» на складе в Гродно?'],['Обратный звонок','Хочу забронировать плитку по телефону'],['Вопрос с сайта','Привезёте образцы на объект?']],
  ceilings:[['Заявка на расчёт','Посчитайте потолок в двух комнатах'],['Обратный звонок','Перезвоните после 18:00'],['Вопрос с сайта','Делаете ли парящий потолок с подсветкой?']],
  tutor:[['Заявка с сайта','Хочу на пробное по математике, 11 класс'],['Обратный звонок','Перезвоните после 18:00'],['Вопрос с сайта','Есть ли группа по биологии в субботу?']],
  photographer:[['Заявка с сайта','Свадьба в августе, свободна ли дата?'],['Обратный звонок','Хочу обсудить пакет «Весь день»'],['Вопрос с сайта','Снимаете ли за городом?']],
  renovation:[['Обратный звонок','Хочу обсудить ремонт кухни'],['Вопрос с сайта','Сколько по времени займёт санузел?'],['Заявка с сайта','Нужен выезд на замер в новостройку']],
  bakery:[['Обратный звонок','Нужен торт на 3 кг к субботе'],['Вопрос с сайта','Есть ли выпечка без сахара?'],['Заявка с сайта','Хотим кофе-брейк на 20 человек']],
  law:[['Обратный звонок','Нужна консультация по разделу квартиры'],['Вопрос с сайта','Сколько стоит составить иск?'],['Заявка с сайта','Не вернули долг по расписке']],
  furniture:[['Обратный звонок','Хочу обсудить шкаф-купе в нишу'],['Вопрос с сайта','Сколько по времени делаете кухню?'],['Заявка с сайта','Нужен замер в Борисове']],
  dental:[['Обратный звонок','Перезвоните, хочу уточнить цену имплантации'],['Вопрос с сайта','Принимаете ли детей с 5 лет?'],['Обратный звонок','Болит зуб, можно сегодня?'],['Вопрос с сайта','Можно ли оплатить в рассрочку?']],
  fitness:[['Обратный звонок','Хочу пробное занятие'],['Вопрос с сайта','Есть ли душ и полотенца?'],['Обратный звонок','Можно заморозить абонемент на 2 недели?'],['Вопрос с сайта','С какого возраста на растяжку?']],
  autoservice:[['Обратный звонок','Стучит подвеска спереди, когда можно приехать?'],['Вопрос с сайта','Есть ли запчасти на Octavia A7?'],['Обратный звонок','Сколько стоит замена ГРМ на Polo?'],['Вопрос с сайта','Можно оставить машину на ночь?']]};
const seedLeads=r=>{const T=(C.leadT||[]).concat(LEADS[SLUG]||LEADT[TYPE]||LEADT.company);const n=C.nLeads||14;
  for(let i=0;i<n;i++){const age=i<3?r()*0.25:r()*20;const t=wt(Date.now()-age*DAY-r()*3*3600e3);const c=pick(r,st.clients);const [title,msg]=pick(r,T);
    const stt=age<.4?'new':age<2?pick(r,['new','work','work']):pick(r,['done','done','done','work','lost']);
    st.leads.push({id:'l'+i,t,cl:c.id,name:c.name,phone:c.phone,title,msg,src:srcPick(r),st:stt,note:'',s:1})}
  st.leads.sort((a,b)=>b.t-a.t)};
const seedReviews=r=>{const T=C.rev||[];T.forEach((x,i)=>{const c=st.clients[(i*7+3)%st.clients.length];
  st.reviews.push({id:'r'+i,t:Date.now()-(i<2?r()*1.5:2+i*3+r()*4)*DAY,name:c.name.split(' ')[0]+' '+c.name.split(' ')[1][0]+'.',stars:x[1],text:x[0],st:i<2?'new':x[1]>=4?'pub':pick(r,['pub','hide']),reply:i>3&&x[1]>=4?pick(r,['Спасибо, ждём вас снова!','Спасибо за тёплые слова, передадим команде.','Рады, что понравилось!']):'',where:pick(r,['На сайте','Яндекс Карты','Google']),s:1})})};
const cli=id=>st.clients.find(c=>c.id===id);
const cliByPhone=ph=>{const d=String(ph||'').replace(/\D/g,'').replace(/^375/,'');return d.length===9?st.clients.find(c=>c.phone.slice(3)===d):null};
const ensureCli=(name,phone,email,src)=>{let c=cliByPhone(phone)||(email&&st.clients.find(x=>x.email&&x.email===email));
  if(!c){c={id:uid('c'),name:name||'Без имени',phone:String(phone||'').replace(/\D/g,'').replace(/^(?!375)/,'375'),email:email||'',created:Date.now(),src:src||'Сайт',tags:['Новый'],note:''};if(!phone)c.phone='';st.clients.unshift(c)}
  else if(name&&c.name==='Без имени')c.name=name;return c};
const logA=txt=>{st.log.unshift({t:Date.now(),txt});st.log.length=Math.min(st.log.length,60)};
/* записи с сайта (site.js → kit-adm-in-<демо>) */
const importInbox=()=>{const L=ls.get(KIN,[]);if(!L.length)return 0;let n=0;
  for(const x of L){if(st.imp.includes(x.id))continue;st.imp.push(x.id);n++;const c=(x.phone||x.email)?ensureCli(x.name,x.phone,x.email,'Сайт'):null;
    if(c&&!c.tags.includes('С сайта'))c.tags.push('С сайта');
    if(x.kind==='book'&&C.fromBook){C.fromBook(x,c);continue}
    if(x.kind==='order'&&C.fromOrder){C.fromOrder(x,c);continue}
    if(x.kind==='lead'&&C.fromLead&&C.fromLead(x,c)){continue}
    if(x.kind==='reg'){st.leads.unshift({id:uid('l'),t:x.t,cl:c&&c.id,name:x.name,phone:x.phone,email:x.email,title:'Регистрация на сайте',msg:'Клиент создал личный кабинет',src:'Сайт',st:'done',site:1,note:''});continue}
    st.leads.unshift({id:uid('l'),t:x.t,cl:c&&c.id,name:x.name||'Без имени',phone:x.phone,email:x.email,title:x.title||'Заявка с сайта',msg:x.msg||'',rows:x.rows||[],src:'Сайт',st:'new',site:1,note:''})}
  st.imp=st.imp.slice(-400);ls.set(KIN,[]);if(n)logA('С сайта пришло: '+n+' '+ru(n,'запись','записи','записей'));save();return n};
const load=()=>{st=ls.get(KEY,null);if(!st||st.v!==VER)seed();else{const d=Math.round((day0()-st.day)/DAY);if(d){shiftAll(d);st.day=day0();save()}}
  st.ov=st.ov||{};st.x=st.x||{};importInbox()};

/* ===== 3. Интерфейс: мелкие компоненты ===== */
const badge=(t,k='')=>`<span class="ab ab-${k}">${esc(t)}</span>`;
const kpi=(L)=>`<div class="ak">${L.map(([l,v,s,k])=>`<div class="ak-i${k?' ak-'+k:''}"><small>${esc(l)}</small><b>${v}</b>${s?`<span>${s}</span>`:''}</div>`).join('')}</div>`;
const card=(t,body,act='',cls='')=>`<section class="ac ${cls}">${t?`<header class="ac-h"><h3>${t}</h3>${act}</header>`:''}${body}</section>`;
const empty=(t,s='')=>`<div class="ae">${ic('spark')}<b>${esc(t)}</b>${s?`<span>${esc(s)}</span>`:''}</div>`;
const seg=(name,opts,val,lab='')=>`<div class="as" role="radiogroup"${lab?` aria-label="${esc(lab)}"`:''} data-seg="${name}">${opts.map(([k,t,n])=>`<button type="button" role="radio" aria-checked="${String(k)===String(val)}" data-v="${esc(k)}">${esc(t)}${n!=null?`<i>${n}</i>`:''}</button>`).join('')}</div>`;
const bars=(vals,labels,o={})=>{const mx0=Math.max(1,...vals),step=niceStep(mx0/3.2),mx=Math.ceil(mx0/step)*step||1,lines=[];for(let v=0;v<=mx+1e-9;v+=step)lines.push(v);const fmt=o.fmt||(v=>nf(v)),sh=o.short||nf,n=vals.length;
  return `<div class="ach" role="img" aria-label="${esc(o.aria||'График')}"><div class="ach-y" aria-hidden="true">${lines.map(v=>`<span style="bottom:${(v/mx*100).toFixed(2)}%">${esc(sh(v))}</span>`).join('')}</div><div class="ach-p">${lines.map(v=>`<i class="ach-g" style="bottom:${(v/mx*100).toFixed(2)}%"></i>`).join('')}<div class="ach-bs">${vals.map((v,i)=>`<div class="ach-c${i===n-1?' ach-now':''}" title="${esc(labels[i])}: ${esc(fmt(v))}"><i style="height:${(v/mx*100).toFixed(2)}%"></i><b>${esc(labels[i])}: ${esc(fmt(v))}</b></div>`).join('')}</div></div><div class="ach-x" aria-hidden="true">${labels.map((l,i)=>`<span>${n<=16||i%2===0?esc(o.lab?o.lab(l,i):l):''}</span>`).join('')}</div></div>`};
const niceStep=v=>{const p=Math.pow(10,Math.floor(Math.log10(Math.max(v,1)))),n=v/p;return(n<=1?1:n<=2?2:n<=5?5:10)*p};
const hbar=(L,fmt=nf)=>{const mx=Math.max(1,...L.map(x=>x[1]));return `<ul class="ahb">${L.map(([t,v,s])=>`<li><span>${esc(t)}</span><b>${esc(fmt(v))}</b><i style="width:${(v/mx*100).toFixed(1)}%"></i>${s?`<small>${esc(s)}</small>`:''}</li>`).join('')}</ul>`};
const tbl=(cols,rows,o={})=>rows.length?`<div class="at-w"><table class="at${o.cls?' '+o.cls:''}"><thead><tr>${cols.map(c=>`<th${c[2]?` class="${c[2]}"`:''}>${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr${r.attr?' '+r.attr:''}>${cols.map((c,i)=>`<td data-l="${esc(c[0])}"${c[2]?` class="${c[2]}"`:''}><div class="at-c">${r[i]??''}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>`:empty(o.empty||'Пока пусто',o.emptyS||'');
const field=(n,l,v='',t='text',a='')=>`<label class="af"><span>${esc(l)}</span>${t==='textarea'?`<textarea name="${n}" rows="3" ${a}>${esc(v)}</textarea>`:`<input name="${n}" type="${t}" value="${esc(v)}" ${a}>`}</label>`;
const sel=(n,l,opts,v,a='')=>`<label class="af"><span>${esc(l)}</span><select name="${n}" ${a}>${opts.map(o=>{const [k,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}"${String(k)===String(v)?' selected':''}>${esc(t)}</option>`}).join('')}</select></label>`;
const contactBtns=(ph,name='')=>{if(!ph)return'';const d=telD(ph).slice(1),m=encodeURIComponent('Здравствуйте'+(name?', '+name.split(' ')[0]:'')+'! Это '+NAME.replace(/[«»]/g,'')+'.');
  return `<div class="acb"><a href="tel:${telD(ph)}">${ic('ph')}Позвонить</a><a href="https://wa.me/${d}?text=${m}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><a href="viber://chat?number=%2B${d}">${ic('vb')}Viber</a></div>`};
/* боковая панель (на телефоне — шторка снизу) на основе kit.modal: фокус, Esc и затемнение уже есть */
const drawer=(title,html,mount)=>{const m=kit.modal(`<div class="ad"><header class="ad-h"><h3>${title}</h3></header><div class="ad-b">${html}</div></div>`,'kit-adm-dr '+thm());mount&&mount($('.ad',m),m);return m};
const dialog=(title,html,mount)=>{const m=kit.modal(`<div class="ad ad-dlg"><header class="ad-h"><h3>${title}</h3></header><div class="ad-b">${html}</div></div>`,'kit-adm-dlg '+thm());mount&&mount($('.ad',m),m);setTimeout(()=>{const f=$('.ad-b input:not([type=hidden]),.ad-b select,.ad-b textarea',m);f&&f.focus({preventScroll:true})},80);return m};
const ask=(title,text,yes='Да',no='Отмена')=>new Promise(res=>{let v=false;const m=dialog(title,`<p class="ad-p">${esc(text)}</p><div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>${esc(no)}</button><button type="button" class="abt abt-d" data-yes>${esc(yes)}</button></div>`,b=>{$('[data-yes]',b).onclick=()=>{v=true;m.close()}});m.addEventListener('kit:close',()=>res(v))});
const thm=()=>'adm-'+SLUG;
const fdata=f=>Object.fromEntries(new FormData(f).entries());
const csv=(name,head,rows)=>{const q=v=>{v=String(v??'');return/[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const t='﻿'+[head,...rows].map(r=>r.map(q).join(';')).join('\r\n');const a=D.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=name+'-'+new Date().toISOString().slice(0,10)+'.csv';D.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);kit.toast('Файл готов',a.download+' — откроется в Excel')};

/* ===== 4. Оболочка: вход, меню, маршруты внутри кабинета (?v=раздел) ===== */
let root=null,cur='dash',V={};
const authed=()=>!!ls.get(KAUTH,null);
const go=(v,q={})=>kit.go('admin',Object.assign({v},q));
const OWN=()=>C.owner||['Владелец',''];
const loginView=()=>{root.innerHTML=`<div class="al ${thm()}"><div class="al-c"><div class="al-br"><span class="al-mk">${esc(NAME.replace(/[«»]/g,'').trim()[0]||'А')}</span><div><b>${esc(NAME)}</b><small>Кабинет владельца</small></div></div>
<h1>Вход для владельца</h1><p class="al-s">Заявки, записи, заказы, клиенты и цены сайта в одном месте. Работает с компьютера и телефона.</p>
<form class="al-f" novalidate>${field('login','Логин','','text','autocomplete="username" required autocapitalize="off" spellcheck="false"')}${field('pass','Пароль','','password','autocomplete="current-password" required')}
<p class="al-err" role="alert" hidden></p><button class="abt" type="submit">${ic('lock')}Войти</button></form>
<div class="al-demo"><div><b>Демо-доступ</b><span>Логин <code>admin</code>, пароль <code>demo2026</code></span></div><button type="button" class="abt abt-2" data-fill>Войти как владелец</button></div>
<p class="al-n">Это демо: данные вымышленные и хранятся только в этом браузере. Запишитесь или оформите заказ на <a href="#" data-kit-go="home">сайте</a> — заявка появится здесь.</p></div></div>`;
  const f=$('.al-f',root),er=$('.al-err',root);
  f.addEventListener('submit',e=>{e.preventDefault();const {login,pass}=fdata(f);if(login.trim().toLowerCase()==='admin'&&pass==='demo2026'){ls.set(KAUTH,{t:Date.now()});kit.toast('Вы вошли','Кабинет владельца: '+NAME);draw()}else{er.hidden=false;er.textContent=!login.trim()||!pass?'Введите логин и пароль':'Неверный логин или пароль. В демо: admin / demo2026';(f.elements[login.trim()?'pass':'login']).focus()}});
  $('[data-fill]',root).onclick=()=>{f.elements.login.value='admin';f.elements.pass.value='demo2026';f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{cancelable:true}))};
  setTimeout(()=>{const i=f.elements.login;i&&innerWidth>700&&i.focus({preventScroll:true})},60)};
const navCount=k=>{const v=V[k];if(!v||!v.count)return 0;try{return v.count()}catch(e){return 0}};
const shell=()=>{const own=OWN();const L=C.nav.filter(k=>V[k]);const grp=[];let g=null;
  for(const k of L){const t=V[k].grp||'';g=grp.find(x=>x.t===t);if(!g){g={t,k:[]};grp.push(g)}g.k.push(k)} /* одна группа — один заголовок, даже если разделы идут не подряд */
  root.innerHTML=`<div class="adm ${thm()}" data-side="${C.side||'dark'}"><aside class="adm-s" id="adm-s" aria-label="Разделы кабинета"><div class="adm-br"><span class="adm-mk">${esc(NAME.replace(/[«»]/g,'').trim()[0]||'А')}</span><div><b>${esc(NAME)}</b><small>Кабинет владельца</small></div></div>
<nav class="adm-n">${grp.map(g=>`${g.t?`<p>${esc(g.t)}</p>`:''}${g.k.map(k=>`<a href="${esc(kit.href?kit.href('admin',{v:k}):'#')}" data-v="${k}">${ic(V[k].ic)}<span>${esc(V[k].t)}</span><i class="adm-c" data-c="${k}"></i></a>`).join('')}`).join('')}</nav>
<div class="adm-u"><span class="adm-av">${esc(own[0].split(' ').map(x=>x[0]).join('').slice(0,2))}</span><div><b>${esc(own[0])}</b><small>${esc(own[1]||'Владелец')}</small></div><button type="button" class="adm-out" aria-label="Выйти из кабинета" title="Выйти">${ic('out')}</button></div>
<a class="adm-site" href="${esc(kit.href?kit.href('home'):'#')}" data-kit-go="home">${ic('site')}Открыть сайт</a></aside><div class="adm-sh" hidden></div>
<div class="adm-m"><header class="adm-top"><button type="button" class="adm-bg" aria-label="Меню кабинета" aria-controls="adm-s" aria-expanded="false">${ic('menu')}</button><h1 id="adm-h"></h1>
<div class="adm-q"><label>${ic('search')}<input type="search" placeholder="${esc(C.qph||'Поиск: клиент, телефон, номер')}" aria-label="Поиск по кабинету" autocomplete="off"></label><div class="adm-qr" hidden></div></div>
<button type="button" class="adm-bell" aria-label="Новые события" aria-expanded="false">${ic('bell')}<i hidden></i></button><div class="adm-bp" hidden></div></header>
<div class="adm-v" id="adm-v"></div></div></div>`;
  const s=$('.adm-s',root),sh=$('.adm-sh',root),bg=$('.adm-bg',root);
  const side=o=>{s.classList.toggle('on',o);sh.hidden=!o;bg.setAttribute('aria-expanded',String(o));D.body.classList.toggle('adm-lock',o)};
  bg.onclick=()=>side(!s.classList.contains('on'));sh.onclick=()=>side(false);
  $('.adm-n',root).addEventListener('click',e=>{const a=e.target.closest('a[data-v]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();side(false);go(a.dataset.v)});
  $('.adm-site',root).addEventListener('click',()=>side(false));
  $('.adm-out',root).onclick=()=>{ls.del(KAUTH);kit.toast('Вы вышли из кабинета');draw()};
  search();bell()};
const counts=()=>{for(const n of $$('.adm-c',root)){const c=navCount(n.dataset.c);n.textContent=c||'';n.hidden=!c}
  const b=$('.adm-bell i',root);if(b){const n=bellItems().length;b.textContent=n>9?'9+':n;b.hidden=!n}};
const bellItems=()=>{const L=[];st.leads.filter(l=>l.st==='new').forEach(l=>L.push([l.t,`${l.site?'С сайта: ':''}${l.title}`,l.name,()=>openLead(l)]));
  (C.bell?C.bell():[]).forEach(x=>L.push(x));st.reviews.filter(r=>r.st==='new').forEach(r=>L.push([r.t,'Новый отзыв, '+r.stars+' ★',r.name,()=>go('reviews')]));
  return L.sort((a,b)=>b[0]-a[0]).slice(0,12)};
const bell=()=>{const b=$('.adm-bell',root),p=$('.adm-bp',root);
  const close=()=>{p.hidden=true;b.setAttribute('aria-expanded','false')};
  b.onclick=e=>{e.stopPropagation();if(!p.hidden){close();return}const L=bellItems();
    p.innerHTML=`<p class="adm-bh">Новые события</p>${L.length?L.map((x,i)=>`<button type="button" data-i="${i}"><b>${esc(x[1])}</b><span>${esc(x[2]||'')} · ${esc(ago(x[0]))}</span></button>`).join(''):`<p class="adm-b0">Новых событий нет</p>`}`;
    p.hidden=false;b.setAttribute('aria-expanded','true');$$('button',p).forEach(x=>x.onclick=()=>{close();L[+x.dataset.i][3]()})};
  D.addEventListener('pointerdown',e=>{if(!p.hidden&&!p.contains(e.target)&&!b.contains(e.target))close()});
  D.addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden){close();b.focus()}})};
const search=()=>{const i=$('.adm-q input',root),r=$('.adm-qr',root);let L=[];
  const run=()=>{const q=i.value.trim().toLowerCase(),qd=q.replace(/\D/g,'');if(q.length<2){r.hidden=true;return}
    L=[];for(const c of st.clients){if(c.name.toLowerCase().includes(q)||(qd.length>=3&&c.phone.includes(qd))||(c.email&&c.email.includes(q)))L.push(['Клиент',c.name,telH(c.phone),()=>openClient(c)]);if(L.length>6)break}
    (C.find?C.find(q,qd):[]).forEach(x=>L.length<12&&L.push(x));
    st.leads.filter(l=>(l.name||'').toLowerCase().includes(q)||(l.title||'').toLowerCase().includes(q)).slice(0,3).forEach(l=>L.push(['Заявка',l.title,l.name+' · '+ago(l.t),()=>openLead(l)]));
    r.innerHTML=L.length?L.map((x,k)=>`<button type="button" data-k="${k}"><small>${esc(x[0])}</small><b>${esc(x[1])}</b><span>${esc(x[2]||'')}</span></button>`).join(''):`<p>Ничего не нашлось</p>`;r.hidden=false;
    $$('button',r).forEach(b=>b.onclick=()=>{r.hidden=true;i.value='';L[+b.dataset.k][3]()})};
  i.addEventListener('input',run);i.addEventListener('focus',run);
  i.addEventListener('keydown',e=>{if(e.key==='Escape'){i.value='';r.hidden=true}if(e.key==='Enter'){const b=$('button',r);b&&b.click()}});
  D.addEventListener('pointerdown',e=>{if(!r.hidden&&!r.contains(e.target)&&e.target!==i)r.hidden=true})};
const render=(v,q={})=>{if(!V[v]||!C.nav.includes(v))v=C.nav[0];cur=v;const el=$('#adm-v',root);
  $$('.adm-n a',root).forEach(a=>a.dataset.v===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('#adm-h',root).textContent=V[v].t;D.title=V[v].t+' — кабинет владельца — '+NAME;
  el.innerHTML='';el.className='adm-v av-'+v;try{V[v].draw(el,q)}catch(e){el.innerHTML=empty('Не получилось открыть раздел','Обновите страницу');setTimeout(()=>{throw e})}
  counts();el.scrollTop=0};
const draw=(q)=>{if(!root)return;q=q||(kit.page&&kit.page().q)||{};if(!authed()){loginView();D.title='Вход в кабинет владельца — '+NAME;return}
  load();shell();render(q.v||'dash',q)};
const refresh=()=>{save();render(cur,{})};

/* ===== 5. Общие разделы ===== */
const LST={new:['Новая','new'],work:['В работе','work'],done:['Закрыта','done'],lost:['Отказ','lost']};
const openLead=l=>{const c=l.cl&&cli(l.cl);const m=drawer(esc(l.title),`<div class="ad-meta">${badge(LST[l.st][0],LST[l.st][1])}${l.site?badge('С сайта','site'):''}<span>${esc(dlab(l.t))}, ${hm(l.t)} · ${esc(l.src||'')}</span></div>
<div class="ad-cl"><b>${esc(l.name||'Без имени')}</b>${l.phone?`<a href="tel:${telD(l.phone)}">${telH(l.phone)}</a>`:''}${l.email?`<a href="mailto:${esc(l.email)}">${esc(l.email)}</a>`:''}</div>
${contactBtns(l.phone,l.name)}${l.msg?`<p class="ad-msg">${esc(l.msg)}</p>`:''}${(l.rows||[]).length?`<dl class="ad-dl">${l.rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}
<form class="ad-f">${sel('st','Статус',Object.entries(LST).map(([k,v])=>[k,v[0]]),l.st)}${field('note','Заметка',l.note,'textarea','placeholder="Например: перезвонить в пятницу"')}
<div class="ad-a">${c?`<button type="button" class="abt abt-2" data-cl>Карточка клиента</button>`:''}${C.leadAct?`<button type="button" class="abt abt-2" data-act>${esc(C.leadAct[0])}</button>`:''}<button class="abt" type="submit">Сохранить</button></div></form>`,(b,m)=>{
  $('form',b).addEventListener('submit',e=>{e.preventDefault();const d=fdata(e.target);if(d.st!==l.st)logA(`Заявка «${l.title}» от ${l.name}: ${LST[d.st][0].toLowerCase()}`);l.st=d.st;l.note=d.note;save();m.close();kit.toast('Заявка сохранена');render(cur)});
  const cb=$('[data-cl]',b);cb&&(cb.onclick=()=>{m.close();setTimeout(()=>openClient(c),280)});
  const ab=$('[data-act]',b);ab&&(ab.onclick=()=>{m.close();if(l.st==='new')l.st='work';save();setTimeout(()=>C.leadAct[1](l,c),280)})});
  if(l.st==='new'){l.st='work';l.seen=1;save();counts()}return m};
V.inbox={t:'Заявки',ic:'inbox',grp:'Работа',count:()=>st.leads.filter(l=>l.st==='new').length,draw(el,q){let f=q.f||'all',s='';
  const paint=()=>{const qq=s.toLowerCase();const L=st.leads.filter(l=>(f==='all'||l.st===f||(f==='site'&&l.site))&&(!qq||(l.name+' '+l.title+' '+(l.msg||'')+' '+(l.phone||'')).toLowerCase().includes(qq)));
    $('.ail',el).innerHTML=L.length?L.map(l=>`<button type="button" class="ail-i${l.st==='new'?' is-new':''}" data-id="${l.id}"><span class="ail-t"><b>${esc(l.title)}</b>${l.site?badge('С сайта','site'):''}</span><span class="ail-n">${esc(l.name||'Без имени')}${l.phone?' · '+telH(l.phone):''}</span>${l.msg?`<span class="ail-m">${esc(l.msg)}</span>`:''}<span class="ail-r">${badge(LST[l.st][0],LST[l.st][1])}<small>${esc(ago(l.t))}</small></span></button>`).join(''):empty('Заявок нет','Попробуйте другой фильтр');
    $$('.ail-i',el).forEach(b=>b.onclick=()=>{const l=st.leads.find(x=>x.id===b.dataset.id);openLead(l).addEventListener('kit:close',()=>paint())})};
  const n=k=>st.leads.filter(l=>k==='all'||l.st===k||(k==='site'&&l.site)).length;
  el.innerHTML=`<div class="atb">${seg('f',[['all','Все',n('all')],['new','Новые',n('new')],['work','В работе',n('work')],['done','Закрытые',n('done')],['lost','Отказ',n('lost')],['site','С сайта',n('site')]],f,'Фильтр заявок')}<label class="aq">${ic('search')}<input type="search" placeholder="Имя, телефон, текст" aria-label="Поиск заявок"></label><button type="button" class="abt abt-2" data-csv>${ic('down')}CSV</button></div>
<p class="ahint">${ic('spark')}Заявки с форм сайта, обратные звонки и вопросы. Новые приходят в Telegram и на почту — каналы в «Настройках».</p><div class="ail"></div>`;
  $('[data-seg=f]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=b.dataset.v;$$('[data-seg=f] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
  $('.aq input',el).addEventListener('input',e=>{s=e.target.value;paint()});
  $('[data-csv]',el).onclick=()=>csv('zayavki',['Дата','Заявка','Имя','Телефон','Сообщение','Источник','Статус','Заметка'],st.leads.map(l=>[new Date(l.t).toLocaleString('ru-RU'),l.title,l.name,telH(l.phone),l.msg,l.src,LST[l.st][0],l.note]));
  paint()}};
/* клиенты */
const cstat=c=>C.cstat?C.cstat(c):{n:0,sum:0,last:0};
const openClient=c=>{const s=cstat(c),hist=C.history?C.history(c):[];
  const m=drawer(esc(c.name),`<div class="ad-meta">${c.tags.map(t=>badge(t,t==='VIP'?'vip':t==='С сайта'?'site':'')).join('')}<span>Клиент с ${new Date(c.created).toLocaleDateString('ru-RU')} · ${esc(c.src)}</span></div>
<div class="ad-cl">${c.phone?`<a href="tel:${telD(c.phone)}">${telH(c.phone)}</a>`:''}${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:''}${c.bd?`<span>День рождения: ${c.bd[0]} ${MON[c.bd[1]]}</span>`:''}</div>${contactBtns(c.phone,c.name)}
${kpi([[C.cunit||'Визитов',nf(s.n)],['Сумма',money(s.sum)],['Последний',s.last?dlab(s.last):'—']])}
<h4 class="ad-h4">История</h4>${hist.length?`<ul class="ahi">${hist.slice(0,12).map(h=>`<li><b>${esc(h[1])}</b><span>${esc(dlab(h[0]))}${h[2]?' · '+esc(h[2]):''}</span>${h[3]?`<em>${h[3]}</em>`:''}</li>`).join('')}</ul>`:`<p class="ad-p">Пока ничего</p>`}
<form class="ad-f"><label class="ack"><input type="checkbox" name="vip"${c.tags.includes('VIP')?' checked':''}><span>Постоянный клиент (VIP): скидка и приоритет записи</span></label>${field('note','Заметка о клиенте',c.note,'textarea','placeholder="Аллергия, предпочтения, как обращаться"')}<div class="ad-a"><button class="abt" type="submit">Сохранить</button></div></form>`,(b,m)=>{
  $('form',b).addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target);c.note=d.get('note');c.tags=c.tags.filter(t=>t!=='VIP');if(d.get('vip'))c.tags.unshift('VIP');save();m.close();kit.toast('Клиент сохранён');if(cur==='clients')render('clients')})});return m};
V.clients={t:'Клиенты',ic:'users',grp:'Клиенты',draw(el){let s='',f='all',srt='last';
  const rows=()=>{const q=s.toLowerCase(),qd=q.replace(/\D/g,'');return st.clients.map(c=>[c,cstat(c)]).filter(([c,x])=>(!q||c.name.toLowerCase().includes(q)||(qd.length>=3&&c.phone.includes(qd)))&&(f==='all'||(f==='vip'&&c.tags.includes('VIP'))||(f==='new'&&Date.now()-c.created<30*DAY)||(f==='sleep'&&x.n&&Date.now()-x.last>60*DAY)||(f==='site'&&c.tags.includes('С сайта'))))
    .sort((a,b)=>srt==='sum'?b[1].sum-a[1].sum:srt==='name'?a[0].name.localeCompare(b[0].name,'ru'):(b[1].last||b[0].created)-(a[1].last||a[0].created))};
  const paint=()=>{const R=rows();$('.acl',el).innerHTML=tbl([['Клиент'],['Телефон','','nw'],[C.cunit||'Визитов','','r'],['Сумма','','r nw'],['Последний раз','','nw']],R.slice(0,120).map(([c,x])=>Object.assign([`<button type="button" class="alink" data-id="${c.id}">${esc(c.name)}</button>${c.tags.map(t=>badge(t,t==='VIP'?'vip':t==='С сайта'?'site':'')).join('')}`,`<a href="tel:${telD(c.phone)}" class="nw">${telH(c.phone)}</a>`,nf(x.n),x.sum?money(x.sum):'—',x.last?esc(dlab(x.last)):'—'],{})),{empty:'Никого не нашлось'});
    $('.acl-n',el).textContent=R.length+' '+ru(R.length,'клиент','клиента','клиентов');
    $$('[data-id]',el).forEach(b=>b.onclick=()=>openClient(st.clients.find(c=>c.id===b.dataset.id)))};
  const all=st.clients.length,vip=st.clients.filter(c=>c.tags.includes('VIP')).length,nw=st.clients.filter(c=>Date.now()-c.created<30*DAY).length;
  el.innerHTML=`${kpi([['Всего в базе',nf(all)],['Новых за 30 дней',nf(nw)],['Постоянных (VIP)',nf(vip)],['С сайта',nf(st.clients.filter(c=>c.tags.includes('С сайта')).length)]])}
<div class="atb">${seg('f',[['all','Все'],['new','Новые'],['vip','VIP'],['sleep','Давно не были'],['site','С сайта']],f,'Фильтр клиентов')}<label class="aq">${ic('search')}<input type="search" placeholder="Имя или телефон" aria-label="Поиск клиентов"></label>
<label class="asel"><span class="vh">Сортировка</span><select aria-label="Сортировка"><option value="last">Сначала недавние</option><option value="sum">По сумме</option><option value="name">По имени</option></select></label><button type="button" class="abt abt-2" data-add>${ic('plus')}Клиент</button><button type="button" class="abt abt-2" data-csv>${ic('down')}CSV</button></div>
<p class="acl-n ahint"></p><div class="acl"></div>`;
  $('[data-seg=f]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=b.dataset.v;$$('[data-seg=f] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
  $('.aq input',el).addEventListener('input',e=>{s=e.target.value;paint()});$('.asel select',el).onchange=e=>{srt=e.target.value;paint()};
  $('[data-add]',el).onclick=()=>newClient(()=>render('clients'));
  $('[data-csv]',el).onclick=()=>csv('klienty',['Имя','Телефон','E-mail','Источник','Метки',C.cunit||'Визитов','Сумма, р.','Последний раз','Заметка'],st.clients.map(c=>{const x=cstat(c);return [c.name,telH(c.phone),c.email,c.src,c.tags.join(', '),x.n,x.sum,x.last?new Date(x.last).toLocaleDateString('ru-RU'):'',c.note]}));
  paint()}};
const newClient=done=>{const m=dialog('Новый клиент',`<form class="ad-f" novalidate>${field('name','Имя и фамилия','','text','required autocomplete="off"')}${field('phone','Телефон','','tel','required autocomplete="off"')}${field('email','E-mail (необязательно)','','email','autocomplete="off"')}${sel('src','Откуда узнал',SRC.map(s=>s[0]).concat(['Звонок','Пришёл сам']),'Звонок')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Добавить</button></div></form>`,b=>{
  const f=$('form',b);f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);if(cliByPhone(d.phone)){kit.toast('Такой клиент уже есть',cliByPhone(d.phone).name);return}
    const c=ensureCli(d.name.trim(),d.phone,d.email.trim(),d.src);c.tags=c.tags.filter(t=>t!=='Новый');save();m.close();kit.toast('Клиент добавлен',c.name);logA('Добавлен клиент: '+c.name);done&&done(c)})});};
/* отзывы */
const RST={new:['На проверке','new'],pub:['Опубликован','done'],hide:['Скрыт','lost']};
V.reviews={t:'Отзывы',ic:'star',grp:'Клиенты',count:()=>st.reviews.filter(r=>r.st==='new').length,draw(el){let f='all';
  const paint=()=>{const L=st.reviews.filter(r=>f==='all'||r.st===f).sort((a,b)=>b.t-a.t);
    $('.arv',el).innerHTML=L.length?L.map(r=>`<article class="arv-i" data-id="${r.id}"><header><b>${esc(r.name)}</b><span class="arv-s" aria-label="Оценка ${r.stars} из 5">${'★'.repeat(r.stars)}<i>${'★'.repeat(5-r.stars)}</i></span>${badge(RST[r.st][0],RST[r.st][1])}<small>${esc(r.where)} · ${esc(dlab(r.t))}</small></header><p>${esc(r.text)}</p>${r.reply?`<blockquote><b>Ваш ответ:</b> ${esc(r.reply)}</blockquote>`:''}
<div class="arv-a">${r.st!=='pub'?`<button type="button" class="abt abt-s" data-a="pub">${ic('ok')}Опубликовать</button>`:''}${r.st!=='hide'?`<button type="button" class="abt abt-2 abt-s" data-a="hide">Скрыть</button>`:''}<button type="button" class="abt abt-2 abt-s" data-a="rep">${ic('edit')}${r.reply?'Изменить ответ':'Ответить'}</button></div></article>`).join(''):empty('Отзывов нет');
    $$('.arv-i',el).forEach(a=>a.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const r=st.reviews.find(x=>x.id===a.dataset.id);
      if(b.dataset.a==='rep'){const m=dialog('Ответ на отзыв',`<p class="ad-p">${esc(r.name)}: «${esc(r.text)}»</p><form class="ad-f">${field('reply','Ответ от имени компании',r.reply,'textarea','required')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Сохранить ответ</button></div></form>`,bx=>{$('form',bx).addEventListener('submit',ev=>{ev.preventDefault();r.reply=fdata(ev.target).reply.trim();if(r.st==='new')r.st='pub';save();m.close();kit.toast('Ответ сохранён',r.where==='На сайте'?'Опубликован под отзывом':'Отправлен в '+r.where);paint();counts()})});return}
      r.st=b.dataset.a;save();kit.toast(r.st==='pub'?'Отзыв опубликован':'Отзыв скрыт');paint();counts()}))};
  const avg=st.reviews.length?st.reviews.reduce((s,r)=>s+r.stars,0)/st.reviews.length:0;
  el.innerHTML=`${kpi([['Средняя оценка',avg.toFixed(1).replace('.',','),'из 5'],['Всего отзывов',nf(st.reviews.length)],['Ждут проверки',nf(st.reviews.filter(r=>r.st==='new').length),'',st.reviews.some(r=>r.st==='new')?'warn':''],['С ответом',nf(st.reviews.filter(r=>r.reply).length)]])}
<div class="atb">${seg('f',[['all','Все'],['new','На проверке'],['pub','Опубликованы'],['hide','Скрытые']],f,'Фильтр отзывов')}</div><p class="ahint">${ic('spark')}Отзыв с сайта появляется на странице только после вашей проверки. Отзывы с Яндекс Карт и Google собраны здесь же.</p><div class="arv"></div>`;
  $('[data-seg=f]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=b.dataset.v;$$('[data-seg=f] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});paint()}};
/* аналитика: посещаемость и источники — демо-цифры как из Яндекс Метрики; воронка и топ — из данных кабинета */
const visits=t=>{const base=C.traffic||({booking:120,shop:380,landing:70,company:95}[TYPE]),w=new Date(t).getDay();const r=rng(SLUG+'v'+day0(t))();return Math.round(base*(w===0?.72:w===6?.86:w===1?1.12:1)*(.82+r*.36))};
V.stats={t:'Аналитика',ic:'chart',grp:'Компания',draw(el,q){let p=+(q.p||30);
  const paint=()=>{const z=day0(),days=Array.from({length:p},(_,i)=>addD(z,i-p+1));const vs=days.map(visits),tot=vs.reduce((a,b)=>a+b,0);
    const prev=Array.from({length:p},(_,i)=>visits(addD(z,i-2*p+1))).reduce((a,b)=>a+b,0);const dl=Math.round((tot/prev-1)*100);
    const fn=C.funnel||['Посетители','Смотрели цены','Начали заявку','Оставили заявку'];const rate=[1,.46,.11,.047];const fv=fn.map((n,i)=>Math.round(tot*rate[i]));
    const sr=SRC.map(([n,w])=>[n,Math.round(tot*w/100)]);const top=C.top?C.top(p):[];
    $('.ast',el).innerHTML=`${kpi([['Посетители',nf(tot),(dl>=0?'+':'')+dl+'% к прошлому периоду',dl>=0?'up':'down'],['Заявок и '+(C.unitMany||'записей'),nf(fv[3]),'конверсия '+(fv[3]/tot*100).toFixed(1).replace('.',',')+'%'],['С телефона',Math.round(64+rng(SLUG+p)()*8)+'%','остальные с компьютера'],['Время на сайте','2 мин '+(20+Math.round(rng(SLUG+'t'+p)()*30))+' с']])}
<div class="agr">${card('Посетители по дням',bars(vs,days.map(d=>{const x=new Date(d);return p>31?x.getDate()+'.'+String(x.getMonth()+1).padStart(2,'0'):String(x.getDate())}),{aria:'Посетители по дням',lab:(l,i)=>p>31?(i%7===0?l:''):l}),'','ac-w')}
${card('Источники',hbar(sr,v=>nf(v)+' · '+Math.round(v/tot*100)+'%'))}
${card('Воронка',`<ol class="afn">${fv.map((v,i)=>`<li style="--w:${Math.max(18,v/fv[0]*100)}%"><span>${esc(fn[i])}</span><b>${nf(v)}</b>${i?`<small>${(v/fv[i-1]*100).toFixed(0)}% от предыдущего шага</small>`:''}</li>`).join('')}</ol>`)}
${top.length?card(C.topT||'Популярное',hbar(top,v=>nf(v)+' '+(C.topU||'шт.'))):''}</div><p class="ahint">${ic('spark')}Посещаемость и источники приходят из Яндекс Метрики, остальное считается по заявкам и ${esc(C.unitMany||'записям')} в кабинете.</p>`};
  el.innerHTML=`<div class="atb">${seg('p',[['7','7 дней'],['30','30 дней'],['90','90 дней']],p,'Период')}</div><div class="ast"></div>`;
  $('[data-seg=p]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;p=+b.dataset.v;$$('[data-seg=p] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});paint()}};
/* настройки */
const staff=()=>st.set.staff||(st.set.staff=(C.staff||[]).map(([n,r,a],i)=>({id:'s'+i,n,r,a:a||'Видит свои записи'})).concat([{id:'own',n:OWN()[0],r:OWN()[1]||'Владелец',a:'Полный доступ',own:1}]));
V.settings={t:'Настройки',ic:'gear',grp:'Компания',draw(el,q){let tab=q.tab||'co';const F=S.foot||{};
  const T={co:'Компания',nt:'Уведомления',st:'Сотрудники',in:'Оплата и сервисы',dt:'Данные'};
  const paint=()=>{const b=$('.aset',el);const co=Object.assign({name:NAME,addr:F.addr||'',tel:F.tel?telH(F.tel):'',mail:F.mail||'',hours:F.hours||''},st.set.co||{});
    if(tab==='co')b.innerHTML=card('Данные на сайте',`<form class="ad-f ad-2" data-f="co">${field('name','Название',co.name,'text','required')}${field('tel','Телефон',co.tel,'tel')}${field('addr','Адрес',co.addr)}${field('mail','Почта',co.mail,'email')}${field('hours','Часы работы',co.hours)}<div class="ad-a"><button class="abt" type="submit">Сохранить</button></div></form><p class="ahint">${ic('spark')}Адрес, телефон и часы показываются в шапке, подвале и на странице контактов. В демо изменения хранятся только в кабинете.</p>`)+
      card('Реквизиты',`<dl class="ad-dl"><dt>Организация</dt><dd>${esc(kit.LG[0])}</dd><dt>УНП</dt><dd>${esc(kit.LG[1])}</dd><dt>Юридический адрес</dt><dd>${esc(kit.LG[2])}</dd></dl>`);
    if(tab==='nt'){const n=st.set.notif;const CH=[['tg','Telegram','tg',st.set.tgName,'Мгновенно, с кнопками «Позвонить» и «Открыть в кабинете»'],['wa','WhatsApp','wa',telH(F.tel||''),'Сообщение на рабочий номер'],['vb','Viber','vb',telH(F.tel||''),'Сообщение на рабочий номер'],['mail','Почта','mail',st.set.mail,'Письмо с полными данными заявки'],['sms','SMS','ph',telH(F.tel||''),'Только текст, 0,05 р. за сообщение']];
      b.innerHTML=card('Куда приходят заявки',`<ul class="ant">${CH.map(([k,t,i,to,s])=>`<li><span class="ant-i ant-${k}">${ic(i)}</span><div><b>${t}</b><small>${esc(to)} · ${esc(s)}</small></div><label class="asw"><input type="checkbox" data-ch="${k}"${n[k]?' checked':''}><i></i><span class="vh">${t}</span></label></li>`).join('')}</ul><div class="ad-a"><button type="button" class="abt" data-test>${ic('bell')}Отправить тестовую заявку</button></div>`)+
      card('Клиентам',`<ul class="ant">${(C.notifC||[['Подтверждение записи','Сразу после записи'],['Напоминание','За сутки и за 2 часа'],['Просьба оставить отзыв','Через 3 часа после визита']]).map(([t,s],i)=>`<li><div><b>${esc(t)}</b><small>${esc(s)}</small></div><label class="asw"><input type="checkbox" data-cn="${i}"${(st.set.cn||{})[i]===false?'':' checked'}><i></i><span class="vh">${esc(t)}</span></label></li>`).join('')}</ul>`)}
    if(tab==='st'){const L=staff();b.innerHTML=card('Сотрудники и доступ',tbl([['Сотрудник'],['Роль'],['Доступ'],['','','r']],L.map(s=>[`<b>${esc(s.n)}</b>`,esc(s.r),esc(s.a),s.own?'<small class="mut">это вы</small>':`<button type="button" class="abt abt-2 abt-s" data-del="${s.id}">${ic('trash')}<span class="vh">Убрать</span></button>`])),`<button type="button" class="abt abt-2 abt-s" data-addst>${ic('plus')}Сотрудник</button>`)+`<p class="ahint">${ic('spark')}У каждого свой вход. ${esc(C.staffNote||'Администратор видит все записи и клиентов, мастер — только своё расписание и не видит выручку.')}</p>`}
    if(tab==='in'){const L=(C.integ||[]).concat([['bePaid','Оплата картой на сайте: Visa, Mastercard, Белкарт','on'],['ЕРИП','Счёт в ЕРИП после заказа или записи','on'],['Яндекс Метрика','Счётчик 9'+String(hs(SLUG)).slice(0,7)+', цели на кнопки и формы','on'],['Яндекс Бизнес','Карточка на картах и отзывы','on'],['Google Аналитика','Можно подключить','off']]);
      b.innerHTML=card('Подключённые сервисы',`<ul class="ant">${L.map(([t,s,o])=>`<li><div><b>${esc(t)}</b><small>${esc(s)}</small></div>${o==='on'?badge('Подключено','done'):`<button type="button" class="abt abt-2 abt-s" data-con="${esc(t)}">Подключить</button>`}</li>`).join('')}</ul>`)}
    if(tab==='dt')b.innerHTML=card('Выгрузка в Excel',`<div class="ad-a ad-l">${(C.exports||[]).map(([t],i)=>`<button type="button" class="abt abt-2" data-ex="${i}">${ic('down')}${esc(t)}</button>`).join('')}<button type="button" class="abt abt-2" data-ex="c">${ic('down')}Клиенты</button><button type="button" class="abt abt-2" data-ex="l">${ic('down')}Заявки</button></div><p class="ahint">${ic('spark')}Файлы CSV открываются в Excel и Google Таблицах.</p>`)+
      card('Демо-данные',`<p class="ad-p">Сбросить кабинет к исходным демо-данным: записи, заказы и заявки, сделанные на сайте, тоже удалятся. Может пригодиться, чтобы показать кабинет заново.</p><div class="ad-a ad-l"><button type="button" class="abt abt-d" data-reset>${ic('repeat')}Сбросить демо-данные</button></div>`)+
      card('Журнал действий',st.log.length?`<ul class="ahi">${st.log.slice(0,15).map(x=>`<li><b>${esc(x.txt)}</b><span>${esc(ago(x.t))}</span></li>`).join('')}</ul>`:'<p class="ad-p">Пока пусто</p>');
    wire()};
  const wire=()=>{const b=$('.aset',el);const f=$('[data-f=co]',b);f&&f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;st.set.co=fdata(f);logA('Изменены данные компании');save();kit.toast('Сохранено','Данные компании обновлены')});
    $$('[data-ch]',b).forEach(i=>i.onchange=()=>{st.set.notif[i.dataset.ch]=i.checked;save();kit.toast(i.checked?'Канал включён':'Канал выключен')});
    $$('[data-cn]',b).forEach(i=>i.onchange=()=>{st.set.cn=st.set.cn||{};st.set.cn[i.dataset.cn]=i.checked;save()});
    const t=$('[data-test]',b);t&&(t.onclick=()=>{const on=Object.keys(st.set.notif).filter(k=>st.set.notif[k]);if(!on.length){kit.toast('Все каналы выключены','Включите хотя бы один');return}
      const n={tg:'Telegram',wa:'WhatsApp',vb:'Viber',mail:'почту',sms:'SMS'};phonePush();kit.toast('Тестовая заявка отправлена','В '+on.map(k=>n[k]).join(', '))});
    $$('[data-del]',b).forEach(x=>x.onclick=async()=>{const s=staff().find(z=>z.id===x.dataset.del);if(await ask('Убрать сотрудника?',s.n+' больше не сможет войти в кабинет.','Убрать')){st.set.staff=staff().filter(z=>z!==s);logA('Убран сотрудник: '+s.n);save();paint()}});
    const ad=$('[data-addst]',b);ad&&(ad.onclick=()=>{const m=dialog('Новый сотрудник',`<form class="ad-f" novalidate>${field('n','Имя','','text','required')}${field('ph','Телефон для входа','','tel','required')}${sel('r','Роль',C.roles||['Администратор','Мастер','Бухгалтер'],(C.roles||['Администратор'])[0])}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Пригласить</button></div></form>`,bx=>{const ff=$('form',bx);ff.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(ff))return;const d=fdata(ff);staff().splice(-1,0,{id:uid('s'),n:d.n,r:d.r,a:/админ/i.test(d.r)?'Записи, заявки и клиенты':'Видит своё расписание'});logA('Добавлен сотрудник: '+d.n);save();m.close();kit.toast('Приглашение отправлено','SMS со ссылкой на вход: '+d.ph);paint()})})});
    $$('[data-con]',b).forEach(x=>x.onclick=()=>kit.toast('Подключу за день',x.dataset.con+': нужен доступ к вашему аккаунту'));
    $$('[data-ex]',b).forEach(x=>x.onclick=()=>{const k=x.dataset.ex;if(k==='c'){go('clients');setTimeout(()=>{const z=$('[data-csv]');z&&z.click()},50);return}if(k==='l'){go('inbox');setTimeout(()=>{const z=$('[data-csv]');z&&z.click()},50);return}C.exports[+k][1]()});
    const r=$('[data-reset]',b);r&&(r.onclick=async()=>{if(await ask('Сбросить демо-данные?','Все изменения в кабинете пропадут.','Сбросить')){ls.del(KEY);ls.set(KIN,[]);if(C.resetExtra)C.resetExtra();load();kit.toast('Готово','Кабинет вернулся к исходным данным');go('dash')}})};
  el.innerHTML=`<div class="atb">${seg('tab',Object.entries(T),tab,'Раздел настроек')}</div><div class="aset"></div>`;
  $('[data-seg=tab]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.v;$$('[data-seg=tab] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});paint()}};
/* тестовое уведомление: «экран телефона» на пару секунд */
const phonePush=()=>{const L=st.leads[0]||{};const p=D.createElement('div');p.className='apush '+thm();p.setAttribute('aria-hidden','true');
  p.innerHTML=`<div class="apush-i"><span class="apush-a">${ic('tg')}</span><div><small>Telegram · сейчас</small><b>Новая заявка: ${esc(C.pushT||'запись')}</b><span>${esc((L.name||'Анна')+', '+telH(L.phone||'375291112233'))}</span></div></div>`;
  D.body.appendChild(p);requestAnimationFrame(()=>p.classList.add('on'));setTimeout(()=>{p.classList.remove('on');setTimeout(()=>p.remove(),400)},3600)};
/* сводка */
V.dash={t:'Сводка',ic:'home',grp:'',draw(el){const h=new Date().getHours(),own=OWN()[0].split(' ')[0];
  const att=[];const nl=st.leads.filter(l=>l.st==='new').length;if(nl)att.push([nl+' '+ru(nl,'новая заявка','новые заявки','новых заявок'),'Ответьте в течение 15 минут — так записывается вдвое больше людей','warn',()=>go('inbox',{f:'new'})]);
  (C.att?C.att():[]).forEach(x=>att.push(x));const nr=st.reviews.filter(r=>r.st==='new').length;if(nr)att.push([nr+' '+ru(nr,'отзыв ждёт','отзыва ждут','отзывов ждут')+' проверки','Опубликуйте или ответьте','',()=>go('reviews')]);
  const ch=C.chart?C.chart():null,td=C.today?C.today():null;
  el.innerHTML=`<div class="adh"><div><h2>${h<12?'Доброе утро':h<18?'Добрый день':'Добрый вечер'}, ${esc(own)}</h2><p>${esc(dfull(Date.now()))}. ${esc(C.hello?C.hello():'')}</p></div>${C.quick?`<div class="adh-a">${C.quick.map(([t,i,v],k)=>`<button type="button" class="abt${k?' abt-2':''}" data-q="${k}">${ic(i)}${esc(t)}</button>`).join('')}</div>`:''}</div>
${kpi(C.kpi())}<div class="agr">${ch?card(esc(ch.t),bars(ch.v,ch.l,{aria:ch.t,fmt:ch.fmt,short:ch.short}),ch.sub?`<small class="mut">${esc(ch.sub)}</small>`:'','ac-w'):''}
${card('Требует внимания',att.length?`<ul class="aat">${att.map((x,i)=>`<li class="${x[2]?'is-'+x[2]:''}"><button type="button" data-at="${i}"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></button></li>`).join('')}</ul>`:empty('Всё под контролем','Новых заявок и срочных дел нет'))}
${td?card(esc(td.t),td.html,td.act||''):''}
${card('Последние заявки',st.leads.length?`<ul class="ahi">${st.leads.slice(0,5).map(l=>`<li><button type="button" class="alink" data-l="${l.id}">${esc(l.title)}</button><span>${esc(l.name)} · ${esc(ago(l.t))}</span><em>${badge(LST[l.st][0],LST[l.st][1])}</em></li>`).join('')}</ul>`:empty('Заявок пока нет'),`<button type="button" class="abt abt-2 abt-s" data-gov="inbox">Все</button>`)}</div>
<p class="ahint adh-n">${ic('spark')}Демо кабинета: данные вымышленные и хранятся в этом браузере. ${esc(C.tryIt||'Оставьте заявку на сайте')} — она появится здесь с отметкой «С сайта».</p>`;
  $$('[data-at]',el).forEach(b=>b.onclick=()=>att[+b.dataset.at][3]());$$('[data-l]',el).forEach(b=>b.onclick=()=>{const l=st.leads.find(x=>x.id===b.dataset.l);openLead(l).addEventListener('kit:close',()=>render('dash'))});
  $$('[data-gov]',el).forEach(b=>b.onclick=()=>go(b.dataset.gov));$$('[data-q]',el).forEach(b=>b.onclick=()=>C.quick[+b.dataset.q][2]());td&&td.wire&&td.wire(el)}};

/* ===== 6. Журнал записи: ресурсы (мастера, врачи, боксы, замерщики) × время ===== */
const AST={plan:['Ожидается','plan'],came:['Пришёл','done'],noshow:['Не пришёл','lost'],cancel:['Отменена','off']};
let apc=null;
const aStatus=a=>{if(a.st)return a.st;if(a.t+a.min*MIN>Date.now())return'plan';const r=rng(a.id)();return r<.05?'noshow':r<.1?'cancel':'came'};
const dayAppts=(cal,t)=>{const z=day0(t),di=Math.round((z-day0())/DAY);
  const L=(cal.gen(z,di)||[]).map(a=>{const o=Object.assign({},a,{base:1},st.ov[a.id]||{});o.st=aStatus(o);return o}).filter(a=>!a.gone);
  return L.concat(st.book.filter(a=>a.cal===cal.k&&day0(a.t)===z).map(a=>(a.st=a.st||'plan',a))).sort((a,b)=>a.t-b.t||a.res-b.res)};
const allAppts=cal=>{if(apc&&apc.k===cal.k)return apc.L;const L=[];for(let i=-60;i<=20;i++)L.push(...dayAppts(cal,addD(day0(),i)));apc={k:cal.k,L};return L};
const setA=(a,ch)=>{if(a.base){st.ov[a.id]=Object.assign(st.ov[a.id]||{},ch)}else Object.assign(st.book.find(x=>x.id===a.id)||a,ch);Object.assign(a,ch);apc=null;save()};
const busyRes=(cal,res,t,min,skip)=>dayAppts(cal,t).find(a=>a.res===res&&a.id!==skip&&a.st!=='cancel'&&a.t<t+min*MIN&&t<a.t+a.min*MIN);
const hoursOf=(cal,t)=>typeof cal.open==='function'?cal.open(t):cal.open;
const calStat=(cal,c)=>{const L=allAppts(cal).filter(a=>a.cl===c.id&&a.st!=='cancel');const done=L.filter(a=>a.st==='came'||a.t<Date.now());
  return{n:done.filter(a=>a.st==='came').length,sum:done.filter(a=>a.st==='came').reduce((s,a)=>s+(a.price||0),0),last:done.length?Math.max(...done.map(a=>a.t)):0,next:L.find(a=>a.t>Date.now())}};
const calHist=(cal,c)=>allAppts(cal).filter(a=>a.cl===c.id).sort((a,b)=>b.t-a.t).map(a=>[a.t,a.svc,(cal.res()[a.res]||{}).name+', '+hm(a.t)+(a.price?' · '+money(a.price):''),badge(AST[a.st][0],AST[a.st][1])]);
const openAppt=(cal,a,done)=>{const c=cli(a.cl)||{name:a.name||'Клиент',phone:a.phone||''},R=cal.res(),r=R[a.res]||{};
  const m=drawer(`${hm(a.t)}–${hm(a.t+a.min*MIN)}, ${esc(dlab(a.t))}`,`<div class="ad-meta">${badge(AST[a.st][0],AST[a.st][1])}${a.site?badge('С сайта','site'):''}${a.paid?badge('Оплачено'+(a.paid!==true?' '+money(a.paid):''),'done'):''}</div>
<div class="ad-cl"><b>${esc(c.name)}</b>${c.phone?`<a href="tel:${telD(c.phone)}">${telH(c.phone)}</a>`:''}</div>${contactBtns(c.phone,c.name)}
<dl class="ad-dl"><dt>${esc(cal.svcL||'Услуга')}</dt><dd>${esc(a.svc)}</dd><dt>${esc(cal.resL)}</dt><dd>${esc(r.name||'—')}</dd><dt>Когда</dt><dd>${esc(dfull(a.t))}, ${hm(a.t)}</dd><dt>Длительность</dt><dd>${dur(a.min)}</dd>${a.price?`<dt>Стоимость</dt><dd>${money(a.price)}</dd>`:''}${a.src?`<dt>Источник</dt><dd>${esc(a.src)}</dd>`:''}${(a.rows||[]).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
${cal.extra?cal.extra(a,c):''}
<h4 class="ad-h4">Статус</h4>${seg('st',Object.entries(cal.stL||AST).map(([k,v])=>[k,v[0]]),a.st,'Статус записи')}
<label class="ack"><input type="checkbox" data-paid${a.paid?' checked':''}><span>Оплачено${a.price?' '+money(a.price):''}</span></label>
<form class="ad-f">${field('note','Заметка',a.note||'','textarea','placeholder="Видна только сотрудникам"')}<div class="ad-a"><button type="button" class="abt abt-2" data-mv>${ic('clock')}Перенести</button>${a.base?'':`<button type="button" class="abt abt-2" data-del>${ic('trash')}Удалить</button>`}<button class="abt" type="submit">Сохранить</button></div></form>`,(b,m)=>{
  $('[data-seg=st]',b).addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;$$('[data-seg=st] button',b).forEach(y=>y.setAttribute('aria-checked',String(y===x)));setA(a,{st:x.dataset.v});logA(`${c.name}, ${hm(a.t)} ${dlab(a.t)}: ${(cal.stL||AST)[x.dataset.v][0].toLowerCase()}`);
    if(x.dataset.v==='cancel'&&c.phone)kit.toast('Запись отменена','Клиенту ушло SMS об отмене');else kit.toast('Статус: '+(cal.stL||AST)[x.dataset.v][0])});
  $('[data-paid]',b).onchange=e=>{setA(a,{paid:e.target.checked?(a.price||true):false});kit.toast(e.target.checked?'Отмечено как оплачено':'Оплата снята')};
  $('form',b).addEventListener('submit',e=>{e.preventDefault();setA(a,{note:fdata(e.target).note});m.close();kit.toast('Запись сохранена')});
  $('[data-mv]',b).onclick=()=>{m.close();setTimeout(()=>apptForm(cal,{move:a},done),280)};
  const dl=$('[data-del]',b);dl&&(dl.onclick=async()=>{if(await ask('Удалить запись?',`${c.name}, ${hm(a.t)} ${dlab(a.t)}`,'Удалить')){st.book=st.book.filter(x=>x.id!==a.id);apc=null;save();m.close();kit.toast('Запись удалена');done&&done()}})});
  m.addEventListener('kit:close',()=>done&&done());return m};
const apptForm=(cal,o,done)=>{const R=cal.res(),SV=cal.svc().filter(s=>!(st.cat[s.k]||{}).hidden),mv=o.move;const t0=mv?mv.t:o.t||addD(day0(),1)+((hoursOf(cal,addD(day0(),1))||[600])[0])*MIN;
  const d0=new Date(t0),ds=d0.getFullYear()+'-'+String(d0.getMonth()+1).padStart(2,'0')+'-'+String(d0.getDate()).padStart(2,'0');
  const svOpts=res=>SV.filter(s=>!s.who||s.who.includes(+res)).map(s=>[s.k,s.n+' · '+(s.price?money(spr(s)):s.free?'бесплатно':'по прайсу')+', '+dur(smin(s))]);
  const tOpts=t=>{const h=hoursOf(cal,t);if(!h)return[];const L=[];for(let x=h[0];x<h[1];x+=cal.step||30)L.push([x,hhmm(x)]);return L};
  const res0=mv?mv.res:(o.res??0);const sv0=mv?(SV.find(s=>s.n===mv.svc)||{}).k:(svOpts(res0)[0]||[])[0];
  const m=dialog(mv?'Перенести запись':'Новая запись',`<form class="ad-f ad-2" novalidate>${sel('res',cal.resL,R.map((r,i)=>[i,r.name]),res0)}${field('d','Дата',ds,'date','required')}${sel('tm','Время',tOpts(t0),(d0.getHours()*60+d0.getMinutes()))}
${mv?'':sel('sv',cal.svcL||'Услуга',svOpts(res0),sv0)+field('phone','Телефон клиента','','tel','required autocomplete="off"')+field('name','Имя клиента','','text','required autocomplete="off"')}<p class="af-hint" data-hint></p>
<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">${mv?'Перенести':'Записать'}</button></div></form>`,b=>{const f=$('form',b);
  const upT=()=>{const v=f.elements.d.value;if(!v)return;const [y,mo,dd]=v.split('-').map(Number);const t=+new Date(y,mo-1,dd);const L=tOpts(t),cv=f.elements.tm.value;f.elements.tm.innerHTML=L.length?L.map(([k,x])=>`<option value="${k}"${String(k)===cv?' selected':''}>${x}</option>`).join(''):'<option value="">выходной</option>'};
  f.elements.d.addEventListener('change',upT);
  if(!mv){f.elements.res.addEventListener('change',()=>{const L=svOpts(f.elements.res.value);f.elements.sv.innerHTML=L.map(([k,x])=>`<option value="${k}">${esc(x)}</option>`).join('')});
    f.elements.phone.addEventListener('input',()=>{const c=cliByPhone(f.elements.phone.value);const h=$('[data-hint]',f);if(c){h.textContent='Клиент из базы: '+c.name;if(!f.elements.name.value)f.elements.name.value=c.name}else h.textContent=''})}
  f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);if(d.tm===''){kit.toast('В этот день выходной','Выберите другую дату');return}
    const [y,mo,dd]=d.d.split('-').map(Number);const t=+new Date(y,mo-1,dd)+(+d.tm)*MIN,res=+d.res;
    const s=mv?null:SV.find(x=>x.k===d.sv);if(!mv&&!s){kit.toast('Выберите услугу');return}const min=mv?mv.min:smin(s);
    const h=hoursOf(cal,t);if(h&&(+d.tm)+min>h[1]){kit.toast('Не помещается в рабочий день',`${R[res].name} работает до ${hhmm(h[1])}`);return}
    const bz=busyRes(cal,res,t,min,mv&&mv.id);if(bz){kit.toast('Это время занято',`${R[res].name}: ${hm(bz.t)}–${hm(bz.t+bz.min*MIN)}, ${bz.svc}`);return}
    if(t<Date.now()-5*MIN&&!mv){kit.toast('Это время уже прошло');return}
    if(mv){if(mv.base){st.ov[mv.id]=Object.assign(st.ov[mv.id]||{},{gone:1});st.book.push(Object.assign({},mv,{id:uid('a'),base:undefined,t,res,cal:cal.k,st:'plan'}))}else Object.assign(st.book.find(x=>x.id===mv.id),{t,res});
      apc=null;logA(`Перенос: ${(cli(mv.cl)||{}).name||''} на ${dlab(t)} ${hm(t)}`);save();m.close();kit.toast('Запись перенесена',`${dlab(t)}, ${hm(t)} · клиенту ушло SMS`);done&&done(t);return}
    const c=ensureCli(d.name.trim(),d.phone,'', 'Звонок');const a={id:uid('a'),cal:cal.k,res,t,min,svc:s.n,price:spr(s),cl:c.id,st:'plan',src:'Звонок'};st.book.push(a);apc=null;
    logA(`Новая запись: ${c.name}, ${dlab(t)} ${hm(t)}`);save();m.close();kit.toast('Клиент записан',`${dlab(t)}, ${hm(t)} · ${R[res].name}`);done&&done(t)})})};
const spr=s=>(st.cat[s.k]||{}).price??s.price;const smin=s=>(st.cat[s.k]||{}).min??s.min;
const calView=cal=>({t:cal.t||'Журнал записи',ic:cal.ic||'cal',grp:'Работа',count:()=>dayAppts(cal,Date.now()).filter(a=>a.st==='plan'&&a.t>Date.now()).length,draw(el,q){
  let dt=+q.d||day0(),rf='all',mode=q.m||(innerWidth<760?'list':'grid');const R=cal.res(),PPM=cal.ppm||1.3;
  const paint=()=>{const L=dayAppts(cal,dt),h=hoursOf(cal,dt),wk=addD(dt,-((new Date(dt).getDay()+6)%7));
    const vis=rf==='all'?R.map((r,i)=>i):[+rf];const act=L.filter(a=>a.st!=='cancel');
    const load=h?Math.round(act.reduce((s,a)=>s+a.min,0)/((h[1]-h[0])*R.length)*100):0;
    $('.acal-h',el).innerHTML=`<div class="acal-nav"><button type="button" class="abt abt-2 abt-i" data-sh="-1" aria-label="Предыдущий день">${ic('left')}</button><button type="button" class="abt abt-2" data-sh="0">Сегодня</button><button type="button" class="abt abt-2 abt-i" data-sh="1" aria-label="Следующий день">${ic('right')}</button><b>${esc(dfull(dt))}</b><span class="mut">${act.length} ${ru(act.length,'запись','записи','записей')}${h?' · загрузка '+Math.min(100,load)+'%':' · выходной'}</span></div>
<div class="acal-wk">${Array.from({length:7},(_,i)=>{const d=addD(wk,i),n=dayAppts(cal,d).filter(a=>a.st!=='cancel').length,x=new Date(d);return `<button type="button" data-d="${d}" aria-pressed="${d===dt}"${d===day0()?' class="is-today"':''}><small>${WD[x.getDay()]}</small><b>${x.getDate()}</b><i>${hoursOf(cal,d)?n:'—'}</i></button>`}).join('')}</div>`;
    const body=$('.acal-b',el);
    if(!h){body.innerHTML=empty('Выходной день','Записи на этот день не принимаются');return}
    if(mode==='list'){const LL=L.filter(a=>vis.includes(a.res));body.innerHTML=LL.length?`<ul class="acl2">${LL.map(a=>{const c=cli(a.cl)||{name:a.name||'Клиент'};return `<li class="is-${a.st}"><button type="button" data-a="${a.id}"><time>${hm(a.t)}<small>${hm(a.t+a.min*MIN)}</small></time><span><b>${esc(c.name)}</b>${esc(a.svc)}<small>${esc((R[a.res]||{}).name||'')}${a.price?' · '+money(a.price):''}</small></span><em>${a.site?badge('С сайта','site'):''}${badge(AST[a.st][0],AST[a.st][1])}</em></button></li>`}).join('')}</ul>`:empty('Записей нет','Нажмите «Записать», чтобы добавить');}
    else{const H=(h[1]-h[0])*PPM;const rows=[];for(let x=Math.ceil(h[0]/60)*60;x<=h[1];x+=60)rows.push(x);
      const now=Date.now(),nm=(now-dt)/MIN;
      body.innerHTML=`<div class="acal-g" style="--n:${vis.length}"><div class="acal-c0"><div class="acal-rh"></div><div class="acal-tm" style="height:${H}px">${rows.map(x=>`<span style="top:${(x-h[0])*PPM}px">${hhmm(x)}</span>`).join('')}</div></div>
${vis.map(ri=>{const r=R[ri];return `<div class="acal-col"><div class="acal-rh"><i style="background:${r.color||'var(--a2)'}"></i><b>${esc(r.name)}</b><small>${esc(r.sub||'')}</small></div><div class="acal-ar" data-r="${ri}" style="height:${H}px;--hr:${60*PPM}px;--off:${((60-h[0]%60)%60)*PPM}px">${
  L.filter(a=>a.res===ri).map(a=>{const c=cli(a.cl)||{name:a.name||'Клиент'},m0=(a.t-dt)/MIN;return `<button type="button" class="acal-a is-${a.st}${a.site?' is-site':''}" data-a="${a.id}" style="top:${(m0-h[0])*PPM}px;height:${Math.max(a.min*PPM-2,22)}px"><b>${hm(a.t)} ${esc(c.name)}</b><span>${esc(a.svc)}</span></button>`}).join('')}${dt===day0()&&nm>h[0]&&nm<h[1]?`<i class="acal-now" style="top:${(nm-h[0])*PPM}px"></i>`:''}</div></div>`}).join('')}</div>`}
    wire()};
  const wire=()=>{$$('[data-sh]',el).forEach(b=>b.onclick=()=>{const v=+b.dataset.sh;dt=v?addD(dt,v):day0();paint()});
    $$('.acal-wk [data-d]',el).forEach(b=>b.onclick=()=>{dt=+b.dataset.d;paint()});
    $$('[data-a]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();const a=dayAppts(cal,dt).find(x=>x.id===b.dataset.a);a&&openAppt(cal,a,()=>paint())});
    $$('.acal-ar',el).forEach(c=>c.onclick=e=>{if(e.target!==c)return;const h=hoursOf(cal,dt),y=e.offsetY,st0=cal.step||30;let mm=h[0]+Math.floor(y/PPM/st0)*st0;
      apptForm(cal,{t:dt+mm*MIN,res:+c.dataset.r},t=>{if(t)dt=day0(t);paint()})})};
  el.innerHTML=`<div class="atb">${R.length>1?seg('rf',[['all','Все']].concat(R.map((r,i)=>[i,R.filter(x=>x.name.split(' ')[0]===r.name.split(' ')[0]).length>1?r.name:r.name.split(' ')[0]])),rf,cal.resL):''}${seg('m',[['grid','Сетка'],['list','Список']],mode,'Вид')}<button type="button" class="abt" data-new>${ic('plus')}${esc(cal.newT||'Записать')}</button></div>
<div class="acal"><div class="acal-h"></div><div class="acal-b"></div></div><p class="ahint">${ic('spark')}${esc(cal.hint||'Занятые на сайте окна — это записи здесь. Нажмите на свободное место в сетке, чтобы записать клиента по телефону.')}</p>`;
  $$('[data-seg=rf],[data-seg=m]',el).forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',g).forEach(x=>x.setAttribute('aria-checked',String(x===b)));if(g.dataset.seg==='rf')rf=b.dataset.v;else mode=b.dataset.v;paint()}));
  $('[data-new]',el).onclick=()=>apptForm(cal,{t:Math.max(dt,day0())+((hoursOf(cal,dt)||[600])[0])*MIN,res:rf==='all'?0:+rf},t=>{if(t)dt=day0(t);paint()});
  paint();if(q.a){const a=dayAppts(cal,dt).find(x=>x.id===q.a);a&&openAppt(cal,a,()=>paint())}}});

/* ===== 7. Цены, товары, остатки ===== */
const ov=k=>st.cat[k]||(st.cat[k]={});
const catItems=o=>o.items().map(x=>{const c=st.cat[x.k]||{};return Object.assign({},x,{price:c.price??x.price,min:c.min??x.min,old:c.old??x.old,stock:c.stock??x.stock,hidden:!!c.hidden})});
const catView=o=>({t:o.t,ic:o.ic||'tag',grp:o.grp||'Сайт',count:o.count,draw(el){let g='all',s='';const G=[...new Set(o.items().map(x=>x.g).filter(Boolean))];
  const isLow=x=>(Array.isArray(x.stock)?x.stock:[x.stock]).some(v=>v<=(o.low||2));/* как подсветка ячеек: мало хотя бы на одном складе или в одном размере */
  const paint=()=>{const q=s.toLowerCase();const L=catItems(o).filter(x=>(g==='all'||x.g===g||(g==='low'&&o.stock&&isLow(x))||(g==='off'&&x.hidden))&&(!q||(x.n+' '+(x.sub||'')).toLowerCase().includes(q)));
    const cols=[[o.nameL||'Название']];if(o.min)cols.push(['Длительность','','nw']);cols.push([o.priceL||'Цена, р.','','nw']);if(o.old)cols.push(['Старая цена','','nw']);
    if(o.stock)(o.sizes?['Остатки по размерам']:(o.stockL||['Остаток'])).forEach(l=>cols.push([l,'',o.sizes?'':'nw sm']));cols.push([o.hideL||'На сайте','','nw']);
    $('.acat',el).innerHTML=tbl(cols,L.map(x=>{const r=[`<b>${esc(x.n)}</b>${x.sub?`<small class="mut">${esc(x.sub)}</small>`:''}${x.g&&g==='all'&&G.length>1?`<small class="mut">${esc(x.g)}</small>`:''}`];
      if(o.min)r.push(`<select class="ain" data-k="${esc(x.k)}" data-f="min" aria-label="Длительность: ${esc(x.n)}">${[15,20,30,40,45,50,60,75,90,105,120,150,180,240].concat(x.min).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b).map(v=>`<option value="${v}"${v===x.min?' selected':''}>${dur(v)}</option>`).join('')}</select>`);
      r.push(`<input class="ain ain-n" type="number" min="0" step="${o.step||0.5}" inputmode="decimal" value="${x.price}" data-k="${esc(x.k)}" data-f="price" aria-label="Цена: ${esc(x.n)}">${x.from?'<small class="mut">от</small>':''}`);
      if(o.old)r.push(`<input class="ain ain-n" type="number" min="0" step="1" inputmode="decimal" value="${x.old||''}" placeholder="—" data-k="${esc(x.k)}" data-f="old" aria-label="Старая цена: ${esc(x.n)}">`);
      if(o.stock&&o.sizes)r.push(`<div class="asz">${x.stock.map((v,i)=>`<label><span>${esc(o.sizes(x)[i])}</span><input class="ain ain-s${v<=(o.low||2)?' is-low':''}" type="number" min="0" step="1" inputmode="numeric" value="${v}" data-k="${esc(x.k)}" data-f="stock" data-i="${i}" aria-label="Размер ${esc(o.sizes(x)[i])}: ${esc(x.n)}"></label>`).join('')}</div>`);
      else if(o.stock)(Array.isArray(x.stock)?x.stock:[x.stock]).forEach((v,i)=>r.push(`<input class="ain ain-s${v<=(o.low||2)?' is-low':''}" type="number" min="0" step="1" inputmode="numeric" value="${v}" data-k="${esc(x.k)}" data-f="stock" data-i="${i}" aria-label="${esc((o.stockL||['Остаток'])[i]||'')}: ${esc(x.n)}">`));
      r.push(`<label class="asw"><input type="checkbox" data-k="${esc(x.k)}" data-f="vis"${x.hidden?'':' checked'}><i></i><span class="vh">${esc(o.hideL||'На сайте')}: ${esc(x.n)}</span></label>`);
      return Object.assign(r,{attr:x.hidden?'class="is-off"':''})}),{empty:'Ничего не нашлось'});
    $('.acat-n',el).textContent=L.length+' '+ru(L.length,'позиция','позиции','позиций')};
  const A=catItems(o);const low=o.stock?A.filter(x=>isLow(x)).length:0;
  el.innerHTML=`${o.kpi?kpi(o.kpi(A)):''}<div class="atb">${G.length>1?seg('g',[['all','Все']].concat(G.map(x=>[x,x])).concat(o.stock?[['low','Заканчиваются',low]]:[]).concat([['off',o.offL||'Скрытые']]),g,'Раздел'):''}<label class="aq">${ic('search')}<input type="search" placeholder="Поиск" aria-label="Поиск"></label>${o.csv?`<button type="button" class="abt abt-2" data-csv>${ic('down')}CSV</button>`:''}</div>
<p class="ahint">${ic('spark')}${esc(o.hint||'Цена и видимость меняются сразу: вводите число и переходите к следующему. В демо изменения хранятся только в кабинете.')}</p><p class="acat-n ahint"></p><div class="acat"></div>`;
  const sg=$('[data-seg=g]',el);sg&&sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;g=b.dataset.v;$$('button',sg).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
  $('.aq input',el).addEventListener('input',e=>{s=e.target.value;paint()});
  const cb=$('[data-csv]',el);cb&&(cb.onclick=()=>csv(o.csvName||'prajs',['Название','Раздел','Цена, р.'].concat(o.stock?(o.stockL||['Остаток']):[]).concat(['На сайте']),catItems(o).map(x=>[x.n,x.g||'',x.price].concat(o.stock?(Array.isArray(x.stock)?x.stock:[x.stock]):[]).concat([x.hidden?'нет':'да']))));
  $('.acat',el).addEventListener('change',e=>{const i=e.target.closest('[data-f]');if(!i)return;const k=i.dataset.k,f=i.dataset.f,it=o.items().find(x=>String(x.k)===k);const c=ov(k);
    if(f==='vis'){c.hidden=!i.checked;kit.toast(i.checked?(o.onL||'Показывается на сайте'):(o.offT||'Скрыто с сайта'),it.n);logA((i.checked?'Показано: ':'Скрыто: ')+it.n);i.closest('tr').classList.toggle('is-off',!i.checked)}
    else if(f==='stock'){const v=Math.max(0,Math.round(+i.value||0));i.value=v;if(Array.isArray(it.stock)){const a=(c.stock||it.stock).slice();a[+i.dataset.i]=v;c.stock=a}else c.stock=v;i.classList.toggle('is-low',v<=(o.low||2));kit.toast('Остаток обновлён',it.n+': '+v+' '+(o.stockU||'шт.'))}
    else if(f==='min'){c.min=+i.value;kit.toast('Длительность обновлена',it.n+': '+dur(c.min))}
    else{const v=Math.max(0,Math.round((+String(i.value).replace(',','.')||0)*100)/100);if(f==='price'&&!v){i.value=c.price??it.price;kit.toast('Цена не может быть нулевой');return}c[f]=v||null;i.value=v||'';kit.toast(f==='old'?(v?'Скидка включена':'Скидка снята'):'Цена обновлена',it.n+(v?': '+money(v):''));logA(`Цена «${it.n}»: ${money(v)}`)}
    apc=null;save()});
  paint()}});

/* ===== 8. Заказы ===== */
const OSTEP=(o,r)=>r.cancel?['Отменён','off']:r.step>=o.flow.length-1?[o.flow[o.flow.length-1],'done']:[o.flow[r.step],r.step===0?'new':'work'];
const ordSum=r=>r.items.reduce((s,i)=>s+i.p*i.q,0)-(r.disc||0)+(r.shipP||0);
const openOrder=(o,r,done)=>{const c=cli(r.cl)||{name:r.name||'Клиент',phone:r.phone||''};const sum=r.sum??ordSum(r);
  const m=drawer(`${esc(o.unit1||'Заказ')} № ${esc(r.no)}`,`<div class="ad-meta">${badge(...OSTEP(o,r))}${r.site?badge('С сайта','site'):''}${r.paid?badge('Оплачен','done'):badge('Не оплачен','warn')}<span>${esc(dlab(r.t))}, ${hm(r.t)}</span></div>
<div class="ad-cl"><b>${esc(c.name)}</b>${c.phone?`<a href="tel:${telD(c.phone)}">${telH(c.phone)}</a>`:''}</div>${contactBtns(c.phone,c.name)}
<ol class="ast2">${o.flow.map((f,i)=>`<li class="${r.cancel?'':i<r.step?'is-done':i===r.step?'is-cur':''}">${esc(f)}</li>`).join('')}</ol>
<table class="aoi"><tbody>${r.items.map(i=>`<tr><td>${esc(i.t)}</td><td class="nw">${i.q>1?i.q+' × '+money(i.p):''}</td><td class="r nw">${money(i.p*i.q)}</td></tr>`).join('')}${r.disc?`<tr><td>Скидка${r.promo?' по промокоду '+esc(r.promo):''}</td><td></td><td class="r nw">−${money(r.disc)}</td></tr>`:''}${r.shipP?`<tr><td>Доставка</td><td></td><td class="r nw">${money(r.shipP)}</td></tr>`:''}</tbody><tfoot><tr><td>Итого</td><td></td><td class="r nw">${money(sum)}</td></tr></tfoot></table>
<dl class="ad-dl">${r.ship?`<dt>${esc(o.shipL||'Доставка')}</dt><dd>${esc(r.ship)}</dd>`:''}${r.slot?`<dt>Когда</dt><dd>${esc(r.slot)}</dd>`:''}${r.pay?`<dt>Оплата</dt><dd>${esc(r.pay)}</dd>`:''}${(r.rows||[]).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
${o.extra?o.extra(r,c):''}
<form class="ad-f">${field('note','Заметка к заказу',r.note||'','textarea')}<div class="ad-a">${!r.cancel&&r.step<o.flow.length-1?`<button type="button" class="abt" data-next>${ic('right')}${esc(o.flow[r.step+1])}</button>`:''}${r.paid?'':`<button type="button" class="abt abt-2" data-paid>${ic('money')}Оплачен</button>`}${r.cancel||r.step>=o.flow.length-1?'':`<button type="button" class="abt abt-2" data-cancel>Отменить</button>`}<button type="submit" class="abt abt-2">Сохранить заметку</button></div></form>`,(b,m)=>{
  const nx=$('[data-next]',b);nx&&(nx.onclick=()=>{r.step++;logA(`${o.unit1||'Заказ'} № ${r.no}: ${o.flow[r.step].toLowerCase()}`);save();m.close();kit.toast(o.flow[r.step],`№ ${r.no} · клиент получил уведомление`)});
  const pd=$('[data-paid]',b);pd&&(pd.onclick=()=>{r.paid=true;r.paidT=Date.now();save();m.close();kit.toast('Оплата отмечена','№ '+r.no)});
  const cn=$('[data-cancel]',b);cn&&(cn.onclick=async()=>{if(await ask('Отменить заказ?',`№ ${r.no}, ${c.name}${r.paid?'. Деньги вернутся клиенту на карту.':''}`,'Отменить заказ','Не отменять')){r.cancel=true;logA(`${o.unit1||'Заказ'} № ${r.no} отменён`);save();m.close();kit.toast('Заказ отменён',r.paid?'Возврат оформлен':'')}});
  $('form',b).addEventListener('submit',e=>{e.preventDefault();r.note=fdata(e.target).note;save();m.close();kit.toast('Сохранено')})});
  m.addEventListener('kit:close',()=>done&&done());return m};
const ordView=o=>({t:o.t||'Заказы',ic:o.ic||'bag',grp:'Работа',count:()=>st.orders.filter(r=>(!o.of||o.of(r))&&!r.cancel&&r.step===0).length,draw(el,q){let f=q.f||'act',s='';const OR=()=>st.orders.filter(r=>!o.of||o.of(r));
  const paint=()=>{const qq=s.toLowerCase();const L=OR().filter(r=>(f==='all'||(f==='act'&&!r.cancel&&r.step<o.flow.length-1)||(f==='x'&&r.cancel)||(String(r.step)===f&&!r.cancel))&&(!qq||(r.no+' '+((cli(r.cl)||{}).name||'')+' '+r.items.map(i=>i.t).join(' ')).toLowerCase().includes(qq))).sort(o.sort||((a,b)=>b.t-a.t));
    $('.aord',el).innerHTML=tbl([['№','','nw'],[o.whenL||'Когда','','nw'],['Клиент'],[o.itemsL||'Состав'],['Сумма','','r nw'],['Оплата','','nw'],['Статус','','nw']],L.slice(0,150).map(r=>[`<button type="button" class="alink" data-o="${r.id}">${esc(r.no)}</button>`,(o.when?o.when(r):esc(dlab(r.t))+'<small class="mut">'+hm(r.t)+'</small>'),esc((cli(r.cl)||{}).name||r.name||'')+(r.site?badge('С сайта','site'):''),`<span class="aclip">${esc(r.items.map(i=>i.t+(i.q>1?' ×'+i.q:'')).join(', '))}</span>${r.slot?`<small class="mut">${esc(r.slot)}</small>`:''}`,money(r.sum??ordSum(r)),r.paid?badge('Оплачен','done'):badge(r.pay&&/получ|кассе|после/i.test(r.pay)?'При получении':'Ждём оплату','warn'),badge(...OSTEP(o,r))]),{empty:'Заказов нет',emptyS:'Попробуйте другой фильтр'});
    $$('[data-o]',el).forEach(b=>b.onclick=()=>openOrder(o,st.orders.find(r=>r.id===b.dataset.o),paint))};
  const A=OR(),z=day0(),cnt=k=>A.filter(r=>k==='all'||(k==='act'&&!r.cancel&&r.step<o.flow.length-1)||(k==='x'&&r.cancel)||(String(r.step)===k&&!r.cancel)).length;
  const td=A.filter(r=>r.t>=z&&!r.cancel),mo=A.filter(r=>r.t>=addD(z,-29)&&!r.cancel),rev=mo.reduce((x,r)=>x+(r.sum??ordSum(r)),0);
  el.innerHTML=`${kpi(o.kpiV?o.kpiV(A,cnt):[['Сегодня',nf(td.length)+' '+ru(td.length,o.u1||'заказ',o.u2||'заказа',o.u5||'заказов'),money(td.reduce((x,r)=>x+(r.sum??ordSum(r)),0))],['За 30 дней',money(rev),nf(mo.length)+' '+ru(mo.length,o.u1||'заказ',o.u2||'заказа',o.u5||'заказов')],['Средний чек',money(mo.length?Math.round(rev/mo.length):0)],[o.waitL||'Ждут сборки',nf(cnt('0')),'',cnt('0')?'warn':'']])}
${o.top?o.top():''}<div class="atb">${seg('f',[['act','В работе',cnt('act')]].concat(o.flow.map((x,i)=>[String(i),x,cnt(String(i))])).concat([['x','Отменённые',cnt('x')],['all','Все',cnt('all')]]),f,'Фильтр')}<label class="aq">${ic('search')}<input type="search" placeholder="${esc(o.qPh||'Номер, клиент, товар')}" aria-label="Поиск заказов"></label>${o.manual===false?'':`<button type="button" class="abt" data-new>${ic('plus')}${esc(o.newT||'Заказ')}</button>`}<button type="button" class="abt abt-2" data-csv>${ic('down')}CSV</button></div><div class="aord"></div>`;
  $('[data-seg=f]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=b.dataset.v;$$('[data-seg=f] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
  $('.aq input',el).addEventListener('input',e=>{s=e.target.value;paint()});
  $('[data-csv]',el).onclick=()=>csv(o.csvName||'zakazy',['Номер','Дата','Клиент','Телефон','Состав','Сумма, р.','Оплата','Оплачен','Доставка','Статус'],OR().map(r=>{const c=cli(r.cl)||{};return [r.no,new Date(r.t).toLocaleString('ru-RU'),c.name||r.name,telH(c.phone),r.items.map(i=>i.t+' ×'+i.q).join(', '),r.sum??ordSum(r),r.pay,r.paid?'да':'нет',r.ship,OSTEP(o,r)[0]]}));
  const nb=$('[data-new]',el);nb&&(nb.onclick=()=>manualOrder(o,()=>render(cur)));
  o.wireTop&&o.wireTop(el);paint();if(q.o){const r=st.orders.find(x=>x.id===q.o);r&&openOrder(o,r,paint)}}});
const manualOrder=(o,done)=>{const P=o.products().filter(p=>!(st.cat[p.k]||{}).hidden);
  const m=dialog(o.newH||'Заказ по телефону',`<form class="ad-f" novalidate><div class="aol"></div><button type="button" class="abt abt-2 abt-s" data-add>${ic('plus')}Ещё позиция</button>
${field('phone','Телефон клиента','','tel','required autocomplete="off"')}${field('name','Имя','','text','required autocomplete="off"')}${o.ships?sel('ship',o.shipL||'Доставка',o.ships,o.ships[0]):''}<p class="af-sum">Итого: <b data-sum>0 р.</b></p>
<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Создать</button></div></form>`,b=>{const f=$('form',b),box=$('.aol',f);
  const line=()=>{const d=D.createElement('div');d.className='aol-i';d.innerHTML=`<label class="af"><span>${esc(o.prodL||'Товар')}</span><select data-p>${P.map(p=>`<option value="${esc(p.k)}">${esc(p.n)} — ${money((st.cat[p.k]||{}).price??p.price)}</option>`).join('')}</select></label><label class="af af-q"><span>Кол-во</span><input type="number" min="1" max="99" value="1" data-q></label>`;box.appendChild(d);upd()};
  const upd=()=>{let s=0;$$('.aol-i',f).forEach(d=>{const p=P.find(x=>x.k===$('[data-p]',d).value);s+=((st.cat[p.k]||{}).price??p.price)*Math.max(1,+$('[data-q]',d).value||1)});$('[data-sum]',f).textContent=money(s)};
  f.addEventListener('input',upd);f.addEventListener('change',upd);$('[data-add]',f).onclick=line;line();
  f.elements.phone.addEventListener('input',()=>{const c=cliByPhone(f.elements.phone.value);if(c&&!f.elements.name.value)f.elements.name.value=c.name});
  f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);const items=$$('.aol-i',f).map(x=>{const p=P.find(y=>y.k===$('[data-p]',x).value);return{t:p.n,q:Math.max(1,+$('[data-q]',x).value||1),p:(st.cat[p.k]||{}).price??p.price}});
    const c=ensureCli(d.name.trim(),d.phone,'','Звонок');const r={id:uid('o'),no:String(o.noBase?o.noBase+st.orders.length+1:Math.floor(100000+Math.random()*899999)),t:Date.now(),cl:c.id,items,ship:d.ship||'',pay:'При получении',paid:false,step:0,src:'Звонок'};if(o.mk)o.mk(r);r.sum=ordSum(r);
    st.orders.unshift(r);logA(`${o.unit1||'Заказ'} № ${r.no} по телефону`);save();m.close();kit.toast('Заказ создан','№ '+r.no+' · '+money(r.sum));done&&done()})})};
/* промокоды */
V.promo={t:'Промокоды',ic:'tag',grp:'Продажи',draw(el){const L=st.promo;
  el.innerHTML=`<div class="atb"><button type="button" class="abt" data-new>${ic('plus')}Промокод</button></div>${tbl([['Код'],['Скидка','','nw'],['Условие'],['Применён','','r'],['Действует до','','nw'],['Активен','','nw']],L.map((p,i)=>[`<code class="acode">${esc(p.code)}</code>${p.note?`<small class="mut">${esc(p.note)}</small>`:''}`,p.kind==='%'?'−'+p.v+'%':'−'+money(p.v),p.min?'Заказ от '+money(p.min):'Без условий',nf(p.used),p.till?new Date(p.till).toLocaleDateString('ru-RU'):'бессрочно',`<label class="asw"><input type="checkbox" data-i="${i}"${p.on?' checked':''}><i></i><span class="vh">Активен: ${esc(p.code)}</span></label>`]))}
<p class="ahint">${ic('spark')}Код ПЕРВЫЙ работает в корзине на сайте. Скидка считается автоматически, а в заказе видно, по какому коду он пришёл.</p>`;
  $$('[data-i]',el).forEach(i=>i.onchange=()=>{L[+i.dataset.i].on=i.checked;save();kit.toast(i.checked?'Промокод включён':'Промокод выключен',L[+i.dataset.i].code)});
  $('[data-new]',el).onclick=()=>{const m=dialog('Новый промокод',`<form class="ad-f ad-2" novalidate>${field('code','Код','','text','required autocapitalize="characters" autocomplete="off" placeholder="ВЕСНА"')}${sel('kind','Тип скидки',[['%','Процент'],['р','Сумма в рублях']],'%')}${field('v','Размер скидки','10','number','required min="1" max="90"')}${field('min','Заказ от, р. (необязательно)','','number','min="0"')}${field('till','Действует до','','date')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Создать</button></div></form>`,b=>{const f=$('form',b);
    f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);const code=d.code.trim().toUpperCase().replace(/\s+/g,'');if(L.some(p=>p.code===code)){kit.toast('Такой код уже есть');return}
      if(d.kind==='%'&&+d.v>90){kit.toast('Скидка больше 90% — это слишком');return}
      L.unshift({code,kind:d.kind,v:+d.v,min:+d.min||0,till:d.till?+new Date(d.till+'T23:59'):0,used:0,on:true});logA('Создан промокод '+code);save();m.close();kit.toast('Промокод создан',code);render('promo')})})}}};

/* ===== 9. Воронка заявок (лендинги и компании) ===== */
const openDeal=(o,dl,done)=>{const c=cli(dl.cl)||{name:dl.name||'Клиент',phone:dl.phone||''};
  const m=drawer(esc(dl.title),`<div class="ad-meta">${badge(dl.lost?'Отказ':o.stages[dl.stage],dl.lost?'lost':dl.stage===o.stages.length-1?'done':dl.stage?'work':'new')}${dl.site?badge('С сайта','site'):''}<span>${esc(dlab(dl.t))} · ${esc(dl.src||'')}</span></div>
<div class="ad-cl"><b>${esc(c.name)}</b>${c.phone?`<a href="tel:${telD(c.phone)}">${telH(c.phone)}</a>`:''}</div>${contactBtns(c.phone,c.name)}
${(dl.rows||[]).length?`<dl class="ad-dl">${dl.rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}${o.extra?o.extra(dl,c):''}
<form class="ad-f ad-2">${sel('stage','Этап',o.stages.map((s,i)=>[i,s]),dl.stage)}${field('sum',o.sumL||'Сумма, р.',dl.sum||'','number','min="0"')}${field('nd','Следующий шаг: дата',dl.next&&dl.next.t?new Date(dl.next.t).toISOString().slice(0,10):'','date')}${field('nw','Что сделать',dl.next?dl.next.what:'','text','placeholder="Позвонить, отправить расчёт"')}${field('note','Заметка',dl.note||'','textarea')}
<div class="ad-a">${dl.lost?`<button type="button" class="abt abt-2" data-back>Вернуть в работу</button>`:`<button type="button" class="abt abt-2" data-lost>Отказ</button>`}<button class="abt" type="submit">Сохранить</button></div></form>`,(b,m)=>{
  $('form',b).addEventListener('submit',e=>{e.preventDefault();const d=fdata(e.target);const ns=+d.stage;if(ns!==dl.stage)logA(`«${dl.title}»: ${o.stages[ns].toLowerCase()}`);dl.stage=ns;dl.sum=+d.sum||0;dl.next=d.nd||d.nw?{t:d.nd?+new Date(d.nd+'T10:00'):0,what:d.nw}:null;dl.note=d.note;save();m.close();kit.toast('Сохранено')});
  const l=$('[data-lost]',b);l&&(l.onclick=()=>{dl.lost=true;logA(`«${dl.title}»: отказ`);save();m.close();kit.toast('Отмечено как отказ')});
  const bk=$('[data-back]',b);bk&&(bk.onclick=()=>{dl.lost=false;save();m.close();kit.toast('Снова в работе')})});
  m.addEventListener('kit:close',()=>done&&done());return m};
const dealView=o=>({t:o.t||'Воронка',ic:'board',grp:'Работа',count:()=>st.deals.filter(d=>!d.lost&&d.stage===0).length,draw(el){let lost=false;
  const paint=()=>{const L=st.deals.filter(d=>!!d.lost===lost);
    $('.adl',el).innerHTML=lost?(L.length?`<ul class="acl2">${L.map(d=>`<li><button type="button" data-d="${d.id}"><span><b>${esc(d.title)}</b>${esc((cli(d.cl)||{}).name||'')}<small>${esc(dlab(d.t))}${d.sum?' · '+money(d.sum):''}</small></span><em>${badge('Отказ','lost')}</em></button></li>`).join('')}</ul>`:empty('Отказов нет')):
      `<div class="akb">${o.stages.map((s,i)=>{const X=L.filter(d=>d.stage===i).sort((a,b)=>b.t-a.t);const sum=X.reduce((a,d)=>a+(d.sum||0),0);return `<section class="akb-c"><header><b>${esc(s)}</b><span>${X.length}${sum?' · '+money(sum):''}</span></header>${X.map(d=>{const c=cli(d.cl)||{name:d.name||''};const late=d.next&&d.next.t&&d.next.t<day0();return `<article class="akb-i${d.site?' is-site':''}"><button type="button" class="akb-o" data-d="${d.id}"><b>${esc(d.title)}</b><span>${esc(c.name)}</span>${d.sum?`<em>${money(d.sum)}</em>`:''}${d.next&&(d.next.t||d.next.what)?`<small class="${late?'is-late':''}">${ic('clock')}${d.next.t?esc(dlab(d.next.t))+': ':''}${esc(d.next.what||'')}</small>`:''}${d.site?badge('С сайта','site'):''}</button><div class="akb-a">${i?`<button type="button" class="abt abt-2 abt-i" data-mv="-1" data-id="${d.id}" aria-label="На этап «${esc(o.stages[i-1])}»">${ic('left')}</button>`:''}${i<o.stages.length-1?`<button type="button" class="abt abt-2 abt-i" data-mv="1" data-id="${d.id}" aria-label="На этап «${esc(o.stages[i+1])}»">${ic('right')}</button>`:''}</div></article>`}).join('')||`<p class="akb-0">Пусто</p>`}</section>`}).join('')}</div>`;
    $$('[data-d]',el).forEach(b=>b.onclick=()=>openDeal(o,st.deals.find(d=>d.id===b.dataset.d),paint));
    $$('[data-mv]',el).forEach(b=>b.onclick=()=>{const d=st.deals.find(x=>x.id===b.dataset.id);d.stage=Math.max(0,Math.min(o.stages.length-1,d.stage+(+b.dataset.mv)));logA(`«${d.title}»: ${o.stages[d.stage].toLowerCase()}`);save();kit.toast(o.stages[d.stage],d.title);paint();counts()})};
  /* те же правила, что на сводке: договор = этап o.win и дальше, конверсия за всё время */
  const Wn=o.win??o.stages.length-2,A=st.deals.filter(d=>!d.lost),won=A.filter(d=>d.stage>=Wn),z=addD(day0(),-29);
  const conv=st.deals.length?Math.round(won.length/st.deals.length*100):0;
  el.innerHTML=`${kpi([['Новых за 7 дней',nf(st.deals.filter(d=>d.t>addD(day0(),-6)).length)],['В работе',nf(A.filter(d=>d.stage>0&&d.stage<o.stages.length-1).length)],[o.wonL||'Договоров за 30 дней',nf(won.filter(d=>d.t>z).length),money(won.filter(d=>d.t>z).reduce((a,d)=>a+(d.sum||0),0))],['Конверсия в '+(o.convL||'договор'),conv+'%','за всё время']])}
<div class="atb">${seg('l',[['0','Воронка'],['1','Отказы',st.deals.filter(d=>d.lost).length]],lost?1:0,'Вид')}<button type="button" class="abt" data-new>${ic('plus')}${esc(o.newT||'Заявка')}</button></div><div class="adl"></div><p class="ahint">${ic('spark')}${esc(o.hint||'Стрелками заявка переходит на следующий этап. Заявки с сайта попадают в первую колонку автоматически.')}</p>`;
  $('[data-seg=l]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;lost=b.dataset.v==='1';$$('[data-seg=l] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
  $('[data-new]',el).onclick=()=>newDeal(o,()=>render(cur));paint()}});
const newDeal=(o,done,pre={})=>{const m=dialog(o.newH||'Новая заявка',`<form class="ad-f" novalidate>${field('title','Что нужно',pre.title||'','text','required placeholder="'+esc(o.titlePh||'Например: расчёт')+'"')}${field('phone','Телефон','','tel','required autocomplete="off"')}${field('name','Имя','','text','required autocomplete="off"')}${field('sum',o.sumL||'Сумма, р. (если известна)','','number','min="0"')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Добавить</button></div></form>`,b=>{const f=$('form',b);
  if(pre.phone){f.elements.phone.value=telH(pre.phone);f.elements.name.value=pre.name||''}
  f.elements.phone.addEventListener('input',()=>{const c=cliByPhone(f.elements.phone.value);if(c&&!f.elements.name.value)f.elements.name.value=c.name});
  f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);const c=ensureCli(d.name.trim(),d.phone,'','Звонок');st.deals.unshift({id:uid('d'),t:Date.now(),cl:c.id,title:d.title.trim(),sum:+d.sum||0,stage:0,src:pre.src||'Звонок',next:{t:addD(day0(),1)+10*3600e3,what:'Связаться'}});logA('Новая заявка: '+d.title);save();m.close();kit.toast('Заявка добавлена');done&&done()})})};

/* ===== 10. Помощники для настроек демо ===== */
const ymd=t=>{const d=new Date(t);return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const hmix=x=>{x=(x^(x>>>7))*2654435761>>>0;return x};
const cliN=k=>st.clients[hs(k)%st.clients.length];
const resolveRes=(cal,x,names,t,min)=>{const R=cal.res();const v=(x.rows||[]).map(r=>String(r[1])).join(' | ');let i=R.findIndex(r=>v.includes(r.name));
  if(i<0)i=R.findIndex((r,k)=>(!names||names.includes(k))&&!busyRes(cal,k,t,min));return i<0?0:i};
const bookIn=(cal,x,c,o={})=>{if(!x.start){st.leads.unshift({id:uid('l'),t:x.t,cl:c&&c.id,name:c?c.name:x.name,phone:c&&c.phone,title:'Запись с сайта',msg:x.title||'',rows:x.rows,src:'Сайт',st:'new',site:1});return}
  const min=x.min||60,res=o.res!=null?o.res:resolveRes(cal,x,o.names,x.start,min);
  st.book.push({id:uid('a'),cal:cal.k,res,t:x.start,min,svc:o.svc||x.title||'Запись',price:o.price||0,cl:c&&c.id,name:c?c.name:x.name,st:'plan',src:'Сайт',site:1,paid:x.paid&&x.pay?x.pay:false,rows:[['Номер записи',String(x.no||'')]].concat(o.rows||[])});apc=null};
const ordIn=(o,x,c,mk)=>{const r={id:uid('o'),no:String(x.no||Math.floor(100000+Math.random()*899999)),t:x.t,cl:c&&c.id,name:x.name,items:(x.items||[]).map(i=>({t:i.t||i.n||'Товар',q:i.q||1,p:+i.p||0})),sum:+x.sum||0,ship:x.ship||'',pay:x.pay||'',paid:/paid/.test(x.st||'')||(x.step||0)>0&&/карт/i.test(x.pay||''),step:0,src:'Сайт',site:1,rows:x.rows||[]};
  if(!r.items.length)r.items=[{t:'Заказ с сайта',q:1,p:r.sum}];if(!r.sum)r.sum=ordSum(r);mk&&mk(r,x);st.orders.unshift(r)};
/* время заказа или заявки — в рабочие часы (9:00–21:30), не позже текущей минуты */
const wt=(t,a=9,b=21.5)=>{const d=new Date(t),h=d.getHours()+d.getMinutes()/60;if(h<a||h>b)t=day0(t)+(a+(h/24)*(b-a))*3600e3;if(t>Date.now()-5*MIN)t=addD(t,-1);return Math.round(t)};
/* история не короче двух месяцев с той же плотностью, чтобы «к прошлому месяцу» считалось честно; номера идут по времени */
const seedOrders=(r,o,n,days=34)=>{const P=o.products();const DD=Math.max(days,62),N=Math.round(n*DD/days);
  const F=Math.min(4,Math.max(1,Math.round(N/DD*1.5)));/* свежих заказов столько, сколько бывает за сутки */
  const ages=Array.from({length:N},(_,i)=>i<F?r()*.6:r()*DD).sort((a,b)=>a-b);
  for(let i=0;i<N;i++){const age=ages[i];const t=wt(Date.now()-age*DAY);n=N;
  const k=1+Math.floor(r()*r()*3),items=[];for(let j=0;j<k;j++){const p=pick(r,P);const q=p.q?p.q(r):1+(r()<.2?1:0);const ex=items.find(x=>x.t===p.n);ex?ex.q+=q:items.push({t:p.n,q,p:p.price})}
  const c=pick(r,st.clients);const last=o.flow.length-1;const step=age<.15?0:age<.6?Math.min(1,last):age<1.3?Math.min(2,last):last;
  const pay=pick(r,o.pays||['Картой онлайн','Картой онлайн','ЕРИП','При получении']);
  const rec={id:(o.idp||'o')+i,no:String((o.noBase||240000)+n-i),t,cl:c.id,items,ship:pick(r,o.ships||['Курьером']),pay,paid:/Картой|ЕРИП|Рассрочка/.test(pay)?r()<.95:step===last,step,src:srcPick(r),s:1};
  if(r()<.05&&step<last){rec.cancel=true}o.mk&&o.mk(rec,r,age);rec.sum=ordSum(rec);st.orders.push(rec)}st.orders.sort((a,b)=>b.t-a.t)};
const seedDeals=(r,o,n,days=40)=>{const L=o.stages.length;for(let i=0;i<n;i++){const age=i<3?r()*1.2:Math.pow(r(),1.2)*days;const t=wt(Date.now()-age*DAY);const c=pick(r,st.clients);
  let stage=age<1?0:Math.min(L-1,Math.floor(r()*Math.min(L,1+age/5)));const [title,lo,hi]=pick(r,o.titles);const sum=stage>=1||r()<.4?Math.round((lo+r()*(hi-lo))/10)*10:0;
  const d={id:'d'+i,t,cl:c.id,title,sum,stage,src:srcPick(r),s:1,next:stage<L-1?{t:addD(day0(),Math.round(r()*6)-1)+(10+Math.floor(r()*8))*3600e3,what:pick(r,o.nexts||['Позвонить','Отправить расчёт','Уточнить детали']),s:1}:null};
  if(stage<L-1&&age>12&&r()<.3)d.lost=true;o.mk&&o.mk(d,r);st.deals.push(d)}
  /* в демо в каждой колонке воронки есть хотя бы одна заявка */
  for(let k=1;k<L-1;k++){if(st.deals.some(d=>!d.lost&&d.stage===k))continue;const d=st.deals.find(x=>!x.lost&&x.stage===0&&Date.now()-x.t>2*DAY)||st.deals.find(x=>!x.lost&&x.stage>k);
    if(d){d.stage=k;if(!d.sum){const tt=o.titles.find(x=>x[0]===d.title)||o.titles[0];d.sum=Math.round((tt[1]+r()*(tt[2]-tt[1]))/10)*10}}}
  st.deals.sort((a,b)=>b.t-a.t)};
const todayList=(cal,n=6)=>{const L=dayAppts(cal,Date.now()).filter(a=>a.st!=='cancel'&&a.t+a.min*MIN>Date.now()).slice(0,n);const R=cal.res();
  return{t:'Сегодня',html:L.length?`<ul class="ahi">${L.map(a=>`<li><button type="button" class="alink" data-ta="${a.id}">${hm(a.t)} · ${esc((cli(a.cl)||{name:a.name||''}).name)}</button><span>${esc(a.svc)} · ${esc((R[a.res]||{}).name||'')}</span>${a.site?`<em>${badge('С сайта','site')}</em>`:''}</li>`).join('')}</ul>`:empty('На сегодня больше никого','Свободные окна видны в журнале'),
    act:`<button type="button" class="abt abt-2 abt-s" data-gov="${cal.k}">Журнал</button>`,wire:el=>$$('[data-ta]',el).forEach(b=>b.onclick=()=>{const a=dayAppts(cal,Date.now()).find(x=>x.id===b.dataset.ta);a&&openAppt(cal,a,()=>render('dash'))})}};
const calKpi=cal=>{const z=day0(),T=dayAppts(cal,z).filter(a=>a.st!=='cancel');let rev=0,n7=0;for(let i=-6;i<=0;i++)dayAppts(cal,addD(z,i)).forEach(a=>{if(a.st==='came'){rev+=a.price||0;n7++}});
  const R=cal.res(),h=hoursOf(cal,z);const load=h?Math.min(100,Math.round(T.reduce((s,a)=>s+a.min,0)/((h[1]-h[0])*R.length)*100)):0;
  const nc=st.clients.filter(c=>c.created>addD(z,-29)).length;
  return[['Записей сегодня',nf(T.length),nf(T.filter(a=>a.st==='plan'&&a.t>Date.now()).length)+' ещё впереди'],['Выручка за 7 дней',money(rev),nf(n7)+' '+ru(n7,'визит','визита','визитов')],['Загрузка сегодня',h?load+'%':'выходной','',load>85?'up':''],['Новых клиентов',nf(nc),'за 30 дней']]};
const calChart=cal=>{const z=day0(),v=[],l=[];for(let i=-14;i<=-1;i++){ /* 14 полных дней: сегодняшние визиты ещё впереди */const d=addD(z,i);v.push(dayAppts(cal,d).filter(a=>a.st==='came').reduce((s,a)=>s+(a.price||0),0));l.push(String(new Date(d).getDate()))}
  return{t:'Выручка за 14 дней',v,l,fmt:money,short:v=>v>=1000?(v/1000).toLocaleString('ru-RU')+' тыс.':nf(v),sub:'по визитам со статусом «Пришёл»'}};
const bdays=()=>{const z=new Date(),L=st.clients.filter(c=>{if(!c.bd)return false;for(let i=0;i<7;i++){const d=new Date(z);d.setDate(z.getDate()+i);if(d.getDate()===c.bd[0]&&d.getMonth()===c.bd[1])return true}return false});
  return L.length?[[`${L.length} ${ru(L.length,'клиент празднует','клиента празднуют','клиентов празднуют')} день рождения на неделе`,L.slice(0,3).map(c=>c.name).join(', ')+'. Поздравьте и предложите скидку','',()=>openClient(L[0])]]:[]};
const calBell=cal=>st.book.filter(a=>a.cal===cal.k&&a.site&&!a.seen).map(a=>[a.t-1,'С сайта: запись на '+dlab(a.t)+' '+hm(a.t),(cli(a.cl)||{}).name||'',()=>{a.seen=1;save();go(cal.k,{d:day0(a.t),a:a.id})}]);
const calFind=(cal,q)=>st.book.filter(a=>a.cal===cal.k&&((cli(a.cl)||{}).name||'').toLowerCase().includes(q)).slice(0,3).map(a=>['Запись',(cli(a.cl)||{}).name,dlab(a.t)+' '+hm(a.t),()=>go(cal.k,{d:day0(a.t),a:a.id})]);
/* общий каркас для сайтов с записью */
const mix=(B,x)=>{const R=Object.assign({},B,x,{att:B.att||x.att,seed:B.seed||x.seed,fromLead:B.fromLead||x.fromLead});
  /* bell2, find2, exports2 дополняют общие, bell, find, exports заменяют */
  if(x.bell2){const b=R.bell;R.bell=()=>(b?b():[]).concat(x.bell2())}if(x.find2){const f=R.find;R.find=(q,qd)=>(f?f(q,qd):[]).concat(x.find2(q,qd))}if(x.exports2)R.exports=(R.exports||[]).concat(x.exports2);return R};
const bookingCfg=(cal,x)=>{V[cal.k]=calView(cal);return mix({nav:['dash',cal.k,'inbox','clients',...(x.mid||[]),'reviews','stats','settings'],
  kpi:()=>calKpi(cal),chart:()=>calChart(cal),today:()=>todayList(cal),cstat:c=>calStat(cal,c),history:c=>calHist(cal,c),
  att:()=>{const L=[];const tm=dayAppts(cal,addD(day0(),1)).filter(a=>a.st==='plan');if(tm.length)L.push([`Завтра ${tm.length} ${ru(tm.length,'запись','записи','записей')}`,'Клиентам уйдёт напоминание в 10:00, ответы «не приду» появятся здесь','',()=>go(cal.k,{d:addD(day0(),1)})]);
    const ns=[];for(let i=-3;i<=-1;i++)dayAppts(cal,addD(day0(),i)).forEach(a=>a.st==='noshow'&&ns.push(a));if(ns.length)L.push([`${ns.length} ${ru(ns.length,'клиент не пришёл','клиента не пришли','клиентов не пришли')} за 3 дня`,'Позвоните и предложите другое время','warn',()=>openClient(cli(ns[0].cl)||st.clients[0])]);
    return L.concat(bdays()).concat(x.att?x.att():[])},
  bell:()=>calBell(cal),find:(q)=>calFind(cal,q),fromBook:(b,c)=>x.fromBook(b,c),quick:[['Записать клиента','plus',()=>apptForm(cal,{t:Date.now()},t=>go(cal.k,{d:day0(t)}))],['Журнал','cal',()=>go(cal.k)]],
  exports:[['Записи за 30 дней',()=>{const L=[];for(let i=-29;i<=13;i++)L.push(...dayAppts(cal,addD(day0(),i)));csv('zapisi',['Дата','Время',cal.resL,cal.svcL||'Услуга','Клиент','Телефон','Стоимость, р.','Статус','Источник'],L.map(a=>{const c=cli(a.cl)||{};return [new Date(a.t).toLocaleDateString('ru-RU'),hm(a.t),(cal.res()[a.res]||{}).name,a.svc,c.name||a.name,telH(c.phone),a.price||'',AST[a.st][0],a.src||'']}))}]],
  unitMany:'записей',pushT:'запись'},x)};

/* ===== 11. Настройки демо: онлайн-запись ===== */
const CF={};
CF.salon=()=>{const ppl=gv('ppl')||[],svc=gv('svc')||[],times=gv('times')||['9:00','10:30','12:00','13:30','15:00','16:30','18:00','19:30'];
  const SV=svc.flatMap((g,gi)=>g.p.map((p,i)=>({k:'s'+gi+'-'+i,n:p[0],g:g.t,price:num(p[1]),from:/от/.test(p[1]),min:p[2],who:ppl.map((x,k)=>x[7].includes(p[0])?k:-1).filter(k=>k>=0)})));
  const cal={k:'zapis',t:'Журнал записи',resL:'Мастер',res:()=>ppl.map(p=>({name:p[0],sub:p[1].split(',')[0],color:p[2]})),open:[540,1260],step:30,svc:()=>SV,
    /* те же занятые окна, что видит клиент на сайте: формула busy() из salon/index.html */
    gen:(z,d)=>{const L=[];const bz=(mi,ti)=>hmix((mi+1)*7919+(d+1)*104729+(ti+1)*1299709)%3===0;
      ppl.forEach((p,mi)=>{const can=SV.filter(s=>s.who.includes(mi));if(!can.length)return;
        /* подряд занятые окна (по 1,5 часа) — одна длинная запись: окрашивание на 4 часа занимает несколько окон */
        for(let ti=0;ti<times.length;){if(!bz(mi,ti)){ti++;continue}let k=1;while(ti+k<times.length&&bz(mi,ti+k))k++;
          const x=hmix((mi+1)*7919+(d+1)*104729+(ti+1)*1299709);const fit=can.filter(s=>smin(s)<=k*90);const s=(fit.length?fit:can)[x%(fit.length||can.length)];
          const id='sa'+mi+'-'+ymd(z)+'-'+ti;const mn=Math.min(smin(s),k*90);L.push({id,res:mi,t:z+toMin(times[ti])*MIN,min:mn,svc:s.n,price:spr(s),cl:cliN(id).id,src:srcPick(rng(id))});ti+=Math.max(1,Math.ceil(mn/90))}});return L}};
  V.uslugi=svcView(SV);V.sert=sertView();
  return bookingCfg(cal,{side:'dark',owner:['Вера Чёлкина','Владелица студии'],staff:[['Ольга','Колорист','Своё расписание и клиенты'],['Катя','Администратор','Записи, заявки и клиенты']],roles:['Администратор','Мастер','Бухгалтер'],
    mid:['uslugi','sert'],hello:()=>'Сегодня работают '+ppl.length+' '+ru(ppl.length,'мастер','мастера','мастеров')+'.',tryIt:'Запишитесь на сайте',cunit:'Визитов',
    fromBook:(b,c)=>{const rw=Object.fromEntries(b.rows||[]);const s=SV.find(z=>z.n===rw['Услуга'])||SV[0];bookIn(cal,b,c,{svc:s.n,price:spr(s),names:s.who})},
    rev:[['Ольга сделала идеальный блонд без желтизны, держится уже месяц. Записалась снова.',5],['Удобно, что на сайте видно свободное время мастера. Записалась за минуту ночью.',5],['Маникюр отличный, но пришлось подождать 10 минут.',4],['Мария постригла лучше, чем я объяснила. Спасибо!',5],['Хотелось бы парковку рядом, а так всё хорошо.',4],['Подарила маме сертификат, она в восторге от ухода за лицом.',5]],
    integ:[['Онлайн-запись','Окна мастеров на сайте, напоминания клиентам','on']],notifC:[['Подтверждение записи','SMS сразу после записи'],['Напоминание','За сутки и за 2 часа до визита'],['Просьба оставить отзыв','Через 3 часа после визита'],['Поздравление с днём рождения','Со скидкой 15% на неделю']]})};
CF.dental=()=>{const Dd=gv('D')||[],P=gv('P')||[],SP=gv('SP')||[],T=gv('T')||[];const HR=gv('HR')||[[600,960],[480,1260],[480,1260],[480,1260],[480,1260],[480,1260],[540,1080]];
  const SV=P.flatMap((g,gi)=>g[2].map((p,i)=>({k:'p'+gi+'-'+i,n:p[0],g:g[0],sub:p[1],price:p[2],min:gi===1?60:gi===2?60:gi===0?60:45,who:Dd.map((d,k)=>SP[gi]&&d[1]===SP[gi][0]?k:-1).filter(k=>k>=0)})));
  const cal={k:'priyom',t:'Расписание врачей',resL:'Врач',svcL:'Приём',res:()=>Dd.map(d=>({name:d[0],sub:d[1],color:d[4]})),open:t=>HR[new Date(t).getDay()],step:30,svc:()=>SV,
    /* те же занятые слоты, что на сайте: busy() и off() из dental/index.html */
    gen:(z,dd)=>{const L=[],dt=new Date(z),wd=dt.getDay(),[o,c]=HR[wd];Dd.forEach((doc,di)=>{if(wd===0&&di%2===1)return;const can=SV.filter(s=>s.who.includes(di));if(!can.length)return;
      T.forEach((tt,ti)=>{const m=toMin(tt);if(m<o||m+60>c)return;let x=(di+3)*7919+(dt.getDate()+1)*104729+(ti+1)*1299709;x=hmix(x);if(x%5>=2)return;
        const s=can[x%can.length];const id='dn'+di+'-'+ymd(z)+'-'+ti;L.push({id,res:di,t:z+m*MIN,min:Math.min(60,smin(s)),svc:s.n,price:spr(s),cl:cliN(id).id,src:srcPick(rng(id))})})});return L},
    extra:(a,c)=>{const r=rng('an'+a.id);const has=a.site?!!a.anketa:r()<.7;if(!has)return `<div class="ad-box is-warn"><b>Анкета не заполнена</b><span>Отправим ссылку в SMS, пациент заполнит за 3 минуты до приёма.</span><button type="button" class="abt abt-2 abt-s" onclick="kit.toast('Ссылка на анкету отправлена','SMS на ${telH(c.phone)}')">Отправить анкету</button></div>`;
      const al=r()<.2?'на лидокаин':'нет',hr=r()<.15?'гипертония, принимает лекарства':'нет';return `<div class="ad-box"><b>Анкета здоровья заполнена онлайн</b><dl class="ad-dl"><dt>Аллергия</dt><dd>${al}</dd><dt>Хронические заболевания</dt><dd>${hr}</dd><dt>Беспокоит</dt><dd>${pick(r,['ноет зуб при холодном','плановый осмотр','кровоточат дёсны','хочу отбелить зубы','скол на переднем зубе'])}</dd><dt>Волнение</dt><dd>${pick(r,['спокоен','немного волнуется — объяснять каждый шаг','сильно боится, нужен перерыв'])}</dd></dl></div>`}};
  V.uslugi=svcView(SV,{t:'Прайс',hint:'Цены совпадают с прайсом на сайте. Длительность приёма учитывается в расписании врачей, скрытая услуга пропадает из поиска по прайсу.'});
  return bookingCfg(cal,{side:'light',owner:['Глеб Резцов','Главный врач'],staff:[['Ирина Ковальчук','Врач','Своё расписание и карты пациентов'],['Алла','Администратор','Расписание, заявки и пациенты']],roles:['Администратор','Врач','Ассистент','Бухгалтер'],staffNote:'Администратор видит расписание всех врачей, врач — только своих пациентов и анкеты.',
    mid:['uslugi'],cunit:'Приёмов',hello:()=>{const n=dayAppts(cal,Date.now()).filter(a=>a.st!=='cancel').length;return n?'Сегодня '+n+' '+ru(n,'приём','приёма','приёмов')+'.':'Сегодня приёмов нет.'},tryIt:'Запишитесь на приём на сайте',
    att:()=>{const L=dayAppts(cal,addD(day0(),1)).filter(a=>a.st==='plan'&&!(a.site?a.anketa:rng('an'+a.id)()<.7));return L.length?[[`${L.length} ${ru(L.length,'пациент','пациента','пациентов')} на завтра без анкеты`,'Отправьте ссылку: врач заранее увидит аллергии и жалобы','',()=>go('priyom',{d:addD(day0(),1)})]]:[]},
    fromBook:(b,c)=>{const rw=Object.fromEntries(b.rows||[]);const doc=Dd.findIndex(d=>String(rw['Врач']||'').startsWith(d[0]));const s=SV.find(z=>(b.title||'').startsWith(z.n))||SV.find(z=>z.who.includes(doc))||SV[0];bookIn(cal,b,c,{res:doc>=0?doc:undefined,svc:(b.title||s.n).split(' · ')[0],price:spr(s),names:s.who})},
    rev:[['Лечили канал под микроскопом, ни капли не больно. Ирина всё объясняла.',5],['Записался на сайте на 8 утра, приняли минута в минуту.',5],['Чистка хорошая, но цену на отбеливание сказали только на месте.',4],['Ребёнок не боялся, врач нашла подход. Придём ещё.',5],['Анкету заполнил дома, на приёме не тратили время.',5]],
    funnel:['Посетители','Открыли прайс','Выбрали врача','Записались'],notifC:[['Подтверждение записи','SMS сразу после записи'],['Анкета здоровья','Ссылка за сутки до первого приёма'],['Напоминание','За сутки и за 2 часа'],['Повторный осмотр','Через 6 месяцев после гигиены']]})};
CF.autoservice=()=>{const jobs=gv('jobs')||[],hrs=gv('hrs')||[];const BX=[['Бокс 1','подъёмник, ТО'],['Бокс 2','подъёмник, тормоза'],['Бокс 3','шиномонтаж, развал'],['Бокс 4','диагностика, электрика']];
  const SV=jobs.map((j,i)=>({k:'j'+i,n:j[0],price:j[1],min:Math.max(30,Math.round(j[2]*60/30)*30),g:'Работы'}));
  const CARS=['Volkswagen Passat B6','Renault Logan','Škoda Octavia A7','Kia Rio','Toyota Camry','Lada Vesta','Hyundai Solaris','Geely Coolray','Opel Astra H','Ford Focus 2','BMW 5 E60','Audi A4 B8','Mazda 6','Chery Tiggo 7'];
  const car=id=>{const r=rng('car'+id);return[pick(r,CARS),String(1000+Math.floor(r()*8999))+' '+pick(r,['AB','AE','AK','AM','AO','AH','AI','AX'])+'-'+pick(r,['7','5','1','2','6']),nf(60+Math.floor(r()*240))+' тыс. км']};
  const cal={k:'zapis',t:'Посты и запись',resL:'Пост',svcL:'Работы',res:()=>BX.map(b=>({name:b[0],sub:b[1]})),open:t=>new Date(t).getDay()===0?null:[480,1200],step:60,svc:()=>SV,
    stL:{plan:['Записан','plan'],came:['Выдан','done'],noshow:['Не приехал','lost'],cancel:['Отменена','off']},
    /* как на сайте: seed по дате, занятый час = все посты, на свободных — часть постов */
    gen:(z)=>{const dt=new Date(z);if(dt.getDay()===0)return[];const L=[];let sd=dt.getDate()*31+7;const busy=hrs.map(()=>{sd=sd*16807%2147483647;return sd%3===0});const used=BX.map(()=>0);
      hrs.forEach((h,hi)=>{const m=toMin(h);BX.forEach((b,bi)=>{if(used[bi]>m)return;const r=rng('as'+ymd(z)+hi+bi);if(!(busy[hi]?r()<.85:r()<.3))return;const s=SV[(bi===2?[4,5]:bi===3?[1,6]:[0,2,3,7])[Math.floor(r()*(bi>1?2:bi?3:4))]]||SV[0];const mn=smin(s);if(m+mn>1200)return;used[bi]=m+mn;
        const id='as'+bi+'-'+ymd(z)+'-'+hi;L.push({id,res:bi,t:z+m*MIN,min:mn,svc:s.n,price:spr(s),cl:cliN(id).id,src:srcPick(r)})})});return L},
    extra:(a)=>{const [m,pl,km]=car(a.id),r=rng('pt'+a.id);const parts=a.svc.includes('масл')?[['Масло 5W-30, 4 л',58],['Фильтр масляный',14]]:a.svc.includes('колод')?[['Колодки передние',96]]:a.svc.includes('ГРМ')?[['Комплект ГРМ с помпой',310]]:a.svc.includes('жидк')?[['Тормозная жидкость DOT4, 1 л',16]]:[];
      return `<div class="ad-box"><b>Заказ-наряд № ${1200+hs(a.id)%800}</b><dl class="ad-dl"><dt>Автомобиль</dt><dd>${esc(m)}</dd><dt>Госномер</dt><dd>${esc(pl)}</dd><dt>Пробег</dt><dd>${km}</dd><dt>Работы</dt><dd>${esc(a.svc)} — ${money(a.price||0)}</dd>${parts.map(p=>`<dt>Запчасти</dt><dd>${esc(p[0])} — ${money(p[1])}</dd>`).join('')}<dt>Итого</dt><dd><b>${money((a.price||0)+parts.reduce((s,p)=>s+p[1],0))}</b></dd></dl><button type="button" class="abt abt-2 abt-s" onclick="kit.toast('Заказ-наряд отправлен','Ссылка в SMS клиенту, можно согласовать работы')">Отправить клиенту на согласование</button></div>`}};
  V.raboty=svcView(SV,{t:'Работы и цены',hideL:'В калькуляторе',hint:'По этим ценам считает калькулятор работ на сайте. Время в боксе определяет, сколько поста займёт запись.'});
  return bookingCfg(cal,{side:'dark',owner:['Степан Гайкин','Владелец'],staff:[['Игорь','Мастер-приёмщик','Запись, заказ-наряды и клиенты'],['Вадим','Механик','Свой пост и заказ-наряды']],roles:['Мастер-приёмщик','Механик','Бухгалтер'],staffNote:'Приёмщик видит все посты и цены, механик — только свой пост и список работ.',
    mid:['raboty'],cunit:'Визитов',tryIt:'Запишитесь в бокс на сайте',hello:()=>new Date().getDay()===0?'Сегодня выходной.':'Сервис открыт до 20:00.',
    fromBook:(b,c)=>{const rw=Object.fromEntries(b.rows||[]);const s=SV.find(z=>String(rw['Работы']||'').toLowerCase().includes(z.n.toLowerCase()))||SV[0];bookIn(cal,b,c,{svc:rw['Работы']||s.n,price:num(rw['Стоимость'])||spr(s),rows:rw['Машина']?[['Машина',rw['Машина']]]:[]})},
    rev:[['Поменяли колодки за 40 минут, старые показали. Честно.',5],['Записался в бокс на сайте, приехал — сразу загнали.',5],['Диагностика понятная, объяснили, что срочно, а что подождёт.',5],['Дороговато на ГРМ, но сделали качественно.',4],['Удобно, что заказ-наряд приходит в телефон.',5]],
    funnel:['Посетители','Посчитали ремонт','Выбрали время','Записались']})};
CF.fitness=()=>{const G=gv('G')||[],CO=gv('CO')||[],DIR=gv('DIR')||{},FQ=gv('FQ')||[],PD=gv('PD')||[];
  const mins=t=>toMin(t),ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  /* занятость групп — формула others() из fitness/index.html, плюс записи с сайта (planka-bookings) */
  const taken=(z,g)=>{const d=new Date(z),di=Math.round((z-day0())/DAY);let x=(d.getDate()+7)*7919+mins(g.t)*104729+g.n.length*1299709;x=hmix(x);const base=Math.round(g.cap*(.35+(x%60)/100));return Math.min(g.cap,base+(di>=0&&di<2?2:0))};
  const mine=()=>{try{return JSON.parse(localStorage.getItem('planka-bookings'))||{}}catch(e){return{}}};
  const cls=z=>{const w=new Date(z).getDay()||7;return G.filter(g=>g.w===w).sort((a,b)=>mins(a.t)-mins(b.t)).map(g=>{const k=ds(new Date(z))+'|'+g.t+'|'+g.n,my=mine()[k],o=(st.x.cls||{})[k]||{};
    const n=Math.min(g.cap,taken(z,g)+(my&&my.s==='in'?1:0)+(o.add||[]).length);return{k,g,t:z+mins(g.t)*MIN,n,my,o,wait:n>=g.cap?(hs(k)%3)+(my&&my.s==='wait'?1:0):(my&&my.s==='wait'?1:0)}})};
  const people=c=>{const r=rng(c.k),L=[];const idx=new Set();while(L.length<c.n-(c.my&&c.my.s==='in'?1:0)-(c.o.add||[]).length){const i=Math.floor(r()*st.clients.length);if(idx.has(i))continue;idx.add(i);L.push(st.clients[i])}
    (c.o.add||[]).forEach(id=>{const x=cli(id);x&&L.push(x)});if(c.my&&c.my.s==='in'){const u=(()=>{try{return JSON.parse(localStorage.getItem('planka-user'))}catch(e){return null}})()||kit.user&&kit.user();L.push({id:'site',name:(u&&(u.name||u.n))||'Клиент с сайта',phone:u&&(u.phone||u.p)||'',site:1})}return L};
  const openCls=(c,done)=>{const P=people(c),a=c.o.att||{},past=c.t<Date.now();const m=drawer(`${esc(c.g.n)}, ${hm(c.t)}`,`<div class="ad-meta">${badge((DIR[c.g.d]||['Занятие'])[0],'plan')}${c.o.cancel?badge('Отменено','off'):''}<span>${esc(dfull(c.t))} · ${c.g.m} мин · ${esc((CO[c.g.c]||[''])[0])}</span></div>
${kpi([['Записано',c.n+' из '+c.g.cap],['Лист ожидания',nf(c.wait)],[past?'Пришли':'Свободно',past?nf(P.filter((p,i)=>a[p.id]!==false&&(rng(c.k+i)()>.1)).length):nf(Math.max(0,c.g.cap-c.n))]])}
<h4 class="ad-h4">${past?'Отметьте, кто пришёл':'Участники'}</h4><ul class="apl">${P.map((p,i)=>`<li><label class="ack"><input type="checkbox" data-p="${p.id}"${(a[p.id]??(past?rng(c.k+i)()>.1:true))?' checked':''}${past?'':' disabled'}><span>${esc(p.name)}${p.site?badge('С сайта','site'):''}</span></label>${p.phone?`<a href="tel:${telD(p.phone)}" aria-label="Позвонить ${esc(p.name)}">${ic('ph')}</a>`:''}</li>`).join('')}</ul>
<div class="ad-a">${past?'':`<button type="button" class="abt abt-2" data-add${c.n>=c.g.cap?' disabled':''}>${ic('plus')}Записать клиента</button><button type="button" class="abt abt-2" data-cn>${c.o.cancel?'Вернуть занятие':'Отменить занятие'}</button>`}<button type="button" class="abt" data-kit-close>Готово</button></div>`,(b,mm)=>{
    $$('[data-p]',b).forEach(i=>i.onchange=()=>{st.x.cls=st.x.cls||{};const o=st.x.cls[c.k]=st.x.cls[c.k]||{};o.att=o.att||{};o.att[i.dataset.p]=i.checked;save()});
    const ad=$('[data-add]',b);ad&&(ad.onclick=()=>{mm.close();setTimeout(()=>{const m2=dialog('Записать на «'+c.g.n+'»',`<form class="ad-f" novalidate>${field('phone','Телефон','','tel','required autocomplete="off"')}${field('name','Имя','','text','required autocomplete="off"')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Записать</button></div></form>`,bx=>{const f=$('form',bx);f.elements.phone.addEventListener('input',()=>{const x=cliByPhone(f.elements.phone.value);if(x&&!f.elements.name.value)f.elements.name.value=x.name});
      f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);const x=ensureCli(d.name.trim(),d.phone,'','Звонок');st.x.cls=st.x.cls||{};const o=st.x.cls[c.k]=st.x.cls[c.k]||{};o.add=(o.add||[]).concat(x.id);save();m2.close();kit.toast('Записан',x.name+' · '+c.g.n);done&&done()})})},280)});
    const cn=$('[data-cn]',b);cn&&(cn.onclick=async()=>{const on=!c.o.cancel;if(on&&!(await ask('Отменить занятие?',`Всем ${c.n} участникам уйдёт SMS, абонементы не спишутся.`,'Отменить')))return;st.x.cls=st.x.cls||{};const o=st.x.cls[c.k]=st.x.cls[c.k]||{};o.cancel=on;save();mm.close();kit.toast(on?'Занятие отменено':'Занятие вернули в расписание',on?'Участники получили SMS':'')})});
    m.addEventListener('kit:close',()=>done&&done())};
  V.raspisanie={t:'Расписание групп',ic:'cal',grp:'Работа',draw(el){let dt=day0();const paint=()=>{const L=cls(dt);const wk=addD(dt,-((new Date(dt).getDay()+6)%7));
    el.innerHTML=`<div class="acal"><div class="acal-h"><div class="acal-nav"><button type="button" class="abt abt-2 abt-i" data-sh="-7" aria-label="Неделя назад">${ic('left')}</button><button type="button" class="abt abt-2" data-sh="0">Сегодня</button><button type="button" class="abt abt-2 abt-i" data-sh="7" aria-label="Неделя вперёд">${ic('right')}</button><b>${esc(dfull(dt))}</b><span class="mut">${L.length} ${ru(L.length,'занятие','занятия','занятий')}, ${L.reduce((s,c)=>s+c.n,0)} ${ru(L.reduce((s,c)=>s+c.n,0),'место','места','мест')} занято</span></div>
<div class="acal-wk">${Array.from({length:7},(_,i)=>{const d=addD(wk,i),x=new Date(d);return `<button type="button" data-d="${d}" aria-pressed="${d===dt}"${d===day0()?' class="is-today"':''}><small>${WD[x.getDay()]}</small><b>${x.getDate()}</b><i>${cls(d).length}</i></button>`}).join('')}</div></div>
<div class="acal-b">${L.length?`<ul class="acl2 acls">${L.map((c,i)=>`<li class="${c.o.cancel?'is-cancel':c.t+c.g.m*MIN<Date.now()?'is-came':''}"><button type="button" data-c="${i}"><time>${c.g.t}<small>${c.g.m} мин</small></time><span><b>${esc(c.g.n)}</b>${esc((CO[c.g.c]||[''])[0])} · ${'●'.repeat(c.g.l)}${'○'.repeat(3-c.g.l)}<small><i class="acap" style="--p:${c.n/c.g.cap*100}%;--c:${(DIR[c.g.d]||[0,'#c6f432'])[1]}"></i>${c.n} из ${c.g.cap}${c.wait?' · ожидают '+c.wait:''}</small></span><em>${c.o.cancel?badge('Отменено','off'):c.my?badge('С сайта','site'):c.n>=c.g.cap?badge('Мест нет','warn'):badge('Есть места','done')}</em></button></li>`).join('')}</ul>`:empty('Занятий нет')}</div></div><p class="ahint">${ic('spark')}Места и лист ожидания — те же, что видит клиент на сайте. Нажмите на занятие, чтобы отметить посещения.</p>`;
    $$('[data-sh]',el).forEach(b=>b.onclick=()=>{const v=+b.dataset.sh;dt=v?addD(dt,v):day0();paint()});$$('[data-d]',el).forEach(b=>b.onclick=()=>{dt=+b.dataset.d;paint()});$$('[data-c]',el).forEach(b=>b.onclick=()=>openCls(L[+b.dataset.c],paint))};paint()}};
  const AB=()=>st.x.abon||(st.x.abon=st.clients.slice(0,34).map((c,i)=>{const r=rng('ab'+c.id),f=Math.floor(r()*FQ.length),p=Math.floor(r()*Math.min(3,PD.length));const from=addD(day0(),-Math.floor(r()*30*(PD[p]||[1])[0])),till=addD(from,30*((PD[p]||[1])[0]));const tot=FQ[f]&&FQ[f][0]?Math.round(FQ[f][0]*4.3*(PD[p]||[1])[0]):0;
    return{id:'ab'+i,cl:c.id,f,p,from,till,tot,left:tot?Math.max(0,Math.round(tot*(till-Date.now())/(till-from)+r()*2-1)):null,frz:r()<.06,s:1}}));
  const abPrice=(f,p)=>{const F=FQ[f]||[0,'',' ',0],Pp=PD[p]||[1,'','',1];return Math.round((F[0]?F[0]*4.3*F[3]:189)*Pp[0]*Pp[3])};
  V.abon={t:'Абонементы',ic:'tag',grp:'Клиенты',draw(el){const L=AB(),z=day0();const act=L.filter(a=>a.till>=z&&!a.frz),soon=L.filter(a=>a.till>=z&&a.till<addD(z,7));
    el.innerHTML=`${kpi([['Активных',nf(act.length)],['Заканчиваются за 7 дней',nf(soon.length),'предложите продление',soon.length?'warn':''],['Заморожено',nf(L.filter(a=>a.frz).length)],['Продано за месяц',money(L.filter(a=>a.from>addD(z,-30)).reduce((s,a)=>s+abPrice(a.f,a.p),0))]])}
${tbl([['Клиент'],['Абонемент'],['Стоимость','','r nw'],['Действует до','','nw'],['Осталось','','nw'],['','','r']],L.sort((a,b)=>a.till-b.till).map(a=>{const c=cli(a.cl)||{};const F=FQ[a.f]||['','—','',0],end=a.till<z;return[`<button type="button" class="alink" data-cl="${a.cl}">${esc(c.name)}</button>`,`${esc(F[1])} ${esc(F[2])}<small class="mut">${esc((PD[a.p]||['',''])[1])}</small>`,money(abPrice(a.f,a.p)),`${new Date(a.till).toLocaleDateString('ru-RU')}${a.frz?badge('Заморожен','off'):end?badge('Закончился','lost'):a.till<addD(z,7)?badge('Скоро конец','warn'):''}`,a.tot?a.left+' из '+a.tot:'безлимит',`<div class="ad-a ad-r"><button type="button" class="abt abt-2 abt-s" data-ext="${a.id}">Продлить</button><button type="button" class="abt abt-2 abt-s" data-frz="${a.id}">${a.frz?'Разморозить':'Заморозить'}</button></div>`]}))}
<p class="ahint">${ic('spark')}Стоимость считается так же, как калькулятор абонемента на сайте.</p>`;
    $$('[data-cl]',el).forEach(b=>b.onclick=()=>openClient(cli(b.dataset.cl)));
    $$('[data-ext]',el).forEach(b=>b.onclick=()=>{const a=L.find(x=>x.id===b.dataset.ext);const base=Math.max(a.till,day0());a.till=addD(base,30*((PD[a.p]||[1])[0]));if(a.tot)a.left+=a.tot;save();kit.toast('Абонемент продлён','До '+new Date(a.till).toLocaleDateString('ru-RU')+', счёт в ЕРИП отправлен клиенту');render('abon')});
    $$('[data-frz]',el).forEach(b=>b.onclick=()=>{const a=L.find(x=>x.id===b.dataset.frz);a.frz=!a.frz;if(!a.frz)a.till=addD(a.till,7);save();kit.toast(a.frz?'Абонемент заморожен':'Абонемент разморожен',a.frz?'Дни не сгорают':'Срок продлён на 7 дней заморозки');render('abon')})}};
  const allCls=(a,b)=>{const L=[];for(let i=a;i<=b;i++)L.push(...cls(addD(day0(),i)));return L};
  return{side:'dark',owner:['Марат Планкин','Основатель студии'],nav:['dash','raspisanie','abon','inbox','clients','reviews','stats','settings'],cunit:'Занятий',unitMany:'записей',pushT:'запись на занятие',
    staff:[['Алексей Шпак','Тренер','Свои группы и посещения'],['Света','Администратор','Расписание, абонементы и клиенты']],roles:['Администратор','Тренер','Бухгалтер'],staffNote:'Администратор видит всё расписание и абонементы, тренер — только свои группы и посещения.',
    hello:()=>{const L=cls(day0());return L.length?'Сегодня '+L.length+' '+ru(L.length,'занятие','занятия','занятий')+'.':'Сегодня занятий нет.'},tryIt:'Запишитесь на занятие на сайте',
    kpi:()=>{const T=cls(day0()),W=allCls(-6,0),tk=W.reduce((s,c)=>s+c.n,0),cp=W.reduce((s,c)=>s+c.g.cap,0);const A=AB().filter(a=>a.till>=day0());return[['Занятий сегодня',nf(T.length),nf(T.reduce((s,c)=>s+c.n,0))+' участников'],['Заполняемость',Math.round(tk/Math.max(1,cp)*100)+'%','за 7 дней'],['Активных абонементов',nf(A.length)],['Лист ожидания',nf(T.reduce((s,c)=>s+c.wait,0)),'на сегодня']]},
    chart:()=>{const v=[],l=[];for(let i=-13;i<=0;i++){const d=addD(day0(),i);v.push(cls(d).reduce((s,c)=>s+c.n,0));l.push(String(new Date(d).getDate()))}return{t:'Посещения за 14 дней',v,l,fmt:v=>nf(v)+' '+ru(v,'человек','человека','человек')}},
    today:()=>{const L=cls(day0()).filter(c=>c.t+c.g.m*MIN>Date.now());return{t:'Сегодня',html:L.length?`<ul class="ahi">${L.slice(0,6).map(c=>`<li><b>${c.g.t} · ${esc(c.g.n)}</b><span>${esc((CO[c.g.c]||[''])[0])} · ${c.n} из ${c.g.cap}</span>${c.my?`<em>${badge('С сайта','site')}</em>`:''}</li>`).join('')}</ul>`:empty('Занятия на сегодня закончились'),act:`<button type="button" class="abt abt-2 abt-s" data-gov="raspisanie">Расписание</button>`}},
    att:()=>{const s=AB().filter(a=>a.till>=day0()&&a.till<addD(day0(),7));const full=cls(addD(day0(),1)).filter(c=>c.n>=c.g.cap);return(s.length?[[`${s.length} ${ru(s.length,'абонемент заканчивается','абонемента заканчиваются','абонементов заканчиваются')} на неделе`,'Предложите продление со скидкой','warn',()=>go('abon')]]:[]).concat(full.length?[[`Завтра без мест: ${full.map(c=>c.g.n).slice(0,2).join(', ')}`,'Можно открыть ещё одну группу','',()=>go('raspisanie')]]:[]).concat(bdays())},
    cstat:c=>{let n=0;const L=allCls(-30,0);L.forEach(x=>{if(people(x).some(p=>p.id===c.id))n++});const a=AB().find(x=>x.cl===c.id);return{n,sum:a?abPrice(a.f,a.p):n*Math.round((FQ[0]||[0,'','',14])[3]),last:n?Date.now()-DAY:0}} /* без абонемента: разовые по цене занятия из абонемента */,
    history:c=>{const a=AB().find(x=>x.cl===c.id);return a?[[a.from,'Абонемент: '+(FQ[a.f]||['',''])[1]+' '+(FQ[a.f]||['','',''])[2],(PD[a.p]||['',''])[1]+' · '+money(abPrice(a.f,a.p))]]:[]},
    quick:[['Расписание','cal',()=>go('raspisanie')],['Абонементы','tag',()=>go('abon')]],
    exports:[['Абонементы',()=>csv('abonementy',['Клиент','Телефон','Абонемент','Срок','Стоимость, р.','Действует до','Осталось занятий'],AB().map(a=>{const c=cli(a.cl)||{};return[c.name,telH(c.phone),(FQ[a.f]||['',''])[1],(PD[a.p]||['',''])[1],abPrice(a.f,a.p),new Date(a.till).toLocaleDateString('ru-RU'),a.tot?a.left:'безлимит']}))]],
    funnel:['Посетители','Открыли расписание','Выбрали занятие','Записались'],
    rev:[['Записываюсь на растяжку через сайт, всегда видно, сколько мест осталось.',5],['Тренер Алексей ставит технику с нуля, спина больше не болит.',5],['На вечерние группы не попасть, хорошо, что есть лист ожидания.',4],['Душевые маленькие, а в остальном отлично.',4],['Йога у Елены — лучшее, что было со мной за год.',5]]}};

/* ===== 12. Настройки демо: интернет-магазины ===== */
const STREETS=['ул. Притыцкого','пр. Независимости','ул. Сурганова','ул. Кальварийская','пр. Победителей','ул. Есенина','ул. Филимонова','ул. Рафиева','ул. Лобанка','пр. Дзержинского','ул. Каменногорская','ул. Немига','ул. Богдановича','ул. Якуба Коласа','ул. Мазурова'];
const addr=r=>pick(r,STREETS)+', '+(1+Math.floor(r()*120))+(r()<.7?', кв. '+(1+Math.floor(r()*180)):'');
const shopCfg=(o,x)=>{V.zakazy=ordView(o);if(x.catV)V.tovary=x.catV;return mix({nav:['dash','zakazy','inbox','tovary',...(x.mid||[]),'promo','clients','reviews','stats','settings'],cunit:'Заказов',unitMany:'заказов',pushT:'заказ',
  cstat:c=>{const L=st.orders.filter(r=>r.cl===c.id&&!r.cancel);return{n:L.length,sum:L.reduce((s,r)=>s+(r.sum??ordSum(r)),0),last:L.length?Math.max(...L.map(r=>r.t)):0}},
  history:c=>st.orders.filter(r=>r.cl===c.id).sort((a,b)=>b.t-a.t).map(r=>[r.t,(o.unit1||'Заказ')+' № '+r.no,r.items.map(i=>i.t).join(', ').slice(0,80)+' · '+money(r.sum??ordSum(r)),badge(...OSTEP(o,r))]),
  kpi:()=>{const z=day0(),A=st.orders.filter(r=>!r.cancel),td=A.filter(r=>r.t>=z),m=A.filter(r=>r.t>=addD(z,-29)),rev=m.reduce((s,r)=>s+(r.sum??ordSum(r)),0),pm=A.filter(r=>r.t>=addD(z,-59)&&r.t<addD(z,-29)).reduce((s,r)=>s+(r.sum??ordSum(r)),0),d=pm?Math.round((rev/pm-1)*100):0;
    return[['Заказов сегодня',nf(td.length),money(td.reduce((s,r)=>s+(r.sum??ordSum(r)),0))],['Выручка за 30 дней',money(rev),(d>=0?'+':'')+d+'% к прошлому месяцу',d>=0?'up':'down'],['Средний чек',money(m.length?Math.round(rev/m.length):0)],[o.waitL||'Ждут сборки',nf(A.filter(r=>r.step===0).length),'',A.some(r=>r.step===0)?'warn':'']]},
  chart:()=>{const v=[],l=[];for(let i=-13;i<=0;i++){const d=addD(day0(),i);v.push(st.orders.filter(r=>!r.cancel&&day0(r.t)===d).reduce((s,r)=>s+(r.sum??ordSum(r)),0));l.push(String(new Date(d).getDate()))}return{t:'Выручка за 14 дней',v,l,fmt:money,short:v=>v>=1000?(v/1000).toLocaleString('ru-RU')+' тыс.':nf(v),sub:'по оформленным заказам'}},
  today:()=>{const L=st.orders.filter(r=>!r.cancel&&r.step<o.flow.length-1).slice(0,6);return{t:o.todayT||'Заказы в работе',html:L.length?`<ul class="ahi">${L.map(r=>`<li><button type="button" class="alink" data-to="${r.id}">№ ${esc(r.no)} · ${esc((cli(r.cl)||{name:r.name||''}).name)}</button><span>${esc(o.flow[r.step])} · ${money(r.sum??ordSum(r))}${r.slot?' · '+esc(r.slot):''}</span>${r.site?`<em>${badge('С сайта','site')}</em>`:''}</li>`).join('')}</ul>`:empty('Всё отправлено'),act:`<button type="button" class="abt abt-2 abt-s" data-gov="zakazy">Все заказы</button>`,wire:el=>$$('[data-to]',el).forEach(b=>b.onclick=()=>openOrder(o,st.orders.find(r=>r.id===b.dataset.to),()=>render('dash')))}},
  att:()=>{const L=[];const nw=st.orders.filter(r=>!r.cancel&&r.step===0);if(nw.length)L.push([`${nw.length} ${ru(nw.length,'новый заказ','новых заказа','новых заказов')}`,'Подтвердите и передайте в сборку','warn',()=>go('zakazy',{f:'0'})]);
    const up=st.orders.filter(r=>!r.cancel&&!r.paid&&/ЕРИП/.test(r.pay||'')&&Date.now()-r.t>DAY);if(up.length)L.push([`${up.length} ${ru(up.length,'заказ не оплачен','заказа не оплачены','заказов не оплачены')} в ЕРИП больше суток`,'Напомните клиенту или отмените','',()=>go('zakazy')]);
    return L.concat(x.att?x.att():[])},
  bell:()=>st.orders.filter(r=>r.site&&!r.seen).map(r=>[r.t,'С сайта: заказ № '+r.no+' на '+money(r.sum??ordSum(r)),(cli(r.cl)||{}).name||'',()=>{r.seen=1;save();go('zakazy',{o:r.id})}]),
  find:(q,qd)=>st.orders.filter(r=>r.no.includes(qd||'#')||((cli(r.cl)||{}).name||'').toLowerCase().includes(q)).slice(0,4).map(r=>['Заказ','№ '+r.no,((cli(r.cl)||{}).name||'')+' · '+money(r.sum??ordSum(r)),()=>openOrder(o,r)]),
  fromOrder:(b,c)=>ordIn(o,b,c,x.inMk),quick:[['Заказы','bag',()=>go('zakazy')],['Заказ по телефону','plus',()=>manualOrder(o,()=>go('zakazy'))]],
  exports:[['Заказы',()=>{const b=D.createElement('div');V.zakazy.draw(b,{});$('[data-csv]',b).click()}]],
  seed:(r,s)=>{if(x.nOrd!==0)seedOrders(r,o,x.nOrd||46,x.days);s.promo=[{code:'ПЕРВЫЙ',kind:'%',v:10,min:0,till:0,used:38,on:true,note:'Работает на сайте: −10% на первый заказ'}].concat(x.promo||[]);x.seed&&x.seed(r,s)},
  hello:()=>{const n=st.orders.filter(r=>!r.cancel&&r.step===0).length;return n?n+' '+ru(n,'заказ ждёт','заказа ждут','заказов ждут')+' подтверждения.':'Новых заказов нет.'},funnel:['Посетители','Положили в корзину','Начали оформление','Оплатили заказ'],
  integ:[['Европочта','Отделения и трек-номера в заказе','on'],['Белпочта','Посылки и мелкие пакеты','on'],['«Халва» и «Карта покупок»','Рассрочка 0% на 2–4 месяца','on'],['МойСклад','Остатки синхронизируются каждые 10 минут','off']]},x)};
CF.flowers=()=>{const B=gv('B')||[],FA=gv('FA')||[],SL=gv('SL')||['9–11','11–13','13–15','15–17','17–19','19–21'],pr=gv('price');
  const BP=B.map((b,i)=>({k:'b'+i,n:'Букет «'+b[0]+'»',g:b[4]||'Букеты',price:pr?pr(b[1],b[2]):60,sub:b[1].map(([id,n])=>((FA.find(f=>f[0]===id)||[,id])[1])+' '+n).join(', ')}));
  const o={flow:['Принят','Собираем букет','Курьер в пути','Вручён'],products:()=>BP.map(p=>Object.assign({},p,{price:(st.cat[p.k]||{}).price??p.price})),ships:['Курьер к точному времени','Курьер в интервал','Самовывоз с Немиги, 12'],pays:['Картой онлайн','Картой онлайн','ЕРИП','При получении'],noBase:70100,waitL:'Ждут сборки',
    mk:(rec,r,age)=>{const day=age<.5?(r()<.6?0:1):-Math.ceil(age);const sl=SL[Math.floor(r()*SL.length)];rec.slot=(day===0?'Сегодня':day===1?'Завтра':new Date(addD(day0(),day)).toLocaleDateString('ru-RU'))+', '+sl;rec.dday=addD(day0(),day);rec.s=1;
      if(!/Самовывоз/.test(rec.ship))rec.ship+=': '+addr(r);rec.rows=[['Получатель',pick(r,FN)+', '+telH('375'+pick(r,OPS)+String(Math.floor(1e6+r()*8999999)).slice(0,7))],['Открытка',pick(r,['«С днём рождения, мама!»','«Прости, я был неправ»','«Просто так»','без открытки','«Поздравляю с годовщиной»'])]];
      if(day>=0){rec.step=Math.min(rec.step,day===0?Math.floor(r()*3):0)}},
    top:()=>{const z=day0(),T=st.orders.filter(r=>!r.cancel&&r.dday===z);return T.length?card('Доставки сегодня по интервалам',`<div class="aslt">${SL.map(s=>{const X=T.filter(r=>(r.slot||'').endsWith(s));return `<div class="${X.length?'':'is-0'}"><b>${s}</b><span>${X.length?X.length+' '+ru(X.length,'букет','букета','букетов'):'—'}</span>${X.slice(0,3).map(r=>`<button type="button" class="alink" data-to="${r.id}">№ ${r.no}</button>`).join('')}</div>`}).join('')}</div>`):''},
    wireTop:el=>$$('.aslt [data-to]',el).forEach(b=>b.onclick=()=>openOrder(o,st.orders.find(r=>r.id===b.dataset.to),()=>render('zakazy')))};
  V.sklad=catView({t:'Склад цветов',ic:'box',grp:'Продажи',items:()=>FA.map(f=>({k:'f-'+f[0],n:f[1],sub:f[2],price:f[3],stock:Math.round(20+hs('st'+f[0])%140)})),stock:true,stockL:['В холодильнике, шт.'],low:15,stockU:'шт.',priceL:'Цена за стебель',hint:'Остатки стеблей обновляются при сборке каждого букета. Когда цветов меньше 15 штук, строка подсветится.',kpi:A=>[['Позиций',nf(A.length)],['Стеблей в холодильнике',nf(A.reduce((s,x)=>s+x.stock,0))],['Заканчиваются',nf(A.filter(x=>x.stock<=15).length),'',A.some(x=>x.stock<=15)?'warn':'']]});
  return shopCfg(o,{side:'light',owner:['Лилия Стебелькова','Владелица'],staff:[['Наташа','Флорист','Заказы на сборку и склад'],['Костя','Курьер','Свои доставки на день']],roles:['Флорист','Курьер','Администратор'],staffNote:'Флорист видит заказы на сборку и склад цветов, курьер — только свои доставки и адреса.',mid:['sklad'],todayT:'Ближайшие доставки',
    catV:catView({t:'Букеты',ic:'tag',items:()=>BP,hideL:'В продаже',offL:'Сняты',hint:'Цена букета считается по составу: стебли, упаковка и работа флориста. Здесь можно поставить свою цену или снять букет с продажи.'}),
    promo:[{code:'МАМЕ',kind:'%',v:7,min:80,till:addD(day0(),40),used:12,on:true,s:1},{code:'ЛЮБОВЬ',kind:'р',v:10,min:120,till:0,used:5,on:false,s:1}],tryIt:'Закажите букет на сайте',
    inMk:(r,x)=>{const m=String(x.ship||'').match(/,\s*([^,]+)$/);r.slot=m?m[1]:'';r.dday=day0()},
    rev:[['Привезли ровно к 9 утра, мама плакала от счастья.',5],['Собрала свой букет на сайте, получился точь-в-точь как на картинке.',5],['Курьер позвонил за 15 минут, удобно.',5],['Пионы раскрылись на третий день, хотелось бы сразу.',4],['Открытку подписали красиво, от руки.',5]]})};
CF.clothes=()=>{const P=gv('P')||[],TYPES=gv('TYPES')||{},COL=gv('COL')||{},szOf=gv('sizesOf')||(p=>p[2]==='shoes'?['39','40','41','42','43','44','45']:['XS','S','M','L','XL']);
  const IT=P.map(p=>({k:p[0],n:p[1],g:TYPES[p[2]]||p[2],price:p[3],old:p[4]||null,stock:p[6].slice(),sub:p[5].map(c=>(COL[c]||[c])[0]).join(', ')}));
  const o={flow:['Новый','Собираем','Передан в доставку','Получен'],products:()=>{const L=[];P.forEach(p=>szOf(p).forEach((sz,i)=>L.push({k:p[0]+'-'+sz,n:p[1]+', '+sz+', '+((COL[p[5][i%p[5].length]]||[''])[0]).toLowerCase(),price:(st.cat[p[0]]||{}).price??p[3]})));return L},
    ships:['Курьер по Минску с примеркой','Европочта','Белпочта','Самовывоз из шоурума'],noBase:31400,pays:['Картой онлайн','Картой онлайн','Рассрочка «Халва»','При получении'],
    extra:r=>`<div class="ad-box"><b>Трек-номер</b><span>${/почта/i.test(r.ship)?(r.step>=2?'BY0'+(hs(r.id)%9e8+1e8)+'EP':'появится, когда передадим в доставку'):'курьер позвонит за час'}</span></div>`};
  V.tovary=catView({t:'Товары и остатки',ic:'tag',items:()=>IT,old:true,stock:true,sizes:x=>szOf(P.find(p=>p[0]===x.k)),low:1,stockU:'шт.',hideL:'На сайте',priceL:'Цена, р.',
    hint:'Остатки по размерам — те же, что видит покупатель: если поставить 0, размер станет недоступен для заказа. «Старая цена» включает зачёркнутую цену и метку «Скидка».',kpi:A=>{const t=A.reduce((s,x)=>s+x.stock.reduce((a,b)=>a+b,0),0);return[['Товаров',nf(A.length)],['Единиц на складе',nf(t)],['Размеры закончились',nf(A.reduce((s,x)=>s+x.stock.filter(v=>!v).length,0)),'',''],['Со скидкой',nf(A.filter(x=>x.old).length)]]},csv:true,csvName:'tovary'});
  return shopCfg(o,{side:'dark',owner:['Ксения Рукавицына','Основательница'],staff:[['Оля','Менеджер','Заказы, клиенты и остатки'],['Дима','Склад','Сборка заказов']],roles:['Менеджер','Склад','Бухгалтер'],staffNote:'Менеджер видит заказы и клиентов, склад — только заказы на сборку и остатки.',
    promo:[{code:'РУКАВ15',kind:'%',v:15,min:200,till:addD(day0(),20),used:21,on:true,s:1}],tryIt:'Оформите заказ на сайте',
    att:()=>{const z=IT.filter(x=>((st.cat[x.k]||{}).stock||x.stock).some(v=>!v)).length;return z?[[`${z} ${ru(z,'товар','товара','товаров')} без части размеров`,'Закажите у поставщика или скройте размер','',()=>go('tovary')]]:[]},
    rev:[['Футболка плотная, после стирки не села. Беру вторую.',5],['Таблица размеров точная, M подошёл идеально.',5],['Примерка при курьере — очень удобно.',5],['Худи чуть длиннее, чем ожидала, но приятное.',4],['Вернула брюки без вопросов за 5 минут.',5]]})};
CF.pets=()=>{const P=gv('P')||[],CAT=gv('CAT')||{},pk=gv('pack')||(w=>w+' кг');
  const SKU=[];P.forEach(p=>(p[7]||[]).forEach(([w,price],i)=>SKU.push({k:p[0]+'-'+i,n:p[1]+(w?', '+pk(w):''),g:CAT[p[3]]||p[3],price,stock:3+hs('pk'+p[0]+i)%38})));
  const o={flow:['Новый','Собираем','В пути','Доставлен'],products:()=>SKU,ships:['Курьер по Минску','Европочта','Самовывоз с Притыцкого, 83'],noBase:51200,pays:['Картой онлайн','Картой онлайн','ЕРИП','При получении']};
  const SB=()=>st.x.subs||(st.x.subs=st.clients.slice(4,26).map((c,i)=>{const r=rng('sb'+c.id),s=pick(r,SKU.filter(x=>/корм|Мурлык|Гав|«/.test(x.n)));const wk=pick(r,[2,3,4,4,6]);return{id:'sb'+i,cl:c.id,k:s.k,n:s.n,p:s.price,wk,next:addD(day0(),Math.floor(r()*wk*7)),on:r()>.12,since:addD(day0(),-Math.floor(30+r()*300)),s:1}}));
  V.podpiski={t:'Подписки на корм',ic:'repeat',grp:'Продажи',draw(el){const L=SB(),z=day0();const wk=L.filter(x=>x.on&&x.next<addD(z,7));
    el.innerHTML=`${kpi([['Активных подписок',nf(L.filter(x=>x.on).length)],['Доставок на неделе',nf(wk.length),money(wk.reduce((s,x)=>s+x.p*.95,0))],['На паузе',nf(L.filter(x=>!x.on).length)],['Выручка в месяц',money(L.filter(x=>x.on).reduce((s,x)=>s+x.p*.95*4.3/x.wk,0)),'со скидкой 5%']])}
${tbl([['Клиент'],['Корм'],['Как часто','','nw'],['Следующая доставка','','nw'],['','','r']],L.sort((a,b)=>(b.on-a.on)||a.next-b.next).map(x=>{const c=cli(x.cl)||{};return[`<button type="button" class="alink" data-cl="${x.cl}">${esc(c.name)}</button>`,`${esc(x.n)}<small class="mut">${money(x.p*.95)} со скидкой 5%</small>`,'раз в '+x.wk+' '+ru(x.wk,'неделю','недели','недель'),x.on?esc(dlab(x.next))+(x.next<addD(z,2)?badge('Скоро','warn'):''):badge('Пауза','off'),`<div class="ad-a ad-r">${x.on?`<button type="button" class="abt abt-2 abt-s" data-skip="${x.id}">Пропустить</button>`:''}<button type="button" class="abt abt-2 abt-s" data-tg="${x.id}">${x.on?'Пауза':'Возобновить'}</button></div>`]}))}
<p class="ahint">${ic('spark')}За два дня до доставки клиенту приходит SMS: можно перенести или пропустить. Подписку оформляют на странице «Подписка на корм».</p>`;
    $$('[data-cl]',el).forEach(b=>b.onclick=()=>openClient(cli(b.dataset.cl)));
    $$('[data-skip]',el).forEach(b=>b.onclick=()=>{const x=L.find(y=>y.id===b.dataset.skip);x.next=addD(x.next,x.wk*7);save();kit.toast('Доставка пропущена','Следующая: '+dlab(x.next));render('podpiski')});
    $$('[data-tg]',el).forEach(b=>b.onclick=()=>{const x=L.find(y=>y.id===b.dataset.tg);x.on=!x.on;if(x.on&&x.next<day0())x.next=addD(day0(),2);save();kit.toast(x.on?'Подписка возобновлена':'Подписка на паузе');render('podpiski')})}};
  return shopCfg(o,{side:'light',owner:['Борис Мискин','Владелец'],staff:[['Лена','Менеджер','Заказы, подписки и клиенты'],['Саша','Курьер','Свои доставки']],roles:['Менеджер','Курьер','Бухгалтер'],mid:['podpiski'],
    catV:catView({t:'Товары и остатки',ic:'tag',items:()=>SKU,stock:true,stockL:['Остаток, шт.'],low:4,hint:'Каждая фасовка — отдельная позиция со своей ценой и остатком.',csv:true,csvName:'tovary',kpi:A=>[['Позиций',nf(A.length)],['Заканчиваются',nf(A.filter(x=>x.stock<=4).length),'',A.some(x=>x.stock<=4)?'warn':''],['Скрыты',nf(A.filter(x=>x.hidden).length)]]}),
    promo:[{code:'КОТИК',kind:'р',v:5,min:60,till:addD(day0(),15),used:17,on:true,s:1}],tryIt:'Закажите корм или оформите подписку на сайте',
    att:()=>{const L=SB().filter(x=>x.on&&x.next<addD(day0(),2));return L.length?[[`${L.length} ${ru(L.length,'доставка','доставки','доставок')} по подписке на завтра`,'Соберите заранее: '+L.slice(0,2).map(x=>x.n.split(',')[0]).join(', '),'',()=>go('podpiski')]]:[]},
    rev:[['Подписка на корм — лучшее изобретение, больше не бегаю в магазин.',5],['Подбор корма на сайте посоветовал гипоаллергенный, кот перестал чесаться.',5],['Привезли в тот же день.',5],['Хотелось бы больше лакомств для собак.',4],['Удобно повторить прошлый заказ одной кнопкой.',5]]})};
CF.tiles=()=>{const T=gv('T')||[],WH=gv('WH')||[['Уручье'],['Шабаны'],['Гродно']],tSize=gv('tSize')||(t=>t[4]+'×'+t[5]);
  const IT=T.map(t=>({k:t[0],n:t[1],sub:tSize(t)+' см, '+String(t[6]).replace('.',',')+' м² в упаковке',price:t[7],stock:t[9].slice(),pk:t[6]}));
  const o={flow:['Новый','Бронь на складе','Собран','Выдан'],unit1:'Заказ',products:()=>IT.map(t=>({k:t.k,n:t.n+' '+t.sub.split(',')[0],price:Math.round(t.price*t.pk*100)/100,q:r=>4+Math.floor(r()*14)})),prodL:'Плитка (цена за упаковку)',
    ships:['Самовывоз: '+WH[0][0],'Самовывоз: '+WH[1][0],'Доставка по Минску','Самовывоз: Гродно'],noBase:88300,pays:['Картой онлайн','ЕРИП','При получении','Рассрочка «Халва»'],waitL:'Ждут подтверждения',
    mk:(r)=>{if(r.step===1)r.till=addD(day0(),Math.floor(Math.random()*3)+1)},
    extra:r=>r.step===1&&r.till?`<div class="ad-box${r.till<=addD(day0(),1)?' is-warn':''}"><b>Бронь до ${new Date(r.till).toLocaleDateString('ru-RU')}</b><span>Потом упаковки вернутся в свободный остаток.</span></div>`:''};
  return shopCfg(o,{side:'light',owner:['Тимур Плиткин','Директор'],staff:[['Андрей','Менеджер салона','Заказы, брони и клиенты'],['Склад Уручье','Кладовщик','Сборка и выдача']],roles:['Менеджер салона','Кладовщик','Бухгалтер'],
    catV:catView({t:'Коллекции и остатки',ic:'layers',items:()=>IT,stock:true,stockL:WH.map(w=>w[0]+', уп.'),low:5,priceL:'Цена за м²',stockU:'уп.',hint:'Остатки в упаковках по трём складам — те же, что показывает сайт в блоке «Остатки» и в калькуляторе.',csv:true,csvName:'kollekcii',kpi:A=>[['Коллекций',nf(A.length)],['Упаковок на складах',nf(A.reduce((s,x)=>s+x.stock.reduce((a,b)=>a+b,0),0))],['Заканчиваются',nf(A.filter(x=>x.stock.some(v=>v<=5)).length),'мало хотя бы на одном складе',A.some(x=>x.stock.some(v=>v<=5))?'warn':'']]}),
    promo:[{code:'РЕМОНТ',kind:'%',v:5,min:1000,till:addD(day0(),30),used:9,on:true,s:1}],tryIt:'Забронируйте плитку на сайте',
    inMk:r=>{r.step=1;r.till=addD(day0(),3)},
    att:()=>{const L=st.orders.filter(r=>!r.cancel&&r.step===1&&r.till&&r.till<=addD(day0(),1));return L.length?[[`${L.length} ${ru(L.length,'бронь истекает','брони истекают','броней истекают')} до завтра`,'Позвоните клиенту: продлить или снять бронь','warn',()=>go('zakazy',{f:'1'})]]:[]},
    rev:[['Калькулятор посчитал упаковки с запасом, хватило ровно.',5],['Забронировал на сайте, забрал в Уручье через два часа.',5],['Разложили образцы на полу, сразу видно, как ляжет.',5],['Доставка дороговата, но подняли на этаж.',4],['Остатки на сайте совпали с реальностью.',5]]})};

/* ===== 13. Услуги и сертификаты (сайты с записью) ===== */
const svcView=(SV,o={})=>catView(Object.assign({t:'Услуги и цены',ic:'tag',items:()=>SV,min:true,hideL:'В записи',offL:'Скрытые',onL:'Услуга снова в онлайн-записи',offT:'Услуга скрыта из онлайн-записи',csv:true,csvName:'uslugi',
  hint:'Цена и длительность меняются сразу и учитываются в журнале. Скрытая услуга пропадает из онлайн-записи, старые записи остаются.',
  kpi:A=>[['Услуг',nf(A.length)],['Средняя цена',money(Math.round(A.reduce((s,x)=>s+x.price,0)/Math.max(1,A.length)))],['Скрыто',nf(A.filter(x=>x.hidden).length),'',A.some(x=>x.hidden)?'warn':'']]},o));
const SERTS=[50,100,150,200,300];
const SERTST={wait:['Ждёт оплаты','warn'],act:['Активен','done'],part:['Частично','work'],used:['Погашен','off'],exp:['Истёк','lost']};
const sertL=()=>st.x.sert||(st.x.sert=(()=>{const r=rng(SLUG+'sert'),L=[];for(let i=0;i<22;i++){const t=Date.now()-(i<2?r()*2:2+Math.pow(r(),1.1)*210)*DAY;const v=pick(r,SERTS),c=pick(r,st.clients);const till=addD(day0(t),182);
  let left=v;const u=r();if(till<Date.now())left=u<.82?0:v;else if(t<Date.now()-14*DAY)left=u<.45?0:u<.65?Math.round(v*.4/5)*5:v;
  L.push({id:'ce'+i,no:'CK-'+(1000+Math.floor(r()*8999)),v,left,t,till,cl:c.id,to:pick(r,['маме','сестре','подруге','любимой','коллеге','бабушке','жене','дочке']),paid:i>0||r()<.4,s:1})}return L.sort((a,b)=>b.t-a.t)})());
const sertS=x=>!x.paid?'wait':x.left<=0?'used':x.till<day0()?'exp':x.left<x.v?'part':'act';
const sertView=()=>({t:'Сертификаты',ic:'tag',grp:'Продажи',count:()=>sertL().filter(x=>!x.paid).length,draw(el){let f='all';const z=day0();
  const paint=()=>{const L=sertL().filter(x=>f==='all'||sertS(x)===f);
    $('.asr',el).innerHTML=tbl([['Номер','','nw'],['Номинал','','r nw'],['Остаток','','r nw'],['Покупатель'],['Кому'],['Продан','','nw'],['Действует до','','nw'],['Статус','','nw'],['','','r']],L.map(x=>{const c=cli(x.cl)||{name:x.name||''},s=sertS(x);
      return[`<code class="acode">${esc(x.no)}</code>`,money(x.v),money(Math.max(0,x.left)),esc(c.name)+(x.site?badge('С сайта','site'):''),esc(x.to||'—'),esc(dlab(x.t)),new Date(x.till).toLocaleDateString('ru-RU'),badge(...SERTST[s]),
        s==='wait'?`<button type="button" class="abt abt-2 abt-s" data-pay="${x.id}">Оплачен</button>`:s==='act'||s==='part'?`<button type="button" class="abt abt-2 abt-s" data-use="${x.id}">Списать</button>`:'']}),{empty:'Сертификатов нет',emptyS:'Попробуйте другой фильтр'});
    $$('[data-pay]',el).forEach(b=>b.onclick=()=>{const x=sertL().find(y=>y.id===b.dataset.pay);x.paid=true;x.t=Date.now();x.till=addD(day0(),182);logA('Оплачен сертификат '+x.no);save();kit.toast('Оплата отмечена',x.no+' · электронный сертификат ушёл покупателю');render('sert')});
    $$('[data-use]',el).forEach(b=>b.onclick=()=>{const x=sertL().find(y=>y.id===b.dataset.use);const m=dialog('Списать с сертификата '+esc(x.no),`<form class="ad-f" novalidate><p class="ad-p">Остаток: <b>${money(x.left)}</b></p>${field('v','Сумма услуги, р.',String(x.left),'number',`required min="1" max="${x.left}" step="0.5"`)}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Списать</button></div></form>`,bx=>{const fm=$('form',bx);
      fm.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(fm))return;const v=Math.min(x.left,Math.max(0,+String(fm.elements.v.value).replace(',','.')||0));if(!v){kit.toast('Введите сумму');return}x.left=Math.round((x.left-v)*100)/100;logA(`Сертификат ${x.no}: списано ${money(v)}`);save();m.close();kit.toast('Списано '+money(v),x.left>0?'Остаток '+money(x.left):'Сертификат погашен');render('sert')})})})};
  const A=sertL(),n=k=>A.filter(x=>sertS(x)===k).length,mo=A.filter(x=>x.paid&&x.t>=addD(z,-29)),act=A.filter(x=>['act','part'].includes(sertS(x))),soon=act.filter(x=>x.till<addD(z,30));
  el.innerHTML=`${kpi([['Продано за 30 дней',money(mo.reduce((s,x)=>s+x.v,0)),nf(mo.length)+' '+ru(mo.length,'сертификат','сертификата','сертификатов')],['Активных',nf(act.length),'на '+money(act.reduce((s,x)=>s+x.left,0))],['Ждут оплаты',nf(n('wait')),'',n('wait')?'warn':''],['Истекают за 30 дней',nf(soon.length),'напомните владельцам']])}
<div class="atb">${seg('f',[['all','Все',A.length],['wait','Ждут оплаты',n('wait')],['act','Активные',n('act')],['part','Частично',n('part')],['used','Погашены',n('used')],['exp','Истекли',n('exp')]],f,'Фильтр')}<button type="button" class="abt" data-new>${ic('plus')}Продать сертификат</button></div><div class="asr"></div>
<p class="ahint">${ic('spark')}Сертификаты, оформленные на сайте, появляются здесь со статусом «Ждёт оплаты». После оплаты покупатель получает электронный сертификат, а мастер списывает сумму после визита.</p>`;
  $('[data-seg=f]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=b.dataset.v;$$('[data-seg=f] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
  $('[data-new]',el).onclick=()=>{const m=dialog('Новый сертификат',`<form class="ad-f ad-2" novalidate>${sel('v','Номинал',SERTS.map(v=>[v,money(v)]),100)}${field('to','Кому (необязательно)','','text','placeholder="Маме"')}${field('phone','Телефон покупателя','','tel','required autocomplete="off"')}${field('name','Имя покупателя','','text','required autocomplete="off"')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Оформить и отметить оплату</button></div></form>`,bx=>{const fm=$('form',bx);
    fm.elements.phone.addEventListener('input',()=>{const c=cliByPhone(fm.elements.phone.value);if(c&&!fm.elements.name.value)fm.elements.name.value=c.name});
    fm.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(fm))return;const d=fdata(fm);const c=ensureCli(d.name.trim(),d.phone,'','Пришёл сам');const x={id:uid('ce'),no:'CK-'+(1000+Math.floor(Math.random()*8999)),v:+d.v,left:+d.v,t:Date.now(),till:addD(day0(),182),cl:c.id,to:d.to.trim(),paid:true};
      sertL().unshift(x);logA('Продан сертификат '+x.no);save();m.close();kit.toast('Сертификат '+x.no,money(x.v)+' · действует 6 месяцев');render('sert')})})};paint()}});

/* ===== 14. Каркас для лендингов и компаний: воронка заявок ===== */
const dStage=(o,d)=>d.lost?['Отказ','lost']:d.stage===o.stages.length-1?[o.stages[d.stage],'done']:[o.stages[d.stage],d.stage?'work':'new'];
const dealCfg=(o,x)=>{V.voronka=dealView(o);const W=o.win??o.stages.length-2;const dn=d=>(cli(d.cl)||{name:d.name||''}).name;
  return mix({nav:['dash','voronka',...(x.mid||[]),'inbox','clients',...(x.mid2||[]),'reviews','stats','settings'],cunit:'Заявок',unitMany:'заявок',pushT:'заявка',
  cstat:c=>{const L=st.deals.filter(d=>d.cl===c.id&&!d.lost);return{n:L.length,sum:L.filter(d=>d.stage>=W).reduce((s,d)=>s+(d.sum||0),0),last:L.length?Math.max(...L.map(d=>d.t)):0}},
  history:c=>st.deals.filter(d=>d.cl===c.id).sort((a,b)=>b.t-a.t).map(d=>[d.t,d.title,d.sum?money(d.sum):'',badge(...dStage(o,d))]),
  kpi:()=>{const z=day0(),A=st.deals,n7=A.filter(d=>d.t>addD(z,-6)).length,p7=A.filter(d=>d.t>addD(z,-13)&&d.t<=addD(z,-6)).length,won=A.filter(d=>!d.lost&&d.stage>=W&&d.t>addD(z,-29)),dl=p7?Math.round((n7/p7-1)*100):0,w0=A.filter(d=>!d.lost&&d.stage===0).length;
    return[['Новых заявок за 7 дней',nf(n7),(dl>=0?'+':'')+dl+'% к прошлой неделе',dl>=0?'up':'down'],['Ждут первого звонка',nf(w0),'',w0?'warn':''],[o.wonL||'Договоров за 30 дней',nf(won.length),money(won.reduce((s,d)=>s+(d.sum||0),0))],['Конверсия в '+(o.convL||'договор'),(A.length?Math.round(A.filter(d=>!d.lost&&d.stage>=W).length/A.length*100):0)+'%','за всё время']]},
  chart:()=>{const v=[],l=[];for(let i=-13;i<=0;i++){const d=addD(day0(),i);v.push(st.deals.filter(x=>day0(x.t)===d).length+st.leads.filter(x=>day0(x.t)===d).length);l.push(String(new Date(d).getDate()))}return{t:'Заявки за 14 дней',v,l,fmt:v=>nf(v)+' '+ru(v,'заявка','заявки','заявок'),sub:'с сайта, звонков и мессенджеров'}},
  today:()=>{const L=st.deals.filter(d=>!d.lost&&d.next&&d.next.t&&d.next.t<addD(day0(),1)).sort((a,b)=>a.next.t-b.next.t).slice(0,6);return{t:'Дела на сегодня',html:L.length?`<ul class="ahi">${L.map(d=>`<li><button type="button" class="alink" data-td="${d.id}">${esc(d.next.what||'Связаться')}</button><span>${esc(d.title)} · ${esc(dn(d))}</span>${d.next.t<day0()?`<em>${badge('Просрочено','lost')}</em>`:''}</li>`).join('')}</ul>`:empty('На сегодня дел нет','Следующие шаги по заявкам видны в воронке'),act:`<button type="button" class="abt abt-2 abt-s" data-gov="voronka">Воронка</button>`,wire:el=>$$('[data-td]',el).forEach(b=>b.onclick=()=>openDeal(o,st.deals.find(d=>d.id===b.dataset.td),()=>render('dash')))}},
  att:()=>{const L=[];const nw=st.deals.filter(d=>!d.lost&&d.stage===0&&Date.now()-d.t<3*DAY);if(nw.length)L.push([`${nw.length} ${ru(nw.length,'новая заявка','новые заявки','новых заявок')} в воронке`,'Позвоните в течение 15 минут, пока клиент не ушёл к другим','warn',()=>go('voronka')]);
    const late=st.deals.filter(d=>!d.lost&&d.next&&d.next.t&&d.next.t<day0());if(late.length)L.push([`${late.length} ${ru(late.length,'дело просрочено','дела просрочены','дел просрочено')}`,'Следующий шаг по заявке не сделан вовремя','',()=>openDeal(o,late[0],()=>render('dash'))]);
    return L.concat(x.att?x.att():[])},
  bell:()=>st.deals.filter(d=>d.site&&!d.seen).map(d=>[d.t,'С сайта: '+d.title,dn(d),()=>{d.seen=1;save();openDeal(o,d,()=>render(cur))}]),
  find:q=>st.deals.filter(d=>(d.title+' '+dn(d)).toLowerCase().includes(q)).slice(0,4).map(d=>['Заявка',d.title,dn(d)+(d.sum?' · '+money(d.sum):''),()=>openDeal(o,d)]),
  fromLead:(b,c)=>{if(/перезвон|обратный звонок/i.test(b.title||''))return false;const d={id:uid('d'),t:b.t,cl:c&&c.id,name:b.name,title:b.title||'Заявка с сайта',sum:+b.sum||0,stage:0,src:'Сайт',site:1,rows:b.rows||[],next:{t:Date.now()+2*3600e3,what:'Перезвонить'}};
    if(x.leadMk&&x.leadMk(b,c,d)===false)return false;st.deals.unshift(d);return true},
  quick:[['Новая заявка','plus',()=>newDeal(o,()=>go('voronka'))],['Воронка','board',()=>go('voronka')]],
  exports:[['Заявки и сделки',()=>csv('zayavki',['Дата','Заявка','Клиент','Телефон','Этап','Сумма, р.','Следующий шаг','Источник'],st.deals.map(d=>{const c=cli(d.cl)||{};return[new Date(d.t).toLocaleDateString('ru-RU'),d.title,c.name||d.name,telH(c.phone),dStage(o,d)[0],d.sum||'',d.next?(d.next.t?new Date(d.next.t).toLocaleDateString('ru-RU')+' ':'')+(d.next.what||''):'',d.src]}))]],
  seed:(r,s)=>{seedDeals(r,o,x.nDeals||34);x.seed&&x.seed(r,s)},
  hello:()=>{const n=st.deals.filter(d=>!d.lost&&d.stage===0).length;return n?n+' '+ru(n,'заявка ждёт','заявки ждут','заявок ждут')+' первого звонка.':'Новых заявок нет.'},
  integ:[['Яндекс Метрика','Посещаемость и цели','on'],['Telegram-бот','Заявки приходят в мессенджер','on'],['bePaid','Оплата картой по ссылке','on'],['Google Таблицы','Выгрузка заявок раз в день','off']]},Object.assign({},x,{seed:undefined}))};
const toG=(sn,male)=>male?sn.replace(/ая$/,'ий').replace(/(ов|ёв|ев|ин)а$/,'$1'):sn.replace(/ий$/,'ая').replace(/(ов|ёв|ев|ин)$/,'$1а');
const dateIn=(n,h=10)=>addD(day0(),n)+h*3600e3;

/* ===== 15. Настройки демо: лендинги ===== */
CF.ceilings=()=>{const TY=gv('TY')||[['mat','Матовый',18],['sat','Сатиновый',20],['gl','Глянцевый',23],['tex','Тканевый',35],['star','Звёздное небо',55]];
  const WN=gv('WN')||[['9:00–12:00'],['12:00–15:00'],['15:00–18:00'],['18:00–21:00']];
  /* та же формула занятых окон, что на сайте: busy(d,w) из ceilings/index.html. Окно занято на сайте, если заняты оба замерщика */
  const bz=(d,w)=>((d.getDate()*7+w*13)%5)===0||(d.getDay()===0&&w>1);
  const ZM=[['Олег','замерщик','#7fb3ff'],['Андрей','замерщик','#ffd56b']];
  const SV=[{k:'zam',n:'Бесплатный замер',price:0,free:1,min:180,g:'Замер'}];
  const cal={k:'zamery',t:'Замеры',resL:'Замерщик',svcL:'Выезд',newT:'Назначить замер',res:()=>ZM.map(z=>({name:z[0],sub:z[1],color:z[2]})),open:t=>new Date(t).getDay()===0?[540,900]:[540,1260],step:180,ppm:.62,svc:()=>SV,
    hint:'Окна совпадают с сайтом: если оба замерщика заняты, на сайте окно показано как «занято». Нажмите на свободное место в сетке, чтобы назначить замер по телефону.',
    stL:{plan:['Назначен','plan'],came:['Замер сделан','done'],noshow:['Не открыли дверь','lost'],cancel:['Отменён','off']},
    gen:z=>{const d=new Date(z),L=[];WN.forEach((w,wi)=>{if(d.getDay()===0&&wi>1)return;const all=bz(d,wi);ZM.forEach((x,ri)=>{const id='zm'+ri+'-'+ymd(z)+'-'+wi,r=rng(id);if(!(all||(ri===0&&r()<.38)))return;
      const n=1+Math.floor(r()*3),ar=Math.round(n*14+r()*12);L.push({id,res:ri,t:z+(540+wi*180)*MIN,min:180,svc:'Замер: '+n+' '+ru(n,'помещение','помещения','помещений')+', около '+ar+' м²',price:0,cl:cliN(id).id,src:srcPick(r),rows:[['Адрес',addr(r)],['Фактура',pick(r,TY)[1]]]})})});return L}};
  V.zamery=calView(cal);
  V.ceny=catView({t:'Цены',ic:'tag',items:()=>TY.map(t=>({k:'ty-'+t[0],n:t[1]+' потолок',g:'Полотна',price:t[2],sub:'за м² с монтажом'})).concat([['lamp','Светильник','за точку',9],['pipe','Обвод трубы','за трубу',6],['ch','Закладная под люстру','за штуку',15],['co','Скрытый карниз','за погонный метр',28],['gl','Парящий контур с подсветкой','за погонный метр',22]].map(e=>({k:'ex-'+e[0],n:e[1],g:'Дополнительно',price:e[3],sub:e[2]}))),
    hideL:'В калькуляторе',offL:'Скрыто',csv:true,csvName:'ceny',hint:'По этим ценам считают калькулятор на сайте и смета для клиента. В демо изменения хранятся только в кабинете.'});
  const o={stages:['Новая заявка','Замер','Расчёт отправлен','Договор','Монтаж выполнен'],win:3,sumL:'Сумма договора, р.',titlePh:'Например: потолок в спальне, 14 м²',
    titles:[['Потолок в гостиной, 18 м²',330,520],['Потолки в 2 комнатах и коридоре',800,1300],['Глянцевый потолок на кухню, 9 м²',200,330],['Звёздное небо в детскую',700,1000],['Квартира целиком, 3 комнаты',1300,2100],['Тканевый потолок в спальню',480,700],['Парящий потолок с подсветкой',600,950],['Потолок в ванную, 4 м²',110,180]],
    nexts:['Подтвердить замер','Отправить расчёт','Согласовать дату монтажа','Позвонить после замера','Выставить счёт на предоплату']};
  return dealCfg(o,{side:'dark',owner:['Павел Ровнов','Владелец'],mid:['zamery'],mid2:['ceny'],staff:[['Ирина','Менеджер','Заявки, расчёты и договоры'],['Олег','Замерщик','Свои замеры на неделю'],['Денис','Монтажник','Даты монтажей и адреса']],roles:['Менеджер','Замерщик','Монтажник','Бухгалтер'],staffNote:'Менеджер видит заявки и договоры, замерщик — только свои замеры с адресами.',
    tryIt:'Запишитесь на замер на сайте',today:()=>todayList(cal),bell2:()=>calBell(cal),find2:q=>calFind(cal,q),
    att:()=>{const L=dayAppts(cal,addD(day0(),1)).filter(a=>a.st==='plan');return L.length?[[`Завтра ${L.length} ${ru(L.length,'замер','замера','замеров')}`,'Клиентам уйдёт напоминание, замерщик позвонит за час','',()=>go('zamery',{d:addD(day0(),1)})]]:[]},
    leadMk:(b,c,d)=>{if(b.start){bookIn(cal,Object.assign({},b,{min:180}),c,{svc:'Замер с сайта'+(b.area?', '+b.area:''),rows:(b.rows||[]).filter(r=>r[0]!=='Замер')});d.stage=1;d.title='Замер с сайта'+(b.area?', '+b.area:'');d.next={t:b.start,what:'Замер'}}},
    funnel:['Посетители','Посчитали потолок','Выбрали окно замера','Записались на замер'],quick:[['Назначить замер','plus',()=>apptForm(cal,{t:Date.now()},t=>go('zamery',{d:day0(t)}))],['Воронка','board',()=>go('voronka')]],
    rev:[['Замерщик приехал минута в минуту, посчитал всё при мне.',5],['Глянец на кухне — комната стала выше. Монтаж за 4 часа.',5],['На сайте посчитала сама, итог совпал с договором.',5],['Пришлось перенести монтаж на день, предупредили заранее.',4],['Звёздное небо в детской — сын засыпает за 5 минут.',5]]})};

CF.tutor=()=>{const G=gv('G')||[],SB=gv('SB')||{},TT=gv('TT')||[],T=gv('T')||[];
  const TG=Object.fromEntries(TT.flatMap(t=>t.g.map(g=>[g,t])));const shN=n=>{const p=String(n||'').split(' ');return p[0]+' '+p.slice(1).map(x=>x[0]+'.').join(' ')};
  const fee=g=>g[4]==='онлайн'?((T[0]||[])[3]||45):((T[1]||[])[3]||60);const gName=g=>(SB[g[1]]||g[1])+', '+g[2];
  const sync=()=>{const f=gv('saveG');try{f&&f()}catch(e){}['drawGroups','drawSeats','drawT','drawTP'].forEach(n=>{try{const fn=gv(n);fn&&fn()}catch(e){}})};
  const kid=(gid,i)=>{const id='u'+gid+i,r=rng(id),p=cliN(id),male=r()<.45,sn=p.name.split(' ')[1]||'';return{id,name:pick(r,male?MN:FN)+' '+toG(sn,male),cl:p.id,paid:r()<.84,att:72+Math.floor(r()*28)}};
  const ros=g=>{const R=st.x.ros||(st.x.ros={});let L=R[g[0]];if(!L)L=R[g[0]]=Array.from({length:g[6]},(_,i)=>kid(g[0],i));let i=L.length;while(L.length<g[6])L.push(kid(g[0],i++));if(L.length>g[6])L.length=Math.max(0,g[6]);return L};
  const allK=()=>G.flatMap(g=>ros(g).map(k=>Object.assign({g},k)));
  const sched=g=>{const D=(g[3].match(/пн|вт|ср|чт|пт|сб|вс/g)||[]).map(x=>WD.indexOf(x)),TM=g[3].match(/\d{1,2}:\d{2}/g)||[];if(D.length===TM.length)return D.map((d,i)=>[d,TM[i]]);if(D.length===1)return TM.map(t=>[D[0],t]);return D.map(d=>[d,TM[0]])};
  const lessons=t=>{const w=new Date(t).getDay();return G.flatMap(g=>sched(g).filter(x=>x[0]===w).map(x=>({g,tm:x[1]}))).sort((a,b)=>toMin(a.tm)-toMin(b.tm))};
  const openG=(g,done)=>{const L=ros(g),tc=TG[g[0]];const m=drawer(esc(gName(g)),`<div class="ad-meta">${badge(g[4]==='онлайн'?'Онлайн':'Очно','plan')}<span>${esc(g[3])} · ${tc?esc(tc.n):'преподаватель не назначен'}</span></div>
${kpi([['Учеников',g[6]+' из '+g[5]],['Свободно',nf(Math.max(0,g[5]-g[6])),'',g[5]-g[6]<=0?'warn':''],['Оплата в месяц',money(fee(g)),'с ученика']])}
<h4 class="ad-h4">Ученики</h4>${L.length?`<ul class="apl">${L.map((k,i)=>{const c=cli(k.cl)||{};return `<li><span><b>${esc(k.name)}</b>${k.site?badge('С сайта','site'):''}<small class="mut">родитель: ${esc(c.name||'—')}, посещаемость ${k.att||100}%</small></span>${k.paid?badge('Оплачено','done'):badge('Долг','warn')}${c.phone?`<a href="tel:${telD(c.phone)}" aria-label="Позвонить: ${esc(c.name||k.name)}">${ic('ph')}</a>`:''}<button type="button" class="abt abt-2 abt-i" data-rm="${i}" aria-label="Отчислить: ${esc(k.name)}">${ic('x')}</button></li>`}).join('')}</ul>`:`<p class="ad-p">В группе пока никого</p>`}
<form class="ad-f ad-2">${sel('cap','Мест в группе',[4,5,6,7,8,9,10,12].map(v=>[v,v+' '+ru(v,'место','места','мест')]),g[5])}<div class="ad-a"><button type="button" class="abt abt-2" data-add>${ic('plus')}Записать ученика</button><button class="abt" type="submit">Сохранить</button></div></form>`,(b,mm)=>{
    $$('[data-rm]',b).forEach(x=>x.onclick=async()=>{const k=L[+x.dataset.rm];if(!(await ask('Отчислить ученика?',`${k.name} из группы «${gName(g)}». На сайте освободится место.`,'Отчислить')))return;L.splice(+x.dataset.rm,1);g[6]=Math.max(0,g[6]-1);sync();logA(`Отчислен: ${k.name}, ${gName(g)}`);save();mm.close();kit.toast('Место освободилось','На сайте счётчик мест уже обновился')});
    $('[data-add]',b).onclick=()=>{if(g[6]>=g[5]){kit.toast('В группе нет мест','Увеличьте число мест или откройте новую группу');return}mm.close();setTimeout(()=>{const m2=dialog('Записать в группу',`<form class="ad-f" novalidate>${field('kid','Имя ученика','','text','required autocomplete="off"')}${field('phone','Телефон родителя','','tel','required autocomplete="off"')}${field('name','Имя родителя','','text','required autocomplete="off"')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Записать</button></div></form>`,bx=>{const f=$('form',bx);
      f.elements.phone.addEventListener('input',()=>{const c=cliByPhone(f.elements.phone.value);if(c&&!f.elements.name.value)f.elements.name.value=c.name});
      f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);const c=ensureCli(d.name.trim(),d.phone,'','Звонок');ros(g).push({id:uid('u'),name:d.kid.trim(),cl:c.id,paid:false,att:100});g[6]++;sync();logA(`Записан: ${d.kid.trim()}, ${gName(g)}`);save();m2.close();kit.toast('Ученик записан',gName(g)+' · на сайте стало на одно место меньше');done&&done()})})},280)};
    $('form',b).addEventListener('submit',e=>{e.preventDefault();const v=+fdata(e.target).cap;if(v<g[6]){kit.toast('Мест меньше, чем учеников','Сначала отчислите кого-то или оставьте '+g[6]);return}g[5]=v;sync();save();mm.close();kit.toast('Сохранено','В группе '+v+' '+ru(v,'место','места','мест')+', на сайте уже видно')})});
    m.addEventListener('kit:close',()=>done&&done())};
  V.gruppy={t:'Группы и места',ic:'users',grp:'Работа',count:()=>0,draw(el){const free=G.reduce((s,g)=>s+Math.max(0,g[5]-g[6]),0),cap=G.reduce((s,g)=>s+g[5],0),tk=G.reduce((s,g)=>s+g[6],0);
    el.innerHTML=`${kpi([['Свободных мест',nf(free),'из '+cap+' · это число видно на сайте',free<5?'warn':''],['Учеников',nf(tk)],['Заполняемость',Math.round(tk/Math.max(1,cap)*100)+'%'],['Групп',nf(G.length)]])}
${tbl([['Группа'],['Расписание'],['Преподаватель'],['Формат','','nw'],['Места','','nw'],['','','r']],G.map((g,i)=>{const l=g[5]-g[6];return[`<button type="button" class="alink" data-g="${i}">${esc(gName(g))}</button>`,esc(g[3]),esc(TG[g[0]]?shN(TG[g[0]].n):'—'),esc(g[4]),`<span class="acapw"><i class="acap" style="--p:${g[6]/g[5]*100}%"></i>${g[6]} из ${g[5]}</span>${l<=0?badge('Мест нет','lost'):l===1?badge('Последнее','warn'):''}`,`<button type="button" class="abt abt-2 abt-s" data-g="${i}">Ученики</button>`]}))}
<p class="ahint">${ic('spark')}Места связаны с сайтом: запишете или отчислите ученика здесь — счётчик «осталось мест» на сайте сразу изменится.</p>`;
    $$('[data-g]',el).forEach(b=>b.onclick=()=>openG(G[+b.dataset.g],()=>render('gruppy')))}};
  V.oplaty={t:'Оплаты',ic:'money',grp:'Работа',count:()=>allK().filter(k=>!k.paid).length,draw(el){let f='debt';const now=new Date();
    const paint=()=>{const L=allK().filter(k=>f==='all'||(f==='debt'?!k.paid:k.paid));
      $('.aop',el).innerHTML=tbl([['Ученик'],['Группа'],['Родитель'],['Сумма','','r nw'],['Статус','','nw'],['','','r']],L.map(k=>{const c=cli(k.cl)||{};return[esc(k.name),esc(gName(k.g)),`${esc(c.name||'')}<small class="mut">${telH(c.phone)}</small>`,money(fee(k.g)),k.paid?badge('Оплачено','done'):badge('Не оплачено','warn'),k.paid?'':`<span class="abtg"><button type="button" class="abt abt-2 abt-s" data-rem="${k.id}">Напомнить</button><button type="button" class="abt abt-s" data-pd="${k.id}">Оплачено</button></span>`]}),{empty:f==='debt'?'Долгов нет':'Пусто'});
      const fk=id=>{for(const g of G){const k=ros(g).find(x=>x.id===id);if(k)return k}};
      $$('[data-rem]',el).forEach(b=>b.onclick=()=>{const k=fk(b.dataset.rem),c=cli(k.cl)||{};kit.toast('Напоминание отправлено',`${c.name||'Родителю'}: счёт в ЕРИП на ${money(fee(G.find(g=>ros(g).includes(k))))}`)});
      $$('[data-pd]',el).forEach(b=>b.onclick=()=>{const k=fk(b.dataset.pd);k.paid=true;logA('Оплата за обучение: '+k.name);save();kit.toast('Оплата отмечена',k.name);render('oplaty')})};
    const A=allK(),sum=A.reduce((s,k)=>s+fee(k.g),0),paid=A.filter(k=>k.paid).reduce((s,k)=>s+fee(k.g),0),debt=A.filter(k=>!k.paid);
    el.innerHTML=`${kpi([['Начислено за '+MONN[now.getMonth()].toLowerCase(),money(sum),nf(A.length)+' '+ru(A.length,'ученик','ученика','учеников')],['Оплачено',money(paid),Math.round(paid/Math.max(1,sum)*100)+'%','up'],['Долг',money(sum-paid),nf(debt.length)+' '+ru(debt.length,'ученик','ученика','учеников'),debt.length?'warn':'']])}
<div class="atb">${seg('f',[['debt','Не оплатили',debt.length],['ok','Оплатили',A.length-debt.length],['all','Все',A.length]],f,'Фильтр')}<button type="button" class="abt abt-2" data-all>${ic('bell')}Напомнить всем должникам</button></div><div class="aop"></div>`;
    $('[data-seg=f]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=b.dataset.v;$$('[data-seg=f] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
    $('[data-all]',el).onclick=()=>{const n=allK().filter(k=>!k.paid).length;kit.toast(n?'Напоминания отправлены':'Должников нет',n?n+' '+ru(n,'родителю','родителям','родителям')+' ушёл счёт в ЕРИП и SMS':'')};paint()}};
  const o={stages:['Новая заявка','Пробное занятие','Договор','Учится'],win:2,convL:'договор',sumL:'Сумма за курс, р.',titlePh:'Например: математика, 11 класс',
    titles:[['Математика, 11 класс, подготовка к ЦЭ',190,260],['Физика, 11 класс',190,260],['Русский язык онлайн',160,200],['Индивидуально: математика',700,820],['Английский, 10 класс',160,200],['Химия, 11 класс',220,260],['Белорусский язык',190,255],['Математика, 9 класс',190,255]],
    nexts:['Позвонить родителю','Подтвердить пробное занятие','Отправить договор','Выставить счёт']};
  return dealCfg(o,{side:'light',owner:['Елена Пятёркина','Директор курсов'],mid:['gruppy','oplaty'],nDeals:30,staff:TT.slice(0,4).map(t=>[t.n,'Преподаватель: '+(SB[t.sb]||'').toLowerCase(),'Свои группы, посещаемость и ДЗ']).concat([['Оксана','Администратор','Группы, заявки и оплаты']]),roles:['Администратор','Преподаватель','Бухгалтер'],staffNote:'Преподаватель видит только свои группы и учеников, администратор — всё, кроме настроек оплаты.',
    tryIt:'Запишитесь на пробное занятие на сайте',hello:()=>{const f=G.reduce((s,g)=>s+Math.max(0,g[5]-g[6]),0);return 'Свободных мест: '+f+'.'},
    today:()=>{const L=lessons(Date.now()).filter(x=>toMin(x.tm)+90>new Date().getHours()*60+new Date().getMinutes());return{t:'Занятия сегодня',html:L.length?`<ul class="ahi">${L.map(x=>`<li><b>${x.tm} · ${esc(gName(x.g))}</b><span>${esc(TG[x.g[0]]?shN(TG[x.g[0]].n):'')} · ${esc(x.g[4])} · ${x.g[6]} ${ru(x.g[6],'ученик','ученика','учеников')}</span></li>`).join('')}</ul>`:empty('Сегодня занятий больше нет'),act:`<button type="button" class="abt abt-2 abt-s" data-gov="gruppy">Группы</button>`}},
    att:()=>{const L=[];const full=G.filter(g=>g[5]-g[6]<=0);if(full.length)L.push([`${full.length} ${ru(full.length,'группа заполнена','группы заполнены','групп заполнено')}`,full.map(gName).slice(0,2).join('; ')+'. Можно открыть ещё одну','',()=>go('gruppy')]);const d=allK().filter(k=>!k.paid).length;if(d)L.push([`${d} ${ru(d,'ученик не оплатил','ученика не оплатили','учеников не оплатили')} месяц`,'Отправьте напоминание с счётом в ЕРИП','warn',()=>go('oplaty')]);return L},
    leadMk:(b,c,d)=>{const g=b.gid&&G.find(x=>x[0]===b.gid);if(g){const L=ros(g);const k=L[L.length-1];if(k)Object.assign(k,{name:b.name||k.name,cl:c?c.id:k.cl,site:1,paid:false,att:100});d.title='Пробное: '+gName(g);d.stage=1;d.sum=Math.round(fee(g)*5*.85)}},
    funnel:['Посетители','Прошли подбор','Открыли группы','Записались на пробное'],cunit:'Заявок',
    exports2:[['Ученики по группам',()=>csv('ucheniki',['Ученик','Группа','Расписание','Родитель','Телефон','Оплата'],allK().map(k=>{const c=cli(k.cl)||{};return[k.name,gName(k.g),k.g[3],c.name,telH(c.phone),k.paid?'оплачено':'долг']}))]],
    rev:[['Сын сдал ЦЭ по математике на 87, начинали с 40.',5],['Пробные тесты каждый месяц — видно, где проседает.',5],['Удобно, что занятия записываются, можно пересмотреть.',5],['Группа заполнилась, пришлось ждать место две недели.',4],['Отчёты после каждого пробника очень помогают.',5]]})};

CF.photographer=()=>{const PK=gv('PK')||[['short','Регистрация и прогулка','4 часа, 250+ фото',620],['half','Полдня','6 часов, сборы и банкет до торта, 400+ фото',890],['full','Весь день','10 часов, от сборов до последнего танца, 700+ фото',1290]];
  const EX=gv('EX')||[['sec','Второй фотограф',260],['book','Фотокнига 30×30, 40 страниц',240],['teaser','Тизер 60 секунд из снимков',90],['fast','30 лучших фото через 3 дня',70]];
  const LSK='vspyshkina-booked',mine=()=>{const m=gv('mine');return Array.isArray(m)?m:(ls.get(LSK,[])||[])};const key=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
  const putMine=L=>{const m=gv('mine');if(Array.isArray(m)){m.length=0;m.push(...L)}ls.set(LSK,L);['drawCal','nearest'].forEach(n=>{try{const f=gv(n);f&&f()}catch(e){}})};
  /* та же формула занятости, что календарь на сайте: status(d) из photographer/index.html */
  const raw=t=>{const d=new Date(t),wd=d.getDay(),m=d.getMonth(),h=(d.getDate()*31+m*17+d.getFullYear())%100,sm=m>=4&&m<=8;
    if(wd===6)return h<(sm?78:35)?'busy':h<(sm?90:48)?'hold':'free';if(wd===5)return h<(sm?45:15)?'busy':h<(sm?55:22)?'hold':'free';if(wd===0)return h<(sm?30:10)?'busy':'free';return h<6?'busy':'free'};
  const kf=t=>{const d=new Date(t),wd=d.getDay(),m=d.getMonth();return(wd===6||wd===5?1:.8)*(m>=4&&m<=8?1.15:1)};
  const DO=()=>st.x.dov||(st.x.dov={});
  const stat=t=>{const k=key(t),o=DO()[k];if(o)return o;if(mine().includes(k))return'site';return raw(t)};
  const shootOn=t=>st.orders.find(r=>r.dday===day0(t)&&!r.cancel);
  const PLACES=['Минск, Верхний город','Несвиж','Мир','Браслав','Минск, Ботанический сад','Заславль','Дудутки','Нарочь','Логойск','Гродно'];
  const FL=['Бронь','Договор','Съёмка','Отбор фото','Готовая галерея'];
  const mkShoot=(t,r,o={})=>{const pk=o.pk||pick(r,PK),ex=EX.filter(()=>r()<.3),pp=Math.round(pk[3]*kf(t));const z=day0(t),past=z<day0(),dd=Math.round((day0()-z)/DAY);
    const step=o.step!=null?o.step:!past?(r()<.85?1:0):dd<1?2:dd<21?3:4;const c=o.cl?cli(o.cl):pick(r,st.clients);const p2=pick(r,MN)+' и '+(c?c.name.split(' ')[0]:'');
    return{id:o.id||'sh'+ymd(z),no:'AV-'+String(new Date(z).getMonth()+1).padStart(2,'0')+String(new Date(z).getDate()).padStart(2,'0'),t:o.t||(()=>{const t0=z-Math.floor(30+r()*200)*DAY;return t0<Date.now()-DAY?wt(t0):wt(Date.now()-(1+r()*60)*DAY)})(),dday:z,slot:dfull(z),cl:c&&c.id,
      items:[{t:'Пакет «'+pk[1]+'»',q:1,p:pp}].concat(ex.map(e=>({t:e[1],q:1,p:e[2]}))),ship:o.place||pick(r,PLACES),pay:'Предоплата 30%, остаток в день съёмки',paid:step>=3,step,src:o.src||srcPick(r),rows:[['Пара',o.pair||p2],['Гостей',String(o.guests||20+Math.floor(r()*90))]]}};
  const so={t:'Съёмки',ic:'camera',flow:FL,products:()=>PK.map(p=>({k:'pk-'+p[0],n:'Пакет «'+p[1]+'»',price:p[3]})),unit1:'Съёмка',itemsL:'Пакет и опции',shipL:'Место',whenL:'Дата съёмки',waitL:'Без договора',manual:false,qPh:'Номер, пара, пакет',
    kpiV:(A,cnt)=>{const z=day0(),ok=A.filter(r=>!r.cancel),fu=ok.filter(r=>r.dday>=z),bk=ok.filter(r=>r.t>=addD(z,-29)),sm=L=>L.reduce((x,r)=>x+(r.sum??ordSum(r)),0);
      return[['Съёмок впереди',nf(fu.length),money(sm(fu))],['Забронировано за 30 дней',nf(bk.length)+' '+ru(bk.length,'съёмка','съёмки','съёмок'),money(sm(bk))],['Средний чек',money(ok.length?Math.round(sm(ok)/ok.length):0)],['Без договора',nf(cnt('0')),'',cnt('0')?'warn':'']]},u1:'съёмка',u2:'съёмки',u5:'съёмок',
    sort:(a,b)=>{const n=day0(),fa=a.dday>=n,fb=b.dday>=n;return fa!==fb?(fa?-1:1):fa?a.dday-b.dday:b.dday-a.dday},when:r=>esc(dlab(r.dday))+`<small class="mut">${WD[new Date(r.dday).getDay()]}</small>`,
    extra:r=>{const s=r.sum??ordSum(r),dep=Math.round(s*.3/10)*10;return `<div class="ad-box"><b>Деньги по съёмке</b><dl class="ad-dl"><dt>Предоплата 30%</dt><dd>${money(dep)} · ${r.step>=1?'получена':'ждём'}</dd><dt>Остаток</dt><dd>${money(s-dep)} · ${r.paid?'получен':'в день съёмки'}</dd>${r.step>=3?`<dt>Галерея</dt><dd>${r.step>=4?'отдана':'готова до '+new Date(addD(r.dday,21)).toLocaleDateString('ru-RU')}</dd>`:''}</dl></div>`}};
  V.daty={t:'Календарь дат',ic:'cal',grp:'Работа',draw(el,q){let vm=new Date();vm=new Date(vm.getFullYear(),vm.getMonth(),1);const LAB={free:'свободно',hold:'предварительная бронь',busy:'съёмка',site:'бронь с сайта',off:'закрыто',past:'прошло'};
    const paint=()=>{const y=vm.getFullYear(),m=vm.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();const cells=[];for(let i=0;i<first;i++)cells.push('<i class="apd-0"></i>');let fs=0,sh=0,hd=0;
      for(let d=1;d<=n;d++){const t=+new Date(y,m,d),past=t<day0(),s=stat(t),o=shootOn(t),cls=past?(o?'past is-busy':'past'):s;if(!past){if(s==='free'&&new Date(t).getDay()===6)fs++;if(s==='hold')hd++}if(o)sh++;
        cells.push(`<button type="button" class="apd is-${cls}${t===day0()?' is-today':''}" data-t="${t}" aria-label="${d} ${MON[m]}: ${o?'съёмка':LAB[past?'past':s]}"><b>${d}</b>${o?`<small>${esc(((o.rows||[])[0]||['',''])[1].split(' и ')[0])}</small>`:!past&&s==='hold'?'<small>бронь?</small>':!past&&s==='off'?'<small>выходной</small>':''}</button>`)}
      $('.adp',el).innerHTML=`<div class="adp-h"><button type="button" class="abt abt-2 abt-i" data-m="-1" aria-label="Предыдущий месяц"${y*12+m<=new Date().getFullYear()*12+new Date().getMonth()-6?' disabled':''}>${ic('left')}</button><b>${MONN[m]} ${y}</b><button type="button" class="abt abt-2 abt-i" data-m="1" aria-label="Следующий месяц"${y*12+m>=new Date().getFullYear()*12+new Date().getMonth()+12?' disabled':''}>${ic('right')}</button><span class="mut">${sh} ${ru(sh,'съёмка','съёмки','съёмок')} · свободных суббот: ${fs}${hd?' · предварительных броней: '+hd:''}</span></div>
<div class="adp-w">${['пн','вт','ср','чт','пт','сб','вс'].map(x=>`<span>${x}</span>`).join('')}</div><div class="adp-g">${cells.join('')}</div>
<p class="adp-l"><span class="is-free">свободно</span><span class="is-hold">предварительная бронь</span><span class="is-busy">съёмка</span><span class="is-site">бронь с сайта</span><span class="is-off">закрыто</span></p>`;
      $$('[data-m]',el).forEach(b=>b.onclick=()=>{vm=new Date(vm.getFullYear(),vm.getMonth()+(+b.dataset.m),1);paint()});
      $$('.apd[data-t]',el).forEach(b=>b.onclick=()=>openDay(+b.dataset.t,paint))};
    const z=day0(),up=st.orders.filter(r=>!r.cancel&&r.dday>=z);let fsat=0;for(let i=1;i<=90;i++){const t=addD(z,i);if(new Date(t).getDay()===6&&stat(t)==='free')fsat++}
    el.innerHTML=`${kpi([['Съёмок впереди',nf(up.length),money(up.reduce((s,r)=>s+(r.sum??ordSum(r)),0))],['Свободных суббот',nf(fsat),'на 3 месяца вперёд'],['Ждут галерею',nf(st.orders.filter(r=>!r.cancel&&r.step===3).length),'отбор и ретушь'],['Без договора',nf(up.filter(r=>r.step===0).length),'',up.some(r=>r.step===0)?'warn':'']])}
<div class="adp"></div><p class="ahint">${ic('spark')}Календарь связан с сайтом: закроете дату или забронируете её здесь — на сайте она станет занятой.</p>`;
    paint();if(q.t)openDay(+q.t,paint)}};
  const openDay=(t,done)=>{const z=day0(t),o=shootOn(z),s=stat(z),past=z<day0(),k=key(z);
    if(o){const mm=openOrder(so,o,done);return mm}
    const T=dfull(z)+(past?'':' · '+(s==='free'?'свободно':s==='hold'?'предварительная бронь':s==='off'?'закрыто':'занято'));
    const hk=hs('hold'+k),hc=st.clients[hk%st.clients.length];
    const m=drawer(esc(T),past?`<p class="ad-p">Этот день уже прошёл.</p>`:s==='hold'?`<div class="ad-box is-warn"><b>Предварительная бронь</b><span>${esc(hc.name)} держат дату и думают до ${new Date(addD(day0(),3)).toLocaleDateString('ru-RU')}. На сайте дата видна как «есть предварительная бронь», другие пары встают в очередь.</span></div>${contactBtns(hc.phone,hc.name)}<div class="ad-a"><button type="button" class="abt abt-2" data-rel>Снять бронь</button><button type="button" class="abt" data-conf>Подтвердить: предоплата получена</button></div>`
      :s==='free'?`<p class="ad-p">Дата свободна, на сайте её можно забронировать. Коэффициент цены: ${String(Math.round(kf(z)*100)/100).replace('.',',')} (будни дешевле, май–сентябрь дороже).</p><div class="ad-a"><button type="button" class="abt abt-2" data-off>Закрыть дату</button><button type="button" class="abt" data-book>Забронировать по звонку</button></div>`
      :s==='off'?`<p class="ad-p">Вы закрыли эту дату. На сайте она показана как занятая.</p><div class="ad-a"><button type="button" class="abt" data-open>Открыть дату</button></div>`
      :`<p class="ad-p">Дата занята.</p>`,(b,mm)=>{
      const fin=(msg,sub)=>{save();mm.close();kit.toast(msg,sub||'');done&&done()};
      const of=$('[data-off]',b);of&&(of.onclick=()=>{DO()[k]='off';putMine(mine().filter(x=>x!==k).concat(k));logA('Закрыта дата '+dlab(z));fin('Дата закрыта','На сайте она теперь занята')});
      const op=$('[data-open]',b);op&&(op.onclick=()=>{delete DO()[k];putMine(mine().filter(x=>x!==k));logA('Открыта дата '+dlab(z));fin('Дата открыта','На сайте её снова можно забронировать')});
      const rl=$('[data-rel]',b);rl&&(rl.onclick=()=>{DO()[k]='free';logA('Снята предварительная бронь '+dlab(z));fin('Бронь снята','Первой паре из очереди ушло сообщение')});
      const cf=$('[data-conf]',b);cf&&(cf.onclick=()=>{DO()[k]='busy';putMine(mine().filter(x=>x!==k).concat(k));st.orders.unshift(mkShoot(z,rng('hold'+k),{cl:hc.id,step:1,t:Date.now(),id:uid('sh')}));logA('Подтверждена бронь '+dlab(z));fin('Бронь подтверждена','Съёмка добавлена, договор ушёл паре')});
      const bk=$('[data-book]',b);bk&&(bk.onclick=()=>{mm.close();setTimeout(()=>{const m2=dialog('Бронь на '+esc(dlab(z)),`<form class="ad-f ad-2" novalidate>${sel('pk','Пакет',PK.map((p,i)=>[i,p[1]+' — '+money(Math.round(p[3]*kf(z)))]),1)}${field('place','Место','','text','placeholder="Несвиж"')}${field('phone','Телефон','','tel','required autocomplete="off"')}${field('name','Имена пары','','text','required autocomplete="off" placeholder="Аня и Миша"')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Забронировать</button></div></form>`,bx=>{const f=$('form',bx);
        f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);const c=ensureCli(d.name.trim(),d.phone,'','Звонок');DO()[k]='busy';putMine(mine().filter(x=>x!==k).concat(k));
          st.orders.unshift(mkShoot(z,rng(k+Date.now()),{pk:PK[+d.pk],cl:c.id,step:0,t:Date.now(),id:uid('sh'),place:d.place.trim()||'уточнить',pair:d.name.trim(),src:'Звонок'}));logA('Бронь по звонку: '+dlab(z));save();m2.close();kit.toast('Дата забронирована',dlab(z)+' · на сайте она уже занята');done&&done()})})},280)})});return m};
  V.pakety=catView({t:'Пакеты и цены',ic:'tag',items:()=>PK.map(p=>({k:'pk-'+p[0],n:p[1],g:'Пакеты',price:p[3],sub:p[2]})).concat(EX.map(e=>({k:'ex-'+e[0],n:e[1],g:'Опции',price:e[2]}))),hideL:'На сайте',offL:'Скрыто',
    hint:'Цена пакета на сайте умножается на коэффициент даты: будни −20%, с мая по сентябрь +15%. Опции добавляются к сумме.'});
  return shopCfg(so,{nOrd:0,nav:['dash','daty','zakazy','inbox','clients','pakety','reviews','stats','settings'],side:'light',owner:['Алина Вспышкина','Фотограф'],staff:[['Катя','Второй фотограф','Свои съёмки и даты'],['Лена','Ретушёр','Галереи в работе и сроки']],roles:['Второй фотограф','Ретушёр','Ассистент'],staffNote:'Ретушёр видит только галереи в работе, второй фотограф — свои даты.',
    cunit:'Съёмок',unitMany:'броней',pushT:'бронь даты',tryIt:'Забронируйте дату на сайте',todayT:'Ближайшие съёмки',
    seed:r=>{for(let i=-150;i<=300;i++){const t=addD(day0(),i);if(raw(t)==='busy')st.orders.push(mkShoot(t,rng('sh'+ymd(t))))}st.orders.sort((a,b)=>b.t-a.t)},
    kpi:()=>{const z=day0(),y=new Date().getFullYear(),Y=st.orders.filter(r=>!r.cancel&&new Date(r.dday).getFullYear()===y),up=st.orders.filter(r=>!r.cancel&&r.dday>=z);let fs=0;for(let i=1;i<=90;i++){const t=addD(z,i);if(new Date(t).getDay()===6&&stat(t)==='free')fs++}
      return[['Съёмок в '+y+' году',nf(Y.length),money(Y.reduce((s,r)=>s+(r.sum??ordSum(r)),0))],['Впереди',nf(up.length),'ближайшая '+(up.length?dlab(Math.min(...up.map(r=>r.dday))):'—')],['Свободных суббот',nf(fs),'на 3 месяца'],['Ждут галерею',nf(st.orders.filter(r=>!r.cancel&&r.step===3).length),'отбор и ретушь']]},
    chart:()=>{const v=[],l=[];const n=new Date();for(let i=-5;i<=6;i++){const a=new Date(n.getFullYear(),n.getMonth()+i,1),b=new Date(n.getFullYear(),n.getMonth()+i+1,1);v.push(st.orders.filter(r=>!r.cancel&&r.dday>=+a&&r.dday<+b).reduce((s,r)=>s+(r.sum??ordSum(r)),0));l.push(MONS[a.getMonth()])}return{t:'Съёмки по месяцам',v,l,fmt:money,short:v=>v>=1000?(v/1000).toLocaleString('ru-RU')+' тыс.':nf(v),sub:'полгода назад и полгода вперёд'}},
    today:()=>{const L=st.orders.filter(r=>!r.cancel&&r.dday>=day0()).sort((a,b)=>a.dday-b.dday).slice(0,5);return{t:'Ближайшие съёмки',html:L.length?`<ul class="ahi">${L.map(r=>`<li><button type="button" class="alink" data-to="${r.id}">${esc(dlab(r.dday))} · ${esc(((r.rows||[])[0]||['',''])[1])}</button><span>${esc(r.items[0].t)} · ${esc(r.ship)}</span><em>${badge(...OSTEP(so,r))}</em></li>`).join('')}</ul>`:empty('Съёмок пока нет'),act:`<button type="button" class="abt abt-2 abt-s" data-gov="daty">Календарь</button>`,wire:el=>$$('[data-to]',el).forEach(b=>b.onclick=()=>openOrder(so,st.orders.find(r=>r.id===b.dataset.to),()=>render('dash')))}},
    att:()=>{const L=[];const nd=st.orders.filter(r=>!r.cancel&&r.step===0&&r.dday>=day0());if(nd.length)L.push([`${nd.length} ${ru(nd.length,'бронь без договора','брони без договора','броней без договора')}`,'Отправьте договор и ссылку на предоплату','warn',()=>go('zakazy',{f:'0'})]);
      const gl=st.orders.filter(r=>!r.cancel&&r.step===3&&addD(r.dday,21)<addD(day0(),4));if(gl.length)L.push([`${gl.length} ${ru(gl.length,'галерея','галереи','галерей')}: срок сдачи на этой неделе`,'По договору готовые фото через 3 недели','',()=>go('zakazy',{f:'3'})]);return L},
    quick:[['Календарь дат','cal',()=>go('daty')],['Съёмки','camera',()=>go('zakazy')]],hello:()=>{const up=st.orders.filter(r=>!r.cancel&&r.dday>=day0()).sort((a,b)=>a.dday-b.dday)[0];return up?'Ближайшая съёмка '+dlab(up.dday)+'.':'Съёмок впереди нет.'},
    fromLead:(b,c)=>{if(!b.start||b.hold)return false;const z=day0(b.start);const pk=PK.find(p=>b.pk&&b.pk.includes(p[1]))||PK[1];const r=mkShoot(z,rng('site'+b.t),{pk,cl:c&&c.id,step:0,t:b.t,id:uid('sh'),place:b.place||'уточнить',pair:b.name,src:'Сайт'});r.site=1;st.orders.unshift(r);return true},
    exports:[['Съёмки',()=>csv('semki',['Дата съёмки','Пара','Телефон','Пакет','Место','Сумма, р.','Этап'],st.orders.filter(r=>!r.cancel).sort((a,b)=>a.dday-b.dday).map(r=>{const c=cli(r.cl)||{};return[new Date(r.dday).toLocaleDateString('ru-RU'),((r.rows||[])[0]||['',''])[1],telH(c.phone),r.items[0].t,r.ship,r.sum??ordSum(r),OSTEP(so,r)[0]]}))]],
    funnel:['Посетители','Смотрели портфолио','Выбрали дату','Забронировали'],integ:[['Календарь Google','Даты съёмок в телефоне','on'],['bePaid','Предоплата картой по ссылке','on'],['Pixieset','Онлайн-галереи для отбора','on'],['Telegram-бот','Брони приходят в мессенджер','on']],
    rev:[['Алина успокоила всех, даже бабушку. Фото — как кино.',5],['Выбрали дату на сайте ночью, утром уже был договор.',5],['Тизер пришёл через три дня, переслали всем родственникам.',5],['Галерею ждали ровно три недели, как обещали.',4],['Несвиж после дождя — лучшие кадры в нашей жизни.',5]]})};

/* ===== 16. Настройки демо: компании ===== */
CF.renovation=()=>{const STG=(gv('STG')||[['Черновые работы',.38],['Инженерия',.22],['Чистовая отделка',.3],['Уборка и сдача',.1]]).map(s=>[s[0],s[1]]);
  const FM=['Виктор Шульга','Андрей Мисюк','Олег Тарасевич'];const KIND=[['cos','Косметический',45],['cap','Капитальный',110],['key','Под ключ с дизайном',160]];
  const OBJ=()=>st.x.obj||(st.x.obj=(()=>{const r=rng(SLUG+'obj'),L=[];const T=[['Двушка',[48,64]],['Однушка',[34,44]],['Трёшка',[68,90]],['Дом',[120,190]],['Офис',[60,140]],['Новостройка',[52,78]],['Ванная и санузел',[8,12]]];
    T.forEach((tp,i)=>{const a=Math.round(tp[1][0]+r()*(tp[1][1]-tp[1][0])),k=i===6?KIND[1]:i===3?KIND[2]:pick(r,KIND),days=Math.round(a*(k[0]==='cos'?.55:k[0]==='cap'?1.05:1.4)+10),start=addD(day0(),-Math.floor(3+r()*days*.85)),dl=addD(start,days);
      const prog=Math.max(.03,Math.min(.96,(Date.now()-start)/(dl-start)+(r()-.55)*.18));let acc=0,sg=0;while(sg<STG.length-1&&prog>=acc+STG[sg][1]){acc+=STG[sg][1];sg++}
      L.push({id:'ob'+i,cl:pick(r,st.clients).id,title:tp[0]+', '+pick(r,STREETS)+', '+(1+Math.floor(r()*120)),kind:k[0],a,fm:i%FM.length,start,dl,stg:sg,sp:Math.max(5,Math.min(95,Math.round((prog-acc)/STG[sg][1]*100))),sum:Math.round(a*k[2]/10)*10,paid:STG.map((s,j)=>j<sg||(j===sg&&r()<.65)),photo:addD(day0(),-Math.floor(r()*9)),s:1})});return L})());
  const kn=k=>(KIND.find(x=>x[0]===k)||KIND[1])[1];const pr=ob=>Math.round((STG.slice(0,ob.stg).reduce((s,x)=>s+x[1],0)+STG[ob.stg][1]*ob.sp/100)*100);
  const tp=ob=>Math.round(Math.max(0,Math.min(1,(Date.now()-ob.start)/(ob.dl-ob.start)))*100);const got=ob=>STG.reduce((s,x,j)=>s+(ob.paid[j]?ob.sum*x[1]:0),0);const owe=ob=>STG.reduce((s,x,j)=>s+(!ob.paid[j]&&j<=ob.stg?ob.sum*x[1]:0),0);
  const done=ob=>ob.stg>=STG.length-1&&ob.sp>=100;
  const openOb=(ob,cb)=>{const c=cli(ob.cl)||{name:''};const m=drawer(esc(ob.title),`<div class="ad-meta">${badge(done(ob)?'Сдан':STG[ob.stg][0],done(ob)?'done':'work')}${pr(ob)+8<tp(ob)?badge('Отстаёт от графика','lost'):''}<span>${esc(kn(ob.kind))}, ${ob.a} м² · прораб ${esc(FM[ob.fm])}</span></div>
<div class="ad-cl"><b>${esc(c.name)}</b>${c.phone?`<a href="tel:${telD(c.phone)}">${telH(c.phone)}</a>`:''}</div>${contactBtns(c.phone,c.name)}
${kpi([['Готово',pr(ob)+'%','по графику '+tp(ob)+'%'],['Смета',money(ob.sum)],['Получено',money(got(ob)),owe(ob)?'ждём '+money(owe(ob)):'долга нет',owe(ob)?'warn':'up'],['Сдача',new Date(ob.dl).toLocaleDateString('ru-RU'),ob.dl<Date.now()&&!done(ob)?'срок прошёл':'через '+Math.max(0,Math.round((ob.dl-day0())/DAY))+' дн.']])}
<h4 class="ad-h4">Этапы и оплаты</h4><ul class="apl">${STG.map((x,j)=>`<li><span><b>${j+1}. ${esc(x[0])}</b><small class="mut">${j<ob.stg||done(ob)?'выполнено':j===ob.stg?'в работе, '+ob.sp+'%':'впереди'} · ${money(ob.sum*x[1])}</small></span><label class="ack"><input type="checkbox" data-pay="${j}"${ob.paid[j]?' checked':''}><span>Оплачено</span></label></li>`).join('')}</ul>
<form class="ad-f">${done(ob)?'':`<label class="af"><span>Текущий этап готов на <b data-spv>${ob.sp}</b>%</span><input type="range" min="0" max="100" step="5" value="${ob.sp}" name="sp"></label>`}${field('note','Заметка по объекту',ob.note||'','textarea','placeholder="Что важно прорабу и клиенту"')}
<div class="ad-a"><button type="button" class="abt abt-2" data-ph>${ic('camera')}Отправить фотоотчёт</button>${done(ob)?'':`<button type="button" class="abt abt-2" data-nx>${ic('check')}${ob.stg<STG.length-1?'Этап сдан':'Объект сдан'}</button>`}<button class="abt" type="submit">Сохранить</button></div></form>
<p class="ahint">${ic('spark')}Фотоотчёт последний раз: ${esc(dlab(ob.photo))}. Клиент видит этапы, фото и акты в своём кабинете на сайте.</p>`,(b,mm)=>{
    $$('[data-pay]',b).forEach(i=>i.onchange=()=>{ob.paid[+i.dataset.pay]=i.checked;save();kit.toast(i.checked?'Оплата этапа отмечена':'Оплата снята',STG[+i.dataset.pay][0]+': '+money(ob.sum*STG[+i.dataset.pay][1]))});
    const rg=$('[name=sp]',b);rg&&rg.addEventListener('input',()=>{$('[data-spv]',b).textContent=rg.value});
    $('[data-ph]',b).onclick=()=>{ob.photo=Date.now();save();kit.toast('Фотоотчёт отправлен','Клиент получил уведомление и фото в кабинете')};
    const nx=$('[data-nx]',b);nx&&(nx.onclick=()=>{if(ob.stg<STG.length-1){ob.stg++;ob.sp=0;logA(`${ob.title}: этап «${STG[ob.stg-1][0]}» сдан`);kit.toast('Этап сдан','Клиенту ушёл акт и счёт на следующий этап')}else{ob.sp=100;logA(`${ob.title}: объект сдан`);kit.toast('Объект сдан','Гарантия 3 года начинается сегодня')}save();mm.close()});
    $('form',b).addEventListener('submit',e=>{e.preventDefault();const d=fdata(e.target);if(d.sp!=null)ob.sp=+d.sp;ob.note=d.note;save();mm.close();kit.toast('Сохранено')})});m.addEventListener('kit:close',()=>cb&&cb());return m};
  V.obekty={t:'Объекты',ic:'hammer',grp:'Работа',count:()=>OBJ().filter(ob=>!done(ob)&&pr(ob)+8<tp(ob)).length,draw(el){const L=OBJ(),act=L.filter(ob=>!done(ob)),z=day0();
    el.innerHTML=`${kpi([['Объектов в работе',nf(act.length)],['Сдаём в этом месяце',nf(act.filter(ob=>new Date(ob.dl).getMonth()===new Date().getMonth()&&new Date(ob.dl).getFullYear()===new Date().getFullYear()).length)],['Ждём оплату',money(L.reduce((s,ob)=>s+owe(ob),0)),'за начатые этапы',L.some(ob=>owe(ob))?'warn':''],['Отстают от графика',nf(act.filter(ob=>pr(ob)+8<tp(ob)).length),'',act.some(ob=>pr(ob)+8<tp(ob))?'warn':'']])}
<div class="atb"><button type="button" class="abt" data-new>${ic('plus')}Новый объект</button></div><div class="aob">${L.map(ob=>{const c=cli(ob.cl)||{},p=pr(ob),t=tp(ob),late=!done(ob)&&p+8<t;return `<button type="button" class="aob-i${late?' is-late':''}" data-ob="${ob.id}"><b>${esc(ob.title)}</b><span>${esc(c.name||'')} · ${esc(kn(ob.kind).toLowerCase())}, ${ob.a} м²</span><span class="aob-p"><i style="width:${p}%"></i><em style="left:${t}%" title="По графику ${t}%"></em></span><span class="aob-f"><span>${done(ob)?'Сдан':esc(STG[ob.stg][0])+' · '+p+'%'}</span><span>${done(ob)?'':ob.dl<z?'срок прошёл':'сдача '+esc(dlab(ob.dl))}</span></span><small>прораб ${esc(FM[ob.fm])}${owe(ob)?' · ждём '+money(owe(ob)):''}</small></button>`}).join('')}</div>
<p class="ahint">${ic('spark')}Синяя полоса — сделано, засечка — где объект должен быть по графику. Каждую пятницу прораб отправляет клиенту фотоотчёт.</p>`;
    $$('[data-ob]',el).forEach(b=>b.onclick=()=>openOb(OBJ().find(x=>x.id===b.dataset.ob),()=>render('obekty')));
    $('[data-new]',el).onclick=()=>{const m=dialog('Новый объект',`<form class="ad-f ad-2" novalidate>${field('title','Объект и адрес','','text','required placeholder="Двушка, ул. Есенина, 12"')}${sel('kind','Ремонт',KIND.map(k=>[k[0],k[1]+', '+k[2]+' р./м²']),'cap')}${field('a','Площадь, м²','50','number','required min="3" max="1000"')}${sel('fm','Прораб',FM.map((f,i)=>[i,f]),0)}${field('phone','Телефон клиента','','tel','required autocomplete="off"')}${field('name','Имя клиента','','text','required autocomplete="off"')}<div class="ad-a"><button type="button" class="abt abt-2" data-kit-close>Отмена</button><button class="abt" type="submit">Добавить</button></div></form>`,bx=>{const f=$('form',bx);
      f.elements.phone.addEventListener('input',()=>{const c=cliByPhone(f.elements.phone.value);if(c&&!f.elements.name.value)f.elements.name.value=c.name});
      f.addEventListener('submit',e=>{e.preventDefault();if(!kit.check(f))return;const d=fdata(f);const k=KIND.find(x=>x[0]===d.kind),a=Math.max(3,+d.a||0),days=Math.round(a*(k[0]==='cos'?.55:k[0]==='cap'?1.05:1.4)+10);const c=ensureCli(d.name.trim(),d.phone,'','Звонок');
        OBJ().unshift({id:uid('ob'),cl:c.id,title:d.title.trim(),kind:k[0],a,fm:+d.fm,start:day0(),dl:addD(day0(),days),stg:0,sp:0,sum:Math.round(a*k[2]/10)*10,paid:STG.map(()=>false),photo:day0()});logA('Новый объект: '+d.title.trim());save();m.close();kit.toast('Объект добавлен','Сдача через '+days+' '+ru(days,'день','дня','дней')+', клиенту открыт кабинет');render('obekty')})})}}};
  V.ceny=catView({t:'Цены за м²',ic:'tag',items:()=>KIND.map(k=>({k:'kd-'+k[0],n:k[1],g:'Ремонт',price:k[2],sub:'за м², работы без материалов'})).concat([['tp','Тёплые полы',14],['dem','Демонтаж старой отделки',8],['dz','Дизайн-проект',18]].map(x=>({k:'cx-'+x[0],n:x[1],g:'Дополнительно',price:x[2],sub:'за м²'}))),hideL:'В калькуляторе',offL:'Скрыто',csv:true,csvName:'ceny',
    hint:'По этим ценам считает калькулятор сметы на сайте. Для новостройки работы на 10% дешевле, демонтаж не нужен.'});
  const o={stages:['Заявка','Выезд прораба','Смета отправлена','Договор','Объект в работе'],win:3,sumL:'Сумма сметы, р.',titlePh:'Например: капитальный ремонт двушки',
    titles:[['Капитальный ремонт двушки, 54 м²',5500,7500],['Косметика в однушке',1500,2600],['Ванная под ключ',2200,3800],['Дом под ключ, 160 м²',22000,32000],['Офис 90 м²',6000,9500],['Новостройка под ключ, 72 м²',9800,12500],['Кухня и коридор',2400,3900]],
    nexts:['Согласовать выезд прораба','Отправить смету','Обсудить смету','Подписать договор','Согласовать дату начала']};
  return dealCfg(o,{side:'dark',owner:['Вадим Отвесов','Директор'],mid:['obekty'],mid2:['ceny'],nDeals:30,staff:FM.map(f=>[f,'Прораб','Свои объекты, этапы и фотоотчёты']).concat([['Светлана','Сметчик','Заявки, сметы и договоры']]),roles:['Прораб','Сметчик','Бухгалтер'],staffNote:'Прораб видит только свои объекты и отправляет фотоотчёты, сметчик — заявки и сметы.',
    tryIt:'Вызовите прораба на сайте',hello:()=>{const n=OBJ().filter(ob=>!done(ob)).length;return 'В работе '+n+' '+ru(n,'объект','объекта','объектов')+'.'},
    today:()=>{const L=OBJ().filter(ob=>!done(ob));return{t:'Объекты',html:`<ul class="ahi">${L.slice(0,6).map(ob=>`<li><button type="button" class="alink" data-tob="${ob.id}">${esc(ob.title)}</button><span>${esc(STG[ob.stg][0])} · ${pr(ob)}% · ${esc(FM[ob.fm])}</span>${pr(ob)+8<tp(ob)?`<em>${badge('Отстаёт','lost')}</em>`:''}</li>`).join('')}</ul>`,act:`<button type="button" class="abt abt-2 abt-s" data-gov="obekty">Все</button>`,wire:el=>$$('[data-tob]',el).forEach(b=>b.onclick=()=>openOb(OBJ().find(x=>x.id===b.dataset.tob),()=>render('dash')))}},
    att:()=>{const L=[];const ow=OBJ().filter(ob=>owe(ob));if(ow.length)L.push([`${ow.length} ${ru(ow.length,'объект ждёт','объекта ждут','объектов ждут')} оплату этапа`,'Всего '+money(ow.reduce((s,ob)=>s+owe(ob),0))+'. Счёт уже в кабинете клиента','warn',()=>go('obekty')]);
      const ph=OBJ().filter(ob=>!done(ob)&&Date.now()-ob.photo>6*DAY);if(ph.length)L.push([`${ph.length} ${ru(ph.length,'объект','объекта','объектов')} без фотоотчёта больше недели`,'Клиенты ждут фото каждую пятницу','',()=>openOb(ph[0],()=>render('dash'))]);return L},
    funnel:['Посетители','Посчитали смету','Открыли объекты','Вызвали прораба'],
    exports2:[['Объекты',()=>csv('obekty',['Объект','Клиент','Телефон','Ремонт','Площадь, м²','Прораб','Этап','Готово, %','Смета, р.','Получено, р.','Сдача'],OBJ().map(ob=>{const c=cli(ob.cl)||{};return[ob.title,c.name,telH(c.phone),kn(ob.kind),ob.a,FM[ob.fm],STG[ob.stg][0],pr(ob),ob.sum,Math.round(got(ob)),new Date(ob.dl).toLocaleDateString('ru-RU')]}))]],
    rev:[['Сдали на три дня раньше, смета не выросла ни на рубль.',5],['Фотоотчёты каждую пятницу — можно не ездить на объект.',5],['Прораб Виктор всегда на связи, даже в субботу.',5],['Задержались с плиткой на неделю, но предупредили и дали скидку.',4],['Скрытые работы сфотографировали, теперь знаем, где трубы.',5]]})};

CF.bakery=()=>{const menu=gv('menu')||{},fills=gv('fills')||[['Шоколад и вишня',42],['Медовик',36],['Морковный',38],['Красный бархат',44],['Фисташка и малина',48]];
  const MP=Object.entries(menu).flatMap(([g,L],gi)=>L.map((x,i)=>({k:'m'+gi+'-'+i,n:x[0],g,price:x[2],sub:x[1]})));const CK=fills.map((f,i)=>({k:'ck'+i,n:'Торт «'+f[0]+'», 2 кг',price:f[1]*2}));
  const FL=['Принят','Готовим','Готов к выдаче','Выдан'];const BT=[['Круассан',['7:00','10:00','13:00','16:00'],24],['Синнабон',['8:00','12:00','17:00'],16],['Хлеб на закваске',['7:30','15:00'],12],['Пирог с вишней',['9:00','14:00','18:00'],10]];
  const slotT=(day,r)=>{const m=480+Math.floor(r()*24)*30;return(day===0?'Сегодня':day===1?'Завтра':new Date(addD(day0(),day)).toLocaleDateString('ru-RU'))+', '+hhmm(m)};
  const o={t:'Предзаказы',flow:FL,of:r=>!r.cake,products:()=>MP,ships:['Самовывоз, ул. Сурганова, 43'],pays:['Картой онлайн','Картой онлайн','На кассе'],noBase:4100,unit1:'Предзаказ',waitL:'Ждут сборки',itemsL:'Состав',shipL:'Выдача',newH:'Предзаказ по телефону',prodL:'Позиция',
    mk:(rec,r,age)=>{const day=age<.4?(r()<.7?0:1):-Math.ceil(age);rec.slot=slotT(day,r);rec.dday=addD(day0(),day);if(day>=0)rec.step=Math.min(rec.step,day===0?Math.floor(r()*3):0);rec.items=rec.items.map(i=>Object.assign(i,{q:Math.min(i.q,3)}))}};
  const oc={t:'Торты на заказ',ic:'cake',flow:FL,of:r=>!!r.cake,products:()=>CK,ships:['Самовывоз, ул. Сурганова, 43'],pays:['Предоплата 50% картой'],noBase:3900,idp:'k',unit1:'Торт',u1:'торт',u2:'торта',u5:'тортов',waitL:'Новые',itemsL:'Торт',shipL:'Выдача',newT:'Торт',newH:'Торт по телефону',prodL:'Торт',
    mk:(rec,r,age)=>{rec.cake=1;const day=age<2?Math.floor(2+r()*8):-Math.ceil(age-1);rec.dday=addD(day0(),day);rec.slot=new Date(rec.dday).toLocaleDateString('ru-RU')+', '+pick(r,['10:00','12:00','15:00','18:00']);rec.step=day>2?0:day>0?1:day===0?2:3;rec.paid=rec.step>=3;
      const f=pick(r,fills),kg=pick(r,[1.5,2,2.5,3,3.5]);rec.items=[{t:'Торт «'+f[0]+'», '+String(kg).replace('.',',')+' кг',q:1,p:Math.round(kg*f[1])}];rec.rows=[['Надпись',pick(r,['«С днём рождения, Маша!»','«С юбилеем, папа!»','без надписи','«Нам 10 лет»','«Поздравляем!»'])],['Декор',pick(r,['свежие ягоды','шоколадный декор','фигурки','ягоды и надпись'])]];
      rec.pay='Предоплата 50% картой';rec.rows.unshift(['Предоплата',money(Math.ceil(rec.items[0].p/2))+(rec.step>=1?' получена':' ждём')])}};
  V.torty=ordView(oc);
  const PD=()=>{const k=ymd(Date.now()),P=st.x.pech||(st.x.pech={});if(!P[k]){for(const x in P)delete P[x];P[k]={n:{},done:{}}}return P[k]};
  V.pech={t:'План выпечки',ic:'cake',grp:'Работа',draw(el){const p=PD(),now=(Date.now()-day0())/MIN;const pre=st.orders.filter(r=>!r.cake&&!r.cancel&&r.dday===day0());
    const rows=BT.flatMap(([n,ts,N],bi)=>ts.map((t,ti)=>({n,t,id:bi+'-'+ti,q:p.n[bi+'-'+ti]??N,res:pre.filter(r=>toMin((r.slot||'').split(', ')[1]||'0:00')>=toMin(t)&&(ti===ts.length-1||toMin((r.slot||'').split(', ')[1]||'0:00')<toMin(ts[ti+1]))).reduce((s,r)=>s+r.items.filter(i=>i.t===n).reduce((a,i)=>a+i.q,0),0)}))).sort((a,b)=>toMin(a.t)-toMin(b.t));
    const stt=x=>p.done[x.id]||toMin(x.t)<=now?['Из печи','done']:toMin(x.t)-now<=40?['В печи','warn']:['По плану','plan'];
    el.innerHTML=`${kpi([['Партий сегодня',nf(rows.length),nf(rows.filter(x=>stt(x)[1]==='done').length)+' уже из печи'],['Изделий в плане',nf(rows.reduce((s,x)=>s+x.q,0))],['Отложено под предзаказы',nf(rows.reduce((s,x)=>s+x.res,0)),'штук'],['Предзаказов на сегодня',nf(pre.length)]])}
${tbl([['Время','','nw'],['Изделие'],['Партия, шт.','','nw'],['Под предзаказы','','r nw'],['Статус','','nw'],['','','r']],rows.map(x=>{const s=stt(x);return[`<b>${x.t}</b>`,esc(x.n),`<input class="ain ain-s" type="number" min="0" max="200" step="1" value="${x.q}" data-q="${x.id}" aria-label="Партия: ${esc(x.n)}, ${x.t}">`,x.res?nf(x.res):'—',badge(...s),s[1]==='done'?'':`<button type="button" class="abt abt-2 abt-s" data-dn="${x.id}">Готово</button>`]}))}
<p class="ahint">${ic('spark')}Время партий совпадает с «доской из печи» на сайте. Нажмите «Готово», когда партия вышла раньше: гости увидят свежую выпечку.</p>`;
    $$('[data-q]',el).forEach(i=>i.onchange=()=>{const v=Math.max(0,Math.round(+i.value||0));i.value=v;p.n[i.dataset.q]=v;save();kit.toast('Партия изменена',v+' шт.')});
    $$('[data-dn]',el).forEach(b=>b.onclick=()=>{p.done[b.dataset.dn]=1;save();const x=rows.find(r=>r.id===b.dataset.dn);kit.toast('Партия из печи',x.n+', '+x.q+' шт.');render('pech')})}};
  return shopCfg(o,{nav:['dash','zakazy','torty','pech','inbox','tovary','clients','reviews','stats','settings'],side:'dark',owner:['Дарья Булочкина','Владелица пекарни'],staff:[['Настя','Бариста','Предзаказы и выдача'],['Михаил','Пекарь','План выпечки на день'],['Оля','Кондитер','Торты на заказ']],roles:['Бариста','Пекарь','Кондитер','Бухгалтер'],staffNote:'Пекарь видит только план выпечки, кондитер — торты, бариста — предзаказы и стоп-лист.',
    catV:catView({t:'Меню и стоп-лист',ic:'list',items:()=>MP,hideL:'В меню',offL:'Стоп-лист',onL:'Позиция снова в меню',offT:'Позиция в стоп-листе',hint:'Закончилась выпечка — снимите галочку, и позиция пропадёт из предзаказа на сайте до конца дня. В демо изменения хранятся только в кабинете.'}),
    tryIt:'Сделайте предзаказ или закажите торт на сайте',todayT:'Предзаказы и торты',cunit:'Заказов',
    seed:r=>{seedOrders(r,oc,12,40);st.orders.sort((a,b)=>b.t-a.t)},nOrd:60,
    inMk:(r,x)=>{if(r.items.some(i=>/^Торт/.test(i.t))){r.cake=1;const m=String(x.ship||'').match(/(\d{1,2}\.\d{2}|к \S+)/);r.slot=m?m[0]:'';r.dday=day0()}else{const m=String(x.ship||'').match(/,\s*([^,]+)$/);r.slot=m?m[1]:'Сегодня';r.dday=day0()}},
    att:()=>{const L=[];const ck=st.orders.filter(r=>r.cake&&!r.cancel&&r.step===0);if(ck.length)L.push([`${ck.length} ${ru(ck.length,'торт ждёт','торта ждут','тортов ждут')} подтверждения`,'Позвоните заказчику и уточните надпись и декор','warn',()=>go('torty',{f:'0'})]);const off=MP.filter(x=>(st.cat[x.k]||{}).hidden).length;if(off)L.push([`В стоп-листе ${off} ${ru(off,'позиция','позиции','позиций')}`,'Верните в меню, когда появятся','',()=>go('tovary')]);return L},
    promo:[],funnel:['Посетители','Открыли меню','Положили в корзину','Оформили предзаказ'],integ:[['bePaid','Оплата предзаказа картой','on'],['iiko','Меню и стоп-лист из кассы','off'],['Telegram-бот','Предзаказы приходят на кассу','on'],['Карта гостя','Штампы за кофе и 5% бонусами','on']],
    rev:[['Предзаказала круассаны к 8:00 — забрала без очереди, тёплые.',5],['Медовик на день рождения — гости съели всё до крошки.',5],['Раф с корицей лучший в районе.',5],['Утром не хватило синнабонов, пришлось ждать партию.',4],['Удобно, что на сайте видно, когда свежая выпечка.',5]]})};

CF.law=()=>{const CA=gv('C')||[],L=gv('L')||[['Ирина Захаревич','Семейные дела и бизнес'],['Павел Гриневич','Жильё, наследство, долги'],['Ольга Мацкевич','Трудовые споры и ДТП']],SVv=gv('SV')||{};
  const CST=['Договор','Досудебный порядок','Суд','Исполнение решения','Завершено'];const area=k=>(CA.find(c=>c[0]===k)||[k,'Дело'])[1];
  const COURTS=['Суд Центрального района г. Минска','Суд Советского района г. Минска','Суд Фрунзенского района г. Минска','Суд Московского района г. Минска','Суд Партизанского района г. Минска','Экономический суд г. Минска'];
  const SVC=CA.map(c=>({k:'kc-'+c[0],n:'Консультация: '+c[1].toLowerCase(),price:((SVv[c[0]]||[])[0]||[0,0,60])[2],min:60,who:[c[7]||0],g:'Консультации'})).concat([{k:'meet',n:'Встреча по договору',price:0,min:30,g:'Встречи'},{k:'court',n:'Судебное заседание',price:0,min:120,g:'Суд'}]);
  const cal={k:'konsult',t:'Консультации',resL:'Юрист',svcL:'Встреча',res:()=>L.map(l=>({name:l[0],sub:l[1],color:l[5]||'#b8a07a'})),open:t=>{const w=new Date(t).getDay();return w===0?null:w===6?[600,840]:[540,1140]},step:30,svc:()=>SVC,
    stL:{plan:['Назначена','plan'],came:['Состоялась','done'],noshow:['Не пришёл','lost'],cancel:['Отменена','off']},hint:'Консультации, встречи и заседания всех юристов. Нажмите на свободное место, чтобы записать клиента по телефону.',
    gen:z=>{const d=new Date(z),w=d.getDay();if(w===0)return[];const [o,c]=w===6?[600,840]:[540,1140],out=[];L.forEach((l,li)=>{let free=o;const r=rng('lw'+li+ymd(z));
      if(w!==6&&(w+li)%3===0&&r()<.7){const t=600+li*60;out.push({id:'ct'+li+ymd(z),res:li,t:z+t*MIN,min:120,svc:'Судебное заседание',price:0,cl:cliN('ct'+li+ymd(z)).id,rows:[['Где',pick(r,COURTS)]]});free=t+150}
      for(let m=o;m+60<=c;m+=60){if(m<free)continue;if(r()<(w===6?.35:.42)){const s=SVC.filter(x=>x.who&&x.who.includes(li));const sv=s.length?pick(r,s):SVC[0];const id='kn'+li+'-'+ymd(z)+'-'+m;out.push({id,res:li,t:z+m*MIN,min:60,svc:sv.n,price:spr(sv),cl:cliN(id).id,src:srcPick(r)});free=m+60}}});return out}};
  V.konsult=calView(cal);
  const CS=()=>st.x.cases||(st.x.cases=(()=>{const r=rng(SLUG+'cases'),X=[],y=new Date().getFullYear();for(let i=0;i<16;i++){const c=CA.length?pick(r,CA):['fam','Семейные дела',[],'',[['x','Спор']],0,[],0];const sub=pick(r,c[4]);const sg=Math.floor(r()*4),lw=c[7]||0;const fee=Math.round((((SVv[c[0]]||[])[2]||[0,0,250])[2]+(sg>=2?((SVv[c[0]]||[])[3]||[0,0,180])[2]*(1+Math.floor(r()*3)):0))/10)*10;
    const ev=sg>=2?[{t:dateIn(Math.floor(r()*24)-2,9+Math.floor(r()*7)),what:'Заседание: '+pick(r,COURTS)+', каб. '+(100+Math.floor(r()*320)),s:1}]:sg===1?[{t:dateIn(Math.floor(r()*14)-1,10),what:'Срок ответа на претензию',s:1}]:[{t:dateIn(Math.floor(r()*6),12),what:'Подготовить претензию и собрать документы',s:1}];
    if(c[5]&&sg<2)ev.push({t:dateIn(Math.floor(3+r()*(Math.min(c[5],60)-3)),18),what:'Последний день подать иск ('+(c[5]>=365?Math.round(c[5]/365)+' '+ru(Math.round(c[5]/365),'год','года','лет'):c[5]+' дней')+' с момента нарушения)',s:1,dl:1});
    X.push({id:'cs'+i,no:'СТ-'+y+'-0'+(180+i*9),cl:pick(r,st.clients).id,area:c[0],sub:sub[1],lw,stg:sg,t:dateIn(-Math.floor(10+r()*120)),ev,fee,paid:Math.round(fee*(sg>=2?1:r()<.6?.5:0)/10)*10,s:1})}return X})());
  const nx=x=>x.ev.filter(e=>!e.done).sort((a,b)=>a.t-b.t)[0];
  const openCase=(x,cb)=>{const c=cli(x.cl)||{name:''},n=nx(x);const m=drawer('Дело '+esc(x.no),`<div class="ad-meta">${badge(CST[x.stg],x.stg>=4?'done':'work')}<span>${esc(area(x.area))} · ${esc(x.sub)} · юрист ${esc((L[x.lw]||[''])[0])}</span></div>
<div class="ad-cl"><b>${esc(c.name)}</b>${c.phone?`<a href="tel:${telD(c.phone)}">${telH(c.phone)}</a>`:''}</div>${contactBtns(c.phone,c.name)}
<ol class="ast2">${CST.map((s,i)=>`<li class="${i<x.stg?'is-done':i===x.stg?'is-cur':''}">${esc(s)}</li>`).join('')}</ol>
${kpi([['Гонорар',money(x.fee)],['Оплачено',money(x.paid),x.fee>x.paid?'долг '+money(x.fee-x.paid):'полностью',x.fee>x.paid?'warn':'up'],['Ближайшее',n?dlab(n.t):'—',n&&n.t<day0()?'просрочено':'']])}
<h4 class="ad-h4">Сроки и события</h4><ul class="apl">${x.ev.slice().sort((a,b)=>a.t-b.t).map(e=>{const i=x.ev.indexOf(e);return `<li class="${!e.done&&e.t<day0()?'is-late':''}"><label class="ack"><input type="checkbox" data-ev="${i}"${e.done?' checked':''}><span><b>${esc(dlab(e.t))}${new Date(e.t).getHours()>=9&&new Date(e.t).getHours()<18&&!e.dl?', '+hm(e.t):''}</b> ${esc(e.what)}</span></label>${e.dl?badge('Срок','warn'):''}</li>`}).join('')}</ul>
<form class="ad-f ad-2">${sel('stg','Этап',CST.map((s,i)=>[i,s]),x.stg)}${field('paid','Оплачено, р.',x.paid,'number','min="0"')}${field('ed','Новое событие: дата','','date')}${field('ew','Что','','text','placeholder="Заседание, срок, встреча"')}${field('note','Заметка',x.note||'','textarea')}
<div class="ad-a"><button type="button" class="abt abt-2" data-sendc>${ic('file')}Отправить клиенту</button><button class="abt" type="submit">Сохранить</button></div></form>`,(b,mm)=>{
    $$('[data-ev]',b).forEach(i=>i.onchange=()=>{x.ev[+i.dataset.ev].done=i.checked;save();kit.toast(i.checked?'Отмечено выполненным':'Снова в работе')});
    $('[data-sendc]',b).onclick=()=>kit.toast('Отправлено в кабинет клиента','Ход дела и документы видны на сайте');
    $('form',b).addEventListener('submit',e=>{e.preventDefault();const d=fdata(e.target);x.stg=+d.stg;x.paid=Math.max(0,+d.paid||0);x.note=d.note;if(d.ed&&d.ew.trim())x.ev.push({t:+new Date(d.ed+'T10:00'),what:d.ew.trim()});logA('Дело '+x.no+' обновлено');save();mm.close();kit.toast('Сохранено')})});m.addEventListener('kit:close',()=>cb&&cb());return m};
  V.dela={t:'Дела и сроки',ic:'brief',grp:'Работа',count:()=>CS().filter(x=>x.stg<4&&nx(x)&&nx(x).t<addD(day0(),3)).length,draw(el){let f='all';
    const paint=()=>{const X=CS().filter(x=>x.stg<4&&(f==='all'||String(x.lw)===f)).sort((a,b)=>((nx(a)||{}).t||9e15)-((nx(b)||{}).t||9e15));
      $('.acs',el).innerHTML=tbl([['№','','nw'],['Клиент'],['Дело'],['Юрист'],['Этап','','nw'],['Ближайший срок'],['Оплата','','nw']],X.map(x=>{const c=cli(x.cl)||{},n=nx(x),late=n&&n.t<day0(),soon=n&&n.t<addD(day0(),3);
        return[`<button type="button" class="alink" data-cs="${x.id}">${esc(x.no)}</button>`,esc(c.name||''),`${esc(area(x.area))}<small class="mut">${esc(x.sub)}</small>`,esc(((L[x.lw]||[''])[0]).split(' ')[0]),badge(CST[x.stg],'work'),n?`<b class="${late?'is-late':''}">${esc(dlab(n.t))}</b><small class="mut">${esc(n.what)}</small>${late?badge('Просрочено','lost'):soon?badge('Скоро','warn'):''}`:'—',x.fee>x.paid?badge('Долг '+money(x.fee-x.paid),'warn'):badge('Оплачено','done')]}),{empty:'Дел нет'});
      $$('[data-cs]',el).forEach(b=>b.onclick=()=>openCase(CS().find(x=>x.id===b.dataset.cs),paint))};
    const A=CS().filter(x=>x.stg<4),wk=A.filter(x=>x.ev.some(e=>!e.done&&e.t>=day0()&&e.t<addD(day0(),7))).length,hot=A.filter(x=>nx(x)&&nx(x).t<addD(day0(),3)).length;
    el.innerHTML=`${kpi([['Дел в работе',nf(A.length)],['События на неделе',nf(wk)],['Сроки ближе 3 дней',nf(hot),'',hot?'warn':''],['Не оплачено',money(A.reduce((s,x)=>s+Math.max(0,x.fee-x.paid),0))]])}
<div class="atb">${seg('f',[['all','Все юристы']].concat(L.map((l,i)=>[String(i),l[0].split(' ')[0]])),f,'Юрист')}<button type="button" class="abt abt-2" data-csv>${ic('down')}CSV</button></div><div class="acs"></div>
<p class="ahint">${ic('spark')}Дела отсортированы по ближайшему сроку. Пропуск срока на иск — главный риск для клиента, поэтому такие строки подсвечены.</p>`;
    $('[data-seg=f]',el).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=b.dataset.v;$$('[data-seg=f] button',el).forEach(x=>x.setAttribute('aria-checked',String(x===b)));paint()});
    $('[data-csv]',el).onclick=()=>csv('dela',['Номер','Клиент','Телефон','Направление','Суть','Юрист','Этап','Ближайший срок','Событие','Гонорар, р.','Оплачено, р.'],CS().map(x=>{const c=cli(x.cl)||{},n=nx(x)||{};return[x.no,c.name,telH(c.phone),area(x.area),x.sub,(L[x.lw]||[''])[0],CST[x.stg],n.t?new Date(n.t).toLocaleDateString('ru-RU'):'',n.what||'',x.fee,x.paid]}));paint()}};
  V.ceny=catView({t:'Услуги и цены',ic:'tag',items:()=>CA.flatMap(c=>(SVv[c[0]]||[]).map((s,i)=>({k:'sv-'+c[0]+i,n:s[0],g:c[1],price:s[2],sub:s[1]}))),hideL:'На сайте',offL:'Скрытые',csv:true,csvName:'prajs',
    hint:'Это прайс на страницах услуг сайта. Цену всего дела фиксируйте в договоре: клиент увидит её в своём кабинете.'});
  const o={stages:['Новое обращение','Консультация','Договор отправлен','Договор подписан'],win:3,sumL:'Гонорар по договору, р.',titlePh:'Например: развод и раздел имущества',newT:'Обращение',newH:'Новое обращение',
    titles:[['Развод и раздел имущества',250,900],['Залив квартиры соседями',180,450],['Восстановление на работе',200,600],['Взыскание долга по расписке',150,500],['Спор со страховой после ДТП',200,700],['Оформление наследства',300,800],['Претензия застройщику',150,450],['Сопровождение ООО',200,400]],
    nexts:['Назначить консультацию','Отправить договор','Запросить документы','Позвонить клиенту']};
  return dealCfg(o,{side:'dark',owner:['Ирина Захаревич','Управляющий партнёр'],mid:['dela','konsult'],mid2:['ceny'],nDeals:28,staff:L.slice(1).map(l=>[l[0],'Юрист: '+String(l[1]).toLowerCase(),'Свои дела, сроки и консультации']).concat([['Вероника','Помощник юриста','Обращения, документы и календарь']]),roles:['Юрист','Помощник юриста','Бухгалтер'],staffNote:'Юрист видит только свои дела и клиентов, помощник — обращения и календарь всех юристов.',
    tryIt:'Опишите ситуацию в форме на сайте',hello:()=>{const n=CS().filter(x=>x.stg<4&&nx(x)&&nx(x).t<addD(day0(),3)).length;return n?'Сроков ближе 3 дней: '+n+'.':'Горящих сроков нет.'},
    today:()=>todayList(cal),bell2:()=>calBell(cal),find2:q=>calFind(cal,q).concat(CS().filter(x=>(x.no+' '+((cli(x.cl)||{}).name||'')).toLowerCase().includes(q)).slice(0,3).map(x=>['Дело',x.no+' · '+area(x.area),(cli(x.cl)||{}).name||'',()=>openCase(x)])),
    att:()=>{const L2=[];const late=CS().filter(x=>x.stg<4&&nx(x)&&nx(x).t<day0());if(late.length)L2.push([`${late.length} ${ru(late.length,'просроченное событие','просроченных события','просроченных событий')} по делам`,'Отметьте выполненным или перенесите','warn',()=>go('dela')]);
      const dl=CS().filter(x=>x.stg<4&&x.ev.some(e=>e.dl&&!e.done&&e.t<addD(day0(),7)));if(dl.length)L2.push([`${dl.length} ${ru(dl.length,'дело','дела','дел')}: срок подачи иска на этой неделе`,'Пропуск срока — отказ в иске','warn',()=>openCase(dl[0],()=>render('dash'))]);return L2},
    leadMk:(b,c,d)=>{if(b.area)d.title='Обращение: '+b.area+(b.sub?', '+b.sub.toLowerCase():'');d.next={t:Date.now()+3600e3,what:'Позвонить и назначить консультацию'}},
    funnel:['Посетители','Проверили срок','Начали описывать ситуацию','Отправили обращение'],
    exports2:[['Дела и сроки',()=>{const b=D.createElement('div');V.dela.draw(b,{});$('[data-csv]',b).click()}]],
    rev:[['Восстановили на работе и взыскали средний заработок за 4 месяца.',5],['Срок по иску проверила на сайте — успела в последний день.',5],['Всё по договору, цену не меняли по ходу дела.',5],['Отвечают не сразу, но всегда по делу.',4],['Раздел имущества без скандалов, через медиацию.',5]]})};

CF.furniture=()=>{const IT=gv('ITEMS')||[],KT=gv('KT')||{},J=gv('J')||[],COLS=gv('COLS')||[];
  const P=IT.map((x,i)=>({k:'it'+i,n:x[1],g:KT[x[0]]||'Мебель',price:x[5],sub:x[2],from:true}));const FL=['Замер','Проект','Производство','Доставка и сборка','Сдан'];
  const o={t:'Заказы',flow:FL,products:()=>P,noBase:150,unit1:'Заказ',waitL:'Ждут замера',itemsL:'Изделие',shipL:'Адрес',newT:'Заказ',newH:'Заказ по телефону',prodL:'Изделие',ships:['Минск','Борисов','Жодино','Смолевичи'],pays:['Предоплата 50% через ЕРИП','Предоплата 50% картой','Рассрочка «Халва»'],
    mk:(rec,r,age)=>{rec.step=age<3?0:age<8?1:age<30?2:age<38?3:4;rec.no='ШС-'+new Date(rec.t).getFullYear()+'-'+String(rec.no).padStart(4,'0');const col=COLS.length?pick(r,COLS)[1]:'Дуб сонома';const it=rec.items[0];rec.items=[{t:it.t+', '+col.toLowerCase(),q:1,p:Math.round(it.p*(1+r()*.35)/10)*10}];
      rec.ship=pick(r,['Минск','Борисов','Борисов','Жодино','Смолевичи'])+', '+addr(r);rec.paid=rec.step>=4;rec.dday=addD(day0(rec.t),40);
      rec.rows=[['Замер',rec.step>0?'выполнен, мастер Александр':'мастер позвонит и согласует время'],['Предоплата 50%',rec.step>=2?'получена':'после согласования проекта'],['Сборка',rec.step>=4?'выполнена':new Date(rec.dday).toLocaleDateString('ru-RU')]]},
    top:()=>{const L=st.orders.filter(r=>!r.cancel&&r.step===2).sort((a,b)=>a.dday-b.dday);return L.length?card('Цех: '+L.length+' '+ru(L.length,'заказ','заказа','заказов')+' в производстве',`<ul class="ahi">${L.slice(0,6).map(r=>`<li><button type="button" class="alink" data-to="${r.id}">${esc(r.no)}</button><span>${esc(r.items[0].t)} · сборка ${esc(dlab(r.dday))}</span>${r.dday<addD(day0(),5)?`<em>${badge('Скоро сборка','warn')}</em>`:''}</li>`).join('')}</ul>`):''},
    wireTop:el=>$$('.ac [data-to]',el).forEach(b=>b.onclick=()=>openOrder(o,st.orders.find(r=>r.id===b.dataset.to),()=>render('zakazy')))};
  const CST={new:['Новый','new'],call:['Созвонились','work'],meet:['Собеседование','work'],ok:['Принят','done'],no:['Отказ','lost']};
  const CAND=()=>st.x.cand||(st.x.cand=(()=>{const r=rng(SLUG+'cand'),L=[];for(let i=0;i<9;i++){const m=r()<.8;L.push({id:'cn'+i,j:i%Math.max(1,J.length),name:pick(r,m?MN:FN)+' '+(m?pick(r,MS):pick(r,FS)),phone:'375'+pick(r,OPS)+String(Math.floor(1e6+r()*8999999)).slice(0,7),exp:(t=>pick(r,/учени/i.test(t)?['опыта нет, хочу научиться','помогал отцу в мастерской','учусь в колледже, вечерами свободен']:/замер|дизайн/i.test(t)?['3 года замерщиком','рисую в PRO100 и Базис','работал дизайнером кухонь']:['5 лет собирал кухни','2 года в мебельном цеху','работал на ЧПУ','свой инструмент и авто']))(String((J[i%Math.max(1,J.length)]||[''])[0])),t:Date.now()-(i<2?r()*1.5:Math.pow(r(),1.3)*25)*DAY,st:i<2?'new':pick(r,['new','call','meet','no','ok']),s:1})}return L.sort((a,b)=>b.t-a.t)})());
  V.vakansii={t:'Вакансии',ic:'users',grp:'Компания',count:()=>CAND().filter(c=>c.st==='new').length,draw(el){const C2=CAND(),off=st.x.joff||(st.x.joff={});
    el.innerHTML=`<div class="ajb">${J.map((j,i)=>{const n=C2.filter(c=>c.j===i).length;return `<div class="ajb-i${off[i]?' is-off':''}"><b>${esc(j[0])}</b><span>${esc(j[2])} · ${esc(j[1])}</span><small>${n} ${ru(n,'отклик','отклика','откликов')}</small><label class="asw"><input type="checkbox" data-jo="${i}"${off[i]?'':' checked'}><i></i><span>На сайте</span></label></div>`}).join('')}</div>
${tbl([['Кандидат'],['Вакансия'],['Опыт'],['Когда','','nw'],['Статус','','nw'],['','','r']],C2.map(c=>[`<b>${esc(c.name)}</b><small class="mut">${telH(c.phone)}</small>${c.site?badge('С сайта','site'):''}`,esc((J[c.j]||[''])[0]),esc(c.exp||'—'),esc(dlab(c.t)),`<select class="ain" data-cs="${c.id}" aria-label="Статус: ${esc(c.name)}">${Object.entries(CST).map(([k,v])=>`<option value="${k}"${k===c.st?' selected':''}>${v[0]}</option>`).join('')}</select>`,`<a class="abt abt-2 abt-i" href="tel:${telD(c.phone)}" aria-label="Позвонить: ${esc(c.name)}">${ic('ph')}</a>`]),{empty:'Откликов нет'})}
<p class="ahint">${ic('spark')}Отклики с сайта попадают сюда. Снимите вакансию с сайта, когда человек найден.</p>`;
    $$('[data-jo]',el).forEach(i=>i.onchange=()=>{off[+i.dataset.jo]=!i.checked;save();i.closest('.ajb-i').classList.toggle('is-off',!i.checked);kit.toast(i.checked?'Вакансия на сайте':'Вакансия снята с сайта',(J[+i.dataset.jo]||[''])[0])});
    $$('[data-cs]',el).forEach(s=>s.onchange=()=>{const c=C2.find(x=>x.id===s.dataset.cs);c.st=s.value;save();kit.toast('Статус: '+CST[c.st][0],c.name);counts()})}};
  return shopCfg(o,{nav:['dash','zakazy','inbox','tovary','clients','vakansii','reviews','stats','settings'],side:'light',owner:['Михаил Шкафов','Владелец мастерской'],staff:[['Александр','Замерщик-конструктор','Замеры, проекты и заказы'],['Дмитрий','Сборщик','Свои сборки и адреса'],['Анна','Бухгалтер','Оплаты и документы']],roles:['Замерщик','Сборщик','Технолог цеха','Бухгалтер'],staffNote:'Замерщик видит заявки и проекты, сборщик — только свои сборки на неделю.',
    catV:catView({t:'Каталог и цены',ic:'tag',items:()=>P,hideL:'На сайте',offL:'Скрыто',csv:true,csvName:'katalog',hint:'Цены «от» в каталоге сайта. Итоговую сумму считает расчёт по чертежу и уточняет замер.'}),
    nOrd:26,cunit:'Заказов',tryIt:'Отправьте расчёт по чертежу на сайте',todayT:'Заказы в работе',waitL:'Ждут замера',
    days:48,quick:[['Заказы','bag',()=>go('zakazy')],['Заказ по телефону','plus',()=>manualOrder(o,()=>go('zakazy'))]],
    att:()=>{const L=[];const sb=st.orders.filter(r=>!r.cancel&&r.step===3);if(sb.length)L.push([`${sb.length} ${ru(sb.length,'сборка','сборки','сборок')} на этой неделе`,'Подтвердите клиентам время приезда сборщика','',()=>go('zakazy',{f:'3'})]);const nc=CAND().filter(c=>c.st==='new').length;if(nc)L.push([`${nc} ${ru(nc,'новый отклик','новых отклика','новых откликов')} на вакансии`,'Перезвоните в течение двух дней','',()=>go('vakansii')]);return L},
    fromLead:(b,c)=>{const j=J.findIndex(x=>String(b.title||'').includes(x[0]));if(j<0&&!(b.rows||[]).some(r=>r[0]==='Опыт'))return false;CAND().unshift({id:uid('cn'),j:Math.max(0,j),name:b.name||'Кандидат',phone:String(b.phone||'').replace(/\D/g,'').replace(/^(?!375)/,'375'),exp:((b.rows||[]).find(r=>r[0]==='Опыт')||['',''])[1],t:b.t,st:'new',site:1});return true},
    inMk:r=>{r.step=0;r.rows=[['Замер','мастер позвонит сегодня'],['Предоплата 50%','после согласования проекта']]},
    hello:()=>{const n=st.orders.filter(r=>!r.cancel&&r.step===0).length;return n?n+' '+ru(n,'заказ ждёт','заказа ждут','заказов ждут')+' замера.':'Новых заказов нет.'},
    funnel:['Посетители','Открыли каталог','Посчитали по чертежу','Отправили заявку'],integ:[['ЕРИП','Счёт на предоплату по номеру заказа','on'],['«Халва» и «Карта покупок»','Рассрочка до 12 месяцев','on'],['Базис-Мебельщик','Чертежи и раскрой из проекта','off'],['Telegram-бот','Заявки приходят мастеру','on']],
    rev:[['Шкаф-купе встал в нишу миллиметр в миллиметр.',5],['Расчёт на сайте совпал с договором, без сюрпризов.',5],['Сборщики аккуратные, мусор забрали с собой.',5],['Делали на неделю дольше, но предупредили заранее.',4],['Кухня как на картинке, фасады с филёнкой — мечта.',5]]})};

/* ===== 17. Оформление и запуск ===== */
const SIDE={salon:'dark',dental:'light',fitness:'dark',autoservice:'dark',flowers:'light',clothes:'dark',pets:'light',tiles:'light',ceilings:'dark',tutor:'light',photographer:'light',renovation:'dark',bakery:'dark',law:'dark',furniture:'light'};
C=(CF[SLUG]||(()=>dealCfg({stages:['Новая заявка','В работе','Договор','Готово'],titles:[['Заявка с сайта',100,500]]},{})))();C.side=SIDE[SLUG]||C.side||'dark';
const mount=q=>{const sec=$('#admin');if(!sec)return;root=sec;q=q||{};
  if(authed()&&st&&$('.adm',root)){importInbox();render(q.v||'dash',q)}else draw(q)};
D.addEventListener('kit:page',e=>{const d=e.detail||{};if(d.page==='admin')mount(d.q);else{D.body.classList.remove('adm-lock');$$('.apush').forEach(x=>x.remove())}});
addEventListener('storage',e=>{if(e.key!==KIN||!st||!authed()||!root||!$('.adm',root))return;const n=importInbox();if(n){counts();kit.toast('Новое с сайта',n+' '+ru(n,'заявка','заявки','заявок')+' в кабинете');if(cur==='dash'||cur==='inbox')render(cur)}});
kit.admin={open:mount,reset:()=>{ls.del(KEY);st=null}};
const p0=kit.page&&kit.page();if(p0&&p0.p==='admin')mount(p0.q);
})();
