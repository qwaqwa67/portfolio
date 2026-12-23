/* Готовые проекты для камеры на Android: системный просмотр открывает только файл по постоянному адресу.
   Сборка вызывает files(page, код ar.js): <id>.glb в настоящую величину и <id>-m.glb для стола. Дома берутся из PROJ самой страницы */
const fs=require('fs'),path=require('path');
const list=()=>{const t=fs.readFileSync(path.join(__dirname,'../../house/index.html'),'utf8'),w={};new Function('window',t.match(/\/\*PRICE\*\/([\s\S]*?)\/\*\/PRICE\*\//)[1])(w);const H=w.HOUSE,P=new Function('H','return '+t.match(/const PROJ=(\[[\s\S]*?\n \{id:'rodnya'[\s\S]*?\}\]);/)[1])(H);
  /* дом со сдвигом в камеру пока не отдаём */return P.filter(p=>p.o.shape!=='shift').map(p=>[p.id,H.to3D({...H.fix({ready:'eng',...p.o}),guest:p.guest})])};
module.exports={list,async files(page,code){await page.setContent('<body></body>');await page.addScriptTag({content:code});const out=[];
  for(const[id,c]of list()){const r=await page.evaluate(async c=>{const M=await HouseAR.make(c),s=u=>{let q='';for(let i=0;i<u.length;i+=8192)q+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(q)};return[s(HouseAR.glb(M)),s(HouseAR.glb(M,{table:true}))]},c);r.forEach((d,i)=>out.push([id+(i?'-m':'')+'.glb',Buffer.from(d,'base64')]))}return out}};
