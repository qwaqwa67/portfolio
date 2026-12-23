/* Дом через камеру телефона. Отдельный файл assets/3d-house-ar.<хэш>.js, грузится только по нажатию.
   make(cfg) — упрощённая модель: те же секции, что в конструкторе, но сведённые в несколько сеток с обычными материалами: без участка, света, срезов и повторяющихся экземпляров.
   usdz(M,{table}) — файл для iPhone и iPad, glb(M,{table}) — для Android, qr(text) — код для компьютера. Видоискатели не понимают цвета вершин, поэтому цвета деталей лежат в маленькой палитре-картинке */
import{Shape,Path,ExtrudeGeometry,Texture,Color,Matrix4,Vector3,CanvasTexture}from'three';
import{plan,SIDES,ROW,T,Y0,FAC,rects,crest}from'./plan.js';
import{buildHouse}from'./house.js';
import*as TX from'./textures.js';
export{qr}from'./qr.js';
export const TABLE=1/50;
const Stop=()=>Object.assign(new Error('stop'),{name:'AbortError'});
/* работаем кусками по 30 мс, между ними страница отвечает на нажатия и «Отмена» успевает сработать */
const pacer=sig=>{let t=performance.now();return async()=>{if(sig?.aborted)throw Stop();if(performance.now()-t<30)return;await new Promise(f=>setTimeout(f,0));if(sig?.aborted)throw Stop();t=performance.now()}};
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};

/* копилка вершин одного материала */
class Bag{constructor(mat){this.m=mat;this.p=[];this.n=[];this.t=[];this.i=[]}}
const m4=new Matrix4,v3=new Vector3,cA=new Color,cB=new Color;

