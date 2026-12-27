"""Выкройки четырёх вещей для сцены «Проверьте ткань» (магазин одежды): сетка для расчёта ткани и гладкая сетка для показа.
Запуск: python vykrojka.py ../k/tkan  → veshi-<вещь>.bin, veshi.json
Координаты в метрах: x от середины, y вниз от точки, где плечо сходится с воротом. Правая половина рисуется кривыми, левая зеркальная.
Метки линий: n горловина спереди, b горловина сзади, s плечо, c закрытый край (бок, рукав), o открытый край (низ, манжета)."""
import json, sys
import numpy as np
from scipy.spatial import Delaunay
H = .0195
Q = 20000

def bez(p, n=24):
    p = np.array(p, float); t = np.linspace(0, 1, n + 1)[:, None]
    if len(p) == 2: return p[0] * (1 - t) + p[1] * t
    if len(p) == 3: return p[0] * (1 - t) ** 2 + 2 * p[1] * t * (1 - t) + p[2] * t * t
    return p[0] * (1 - t) ** 3 + 3 * p[1] * t * (1 - t) ** 2 + 3 * p[2] * t * t * (1 - t) + p[3] * t ** 3

# каждая вещь: линии правой половины по порядку от середины ворота до середины низа, задняя горловина, швы
G = {
 'futbolka': dict(
  back=[(0, .014), (.045, .014), (.082, .012), (.092, 0)],
  neck=[(0, .092), (.058, .092), (.088, .052), (.092, 0)],
  path=[('s', [(.092, 0), (.14, .018), (.195, .038), (.238, .058)]),
        ('c', [(.238, .058), (.306, .094), (.354, .180), (.384, .285)]),
        ('o', [(.384, .285), (.292, .345)]),
        ('c', [(.292, .345), (.286, .315), (.280, .290), (.270, .270)]),
        ('c', [(.270, .270), (.265, .42), (.268, .60), (.276, .742)]),
        ('o', [(.276, .742), (.18, .756), (.09, .758), (0, .758)])],
  seams=[[(.238, .058), (.218, .12), (.226, .21), (.270, .270)]]),
 'svitshot': dict(
  back=[(0, .012), (.045, .012), (.084, .010), (.094, 0)],
  neck=[(0, .078), (.060, .078), (.090, .046), (.094, 0)],
  path=[('s', [(.094, 0), (.145, .020), (.205, .042), (.255, .066)]),
        ('c', [(.255, .066), (.345, .105), (.415, .265), (.446, .400)]),
        ('c', [(.446, .400), (.470, .500), (.482, .560), (.472, .628)]),
        ('c', [(.472, .628), (.462, .640), (.458, .665), (.456, .692)]),
        ('o', [(.456, .692), (.376, .690)]),
        ('c', [(.376, .690), (.376, .660), (.374, .640), (.366, .625)]),
        ('c', [(.366, .625), (.352, .500), (.334, .400), (.300, .305)]),
        ('c', [(.300, .305), (.304, .42), (.310, .56), (.308, .635)]),
        ('c', [(.308, .635), (.288, .650), (.280, .670), (.278, .700)]),
        ('o', [(.278, .700), (.18, .706), (.09, .708), (0, .708)])],
  seams=[[(.255, .066), (.236, .14), (.248, .24), (.300, .305)], [(.476, .632), (.366, .628)], [(.308, .637), (.20, .644), (.10, .646), (0, .646)]]),
 'bryuki': dict(
  back=[(0, -.016), (.07, -.016), (.14, -.008), (.192, 0)],
  neck=[(0, .012), (.07, .012), (.14, .008), (.192, 0)],
  path=[('c', [(.192, 0), (.196, .015), (.197, .028), (.198, .042)]),
        ('c', [(.198, .042), (.232, .12), (.246, .20), (.246, .29)]),
        ('c', [(.246, .29), (.244, .55), (.224, .82), (.212, 1.04)]),
        ('o', [(.212, 1.04), (.166, 1.046), (.12, 1.046), (.074, 1.042)]),
        ('c', [(.074, 1.042), (.066, .80), (.048, .55), (.012, .335)]),
        ('c', [(.012, .335), (.008, .322), (.004, .316), (0, .314)])],
  seams=[[(.198, .042), (.14, .050), (.07, .054), (0, .054)]]),
 'vetrovka': dict(
  back=[(0, -.074), (.04, -.074), (.078, -.070), (.088, -.058)],
  neck=[(0, -.030), (.035, -.032), (.070, -.046), (.088, -.058)],
  path=[('c', [(.088, -.058), (.092, -.040), (.094, -.020), (.098, 0)]),
        ('s', [(.098, 0), (.150, .020), (.210, .044), (.262, .070)]),
        ('c', [(.262, .070), (.360, .112), (.432, .275), (.464, .410)]),
        ('c', [(.464, .410), (.490, .510), (.500, .575), (.488, .650)]),
        ('c', [(.488, .650), (.480, .660), (.476, .672), (.475, .690)]),
        ('o', [(.475, .690), (.386, .688)]),
        ('c', [(.386, .688), (.386, .670), (.384, .655), (.378, .645)]),
        ('c', [(.378, .645), (.364, .515), (.348, .420), (.312, .322)]),
        ('c', [(.312, .322), (.318, .44), (.324, .57), (.322, .650)]),
        ('c', [(.322, .650), (.310, .662), (.304, .675), (.302, .692)]),
        ('o', [(.302, .692), (.20, .698), (.10, .700), (0, .700)])],
  seams=[[(.262, .070), (.242, .15), (.256, .25), (.312, .322)], [(.098, 0), (.080, .030), (.045, .050), (0, .052)], [(0, .205), (.243, .205)],
         [(.488, .655), (.378, .652)], [(.322, .657), (.21, .664), (.10, .666), (0, .666)]]),
}

