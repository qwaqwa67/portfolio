"""Ремонт, «стена под правило»: материалы стены из сканов Poly Haven (CC0) → слои для браузера.
   python stena_up.py <куда>   c — цвет старой стены, n — наклон поверхности (R, G) и рельеф (B); s — для телефона; meta.json — рельеф сеткой для подсчёта миллиметров"""
import sys, os, json, numpy as np
from PIL import Image
from ph import tex
out = sys.argv[1]; os.makedirs(out, exist_ok=True); T = tex('damaged_plaster', '2k')
rd = lambda p, m='RGB': np.asarray(Image.open(p).convert(m) if m else Image.open(p), np.float32)
c = rd(T['Diffuse']) / 255; n = rd(T['nor_gl']) / 255; h = rd(T['Displacement'], None); h = h[..., 0] if h.ndim > 2 else h; h = (h - np.percentile(h, .5)) / np.ptp(np.percentile(h, [.5, 99.5])); h = np.clip(h, 0, 1)
print(c.shape, 'рельеф', np.percentile(h, [5, 25, 50, 75, 95]).round(2))
# сдвиг, чтобы кирпич и дыры попали в кадр, и чуть спокойнее цвет
dy, dx = int(os.environ.get('DY', 0)), int(os.environ.get('DX', 0)); c, n, h = [np.roll(a, (dy, dx), (0, 1)) for a in (c, n, h)]
l = c.mean(-1, keepdims=True); c = np.clip(l + (c - l) * .82, 0, 1) ** .9
P = np.dstack([n[..., 0], n[..., 1], h]); im = lambda a: Image.fromarray((a * 255 + .5).astype(np.uint8)); N = c.shape[0]; sz = 0
for suf, w, hh, k in (('', 1, .62, 1800), ('s', .72, .86, 1000)):  # доля кадра от квадрата и ширина
    W, H = int(N * w), int(N * hh); x0, y0 = (N - W) // 2, (N - H) // 2
    for name, a, q in (('c', c, 80), ('n', P, 86)):
        i = im(a).crop((x0, y0, x0 + W, y0 + H)).resize((k, round(k * H / W)), Image.LANCZOS); f = f'{out}/{name}{suf}.jpg'; i.save(f, quality=q, subsampling=0 if name == 'n' else 2, optimize=True); sz += os.path.getsize(f); print(f, i.size, os.path.getsize(f) // 1024)
g = np.asarray(im(h).resize((96, 96), Image.BOX)); json.dump({'n': 96, 'h': ''.join(f'{int(v):02x}' for v in g[::-1].ravel()), 'f': [[1, .62], [.72, .86]]}, open(f'{out}/meta.json', 'w'))
