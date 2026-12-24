/* Картинки дополнений для конструктора и плитки «Собрать свой»: node _3d/house/details.cjs [имя…] → src/_foto/house/extra-<дополнение>.jpg (800×600) и start-sbor.jpg, start-sbor-n.jpg (1600×1000, день и ночь).
   Камера стоит у самой детали; дом, участок и свет те же, что в конструкторе. Запускать после правки сцены. */
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const W={};new Function('window',fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(W);const H=W.HOUSE,OUT=path.join(__dirname,'../../_foto/house');
const base={area:220,floors:2,shape:'rect',roof:'gable',facade:'plaster',fc:2,rc:1,win:'pano',acc:'wood',ready:'eng'};
/* o — дом, k — что в кадре (поле плана), az и el — откуда смотрим, w — ширина кадра в метрах, y — высота середины, dx dz — сдвиг */
const L={'extra-terrace':{o:{...base,extra:['terrace']},k:'ter',az:34,el:13,w:11,y:1.5,dx:0,dz:-.6},
 'extra-garage':{o:{...base,extra:['garage']},k:'gar',az:22,el:9,w:9.5,y:1.5,dx:0,dz:1},
 'extra-garage2':{o:{...base,extra:['garage','garage2']},k:'gar',az:22,el:9,w:12.5,y:1.6,dx:0,dz:1},
 'extra-sauna':{o:{...base,extra:['sauna']},k:'sau',az:24,el:9,w:9,y:1.8,dx:.2,dz:0},
 'extra-pool':{o:{...base,extra:['pool','terrace']},k:'wat',az:30,el:24,w:12.5,y:.5,dx:0,dz:-1},
 'extra-deck':{o:{...base,roof:'flat',extra:['deck']},k:'top',az:26,el:24,w:12,y:6.9,dx:0,dz:0},
 'extra-light':{o:{...H.SHOW,shape:'rect',roof:'gable',extra:['light','terrace'],acc:'none'},k:'tall',az:20,el:6,w:10,y:3.4,dx:0,dz:0}};
(async()=>{fs.mkdirSync(OUT,{recursive:true});const code=await require('../build.cjs')('house'),want=process.argv.slice(2),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const go=async(name,c)=>{const S=name.startsWith('start-sbor'),nt=name==='start-sbor-n',w=S?1600:800,h=S?1000:600,p=await b.newPage({viewport:{width:w/2,height:h/2},deviceScaleFactor:S?4:4});p.on('pageerror',x=>{throw x});
 await p.setContent('<body style="margin:0"><style>canvas{display:block}</style><div id=b style="position:relative;width:100vw;height:100vh"></div>');await p.addScriptTag({content:code});
 const url=await p.evaluate(async([S,cfg,c,w,h,nt])=>{globalThis.__d=4;/* ночь: солнце под горизонтом, как у ночных картинок проектов */let A;const a=A=await House3D.studio(document.getElementById('b'),{cfg,shot:true,still:true,sunAt:nt?()=>({el:-1.5,az:(A?A.cur.f:225)-120,morn:false}):null});if(S){a.layers(true);a.goal.zoom=1.2;a.goal.el=13;a.jump()}
  else{const P=a.cfg,t=P.op.find(o=>o.tall),q=c.k==='tall'?null:P[c.k];const x=q?(q.x0+q.x1)/2:t.u,z=q?(q.z0+q.z1)/2:P.W/2;Object.assign(a.goal,{x:x+c.dx,y:c.y,z:z+c.dz,az:c.az,el:c.el,zoom:1,ox:0,oz:0,ix:0,iy:0,d:c.w*h/w/(2*Math.tan(13*Math.PI/180))});a.jump()}
  a.live(false);const s=a.canvas,k=document.createElement('canvas');k.width=w;k.height=h;const X=k.getContext('2d');X.imageSmoothingQuality='high';a.jump();X.drawImage(s,0,0,w,h);return k.toDataURL('image/jpeg',.92)},[S,H.to3D(H.fix(S?H.SHOW:c.o)),c,w,h,nt]);
 fs.writeFileSync(path.join(OUT,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'));await p.close()};
const A=[['start-sbor',{}],['start-sbor-n',{}],...Object.entries(L)].filter(([n])=>!want.length||want.includes(n));for(let i=0;i<A.length;i+=4)await Promise.all(A.slice(i,i+4).map(x=>go(...x)));
await b.close();console.log('готово:',A.map(x=>x[0]).join(' '))})().catch(x=>{console.error(x);process.exit(1)});