/* у черепицы видны только верх и нижний торец: остальные грани закрыты соседними рядами */const TILE=y=>y>.7||y<-.05&&y>-.7;
export async function make(cfg,{signal,on=()=>{}}={}){
  const rest=pacer(signal),P=plan(cfg),box=P.ready==='box',none=new Texture,wood=P.facade==='wood',brick=P.facade==='brick';
  const tex=new Proxy({},{get:(o,k)=>k in o?o[k]:k.startsWith('brick')||k==='old'?undefined:none});
  const raw={gas:['#eeece6',TX.block,.6,.25],ceram:['#cb8a68',TX.ceram,.6,.25],frame:['#dcbb8a',TX.osb,1.2,1.2]}[P.walls];
  tex.slate=TX.slate();await rest();if(!box&&!brick)tex[wood?'wood':'plaster']=wood?TX.wood():TX.plaster();if(box)tex[P.walls==='frame'?'osb':P.walls==='gas'?'block':'ceram']=raw[1]();await rest();
  const B={plain:new Bag({rough:.85}),glass:new Bag({color:'#4c6273',rough:.08,metal:.75}),roof:new Bag({color:P.roofColor,rough:.7})},pal=new Map;
  const cell=c=>{const k=c.getHex();if(!pal.has(k))pal.set(k,pal.size);const i=pal.get(k);return[(i%32+.5)/32,1-(Math.floor(i/32)+.5)/32]};
  const bag=(k,mat)=>B[k]||(B[k]=new Bag(mat));

  /* сетка → копилка: mx — где стоит, uv(u,v) → координаты картинки. Грани, которые лежат на земле, не нужны */
  const put=(b,g,mx,uv,see)=>{const q=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,I=g.index,N=I?I.count:q.count,e=mx.elements,sx=[e[0]**2+e[1]**2+e[2]**2,e[4]**2+e[5]**2+e[6]**2,e[8]**2+e[9]**2+e[10]**2];
    if(!sx[0]||!sx[1]||!sx[2])return;const id=new Map;
    for(let f=0;f<N;f+=3){const A=[0,1,2].map(k=>I?I.getX(f+k):f+k),W=A.map(a=>{v3.fromBufferAttribute(q,a).applyMatrix4(mx);return[v3.x,Math.max(0,v3.y),v3.z]});
      if(W.every(w=>w[1]<.012))continue;if(see){const a=A[0];v3.set(n.getX(a)/sx[0],n.getY(a)/sx[1],n.getZ(a)/sx[2]);const y=(e[1]*v3.x+e[5]*v3.y+e[9]*v3.z)/Math.hypot(e[0]*v3.x+e[4]*v3.y+e[8]*v3.z,e[1]*v3.x+e[5]*v3.y+e[9]*v3.z,e[2]*v3.x+e[6]*v3.y+e[10]*v3.z);if(!see(y))continue}
      for(let k=0;k<3;k++){const a=A[k];let j=id.get(a);if(j===undefined){j=b.p.length/3;id.set(a,j);b.p.push(...W[k]);const x=n.getX(a)/sx[0],y=n.getY(a)/sx[1],z=n.getZ(a)/sx[2];v3.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z).normalize();b.n.push(v3.x,v3.y,v3.z);const s=uv(t?t.getX(a):0,t?t.getY(a):0);b.t.push(s[0],s[1])}b.i.push(j)}}};

  /* готовый дом по секциям */
  const S=box?['roof','terrace','garage','sauna','pool']:['roof','win','facade','out','terrace','garage','sauna','pool'],DZ=SIDES(P)[0][P.door.side].p+2.2;let done=0;
  for(const k of S){if(P[{terrace:'ter',garage:'gar',sauna:'sau',pool:'wat'}[k]]===null){done++;continue}
    const g=buildHouse(P,{only:k,tex});let H;for(;;){const s=g.next();if(s.done){H=s.value;break}await rest()}
    H.update(1,.8);H.root.updateMatrixWorld(true);const own=new Set([H.mats.facade,H.mats.garage]),L=[];H.root.traverseVisible(o=>{if(o.isMesh&&o.count!==0&&!o.material.transparent)L.push(o)});
    for(const o of L){const m=o.material,n=o.isInstancedMesh?o.count:1;let b,uv;
      const fm=own.has(m)||(m.map&&m.map!==none&&m.map!==tex.slate);
      if(m.map===tex.slate){b=B.roof}else if(fm){b=bag('face',box?{color:raw[0],rough:.92}:{color:brick?'#ffffff':P.facadeColor,rough:.92});uv=(x,y)=>[x,y]}else b=k!=='pool'&&m.isShaderMaterial||m.isMeshBasicMaterial&&k==='win'?B.glass:B.plain;
      for(let i=0;i<n;i++){if(!(i&63))await rest();if(o.isInstancedMesh){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld)}else m4.copy(o.matrixWorld);
        /* участка нет, поэтому дорожек, подъезда и ламп у дорожки тоже нет */if(m4.elements[14]>(k==='out'?DZ:k==='garage'?P.gar.z1+.05:1e3))continue;
        if(b===B.roof){/* восемь оттенков черепицы лежат на одной картинке */const w=Math.min(7,Math.floor(i*2.618%1*8)),x=w%4,y=w>>1&1;uv=(u,v)=>[(x+.04+u*.92)/4,(y+.04+v*.92)/2]}
        else if(b===B.plain){cA.copy(m.color||cB.set('#3f8a96'));/* вода */if(o.instanceColor){o.getColorAt(i,cB);cA.multiply(cB)}if(m.isMeshBasicMaterial)cA.set('#fff1d2');/* 24 ступени на канал: палитра остаётся маленькой */const h=cA.getHex(),r=q=>Math.min(255,Math.round((h>>q&255)/6)*6);cA.set(r(16)<<16|r(8)<<8|r(0));const c=cell(cA),E=m4.elements;uv=()=>c;
          /* верх настила и реек тёмный: в стыках черепицы вблизи не светится дерево. Снизу, на свесах, доски видны как есть */if(k!=='terrace'&&k!=='win'&&k!=='out'&&(h>>16&255)>(h&255)*1.2&&Math.hypot(E[4],E[5],E[6])<.06){const d=cell(cB.set('#2a2d30'));uv=()=>{const y=b.n[b.n.length-2];return y>.3&&y<.995?d:c}}}
        else if(b===B.glass)uv=()=>[.5,.5];
        put(b,o.geometry,m4,uv,b===B.roof?TILE:null)}}
    H.dispose();on(.05+.6*++done/S.length)}

  const bx=(b,x,y,z,w,h,d,c)=>{cA.set(c);const t=cell(cA),X=w/2,Z=d/2,Y=h;for(const[n,F]of[[[0,0,1],[[-X,0,Z],[X,0,Z],[X,Y,Z],[-X,Y,Z]]],[[0,0,-1],[[X,0,-Z],[-X,0,-Z],[-X,Y,-Z],[X,Y,-Z]]],[[1,0,0],[[X,0,Z],[X,0,-Z],[X,Y,-Z],[X,Y,Z]]],[[-1,0,0],[[-X,0,-Z],[-X,0,Z],[-X,Y,Z],[-X,Y,-Z]]],[[0,1,0],[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]]],[[0,-1,0],[[-X,0,-Z],[X,0,-Z],[X,0,Z],[-X,0,Z]]]]){
    if(n[1]<0&&y<.02)continue;const j=b.p.length/3;for(const f of F){b.p.push(x+f[0],y+f[1],z+f[2]);b.n.push(...n);b.t.push(...t)}b.i.push(j,j+1,j+2,j,j+2,j+3)}};
  const ex=box?0:FAC,flr=(f,o,y,h,c)=>{for(const q of rects(P,f,o))bx(B.plain,(q.x0+q.x1)/2,y,(q.z0+q.z1)/2,q.x1-q.x0,h,q.z1-q.z0,c)};
  /* цоколь, отмостка и тёмный потолок под крышей, чтобы снизу не было видно пустого чердака */
  flr(0,ex-.02,0,Y0+.01,'#a9a7a1');flr(0,.7,0,.045,'#cfccc4');
  if(P.roof!=='flat')flr(P.floors-1,-.05,P.wallTop-.03,.04,'#6d6355');
  /* «Коробка»: стены с проёмами, внутри видно пол и перекрытие. У дома со сдвигом стены каждого этажа свои */
  if(box){const b=bag('face',{color:raw[0],rough:.92}),two=P.shape==='shift';
    for(let f=0;f<(two?P.floors:1);f++){const sd=SIDES(P)[f],y0=f?P.floorY(f)-P.slab:Y0,yt=two&&f<P.floors-1?P.floorY(f+1)-P.slab:P.wallTop+(P.roof==='flat'?P.para:0);
    for(const k in sd){const s=sd[k],lo=-s.len/2+(s.ax?s.a*T:0),hi=s.len/2-(s.ax?s.b*T:0),g=[-1,1,1,-1][s.w],sh=new Shape,C=crest(P,k,s),h=u=>{for(let i=1;i<C.length;i++)if(u<=C[i][0]+1e-6)return C[i-1][1]+(C[i][1]-C[i-1][1])*Math.max(0,(u-C[i-1][0])/(C[i][0]-C[i-1][0]));return 0};
      sh.moveTo(lo*g,y0);sh.lineTo(hi*g,y0);sh.lineTo(hi*g,yt+h(hi));for(const c of C.slice().reverse())if(c[0]>lo+.01&&c[0]<hi-.01)sh.lineTo(c[0]*g,yt+c[1]);sh.lineTo(lo*g,yt+h(lo));sh.closePath();
      for(const o of P.op){if(o.side!==k||two&&o.fl!==f)continue;const y=P.floorY(o.fl)+o.sill*ROW,h=o.n*ROW,u=o.u*g,q=new Path;q.moveTo(u-o.w/2,y);q.lineTo(u-o.w/2,y+h);q.lineTo(u+o.w/2,y+h);q.lineTo(u+o.w/2,y);q.closePath();sh.holes.push(q)}
      const G=new ExtrudeGeometry(sh,{depth:T,bevelEnabled:false}),[x,z]=s.at(0,-T);m4.makeRotationY(s.ry).setPosition(x,0,z);const uv=G.attributes.uv,q=G.attributes.position,n=G.attributes.normal;
      for(let i=0;i<uv.count;i++)uv.setXY(i,Math.abs(n.getX(i))>.5?q.getZ(i):q.getX(i),q.getY(i)-Y0+(Math.abs(n.getY(i))>.5?q.getZ(i):0));put(b,G,m4,(u,v)=>[u/raw[2]/2,v/raw[3]/2]);await rest()}}
    for(let f=1;f<P.floors;f++)flr(f,-T,P.floorY(f)-P.slab,P.slab,P.walls==='frame'?'#c49a6c':'#c6c3bb');flr(0,-T,Y0,.012,'#bdbab2')}

  /* картинки */
  const im=t=>t.image,J=(c,q=.86)=>new Promise(f=>c.toBlob(async b=>f(new Uint8Array(await b.arrayBuffer())),q?'image/jpeg':'image/png',q||undefined));
  B.roof.m.img=canvas(512,256,x=>{for(let i=0;i<8;i++){const a=i%4*128,b=(i>>2)*128;x.drawImage(im(tex.slate),a,b,128,128);x.fillStyle=`rgba(0,0,0,${[.02,.09,.05,.15,.11,.03,.18,.07][i]})`;x.fillRect(a,b,128,128)}});
  if(B.face){const s=box?im(raw[1]===TX.block?tex.block:raw[1]===TX.ceram?tex.ceram:tex.osb):im(brick?tex.brick:wood?tex.wood:tex.plaster);
    /* у блоков каждый второй ряд сдвинут на половину */
    B.face.m.img=box?canvas(256,P.walls==='frame'?256:128,x=>{const w=128,h=x.canvas.height/2;for(let r=0;r<2;r++)for(let i=-1;i<3;i++)x.drawImage(s,i*w+(r&1?w/2:0),r*h,w,h)}):s}
  B.plain.m.img=canvas(256,256,x=>{for(const[c,i]of pal){x.fillStyle='#'+c.toString(16).padStart(6,'0');x.fillRect(i%32*8,(i>>5)*8,8,8)}});B.plain.m.png=true;
  const parts=[];for(const k in B){const b=B[k];if(!b.i.length)continue;if(b.m.img){b.m.file=await J(b.m.img,b.m.png?0:.86);b.m.ext=b.m.png?'png':'jpg';b.m.img=null}parts.push({name:k,...b});await rest()}
  for(const k of Object.keys(tex))tex[k]&&tex[k].dispose&&tex[k].dispose();
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const b of parts)for(let i=0;i<b.p.length;i++){const a=i%3;if(b.p[i]<lo[a])lo[a]=b.p[i];if(b.p[i]>hi[a])hi[a]=b.p[i]}
  on(.7);return{parts,lo,hi,tri:parts.reduce((s,b)=>s+b.i.length/3,0),colors:pal.size}}

