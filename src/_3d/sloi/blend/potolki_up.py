"""Потолки: слои света из EXR → картинки для браузера.
   a — всё включено (цвет и рельеф, гамма 2.4, белое = AMAX), r1…r4 — доля каждой лампы (по три в картинке; последняя — маска полотна для звёзд), d — день из окна.
   python potolki_up.py <папка EXR> <папка вывода>"""
import sys, json
from lib import *
from PIL import Image
SRC_, DST = sys.argv[1], sys.argv[2]; os.makedirs(DST, exist_ok=True)
N = [f's{i}' for i in range(8)] + ['lu', 'ko', 'to']; AMAX, DMAX = 6.0, 4.0
GAIN = {'lu': 1.0, 'ko': .8, 'to': 2.2, **{f's{i}': 3.0 for i in range(8)}}  # во сколько раз ярче, чем в съёмке, чтобы вместе смотрелись верно
W1, W2 = 2800, 2400
base = None; meta = {}


def size(a, w, h=None):
    h = h or round(a.shape[0] * w / a.shape[1])
    if a.shape[1] == w: return a
    return np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32), 'F').resize((w, h), Image.HAMMING if w < a.shape[1] else Image.BICUBIC)) for i in range(a.shape[2])], -1)


def share(r, A, w):
    """доли ламп в меньшем размере. Рядом с горящей лампой доля чужого света не должна затечь на неё: иначе выключенная лампа получает светлый ободок"""
    h, W = A.shape[:2]; o = size(r, w); H_, lim = o.shape[0], r.copy(); hot = lum(A) > 1.15; lim[~hot] = 9
    q = -size_max(-lim, w, H_); dom = o.argmax(-1); cut = np.minimum(o, q); lost = (o - cut).sum(-1); np.put_along_axis(cut, dom[..., None], np.take_along_axis(o, dom[..., None], -1) + lost[..., None], -1); return cut.clip(0, 1)


def size_max(a, w, h):
    """наибольшее значение вокруг каждой точки маленькой картинки (с запасом в одну точку)"""
    H0, W0 = a.shape[:2]; o = np.full((h, w, a.shape[2]), -np.inf, np.float32); ys, xs = np.arange(H0) * h // H0, np.arange(W0) * w // W0
    np.maximum.at(o, (ys[:, None], xs[None]), a)
    for ax in (0, 1): o = np.maximum(o, np.maximum(np.roll(o, 1, ax), np.roll(o, -1, ax)))
    return o


for f in ('gl', 'mat', 'sat', 'tex', 'star'):
    p = f'{SRC_}/pot-{f}.exr'
    if not os.path.exists(p): print('нет', p); continue
    L = exr(p); C = {n: np.maximum(clean(L['Combined_' + n], L), 0) * GAIN[n] for n in N}; D = np.maximum(clean(L['Combined_day'], L), 0); Z = L['Combined_zv'][..., :1].clip(0, 1)
    if f == 'gl': base = (C, D, Z)
    elif f != 'star':  # снят только потолок: ниже него комната из глянца, стык по строке, где потолка уже нет
        a = L['Combined'].sum(-1).max(1) > 0; y = int(np.argmin(a)) if not a.all() else len(a); k = 24
        m = np.clip((y - 4 - np.arange(len(a))) / k, 0, 1)[:, None, None].astype(np.float32)
        C = {n: C[n] * m + base[0][n] * (1 - m) for n in N}; D = D * m + base[1] * (1 - m); Z = base[2]
    A = sum(C.values()) + 1e-5; la = lum(A)[..., None]; R_ = np.concatenate([np.clip(lum(C[n])[..., None] / la, 0, 1) for n in N], -1)
    meta[f] = {'m': [round(float(np.minimum(lum(C[n]), 3).mean()), 4) for n in N] + [0], 'd': round(float(np.minimum(lum(D), 3).mean()), 4)}
    for tag, wa, wr, wd in (('', W1, W1 // 2, 2000), ('m', W2, 1200, 1600)):
        kb = jpg(size((np.clip(A, 0, AMAX) / AMAX) ** (1 / 2.4), min(wa, A.shape[1])).clip(0, 1), f'{DST}/{f}{tag}-a.jpg', 90)
        q = np.concatenate([share(R_, A, min(wr, A.shape[1])), size(Z, min(wr, A.shape[1])).clip(0, 1)], -1)
        for i in range(4): kb += jpg(np.sqrt(q[..., i * 3:i * 3 + 3]), f'{DST}/{f}{tag}-r{i + 1}.jpg', 92)
        kb += jpg(size((np.clip(D, 0, DMAX) / DMAX) ** (1 / 2.4), min(wd, A.shape[1])).clip(0, 1), f'{DST}/{f}{tag}-d.jpg', 86, 2)
        print(f, tag or 'пк', kb // 1024, 'КБ', flush=True)
json.dump(meta, open(f'{DST}/meta.json', 'w')); print(meta)
