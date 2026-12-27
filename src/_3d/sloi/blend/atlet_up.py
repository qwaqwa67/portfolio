"""Тело для «Что работает» (фитнес): модель MakeHuman (CC0) → гладкий бесполый манекен, 26 костей, карта мышц.
python -I atlet_up.py <папка с base.obj, rig.mhskel, w.mhw, *.target> <куда: k/atlet>"""
import json
import sys

import bpy
import numpy as np

SRC, OUT = sys.argv[-2:]
V, F, g = [], [], ''
for l in open(f'{SRC}/base.obj'):
    if l.startswith('v '):
        V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '):
        g = l.split()[1]
    elif l.startswith('f ') and g == 'body':
        F.append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
V = np.array(V)
for n, k in (('caucasian-female-young', .4), ('universal-female-young-maxmuscle-averageweight', .30), ('universal-male-young-maxmuscle-averageweight', .76)):
    for l in open(f'{SRC}/{n}.target'):
        if l[0] != '#' and l.strip():
            i, x, y, z = l.split()
            V[int(i)] += k * np.array([float(x), float(y), float(z)])
rig = json.load(open(f'{SRC}/rig.mhskel'))
J = {k: V[i].mean(0) for k, i in rig['joints'].items()}
BN = rig['bones']
head, tail = (lambda b: J[BN[b]['head']]), (lambda b: J[BN[b]['tail']])
# ----- 26 костей вместо 163
NM = ['pelvis', 'sp1', 'sp2', 'chest', 'neck', 'head']
LM = ['clav', 'uarm', 'farm', 'hand', 'fa', 'fb', 'thigh', 'shin', 'foot', 'toe']
names = NM + [x + '.L' for x in LM] + [x + '.R' for x in LM]
KEY = {'root': 'pelvis', 'pelvis': 'pelvis', 'spine05': 'sp1', 'spine04': 'sp1', 'spine03': 'sp2', 'spine02': 'chest', 'spine01': 'chest', 'neck01': 'neck', 'neck02': 'neck', 'neck03': 'neck', 'head': 'head', 'clavicle': 'clav',
       'shoulder01': 'uarm', 'upperarm01': 'uarm', 'upperarm02': 'uarm', 'lowerarm01': 'farm', 'lowerarm02': 'farm', 'wrist': 'hand', 'upperleg01': 'thigh', 'upperleg02': 'thigh', 'lowerleg01': 'shin', 'lowerleg02': 'shin', 'foot': 'foot'}


def to(b):
    s = b[-2:] if b[-2:] in ('.L', '.R') else ''
    q = b[:-2] if s else b
    if q.startswith('finger'):
        a, k = q[6:].split('-')
        return ('hand' if a == '1' else 'fa' if k == '1' else 'fb') + s
    if q.startswith('metacarpal'):
        return 'hand' + s
    if q.startswith('toe'):
        return 'toe' + s
    if q in KEY:
        k = KEY[q]
        return k + s if k in LM else k
    return to(BN[b]['parent'])


W = np.zeros((len(V), len(names)))
for b, l in json.load(open(f'{SRC}/w.mhw'))['weights'].items():
    k = names.index(to(b))
    for i, w in l:
        W[i, k] += w
HD = {'pelvis': head('root'), 'sp1': head('spine05'), 'sp2': head('spine03'), 'chest': head('spine02'), 'neck': head('neck01'), 'head': head('head')}
for s in ('.L', '.R'):
    HD.update({'clav' + s: head('clavicle' + s), 'uarm' + s: head('upperarm01' + s), 'farm' + s: head('lowerarm01' + s), 'hand' + s: head('wrist' + s), 'fa' + s: head('finger3-1' + s), 'fb' + s: head('finger3-2' + s),
               'thigh' + s: head('upperleg01' + s), 'shin' + s: head('lowerleg01' + s), 'foot' + s: head('foot' + s), 'toe' + s: head('toe3-1' + s)})
TT = {s: tail('finger3-3' + s) for s in ('.L', '.R')}
used = np.unique(np.concatenate([np.array(f) for f in F]))
re = -np.ones(len(V), int)
re[used] = np.arange(len(used))
v = V[used].copy()
w = W[used]
w /= w.sum(1, keepdims=True)
F = [[int(re[i]) for i in f] for f in F]
E = np.unique(np.sort(np.array([(f[i], f[(i + 1) % len(f)]) for f in F for i in range(len(f))]), 1), axis=0)
deg = np.bincount(E.ravel(), minlength=len(v)).astype(float)


