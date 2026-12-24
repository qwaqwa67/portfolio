/* node _3d/house/price.test.cjs — контрольные цены из задания, берёт расчёт прямо из house/index.html */
const fs=require('fs'),path=require('path'),assert=require('assert');const t=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1];
const window={};new Function('window',t)(window);const{calc,stages,DEF}=window.HOUSE,o={area:120,floors:2,walls:'gas',roof:'gable',facade:'plaster',extra:[]};
assert.equal(calc({...o,ready:'box'}).sum,118700);assert.equal(calc({...o,ready:'warm'}).sum,161900);assert.equal(calc({...o,ready:'eng'}).sum,202700);assert.equal(calc({...o,ready:'eng',extra:['terrace']}).sum,212200);
assert.equal(stages(DEF).reduce((a,b)=>a+b),calc(DEF).sum);console.log('цены сходятся: 118 700 / 161 900 / 202 700 / 212 200');
/* сроки: дом из примера 26 недель, без инженерии и фасада короче */
const{term,fix}=window.HOUSE;assert.deepEqual(term(DEF).w,[1,4,5,3,7,6]);assert.equal(term({...DEF,ready:'box'}).sum,13);assert.equal(term({...DEF,ready:'warm'}).sum,20);
/* дом первого экрана и его комплектации; у обычного дома в адресе нет новых полей */
{const{SHOW,toQ,fromQ,fix}=window.HOUSE;assert.deepEqual(fix(SHOW),SHOW);assert.equal(calc(SHOW).sum,585056);assert.equal(calc({...SHOW,ready:'warm'}).sum,489856);assert.equal(calc({...SHOW,ready:'box'}).sum,334876);assert.deepEqual(term(SHOW).w,[1,5,14,4,12,8]);assert.deepEqual(stages(SHOW),[3500,58800,196476,66600,0,164480,95200]);
 assert.deepEqual(fromQ(toQ(SHOW)),SHOW);assert.deepEqual(Object.keys(toQ(DEF)).sort(),['cf','ck','d','e','f','g','k','n','s','st']);console.log('дом 280: 585 056, 44 недели')}
/* контрольные дома больших форм: посчитаны отдельно от сайта */
{const{fix,calc,term,SHOW,dims,landT,layers,stages}=window.HOUSE,T=[
 [{shape:'rect',area:300,floors:2},501500,44],[{shape:'rect',area:600,floors:3,roof:'flat'},917500,59],[{shape:'ell',area:250,floors:2},442900,39],[{shape:'uu',area:400,floors:1,roof:'flat'},816500,58],
 [{shape:'ell',area:360,floors:2,walls:'ceram',facade:'brick',extra:['terrace','garage2']},814152,56],[{shape:'rect',area:300,floors:3,facade:'wood',win:'pano',extra:['terrace','garage']},586000,46],
 [{shape:'uu',area:600,floors:2,walls:'ceram',roof:'flat',win:'pano',acc:'wood',extra:['terrace','garage2','sauna','pool','deck','light']},1496620,81]];let n=0;
 for(const[x,sum,w]of T){const o=fix({walls:'gas',roof:'gable',facade:'plaster',ready:'eng',extra:[],...x});for(const k in x)assert.deepEqual(o[k],x[k],k+' изменилось само: '+JSON.stringify(x));assert.equal(calc(o).sum,sum,JSON.stringify(x));assert.equal(term(o).sum,w,JSON.stringify(x));assert.equal(stages(o).reduce((a,b)=>a+b),sum);assert.equal(layers(o).reduce((a,b)=>a+b.v,0),sum);n++}
 /* размеры и земля */
 const D=(x,...v)=>{const d=dims(fix({extra:[],...x}));assert.deepEqual([d.L,d.D,d.B,d.C,d.yard].map(q=>+q.toFixed(2)),v,JSON.stringify(x))};
 D({shape:'rect',area:600,floors:3},16.5,12,0,0,0);D({shape:'shift',area:280},18.6,8.7,0,0,0);D({shape:'ell',area:360,floors:2},19.5,7.5,6.3,5.4,0);D({shape:'uu',area:600,floors:2},27.6,8.4,6.3,5.4,15);
 const L=(x,s)=>assert.equal(landT(fix(x)),s);L({area:120,extra:['terrace']},'Поместится на 6 сотках');L({...SHOW,extra:['terrace']},'Поместится на 6 сотках');L({shape:'ell',area:360,floors:2,extra:['terrace','garage2']},'Нужно примерно от 8 соток');L({shape:'uu',area:600,floors:2,roof:'flat',extra:['terrace','garage2','sauna','pool','deck','light']},'Нужно примерно от 14 соток');
 console.log('большие дома сходятся: '+n+' цен и сроков, 4 размера, 4 участка')}
/* готовые проекты: картинка есть, чертёж совпадает с площадью и этажами */
const h=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8'),PROJ=new Function('H','return '+h.match(/const PROJ=(\[[\s\S]*?\n \{id:'rodnya'[\s\S]*?\}\]);/)[1])(window.HOUSE),PL=JSON.parse(h.match(/\/\*PLANS\*\/([\s\S]*?)\/\*\/PLANS\*\//)[1]);assert.equal(PROJ.length,12);
for(const p of PROJ){const o=fix({ready:'eng',...p.o}),d=PL[p.id];for(const k in p.o)assert.deepEqual(o[k],p.o[k],p.id+' '+k);assert(d,p.id+': нет чертежа, запустите projects.cjs');{/* площадь по контурам этажей; у старых проектов контур — прямоугольник */const S=d.o?d.o.reduce((n,q)=>n+Math.abs(q.reduce((m,a,i)=>{const b=q[(i+1)%q.length];return m+a[0]*b[1]-b[0]*a[1]},0))/2,0):d.L*d.W*o.floors;assert(Math.abs(S-o.area)<o.area*.04,p.id+': площадь чертежа '+S)}/* у дома со сдвигом комнаты появятся на шаге 2 */if(o.shape==='rect')assert.equal(Math.max(...d.rm.map(r=>r[0]))+1,o.floors);assert(fs.existsSync(path.join(__dirname,'../../_foto/house/proj-'+p.id+'-n.jpg')),p.id+': нет вечерней картинки');assert(fs.existsSync(path.join(__dirname,'../../_foto/house/proj-'+p.id+'.jpg')),p.id+': нет картинки');assert(h.includes('proj-'+p.id+' '),p.id+': нет в списке фото')}
/* картинку первой карточки каталога страница грузит заранее: это должен быть самый доступный дом */
assert.equal(h.match(/if\(c\)m=\[0,'(\w+)'\]/)[1],[...PROJ].sort((x,y)=>calc(fix({ready:'eng',...x.o})).sum-calc(fix({ready:'eng',...y.o})).sum)[0].id,'первая карточка каталога и предзагрузка разошлись');
console.log('сроки, проекты и чертежи сходятся: '+PROJ.map(p=>p.id+' '+calc(fix({ready:'eng',...p.o})).sum).join(', '));
