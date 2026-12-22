/* Остров, луг, деревья и кусты. Форма острова задана формулой, поэтому срез котлована можно провести в любом месте */
import{BufferGeometry,Float32BufferAttribute,Vector3,Quaternion,Color}from'three';
import{rng,seg,lerp,io,clamp}from'./util.js';
/* мягкий шум по координатам: пятна на лугу без повторов */
const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export const spots=(x,z)=>{const f=(x,z)=>{const a=Math.floor(x),b=Math.floor(z),u=io(x-a),v=io(z-b);return lerp(lerp(hs(a,b),hs(a+1,b),u),lerp(hs(a,b+1),hs(a+1,b+1),u),v)};return f(x*.31+7,z*.31+3)*.65+f(x*.9+1,z*.9+9)*.35};
export const TEXW=8,TEXH=3.6;/* сколько метров среза на одной картинке */
/* профиль борта: доля от края и глубина */
const PR=[[1,-.09],[1.004,-.32],[.992,-.78],[.962,-1.2],[.9,-1.66],[.79,-2.1],[.62,-2.5],[.38,-2.8],[0,-2.95]];
export const island=({x:a,z:b})=>{const N=4.6,wob=t=>.978+.011*Math.sin(3*t+1)+.008*Math.sin(5*t+2.2)+.004*Math.sin(13*t),dn=t=>1+.17*Math.sin(2*t+.7)+.11*Math.sin(5*t+1.9)+.06*Math.sin(11*t);
  const edge=t=>wob(t)/((Math.abs(Math.cos(t))/a)**N+(Math.abs(Math.sin(t))/b)**N)**(1/N),share=(x,z)=>Math.hypot(x,z)/edge(Math.atan2(z,x));
  const deep=(y,t)=>y>-.78?y:-.78+(y+.78)*dn(t),low=(x,z)=>{const s=share(x,z);let i=1;while(i<PR.length-1&&PR[i+1][0]>s)i++;const p=PR[i],q=PR[i+1]||p;return deep(s>=PR[1][0]?PR[1][1]:lerp(p[1],q[1],clamp((p[0]-s)/(p[0]-q[0]||1))),Math.atan2(z,x))};
  const top=s=>-.09*io(seg(s,.955,1));
  /* край участка по прямой: где кончается дорожка */
  const reach=x=>{let q=0,w=b;for(let i=0;i<18;i++){const m=(q+w)/2;share(x,m)<1?q=m:w=m}return q},side=(z,e)=>{let q=0,w=a;for(let i=0;i<18;i++){const m=(q+w)/2;share(e*m,z)<1?q=m:w=m}return e*q};
  return{edge,share,low,top,reach,side,PR,deep}};
