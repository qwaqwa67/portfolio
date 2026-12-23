/* Большие дома: все формы, площади через 5 м² и этажи. Размеры те же, что считает страница, комнаты по списку, у жилых комнат есть окна, двери ведут в комнаты, лестница на всех этажах на одном месте.
   node _3d/house/shape.test.cjs [подробно] */
const path=require('path'),fs=require('fs'),os=require('os');
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'shape-')),out=path.join(dir,'s.cjs');
  await require('esbuild').build({stdin:{contents:"export*from'./plan.js';export{NEED,tiny}from'./rooms.js';export{clash,trees}from'./yard.js'",resolveDir:__dirname},bundle:true,format:'cjs',platform:'node',outfile:out,logLevel:'error'});
  const{plan,NEED,tiny,SIDES,rects,T,clash,trees,inHouse}=require(out),html=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8'),window={};new Function('window','localStorage',html.match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(window,{getItem:()=>null,setItem(){}});const H=window.HOUSE,bad=new Map;let houses=0,rooms=0,cur='';const say=t=>{const L=bad.get(t)||bad.set(t,[]).get(t);L.push(cur)};
  const LIM={live:[3.4,24],bed:[2.7,10],bath:[1.35,3.5],work:[2.15,6.9],boil:[1.3,2.95],wash:[1.3,2.95],ward:[1.3,2.5],store:[1.15,1.95],lounge:[3.3,13.9],gym:[3.1,13.9]};
  for(const shape in H.SHAPE)for(const fl in H.SHAPE[shape].lim)for(let area=H.SHAPE[shape].lim[fl][0];area<=H.SHAPE[shape].lim[fl][1];area+=5)for(const light of+fl>1&&area>=160?[0,1]:[0])for(const win of['std','pano']){
    if(shape==='rect'&&fl<3&&area<=250&&(!light||area<160))continue;const o=H.fix({...H.DEF,shape,floors:+fl,area,roof:H.SHAPE[shape].roof[0],win,extra:['terrace',...(light?['light']:[])]}),P=plan(H.to3D(o)),d=H.dims(o);houses++;cur=`${shape} ${area}/${fl}${light?' свет':''}`;
    for(const k of['L','W','D','B','C','yard'])if(Math.abs((P[k]||0)-(d[k]||0))>.001)say(`размер ${k} не совпал со страницей`);
    const S=P.fp.reduce((a,_,f)=>a+rects(P,f).reduce((s,q)=>s+(q.x1-q.x0)*(q.z1-q.z0),0),0);if(Math.abs(S/area-1)>.025)say('площадь');
    for(const e of P.err)say(e.replace(/\d+\.\d+/g,'N'));
    const n=NEED(P),cnt=k=>P.rooms.filter(r=>r.k===k).length;if(cnt('bed')<n.bed-light)say(`спален ${cnt('bed')} из ${n.bed}`);if(cnt('bath')<n.bath)say(`санузлов ${cnt('bath')} из ${n.bath}`);for(const k of['live','boil',...(light?n.x.filter(k=>k==='wash'):n.x)])if(!cnt(k))say('нет: '+k);
    if(+fl>1&&!P.rooms.some(r=>!r.fl&&r.k==='bed')&&!tiny(P)&&!(shape==='ell'&&area/fl<98))say('внизу нет спальни');
    if(P.op.filter(o=>o.type==='door').length!==1)say('дверей снаружи '+P.op.filter(o=>o.type==='door').length);if(P.op.filter(o=>o.type==='slide').length!==1)say('раздвижных дверей '+P.op.filter(o=>o.type==='slide').length);
    const SS=SIDES(P);
    for(const r of P.rooms){rooms++;const w=r.x1-r.x0,l=r.z1-r.z0,m=Math.min(w,l),M=Math.max(w,l),q=LIM[r.k];if(q){if(m<q[0]-.001)say(`${r.n} узкая: ${m.toFixed(1)}`);if(w*l<q[1])say(`${r.n} мала: ${(w*l).toFixed(1)}`);if(M/m>(['bed','work','lounge','gym'].includes(r.k)?2.65:2.75)&&r.k!=='live')say(`${r.n} длинная: ${(M/m).toFixed(1)}`);if(w*l>({bath:15,boil:15,wash:12,ward:17,store:15}[r.k]||99))say(`${r.n} велика: ${Math.round(w*l)}`)}
      /* окна и двери */const win=P.op.some(o=>{if(o.fl!==r.fl)return false;const s=SS[o.fl][o.side],[x,z]=s.at(o.u,-T);return x>r.x0-.06&&x<r.x1+.06&&z>r.z0-.06&&z<r.z1+.06});if(!win&&['live','lounge','bed','work','gym'].includes(r.k))say('нет окна: '+r.n);
      const near=P.inner.some(w=>w.fl===r.fl&&w.doors.some(d=>{const[x,z]=w.ax?[w.c,d]:[d,w.c];return x>r.x0-.15&&x<r.x1+.15&&z>r.z0-.15&&z<r.z1+.15}));if(!near&&r.n)say('нет двери: '+r.n)}
    for(let i=0;i<P.rooms.length;i++)for(let j=i+1;j<P.rooms.length;j++){const a=P.rooms[i],b=P.rooms[j];if(a.fl===b.fl&&a.x0<b.x1-.01&&a.x1>b.x0+.01&&a.z0<b.z1-.01&&a.z1>b.z0+.01)say(`${a.n||a.k} и ${b.n||b.k} пересекаются`)}
    /* окна: внутри своей стены, не наезжают друг на друга и на перегородки */
    for(const o of P.op){const s=SS[o.fl][o.side];if(Math.abs(o.u)+o.w/2>s.len/2-.29)say(`окно у угла: ${o.side}`);for(const p of P.op)if(p!==o&&p.fl===o.fl&&p.side===o.side&&Math.abs(p.u-o.u)<(p.w+o.w)/2+.15)say(`окна рядом: ${o.side}`);
      for(const w of P.inner)if(w.fl===o.fl&&w.ax!==s.ax){const e=s.ax?w.c-s.c:w.c-s.c,t=s.p-s.n*T;if(Math.abs((s.n>0?w.b:w.a)-t)<.12&&Math.abs(e-o.u)<o.w/2+.08)say(`перегородка в окне: ${o.side} ${o.type}`)}}
    /* лестница */if(+fl>1&&!P.stair)say('нет лестницы');
    if(process.argv[2]&&!light&&win==='std'&&area%100===0)console.log(cur,P.rooms.map(r=>`${r.fl+1}:${r.n} ${r.s}`).join(', '))}
  /* участок: все дополнения сразу, оба гаража, каждая крыша. Ничто не пересекается, труба не стоит на террасе, терраса у выхода из гостиной */
  let yards=0;for(const shape in H.SHAPE)for(const fl in H.SHAPE[shape].lim)for(let area=H.SHAPE[shape].lim[fl][0];area<=H.SHAPE[shape].lim[fl][1];area+=5)for(const roof of H.SHAPE[shape].roof)for(const g of['garage','garage2'])for(const light of+fl>1&&area>=160?[0,1]:[0]){
    const o=H.fix({...H.DEF,shape,floors:+fl,area,roof,extra:['terrace',g,'sauna','pool',...(roof==='flat'?['deck']:[]),...(light?['light']:[])]}),P=plan(H.to3D(o)),q=P.top,c=P.chim;yards++;cur=`${shape} ${area}/${fl} ${roof} ${g}${light?' свет':''}`;
    for(const b of clash(P))say(b);if(o.extra.includes('deck')&&shape!=='shift'){if(!q||q.x1-q.x0<2.4)say('терраса на крыше тесная: '+(q?(q.x1-q.x0).toFixed(1):'нет'));else if(c.x>q.x0-.4&&c.x<q.x1+.4&&c.z>q.z0-.4&&c.z<q.z1+.4)say('труба на террасе');if(P.box&&c.x>P.box.x0-.4&&c.x<P.box.x1+.4&&c.z<P.box.z1+.4)say('труба в надстройке');if(P.box&&P.stair&&(P.stair.x0<P.box.x0-.01||P.stair.x1>P.box.x1+.01))say('надстройка не над лестницей')}
    if(!inHouse(P,c.x,c.z,-.3,P.floors-1))say('труба мимо дома');if(P.ter.x0>P.slot.x0+.35||P.ter.x1<P.slot.x1-.35)say(`терраса не у выхода`);if(P.ter.x1-P.ter.x0<2.9)say('терраса узкая: '+(P.ter.x1-P.ter.x0).toFixed(1));for(const[k,x,z]of trees(P))if(inHouse(P,x,z,1))say('дерево у стены')}
  fs.rmSync(dir,{recursive:true,force:true});
  if(!houses)bad.set('не проверено ни одного дома',[]);
  if(bad.size){for(const[t,L]of[...bad].sort((a,b)=>b[1].length-a[1].length).slice(0,60))console.log(String(L.length).padStart(5),t,'|',[...new Set(L)].filter((_,i,a)=>i%Math.max(1,Math.ceil(a.length/5))===0).join('; '));console.log('домов',houses,'комнат',rooms,'участков',yards);process.exit(1)}
  console.log(`большие дома сходятся: ${houses} домов, ${rooms} комнат, ${yards} участков`)})();
