import shutil,os,re
from playwright.sync_api import sync_playwright
from PIL import Image
SRC='/home/user/src';OUT='/home/user/build'
S=['salon','bakery','autoservice','phone-repair']
css=open(SRC+'/_shared/cselect.css').read();js=open(SRC+'/_shared/cselect.js').read()
kcss=open(SRC+'/_shared/kit.css').read();kjs=open(SRC+'/_shared/kit.js').read()
shutil.rmtree(OUT,ignore_errors=True)
shutil.copytree(SRC,OUT,ignore=shutil.ignore_patterns('_shared','_build.py'))
for s in S:
    f=f'{OUT}/{s}/index.html';t=open(f).read()
    assert t.count('</head>')==1 and t.count('</body>')==1
    t=t.replace('</head>',f'<style id="cs-css">\n{css}</style>\n<style id="kit-css">\n{kcss}</style>\n</head>').replace('</body>',f'<script id="cs-js">\n{js}</script>\n<script id="kit-js">\n{kjs}</script>\n</body>')
    open(f,'w').write(t)
os.makedirs(OUT+'/img',exist_ok=True)
for f in os.listdir(OUT+'/img'):
    if f.endswith('.jpg'):os.remove(OUT+'/img/'+f)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    d=b.new_context(viewport={'width':1360,'height':900});m=b.new_context(viewport={'width':390,'height':1000},device_scale_factor=2)
    pd=d.new_page();pm=m.new_page()
    for s in S:
        u=f'file://{OUT}/{s}/index.html'
        pd.goto(u);pd.wait_for_timeout(1500);nt=pd.evaluate("document.querySelector('nav').getBoundingClientRect().top");pd.screenshot(path=f'/tmp/d_{s}.png',clip={'x':0,'y':nt,'width':1360,'height':850})
        pm.goto(u);pm.wait_for_timeout(1500)
        top=pm.evaluate("document.querySelector('nav').getBoundingClientRect().top+scrollY")
        pm.screenshot(path=f'/tmp/m_{s}.png',clip={'x':0,'y':top,'width':390,'height':845})
        Image.open(f'/tmp/d_{s}.png').convert('RGB').resize((1088,680),Image.LANCZOS).save(f'{OUT}/img/{s}.webp',quality=80,method=6)
        Image.open(f'/tmp/m_{s}.png').convert('RGB').save(f'{OUT}/img/s-{s}.webp',quality=80,method=6)
    for s in S:
        f=f'{OUT}/{s}/index.html'
        pd.goto(f'file://{f}');pd.wait_for_timeout(1200)
        html='<!DOCTYPE html>\n'+pd.evaluate("document.documentElement.outerHTML")
        assert '</script>' in html
        open(f,'w').write(html)
    b.close()
os.makedirs(SRC+'/img',exist_ok=True)
for f in os.listdir(SRC+'/img'):
    if f.endswith('.jpg'):os.remove(SRC+'/img/'+f)
for f in os.listdir(OUT+'/img'):shutil.copy(f'{OUT}/img/{f}',f'{SRC}/img/{f}')
print('built')