export const GREEN=['#97b062','#7f9b52','#bcb973'];
const g0=new Color(GREEN[0]),g1=new Color(GREEN[1]),g2=new Color(GREEN[2]);
/* цвет луга в точке: у дома ровный, к краю пятнами. s — доля от края */
export const turfAt=(x,z,s,o)=>{const n=spots(x,z),w=io(seg(s,.45,.95));return o.copy(g0).lerp(g1,clamp(n*1.25-.2+w*.25)*(.45+.55*w)).lerp(g2,io(seg(n,.6,.86))*(.25+.6*w))};
const geo=(v,u,c,i)=>{const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(v,3));if(u)g.setAttribute('uv',new Float32BufferAttribute(u,2));if(c)g.setAttribute('color',new Float32BufferAttribute(c,3));if(i)g.setIndex(i);g.computeVertexNormals();return g};
/* верх с вырезом под котлован и борт. px, pz — половины котлована */
export const ground=(I,px,pz)=>{const A=[];for(let i=0;i<108;i++)A.push(i/108*Math.PI*2);const k=Math.atan2(pz,px);A.push(k,Math.PI-k,Math.PI+k,Math.PI*2-k);A.sort((a,b)=>a-b);const n=A.length,C=new Color,RS=[0,.12,.28,.46,.64,.8,.91,.96,1];
  const v=[],u=[],c=[],ix=[];for(let i=0;i<=n;i++){const t=A[i%n],x=Math.cos(t),z=Math.sin(t),r0=Math.min(px/Math.abs(x||1e-9),pz/Math.abs(z||1e-9)),r1=I.edge(t);for(const q of RS){const r=lerp(r0,r1,q),X=x*r,Z=z*r,s=r/r1;v.push(X,I.top(s),Z);u.push(X/3,Z/3);turfAt(X,Z,s,C);c.push(C.r,C.g,C.b)}}
  const m=RS.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;ix.push(a,b,a+1,a+1,b,b+1)}
  const sv=[],su=[],si=[],P=I.PR,h=P.length;let d=0,per=0;const pt=t=>[Math.cos(t)*I.edge(t),Math.sin(t)*I.edge(t)];for(let i=0;i<n;i++){const p=pt(A[i]),q=pt(A[(i+1)%n]);per+=Math.hypot(p[0]-q[0],p[1]-q[1])}const rep=Math.round(per/TEXW)/per;
  for(let i=0;i<=n;i++){const t=A[i%n],r=I.edge(t);P.forEach(([s,y])=>{const Y=I.deep(y,t);sv.push(Math.cos(t)*r*s,Y,Math.sin(t)*r*s);su.push(d*rep,1+Y/TEXH)});const p=pt(t),q=pt(A[(i+1)%n]);d+=Math.hypot(p[0]-q[0],p[1]-q[1])}
  for(let i=0;i<n;i++)for(let j=0;j<h-1;j++){const a=i*h+j,b=a+h;si.push(a,b,a+1,a+1,b,b+1)}
  /* стенки котлована */
  const W=.62,wv=[],wu=[];for(const[x0,z0,x1,z1]of[[-px,-pz,px,-pz],[px,-pz,px,pz],[px,pz,-px,pz],[-px,pz,-px,-pz]]){const l=Math.hypot(x1-x0,z1-z0)/TEXW,q=(x,y,z,u)=>{wv.push(x,y,z);wu.push(u,1+y/TEXH)};q(x0,0,z0,0);q(x0,-W,z0,0);q(x1,-W,z1,l);q(x0,0,z0,0);q(x1,-W,z1,l);q(x1,0,z1,l)}
  /* крышка котлована: тот же луг сеткой */
  const lv=[],lu=[],lc=[],li=[],a=12,b=9;for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const x=lerp(-px,px,i/a),z=lerp(-pz,pz,j/b);lv.push(x,0,z);lu.push(x/3,z/3);turfAt(x,z,I.share(x,z),C);lc.push(C.r,C.g,C.b);if(i<a&&j<b){const k=i*(b+1)+j;li.push(k,k+1,k+b+1,k+1,k+b+2,k+b+1)}}
  return{top:geo(v,u,c,ix),skin:geo(sv,su,null,si),pit:geo(wv,wu),lid:geo(lv,lu,lc,li)}};
/* поверхность среза: идёт за плоскостью z, у котлована повторяет его дно */
export const slice=(I,px)=>{const K=[18,14,18],n=K.reduce((a,b)=>a+b+1,0),v=new Float32Array(n*6),u=new Float32Array(n*4),ix=[];let o=0;for(const k of K){for(let i=0;i<k;i++){const a=(o+i)*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}o+=k+1}
  const g=new BufferGeometry;g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('uv',new Float32BufferAttribute(u,2));g.setAttribute('normal',new Float32BufferAttribute(new Float32Array(n*6).map((_,i)=>i%3===2?1:0),3));g.setIndex(ix);const p=g.attributes.position,t=g.attributes.uv;
  return{g,set(z,floor){const l=I.side(z,-1),r=I.side(z,1),X=[l,Math.max(-px,l),Math.min(px,r),r];let i=0;K.forEach((k,j)=>{for(let q=0;q<=k;q++,i++){const x=lerp(X[j],X[j+1],q/k),e=q===0&&j===0||q===k&&j===2,y=j===1?floor:I.top(I.share(x,z)),b=Math.min(y,e?-.32:I.low(x,z));p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,x,b,z);t.setXY(i*2,x/TEXW,1+y/TEXH);t.setXY(i*2+1,x/TEXW,1+b/TEXH)}});p.needsUpdate=t.needsUpdate=true}}};
