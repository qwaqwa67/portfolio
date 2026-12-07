# Вариант для артефактов: каждый сайт отдельным артефактом, ссылки на адреса артефактов
import os,shutil,re
B='/home/user/build';A='/home/user/abuild'
U={'portfolio':'Jc2AcmtjYkKjXGmxEXq3Vm','salon':'HZ71AGes3wu9YyMWjTAgU2','bakery':'Rg46VDoBYYxdGXiJZ5j1ZL','autoservice':'TrwbSmJxBp6AiQa28GRB6G','phone-repair':'WPUsRKPBf1oQjmKnYgu4B1'}
u=lambda k:'https://claude.ai/artifact/'+U[k]
shutil.rmtree(A,ignore_errors=True);shutil.copytree(B,A)
f=A+'/index.html';s=open(f).read();n=0
for k in U:
    if k=='portfolio':continue
    for pat in [f'href="{k}/index.html"',f'href="{k}/"',f'href={k}/index.html']:
        n+=s.count(pat);s=s.replace(pat,f'href="{u(k)}"')
open(f,'w').write(s);print('index links',n)
for k in U:
    if k=='portfolio':continue
    f=f'{A}/{k}/index.html';s=open(f).read();m=0
    for pat in ['href="../index.html"','href="../"','href=../index.html','href="../index.html#work"']:
        m+=s.count(pat);s=s.replace(pat,f'href="{u("portfolio")}"')
    open(f,'w').write(s);print(k,m)
