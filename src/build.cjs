/* Сборка сайта. Все пути относительные: src/ — исходники, ../.build — результат.
   node build.cjs           собрать в .build
   публикация: пуш src/ в main, сайт собирает и выкладывает GitHub Actions (.github/workflows/pages.yml); --deploy отключён
   Нужно: npm i (html-minifier-terser) и Playwright с Chromium (require('playwright')). */
const fs=require('fs'),path=require('path');
const SRC=__dirname,ROOT=path.resolve(SRC,'..'),OUT=path.join(ROOT,'.build');
const SKIP=new Set(['_shared','_fonts','_foto','_seo','_kp','_3d','node_modules','build.cjs','package.json','package-lock.json','img']);
const ONLY=((process.argv.find(a=>a.startsWith('--only='))||'').slice(7)).split(',').filter(Boolean); /* node build.cjs --only=tiles,renovation: быстрая проверка, без --deploy */
if(process.argv.includes('--deploy')){console.error('--deploy отключён: сайт публикует GitHub Actions, достаточно запушить src/ в main');process.exit(1)}
if(ONLY.length&&process.argv.includes('--deploy')){console.error('--only нельзя вместе с --deploy');process.exit(1)}
const PAGES=require('./_seo/gen.cjs').PAGES;
const DEMOS=fs.readdirSync(SRC).filter(d=>!d.startsWith('_')&&!['img','node_modules','sajt',...PAGES].includes(d)&&fs.existsSync(path.join(SRC,d,'index.html'))&&(!ONLY.length||ONLY.includes(d)));
const rd=f=>fs.readFileSync(f,'utf8');

/* admin.css: к каждому селектору префикс :not(#\#) — +1 id к специфичности, чтобы правила демо (nav{…}, button{…}) не перебивали кабинет.
   Запятые внутри :is()/:where()/:not() не делят селектор; @media обрабатываются внутри, @keyframes не трогаем. */