def lap(a):
    s = np.zeros_like(a)
    np.add.at(s, E[:, 0], a[E[:, 1]])
    np.add.at(s, E[:, 1], a[E[:, 0]])
    return s / deg[:, None]


ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
bi = names.index
# ----- манекен: лицо, грудь и пах сглажены
top = v[:, 1].max()
hy = HD['head'][1]
hipy = HD['thigh.L'][1]
fr = v[:, 2]
face = w[:, bi('head')] * ss(v[:, 1], hy - .2, hy + .3)
bust = w[:, bi('chest')] * ss(v[:, 2], .2, .8) + w[:, bi('sp2')] * ss(v[:, 2], .3, .9) * .5
gro = (w[:, bi('pelvis')] + .5 * w[:, bi('thigh.L')] + .5 * w[:, bi('thigh.R')]) * ss(np.abs(v[:, 0]), 1.3, .7) * ss(np.abs(v[:, 1] - hipy + .1), 1.9, 1.2)
k = np.clip(.022 + face * .4 + bust * .95 + gro, 0, 1)[:, None]
for it in range(130):
    v += (lap(v) - v) * k * .55
    if it % 2:
        v -= (lap(v) - v) * k * .12
# ----- бесполый манекен: на груди, животе и в паху нет ни сосков, ни пупка, ни складок.
# Обычное сглаживание оставляет на месте соска острый пик (там сходятся кольца сетки), поэтому перед туловища
# заменяется гладким листом, который натянут по остальным точкам: соски, пупок и пах в расчёт не берутся
from scipy.interpolate import RBFInterpolator
near2 = lambda p, r: np.hypot(v[:, 0] - p[0], v[:, 1] - p[1]) < r
bod = sum(w[:, bi(n)] for n in ('chest', 'sp2', 'sp1', 'pelvis')) + .5 * (w[:, bi('thigh.L')] + w[:, bi('thigh.R')])
Fc = np.array([(f[0], f[1], f[2]) for f in F] + [(f[0], f[2], f[-1]) for f in F if len(f) > 3])
nr = np.zeros_like(v)
fn = np.cross(v[Fc[:, 1]] - v[Fc[:, 0]], v[Fc[:, 2]] - v[Fc[:, 0]])
for i in range(3):
    np.add.at(nr, Fc[:, i], fn)
nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9)
tp = tail('breast.L')
zone = (bod > .5) & (fr > .1) & (nr[:, 2] > .12) & (v[:, 1] < HD['neck'][1] - .35) & (v[:, 1] > hipy - .75) & (np.abs(v[:, 0]) < 1.6)
bad = np.zeros(len(v), bool)
for s_ in (1, -1):
    bad |= near2((tp[0] * s_, tp[1]), .62)
bad |= (np.abs(v[:, 0]) < .6) & (np.abs(v[:, 1] - HD['sp2'][1]) < .7) | (np.abs(v[:, 0]) < .5) & (v[:, 1] < hipy + .5)
ok = zone & ~bad
print('сосок', np.round(tp, 2), 'опорных точек', ok.sum(), 'в зоне', zone.sum())
lst = RBFInterpolator(v[ok][:, :2], v[ok][:, 2], kernel='thin_plate_spline', smoothing=.02)
zn = v[:, 2].copy()
zn[zone] = lst(v[zone][:, :2])
e_ = zone.astype(float)
for it in range(6):  # край листа сходит на нет
    e_ = np.minimum(e_, np.clip(e_ + lap(e_[:, None])[:, 0] - e_, 0, 1) * .5 + e_ * .5)
e_ = np.where(bad & zone, 1, ss(e_, .35, .95))
v[:, 2] += (zn - v[:, 2]) * e_
k = np.clip(bod * ss(fr, .1, .5), 0, 1)[:, None] * .5
for it in range(10):
    v += (lap(v) - v) * k * .5
# талия и бёдра без женского изгиба, между ягодицами нет складки
U = (v[:, 1] - v[:, 1].min()) / (v[:, 1].max() - v[:, 1].min()) * 1.74
tw = np.clip(bod, 0, 1)
v[:, 0] *= 1 + tw * (.17 * np.exp(-((U - 1.165) / .085) ** 2) - .035 * np.exp(-((U - .95) / .075) ** 2))
k = np.clip(bod * ss(-nr[:, 2], -.1, .3) * ss(np.abs(v[:, 0]), .95, .45) * ss(v[:, 1], hipy - .5, hipy) * ss(v[:, 1], hipy + 2.4, hipy + 1.4), 0, 1)[:, None]
for it in range(60):
    v += (lap(v) - v) * k * .55
