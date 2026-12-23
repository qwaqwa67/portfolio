/* node _3d/house/layers.test.cjs — сумма подписей в разобранном доме равна цене любого дома; сторона фасада не теряется и на цену не влияет */
const fs=require('fs'),path=require('path'),assert=require('assert');const t=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1];
const window={};new Function('window',t)(window);const H=window.HOUSE,{R}=H,ex=Object.keys(R.extra);let n=0;
const all=()=>{for(let area=80;area<=250;area+=5)for(const floors of[1,2])for(const walls in R.walls)for(const roof in R.roof)for(const facade in R.facade)for(const ready in R.ready)for(let m=0;m<8;m++){
  const o=H.fix({area,floors,walls,roof,facade,ready,fc:1+area%5,rc:1+area%4,face:area/5%8,extra:ex.filter((_,i)=>m>>i&1)}),L=H.layers(o),c=H.calc(o);
  assert.equal(L.reduce((a,x)=>a+x.v,0),c.sum,JSON.stringify(o));assert(L.every(x=>x.v>0&&x.l.length&&x.n&&x.m),JSON.stringify(o));assert.equal(L.reduce((a,x)=>a+x.l.length,0),c.lines.length);
  assert.equal(L.some(x=>x.k==='facade'),ready!=='box');assert.equal(new Set(L.map(x=>x.k)).size,L.length);n++}};
/* второй этаж со сдвигом: все площади, наборы и отделка */
const shift=()=>{for(let area=140;area<=520;area+=5)for(const walls in R.walls)for(const facade in R.facade)for(const ready in R.ready)for(const win of['std','pano'])for(const acc of['none','wood'])for(let m=0;m<32;m++){const o=H.fix({shape:'shift',area,floors:2,walls,roof:'hip',facade,ready,win,acc,fc:1,rc:1,extra:ex.filter((_,i)=>m>>i&1)}),L=H.layers(o);assert(o.area>=160&&o.area<=500&&o.roof==='flat'&&o.floors===2);assert.equal(L.reduce((a,x)=>a+x.v,0),H.calc(o).sum,JSON.stringify(o));assert.equal(H.stages(o).reduce((a,b)=>a+b),H.calc(o).sum);assert.deepEqual(H.fromQ(Object.fromEntries(Object.entries(H.toQ(o)).map(([k,v])=>[k,String(v)]))),o);n++}};
all();shift();/* владелец поменял все цены в кабинете */for(const p of H.PR)assert(H.setP(p[0],Math.round(H.getP(p[0])*1.37)+3));all();
/* сторона света: ссылка, старые записи без неё, мусор */
for(let face=0;face<8;face++){const o=H.fix({...H.DEF,face}),q=H.toQ(o);assert.equal(q.n,face);assert.deepEqual(H.fromQ(Object.fromEntries(Object.entries(q).map(([k,v])=>[k,String(v)]))),o);assert.equal(H.to3D(o).face,face);assert.equal(H.calc(o).sum,H.calc(H.DEF).sum)}
const old=H.toQ(H.DEF);delete old.n;assert.equal(H.fromQ(old).face,5);for(const x of[undefined,null,'','99','-1','abc'])assert.equal(H.fix({...H.DEF,face:x}).face,5);
console.log('слои сходятся с ценой: '+n+' домов, 8 сторон света');
