/* Планировки больших домов: буквой Г и П, со сдвигом, прямоугольные от 250 м² и трёхэтажные. Ничего не знает о Three.js.
   Комнаты задаются по осям перегородок (толщина 0,2 м), стены и двери между ними строятся сами. Стена вдоль z — ax 1, вдоль x — ax 0.
   Схемы: mid — коридор посередине, gallery — галерея вдоль двора, stack — холл поперёк дома, side — узкий дом со сдвигом */
import{T,ROW,OFF,SIDES,mm,snap}from'./shape.js';
const H=.1,ST=2.5,SZ=3.3;
export const NAME={live:'Кухня-гостиная',lounge:'Гостиная',bed:'Спальня',work:'Кабинет',hall:'Прихожая',land:'Холл',bath:'Санузел',ward:'Гардеробная',store:'Кладовая',wash:'Постирочная',boil:'Котельная',gym:'Спортзал',cine:'Кинозал'};
/* сколько чего должно быть в доме этой площади. В самых тесных домах (маленький этаж) список короче: иначе комнаты вышли бы непригодными */
export const tiny=P=>P.shape==='rect'&&P.floors>2&&P.W<7.75;
export const slim=P=>P.shape==='shift'&&P.W<(P.light?7.75:7.35);
export const NEED=P=>{const S=P.area,F=S/P.floors,n=S<200?{bed:3,bath:2,x:[]}:S<280?{bed:4,bath:3,x:['work','wash']}:S<400?{bed:5,bath:3,x:['work','wash','ward','store']}:{bed:6,bath:4,x:['work','wash','ward','store','lounge','gym']};
  if(tiny(P)||slim(P))n.x=[];if(P.shape==='ell'&&F<91)n.bed--;if(P.floors>1&&F<108&&P.shape==='ell')n.x=n.x.filter(k=>k!=='work');if(P.floors>2&&F<100||P.shape==='uu'&&P.floors===2&&F<148)n.x=n.x.filter(k=>k!=='store'&&!(k==='wash'&&P.light));return n};
/* наименьшие размеры в чистоте: ширина и площадь; дальше — шире какой ширины и больше какой площади комнату не растягиваем */
const K={bed:[2.72,10.1,5,26],live:[3.6,24.2,9,99],lounge:[3.4,14,8,40],gym:[3.2,14,8,36],work:[2.2,7,4,18],bath:[1.5,3.55,3,9.5],wash:[1.4,3,2.6,8],boil:[1.4,3,2.6,9],ward:[1.35,2.6,3,10.5],store:[1.2,2,2.4,8]};
const least=(k,d)=>Math.max(K[k][0],K[k][1]/d,d/2.48)+2*H,most=(k,d)=>Math.max(least(k,d)+.15,Math.min(K[k][2],K[k][3]/d)+2*H);
const dry=k=>k==='bed'||k==='work'||k==='lounge'||k==='gym';

