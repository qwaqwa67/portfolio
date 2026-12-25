/* Кадры прокрутки для главной «Дома с нуля». Сцены описаны в scenes.js, рисует film.js.
   node _3d/house/kadry.cjs [сцена…] [--p] [--l] [--still]   все сцены или только названные; p — телефон стоя, l — широкий экран; --still — только неподвижные картинки
   Наборы: _3d/house/kadry/<сцена>-<p|l>.bin, картинки первого экрана и режима без прокрутки: _foto/house/hero*.jpg и k-*.jpg.
   Нужен sharp (сжатие mozjpeg), в проект не входит: npm i --no-save sharp, либо путь к нему в SHARP. После правки дома, участка или света снять заново.
   Набор: Uint32 [кадров, ширина, высота], по два числа на кадр [номер, байт], дальше сами JPEG. Порядок от редких к частым: недокачанный набор уже показывает всю сцену */
const fs=require('fs'),path=require('path'),SRC=path.join(__dirname,'../..'),OUT=path.join(__dirname,'kadry'),PIC=path.join(SRC,'_foto/house');
const{chromium}=(()=>{for(const m of['playwright','/opt/node-tools/node_modules/playwright-core'])try{return require(m)}catch(e){}throw new Error('нет playwright')})();
const sharp=(()=>{try{return require(process.env.SHARP||'sharp')}catch(e){console.error('Нужен sharp: npm i --no-save sharp');process.exit(1)}})();
const W={};new Function('window',fs.readFileSync(path.join(SRC,'house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(W);const H=W.HOUSE,SHOW=H.to3D(H.SHOW);
const proj=id=>{const m=fs.readFileSync(path.join(SRC,'house/index.html'),'utf8').match(/const PROJ=(\[[\s\S]*?\n \{id:'rodnya'[\s\S]*?\}\]);/);const p=new Function('H','return '+m[1])(H).find(p=>p.id===id);if(!p)throw new Error('нет проекта '+id);return H.to3D(H.fix({ready:'eng',...p.o}))};
/* сцена: число кадров, поправка качества (на траве сжатие не видно); cfg(i) — свой дом на каждый кадр */
const S={vhod:{n:84},sloi:{n:60},rost:{n:69,cfg:i=>H.to3D(H.fix({...H.SHOW,area:160+i*5}))},stroika:{n:96,q:-6},god:{n:68,q:-6}};
const DOM=['ipoteka','dom280','dom360','dom600'],SIZE={p:[704,1280,50],l:[1440,810,46],d:[800,600,56]};
const order=n=>{const o=[],u=new Set,add=i=>{if(!u.has(i)){u.add(i);o.push(i)}};add(0);add(n-1);for(let s=8;s;s>>=1)for(let i=0;i<n;i+=s)add(i);return o};
const pack=(w,h,F)=>{const o=order(F.length),head=Buffer.alloc(12+8*F.length);[F.length,w,h].forEach((v,i)=>head.writeUInt32LE(v,i*4));o.forEach((i,k)=>{head.writeUInt32LE(i,12+k*8);head.writeUInt32LE(F[i].length,16+k*8)});return Buffer.concat([head,...o.map(i=>F[i])])};
const args=process.argv.slice(2),want=args.filter(a=>a[0]!=='-'),only=['p','l','d'].filter(o=>args.includes('--'+o)),still=args.includes('--still');let code;
const pages=async(w,h,n,f)=>{const b=await chromium.launch({...(fs.existsSync('/opt/pw-browsers/chromium')?{executablePath:'/opt/pw-browsers/chromium'}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const P=await Promise.all([...Array(n)].map(async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error('ОШИБКА',e.message);process.exit(1)});await p.setContent('<body><div id=b></div>');await p.addScriptTag({content:code});await p.evaluate(async o=>{window.F=await Film.film(document.getElementById('b'),o)},{w,h,k:2});await p.addScriptTag({path:path.join(__dirname,'scenes.js')});return p}));
  try{return await f(P)}finally{await b.close()}};
const png=(p,s,t,w,h,mid)=>p.evaluate(([s,t,w,h,mid])=>{SC.mid=mid;return SC[s](t,w,h)},[s,t,w,h,!!mid]).then(d=>Buffer.from(d.split(',')[1],'base64'));
(async()=>{code=await require(path.join(SRC,'_3d/build.cjs'))('house','Film','film.js');fs.mkdirSync(OUT,{recursive:true});const T0=Date.now(),sec=()=>Math.round((Date.now()-T0)/1000)+' с';
  if(!still)for(const o of['p','l','d']){if(only.length&&!only.includes(o))continue;const[w,h,q]=SIZE[o],L=(o==='d'?DOM.map(id=>[id,{n:40,cfg0:proj(id),sc:'dom'}]):Object.entries(S)).filter(([n])=>!want.length||want.includes(n));if(!L.length)continue;
    await pages(w,h,4,async P=>{for(const[name,s]of L){const F=[];await Promise.all(P.map(async(p,j)=>{if(!s.cfg)await p.evaluate(c=>{F.set(c)},s.cfg0||SHOW);/* соседние кадры — одной странице: дом меняется меньше */for(let i=j;i<s.n;i+=P.length){if(s.cfg)await p.evaluate(c=>{F.set(c)},s.cfg(i));F[i]=await sharp(await png(p,s.sc||name,i/(s.n-1),w,h)).jpeg({quality:q+(s.q||0),mozjpeg:true}).toBuffer()}}));
      const b=pack(w,h,F),f=name+'-'+o+'.bin';fs.writeFileSync(path.join(OUT,f),b);console.log(f,s.n+' кадров',Math.round(b.length/1024)+' КБ, в среднем',Math.round(b.length/1024/s.n)+' КБ,',sec())}})}
  /* неподвижные: первый экран (телефон и широкий) и по одной картинке на сцену для показа без прокрутки */
  if(still||!only.length&&!want.length){const J=[['hero-m','vhod',0,1080,1964],['hero','vhod',0,1920,1080],['k-gost','vhod',1,1600,1000,1],['k-sloi','sloi',1,1600,1000,1],['k-rost','rost',.36,1600,1000,1],['k-god','god',1,1600,1000,1]].filter(j=>!want.length||want.includes(j[0]));
    for(const[f,s,t,w,h,mid]of J)await pages(w,h,1,async([p])=>{await p.evaluate(c=>{F.set(c)},SHOW);await sharp(await png(p,s,t,w,h,mid)).jpeg({quality:88,mozjpeg:true}).toFile(path.join(PIC,f+'.jpg'));console.log(f+'.jpg',sec())})}
})();
