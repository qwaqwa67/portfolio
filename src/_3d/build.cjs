/* Сборка 3D-сцен: src/_3d/<демо>/index.js → один сжатый файл с нужными частями Three.js (esbuild). Возвращает код.
   Прогулка внутри дома (walk.js) и разрезы (cut.js) грузятся отдельно, когда нужны. Всё, что им нужно из Three.js и соседних файлов, они берут из основного файла: House3D.$ */
const path=require('path'),fs=require('fs');
module.exports=async(name,global='House3D',file='index.js')=>{const dir=path.join(__dirname,name),FAR=['walk.js','cut.js'],far=FAR.map(f=>path.join(dir,f)).filter(f=>fs.existsSync(f)),use=()=>{const M=new Map;for(const f of far)for(const m of fs.readFileSync(f,'utf8').matchAll(/^import\s*\{([^}]*)\}\s*from\s*'([^']+)'/gm)){const S=M.get(m[2])||new Set;M.set(m[2],S);m[1].split(',').map(s=>s.trim().split(/\s+as\s+/)[0]).filter(Boolean).forEach(k=>S.add(k))}return[...M].map(([f,s])=>[f,[...s]])};
  const share={name:'share',setup(b){
    b.onResolve({filter:/^share:walk$/},()=>({path:'walk',namespace:'share'}));
    b.onLoad({filter:/.*/,namespace:'share'},()=>({resolveDir:dir,loader:'js',contents:use().map(([f,n],i)=>`import{${n.map(k=>`${k} as v${i}_${k}`)}}from'${f}';`).join('')+`export const $={${use().map(([f,n],i)=>`'${f}':{${n.map(k=>`${k}:v${i}_${k}`)}}`)}};`}));
    if(FAR.includes(file)){b.onResolve({filter:/.*/},a=>a.kind==='entry-point'?null:{path:a.path,namespace:'main'});b.onLoad({filter:/.*/,namespace:'main'},a=>({contents:`module.exports=window.House3D.$[${JSON.stringify(a.path)}]`,loader:'js'}))}}};
  const r=await require('esbuild').build({entryPoints:[path.join(dir,file)],bundle:true,minify:true,format:'iife',globalName:global,target:['es2020','safari15'],write:false,legalComments:'none',plugins:far.length?[share]:[]});return r.outputFiles[0].text};