const board=P=>{const sp=[],link=[],err=[];
  const R=(fl,k,x0,x1,z0,z1,o)=>{const r={fl,k,n:NAME[k]||'',x0,x1,z0,z1,g:k==='hall'||k==='land'||k==='stair'?1:0,...o};sp.push(r);return r},D=(a,b,at='mid')=>a&&b&&link.push({a,b,at});
  const near=(a,b)=>Math.abs(a-b)<.02;
  /* общая граница двух помещений */
  const edge=(a,b)=>{if(a.fl!==b.fl)return null;for(const[p,q]of[[a,b],[b,a]]){if(near(p.x1,q.x0)){const lo=Math.max(p.z0,q.z0),hi=Math.min(p.z1,q.z1);if(hi-lo>.05)return{ax:1,c:p.x1,lo,hi}}if(near(p.z1,q.z0)){const lo=Math.max(p.x0,q.x0),hi=Math.min(p.x1,q.x1);if(hi-lo>.05)return{ax:0,c:p.z1,lo,hi}}}return null};
  const done=()=>{const W=[],rail=[],gaps=[],n=sp.length;
    const add=(L,fl,e)=>{const w=L.find(w=>w.fl===fl&&w.ax===e.ax&&near(w.c,e.c)&&e.lo<=w.b+.02&&e.hi>=w.a-.02);if(w){w.a=Math.min(w.a,e.lo);w.b=Math.max(w.b,e.hi)}else L.push({fl,ax:e.ax,c:e.c,a:e.lo,b:e.hi,doors:[]})};
    for(const r of sp)r.pad=[0,0,0,0];/* x0 x1 z0 z1: где перегородка, комната меньше на полстены */
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=sp[i],b=sp[j],e=edge(a,b);if(!e)continue;const open=a.g&&a.g===b.g&&a.shut!==b&&b.shut!==a,rl=(a.k==='void'&&b.g===1)||(b.k==='void'&&a.g===1);
      if(open){gaps.push({fl:a.fl,ax:e.ax,c:e.c,a:e.lo,b:e.hi});continue}(rl?rail:0)?add(rail,a.fl,e):add(W,a.fl,e);
      for(const[r,q]of[[a,b],[b,a]]){const s=e.ax?(near(r.x1,e.c)?1:0):(near(r.z1,e.c)?3:2);r.pad[s]=H}}
    /* соединить куски одной стены, пока есть что соединять */
    for(const L of[W,rail])for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.fl===b.fl&&a.ax===b.ax&&near(a.c,b.c)&&a.a<=b.b+.02&&a.b>=b.a-.02){a.a=Math.min(a.a,b.a);a.b=Math.max(a.b,b.b);L.splice(j,1);i=-1;break}}
    /* двери */
    for(const{a,b,at}of link){const e=edge(a,b);if(!e||e.hi-e.lo<1.12){err.push(`${a.n||a.k} ↔ ${b.n||b.k} (${a.fl}): нет места для двери ${e?(e.hi-e.lo).toFixed(2):''}`);continue}const m=.42+H+.1,d=typeof at==='number'?mm(at,e.lo+m,e.hi-m):at==='lo'?e.lo+m:at==='hi'?e.hi-m:(e.lo+e.hi)/2,w=W.find(w=>w.fl===a.fl&&w.ax===e.ax&&near(w.c,e.c)&&d>w.a&&d<w.b);if(w)w.doors.push(d);else err.push('дверь без стены '+a.n)}
    /* концы: стена вдоль z держит углы, стена вдоль x упирается в неё */
    const X=W.filter(w=>w.ax),Y=W.filter(w=>!w.ax),out=[];
    const cz=new Map(X.map(w=>[w,[w.a,w.b]]));for(const w of X)for(const i of[0,1]){const e=i?w.b:w.a,y=Y.find(y=>y.fl===w.fl&&near(y.c,e)&&w.c>y.a-.02&&w.c<y.b+.02);if(!y)continue;const thru=w.c>y.a+.05&&w.c<y.b-.05;cz.get(w)[i]=e+(i?1:-1)*(thru?-H:H)}
    for(const y of Y){let iv=[[y.a,y.b]];for(const w of X){const[a,b]=cz.get(w);if(w.fl===y.fl&&y.c>a+.02&&y.c<b-.02)iv=iv.flatMap(([p,q])=>[[p,Math.min(q,w.c-H)],[Math.max(p,w.c+H),q]].filter(t=>t[1]-t[0]>.03))}for(const[a,b]of iv)out.push({fl:y.fl,ax:0,c:y.c,a,b,doors:y.doors.filter(d=>d>a&&d<b)})}
    for(const w of X){const[a,b]=cz.get(w);out.push({fl:w.fl,ax:1,c:w.c,a,b,doors:w.doors})}
    for(const r of sp){r.X0=r.x0+r.pad[0];r.X1=r.x1-r.pad[1];r.Z0=r.z0+r.pad[2];r.Z1=r.z1-r.pad[3]}
    /* самая большая спальня, где хватает места, — хозяйская */
    const beds=sp.filter(r=>r.k==='bed'),big=(P.floors>1?beds.filter(r=>r.fl):beds).map(r=>[r,(r.X1-r.X0)*(r.Z1-r.Z0)]).sort((a,b)=>b[1]-a[1])[0];if(big&&big[1]>=14)big[0].n='Хозяйская спальня';
    /* две рабочие комнаты на одном этаже называются по-разному */for(let f=0;f<P.floors;f++)sp.filter(r=>r.k==='work'&&r.fl===f).sort((a,b)=>(b.X1-b.X0)*(b.Z1-b.Z0)-(a.X1-a.X0)*(a.Z1-a.Z0)).forEach((r,i)=>{if(i)r.n=i%2?'Библиотека':'Мастерская'});
    P.inner=out;P.rail=rail;P.gaps=gaps;const at=k=>sp.filter(r=>r.k===k).map(r=>({fl:r.fl,x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,/* в чистоте, между стенами */in:{x0:r.X0,x1:r.X1,z0:r.Z0,z1:r.Z1}}));P.void=at('void');P.wells=at('stair');P.err=err;
    P.rooms=sp.filter(r=>r.k!=='void'&&r.k!=='stair').map(r=>({fl:r.fl,n:r.n,k:r.k,x0:r.X0,x1:r.X1,z0:r.Z0,z1:r.Z1,s:Math.max(1,Math.round((r.X1-r.X0)*(r.Z1-r.Z0)))}));
    return sp};
  
  /* второй свет занимает место одной спальни */const lost=L=>{if(P.light){const i=L.indexOf('bed');if(i>=0)L.splice(i,1)}L=L.filter(k=>k==='bed'||k==='bath'||!P.light);if(L.length)err.push('не поместилось наверху: '+L.join(' '))};
  return{R,D,sp,link,done,err,lost}};

/* ----- ряд помещений вдоль коридора (d — глубина). Столбец ряда: 1 — одно помещение k; p — k у коридора и рядом проход к b у окна; s — в b попадают через k; q — в b попадают из соседней спальни ----- */
const PASS=1.35,sizes=new Map,size=(c,d)=>{const id=c.t+c.k+c.b+Math.round(d*50);let r=sizes.get(id);if(r)return r;const e=d-H;
  if(c.t==='1')r=e<K[c.k][0]-.02?{lo:99,hi:99,s:0}:{lo:least(c.k,e),hi:most(c.k,e),s:0};
  else{const big=dry(c.b),s=c.t==='p'?(big?Math.min(mm(d*.42,1.75,2.6),e-K[c.b][0]):d/2):d>6.1?d/2:mm(d*.42,1.75,2.5),f=s-2*H,g=e-s,x=c.t==='p'?PASS:0;if(s<1.7||g<K[c.b][0])r={lo:99,hi:99,s};else{const lo=Math.max(x+least(c.k,f),least(c.b,g));r={lo,hi:Math.max(lo,Math.min(x+most(c.k,f)+(x?.6:0),most(c.b,g))),s}}}
  sizes.set(id,r);return r};
