/* node _3d/house/price.test.cjs — контрольные цены из задания, берёт расчёт прямо из house/index.html */
const fs=require('fs'),path=require('path'),assert=require('assert');const t=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1];
const window={};new Function('window',t)(window);const{calc,stages,DEF}=window.HOUSE,o={area:120,floors:2,walls:'gas',roof:'gable',facade:'plaster',extra:[]};
assert.equal(calc({...o,ready:'box'}).sum,118700);assert.equal(calc({...o,ready:'warm'}).sum,161900);assert.equal(calc({...o,ready:'eng'}).sum,202700);assert.equal(calc({...o,ready:'eng',extra:['terrace']}).sum,212200);
assert.equal(stages(DEF).reduce((a,b)=>a+b),calc(DEF).sum);console.log('цены сходятся: 118 700 / 161 900 / 202 700 / 212 200');