const splitSel=s=>{const r=[];let d=0,c='';for(const ch of s){if(ch==='('||ch==='[')d++;else if(ch===')'||ch===']')d--;if(ch===','&&!d){r.push(c);c=''}else c+=ch}r.push(c);return r.map(x=>x.trim()).filter(Boolean)};
const boostCss=css=>{css=css.replace(/\/\*[\s\S]*?\*\//g,'');let o='',cur='';const st=[];
  for(const ch of css){if(ch==='{'){const sel=cur.trim();cur='';const raw=sel.startsWith('@')||st.some(x=>/^@(-webkit-)?keyframes/.test(x));
      o+=(raw?sel:splitSel(sel).map(x=>/^(html|:root)\b/.test(x)?x:':not(#\\#) '+x).join(','))+'{';st.push(sel)}
    else if(ch==='}'){o+=cur.trim()+'}';cur='';st.pop()}else cur+=ch}
  if(st.length)throw new Error('admin.css: несбалансированные скобки');return (o+cur).replace(/\s*\n\s*/g,' ')};
/* эффекты наведения — только там, где есть мышь: на iPhone кнопка после касания «залипает» в чужом цвете.
   Каждое правило с :hover вне @media(hover:hover) оборачивается в него; остальные селекторы того же правила (:focus-visible и т. п.) остаются как были. */
/* телефон: тень с размытием 40 px и больше становится вдвое компактнее (@media(hover:none)). Широкую тень видеокарта считает на каждом кадре прокрутки, а на маленьком экране разницы не видно */
const softSh=(sel,body)=>{const m=/(?:^|;)\s*box-shadow:([^;]+)/.exec(body);if(!m||sel[0]==='@'||/!important/.test(m[1]))return '';let hit=0;
  const v=splitSel(m[1]).map(l=>l.trim().replace(/^((?:inset )?)(-?[\d.]+(?:px)?) (-?[\d.]+(?:px)?) ([\d.]+)px(?: (-?[\d.]+)px)?/,(a,i,x,y,b,s)=>{if(+b<40)return a;hit=1;const h=(q,k)=>Math.round(parseFloat(q)*k)+'px';return i+h(x,.5)+' '+h(y,.5)+' '+h(b,.5)+(s===undefined?'':' '+h(s,.55))}));
  return hit?'@media(hover:none){'+sel+'{box-shadow:'+v.join(',')+'}}\n':''};
const hoverCss=(css,inH=false)=>{let o='',p='',i=0;const n=css.length;
  const skip=j=>{const c=css[j];if(c==='"'||c==="'"){let k=j+1;while(k<n&&css[k]!==c)k+=css[k]==='\\'?2:1;return k+1}if(c==='/'&&css[j+1]==='*'){const k=css.indexOf('*/',j+2);return k<0?n:k+2}if(css.startsWith('url(',j)&&!/["']/.test(css[j+4])){const k=css.indexOf(')',j);return k<0?n:k+1}return j};
  while(i<n){const k=skip(i);if(k>i){if(css[i]!=='/')p+=css.slice(i,k);i=k;continue}const c=css[i];
    if(c===';'){o+=p+';';p='';i++;continue}
    if(c!=='{'){p+=c;i++;continue}
    let j=i+1,d=1;while(j<n&&d){const m=skip(j);if(m>j){j=m;continue}if(css[j]==='{')d++;else if(css[j]==='}')d--;j++}
    if(d)throw new Error('стили демо: несбалансированные скобки');
    const sel=p.trim(),body=css.slice(i+1,j-1);p='';i=j;
    if(/^@(media|supports|layer|container)\b/.test(sel)){o+=sel+'{'+hoverCss(body,inH||/hover\s*:\s*hover/.test(sel))+'}';continue}
    const H=inH||sel[0]==='@'?[]:splitSel(sel).filter(x=>x.includes(':hover'));
    if(!H.length){o+=sel+'{'+body+'}\n'+(inH?'':softSh(sel,body));continue}
    const R=splitSel(sel).filter(x=>!x.includes(':hover'));if(R.length)o+=R.join(',')+'{'+body+'}';o+='@media(hover:hover){'+H.join(',')+'{'+body+'}}\n'}
  return o+p};
async function main(){
  /* 0. страницы Ильи (главная, raboty/, zapis/, magaziny/, lendingi/, kompanii/, ceny/, obo-mne/, voprosy/, 404) из _seo/site.cjs и по сферам src/sajt/** из _seo/niches.cjs — всё делает _seo/gen.cjs */
  const NICHE=require('./_seo/gen.cjs')(SRC);console.log('страницы портфолио и по сферам:',NICHE.length);
  fs.rmSync(OUT,{recursive:true,force:true});
  fs.cpSync(SRC,OUT,{recursive:true,filter:s=>{const r=path.relative(SRC,s);return !r||!(SKIP.has(r.split(path.sep)[0])||/^_.*\.py$/.test(r))}});
  fs.mkdirSync(path.join(OUT,'img'),{recursive:true});
  /* 1. общие компоненты в каждый демо-сайт */
  const sh=n=>rd(path.join(SRC,'_shared',n));
  /* кабинет владельца: отдельные файлы assets/admin.css|js, грузятся только на странице <демо>/admin/; версия в адресе сбрасывает кэш */
  const admJs=sh('admin.js'),admCss=sh('admin.css'),ADMV=require('crypto').createHash('md5').update(admJs+admCss).digest('hex').slice(0,8);
  fs.mkdirSync(path.join(OUT,'assets'),{recursive:true});
  fs.writeFileSync(path.join(OUT,'assets','admin.js'),(await require('terser').minify(admJs,{compress:{passes:2},mangle:true,format:{comments:false}})).code);
  fs.writeFileSync(path.join(OUT,'assets','admin.css'),boostCss(admCss));
  /* общие стили и скрипты (cselect, kit, site) — отдельными файлами assets/kit.<хэш>.css|js: один раз в кэш браузера на все 160 страниц,
     вместо ~180 КБ в каждой странице; порядок прежний — стили перед </head>, скрипты перед </body> после скриптов демо */
  const md5=x=>require('crypto').createHash('md5').update(x).digest('hex').slice(0,8);
  const shCss=new (require('clean-css'))({level:1}).minify(hoverCss(['cselect.css','kit.css','site.css'].map(sh).join('\n'))).styles;
  const shJs=(await require('terser').minify(['cselect.js','kit.js','site.js'].map(sh).join(';\n').replace("'__ADMV__'",JSON.stringify(ADMV)),{compress:{passes:2},mangle:true,format:{comments:false}})).code;
  const KC='kit.'+md5(shCss)+'.css',KJ='kit.'+md5(shJs)+'.js';
  fs.writeFileSync(path.join(OUT,'assets',KC),shCss);fs.writeFileSync(path.join(OUT,'assets',KJ),shJs);
  const css=`<link rel="stylesheet" href="../assets/${KC}">\n</head>`,js=`<script src="../assets/${KJ}" defer></script>\n</body>`;
  for(const d of DEMOS){const f=path.join(OUT,d,'index.html');let t=rd(f);
    if(t.split('</head>').length!==2||t.split('</body>').length!==2)throw new Error(d+': нужен ровно один </head> и </body>');
    t=t.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g,(_,x,y,z)=>x+hoverCss(y)+z);
    fs.writeFileSync(f,t.replace('</head>',()=>css).replace('</body>',()=>js))}
  /* 3D-сцены: src/_3d/<демо>/ → assets/3d-<демо>.<хэш>.js; в демо адрес вместо __3D__, грузится скриптом демо после первой отрисовки */
  const ARF=[];/* _3d/<демо>/ar.js и xr.js — дом через камеру, walk.js — прогулка внутри, cut.js — разрезы: свои файлы вместо __AR__, __XR__, __WALK__, __CUT__, готовые проекты для Android в assets/ar-<хэш>/ вместо __GLB__ */
  for(const d of DEMOS){if(!fs.existsSync(path.join(SRC,'_3d',d,'index.js')))continue;
    if(fs.existsSync(path.join(SRC,'_3d',d,'ar.js'))){const f=path.join(OUT,d,'index.html'),F=require('./_3d/'+d+'/files.cjs');let t=rd(f),code;
      for(const[k,g]of[['ar','HouseAR'],['xr','HouseXR'],['walk','HouseWalk'],['cut','HouseCut']]){const c=await require('./_3d/build.cjs')(d,g,k+'.js'),n='3d-'+d+'-'+k+'.'+md5(c)+'.js';fs.writeFileSync(path.join(OUT,'assets',n),c);t=t.replace(new RegExp('__'+k.toUpperCase()+'__','g'),'../assets/'+n);if(k==='ar')code=c}
      const dir='ar-'+md5(code+JSON.stringify(F.list()));fs.writeFileSync(f,t.replace(/__GLB__/g,'../assets/'+dir+'/'));ARF.push([F,code,dir])}
    /* своё действие каждой страницы: _3d/<демо>/str/<имя>.js → assets/str-<имя>.<хэш>.js, адрес вместо __STR_ИМЯ__ */
    {const K=path.join(SRC,'_3d',d,'str'),f=path.join(OUT,d,'index.html');if(fs.existsSync(K)){let t=rd(f);for(const x of fs.readdirSync(K).filter(x=>x.endsWith('.js')&&x!=='lib.js')){const k=x.slice(0,-3),c=await require('./_3d/build.cjs')(d,'HS_'+k,'str/'+x),n='str-'+k+'.'+md5(c)+'.js';fs.writeFileSync(path.join(OUT,'assets',n),c);t=t.replace(new RegExp('__STR_'+k.toUpperCase()+'__','g'),'../assets/'+n)}fs.writeFileSync(f,t)}}
    /* готовые кадры прокрутки: _3d/<демо>/kadry/*.bin → assets/kadry-<хэш>/, адрес вместо __KADRY__ */
    {const K=path.join(SRC,'_3d',d,'kadry');if(fs.existsSync(K)){const L=fs.readdirSync(K).filter(x=>x.endsWith('.bin')).sort(),h='kadry-'+md5(Buffer.concat(L.map(x=>Buffer.concat([Buffer.from(x),fs.readFileSync(path.join(K,x))])))),D=path.join(OUT,'assets',h),f=path.join(OUT,d,'index.html');
      fs.mkdirSync(D,{recursive:true});for(const x of L)fs.copyFileSync(path.join(K,x),path.join(D,x));fs.writeFileSync(f,rd(f).replace(/__KADRY__/g,'../assets/'+h+'/'))}}
    const c=await require('./_3d/build.cjs')(d),n='3d-'+d+'.'+md5(c)+'.js',f=path.join(OUT,d,'index.html');
    fs.writeFileSync(path.join(OUT,'assets',n),c);fs.writeFileSync(f,rd(f).replace(/__3D__/g,'../assets/'+n));console.log('3D',d,Math.round(c.length/1024)+' КБ, сжато',Math.round(require('zlib').gzipSync(c).length/1024)+' КБ')}
  /* сцены из слоёв: _3d/sloi/<имя>.js → assets/sl-<имя>.<хэш>.js вместо __SL_ИМЯ__; снятые слои _3d/sloi/k/<имя>/ → assets/slk-<имя>-<хэш>/ вместо __SLK_ИМЯ__, их описание meta.json — вместо __SLM_ИМЯ__ */
  for(const d of DEMOS){const f=path.join(OUT,d,'index.html');let t=rd(f);const N=[...new Set([...t.matchAll(/__SL[KM]?_([A-Z0-9]+)__/g)].map(m=>m[1]))];if(!N.length)continue;
    for(const U of N){const n=U.toLowerCase(),K=path.join(SRC,'_3d','sloi','k',n),re=p=>new RegExp('__'+p+'_'+U+'__','g');
      if(re('SL').test(t)){const c=await require('./_3d/build.cjs')('sloi','SL_'+n,n+'.js'),q='sl-'+n+'.'+md5(c)+'.js';fs.writeFileSync(path.join(OUT,'assets',q),c);t=t.replace(re('SL'),'../assets/'+q);console.log('сцена',n,Math.round(require('zlib').gzipSync(c).length/1024)+' КБ сжато')}
      if(fs.existsSync(K)){const L=fs.readdirSync(K).filter(x=>x!=='meta.json').sort(),q='slk-'+n+'-'+md5(Buffer.concat(L.map(x=>Buffer.concat([Buffer.from(x),fs.readFileSync(path.join(K,x))])))),D=path.join(OUT,'assets',q);
        fs.mkdirSync(D,{recursive:true});for(const x of L)fs.copyFileSync(path.join(K,x),path.join(D,x));t=t.replace(re('SLK'),'../assets/'+q+'/');const M=path.join(K,'meta.json');if(fs.existsSync(M))t=t.replace(re('SLM'),rd(M))}}
    fs.writeFileSync(f,t)}
  /* шрифты Google — со своего адреса (_seo/fonts.cjs): во всех страницах .build до запекания */
  {const F=require('./_seo/fonts.cjs'),used=new Set(),FD=path.join(OUT,'assets','f');
    const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.html')?[path.join(d,e.name)]:[]);
    for(const f of walk(OUT)){const t=rd(f);if(!t.includes('fonts.googleapis.com'))continue;
      const pre=path.relative(OUT,f)==='404.html'?'/assets/f/':path.relative(path.dirname(f),FD).split(path.sep).join('/')+'/';
      fs.writeFileSync(f,F.localize(t,pre,used))}
    F.copy(used,FD);console.log('шрифты:',used.size,'файлов')}
  /* 2. скриншоты (JPEG кодирует сам Chromium через canvas: формат открывается везде) и «запекание» DOM */
  const SUB=[];
  const {chromium}=require('playwright');const b=await chromium.launch();
  for(const[F,code,dir]of ARF){const p=await b.newPage();fs.mkdirSync(path.join(OUT,'assets',dir),{recursive:true});const L=await F.files(p,code);for(const[n,u]of L)fs.writeFileSync(path.join(OUT,'assets',dir,n),u);await p.close();console.log('дом через камеру:',L.length,'файлов,',(L.reduce((s,x)=>s+x[1].length,0)/1048576).toFixed(1),'МБ')}
  const pd=await (await b.newContext({viewport:{width:1360,height:900}})).newPage();
  await pd.addInitScript(()=>{window.__kitBake=1});
  /* скриншоты для страниц портфолио: ПК с плотностью 2 (img/<демо>.jpg 1088, @2 2176, t- 272) и телефон 390 px (img/m-<демо>.jpg 780×1560) */
  const ps=await (await b.newContext({viewport:{width:1360,height:900},deviceScaleFactor:2})).newPage();
  const pmob=await (await b.newContext({viewport:{width:390,height:900},deviceScaleFactor:2,isMobile:true,hasTouch:true})).newPage(); /* при запекании кабинет владельца не грузится: страница admin/ остаётся пустой оболочкой */
  const enc=await (await b.newContext()).newPage();
  const jpg=async(png,w,h,out,q=.84)=>{const data=await enc.evaluate(async([src,w,h,q])=>{const i=new Image();i.src=src;await i.decode();
      const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);return c.toDataURL('image/jpeg',q)},['data:image/png;base64,'+png.toString('base64'),w,h,q]);
    fs.writeFileSync(out,Buffer.from(data.split(',')[1],'base64'))};
  /* 2a. фото демо: src/_foto/<демо>/<имя>.jpg → <демо>/img/<имя>.jpg (1600), -s (800), -t (400), -xs (160, миниатюры до 80 px) по ширине; JPEG .70 / .74 / .78 / .82.
     Берём только те файлы, чьё имя встречается в исходнике демо (в разметке, в данных или в комментарии <!--фото: …-->). Больше исходника не растягиваем. */
  const PV=[['',1600,.70],['-s',800,.74],['-t',400,.78],['-xs',160,.82]],esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const resize=async(buf,w,q)=>{const data=await enc.evaluate(async([src,w,q])=>{const i=new Image();i.src=src;await i.decode();const k=Math.min(1,w/i.naturalWidth),W=Math.round(i.naturalWidth*k),H=Math.round(i.naturalHeight*k);
      const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,W,H);return c.toDataURL('image/jpeg',q)},['data:image/jpeg;base64,'+buf.toString('base64'),w,q]);
    return Buffer.from(data.split(',')[1],'base64')};
  for(const d of DEMOS){const dir=path.join(SRC,'_foto',d);if(!fs.existsSync(dir))continue;const html=rd(path.join(SRC,d,'index.html'));let n=0,kb=0;
    const names=fs.readdirSync(dir).filter(f=>/\.jpe?g$/i.test(f)).map(f=>f.replace(/\.jpe?g$/i,'')).filter(f=>new RegExp('(?<![\\p{L}\\p{N}_-])'+esc(f)+'(?![\\p{L}\\p{N}_-])','u').test(html));
    if(!names.length)continue;fs.mkdirSync(path.join(OUT,d,'img'),{recursive:true});
    for(const f of names){const src=fs.readFileSync(path.join(dir,f+'.jpg'));for(const [suf,w,q] of PV){if(suf==='-xs'&&!html.includes('-xs.jpg'))continue;const o=await resize(src,w,q);fs.writeFileSync(path.join(OUT,d,'img',f+suf+'.jpg'),o);kb+=o.length/1024}n++}
    console.log('фото',d,n,'шт.',Math.round(kb/1024)+' МБ')}
  /* обложка не с первого экрана: data-cover="0…1" на закреплённом блоке — какая доля прокрутки в кадре. 3D не грузим, вместо него картинка этапа: кадр одинаковый на любой машине */
  const cover=async(p,h)=>{const k=await p.evaluate(()=>{const e=document.querySelector('[data-cover]');return e&&+e.dataset.cover});if(!k)return p.setViewportSize({width:p.viewportSize().width,height:900});
    await p.setViewportSize({width:p.viewportSize().width,height:h});await p.evaluate(k=>{const e=document.querySelector('[data-cover]');scrollTo({top:e.getBoundingClientRect().top+scrollY+(e.offsetHeight-innerHeight)*k,behavior:'instant'})},k);
    await p.waitForTimeout(1200);await p.waitForLoadState('networkidle');await p.waitForTimeout(500)};
  for(const p of [ps,pmob])await p.route(/\/assets\/(3d|sl)-/,r=>r.abort());
  for(const d of DEMOS){const u='file://'+path.join(OUT,d,'index.html');
    await ps.goto(u,{waitUntil:'networkidle'});await ps.waitForTimeout(1500);await cover(ps,850);
    const nt=await ps.evaluate(()=>document.querySelector('nav').getBoundingClientRect().top);
    const shot=await ps.screenshot({clip:{x:0,y:nt,width:1360,height:850}});
    await jpg(shot,2176,1360,path.join(OUT,'img',d+'@2.jpg'),.78);await jpg(shot,1088,680,path.join(OUT,'img',d+'.jpg'));await jpg(shot,272,170,path.join(OUT,'img','t-'+d+'.jpg'));await jpg(shot,680,425,path.join(OUT,'img','s-'+d+'.jpg'),.8);
    await pmob.goto(u,{waitUntil:'networkidle'});await pmob.waitForTimeout(1300);await cover(pmob,780);
    const mt=await pmob.evaluate(()=>{const n=document.querySelector('header,nav');return n?Math.max(0,n.getBoundingClientRect().top):0});
    await jpg(await pmob.screenshot({clip:{x:0,y:mt,width:390,height:780}}),780,1560,path.join(OUT,'img','m-'+d+'.jpg'),.76);
    await pd.goto(u,{waitUntil:'networkidle'});await pd.waitForTimeout(1200);
    /* картинки скрытых разделов — ленивые: иначе каждая страница грузит первые экраны всех остальных */
    const html=()=>pd.evaluate(()=>{const c=document.documentElement.cloneNode(true);c.querySelectorAll('main>[data-kit-off] img:not([loading=lazy])').forEach(i=>{i.removeAttribute('fetchpriority');i.setAttribute('loading','lazy')});return '<!DOCTYPE html>\n'+c.outerHTML});
    fs.writeFileSync(path.join(OUT,d,'index.html'),await html());
    /* внутренние страницы: та же разметка с открытой страницей и <base href="../"> */
    const routes=await pd.evaluate(()=>window.kit&&kit.routes?kit.routes():[]);
    for(const r of routes){await pd.evaluate(p=>kit.go(p,{},{keep:true}),r.p);await pd.waitForTimeout(120);
      const dir=path.join(OUT,d,r.p);fs.mkdirSync(dir,{recursive:true});
      fs.writeFileSync(path.join(dir,'index.html'),(await html()).replace('<head>',()=>'<head><base href="../">'));SUB.push({d,p:r.p,t:r.t,de:r.d,hidden:r.hidden})}
    console.log('demo',d,routes.length?'+ '+routes.map(r=>r.p).join(', '):'')}
  /* превью главной для мессенджеров и соцсетей (1200×630) */
  {const pm=await (await b.newContext({viewport:{width:1200,height:630}})).newPage();
    await pm.goto('file://'+path.join(OUT,'index.html'),{waitUntil:'networkidle'});await pm.waitForTimeout(1500);
    await jpg(await pm.screenshot(),1200,630,path.join(OUT,'img','og.jpg'))}
  await b.close();
  if(!ONLY.length){fs.rmSync(path.join(SRC,'img'),{recursive:true,force:true});fs.mkdirSync(path.join(SRC,'img'),{recursive:true});
    for(const f of fs.readdirSync(path.join(OUT,'img')))fs.copyFileSync(path.join(OUT,'img',f),path.join(SRC,'img',f))}
  /* 3. SEO: canonical и Open Graph на каждой странице, sitemap.xml, robots.txt */
  const BASE='https://ilyaweb.by/';
  for(const [rel,img,sub] of [['','og'],...DEMOS.map(d=>[d+'/',d]),...SUB.map(x=>[x.d+'/'+x.p+'/',x.d,x]),...NICHE.map(x=>[x.rel,x.img])]){const f=path.join(OUT,rel,'index.html');let t=rd(f);
    if(sub)t=t.replace(/<meta name="description" content="([^"]*)"/,(m,c)=>`<meta name="description" content="${sub.de||sub.t+'. '+c}"`);
    const ti=(t.match(/<title>([^<]*)<\/title>/)||[])[1],de=(t.match(/<meta name="description" content="([^"]*)"/)||[])[1];
    if(!ti||!de)throw new Error(rel+': нужны <title> и description');
    const m=[...(sub&&sub.p==='admin'?['<meta name="robots" content="noindex, nofollow">']:[]),`<link rel="canonical" href="${BASE+rel}">`,'<meta property="og:type" content="website">','<meta property="og:locale" content="ru_RU">',
      `<meta property="og:url" content="${BASE+rel}">`,`<meta property="og:title" content="${ti}">`,`<meta property="og:description" content="${de}">`,
      `<meta property="og:image" content="${BASE}img/${img}.jpg">`,`<meta property="og:image:width" content="${img==='og'?1200:1088}">`,`<meta property="og:image:height" content="${img==='og'?630:680}">`,
      '<meta name="twitter:card" content="summary_large_image">'].join('');
    fs.writeFileSync(f,t.replace('</title>',()=>'</title>'+m))}
  const day=new Date().toISOString().slice(0,10);
  fs.writeFileSync(path.join(OUT,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    ['',...NICHE.map(x=>x.rel),...DEMOS.map(d=>d+'/'),...SUB.filter(x=>!x.hidden).map(x=>x.d+'/'+x.p+'/')].map(r=>`<url><loc>${BASE+r}</loc><lastmod>${day}</lastmod><priority>${!r?'1.0':PAGES.includes(r.slice(0,-1))?'0.9':r.startsWith('sajt/')?(r==='sajt/'?'0.8':'0.7'):r.split('/').length>2?'0.4':'0.6'}</priority></url>`).join('\n')+'\n</urlset>\n');
  fs.writeFileSync(path.join(OUT,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
  /* 3. минификация HTML */
  const {minify}=require('html-minifier-terser');let tot=0;
  /* Яндекс Метрика и согласие на cookie (_shared/metrika.js) — в <head> каждой страницы */
  const METRIKA='<script>'+(await require('terser').minify(sh('metrika.js'),{compress:{passes:2},mangle:true,format:{comments:false}})).code+'</script>';
  for(const f of [path.join(OUT,'index.html'),path.join(OUT,'404.html'),...DEMOS.map(d=>path.join(OUT,d,'index.html')),...SUB.map(x=>path.join(OUT,x.d,x.p,'index.html')),...NICHE.map(x=>path.join(OUT,x.rel,'index.html'))]){let a=rd(f);if(!a.includes('</head>'))throw new Error('нет </head>: '+f);a=a.replace('</head>',()=>METRIKA+'</head>');
    const m=await minify(a,{collapseWhitespace:true,conservativeCollapse:true,removeComments:true,minifyCSS:true,minifyJS:{module:false},removeRedundantAttributes:false,useShortDoctype:true});
    fs.writeFileSync(f,m);tot+=m.length;if(f.split(path.sep).length-OUT.split(path.sep).length<3)console.log(path.relative(OUT,f),a.length,'->',m.length)}
  console.log('страниц:',2+DEMOS.length+SUB.length+NICHE.length,'из них внутренних:',SUB.length,'по сферам:',NICHE.length,'всего KB:',Math.round(tot/1024))
  /* 4. в корень репозитория: заменяем собранные файлы, src/ и служебные не трогаем */
  if(process.argv.includes('--deploy')){
    const keep=new Set(['.git','.build','src','CLAUDE.md','README.md','.nojekyll','.gitignore','.github']);
    for(const e of fs.readdirSync(ROOT))if(!keep.has(e))fs.rmSync(path.join(ROOT,e),{recursive:true,force:true});
    for(const e of fs.readdirSync(OUT))fs.cpSync(path.join(OUT,e),path.join(ROOT,e),{recursive:true});
    console.log('скопировано в корень')}
}
main().catch(e=>{console.error(e);process.exit(1)});