/* насколько комната больше разумной при ширине w */
const extra=(c,d,w)=>{const s=size(c,d).s,o=(k,x,z)=>Math.max(0,(x-2*H)*z-K[k][3])*(dry(k)?.4:1)+Math.max(0,Math.max((x-2*H)/z,z/(x-2*H))-2.4)*40;return c.t==='1'?o(c.k,w,d-H):o(c.k,w-(c.t==='p'?PASS:0),s-2*H)+o(c.b,w,d-H-s)};
/* ширины столбцов: сначала всем наименьшие, остаток растёт поровну, жилым втрое быстрее */
const fit=(L,cols,d)=>{let rest=L;for(const c of cols){const z=size(c,d);c.lo=z.lo;c.hi=z.hi;c.s=z.s;c.w=c.lo;rest-=c.lo}const g=c=>dry(c.k)||dry(c.b)?3:1;
  for(let n=0;n<9&&rest>.001;n++){const A=cols.filter(c=>c.w<c.hi-.001);if(!A.length)break;const G=A.reduce((a,c)=>a+g(c),0),q=rest;for(const c of A){const t=Math.min(c.hi-c.w,q*g(c)/G);c.w+=t;rest-=t}}
  if(rest>.001){const A=cols.filter(c=>g(c)>1),B=A.length?A:cols;for(const c of B)c.w+=rest/B.length}return rest>-.02};
const MISS={bed:90,bath:120,boil:300,wash:25,work:25,ward:20,store:18,lounge:22,gym:22};
/* расставить очередь q по рядам: несколько десятков попыток с разным порядком, побеждает та, где всё поместилось и нет слишком больших комнат. more — чем занять лишнее место. Возвращает то, что не поместилось */
const assign=(P,bands,q,more=[],twice)=>{let best=null;const R=(s=>()=>(s=s*16807%2147483647)/2147483647)(Math.round(P.area*7+bands.length*131+q.length*17)+1);
  for(const f of bands){f.L=f.b-f.a;f.d=Math.abs(f.o-f.i)}
  for(let n=0;n<140;n++){const N=n?1.6:0,C=bands.map(()=>[]),used=bands.map(()=>0),left=[];
    const place=(k,only)=>{let b=null;const mates=j=>C[j].filter(c=>c.k==='bed'||c.b==='bed').length-C[j].filter(c=>c.t==='q').length;
      bands.forEach((f,j)=>{if(only!==undefined&&only!==j||f.no&&f.no(k))return;const free=f.L-used[j],pr=(f.pref&&f.pref[k]||0)+R()*N,go=(c,i)=>{const z=size(c,f.d),was=i===undefined?0:size(C[j][i],f.d).lo,D=z.lo-was;if(D>free+.01)return;const v=D+extra(c,f.d,z.lo)*.35+pr;if(!b||v<b.v)b={v,j,i,c}};
        go({t:'1',k});C[j].forEach((c,i)=>{if(c.t!=='1')return;const m=c.k;if(!dry(k)&&dry(m))go({t:'p',k,b:m},i);else if(dry(k)&&!dry(m))go({t:'p',k:m,b:k},i);else if(!dry(k)){if(k==='wash'&&m==='boil'||k==='boil'&&m==='wash')go({t:'s',k:'wash',b:'boil'},i);else{if((k==='bath'||m==='bath')&&(k==='ward'||m==='ward'||k===m)&&mates(j)>0)go({t:'q',k:'bath',b:k===m?'bath':'ward'},i);go(m==='boil'||m==='store'?{t:'p',k:m,b:k}:{t:'p',k,b:m},i)}}})});
      if(!b)return false;const f=bands[b.j];used[b.j]+=size(b.c,f.d).lo-(b.i===undefined?0:size(C[b.j][b.i],f.d).lo);if(b.i===undefined)C[b.j].push(b.c);else C[b.j][b.i]=b.c;return true};
    const W=q.map((k,i)=>({k,v:-MISS[k]*(k==='boil'?1:.02)+i*.4+R()*N*2})).sort((a,b)=>a.v-b.v);for(const{k}of W)if(!place(k))left.push(k);
    /* лишнее место */const plus=[];bands.forEach((f,j)=>{for(let g=0;g<4;g++){if(C[j].length&&C[j].reduce((a,c)=>a+size(c,f.d).hi,0)>=f.L-.5)break;const L=more.filter(k=>!q.includes(k)&&!plus.includes(k)&&!(f.no&&f.no(k)));if(f.front)L.push(...(twice||['work']));let ok=false;for(const k of L){const H0=C[j].reduce((a,c)=>a+size(c,f.d).hi,0);if(place(k,j)){plus.push(k);ok=true;if(C[j].reduce((a,c)=>a+size(c,f.d).hi,0)<=H0+.05)continue;break}}if(!ok)break}});
    let v=left.reduce((a,k)=>a+MISS[k],0);C.forEach((L,j)=>{const f=bands[j];if(!L.length){v+=400;return}const T=L.map(c=>({...c}));if(!fit(f.L,T,f.d))v+=500;for(const c of T){v+=extra(c,f.d,c.w)*.5;for(const k of[c.k,c.b])if(k&&f.pref&&f.pref[k])v+=f.pref[k]}});v+=plus.length*.3;
    if(!best||v<best.v-.01)best={v,C,left,plus};if(best.v<2.5||n>60&&best.v<6)break}
  bands.forEach((f,j)=>f.cols=best.C[j]);return best.left};
