/* Общий набор для демо-сайтов. Ставится сборкой после кастомных списков. */
(()=>{
const kit=window.kit={};
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
/* уведомления */
let box;
kit.toast=(title,text='',ms=4200)=>{if(!box){box=document.createElement('div');box.className='kit-toasts';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  const t=document.createElement('div');t.className='kit-toast';t.innerHTML=`<i>${CHK}</i><div><b></b><span></span></div>`;t.querySelector('b').textContent=title;t.querySelector('span').textContent=text;box.appendChild(t);
  const born=performance.now(),off=()=>{TOS.delete(old);t.classList.add('out');setTimeout(()=>t.remove(),320)},old=()=>{if(performance.now()-born>200)off()};TOS.add(old);setTimeout(off,ms);return off};
const TOS=new Set();/* прежние уведомления убираем, когда открывается окно: они закрывали его кнопки */
/* модальное окно */
let lastFocus=null;
const MST=[];kit.modal=(html,cls='')=>{[...TOS].forEach(f=>f());const m=document.createElement('div');m.className='kit-modal '+cls;m.innerHTML=`<div role="dialog" aria-modal="true"><button class="kit-x" type="button" aria-label="Закрыть">${X}</button>${html}</div>`;document.body.appendChild(m);lastFocus=document.activeElement;document.body.classList.add('kit-lock');
  const prev=lastFocus,born=performance.now();MST.push(m);let shut=0;
  const close=()=>{if(shut)return;shut=1;m.classList.remove('on');const i=MST.indexOf(m);i>-1&&MST.splice(i,1);MST.length||document.body.classList.remove('kit-lock');setTimeout(()=>m.remove(),260);prev&&prev.focus&&prev.focus({preventScroll:true});removeEventListener('keydown',esc);m.dispatchEvent(new Event('kit:close'))};
  const esc=e=>{if(e.key==='Escape'&&MST[MST.length-1]===m){e.stopImmediatePropagation();close()}};addEventListener('keydown',esc);
  m.addEventListener('click',e=>{if(e.target===m?performance.now()-born>450:e.target.closest('.kit-x,[data-kit-close]'))close()});/* второе касание двойного нажатия не закрывает окно, которое только что открылось */
  requestAnimationFrame(()=>{m.classList.add('on');m.querySelector('.kit-x').focus({preventScroll:true})});
  m.close=close;return m};
/* подтверждение записи: при предоплате сначала шаг оплаты, затем номер записи и файл для календаря.
   o={title,rows:[[k,v]],pay:сумма или 0,note,start:Date,min:минут,what:название для календаря} */
kit.book=o=>{const e=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const rows=r=>`<dl class="kit-bk-dl">${r.map(([k,v])=>`<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>`;
  const no=1000+Math.floor(Math.random()*8999);
  const rec={no,title:o.what||o.title,rows:o.rows,start:o.start?+o.start:null,min:o.min||60,pay:o.pay||0,paid:false};
  const ics=()=>{if(!o.start)return'';const z=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),en=new Date(+o.start+(o.min||60)*6e4);
    const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//demo//RU','BEGIN:VEVENT','UID:'+no+'-'+Date.now()+'@demo','DTSTAMP:'+z(new Date()),'DTSTART:'+z(o.start),'DTEND:'+z(en),'SUMMARY:'+(o.what||o.title).replace(/[,;]/g,' '),'BEGIN:VALARM','TRIGGER:-PT2H','ACTION:DISPLAY','DESCRIPTION:Напоминание','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    return `<a class="kit-bk-cal" download="zapis-${no}.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(t)}">Добавить в календарь</a>`};
  const done=paid=>`<div class="kit-bk"><div class="kit-bk-ic">${CHK}</div><h3>${e(o.title)}</h3><p class="kit-bk-no">Запись № ${no}</p>${rows(o.rows.concat(o.pay?[['Предоплата',paid?o.pay+' р., оплачено':'при визите']]:[]))}<p class="kit-bk-n">${e(o.note||'Напомним о записи за день. Это демо: заявка никуда не отправлена.')}</p><div class="kit-bk-acc"></div><div class="kit-bk-a">${ics()}<button type="button" class="kit-bk-ok">Готово</button></div></div>`;
  const m=kit.modal(o.pay?`<div class="kit-bk"><h3>Предоплата ${e(o.pay)} р.</h3><p class="kit-bk-s">Время закрепляется за вами, сумма вычитается из стоимости.</p>${rows(o.rows)}<div class="kit-bk-a"><button type="button" class="kit-bk-skip">Оплачу на месте</button><button type="button" class="kit-bk-pay">Оплатить ${e(o.pay)} р. картой</button></div></div>`:done(false),'kit-wide');
  const box=m.firstElementChild;
  const show=paid=>{rec.paid=paid;box.innerHTML=box.querySelector('.kit-x').outerHTML+done(paid);after()};
  const after=()=>{kit.onBook&&kit.onBook(rec);const sl=box.querySelector('.kit-bk-acc');sl&&kit.onBookDone&&kit.onBookDone(sl,rec);const ok=box.querySelector('.kit-bk-ok');ok&&ok.focus({preventScroll:true})};
  if(!o.pay)after();
  box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
    if(b.classList.contains('kit-bk-ok'))m.close();
    if(b.classList.contains('kit-bk-skip'))show(false);
    if(b.classList.contains('kit-bk-pay')){if(kit.pay){const x=box.querySelector('.kit-x').outerHTML;box.innerHTML=x+'<div class="kit-bk-host"></div>';kit.pay({amount:o.pay,order:'Предоплата по записи № '+no,methods:['card'],into:box.querySelector('.kit-bk-host')}).then(r=>show(!!r.paid))}
      else{b.disabled=true;b.textContent='Оплата…';setTimeout(()=>show(true),900)}}});
  return m};
/* двойное нажатие «Отправить»: повтор той же формы в течение 0,7 с не считается (иначе две брони или два окна оплаты) */
const SUB=new WeakMap();document.addEventListener('submit',e=>{const t=performance.now(),l=SUB.get(e.target);if(l&&t-l<700){e.preventDefault();e.stopImmediatePropagation();return}SUB.set(e.target,t)},true);
/* маска телефона +375 (XX) XXX-XX-XX */
/* d — цифры без кода страны */
const fmt=d=>{let s='+375 ('+d.slice(0,2);if(d.length>=2)s+=')';if(d.length>2)s+=' '+d.slice(2,5);if(d.length>5)s+='-'+d.slice(5,7);if(d.length>7)s+='-'+d.slice(7,9);return s};
const dig=v=>v.replace(/\D/g,''),nat=d=>{for(let m;(m=d.match(/^(375|80)/));)d=d.slice(m[0].length);return d};/* +375 и 80 в начале вставленного номера */
/* подставить значение и не сдвинуть курсор: справа от него остаётся столько же букв и цифр */
kit.put=(i,v)=>{const n=i.selectionStart===i.value.length?0:i.value.slice(i.selectionStart).replace(/[^\p{L}\d]/gu,'').length;i.value=v;if(document.activeElement!==i)return;let p=v.length;for(let c=n;c&&p;)if(/[\p{L}\d]/u.test(v[--p]))c--;i.setSelectionRange(p,p)};
kit.phoneOk=v=>v.replace(/\D/g,'').replace(/^375/,'').length===9;
const masked=new WeakSet();
const mask=i=>{if(masked.has(i))return;masked.add(i);i.inputMode='tel';
  let was='';const P='+375';/* was — что было в поле до правки */
  i.addEventListener('focus',()=>{if(!i.value){i.value='+375 (';const e=()=>{if(i.value==='+375 (')i.setSelectionRange(6,6)};e();requestAnimationFrame(e)}was=i.value});/* фокус из скрипта ставит курсор в начало */
  i.addEventListener('blur',()=>{if(dig(i.value).length<=3)i.value=''});
  i.addEventListener('beforeinput',()=>{was=i.value});
  i.addEventListener('input',e=>{const v=i.value,at=i.selectionStart,my=document.activeElement===i,old=was.startsWith(P),n=v.length-was.length;if(!v){was='';return}
    let d,left,k=0;/* left — сколько цифр слева от курсора */
    if(v.startsWith(P)){d=dig(v.slice(4));left=dig(v.slice(4,Math.max(4,at))).length}
    else{while(k<v.length&&v[k]===was[k])k++;
      if(old&&n>0&&v.slice(k+n)===was.slice(k)){const t=dig(v.slice(k,k+n));d=t+dig(was.slice(4));left=t.length}/* набрали перед кодом страны или внутри него */
      else if(old&&n<0&&(was.startsWith(v)||v.endsWith(was.slice(4)))){d=was.startsWith(v)?'':dig(was.slice(4));left=0}/* стирают сам код страны: он остаётся */
      else{d=dig(v);left=dig(v.slice(0,at)).length}}
    const all=d.length;d=nat(d);left=Math.max(0,left-all+d.length);
    if(old&&n<0&&v.startsWith(P)&&d===dig(was.slice(4))){if(e.inputType==='deleteContentForward')d=d.slice(0,left)+d.slice(left+1);else if(left){d=d.slice(0,left-1)+d.slice(left);left--}}/* стёрли скобку или дефис — стираем цифру рядом */
    d=d.slice(0,9);const s=d||my?fmt(d):'';i.value=was=s;if(!my)return;
    let p=s.length;if(left<d.length){p=6;for(let c=left;c;p++)if(/\d/.test(s[p]))c--}i.setSelectionRange(p,p)})};
/* проверка форм: показывает подсказку у поля */
kit.check=form=>{let first=null;form.querySelectorAll('.kit-err').forEach(e=>e.remove());
  form.querySelectorAll('input,textarea').forEach(el=>{el.removeAttribute('aria-invalid');if(el.disabled||el.type==='radio'||el.type==='hidden')return;let msg='';
    if(el.type==='checkbox'){if(el.required&&!el.checked){msg=el.dataset.err||'Отметьте, чтобы продолжить';el.setAttribute('aria-invalid','true');const e=document.createElement('span');e.className='kit-err';e.textContent=msg;e.id=(el.id||'c')+'-err';el.setAttribute('aria-describedby',e.id);(el.closest('label')||el).after(e);first=first||el}return}
    if(el.required&&!el.value.trim())msg=el.dataset.err||'Заполните это поле';
    else if(el.type==='tel'&&el.value.trim()&&!kit.phoneOk(el.value))msg='Номер должен быть в формате +375 (XX) XXX-XX-XX';
    if(msg){el.setAttribute('aria-invalid','true');const e=document.createElement('span');e.className='kit-err';e.textContent=msg;e.id=(el.id||'f')+'-err';el.setAttribute('aria-describedby',e.id);(el.closest('label')||el).after(e);first=first||el}});
  if(first)first.focus();return!first};
document.addEventListener('change',e=>{const el=e.target;if(el.type==='checkbox'&&el.checked&&el.getAttribute('aria-invalid')==='true'){el.removeAttribute('aria-invalid');const n=document.getElementById((el.id||'c')+'-err');if(n)n.remove()}});
document.addEventListener('input',e=>{const el=e.target;if(el.getAttribute&&el.getAttribute('aria-invalid')==='true'&&el.value.trim()){el.removeAttribute('aria-invalid');const n=document.getElementById((el.id||'f')+'-err');if(n)n.remove()}});
/* меню на телефоне */
const burger=()=>{const nav=document.querySelector('nav'),links=nav&&nav.querySelector('.links');if(!links)return;nav.querySelectorAll('.kit-burger').forEach(n=>n.remove());nav.classList.remove('kit-open');
  const b=document.createElement('button');b.type='button';b.className='kit-burger';b.setAttribute('aria-label','Меню');b.setAttribute('aria-expanded','false');b.innerHTML='<span></span>';
  links.id=links.id||'kit-links';b.setAttribute('aria-controls',links.id);nav.querySelector('.wrap').appendChild(b);
  /* меню всегда непрозрачное; вид и цвета свои у каждого демо: [вид, фон, текст, акцент] */
  const MENU={salon:['card','#fff','#2f1846','#e2738c'],dental:['line','#fff','#0e5e6f','#ff7d5c'],fitness:['dark','#1b1b1f','#f4f4f0','#c6f432'],autoservice:['dark','#1d2125','#eef1f3','#e2262b'],
    flowers:['card','#fbf7f1','#2f4a32','#d94b74'],clothes:['center','#f3efe8','#22201d','#c8442f'],pets:['card','#fff','#3b2516','#ff7a2f'],tiles:['line','#f4f1ec','#3d4448','#c8a27a'],
    ceilings:['dark','#1c2b4a','#eef4ff','#ffd56b'],tutor:['card','#f6f5ff','#1d1760','#3b2bd1'],photographer:['center','#f7f2eb','#2a2522','#d39b5a'],renovation:['line','#f2efe8','#2d3a2e','#e0b04f'],
    bakery:['card','#fffaf0','#2b170d','#e5452e'],law:['dark','#141a2e','#f6f4ef','#b8a07a'],furniture:['line','#f8f3ea','#3a2a1e','#d98c4a'],house:['line','var(--pap)','var(--ink)','var(--lnk)']};
  const solid=c=>{const m=/rgba?\(([^)]+)\)/.exec(c||'');if(!m)return c||'#fff';const v=m[1].split(/[ ,\/]+/).filter(Boolean);return +v[3]===0?'#fff':`rgb(${v[0]},${v[1]},${v[2]})`};
  const mv=MENU[slug]||['line',solid(getComputedStyle(nav).backgroundColor),'',''];nav.dataset.kitMenu=mv[0];
  nav.style.setProperty('--kit-navbg',mv[1]);if(mv[2])nav.style.setProperty('--kit-mfg',mv[2]);if(mv[3])nav.style.setProperty('--kit-macc',mv[3]);
  /* открывается и закрывается мягко: закрытое меню сначала гаснет, потом убирается */
  let ca=null;const set=o=>{b.setAttribute('aria-expanded',String(o));if(ca){ca.onfinish=null;ca.cancel();ca=null}
    if(o||!nav.classList.contains('kit-open')||!links.animate||matchMedia('(prefers-reduced-motion: reduce)').matches||getComputedStyle(links).position!=='absolute')return void nav.classList.toggle('kit-open',o);
    ca=links.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:150,easing:'ease-in'});ca.onfinish=()=>{ca=null;nav.classList.remove('kit-open')}};
  b.addEventListener('click',()=>set(b.getAttribute('aria-expanded')!=='true'||!nav.classList.contains('kit-open')));
  links.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))set(false)})};
/* ширина, с которой демо прячет .links: бургер появляется ровно там же (иначе в зазоре нет ни ссылок, ни бургера) */
  let BP=0;for(const ss of document.styleSheets){let rs;try{rs=ss.cssRules}catch(e){continue}for(const r of rs){const mt=r.media&&r.media.mediaText||'',m=/max-width:\s*(\d+)px/.exec(mt);if(!m||/min-width/.test(mt))continue;for(const x of r.cssRules||[])if(x.selectorText&&x.style&&x.style.display==='none'&&x.selectorText.split(',').some(t=>/^(nav\s+)?\.links$/.test(t.trim())))BP=Math.max(BP,+m[1])}}BP=BP||900;
document.querySelectorAll('#kit-dyn').forEach(n=>n.remove());const st=document.createElement('style');st.id='kit-dyn';st.textContent=`nav .kit-cta{display:none}@media(max-width:${BP}px){nav .kit-burger{display:grid}nav.kit-open .links{display:flex!important;flex-direction:column;gap:0!important;position:absolute;left:0;right:0;top:100%;margin:0!important;padding:8px max(5vw,16px) 16px;background:var(--kit-navbg,#fff);box-shadow:0 18px 30px -18px rgba(0,0,0,.35);border-bottom:1px solid rgba(127,127,127,.2)}nav.kit-open .links a{padding:13px 0;border-bottom:1px solid rgba(127,127,127,.18);font-size:17px}nav.kit-open .links a:last-child{border-bottom:0}nav.kit-open .links{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;opacity:1;animation:kit-mn .26s cubic-bezier(.2,.8,.2,1)}@keyframes kit-mn{from{opacity:0;transform:translateY(-8px)}}@media(prefers-reduced-motion:reduce){nav.kit-open .links{animation:none}}nav.kit-open .links a{color:var(--kit-mfg,inherit)!important;opacity:1!important}nav.kit-open .links a[aria-current]{color:var(--kit-macc,inherit)!important}nav[data-kit-menu=line].kit-open .links a{padding-left:14px!important;border-left:3px solid transparent}nav[data-kit-menu=line].kit-open .links a[aria-current],nav[data-kit-menu=line].kit-open .links a:active{border-left-color:var(--kit-macc)}nav[data-kit-menu=card].kit-open .links{left:12px!important;right:12px!important;top:calc(100% + 8px)!important;border-radius:20px;border:0!important;padding:6px 20px 10px!important;box-shadow:0 26px 50px -22px rgba(0,0,0,.45)!important}nav[data-kit-menu=card].kit-open .links a{font-weight:600}nav[data-kit-menu=card].kit-open .links a::after{content:"›";float:right;color:var(--kit-macc);font-weight:400}nav[data-kit-menu=dark].kit-open .links{border-bottom:3px solid var(--kit-macc)!important}nav[data-kit-menu=dark].kit-open .links a{border-bottom-color:rgba(255,255,255,.12)!important}nav[data-kit-menu=center].kit-open .links{align-items:center;text-align:center;padding-top:14px!important;padding-bottom:22px!important}nav[data-kit-menu=center].kit-open .links a{width:100%;font-size:14px!important;letter-spacing:.14em;text-transform:uppercase;border-bottom:0!important;padding:12px 0!important}nav[data-kit-menu=center].kit-open .links::before{content:"";flex:none;width:36px;height:2px;margin:0 auto 10px;background:var(--kit-macc)}nav .wrap{flex-wrap:nowrap!important}nav .wrap>.btn{padding:0 16px;min-height:44px;font-size:15px;margin-left:auto;white-space:nowrap}nav .wrap>.btn~.kit-burger{margin-left:2px}nav .logo{white-space:nowrap}nav .wrap>*{flex-shrink:0}nav.kit-tight .wrap>.btn{display:none}nav.kit-tight.kit-open .links .kit-cta{display:block!important;font-weight:700}}@media(max-width:560px){nav .wrap>.tel{display:none}}`;
document.head.appendChild(st);
/* шапка на узком экране: если логотип и кнопка не помещаются рядом с бургером, кнопка уходит в меню */
const fit=()=>{const nav=document.querySelector('nav'),w=nav&&nav.querySelector('.wrap'),links=nav&&nav.querySelector('.links');if(!w||!links)return;
  const btn=w.querySelector(':scope>.btn'),logo=w.querySelector(':scope>.logo');
  if(btn&&!links.querySelector('.kit-cta')){const c=document.createElement('a');c.className='kit-cta';c.href=btn.getAttribute('href')||'#';c.textContent=btn.textContent.trim();if(!btn.getAttribute('href'))c.addEventListener('click',e=>{e.preventDefault();btn.click()});links.appendChild(c)}
  nav.classList.remove('kit-tight','kit-notel');w.style.gap='';if(logo)logo.style.fontSize='';
  /* .links может сжаться (min-width:0), тогда пункты налезают друг на друга, а шапка «не переполнена»: проверяем и её */
  const over=()=>w.scrollWidth>w.clientWidth+1||(getComputedStyle(links).display!=='none'&&!nav.classList.contains('kit-open')&&links.scrollWidth>links.clientWidth+1);
  if(over()&&w.querySelector('.kit-tel'))nav.classList.add('kit-notel');
  if(over()&&btn)nav.classList.add('kit-tight');
  if(over())w.style.gap='10px';
  /* последний шаг: чуть уменьшить логотип, но не обрезать его */
  if(logo){let f=parseFloat(getComputedStyle(logo).fontSize),n=0;while(over()&&n++<8){f*=.93;logo.style.fontSize=f+'px'}}
  if(over())w.style.gap='4px'};
kit.fit=fit;/* когда подгонять заново, решает nfit в site.js */
/* раскрытие <details>: высота едет плавно, а не прыгает; пока закрывается, стоит data-cl (стрелка поворачивается сразу) */
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('summary'),d=s&&s.parentElement;
  if(!d||d.localName!=='details'||e.defaultPrevented||!d.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;e.preventDefault();
  const h0=d.offsetHeight,to=d._to===undefined?!d.open:!d._to;if(d._an)d._an.cancel();d._to=to;d.style.overflow='hidden';d.open=to;const h1=d.offsetHeight;d.open=true;d.toggleAttribute('data-cl',!to);
  const a=d._an=d.animate({height:[h0+'px',h1+'px']},{duration:Math.min(460,240+Math.abs(h1-h0)*.6),easing:'cubic-bezier(.25,.8,.25,1)'});
  a.onfinish=()=>{d.open=to;d.removeAttribute('data-cl');d.style.overflow='';delete d._to;delete d._an}});
/* промокод в корзине: state={code,pct}, redraw перерисовывает корзину */
kit.promo=(el,state,redraw,codes={'ПЕРВЫЙ':10})=>{if(!el)return;
  el.innerHTML=state.code?`<div class="kit-promo on"><span>Промокод <b>${state.code}</b>, скидка ${state.pct}%</span><button type="button">Убрать</button></div>`
   :`<div class="kit-promo"><input type="text" placeholder="Промокод" aria-label="Промокод" autocomplete="off" autocapitalize="characters" enterkeyhint="done"><button type="button">Применить</button></div><small class="kit-promo-hint">На первый заказ: ПЕРВЫЙ, −10%</small>`;
  const b=el.querySelector('button'),i=el.querySelector('input');
  const go=()=>{if(state.code){state.code=null;state.pct=0;redraw();return}const v=(i.value||'').trim().toUpperCase().replace(/Ё/g,'Е');if(!v){i.focus();return}
    const pct=codes[v];if(pct){state.code=v;state.pct=pct;redraw()}else{let h=el.querySelector('.kit-promo-hint');h.textContent='Такого промокода нет. Попробуйте ПЕРВЫЙ';h.classList.add('bad');i.select()}};
  b.addEventListener('click',go);i&&i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})};
/* поиск по каталогу: items=[{id,t,s,p,k,pic}], pick(id) */
kit.search=(items,pick,ph='Поиск по каталогу')=>{const m=kit.modal(`<div class="kit-search"><label class="kit-sq"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="${ph}" aria-label="${ph}" autocomplete="off" enterkeyhint="search"></label><div class="kit-sr" role="list"></div></div>`,'kit-top');
  const i=m.querySelector('input'),r=m.querySelector('.kit-sr');
  const norm=t=>String(t).toLowerCase().replace(/ё/g,'е');
  const draw=()=>{const q=norm(i.value.trim()).split(/\s+/).filter(Boolean);const L=q.length?items.filter(x=>{const h=norm(x.t+' '+(x.s||'')+' '+(x.k||''));return q.every(w=>h.includes(w.length>3?w.slice(0,-1):w))}):items.slice(0,6);
    r.innerHTML=(q.length?'':'<p class="kit-sh">Популярное</p>')+(L.length?L.map(x=>`<button type="button" role="listitem" data-id="${x.id}">${x.pic?`<span class="kit-sp">${x.pic}</span>`:''}<span class="kit-st"><b>${x.t}</b>${x.s?`<small>${x.s}</small>`:''}</span>${x.p?`<em>${x.p}</em>`:''}</button>`).join(''):'<p class="kit-sh">Ничего не нашлось. Попробуйте другое слово.</p>')};
  i.addEventListener('input',draw);i.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=r.querySelector('[data-id]');if(f){e.preventDefault();f.click()}}});
  r.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;m.close();setTimeout(()=>pick(b.dataset.id),60)});
  draw();setTimeout(()=>i.focus(),80);return m};
