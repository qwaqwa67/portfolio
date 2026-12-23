/* Параметры дома → размеры, проёмы и комнаты. Ничего не знает о Three.js. Метры, дом стоит центром в нуле, фасад смотрит на +z. */
export const DEF={area:120,floors:2,roof:'gable',walls:'gas',facade:'plaster',facadeColor:'#ece7db',roofColor:'#4b4f55',terrace:true,garage:false,sauna:false,ready:'eng',shape:'rect',win:'std',acc:'none',accColor:'#b98d62',deck:false,light:false};
export const MOD=.6,ROW=.25,T=.3,Y0=.25,FAC=.13;
/* второй этаж со сдвигом: на сколько уехал вправо, насколько рама верхнего этажа выступает вперёд */
export const OFF=2.4,RIM=.55;
const snap=(v,s)=>Math.round(v/s)*s,mm=(x,a,b)=>Math.max(a,Math.min(b,x)),D2R=Math.PI/180;
export function plan(par){
  const o=Object.assign({},DEF,par),foot=o.area/o.floors;
  const shift=o.shape==='shift'&&o.floors===2,l=snap(Math.sqrt(foot*(shift?1.9:1.36)),.3),W=snap(foot/l,.3),L=l+(shift?OFF:0);
  if(!shift){o.shape='rect';o.acc=o.acc||'none'}else o.roof='flat';/* L и W — габарит, а размеры каждого этажа в fp */
  const rows=11,fh=rows*ROW,slab=ROW,wallTop=Y0+o.floors*fh+(o.floors-1)*slab,u=(f,len)=>snap(f*len,.3);
  const P=Object.assign(o,{L,W,rows,fh,slab,wallTop,ov:.5,floorY:f=>Y0+f*(fh+slab)});
  P.fp=Array.from({length:o.floors},(_,f)=>{const x0=-L/2+(shift&&f?OFF:0);return{x0,x1:x0+l,z0:-W/2,z1:W/2,cx:x0+l/2,L:l,W}});
  if(shift)faces(P);else rooms(P,u);
  /* крыша: у широкого дома скат положе, чтобы конёк не задирался выше 4,2 м */
  const hz=W/2,pitch=o.roof==='hip'?Math.atan(Math.min(Math.tan(27*D2R),3.4/hz)):Math.atan(Math.min(Math.tan(35*D2R),4.2/hz)),tg=Math.tan(pitch);
  P.pitch=pitch;P.rise=o.roof==='flat'?0:hz*tg;P.para=o.roof==='flat'?.5:0;P.ridge=o.roof==='flat'?wallTop+.6:wallTop+P.rise;
  /* труба: где стоит и откуда выходит из кровли */
  const cx=shift?P.fp[1].cx-l*.18:-L*.21,cz=shift?-W*.2:-.85,hipD=Math.min(hz+.5-.85,L/2+.5+cx);
  P.chim={x:cx,z:cz,y0:o.roof==='flat'?wallTop+.1:o.roof==='hip'?wallTop+.1+(hipD-.5)*tg:wallTop+(hz-.85)*tg,y1:o.roof==='flat'?wallTop+1.35:P.ridge+1.05};
  P.plot={x:Math.max(12,L/2+7.5),z:Math.max(10,hz+6.7),h:1.5};
  /* пристройки: прямоугольники на участке */
  P.spot={garage:{x0:-L/2-5.9,x1:-L/2-1.6,z0:hz-6.4,z1:hz-.2,h:2.62},sauna:{x0:L/2+2.3,x1:L/2+6.5,z0:-hz-1,z1:-hz+3.6,h:2.35},terrace:{x0:shift?P.slot.x0-.75:1.35,x1:shift?L/2:Math.min(L/2+.55,P.plot.x-1),z0:hz+FAC+.02,z1:hz+(shift?4.2:3)}};
  P.gar=o.garage?P.spot.garage:null;P.sau=o.sauna?P.spot.sauna:null;P.ter=o.terrace?P.spot.terrace:null;
  return P;
}
/* Дом со сдвигом: пока только снаружи, комнаты появятся на следующем шаге. Слева спальни, посередине вход, правее гостиная высотой в два этажа, над навесом — хозяйская спальня */
function faces(P){
  const[a,b]=P.fp,op=[],pano=P.win==='pano',Z=P.W/2,q=x=>Math.round(x/.3)*.3,sw=a.L>=15?4.2:3;
  const add=(fl,side,x,w,type='win',tall)=>{const f=P.fp[fl],full=pano||type!=='win';op.push({side,fl,u:side==='front'||side==='back'?x-f.cx:x,w,sill:full?0:3,n:tall&&!fl?12:full?(type==='door'?9:10):6,type,tall:!!tall})};
  /* ряд одинаковых окон на отрезке: поровну места по краям и между ними */
  const row=(fl,side,x0,x1,w,gap)=>{const n=Math.max(0,Math.floor((x1-x0-gap)/(w+gap)));if(!n)return;const g=(x1-x0-n*w)/(n+1);for(let i=0;i<n;i++)add(fl,side,x0+g+(w+g)*i+w/2,w)};
  const xs=q(a.x1-1.8-sw/2),xd=xs-sw/2-1.65;P.slot={x0:xs-sw/2,x1:xs+sw/2};/* площадка под навесом */P.over={x0:a.x1+.7,x1:b.x1+.3,z0:-Z-.1,z1:Z+.6};P.xd=xd;P.xh=.6;
  add(0,'front',xd,1.2,'door');add(0,'front',xs,sw,'slide',P.light);row(0,'front',a.x0,xd-1,pano?2.4:1.8,.75);
  add(1,'front',xs,P.light?sw:pano?2.4:1.8,'win',P.light);row(1,'front',b.x0,xs-sw/2-.6,pano?2.4:1.8,.9);row(1,'front',xs+sw/2+.3,b.x1,pano?2.4:1.8,.6);
  add(0,'right',Z>4?.6:0,pano?3:2.4,'slide');add(0,'left',.9,1.8);
  if(P.W>=8.4){add(1,'right',Z*.48,pano?2.4:1.8);add(1,'right',-Z*.48,1.8)}else add(1,'right',0,pano?2.4:1.8);
  add(1,'left',Z*.4,2.4,P.deck?'slide':'win');
  row(0,'back',a.x0,a.x1,1.8,1.5);row(1,'back',b.x0,b.x1,1.8,1.8);
  P.op=op;P.rooms=[];P.inner=[];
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
  P.op=op;P.rooms=R;P.inner=Wl;
}
/* сторона этажа f: точка вдоль стены u (от её середины), глубина наружу d → мир; ry — поворот, чтобы +z смотрел наружу */
export const SIDE=(P,f=0)=>{const q=P.fp[Math.min(f,P.fp.length-1)],c=q.cx;return{front:{len:q.L,at:(u,d)=>[c+u,P.W/2+d],ry:0,ax:0},back:{len:q.L,at:(u,d)=>[c+u,-P.W/2-d],ry:Math.PI,ax:0},
  right:{len:P.W,at:(u,d)=>[q.x1+d,u],ry:Math.PI/2,ax:1},left:{len:P.W,at:(u,d)=>[q.x0-d,u],ry:-Math.PI/2,ax:1}}};
