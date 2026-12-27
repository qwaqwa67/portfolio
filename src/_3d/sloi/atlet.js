/* «Что работает» (фитнес): атлет из линий-точек делает упражнение, рабочие мышцы горят цветом направления.
   Тело — манекен MakeHuman (CC0) с 26 костями. Поза задана целями (таз, стопы, кисти), колени и локти считаются сами, поэтому стопы и ладони не скользят.
   Нажали на мышцу — видно, какое упражнение её нагружает; «частая ошибка» показывает тот же подход с неправильной техникой. */
import{Scene,PerspectiveCamera,WebGLRenderer,BufferGeometry,BufferAttribute,ShaderMaterial,Points,Mesh,PlaneGeometry,Vector2,Vector3,Vector4,Quaternion,Matrix4,Color,AdditiveBlending,DoubleSide}from'three';
import{clamp,mix,seg,calm,loop,spring,drag,watch,grade}from'../house/str/lib.js';
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z),R=Math.PI/180,rest=()=>new Promise(r=>setTimeout(r)),io=t=>t*t*(3-2*t);
/* ===== упражнения. A начало, B конечная точка, E ошибка (замены для B), EA (замены для A). Правая сторона, если не задана, повторяет левую */
const fl=(x,z,t=0,y=.073)=>({fl:[x,y,z],ffl:[Math.sin(t*R),0,Math.cos(t*R)],kl:[Math.sin(t*R),0,Math.cos(t*R)]}),UP={ful:[0,1,0]},BAR={fc:1,hs:1};
export const EX={
  prised:{az:-38,w:1.72,h:1.75,cy:.86,bar:1,t:[2.2,.35,1.3,.5],m:{kvad:1,yagod:.9,privod:.55,poyas:.5,press:.35},hot:{E:['shin.L','shin.R','sp2']},
    A:{pe:[0,.89,0],pr:[2,0,0],sp:[0,0,0],...BAR,hl:[.37,1.40,-.10],el:[.35,-.9,-.35],hdl:[.05,.86,-.5],pnl:[0,.5,.86],...fl(.17,0,22)},B:{pe:[0,.47,-.25],pr:[36,0,0],sp:[-6,0,0],nk:[-16,0,0]},
    E:{pe:[0,.50,-.27],pr:[30,0,0],sp:[52,0,0],nk:[-14,0,0],kl:[-.62,0,.78]}},
  rumyn:{az:-62,w:1.6,h:1.75,cy:.84,bar:1,t:[2.4,.3,1.4,.5],m:{biceps_bedra:1,yagod:.95,poyas:.7,verh:.4},hot:{E:['sp1','sp2','chest']},
    A:{pe:[0,.89,.01],pr:[0,0,0],sp:[0,0,0],fc:1,hl:[.27,.84,.12],el:[.4,0,-1],hdl:[0,-1,.1],pnl:[0,0,-1],...fl(.13,0,8)},B:{pe:[0,.83,-.24],pr:[72,0,0],sp:[-4,0,0],nk:[-22,0,0],hl:[.27,.47,.13]},
    E:{pe:[0,.80,-.14],pr:[34,0,0],sp:[74,0,0],nk:[10,0,0],hl:[.27,.40,.26]}},
  tyaga:{az:-52,w:1.6,h:1.6,cy:.74,bar:1,t:[1.5,.3,1.1,.45],m:{shir:1,verh:.85,bic:.75,poyas:.45,biceps_bedra:.3},hot:{E:['sp1','sp2','neck']},
    A:{pe:[0,.80,-.22],pr:[58,0,0],sp:[-4,0,0],nk:[-18,0,0],fc:1,hl:[.28,.55,.20],el:[.45,.4,-1],hdl:[0,-1,0],pnl:[0,0,-1],...fl(.14,0,10)},B:{hl:[.27,.83,.03],cl:[-8,-8]},
    E:{pe:[0,.84,-.12],pr:[26,0,0],sp:[40,0,0],nk:[-30,0,0],hl:[.27,.92,.20],cl:[14,14]}},
  zhim:{az:-28,w:1.9,h:2.15,cy:1.06,bar:1,t:[1.3,.35,1.8,.4],m:{delta:1,tri:.8,verh:.55,press:.4},hot:{E:['sp1','sp2']},
    A:{pe:[0,.89,0],pr:[0,0,0],sp:[-4,0,0],fc:1,hl:[.25,1.36,.16],el:[.35,-1,.35],hdl:[0,.95,-.3],pnl:[0,.3,.95],...fl(.14,0,12)},B:{hl:[.27,1.80,.03],cl:[20,20],hdl:[0,1,-.1],nk:[4,0,0]},
    E:{pe:[0,.875,.10],pr:[-12,0,0],sp:[-34,0,0],hl:[.29,1.74,-.06],cl:[24,24]}},
  otzhim:{az:-64,w:1.9,h:1.1,cy:.36,el:9,oz:-.5,mat:[0,-.5,.42,1.02],t:[1.7,.25,1.1,.4],m:{grud:1,tri:.8,delta:.6,press:.5},hot:{E:['sp1','pelvis']},
    A:{pe:[0,.375,-.47],pr:[72,0,0],sp:[0,0,0],nk:[-16,0,0],hl:[.23,.04,.0],el:[.75,.2,-.65],hdl:[0,0,1],pnl:[0,-1,0],fl:[.09,.115,-1.25],ffl:[0,-.96,.2],ful:[0,.2,.96],tl:72,kl:[0,-1,0]},B:{pe:[0,.185,-.435],pr:[85.5,0,0],hl:[.23,.04,.0]},
    E:{pe:[0,.115,-.45],pr:[93,0,0],sp:[-35,0,0],nk:[-22,0,0]}},
  planka:{az:-60,w:1.8,h:1,cy:.3,el:9,oz:-.5,mat:[0,-.5,.42,1.02],t:[1.6,1,1.6,.6],m:{press:1,kosye:.75,delta:.45,yagod:.5,poyas:.4},hot:{E:['sp1','sp2']},
    A:{pe:[0,.225,-.48],pr:[82,0,0],sp:[2,0,0],nk:[-10,0,0],hl:[.12,.04,.22],el:[.1,-1,-.1],hdl:[-.1,0,1],pnl:[0,-1,0],fl:[.09,.115,-1.28],ffl:[0,-.96,.2],ful:[0,.2,.96],tl:72,kl:[0,-1,0],fr:[-.09,.115,-1.28],ffr:[0,-.96,.2],fur:[0,.2,.96],tr:72,kr:[0,-1,0]},B:{fl:[.10,.37,-1.23],ffl:[0,-.75,-.6],ful:[0,-.6,.75],tl:10,pe:[0,.235,-.48]},
    E:{fl:[.09,.115,-1.28],ffl:[0,-.96,.2],ful:[0,.2,.96],tl:72,pe:[0,.135,-.475],pr:[96,0,0],sp:[-31,0,0],nk:[18,0,0]}},
  most:{az:-118,w:1.7,h:1,cy:.28,el:9,oz:-.12,mat:[0,-.15,.42,.95],t:[1.3,.8,1.7,.4],m:{yagod:1,biceps_bedra:.8,poyas:.5,press:.35},hot:{E:['sp1','sp2']},
    A:{pe:[0,.115,.03],pr:[-91,0,0],sp:[0,0,0],nk:[8,0,0],hl:[.31,.045,.02],el:[1,-.4,0],hdl:[.1,0,1],pnl:[0,-1,0],...fl(.13,.36,6),kl:[0,1,.2]},B:{pe:[0,.335,-.045],pr:[-117,0,0],nk:[26,0,0]},
    E:{pe:[0,.40,-.03],pr:[-98,0,0],sp:[-48,0,0],nk:[44,0,0]}},
  voin:{az:-14,w:2,h:1.7,cy:.72,ox:.02,mat:[0,0,1.05,.42],t:[1.8,1.6,1.4,.5],m:{kvad:1,yagod:.75,delta:.65,privod:.6,press:.35},hot:{E:['shin.L','sp1']},
    A:{pe:[0,.735,0],pr:[0,0,0],sp:[0,0,0],hl:[.20,.86,.05],el:[.5,0,-1],hdl:[.05,-1,0],pnl:[-1,0,0],hr:[-.20,.86,.05],er:[-.5,0,-1],hdr:[-.05,-1,0],pnr:[1,0,0],fl:[.64,.073,0],ffl:[1,0,0],kl:[1,.1,0],fr:[-.62,.073,0],ffr:[-.25,0,1],kr:[-.4,0,1]},B:{pe:[.13,.565,0],nk:[0,78,0],hl:[.78,1.02,0],hr:[-.52,1.02,0],el:[0,-1,-.3],er:[0,-1,-.3],hdl:[1,0,0],pnl:[0,-1,0],hdr:[-1,0,0],pnr:[0,-1,0]},
    E:{pe:[.13,.565,0],pr:[14,0,-14],sp:[16,0,-16],kl:[.72,0,.72],hl:[.72,.82,.15],hr:[-.40,1.06,.12]}},
  sobaka:{az:-66,w:1.7,h:1.3,cy:.45,el:8,oz:.1,mat:[0,.12,.42,1.0],t:[1.8,1.6,1.6,.4],m:{biceps_bedra:.9,ikry:.9,shir:.75,delta:.7,verh:.4},hot:{E:['sp1','sp2','hand.L','hand.R']},
    A:{pe:[0,.60,-.10],pr:[128,0,0],sp:[4,0,0],nk:[-6,0,0],hl:[.20,.04,.60],el:[.7,.1,-.4],hdl:[0,0,1],pnl:[0,-1,0],fl:[.12,.13,-.44],ffl:[0,-.72,.7],ful:[0,.7,.72],tl:42,kl:[0,-.2,1]},B:{pe:[0,.80,-.02],pr:[140,0,0],sp:[0,0,0],nk:[0,0,0],fl:[.12,.078,-.44],ffl:[0,-.05,1],ful:[0,1,.05],tl:0},
    E:{pe:[0,.72,-.0],pr:[104,0,0],sp:[62,0,0],nk:[-34,0,0],fl:[.12,.12,-.44],ffl:[0,-.62,.78],ful:[0,.78,.62],tl:36}},
  shpagat:{az:-58,w:1.9,h:1.5,cy:.52,el:8,mat:[0,0,.42,1.05],t:[2.2,1.8,1.6,.5],m:{biceps_bedra:1,kvad:.7,privod:.75,yagod:.4},hot:{E:['pelvis','thigh.R','sp1']},
    A:{pe:[0,.40,-.03],pr:[4,0,0],sp:[0,0,0],hl:[.27,.62,.10],el:[.5,0,-1],hdl:[.1,-1,.1],pnl:[-1,0,0],fl:[.10,.073,.68],ffl:[0,.5,.86],ful:[0,.86,-.5],kl:[0,1,.2],fr:[-.10,.06,-.76],ffr:[0,-.1,-1],fur:[0,-1,.1],kr:[0,-1,.2]},B:{pe:[0,.145,0],pr:[2,0,0],hl:[.17,1.17,.04],el:[1,0,.1],hdl:[-.3,1,0],pnl:[-1,-.3,0],cl:[16,16],fl:[.10,.06,.82],ffl:[0,.9,.42],ful:[0,.42,-.9],fr:[-.10,.05,-.81]},
    E:{pe:[-.02,.22,0],pr:[22,-34,-8],sp:[30,0,10],hl:[.24,.30,.34],el:[.5,0,-1],hdl:[.1,-1,.1],pnl:[-1,0,0],cl:[0,0],fr:[-.26,.05,-.76],kr:[-1,0,0],ffr:[-.9,0,-.4],fur:[0,.4,-.9]}},
  latina:{az:-20,w:1.5,h:1.75,cy:.86,t:[.52,.05,.52,.05],m:{kosye:1,yagod:.75,ikry:.7,press:.6,kvad:.45},hot:{E:['uarm.L','uarm.R','chest']},
    A:{pe:[.125,.852,-.01],pr:[4,20,15],sp:[-6,-34,-24],nk:[0,12,8],hl:[.30,1.13,.24],el:[.8,-.8,-.4],hdl:[-.5,.3,.8],pnl:[-.4,-.9,0],hr:[-.36,1.02,.10],er:[-.8,-.6,-.5],hdr:[-.3,-.1,1],pnr:[.4,-.9,0],fl:[.10,.073,.02],ffl:[.2,0,1],kl:[.1,0,1],fr:[-.17,.15,.13],ffr:[.1,-.72,.7],fur:[0,.7,.72],tr:44,kr:[.5,0,1],fc:.25},
    B:{pe:[-.125,.852,-.01],pr:[4,-20,-15],sp:[-6,34,24],nk:[0,-12,-8],hr:[-.30,1.13,.24],hdr:[.5,.3,.8],pnr:[.4,-.9,0],hl:[.36,1.02,.10],hdl:[.3,-.1,1],pnl:[-.4,-.9,0],fr:[-.10,.073,.02],ffr:[-.2,0,1],fur:[0,1,0],tr:0,kr:[-.1,0,1],fl:[.17,.15,.13],ffl:[-.1,-.72,.7],ful:[0,.7,.72],tl:44,kl:[-.5,0,1]},
    EA:{pe:[.02,.862,0],pr:[2,0,0],sp:[6,-24,-16],cl:[24,-8]},E:{pe:[-.02,.862,0],pr:[2,0,0],sp:[6,24,16],cl:[-8,24]}}};