/* Как дом стоит. В настоящую величину точка, на которую показывает человек, — вход, поэтому он не окажется внутри дома. Макет стоит серединой, под ним подставка */
export const pose=(M,table)=>table?{s:TABLE,x:-(M.lo[0]+M.hi[0])/2,y:.55,z:-(M.lo[2]+M.hi[2])/2}:{s:1,x:0,y:0,z:-M.hi[2]};
export const stand=M=>{const X=(M.hi[0]-M.lo[0])/2+.7,Z=(M.hi[2]-M.lo[2])/2+.7,cx=(M.lo[0]+M.hi[0])/2,cz=(M.lo[2]+M.hi[2])/2,c=.55,p=[],n=[],i=[];/* подставка со срезанными углами */
  const O=[[-X+c,Z],[X-c,Z],[X,Z-c],[X,-Z+c],[X-c,-Z],[-X+c,-Z],[-X,-Z+c],[-X,Z-c]],h=-.55;
  O.forEach((a,k)=>{const b=O[(k+1)%8],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(a[1]-b[1])/l*1,nz=(a[0]-b[0])/l*1,s=nx*(a[0]+b[0])+nz*(a[1]+b[1])<0?-1:1,j=p.length/3;for(const[q,y]of[[a,h],[b,h],[b,.02],[a,.02]]){p.push(cx+q[0],y,cz+q[1]);n.push(nx*s,0,nz*s)}i.push(j,j+1,j+2,j,j+2,j+3)});
  const j=p.length/3;for(const a of O){p.push(cx+a[0],.02,cz+a[1]);n.push(0,1,0)}for(let k=1;k<7;k++)i.push(j,j+k,j+k+1);
  return{name:'stand',m:{color:'#efece5',rough:.6},p,n,t:null,i}};

