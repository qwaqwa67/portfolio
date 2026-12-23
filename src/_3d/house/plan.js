/* Параметры дома → размеры, проёмы и комнаты. Ничего не знает о Three.js. Метры, дом стоит центром в нуле, фасад смотрит на +z. */
export const DEF={area:120,floors:2,roof:'gable',walls:'gas',facade:'plaster',facadeColor:'#ece7db',roofColor:'#4b4f55',terrace:true,garage:false,sauna:false,ready:'eng',shape:'rect',win:'std',acc:'none',accColor:'#b98d62',deck:false,light:false};
import{MOD,ROW,T,Y0,FAC,OFF,RIM,snap,mm,dims,parts,SIDE,SIDES,outline,rects,inHouse,cut,gables,crest,strips,court}from'./shape.js';
import{layout2}from'./rooms.js';
export{MOD,ROW,T,Y0,FAC,OFF,RIM,SIDE,SIDES,outline,rects,inHouse,cut,gables,crest,strips,court};
const D2R=Math.PI/180;
export function plan(par){
  const o=Object.assign({},DEF,par);if(o.shape==='shift'){if(o.floors!==2)o.shape='rect';else o.roof='flat'}
  const{L,l,W,D,B,C,yard}=dims(o),shift=o.shape==='shift';if(B&&o.roof==='hip')o.roof='gable';if(o.garage2)o.garage=false;o.light=!!o.light&&o.floors>1;
  const rows=11,fh=rows*ROW,slab=ROW,wallTop=Y0+o.floors*fh+(o.floors-1)*slab,u=(f,len)=>snap(f*len,.3);
  const P=Object.assign(o,{L,W,D,B,C,yard,rows,fh,slab,wallTop,ov:.5,ovE:o.roof==='hip'?.5:.2,floorY:f=>Y0+f*(fh+slab)});
  P.fp=Array.from({length:o.floors},(_,f)=>{const x0=-L/2+(shift&&f?OFF:0);return{x0,x1:x0+l,z0:-W/2,z1:W/2,cx:x0+l/2,L:l,W}});P.parts=parts(P);
  /* прежние прямоугольные дома до 250 м² сохраняют свою планировку: на ней держатся чертежи и тексты проектов */
  if(o.shape==='rect'&&o.floors<3&&o.area<=250&&!o.light)rooms(P,u);else layout2(P);
  /* крыша: у широкого дома скат положе, чтобы конёк не задирался выше 4,2 м. У крыльев уклон тот же, поэтому карнизы сходятся */
  const hz=W/2,hg=(B?D:W)/2,zm=hz-C,pitch=o.roof==='hip'?Math.atan(Math.min(Math.tan(27*D2R),3.4/hz)):Math.atan(Math.min(Math.tan(35*D2R),4.2/hg)),tg=Math.tan(pitch),flat=o.roof==='flat';
  P.pitch=pitch;P.rise=flat?0:hg*tg;P.para=flat?.5:0;P.ridge=flat?wallTop+.6:wallTop+P.rise;P.gab=o.roof==='gable'?gables(P):[];
  /* терраса на крыше: настил справа от надстройки над лестницей. Из одноэтажного дома наверх ведёт наружная винтовая лестница */
  if(P.deck&&!shift){const q=P.parts[0],s=P.stair,sx=s&&s.ax==='x'?(s.x0+s.x1)/2:s?(s.x0+s.x1)/2:0,bx=o.floors>1?mm(sx,q.x0+1.35,q.x1-1.35):null,e=.55,rt=bx===null||q.x1-bx>=bx-q.x0;
    if(bx!==null)P.box={x0:bx-1.35,x1:bx+1.35,z0:q.z0,z1:q.z0+3.9};const w=Math.min(9,(bx===null?q.x1-q.x0-1.7:rt?q.x1-bx-1.35:bx-1.35-q.x0)-e*(bx===null?2:1)),x0=bx===null?q.x1-e-w:rt?bx+1.35:bx-1.35-w;P.top={x0,x1:x0+w,z0:q.z0+e,z1:q.z1-e,rt};P.spiral=bx===null?{x:q.x1+FAC+.95,z:q.z0+1.3}:null}
  /* труба: где стоит и откуда выходит из кровли */
  const old=o.shape==='rect'&&o.floors<3&&o.area<=250&&!o.light,bo=!old&&P.rooms.find(r=>r.k==='boil'),mz=(zm-hz)/2;let cx=shift?P.fp[1].cx-l*.18:old?-L*.21:mm(bo?(bo.x0+bo.x1)/2:-L*.2,-L/2+1.6,L/2-1.6),cz=shift?-W*.2:mz-.85;
  /* на плоской крыше труба не попадает ни на террасу, ни в надстройку: берём ближайшее свободное место */
  const busy=[P.top,P.box].filter(Boolean),off=(x,z)=>busy.every(q=>x<q.x0-.7||x>q.x1+.7||z<q.z0-.7||z>q.z1+.7);if(!off(cx,cz)){const q=P.parts[0];let b=1e9,X=cx,Z=cz;for(let x=q.x0+.75;x<=q.x1-.7;x+=.25)for(let z=q.z0+.75;z<=q.z1-.7;z+=.25){const d=(x-cx)**2+(z-cz)**2;if(d<b&&off(x,z)){b=d;X=x;Z=z}}cx=X;cz=Z}
  const hipD=Math.min(hz+.5-.85,L/2+.5+cx);
  P.chim={x:cx,z:cz,y0:flat?wallTop+.1:o.roof==='hip'?wallTop+.1+(hipD-.5)*tg:wallTop+(hg-.85)*tg,y1:flat?wallTop+1.35:P.ridge+1.05};
  /* пристройки: прямоугольники на участке. Терраса у буквы Г и П стоит во дворе, бассейн — перед ней */
  const e=FAC+.02,xi=-hz,ya=B?-L/2+B+e:-L/2,yb=o.shape==='uu'?L/2-B-e:L/2,fz=(B?zm:hz)+e,yd=P.door.side==='front',tx=Math.max(yd?P.xd+.95:-99,shift||!old?P.slot.x0-.75:1.35,B?ya:-99),
    ter={x0:B&&tx-ya<1.2&&!yd?ya:tx,x1:o.shape==='uu'?yb:shift||B?L/2:L/2+.55,z0:fz,z1:B?zm+Math.min(C,4.8):hz+(shift?4.2:3)},pz=(B?hz:ter.z1)+1.5,px=Math.max(L/2-8,P.xd+1.9),gx=-L/2-1.6;
  P.spot={garage:{k:'garage',x0:gx-4.3,x1:gx,z0:hz-6.4,z1:hz-.2,h:2.62,gate:1.5},garage2:{k:'garage2',x0:gx-6.6,x1:gx,z0:hz-6.5,z1:hz-.2,h:2.62,gate:2.55},sauna:{x0:L/2+2.3,x1:L/2+6.5,z0:xi-1,z1:xi+3.6,h:2.35},terrace:ter,pool:{x0:px,x1:px+8,z0:pz,z1:pz+4}};
  P.gar=o.garage2?P.spot.garage2:o.garage?P.spot.garage:null;P.sau=o.sauna?P.spot.sauna:null;P.ter=o.terrace?ter:null;P.wat=o.pool?P.spot.pool:null;
  /* мощение под нависающим вторым этажом */P.over=shift?{x0:P.fp[0].x1+.7,x1:P.fp[1].x1+.3,z0:-hz-.1,z1:hz+.6}:null;
  const big=o.area>=200;P.plot={x:Math.max(12,L/2+(big?9:7.5)),z:Math.max(10,hz+6.7,big?pz+4.8:0),h:1.5};
  /* верх дома вместе с надстройкой и ограждением */P.top1=P.box?wallTop+2.75:flat?wallTop+(P.deck&&!shift?1.4:.6):P.ridge;
  return P;
}
/* Комнаты, перегородки и окна. wall: ax 1 — вдоль z при x=c, ax 0 — вдоль x при z=c; doors — центры дверей */
function rooms(P,u){
  const{L,W,floors}=P,X=L/2-T,Z=W/2-T,op=[],R=[],Wl=[];
  const add=(side,fl,pos,w,sill,n,type='win')=>op.push({side,fl,u:pos,w,sill,n,type});
  const room=(fl,n,x0,x1,z0,z1,k)=>R.push({fl,n,k,x0,x1,z0,z1,s:Math.max(1,Math.round((x1-x0)*(z1-z0)))}),wall=(fl,ax,c,a,b,doors=[])=>Wl.push({fl,ax,c,a,b,doors});
  const h=.1,big=L>=11.4,sw=big?3:2.4,ww=big?2.4:1.8,xs=u(.3,L);
  if(floors>1){
    const xh=mm(.135*L,1,xs-sw/2-.12),deep=W>=8.4,zs=-.3,zb=-Z+1.95;P.xh=xh;
    add('front',0,-xs,ww,3,6);add('front',0,0,1.2,0,9,'door');add('front',0,xs,sw,0,9,'slide');
    if(deep){add('right',0,u(-.25,W),1.8,3,6);add('right',0,u(.25,W),1.8,3,6)}else add('right',0,0,2.4,3,6);
    add('left',0,u(.2,W),1.2,3,6);add('back',0,u(-.27,L),1.8,3,6);add('back',0,u(.27,L),big?1.8:1.2,3,6);
    add('front',1,-xs,ww,3,6);add('front',1,0,1.2,3,6);add('front',1,xs,ww,3,6);
    add('right',1,u(-.23,W),1.2,3,6);add('right',1,u(.23,W),1.2,3,6);add('left',1,deep?u(.25,W):0,1.8,3,6);add('back',1,u(-.27,L),1.8,3,6);add('back',1,u(.27,L),1.2,3,6);
    /* первый этаж */
    wall(0,1,xh,-Z,Z,[Z-.65]);wall(0,1,-xh,-Z,Z,deep?[Z-1,-1.1,-Z+.8]:[Z-1,-Z+.8]);wall(0,0,zs,-X,-xh-h);
    room(0,'Кухня-гостиная',xh+h,X,-Z,Z,'live');room(0,'Прихожая',-xh+h,xh-h,-Z,Z,'hall');room(0,P.guest?'Спальня':'Кабинет',-X,-xh-h,zs+h,Z,P.guest?'bed':'work');
    if(deep){wall(0,0,zb,-X,-xh-h);room(0,'Санузел',-X,-xh-h,zb+h,zs-h,'bath');room(0,'Котельная',-X,-xh-h,-Z,zb-h,'boil')}else room(0,'Санузел',-X,-xh-h,-Z,zs-h,'bath');
    /* второй этаж */
    const zl=deep?-.3:-1.1;wall(1,1,xh,-Z,Z,[Z-.6,-Z+.6]);wall(1,1,-xh,-Z,Z,deep?[.6,-1.1,-Z+.8]:[.3,-Z+.7]);wall(1,0,0,xh+h,X);wall(1,0,zl,-X,-xh-h);
    room(1,'Спальня',xh+h,X,h,Z,'bed');room(1,'Спальня',xh+h,X,-Z,-h,'bed');room(1,'Холл',-xh+h,xh-h,-Z,Z,'land');room(1,'Спальня',-X,-xh-h,zl+h,Z,'bed');
    if(deep){wall(1,0,zb,-X,-xh-h);room(1,'Гардероб',-X,-xh-h,zb+h,zl-h,'ward');room(1,'Ванная',-X,-xh-h,-Z,zb-h,'bath')}else room(1,'Ванная',-X,-xh-h,-Z,zl-h,'bath');
    P.stair={x1:xh-h,x0:xh-h-.92,z0:Z-1.3,n:14,st:Math.min(.27,(2*Z-1.3-.75)/14),up:P.fh+P.slab};
  }else{
    const xh=mm(.125*L,1.2,1.7),nl=W>=12?4:W>=9.3?3:2,d=2*Z/nl,bd=d-1.2,zb=-Z+bd,rb=nl>2,zr=rb?-Z+.72*Z:-Z;P.xh=xh;
    add('front',0,-xs,ww,3,6);add('front',0,0,1.2,0,9,'door');add('front',0,xs,sw,0,9,'slide');
    for(let i=0;i<nl;i++)add('left',0,snap(Z-(i+.5)*d,.3),i?1.8:1.2,3,6);
    add('back',0,-xs,1.8,3,6);add('back',0,xs,1.8,3,6);
    if(rb)add('right',0,snap((zr-Z)/2,.3),1.2,3,6);add('right',0,snap(rb?(zr+Z)/2:0,.3),2.4,3,6);
    wall(0,1,-xh,-Z,Z,Array.from({length:nl},(_,i)=>i===nl-1?zb+h+.52:Z-(i+.5)*d));wall(0,1,xh,-Z,Z,rb?[Z-1,Math.max(zb+h+.52,zr-.7)]:[Z-1]);
    for(let i=1;i<nl;i++)wall(0,0,Z-i*d,-X,-xh-h);if(rb)wall(0,0,zr,xh+h,X);
    for(let i=0;i<nl;i++)room(0,'Спальня',-X,-xh-h,i===nl-1?-Z:Z-(i+1)*d+h,Z-i*d-(i?h:0),'bed');
    room(0,'Кухня-гостиная',xh+h,X,rb?zr+h:-Z,Z,'live');if(rb)room(0,'Кабинет',xh+h,X,-Z,zr-h,'work');
    room(0,'Прихожая',-xh+h,xh-h,zb+h,Z,'hall');const two=xh>=1.7&&nl<4;
    if(two){wall(0,0,zb,-xh+h,xh-h,[-xh/2,xh/2]);wall(0,1,0,-Z,zb-h);room(0,'Санузел',-xh+h,-h,-Z,zb-h,'bath');room(0,'Котельная',h,xh-h,-Z,zb-h,'boil');add('back',0,snap(-xh/2,.3),.6,5,4);add('back',0,snap(xh/2,.3),.6,5,4)}
    else{wall(0,0,zb,-xh+h,xh-h,[0]);room(0,'Санузел',-xh+h,xh-h,-Z,zb-h,'bath');add('back',0,0,.6,5,4)}
  }
  P.op=op;P.rooms=R;P.inner=Wl;P.void=[];P.wells=[];P.rail=[];P.gaps=[];P.door={side:'front',x:0};P.xd=0;P.slot={x0:xs-sw/2,x1:xs+sw/2};P.face='front';P.pane=[[xs-sw/2,xs+sw/2]];P.live=R.find(r=>r.k==='live');
  /* панорамные окна: от пола до 2,5 м, маленькие окна санузлов остаются */if(P.win==='pano')for(const o of op)if(o.type==='win'&&o.sill<5){o.sill=0;o.n=10}
}
/* раскладка блоков: ряды с перевязкой, углы через ряд, вырезы под проёмы, перемычки. Каркас — листы обшивки с вырезами.
   Угол стены заполняет то одна стена, то другая: у наружного угла короче становится одна из них, у внутреннего — длиннее */
