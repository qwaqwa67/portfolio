/* node _3d/house/layers.test.cjs — сумма подписей в разобранном доме равна цене любого дома; сторона фасада не теряется и на цену не влияет */
const fs=require('fs'),path=require('path'),assert=require('assert');const t=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1];
const window={};new Function('window',t)(window);const H=window.HOUSE,{R}=H,ex=Object.keys(R.extra);let n=0;
const one=x=>{const o=H.fix(x),L=H.layers(o),c=H.calc(o),s=JSON.stringify(o);
  assert.equal(L.reduce((a,x)=>a+x.v,0),c.sum,s);assert.equal(H.stages(o).reduce((a,b)=>a+b),c.sum,s);assert(L.every(x=>x.v>0&&x.l.length&&x.n&&x.m),s);assert.equal(L.reduce((a,x)=>a+x.l.length,0),c.lines.length);
  assert.equal(L.some(x=>x.k==='facade'),o.ready!=='box');assert.equal(new Set(L.map(x=>x.k)).size,L.length);assert(c.sum>0&&H.term(o).w.every(w=>w>=0));n++;return o};
/* обычные дома: каждая площадь, этажи, стены, крыша, фасад, готовность и пристройки */
const all=()=>{for(let area=80;area<=250;area+=10)for(const floors of[1,2])for(const walls in R.walls)for(const roof in R.roof)for(const facade in R.facade)for(const ready in R.ready)for(let m=0;m<8;m++)
  one({area,floors,walls,roof,facade,ready,fc:1+area%5,rc:1+area%4,face:area/5%8,extra:['terrace','garage','sauna'].filter((_,i)=>m>>i&1)})};
/* все формы: каждая площадь с шагом 5, этажи, крыши, комплектации и все наборы дополнений. Правила держатся, ссылка возвращает тот же дом */
const shapes=()=>{let k=0;const W=Object.keys(R.walls),F=Object.keys(R.facade),G=Object.keys(R.ready);for(const shape in H.SHAPE)for(let area=60;area<=620;area+=5)for(const floors of[1,2,3])for(const roof in R.roof)for(let m=0;m<128;m++){k++;
  const o=one({shape,area,floors,roof,walls:W[k%3],facade:F[k%3],ready:G[(k>>2)%3],win:k%2?'pano':'std',acc:['none','wood','dark'][(k>>3)%3],fc:1+k%5,rc:1+k%4,face:k%8,extra:ex.filter((_,i)=>m>>i&1)}),S=H.SHAPE[o.shape],l=S.lim[o.floors],s=JSON.stringify(o),h=e=>o.extra.includes(e);
  assert(o.shape===shape&&l&&o.area>=l[0]&&o.area<=l[1]&&o.area%5===0&&S.roof.includes(o.roof),s);assert(!(h('garage')&&h('garage2'))&&(o.area>=200||!h('garage2')&&!h('pool'))&&(o.roof==='flat'||!h('deck'))&&(o.area>=160&&o.floors>1||!h('light')),s);
  assert.deepEqual(H.fix(o),o,'fix меняет готовый дом: '+s);if(k%7===0)assert.deepEqual(H.fromQ(Object.fromEntries(Object.entries(H.toQ(o)).map(([k,v])=>[k,String(v)]))),o);
  const d=H.dims(o),a=(d.L*d.D-(shape==='shift'?2.4*d.W:0)+(shape==='uu'?2:1)*d.B*d.C)*o.floors;assert(Math.abs(a/o.area-1)<=.025,'площадь '+a.toFixed(1)+' вместо '+o.area+' '+s)}};
all();shapes();/* владелец поменял все цены в кабинете */for(const p of H.PR)assert(H.setP(p[0],Math.round(H.getP(p[0])*1.37)+3));all();
/* мусор в ссылке не ломает дом, а человек видит, что изменилось */
for(const q of[{s:'1e9',sh:'uu',e:'-3',k:'hip'},{s:'abc',sh:'zzz',e:'9'},{s:'300',sh:'ell',e:'1.4',d:'deck.pool.<b>'},{s:'0',sh:'shift',e:'3',k:'gable',w:'x',a:'y'},{s:'',sh:'__proto__',st:'constructor'}])one(H.fromQ(q));
{const x={...H.DEF,shape:'uu',area:150,roof:'hip',floors:3},o=H.fix(x);assert.equal(o.area,200);assert(H.told(x,o).replace(/\u00a0/g,' ').startsWith('Для буквы П нужно от 200 м², поставили 200.'),H.told(x,o));assert.equal(H.told(o,o),'')}
/* сторона света: ссылка, старые записи без неё, мусор */
for(let face=0;face<8;face++){const o=H.fix({...H.DEF,face}),q=H.toQ(o);assert.equal(q.n,face);assert.deepEqual(H.fromQ(Object.fromEntries(Object.entries(q).map(([k,v])=>[k,String(v)]))),o);assert.equal(H.to3D(o).face,face);assert.equal(H.calc(o).sum,H.calc(H.DEF).sum)}
const old=H.toQ(H.DEF);delete old.n;assert.equal(H.fromQ(old).face,5);for(const x of[undefined,null,'','99','-1','abc'])assert.equal(H.fix({...H.DEF,face:x}).face,5);
console.log('слои сходятся с ценой: '+n+' домов, 8 сторон света');