/* порядок в ряду: у лестницы и холла служебные, дальше спальни; вторая ванная или гардеробная стоит рядом со своей спальней */
const RANK={store:0,bath:1,wash:2,boil:3,ward:4,work:5,lounge:6,gym:6,bed:7};
const order=(cols,near)=>{const bed=c=>c.k==='bed'||c.b==='bed',w=cols.filter(c=>c.t==='q'),L=cols.filter(c=>c.t!=='q').sort((a,b)=>RANK[a.b&&dry(a.b)?a.b:a.k]-RANK[b.b&&dry(b.b)?b.b:b.k]),own=new Set;for(const c of w){const i=L.findIndex(q=>bed(q)&&!own.has(q));if(i<0){L.push(c);continue}own.add(L[i]);L.splice(i,0,c)}
  if(near==='hi')L.reverse();for(const c of w)c.to=near==='hi'?-1:1;return L};
/* построить ряд: комнаты и двери */
const row=(B,fl,f)=>{const cols=order(f.cols,f.n),{a:xa,b:xb,i:zi,o:zo,h:hall}=f,up=zo>zi?1:-1;if(!cols.length)return;fit(f.L,cols,f.d);const z=(a,b)=>[Math.min(a,b),Math.max(a,b)],mid=(xa+xb)/2;let x=xa;
  const out=cols.map((c,i)=>{const x0=x,x1=i===cols.length-1?xb:x+c.w,zs=zi+up*c.s;x=x1;if(c.t==='1')return{c,a:B.R(fl,c.k,x0,x1,...z(zi,zo))};const r={c,b:B.R(fl,c.b,x0,x1,...z(zs,zo))};
    if(c.t==='p'){const l=f.n==='hi'?x1-PASS:x0+PASS;if(f.n==='hi'){r.p=B.R(fl,hall.k,l,x1,...z(zi,zs),{n:''});r.a=B.R(fl,c.k,x0,l,...z(zi,zs))}else{r.p=B.R(fl,hall.k,x0,l,...z(zi,zs),{n:''});r.a=B.R(fl,c.k,l,x1,...z(zi,zs))}}else r.a=B.R(fl,c.k,x0,x1,...z(zi,zs));return r});
  out.forEach((q,i)=>{const c=q.c,s=(q.a.x0+q.a.x1)/2<mid?'hi':'lo';B.D(q.a,hall,c.t==='p'?'mid':s);if(c.t==='p')B.D(q.b,q.p,'mid');if(c.t==='s')B.D(q.b,q.a,'mid');if(c.t==='q'){const o=out[i+c.to];B.D(q.b,o&&(o.c.b==='bed'?o.b:o.a),'mid')}})};

/* сколько спален и санузлов на каждом верхнем этаже; rest — чему не хватило места внизу */
const share=(P,B,rest)=>{const n=NEED(P),m=P.floors-1,have=k=>B.sp.filter(r=>r.k===k).length,beds=n.bed-have('bed'),bath=n.bath-have('bath'),part=(v,i)=>Math.floor(v/m)+(i<v%m?1:0);return Array.from({length:m},(_,i)=>[...Array(Math.max(0,part(beds,i))).fill('bed'),...Array(Math.max(1,part(bath,i))).fill('bath'),...rest.filter((_,j)=>j%m===i)])};

const ALL=['lounge','work','ward','store','wash'],SERV={bath:1.2,wash:1.5,boil:1.5,ward:7,store:7};/* служебные комнаты на фасаде нежелательны: будет глухая стена */
const more=(B,fl)=>[...ALL.filter(k=>!B.sp.some(r=>(r.fl===fl||k==='wash')&&r.k===k)),'bath'];