export function masonry(P){
  const SS=SIDES(P),blocks=[],lintels=[],frame=P.walls==='frame',ends=(s,full)=>[-s.len/2-(s.a>0?full?0:-T:full?T:0),s.len/2+(s.b>0?full?0:-T:full?T:0)];
  const lay=(iv,r,put)=>{for(const[a,b]of iv){let x=a;while(b-x>.02){const g=(Math.floor((x-(r&1?.3:0))/MOD+1e-4)+1)*MOD+(r&1?.3:0),e=Math.min(b,g-x<.1?g+MOD:g);put((x+e)/2,e-x);x=e}}};
  for(let f=0;f<P.floors;f++){const S=SS[f];
    if(frame)for(const k in S){const s=S[k],[lo,hi]=ends(s,!s.ax),y=P.floorY(f),H=P.fh+(f<P.floors-1?P.slab:0),br=[lo,hi],row=f*(P.rows+1);
      for(let x=lo+1.2;x<hi-.15;x+=1.2)br.push(x);const ops=P.op.filter(o=>o.side===k&&o.fl===f);for(const o of ops)br.push(o.u-o.w/2,o.u+o.w/2);br.sort((a,b)=>a-b);
      for(let i=0;i<br.length-1;i++){const a=br[i],b=br[i+1];if(b-a<.02)continue;const c=(a+b)/2,o=ops.find(o=>Math.abs(c-o.u)<o.w/2),pc=o?[[0,o.sill*ROW],[(o.sill+o.n)*ROW,H]]:[[0,H]];
        for(const[q,w]of pc)if(w-q>.02){const[x,z]=s.at(c,-T/2);blocks.push({x,y:y+(q+w)/2,z,l:b-a,h:w-q,ax:s.ax,row:row+(q>0?8:i%8),d:s.len/2-Math.abs(c),th:T})}}}
    for(let r=0;r<P.rows;r++){const y=P.floorY(f)+(r+.5)*ROW,gr=f*(P.rows+1)+r;
      if(!frame)for(const k in S){const s=S[k],q=ends(s,(r&1)===s.ax);let iv=[q];
        for(const o of P.op){if(o.side!==k||o.fl!==f)continue;
          if(r>=o.sill&&r<o.sill+o.n)iv=cut(iv,o.u-o.w/2,o.u+o.w/2);
          else if(r===o.sill+o.n){const a=Math.max(q[0],o.u-o.w/2-.3),b=Math.min(q[1],o.u+o.w/2+.3);iv=cut(iv,a,b);const[x,z]=s.at((a+b)/2,-T/2);lintels.push({x,y,z,l:b-a,ax:s.ax,row:gr})}}
        lay(iv,r,(c,l)=>{const[x,z]=s.at(c,-T/2);blocks.push({x,y,z,l,ax:s.ax,row:gr,d:s.len/2-Math.abs(c),th:T})})}
      for(const w of P.inner){if(w.fl!==f)continue;let iv=[[w.a,w.b]];if(r<8)for(const d of w.doors)iv=cut(iv,d-.42,d+.42);
        if(frame){if(r&&r!==8)continue;const h=r?P.fh-2:2;for(const[a,b]of r?[[w.a,w.b]]:iv){const c=(a+b)/2,q={y:P.floorY(f)+(r?2:0)+h/2,l:b-a,h,row:gr,d:3,th:.2,strip:1};blocks.push(w.ax?{...q,x:w.c,z:c,ax:1}:{...q,x:c,z:w.c,ax:0})}continue}
        lay(iv,r,(c,l)=>blocks.push(w.ax?{x:w.c,y,z:c,l,ax:1,row:gr,d:3,th:.2}:{x:c,y,z:w.c,l,ax:0,row:gr,d:3,th:.2}))}}}
  /* верх: фронтоны под двускатной крышей или парапет плоской */
  const base=P.floors*(P.rows+1),S=SS[P.floors-1],flat=P.roof==='flat',tg=Math.tan(P.pitch);
  if(P.roof!=='hip')for(const k in S){const s=S[k];
    if(flat){if(frame){const[a,b]=ends(s,!s.ax),[x,z]=s.at((a+b)/2,-T/2);blocks.push({x,y:P.wallTop+P.para/2,z,l:b-a,h:P.para,ax:s.ax,row:base,d:1,th:T,strip:1})}else for(let r=0;r<2;r++)lay([ends(s,(r&1)===s.ax)],r,(c,l)=>{const[x,z]=s.at(c,-T/2);blocks.push({x,y:P.wallTop+(r+.5)*ROW,z,l,ax:s.ax,row:base+r,d:s.len/2-Math.abs(c),th:T})});continue}
    const C=crest(P,k,s),i=C.findIndex(c=>c[1]>0);if(i<0)continue;const c0=C[i][0],h=C[i][1]/tg;
    if(frame){const n=Math.round(h*2/.3),w=h*2/n;for(let i=0;i<n;i++){const c=-h+(i+.5)*w,q=(h-Math.abs(c)-.1)*tg;if(q<.05)continue;const[x,z]=s.at(c0+c,-T/2);blocks.push({x,y:P.wallTop+q/2,z,l:w,h:q,ax:s.ax,row:base+i%4,d:1,th:T,strip:1})}}
    else for(let r=0;;r++){const q=h-(r+.62)*ROW/tg;if(q<.3)break;lay([[-q,q]],r,(c,l)=>{const[x,z]=s.at(c0+c,-T/2);blocks.push({x,y:P.wallTop+(r+.5)*ROW,z,l,ax:s.ax,row:base+r,d:q-Math.abs(c),th:T})})}}
  return{blocks,lintels,rowsAll:base};
}
