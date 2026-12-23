/* Участок: котлован и плита, дорожка к дороге, подъезд, трава и деревья двора. Собирается заново, только когда меняется размер дома или пристройки */
import{Mesh,PlaneGeometry,MeshBasicMaterial,Color,DoubleSide,BoxGeometry}from'three';
import{quat}from'./parts.js';
import{Y0}from'./plan.js';
import{seg,lerp,io,rng}from'./util.js';
import{plate,lidGeo,groundMat,grass,ROAD}from'./field.js';
import{grove,rodGeo,leafGeo,leafMat}from'./trees.js';
import{airy}from'./atmo.js';
const WOOD='#c49a6c',PAVE='#b9b8b3',PIT=-.55;
/* плитка 60 × 60 с тонким швом: сдвоенным рядом дорожка, широкой полосой подъезд */
export const tiles=(x0,x1,z0,z1,y,t0,o={})=>{const nx=Math.max(1,Math.round((x1-x0)/.6)),nz=Math.max(1,Math.round((z1-z0)/.6)),a=(x1-x0)/nx,b=(z1-z0)/nz,R=rng(nx*31+nz),L=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)L.push({x:x0+(i+.5)*a,y,z:z0+(j+.5)*b,sx:a-.012,sy:.07,sz:b-.012,c:o.c||PAVE,v:.965+R()*.07,t0:t0+j/nz*(o.dt||.012),t1:t0+j/nz*(o.dt||.012)+.008,dy:.4});return L};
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
  const conM=lam({color:'#7d7f80',map:tex.conc}),wet=new Color('#77797a'),dry=new Color('#c4c2bc'),end=new Color('#5d6063');layer(.62,-.05,Y0,.203,.221,conM,true);each.push(p=>conM.color.copy(wet).lerp(dry,io(seg(p,.221,.245))).lerp(end,io(seg(p,.7,.76))));yield;
  /* опалубка и арматура */
  {const x=px-.59,z=pz-.59,o={dy:1.4,o0:.226,o1:.238,vr:.06};b(cx,.1,z,x*2+.12,.34,.05,WOOD,.172,.182,o);b(cx,.1,-z,x*2+.12,.34,.05,WOOD,.174,.184,o);b(cx+x,.1,0,.05,.34,z*2,WOOD,.176,.186,o);b(cx-x,.1,0,.05,.34,z*2,WOOD,.178,.188,o)}
  {const x=px-.72,z=pz-.72,d=.028,ST='#7a5648';for(const[y,t]of[[.02,.178],[.15,.19]]){const nx=Math.round(z*2/.42),nz=Math.round(x*2/.42);for(let i=0;i<=nx;i++)b(cx,y,-z+i*2*z/nx,x*2,d,d,ST,t+i/nx*.006,t+i/nx*.006+.006,{dx:-1.6,dy:.7,o0:.222,o1:.223});for(let i=0;i<=nz;i++)b(cx-x+i*2*x/nz,y+d,0,d,d,z*2,ST,t+.004+i/nz*.006,t+.004+i/nz*.006+.006,{dz:-1.6,dy:.7,o0:.222,o1:.223})}}
  /* колышки и верёвка */
  {const o={o0:.098,o1:.112,dy:.6},O='#d8783a';for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(const[ox,oz]of[[a*.7,0],[0,c*.7]])b(cx+a*hx+ox,.36,c*hz+oz,.09,.9,.09,WOOD,-.02,-.019,o);b(cx+a*(hx+.7),.72,c*hz,.1,.12,.1,O,-.02,-.019,o)}for(const s of[-1,1]){b(cx,.6,s*hz,hx*2+1.4,.025,.025,O,-.02,-.01,{o0:.096,o1:.104});b(cx+s*hx,.6,0,.025,.025,hz*2+1.4,O,-.02,-.01,{o0:.096,o1:.104})}}
  yield;
  /* отмостка, дорожка к дороге и подъезд */
  const xd=P.xd||0,zr=ROAD.z-ROAD.w-.35,T=[...tiles(cx-px,cx+px,pz-.6,pz,0,.25),...tiles(cx-px,cx+px,-pz,.6-pz,0,.25),...tiles(cx-px,cx-px+.6,.6-pz,pz-.6,0,.252),...tiles(cx+px-.6,cx+px,.6-pz,pz-.6,0,.252),...tiles(xd-.6,xd+.6,pz+.02,zr,-.008,.786,{dt:.02})],E=[];
  const edge=(x0,z0,x1,z1)=>E.push([x0,z0,x1,z1]);edge(xd-.68,pz,xd-.68,zr);edge(xd+.68,pz,xd+.68,zr);edge(cx-px-.08,pz+.08,cx+px,pz+.08);edge(cx-px-.08,-pz,cx-px-.08,pz);edge(cx+px+.08,-pz,cx+px+.08,pz);edge(cx-px,-pz-.08,cx+px,-pz-.08);
  if(P.gar){const g=P.gar,x=(g.x0+g.x1)/2;T.push(...tiles(x-1.5,x+1.5,g.z1+.15,zr,-.008,.792,{dt:.014,c:'#aaa9a4'}));edge(x-1.6,g.z1,x-1.6,zr);edge(x+1.6,g.z1,x+1.6,zr)}
  if(P.ter){const t=P.ter;edge(t.x0,t.z1+.1,t.x1,t.z1+.1);edge(t.x1+.1,t.z0,t.x1+.1,t.z1);edge(t.x0-.1,t.z0,t.x0-.1,t.z1)}
  if(P.over){const o=P.over;T.push(...tiles(o.x0,o.x1,o.z0,o.z1,.0,.788));edge(o.x1+.08,o.z0,o.x1+.08,o.z1);edge(o.x0,o.z0-.08,o.x1,o.z0-.08)}
  const slab=keep(new BoxGeometry(1,1,1));inst(slab,airy(lam({map:tex.conc}),{key:'slab'}),T,{cast:false});yield;
  const Z=[{x0:cx-px,x1:cx+px,z0:-pz,z1:pz},{x0:xd-.6,x1:xd+.6,z0:0,z1:zr+1},P.gar&&{x0:P.gar.x0-.2,x1:P.gar.x1+1.7,z0:P.gar.z0-.2,z1:P.gar.z1+.2},P.gar&&{x0:(P.gar.x0+P.gar.x1)/2-1.5,x1:(P.gar.x0+P.gar.x1)/2+1.5,z0:P.gar.z1,z1:zr+1},P.sau&&{x0:P.sau.x0-.3,x1:P.sau.x1+.3,z0:P.sau.z0-.3,z1:P.sau.z1+1.2},P.ter,P.over].filter(Boolean);
  const g=yield*grass(P,tex,{share,edges:E,busy:(x,z)=>{for(const q of Z)if(x>q.x0-.05&&x<q.x1+.05&&z>q.z0-.05&&z<q.z1+.05)return true;return false}});root.add(g.mesh);keep(g);yield;
  /* деревья двора стоят с самого начала: их сохраняют при стройке. Фасад и дорожку не закрывают, к стене ближе трёх метров не подходят */
  const G=grove(),L=P.L/2,lx=P.gar?P.gar.x0:-L,rx=P.sau?P.sau.x1:L;
  G.birch(lx-5.6,-2.4,9.4);G.pine(rx+5.8,-hz-1.5,12.6);G.birch(lx-9.5,-hz-3,8.2);G.pine(-L*.35,-hz-7.5,13.4);if(!P.sau)G.birch(rx+9.5,-1.5,8.6);G.birch(L*.5,-hz-6.2,9.8);
  for(const[x,z,s]of[[f0.x0-1.9,hz-1.2,1.1],[f0.x0-2.4,hz-3.1,.9],[rx+4.2,-hz+1,1.2],[lx-3.6,-hz+.4,1.3]])if(!Z.some(q=>x>q.x0-s&&x<q.x1+s&&z>q.z0-s&&z<q.z1+s))G.bush(x,z,s);
  yield;const lm=keep(leafMat(tex)),lg=new Mesh(keep(leafGeo(G.lf)),lm);lg.castShadow=lg.receiveShadow=true;lg.renderOrder=2;root.add(lg);yield;
  const rm=new Mesh(keep(rodGeo(G.rods)),airy(lam({vertexColors:true}),{key:'rod'}));rm.castShadow=rm.receiveShadow=true;root.add(rm);
  /* мягкая тень у стен и под деревьями */
  const dk=(m,o)=>keep(new MeshBasicMaterial({color:'#11180f',map:m,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})),pl=keep(new PlaneGeometry(1,1)),S=[{x:cx,y:.048,z:0,sx:px*2+1.7,sy:pz*2+1.7,sz:1,q:F,t0:.262,t1:.3,g:1}];
  for(const[q,m]of[[P.ter,.9],[P.gar,1.5],[P.sau,1.7]])if(q)S.push({x:(q.x0+q.x1)/2,y:.04,z:(q.z0+q.z1)/2,sx:q.x1-q.x0+m,sy:q.z1-q.z0+m,sz:1,q:F,t0:.802,t1:.816,g:1});if(P.over){const q=P.over;S.push({x:(q.x0+q.x1)/2+.3,y:.052,z:(q.z0+q.z1)/2,sx:q.x1-q.x0+2.4,sy:q.z1-q.z0+1.4,sz:1,q:F,t0:.35,t1:.39,g:1})}
  inst(pl,dk(tex.soft,.42),S,{cast:false,receive:false});inst(pl,dk(tex.spot,.5),G.shade.map(([x,z,r])=>({x,y:.03,z,sx:r*2,sy:r*2,sz:1,q:F})),{cast:false,receive:false});
}
