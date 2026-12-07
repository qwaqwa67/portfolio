/* Кастомные списки выбора: улучшает любой <select class="..."> с атрибутом data-cs.
   Нативный select остаётся в DOM и хранит значение, поэтому код сайта работает как раньше. */
(()=>{
const P='fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const I={
 scissors:`<svg viewBox="0 0 24 24" ${P}><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/></svg>`,
 nail:`<svg viewBox="0 0 24 24" ${P}><path d="M9 3h6v5H9z"/><path d="M8 8h8l-1 13H9z"/><path d="M10.5 12v5"/></svg>`,
 face:`<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01"/></svg>`,
 brow:`<svg viewBox="0 0 24 24" ${P}><path d="M3 10c4-4 10-5 18-1"/><path d="M5 15c2.5 2.5 11.5 2.5 14 0-2.5-2.5-11.5-2.5-14 0z"/><circle cx="12" cy="15" r="1.4"/></svg>`,
 calendar:`<svg viewBox="0 0 24 24" ${P}><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`,
 clock:`<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
 wrench:`<svg viewBox="0 0 24 24" ${P}><path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 0-2-2z"/></svg>`,
 noise:`<svg viewBox="0 0 24 24" ${P}><path d="M4 9v6h3l5 4V5L7 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>`,
 lamp:`<svg viewBox="0 0 24 24" ${P}><path d="M12 3 2.5 19.5h19z"/><path d="M12 10v4.5M12 17.5h.01"/></svg>`,
 tire:`<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/></svg>`,
 dots:`<svg viewBox="0 0 24 24" ${P}><path d="M6 12h.01M12 12h.01M18 12h.01"/></svg>`,
 phone:`<svg viewBox="0 0 24 24" ${P}><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10.5 5.5h3"/></svg>`,
 screen:`<svg viewBox="0 0 24 24" ${P}><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="m9 8 3 3-2 3 4 3M12 11l3-2"/></svg>`,
 battery:`<svg viewBox="0 0 24 24" ${P}><rect x="7" y="4" width="10" height="17" rx="2.5"/><path d="M10 2.5h4M12 9l-2 4h4l-2 4"/></svg>`,
 port:`<svg viewBox="0 0 24 24" ${P}><rect x="4" y="9" width="16" height="6" rx="3"/><path d="M8 12h8M12 15v5"/></svg>`,
 back:`<svg viewBox="0 0 24 24" ${P}><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><rect x="8.5" y="4.5" width="5" height="5" rx="1.5"/></svg>`,
 camera:`<svg viewBox="0 0 24 24" ${P}><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>`,
 water:`<svg viewBox="0 0 24 24" ${P}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>`,
 bag:`<svg viewBox="0 0 24 24" ${P}><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>`
};
const CHK=`<svg class="cs-chk" viewBox="0 0 24 24" ${P} stroke-width="2.4"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
const CAR=`<svg class="cs-car" viewBox="0 0 24 24" ${P} stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>`;
const icon=k=>{if(!k)return'';if(k.startsWith('letter:'))return`<span class="cs-ic"><b>${k.slice(7).replace(/[<>&"]/g,'')}</b></span>`;return I[k]?`<span class="cs-ic">${I[k]}</span>`:''};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let uid=0;const all=[];const bound=new WeakSet();
const norm=t=>t.toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
function enhance(sel){
  sel.parentNode.querySelectorAll(':scope > .cs[data-for="'+sel.id+'"]').forEach(n=>n.remove());
  const id='cs'+(++uid);
  /* нативный список только хранит значение: его нельзя ни сфокусировать, ни открыть */
  sel.classList.add('cs-native');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
  const w=document.createElement('div');w.className='cs';w.dataset.for=sel.id||'';
  const lab=sel.closest('label')||(sel.id&&document.querySelector('label[for="'+sel.id+'"]'));let lid='';
  if(lab){if(!lab.id)lab.id=id+'l';lid=lab.id}
  const many=sel.options.length>12||sel.hasAttribute('data-cs-search');
  w.innerHTML=`<button type="button" class="cs-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}x" ${lid?`aria-labelledby="${lid}"`:''}><span class="cs-bi"></span><span class="cs-val"></span>${CAR}</button><div class="cs-pop">${'<div class="cs-q"><svg viewBox="0 0 24 24" '+P+'><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><input type="text" placeholder="Поиск" aria-label="Поиск" autocomplete="off" spellcheck="false"></div>'}<ul class="cs-list" id="${id}x" role="listbox" tabindex="-1" ${lid?`aria-labelledby="${lid}"`:''}></ul><p class="cs-empty" hidden>Ничего не найдено</p></div>`;
  sel.after(w);
  const btn=w.querySelector('.cs-btn'),list=w.querySelector('.cs-list'),q=w.querySelector('.cs-q input'),empty=w.querySelector('.cs-empty');
  let act=-1,typed='',tt=0,filter='';
  const setMany=()=>{const m=sel.options.length>12||sel.hasAttribute('data-cs-search');w.classList.toggle('has-q',m);return m};
  const opts=()=>[...sel.options];
  const vis=()=>[...list.children].filter(li=>!li.hidden);
  const render=()=>{
    setMany();
    const o=opts(),si=sel.selectedIndex,f=norm(filter);
    let html='',grp=null;
    o.forEach((op,i)=>{
      const g=op.parentNode.tagName==='OPTGROUP'?op.parentNode.label:null;
      if(g!==grp&&g&&!f){html+=`<li class="cs-grp" role="presentation">${esc(g)}</li>`}grp=g;
      const hide=f&&!norm(op.textContent).includes(f);
      html+=`<li role="option" id="${id}o${i}" class="cs-opt" data-i="${i}" aria-selected="${i===si}" ${op.disabled?'aria-disabled="true"':''} ${hide?'hidden':''}>${icon(op.dataset.ic||sel.dataset.ic)}<span class="cs-t">${esc(op.textContent)}</span>${CHK}</li>`;
    });
    list.innerHTML=html;empty.hidden=!f||vis().some(li=>li.classList.contains('cs-opt'));
    const cur=o[si];
    btn.querySelector('.cs-val').textContent=cur?cur.textContent:'';
    btn.querySelector('.cs-bi').innerHTML=cur?icon(cur.dataset.ic||sel.dataset.ic):'';
  };
  const opEls=()=>vis().filter(li=>li.classList.contains('cs-opt')&&li.getAttribute('aria-disabled')!=='true');
  const setAct=i=>{list.querySelectorAll('.act').forEach(l=>l.classList.remove('act'));act=i;const li=list.querySelector(`[data-i="${i}"]`);if(i>=0&&li){li.classList.add('act');list.setAttribute('aria-activedescendant',li.id);li.scrollIntoView({block:'nearest'})}else list.removeAttribute('aria-activedescendant')};
  const open=()=>{if(w.classList.contains('open'))return;all.forEach(c=>c!==close&&c());filter='';if(q)q.value='';render();const r=btn.getBoundingClientRect();const need=Math.min(380,list.scrollHeight+(w.classList.contains('has-q')?70:20));w.classList.toggle('up',innerHeight-r.bottom<need&&r.top>innerHeight-r.bottom);w.classList.remove('rt');w.classList.add('open');{const pr=w.querySelector('.cs-pop').getBoundingClientRect();if(pr.right>innerWidth-8)w.classList.add('rt')}btn.setAttribute('aria-expanded','true');setAct(Math.max(0,sel.selectedIndex));
    if(w.classList.contains('has-q')&&!matchMedia('(pointer:coarse)').matches)q.focus({preventScroll:true});else list.focus({preventScroll:true})};
  const close=(focus)=>{if(!w.classList.contains('open'))return;w.classList.remove('open');btn.setAttribute('aria-expanded','false');setAct(-1);if(focus)btn.focus({preventScroll:true})};
  all.push(close);
  const pick=i=>{const o=opts()[i];if(!o||o.disabled)return;if(sel.selectedIndex!==i){sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}))}render();close(true)};
  const move=(d)=>{const els=opEls();if(!els.length)return;let k=els.findIndex(li=>+li.dataset.i===act);k=k<0?(d>0?0:els.length-1):(k+d+els.length)%els.length;setAct(+els[k].dataset.i)};
  const keys=e=>{const els=opEls();
    if(e.key==='ArrowDown'){e.preventDefault();move(1)}else if(e.key==='ArrowUp'){e.preventDefault();move(-1)}
    else if(e.key==='Home'&&e.target===list){e.preventDefault();els[0]&&setAct(+els[0].dataset.i)}else if(e.key==='End'&&e.target===list){e.preventDefault();els.length&&setAct(+els[els.length-1].dataset.i)}
    else if(e.key==='Enter'||(e.key===' '&&e.target===list)){e.preventDefault();if(act>=0&&opEls().some(li=>+li.dataset.i===act))pick(act)}
    else if(e.key==='Escape'){e.preventDefault();close(true)}
    else if(e.key==='Tab'){close(false)}
    else if(e.target===list&&e.key.length===1){clearTimeout(tt);typed+=e.key.toLowerCase();tt=setTimeout(()=>typed='',600);const o=opts();const i=o.findIndex(x=>!x.disabled&&x.textContent.toLowerCase().startsWith(typed));if(i>=0)setAct(i)}};
  btn.addEventListener('click',()=>w.classList.contains('open')?close(true):open());
  btn.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();open()}});
  list.addEventListener('keydown',keys);
  if(q){q.addEventListener('keydown',keys);q.addEventListener('input',()=>{filter=q.value;render();const els=opEls();setAct(els.length?+els[0].dataset.i:-1)})}
  /* выбор мышью: не отдаём фокус и не даём <label> «нажать» на скрытый нативный список */
  list.addEventListener('mousedown',e=>e.preventDefault());
  list.addEventListener('click',e=>{e.preventDefault();const li=e.target.closest('.cs-opt');if(li)pick(+li.dataset.i)});
  list.addEventListener('pointermove',e=>{const li=e.target.closest('.cs-opt');if(li&&+li.dataset.i!==act)setAct(+li.dataset.i)});
  w.addEventListener('click',e=>{if(e.target!==q)e.preventDefault()});
  if(lab&&!bound.has(lab)){bound.add(lab);lab.addEventListener('click',e=>{const own=lab.querySelector('.cs');if(own&&own.contains(e.target))return;e.preventDefault();const b=lab.querySelector('.cs-btn');if(b)b.focus()})}
  document.addEventListener('pointerdown',e=>{if(!w.contains(e.target))close(false)});
  sel.addEventListener('change',render);
  sel.addEventListener('focus',()=>btn.focus());
  new MutationObserver(()=>{if(!w.classList.contains('open'))render()}).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['selected','disabled','label']});
  const f=sel.form;if(f)f.addEventListener('reset',()=>setTimeout(render));
  sel.csRefresh=render;
  render();
}
window.csEnhance=(root=document)=>root.querySelectorAll('select[data-cs]').forEach(enhance);
window.csEnhance();
})();