const KEYS={pe:3,pr:3,sp:3,nk:3,cl:2,hl:3,hr:3,el:3,er:3,hdl:3,pnl:3,hdr:3,pnr:3,fl:3,fr:3,kl:3,kr:3,ffl:3,ful:3,ffr:3,fur:3,tl:1,tr:1,fc:1,hs:1},AT={};let LEN=0;for(const k in KEYS){AT[k]=LEN;LEN+=KEYS[k]}
const PAIR={hl:'hr',el:'er',hdl:'hdr',pnl:'pnr',fl:'fr',kl:'kr',ffl:'ffr',ful:'fur',tl:'tr'},DEF={cl:[0,0],nk:[0,0,0],tl:0,fc:.18,hs:0,...UP};
const pack=o=>{const q={...DEF,...o},a=new Float32Array(LEN);for(const l in PAIR)if(q[PAIR[l]]===undefined)q[PAIR[l]]=Array.isArray(q[l])?[-q[l][0],q[l][1],q[l][2]]:q[l];for(const k in KEYS){const v=q[k];if(KEYS[k]>1)a.set(v,AT[k]);else a[AT[k]]=v}return a};
/* замена левой стороны в B без правой повторяется на правую, если в A она тоже не была задана отдельно */
const POSE={};for(const k in EX){const e=EX[k];POSE[k]=[pack(e.A),pack({...e.A,...e.B}),pack({...e.A,...(e.EA||{})}),pack({...e.A,...e.B,...e.E})]}
const NB=28,VS=`uniform vec4 bq[${NB}],bd[${NB}];uniform float mir;attribute vec4 bi,bw;
void skin(vec3 p,vec3 n,out vec3 P,out vec3 N){ivec4 I=ivec4(bi+.5);vec4 q0=bq[I.x],q=q0*bw.x,d=bd[I.x]*bw.x;vec4 a;float s;
a=bq[I.y];s=dot(a,q0)<0.?-bw.y:bw.y;q+=a*s;d+=bd[I.y]*s;a=bq[I.z];s=dot(a,q0)<0.?-bw.z:bw.z;q+=a*s;d+=bd[I.z]*s;a=bq[I.w];s=dot(a,q0)<0.?-bw.w:bw.w;q+=a*s;d+=bd[I.w]*s;
float l=1./length(q);q*=l;d*=l;P=p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));N=n+2.*cross(q.xyz,cross(q.xyz,n)+q.w*n);}
`;
export async function start(el,o){
  const cv=el.querySelector('canvas'),still=calm(),small=Math.min(innerWidth,screen.width||9999)<700,meta=o.meta,B=meta.bones,bi=n=>B.indexOf(n),AT0=meta.at.map(p=>V(...p));
  const buf=await(await fetch(o.url+'telo.bin')).arrayBuffer(),hd=new Uint32Array(buf,0,2),nv=hd[0],nt=hd[1],D=new Int16Array(buf,8,nv*9),T=new Uint16Array(buf,8+nv*18,nt*3),q0=8+nv*18+nt*6,BI=new Uint8Array(buf,q0,nv*4),BW=new Uint8Array(buf,q0+nv*4,nv*4);await rest();
  const rd=new WebGLRenderer({canvas:cv,alpha:false,antialias:false,powerPreference:'high-performance'});rd.setClearColor(new Color(o.bg||'#0e0e11'),1);const sc=new Scene,cam=new PerspectiveCamera(24,1,.1,30);
  /* ===== точки: линии вокруг тела, бусины через равные промежутки */
  const step=small?.0112:.0086,gap=small?.0072:.0056,pos=[],nor=[],bn=[],wt=[],mu=[],ex=[];
  const vp=(i,c)=>D[i*9+c]/16000,vn=(i,c)=>D[i*9+4+c]/32000;
  const seg0=new Map,key=(a,b)=>a<b?a*65536+b:b*65536+a;let nl=0;
  const lv=new Map;for(let t=0;t<nt;t++){const a=T[t*3],b=T[t*3+1],c=T[t*3+2],f=[vp(a,3)/step,vp(b,3)/step,vp(c,3)/step],lo=Math.ceil(Math.min(...f)),hi=Math.floor(Math.max(...f));for(let k=lo;k<=hi;k++){const e=[];for(const[i,j,u,v]of[[a,b,f[0],f[1]],[b,c,f[1],f[2]],[c,a,f[2],f[0]]])if((u<k)!==(v<k))e.push([key(i,j),i<j?i:j,i<j?j:i,i<j?(k-u)/(v-u):(k-v)/(u-v)]);if(e.length===2){let m=lv.get(k);if(!m)lv.set(k,m={P:new Map,L:new Map});for(const[q,r]of[[e[0],e[1]],[e[1],e[0]]]){m.P.set(q[0],q);let l=m.L.get(q[0]);if(!l)m.L.set(q[0],l=[]);l.push(r[0])}}}if(t%4000===3999)await rest()}
  const put=(p,q,s)=>{/* точка между двумя пересечениями рёбер */const W={},M={};let P=[0,0,0],N=[0,0,0];for(const[e,k]of[[p,1-s],[q,s]])for(const[i,w]of[[e[1],(1-e[3])*k],[e[2],e[3]*k]]){for(let c=0;c<3;c++){P[c]+=vp(i,c)*w;N[c]+=vn(i,c)*w}for(let c=0;c<4;c++){const g=BW[i*4+c];if(g)W[BI[i*4+c]]=(W[BI[i*4+c]]||0)+g*w}const m=D[i*9+7];M[m]=(M[m]||0)+D[i*9+8]/32000*w}
    const L=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4),t=L.reduce((a,b)=>a+b[1],0);while(L.length<4)L.push([0,0]);pos.push(...P);nor.push(...N);for(const[b,w]of L){bn.push(+b);wt.push(w/t)}const m=Object.entries(M).sort((a,b)=>b[1]-a[1])[0];mu.push(+m[0],m[1]);ex.push(Math.random(),0)};
  for(const[,m]of lv){const seen=new Set;for(const s of m.P.keys()){if(seen.has(s))continue;const C=[s];seen.add(s);let c=s,g=true;while(g){g=false;for(const n of m.L.get(c)||[])if(!seen.has(n)){seen.add(n);C.push(n);c=n;g=true;break}}const Q=C.map(k=>m.P.get(k)),X=Q.map(e=>[0,1,2].map(c=>vp(e[1],c)*(1-e[3])+vp(e[2],c)*e[3]));if((m.L.get(c)||[]).includes(s)&&C.length>2){Q.push(Q[0]);X.push(X[0])}let l=[0];for(let i=1;i<X.length;i++)l.push(l[i-1]+Math.hypot(X[i][0]-X[i-1][0],X[i][1]-X[i-1][1],X[i][2]-X[i-1][2]));const tot=l[l.length-1],n=Math.max(1,Math.round(tot/gap));for(let k=0,i=1;k<n;k++){const d=(k+.5)*tot/n;while(i<l.length-1&&l[i]<d)i++;if(X.length>1)put(Q[i-1],Q[i],(d-l[i-1])/Math.max(1e-6,l[i]-l[i-1]))}}if(++nl%14===0)await rest()}
  const nBody=pos.length/3;
  /* штанга: гриф, втулки, диски. Кость 26 */
  const dV=[],dN=[],dI=[],ring=(x,r,nx)=>{const n=Math.max(6,Math.round(6.283*r/gap));for(let i=0;i<n;i++){const a=i/n*6.283,c=Math.cos(a),s=Math.sin(a);pos.push(x,c*r,s*r);nor.push(nx,nx?0:c,nx?0:s);bn.push(26,0,0,0);wt.push(1,0,0,0);mu.push(0,0);ex.push(Math.random(),1)}};
  for(let x=-.655;x<=.655;x+=step*1.5)ring(x,.014,0);for(const s of[-1,1]){for(let x=.66;x<1.0;x+=step*1.4)if(x>.80)ring(s*x,.025,0);for(let r=.03;r<.19;r+=step*(r>.165?.6:1.25))for(const x of[.70,.752])ring(s*x,r,x>.72?s:-s);for(let x=.70;x<=.755;x+=step)ring(s*x,.19,0)}
  const cyl=(x0,x1,r)=>{const b=dV.length/3,n=40;for(let i=0;i<n;i++){const a=i/n*6.283;for(const x of[x0,x1])dV.push(x,Math.cos(a)*r,Math.sin(a)*r)}dV.push(x0,0,0,x1,0,0);for(let i=0;i<n;i++){const j=(i+1)%n,a=b+i*2,c=b+j*2;dI.push(a,a+1,c,c,a+1,c+1,b+n*2,a,c,b+n*2+1,c+1,a+1)}};cyl(-.70,.70,.0125);cyl(.702,.75,.187);cyl(-.75,-.702,.187);
  /* ===== картинка ===== */
  const bq=Array.from({length:NB},()=>new Vector4(0,0,0,1)),bd=Array.from({length:NB},()=>new Vector4),U={bq:{value:bq},bd:{value:bd},mir:{value:1},ac:{value:new Float32Array(16)},col:{value:new Color(o.color)},pu:{value:0},px:{value:2},fly:{value:0},bar:{value:0},hv:{value:-1},hot:{value:Array.from({length:4},()=>new Vector4(0,-9,0,.12))},hk:{value:0},eye:{value:V()},tm:{value:0},glow:{value:0},ptr:{value:new Vector4(0,-9,0,0)}};
  const G=new BufferGeometry;G.setAttribute('position',new BufferAttribute(new Float32Array(pos),3));G.setAttribute('nor',new BufferAttribute(new Int8Array(nor.map(v=>Math.round(clamp(v,-1,1)*127))),3,true));G.setAttribute('bi',new BufferAttribute(new Uint8Array(bn),4));G.setAttribute('bw',new BufferAttribute(new Uint8Array(wt.map(v=>Math.round(v*255))),4,true));G.setAttribute('mu',new BufferAttribute(new Float32Array(mu),2));G.setAttribute('ex',new BufferAttribute(new Float32Array(ex),2));await rest();
  const PV=VS+`attribute vec3 nor;attribute vec2 mu,ex;uniform float ac[16],pu,px,fly,bar,hv,hk,tm,glow;uniform vec3 col,eye;uniform vec4 hot[4],ptr;varying vec4 vC;
vec3 h3(float n){return fract(sin(vec3(n*127.1,n*311.7,n*74.7))*43758.5453)*2.-1.;}
void main(){vec3 P,N;skin(position,nor,P,N);int m=int(mu.x+.5);float a=pow(ac[m],1.35)*smoothstep(.16,.86,mu.y),hh=hv>=0.&&abs(hv-mu.x)<.5?smoothstep(.3,.7,mu.y):0.;float isB=ex.y;
P+=N*a*pu*.011;
/* перелёт в другое упражнение: точки расходятся и собираются */
if(fly>.001){vec3 r=h3(ex.x*91.7+.3);P+=(N*(.06+.16*ex.x)+r*.10+vec3(sin(P.y*7.+tm*3.),.25,cos(P.y*6.-tm*2.6))*.07)*fly*(1.-isB*.5);}
vec3 E=normalize(eye-P);float nv=dot(N,E),rim=pow(1.-abs(nv),1.7),lt=max(dot(N,normalize(vec3(-.45,.75,.5))),0.);
float br=.085+.62*rim+.30*lt*lt;vec3 base=vec3(.80,.86,.93),c=base*br;
float j=0.;for(int i=0;i<4;i++){float d=length(P-hot[i].xyz)/hot[i].w;j=max(j,smoothstep(1.,.25,d));}j*=hk;
float act=a*(.62+.38*pu);c=mix(c,col*(.30+.50*lt+.62*rim)*(.72+.5*pu),clamp(act*1.15,0.,1.));c+=col*hh*(.30+.5*rim);
c=mix(c,vec3(1.,.30,.12)*(.55+.7*rim+.5*lt)*(1.05+.35*sin(tm*5.)),j*(1.-isB));if(isB>.5)c=vec3(.93,.95,1.)*(.10+.75*rim+.55*lt*lt)*bar;
P.y*=mir;vec4 v=modelViewMatrix*vec4(P,1.);gl_Position=projectionMatrix*v;float s=px*(1.+.55*act+.35*hh+.5*j)/-v.z;
float al=1.;if(mir<0.){float d=-P.y;al=.30*smoothstep(.62,.0,d);s*=1.25;}
if(glow>.5){float g=max(act,j);if(g<.12||mir<0.||fract(ex.x*7.13)>.34)gl_Position=vec4(9.,9.,9.,1.);s*=10.5;al=.0125*g*g;c=mix(col,vec3(1.,.28,.10),step(act,j));}
if(isB>.5&&bar<.01)gl_Position=vec4(9.,9.,9.,1.);
gl_PointSize=s;float f=min(1.,s);vC=vec4(c*al*f*(1.-.35*fly),1.);}`;
  const PF=`varying vec4 vC;uniform float glow;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=glow>.5?(1.-r)*(1.-r)*(1.-r):smoothstep(1.,.35,r);gl_FragColor=vec4(pow(vC.rgb*a,vec3(.4545)),0.);}`;
  const pm=(m,g)=>new ShaderMaterial({uniforms:{...U,mir:{value:m},glow:{value:g}},vertexShader:PV,fragmentShader:PF,blending:AdditiveBlending,premultipliedAlpha:true,transparent:true,depthWrite:false});
  const mk=(mat,ord)=>{const p=new Points(G,mat);p.frustumCulled=false;p.renderOrder=ord;sc.add(p);return p},pB=mk(pm(1,0),5),pR=mk(pm(-1,0),2),pG=mk(pm(1,1),6);
  /* невидимое тело: закрывает точки с обратной стороны */
  const dG=new BufferGeometry,dn=nv+dV.length/3,dp=new Float32Array(dn*3),dno=new Float32Array(dn*3),dbi=new Uint8Array(dn*4),dbw=new Uint8Array(dn*4);for(let i=0;i<nv;i++)for(let c=0;c<3;c++){dp[i*3+c]=vp(i,c);dno[i*3+c]=vn(i,c)}dbi.set(BI);dbw.set(BW);for(let i=nv;i<dn;i++){for(let c=0;c<3;c++)dp[i*3+c]=dV[(i-nv)*3+c];dbi[i*4]=26;dbw[i*4]=255}
  const di=new Uint16Array(nt*3+dI.length);di.set(T);dI.forEach((v,i)=>di[nt*3+i]=v+nv);dG.setAttribute('position',new BufferAttribute(dp,3));dG.setAttribute('nor',new BufferAttribute(dno,3));dG.setAttribute('bi',new BufferAttribute(dbi,4));dG.setAttribute('bw',new BufferAttribute(dbw,4,true));dG.setIndex(new BufferAttribute(di,1));
  const dm=m=>new ShaderMaterial({uniforms:{...U,mir:{value:m}},vertexShader:VS+'attribute vec3 nor;uniform float bar;void main(){vec3 P,N;skin(position,nor,P,N);P-=N*.0055;P.y*=mir;gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);if(bi.x>25.5&&bar<.5)gl_Position=vec4(9.,9.,9.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false,side:DoubleSide});
  const mR=new Mesh(dG,dm(-1));mR.renderOrder=1;const mB=new Mesh(dG,dm(1));mB.renderOrder=4;mR.frustumCulled=mB.frustumCulled=false;sc.add(mR,mB);
  /* пол: круги от опоры, коврик */
  const FU={ct:{value:Array.from({length:4},()=>new Vector4(0,0,0,0))},mt:{value:new Vector4(0,0,.4,1)},mk:{value:0},col:U.col},fm=new ShaderMaterial({uniforms:FU,transparent:true,depthWrite:false,premultipliedAlpha:true,blending:AdditiveBlending,vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec2 p;uniform vec4 ct[4],mt;uniform float mk;uniform vec3 col;void main(){float r=length(p),fd=smoothstep(2.4,.3,r);vec2 g=abs(fract(p*5.)-.5),w=fwidth(p*5.);float d=1.-smoothstep(0.,1.,length((.5-g)/max(w,vec2(.02)))/1.6);vec3 c=vec3(.75,.82,.9)*d*.22*fd;
for(int i=0;i<4;i++){float q=length(p-ct[i].xy),k=ct[i].z;float a=q*26.;c+=vec3(.8,.88,1.)*k*(exp(-q*q*70.)*.16+.10*smoothstep(.16,.0,abs(fract(a/6.2832*1.0)-.5))*smoothstep(.34,.08,q));}
vec2 e=abs(p-mt.xy)-mt.zw;float s=max(e.x,e.y),f=fwidth(s)*1.2;c+=mk*(col*.75*(1.-smoothstep(0.,f,abs(s)))+col*.045*step(s,0.)+col*.05*step(s,0.)*smoothstep(.5+fwidth(p.x*36.),.5-fwidth(p.x*36.),abs(fract(p.x*36.)-.5)*2.));gl_FragColor=vec4(pow(c,vec3(.4545))*.72,0.);}`});
  const fp=new Mesh(new PlaneGeometry(5,5),fm);fp.rotation.x=-Math.PI/2;fp.renderOrder=3;sc.add(fp);
  /* путь штанги, таза или кисти за повтор */
  const TN=70,tg=new BufferGeometry,ta=new Float32Array(TN*3);tg.setAttribute('position',new BufferAttribute(ta,3));const tu={px:{value:2},k:{value:0},c:{value:new Color('#fff')}},tp=new Points(tg,new ShaderMaterial({uniforms:tu,transparent:true,depthTest:false,depthWrite:false,vertexShader:'uniform float px;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=px/-v.z;}',fragmentShader:'uniform vec3 c;uniform float k;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(c,smoothstep(1.,.5,r)*k);}'}));tp.frustumCulled=false;tp.renderOrder=7;sc.add(tp);
  const tone=h=>{/* светлый цвет в сумме точек белеет, поэтому берётся насыщеннее */const c=U.col.value.set(h),m=Math.max(c.r,c.g,c.b);c.r=m*(c.r/m)**1.7;c.g=m*(c.g/m)**1.7;c.b=m*(c.b/m)**1.7};
  /* ===== скелет ===== */
  const RQ=B.map(()=>new Quaternion),RP=B.map(()=>V()),HC=AT0[bi('thigh.L')].clone().setX(0),kn=V(...meta.kn),tip=V(...meta.tip);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),qa=new Quaternion,qb=new Quaternion,qc=new Quaternion,eul=(p,y,r,q)=>q.setFromAxisAngle(Y,y*R).multiply(qb.setFromAxisAngle(X,p*R)).multiply(qc.setFromAxisAngle(Z,r*R));
  const m1=new Matrix4,m2=new Matrix4,bas=(a,b,m)=>{/* a главное направление, b подсказка */const u=a.clone().normalize(),w=u.clone().cross(b).normalize(),v=w.clone().cross(u);return m.makeBasis(u,v,w)},turn=(a0,b0,a1,b1,q)=>q.setFromRotationMatrix(bas(a1,b1,m2).multiply(bas(a0,b0,m1).transpose()));
  const xf=(b,p)=>p.clone().sub(AT0[b]).applyQuaternion(RQ[b]).add(RP[b]),sub=(a,b)=>AT0[bi(a)].clone().sub(AT0[bi(b)]),gv=(p,k)=>V(p[AT[k]],p[AT[k]+1],p[AT[k]+2]);
  const SD=['L','R'].map((s,i)=>{const g=i?-1:1,I=n=>bi(n+'.'+s),k=V(kn.x*g,kn.y,kn.z),ha=AT0[I('fa')].clone().sub(AT0[I('hand')]),pn=ha.clone().cross(k).normalize();if(pn.y>0)pn.negate();const ar=AT0[I('hand')].clone().sub(AT0[I('uarm')]).normalize(),e0=AT0[I('farm')].clone().sub(AT0[I('uarm')]),po=e0.clone().addScaledVector(ar,-e0.dot(ar)).normalize(),ff=AT0[I('toe')].clone().sub(AT0[I('foot')]).setY(0).normalize();
    return{I,g,ha,pn,po,ff,ax:ha.clone().cross(pn).normalize(),grip:ha.clone().multiplyScalar(.98).addScaledVector(pn,.028),U:e0,F:AT0[I('hand')].clone().sub(AT0[I('farm')]),T:AT0[I('shin')].clone().sub(AT0[I('thigh')]),S:AT0[I('foot')].clone().sub(AT0[I('shin')])}});
  const ik=(S,T,a,b,pole)=>{/* две кости: где колено или локоть */const d=T.clone().sub(S),l=Math.min(d.length(),(a+b)*.9985),u=d.normalize();T.copy(S).addScaledVector(u,l);const x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x)),n=pole.clone().addScaledVector(u,-pole.dot(u));if(n.lengthSq()<1e-6)n.set(0,0,1);n.normalize();return[S.clone().addScaledVector(u,x).addScaledVector(n,h),n]};
  const barQ=new Quaternion,barP=V();
  const pose=p=>{const g=(k,i=0)=>p[AT[k]+i];eul(g('pr'),g('pr',1),g('pr',2),RQ[0]);RP[0].copy(AT0[0]).sub(HC).applyQuaternion(RQ[0]).add(gv(p,'pe'));
    const kid=(b,par,q)=>{RQ[b].copy(RQ[par]).multiply(q);RP[b].copy(xf(par,AT0[b]))};for(const[b,a]of[[1,0],[2,1],[3,2]])kid(b,a,eul(g('sp')/3,g('sp',1)/3,g('sp',2)/3,qa));kid(4,3,eul(g('nk')*.5,g('nk',1)*.4,g('nk',2)*.5,qa));kid(5,4,eul(g('nk')*.5,g('nk',1)*.6,g('nk',2)*.5,qa));
    SD.forEach((s,i)=>{const c=i?'r':'l',I=s.I,hs=g('hs');kid(I('clav'),3,qa.setFromAxisAngle(Z,s.g*g('cl',i)*R));
      const toC=v=>hs>.001?v.lerp(v.clone().applyQuaternion(RQ[3]),hs):v,S=xf(I('clav'),AT0[I('uarm')]),H=gv(p,'h'+c);if(hs>.001)H.lerp(xf(3,H),hs);const po=toC(gv(p,'e'+c)),[E,n]=ik(S,H,s.U.length(),s.F.length(),po);
      RP[I('uarm')].copy(S);turn(s.U,s.po,E.clone().sub(S),n,RQ[I('uarm')]);RP[I('farm')].copy(E);turn(s.F,s.po,H.clone().sub(E),n,RQ[I('farm')]);RP[I('hand')].copy(H);turn(s.ha,s.pn,toC(gv(p,'hd'+c)),toC(gv(p,'pn'+c)),RQ[I('hand')]);
      const fc=g('fc');RQ[I('fa')].copy(RQ[I('hand')]).multiply(qa.setFromAxisAngle(s.ax,fc*66*R));RP[I('fa')].copy(xf(I('hand'),AT0[I('fa')]));RQ[I('fb')].copy(RQ[I('fa')]).multiply(qa.setFromAxisAngle(s.ax,fc*98*R));RP[I('fb')].copy(xf(I('fa'),AT0[I('fb')]));
      const HP=xf(0,AT0[I('thigh')]),A=gv(p,'f'+c),[K,kn1]=ik(HP,A,s.T.length(),s.S.length(),gv(p,'k'+c));RP[I('thigh')].copy(HP);turn(s.T,Z,K.clone().sub(HP),kn1,RQ[I('thigh')]);RP[I('shin')].copy(K);turn(s.S,Z,A.clone().sub(K),kn1,RQ[I('shin')]);RP[I('foot')].copy(A);turn(s.ff,Y,gv(p,'ff'+c),gv(p,'fu'+c),RQ[I('foot')]);RQ[I('toe')].copy(RQ[I('foot')]).multiply(qa.setFromAxisAngle(V().crossVectors(Y,s.ff).normalize(),-g('t'+c)*R));RP[I('toe')].copy(xf(I('foot'),AT0[I('toe')]))});
    const a=xf(SD[0].I('hand'),AT0[SD[0].I('hand')].clone().add(SD[0].grip)),b=xf(SD[1].I('hand'),AT0[SD[1].I('hand')].clone().add(SD[1].grip));barP.copy(a).lerp(b,.5);barQ.setFromUnitVectors(X,a.sub(b).normalize())};
  const t3=V(),dq=(i,q,t)=>{bq[i].set(q.x,q.y,q.z,q.w);/* d = .5·t·q */bd[i].set(.5*(t.x*q.w+t.y*q.z-t.z*q.y),.5*(-t.x*q.z+t.y*q.w+t.z*q.x),.5*(t.x*q.y-t.y*q.x+t.z*q.w),-.5*(t.x*q.x+t.y*q.y+t.z*q.z))};
  const send=()=>{for(let i=0;i<B.length;i++){t3.copy(AT0[i]).negate().applyQuaternion(RQ[i]).add(RP[i]);dq(i,RQ[i],t3)}dq(26,barQ,barP)};
  const skin1=(i,q,out)=>{/* одна вершина на процессоре — для нажатий и подписей */const px=vp(i,0),py=vp(i,1),pz=vp(i,2);let x=0,y=0,z=0,w=0,a=0,b=0,c=0,d=0;const f=bq[BI[i*4]];for(let k=0;k<4;k++){let s=BW[i*4+k];if(!s)continue;const Q=bq[BI[i*4+k]],E=bd[BI[i*4+k]];if(k&&Q.x*f.x+Q.y*f.y+Q.z*f.z+Q.w*f.w<0)s=-s;x+=Q.x*s;y+=Q.y*s;z+=Q.z*s;w+=Q.w*s;a+=E.x*s;b+=E.y*s;c+=E.z*s;d+=E.w*s}const l=1/Math.hypot(x,y,z,w);x*=l;y*=l;z*=l;w*=l;a*=l;b*=l;c*=l;d*=l;const ux=y*pz-z*py+w*px,uy=z*px-x*pz+w*py,uz=x*py-y*px+w*pz;out[q]=px+2*(y*uz-z*uy)+2*(w*a-d*x+y*c-z*b);out[q+1]=py+2*(z*ux-x*uz)+2*(w*b-d*y+z*a-x*c);out[q+2]=pz+2*(x*uy-y*ux)+2*(w*c-d*z+x*b-y*a)};
  /* середина каждой мышцы слева — для подписей */
  const MID=meta.m.map((_,m)=>{let x=0,y=0,z=0,s=0;for(let i=0;i<nv;i++)if(D[i*9+7]===m&&D[i*9+8]>18000&&vp(i,0)>-.004){x+=vp(i,0);y+=vp(i,1);z+=vp(i,2);s++}x/=s;y/=s;z/=s;let b=0,bd2=9;for(let i=0;i<nv;i++){if(D[i*9+7]!==m||D[i*9+8]<16000||vp(i,0)<-.004)continue;const d=Math.hypot(vp(i,0)-x,vp(i,1)-y,vp(i,2)-z);if(d<bd2){bd2=d;b=i}}return b});
  /* ===== движение ===== */
  let cur=o.ex,err=false,ph=0,fly=0,fk=1,from=null,tm=0;const err1=spring(0,60,14,.002),bar=spring(EX[cur].bar?1:0,90,17,.002),matk=spring(EX[cur].mat?1:0,70,16,.002),P=new Float32Array(LEN),S0=new Float32Array(LEN),AC=meta.m.map(()=>spring(0,46,13,.002)),az=spring(EX[cur].az,34,11,.01),drg=spring(0,60,15,.01),cy=spring(EX[cur].cy,40,12.5,.0005),oz=spring(0,40,12.5,.0005),ox=spring(0,40,12.5,.0005),elv=spring(EX[cur].el||6,40,12.5,.01),ds=spring(1,40,12.5,.0008),hov=[-1,0],pul=spring(0,120,20,.004);
  const phase=(e,t)=>{const[a,b,c,d]=e.t,n=a+b+c+d;t%=n;return t<a?io(t/a):t<a+b?1:t<a+b+c?1-io((t-a-b)/c):0};
  const want=(k,s,E,out)=>{const q=POSE[k];for(let i=0;i<LEN;i++){const a=mix(q[0][i],q[2][i],E),b=mix(q[1][i],q[3][i],E);out[i]=mix(a,b,s)}return out};
  let W=0,H=0,DP=1,fitD=5,ok=false;const eye=V(),at=V();
  const dist=()=>{const e=EX[cur],[t,b,l,q=0]=o.pad(),h=Math.max(120,H-t-b),w=Math.max(120,W-l-q),a=Math.abs(Math.cos((e.az)*R)),tn=Math.tan(cam.fov*R/2),k=H/h;/* сколько места занимает поза по ширине с этой стороны */return Math.max(e.h*1.06/2*k/tn,e.w*(e.bar&&W<700?1.13:1.06)/2*(H/w)/tn)};
  const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const k=Math.min(devicePixelRatio||1,2)*(small?1:1)*grade();if(w===W&&h===H&&k===DP)return;W=w;H=h;DP=k;rd.setPixelRatio(k);rd.setSize(w,h,false);cam.aspect=w/h;ds.jump(dist());if(ok){look();draw()}go()};
  const look=()=>{const[t,b,l,q=0]=o.pad(),a=(az.v+drg.v)*R,e=elv.v*R,d=ds.v;at.set(ox.v,cy.v,oz.v);eye.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(d).add(at);cam.position.copy(eye);cam.lookAt(at);cam.setViewOffset(W,H,(q-l)/2+(W<700?W*.075*bar.v*Math.sin(a):0),(b-t)/2,W,H);cam.updateMatrixWorld();U.eye.value.copy(eye);U.px.value=H*DP*(small?.0135:.0108)*1.0;tu.px.value=H*DP*.026};
  const pr=V(),scr=(x,y,z)=>{pr.set(x,y,z).project(cam);return[(pr.x*.5+.5)*W,(.5-pr.y*.5)*H,pr.z]};
  const track=()=>{const e=EX[cur],E=err?1:0,q=new Float32Array(LEN);for(let i=0;i<TN;i++){pose(want(cur,i/(TN-1),E,q));const s=barP;ta[i*3]=s.x+(e.bar?.80:0);ta[i*3+1]=s.y;ta[i*3+2]=s.z}tg.attributes.position.needsUpdate=true;tu.c.value.set(err?'#ff6b35':o.color)};
  const hots=()=>{const h=(EX[cur].hot.E||[]);for(let i=0;i<4;i++){const n=h[i];if(n){const b=bi(n),p=RP[b],q=/sp|chest|pelvis/.test(n)?V(0,.03,-.07).applyQuaternion(RQ[b]).add(p):p;U.hot.value[i].set(q.x,q.y,q.z,/sp|chest|pelvis/.test(n)?.155:/neck/.test(n)?.1:.105)}else U.hot.value[i].set(0,-9,0,.1)}};
  const cont=()=>{/* где тело касается пола */const L=['foot.L','foot.R','hand.L','hand.R'];for(let i=0;i<4;i++){const b=bi(L[i]),p=RP[b],q=i<2?xf(b,AT0[b].clone().add(V(0,-.06,.07))):p,k=clamp(1-(q.y-.02)/.12);FU.ct.value[i].set(q.x,q.z,k*(1-fly*fk),0)}};
  const step1=d=>{tm+=d;U.tm.value=tm;const e=EX[cur];if(!still||o.play)ph+=d*(fly>.01?0:1);let mv=!still;for(const s of[err1,bar,matk,az,drg,cy,oz,ox,elv,ds,pul,...AC])if(s.step(d))mv=true;
    const s=still?.92:phase(e,ph);want(cur,s,err1.v,P);if(from){fly=Math.max(0,fly-d/(fk?.95:.6));const k=io(1-fly);for(let i=0;i<LEN;i++)P[i]=mix(from[i],P[i],k);if(fly<=0)from=null;mv=true}U.fly.value=still?0:Math.sin(Math.PI*fly)**1.4*.9*fk;
    /* дыхание, чтобы удержание не застывало */P[AT.sp]+=Math.sin(tm*1.9)*.7;pose(P);send();for(let i=0;i<AC.length;i++)U.ac.value[i]=AC[i].v*(1-.0*err1.v);U.pu.value=.25+.75*s;U.bar.value=bar.v;U.hk.value=err1.v*(.35+.65*s);U.hv.value=hov[0];FU.mk.value=matk.v*(1-fly*.6*fk);const M=EX[cur].mat;if(M)FU.mt.value.set(...M);tu.k.value=EX[cur].bar?.7*(1-fly*fk):0;hots();cont();look();return mv};
  const tags=()=>{if(!o.on)return;const L=Object.entries(EX[cur].m).slice(0,3).map(([k,v])=>{const o1=[0,0,0];skin1(MID[meta.m.indexOf(k)],0,o1);const s=scr(...o1);return[k,v,s[0],s[1]]});o.on({tags:L,fly:fly*fk,err})};
  const draw=()=>{rd.render(sc,cam)};let fz=false;const go=loop(el,d=>{if(window.__frz)return false;const m=step1(d);draw();tags();return m});const un=watch({fit(){size()}}),ro=new ResizeObserver(()=>{size();if(window.__frz)api.end(0)});ro.observe(cv);cv.addEventListener('webglcontextlost',()=>{api.stop();el.classList.remove('live');el.classList.add('flat')},{once:true});
  const setM=()=>{const m=EX[cur].m;meta.m.forEach((k,i)=>AC[i].to=m[k]||0)};
  /* нажатие: ближайшая к глазу грань под пальцем */
  const sk=new Float32Array(nv*3),pick=(x,y)=>{const Q=[0,0,0];const sx=new Float32Array(nv*3);for(let i=0;i<nv;i++){skin1(i,i*3,sk);const s=scr(sk[i*3],sk[i*3+1],sk[i*3+2]);sx[i*3]=s[0];sx[i*3+1]=s[1];sx[i*3+2]=s[2]}let bz=9,hit=null;for(let t=0;t<nt;t++){const a=T[t*3]*3,b=T[t*3+1]*3,c=T[t*3+2]*3,x0=sx[a],y0=sx[a+1],x1=sx[b]-x0,y1=sx[b+1]-y0,x2=sx[c]-x0,y2=sx[c+1]-y0,dt=x1*y2-x2*y1;if(Math.abs(dt)<1e-4)continue;const u=((x-x0)*y2-x2*(y-y0))/dt,v=(x1*(y-y0)-(x-x0)*y1)/dt;if(u<0||v<0||u+v>1)continue;const z=sx[a+2]*(1-u-v)+sx[b+2]*u+sx[c+2]*v;if(z<bz){bz=z;hit=t}}
    if(hit===null)return null;let m=-1,w=0;for(let k=0;k<3;k++){const i=T[hit*3+k];if(D[i*9+8]>w){w=D[i*9+8];m=D[i*9+7]}}if(w<9000){/* рядом есть мышца? */let bd=24;for(let i=0;i<nv;i++){if(D[i*9+8]<17000||sx[i*3+2]>bz+.01)continue;const d=Math.hypot(sx[i*3]-x,sx[i*3+1]-y);if(d<bd){bd=d;m=D[i*9+7];w=1}}}return w?m:null};
  const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let ht=0;
  drag(cv,{start(){},move(dx,dy,e,far){if(far<8)return;drg.to=clamp(drg.to-dx*.45,-75,75);drg.v=drg.to;go()},end(e,t){if(!t){setTimeout(()=>{drg.to=0;go()},1600)}},tap(e){const m=pick(...loc(e));if(m!==null){hov[0]=m;clearTimeout(ht);ht=setTimeout(()=>{hov[0]=-1;go()},900);go();o.pick(meta.m[m])}}});
  if(matchMedia('(hover:hover)').matches){let l=0;cv.addEventListener('pointermove',e=>{if(e.buttons||e.timeStamp-l<50)return;l=e.timeStamp;const[x,y]=loc(e),m=pick(x,y);if((m===null?-1:m)!==hov[0]){hov[0]=m===null?-1:m}cv.style.cursor=m===null?'grab':'pointer';o.on&&o.on({hover:m===null?null:meta.m[m],x,y});go()});cv.addEventListener('pointerleave',()=>{hov[0]=-1;o.on&&o.on({hover:null});go()})}
  const api={get ex(){return cur},EX,pick,
    set(k,color){if(color){o.color=color;tone(color)}if(k===cur){track();go();return}from=P.slice();cur=k;err=false;err1.to=0;fly=1;fk=1;ph=0;const e=EX[k];bar.to=e.bar?1:0;matk.to=e.mat?1:0;az.to=e.az;cy.to=e.cy;oz.to=e.oz||0;ox.to=e.ox||0;elv.to=e.el||6;drg.to=0;ds.to=dist();setM();track();go()},
    wrong(v){err=v;err1.to=v?1:0;ph=0;if(ok&&!still){from=P.slice();fly=1;fk=0}track();go()},
    at(t){ph=t},end(n=200,t){for(let i=0;i<n;i++)step1(1/60);if(t!==undefined){ph=t;step1(0)}look();draw();tags()},stats(){return[nBody,pos.length/3,rd.info.render.calls]},stop(){go.stop();un();ro.disconnect();rd.dispose()}};
  tone(o.color);{const e=EX[cur];oz.jump(e.oz||0);ox.jump(e.ox||0)}setM();size();track();step1(0);rd.compile(sc,cam);await rest();draw();ok=true;el.classList.add('live');go();return api}