/* реквизиты демо-компаний (все вымышлены) */
const LEGAL={salon:['ИП Комарова Анна Викторовна','291457830','г. Минск, ул. Кальварийская, 17'],dental:['ООО «Тридцать два»','193512032','г. Минск, ул. Притыцкого, 32'],fitness:['ООО «Планка Спорт»','193600121','г. Минск, пр. Дзержинского, 104'],autoservice:['ООО «Подкапотье»','193127005','г. Минск, ул. Тимирязева, 114'],
 flowers:['ИП Литвинова Ольга Ивановна','193447070','г. Минск, ул. Немига, 12'],clothes:['ООО «Рукав и Ко»','193551414','г. Минск, ул. Октябрьская, 19'],pets:['ООО «Миска полна»','193665050','г. Минск, ул. Притыцкого, 83'],tiles:['ООО «Шов в шов»','193776778','г. Минск, пр. Независимости, 186'],
 ceilings:['ИП Савченко Игорь Сергеевич','193880011','г. Минск, ул. Тимирязева, 72, офис 4'],tutor:['ИП Лапко Мария Павловна','193910010','г. Минск, ул. Платонова, 10'],photographer:['ИП Вспышкина Алина Андреевна','193924455','г. Минск'],
 renovation:['ООО «Ровные стены»','193931122','г. Минск, ул. Тимирязева, 67, офис 1102'],bakery:['ООО «Пышка и Чашка»','193700007','г. Минск, ул. Сурганова, 43'],law:['ООО «Статья и точка»','193301010','г. Минск, ул. Энгельса, 34А, офис 412'],house:['ООО «Дом с нуля»','193845126','г. Минск, ул. Каховская, 37, офис 3'],furniture:['ИП Шкурко Пётр Иванович','690880900','г. Борисов, ул. Дёмина, 5']};
