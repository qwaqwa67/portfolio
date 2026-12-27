"""Салон: съёмки волос (6 уровней «краски», 3 света) и фигуры без волос → слои для браузера.
   python volosy_up.py <папка EXR> <папка вывода>"""
import sys, json
from lib import *
from PIL import Image, ImageFilter
SRC_, DST = sys.argv[1], sys.argv[2]; os.makedirs(DST, exist_ok=True)
F = {'L': (('sl', 1), ('sf', .45)), 'R': (('sr', 1), ('sf', .3)), 'T': (('st', 1), ('sf', .25))}
res = lambda a, w, h, f=Image.HAMMING: np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32), 'F').resize((w, h), f)) for i in range(a.shape[2])], -1)


def blur(a, r):
    """быстрое размытие: уменьшить и увеличить"""
    h, w = a.shape[:2]; q = res(a, max(2, round(w / r)), max(2, round(h / r)), Image.BOX); return res(q, w, h, Image.BILINEAR)


def fill(c, m, lv=(3, 6, 12, 24, 48, 96, 192)):
    """цвет там, где волос нет, берётся у ближайших: иначе при сдвиге видна кайма"""
    o = c * m[..., None]; w = m[..., None].copy()
    for r in lv: k = np.clip(1 - w, 0, 1); W_ = blur(w, r); C_ = blur(o, r); o = o + k * C_; w = w + k * W_
    return o / np.maximum(w, 1e-4)


L = {k: exr(f'{SRC_}/vol-{k}.exr') for k in ('a', 'b', 'telo')}; H, W = max((x['A'].shape for x in L.values())); fit = lambda a: a if a.shape[:2] == (H, W) else res(a, W, H, Image.BICUBIC)
lit = lambda k, f: np.maximum(fit(sum(clean(L[k]['Combined_' + n], L[k]) * .5 * s + L[k]['Combined_' + n] * .5 * s if k != 'telo' else clean(L[k]['Combined_' + n], L[k]) * s for n, s in F[f])), 0)
T = {f: lit('telo', f) for f in F}; Ta = fit(L['telo']['A'][..., None])[..., 0]; q = L['b']; one = lambda a: a.reshape(a.shape[0], a.shape[1], -1)[..., 0]; m = fit(np.stack([one(q[n]) for n in ('maska', 'dlina', 'sluch')], -1)); M = np.clip(m[..., 0], 0, 1); g = M > .02
dl = np.where(g, m[..., 1] / np.maximum(M, .02), 0); sl = np.where(g, m[..., 2] / np.maximum(M, .02), .5); dl = fill(dl[..., None], M)[..., 0]; sl = fill(sl[..., None], M)[..., 0]
# тень от волос на плечах: там, где волос нет, сравнить снимки с волосами и без
clear = ((M < .01) & (Ta > .9)).astype(np.float32); hb = sum(lit('b', f) for f in F).mean(-1); tb = sum(T.values()).mean(-1); sh = fill(np.clip(hb / np.maximum(tb, 1e-3), 0, 1.2)[..., None], np.maximum(clear, 1e-3), (6, 12, 24, 48, 96, 192, 384))[..., 0]; sh = np.clip(blur(sh[..., None], 8)[..., 0], .1, 1)
# цвету верим только там, где волосы сплошные: на тонких прядях из него вычтена спина, и он уходит в зелень
TR = np.asarray(Image.fromarray(((M > .93) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(21))) / 255.
C = {}
for k in 'ab':
    for f in F: C[k + f] = np.maximum(fill((lit(k, f) - (1 - M)[..., None] * T[f] * sh[..., None]) / np.maximum(M, .05)[..., None], TR), 0)
mx = float(max(np.percentile(v[M > .5], 99.8) for v in C.values())); tm = float(np.percentile(sum(T.values()), 99.9)); G = 1 / 2.4; kb = {}
for sfx, w, q in (('', min(900, W), 84), ('s', min(620, W), 80)):
    h = round(w * H / W); n = 0
    for k, v in C.items(): n += jpg(res((np.clip(v, 0, mx) / mx) ** G, w, h).clip(0, 1), f'{DST}/{k}{sfx}.jpg', q)
    n += jpg(res((np.clip(sum(T.values()), 0, tm) / tm) ** G, w, h).clip(0, 1), f'{DST}/t{sfx}.jpg', 88); n += jpg(res(np.stack([M, dl, sl], -1), w, h).clip(0, 1), f'{DST}/m{sfx}.jpg', 90); n += jpg(res(np.stack([Ta, sh, Ta * 0], -1), w, h).clip(0, 1), f'{DST}/f{sfx}.jpg', 90); kb[sfx or 'пк'] = n // 1024
rows = np.where((M > .5).sum(1) > W * .03)[0]; json.dump({'mx': round(mx, 4), 'tm': round(tm, 4), 'top': round(1 - rows[0] / H, 4), 'bot': round(1 - rows[-1] / H, 4), 'w': W, 'h': H}, open(f'{DST}/meta.json', 'w')); print(kb, 'КБ', open(f'{DST}/meta.json').read())
