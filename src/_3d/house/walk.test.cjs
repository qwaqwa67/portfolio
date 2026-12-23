/* Прогулка: в каждой комнате есть где встать, точки не в стенах и мебели, между всеми точками можно пройти, мебель не закрывает двери и окна.
   node _3d/house/walk.test.cjs [подробно] */
const path=require('path'),fs=require('fs'),os=require('os');
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'walk-')),out=path.join(dir,'w.cjs');
  await require('esbuild').build({stdin:{contents:"export*from'./plan.js';export*from'./layout.js'",resolveDir:__dirname},bundle:true,format:'cjs',platform:'node',outfile:out,logLevel:'error'});
  const{plan,tour,rect,BODY}=require(out),bad=[],say=(n,t)=>bad.push(n+': '+t),log=process.argv[2];let houses=0,points=0,ways=0;const miss={};
  const html=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8');
  const H=(()=>{const w={},ls={getItem:()=>null,setItem(){}};new Function('window','localStorage',html.match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(w,ls);return w.HOUSE})(),cases=[];for(let area=80;area<=250;area+=5)for(const floors of area<100?[1]:[1,2])for(const guest of[false,true])for(const ready of['eng','box'])for(const extra of[0,1])cases.push({area,floors,guest,ready,terrace:!!extra,garage:!!extra,sauna:!!extra});
  /* большие дома: все формы, три этажа, второй свет */const SH={rect:[1,2,3],ell:[1,2],uu:[1,2],shift:[2]},full=process.argv[2]==='all';for(const shape in SH)for(const floors of SH[shape]){const[a,b]=H.SHAPE[shape].lim[floors];for(let area=Math.ceil(a/10)*10;area<=b;area+=full?10:30)for(const light of floors>1&&area>=160?[false,true]:[false])for(const ready of area%60?['eng']:['eng','box'])cases.push({shape,area,floors,ready,light,win:area%20?'std':'pano',roof:'flat',terrace:true,big:1})}
  if(!/PROJ/.test(html))say('страница','нет списка проектов');
  /* четыре процесса: каждый берёт каждый четвёртый дом. Все дома проверяются, просто одновременно */
  const part=+(process.env.WALK_PART??-1);if(part<0){const{fork}=require('child_process'),R=await Promise.all([0,1,2,3].map(i=>new Promise(ok=>{let s='';const c=fork(__filename,process.argv.slice(2),{env:{...process.env,WALK_PART:i},silent:true});let m=null;c.on('message',q=>m=q);c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',()=>ok(m||{fail:s}))})));fs.rmSync(dir,{recursive:true,force:true});
    for(const r of R){if(r.fail!==undefined){console.log('часть проверки не дошла до конца:',r.fail);process.exit(1)}houses+=r.houses;points+=r.points;ways+=r.ways;bad.push(...r.bad);for(const[k,L]of r.miss)L.forEach(x=>(miss[k]??=new Set).add(x))}if(houses!==cases.length)say('проверка',`домов ${houses} из ${cases.length}`);return end()}
  for(const c of cases.filter((_,i)=>i%4===part)){houses++;const P=plan(c),n=`${c.shape||'rect'} ${c.area}/${c.floors}${c.guest?' гости':''}${c.light?' свет':''} ${c.ready}`,G=tour(P);points+=G.pts.length;
    G.rooms.forEach(r=>{if(!r.sub&&!G.pts.some(p=>p.r===r.i))say(n,'негде встать: '+r.n+' '+r.s+' м²')});
    for(const p of G.pts){const g=G.gap(p);if(g<.235)say(n,`точка ${p.id} в «${G.rooms[p.r].n}» слишком близко: ${g.toFixed(2)}`)}
    const base=G.pts.find(p=>G.walls[p.r].some(s=>s.holes.some(h=>h.t==='front')));if(!base){say(n,'нет точки у входа');continue}
    for(const p of G.pts){let q=null;if(p.fl===0)q=G.path(0,[base.x,base.z],[p.x,p.z]);else q=G.path(0,[base.x,base.z],G.lad.lo)&&(p.fl<2||G.path(1,G.lad.hi,G.lad.lo))&&G.path(p.fl,G.lad.hi,[p.x,p.z]);ways++;if(!q){say(n,`нет пути в «${G.rooms[p.r].n}» (${p.x.toFixed(1)}; ${p.z.toFixed(1)})`);continue}
      for(let i=1;i<q.length;i++){const[a,b]=[q[i-1],q[i]],m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);for(let j=1;j<m;j++)if(!G.ok(p.fl,a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m,.13)){say(n,`путь в «${G.rooms[p.r].n}» задевает стену или мебель`);i=99;break}}}
    /* мебель внутри комнаты и не пересекается */
    const Q=G.items.filter(i=>!i.flat&&i.k!=='leaf').map(i=>({i,...(i.x===undefined?rect(G.rooms[i.r],i.a,i.u,i.w,i.d,i.g||0):{x0:i.x-i.w/2,x1:i.x+i.w/2,z0:i.z-i.d/2,z1:i.z+i.d/2})}));
    Q.forEach((a,x)=>{const r=G.rooms[a.i.r];if(a.x0<r.x0-.01||a.x1>r.x1+.01||a.z0<r.z0-.01||a.z1>r.z1+.01)say(n,a.i.k+' вылезает из комнаты '+r.n);for(let y=x+1;y<Q.length;y++){const b=Q[y];if(a.i.fl===b.i.fl&&a.x0<b.x1-.005&&a.x1>b.x0+.005&&a.z0<b.z1-.005&&a.z1>b.z0+.005)say(n,`${a.i.k} и ${b.i.k} пересекаются`)}});
    if(c.ready==='eng')for(const r of G.rooms){const have=k=>G.items.some(i=>i.r===r.i&&k.split('|').includes(i.k));for(const[k,l]of{bed:['bed'],live:['kitchen','sofa','table|table2'],work:['desk'],bath:['wc','sink'],boil:['boiler'],ward:['racks'],store:['racks'],wash:['wash'],lounge:['sofa'],gym:['tread']}[r.k]?.map(k=>[k,k])||[])if(!have(k)){(miss[r.k+' без '+k]??=new Set).add(`${c.shape||''}${c.area}/${c.floors}(${(r.x1-r.x0).toFixed(1)}×${(r.z1-r.z0).toFixed(1)})`)}}
    if(c.ready==='box'&&G.items.length)say(n,'в коробке мебель');
    if(log&&c.ready==='eng'&&c.terrace&&!c.guest&&[80,100,140,250].includes(c.area))for(const r of G.rooms)console.log(n,r.n,r.s,'м²:',G.items.filter(i=>i.r===r.i).map(i=>i.k+(i.flat?'':' '+i.w)).join(', '),'| точек',G.pts.filter(p=>p.r===r.i).length)}
  fs.rmSync(dir,{recursive:true,force:true});process.send({houses,points,ways,bad,miss:Object.entries(miss).map(([k,s])=>[k,[...s]])});return;
  function end(){for(const k in miss)console.log('не поместилось:',k,[...miss[k]].slice(0,8).join(' '),miss[k].size>8?'и ещё '+(miss[k].size-8):'');
  if(bad.length){console.log([...new Set(bad)].slice(0,25).join('\n'));console.log('ошибок:',bad.length);process.exit(1)}
  console.log(`прогулка сходится: ${houses} домов, ${points} точек, ${ways} путей`)}})();