/* ---------- USDZ: обычный архив без сжатия, каждый файл начинается с адреса, кратного 64 ---------- */
const CT=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=CT[(c^u[i])&255]^c>>>8;return~c>>>0};
const zip=files=>{const out=[],dir=[];let at=0;const enc=new TextEncoder;
  for(const[name,data,sum]of files){const nm=enc.encode(name);let pad=64-(at+30+nm.length)%64;if(pad<4)pad+=64;const H=new DataView(new ArrayBuffer(30+nm.length+pad)),u=new Uint8Array(H.buffer);
    H.setUint32(0,0x04034b50,true);H.setUint16(4,20,true);H.setUint16(12,0x5c21,true);H.setUint32(14,sum,true);H.setUint32(18,data.length,true);H.setUint32(22,data.length,true);H.setUint16(26,nm.length,true);H.setUint16(28,pad,true);u.set(nm,30);H.setUint16(30+nm.length,0x3039,true);H.setUint16(32+nm.length,pad-4,true);
    const D=new DataView(new ArrayBuffer(46+nm.length)),d=new Uint8Array(D.buffer);D.setUint32(0,0x02014b50,true);D.setUint16(4,20,true);D.setUint16(6,20,true);D.setUint16(14,0x5c21,true);D.setUint32(16,sum,true);D.setUint32(20,data.length,true);D.setUint32(24,data.length,true);D.setUint16(28,nm.length,true);D.setUint32(42,at,true);d.set(nm,46);
    dir.push(d);out.push(u,data);at+=u.length+data.length}
  const n=dir.length,sz=dir.reduce((s,d)=>s+d.length,0),E=new DataView(new ArrayBuffer(22));E.setUint32(0,0x06054b50,true);E.setUint16(8,n,true);E.setUint16(10,n,true);E.setUint32(12,sz,true);E.setUint32(16,at,true);return[...out,...dir,new Uint8Array(E.buffer)]};
