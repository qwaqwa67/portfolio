/* Сборка сайта. Все пути относительные: src/ — исходники, ../.build — результат.
   node build.cjs           собрать в .build
   node build.cjs --deploy  собрать и скопировать в корень репозитория (его отдаёт GitHub Pages)
   Нужно: npm i (html-minifier-terser) и Playwright с Chromium (require('playwright')). */
const fs=require('fs'),path=require('path');
const SRC=__dirname,ROOT=path.resolve(SRC,'..'),OUT=path.join(ROOT,'.build');
const SKIP=new Set(['_shared','node_modules','build.cjs','package.json','package-lock.json','img']);
const DEMOS=fs.readdirSync(SRC).filter(d=>!d.startsWith('_')&&!['img','node_modules'].includes(d)&&fs.existsSync(path.join(SRC,d,'index.html')));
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
  /* 2. скриншоты (JPEG кодирует сам Chromium через canvas: формат открывается везде) и «запекание» DOM */
  const {chromium}=require('playwright');const b=await chromium.launch();
  const pd=await (await b.newContext({viewport:{width:1360,height:900}})).newPage();
  const enc=await (await b.newContext()).newPage();
  const jpg=async(png,w,h,out)=>{const data=await enc.evaluate(async([src,w,h])=>{const i=new Image();i.src=src;await i.decode();
      const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);return c.toDataURL('image/jpeg',.84)},['data:image/png;base64,'+png.toString('base64'),w,h]);
    fs.writeFileSync(out,Buffer.from(data.split(',')[1],'base64'))};
  for(const d of DEMOS){const u='file://'+path.join(OUT,d,'index.html');
    await pd.goto(u,{waitUntil:'networkidle'});await pd.waitForTimeout(1500);
    const nt=await pd.evaluate(()=>document.querySelector('nav').getBoundingClientRect().top);
    const shot=await pd.screenshot({clip:{x:0,y:nt,width:1360,height:850}});
    await jpg(shot,1088,680,path.join(OUT,'img',d+'.jpg'));await jpg(shot,272,170,path.join(OUT,'img','t-'+d+'.jpg'));
    await pd.goto(u,{waitUntil:'networkidle'});await pd.waitForTimeout(1200);
    fs.writeFileSync(path.join(OUT,d,'index.html'),'<!DOCTYPE html>\n'+await pd.evaluate(()=>document.documentElement.outerHTML));
    console.log('demo',d)}
  /* превью главной для мессенджеров и соцсетей (1200×630) */
  {const pm=await (await b.newContext({viewport:{width:1200,height:630}})).newPage();
    await pm.goto('file://'+path.join(OUT,'index.html'),{waitUntil:'networkidle'});await pm.waitForTimeout(1500);
    await jpg(await pm.screenshot(),1200,630,path.join(OUT,'img','og.jpg'))}
  await b.close();
  fs.rmSync(path.join(SRC,'img'),{recursive:true,force:true});fs.mkdirSync(path.join(SRC,'img'),{recursive:true});
  for(const f of fs.readdirSync(path.join(OUT,'img')))fs.copyFileSync(path.join(OUT,'img',f),path.join(SRC,'img',f));
  /* 3. SEO: canonical и Open Graph на каждой странице, sitemap.xml, robots.txt */
  const BASE='https://qwaqwa67.github.io/portfolio/';
  for(const [rel,img] of [['','og'],...DEMOS.map(d=>[d+'/',d])]){const f=path.join(OUT,rel,'index.html');let t=rd(f);
    const ti=(t.match(/<title>([^<]*)<\/title>/)||[])[1],de=(t.match(/<meta name="description" content="([^"]*)"/)||[])[1];
    if(!ti||!de)throw new Error(rel+': нужны <title> и description');
    const m=[`<link rel="canonical" href="${BASE+rel}">`,'<meta property="og:type" content="website">','<meta property="og:locale" content="ru_RU">',
      `<meta property="og:url" content="${BASE+rel}">`,`<meta property="og:title" content="${ti}">`,`<meta property="og:description" content="${de}">`,
      `<meta property="og:image" content="${BASE}img/${img}.jpg">`,`<meta property="og:image:width" content="${img==='og'?1200:1088}">`,`<meta property="og:image:height" content="${img==='og'?630:680}">`,
      '<meta name="twitter:card" content="summary_large_image">'].join('');
    fs.writeFileSync(f,t.replace('</title>',()=>'</title>'+m))}
  const day=new Date().toISOString().slice(0,10);
  fs.writeFileSync(path.join(OUT,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    ['',...DEMOS.map(d=>d+'/')].map(r=>`<url><loc>${BASE+r}</loc><lastmod>${day}</lastmod><priority>${r?'0.6':'1.0'}</priority></url>`).join('\n')+'\n</urlset>\n');
  fs.writeFileSync(path.join(OUT,'robots.txt'),`User-agent: *\nDisallow: /portfolio/src/\nSitemap: ${BASE}sitemap.xml\n`);
  /* 3. минификация HTML */
  const {minify}=require('html-minifier-terser');
  for(const f of [path.join(OUT,'index.html'),path.join(OUT,'404.html'),...DEMOS.map(d=>path.join(OUT,d,'index.html'))]){const a=rd(f);
    const m=await minify(a,{collapseWhitespace:true,conservativeCollapse:true,removeComments:true,minifyCSS:true,minifyJS:{module:false},removeRedundantAttributes:true,useShortDoctype:true});
    fs.writeFileSync(f,m);console.log(path.relative(OUT,f),a.length,'->',m.length)}
  /* 4. в корень репозитория: заменяем собранные файлы, src/ и служебные не трогаем */
  if(process.argv.includes('--deploy')){
    const keep=new Set(['.git','.build','src','CLAUDE.md','README.md','.nojekyll','.gitignore']);
    for(const e of fs.readdirSync(ROOT))if(!keep.has(e))fs.rmSync(path.join(ROOT,e),{recursive:true,force:true});
    for(const e of fs.readdirSync(OUT))fs.cpSync(path.join(OUT,e),path.join(ROOT,e),{recursive:true});
    console.log('скопировано в корень')}
}
main().catch(e=>{console.error(e);process.exit(1)});