/* ----- прямоугольный дом и дом со сдвигом: коридор посередине, справа кухня-гостиная ----- */
function mid(P,B){const Z0=-P.W/2+T,Z1=P.W/2-T,Wi=Z1-Z0,I=P.fp.map(q=>[q.x0+T,q.x1-T]),[X0,X1]=I[0],Li=X1-X0,n=NEED(P),flat=Wi<7.65,shift=P.shape==='shift',{R,D}=B;
  const cw=mm(.9+Wi*.055,1.4,1.7),bb=flat?2.3+H:mm((Wi-cw)*.46,SZ+H,5.6),c0=Z0+bb,c1=c0+cw,df=Z1-c1,sw=flat?SZ+1.1+H:ST;
  const big=n.x.includes('lounge')&&bb>3.6,ld=big?Wi-bb-H:Wi,k0=Math.max(24.5/ld+H,3.75),hw=mm(Li*.17,2.4,3.4),svc=least('bath',bb-H)+least('boil',bb-H);
  /* кладовая рядом с кухней, если на это хватает длины */
  const stw=n.x.includes('store')&&Li-k0-sw-svc-least('store',bb-H)>.6?least('store',bb-H):0,need=Math.max(sw+stw+svc,hw+least('bed',df-H)),kw=mm(Math.min(Math.max(k0,Li*.36),8.4),k0,Math.max(k0,Li-need-.05));
  const xk=X1-kw,s1=xk-stw,s0=s1-sw,h0=Math.max(xk-hw,X0+least('bed',df-H)),ground=[];
  /* дверь в гостиную посередине прихожей, чтобы от входа была видна комната; в узкой гостиной ближе к фасаду, иначе не встаёт диван */
  const L=R(0,'live',xk,X1,big?c0:Z0,Z1),cor=R(0,'hall',X0,xk,c0,c1,{n:'Холл'}),ent=R(0,'hall',h0,xk,c1,Z1);D(L,ent,kw>5.1?'mid':'hi');
  if(big)D(R(0,'lounge',xk,X1,Z0,c0),L,'mid');if(stw){const k=R(0,'store',s1,xk,Z0,c0);if(big)D(k,cor,'mid');else D(k,L,'lo')}
  const stairs=fl=>{const k=fl?'land':'hall';if(flat){R(fl,'stair',s0+1.1,s1,Z0,Z0+2.3);R(fl,k,s0,s0+1.1,Z0,c0,{n:''});if(bb>2.32)R(fl,k,s0+1.1,s1,Z0+2.3,c0,{n:''})}else{R(fl,'stair',s0,s1,Z0,Z0+SZ);if(bb>SZ+.02)R(fl,k,s0,s1,Z0+SZ,c0,{n:''})}};stairs(0);
  P.stair=flat?{x0:s0+1.1,x1:s1-H,z0:Z0,z1:Z0+2.3,ax:'x',s:1}:{x0:s0+H,x1:s1-H,z0:Z0,z1:Z0+SZ,ax:'z',s:-1};
  const F0=[{a:X0,b:s0,i:c0,o:Z0,h:cor,n:'hi',pref:{bed:3}},{a:X0,b:h0,i:c1,o:Z1,h:cor,n:'hi',front:1,pref:{...SERV,bed:-1}}],must=['bed','bath','boil'],opt=n.x.filter(k=>!(k==='lounge'&&big||k==='store'&&stw));
  let rest=assign(P,F0,[...must,...opt],more(B,0));for(const f of F0)row(B,0,f);for(const k of rest)if(must.includes(k))B.err.push('не поместилось внизу: '+k);
  const Q=share(P,B,rest.filter(k=>!must.includes(k)));let left=[];
  for(let fl=1;fl<P.floors;fl++){const[U0,U1]=I[fl],q=[...Q[fl-1],...left],land=R(fl,'land',U0,U1,c0,c1);stairs(fl);const v=P.light&&fl===1,v1=shift?U1-Math.max(3.1,10.15/(df-H)+H+.02):U1;if(v)P.v1=v1;if(v)R(fl,'void',xk,v1,c1,Z1,{g:0});
    const F=[[U0,s0,'hi'],[s1,U1,'lo']].filter(a=>a[1]-a[0]>1.3).map(([a,b,n])=>({a,b,n,i:c0,o:Z0,h:land,pref:{bed:.8}}));for(const[a,b]of v?[[U0,xk],[v1,U1]]:[[U0,U1]])if(b-a>1.3)F.push({a,b,i:c1,o:Z1,h:land,front:1,n:(a+b)/2>(s0+s1)/2?'lo':'hi',pref:{...SERV,bed:-1}});
    left=assign(P,F,q,more(B,fl));for(const f of F)row(B,fl,f)}
  B.lost(left);
  P.live=L;P.xd=(h0+xk)/2;P.door={side:'front',x:P.xd};P.up=[s0,s1];P.cor=[c0,c1]}

