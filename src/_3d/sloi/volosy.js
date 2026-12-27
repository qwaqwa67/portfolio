/* Салон, «Примерка цвета и длины»: волосы сняты при шести степенях окраски и трёх источниках света (volosy_up.py).
   Между ними браузер находит любой цвет, поэтому краска ложится на настоящие блики.
   Двигаются волосы прядями: снимок разрезан вдоль настоящих линий роста (volosy_pryadi.py), у каждой пряди своя длина, вес и сцепление с пальцем.
   Палец — зубец расчёски: собирает пряди перед собой, лишние соскальзывают и под своей тяжестью ложатся на место. Соседи друг за друга не тянут, поэтому волосы не дрожат, как желе. */
import{stage,ease,clamp,mix,io,loop,drag,calm}from'./gl.js';
const LV=[.045,.16,.45,1.05,2.4,6.5],NB=22,NM=44,NF=74,NL=NB+NM+NF,NU=NB+NM,NJ=19,SEG=54,AS=.8,CORE=.74;
/* фон, арка и фигура */
const FR=`uniform sampler2D Tt,Ff;uniform vec3 lt,bg,arch;uniform float cy,tm,ex;uniform vec4 win;
void main(){vec2 u=win.xy+q*win.zw;vec3 f=texture(Ff,u).rgb;float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
  /* фон цвета страницы и арка за спиной, как на первом экране салона */vec2 v=(u-vec2(.5,.56))*vec2(1.,1.25);float R=.40,ad=v.y>0.?length(v)-R:abs(v.x)-R,px=1.25/600.;vec3 b=mix(bg,mix(arch,arch*vec3(.93,.90,.96),clamp(-v.y*.8,0.,1.)),smoothstep(px,-px,ad));
  float near=1.-smoothstep(-.05,.10,cy-u.y);vec3 c=pow(texture(Tt,u).rgb,vec3(2.4))*tm*mix(1.,f.g,near)*(.55+.45*dot(lt,vec3(.4,.3,.3)))*ex;
  vec3 s=pow(1.-exp(-c*1.05),vec3(1./2.2));s=mix(s,s*s*(3.-2.*s),.25);o=vec4(dith(mix(b,s,smoothstep(.02,.98,f.r)*in_)),1.);}`;
/* краска: волосы на своих местах, готовым цветом. Рисуется, только когда меняется цвет или свет */
const VQ=`#version 300 es
out vec2 q;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FH=`uniform sampler2D aL,aR,aT,bL,bR,bT,Mm;uniform mat3 na,nb,pa,pb,ta,tb;uniform vec3 lt;uniform vec4 box;uniform vec2 te,rg;uniform float mx,dye,ex;
const vec3 GM=vec3(2.4);
vec3 lev(mat3 a,mat3 b,vec3 x,vec3 y){return pow(max(a*x+b*y,0.),GM);}
float zone(float kind,float d,float s){/* где лежит краска: вся длина, балаяж, омбре, мелирование */
  if(kind<.5)return 1.;if(kind<1.5)return smoothstep(.16,.74,d+(s-.5)*.62)*mix(.55,1.,s);if(kind<2.5)return smoothstep(.34,.66,d+(s-.5)*.16);return smoothstep(.47,.60,s)*smoothstep(0.,.05,d);}
