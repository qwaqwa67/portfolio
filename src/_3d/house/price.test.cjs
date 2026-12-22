/* node _3d/house/price.test.cjs — контрольные цены из задания, берёт расчёт прямо из house/index.html */
const fs=require('fs'),path=require('path'),assert=require('assert');const t=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1];
const window={};new Function('window',t)(window);const{calc,stages,DEF}=window.HOUSE,o={area:120,floors:2,walls:'gas',roof:'gable',facade:'plaster',extra:[]};
assert.equal(calc({...o,ready:'box'}).sum,118700);assert.equal(calc({...o,ready:'warm'}).sum,161900);assert.equal(calc({...o,ready:'eng'}).sum,202700);assert.equal(calc({...o,ready:'eng',extra:['terrace']}).sum,212200);
assert.equal(stages(DEF).reduce((a,b)=>a+b),calc(DEF).sum);console.log('цены сходятся: 118 700 / 161 900 / 202 700 / 212 200');
/* сроки: дом из примера 26 недель, без инженерии и фасада короче */
const{term,fix}=window.HOUSE;assert.deepEqual(term(DEF).w,[1,4,5,3,7,6]);assert.equal(term({...DEF,ready:'box'}).sum,13);assert.equal(term({...DEF,ready:'warm'}).sum,20);
/* готовые проекты: картинка есть, чертёж совпадает с площадью и этажами */
const h=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8'),PROJ=new Function('return '+h.match(/const PROJ=(\[[\s\S]*?\n \{id:'rodnya'[\s\S]*?\}\]);/)[1])(),PL=JSON.parse(h.match(/\/\*PLANS\*\/([\s\S]*?)\/\*\/PLANS\*\//)[1]);assert.equal(PROJ.length,8);
for(const p of PROJ){const o=fix({ready:'eng',...p.o}),d=PL[p.id];for(const k in p.o)assert.deepEqual(o[k],p.o[k],p.id+' '+k);assert(d,p.id+': нет чертежа, запустите projects.cjs');assert(Math.abs(d.L*d.W*o.floors-o.area)<o.area*.04,p.id+': площадь чертежа '+d.L*d.W*o.floors);assert.equal(Math.max(...d.rm.map(r=>r[0]))+1,o.floors);assert(fs.existsSync(path.join(__dirname,'../../_foto/house/proj-'+p.id+'.jpg')),p.id+': нет картинки');assert(h.includes('proj-'+p.id+' '),p.id+': нет в списке фото')}
console.log('сроки, проекты и чертежи сходятся: '+PROJ.map(p=>p.id+' '+calc(fix({ready:'eng',...p.o})).sum).join(', '));