/* ----- дом буквой Г и П: галерея вдоль двора, комнаты смотрят назад и в крылья, справа кухня-гостиная во всю глубину ----- */
function gallery(P,B){const X0=-P.L/2+T,X1=P.L/2-T,Z0=-P.W/2+T,Z1=P.W/2-P.C-T,Zf=P.W/2-T,uu=P.shape==='uu',Bi=P.B-2*T,one=P.floors<2,n=NEED(P),{R,D}=B;
  const Wi=Z1-Z0,cw=Wi>8?1.6:1.4,gz=Z1-cw,d=gz-Z0,Li=X1-X0,wl=X0+Bi,wr=X1-Bi,st=one?0:ST,k0=Math.max(3.75,24.5/Wi+H),Zw=Z1+H;/* Zw — ось перегородки крыла: она продолжает наружную стену, поэтому галерея ровная */
  /* двор: где на фасаде основной части есть место для входа и для стеклянной двери гостиной */const ya=wl+T;let xk,xr=X1;
  if(uu){const tight=P.yard<6;xk=X0+st+mm(Li*(one?.34:.26),Math.max(3.6,tight?0:ya+1.9-X0-st),Li);const rest=X1-xk;if(rest>10)xr=xk+Math.min(8.6,Math.max(k0,rest*(one?.42:.5)))}else xk=X1-Math.max(k0,Math.min(Li*(one?.3:.36),8.6,Li-st-3.7));
  const s1=xk,s0=s1-st,wing=uu?P.yard<6:xk<ya+1.85,small=uu&&xr>=X1,L=R(0,'live',xk,xr,Z0,small?Zw:Z1),g=R(0,'hall',X0,xk,gz,Zw);D(L,g,'mid');P.live=L;P.up=[s0,s1];P.cor=[gz,Z1];
  const hole=fl=>{R(fl,'stair',s0,s1,Z0,Z0+SZ);if(d>SZ+.02)R(fl,fl?'land':'hall',s0,s1,Z0+SZ,gz,{n:''})};if(!one){hole(0);P.stair={x0:s0+H,x1:s1-H,z0:Z0,z1:Z0+SZ,ax:'z',s:-1}}
  /* первый этаж: крыло, задний ряд, правая часть и правое крыло */const F0=[],WG={front:1,pref:{...SERV,bed:-1}};
  if(wing){const h=uu?1.56:1.9;R(0,'hall',wl-h,wl,Zw,Zf,{n:''});P.door={side:'wf',x:wl-h/2};P.xd=wl-h/2;F0.push({a:X0,b:wl-h,i:Zw,o:Zf,h:g,n:'hi',...WG})}else{P.xd=Math.min(ya+1.15,xk-.85);P.door={side:'front',x:P.xd};F0.push({a:X0,b:wl,i:Zw,o:Zf,h:g,n:'hi',...WG})}
  F0.push({a:X0,b:s0,i:gz,o:Z0,h:g,n:'hi',pref:{lounge:1.5,gym:1.5}});
  if(small){const k=wing?'bed':n.x.includes('lounge')||P.area>=330?'lounge':'work';D(R(0,k,wr,X1,Zw,Zf),L,'mid')}
  else if(uu){const h=R(0,'hall',xr,X1,gz,Zw,{n:'Холл'});D(h,L,'mid');F0.push({a:xr,b:X1,i:gz,o:Z0,h,n:'lo',pref:one?{}:{bed:2,bath:1,boil:2}},{a:wr,b:X1,i:Zw,o:Zf,h,n:'lo',...WG})}
  const must=one?[...Array(n.bed).fill('bed'),...Array(n.bath).fill('bath'),'boil']:['bed','bath','boil'],rest=assign(P,F0,[...must.filter((k,i)=>k!=='bed'||one||!B.sp.some(r=>r.k==='bed')),...n.x.filter(k=>!B.sp.some(r=>r.k===k))],more(B,0));for(const f of F0)row(B,0,f);
  /* в самом тесном доме вместо спальни внизу кабинет */for(const k of rest)if(one||must.includes(k)&&!(k==='bed'&&P.area/P.floors<98))B.err.push('не поместилось внизу: '+k);
  const Q=share(P,B,rest.filter(k=>!must.includes(k)));let left=[];
  for(let fl=1;fl<P.floors;fl++){const q=[...Q[fl-1],...left],v=P.light&&fl===1,F=[];let g;hole(fl);
    if(!v){g=R(fl,'land',X0,X1,gz,Zw);F.push({a:s1,b:X1,i:gz,o:Z0,h:g,n:'lo'});if(uu)F.push({a:wr,b:X1,i:Zw,o:Zf,h:g,n:'lo',...WG})}
    else{/* справа от лестницы: комнаты назад, мостик и второй свет вдоль двора */g=R(fl,'land',X0,s1,gz,Zw);const c0=Z0+mm(Wi*.42,SZ+.02,5),c1=c0+1.35,x1=uu?Math.min(wr,xr):X1,h=R(fl,'land',s1,X1,c0,c1,{n:''});F.push({a:s1,b:X1,i:c0,o:Z0,h,n:'lo'});R(fl,'void',s1,x1,c1,Z1,{g:0});
      if(uu)F.push({a:wr,b:X1,i:Zw,o:Zf,h:R(fl,'land',x1,X1,c1,Zw,{n:''}),n:'lo',...WG})}
    F.push({a:X0,b:wl,i:Zw,o:Zf,h:g,n:'hi',...WG},{a:X0,b:s0,i:gz,o:Z0,h:g,n:'hi'});left=assign(P,F,q,more(B,fl));for(const f of F)row(B,fl,f)}
  B.lost(left)}

/* ----- узкий трёхэтажный дом: холл с лестницей поперёк, по сторонам от него по две комнаты ----- */
function stack(P,B){const X0=-P.L/2+T,X1=P.L/2-T,Z0=-P.W/2+T,Z1=P.W/2-T,Wi=Z1-Z0,Li=X1-X0,{R,D}=B,zs=Z0+SZ,zb=Z0+4.46;
  const wr=Math.max(24.5/Wi+H,3.75),wl=Li-ST-wr,h0=X0+wl,h1=h0+ST,L=R(0,'live',h1,X1,Z0,Z1),ent=R(0,'hall',h0,h1,zs,Z1);D(L,ent,'mid');R(0,'stair',h0,h1,Z0,zs);P.stair={x0:h0+H,x1:h1-H,z0:Z0,z1:zs,ax:'z',s:-1};
  /* слева на каждом этаже: комната на фасад, за ней проход к маленькому помещению и санузлу */
  const bw=Math.max(10.15/(wl-H)+H,2.84),zq=Z1-bw,zp=zq-1.12,xb=X0+Math.max(1.62,Math.min((zq-Z0)/2.48+H,wl-1.72)),west=(fl,big,little,g)=>{D(R(fl,big,X0,h0,zq,Z1),g,'mid');const p=R(fl,fl?'land':'hall',xb,h0,zp,zq,{n:''});D(R(fl,little,X0,xb,Z0,zq),p,'hi');D(R(fl,'bath',xb,h0,Z0,zp),p,'mid')};west(0,'bed','boil',ent);
  const need=NEED(P),q=[...Array(need.bed-1).fill('bed'),...need.x],zr=Math.max(zb,Z1-Math.max(2.84,10.15/(wr-H)+H)),get=(fl,...a)=>{for(const k of a){const i=q.indexOf(k);if(i>=0){q.splice(i,1);return k}}return a.find(k=>k!=='bed'&&!B.sp.some(r=>r.fl===fl&&r.k===k))||'work'};
  for(let fl=1;fl<P.floors;fl++){const v=P.light&&fl===1,g=R(fl,'land',h0,h1,zs,Z1);R(fl,'stair',h0,h1,Z0,zs);D(R(fl,get(fl,'bed','work','lounge'),h1,X1,Z0,v?zb:zr),g,'hi');if(v)R(fl,'void',h1,X1,zb,Z1,{g:0});else D(R(fl,Z1-zr>=2.82?get(fl,'bed','work'):get(fl,'work'),h1,X1,zr,Z1),g,'lo');west(fl,get(fl,'bed','work'),get(fl,'wash','ward','store'),g)}
  B.lost(q);
  P.live=L;P.xd=(h0+h1)/2;P.door={side:'front',x:P.xd};P.up=[h0,h1];P.cor=[zs,Z1]}

