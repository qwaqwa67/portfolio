/* Небо позади прозрачной сцены: четыре готовых слоя, меняется только их прозрачность. Низ неба — цвет страницы, поэтому границы нет */
import{Color}from'three';
import{rng}from'./util.js';
import{SKYU}from'./glass.js';
export const SKY={dawn:['#b9d3ee','#fbdcd3','#f3f6fb'],day:['#79b8ec','#e3f2fc','#f4f9fd'],dusk:['#8f8cc4','#ffc6a0','#fdf3ec'],night:['#071820','#2c5863','#0b1f26'],snow:['#b4cbdd','#e9f0f5','#f4f9fd']};
const mid={dawn:'#dcdbe6',dusk:'#cfa8bd',day:'#aed5f5',night:'#16373f',snow:'#d0dfe9'};
export const grad=k=>`linear-gradient(180deg,${SKY[k][0]},${mid[k]} 32%,${SKY[k][1]} 66%,${SKY[k][2]})`;
const stars=()=>{const R=rng(7);let s='';for(let i=0;i<70;i++)s+=`<circle cx='${(R()*1200).toFixed(1)}' cy='${(R()*330).toFixed(1)}' r='${(.45+R()*.85).toFixed(2)}' opacity='${(.25+R()*.6).toFixed(2)}'/>`;return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='600' fill='#dff1f5'>${s}</svg>`)}") 50% 0/1200px 600px`};
/* цвета неба для отражений в окнах: та же смесь слоёв, что на экране */
const mc=k=>[SKY[k][0],mid[k],SKY[k][1]].map(c=>new Color(c)),MC={dawn:mc('dawn'),day:mc('day'),dusk:mc('dusk'),night:mc('night'),snow:mc('snow')};
/* когда в окнах горит свет, отражение гаснет */
const mirror=(o,snow)=>{SKYU.uD.value=1-.6*Math.max(0,Math.min(1,(o.l-.872)/.05));['uT','uM','uB'].forEach((u,i)=>SKYU[u].value.copy(MC[o.morn?'dawn':'dusk'][i]).lerp(MC.day[i],o.day).lerp(MC.snow[i],snow*o.day*.9).lerp(MC.night[i],o.night))};
export const sky=box=>{const el=document.createElement('div');el.className='sky';el.setAttribute('aria-hidden','true');el.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';
  const add=(bg,x='')=>{const d=document.createElement('i');d.style.cssText=`position:absolute;inset:0;opacity:0;background:${bg};${x}`;el.append(d);return d};
  const L={dusk:add(grad('dusk')),dawn:add(grad('dawn')),day:add(grad('day')),snow:add(grad('snow')),night:add(stars()+','+grad('night'))};
  /* светлое пятно с той стороны, откуда светит солнце */
  const g=add('radial-gradient(closest-side,var(--gl,#ffd9a8),transparent)','left:-35%;right:auto;top:auto;bottom:2%;width:70%;height:86%;will-change:transform');
  const op=(d,v)=>{v=v.toFixed(3);if(d._v!==v){d._v=v;d.style.opacity=v;d.style.visibility=v==='0.000'?'hidden':'visible'}};
  box.append(el);
  return{el,set(o,snow,camAz){mirror(o,snow);op(L.dusk,o.morn||o.day>=1||o.night>=1?0:1);op(L.dawn,o.morn&&o.day<1&&o.night<1?1:0);op(L.day,o.day);op(L.snow,snow*o.day*.9);op(L.night,o.night);
    const d=(o.az-camAz)*Math.PI/180,k=(1-o.night)*(1-o.day)*(.75-.35*Math.cos(d))+o.day*.28*(1-o.night);op(g,Math.max(0,Math.min(.85,k)));g.style.setProperty('--gl',o.day>.6?'#ffffff':o.morn?'#ffe9d2':'#ffd29a');
    g.style.transform=`translateX(${(71*(.5+.5*Math.sin(d))+35.7*.0).toFixed(1)}%)`},
    /* то же небо на холсте: для картинки в заявку */
    paint(x,w,h,k){const c=x.createLinearGradient(0,0,0,h);[[0,SKY[k][0]],[.32,mid[k]],[.66,SKY[k][1]],[1,SKY[k][2]]].forEach(q=>c.addColorStop(...q));x.fillStyle=c;x.fillRect(0,0,w,h)},
    dispose(){el.remove()}}};