void main(){vec2 r=box.xy+q*box.zw;vec3 m=texture(Mm,r).rgb;float a=smoothstep(.04,.9,m.r),d=m.g,s=m.b;if(a<.003){o=vec4(0.);return;}
  r.y+=.034*smoothstep(rg.x+.075,rg.x,r.y);vec3 xl=texture(aL,r).rgb,yl=texture(bL,r).rgb,xr=texture(aR,r).rgb,yr=texture(bR,r).rgb,xt=texture(aT,r).rgb,yt=texture(bT,r).rgb;
  float w=smoothstep(d*.8-.02,d*.8+.18,dye*1.02+(s-.5)*.08),kp=zone(te.x,d,s)*(1.-w),kn=zone(te.y,d,s)*w,k0=1.-kp-kn;mat3 A=na*k0+pa*kp+ta*kn,B=nb*k0+pb*kp+tb*kn;
  vec3 c=lev(A,B,xl,yl)*lt.x+lev(A,B,xr,yr)*lt.y+lev(A,B,xt,yt)*lt.z;
  float sp=pow(yl.b,2.4)*lt.x+pow(yr.b,2.4)*lt.y+pow(yt.b,2.4)*lt.z,ln=clamp((rg.y-r.y)/(rg.y-rg.x),0.,1.);c=max(c-sp*.72,0.);{float lc=dot(c,vec3(.3,.55,.15));c=max(mix(vec3(lc),c,1.10),0.)*1.42;}
  float ring=exp(-pow((ln-.26-.035*sin(r.x*9.+1.)-(s-.5)*.03)/.055,2.))+.42*exp(-pow((ln-.60+.04*sin(r.x*7.)-(s-.5)*.04)/.075,2.));c+=(sp*mix(.35,2.6,ring)+.030*ring*(lt.x+lt.y)*.5)*mix(.55,1.25,s)*mix(vec3(1.),normalize(c+.02)*1.732,.45);
  /* мокрая краска чуть темнее на границе */c*=1.-.35*smoothstep(.0,.5,w)*smoothstep(1.,.5,w);/* по краю прядей просвет, там тон чуть глубже */c*=mix(.62,1.,smoothstep(.2,.97,m.r));c*=mx*mix(.82,1.12,s)*ex;
  vec3 z=1.-exp(-c*1.05);{/* яркие места не уходят в жёлтый */float M=max(c.r,max(c.g,c.b));z=mix(z,c*(1.-exp(-M*1.05))/max(M,1e-4),.75);}z=pow(z,vec3(1./2.2));z=mix(z,z*z*(3.-2.*z),.25);o=vec4(dith(z)*a,a);}`;
/* прядь — лента вдоль линии роста: где она сейчас (Nc) и где её место на снимке (Nr) */
const VR=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D Nc,Nr;uniform vec4 win;uniform vec3 fl;uniform vec2 rg,cu;uniform float wav,pw;out vec2 uv;flat out float hn;out float s,sep,dk,ang,sd,wv,ft;
float h1(float n){return fract(sin(n*91.7+3.1)*4375.85);}float h12(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void at(sampler2D T,int j,float t,out vec4 p,out vec2 d){int y=gl_InstanceID;vec4 a=texelFetch(T,ivec2(max(j-1,0),y),0),b=texelFetch(T,ivec2(j,y),0),c=texelFetch(T,ivec2(j+1,y),0),e=texelFetch(T,ivec2(min(j+2,${NJ-1}),y),0);if(j==0)a=2.*b-c;if(j==${NJ-2})e=2.*c-b;
  p=.5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-e)*t*t+(3.*b-a-3.*c+e)*t*t*t);p.zw=mix(b.zw,c.zw,t);d=(.5*((c-a)+2.*(2.*a-5.*b+4.*c-e)*t+3.*(3.*b-a-3.*c+e)*t*t)).xy*vec2(${AS},1.);}
void main(){float x=float(gl_VertexID>>1)/${SEG}.*${NJ-1}.,sg=(gl_VertexID&1)==1?1.:-1.;int j=min(int(x),${NJ-2});vec4 r,c;vec2 dr,dc;at(Nr,j,x-float(j),r,dr);at(Nc,j,x-float(j),c,dc);
  s=sg;sd=r.w;hn=clamp(floor(texelFetch(Nr,ivec2(11,gl_InstanceID),0).z*2.*pw/2.6),2.,16.);sep=clamp(c.z,0.,1.);dk=c.w;ang=atan(dc.x,-dc.y)-atan(dr.x,-dr.y);uv=vec2(r.x+sg*r.z,r.y);float tn=clamp((rg.y-r.y)/(rg.y-max(rg.x,cu.x)),0.,1.);
  /* отделившаяся прядь к концу собирается в кончик */float w=sg*r.z*${AS}*mix(1.,.55,sep*smoothstep(.35,1.,tn))*(fl.x>0.?mix(1.,.60,min(fl.x*3.,1.)):1.);vec2 p=c.xy+vec2(cos(ang)*w/${AS},sin(ang)*w);
  /* укладка волнами */float g=clamp((rg.y-uv.y)/(rg.y-rg.x),0.,1.),k=smoothstep(.25,.7,tn)*wav,f=uv.x*15.,i=floor(f),t=smoothstep(.2,.8,fract(f)),h=mix(h12(vec2(i,3.)),h12(vec2(i+1.,3.)),t),a=g*21.+h*5.+uv.x*7.;p+=vec2(sin(a)*.0125,cos(a-uv.x*7.)*.005)*k;wv=k*(.42*cos(a)+.1);
  /* состриженное падает прядями, каждая сама по себе */ft=0.;if(fl.x>0.){float q=clamp(fl.x*1.3-h1(sd)*.3,0.,1.),m=(h1(sd+4.)-.5)*1.5*q;ft=q;vec2 o=vec2(r.x,(fl.y+fl.z)*.5),e=(p-o)*vec2(${AS},1.);p=o+vec2(cos(m)*e.x-sin(m)*e.y,sin(m)*e.x+cos(m)*e.y)/vec2(${AS},1.);p.x+=sin((r.y-o.y)*(7.+6.*h1(sd+5.))+sd*40.)*.022*q;p+=vec2((r.x-.55)*.22*q+(h1(sd+9.)-.5)*.10*q+.018*sin(q*8.+sd*7.)*q,-q*q*(.85+.3*h1(sd+2.)));}
  gl_Position=vec4((p-win.xy)/win.zw*2.-1.,0.,1.);}`;