const lin=c=>new Color(c).toArray().map(v=>+v.toFixed(4)),HEAD=n=>`#usda 1.0\n(\n\tdefaultPrim = "${n}"\n\tmetersPerUnit = 1\n\tupAxis = "Y"\n)\n\n`;
const f3=v=>{v=Math.round(v*1e3)/1e3;return v===0?'0':''+v};
async function mesh(b,rest){const enc=new TextEncoder,o=[HEAD('Geometry')+'def "Geometry"\n{\n\tdef Mesh "Geometry"\n\t{\n'],arr=async(h,a,k,f,tail)=>{const q=[];for(let i=0;i<a.length;i+=k){q.push(k===1?a[i]:'('+a.slice(i,i+k).map(f).join(',')+')');if(!(i&8191))await rest()}o.push('\t'+h+' = ['+q.join(',')+']'+tail+'\n')};
  const v='(\n\t\tinterpolation = "vertex"\n\t)';o.push('\tint[] faceVertexCounts = ['+new Array(b.i.length/3).fill(3).join(',')+']\n');
  await arr('int[] faceVertexIndices',b.i,1,0,'');await arr('point3f[] points',b.p,3,f3,'');await arr('normal3f[] normals',b.n,3,f3,' '+v);if(b.t&&b.m.file)await arr('texCoord2f[] primvars:st',b.t,2,f3,' '+v);
  o.push('\tuniform token subdivisionScheme = "none"\n\t}\n}\n');const u=enc.encode(o.join(''));return[u,crc(u)]}
