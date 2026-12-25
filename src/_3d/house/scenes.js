/* Сцены прокрутки главной для kadry.cjs: SC.имя(t 0…1, ширина, высота) → кадр. В сайт не попадает.
   Дом занимает не больше 88 % ширины: на вытянутых телефонах края кадра срезаются. На телефоне низ кадра свободен под подписи, на компьютере — левая часть */
(()=>{const{curve,clamp,lerp,io,seg,eye,HERO,D2R}=F.U,SC=window.SC={},tall=(w,h)=>w<h;
const keys=K=>{const c=K[0].slice(1).map((_,i)=>curve(K.map(k=>[k[0],k[i+1]])));return t=>c.map(f=>f(t))};
const boxP=(x0,x1,y0,y1,z0,z1)=>{const o=[];for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1])o.push([x,y,z]);return o};
/* камера вокруг дома: азимут, высота, дом целиком в доле кадра fw × fh, cx и cy сдвигают его от середины */
const orbit=(w,h,{az,el,pts,c=[0,3,0],fw=.9,fh=.6,hf,cy=0,cx=0,k=1})=>{const T=tall(w,h),ta=Math.tan((hf||(T?22:36))*D2R/2),tv=ta*h/w,d=F.U.away(pts,c,az,el,ta*fw,tv*fh)*k,a=az*D2R,e=el*D2R;return{pos:[c[0]+Math.sin(a)*Math.cos(e)*d,Math.max(.8,c[1]+Math.sin(e)*d),c[2]+Math.cos(a)*Math.cos(e)*d],tgt:c,fov:2*Math.atan(tv)/D2R,oy:cy,ox:cx}};
/* SC.mid — дом посередине: неподвижные картинки для показа без прокрутки */const mid=(a,b)=>SC.mid?b:a;
const DARK=T=>T||SC.mid?'#3d464d,#12161a,.5,.4':'#3d464d,#12161a,.68,.45',LIGHT=T=>T||SC.mid?'#f7f8f8,#dfe3e4,.5,.42':'#f7f8f8,#dfe3e4,.68,.5';
/* 1. вход: с участка через панорамное окно в гостиную. Угол обзора задан по ширине кадра */
SC.vhod=(t,w,h)=>{const T=tall(w,h),E=eye(F.P,w,h,T?{az:44,y:2.4,hf:24,fill:.78,cx:.5,by:.64}:{az:27,y:2,hf:40,fill:.58,cx:.665,by:.8});
 const hf0=2*Math.atan(Math.tan(E.fov*D2R/2)*w/h)/D2R,[x0,y0,z0]=E.pos;
 const K=keys([[0,x0,y0,z0,0,y0,0,hf0],[.3,lerp(x0,3.4,.52),2.2,lerp(z0,4.4,.6),1.6,2.3,0,hf0+4],[.54,4.7,2,13,3.6,2.2,0,T?36:46],[.7,4.3,1.9,6.6,3.9,2.15,-4,T?46:60],[.8,4.15,1.85,4,3.9,2.1,-4,T?52:68],[.9,3.6,1.8,2.9,4.4,2.05,-4,T?58:74],[1,2.5,1.8,2.6,6,1.95,-2.2,T?62:78]]);
 const[x,y,z,a,b,c,hf]=K(t),fov=2*Math.atan(Math.tan(hf*D2R/2)*h/w)/D2R,k=1-io(seg(t,0,.5)),s={pos:[x,y,z],tgt:[a,b,c],fov,ox:E.ox/w*k,oy:E.oy/h*k,sun:HERO,aut:.3};
 if(z<4.6)return F.shot({...s,inn:true});const m=io(seg(-z,-15,-10));return m>=1?F.shot({...s,see:true}):m>0?F.shot(s,{...s,see:true},m):F.shot(s)};