const slug=location.pathname.split('/').filter(Boolean).find(x=>LEGAL[x]);const LG=LEGAL[slug]||['Компания','100000000','г. Минск'];kit.lg=LEGAL[slug]||null; /* реквизиты для микроразметки (site.js) */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* политика обработки персональных данных */
/* картинки заранее: kit.pre(urls) — промис, когда все загружены и раскодированы (не дольше 6 с).
   kit.ba(до, после, имя) — пара «до/после»: подменяет обе картинки только когда готовы обе (без пустого кадра и
   несовпадающей пары); версия 1600 px, как в запечённой разметке, чтобы телефон не качал пару дважды. kit.preBA(имена) — греет все пары после загрузки страницы, когда блок с первой парой подходит к экрану. */
const _pc={};
kit.pre=urls=>Promise.race([Promise.all(urls.map(u=>_pc[u]||(_pc[u]=new Promise(r=>{const i=new Image();i.decoding='async';i.onload=()=>{(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>r(i))};i.onerror=()=>r(i);i.src=u})))),new Promise(r=>setTimeout(r,6000))]);
kit.baSrc=(n,s)=>'img/'+n+'-'+s+'.jpg';
kit.ba=(b,a,n)=>{const t=(b._t=(b._t||0)+1),u1=kit.baSrc(n,1),u2=kit.baSrc(n,2);if(b.getAttribute('src')===u1&&a.getAttribute('src')===u2)return Promise.resolve();
  /* первая пара в пустых картинках: обычная ленивая загрузка (блок ниже первого экрана не качается сразу) */
  if(t===1&&!b.getAttribute('src')&&b.loading==='lazy'){b.src=u1;a.src=u2;return Promise.resolve()}
  b.removeAttribute('loading');a.removeAttribute('loading');const box=b.parentElement;box&&box.classList.add('kit-ba-wait');
  return kit.pre([u1,u2]).then(()=>{if(b._t!==t)return;b.src=u1;a.src=u2;box&&box.classList.remove('kit-ba-wait')})};