/* пучок травы: тонкие травинки, у корня темнее */
export const tuft=()=>{const v=[],n=[],c=[];for(let i=0;i<6;i++){const a=i*1.047+.3*(i%3),x=Math.cos(a),z=Math.sin(a),r=.16+.1*(i%2),l=.42+.2*(i%3),h=1-.13*(i%4),w=.075;v.push(x*r-z*w,0,z*r+x*w,x*r+z*w,0,z*r-x*w,x*(r+l),h,z*(r+l));for(let j=0;j<3;j++){const e=j===2?.75:.15;n.push(x*e,1,z*e);const k=j===2?1.14:.84;c.push(k,k,k*.96)}}
  const g=geo(v,null,c);g.setAttribute('normal',new Float32BufferAttribute(n,3));return g};
export const flower=()=>{const v=[],n=[];for(let i=0;i<5;i++){const a=i*1.2566,b=a+1.2566,q=(t,r)=>[Math.cos(t)*r,.12*r,Math.sin(t)*r];v.push(0,0,0,...q(b,.5),...q(a,.5));for(let j=0;j<3;j++)n.push(0,1,0)}const g=geo(v);g.setAttribute('normal',new Float32BufferAttribute(n,3));return g};
/* лист: один на все деревья, со сгибом посередине */
export const leaf=()=>{const g=geo([0,-.5,0,.27,0,-.07,0,.5,0,0,-.5,0,0,.5,0,-.27,0,-.07]);g.setAttribute('normal',new Float32BufferAttribute([.25,0,.97,.25,0,.97,.25,0,.97,-.25,0,.97,-.25,0,.97,-.25,0,.97],3));return g};
/* шестигранная ветка высотой 1, сужается кверху */
export const stick=()=>{const v=[],u=[],n=7;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,q=(t,r,y,k)=>{v.push(Math.cos(t)*r,y,Math.sin(t)*r);u.push(k/n,y+.5)};q(a,.5,-.5,i);q(b,.29,.5,i+1);q(b,.5,-.5,i+1);q(a,.5,-.5,i);q(a,.29,.5,i);q(b,.29,.5,i+1)}
  const g=geo(v,u),m=[];for(let i=0;i<v.length;i+=3){const l=Math.hypot(v[i],v[i+2])||1;m.push(v[i]/l,.1,v[i+2]/l)}g.setAttribute('normal',new Float32BufferAttribute(m,3));return g};

