/* Картинки первого экрана и этапов: node _3d/house/shots.cjs → src/_foto/house/hero.jpg (1600×1000) и etap-N.jpg (1600×900), hero-m.jpg (1200×1800) и etap-Nm.jpg (1200×1200), для телефона лёжа hero-w.jpg (1600×800).
   Окно шире картинки обрезает её сверху и снизу 80:20 (на телефоне 86:14), как и 3D, поэтому подмена не заметна (object-position в стилях).
   Дом — HOUSE.SHOW со страницы. Запускать после любой правки сцены: первая картинка должна совпадать с 3D. */
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const PS=[-1,0,.2,.36,.51,.625,.822,1],/* -1 — первый экран, готовый дом на закате */W={};new Function('window',fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(W);const CFG=W.HOUSE.to3D(W.HOUSE.SHOW),OUT=path.join(__dirname,'../../_foto/house');
(async()=>{fs.mkdirSync(OUT,{recursive:true});const code=await require('../build.cjs')('house');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),e=await b.newPage();
await Promise.all([[1600,1000,'',false,1],[1200,1800,'m',true,1],[1600,800,'w',false,1],[1600,900,'',false],[1200,1200,'m',true]].map(async([w,h,suf,small,hero])=>{const p=await b.newPage({viewport:{width:w/2,height:h/2},deviceScaleFactor:4});
 p.on('pageerror',x=>{throw x});await p.setContent('<body style="margin:0"><style>canvas{display:block;width:100%;height:100%}</style><div id=b style="width:100vw;height:100vh"></div>');
 await p.evaluate(()=>Object.defineProperty(window,'devicePixelRatio',{value:4}));await p.addScriptTag({content:code});
 await p.evaluate(async([s,cfg])=>{window.A=await House3D.story(document.getElementById('b'),{cfg,small:s,shot:true,stacked:()=>s,progress:1,hero:1});A.live(false)},[small,CFG]);
 for(let i=hero?0:1;i<(hero?1:PS.length);i++){await p.evaluate(q=>q<0?A.snap(1,1,0):A.snap(q,0,0),PS[i]);const png=await p.screenshot();
  const d=await e.evaluate(async([s,w,h])=>{const i=new Image;i.src=s;await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);return c.toDataURL('image/jpeg',.92)},['data:image/png;base64,'+png.toString('base64'),w,h]);
  fs.writeFileSync(path.join(OUT,i?`etap-${i}${suf}.jpg`:`hero${suf&&'-'+suf}.jpg`),Buffer.from(d.split(',')[1],'base64'))}await p.close()}));
await b.close();console.log('готово:',OUT)})().catch(x=>{console.error(x);process.exit(1)});