def resample(p, h):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = max(1, round(d[-1] / h)); s = np.linspace(0, d[-1], n + 1)
    return np.c_[np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])]

def seg_dist(P, L):
    """расстояние от точек до ломаной и длина вдоль неё"""
    a, b = L[:-1], L[1:]; d = b - a; q = (d ** 2).sum(1); q[q < 1e-14] = 1e-14
    t = np.clip(((P[:, None] - a) * d).sum(2) / q, 0, 1); r = np.hypot(*np.moveaxis(P[:, None] - a - t[..., None] * d, 2, 0)); i = r.argmin(1); k = np.arange(len(P))
    s = np.r_[0, np.cumsum(np.sqrt(q))]; return r[k, i], s[i] + t[k, i] * np.sqrt(q[i])

def inside(P, poly):
    x, y = P.T; a, b = poly, np.roll(poly, -1, 0); r = np.zeros(len(P), bool)
    for (x0, y0), (x1, y1) in zip(a, b):
        if y0 == y1: continue
        r ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return r

mir = lambda p: np.c_[-p[:, 0], p[:, 1]]
def build(name, g):
    back, neck = bez(g['back']), bez(g['neck']); path = [(t, bez(p)) for t, p in g['path']]
    # точки по краю с одинаковым шагом
    feat = [('b', resample(back, H * .8))] + [(t, resample(p, H)) for t, p in path]
    outer = np.vstack([f[1][:-1] for f in feat] + [feat[-1][1][-1:]])
    inn = [resample(neck, H * .8)] + [resample(bez(s), H) for s in g['seams']]
    half = [*[p for _, p in feat], *inn]
    pts = np.vstack([np.vstack([p, mir(p)]) for p in half]); pts = pts[np.unique(np.round(pts, 5), axis=0, return_index=True)[1]]
    # слишком близкие точки швов убрать, край главнее
    edge = np.vstack([outer, mir(outer)]); keep = [np.round(q, 5) for q in np.unique(np.round(edge, 5), axis=0)]
    ne = np.vstack([np.vstack([p, mir(p)]) for p in inn[:1]]); K = np.array(keep)
    for grp in (ne, *[np.vstack([p, mir(p)]) for p in inn[1:]]):
        for q in grp:
            if np.hypot(*(K - q).T).min() > H * .55: K = np.vstack([K, q])
    fixed = K
    lo, hi = outer.min(0), outer.max(0); poly = np.vstack([outer, mir(outer)[::-1]])
    rs = np.random.default_rng(3); X, Y = np.meshgrid(np.arange(-hi[0], hi[0], H), np.arange(lo[1], hi[1], H * .866)); X[1::2] += H / 2; C = np.c_[X.ravel(), Y.ravel()]; C += rs.normal(0, H * .06, C.shape)
    C = C[inside(C, poly)]; C = C[[np.hypot(*(fixed - q).T).min() > H * .72 for q in C]]
    nf = len(fixed); P = np.vstack([fixed, C])
    def tri(P):
        T = Delaunay(P).simplices; c = P[T].mean(1); T = T[inside(c, poly)]; a = P[T]; u, v = a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]; ar = u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; T[ar < 0] = T[ar < 0][:, ::-1]; return T[np.abs(ar) > 2e-6]
    for _ in range(12):
        T = tri(P); s = np.zeros_like(P); n = np.zeros(len(P))
        for i, j in ((0, 1), (1, 2), (2, 0)): np.add.at(s, T[:, i], P[T[:, j]]); np.add.at(s, T[:, j], P[T[:, i]]); np.add.at(n, T[:, i], 1); np.add.at(n, T[:, j], 1)
        m = np.arange(len(P)) >= nf; P[m] = P[m] * .4 + (s / np.maximum(n, 1)[:, None])[m] * .6
    T = tri(P); used = np.unique(T); re = -np.ones(len(P), int); re[used] = np.arange(len(used)); P = P[used]; T = re[T]
    # y на экране вниз: обход против часовой для зрителя спереди
    T = T[:, ::-1]
    E = {}
    for k, t in enumerate(T):
        for i in range(3): a, b = t[i], t[(i + 1) % 3]; E.setdefault((min(a, b), max(a, b)), []).append(t[(i + 2) % 3])
    ed = sorted(E); ix = {e: i for i, e in enumerate(ed)}; te = np.array([[ix[(min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3]))] for i in range(3)] for t in T])
    nk = np.vstack([resample(neck, H * .8), ]); nk = np.vstack([mir(nk)[::-1][:-1], nk]); dn = seg_dist(P, nk)[0]
    bd = np.array([len(E[e]) == 1 for e in ed]); mid = np.array([(P[a] + P[b]) / 2 for a, b in ed]); cr = ~bd & (seg_dist(mid, nk)[0] < .0012) & np.array([dn[a] < 1e-3 and dn[b] < 1e-3 for a, b in ed])
    kind = np.where(bd, 1, np.where(cr, 2, 0))
    # перёд: всё, что ниже передней горловины
    fp = np.vstack([neck[::-1], np.vstack([p for _, p in path])]); fpoly = np.vstack([nk, np.vstack([p[1:] for _, p in path])[:], mir(np.vstack([p[1:] for _, p in path]))[::-1]])
    front = inside(P[T].mean(1), fpoly)
    # уголки не сглаживать
    corner = np.zeros(len(P), int); ends = [back[-1]] + [p[-1] for _, p in path[:-1]]; tg = [back] + [p for _, p in path]
    for a, b, q in zip(tg[:-1], tg[1:], ends):
        u, v = a[-1] - a[-2], b[1] - b[0]; c = (u @ v) / np.hypot(*u) / np.hypot(*v)
        if c < .8: corner[np.hypot(*(np.abs(P * [1, 1]) * [1, 1] - np.abs(q) * [1, np.sign(q[1]) or 1]).T) < 1e-3] = 1; corner[np.hypot(P[:, 0] - q[0], P[:, 1] - q[1]) < 1e-3] = 1; corner[np.hypot(P[:, 0] + q[0], P[:, 1] - q[1]) < 1e-3] = 1
    P1 = np.vstack([P, mid]); A = np.c_[np.abs(P1[:, 0]), P1[:, 1]]
    lin = lambda tag: [p for t, p in path if t in tag]
    dc = np.min([seg_dist(A, p)[0] for p in lin('cs')], 0); O = [seg_dist(A, p) for p in lin('o')]; do = np.min([o[0] for o in O], 0); ar = np.choose(np.argmin([o[0] for o in O], 0), [o[1] for o in O])
    N1 = seg_dist(A, neck); ds = np.min([seg_dist(A, bez(s))[0] for s in g['seams']], 0); db = seg_dist(A, back)[0]
    fl = np.zeros(len(P), int); fl[seg_dist(np.c_[np.abs(P[:, 0]), P[:, 1]], np.vstack(lin('s')) if lin('s') else np.array([[9, 9], [9, 9.1]]))[0] < 1e-3] = 1
    fl |= corner * 2; ea = np.array(ed); op = np.array([(E[e] + [65535])[:2] for e in ed])
    q = lambda a: np.clip(np.round(np.asarray(a) * Q), -32767, 32767).astype('<i2')
    parts = [q(P).ravel(), fl.astype('<i2'), T.astype('<u2').ravel(), te.astype('<u2').ravel(), front.astype('<i2'), ea.astype('<u2').ravel(), op.astype('<u2').ravel(), kind.astype('<i2'), q(np.c_[dc, do, N1[0], ds, ar, N1[1], db]).ravel()]
    l = np.array([np.hypot(*(P[a] - P[b])) for a, b in ed]); print(name, 'точек', len(P), 'граней', len(T), 'рёбер', len(ed), 'длина %.1f…%.1f мм' % (l.min() * 1e3, l.max() * 1e3), 'край', bd.sum(), 'ворот', cr.sum(), 'углы', corner.sum(), 'плечо', (fl & 1).sum())
    # швы отрезками: по ним строчку рисует сама картинка, без лесенки сетки
    S = []
    for s in g['seams']:
        L = bez(s, 8 if np.ptp(np.array(s)[:, 0]) > .02 and np.ptp(np.array(s)[:, 1]) > .02 else 3 if len(s) > 2 else 1); S += [[round(float(v), 4) for v in (*u, *w)] for u, w in zip(L[:-1], L[1:])]
    return dict(n=len(P), t=len(T), e=len(ed), box=[round(float(v), 4) for v in (hi[0], lo[1], hi[1])], s=S), b''.join(p.tobytes() for p in parts), (P, T, front, kind, ea)

if __name__ == '__main__':
    out = sys.argv[1]; J, B = {}, b''
    pics = {}
    for k, g in G.items():
        j, b, pics[k] = build(k, g); J[k] = j; open(f'{out}/veshi-{k}.bin', 'wb').write(b); B += b
    json.dump(dict(q=Q, g=J), open(out + '/veshi.json', 'w'), separators=(',', ':')); print(len(B) // 1024, 'КБ')
    if len(sys.argv) > 2:
        from PIL import Image, ImageDraw
        im = Image.new('RGB', (2000, 1150), 'white'); d = ImageDraw.Draw(im)
        for n, (P, T, fr, kd, ea) in enumerate(pics.values()):
            s = lambda p: (250 + n * 500 + p[0] * 480, 90 + p[1] * 900 * .53 * 1.0)
            for t, f in zip(T, fr): d.polygon([s(P[i]) for i in t], outline=(150, 150, 150), fill=(232, 240, 250) if f else (250, 225, 215))
            for (a, b), k in zip(ea, kd):
                if k: d.line([s(P[a]), s(P[b])], fill=(200, 30, 30) if k == 1 else (30, 60, 220), width=2)
        im.crop((0, 0, 2000, 640)).save(sys.argv[2])