export const SIDES=P=>P.fp.map((_,f)=>SIDE(P,f));
export const cut=(iv,a,b)=>iv.flatMap(([x,y])=>b<=x||a>=y?[[x,y]]:[[x,Math.max(x,a)],[Math.min(y,b),y]].filter(q=>q[1]-q[0]>.02));
/* раскладка блоков: ряды с перевязкой, углы через ряд, вырезы под проёмы, перемычки. Каркас — листы обшивки с вырезами */
export function masonry(P){
  const SS=SIDES(P),blocks=[],lintels=[],frame=P.walls==='frame';let S=SS[0];
  const lay=(iv,r,put)=>{for(const[a,b]of iv){let x=a;while(b-x>.02){const g=(Math.floor((x-(r&1?.3:0))/MOD+1e-4)+1)*MOD+(r&1?.3:0),e=Math.min(b,g-x<.1?g+MOD:g);put((x+e)/2,e-x);x=e}}};
  for(let f=0;f<P.floors;f++){S=SS[f];
    if(frame)for(const k in S){const s=S[k],hh=s.len/2-(s.ax?T:0),y=P.floorY(f),H=P.fh+(f<P.floors-1?P.slab:0),br=[-hh,hh],row=f*(P.rows+1);
      for(let x=-hh+1.2;x<hh-.15;x+=1.2)br.push(x);const ops=P.op.filter(o=>o.side===k&&o.fl===f);for(const o of ops)br.push(o.u-o.w/2,o.u+o.w/2);br.sort((a,b)=>a-b);
      for(let i=0;i<br.length-1;i++){const a=br[i],b=br[i+1];if(b-a<.02)continue;const c=(a+b)/2,o=ops.find(o=>Math.abs(c-o.u)<o.w/2),pc=o?[[0,o.sill*ROW],[(o.sill+o.n)*ROW,H]]:[[0,H]];
        for(const[q,w]of pc)if(w-q>.02){const[x,z]=s.at(c,-T/2);blocks.push({x,y:y+(q+w)/2,z,l:b-a,h:w-q,ax:s.ax,row:row+(q>0?8:i%8),d:hh-Math.abs(c),th:T})}}}
    for(let r=0;r<P.rows;r++){const y=P.floorY(f)+(r+.5)*ROW,gr=f*(P.rows+1)+r;
      if(!frame)for(const k in S){const s=S[k],full=(r&1)===(s.ax),h=s.len/2-(full?0:T);let iv=[[-h,h]];
        for(const o of P.op){if(o.side!==k||o.fl!==f)continue;
          if(r>=o.sill&&r<o.sill+o.n)iv=cut(iv,o.u-o.w/2,o.u+o.w/2);
          else if(r===o.sill+o.n){iv=cut(iv,o.u-o.w/2-.3,o.u+o.w/2+.3);const[x,z]=s.at(o.u,-T/2);lintels.push({x,y,z,l:o.w+.6,ax:s.ax,row:gr})}}
        lay(iv,r,(c,l)=>{const[x,z]=s.at(c,-T/2);blocks.push({x,y,z,l,ax:s.ax,row:gr,d:h-Math.abs(c),th:T})})}
      for(const w of P.inner){if(w.fl!==f)continue;let iv=[[w.a,w.b]];if(r<8)for(const d of w.doors)iv=cut(iv,d-.42,d+.42);
        if(frame){if(r&&r!==8)continue;const h=r?P.fh-2:2;for(const[a,b]of r?[[w.a,w.b]]:iv){const c=(a+b)/2,q={y:P.floorY(f)+(r?2:0)+h/2,l:b-a,h,row:gr,d:3,th:.2,strip:1};blocks.push(w.ax?{...q,x:w.c,z:c,ax:1}:{...q,x:c,z:w.c,ax:0})}continue}
        lay(iv,r,(c,l)=>blocks.push(w.ax?{x:w.c,y,z:c,l,ax:1,row:gr,d:3,th:.2}:{x:c,y,z:w.c,l,ax:0,row:gr,d:3,th:.2}))}}}
  const base=P.floors*(P.rows+1);
  if(frame&&P.roof!=='hip'){const flat=P.roof==='flat';for(const k in S){const s=S[k];if(!flat&&!s.ax)continue;const n=flat?1:Math.round(s.len/.3),w=(s.len-(flat&&s.ax?T*2:0))/n;for(let i=0;i<n;i++){const c=-w*n/2+(i+.5)*w,h=flat?P.para:Math.max(0,(s.len/2-Math.abs(c)-.1)*Math.tan(P.pitch));if(h<.05)continue;const[x,z]=s.at(c,-T/2);blocks.push({x,y:P.wallTop+h/2,z,l:w,h,ax:s.ax,row:base+i%4,d:1,th:T,strip:1})}}}
  else if(P.roof==='gable')for(let r=0;;r++){const h=P.W/2-(r+.62)*ROW/Math.tan(P.pitch);if(h<.3)break;
    for(const k of['right','left'])lay([[-h,h]],r,(c,l)=>{const[x,z]=S[k].at(c,-T/2);blocks.push({x,y:P.wallTop+(r+.5)*ROW,z,l,ax:1,row:base+r,d:h-Math.abs(c),th:T})})}
  else if(P.roof==='flat')for(let r=0;r<2;r++)for(const k in S){const s=S[k],h=s.len/2-((r&1)===s.ax?0:T);lay([[-h,h]],r,(c,l)=>{const[x,z]=s.at(c,-T/2);blocks.push({x,y:P.wallTop+(r+.5)*ROW,z,l,ax:s.ax,row:base+r,d:h-Math.abs(c),th:T})})}
  return{blocks,lintels,rowsAll:base};
}
