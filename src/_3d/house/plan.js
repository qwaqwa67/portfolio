/* Параметры дома → размеры и проёмы. Ничего не знает о Three.js. Метры, дом стоит центром в нуле, фасад смотрит на +z. */
export const DEF={area:120,floors:2,roof:'gable',walls:'gas',facade:'plaster',facadeColor:'#ece7db',roofColor:'#4b4f55',terrace:true};
export const MOD=.6,ROW=.25,T=.3,Y0=.25,FAC=.13;
const snap=(v,s)=>Math.round(v/s)*s;
export function plan(par){
  const o=Object.assign({},DEF,par),foot=o.area/o.floors;
  const L=snap(Math.sqrt(foot*1.36),MOD),W=snap(foot/L,MOD);
  const rows=11,fh=rows*ROW,slab=ROW,wallTop=Y0+o.floors*fh+(o.floors-1)*slab;
  const u=(f,len)=>snap(f*len,.3),op=[];
  const add=(side,fl,pos,w,sill,n,type='win')=>op.push({side,fl,u:pos,w,sill,n,type});
  add('front',0,u(-.3,L),1.8,3,6);add('front',0,0,1.2,0,9,'door');add('front',0,u(.3,L),2.4,0,9,'slide');
  add('right',0,0,2.4,3,6);add('left',0,u(.2,W),1.2,3,6);add('back',0,u(-.27,L),1.8,3,6);add('back',0,u(.27,L),1.2,3,6);
  if(o.floors>1){add('front',1,u(-.3,L),1.8,3,6);add('front',1,0,1.2,3,6);add('front',1,u(.3,L),1.8,3,6);
    add('right',1,u(-.23,W),1.2,3,6);add('right',1,u(.23,W),1.2,3,6);add('left',1,0,1.8,3,6);add('back',1,u(-.27,L),1.8,3,6);add('back',1,u(.27,L),1.2,3,6)}
  const pitch=35*Math.PI/180,rise=W/2*Math.tan(pitch);
  return Object.assign(o,{L,W,rows,fh,slab,wallTop,op,pitch,rise,ov:.5,ridge:wallTop+rise,floorY:f=>Y0+f*(fh+slab)});
}
/* сторона дома: точка вдоль стены u, глубина наружу d → мир; ry — поворот, чтобы +z смотрел наружу */
export const SIDE=P=>({front:{len:P.L,at:(u,d)=>[u,P.W/2+d],ry:0,ax:0},back:{len:P.L,at:(u,d)=>[u,-P.W/2-d],ry:Math.PI,ax:0},
  right:{len:P.W,at:(u,d)=>[P.L/2+d,u],ry:Math.PI/2,ax:1},left:{len:P.W,at:(u,d)=>[-P.L/2-d,u],ry:-Math.PI/2,ax:1}});
/* раскладка блоков: ряды с перевязкой, углы через ряд, вырезы под проёмы, перемычки */
export function masonry(P){
  const S=SIDE(P),blocks=[],lintels=[];
  const cut=(iv,a,b)=>iv.flatMap(([x,y])=>b<=x||a>=y?[[x,y]]:[[x,Math.max(x,a)],[Math.min(y,b),y]].filter(q=>q[1]-q[0]>.02));
  const lay=(iv,r,put)=>{for(const[a,b]of iv){let x=a;while(b-x>.02){const g=(Math.floor((x-(r&1?.3:0))/MOD+1e-4)+1)*MOD+(r&1?.3:0),e=Math.min(b,g-x<.1?g+MOD:g);put((x+e)/2,e-x);x=e}}};
  for(let f=0;f<P.floors;f++)for(let r=0;r<P.rows;r++){const y=P.floorY(f)+(r+.5)*ROW,gr=f*(P.rows+1)+r;
    for(const k in S){const s=S[k],full=(r&1)===(s.ax),h=s.len/2-(full?0:T);let iv=[[-h,h]];
      for(const o of P.op){if(o.side!==k||o.fl!==f)continue;
        if(r>=o.sill&&r<o.sill+o.n)iv=cut(iv,o.u-o.w/2,o.u+o.w/2);
        else if(r===o.sill+o.n){iv=cut(iv,o.u-o.w/2-.3,o.u+o.w/2+.3);const[x,z]=s.at(o.u,-T/2);lintels.push({x,y,z,l:o.w+.6,ax:s.ax,row:gr})}}
      lay(iv,r,(c,l)=>{const[x,z]=s.at(c,-T/2);blocks.push({x,y,z,l,ax:s.ax,row:gr,d:h-Math.abs(c),th:T})})}
    /* внутренние стены: одна поперёк, одна вдоль, с дверными проёмами */
    const ix=-.9,iz=-.3,dr=r<8;
    lay(dr?[[-P.W/2+T,-1.5],[-.6,P.W/2-T]]:[[-P.W/2+T,P.W/2-T]],r,(c,l)=>blocks.push({x:ix-.1,y,z:c,l,ax:1,row:gr,d:3,th:.2}));
    lay(dr?[[ix,.9],[1.8,P.L/2-T]]:[[ix,P.L/2-T]],r,(c,l)=>blocks.push({x:c,y,z:iz-.1,l,ax:0,row:gr,d:3,th:.2}));}
  /* фронтоны */
  const base=P.floors*(P.rows+1);
  for(let r=0;;r++){const h=P.W/2-(r+.62)*ROW/Math.tan(P.pitch);if(h<.3)break;
    for(const k of['right','left'])lay([[-h,h]],r,(c,l)=>{const[x,z]=S[k].at(c,-T/2);blocks.push({x,y:P.wallTop+(r+.5)*ROW,z,l,ax:1,row:base+r,d:h-Math.abs(c),th:T})})}
  return{blocks,lintels,rowsAll:base};
}
