/* Общий набор для демо-сайтов. Ставится сборкой после кастомных списков. */
(()=>{
const kit=window.kit={};
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
/* уведомления */
let box;
kit.toast=(title,text='',ms=4200)=>{if(!box){box=document.createElement('div');box.className='kit-toasts';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  const t=document.createElement('div');t.className='kit-toast';t.innerHTML=`<i>${CHK}</i><div><b></b><span></span></div>`;t.querySelector('b').textContent=title;t.querySelector('span').textContent=text;box.appendChild(t);
  setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),320)},ms)};
/* модальное окно */
let lastFocus=null;
kit.modal=(html,cls='')=>{const m=document.createElement('div');m.className='kit-modal '+cls;m.innerHTML=`<div role="dialog" aria-modal="true"><button class="kit-x" type="button" aria-label="Закрыть">${X}</button>${html}</div>`;document.body.appendChild(m);lastFocus=document.activeElement;document.body.classList.add('kit-lock');
  const close=()=>{m.classList.remove('on');document.body.classList.remove('kit-lock');setTimeout(()=>m.remove(),260);lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true});removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key==='Escape')close()};addEventListener('keydown',esc);
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('.kit-x'))close()});
  requestAnimationFrame(()=>{m.classList.add('on');m.querySelector('.kit-x').focus({preventScroll:true})});
  m.close=close;return m};
/* маска телефона +375 (XX) XXX-XX-XX */
const fmt=v=>{let d=v.replace(/\D/g,'');if(d.startsWith('375'))d=d.slice(3);else if(d.startsWith('80'))d=d.slice(2);d=d.slice(0,9);let s='+375';if(d.length)s+=' ('+d.slice(0,2);if(d.length>=2)s+=')';if(d.length>2)s+=' '+d.slice(2,5);if(d.length>5)s+='-'+d.slice(5,7);if(d.length>7)s+='-'+d.slice(7,9);return s};
kit.phoneOk=v=>v.replace(/\D/g,'').replace(/^375/,'').length===9;
const masked=new WeakSet();
const mask=i=>{if(masked.has(i))return;masked.add(i);i.inputMode='tel';
  i.addEventListener('focus',()=>{if(!i.value)i.value='+375 ('});
  i.addEventListener('blur',()=>{if(i.value.replace(/\D/g,'').length<=3)i.value=''});
  i.addEventListener('input',()=>{const end=i.selectionStart===i.value.length;i.value=fmt(i.value);if(end)i.setSelectionRange(i.value.length,i.value.length)})};
/* проверка форм: показывает подсказку у поля */
kit.check=form=>{let first=null;form.querySelectorAll('.kit-err').forEach(e=>e.remove());
  form.querySelectorAll('input,textarea').forEach(el=>{el.removeAttribute('aria-invalid');if(el.disabled||el.type==='radio'||el.type==='checkbox'||el.type==='hidden')return;let msg='';
    if(el.required&&!el.value.trim())msg=el.dataset.err||'Заполните это поле';
    else if(el.type==='tel'&&el.value.trim()&&!kit.phoneOk(el.value))msg='Номер должен быть в формате +375 (XX) XXX-XX-XX';
    if(msg){el.setAttribute('aria-invalid','true');const e=document.createElement('span');e.className='kit-err';e.textContent=msg;e.id=(el.id||'f')+'-err';el.setAttribute('aria-describedby',e.id);(el.closest('label')||el).after(e);first=first||el}});
  if(first)first.focus();return!first};
document.addEventListener('input',e=>{const el=e.target;if(el.getAttribute&&el.getAttribute('aria-invalid')==='true'&&el.value.trim()){el.removeAttribute('aria-invalid');const n=document.getElementById((el.id||'f')+'-err');if(n)n.remove()}});
/* меню на телефоне */
const burger=()=>{const nav=document.querySelector('nav'),links=nav&&nav.querySelector('.links');if(!links)return;nav.querySelectorAll('.kit-burger').forEach(n=>n.remove());nav.classList.remove('kit-open');
  const b=document.createElement('button');b.type='button';b.className='kit-burger';b.setAttribute('aria-label','Меню');b.setAttribute('aria-expanded','false');b.innerHTML='<span></span>';
  links.id=links.id||'kit-links';b.setAttribute('aria-controls',links.id);nav.querySelector('.wrap').appendChild(b);
  const bg=getComputedStyle(nav).backgroundColor;nav.style.setProperty('--kit-navbg',bg&&bg!=='rgba(0, 0, 0, 0)'?bg:'#fff');
  const set=o=>{nav.classList.toggle('kit-open',o);b.setAttribute('aria-expanded',String(o))};
  b.addEventListener('click',()=>set(!nav.classList.contains('kit-open')));
  links.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))set(false)})};
document.querySelectorAll('#kit-dyn').forEach(n=>n.remove());const st=document.createElement('style');st.id='kit-dyn';st.textContent=`nav .kit-cta{display:none}@media(max-width:900px){nav .kit-burger{display:grid}nav.kit-open .links{display:flex!important;flex-direction:column;gap:0!important;position:absolute;left:0;right:0;top:100%;margin:0!important;padding:8px max(5vw,16px) 16px;background:var(--kit-navbg,#fff);box-shadow:0 18px 30px -18px rgba(0,0,0,.35);border-bottom:1px solid rgba(127,127,127,.2)}nav.kit-open .links a{padding:13px 0;border-bottom:1px solid rgba(127,127,127,.18);font-size:17px}nav.kit-open .links a:last-child{border-bottom:0}nav .wrap{flex-wrap:nowrap!important}nav .wrap>.btn{padding:0 16px;min-height:44px;font-size:15px;margin-left:auto;white-space:nowrap}nav .wrap>.btn~.kit-burger{margin-left:2px}nav .logo{white-space:nowrap}nav .wrap>*{flex-shrink:0}nav.kit-tight .wrap>.btn{display:none}nav.kit-tight.kit-open .links .kit-cta{display:block!important;font-weight:700}}@media(max-width:560px){nav .wrap>.tel{display:none}}`;
document.head.appendChild(st);
/* шапка на узком экране: если логотип и кнопка не помещаются рядом с бургером, кнопка уходит в меню */
const fit=()=>{const nav=document.querySelector('nav'),w=nav&&nav.querySelector('.wrap'),links=nav&&nav.querySelector('.links');if(!w||!links)return;
  const btn=w.querySelector(':scope>.btn'),logo=w.querySelector(':scope>.logo');
  if(btn&&!links.querySelector('.kit-cta')){const c=document.createElement('a');c.className='kit-cta';c.href=btn.getAttribute('href')||'#';c.textContent=btn.textContent.trim();if(!btn.getAttribute('href'))c.addEventListener('click',e=>{e.preventDefault();btn.click()});links.appendChild(c)}
  nav.classList.remove('kit-tight');w.style.gap='';if(logo)logo.style.fontSize='';
  const over=()=>w.scrollWidth>w.clientWidth+1;
  if(over()&&btn)nav.classList.add('kit-tight');
  if(over())w.style.gap='10px';
  /* последний шаг: чуть уменьшить логотип, но не обрезать его */
  if(logo){let f=parseFloat(getComputedStyle(logo).fontSize),n=0;while(over()&&n++<8){f*=.93;logo.style.fontSize=f+'px'}}};
addEventListener('resize',fit);document.fonts&&document.fonts.ready.then(fit);
const init=()=>{burger();fit();document.querySelectorAll('input[type=tel]').forEach(mask)};
init();kit.init=init;
})();