/* ----- самый маленький трёхэтажный дом (этаж до 72 м²): лестница в углу, проход вдоль дома, справа две комнаты друг за другом ----- */
function corner(P,B){const X0=-P.L/2+T,X1=P.L/2-T,Z0=-P.W/2+T,Z1=P.W/2-T,{R,D}=B,s1=X0+ST,p1=s1+1.6,zs=Z0+SZ,zb=zs+1.1,zm=(Z0+Z1)/2,F=P.floors;P.stair={x0:X0,x1:s1-H,z0:Z0,z1:zs,ax:'z',s:-1};
  for(let fl=0;fl<F;fl++){const k=fl?'land':'hall';R(fl,'stair',X0,s1,Z0,zs);R(fl,k,X0,s1,zs,zb,{n:''});const ze=fl?Math.min(Z0+2.35,zm-1.16):Z0+2.35,g=R(fl,k,s1,p1,ze,Z1);D(R(fl,'bath',X0,s1,zb,Z1),g,'lo');D(R(fl,fl?'store':'boil',s1,p1,Z0,ze),g,'mid');
    if(!fl){const L=R(0,'live',p1,X1,Z0,Z1);D(L,g,'mid');P.live=L;P.cor=[ze,Z1]}else{D(R(fl,'bed',p1,X1,Z0,zm),g,'lo');if(P.light&&fl===1)R(fl,'void',p1,X1,zm,Z1,{g:0});else D(R(fl,'bed',p1,X1,zm,Z1),g,'mid')}}
  P.xd=(s1+p1)/2;P.door={side:'front',x:P.xd};P.up=[X0,s1]}

/* ----- самый узкий дом со сдвигом: проход вдоль лестницы ----- */
function side(P,B){const[[X0,X1],[U0,U1]]=P.fp.map(q=>[q.x0+T,q.x1-T]),Z0=-P.W/2+T,Z1=P.W/2-T,Wi=Z1-Z0,{R,D}=B,zs=Z0+SZ,zb=Z0+4.46,kw=24.5/Wi+H,xk=X1-kw,s0=xk-ST,p0=s0-1.3;
  const L=R(0,'live',xk,X1,Z0,Z1),ent=R(0,'hall',s0,xk,zs,Z1),pas=R(0,'hall',p0,s0,Z0,Z1,{n:'Холл'});D(L,ent,'mid');R(0,'stair',s0,xk,Z0,zs,{shut:pas});P.stair={x0:s0+H,x1:xk-H,z0:Z0,z1:zs,ax:'z',s:-1};
  const w=p0-X0,m=Z1-Math.max(2.92,10.2/(w-H)+H),xb=X0+Math.max(1.62,Math.min((m-Z0)/2.48+H,w-1.72));D(R(0,'bed',X0,p0,m,Z1),pas,'mid');const pp=R(0,'hall',xb,p0,m-1.12,m,{n:''});D(R(0,'boil',X0,xb,Z0,m),pp,'hi');D(R(0,'bath',xb,p0,Z0,m-1.12),pp,'mid');
  const g=R(1,'land',s0,xk,zs,Z1);R(1,'stair',s0,xk,Z0,zs);D(R(1,s0-U0>2.95?'bed':'work',U0,s0,Z0,zb),g,'hi');D(R(1,'bath',U0,s0,zb,Z1),g,'mid');const xm=U1-3;P.v1=xm;
  const own=h=>{const z=P.area<200?Z0:Z0+1.85,b=R(1,'bed',xm,U1,z,Z1);D(b,h,'mid');if(z>Z0)D(R(1,'bath',xm,U1,Z0,z),b,'mid')};
  if(P.light){const c0=zs+.4,c1=c0+1.3,h=R(1,'land',xk,xm,c0,c1,{n:''});R(1,'void',xk,xm,c1,Z1,{g:0});D(R(1,'bed',xk,xm,Z0,c0),h,'mid');own(h)}
  else{const h=R(1,'land',xk,xm,Z1-1.35,Z1,{n:''});D(R(1,'bed',xk,xm,Z0,Z1-1.35),h,'mid');own(h)}
  P.live=L;P.xd=(s0+xk)/2;P.door={side:'front',x:P.xd};P.up=[s0,xk];P.cor=[zs,Z1]}

