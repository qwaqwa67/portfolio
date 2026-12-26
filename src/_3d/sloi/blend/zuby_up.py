# Стоматология: 14 левых зубов и дёсны BodyParts3D (CC BY 4.0) → k/zuby/zuby.bin и meta.json. Правая сторона и зубы мудрости строятся на странице
# python zuby_up.py <папка с obj> <куда>
import bpy, sys, os, json, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SRC, DST = sys.argv[1], sys.argv[2]; os.makedirs(DST, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
X0, Y0, Z0 = -.665, -150., 1457.
to = lambda v: np.stack([(v[:, 0] - X0) / 10, (v[:, 2] - Z0) / 10, -(v[:, 1] - Y0) / 10], 1)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def load(n, sub=0):
    bpy.ops.wm.obj_import(filepath=f'{SRC}/{n}.obj', forward_axis='Y', up_axis='Z'); o = bpy.context.selected_objects[0]; bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.02); bpy.ops.object.mode_set(mode='OBJECT')
    if sub: m = o.modifiers.new('s', 'SUBSURF'); m.levels = sub; bpy.ops.object.modifier_apply(modifier='s')
    m = o.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); me = o.data
    v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); i = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', i)
    return to(v.reshape(-1, 3).astype(np.float64)), i.reshape(-1, 3)
NM = ['central_incisor', 'lateral_incisor', 'canine', 'first_premolar', 'second_premolar', 'first_molar', 'second_molar']
T = {j: [load(f'left_{j}_{n}') for n in NM] for j in ('upper', 'lower')}
G = {'upper': load('gum_u', 1), 'lower': load('gum_l', 1)}
V, I, META = [], [], {'teeth': [], 'gums': []}
nv = ni = 0
def put(v, i):
    global nv, ni
    V.append(v); I.append(i); r = dict(v0=nv, vc=len(v), i0=ni, ic=i.size); nv += len(v); ni += i.size; return r
def cut(v, tri, c, b, m, a):  # сечение плоскостью: петли точек в осях (вдоль дуги, к жевательной стороне)
    d = (v - c) @ b; seg = []
    for t in tri:
        s = d[t]; p = []
        for x, y in ((0, 1), (1, 2), (2, 0)):
            if (s[x] > 0) != (s[y] > 0): k = s[x] / (s[x] - s[y]); q = v[t[x]] + (v[t[y]] - v[t[x]]) * k; p.append(((q - c) @ m, (q - c) @ a, tuple(sorted((int(t[x]), int(t[y]))))))
        if len(p) == 2: seg.append(p)
    adj = {}
    for p in seg:
        adj.setdefault(p[0][2], []).append(p[1]); adj.setdefault(p[1][2], []).append(p[0])
    pt = {q[2]: q[:2] for p in seg for q in p}; left = set(pt); L = []
    while left:
        k = left.pop(); l = [k]
        while True:
            n = [q[2] for q in adj[l[-1]] if q[2] in left]
            if not n: break
            left.discard(n[0]); l.append(n[0])
        if len(l) > 5: L.append(np.array([pt[k] for k in l]))
    return L
