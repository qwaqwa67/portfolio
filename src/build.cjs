/* Сборка сайта. Все пути относительные: src/ — исходники, ../.build — результат.
   node build.cjs           собрать в .build
   node build.cjs --deploy  собрать и скопировать в корень репозитория (его отдаёт GitHub Pages)
   Нужно: npm i (esbuild, html-minifier-terser) и Playwright с Chromium (require('playwright')). */
const fs=require('fs'),path=require('path');
const SRC=__dirname,ROOT=path.resolve(SRC,'..'),OUT=path.join(ROOT,'.build');
const SKIP=new Set(['_shared','node_modules','build.cjs','package.json','package-lock.json','img']);
const DEMOS=fs.readdirSync(SRC).filter(d=>!d.startsWith('_')&&!['js','img','node_modules'].includes(d)&&fs.existsSync(path.join(SRC,d,'index.html')));
const rd=f=>fs.readFileSync(f,'utf8');

async function main(){
  fs.rmSync(OUT,{recursive:true,force:true});
  fs.cpSync(SRC,OUT,{recursive:true,filter:s=>{const r=path.relative(SRC,s);return !r||!(SKIP.has(r.split(path.sep)[0])||/^_.*\.py$/.test(r))}});
  fs.mkdirSync(path.join(OUT,'img'),{recursive:true});
  /* 1. общие компоненты в каждый демо-сайт */
  const sh=n=>rd(path.join(SRC,'_shared',n));
  const css=`<style id="cs-css">\n${sh('cselect.css')}</style>\n<style id="kit-css">\n${sh('kit.css')}</style>\n</head>`;
  const js=`<script id="cs-js">\n${sh('cselect.js')}</script>\n<script id="kit-js">\n${sh('kit.js')}</script>\n</body>`;
  for(const d of DEMOS){const f=path.join(OUT,d,'index.html');let t=rd(f);
    if(t.split('</head>').length!==2||t.split('</body>').length!==2)throw new Error(d+': нужен ровно один </head> и </body>');
    fs.writeFileSync(f,t.replace('</head>',()=>css).replace('</body>',()=>js))}
  /* 2. скриншоты (WebP кодирует сам Chromium через canvas) и «запекание» DOM */
  const {chromium}=require('playwright');const b=await chromium.launch();
  const pd=await (await b.newContext({viewport:{width:1360,height:900}})).newPage();
  const pm=await (await b.newContext({viewport:{width:390,height:1000},deviceScaleFactor:2})).newPage();
  const enc=await (await b.newContext()).newPage();
  const webp=async(png,w,h,out)=>{const data=await enc.evaluate(async([src,w,h])=>{const i=new Image();i.src=src;await i.decode();
      const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);return c.toDataURL('image/webp',.8)},['data:image/png;base64,'+png.toString('base64'),w,h]);
    fs.writeFileSync(out,Buffer.from(data.split(',')[1],'base64'))};
  for(const d of DEMOS){const u='file://'+path.join(OUT,d,'index.html');
    await pd.goto(u,{waitUntil:'networkidle'});await pd.waitForTimeout(1500);
    const nt=await pd.evaluate(()=>document.querySelector('nav').getBoundingClientRect().top);
    await webp(await pd.screenshot({clip:{x:0,y:nt,width:1360,height:850}}),1088,680,path.join(OUT,'img',d+'.webp'));
    await pm.goto(u,{waitUntil:'networkidle'});await pm.waitForTimeout(1500);
    const mt=await pm.evaluate(()=>document.querySelector('nav').getBoundingClientRect().top+scrollY);
    await webp(await pm.screenshot({clip:{x:0,y:mt,width:390,height:845}}),780,1690,path.join(OUT,'img','s-'+d+'.webp'));
    await pd.goto(u,{waitUntil:'networkidle'});await pd.waitForTimeout(1200);
    fs.writeFileSync(path.join(OUT,d,'index.html'),'<!DOCTYPE html>\n'+await pd.evaluate(()=>document.documentElement.outerHTML));
    console.log('demo',d)}
  await b.close();
  fs.mkdirSync(path.join(SRC,'img'),{recursive:true});
  for(const f of fs.readdirSync(path.join(OUT,'img')))fs.copyFileSync(path.join(OUT,'img',f),path.join(SRC,'img',f));
  /* 3. бандл 3D (phones.js + phones3d.js + three) */
  fs.rmSync(path.join(OUT,'js'),{recursive:true,force:true});
  await require('esbuild').build({entryPoints:[path.join(SRC,'js/phones.js')],bundle:true,splitting:true,minify:true,format:'esm',target:'es2019',legalComments:'none',chunkNames:'[name]-[hash]',outdir:path.join(OUT,'js'),logLevel:'warning'});
  fs.copyFileSync(path.join(SRC,'js/THREE-LICENSE.txt'),path.join(OUT,'js/THREE-LICENSE.txt'));
  /* 4. минификация HTML */
  const {minify}=require('html-minifier-terser');
  for(const f of [path.join(OUT,'index.html'),...DEMOS.map(d=>path.join(OUT,d,'index.html'))]){const a=rd(f);
    const m=await minify(a,{collapseWhitespace:true,conservativeCollapse:true,removeComments:true,minifyCSS:true,minifyJS:{module:false},removeRedundantAttributes:true,useShortDoctype:true});
    fs.writeFileSync(f,m);console.log(path.relative(OUT,f),a.length,'->',m.length)}
  /* 5. в корень репозитория: заменяем собранные файлы, src/ и служебные не трогаем */
  if(process.argv.includes('--deploy')){
    const keep=new Set(['.git','.build','src','CLAUDE.md','README.md','.nojekyll','.gitignore']);
    for(const e of fs.readdirSync(ROOT))if(!keep.has(e))fs.rmSync(path.join(ROOT,e),{recursive:true,force:true});
    for(const e of fs.readdirSync(OUT))fs.cpSync(path.join(OUT,e),path.join(ROOT,e),{recursive:true});
    console.log('скопировано в корень')}
}
main().catch(e=>{console.error(e);process.exit(1)});