/* ----- окна: у каждой жилой комнаты есть окно, у гостиной самые большие. Окна верхних этажей встают над нижними, если комната это позволяет ----- */
function glaze(P,B){const op=[],pano=P.win==='pano',SS=SIDES(P),near=(a,b)=>Math.abs(a-b)<.03,q3=v=>Math.round(v/.05)*.05;
  const add=(side,fl,x,w,type,o={})=>{const full=pano||type!=='win';op.push({side,fl,u:x-SS[fl][side].c,w,sill:o.small?5:full?0:3,n:o.small?4:type==='door'?9:o.tall&&!fl?12:full?10:6,type,tall:!!o.tall})};
  /* открытые наружу стены помещения: сторона дома и отрезок в чистоте */
  const faces=r=>Object.entries(SS[r.fl]).flatMap(([k,s])=>{const lo=s.ax?r.Z0:r.X0,hi=s.ax?r.Z1:r.X1,e=[r.Z0,r.X0,r.Z1,r.X1][s.w];if(!near(e,s.p-s.n*T))return[];const a=Math.max(lo+.12,s.c-s.len/2+(s.a>0?T:-T)),b=Math.min(hi-.12,s.c+s.len/2-(s.b>0?T:-T));return b-a>.9?[{k,s,a:Math.max(a,s.c-s.len/2+.45),b:Math.min(b,s.c+s.len/2-.45)}]:[]}).filter(f=>f.b-f.a>.9);
  /* гараж стоит слева: окна первого этажа туда не ставим, даже пока гаража нет */const blind=(r,f)=>!r.fl&&f.k==='left'&&f.b>P.W/2-6.6;
  /* n одинаковых окон поровну; если под ними уже есть окна, встаём над ними */
  const line=(fl,f,w,n,type='win',o)=>{const len=f.b-f.a,g=(len-n*w)/(n+1);for(let i=0;i<n;i++){let x=q3(f.a+g+(w+g)*i+w/2);if(fl&&n===1){const c=op.filter(p=>p.side===f.k&&p.fl===fl-1&&p.type!=='door').map(p=>p.u+SS[fl-1][f.k].c).filter(c=>c-w/2>f.a+.12&&c+w/2<f.b-.12&&Math.abs(c-x)<1.1).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0];if(c!==undefined)x=c}add(f.k,fl,x,w,type,o)}};
  const size=(l,big)=>{const W=big?(pano?[3,2.4,1.8,1.2]:[2.4,1.8,1.2]):pano?[2.4,1.8,1.2]:[1.8,1.2];return W.find(w=>l>=w+.7)||.9};
  for(const r of B.sp){if(r.k==='stair'||r.k==='void'||r.k==='store'||r.k==='ward')continue;const F=faces(r).filter(f=>!blind(r,f)||faces(r).length<2);if(!F.length)continue;
    if(r.k==='live'){const f=F.filter(f=>f.k==='front').sort((a,b)=>b.b-b.a-a.b+a.a)[0]||F[0];if(P.light&&P.v1!==undefined)f.b=Math.min(f.b,P.v1-.3);const l=f.b-f.a,sw=l>=5.6?4.2:l>=3.7?3:2.4,sh=P.shape==='shift';
      /* раздвижная дверь на террасу, рядом ещё окна */const rest=l-sw,ew=pano?2.4:1.8,m=Math.max(0,Math.floor((rest-.5)/(ew+.55))),tw=sw+m*(ew+.5),x0=(sh?Math.max(f.a+.03,f.b-.5-tw):(f.a+f.b-tw)/2),xs=q3(x0+sw/2+(sh?m*(ew+.5):0));P.slot={x0:xs-sw/2,x1:xs+sw/2};P.side=f.k;add(f.k,0,xs,sw,'slide',{tall:P.light});P.pane=[[xs-sw/2,xs+sw/2]];
      for(let i=0;i<m;i++){const x=q3(sh?xs-sw/2-.5-ew/2-i*(ew+.5):xs+sw/2+.5+ew/2+i*(ew+.5));add(f.k,0,x,ew,'win',{tall:P.light});P.pane.push([x-ew/2,x+ew/2])}
      for(const e of F)if(e!==f){const L=e.b-e.a,n=Math.max(1,Math.floor(L/4)),w=size(L/n,e.k==='right');line(0,e,w,n)}continue}
    if(r.k==='bath'||r.k==='wash'||r.k==='boil'){const f=F.sort((a,b)=>(a.k==='front')-(b.k==='front')||b.b-b.a-a.b+a.a)[0];line(r.fl,f,f.b-f.a>=1.6?.9:.6,1,'win',{small:1});continue}
    if(r.k==='hall'||r.k==='land'){for(const f of F){let G=[f];const dr=P.door;if(!r.fl&&dr.side===f.k&&dr.x>f.a&&dr.x<f.b){add(f.k,0,dr.x,1.2,'door');G=[{...f,b:dr.x-.95},{...f,a:dr.x+.95}].filter(g=>g.b-g.a>1.5)}
        for(const g of G){const L=g.b-g.a,w=L>2.6?(pano?2.4:1.8):L>1.5?1.2:.9;line(r.fl,g,w,Math.max(1,Math.floor(L/(w+1.1))))}}continue}
    F.sort((a,b)=>(b.b-b.a)*(b.s.w===2?3:1)-(a.b-a.a)*(a.s.w===2?3:1));F.forEach((f,i)=>{const L=f.b-f.a,n=Math.max(1,Math.floor(L/(r.k==='bed'?4.9:3.6)));if(i&&(L<3||r.k==='bed'&&i>1))return;line(r.fl,f,i?Math.min(1.8,size(L/n)):size(L/n),n)})}
  /* второй свет: над окнами гостиной такие же на втором этаже */
  if(P.light)for(const v of P.void)for(const[a,b]of P.pane){const s=SS[1][P.side];if(!s)continue;op.push({side:P.side,fl:1,u:(a+b)/2-s.c,w:b-a,sill:0,n:10,type:'win',tall:true})}
  P.op=op}

export function layout2(P){const B=board(P),Wi=(P.B?P.D:P.W)-2*T;if(P.B)gallery(P,B);else if(P.shape==='shift')slim(P)?side(P,B):mid(P,B);else P.floors>2&&Wi<7.15?corner(P,B):Wi<7.65?stack(P,B):mid(P,B);B.done();glaze(P,B);return P}