H = v[:, 1].min()
S = 1.74 / (top - H)  # рост 1,74 м
mv = lambda p: (np.asarray(p) - [0, H, 0]) * S
# ----- упрощение сетки (лицо и кисти сильнее), веса берутся у ближайшей исходной вершины
me = bpy.data.meshes.new('a')
me.from_pydata(mv(v).tolist(), [], F)
ob = bpy.data.objects.new('a', me)
bpy.context.scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob
vg = ob.vertex_groups.new(name='k')
cost = np.clip(1 - .75 * w[:, bi('head')] - .55 * sum(w[:, bi(n + s)] for n in ('hand', 'fa', 'fb', 'toe', 'foot') for s in ('.L', '.R')), .05, 1)
for i, c in enumerate(cost):
    vg.add([i], float(c), 'REPLACE')
m = ob.modifiers.new('d', 'DECIMATE')
m.ratio = .42
m.vertex_group = 'k'
m.vertex_group_factor = 1
m.invert_vertex_group = True
m.use_symmetry = True
m.symmetry_axis = 'X'
m.use_collapse_triangulate = True
dg = bpy.context.evaluated_depsgraph_get()
em = ob.evaluated_get(dg).to_mesh()
em.calc_loop_triangles()
P = np.array([x.co for x in em.vertices])
N = np.array([x.normal for x in em.vertices])
T = np.array([t.vertices for t in em.loop_triangles])
A = mv(v)
near = np.concatenate([np.argmin(((P[i:i + 400, None] - A[None]) ** 2).sum(-1), 1) for i in range(0, len(P), 400)])
w = w[near]
hd = {k: mv(p) for k, p in HD.items()}
# ----- карта мышц: где на теле и куда смотрит поверхность
x, y, z = P.T
nx, ny, nz = N.T
ax = np.abs(x)
nout = nx * np.sign(x)
WL = lambda n: w[:, bi(n + '.L')] + w[:, bi(n + '.R')]
tor = w[:, 0] + w[:, 1] + w[:, 2] + w[:, 3]
hip, knee, ank, sh, cr, el = hd['thigh.L'], hd['shin.L'], hd['foot.L'], hd['uarm.L'], hd['sp1'], hd['farm.L']
al = np.linalg.norm(np.stack([ax - sh[0], y - sh[1]]), axis=0) / np.linalg.norm(el[:2] - sh[:2])  # 0 плечо … 1 локоть
ch = hd['chest'][1]
nk = hd['neck'][1]
print({k: np.round(p, 3).tolist() for k, p in hd.items() if not k.endswith('.R')})
band = lambda t, a, b, s: ss(t, a - s, a + s) * ss(t, b + s, b - s)
th = WL('thigh')
M = {
    'kvad': th * ss(nz, -.15, .35) * ss(nout, -.75, -.25) * band(y, knee[1] + .05, hip[1] - .02, .035),
    'biceps_bedra': th * ss(-nz, .05, .5) * band(y, knee[1] + .02, hip[1] - .10, .04),
    'privod': th * ss(-nout, .35, .8) * band(y, knee[1] + .16, hip[1] - .05, .05),
    'yagod': (w[:, 0] + th) * ss(-nz, -.1, .4) * band(y, hip[1] - .075, hip[1] + .125, .035) * ss(ax, .0, .035),
    'ikry': WL('shin') * ss(-nz, -.25, .35) * band(y, ank[1] + .17, knee[1] - .02, .04),
    'press': tor * ss(nz, .25, .6) * ss(ax, .088, .066) * band(y, hip[1] + .035, ch + .005, .03),
    'kosye': tor * ss(np.abs(nout), .35, .8) * band(y, hip[1] + .10, ch + .015, .03),
    'grud': (tor + WL('uarm') + WL('clav')) * ss(nz, .1, .5) * band(y, ch + .055, nk - .055, .025) * ss(ax, .195, .165) * ss(ax, .0, .02),
    'shir': (tor + WL('clav')) * ss(-nz, -.35, .25) * band(y, cr[1] + .13, ch + .12, .04) * ss(ax, .03, .07),
    'poyas': tor * ss(-nz, .2, .6) * ss(ax, .075, .05) * band(y, hip[1] + .12, ch + .01, .035),
    'verh': (tor + WL('clav') + w[:, 4]) * ss(-nz + ny * .4, .1, .5) * band(y, ch + .13, nk + .02, .03) * ss(ax, .17, .12),
    'delta': (WL('uarm') + WL('clav')) * ss(al, .52, .40) * ss(ax, sh[0] - .045, sh[0] - .01) * ss(ny + np.abs(nout) + np.abs(nz) * .6, .1, .6),
    'bic': WL('uarm') * ss(nz, -.05, .4) * band(al, .42, .93, .07),
    'tri': WL('uarm') * ss(-nz, -.05, .4) * band(al, .36, .93, .07),
}
Mn = list(M)
mm = np.stack([M[k] for k in Mn], 1)
i1 = mm.argmax(1)
w1 = mm.max(1)
print({k: int((mm[:, i] > .5).sum()) for i, k in enumerate(Mn)})
# ----- линии вокруг тела: число вдоль ноги, туловища, руки
fl = np.zeros(len(P))
for k in ('pelvis', 'sp1', 'sp2', 'chest', 'neck', 'head'):
    fl += w[:, bi(k)] * y