/* табличная запись материала UsdPreviewSurface */
const usdMat=b=>{const m=b.m,c=m.color?lin(m.color):[1,1,1],q=`/Materials/M_${b.name}`;return`\tdef Material "M_${b.name}"\n\t{\n\t\ttoken outputs:surface.connect = <${q}/S.outputs:surface>\n\t\tdef Shader "S"\n\t\t{\n\t\t\tuniform token info:id = "UsdPreviewSurface"\n${m.file?`\t\t\tcolor3f inputs:diffuseColor.connect = <${q}/T.outputs:rgb>\n`:`\t\t\tcolor3f inputs:diffuseColor = (${c})\n`}\t\t\tfloat inputs:roughness = ${m.rough}\n\t\t\tfloat inputs:metallic = ${m.metal||0}\n\t\t\tfloat inputs:opacity = 1\n\t\t\tint inputs:useSpecularWorkflow = 0\n\t\t\ttoken outputs:surface\n\t\t}\n${m.file?`\t\tdef Shader "R"\n\t\t{\n\t\t\tuniform token info:id = "UsdPrimvarReader_float2"\n\t\t\tfloat2 inputs:fallback = (0, 0)\n\t\t\tstring inputs:varname = "st"\n\t\t\tfloat2 outputs:result\n\t\t}\n\t\tdef Shader "T"\n\t\t{\n\t\t\tuniform token info:id = "UsdUVTexture"\n\t\t\tasset inputs:file = @textures/${b.name}.${m.ext}@\n\t\t\tfloat2 inputs:st.connect = <${q}/R.outputs:result>\n\t\t\tfloat4 inputs:scale = (${c}, 1)\n\t\t\ttoken inputs:sourceColorSpace = "sRGB"\n\t\t\ttoken inputs:wrapS = "repeat"\n\t\t\ttoken inputs:wrapT = "repeat"\n\t\t\tfloat3 outputs:rgb\n\t\t}\n`:''}\t}\n`};
export async function usdz(M,{table=false,signal,on=()=>{}}={}){const rest=pacer(signal);
  /* сетки общие для обоих размеров: второй файл собирается сразу */
  if(!M.usd){const A=[];let n=0;for(const b of[...M.parts,stand(M)]){A.push([b,...await mesh(b,rest)]);on(.7+.28*++n/(M.parts.length+1))}M.usd=A}
  const L=M.usd.filter(q=>table||q[0].name!=='stand'),p=pose(M,table),s=p.s,head=HEAD('Root')+`def Xform "Root" (\n\tkind = "component"\n)\n{\n\tdef Scope "Scenes" (\n\t\tkind = "sceneLibrary"\n\t)\n\t{\n\t\tdef Xform "Scene" (\n\t\t\tcustomData = {\n\t\t\t\tbool preliminary_collidesWithEnvironment = 0\n\t\t\t\tstring sceneName = "House"\n\t\t\t}\n\t\t\tsceneName = "House"\n\t\t)\n\t\t{\n\t\t\ttoken preliminary:anchoring:type = "plane"\n\t\t\ttoken preliminary:planeAnchoring:alignment = "horizontal"\n\t\t\tdef Xform "House"\n\t\t\t{\n\t\t\t\tmatrix4d xformOp:transform = ( (${s}, 0, 0, 0), (0, ${s}, 0, 0), (0, 0, ${s}, 0), (${[p.x,p.y,p.z].map(v=>+(v*s).toFixed(5))}, 1) )\n\t\t\t\tuniform token[] xformOpOrder = ["xformOp:transform"]\n${L.map(([b])=>`\t\t\t\tdef Xform "G_${b.name}" (\n\t\t\t\t\tprepend references = @./geometries/${b.name}.usda@</Geometry>\n\t\t\t\t\tprepend apiSchemas = ["MaterialBindingAPI"]\n\t\t\t\t)\n\t\t\t\t{\n\t\t\t\t\trel material:binding = </Materials/M_${b.name}>\n\t\t\t\t}\n`).join('')}\t\t\t}\n\t\t}\n\t}\n}\n\ndef "Materials"\n{\n${L.map(q=>usdMat(q[0])).join('')}}\n`,u=new TextEncoder().encode(head);
  const F=[['model.usda',u,crc(u)],...L.map(([b,d,c])=>[`geometries/${b.name}.usda`,d,c])];for(const[b]of L)if(b.m.file)F.push([`textures/${b.name}.${b.m.ext}`,b.m.file,b.m.sum??(b.m.sum=crc(b.m.file))]);
  await rest();on(1);return new Blob(zip(F),{type:'model/vnd.usdz+zip'})}

