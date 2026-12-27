/* Ремонт, «стена под правило»: настоящий рельеф старой стены (скан), боковой свет с тенями и лазерная линия.
   Правило ведут пальцем: раствор заполняет ямы до плоскости маяков, линия лазера становится прямой. Всё считается в миллиметрах. */
import{stage,ease,clamp,mix,loop,drag,calm}from'./gl.js';
const GW=256,GH=160,PL=.0105,K0=.022,B0=.85;
const wav=(x,y)=>.0046*Math.sin(x*3.1+1.1)*Math.cos(y*2.4-.4)+.0022*Math.sin(x*6.3+y*3.7+2.);
const FR=`uniform sampler2D C,N,G;uniform vec4 tx,bar;uniform vec2 sz,ln;uniform float bead,tm,las,yl,bub,amb,key,show;uniform vec3 lp,pa,pb;uniform vec4 rr;uniform float po,pf,pw;float PT=0.;
const float PL=.0105;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float wav(vec2 p){return .0046*sin(p.x*3.1+1.1)*cos(p.y*2.4-.4)+.0022*sin(p.x*6.3+p.y*3.7+2.);}
vec2 uv(vec2 p){return tx.xy+p/sz*tx.zw;}
vec2 loc(vec2 p){vec2 d=p-bar.xy;float c=cos(bar.z),s=sin(bar.z);return vec2(c*d.x+s*d.y,-s*d.x+c*d.y);}
float cov(vec2 p,vec4 g){if(g.r<.01)return 0.;if(g.r>.99)return 1.;float n=vn(p*26.)*.42+vn(p*74.)*.36+vn(p*210.)*.22;return smoothstep(.37,.63,g.r+(n-.5)*1.1*g.r*(1.-g.r)*4.*.6);}
/* краска: валик идёт полосами вверх и вниз */
float pcov(vec2 p){if(pf<=0.)return 0.;float x=p.x+(vn(p*vec2(46.,17.))-.5)*.016,i=floor(x/pw),k=clamp(pf-i,0.,1.),y=mod(i,2.)<.5?p.y:sz.y-p.y;return smoothstep(-.003,.009,k*(sz.y+.08)-.03-y+(vn(p*vec2(70.,110.))-.5)*.022);}
float seg2(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
/* расстояние до валика с ручкой */
float rsd(vec2 d){vec2 e=abs(d)-vec2(pw*.5,.029);float a=length(max(e,0.))+min(max(e.x,e.y),0.),q=pw*.5+.013;return min(min(a,min(seg2(d,vec2(pw*.5,0),vec2(q,0)),min(seg2(d,vec2(q,0),vec2(q,-.062)),min(seg2(d,vec2(q,-.062),vec2(0,-.078)),seg2(d,vec2(0,-.078),vec2(0,-.1)))))-.0042),seg2(d,vec2(0,-.115),vec2(0,-.225))-.0135);}
/* валик раствора перед правилом */
float roll(vec2 p){if(bead<.02)return 0.;vec2 l=loc(p);l.x*=bar.w;float e=abs(l.y)/(ln.x*.5);if(e>1.06)return 0.;float a=l.y*24.+bar.x*5.,R=ln.y*(.42+.5*vn(vec2(a,bar.x*7.))+.2*vn(vec2(a*2.7,bar.x*12.)))*bead*smoothstep(1.06,.82,e);float x=(l.x-ln.y*.45-R*.72)/max(R,1e-4);return abs(x)<1.?sqrt(1.-x*x)*R*.62*(.93+.12*vn(p*42.)):0.;}
float hgt(vec2 p){vec4 g=texture(G,p/sz);float c=cov(p,g),r=(texture(N,uv(p)).b-.85)*.022+wav(p);return mix(r,PL+g.g,c)+roll(p);}
float soft(vec2 p,float raw,out float c){vec4 g=texture(G,p/sz);c=cov(p,g);float st=((vn(vec2(p.x*1.6,p.y*31.))-.5)*.00020+(vn(vec2(p.x*7.,p.y*170.))-.5)*.000035+(vn(p*vec2(3.1,2.3)+3.)-.5)*.0005+(vn(p*vec2(330.,360.))-.5)*.000045-.00022*smoothstep(.972,1.,vn(p*vec2(61.,73.)+9.)))*(1.-.72*PT)+PT*(vn(p*vec2(300.,270.))-.5)*.00006;return mix(raw+wav(p),PL+g.g+st,c)+roll(p);}
void main(){vec2 p=q*sz;vec4 nt=texture(N,uv(p));float raw=(nt.b-.85)*.022,c,c1,c2,e=.0016,pc=pcov(p);PT=max(po,pc);float h=soft(p,raw,c),hx=soft(p+vec2(e,0),raw,c1),hy=soft(p+vec2(0,e),raw,c2);
  vec2 gr=vec2(hx-h,hy-h)/e;vec2 tn=(nt.rg*2.-1.);gr-=tn*1.15*(1.-c);vec3 n=normalize(vec3(-gr,1.));
  vec3 P=vec3(p,h),L=lp-P;float d=length(L);vec3 l=L/d;float sl=l.z/max(length(l.xy),1e-3);vec2 dr=normalize(l.xy);
  /* тени: луч к лампе идёт над рельефом */
  float sh=1.;float D=min(.13,.03/max(sl,.02));float j=h12(gl_FragCoord.xy);for(int i=0;i<13;i++){float t=(float(i)+.35+.6*j)/13.;t=t*t*D+.0012;float z=h+sl*t-hgt(p+dr*t);sh=min(sh,.5+z/(.0009+t*.05));}sh=clamp(sh,0.,1.);
  /* правило: алюминиевый профиль, длинная тень считается отдельно */
  vec2 b=loc(p);float hb=.026,bs=1.;{vec2 dl=loc(p+dr)-b;float t=-b.x/(abs(dl.x)<1e-3?1e-3:dl.x);if(t>0.){float z=h+sl*t-PL,v=b.y+dl.y*t;bs=1.-smoothstep(hb+.006+t*.03,hb-.004,z)*smoothstep(ln.x*.5+.002+t*.04,ln.x*.5-.004-t*.02,abs(v));}}
  float ao=1.-.5*exp(-max(abs(b.x)-ln.y*.5,0.)*60.)*smoothstep(ln.x*.5+.02,ln.x*.5-.01,abs(b.y))*show;bs=mix(1.,bs,show);
  float dif=max(dot(n,l),0.),fall=1./(.55+d*.95);vec3 V=normalize(vec3((q-.5)*vec2(-.5,-.35),1.)),H=normalize(l+V);
  /* сохнет не ровной полосой: край мокрого размыт */
  float wet=0.;for(int i=0;i<4;i++){vec2 k=(vec2(i&1,i>>1)-.5)*.07+(vn(p*11.)-.5)*.05;wet+=exp(-max(tm-texture(G,(p+k)/sz).b,0.)*.16)*.25;}wet*=c;
  vec3 old=pow(texture(C,uv(p)).rgb,vec3(2.2)),gy=vec3(.66,.635,.59)*(.93+.12*vn(p*7.)+.05*vn(p*160.));gy*=mix(1.,.56,wet);float rl=step(1e-5,roll(p));gy=mix(gy,vec3(.40,.385,.355),rl);
  gy=mix(gy,pa,po);gy=mix(gy,pb*(.985+.03*vn(p*vec2(5.,2.))),pc);float pwt=pc*exp(-max(pf-p.x/pw-.6,0.)*.55)*step(.5,rr.z);gy*=1.-.12*pwt;vec3 al=mix(old,gy,max(c,rl));vec3 lc=mix(vec3(1.,.93,.82),vec3(1.,.86,.68),key);
  float cav=mix(clamp(.72+raw*26.,.5,1.05),1.,c);vec3 col=al*(lc*dif*sh*bs*fall*mix(2.15,6.6,key)+vec3(.86,.93,1.)*amb*cav*ao*(.8+.2*n.y));
  col+=lc*pow(max(dot(n,H),0.),38.)*wet*.16*sh*bs*fall*mix(1.,3.,key);
  col+=lc*pow(max(dot(n,H),0.),24.)*pwt*.10*fall*mix(1.,2.4,key);
  /* малярный валик и его тень */
  if(rr.z>.01){vec2 d=p-rr.xy;float s=rsd(d+dr*.034);col*=1.-.55*rr.z*smoothstep(.026,-.012,s);float a=rsd(d),w=fwidth(d.x)*1.2,m=smoothstep(w,-w,a)*rr.z;if(m>0.){vec3 v;vec2 e=abs(d)-vec2(pw*.5,.029);if(max(e.x,e.y)<=0.){float y=clamp(d.y/.029,-1.,1.),f=vn(vec2(d.x*420.,(asin(y)*.029+rr.w)*420.))*.6+vn(vec2(d.x*1100.,(asin(y)*.029+rr.w)*900.))*.4;vec3 N=normalize(vec3(0.,y,sqrt(1.-y*y)+.05));v=pb*(max(dot(N,normalize(vec3(l.xy*.6,.8))),0.)*fall*mix(2.,3.,key)+amb*1.1)*(.62+.55*f)*mix(.75,1.,smoothstep(0.,-.012,e.x));}
      else if(d.y<-.1){float x=clamp(d.x/.0135,-1.,1.);v=vec3(.60,.31,.06)*(.35+.75*sqrt(1.-x*x))*(amb*1.3+fall*mix(.8,1.5,key))+vec3(.12)*smoothstep(.25,.0,abs(x+.35));}else v=vec3(.62,.65,.67)*(amb*1.4+fall*mix(.6,1.3,key))*(.6+.5*smoothstep(-.004,.004,d.y+d.x));col=mix(col,v,m);}}
  /* сам профиль */
  float ey=abs(b.y)-ln.x*.5,ex=abs(b.x)-ln.y*.5,px=sz.x/float(textureSize(G,0).x)*.0+fwidth(b.x)*1.2,M=smoothstep(px,-px,max(ex,ey))*show;
  if(M>0.){float u=b.x/(ln.y*.5),f=clamp((abs(u)-.34)/.66,0.,1.);vec3 bn=normalize(vec3(sign(u)*step(.34,abs(u))*.95,0.,1.));float cz=cos(bar.z),sz_=sin(bar.z);bn=vec3(cz*bn.x,sz_*bn.x,bn.z);vec3 bl=normalize(lp-vec3(p,PL+hb));float bd=max(dot(bn,bl),0.);float br=vn(vec2(b.x*900.,b.y*6.))*.5+vn(vec2(b.x*2600.,b.y*14.))*.5;
    float env=.30+.34*smoothstep(-.4,.9,bn.x*.6+b.y*.8)+.10*bn.y;vec3 m=vec3(.74,.76,.78)*(env*(amb*1.5+.12)+bd*mix(.55,1.9,key)*fall*lc)*(.84+.3*br);m+=lc*pow(max(dot(bn,normalize(bl+V)),0.),26.)*mix(.35,1.5,key)*fall;m*=1.-.55*smoothstep(.03,.0,abs(abs(u)-.34));
    /* присохший раствор на рабочей кромке */float sm=smoothstep(.5,.62,vn(vec2(b.y*34.,3.))*.6+vn(vec2(b.y*90.,b.x*60.))*.4+.22*u*bar.w);m=mix(m,vec3(.5,.48,.45)*(amb+bd*fall*mix(.6,2.2,key)),sm*.8);
    /* заглушки и глазок уровня */float cap=smoothstep(.0005,-.0005,ln.x*.5-.017-abs(b.y));m=mix(m,vec3(.72,.43,.075)*(amb*1.3+bd*fall*mix(.7,2.3,key))+.04,cap);
    vec2 g=vec2(b.x,b.y)/vec2(.0085,.032);float w=length(max(abs(g)-vec2(.0,.72),0.)/vec2(1.,.28));if(w<1.){float bb=length((vec2(b.x,b.y-bub*.016))/vec2(.0055,.0085));vec3 lq=mix(vec3(.45,.72,.08),vec3(.78,.95,.25),smoothstep(-1.,1.,b.x/.0085*sign(lp.x-p.x)))*(amb*1.7+fall*mix(.5,1.2,key));lq=mix(lq,vec3(.95,1.,.75)*(amb*1.6+.5),smoothstep(1.05,.85,bb)*.75);lq*=1.-.75*smoothstep(.0012,.0004,abs(abs(b.y)-.0105));m=mix(m,lq,smoothstep(1.,.9,w));m*=1.-.6*smoothstep(.1,.0,abs(w-1.));}
    col=mix(col,m,M);h=mix(h,PL+hb,M);}
  /* лазер светит под углом: высота рельефа превращается в сдвиг линии */
  float ld=p.y-yl-(h-PL)*4.4,gl=exp(-ld*ld/3.2e-6)*(.75+.5*h12(floor(gl_FragCoord.xy*.7)))+.10*exp(-abs(ld)*95.);col+=vec3(.10,1.,.24)*gl*las*mix(1.,.8,M);
  vec2 vg=q-.5;col*=1.-.55*dot(vg,vg);o=vec4(dith(film(col*1.12)),1.);}`;
