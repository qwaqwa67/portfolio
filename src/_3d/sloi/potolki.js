/* Потолки: комната вокруг человека. Осматриваться пальцем, включать лампы нажатием; каждая лампа снята отдельно,
   поэтому свет, тени и отражение в полотне настоящие при любом наборе ламп, цвете света и времени суток. */
import{stage,loop,drag,spring,ease,kelvin,calm,clamp,mix,seg,io}from'./gl.js';
const R=Math.PI/180,W=5.8,D=4.8,H=2.75,CAM=[4.15,.95,1.42],YAW=38*R,LON=[-102*R,102*R],LAT=[-43*R,79*R];
export const LAMPS=[...[1,4.2].flatMap(y=>[.85,2.2,3.55,4.95].map(x=>[x,y,H]))];
const PT=[...LAMPS,[2.78,2.45,2.12],null,[4.18,D-.42,1.5]];/* люстра и торшер тоже нажимаются */
const lam=p=>{const d=[p[0]-CAM[0],p[1]-CAM[1],p[2]-CAM[2]],f=-Math.sin(YAW)*d[0]+Math.cos(YAW)*d[1],r=Math.cos(YAW)*d[0]+Math.sin(YAW)*d[1];return[Math.atan2(r,f),Math.atan2(d[2],Math.hypot(r,f))]};
const FRAG=`uniform sampler2D A0,R0,S0,T0,U0,D0,A1,R1,S1,T1,U1,D1;uniform vec4 cam;uniform vec2 tn,sw;uniform vec3 col[12];uniform vec3 day;uniform float ex,tm;uniform vec2 zv;uniform float pk,zs;
const vec4 LL=vec4(${LON[0]},${LON[1]},${LAT[0]},${LAT[1]});
/* звёзды считаются по самому потолку, а не лежат в картинке: при любом повороте и на любом экране это точка света, а не пятно */
vec3 stars(vec2 P,mat2 J){vec2 q=P/.165,b=floor(q);vec3 s=vec3(0.);
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c=b+vec2(i,j);float h=h12(c+3.7);if(h>.52)continue;float a=h12(c+19.),m=h12(c+41.);vec2 z=(c+.12+.76*vec2(h12(c+7.),h12(c+13.)))*.165,d=J*(P-z)/pk;
    float g=a*a*a*a,r=.52+.55*g,e=dot(d,d),tk=.72+.28*sin(tm*(.5+2.2*m)+6.28*h12(c+7.));s+=mix(vec3(.78,.90,1.25),vec3(1.2,1.02,.80),m*m)*tk*((.35+2.6*g)*exp(-e/(r*r))+(.03+.30*g)/(1.+e*.55)*smoothstep(90.,20.,e));}
  return s;}
vec3 lit(sampler2D A,sampler2D R,sampler2D S,sampler2D T,sampler2D U,sampler2D D,vec2 u,float b,vec3 st){
  vec3 a=pow(textureLod(A,u,b).rgb,vec3(2.4))*6.,r=textureLod(R,u,b).rgb,s=textureLod(S,u,b).rgb,t=textureLod(T,u,b).rgb,v=textureLod(U,u,b).rgb;r*=r;s*=s;t*=t;v*=v;
  return a*(r.x*col[0]+r.y*col[1]+r.z*col[2]+s.x*col[3]+s.y*col[4]+s.z*col[5]+t.x*col[6]+t.y*col[7]+t.z*col[8]+v.x*col[9]+v.y*col[10])+pow(textureLod(D,u,b).rgb,vec3(2.4))*4.*day+st*v.z;}
void main(){vec2 p=(q*2.-1.)*tn;float cs=cos(cam.y),sn=sin(cam.y);vec3 d=vec3(p.x,p.y*cs+sn,cs-p.y*sn);float lo=atan(d.x,d.z)+cam.x,la=atan(d.y,length(d.xz));
  vec2 u=(vec2(lo,la)-LL.xz)/(LL.yw-LL.xz);float px=fwidth(u.x)*float(textureSize(A0,0).x),b=max(0.,log2(max(px,1e-4)));
  vec3 w=vec3(sin(lo)*cos(la),cos(lo)*cos(la),sin(la));float k=(${(H-CAM[2]).toFixed(3)})/max(w.z,.02);vec2 P=vec2(${CAM[0].toFixed(3)}+k*(w.x*${Math.cos(YAW).toFixed(5)}-w.y*${Math.sin(YAW).toFixed(5)}),${CAM[1].toFixed(3)}+k*(w.x*${Math.sin(YAW).toFixed(5)}+w.y*${Math.cos(YAW).toFixed(5)}));
  mat2 J=inverse(mat2(dFdx(P),dFdy(P))+mat2(1e-6));vec3 st=vec3(0.);if(zv.x+zv.y>0.&&w.z>.05)st=stars(P,J)*zs;
  vec3 c;float wv=0.;
  if(sw.x<=0.)c=lit(A0,R0,S0,T0,U0,D0,u,b,st*zv.x);else{
    /* новое полотно натягивается от окна: край идёт по потолку, комната перекрашивается вслед */
    float X=P.x;
    float e=mix(-.9,${(W+.9).toFixed(2)},sw.x),m=w.z>.02&&X>-.05&&X<${(W+.05).toFixed(2)}?smoothstep(e+.35,e-.35,X):smoothstep(.15,.85,sw.x);
    c=lit(A0,R0,S0,T0,U0,D0,u,b,st*zv.x);vec3 n=lit(A1,R1,S1,T1,U1,D1,u,b,st*zv.y);wv=w.z>.02?exp(-pow((X-e)/.16,2.)):0.;c=mix(c,n,m)*(1.+wv*.5*sw.y);}
  vec3 g=vec3(0.);for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)-.5;g+=lit(A0,R0,S0,T0,U0,D0,u+k*vec2(.013,.021),max(b,4.6),vec3(0.));}
  c+=g*.25*.03;c*=ex;vec2 v=q-.5;c*=1.-dot(v,v)*.42;c=film(c);c=mix(c,c*c*(3.-2.*c),.32);o=vec4(dith(c),1.);}`;
