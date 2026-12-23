/* Готовые проекты: node _3d/house/projects.cjs → картинки src/_foto/house/proj-<id>.jpg и ночные proj-<id>-n.jpg (1600×1000) и размеры планировок между метками PLANS в house/index.html.
   Запускать после правки PROJ, сцены или plan.js; можно только нужные: node _3d/house/projects.cjs dom300 dom600. Дома берутся из самой страницы. */
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
const F=path.join(__dirname,'../../house/index.html'),OUT=path.join(__dirname,'../../_foto/house');
(async()=>{let t=fs.readFileSync(F,'utf8');const w={};new Function('window',t.match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(w);const H=w.HOUSE,PROJ=new Function('H','return '+t.match(/const PROJ=(\[[\s\S]*?\n \{id:'rodnya'[\s\S]*?\}\]);/)[1])(H);
 const code=await require('../build.cjs')('house'),plan=(await require('esbuild').build({entryPoints:[path.join(__dirname,'plan.js')],bundle:true,format:'cjs',write:false})).outputFiles[0].text,m={exports:{}};new Function('module','exports',plan)(m,m.exports);
 const r=v=>Math.round(v*100)/100,box=q=>q&&[q.x0,q.x1,q.z0,q.z1].map(r),D={};
 for(const p of PROJ){const P=m.exports.plan(H.to3D({...H.fix({ready:'eng',...p.o}),guest:p.guest}));const nw=P.wells.length||P.B,E=f=>P.fp.map((_,k)=>f(k)),pt=o=>E(k=>m.exports.outline(P,k,o).map(q=>q.map(r)));
  D[p.id]={L:r(P.L),W:r(P.W),op:P.op.map(o=>[o.side,o.fl,r(o.u),r(o.w),o.type]),wl:P.inner.map(q=>[q.fl,q.ax,r(q.c),r(q.a),r(q.b),q.doors.map(r)]),rm:P.rooms.filter(q=>q.n).map(q=>[q.fl,q.n,r(q.x0),r(q.x1),r(q.z0),r(q.z1),q.s]),...(P.ter?{ter:box(P.ter)}:{}),
   /* новые формы: контуры этажей снаружи и внутри, где какая стена, лестница с двумя маршами, второй свет и ограждения */
   ...(nw?{o:pt(0),i:pt(-.3),sd:E(k=>Object.fromEntries(Object.entries(m.exports.SIDE(P,k)).map(([n,s])=>[n,[r(s.c),r(s.p),s.ax,s.n]]))),...(P.stair?{s2:[...box(P.stair),P.stair.ax,P.stair.s]}:{}),...(P.void.length?{vd:P.void.map(q=>[q.fl,...box(q.in)])}:{}),...(P.rail.length?{rl:P.rail.map(q=>[q.fl,q.ax,r(q.c),r(q.a),r(q.b)])}:{})}
    :P.stair?{st:[r(P.stair.x0),r(P.stair.x1),r(P.stair.z0),P.stair.n,r(P.stair.st)]}:{})}}
 fs.writeFileSync(F,t.replace(/\/\*PLANS\*\/[\s\S]*?\/\*\/PLANS\*\//,()=>'/*PLANS*/'+JSON.stringify(D)+'/*/PLANS*/'));
 if(process.argv.includes('--plans'))return console.log('планировки обновлены');
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),e=await b.newPage(),only=process.argv.slice(2).filter(a=>a[0]!=='-'),q=PROJ.filter(p=>!only.length||only.includes(p.id)),all=q.length;
 await Promise.all([0,1,2].map(async()=>{for(let p;p=q.shift();){const g=await b.newPage({viewport:{width:800,height:500}});await g.setContent('<body style="margin:0"><div id=b style="position:relative;width:800px;height:500px"></div>');await g.addScriptTag({content:code});
  /* снимаем вдвое крупнее и уменьшаем: края ровные */
  const u=await g.evaluate(async c=>{const a=await House3D.studio(document.getElementById('b'),{cfg:c,shot:true});return[a.shot(3200,2000,.95),a.shot(3200,2000,.95,'image/jpeg',{el:-1.5,az:120,morn:false})]},H.to3D({...H.fix({ready:'eng',...p.o}),guest:p.guest}));
  for(const[i,k]of['','-n'].entries()){const d=await e.evaluate(async s=>{const i=new Image;i.src=s;await i.decode();const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,1600,1000);return c.toDataURL('image/jpeg',.92)},u[i]);
  fs.writeFileSync(path.join(OUT,'proj-'+p.id+k+'.jpg'),Buffer.from(d.split(',')[1],'base64'))}await g.close()}}));
 await b.close();console.log('готово:',all,'проектов')})().catch(x=>{console.error(x);process.exit(1)});
