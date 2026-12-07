/* Загрузчик 3D-телефонов: проверяет аппаратный WebGL и подгружает 3D только когда он нужен.
   До запуска и без WebGL видны плоские телефоны-скриншоты из разметки. */
const root=document.documentElement;
const slots=document.querySelectorAll('[data-phone]');
/* WebGL есть и он аппаратный: на программном рендере (SwiftShader, llvmpipe) показываем плоские телефоны */
function glOK(){try{const c=document.createElement('canvas'),g=window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl'));if(!g)return false;
  if(/[?&]gl=force/.test(location.search))return true;
  const x=g.getExtension('WEBGL_debug_renderer_info'),r=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER));
  const lose=g.getExtension('WEBGL_lose_context');lose&&lose.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)}catch(e){return false}}


if(slots.length){
  if(!glOK())root.classList.add('no-gl');
  else{
    root.classList.add('gl-on');
    /* старт по первому действию пользователя или через 3,5 с после загрузки */
    const EV=['pointermove','pointerdown','scroll','keydown','touchstart'];let go=false;
    const once=()=>{if(go)return;go=true;EV.forEach(ev=>removeEventListener(ev,once));
      import('./phones3d.js').then(m=>m.init()).catch(e=>{console.warn(e);root.classList.replace('gl-on','no-gl')})};
    EV.forEach(ev=>addEventListener(ev,once,{passive:true}));
    const arm=()=>setTimeout(once,3500);if(document.readyState==='complete')arm();else addEventListener('load',arm,{once:true});
  }
}