export function start(el,o){
  const cv=el.querySelector('canvas'),box=el.querySelector('.lp'),still=calm(),S=stage(cv,FRAG,{max:o.max||1.7e6});if(!S)throw Error('webgl2');box.textContent='';
  const mob=Math.min(innerWidth,innerHeight)<700&&matchMedia('(pointer:coarse)').matches,tag=mob?'m':'',M=o.meta;
  const st={fin:o.fin||'gl',on:Array.from({length:8},()=>true),lu:true,ko:true,to:true,K:o.K||3600,ck:null,t:0};
  const w=Array.from({length:12},()=>ease(0,9,.004)),dayV=ease(1,2.2,.002),kv=ease(st.K,5,4),ev=ease(1,2.4,.002),yaw=spring(-4*R,60,17,1e-4),pit=spring(14*R,60,17,1e-4),sweep={v:0,on:false};
  const sets=new Map,black=S.dot();let cur=null,next=null,ready=false,tm=0,hov=[0,0],hx=ease(0,3,1e-4),hy=ease(0,3,1e-4),fr=0;
  /* полотно: 6 картинок; в памяти не больше двух полотен */
  const get=f=>{let s=sets.get(f);if(!s){s=Promise.all(['a','r1','r2','r3','r4','d'].map(n=>S.load(o.url+f+tag+'-'+n+'.jpg')));sets.set(f,s);s.catch(()=>sets.delete(f))}return s};
  const put=(t,n)=>['A','R','S','T','U','D'].forEach((k,i)=>S.bind(k+n,i+n*6,t[i]));
  const keep=()=>{for(const[f,s]of[...sets])if(f!==st.fin&&s!==cur.p&&sets.size>2){sets.delete(f);s.then(t=>t.forEach(S.drop)).catch(()=>{})}};
  const TY=()=>{const a=S.w/S.h,v=(a>1.2?31:34)*R;/* те же углы, что у картинок p-* и pm-* */return[Math.tan(v)*a,Math.tan(v)]};
  const lim=()=>{const[tx,ty]=TY(),hf=Math.atan(tx),vf=Math.atan(ty);return{y:Math.max(.02,LON[1]-hf-6*R),p0:LAT[0]+vf+1*R,p1:LAT[1]-vf-13*R}};
  const paint=()=>{if(!cur||S.dead||!S.w)return;const[tx,ty]=TY(),l=lim(),Y=clamp(yaw.v+hx.v,-l.y,l.y),Pp=clamp(pit.v+hy.v+scr,l.p0,l.p1);
    const base=kelvin(kv.v),c=new Float32Array(36);let e=0;const m=M[st.fin].m;
    for(let i=0;i<12;i++){const k=i===9&&st.ck?st.ck:i===11?[.86,.98,1.25]:base,a=w[i].v;for(let j=0;j<3;j++)c[i*3+j]=k[j]*a;if(i<11)e+=a*m[i]}
    /* день → закат → ночь */
    const t=dayV.v,dc=t>.45?[1,1,1].map((v,i)=>mix([.34,.2,.13][i],v,io((t-.45)/.55))):[.34,.2,.13].map((v,i)=>mix([.012,.02,.045][i],v,io(t/.45)));e+=(dc[0]*.3+dc[1]*.6+dc[2]*.1)*M[st.fin].d;
    ev.to=.4/Math.pow(Math.max(e,.012),.62);
    S.v('col',3,c);S.f('day',...dc);S.f('ex',ev.v);S.f('cam',Y,Pp,0,0);S.f('tn',tx,ty);S.f('sw',sweep.on?Math.max(sweep.v,1e-4):0,Math.sin(Math.PI*sweep.v));S.f('tm',tm);S.f('pk',Math.max(.8,S.k*.62));S.f('zs',.9/Math.max(ev.v,.35));S.f('zv',+(cur.f==='star'),+(!!next&&next.f==='star'));S.paint();
    /* кнопки ламп едут вместе с комнатой */
    for(const b of B){if(!b.p){continue}const[lo,la]=b.p,dx=Math.sin(lo-Y)*Math.cos(la),dz=Math.cos(lo-Y)*Math.cos(la),dy=Math.sin(la),cs=Math.cos(Pp),sn=Math.sin(Pp),z=dz*cs+dy*sn,y=dy*cs-dz*sn,X=(dx/z/tx*.5+.5)*S.w,Q=(.5-y/z/ty*.5)*S.h,v=z>.15&&X>-20&&X<S.w+20&&Q>-10&&Q<S.h+10;
      if(v!==b.v){b.v=v;b.e.style.visibility=v?'':'hidden'}if(v)b.e.style.transform=`translate(${X.toFixed(1)}px,${Q.toFixed(1)}px)`}};
  const step=d=>{if(!cur)return false;tm+=d;let m=false;for(const x of[...w,dayV,kv,yaw,pit,hx,hy])m=x.step(d)||m;
    if(sweep.on){sweep.v=Math.min(1,sweep.v+d/1.25);m=true;if(sweep.v>=1){sweep.on=false;sweep.v=0;cur=next;next=null;put(cur,0);keep()}}
    paint();m=ev.step(still?1:d)||m;return m||(st.fin==='star'&&!still)};
  const go=loop(el,step);S.draw=f=>{if(f)paint();go()};
  /* нажимаемые лампы */
  const NM=i=>i<8?'Светильник '+(i+1):i===8?'Люстра':'Торшер',B=PT.map((p,i)=>{if(!p)return{};const e=document.createElement('button');e.type='button';e.className='lb'+(i===8?' lu':i===10?' to':'');e.setAttribute('aria-label',NM(i));e.innerHTML='<i></i>';box.append(e);e.addEventListener('click',()=>{hit=true;api.tap(i)});return{e,p:lam(p),v:true}});
  let hit=false;
  const sync=(ord=0)=>{const T=[...st.on.map(Number),+st.lu,+st.ko,+st.to,1];T.forEach((v,i)=>{if(ord&&i<11&&v!==w[i].to)setTimeout(()=>{w[i].to=v;go()},ord*(i<8?i*.8:7+i-8)*90);else w[i].to=v;if(still)w[i].v=v});B.forEach((b,i)=>b.e&&b.e.setAttribute('aria-pressed',!!T[i]));if(still)dayV.v=dayV.to;go();o.on&&o.on(st)};
  /* осмотреться: вбок пальцем (вверх-вниз палец листает страницу), мышью в любую сторону */
  let vx=0,vy=0,lt=0,scr=0;const k=()=>2*Math.atan(TY()[0])/S.w;
  drag(cv,{start:()=>{vx=vy=0;el.classList.add('held')},move(dx,dy,e,far){if(far<4)return;const l=lim(),q=e.pointerType==='mouse'?1:0,n=e.timeStamp,dt=Math.max(8,n-lt);lt=n;vx=mix(vx,dx/dt,.5);vy=q?mix(vy,dy/dt,.5):0;yaw.to=clamp(yaw.to-dx*k(),-l.y,l.y);if(q)pit.to=clamp(pit.to+dy*k(),l.p0,l.p1);yaw.v=mix(yaw.v,yaw.to,.6);pit.v=mix(pit.v,pit.to,.6);el.classList.add('seen');go()},
    end(){el.classList.remove('held');const l=lim();if(performance.now()-lt<80){yaw.to=clamp(yaw.to-vx*k()*190,-l.y,l.y);pit.to=clamp(pit.to+vy*k()*140,l.p0,l.p1)}go()}});
  if(matchMedia('(hover:hover)').matches&&!still)el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||S.dead)return;const r=el.getBoundingClientRect();hx.to=((e.clientX-r.left)/r.width-.5)*5*R;hy.to=(.5-(e.clientY-r.top)/r.height)*3*R;go()},{passive:true});
  cv.tabIndex=0;cv.addEventListener('keydown',e=>{const l=lim(),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();yaw.to=clamp(yaw.to+d[0]*10*R,-l.y,l.y);pit.to=clamp(pit.to+d[1]*7*R,l.p0,l.p1);go()});
  /* листаешь страницу — взгляд поднимается к потолку */
  const onS=()=>{if(S.dead){removeEventListener('scroll',onS);return}const r=el.getBoundingClientRect(),n=clamp(-r.top/r.height)*13*R;if(!still&&Math.abs(n-scr)>1e-4&&r.bottom>0){scr=n;go()}};addEventListener('scroll',onS,{passive:true});
  const api={st,
    tap(i){if(i<8)st.on[i]=!st.on[i];else if(i===8)st.lu=!st.lu;else st.to=!st.to;el.classList.add('tapped');sync()},
    set(k,v){if(k==='spots')st.on.fill(v);else if(k==='K'){st.K=v;kv.to=v;if(still)kv.v=v}else if(k==='t'){dayV.to=v;if(still)dayV.v=v;st.t=v;go();return}else if(k==='ck'){st.ck=v;if(v)st.ko=true}else st[k]=v;sync(k==='spots'?1:0)},
    async fin(f){if(f===st.fin&&!next)return;const p=get(f);el.classList.add('wait');try{const t=await p;if(api.want!==f)return;el.classList.remove('wait');if(sweep.on){cur=next;put(cur,0)}st.fin=f;if(still){cur=t;cur.p=p;cur.f=f;put(cur,0);keep()}else{next=t;next.p=p;next.f=f;put(next,1);sweep.v=0;sweep.on=true}sync()}catch(e){el.classList.remove('wait')}},
    look(y,p){yaw.to=y*R;pit.to=p*R;go()},stop(){go.stop();S.stop();removeEventListener('scroll',onS)}};
  api.want=st.fin;const fin=api.fin;api.fin=f=>{api.want=f;return fin(f)};
  S.lost=()=>{go.stop();el.classList.remove('live');el.classList.add('flat')};
  return get(st.fin).then(t=>{cur=t;cur.p=sets.get(st.fin);cur.f=st.fin;put(cur,0);for(let i=6;i<12;i++)S.bind(['A1','R1','S1','T1','U1','D1'][i-6],i,black);S.fit();
    /* день, лампы выключены — и вечер опускается, лампы загораются по одной */
    if(o.now||still){dayV.v=dayV.to=o.day??0;sync();w.forEach(x=>x.v=x.to);paint();ev.v=ev.to}
    else{dayV.v=1;paint();ev.v=ev.to;setTimeout(()=>{dayV.to=0;setTimeout(()=>sync(1),650);go()},250)}
    paint();el.classList.add('live');go();return api})}
