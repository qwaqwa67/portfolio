/* Участок за щитом «Паспорт объекта» у заявки на главной: четыре сезона, шесть ступеней стройки, камера одна и та же.
   node _3d/house/uchastok.cjs [--test] → _foto/house/uch-<v|l|o|z>-<0…5>.jpg. Сезон — от «Когда начать», ступень — сколько полей заполнено, последняя — после отправки. Нужен sharp, как для kadry.cjs. После правки сцены снять заново */
const fs=require('fs'),path=require('path'),SRC=path.join(__dirname,'../..'),PIC=path.join(SRC,'_foto/house'),TEST=process.argv.includes('--test'),OUT=TEST?process.env.OUT||'/tmp':PIC;
const{chromium}=(()=>{for(const m of['playwright','/opt/node-tools/node_modules/playwright-core'])try{return require(m)}catch(e){}throw new Error('нет playwright')})(),sharp=require(process.env.SHARP||'sharp');
/* снег, осень, высота солнца, откуда светит */
const S={v:[0,0,24,-46],l:[0,0,40,44],o:[0,2,17,54],z:[1,0,9,56]},ST=[.05,.24,.42,.56,.83,1];
const W={};new Function('window',fs.readFileSync(path.join(SRC,'house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(W);const H=W.HOUSE;
(async()=>{const code=await require(path.join(SRC,'_3d/build.cjs'))('house','Film','film.js'),b=await chromium.launch({...(fs.existsSync('/opt/pw-browsers/chromium')?{executablePath:'/opt/pw-browsers/chromium'}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const q=Object.keys(S).flatMap(s=>(TEST?[0,3,5]:ST.map((_,i)=>i)).map(i=>[s,i])).filter(x=>!TEST||x[0]==='v'||x[1]===5);
 await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error('ОШИБКА',e.message);process.exit(1)});await p.setContent('<body><div id=b></div>');await p.addScriptTag({content:code});await p.evaluate(async c=>{window.F=await Film.film(document.getElementById('b'),{w:1200,h:1040,k:2});F.set(c)},H.to3D(H.SHOW));
  for(let x;x=q.shift();){const[s,i]=x,d=await p.evaluate(([[snow,aut,el,az],pr,i])=>{const A=40*Math.PI/180,D=30;return F.shot({pos:[Math.sin(A)*D,2.5,Math.cos(A)*D],tgt:[0,2.5,0],fov:39,oy:.13,p:pr,snow,aut,lit:i===5?1:0,sun:{el:i===5?Math.min(el,6):el,az,morn:false},R:30})},[S[s],ST[i],i]);
   const f=path.join(OUT,`uch-${s}-${i}.jpg`);await sharp(Buffer.from(d.split(',')[1],'base64')).jpeg({quality:82,mozjpeg:true}).toFile(f);console.log(path.basename(f),Math.round(fs.statSync(f).size/1024)+' КБ')}}));await b.close()})();