kit.preBA=ns=>{const run=()=>kit.pre(ns.flatMap(n=>[kit.baSrc(n,1),kit.baSrc(n,2)]));
  /* греем, только когда блок «до/после» подходит к экрану (за ~1200 px): кто до него не долистал, не качает лишние ~400 КБ */
  const go=()=>setTimeout(()=>{const im=ns.length&&document.querySelector('img[src*="'+ns[0]+'-"]'),el=im&&(im.parentElement||im);
    if(!el||!('IntersectionObserver' in window))return run();
    const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();run()}},{rootMargin:'1200px 0px'});o.observe(el)},300);
  document.readyState==='complete'?go():addEventListener('load',go,{once:true})};
kit.LG=LG;kit.slug=slug;
kit.privacyHTML=()=>`<p><b>${esc(LG[0])}</b>, УНП ${LG[1]}, ${esc(LG[2])} (далее оператор) обрабатывает данные, которые вы оставляете в формах сайта.</p><h4>Какие данные</h4><p>Имя, номер телефона, адрес электронной почты, адрес доставки и комментарий к заявке.</p><h4>Зачем</h4><p>Чтобы связаться с вами, подтвердить запись или заказ и выполнить его. Рассылки без вашего отдельного согласия не отправляем.</p><h4>Сколько храним</h4><p>Пока это нужно для выполнения заявки, и не дольше 3 лет, если иное не требует закон.</p><h4>Ваши права</h4><p>Вы можете узнать, какие данные хранятся, исправить их или отозвать согласие, написав оператору. Обработка ведётся по Закону Республики Беларусь «О защите персональных данных».</p><h4>Cookie</h4><p>Сайт использует cookie и счётчик посещений, чтобы понимать, какие страницы полезны. Отключить cookie можно в настройках браузера.</p><p class="kit-muted">Это демо-сайт из портфолио: компания и реквизиты вымышлены, данные из форм никуда не отправляются.</p></div>`;
kit.privacy=()=>kit.modal(`<div class="kit-doc"><h3>Политика обработки персональных данных</h3>${kit.privacyHTML()}</div>`,'kit-wide');
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href="#privacy"]');if(!a)return;e.preventDefault();kit.privacy()});
/* согласие на обработку данных в формах с телефоном или почтой */
const consent=()=>document.querySelectorAll('form').forEach(f=>{if(f.querySelector('.kit-consent')||f.classList.contains('kit-noconsent')||f.closest('#admin,.kit-adm-dr,.kit-adm-dlg')||!f.querySelector('input[type=tel],input[type=email]'))return;
  const l=document.createElement('label');l.className='kit-consent';const id='kc'+Math.random().toString(36).slice(2,7);l.innerHTML=`<input type="checkbox" id="${id}" required data-err="Нужно согласие, чтобы отправить заявку"><span>Согласен на обработку персональных данных по <a href="#privacy">политике</a></span>`;
  const b=[...f.querySelectorAll('button[type=submit],button:not([type])')].pop();if(b){const row=b.parentElement!==f&&b.parentElement.children.length>1?b.parentElement:b;row.before(l)}else f.appendChild(l)});
