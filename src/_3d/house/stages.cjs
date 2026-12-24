/* Картинки стройки, снятые с того же места, где стоит макет: node _3d/house/stages.cjs → src/_foto/house/ 
   nedelya.jpg, nedelya-n.jpg (телефон) и nedelya-w.jpg, nedelya-wn.jpg (широкий экран) — первая картинка страницы «Этапы»: дом HOUSE.SHOW на двенадцатой неделе, днём и вечером;
   dog-1…6.jpg — дом из договора демо-клиента (HOUSE.DEF) на каждом этапе: кабинет клиента и «Этапы» без 3D.
   Запускать после правки сцены, как shots.cjs и projects.cjs. Шкала стройки — та же, что PW и STP в house/index.html */
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const t=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8'),W={};
new Function('window',t.match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(W);
const H=W.HOUSE,OUT=path.join(__dirname,'../../_foto/house'),list=re=>new Function('return '+t.match(re)[1])();
const PW=list(/const PW=(\[\[[^;]*?\]\]),/),STP=list(/STP=(\[[^\]]*\])/),T=H.term(H.SHOW).w,f=(12-T[0]-T[1])/T[2];
if(!(f>0&&f<1))throw Error('двенадцатая неделя больше не приходится на стены: поменяйте и подпись картинки');
const DAY=true,EVE={el:-1.5,az:120,morn:false};
const Q=[[H.SHOW,PW[2][0]+(PW[2][1]-PW[2][0])*f,[['nedelya',DAY,1500,1250],['nedelya-n',EVE,1500,1250],['nedelya-w',DAY,2400,800],['nedelya-wn',EVE,2400,800]]],...STP.map((p,i)=>[H.DEF,p,[['dog-'+(i+1),DAY,1600,1000]]])];
const small=async([s,W,H])=>{const i=new Image;i.src=s;await i.decode();const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,W,H);return c.toDataURL('image/jpeg',.92)};
(async()=>{const code=await require('../build.cjs')('house'),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),e=await b.newPage(),q=Q.slice();
 await Promise.all([0,1,2].map(async()=>{for(let x;x=q.shift();){const[cfg,p,L]=x,g=await b.newPage({viewport:{width:800,height:500}});
  await g.setContent('<body style="margin:0"><div id=b style="position:relative;width:800px;height:500px"></div>');await g.addScriptTag({content:code});
  /* снимаем крупнее и уменьшаем: края ровные */
  const u=await g.evaluate(async([c,p,L])=>{const a=await House3D.studio(document.getElementById('b'),{cfg:c,p,shot:true});return L.map(([l,W,H])=>a.shot(W*1.6,H*1.6,.95,'image/jpeg',l))},[H.to3D(H.fix(cfg)),p,L.map(l=>l.slice(1))]);
  for(const[i,[n,,W,H]]of L.entries()){const d=await e.evaluate(small,[u[i],W,H]);fs.writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(d.split(',')[1],'base64'))}
  await g.close()}}));
 await b.close();console.log('готово:',Q.flatMap(x=>x[2]).length,'картинок')})().catch(x=>{console.error(x);process.exit(1)});
