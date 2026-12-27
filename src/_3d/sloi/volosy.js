/* Салон, «Примерка цвета и длины»: волосы сняты при шести степенях окраски и трёх источниках света (volosy_up.py).
   Между ними браузер находит любой цвет, поэтому краска ложится на настоящие блики. Стрижка — маска по высоте, расчёсывание — поле пружин. */
import{stage,ease,clamp,mix,io,loop,drag,calm}from'./gl.js';
const LV=[.045,.16,.45,1.05,2.4,6.5],GX=26,GY=22;
const FR=`uniform sampler2D aL,aR,aT,bL,bR,bT,Mm,Tt,Ff,Dd;uniform mat3 na,nb,pa,pb,ta,tb;uniform vec3 lt,bg,arch;uniform vec4 cut,te;uniform float asp,mx,tm,dye,wav,fall,fy,ex;uniform vec4 win;
const vec3 GM=vec3(2.4);
vec3 lev(mat3 a,mat3 b,vec3 x,vec3 y){return pow(max(a*x+b*y,0.),GM);}
float zone(float kind,float d,float s){/* где лежит краска: вся длина, балаяж, омбре, мелирование */
  if(kind<.5)return 1.;if(kind<1.5)return smoothstep(.16,.74,d+(s-.5)*.62)*mix(.55,1.,s);if(kind<2.5)return smoothstep(.34,.66,d+(s-.5)*.16);return smoothstep(.47,.60,s)*smoothstep(0.,.05,d);}
vec2 bend(vec2 p){vec2 u=texture(Dd,vec2(p.x,p.y)).xy;float g=clamp((cut.w-p.y)/(cut.w-cut.z),0.,1.),l=clamp((cut.w-p.y)/(cut.w-max(cut.x,cut.z)),0.,1.),k=smoothstep(.25,.7,l)*wav;float f=p.x*15.,i=floor(f),t=smoothstep(.2,.8,fract(f)),h=mix(h12(vec2(i,3.)),h12(vec2(i+1.,3.)),t);
  return p-u-vec2(sin(g*21.+h*5.+p.x*7.)*.0125,cos(g*21.+h*5.)*.005)*k;}
/* волосы в точке p: цвет и сколько они закрывают */
vec4 hair(vec2 p,float lo,float hi){vec2 r=bend(p);if(r.x<0.||r.x>1.||r.y<0.||r.y>1.)return vec4(0.);vec3 m=texture(Mm,r).rgb;float a=smoothstep(.04,.9,m.r),d=m.g,s=m.b;
  float j=(s-.5)*.022+(h12(floor(vec2(p.x*260.,1.)))-.5)*.006;a*=smoothstep(lo-.004,lo+.006,r.y+j)*(1.-smoothstep(hi-.004,hi+.006,r.y+j));if(a<.003)return vec4(0.);
  vec3 xl=texture(aL,r).rgb,yl=texture(bL,r).rgb,xr=texture(aR,r).rgb,yr=texture(bR,r).rgb,xt=texture(aT,r).rgb,yt=texture(bT,r).rgb;
  float w=smoothstep(d*.8-.02,d*.8+.18,dye*1.02+(s-.5)*.08),kp=zone(te.x,d,s)*(1.-w),kn=zone(te.y,d,s)*w,k0=1.-kp-kn;mat3 A=na*k0+pa*kp+ta*kn,B=nb*k0+pb*kp+tb*kn;
  vec3 c=lev(A,B,xl,yl)*lt.x+lev(A,B,xr,yr)*lt.y+lev(A,B,xt,yt)*lt.z;
  float sp=pow(yl.b,2.4)*lt.x+pow(yr.b,2.4)*lt.y+pow(yt.b,2.4)*lt.z,ln=clamp((cut.w-r.y)/(cut.w-cut.z),0.,1.);c=max(c-sp*.72,0.);{float lc=dot(c,vec3(.3,.55,.15));c=max(mix(vec3(lc),c,1.10),0.)*1.42;}
  float ring=exp(-pow((ln-.26-.035*sin(p.x*9.+1.)-(s-.5)*.03)/.055,2.))+.42*exp(-pow((ln-.60+.04*sin(p.x*7.)-(s-.5)*.04)/.075,2.));c+=(sp*mix(.35,2.6,ring)+.030*ring*(lt.x+lt.y)*.5)*mix(.55,1.25,s)*mix(vec3(1.),normalize(c+.02)*1.732,.45);
  float g=clamp((cut.w-p.y)/(cut.w-cut.z),0.,1.);if(wav>0.){float f=p.x*15.,i=floor(f),t=smoothstep(.2,.8,fract(f)),h=mix(h12(vec2(i,3.)),h12(vec2(i+1.,3.)),t);c*=1.+wav*smoothstep(.25,.7,clamp((cut.w-p.y)/(cut.w-max(cut.x,cut.z)),0.,1.))*(.42*cos(g*21.+h*5.+p.x*7.)+.1);}
  /* мокрая краска чуть темнее на границе */c*=1.-.35*smoothstep(.0,.5,w)*smoothstep(1.,.5,w);/* по краю прядей просвет, там тон чуть глубже */c*=mix(.62,1.,smoothstep(.2,.97,m.r));return vec4(c*mx*mix(.82,1.12,s),a);}
void main(){vec2 u=win.xy+q*win.zw;vec3 f=texture(Ff,u).rgb;float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
  /* фон цвета страницы и арка за спиной, как на первом экране салона */vec2 v=(u-vec2(.5,.56))*vec2(1.,1.25);float R=.40,ad=v.y>0.?length(v)-R:abs(v.x)-R,px=1.25/(asp*0.+gl_FragCoord.y*0.+600.);vec3 b=mix(bg,mix(arch,arch*vec3(.93,.90,.96),clamp(-v.y*.8,0.,1.)),smoothstep(px,-px,ad)),lb=pow(b,GM);
  float near=1.-smoothstep(-.05,.10,cut.x-u.y);float sh=mix(1.,f.g,near);vec3 c=mix(lb/ex,pow(texture(Tt,u).rgb,GM)*tm*sh*(.55+.45*dot(lt,vec3(.4,.3,.3))),smoothstep(.02,.98,f.r)*in_);
  vec4 h=hair(u,cut.x,2.);c=mix(c,h.rgb,h.a*in_);
  if(fall>0.){float t=fall;vec2 p=u+vec2((u.x-.5)*-.10*t+.015*sin(t*9.+u.x*8.)*t,t*t*.95);p.x+=(h12(vec2(floor(u.x*40.),7.))-.5)*.03*t;vec4 z=hair(p,cut.y,fy);z.a*=1.-smoothstep(.55,1.,t);c=mix(c,z.rgb,z.a);h.a=max(h.a,z.a);}
  c*=ex;vec3 s=1.-exp(-c*1.05);{/* яркие места не уходят в жёлтый */float M=max(c.r,max(c.g,c.b));s=mix(s,c*(1.-exp(-M*1.05))/max(M,1e-4),.75*h.a);}s=pow(s,vec3(1./2.2));s=mix(s,s*s*(3.-2.*s),.25);
  /* фон ровно цвета страницы, без сжатия яркости */float fig=max(smoothstep(.02,.98,f.r),h.a)*in_;o=vec4(dith(mix(b,s,clamp(fig,0.,1.))),1.);}`;
