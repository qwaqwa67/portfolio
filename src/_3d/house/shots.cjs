/* Картинки этапов для запасного варианта и первого экрана: node _3d/house/shots.cjs → src/_foto/house/etap-N.jpg (1600×900) и etap-Nm.jpg (1200×1200), для телефона лёжа и очень широких окон etap-1w.jpg (2400×600).
   Запускать после любой правки сцены: первый кадр должен совпадать с 3D. */
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const PS=[0,.2,.36,.51,.625,.822,1],OUT=path.join(__dirname,'../../_foto/house');
(async()=>{fs.mkdirSync(OUT,{recursive:true});const code=await require('../build.cjs')('house');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),e=await b.newPage();
await Promise.all([[1600,900,'',false],[1200,1200,'m',true],[2400,600,'w',false]].map(async([w,h,suf,small])=>{const p=await b.newPage({viewport:{width:w/2,height:h/2},deviceScaleFactor:4});
 p.on('pageerror',x=>{throw x});await p.setContent('<body style="margin:0"><style>canvas{display:block;width:100%;height:100%}</style><div id=b style="width:100vw;height:100vh"></div>');
 await p.evaluate(()=>Object.defineProperty(window,'devicePixelRatio',{value:4}));await p.addScriptTag({content:code});
 await p.evaluate(async s=>{window.A=await House3D.story(document.getElementById('b'),{small:s,shot:true,stacked:()=>s});A.live(false)},small);
 for(let i=0;i<(suf==='w'?1:PS.length);i++){await p.evaluate(q=>A.snap(q),PS[i]);const png=await p.screenshot();
  const d=await e.evaluate(async([s,w,h])=>{const i=new Image;i.src=s;await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);return c.toDataURL('image/jpeg',.92)},['data:image/png;base64,'+png.toString('base64'),w,h]);
  fs.writeFileSync(path.join(OUT,`etap-${i+1}${suf}.jpg`),Buffer.from(d.split(',')[1],'base64'))}await p.close()}));
await b.close();console.log('готово:',OUT)})().catch(x=>{console.error(x);process.exit(1)});