const FP=`in vec2 uv;in float s,sep,dk,ang,sd,wv,ft;flat in float hn;uniform sampler2D Ht;uniform vec4 box;uniform vec2 cu;uniform vec3 lt;
float hr(float x){float i=floor(x),f=fract(x);return mix(h12(vec2(i,sd*61.)),h12(vec2(i+1.,sd*61.)),f*f*(3.-2.*f));}
void main(){vec4 h=texture(Ht,(uv-box.xy)/box.zw);float st=hr((s+1.)*.5*hn),e=abs(s),aa=max(fwidth(s)*1.1,.02),j=(st-.5)*.020+(h12(vec2(floor(uv.x*260.),1.))-.5)*.006;
  float a=smoothstep(cu.x-.004,cu.x+.006,uv.y+j)*(1.-smoothstep(cu.y-.004,cu.y+.006,uv.y+j))*(1.-smoothstep(.55,1.,ft));
  /* край отделившейся пряди распадается на волоски, по длине они то отходят, то прилегают */float c0=${CORE}-sep*(.04+.34*st*st+.10*sin(uv.y*23.+sd*40.+st*5.)),fe=max(aa*1.7,mix(.14,.20,sep));c0=min(c0,.99-fe);float f=1.-smoothstep(c0,c0+fe,e);
  float z=mix(1.,.74+.38*sqrt(max(0.,1.-e*e/.8))+.10*s*(lt.y-lt.x),sep*.85)*(1.+clamp(ang*(lt.x-lt.y)*.5,-.22,.28))*(1.+.30*(st-.5)*sep)*sqrt(max(.1,1.+wv))*mix(1.,.56+.10*st,dk);
  /* под прядью мягкая тень на тех, что ниже */float sh=sep*.34*(1.-smoothstep(${CORE}-.3,1.,e))*h.a;h*=f;o=vec4(h.rgb*z,h.a+(1.-h.a)*sh)*a;}`;
