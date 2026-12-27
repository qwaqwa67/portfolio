/* Фотограф, «Свет в ваш день»: солнце над Минском в выбранный день и час светит на мраморную невесту и на луг за ней.
   Высоту солнца и сторону, с которой оно светит, даёт страница. Кадр собирается из основ (fotograf_up.py): 70 сторон света сложены в 15 картинок, поэтому солнце может стоять где угодно. */
import{stage,ease,clamp,mix,seg,io,loop,drag,calm,spring}from'./gl.js';
const R=Math.PI/180,CH=[0,1,2];
/* цвет солнца сквозь воздух и небо вокруг */
const air=e=>{const m=1/(Math.sin(Math.max(e,-.2)*R)+.50572*Math.pow(Math.max(e,-.2)+6.07995,-1.6364)),v=seg(e,-1.1,1.4);return[.062,.108,.205].map(k=>Math.exp(-m*k)*v)};
const FR=`uniform sampler2D Nm,N1,N2,N3,N4,N5,Na,Am,A1,A2,Aa,Bm,B1,B2,Ba;uniform vec3 n0,nc[15],s0,sc[15],a0,ac[6],b0,bc[6],zen,hor,glo,halo;uniform vec4 par,mx;uniform vec4 sp;uniform float ex,xf,asp,wb,fl,tm;
/* размытый фон меньше кадра: увеличивается по гладкой кривой, без квадратов */
vec4 cub(sampler2D t,vec2 u){vec2 s=vec2(textureSize(t,0)),x=u*s-.5,f=fract(x);x-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=(x-.5+w1/g0)/s,h1=(x+1.5+w3/g1)/s;
  return(texture(t,h0)*g0.x+texture(t,vec2(h1.x,h0.y))*g1.x)*g0.y+(texture(t,vec2(h0.x,h1.y))*g0.x+texture(t,h1)*g1.x)*g1.y;}
vec3 mean(sampler2D t,vec2 u,float m){return pow(texture(t,u).rgb,vec3(2.4))*m;}
vec3 back(sampler2D m,sampler2D x,sampler2D y,vec2 u,float k,vec3 c0,vec3 c[6]){vec3 p=cub(x,u).rgb,q=cub(y,u).rgb;return pow(cub(m,u).rgb,vec3(2.4))*k*max(c0+c[0]*p.x+c[1]*p.y+c[2]*p.z+c[3]*q.x+c[4]*q.y+c[5]*q.z,0.);}
void main(){vec2 u=q;/* окно шире кадра 4:5 — срезается низ, уже — бока */
  float A=.8;vec2 f=asp>A?vec2(u.x,1.-(1.-u.y)*A/asp):vec2((u.x-.42)*asp/A+.42,u.y);f=(f-vec2(.5,.98))*.955+vec2(.5,.98);float dz=texture(Na,clamp(f,0.,1.)).g;vec2 k=f-par.xy*(dz-.45);
  float in_=step(0.,k.x)*step(k.x,1.)*step(k.y,1.);vec3 na=texture(Na,k).rgb;float a=smoothstep(.02,.98,na.r)*in_;
  vec3 p1=texture(N1,k).rgb,p2=texture(N2,k).rgb,p3=texture(N3,k).rgb,p4=texture(N4,k).rgb,p5=texture(N5,k).rgb;
  vec3 c=n0+nc[0]*p1.x+nc[1]*p1.y+nc[2]*p1.z+nc[3]*p2.x+nc[4]*p2.y+nc[5]*p2.z+nc[6]*p3.x+nc[7]*p3.y+nc[8]*p3.z+nc[9]*p4.x+nc[10]*p4.y+nc[11]*p4.z+nc[12]*p5.x+nc[13]*p5.y+nc[14]*p5.z,
    z=s0+sc[0]*p1.x+sc[1]*p1.y+sc[2]*p1.z+sc[3]*p2.x+sc[4]*p2.y+sc[5]*p2.z+sc[6]*p3.x+sc[7]*p3.y+sc[8]*p3.z+sc[9]*p4.x+sc[10]*p4.y+sc[11]*p4.z+sc[12]*p5.x+sc[13]*p5.y+sc[14]*p5.z;
  vec3 fig=mean(Nm,k,mx.x)*(max(c,0.)+max(z,0.))*in_;
  vec2 b=(f-.5)*vec2(.8,1.)*.93+.5+par.zw;
  float al=cub(Aa,b).r;vec3 bk=back(Am,A1,A2,b,mx.y,a0,ac);
  if(xf>0.){al=mix(al,cub(Ba,b).r,xf);bk=mix(bk,back(Bm,B1,B2,b,mx.z,b0,bc),xf);}
  /* небо за деревьями: к земле светлее, вокруг солнца теплее */
  float e=(f.y-.5)*15.4+1.;vec3 sk=mix(hor,zen,smoothstep(-1.,26.,e));vec2 d=(f-sp.xy)*vec2(.8,1.);float r=length(d);sk+=glo*(exp(-r*r*9.)+.55*exp(-r*3.2));float br=mix(.052,.022,smoothstep(0.,2.,fl));sk+=halo*smoothstep(br,br*.82,r)*sp.z;
  vec3 col=bk+(1.-al)*sk;col=fig+(1.-a)*col;
  /* засветка объектива, когда солнце в кадре */
  float oc=(1.-.8*texture(Aa,clamp((sp.xy-.5)*vec2(.8,1.)*.93+.5+par.zw,0.,1.)).r)*(1.-.75*textureLod(Na,clamp(sp.xy,0.,1.),4.).r);col+=halo*(sp.z*oc*(.010*exp(-r*r*7.)+.006*exp(-r*2.4))+sp.w*.0016*exp(-r*1.1));
  col*=ex;vec2 v=q-.5;col*=1.-dot(v,v)*.55;col=film(col);col=mix(col,col*col*(3.-2.*col),.38);float g=h12(gl_FragCoord.xy+fract(tm)*61.)-.5;col+=g*.022*(1.-lum(col)*.7);o=vec4(dith(col),1.);}`;
