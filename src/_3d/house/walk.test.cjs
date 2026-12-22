/* Прогулка: в каждой комнате есть где встать, точки не в стенах и мебели, между всеми точками можно пройти, мебель не закрывает двери и окна.
   node _3d/house/walk.test.cjs [подробно] */
const path=require('path'),fs=require('fs'),os=require('os');
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'walk-')),out=path.join(dir,'w.cjs');
  await require('esbuild').build({stdin:{contents:"export*from'./plan.js';export*from'./layout.js'",resolveDir:__dirname},bundle:true,format:'cjs',platform:'node',outfile:out,logLevel:'error'});
  const{plan,tour,rect,BODY}=require(out),bad=[],say=(n,t)=>bad.push(n+': '+t),log=process.argv[2];let houses=0,points=0,ways=0;const miss={};
  const html=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8');
  const cases=[];for(let area=80;area<=250;area+=5)for(const floors of area<100?[1]:[1,2])for(const guest of[false,true])for(const ready of['eng','box'])for(const extra of[0,1])cases.push({area,floors,guest,ready,terrace:!!extra,garage:!!extra,sauna:!!extra});
  if(!/PROJ/.test(html))say('страница','нет списка проектов');
  for(const c of cases){houses++;const P=plan(c),n=`${c.area}/${c.floors}${c.guest?' гости':''} ${c.ready}`,G=tour(P);points+=G.pts.length;
    G.rooms.forEach(r=>{if(!G.pts.some(p=>p.r===r.i))say(n,'негде встать: '+r.n+' '+r.s+' м²')});
    for(const p of G.pts){const g=G.gap(p);if(g<.235)say(n,`точка ${p.id} в «${G.rooms[p.r].n}» слишком близко: ${g.toFixed(2)}`)}
    const base=G.pts.find(p=>G.rooms[p.r].k==='hall');if(!base){say(n,'нет точки у входа');continue}
    for(const p of G.pts){let q=null;if(p.fl===0)q=G.path(0,[base.x,base.z],[p.x,p.z]);else q=G.path(0,[base.x,base.z],[G.lad.x,G.lad.z0])&&G.path(1,[G.lad.x,G.lad.z1],[p.x,p.z]);ways++;if(!q){say(n,`нет пути в «${G.rooms[p.r].n}» (${p.x.toFixed(1)}; ${p.z.toFixed(1)})`);continue}
      for(let i=1;i<q.length;i++){const[a,b]=[q[i-1],q[i]],m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);for(let j=1;j<m;j++)if(!G.ok(p.fl,a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m,.13)){say(n,`путь в «${G.rooms[p.r].n}» задевает стену или мебель`);i=99;break}}}
    /* мебель внутри комнаты и не пересекается */
    const Q=G.items.filter(i=>!i.flat&&i.k!=='leaf').map(i=>({i,...(i.x===undefined?rect(G.rooms[i.r],i.a,i.u,i.w,i.d,i.g||0):{x0:i.x-i.w/2,x1:i.x+i.w/2,z0:i.z-i.d/2,z1:i.z+i.d/2})}));
    Q.forEach((a,x)=>{const r=G.rooms[a.i.r];if(a.x0<r.x0-.01||a.x1>r.x1+.01||a.z0<r.z0-.01||a.z1>r.z1+.01)say(n,a.i.k+' вылезает из комнаты '+r.n);for(let y=x+1;y<Q.length;y++){const b=Q[y];if(a.i.fl===b.i.fl&&a.x0<b.x1-.005&&a.x1>b.x0+.005&&a.z0<b.z1-.005&&a.z1>b.z0+.005)say(n,`${a.i.k} и ${b.i.k} пересекаются`)}});
    if(c.ready==='eng')for(const r of G.rooms){const have=k=>G.items.some(i=>i.r===r.i&&k.split('|').includes(i.k));for(const[k,l]of{bed:['bed'],live:['kitchen','sofa','table|table2'],work:['desk'],bath:['wc','sink'],boil:['boiler'],ward:['racks']}[r.k]?.map(k=>[k,k])||[])if(!have(k)){(miss[r.k+' без '+k]??=new Set).add(`${c.area}/${c.floors}(${r.s} м²)`)}}
    if(c.ready==='box'&&G.items.length)say(n,'в коробке мебель');
    if(log&&c.ready==='eng'&&c.terrace&&!c.guest&&[80,100,140,250].includes(c.area))for(const r of G.rooms)console.log(n,r.n,r.s,'м²:',G.items.filter(i=>i.r===r.i).map(i=>i.k+(i.flat?'':' '+i.w)).join(', '),'| точек',G.pts.filter(p=>p.r===r.i).length)}
  fs.rmSync(dir,{recursive:true,force:true});
  for(const k in miss)console.log('не поместилось:',k,[...miss[k]].slice(0,8).join(' '),miss[k].size>8?'и ещё '+(miss[k].size-8):'');
  if(bad.length){console.log([...new Set(bad)].slice(0,25).join('\n'));console.log('ошибок:',bad.length);process.exit(1)}
  console.log(`прогулка сходится: ${houses} домов, ${points} точек, ${ways} путей`)})();
