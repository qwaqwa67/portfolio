/* Страница «Вопросы»: гора настоящих кирпичей, на каждом вопрос. Нажали: кирпич вылетает и раскрывается в ответ, потом ложится в стену, а гора поднимается на настиле.
   Кирпичи можно ворошить. Обычный список вопросов стоит на странице ниже */
import Matter from'matter-js';
import{clamp,mix,calm,h,loop,spring,seenOnce}from'./lib.js';
const{Engine,Bodies,Body,Composite,Sleeping,Constraint}=Matter;
/* ряды стены: доли ширины, швы соседних рядов не совпадают */
const ROWS={2:[[.56,.44],[.42,.58],[.56,.44],[.42,.58],[.56,.44],[.42,.58],[1]],3:[[.34,.33,.33],[.5,.5],[.34,.33,.33],[.5,.5],[.34,.33,.33]],5:[[.2,.2,.2,.2,.2],[.26,.24,.24,.26],[.2,.3,.3,.2]]};
const tint=['#a9583f','#9e4f38','#b16246','#a45440','#97492f','#ad5d49'];
/* рисунок обожжённой глины: один на все кирпичи, сдвинут у каждого */
const clay=()=>{const c=document.createElement('canvas');c.width=440;c.height=180;const x=c.getContext('2d');let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<1500;i++){x.fillStyle=r()>.52?`rgba(255,214,186,${.03+r()*.09})`:`rgba(38,10,4,${.04+r()*.13})`;x.beginPath();x.ellipse(r()*440,r()*180,.5+r()*2.4,.4+r()*1.3,r()*3,0,7);x.fill()}
  for(let i=0;i<46;i++){x.strokeStyle=`rgba(40,12,5,${.05+r()*.1})`;x.lineWidth=.6+r();x.beginPath();const a=r()*440,b=r()*180;x.moveTo(a,b);x.lineTo(a+14+r()*60,b+(r()-.5)*5);x.stroke()}
  for(let i=0;i<9;i++){const a=r()*440,b=r()*180,q=18+r()*44,g=x.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,r()>.5?'rgba(60,18,8,.16)':'rgba(255,190,150,.1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2)}return`url(${c.toDataURL('image/png')})`};
export function start(box,{list,names,tel}){
  if(calm())return null;
  const st=h('div','kp-s'),wall=h('div','kp-w'),plank=h('div','kp-d'),card=h('div','kp-a'),foot=h('div','kp-f');st.append(wall,plank);foot.innerHTML='<p role="status"></p><button class="btn ghost" type="button" hidden>Разобрать стену</button>';box.append(st,foot);box.classList.add('on');
  const say=foot.firstChild,again=foot.lastChild,tex=clay(),N=list.length;st.style.setProperty('--clay',tex);
  const E=Engine.create({enableSleeping:true,positionIterations:8,velocityIterations:6});E.gravity.y=1.15;
  const floor=Bodies.rectangle(0,0,4000,200,{isStatic:true,friction:.9}),L=Bodies.rectangle(0,0,200,6000,{isStatic:true,friction:.1}),R=Bodies.rectangle(0,0,200,6000,{isStatic:true,friction:.1});Composite.add(E.world,[floor,L,R]);
  let W=0,H=0,S=[],rh=58,open=null,laid=[],used=false,acc=0;const lift=spring(0,70,15,.05);
  const B=list.map((q,i)=>{const e=h('button','kp-b','<span>'+names[i]+'</span>');e.type='button';e.style.setProperty('--c',tint[i%tint.length]);e.style.setProperty('--o',`${-(i*67%200)}px ${-(i*41%90)}px`);e.setAttribute('aria-label',q[0]);st.append(e);return{i,e,q,b:null,w:0,h:0,slot:-1,x:0,y:0,a:0}});
  const put=o=>{o.e.style.transform=`translate3d(${(o.x-o.w/2).toFixed(2)}px,${(o.y-o.h/2).toFixed(2)}px,0) rotate(${o.a.toFixed(4)}rad)`},size=(o,w,q)=>{o.w=w;o.h=q;o.e.style.width=w.toFixed(1)+'px';o.e.style.height=q.toFixed(1)+'px'};
  const loose=(o,x,y,a,vx=0,vy=0)=>{size(o,o.lw,o.lh);o.slot=-1;o.e.classList.remove('in');o.e.firstChild.style.width=o.tw;o.b=Bodies.rectangle(x,y,o.lw,o.lh,{friction:.55,frictionStatic:.9,restitution:.06,density:.0016,frictionAir:.012,angle:a,sleepThreshold:40});o.b.o=o;Body.setVelocity(o.b,{x:vx,y:vy});Composite.add(E.world,o.b)};
  const top=()=>H-lift.v-10,need=()=>{let n=laid.length+(open&&open.slot<0?0:0),r=0;while(n>0){n-=S.rows[r];r++}return r?r*rh+4:0};
  const setFloor=v=>{const y=top()+100;Body.setPosition(floor,{x:W/2,y});Body.setVelocity(floor,{x:0,y:v});plank.style.transform=`translate3d(0,${top().toFixed(2)}px,0)`;wall.style.transform=`translate3d(0,${(H-lift.v+10).toFixed(2)}px,0)`};
  const wake=()=>{for(const o of B)if(o.b)Sleeping.set(o.b,false);go()};
  const slots=()=>{S=[];const A=ROWS[W<600?2:W<920?3:5];S.rows=A.map(r=>r.length);const g=5;A.forEach((r,k)=>{let x=g;const w=W-g*2;for(const q of r){S.push({x:x+q*w/2,y:H-g-k*rh-(rh-g)/2,w:q*w-g,h:rh-g});x+=q*w}});wall.innerHTML=S.map(q=>`<i style="left:${(q.x-q.w/2).toFixed(1)}px;bottom:${(H-q.y-q.h/2).toFixed(1)}px;width:${q.w.toFixed(1)}px;height:${q.h}px"></i>`).join('')};
  const tell=()=>{const n=laid.length;again.hidden=!n;again.textContent=n===N?'Разобрать стену':'Начать заново';say.innerHTML=!n?'Нажмите на кирпич с вопросом. Кирпичи можно двигать.':n<N?`В стене <b>${n}</b> из ${N}`:`Стена готова, вопросов на ней не осталось. Если есть свой, позвоните: ${tel}`};
  let timers=[];const clear=()=>{timers.forEach(clearTimeout);timers=[]};
  const build=()=>{const w=st.clientWidth,q=st.clientHeight;if(!w||w===W&&q===H)return;const first=!W;W=w;H=q;clear();shut(true);const big=W>=920;rh=big?78:W<600?56:62;box.classList.toggle('sm',W<600);slots();Body.setPosition(L,{x:-100,y:0});Body.setPosition(R,{x:W+100,y:0});
    for(const o of B){if(o.b){Composite.remove(E.world,o.b);o.b=null}o.e.style.width='auto';o.e.style.height='auto'}for(const o of B){const s=o.e.firstChild;s.style.width='';const w=s.offsetWidth;/* на телефоне надпись в две строки, иначе два кирпича не встанут рядом */if(!big&&W<600){for(let k=.54;k<1;k+=.04){s.style.width=Math.ceil(w*k)+'px';if(s.offsetHeight<46)break}const g=document.createRange();g.selectNodeContents(s);const q=g.getBoundingClientRect().width;o.lw=clamp(q+26,100,W*.46);s.style.width=Math.ceil(q+2)+'px'}else o.lw=w+(big?56:34);o.tw=s.style.width}for(const o of B)o.lh=big?68:W<600?50:52;
    laid.forEach((o,k)=>{o.slot=k;o.e.firstChild.style.width='';size(o,S[k].w,S[k].h);o.x=S[k].x;o.y=S[k].y;o.a=0;put(o)});lift.jump(need());setFloor(0);tell();
    const J=B.filter(o=>o.slot<0);J.forEach(o=>{size(o,o.lw,o.lh);o.x=-400;o.y=-400;put(o)});if(first)seenOnce(st,()=>rain(J),.2);else rain(J)};
  const rain=J=>J.forEach((o,k)=>timers.push(setTimeout(()=>{if(o.b||o.slot>=0)return;const m=o.lw/2+6,x=mix(m,W-m,(k*.382+.12)%1);loose(o,x,-50,(k%2?-1:1)*(.1+.25*((k*.618)%1)),(k%2?1:-1)*1.2,3);go()},k*110)));
  /* раскрытый ответ */
  const from=o=>{const w=card.offsetWidth,q=card.offsetHeight;return{transform:`translate(${o.x-o.w/2-card.offsetLeft}px,${o.y-o.h/2-card.offsetTop}px) translate(${o.w/2}px,${o.h/2}px) rotate(${o.a}rad) translate(${-o.w/2}px,${-o.h/2}px) scale(${o.w/w},${o.h/q})`,backgroundColor:getComputedStyle(o.e).getPropertyValue('--c'),borderRadius:'3px'}};
  const show=o=>{used=true;if(open===o)return shut();if(open)shut();open=o;const n=o.slot<0;if(o.b){Composite.remove(E.world,o.b);o.b=null;wake()}o.e.style.visibility='hidden';card.innerHTML=`<div><h2>${o.q[0]}</h2><p>${o.q[1]}</p><button class="btn ghost" type="button">${n?'Положить в стену':'Закрыть'}</button></div>`;st.append(card);card.setAttribute('role','dialog');card.setAttribute('aria-label',o.q[0]);
    const b=card.querySelector('button');b.onclick=()=>shut();const f=from(o);card.animate([f,{transform:'none',offset:1}],{duration:460,easing:'cubic-bezier(.22,.9,.3,1)'});card.firstChild.animate([{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:460});b.focus({preventScroll:true});
    const r=st.getBoundingClientRect(),hd=80;if(r.top<hd-20||r.top>innerHeight*.45)scrollTo({top:scrollY+r.top-hd-12,behavior:'smooth'})};
  const shut=fast=>{const o=open;if(!o)return;open=null;const n=o.slot<0;if(n){o.slot=laid.length;laid.push(o)}const s=S[o.slot],f0=fast?null:{l:card.offsetLeft,t:card.offsetTop,w:card.offsetWidth,q:card.offsetHeight};
    if(n){lift.to=need();wake();tell()}const had=card.contains(document.activeElement);
    const land=()=>{o.e.style.visibility='';o.e.classList.add('in');o.e.firstChild.style.width='';size(o,s.w,s.h);o.x=s.x;o.y=s.y;o.a=0;put(o);if(had)o.e.focus({preventScroll:true})};if(fast){card.remove();return land()}
    /* лист летит на место кирпича копией: сразу можно открыть следующий */const c=card.cloneNode(true);card.remove();c.inert=true;c.removeAttribute('role');c.style.cssText=`left:${f0.l}px;top:${f0.t}px;width:${f0.w}px;height:${f0.q}px;right:auto;z-index:5`;st.append(c);
    const A=c.animate([{transform:'none'},{transform:`translate(${s.x-s.w/2-f0.l}px,${s.y-s.h/2-f0.t}px) scale(${s.w/f0.w},${s.h/f0.q})`,backgroundColor:getComputedStyle(o.e).getPropertyValue('--c'),borderRadius:'3px'}],{duration:440,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});c.firstChild.animate([{opacity:1},{opacity:0,offset:.3},{opacity:0}],{duration:440,fill:'forwards'});
    A.onfinish=()=>{c.remove();if(o.slot>=0&&open!==o){land();o.e.animate([{filter:'brightness(1.35)'},{filter:'none'}],{duration:380})}}};
  again.onclick=()=>{shut(true);clear();const A=laid;laid=[];lift.to=0;lift.jump(0);setFloor(0);A.forEach((o,k)=>loose(o,clamp(o.x,o.lw/2+4,W-o.lw/2-4),o.y-10,(Math.random()-.5)*.3,(o.x-W/2)/W*9+(Math.random()-.5)*4,-4-Math.random()*8-k*.25));B.forEach(o=>{if(!o.b&&o.slot<0)loose(o,W/2,-60,0)});wake();tell();again.blur()};
  /* кадр: шаг физики постоянный */const DT=1000/120;let last=0;
  const go=loop(st,(d,t)=>{acc=Math.min(acc+d*1000,DT*5);const v0=lift.v,up=lift.step(d);if(up||v0!==lift.v){setFloor(-(lift.v-v0)/Math.max(1,Math.round(d*1000/DT)));for(const o of B)if(o.b&&o.b.isSleeping)Sleeping.set(o.b,false)}else if(floor.velocity.y)Body.setVelocity(floor,{x:0,y:0});
    while(acc>=DT){Engine.update(E,DT);acc-=DT}let m=up;for(const o of B){const b=o.b;if(!b)continue;if(!b.isSleeping)m=true;/* угнало за край: вернуть */if(b.position.y>H+300||b.position.x<-150||b.position.x>W+150){Body.setPosition(b,{x:W/2,y:-60});Body.setVelocity(b,{x:0,y:0})}
      o.x=b.position.x;o.y=b.position.y;/* кирпич одинаков с обеих сторон, поэтому надпись не бывает вверх ногами */let a=b.angle%Math.PI;if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;o.a=a;put(o)}return m||!!held});
  /* ворошить: кирпич идёт за пальцем на пружине */let held=null;
  for(const o of B){let id=null,x0=0,y0=0,far=0;const e=o.e,pt=q=>{const r=st.getBoundingClientRect();return{x:q.clientX-r.left,y:clamp(q.clientY-r.top,-40,H)}};
    e.addEventListener('pointerdown',q=>{far=0;if(q.button||!o.b||held)return;id=q.pointerId;x0=q.clientX;y0=q.clientY;try{e.setPointerCapture(id)}catch(z){}});
    e.addEventListener('pointermove',q=>{if(q.pointerId!==id)return;far=Math.max(far,Math.hypot(q.clientX-x0,q.clientY-y0));if(!held&&far>7&&o.b){const p=pt(q),c=o.b.position,s=Math.sin(-o.b.angle),k=Math.cos(o.b.angle),dx=p.x-c.x,dy=p.y-c.y;used=true;Sleeping.set(o.b,false);held={o,c:Constraint.create({pointA:p,bodyB:o.b,pointB:{x:clamp(dx,-o.lw/2,o.lw/2),y:clamp(dy,-o.lh/2,o.lh/2)},length:0,stiffness:.09,damping:.12})};Composite.add(E.world,held.c);e.classList.add('mv');wake()}if(held&&held.o===o){held.c.pointA=pt(q);wake()}});
    const up=q=>{if(q.pointerId!==id)return;id=null;if(held&&held.o===o){Composite.remove(E.world,held.c);held=null;e.classList.remove('mv');if(o.b){const v=o.b.velocity,m=Math.hypot(v.x,v.y),k=m>22?22/m:1;Body.setVelocity(o.b,{x:v.x*k,y:v.y*k})}wake()}};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);
    e.addEventListener('click',q=>{if(q.detail&&far>7){far=0;return}show(o)});e.addEventListener('dragstart',q=>q.preventDefault())}
  st.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.preventDefault();shut()}});
  /* пока не нажимали, верхний кирпич подпрыгивает */let hops=0;const hop=setInterval(()=>{if(used||hops>3){clearInterval(hop);return}if(document.hidden||!B.every(o=>!o.b||o.b.isSleeping)||!B[0].b)return;const o=B.filter(o=>o.b).sort((a,b)=>a.y-b.y)[0];hops++;Sleeping.set(o.b,false);Body.setVelocity(o.b,{x:0,y:-5});Body.setAngularVelocity(o.b,.025);go()},3400);
  build();const ro=new ResizeObserver(build);ro.observe(st);return{B,E,stop(){ro.disconnect();clearInterval(hop);clear();go.stop()}}}