for s, q in (('.L', 1), ('.R', -1)):
    d = hd['farm' + s] - hd['uarm' + s]
    d /= np.linalg.norm(d)
    a = hd['uarm' + s]
    for k in ('clav', ):
        fl += w[:, bi(k + s)] * y
    for k in ('uarm', 'farm', 'hand', 'fa', 'fb'):
        fl += w[:, bi(k + s)] * (a[1] - (P - a) @ d)  # к кисти убывает, как и высота: на плече линии не обрываются
    for k in ('thigh', 'shin', 'foot', 'toe'):
        fl += w[:, bi(k + s)] * y
# шаг между линиями одинаковый по всему телу: наклон поля выравнивается, поле восстанавливается по наклону (уравнение Пуассона)
import scipy.sparse as sp
from scipy.sparse.linalg import splu
p0, p1, p2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
fnn = np.cross(p1 - p0, p2 - p0)
ar2 = np.maximum(np.linalg.norm(fnn, axis=1), 1e-10)
fnn = fnn / ar2[:, None]
gb = [np.cross(fnn, e) / ar2[:, None] for e in (p2 - p1, p0 - p2, p1 - p0)]  # наклон каждой из трёх вершин
G_ = [sp.csr_matrix((np.concatenate([gb[k][:, c] for k in range(3)]), (np.tile(np.arange(len(T)), 3), np.concatenate([T[:, k] for k in range(3)]))), (len(T), len(P))) for c in range(3)]
Ar = sp.diags(ar2 / 2)
Lp = sum(g_.T @ Ar @ g_ for g_ in G_)
lu = splu((Lp + sp.diags(np.full(len(P), 2e-5))).tocsc())
f0 = fl.copy()
for it in range(14):
    gr = np.stack([g_ @ fl for g_ in G_], 1)
    ln = np.linalg.norm(gr, axis=1, keepdims=True)
    gr *= np.clip(ln, .82, 1.12) / np.maximum(ln, .06)
    fl = lu.solve(sum(g_.T @ (Ar @ gr[:, c]) for c, g_ in enumerate(G_)) + 2e-5 * f0)
ln = np.linalg.norm(np.stack([g_ @ fl for g_ in G_], 1), axis=1)
print('наклон поля: 2, 10, 50, 98 %', np.percentile(ln, [2, 10, 50, 98]).round(2))
fl += .06 - min(0, fl.min())
o = np.argsort(-w, 1)[:, :4]
q = np.take_along_axis(w, o, 1)
q /= q.sum(1, keepdims=True)
q8 = np.round(q * 255).astype(int)
q8[:, 0] += 255 - q8.sum(1)
nv, nt = len(P), len(T)
print('вершин', nv, 'граней', nt)
b = np.zeros((nv, 9), np.int16)
b[:, :3] = np.round(P * 16000)
b[:, 3] = np.round(fl * 16000)
b[:, 4:7] = np.round(N * 32000)
b[:, 7] = i1
b[:, 8] = np.round(w1.clip(0, 1) * 32000)
with open(f'{OUT}/telo.bin', 'wb') as f:
    f.write(np.array([nv, nt], np.uint32).tobytes())
    f.write(b.tobytes())
    f.write(T.astype(np.uint16).tobytes())
    f.write(o.astype(np.uint8).tobytes())
    f.write(q8.astype(np.uint8).tobytes())
kn = (HD_kn := head('finger5-1.L') - head('finger2-1.L')) / np.linalg.norm(HD_kn)
json.dump({'kn': [round(float(c), 3) for c in kn], 'bones': names, 'at': [[round(float(c), 4) for c in hd[n]] for n in names], 'tip': [round(float(c), 4) for c in mv(TT['.L'])], 'm': Mn}, open(f'{OUT}/meta.json', 'w'), separators=(',', ':'))
