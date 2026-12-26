"""Рельеф кожи для стола: python kozha_up.py <куда> [материал] [px]"""
import sys, os
from PIL import Image
from ph import tex
out = sys.argv[1]; os.makedirs(out, exist_ok=True); n = sys.argv[2] if len(sys.argv) > 2 else 'leather_white'; s = int(sys.argv[3]) if len(sys.argv) > 3 else 512
T = tex(n, '2k'); k = [x for x in T if 'nor_gl' in x or x == 'nor_gl'][0]; im = Image.open(T[k]).convert('RGB'); im = im.crop((0, 0, 1024, 1024)).resize((s, s), Image.LANCZOS) if 0 else im.resize((s, s), Image.LANCZOS)
im.save(f'{out}/kozha.jpg', quality=84, subsampling=0, optimize=True); print(os.path.getsize(f'{out}/kozha.jpg') // 1024, 'КБ')