/* подвал: реквизиты и политика */
const legal=()=>{const ft=document.querySelector('body>footer')||[...document.querySelectorAll('footer')].filter(f=>!f.closest('aside,[role=dialog],.pn,.drawer')).pop();if(!ft||ft.querySelector('.kit-legal'))return;const d=document.createElement('div');d.className='kit-legal';d.innerHTML=`<span>${esc(LG[0])}, УНП ${LG[1]}, ${esc(LG[2])}</span><a href="#privacy">Политика конфиденциальности</a>`;ft.appendChild(d)};
/* телефон в шапке, если его там нет */
const navTel=()=>{const nav=document.querySelector('nav'),w=nav&&nav.querySelector('.wrap'),links=nav&&nav.querySelector('.links');if(!w||!links||/\+375/.test(nav.textContent))return;
  const t=document.querySelector('main a[href^="tel:"],footer a[href^="tel:"]');if(!t)return;const a=document.createElement('a');a.className='kit-tel';a.href=t.getAttribute('href');a.textContent=t.textContent.trim().startsWith('+375')?t.textContent.trim():t.getAttribute('href').slice(4).replace(/^\+375(\d\d)(\d{3})(\d\d)(\d\d)$/,'+375 ($1) $2-$3-$4');
  links.after(a)};
