"""Мебель: рисунок волокон для плит. R — дуб, G — орех, B — однотонная плита с лёгкой фактурой; среднее 0,5, линейная яркость. python mebel_up.py <куда>"""
import sys, os, json, numpy as np
from PIL import Image
from ph import tex
out = sys.argv[1]; os.makedirs(out, exist_ok=True); lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def one(n, k, rot=False):
    a = Image.open(tex(n, '2k')['Diffuse']).convert('RGB').resize((1024, 1024), Image.LANCZOS); a = lin(np.asarray(a, np.float32) / 255) @ [.2126, .7152, .0722]
    a = a.T if rot else a; g = np.asarray(Image.fromarray((a / a.max() * 255).astype(np.uint8)).resize((8, 8), Image.BOX).resize((1024, 1024), Image.BICUBIC), np.float32) / 255 * a.max(); a = a / np.maximum(g, 1e-3); return np.clip(.5 + (a - a.mean()) * k * .5, 0, 1)
rng = np.random.default_rng(2); n = rng.normal(0, 1, (1024, 1024)); n = sum(np.roll(n, i, 1) for i in range(9)) / 3
P = np.dstack([one('silver_oak_veneer_02', 1.5), one('natural_walnut_veneer', .9), np.clip(.5 + n * .02, 0, 1)]); Image.fromarray((P * 255 + .5).astype(np.uint8)).save(f'{out}/wood.jpg', quality=82, subsampling=0, optimize=True); print(os.path.getsize(f'{out}/wood.jpg') // 1024, 'КБ', [round(float(P[..., i].std()), 3) for i in range(3)]); json.dump({}, open(f'{out}/meta.json', 'w'))