export function start(el,o){
  const cv=el.querySelector('canvas'),still=calm(),S=stage(cv,FR,{max:o.max||1.5e6});if(!S)throw Error('webgl2');const M=o.meta,small=cv.clientWidth*Math.min(devicePixelRatio||1,2)<1100&&cv.clientWidth<cv.clientHeight*1.15,sf=small?'s':'',F=M.f[small?1:0];
  const D=new Float32Array(GW*GH*4),X=[1,0],R=new Float32Array(GW*GH),raw=Uint8Array.from({length:M.n*M.n},(_,i)=>parseInt(M.h.substr(i*2,2),16));let G,ready=false,W=2,H=1.2,tx=[0,0,1,1],T=0,L=.6,cover=0,done=false,auto=null,dirty=false,held=false,off=[0,0],seen=false,last='';
  const key=ease(0,2.4,.002),las=ease(0,3,.002),bead=ease(0,7,.004),bx=ease(0,20,1e-4),by=ease(0,13,1e-4),an=ease(0,9,1e-4),show=ease(1,4,.002);let dir=1,bub=0,bv=0,vx=0;
  const rawAt=(x,y)=>{/* рельеф в метрах, как в шейдере */const u=tx[0]+x/W*tx[2],v=tx[1]+y/H*tx[3],a=clamp((u*F[0]+(1-F[0])/2)*M.n,0,M.n-1)|0,b=clamp((v*F[1]+(1-F[1])/2)*M.n,0,M.n-1)|0;return(raw[b*M.n+a]/255-B0)*K0+wav(x,y)};
  const fit=()=>{const A=S.w/S.h,B=F[0]/F[1];let w=1,h=1;if(A>B)h=B/A;else w=A/B;tx=[(1-w)/2,(1-h)/2,w,h];const k=2.15*F[0];W=k*w;H=k*h*F[1]/F[0];L=H*.55;for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)R[j*GW+i]=rawAt((i+.5)/GW*W,(j+.5)/GH*H)};
  const yl=()=>H*.615;
  const read=()=>{let n=0,s=0,a=9,b=-9;for(let i=0;i<GW*GH;i++){if(D[i*4]>.5)n++;s+=Math.max(0,PL-R[i])}cover=n/(GW*GH);const j=clamp(Math.round(yl()/H*GH),0,GH-1);for(let i=2;i<GW-2;i++){const k=j*GW+i,h=D[k*4]>.5?PL+D[k*4+1]+.0004*Math.sin(i*.3):R[k];a=Math.min(a,h);b=Math.max(b,h)}
    const r={mm:Math.max(1,Math.round((b-a)*1000)),avg:s/(GW*GH)*1000,cover,done},t=r.mm+'|'+Math.round(cover*100)+'|'+done;if(t!==last){last=t;o.on&&o.on(r)}return r};
  const put=()=>{G.put(D);dirty=false};
  /* проход правила из a в b */
  const sweep=(x0,y0,x1,y1)=>{const a=Math.min(x0,x1)-.012,b=Math.max(x0,x1)+.012,i0=Math.max(0,Math.floor(a/W*GW)),i1=Math.min(GW-1,Math.ceil(b/W*GW)),dx=x1-x0;let nw=0,al=0;for(let i=i0;i<=i1;i++){const x=(i+.5)/GW*W,t=Math.abs(dx)<1e-5?1:clamp((x-x0)/dx),y=mix(y0,y1,t),ex=clamp(Math.min(x-a,b-x)/.012);for(let j=0;j<GH;j++){const d=Math.abs((j+.5)/GH*H-y)-L/2;if(d>.012)continue;const k=(j*GW+i)*4,c=clamp(-d/.02)*ex,was=D[k];al++;if(D[k]<.5&&c>.5)nw++;if(c>D[k])D[k]=c;if(d>-.016)D[k+1]=Math.max(D[k+1],.0012*(1-Math.abs(d+.006)/.012)*(.5+.5*Math.sin(x*37)**2));else D[k+1]*=.2;if(c>.4&&was<=.4)D[k+2]=T}}
    dirty=true;return al?nw/al:0};
  const lamp=()=>{const k=key.v,e=k*k*(3-2*k);return[mix(W*.42,W*.24,e),mix(H*1.12,H+.34,e),mix(1.35,.2,e)]};
  const paint=()=>{if(!ready||S.dead||!S.w)return;if(dirty)put();const k=key.v;S.f('tx',...tx);S.f('sz',W,H);S.f('ln',L,.074);S.f('bar',bx.v,by.v,an.v,dir);S.f('bead',bead.v);S.f('tm',T);S.f('las',las.v*(still?1:.94+.06*Math.sin(T*31)));S.f('yl',yl());S.f('bub',bub);S.f('amb',mix(.5,.13+.09*Math.max(K.o,K.on?1:0),k*k*(3-2*k)));S.f('key',k);S.f('show',show.v);S.f('lp',...lamp());S.f('pa',...K.a);S.f('pb',...K.b);S.f('po',K.o);S.f('pw',K.w);S.f('pf',K.f);S.f('rr',K.x,K.y,K.k,K.y);S.paint()};
  /* покраска: ровную стену проходит валик */
  const K={a:[1,1,1],b:[1,1,1],o:0,w:.24,f:0,x:0,y:0,k:0,on:false},lin=h=>{const c=[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2)),l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(v=>mix(l,v,.74)*.8)};
  const roll=d=>{if(!K.on){K.k=Math.max(0,K.k-d*4);return K.k>0}const n=Math.ceil(W/K.w);K.k=Math.min(1,K.k+d*5);K.f=still?n:Math.min(n,K.f+d*n/clamp(n*.36,1.6,3.4));const i=Math.min(n-1,Math.floor(K.f)),u=K.f-i,v=i%2?1-u:u;K.x=mix(K.x||K.w/2,(i+.5)*K.w,still?1:1-Math.exp(-d*26));K.y=v*(H+.08)-.03;if(K.f>=n){K.on=false;K.a=K.b;K.o=1;K.f=0;if(still)K.k=0}return true};
  const goal=(x,y)=>{bx.to=clamp(x,-.02,W+.02);/* два ряда: верх и низ, вся стена закрывается за два движения */const lo=L/2-.03,hi=H-L/2+.03;by.to=auto?y:y>H/2?hi:lo};
  const end=()=>{if(done)return;done=true;for(let i=0;i<GW*GH;i++){if(D[i*4]<1){D[i*4]=1;D[i*4+2]=T}D[i*4+1]*=.1}dirty=true;auto=null;bead.to=0;if(still)bead.v=0;read();setTimeout(()=>{show.to=0;go()},900)};
  const step=d=>{if(!ready)return false;d=Math.min(d,.05);T+=d;let m=roll(d);if(auto){const g=auto[0],s=1.35*d,dx=g[0]-bx.to,dy=g[1]-by.to,l=Math.hypot(dx,dy);if(l<s){goal(...g);auto.shift();if(!auto.length)auto=null}else goal(bx.to+dx/l*s,by.to+dy/l*s);m=true}
    const x=bx.v,y=by.v;for(const e of[key,las,bead,an,show])m=e.step(d)||m;const mv=bx.step(d);const my=by.step(d);m=mv||my||m;vx=(bx.v-x)/Math.max(d,1e-3);
    if(Math.abs(bx.v-x)>1e-5&&show.v>.5&&!done){if(Math.abs(vx)>.03)dir=vx>0?1:-1;const n=sweep(x,y,bx.v,by.v);bead.to=held||auto?clamp(.35+n*1.1):.25;read();if(cover>.955&&!held&&!auto)end();else if(cover>.985)end()}
    an.to=held||auto?clamp(-vx*.035,-.07,.07):0;/* пузырёк догоняет наклон */const f=(-an.v*14+vx*.25-bub)*60-bv*7;bv+=f*d;bub=clamp(bub+bv*d,-1,1);if(Math.abs(bv)+Math.abs(bub)>.01)m=true;
    /* раствор сохнет */const dry=cover>0&&!still&&T-(dryT||T)<26;if(m||!dry||++fr%7===0)paint();return m||dry};
  let dryT=0,fr=0;const go=loop(el,step);S.draw=f=>{if(ready){const w=W;fit();if(Math.abs(w-W)>.01)read()}if(f)paint();go()};
  const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(1-(e.clientY-r.top)/r.height)*H]};
  const take=()=>{if(done)return false;auto=null;seen=true;el.classList.add('seen');dryT=1e9;return true};
  drag(cv,{start(e){if(!take())return;held=true;el.classList.add('held');const p=at(e);/* палец взял правило там, где коснулся */off=[Math.abs(p[0]-bx.v)<.16?bx.v-p[0]:0,0];goal(p[0]+off[0],p[1]);go()},move(dx,dy,e){if(!held)return;const p=at(e);off[0]*=.96;goal(p[0]+off[0],p[1]);go()},end(){held=false;el.classList.remove('held');bead.to=.0;go();if(cover>.93&&!done)end();dryT=T}});
  cv.tabIndex=0;cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!k||!take())return;e.preventDefault();goal(bx.to+k[0]*W*.12,k[1]?H*(k[1]>0?.9:.1):by.to);dryT=T;go()});
  const api={get w(){return W},get h(){return H},read,light(k){key.to=k;las.to=k?1:0;if(still){key.v=key.to;las.v=las.to}go()},
    finish(){if(done)return;take();if(still){for(let i=0;i<GW*GH;i++){D[i*4]=1;D[i*4+2]=-60}dirty=true;end();show.v=0;paint();return}const lo=L/2-.03,hi=H-L/2+.03,up=by.v>H/2,r=bx.v>W/2;auto=[[r?W+.02:-.02,up?hi:lo],[r?-.02:W+.02,up?hi:lo],[r?-.02:W+.02,up?lo:hi],[r?W+.02:-.02,up?lo:hi]];go()},
    /* кусок стены уже ровный: понятно, что делать дальше */
    begin(f=.17){K.o=K.f=K.k=0;K.on=false;D.fill(0);done=false;cover=0;last='';fit();bx.v=bx.to=0;by.v=by.to=H-L/2+.03;sweep(-.02,by.v,W*f,by.v);for(let i=0;i<GW*GH;i++)if(D[i*4]>0){D[i*4+2]=T-26*Math.max(0,1-(i%GW)/GW/f);D[i*4+1]=0}bx.v=bx.to=W*f;show.v=show.to=1;bead.v=bead.to=0;dryT=0;dirty=true;read();go()},
    walk(x0,x1,yy){held=true;take();by.v=by.to=yy<0?L/2-.03:H-L/2+.03;bx.v=bx.to=x0*W;for(let i=0;i<40;i++){goal(mix(x0,x1,i/39)*W,by.to);step(.016)}held=false},
    paint(h){if(!done)return false;if(K.on){/* новый цвет поверх недокрашенного */K.a=K.b;K.o=1}K.b=lin(h);K.f=1e-4;K.x=K.w/2;K.on=true;show.to=0;if(still)show.v=0;go();return true},
    line(){return 1-yl()/H},shot(w=640){paint();const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*S.h/S.w);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return c},stop(){go.stop();S.stop()}};
  S.lost=()=>{go.stop();el.classList.remove('live');el.classList.add('flat')};
  return Promise.all([S.load(o.url+'c'+sf+'.jpg'),S.load(o.url+'n'+sf+'.jpg')]).then(([c,n])=>{S.bind('C',0,c);S.bind('N',1,n);G=S.grid(GW,GH);S.bind('G',2,G);ready=true;S.fit();fit();api.begin(o.f);if(o.light!=null){key.v=key.to=las.v=las.to=o.light}paint();el.classList.add('live');return api})}