const Z=new Vector3(0,0,1),Y=new Vector3(0,1,0),d=new Vector3,q1=new Quaternion;
const face=(x,y,z,roll)=>{d.set(x,y,z).normalize();const q=new Quaternion().setFromUnitVectors(Z,d);return q.multiply(q1.setFromAxisAngle(Z,roll))};
/* растения складываются в общие списки: стволы, листья берёз, хвоя, листья кустов, тёмная середина */
export const plants=()=>{const R=rng(20260922),W={trunk:[],birch:[],pine:[],bush:[],core:[],shade:[]},J=k=>(R()-.5)*k;
  const rod=(a,b,w,c,t0,t1)=>{d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=d.length();W.trunk.push({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,sx:w,sy:l,sz:w,q:new Quaternion().setFromUnitVectors(Y,d.normalize()),c,v:.95+R()*.1,t0,t1,g:1})};
  /* облачко листьев: точки по эллипсоиду, лист смотрит наружу */
  const puff=(to,x,y,z,rx,ry,rz,n,l,wd,C,t,up=0)=>{for(let i=0;i<n;i++){const h=1-2*(i+.5)/n,a=i*2.39996+J(.6),r=Math.sqrt(1-h*h),k=.8+R()*.3,X=Math.cos(a)*r,Zz=Math.sin(a)*r;if(h<-.72&&up)continue;const s=l*(.78+R()*.5);
      to.push({x:x+X*rx*k,y:y+h*ry*k,z:z+Zz*rz*k,sx:s*wd,sy:s,sz:s,q:face(X/rx+J(1.1),h/ry+up+J(1.1),Zz/rz+J(1.1),J(6.3)),c:C[R()*C.length|0],v:(.9+.16*(h*.5+.5))*(.95+R()*.1),r:R(),n:h,t0:t+R()*.012,t1:t+.03+R()*.012,g:1})}};
  const pick=(...c)=>c;
  return{W,birch(x,z,h,t){const lx=J(.05)*h,top=[x+lx,h*.96,z+J(.04)*h],w=h*.034;rod([x,-.05,z],[x+lx*.4,h*.5,z],w,'#f4f1ea',t,t+.02);rod([x+lx*.4,h*.49,z],top,w*.6,'#f4f1ea',t+.004,t+.024);W.shade.push({x,z,r:h*.3,t});
      for(let i=0;i<19;i++){const f=i/18,a=i*2.4+J(.5),y=h*lerp(.36,.95,f),r=h*.215*Math.sin(Math.PI*(.16+.78*(1-f)))*(.75+R()*.35),X=x+lx*(.4+.6*f)+Math.cos(a)*r,Q=z+Math.sin(a)*r,e=h*(.085+.035*(1-f));
        if(i<15)rod([x+lx*(.2+.6*f),y-h*.1,z],[X,y,Q],w*.3,'#d9d3c8',t+.006+f*.008,t+.026+f*.008);puff(W.birch,X,y-e*.35,Q,e,e*1.25,e,34,h*.05,1,pick('#9dbb55','#86a845','#b3c868'),t+.01+f*.018)}},
    pine(x,z,h,t){const w=h*.042;rod([x,-.05,z],[x+.06*h*.5,h*.55,z],w,'#8f5f40',t,t+.02);rod([x+.03*h,h*.54,z],[x+.02*h,h*.93,z],w*.62,'#c27a48',t+.004,t+.024);W.shade.push({x,z,r:h*.27,t});
      for(const[i,[a,y,r,s]]of[[.4,.52,.17,.125],[2.5,.58,.16,.12],[4.6,.64,.15,.12],[1.2,.73,.12,.12],[3.5,.77,.11,.115],[0,.9,0,.12]].entries()){const X=x+.03*h+Math.cos(a)*r*h,Q=z+Math.sin(a)*r*h,e=s*h,T=t+.01+i*.004;if(r)rod([x+.03*h,h*(y-.07),z],[X,h*y-e*.15,Q],w*.34,'#a86a42',T-.004,T+.016);
        W.core.push({x:X,y:h*y,z:Q,sx:e*.9,sy:e*.4,sz:e*.9,c:'#446647',t0:T,t1:T+.03,g:1});puff(W.pine,X,h*y,Q,e*1.1,e*.58,e*1.1,210,h*.045,.7,pick('#55794f','#64895a','#476a47'),T,.55)}},
    bush(x,z,s,t,k=0){const C=k?pick('#8fb06a','#a3bf78','#7c9f5c'):pick('#6f9350','#83a65c','#5f8547');W.shade.push({x,z,r:s*1.25,t});
      for(let i=0;i<3;i++){const X=x+(i-1)*s*.6+J(.1),Q=z+(i%2?.24:-.06)*s+J(.1),e=s*(i===1?.62:.52),T=t+i*.003;W.core.push({x:X,y:e*.66,z:Q,sx:e*.84,sy:e*.74,sz:e*.84,c:k?'#7a9a58':'#5f8246',t0:T,t1:T+.022,g:1});puff(W.bush,X,e*.72,Q,e*1,e*.92,e*1,120,s*.17,1,C,T-.004,.12)}}}};
