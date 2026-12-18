/* Шрифты Google на своём адресе: вместо <link> на fonts.googleapis.com в страницу встаёт <style> с @font-face,
   файлы .woff2 лежат в src/_fonts (кэш, коммитится) и при сборке копируются в .build/assets/f/.
   Так браузеру не нужно открывать соединения с двумя чужими серверами до первого текста.
   Оставляем наборы кириллица/латиница (с расширениями): браузер всё равно качает только те, чьи буквы есть на странице.
   Новый шрифт скачивается при первой сборке (curl), дальше берётся из src/_fonts. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const DIR=path.join(__dirname,'..','_fonts');
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const KEEP=new Set(['cyrillic-ext','cyrillic','latin-ext','latin']);
const get=(url,out)=>execFileSync('curl',['-sSfL','-A',UA,...(out?['-o',out]:[]),url],{encoding:out?undefined:'utf8',maxBuffer:1<<26});
/* css для ссылки: @font-face с url(__F__<файл>.woff2) */
function css(url){fs.mkdirSync(DIR,{recursive:true});
  const f=path.join(DIR,'css-'+crypto.createHash('md5').update(url).digest('hex').slice(0,10)+'.css');
  if(fs.existsSync(f))return fs.readFileSync(f,'utf8');
  const raw=get(url);let out='';
  for(const m of raw.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face\s*\{[^}]*\})/g)){if(!KEEP.has(m[1]))continue;
    out+=m[2].replace(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\/([^/)]+\.woff2))\)/,(_,u,n)=>{const p=path.join(DIR,n);if(!fs.existsSync(p))get(u,p);return 'url(__F__'+n+')'})
      .replace(/\s*\n\s*/g,'').replace(/:\s+/g,':').replace(/;\}/,'}')}
  if(!out)throw new Error('шрифты: пустой ответ для '+url);
  fs.writeFileSync(f,out);return out}
/* заменить ссылки на Google Fonts в html; pre — путь от страницы к assets/f/; used — набор файлов, которые нужно скопировать */
function localize(html,pre,used){
  html=html.replace(/<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"( crossorigin)?>\s*/g,'')
    .replace(/<noscript><link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^"]*"><\/noscript>/g,'');
  return html.replace(/<link [^>]*href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)"[^>]*>/g,(_,u)=>{
    const c=css(u.replace(/&amp;/g,'&'));for(const m of c.matchAll(/__F__([^)]+)/g))used.add(m[1]);
    return '<style>'+c.replace(/__F__/g,pre)+'</style>'})}
function copy(used,out){fs.mkdirSync(out,{recursive:true});for(const n of used)fs.copyFileSync(path.join(DIR,n),path.join(out,n))}
module.exports={localize,copy};
