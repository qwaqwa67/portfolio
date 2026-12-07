# Block 6: one tree-shaken, minified bundle of phones.js + three; minified HTML (inline CSS/JS)
import os,subprocess,glob,shutil
OUT='/home/user/build';N='/home/user/tools/node'
import tempfile
E=N+'/entry';shutil.rmtree(E,ignore_errors=True);os.makedirs(E)
shutil.copy('/home/user/src/js/phones.js',E+'/phones.js')
t=open('/home/user/src/js/phones3d.js').read().replace("'./three.module.min.js'","'three'").replace("'./RoomEnvironment.js'","'three/examples/jsm/environments/RoomEnvironment.js'")
open(E+'/phones3d.js','w').write(t)
for f in os.listdir(OUT+'/js'):os.remove(OUT+'/js/'+f)
subprocess.run(['npx','esbuild','entry/phones.js','--bundle','--splitting','--minify','--format=esm','--target=es2019','--legal-comments=none','--chunk-names=[name]-[hash]','--outdir='+OUT+'/js'],cwd=N,check=True)
shutil.copy(N+'/node_modules/three/LICENSE',OUT+'/js/THREE-LICENSE.txt')
print(os.listdir(OUT+'/js'))
for f in glob.glob(OUT+'/**/index.html',recursive=True):
    a=os.path.getsize(f)
    subprocess.run(['npx','html-minifier-terser','--collapse-whitespace','--conservative-collapse','--remove-comments','--minify-css','true','--minify-js','{"module":false}','--remove-redundant-attributes','--use-short-doctype','-o',f,f],cwd=N,check=True)
    print(f.replace(OUT,''),a,'->',os.path.getsize(f))