/* веса шести уровней для поглощения одного канала */
const wt=x=>{const w=[0,0,0,0,0,0],l=Math.log(clamp(x,LV[0],LV[5]));let i=0;while(i<4&&Math.log(LV[i+1])<l)i++;const a=Math.log(LV[i]),b=Math.log(LV[i+1]),t=clamp((l-a)/(b-a));w[i]=1-t;w[i+1]=t;return w};
const mats=c=>{const W=c.map(wt),a=new Float32Array(9),b=new Float32Array(9);for(let r=0;r<3;r++)for(let k=0;k<3;k++){a[k*3+r]=W[r][k];b[k*3+r]=W[r][k+3]}return[a,b]};
export function start(el,o){
  const cv=el.querySelector('canvas'),still=calm(),S=stage(cv,FR,{max:o.max||1.4e6});if(!S)throw Error('webgl2');const g=S.g,M=o.meta,U=o.url,sfx=cv.clientWidth*Math.min(devicePixelRatio||1,2)>820?'':'s';
  const st={y:o.y??M.bot-.02,tone:o.tone,tech:o.tech||0,wave:!!o.wave},cy=ease(st.y,9,.0004),dye=ease(1,1.15,.002),wv=ease(st.wave?1:0,3.2,.002),lx=ease(.42,4,.002),ly=ease(.5,4,.002);let prev={tone:st.tone,tech:st.tech},fall=0,fy=0,ready=false,win=[0,0,1,1],hold=null;
  const N=GX*GY,X=new Float32Array(N),Y=new Float32Array(N),VX=new Float32Array(N),VY=new Float32Array(N),TX=new Float32Array(N*4);let grid,live=0;
  /* поле пружин: у корней волосы держатся крепко, к концам свободнее; рядом лежащие тянут друг друга */
  const sim=d=>{const n=Math.max(1,Math.ceil(d/.008)),h=d/n;let e=0;for(let q=0;q<n;q++){for(let j=0;j<GY;j++){const y=j/(GY-1),fr=clamp((M.top-y)/(M.top-M.bot)),K=30+620*Math.pow(1-fr,3),fre=fr<=0?0:1;for(let i=0;i<GX;i++){const k=j*GX+i;if(!fre){X[k]=Y[k]=VX[k]=VY[k]=0;continue}const l=i?k-1:k,r=i<GX-1?k+1:k,u=j<GY-1?k+GX:k,b=j?k-GX:k;
      const ax=(X[u]+X[b]-2*X[k])*900+(X[l]+X[r]-2*X[k])*260-X[k]*K-VX[k]*3.8,ay=(Y[u]+Y[b]-2*Y[k])*900+(Y[l]+Y[r]-2*Y[k])*260-Y[k]*K*1.6-VY[k]*7;VX[k]+=ax*h;VY[k]+=ay*h}}
      /* места меняются после всех скоростей: иначе соседи раскачивают друг друга, и волосы разлетаются */for(let k=0;k<N;k++){X[k]+=VX[k]*h;Y[k]+=VY[k]*h;e=Math.max(e,Math.abs(X[k])+Math.abs(VX[k])*.1)}}
    for(let k=0;k<N;k++){/* сильнее чем на ширину пряди не сдвинуть */TX[k*4]=.12*Math.tanh(X[k]/.12);TX[k*4+1]=.06*Math.tanh(Y[k]/.06)}grid.put(TX);return e>.0004};
  const push=(p,dx,dy,r=.10)=>{for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const x=i/(GX-1)-p[0],y=(j/(GY-1)-p[1])*.8*1.25,w=Math.exp(-(x*x+y*y)/(r*r)),k=j*GX+i;VX[k]+=clamp(dx,-.12,.12)*w*32;VY[k]+=clamp(dy,-.1,.1)*w*12}live=1};
  /* окно: фигура целиком, срез по краям блока */
