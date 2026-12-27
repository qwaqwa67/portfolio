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


L = {k: exr(f'{SRC_}/vol-{k}.exr') for k in ('a', 'b', 'telo', 'ten')}; H, W = max((x['A'].shape for x in L.values())); fit = lambda a: a if a.shape[:2] == (H, W) else res(a, W, H, Image.BICUBIC)
lit = lambda k, f: np.maximum(fit(sum(clean(L[k]['Combined_' + n], L[k]) * .5 * s + L[k]['Combined_' + n] * .5 * s if k in 'ab' else clean(L[k]['Combined_' + n], L[k]) * s for n, s in F[f])), 0)
T = {f: lit('telo', f) for f in F}; Ta = fit(L['telo']['A'][..., None])[..., 0]; q = L['b']; one = lambda a: a.reshape(a.shape[0], a.shape[1], -1)[..., 0]; m = fit(np.stack([one(q[n]) for n in ('maska', 'dlina', 'sluch')], -1)); M = np.clip(m[..., 0], 0, 1)
# макушка: пучки, которые торчат над гладкой линией головы, убираем (контур сглажен кругом, ниже 38 % кадра не трогаем)
from scipy import ndimage as nd
qk = 4; mk = res(M[..., None], W // qk, H // qk, Image.BOX)[..., 0] > .6; rr = round(W * .05 / qk); yy, xx = np.ogrid[-rr:rr + 1, -rr:rr + 1]
op = nd.binary_opening(np.pad(mk, rr), xx * xx + yy * yy <= rr * rr)[rr:-rr, rr:-rr]; dist = nd.distance_transform_edt(~op) - nd.distance_transform_edt(op)
dist = res(nd.gaussian_filter(dist.astype(np.float32), 1.5)[..., None], W, H, Image.BICUBIC)[..., 0] * qk; niz = np.clip((np.arange(H)[:, None] / H - .24) / .14, 0, 1)
M = M * np.maximum(np.clip(1 - (dist - W * .0005) / (W * .0032), 0, 1), niz); g = M > .02
dl = np.where(g, m[..., 1] / np.maximum(M, .02), 0); sl = np.where(g, m[..., 2] / np.maximum(M, .02), .5); dl = fill(dl[..., None], M)[..., 0]; sl = fill(sl[..., None], M)[..., 0]
# тень от волос на накидке: фигура, где волосы есть, но камере не видны
hb = sum(lit('ten', f) for f in F).mean(-1); tb = sum(T.values()).mean(-1); sh = np.clip(blur((hb / np.maximum(tb, 1e-3))[..., None], 5)[..., 0], .1, 1); sh = np.where(Ta > .9, sh, 1)
# в слое только волосы: цвет — это свет, делённый на закрытие. Там, где волосы редкие, берём его у соседних сплошных
TR = np.clip((nd.minimum_filter(blur(M[..., None], 3)[..., 0], round(W * .011)) - .7) / .25, 0, 1); C = {}
for k in 'ab':
    for f in F: v = lit(k, f) / np.maximum(M, .05)[..., None]; C[k + f] = np.maximum(v * TR[..., None] + fill(v, np.maximum(TR, 1e-3)) * (1 - TR)[..., None], 0)
mx = float(max(np.percentile(v[M > .5], 99.8) for v in C.values())); tm = float(np.percentile(sum(T.values()), 99.9)); G = 1 / 2.4; kb = {}
for sfx, w, q in (('', min(1100, W), 84), ('s', min(700, W), 82)):
    h = round(w * H / W); n = 0
    for k, v in C.items(): n += jpg(res((np.clip(v, 0, mx) / mx) ** G, w, h).clip(0, 1), f'{DST}/{k}{sfx}.jpg', q)
    n += jpg(res((np.clip(sum(T.values()), 0, tm) / tm) ** G, w, h).clip(0, 1), f'{DST}/t{sfx}.jpg', 88); n += jpg(res(np.stack([M, dl, sl], -1), w, h).clip(0, 1), f'{DST}/m{sfx}.jpg', 90); n += jpg(res(np.stack([Ta, sh, Ta * 0], -1), w, h).clip(0, 1), f'{DST}/f{sfx}.jpg', 90); kb[sfx or 'пк'] = n // 1024
rows = np.where((M > .5).sum(1) > W * .03)[0]; json.dump({'mx': round(mx, 4), 'tm': round(tm, 4), 'top': round(1 - rows[0] / H, 4), 'bot': round(1 - rows[-1] / H, 4), 'w': W, 'h': H}, open(f'{DST}/meta.json', 'w')); print(kb, 'КБ', open(f'{DST}/meta.json').read())
