/* Сборка 3D-сцен: src/_3d/<демо>/index.js → один сжатый файл с нужными частями Three.js (esbuild). Возвращает код. */
const path=require('path');
module.exports=async(name,global='House3D',file='index.js')=>{const r=await require('esbuild').build({entryPoints:[path.join(__dirname,name,file)],bundle:true,minify:true,format:'iife',globalName:global,target:['es2020','safari15'],write:false,legalComments:'none'});return r.outputFiles[0].text};