/* уведомление о cookie и Яндекс Метрика — общие для всего сайта: _shared/metrika.js (сборка вставляет на каждую страницу) */
const init=()=>{consent();burger();fit();document.querySelectorAll('input[type=tel]').forEach(mask)};
legal();navTel();
/* формы, которые появляются позже (корзина, модальные окна, шаги форм), тоже получают согласие и маску */
let moT=0;new MutationObserver(()=>{clearTimeout(moT);moT=setTimeout(()=>{consent();document.querySelectorAll('input[type=tel]').forEach(mask)},30)}).observe(document.body,{childList:true,subtree:true});
init();kit.init=init;
/* 3D-сцены демо (_3d/sloi/<имя>.js). kit.scene(блок,{js,name,data,far}) грузит файл, когда до блока недалеко и страницу не листают, и запускает SL_<имя>.start(блок,data).
   Не вышло (нет WebGL 2, обрыв сети, экономия трафика) — у блока класс flat, остаётся картинка и обычные кнопки */
let scT=-1e3,tch=false;addEventListener('scroll',()=>scT=performance.now(),{passive:true});addEventListener('touchstart',()=>tch=true,{passive:true});for(const e of['touchend','touchcancel'])addEventListener(e,()=>{tch=false;scT=performance.now()},{passive:true});
const calmed=(max=5000)=>new Promise(ok=>{const t0=performance.now(),go=()=>!tch&&performance.now()-scT>150||performance.now()-t0>max?ok():setTimeout(go,50);go()});
window.HOLD=window.HOLD||(()=>tch||performance.now()-scT<150?calmed(1500):0);
const libs={},lib=u=>libs[u]||(libs[u]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{delete libs[u];s.remove();no(Error(u))};document.head.append(s)}));
/* kit.scene(…).then(f): f зовётся с готовой сценой, а если сцену пришлось поднять заново — ещё раз, со вторым доводом true */
kit.scene=(el,{js,name,data,far=900})=>{const F=[];let last=null,up=0,cl=null,own=null;const tell=(a,re)=>{last={a};for(const f of F)f(a,re)},res={then(f){F.push(f);last&&f(last.a,false);return res}};if(window.__kitBake||!el)return res;
  /* кнопки у сцены отвечают сразу, серая вспышка касания лишняя */(el.closest('section,header')||el).style.setProperty('-webkit-tap-highlight-color','transparent');const flat=e=>{el.classList.remove('soon');el.classList.add('flat');tell(null,false);e&&console.warn(e)};
  if((navigator.connection||{}).saveData||!('IntersectionObserver' in window)){flat();return res}
  const run=async re=>{try{await calmed();await lib(js);await calmed();if(!el.isConnected)return;const cv=el.querySelector('canvas');if(!cl){cl=cv.cloneNode();own=new Set(el.children)}const a=await window['SL_'+name].start(el,data());if(cv!==el.querySelector('canvas'))return;el.classList.remove('soon');el.api=a;tell(a,!!re)}catch(e){flat(e)}};
  /* телефон забрал у страницы видеопамять (свернули браузер, открыли много вкладок): сцена возвращается сама, до трёх раз */
  const again=()=>{const cv=el.querySelector('canvas'),n=cl.cloneNode();for(const x of[...el.children])if(x!==cv&&!own.has(x))x.remove();own.delete(cv);own.add(n);cv.replaceWith(n);run(true)};
  el.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!cl||e.target!==el.querySelector('canvas'))return;if(up++>2)return;setTimeout(()=>{el.classList.remove('flat','live');el.classList.add('soon')});const w=()=>document.hidden?document.addEventListener('visibilitychange',w,{once:true}):setTimeout(()=>document.hidden?w():again(),700);w()},true);
  const go=()=>{const o=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();run()},{rootMargin:far+'px 0px'});o.observe(el)};
  document.readyState==='complete'?go():addEventListener('load',()=>setTimeout(go,120),{once:true});return res};
})();