export function start(el,o){
  const cv=el.querySelector('canvas'),still=calm(),S=stage(cv,FR,{max:o.max||1.5e6});if(!S)throw Error('webgl2');
  const M=o.meta,D=M.dir,W=cv.clientWidth*Math.min(devicePixelRatio||1,2),N=W>700?'n':'nm',g=S.g;
  /* площадь неба на каждое направление */
  const ring=new Map;for(const[e]of D)ring.set(e,(ring.get(e)||0)+1);const E=[...ring.keys()].sort((a,b)=>a-b),band=e=>{const i=E.indexOf(e),a=i?(E[i-1]+e)/2:-90,b=i<E.length-1?(e+E[i+1])/2:90;return 2*Math.PI*(Math.sin(b*R)-Math.sin(a*R))};const OM=D.map(([e])=>band(e)/ring.get(e));
  const st={e:o.e??6,rel:o.rel??166,f:o.f||0},el_=ease(0,5,.01),rl=ease(st.rel,5,.02),ev=ease(1,3,.001),px=spring(0,90,15,1e-4),py=spring(0,90,15,1e-4),cf={v:0,on:false};let cur=null,nxt=null,ready=false,shown=false,tm=0;
  /* сила света с каждой стороны: солнце между соседними съёмками плюс небо и отсвет травы */
  const light=(e,a)=>{const L=new Float32Array(D.length*3),Z=new Float32Array(D.length*3),A=air(e),s=.02+.98*io(seg(e,-7.5,14)),gl=io(seg(e,-6,2))*(1-seg(e,7,28)),low=io(seg(e,16,-1)),bh=io(seg(e,-.5,-5.5)),E0=5.2;
    /* небо: в зените синее, к земле светлее, у солнца на закате тёплое; рассеянный свет впятеро слабее прямого, как в жизни */
    const zen=[mix(.115,.082,low),mix(.180,.112,low),mix(.345,.182,low)].map((v,i)=>mix(v,[.058,.080,.158][i],bh)*s*1.3),hor=[mix(.300,.330,low),mix(.355,.255,low),mix(.420,.225,low)].map((v,i)=>mix(v,[.168,.180,.258][i],bh)*s*1.15),glo=[1.35,.60,.20].map(v=>v*gl*(.25+.75*seg(e,-5,1)));
    const sv=[Math.sin(a*R)*Math.cos(e*R),-Math.cos(a*R)*Math.cos(e*R),Math.sin(e*R)],gr=CH.map(i=>[.085,.105,.045][i]*(E0*A[i]*Math.max(0,sv[2])+hor[i]*2.2)/Math.PI*1.5);
    D.forEach(([q,z],i)=>{const c=[Math.sin(z*R)*Math.cos(q*R),-Math.cos(z*R)*Math.cos(q*R),Math.sin(q*R)],t=Math.max(0,c[0]*sv[0]+c[1]*sv[1]+c[2]*sv[2]),w=Math.pow(t,6);for(const k of CH)L[i*3+k]=(q<0?gr[k]:mix(hor[k],zen[k],Math.sqrt(Math.sin(Math.max(q,0)*R)))+glo[k]*w*.8)*OM[i]/3});
    /* солнце: две соседние высоты, на каждой два соседних азимута */
    const se=Math.max(e,3);let j=1;while(j<E.length-2&&E[j+1]<se)j++;const t=seg(se,E[j],E[j+1]);for(const[y,u]of[[E[j],1-t],[E[j+1],t]]){const n=ring.get(y),b=D.findIndex(x=>x[0]===y),p=((a%360+360)%360)/360*n,i=Math.floor(p),f=io(p-i);for(const[x,v]of[[i%n,1-f],[(i+1)%n,f]])for(const k of CH)Z[(b+x)*3+k]+=E0*A[k]*u*v/3}
    return{L,Z,zen,hor,glo,A,E0}};
  const coef=(m,L)=>{const K=m.k,c=new Float32Array(K*3),z=[0,0,0];for(let k=0;k<K;k++)for(const h of CH){let s=0;for(let i=0;i<D.length;i++)s+=L[i*3+h]*m.v[i*3+h][k];z[h]+=s*m.lo[k];c[k*3+h]=s*m.d[k]}return[z,c]};
  const LV=['l1','l2','l3'],pads=(c,k)=>{if(c.length>=k*3)return c;const r=new Float32Array(k*3);r.set(c);return r};
  const put=(n,t,s)=>[n+'m',n+'1',n+'2',n+'a'].forEach((x,i)=>S.bind(x,s+i,t[i]));
  const lens=new Map,get=i=>{let p=lens.get(i);if(!p){p=Promise.all(['-m','-b1','-b2','-a'].map(x=>S.load(o.url+LV[i]+x+'.jpg',{mip:false})));lens.set(i,p);p.catch(()=>lens.delete(i))}return p};
  const paint=()=>{if(!ready||S.dead||!S.w)return;const e=el_.v,rel=rl.v,{L,Z,zen,hor,glo,A,E0}=light(e,rel);let[z,c]=coef(M[N],L);S.f('n0',...z);S.v('nc',3,pads(c,15));[z,c]=coef(M[N],Z);S.f('s0',...z);S.v('sc',3,pads(c,15));for(let i=0;i<L.length;i++)L[i]+=Z[i];[z,c]=coef(M[LV[cur.i]],L);S.f('a0',...z);S.v('ac',3,pads(c,6));if(nxt){[z,c]=coef(M[LV[nxt.i]],L);S.f('b0',...z);S.v('bc',3,pads(c,6))}
    /* экспозиция по лицу, но вечер остаётся вечером */
    let y=0;for(let i=0;i<D.length;i++)for(const k of CH)y+=L[i*3+k]*M.face[i][k]*[.21,.72,.07][k];ev.to=.215/Math.pow(Math.max(y,1e-5),mix(.90,.96,seg(e,-6,3)))*mix(.55,1,seg(e,-6,2));if(still||!shown){ev.v=ev.to;shown=true}
    const rw=(rel%360+360)%360,h=(rw-180)*R,dx=Math.sin(h)/Math.max(.05,Math.cos(h)),v=Math.cos(h)>.2&&e>-1.5?1:0,sx=.5-dx/(Math.tan(7.7*R)*.8)*.5,sy=.5+(e-1)/15.4;
    S.f('zen',...zen.map(v=>v*1.7));S.f('hor',...hor.map(v=>v*1.9));S.f('glo',...glo);S.f('halo',...A.map(x=>x*E0*9));S.f('sp',clamp(sx,-1.5,2.5),sy,v*seg(Math.abs(dx),.28,.12),seg(Math.cos(h),.3,.95));S.f('par',px.v*.030,py.v*.022,px.v*.035+Math.sin(h)*-.034,py.v*.02);S.f('mx',M[N].mx,M[LV[cur.i]].mx,nxt?M[LV[nxt.i]].mx:1,0);S.f('ex',ev.v);S.f('xf',cf.on?io(cf.v):0);S.f('fl',cf.on?mix(cur.i,nxt.i,cf.v):cur.i);S.f('asp',S.w/S.h);S.f('tm',tm);S.paint()};
  const step=d=>{if(!ready)return false;let m=false;for(const x of[el_,rl,px,py])m=x.step(d)||m;if(cf.on){m=true;cf.v+=d/.45;if(cf.v>=1){cf.on=false;cur=nxt;nxt=null;put('A',cur.t,7)}}tm+=d;paint();return ev.step(still?1:d)||m};
  const go=loop(el,step);S.draw=f=>{if(f)paint();go()};
  const sync=j=>{el_.to=st.e;let t=st.rel-rl.v;t=((t+180)%360+360)%360-180;rl.to=rl.v+t;if(still||j){el_.v=el_.to;rl.v=rl.to}go()};
  /* тянешь кадр вбок — обходишь модель: солнце уходит за спину, вбок или в лицо */
  drag(cv,{start:()=>{el.classList.add('held')},move(dx,dy,e,far){if(far<4)return;st.rel=((st.rel-dx*.42)%360+360)%360;px.to=clamp(px.to+dx*.012,-1,1);el.classList.add('seen');sync();o.on&&o.on(st)},end(){el.classList.remove('held');px.to=0;go()}});
  if(matchMedia('(hover:hover)').matches&&!still)el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||S.dead||el.classList.contains('held'))return;const r=el.getBoundingClientRect();px.to=((e.clientX-r.left)/r.width-.5)*1.4;py.to=((e.clientY-r.top)/r.height-.5)*1.2;go()},{passive:true});
  cv.tabIndex=0;cv.addEventListener('keydown',e=>{const k={ArrowLeft:-10,ArrowRight:10}[e.key];if(!k)return;e.preventDefault();api.set({rel:(st.rel+k+360)%360});o.on&&o.on(st)});
  const api={st,set(v){Object.assign(st,v);sync()},
    async lens(i){st.f=i;if(cf.on){cf.on=false;cur=nxt;nxt=null;put('A',cur.t,7)}if(cur.i===i)return;const t=await get(i);if(st.f!==i||cur.i===i)return;nxt={i,t};put('B',t,11);if(still){cur=nxt;nxt=null;put('A',cur.t,7);paint();return}cf.v=0;cf.on=true;go()},
    shot(w=640){paint();const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*1.25);const a=cv.width/cv.height,x=c.getContext('2d');if(a>.8){const q=cv.height*.8;x.drawImage(cv,(cv.width-q)*.42,0,q,cv.height,0,0,c.width,c.height)}else{const q=cv.width/.8;x.drawImage(cv,0,0,cv.width,q,0,0,c.width,c.height)}return c},stop(){go.stop();S.stop()}};
  {/* подсказка уходит сама, если её прочли */const w=new IntersectionObserver(e=>{if(e[0].isIntersecting){w.disconnect();setTimeout(()=>el.classList.add('seen'),7500)}},{threshold:.6});w.observe(el)}
  S.lost=()=>{go.stop();el.classList.remove('live');el.classList.add('flat')};
  const nk=['m','b1','b2','b3','b4','b5','a'];
  return Promise.all([Promise.all(nk.map(x=>S.load(o.url+N+'-'+x+'.jpg',{mip:x==='a'}))),get(st.f)]).then(([n,t])=>{['Nm','N1','N2','N3','N4','N5','Na'].forEach((x,i)=>S.bind(x,i,n[i]));cur={i:st.f,t};put('A',t,7);const z=S.dot();['Bm','B1','B2','Ba'].forEach((x,i)=>S.bind(x,11+i,z));ready=true;S.fit();sync(true);paint();el.classList.add('live');go();return api})}