/* ---------- GLB для Android: одна сетка на материал, не больше пяти материалов ---------- */
export function glb(M,{table=false}={}){const p=pose(M,table),L=table?[...M.parts,stand(M)]:M.parts,bin=[],views=[],acc=[],J={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'House',mesh:0,scale:[p.s,p.s,p.s],translation:[p.x*p.s,p.y*p.s,p.z*p.s]}],meshes:[{primitives:[]}],materials:[],textures:[],images:[],samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}],buffers:[{}],bufferViews:views,accessors:acc};let at=0;
  const push=(u,o={})=>{views.push({buffer:0,byteOffset:at,byteLength:u.byteLength,...o});bin.push(new Uint8Array(u.buffer,u.byteOffset,u.byteLength));at+=u.byteLength;const r=(4-at%4)%4;if(r){bin.push(new Uint8Array(r));at+=r}return views.length-1};
  const add=(a,type,k,o)=>{acc.push({bufferView:push(a,o),componentType:a instanceof Float32Array?5126:a instanceof Uint16Array?5123:5125,count:a.length/k,type});return acc.length-1};
  for(const b of L){const n=b.p.length/3,v=new Float32Array(b.p),at0={POSITION:add(v,'VEC3',3,{target:34962}),NORMAL:add(new Float32Array(b.n),'VEC3',3,{target:34962})},mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<v.length;i++){const a=i%3;if(v[i]<mn[a])mn[a]=v[i];if(v[i]>mx[a])mx[a]=v[i]}Object.assign(acc[at0.POSITION],{min:mn,max:mx});
    const pbr={baseColorFactor:[...(b.m.color?lin(b.m.color):[1,1,1]),1],roughnessFactor:b.m.rough,metallicFactor:b.m.metal||0};
    if(b.m.file){at0.TEXCOORD_0=add(new Float32Array(b.t.map((q,i)=>i&1?1-q:q)),'VEC2',2,{target:34962});J.images.push({bufferView:push(b.m.file),mimeType:b.m.png?'image/png':'image/jpeg'});J.textures.push({sampler:0,source:J.images.length-1});pbr.baseColorTexture={index:J.textures.length-1}}
    J.materials.push({name:b.name,pbrMetallicRoughness:pbr});J.meshes[0].primitives.push({attributes:at0,indices:add(n<65536?new Uint16Array(b.i):new Uint32Array(b.i),'SCALAR',1,{target:34963}),material:J.materials.length-1})}
  J.buffers[0].byteLength=at;let js=JSON.stringify(J);while(new TextEncoder().encode(js).length%4)js+=' ';const jb=new TextEncoder().encode(js),out=new Uint8Array(28+jb.length+at),D=new DataView(out.buffer);
  D.setUint32(0,0x46546c67,true);D.setUint32(4,2,true);D.setUint32(8,out.length,true);D.setUint32(12,jb.length,true);D.setUint32(16,0x4e4f534a,true);out.set(jb,20);let q=20+jb.length;D.setUint32(q,at,true);D.setUint32(q+4,0x004e4942,true);q+=8;for(const u of bin){out.set(u,q);q+=u.length}return out}
