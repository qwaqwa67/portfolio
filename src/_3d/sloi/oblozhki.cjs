/* Обложки сцен: снимает живую сцену в браузере в те же кадры, с которых она стартует (картинка до загрузки и запас, если WebGL нет).
   node oblozhki.cjs potolki [имя картинки] */
const path=require('path'),fs=require('fs'),{chromium}=require('playwright'),esb=require('../../node_modules/esbuild');
const NAME=process.argv[2],ONLY=process.argv[3],K=path.join(__dirname,'k',NAME);
const JOBS={potolki:()=>{const J=[];for(const[p,w,h]of[['p',2000,910],['pm',1100,1100]]){J.push([p+'-day',w,h,{fin:'gl',day:1},"a.set('spots',false);a.st.lu=a.st.to=false;a.set('ko',false)",.84]);for(const f of['mat','sat','gl','tex','star'])J.push([p+'-'+f,w,h,{fin:f,day:0},'',.8])}for(const f of['mat','sat','gl','tex','star'])J.push(['t-'+f,240,240,{fin:f,day:0},f==='star'?'a.look(20,52)':'a.look(8,38)',.86,1]);return J},
  stena:()=>[['p',1600,860,{light:1},'',.8],['ps',800,960,{light:1},'',.78]],
  volosy:()=>{const T=require('./volosy.tona.json');return Object.keys(T).map(t=>['p-'+t,1240,900,{tones:T,tone:t,tech:0,bg:[.937,.902,.969],arch:[1,.985,1]},'',.82])},
  /* день, золотой час, полдень, сумерки */fotograf:()=>[['p-1',{e:22,rel:120}],['p-2',{e:3.2,rel:172}],['p-3',{e:55,rel:60}],['p-4',{e:-3.5,rel:200}]].map(([n,o])=>[n,880,1100,o,'',.8])};
(async()=>{const js=esb.buildSync({entryPoints:[path.join(__dirname,NAME+'.js')],bundle:true,format:'iife',globalName:'SL',write:false,target:'es2020'}).outputFiles[0].text,meta=fs.readFileSync(path.join(K,'meta.json'),'utf8');
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  for(const[n,w,h,o,act,q]of JOBS[NAME]()){if(ONLY&&!n.includes(ONLY))continue;if(o.fin&&!fs.existsSync(path.join(K,o.fin+'-a.jpg'))){console.log('нет слоёв',o.fin);continue}
    const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});p.on('pageerror',e=>console.log('ОШИБКА',e.message));
    await p.route('http://x/**',r=>{const u=new URL(r.request().url()).pathname;if(u==='/')return r.fulfill({contentType:'text/html',body:`<!doctype html><style>*{margin:0}#el{position:relative;width:${w}px;height:${h}px}canvas{width:100%;height:100%;display:block}.lp{display:none}</style><div id=el><canvas></canvas><div class=lp></div></div><script>${js.replace(/<\/script/g,'<\\/script')}</script>`});r.fulfill({path:path.join(K,u)})});
    await p.goto('http://x/');await p.evaluate(async([o,meta,act])=>{const a=await SL.start(document.getElementById('el'),{...o,url:'/',meta:JSON.parse(meta),now:1,max:9e6});if(act)new Function('a',act)(a);await new Promise(r=>setTimeout(r,600));},[o,meta,act]);
    const s=await p.screenshot();const u=await p.evaluate(async([d,q])=>{const i=new Image;i.src='data:image/png;base64,'+d;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/jpeg',q).split(',')[1]},[s.toString('base64'),q]);
    const B=Buffer.from(u,'base64');fs.writeFileSync(path.join(K,n+'.jpg'),B);console.log(n,Math.round(B.length/1024)+' КБ');await p.close()}
  await b.close()})().catch(e=>{console.error(e);process.exit(1)});
