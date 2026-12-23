/* Дом по слоям: на сколько поднят каждый слой, где его границы и что лежит под пальцем. Слои совпадают со строками HOUSE.layers на странице */
import{Y0,FAC}from'./plan.js';
import{volumes}from'./hands.js';
import{io,seg}from'./util.js';
/* какая секция дома едет с каким слоем; остальные стоят на земле */
export const LAYER={shell:'walls',win:'facade',facade:'facade',out:'facade',roof:'roof',snow:'roof'};
const full=P=>{const h=P.wallTop-Y0,box=P.ready==='box',tent=P.roof==='gable'?P.rise*.62:0,w=1.3,f=box?0:w+h+1.7,r=(box?w:f)+1.2+tent;return{walls:w,facade:f,roof:r}};
/* e — 0 собран, 1 разобран. Крыша уходит первой и возвращается последней, поэтому слои не проходят друг сквозь друга */
export const lifts=(P,e)=>{const o=full(P);return{walls:o.walls*io(seg(e,.34,1)),facade:o.facade*io(seg(e,.14,.94)),roof:o.roof*io(seg(e,0,.86))}};
/* границы слоя [x0,x1,y0,y1,z0,z1] */
export const bounds=(P,k,o)=>{const e=k==='facade'||k==='roof'?FAC:0,x=P.L/2+e,z=P.W/2+e,q={terrace:P.ter,garage:P.gar,garage2:P.gar,sauna:P.sau,pool:P.wat}[k];
  if(q)return[q.x0,q.x1,0,k==='terrace'?1.2:k==='pool'?.2:k==='sauna'?P.sau.h+2:2.95,q.z0,q.z1];
  if(k==='base')return[-x-.7,x+.7,0,Y0,-z-.7,z+.7];
  if(k==='roof')return[-x-P.ov,x+P.ov,P.wallTop-.1+o.roof,(P.roof==='flat'?Math.max(P.top1,P.wallTop+1.3)+.1:P.ridge+1.05)+o.roof,-z-P.ov,z+P.ov];
  return[-x,x,Y0+o[k],P.wallTop+o[k],-z,z]};
export const names=P=>['roof',...(P.ready==='box'?[]:['facade']),'walls','base',...(P.ter?['terrace']:[]),...(P.gar?[P.gar.k]:[]),...(P.sau?['sauna']:[]),...(P.wat?['pool']:[])];
/* объёмы для нажатий: те же, что у целого дома, но поднятые вместе со слоем */
export const lifted=P=>{const o=lifts(P,1),up=(v,k,y)=>({k,f:v.f.map(([a,b,c,d])=>[a,b,c,d+b*y])}),V=[];
  for(const v of volumes(P)){if(v.k==='wall'){V.push(up(v,'walls',o.walls));if(P.ready!=='box')V.push(up(v,'facade',o.facade))}else if(v.k==='roof')V.push(up(v,'roof',o.roof));else if(v.k!=='base')V.push(v)}
  const b=bounds(P,'base',o);V.push({k:'base',f:[[1,0,0,b[1]],[-1,0,0,-b[0]],[0,1,0,Y0],[0,-1,0,0],[0,0,1,b[5]],[0,0,-1,-b[4]]]});return V};
