"""Десна как у учебной модели: ровное основание, десневой край обнимает каждый зуб, между зубами сосочки, корни слегка проступают.
Считается по самим зубам из k/zuby (после zuby_up.py): python desna.py ../k/zuby"""
import sys, json, os, numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
DST = sys.argv[1]; J = json.load(open(f'{DST}/zuby.json')); B = open(f'{DST}/zuby.bin', 'rb').read(); nv = J['nv']
P = np.frombuffer(B, np.int16, nv * 3).reshape(-1, 3) / 2000.; X = np.frombuffer(B, np.uint16, J.get('ni') or (len(B) - nv * 6) // 2, nv * 6)
FACES = int(os.environ.get('FACES', 15000)); STEP = float(os.environ.get('STEP', .045))
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
smin = lambda a, b, k: np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
smax = lambda a, b, k: -smin(-a, -b, k)
def jaw(j):
    up = j == 0; sg = 1. if up else -1.; T = []; S, SN = [], []; rng = np.random.default_rng(3)
    for r in [t for t in J['teeth'] if t['j'] == j]:
        v = P[r['v0']:r['v0'] + r['vc']]; f = X[r['i0']:r['i0'] + r['ic']].reshape(-1, 3).astype(int); o, a, m, b = (np.array(r[k]) for k in 'oamb')
        q = v - o; h = q @ a; nk = abs(h) < .14; hw = np.ptp((q @ m)[nk]) / 2; bw = np.ptp((q @ b)[nk]) / 2; bc = ((q @ b)[nk].max() + (q @ b)[nk].min()) / 2
        e1, e2 = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]; n = np.cross(e1, e2); ar = np.linalg.norm(n, axis=1); n = n / np.maximum(ar, 1e-9)[:, None]
        if ((v[f].mean(1) - v.mean(0)) * n).sum(1).mean() < 0: n = -n
        c = rng.choice(len(f), 9000, p=ar / ar.sum()); u, w = rng.random((2, 9000)); fl = u + w > 1; u[fl], w[fl] = 1 - u[fl], 1 - w[fl]; s = v[f[c, 0]] + e1[c] * u[:, None] + e2[c] * w[:, None]; k = (s - o) @ a < .5; s, sn = s[k], n[c][k]
        for sd in (1, -1):
            M = np.array([sd, 1, 1.]); T.append(dict(o=(o + b * bc) * M, a=a * M, m=m * M * sd, b=b * M, hw=hw, bw=bw, n=r['n'], sd=sd, low=r['low'])); S.append(s * M); SN.append(sn * M)
    tree = cKDTree(np.concatenate(S)); SN = np.concatenate(SN)
    # дуга по шейкам зубов, за последним зубом чуть дальше
    R = sorted([t for t in T if t['sd'] > 0], key=lambda t: t['n']); O = np.array([t['o'] for t in R]); A = np.array([t['a'] for t in R]); W = np.array([t['bw'] for t in R])
    d = O[-1] - O[-2]; d /= np.linalg.norm(d); end = O[-1] + d * (.62 if up else .55); O = np.vstack([O, end]); A = np.vstack([A, A[-1]]); W = np.append(W, W[-1] * .92)
    k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(O[:, [0, 2]], axis=0), axis=1))] + O[0, 0]; mir = np.array([-1, 1, 1]); K = np.r_[-k[::-1], k]
    for _ in range(2): O[1:-1] = O[1:-1] * .6 + (O[:-2] + O[2:]) * .2  # дуга плавнее самих зубов
    so = CubicSpline(K, np.vstack([O[::-1] * mir, O])); sa = CubicSpline(K, np.vstack([A[::-1] * mir, A])); sw = CubicSpline(K, np.r_[W[::-1], W]); t = np.linspace(K[0], K[-1], 700); C, D, WW = so(t), sa(t), sw(t); D = -D / np.abs(D[:, 1:2])  # вниз по корню на единицу высоты
    D[:, 0] *= .12; D[:, 2] *= .75
    tips = np.array([(q['o'] + q['a'] * q['low'])[1] for q in T]); base = (tips.max() + .1) if up else (tips.min() - .1)
    lo = np.array([-abs(C[:, 0]).max() - 1.15, min(C[:, 1].min(), base) - .75 if up else base - .2, C[:, 2].min() - 1.0]); hi = np.array([-lo[0], base + .2 if up else C[:, 1].max() + .75, C[:, 2].max() + 1.05])
    ax = [np.arange(lo[i], hi[i] + STEP, STEP) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    ct = cKDTree(C[:, [0, 2]]); i = ct.query(G[:, [0, 2]])[1]
    for _ in range(4): dep = np.clip((G[:, 1] - C[i, 1]) * sg, -.4, 2.4); q = G[:, [0, 2]] - D[i][:, [0, 2]] * dep[:, None]; i = ct.query(q)[1]
    lat = np.linalg.norm(q - C[i][:, [0, 2]], axis=1); w = WW[i] * (.7 + .3 * ss(-.05, .45, dep)) + .15 * ss(.1, 1.0, dep) + .05 * ss(1.0, 2.4, dep); core = lat - w
    dd, n = tree.query(G, distance_upper_bound=.6); ok = np.isfinite(dd); dr = np.full(len(G), .6); near = tree.data[n[ok]]; dr[ok] = dd[ok] * np.sign(((G[ok] - near) * SN[n[ok]]).sum(1) + 1e-9)
    body = smin(core, dr - (.055 + .075 * ss(0, .7, dep)), .2)
    # десневой край: у каждого зуба дуга, между зубами сосочек
    sw_ = np.zeros(len(G)); top = np.zeros(len(G))
    for q in T:
        r = (G - q['o']); u = r @ q['m'] / (q['hw'] * 1.12); h = r @ q['a']; v = r @ q['b'] / (q['bw'] + .3); pap = .34 if q['n'] < 4 else .27 if q['n'] < 6 else .2; au = np.abs(u); mg = .035 + pap * np.minimum(au, 1.05) ** 2.4
        if q['n'] == 8: di = u < 0 if (C[-1] - q['o'] * np.array([q['sd'], 1, 1])) @ (q['m'] * np.array([q['sd'], 1, 1])) < 0 else u > 0; mg = np.where(di, .035 + .1 * np.minimum(au, 1) ** 2 - .55 * np.maximum(au - .95, 0), mg)
        wt = np.exp(-3.4 * u * u - .8 * v * v) + 1e-12; top += wt * (h - mg); sw_ += wt
    top = top / sw_ + 1.15 * np.clip(dr - .015, 0, .4)
    F = smax(body, top, .07); F = smax(F, (G[:, 1] - base) * sg, .2); F = F.reshape([len(a) for a in ax])
    v, f, _, _ = marching_cubes(F, 0., spacing=(STEP,) * 3); lab = None
    # только главный кусок
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    c, lab = connected_components(coo_matrix((np.ones(len(f) * 3), (f.reshape(-1), np.roll(f, 1, 1).reshape(-1))), shape=(len(v),) * 2), directed=False); big = np.bincount(lab).argmax(); keep = lab[f[:, 0]] == big; f = f[keep]; un, inv = np.unique(f, return_inverse=True); v = v[un]; f = inv.reshape(-1, 3)
    import bpy; me = bpy.data.meshes.new('g'); me.from_pydata([tuple(x) for x in v], [], [tuple(int(y) for y in x) for x in f]); ob = bpy.data.objects.new('g', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('s', 'SMOOTH'); m.iterations = 3; m.factor = .5; m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = FACES / len(f); m = ob.modifiers.new('t', 'TRIANGULATE'); g = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v = np.empty(len(g.vertices) * 3); g.vertices.foreach_get('co', v); v = v.reshape(-1, 3); f = np.empty(len(g.loops), np.int32); g.loops.foreach_get('vertex_index', f); f = f.reshape(-1, 3)
    gr = [map_coordinates(x, (v / STEP).T, order=1) for x in np.gradient(F)]; N = np.stack(gr, 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    if (fn * N[f[:, 0]]).sum(1).mean() < 0: f = f[:, ::-1]
    return v + np.array([a[0] for a in ax]), f, N
if __name__ == '__main__':
    GM = [jaw(j) for j in (0, 1)]
    # зубы собираем подряд, десну кладём в конец, в самом конце файла нормали десны
    V, I, N, nn, ni = [], [], [], 0, 0
    for r in J['teeth']:
        v = np.frombuffer(B, np.int16, r['vc'] * 3, r['v0'] * 6).reshape(-1, 3); i = X[r['i0']:r['i0'] + r['ic']]; V.append(v); I.append(i); r['v0'], r['i0'] = nn, ni; nn += len(v); ni += len(i)
    J['gums'] = []; m = 0
    for j in (0, 1):
        v, f, n = GM[j]; J['gums'].append(dict(v0=nn, vc=len(v), i0=ni, ic=f.size, n0=m)); V.append(np.round(v * 2000).astype(np.int16)); I.append(f.reshape(-1).astype(np.uint16)); N.append(np.round(n * 127).astype(np.int8)); nn += len(v); ni += f.size; m += len(v); print('челюсть', j, 'точек', len(v), 'граней', len(f))
    J['nv'] = nn; J['ni'] = ni; open(f'{DST}/zuby.bin', 'wb').write(np.concatenate(V).tobytes() + np.concatenate(I).tobytes() + np.concatenate(N).tobytes()); json.dump(J, open(f'{DST}/zuby.json', 'w'), separators=(',', ':')); print(os.path.getsize(f'{DST}/zuby.bin') // 1024, 'КБ')