/* веса шести уровней для поглощения одного канала */
const wt=x=>{const w=[0,0,0,0,0,0],l=Math.log(clamp(x,LV[0],LV[5]));let i=0;while(i<4&&Math.log(LV[i+1])<l)i++;const a=Math.log(LV[i]),b=Math.log(LV[i+1]),t=clamp((l-a)/(b-a));w[i]=1-t;w[i+1]=t;return w};
const mats=c=>{const W=c.map(wt),a=new Float32Array(9),b=new Float32Array(9);for(let r=0;r<3;r++)for(let k=0;k<3;k++){a[k*3+r]=W[r][k];b[k*3+r]=W[r][k+3]}return[a,b]};
export function start(el,o){
  const cv=el.querySelector('canvas'),still=calm(),S=stage(cv,FR,{max:o.max||1.4e6});if(!S)throw Error('webgl2');const g=S.g,M=o.meta,U=o.url,sfx=cv.clientWidth*Math.min(devicePixelRatio||1,2)>820?'':'s',PH=S.sub(VQ,FH),PR=S.sub(VR,FP);if(!PH||!PR)throw Error('webgl2');
  const st={y:o.y??M.bot-.02,tone:o.tone,tech:o.tech||0,wave:!!o.wave},cy=ease(st.y,9,.0004),dye=ease(1,1.15,.002),wv=ease(st.wave?1:0,3.2,.002),lx=ease(.42,4,.002),ly=ease(.5,4,.002);let prev={tone:st.tone,tech:st.tech},fall=0,fy=0,flo=0,ready=false,win=[0,0,1,1],inked='';
  /* ===== пряди ===== */
  const G=M.line,DY=(G.top-G.bot)/(NJ-1),Yj=Array.from({length:NJ},(_,j)=>G.top-j*DY),rnd=k=>{const x=Math.sin(k*127.1+11.7)*43758.5453;return x-Math.floor(x)},line=(q,j)=>{const x=clamp(q)*(G.nx-1),i=Math.min(G.nx-2,Math.floor(x)),a=G.x[j*G.nx+i],b=G.x[j*G.nx+i+1];return(a+(b-a)*(x-i))/1000};
  const RX=new Float32Array(NL*NJ),HW=new Float32Array(NL*NJ),X=new Float32Array(NL*NJ),V=new Float32Array(NL*NJ),PX=new Float32Array(NL*NJ),PY=new Float32Array(NL*NJ),TR=new Float32Array(NL*NJ*4),TC=new Float32Array(NL*NJ*4),Qm=new Float32Array(NL),SD=new Float32Array(NL),RF=new Float32Array(NL),LM=new Float32Array(NL),CD=new Float32Array(NL),side=new Int8Array(NL),nx=new Int16Array(NL).fill(-1),pv=new Int16Array(NL).fill(-1);
  /* три слоя: внизу широкие пряди, почти неподвижные, сверху тонкие и разные; рисуются вразнобой, чтобы лежали внахлёст */
  {const bun=x=>{const i=Math.floor(x),t=x-i,u=t*t*(3-2*t);return mix(rnd(i+411),rnd(i+412),u)},lay=(n,from,kind,wide)=>{const w=Array.from({length:n},(_,i)=>.45+1.1*rnd(i+from*3)**1.6),sum=w.reduce((a,b)=>a+b),id=Array.from({length:n},(_,i)=>from+i);if(kind)for(let i=n;i--;){const k=Math.floor(rnd(i+77)*(i+1));[id[i],id[k]]=[id[k],id[i]]}let q=0,last=-1;for(let i=0;i<n;i++){const L=id[i],a=q,b=q+w[i]/sum;q=b;Qm[L]=(a+b)/2;SD[L]=rnd(L+5);if(last>=0){nx[last]=L;pv[L]=last}last=L;
      for(let j=0;j<NJ;j++){const x0=line(a,j),x1=line(b,j),k=L*NJ+j;RX[k]=(x0+x1)/2;HW[k]=Math.max(.004,(x1-x0)/2/CORE*wide)}
      RF[L]=[.004,.007,.010][kind]+[.008,.020,.034][kind]*rnd(L+31);LM[L]=[.008,.028,.06][kind]+[.012,.07,.20][kind]*(.45*rnd(L+13)+.55*bun(Qm[L]*(9+4*kind)+kind*17))**1.4;CD[L]=7+3.5*rnd(L+23)}};lay(NB,0,0,1.35);lay(NM,NB,1,1.2);lay(NF,NU,2,1.1)}
  /* какие пряди лежат над этой */const over=Array.from({length:NU},(_,b)=>{const from=b<NB?NB:NU,to=b<NB?NU:NL,n=[];for(let L=from;L<to;L++)n.push([Math.abs(Qm[L]-Qm[b]),L]);return n.sort((a,c)=>a[0]-c[0]).slice(0,5).map(a=>a[1])});
  for(let L=0;L<NL;L++)for(let j=0;j<NJ;j++){const k=L*NJ+j;TR[k*4]=RX[k];TR[k*4+1]=Yj[j];TR[k*4+2]=HW[k];TR[k*4+3]=SD[L]}
  /* на голове волосы прижаты, ниже шеи висят свободно */
  const free=y=>{const t=clamp((.70-y)/.24);return t*t*(3-2*t)},FRj=Yj.map(free),Kj=FRj.map(f=>4+1500*(1-f)**2),KG=15;let gridC,gridR,live=0,fin=null;
  const pos=()=>{const lo=Math.max(cy.v,M.bot);for(let L=0;L<NL;L++){let y=Yj[0];const f=L*NJ;PX[f]=RX[f]+X[f]/AS;PY[f]=y;for(let j=1;j<NJ;j++){/* длина пряди не меняется: ушла вбок — кончик поднялся */const k=f+j,r=(RX[k]-RX[k-1])*AS,len=Math.hypot(r,DY),dx=clamp(r+X[k]-X[k-1],-.94*len,.94*len);PX[k]=PX[k-1]+dx/AS;y-=Math.sqrt(len*len-dx*dx);PY[k]=y}}};
  const send=()=>{for(let L=0;L<NL;L++){const f=L*NJ,a=pv[L],b=nx[L],bk=L<NU,lo=L<NB;for(let j=0;j<NJ;j++){const k=f+j;let e=0,dk=0;if(bk){for(const q of over[L])dk=Math.max(dk,Math.abs(X[q*NJ+j]-X[k]));dk=clamp(dk/.03);dk*=lo?1:.55}if(!lo){const w=HW[k]*AS*1.5;if(a>=0)e=Math.abs(X[k]-X[a*NJ+j]);if(b>=0)e=Math.max(e,Math.abs(X[k]-X[b*NJ+j]));e=clamp(e/w-.04)}
      TC[k*4]=PX[k];TC[k*4+1]=PY[k];TC[k*4+2]=e;TC[k*4+3]=dk}}gridC.put(TC)};
  /* висящая прядь: чем больше волос ниже, тем сильнее она натянута и тем быстрее возвращается. Воздух и трение о спину гасят качание почти сразу */
  const A=new Float32Array(NJ);const move=h=>{const end=Math.max(cy.v,M.bot),n=Math.min(NJ-1,Math.max(3,Math.ceil((G.top-end)/DY)));let e=0;for(let L=0;L<NL;L++){const f=L*NJ,c=CD[L];for(let j=1;j<=n;j++){const k=f+j,T0=KG*Math.max(.02,Yj[j]+DY/2-end),T1=j<n?KG*Math.max(.02,Yj[j]-DY/2-end):0,x=X[k],up=X[k-1]-x,dn=j<n?X[k+1]-x:0,vu=V[k-1]-V[k],vd=j<n?V[k+1]-V[k]:0;A[j]=(T0*up+T1*dn)/(DY*DY)-Kj[j]*x-c*V[k]+34*(vu+vd)}
      const a=pv[L],b=nx[L];for(let j=1;j<=n;j++){const k=f+j;let v=V[k]+A[j]*h;/* соседние чуть цепляются, но не тянут */if(a>=0&&b>=0)v+=((V[a*NJ+j]+V[b*NJ+j])/2-v)*.07;V[k]=v;X[k]+=v*h;e=Math.max(e,Math.abs(X[k])+Math.abs(v)*.05)}
      for(let j=n+1;j<NJ;j++){X[f+j]=X[f+n]+(X[f+n]-X[f+n-1])*(j-n)*.6;V[f+j]=0}}return e};
  /* зубец расчёски в точке p: пряди не проходят сквозь него, пока держит сцепление */
  const comb=(p,h,k)=>{const y=clamp(p[1],G.bot+DY,G.top-DY*1.2),px=p[0]*AS;for(let L=0;L<NL;L++){const f=L*NJ;let j=Math.floor((G.top-y)/DY);while(j<NJ-2&&PY[f+j+1]>y)j++;while(j>0&&PY[f+j]<y)j--;const y0=PY[f+j],y1=PY[f+j+1];if(y<y1-.02)continue;/* прядь сюда уже не достаёт */const t=clamp((y0-y)/Math.max(1e-4,y0-y1)),x=(PX[f+j]*(1-t)+PX[f+j+1]*t)*AS,d=x-px,r=RF[L]*k;if(!side[L]){side[L]=d<0?-1:1}
      const s=side[L];if(d*s>=r){continue}const own=X[f+j]*(1-t)+X[f+j+1]*t,fr=FRj[j]*(1-t)+FRj[j+1]*t,lim=LM[L]*k*(.10+.90*fr),want=own+(px+s*r-x);if(Math.abs(want)>lim){/* соскользнула */if(Math.abs(d)<r*1.6||d*s<0)side[L]=-s;continue}
      for(let q=-2;q<=6;q++){const a=j+q;if(a<1||a>=NJ)continue;const u=q-t,w=Math.exp(-u*u/(u>0?7:1.8)),z=(want-own)*w*(.25+.75*FRj[a]);X[f+a]+=z*(u>0?.40:.55);V[f+a]+=(z/h*.16-V[f+a]*.25)*w}}live=1};
  /* палец мог уйти далеко за кадр: ведём его короткими шагами */
  const sim=d=>{const n=Math.max(1,Math.ceil(d/.0042)),h=d/n;let e=0;for(let q=0;q<n;q++){if(fin){const a=(q+1)/n;pos();comb([mix(fin.x0,fin.x,a),mix(fin.y0,fin.y,a)],h,fin.k)}e=move(h)}if(fin){fin.x0=fin.x;fin.y0=fin.y;if(fin.k<1&&performance.now()-fin.t>90)fin=null}pos();if(!(e<.5)){X.fill(0);V.fill(0);pos()}if(!fin&&e<.0007){X.fill(0);V.fill(0);pos();return false}return true};
  const touch=(p,k=1)=>{if(!fin||fin.k!==k&&k===1){fin={x0:p[0],y0:p[1],k};side.fill(0)}fin.x=p[0];fin.y=p[1];fin.k=k;fin.t=performance.now();live=1};
  /* окно: фигура целиком, срез по краям блока */
  const fit=()=>{const A=S.w/S.h,B=.8;let h=.93,w=h*A/B;if(w<.88){w=.88;h=w*B/A}win=[.5-w/2,.015,w,h]};
  const at=e=>{const r=cv.getBoundingClientRect();return[win[0]+(e.clientX-r.left)/r.width*win[2],win[1]+(1-(e.clientY-r.top)/r.height)*win[3]]};
  /* где на снимке волосы */const xs=G.x.map(v=>v/1000),BX=[Math.min(...xs)-.03,G.bot-.01];BX.push(Math.max(...xs)+.03-BX[0],G.top+.005-BX[1]);
  const ink=()=>{const w=Math.min(1200,Math.round(BX[2]/win[2]*cv.width)),h=Math.min(1500,Math.round(BX[3]/win[3]*cv.height)),re=HT.size(w,h),key=[prev.tone,prev.tech,st.tone,st.tech,dye.v,lx.v,ly.v].join();if(!re&&key===inked)return;inked=key;const T=o.tones,n=mats(T.nat),p=mats(T[prev.tone]),t=mats(T[st.tone]);PH.use();PH.m('na',n[0]);PH.m('nb',n[1]);PH.m('pa',p[0]);PH.m('pb',p[1]);PH.m('ta',t[0]);PH.m('tb',t[1]);PH.f('lt',...lts());PH.f('box',...BX);PH.f('te',prev.tech,st.tech);PH.f('rg',M.bot,M.top);PH.f('mx',M.mx);PH.f('dye',dye.v);PH.f('ex',1.75);HT.on();g.disable(g.BLEND);S.paint();HT.off()};
  const lts=()=>[mix(1.5,.25,lx.v),mix(.2,1.6,lx.v),mix(1.15,.55,ly.v)];let HT;
  const paint=()=>{if(!ready||S.dead||!S.w)return;fit();ink();S.use();g.disable(g.BLEND);S.f('lt',...lts());S.f('bg',...o.bg);S.f('arch',...o.arch);S.f('cy',cy.v);S.f('tm',M.tm);S.f('ex',1.75);S.f('win',...win);S.paint();
    send();PR.use();g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);PR.f('win',...win);PR.f('box',...BX);PR.f('rg',M.bot,M.top);PR.f('wav',wv.v);PR.f('pw',cv.width/win[2]);PR.f('lt',...lts());PR.f('fl',0,0,0);PR.f('cu',cy.v,2);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,SEG*2+2,NL);
    if(fall>0){PR.f('fl',fall,flo,fy);PR.f('cu',flo,fy);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,SEG*2+2,NL)}g.disable(g.BLEND)};
  const step=d=>{if(!ready)return false;let m=false;for(const x of[cy,dye,wv,lx,ly])m=x.step(d)||m;if(live){live=sim(Math.min(d,1/24))?1:0;m=m||!!live}if(fall>0){fall+=d/1.05;if(fall>=1)fall=0;m=true}paint();return m};
  const go=loop(el,d=>window.__frz?false:step(d));S.draw=f=>{if(f)paint();go()};
  drag(cv,{start(e){el.classList.add('held');touch(at(e));go()},move(dx,dy,e){el.classList.add('seen');touch(at(e));go()},end(){fin=null;live=1;el.classList.remove('held');go()}});
  if(matchMedia('(hover:hover)').matches&&!still)el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||S.dead)return;const r=el.getBoundingClientRect();lx.to=clamp((e.clientX-r.left)/r.width);ly.to=clamp((e.clientY-r.top)/r.height);if(!el.classList.contains('held'))touch(at(e),.42);go()},{passive:true});
  const api={st,S,x:X,nj:NJ,px:y=>(1-(y-win[1])/win[3])*S.h,back:p=>win[1]+(1-p/S.h)*win[3],bot:M.bot,top:M.top,
    /* линия стрижки: короче — отрезанное падает, длиннее — возвращается */
    cut(y,drop){if(drop&&y>cy.v+.004&&!still){fy=y;flo=cy.v;fall=.001;cy.v=y;/* без лишней тяжести кончики чуть пружинят */for(let L=0;L<NL;L++)for(let j=6;j<NJ;j++)V[L*NJ+j]+=(rnd(L+fy*99)-.5)*.10*FRj[j];live=1}st.y=cy.to=y;if(still)cy.v=y;go()},
    tone(t,tech=st.tech){if(t===st.tone&&tech===st.tech)return;prev={tone:st.tone,tech:st.tech};st.tone=t;st.tech=tech;dye.v=still?1:0;dye.to=1;go()},
    wave(v){st.wave=v;wv.to=v?1:0;if(still)wv.v=wv.to;go()},
    light(x,y){lx.to=x;ly.to=y;go()},/* палец из скрипта: точка кадра 0…1 или null */finger(p){if(p)touch(p);else{fin=null;live=1}go()},tick(n=1){for(let i=0;i<n;i++)step(1/60)},
    shot(w=640){paint();const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*S.h/S.w);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return c},stop(){go.stop();S.stop()}};
  S.lost=()=>{go.stop();el.classList.remove('live');el.classList.add('flat')};
  return Promise.all(['aL','aR','aT','bL','bR','bT','m','t','f'].map(n=>S.load(U+n+sfx+'.jpg',{mip:false}))).then(T=>{const N=['aL','aR','aT','bL','bR','bT','Mm','Tt','Ff'];HT=S.rt();gridC=S.grid(NJ,NL,true);gridR=S.grid(NJ,NL,true);gridR.put(TR);S.use();N.forEach((n,i)=>S.bind(n,i,T[i]));[HT.t,gridC,gridR].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+9+i);g.bindTexture(g.TEXTURE_2D,t)});PH.use();N.slice(0,7).forEach((n,i)=>PH.i(n,i));PR.use();PR.i('Ht',9);PR.i('Nc',10);PR.i('Nr',11);pos();ready=true;S.fit();paint();el.classList.add('live');go();return api})}
