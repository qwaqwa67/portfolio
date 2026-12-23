/* Участок: котлован и плита, дорожка к дороге, подъезд, трава и деревья двора. Собирается заново, только когда меняется размер дома или пристройки */
import{Mesh,PlaneGeometry,MeshBasicMaterial,Color,DoubleSide,BoxGeometry,BufferGeometry,Float32BufferAttribute}from'three';
import{quat}from'./parts.js';
import{Y0,rects,strips,court}from'./plan.js';
import{zones,trees,ZR}from'./yard.js';
import{seg,lerp,io,rng}from'./util.js';
import{plate,lidGeo,groundMat,grass}from'./field.js';
import{grove,rodGeo,leafGeo,leafMat}from'./trees.js';
import{airy}from'./atmo.js';
const WOOD='#c49a6c',PAVE='#b9b8b3',PIT=-.55;
/* плитка 60 × 60 с тонким швом: сдвоенным рядом дорожка, широкой полосой подъезд */
export const tiles=(x0,x1,z0,z1,y,t0,o={})=>{const nx=Math.max(1,Math.round((x1-x0)/.6)),nz=Math.max(1,Math.round((z1-z0)/.6)),a=(x1-x0)/nx,b=(z1-z0)/nz,R=rng(nx*31+nz),L=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)L.push({x:x0+(i+.5)*a,y,z:z0+(j+.5)*b,sx:a-.012,sy:.07,sz:b-.012,c:o.c||PAVE,v:.965+R()*.07,t0:t0+j/nz*(o.dt||.012),t1:t0+j/nz*(o.dt||.012)+.008,dy:.4,mid:i>0&&j>0&&i<nx-1&&j<nz-1});return L};
export function*site(P,{b,inst,solid,lam,keep,tex,each,box,root,share=1,fixed}){
  const f0=P.fp[0],cx=f0.cx,hx=f0.L/2,hz=P.W/2,px=hx+.7,pz=hz+.7,F=quat(-Math.PI/2,0,0);
  const put=(g,m)=>{const q=new Mesh(keep(g),m);q.receiveShadow=true;root.add(q);return q};
  put(plate(cx,px,pz),keep(groundMat())).renderOrder=.5;
  /* дёрн над котлованом тает, под ним глина опускается до дна */
  const ml=keep(groundMat({transparent:true})),lid=put(lidGeo(cx,px,pz),ml);
  if(fixed){lid.visible=false}
  const clay=put(new PlaneGeometry(px*2,pz*2),lam({color:'#a98a68',map:tex.grain}));clay.rotation.x=-Math.PI/2;clay.position.x=cx;
  const wl=[[px*2,cx,-pz,0],[px*2,cx,pz,Math.PI],[pz*2,cx-px,0,Math.PI/2],[pz*2,cx+px,0,-Math.PI/2]].map(([w,x,z,r])=>{const q=put(new PlaneGeometry(w,-PIT),lam({color:'#8a6a4d',map:tex.grain,side:DoubleSide}));q.position.set(x,PIT/2,z);q.rotation.y=r;return q});
  each.push(p=>{lid.visible=p<.114;ml.opacity=1-seg(p,.1,.113);clay.visible=p>.1;clay.position.y=lerp(-.012,PIT,io(seg(p,.105,.13)));for(const q of wl)q.visible=p>.1&&p<.3});
  /* слои основания: каждый следующий чуть меньше, чтобы с края читался разрез */
  const layer=(inset,y0,y1,t0,t1,mat,stay)=>{const m=solid(px*2-inset*2,1,pz*2-inset*2,cx,0,0,mat);each.push(p=>{const k=io(seg(p,t0,t1)),h=(y1-y0)*k;m.visible=k>0&&(stay||p<.9);m.scale.y=Math.max(h,.001);m.position.y=y0+h/2})};
  layer(.02,PIT,PIT+.2,.134,.150,lam({color:'#d9c7a2',map:tex.grain}));layer(.2,PIT+.2,PIT+.4,.148,.164,lam({color:'#a9acad',map:tex.gravel}));layer(.4,PIT+.4,PIT+.5,.162,.176,lam({color:'#c4c1b8'}));
  const conM=lam({color:'#7d7f80',map:tex.conc}),gm=keep(groundMat()),wet=new Color('#77797a'),dry=new Color('#c4c2bc'),end=new Color('#5d6063');for(const q of rects(P,0,.08)){const m=solid(q.x1-q.x0,1,q.z1-q.z0,(q.x0+q.x1)/2,0,(q.z0+q.z1)/2,conM);each.push(p=>{const k=io(seg(p,.203,.221)),h=(Y0+.05)*k;m.visible=k>0;m.scale.y=Math.max(h,.001);m.position.y=h/2-.05})}
  /* двор буквы Г и П: землю возвращают, когда стены готовы */const cy=court(P,.69);if(cy){const g=new BufferGeometry,/* заходит под край общей земли, иначе на стыке светится нить */e=.2,x0=cy.x0-e,x1=cy.x1+e,z0=cy.z0-e,z1=cy.z1+e,y=-.006;g.setAttribute('position',new Float32BufferAttribute([x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z1,x1,y,z0,x0,y,z0],3));g.setAttribute('normal',new Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3));const m=put(g,gm);m.renderOrder=.5;each.push(p=>{m.visible=p>.3})}
  each.push(p=>conM.color.copy(wet).lerp(dry,io(seg(p,.221,.245))).lerp(end,io(seg(p,.7,.76))));yield;
  /* опалубка и арматура */
  {const x=px-.59,z=pz-.59,o={dy:1.4,o0:.226,o1:.238,vr:.06};b(cx,.1,z,x*2+.12,.34,.05,WOOD,.172,.182,o);b(cx,.1,-z,x*2+.12,.34,.05,WOOD,.174,.184,o);b(cx+x,.1,0,.05,.34,z*2,WOOD,.176,.186,o);b(cx-x,.1,0,.05,.34,z*2,WOOD,.178,.188,o)}
  {const x=px-.72,z=pz-.72,d=.028,ST='#7a5648';for(const[y,t]of[[.02,.178],[.15,.19]]){const nx=Math.round(z*2/.42),nz=Math.round(x*2/.42);for(let i=0;i<=nx;i++)b(cx,y,-z+i*2*z/nx,x*2,d,d,ST,t+i/nx*.006,t+i/nx*.006+.006,{dx:-1.6,dy:.7,o0:.222,o1:.223});for(let i=0;i<=nz;i++)b(cx-x+i*2*x/nz,y+d,0,d,d,z*2,ST,t+.004+i/nz*.006,t+.004+i/nz*.006+.006,{dz:-1.6,dy:.7,o0:.222,o1:.223})}}
  /* колышки и верёвка */
  {const o={o0:.098,o1:.112,dy:.6},O='#d8783a';for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(const[ox,oz]of[[a*.7,0],[0,c*.7]])b(cx+a*hx+ox,.36,c*hz+oz,.09,.9,.09,WOOD,-.02,-.019,o);b(cx+a*(hx+.7),.72,c*hz,.1,.12,.1,O,-.02,-.019,o)}for(const s of[-1,1]){b(cx,.6,s*hz,hx*2+1.4,.025,.025,O,-.02,-.01,{o0:.096,o1:.104});b(cx+s*hx,.6,0,.025,.025,hz*2+1.4,O,-.02,-.01,{o0:.096,o1:.104})}}
  yield;
  /* отмостка, дорожка к дороге и подъезд */
  const Z=zones(P),T=[],E=[],edge=(x0,z0,x1,z1)=>E.push([x0,z0,x1,z1]),zr=ZR;
  for(const q of strips(P,0,.7,.6)){T.push(...tiles(q.x0,q.x1,q.z0,q.z1,0,.25));const o=.08*-q.s,[a,c,e,f]=q.e;q.hor?edge(Math.min(a,e)-.08,c+o,Math.max(a,e)+.08,c+o):edge(a+o,Math.min(c,f),a+o,Math.max(c,f))}
  for(const q of Z)if(q.k==='path'||q.k==='drive'){const d=q.k==='drive';T.push(...tiles(q.x0,q.x1,q.z0+(d?-.05:.02),zr,-.008,d?.792:.786,d?{dt:.014,c:'#aaa9a4'}:{dt:.02}));edge(q.x0-.08,q.z0,q.x0-.08,zr);edge(q.x1+.08,q.z0,q.x1+.08,zr)}
  if(P.wat){const w=P.wat,o=.7;edge(w.x0-o,w.z0-o,w.x1+o,w.z0-o);edge(w.x0-o,w.z1+o,w.x1+o,w.z1+o);edge(w.x0-o,w.z0-o,w.x0-o,w.z1+o);edge(w.x1+o,w.z0-o,w.x1+o,w.z1+o)}
  if(P.ter){const t=P.ter;edge(t.x0,t.z1+.1,t.x1,t.z1+.1);edge(t.x1+.1,t.z0,t.x1+.1,t.z1);edge(t.x0-.1,t.z0,t.x0-.1,t.z1)}
  if(P.over){const o=P.over;T.push(...tiles(o.x0,o.x1,o.z0,o.z1,.0,.788));edge(o.x1+.08,o.z0,o.x1+.08,o.z1);edge(o.x0,o.z0-.08,o.x1,o.z0-.08)}
  /* у плитки в середине виден только верх */const slab=keep(new BoxGeometry(1,1,1)),sm=airy(lam({map:tex.conc}),{key:'slab'}),top=keep(slab.clone());top.setIndex([...slab.index.array].slice(12,18));inst(slab,sm,T.filter(q=>!q.mid),{cast:false});inst(top,sm,T.filter(q=>q.mid),{cast:false});yield;
  const g=yield*grass(P,tex,{share,edges:E,busy:(x,z)=>{for(const q of Z)if(x>q.x0-.05&&x<q.x1+.05&&z>q.z0-.05&&z<q.z1+.05)return true;return false}});root.add(g.mesh);keep(g);yield;
  /* деревья двора стоят с самого начала: их сохраняют при стройке. Фасад и дорожку не закрывают, к стене ближе трёх метров не подходят */
  const G=grove();for(const[k,x,z,s]of trees(P))G[k](x,z,s);
  yield;const lm=keep(leafMat(tex)),lg=new Mesh(keep(leafGeo(G.lf)),lm);lg.castShadow=lg.receiveShadow=true;lg.renderOrder=2;root.add(lg);yield;
  const rm=new Mesh(keep(rodGeo(G.rods)),airy(lam({vertexColors:true}),{key:'rod'}));rm.castShadow=rm.receiveShadow=true;root.add(rm);
  /* мягкая тень у стен и под деревьями */
  const dk=(m,o)=>keep(new MeshBasicMaterial({color:'#11180f',map:m,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})),pl=keep(new PlaneGeometry(1,1)),S=rects(P,0,.7).map((q,i)=>({x:(q.x0+q.x1)/2,y:.048+i*.001,z:(q.z0+q.z1)/2,sx:q.x1-q.x0+1.7,sy:q.z1-q.z0+1.7,sz:1,q:F,t0:.262,t1:.3,g:1}));
  for(const[q,m]of[[P.ter,.9],[P.gar,1.5],[P.sau,1.7],[P.wat&&{x0:P.wat.x0-.6,x1:P.wat.x1+.6,z0:P.wat.z0-.6,z1:P.wat.z1+.6},.7]])if(q)S.push({x:(q.x0+q.x1)/2,y:.04,z:(q.z0+q.z1)/2,sx:q.x1-q.x0+m,sy:q.z1-q.z0+m,sz:1,q:F,t0:.802,t1:.816,g:1});if(P.over){const q=P.over;S.push({x:(q.x0+q.x1)/2+.3,y:.052,z:(q.z0+q.z1)/2,sx:q.x1-q.x0+2.4,sy:q.z1-q.z0+1.4,sz:1,q:F,t0:.35,t1:.39,g:1})}
  inst(pl,dk(tex.soft,.42),S,{cast:false,receive:false});inst(pl,dk(tex.spot,.5),G.shade.map(([x,z,r])=>({x,y:.03,z,sx:r*2,sy:r*2,sz:1,q:F})),{cast:false,receive:false});
}