area = lambda p: abs(np.sum(p[:, 0] * np.roll(p[:, 1], -1) - p[:, 1] * np.roll(p[:, 0], -1))) / 2
for j in ('upper', 'lower'):
    up = j == 'upper'; gv, gi = G[j]; s = -1. if up else 1.; cen = np.array([v.mean(0) for v, _ in T[j]])
    # зуб мудрости: второй моляр, сдвинутый назад по дуге
    d8 = cen[6] - cen[5]; d8 = d8 / np.linalg.norm(d8); d8[0] *= .75; d8 /= np.linalg.norm(d8); L8 = .98 if up else 1.06
    v7, i7 = T[j][6]; c7 = v7.mean(0); v8 = (v7 - c7) * np.array([.93, .9, .9]) + c7 + d8 * L8; T[j].append((v8, i7)); cen = np.vstack([cen, v8.mean(0)])
    # десну тянем за последний зуб и закрываем корни
    for sd in (1, -1):
        D = d8 * np.array([sd, 1, 1]); C = c7 * np.array([sd, 1, 1]); k = ((gv - C) @ D); w = ss(-.1, .55, k) * (gv[:, 0] * sd > .4); gv = gv + np.outer(w, D) * L8
    if not up:  # концы нижней десны не должны торчать «ушами» выше зубов
        for sd in (1, -1):
            C = cen[7] * np.array([sd, 1, 1]); k = (gv - C) @ (d8 * np.array([sd, 1, 1])); w = ss(.1, .9, k) * (gv[:, 0] * sd > .4); t = C[1] - .25; hi = np.maximum(gv[:, 1] - t, 0); gv[:, 1] -= w * hi * .95
    y = gv[:, 1]; lim = [v[:, 1].max() if up else v[:, 1].min() for v, _ in T[j]]
    if up: h = y.max(); w = ss(h - 1.75, h - .8, y)
    if up:
        for sd in (1, -1): w = w * (1 - .92 * ss(.25, .95, (gv - cen[7] * np.array([sd, 1, 1])) @ (d8 * np.array([sd, 1, 1]))) * (gv[:, 0] * sd > .4))
        base = max(lim) + .1; gv[:, 1] = y * (1 - w) + (base + (y - h) * .05) * w
    else: h = y.min(); w = ss(h + 1.9, h + .15, y); base = min(lim) - .16; gv[:, 1] = y * (1 - w) + (base + (y - h) * .03) * w
    # концы десны поджимаем к зубу и сглаживаем, чтобы не было острых углов
    for sd in (1, -1):
        D = d8 * np.array([sd, 0, 1]); D /= np.linalg.norm(D); B = np.array([D[2], 0, -D[0]]); q = gv - cen[7] * np.array([sd, 1, 1]); on = ss(-.5, .1, q @ D) * (gv[:, 0] * sd > .4)
        la = q @ B; lim_ = np.sign(la) * np.where(abs(la) > .5, .5 + (abs(la) - .5) * .18, abs(la)); k = q @ D; k2 = np.where(k > .5, .5 + (k - .5) * .2, k); gv = gv + np.outer((lim_ - la) * on, B) + np.outer((k2 - k) * on, D)
    ed = np.unique(np.sort(np.concatenate([gi[:, [0, 1]], gi[:, [1, 2]], gi[:, [2, 0]]]), 1), axis=0); K = np.zeros(len(gv))
    for sd in (1, -1): K = np.maximum(K, ss(-.25, .4, (gv - cen[7] * np.array([sd, 1, 1])) @ (d8 * np.array([sd, 1, 1]))) * (gv[:, 0] * sd > .4))
    for _ in range(40):
        S_ = np.zeros_like(gv); N_ = np.zeros(len(gv)); np.add.at(S_, ed[:, 0], gv[ed[:, 1]]); np.add.at(S_, ed[:, 1], gv[ed[:, 0]]); np.add.at(N_, ed[:, 0], 1); np.add.at(N_, ed[:, 1], 1)
        gv = gv + (S_ / N_[:, None] - gv) * (K * .6)[:, None]
    G[j] = gv, gi; bv = BVHTree.FromPolygons([tuple(p) for p in gv], [tuple(int(x) for x in t) for t in gi])
    for n, (v, i) in enumerate(T[j]):
        c = v.mean(0); q = v - c; a = np.linalg.eigh(q.T @ q)[1][:, 2]; a = a * np.sign(a[1] * s); a = a / np.linalg.norm(a)
        tg = cen[min(n + 1, 7)] - (cen[n - 1] if n else cen[0] * np.array([-1, 1, 1])); m = tg - a * (tg @ a); m /= np.linalg.norm(m); b = np.cross(m, a) * (1 if up else -1); b *= np.sign(b @ (c - np.array([0, c[1], -.6])))
        out = []
        for p in v:
            l, nn, _, _ = bv.find_nearest(Vector(p)); out.append((Vector(p) - l).dot(nn) > 0)
        out = np.array(out); h = v @ a; side = (q @ b) > .12; hv = h[out & side & (h > h.min() + .3 * np.ptp(h))]; neck = float(np.percentile(hv, 2)) if len(hv) else h.max() - .8; neck = min(max(neck, h.max() - 1.12), h.max() - .52)
        r = v[(h > neck - .12) & (h < neck + .12)]; o = r.mean(0); o = o + a * (neck - o @ a); best = None
        for off in np.arange(-.14, .15, .035):
            L = [l for l in cut(v, i, o + b * off, b, m, a) if area(l) > .01]; A = sum(area(l) for l in L)
            if best is None or A > best[0]: best = (A, off, L)
        r = put(v, i); r.update(j=0 if up else 1, n=n + 1, o=np.round(o, 4).tolist(), a=np.round(a, 4).tolist(), m=np.round(m, 4).tolist(), b=np.round(b, 4).tolist(), top=round(float(h.max() - neck), 3), low=round(float(h.min() - neck), 3), off=round(float(best[1]), 3),
            sec=[np.round(l, 3).reshape(-1).tolist() for l in sorted(best[2], key=area, reverse=True)[:3]])
        META['teeth'].append(r); print(j, n + 1, 'коронка', r['top'], 'корень', r['low'], 'петли', [len(l) for l in best[2]], 'сдвиг', r['off'], 'ось', r['a'])
    META['gums'].append(put(gv, gi))
v = np.concatenate(V); i = np.concatenate([x.reshape(-1) for x in I]); Q = np.round(v * 2000).astype(np.int16); print('точек', len(v), 'граней', len(i) // 3, np.abs(v).max())
open(f'{DST}/zuby.bin', 'wb').write(Q.tobytes() + i.astype(np.uint16).tobytes()); META['nv'] = nv; json.dump(META, open(f'{DST}/zuby.json', 'w'), separators=(',', ':')); print(os.path.getsize(f'{DST}/zuby.bin') // 1024, 'КБ', os.path.getsize(f'{DST}/zuby.json') // 1024, 'КБ')
