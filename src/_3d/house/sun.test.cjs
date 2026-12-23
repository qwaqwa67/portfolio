/* node _3d/house/sun.test.cjs — солнце над Минском: восход, закат, полдень и 16:00 для трёх дат. Расчёт берёт прямо из house/index.html */
const fs=require('fs'),path=require('path'),assert=require('assert');const w={};new Function('window',fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8').match(/\/\*SUN\*\/([\s\S]*?)\/\*\/SUN\*\//)[1])(w);const{at,DAY,S,set,time,place,D}=w.SUN;
const near=(a,b,e,t)=>assert(Math.abs(a-b)<=e,`${t}: ${a.toFixed(1)}, а нужно ${b}`),hm=t=>{const[h,m]=t.split(':');return h*60+ +m};
for(const[k,up,dn,top,el,az]of[['summer','4:38','21:45',60,46,243],['autumn','7:00','19:03',35,24,230],['winter','9:28','16:50',13,4,219]]){const n=S[k][2],[a,b]=DAY[k];near(a,hm(up),3,k+' восход');near(b,hm(dn),3,k+' закат');
 near(Math.max(...[...Array(1440).keys()].map(m=>at(n,m).el)),top,1,k+' полдень');near(at(n,960).el,el,1,k+' 16:00 высота');near(at(n,960).az,az,1,k+' 16:00 сторона');near(place(k,time(k,.5)),.5,.001,k+' место на дуге')}
/* свет в сцене: фасад минус солнце. Фасад на юг, солнце на востоке — освещена правая стена */
assert(180-at(265,7.3*60).az>60);assert.equal(set(at(265,900).el,false),'day');assert.equal(set(-.8,true),'dawn');assert.equal(set(2,false),'dusk');assert.equal(set(at(172,time('summer',1)).el,false),'night');assert.equal(set(9.5,false,'day'),'day');assert.equal(set(4.9,false,'day'),'day');assert.equal(set(4.9,false,'dusk'),'dusk');assert(D<1);
console.log('солнце сходится: '+Object.keys(S).map(k=>S[k][1]+' '+DAY[k].map(w.SUN.hm).join('–')).join(', '));
