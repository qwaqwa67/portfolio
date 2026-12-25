/* Съёмка кадров для прокрутки на главной (kadry.cjs). В сайт этот файл не попадает: посетитель получает готовые картинки.
   window.Film.film(box,{w,h}) → {set(cfg), shot(кадр), P}. Кадр — камера, свет, время года, разбор по слоям, стройка, комнаты */
import{Scene,PerspectiveCamera,Vector3,Plane,Color,Mesh,PlaneGeometry,ShadowMaterial,MeshBasicMaterial,CanvasTexture,SRGBColorSpace}from'three';
import{plan,SIDE}from'./plan.js';
import{buildHouse,SEC,TEXN,TEXC}from'./house.js';
import{rest as landed}from'./parts.js';
import*as TX from'./textures.js';
import{look,lookInit,NOON,HERO,D2R,story as day}from'./env.js';
import{world,renderer,corners,away,eye}from'./world.js';
import{lifts,LAYER,bounds}from'./layers.js';
import{interior}from'./walk.js';
import{curve,clamp,lerp,io,seg}from'./util.js';
export const U={curve,clamp,lerp,io,seg,corners,away,eye,NOON,HERO,day,SIDE,lifts,bounds,plan,D2R};
const run=g=>{for(;;){const s=g.next();if(s.done)return s.value}};
export async function film(box,{w,h,k=2}){
  const{canvas,r}=renderer(),scene=new Scene,camera=new PerspectiveCamera(26,1,.05,420),O=lookInit(),W=await world(scene,{small:false,shot:true,rest:async()=>{}}),cutP=new Plane(new Vector3(0,-1,0),1e3),tex={},SN={};let P=null,IN=null;
  for(const n of TEXN)tex[n]=TX[n]();for(const n in TEXC)tex[n]=run(TEXC[n]());tex.grain=TX.noise(1,206,255,2,3800);tex.gravel=TX.noise(2,150,255,4.5,2600);tex.conc=TX.noise(6,226,255,2,3000);
  r.setPixelRatio(1);r.setSize(w*k,h*k,false);box.appendChild(canvas);
  const out=document.createElement('canvas');out.width=w;out.height=h;const x=out.getContext('2d');x.imageSmoothingQuality='high';
  /* студия: дом без участка на ровном фоне, под ним только тень или сетка с шагом 1 м */
  const flat=(m,y)=>{const e=new Mesh(new PlaneGeometry(160,160),m);e.rotation.x=-Math.PI/2;e.position.y=y;e.visible=false;scene.add(e);return e},sh=flat(new ShadowMaterial({opacity:.3,transparent:true}),.004);sh.receiveShadow=true;
  const gc=document.createElement('canvas');gc.width=gc.height=4096;{const g=gc.getContext('2d'),q=4096/64;for(let i=0;i<=64;i++){const b=i%4===0;g.strokeStyle=b?'rgba(20,24,28,.34)':'rgba(20,24,28,.15)';g.lineWidth=b?3:2;g.beginPath();g.moveTo(i*q,0);g.lineTo(i*q,4096);g.moveTo(0,i*q);g.lineTo(4096,i*q);g.stroke()}g.globalCompositeOperation='destination-in';const f=g.createRadialGradient(2048,2048,700,2048,2048,2040);f.addColorStop(0,'#000');f.addColorStop(1,'transparent');g.fillStyle=f;g.fillRect(0,0,4096,4096)}
  const gt=new CanvasTexture(gc);gt.colorSpace=SRGBColorSpace;gt.anisotropy=16;const gr=flat(new MeshBasicMaterial({map:gt,transparent:true,depthWrite:false,toneMapped:false}),.002);gr.scale.setScalar(64/160);
  /* фон студии: 'центр,край' — мягкое пятно света за домом */
  const BD={},backdrop=b=>BD[b]||(BD[b]=(()=>{const[a,e,cx=.5,cy=.45]=b.split(',');if(!e)return new Color(a);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),R=Math.max(w,h)*.62,f=g.createRadialGradient(w*cx,h*cy,0,w*cx,h*cy,R);f.addColorStop(0,a);f.addColorStop(1,e);g.fillStyle=f;g.fillRect(0,0,w,h);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t})());
  const clear=()=>{for(const n in SN){SN[n].dispose();delete SN[n]}if(IN){IN.dispose();IN=null}};
  const HIDE=['shell','roof','facade','win','inner','snow'];
  const api={U,get P(){return P},get info(){return r.info.render},
    set(cfg){clear();P=plan(cfg);for(const n of SEC){if(n==='inner'||n==='terrace'&&!P.ter||n==='garage'&&!P.gar||n==='sauna'&&!P.sau||n==='pool'&&!P.wat)continue;const H=run(buildHouse(P,{only:n,tex,cutP,grass:1}));SN[n]=H;scene.add(H.root)}
      const m=SN.facade&&SN.facade.mats,g=SN.garage,q=SN.roof;if(P.facade!=='brick'){if(m)m.facade.color.set(P.facadeColor);if(g)g.mats.garage.color.set(P.facadeColor)}if(m)m.reveal.color.set(P.facadeColor);
      q.mats.roof.color.set(P.roofColor);q.mats.tiles.color.set(P.roofColor);if(q.mats.box&&P.facade!=='brick')q.mats.box.color.set(P.facadeColor);if(q.mats.memb)q.mats.memb.color.set(P.roofColor).lerp(q.mats.memb.color.clone().set('#b6b7b5'),.84);return P},
    /* один проход: s — описание кадра */
    draw(s){const{pos,tgt,fov=26,ox=0,oy=0,p=1,sun=NOON,snow=0,aut=.3,e=0,inn=false,see=false,rooms=null,R=21,top=15,bot=-14,lit,fly=0,bg=null,grid=0,dark=.3,only=null,lift=null,amb=1}=s;look(O,sun);O.a*=amb;landed(fly?0:p<1?1:0);
      const L=lit===undefined?O.l:lit,up=lift||(e?lifts(P,e):{walls:0,facade:0,roof:0});scene.background=bg?backdrop(bg):null;W.forest.mesh.visible=W.dome.mesh.visible=!bg;sh.visible=!!bg;sh.material.opacity=dark;gr.visible=!!grid;gr.material.opacity=grid;
      if((inn||see)&&!IN){IN=run(interior(P,tex,false));scene.add(IN.root)}
      /* комната видна сквозь окно вместе с домом: её стены чуть ближе к камере, чем изнанка кладки */if(IN&&IN.see!==see){IN.see=see;IN.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material&&o.material.isMeshLambertMaterial){o.material.polygonOffset=see;o.material.polygonOffsetFactor=-2;o.material.polygonOffsetUnits=-3500;o.material.needsUpdate=true}})}
      if(IN)IN.root.visible=inn||see;for(const n in SN){const H=SN[n];H.root.visible=!(inn&&HIDE.includes(n)||see&&!inn&&n==='win'||only&&!only.includes(n));H.update(p,L,1);if(LAYER[n])H.lift(up[LAYER[n]])}
      if(bg){/* на ровном фоне от участка остаётся только плита, у входа нет столбиков дорожки */SN.site.root.children.forEach(c=>{if(!(c.isMesh&&!c.isInstancedMesh&&c.geometry.type==='BoxGeometry'))c.visible=false});if(SN.out)SN.out.root.children.forEach(c=>{if(c.isGroup)c.visible=false})}
      if(SN.shell&&SN.shell.mats.raw)SN.shell.mats.raw(e>0||!!lift);if(SN.snow){SN.snow.root.visible=!inn&&snow>.02;SN.snow.root.position.y=(snow-1)*.16+up.roof}
      W.set(O,P,{aut,snow,on:!inn&&p>.86?1:0,up:up.facade,R:inn?Math.hypot(P.L,P.W)/2+1.4:R,top:inn?Math.hypot(P.L,P.W)/2+1.4:top+up.roof,bot:inn?-Math.hypot(P.L,P.W)/2-1.4:bot,pv:p>.8});
      if(inn||see){if(inn)W.sun.intensity*=1.25;IN.tone(O);IN.rings.visible=false;const S=new Set(rooms||IN.G.all.map(q=>q.i));IN.show(S,[...S])}
      camera.fov=fov;camera.aspect=w/h;camera.near=inn?.05:see?.4:s.near||.5;if(ox||oy)camera.setViewOffset(w,h,ox*w,oy*h,w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();camera.position.set(...pos);camera.lookAt(...tgt);
      r.shadowMap.needsUpdate=true;r.render(scene,camera)},
    /* кадр: один проход или два с растворением (стекло становится прозрачным, когда камера входит в дом) */
    shot(a,b,m=0){x.globalAlpha=1;api.draw(a);x.drawImage(canvas,0,0,w,h);if(b&&m>0){api.draw(b);x.globalAlpha=m;x.drawImage(canvas,0,0,w,h);x.globalAlpha=1}return out.toDataURL('image/png')},
    /* где на кадре точка пространства, доли 0…1 */
    at(q){const v=new Vector3(...q).project(camera);return[+((v.x+1)/2).toFixed(4),+((1-v.y)/2).toFixed(4)]},
    rooms(){if(!IN){IN=run(interior(P,tex,false));scene.add(IN.root)}return IN.G}};
  return api}
