/* Стройка дома по этапам для неподвижных картинок (shots.cjs). В сайт не попадает: на главной прокрутку ведут готовые кадры (scenes.js, kadry.cjs) */
import{Scene,PerspectiveCamera,Vector3}from'three';
import{plan}from'./plan.js';
import{buildHouse}from'./house.js';
import{rest as landed}from'./parts.js';
import{curve,seg,io}from'./util.js';
import{look,lookInit,story as sc,D2R}from'./env.js';
import{world,renderer,corners,away}from'./world.js';
/* ключи камеры: [прогресс, азимут°, высота°, доля кадра (1 — дом целиком), цель x,y,z]; азимут 0 — на фасад, + к правой стене */
const CAM=[[0,-26,11,1.12,-1,1.2,0],[.1,-30,15,.95,-1.2,.4,0],[.135,-30,25,.86,-1.2,-.1,.4],[.21,-26,28,.86,-1.2,.1,.4],[.262,-22,20,.98,-1.2,1.4,0],[.34,18,18,1.06,0,2.6,0],[.41,40,16,1.1,0,3,0],[.5,38,28,1.12,.8,3.6,0],[.555,40,20,1.08,.8,3.3,0],
  [.6,30,7,.4,8.1,1.7,2.4],[.655,26,7,.4,8.1,1.7,2.4],[.715,42,10,1.02,0,3,0],[.82,32,8,1,0,3,.4],[.9,26,6,.98,0,3,.4],[1,22,5,.95,0,3,.4]];
const cam=[1,2,3,4,5,6].map(i=>curve(CAM.map(k=>[k[0],k[i]])));
/* box — место картинки, tall — квадратный кадр для телефона. Возвращает snap(q): дом на шаге q (0…1) */
export async function story(box,{cfg,tall=false}){
  landed(0);const{canvas,r}=renderer(),scene=new Scene,camera=new PerspectiveCamera(26,1,.5,420),O=lookInit(),W=await world(scene,{small:tall,shot:true,rest:async()=>{}}),P=plan(cfg),G=buildHouse(P,{grass:1});
  let H;for(;;){const s=G.next();if(s.done){H=s.value;break}}scene.add(H.root);
  const PT=corners(P),w=box.clientWidth,h=box.clientHeight,tgt=new Vector3,fv=tall?Math.tan(18*D2R):Math.tan(13*D2R);r.setPixelRatio(4);r.setSize(w,h,false);
  Object.assign(canvas.style,{position:'absolute',inset:0,width:'100%',height:'100%'});box.appendChild(canvas);
  return q=>{const[az,el,k,x,y,z]=cam.map(c=>c(q)),a=az*D2R,e=el*D2R,d=away(PT,[0,2.8,0],az,el,fv*w/h*(tall?.9:.6),fv*(tall?.5:.74))*k;look(O,sc(q));H.update(q,O.l);
    tgt.set(x,y,z);camera.position.set(x+Math.sin(a)*Math.cos(e)*d,Math.max(.8,y+Math.sin(e)*d),z+Math.cos(a)*Math.cos(e)*d);
    camera.fov=2*Math.atan(fv)/D2R;camera.aspect=w/h;camera.setViewOffset(w,h,tall?0:-.12*w,tall?(-.03+.1*io(seg(q,.9,.97)))*h:0,w,h);camera.updateProjectionMatrix();camera.lookAt(tgt);
    W.set(O,P,{aut:.3,on:q>.86?1:0,R:21,top:15,bot:-14,pv:q>.8});r.shadowMap.needsUpdate=true;r.render(scene,camera)}}