const fit=()=>{const A=S.w/S.h,B=.8;let h=.93,w=h*A/B;if(w<.88){w=.88;h=w*B/A}win=[.5-w/2,.015,w,h]};
  const at=e=>{const r=cv.getBoundingClientRect();return[win[0]+(e.clientX-r.left)/r.width*win[2],win[1]+(1-(e.clientY-r.top)/r.height)*win[3]]};
  const m3=S.m;
  const paint=()=>{if(!ready||S.dead||!S.w)return;fit();const T=o.tones,n=mats(T.nat),p=mats(T[prev.tone]),t=mats(T[st.tone]);m3('na',n[0]);m3('nb',n[1]);m3('pa',p[0]);m3('pb',p[1]);m3('ta',t[0]);m3('tb',t[1]);
    const a=lx.v,b=ly.v;S.f('lt',mix(1.5,.25,a),mix(.2,1.6,a),mix(1.15,.55,b));S.f('bg',...o.bg);S.f('arch',...o.arch);S.f('cut',cy.v,cy.v,M.bot,M.top);S.f('te',prev.tech,st.tech,0,0);S.f('asp',S.w/S.h);S.f('mx',M.mx);S.f('tm',M.tm);S.f('dye',dye.v);S.f('wav',wv.v);S.f('fall',fall);S.f('fy',fy);S.f('ex',1.75);S.f('win',...win);S.paint()};
  const step=d=>{if(!ready)return false;let m=false;for(const x of[cy,dye,wv,lx,ly])m=x.step(d)||m;if(live){live=sim(d)?1:0;m=m||!!live}if(fall>0){fall+=d/.85;if(fall>=1)fall=0;m=true}paint();return m};
  const go=loop(el,step);S.draw=f=>{if(f)paint();go()};
  drag(cv,{start(e){hold=at(e);el.classList.add('held')},move(dx,dy,e){const p=at(e),x=p[0]-hold[0],y=p[1]-hold[1];hold=p;if(Math.abs(x)+Math.abs(y)>.001){el.classList.add('seen');push(p,x,y);go()}},end(){el.classList.remove('held')}});
  if(matchMedia('(hover:hover)').matches&&!still){let l=null;el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||S.dead)return;const r=el.getBoundingClientRect();lx.to=clamp((e.clientX-r.left)/r.width);ly.to=clamp((e.clientY-r.top)/r.height);const p=at(e);if(l&&!el.classList.contains('held'))push(p,(p[0]-l[0])*.28,(p[1]-l[1])*.2,.08);l=p;go()},{passive:true})}
  const api={st,px:y=>(1-(y-win[1])/win[3])*S.h,back:p=>win[1]+(1-p/S.h)*win[3],bot:M.bot,top:M.top,
    /* линия стрижки: короче — отрезанное падает, длиннее — возвращается */
    cut(y,drop){if(drop&&y>cy.v+.004&&!still){fy=y;const lo=cy.v;fall=.001;cy.v=y;S.f('cut',y,lo,M.bot,M.top);cutLo=lo;for(let i=0;i<GX;i++)for(let j=0;j<GY;j++)VY[j*GX+i]+=.05;live=1}st.y=cy.to=y;if(still)cy.v=y;go()},
    tone(t,tech=st.tech){if(t===st.tone&&tech===st.tech)return;prev={tone:st.tone,tech:st.tech};st.tone=t;st.tech=tech;dye.v=still?1:0;dye.to=1;go()},
    wave(v){st.wave=v;wv.to=v?1:0;if(still)wv.v=wv.to;else{for(let k=0;k<N;k++)VX[k]+=(Math.random()-.5)*.12;live=1}go()},
    light(x,y){lx.to=x;ly.to=y;go()},push(p,x,y){push(p,x,y);go()},
    shot(w=640){paint();const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*S.h/S.w);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return c},stop(){go.stop();S.stop()}};
  let cutLo=0;const p0=S.f;S.f=(n,...v)=>p0(n,...(n==='cut'?[v[0],fall>0?cutLo:v[0],v[2],v[3]]:v));
  S.lost=()=>{go.stop();el.classList.remove('live');el.classList.add('flat')};
  return Promise.all(['aL','aR','aT','bL','bR','bT','m','t','f'].map(n=>S.load(U+n+sfx+'.jpg',{mip:false}))).then(T=>{['aL','aR','aT','bL','bR','bT','Mm','Tt','Ff'].forEach((n,i)=>S.bind(n,i,T[i]));grid=S.grid(GX,GY);grid.put(TX);S.bind('Dd',9,grid);ready=true;S.fit();paint();el.classList.add('live');go();return api})}
