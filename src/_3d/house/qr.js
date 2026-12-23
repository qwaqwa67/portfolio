/* QR-код в браузере, без чужих сервисов: байты, коррекция M, версии 1–12 (до 287 байт). Возвращает {n, d}: сторона в клетках и путь для SVG */
const EC=[0,10,16,26,18,24,16,18,22,22,26,30,22],BL=[0,1,1,1,2,2,4,4,4,5,5,5,8],ALL=[0,26,44,70,100,134,172,196,242,292,346,404,466];/* на блок: байт коррекции; блоков; всего байт */
const E=[],Lg=[];for(let i=0,x=1;i<255;i++){E[i]=x;Lg[x]=i;x<<=1;if(x&256)x^=0x11d}const mul=(a,b)=>a&&b?E[(Lg[a]+Lg[b])%255]:0;
export function qr(text){const T=new TextEncoder().encode(text);let v=1;while(v<13&&ALL[v]-EC[v]*BL[v]<T.length+(v>9?3:2))v++;if(v>12)return null;
  const cap=ALL[v]-EC[v]*BL[v],bits=[],bit=(x,n)=>{while(n--)bits.push(x>>n&1)};bit(4,4);bit(T.length,v>9?16:8);for(const c of T)bit(c,8);bit(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
  const D=[];for(let i=0;i<bits.length;i+=8)D.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;D.length<cap;i++)D.push(i&1?17:236);
  let G=[1];for(let i=0;i<EC[v];i++){const n=new Array(G.length+1).fill(0);G.forEach((c,k)=>{n[k]^=c;n[k+1]^=mul(c,E[i])});G=n}
  const nb=BL[v],sh=Math.floor(cap/nb),lg=cap%nb,A=[],C=[];for(let i=0,o=0;i<nb;i++){const l=sh+(i>=nb-lg?1:0),d=D.slice(o,o+l),r=[...d,...new Array(EC[v]).fill(0)];o+=l;for(let k=0;k<l;k++){const f=r[k];if(f)for(let j=0;j<G.length;j++)r[k+j]^=mul(G[j],f)}A.push(d);C.push(r.slice(l))}
  const W=[];for(let i=0;i<=sh;i++)for(const d of A)if(i<d.length)W.push(d[i]);for(let i=0;i<EC[v];i++)for(const c of C)W.push(c[i]);
  const n=17+v*4,M=Array.from({length:n},()=>new Array(n).fill(0)),F=Array.from({length:n},()=>new Array(n).fill(false)),set=(x,y,b)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=b?1:0;F[y][x]=true}};
  for(let i=0;i<n;i++){set(6,i,!(i&1));set(i,6,!(i&1))}
  for(const[a,b]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(a+x,b+y,d!==2&&d!==4)}
  if(v>1){const k=Math.floor(v/7)+2,st=Math.ceil((n-13)/(k-1)/2)*2,P=[6];for(let i=0;i<k-1;i++)P.splice(1,0,n-7-i*st);for(const a of P)for(const b of P){if((a===6&&(b===6||b===n-7))||(a===n-7&&b===6))continue;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!==1)}}
  if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>11)*0x1f25;const q=v<<12|r;for(let i=0;i<18;i++){const b=q>>i&1,a=n-11+i%3,c=Math.floor(i/3);set(a,c,b);set(c,a,b)}}
  const fmt=m=>{const d=m;let r=d;/* уровень M = 00 */for(let i=0;i<10;i++)r=r<<1^(r>>9)*0x537;const q=(d<<10|r)^0x5412,b=i=>q>>i&1;for(let i=0;i<6;i++)set(8,i,b(i));set(8,7,b(6));set(8,8,b(7));set(7,8,b(8));for(let i=9;i<15;i++)set(14-i,8,b(i));for(let i=0;i<8;i++)set(n-1-i,8,b(i));for(let i=8;i<15;i++)set(8,n-15+i,b(i));set(8,n-8,1)};fmt(0);
  let i=0;for(let r=n-1;r>0;r-=2){if(r===6)r=5;for(let k=0;k<n;k++)for(let j=0;j<2;j++){const x=r-j,y=(r+1&2)?k:n-1-k;if(!F[y][x]&&i<W.length*8){M[y][x]=W[i>>3]>>7-(i&7)&1;i++}}}
  const K=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2],flip=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&K[m](x,y)===0)M[y][x]^=1};
  const bad=()=>{let s=0,dk=0;const line=g=>{let c=-1,l=0,h='';for(let k=0;k<n;k++){const b=g(k);h+=b;if(b===c){if(++l===5)s+=3;else if(l>5)s++}else{c=b;l=1}}for(const q of['10111010000','00001011101'])for(let k=h.indexOf(q);k>-1;k=h.indexOf(q,k+1))s+=40};
    for(let a=0;a<n;a++){line(k=>M[a][k]);line(k=>M[k][a]);for(let b=0;b<n;b++){dk+=M[a][b];if(a&&b&&M[a][b]===M[a-1][b]&&M[a][b]===M[a][b-1]&&M[a][b]===M[a-1][b-1])s+=3}}return s+Math.floor(Math.abs(dk*20-n*n*10)/(n*n))*10};
  let best=0,min=1e9;for(let m=0;m<8;m++){flip(m);fmt(m);const s=bad();if(s<min){min=s;best=m}flip(m)}flip(best);fmt(best);
  let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(M[y][x]){let l=1;while(x+l<n&&M[y][x+l])l++;d+=`M${x} ${y}h${l}v1h-${l}z`;x+=l-1}return{n,d}}