/* 2. слои: крыша, фасад, стены снимаются по очереди, внизу остаётся плита */
SC.sloi=(t,w,h)=>{const T=tall(w,h),a=io(seg(t,.04,.4)),b=io(seg(t,.3,.72)),c=io(seg(t,.62,.94)),o=F.U.lifts(F.P,1);
 return F.shot({...orbit(w,h,{az:T?lerp(66,34,io(t)):lerp(52,20,io(t)),el:lerp(5,T?15:12,io(t)),pts:boxP(-9.3,9.3,0,lerp(8,T?17.5:19,io(seg(t,.02,.42))),-4.6,7.6),c:[0,lerp(3.2,T?7.6:8.4,io(seg(t,.02,.46))),0],fw:T?.84:mid(.6,.8),fh:T?.6:mid(.8,.84),hf:T?30:38,cy:T?lerp(.06,.145,io(seg(t,.05,.6))):0,cx:T?0:mid(-.18,0)}),lit:1,lift:{roof:(o.roof+1.7)*a,facade:o.facade*b,walls:o.walls*c},bg:DARK(T),dark:.55,sun:{el:36,az:lerp(80,40,t),morn:false},top:20,R:24,amb:.62})};
/* 3. проекты поворачиваются на подставке. Кадр один для всех экранов */
SC.dom=(t,w,h)=>{const P=F.P,q=F.U.corners(P),m=i=>{const v=q.map(p=>p[i]);return(Math.min(...v)+Math.max(...v))/2};return F.shot({...orbit(w,h,{az:lerp(-22,50,t),el:7,pts:q,c:[m(0),P.ridge*.42,m(2)],fw:.89,fh:.86,hf:30,cy:.02}),bg:'#e6e9ea',dark:.2,sun:{el:30,az:lerp(30,90,t),morn:false},R:28})};
/* 4. дом растёт на сетке с шагом метр, площадь задаёт kadry.cjs */
SC.rost=(t,w,h)=>{const T=tall(w,h);return F.shot({...orbit(w,h,{az:lerp(T?50:42,T?40:34,t),el:T?20:15,pts:T?boxP(-12.4,12.4,0,7,-6,8):boxP(-13,13,0,7,-6.5,9),c:[0,2,0],fw:T?.96:mid(.62,.94),fh:mid(.74,.84),hf:T?24:34,cx:T?0:mid(-.17,0),cy:T?.05:0}),bg:LIGHT(T),grid:1,dark:.22,sun:{el:38,az:78,morn:false},R:24})};
/* 5. стройка: на каждые три-четыре месяца один ход солнца, в конце вечер и свет в окнах. Таблица t → p та же, что BT в house/index.html */
const BT=[[0,.05],[.1,.1],[.28,.24],[.52,.42],[.66,.56],[.68,.67],[.88,.83],[1,1]],t2p=t=>{let i=1;while(i<BT.length-1&&t>BT[i][0])i++;const[a,b]=BT[i-1],[c,d]=BT[i];return b+(t-a)/(c-a)*(d-b)};
SC.stroika=(t,w,h)=>{const T=tall(w,h),p=t2p(t),sw=(t*2.97)%1,n=1-Math.abs(2*sw-1),e=seg(t,.86,1);
 return F.shot({...orbit(w,h,{az:lerp(-46,40,io(t)),el:lerp(T?20:17,3.5,io(t)),pts:boxP(-9.4,9.4,0,6.6,-4.6,5),c:[0,2.4,0],fw:T?.85:mid(.64,.8),fh:.7,hf:T?38:46,cx:T?0:mid(-.16,0),cy:T?.05:0}),p,fly:1,sun:{el:lerp(lerp(9,34,io(n)),1.5,io(e)),az:lerp(-65,80,sw),morn:sw<.4},aut:.2})};
/* 6. год: лето, осень, зимний вечер со светом в окнах */
SC.god=(t,w,h)=>{const T=tall(w,h),aut=1.7*io(seg(t,.08,.34)),snow=io(seg(t,.44,.66)),q=io(seg(t,.62,1)),sun={el:lerp(lerp(40,13,io(seg(t,.05,.4))),-3.4,q),az:lerp(66,-64,io(t)),morn:false};
 return F.shot({...orbit(w,h,{az:lerp(62,38,io(t)),el:lerp(5,1.2,t),pts:boxP(-9.4,9.4,0,6.6,-4.6,5),c:[0,2.6,0],fw:T?.84:mid(.6,.8),fh:.7,hf:T?40:46,cx:T?0:mid(-.17,0),cy:T?-.05:0}),aut,snow,sun})};
})()
