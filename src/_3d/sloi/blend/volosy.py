"""Салон: волосы со спины. Пряди считаются сами (тяжесть, столкновение с телом), снимаются настоящими волосами Cycles.
   Цвет не снимается: три уровня поглощения уходят в красный, зелёный и синий каналы, браузер собирает из них любой цвет.
   python volosy.py geo                 — рассчитать пряди (volosy.npz)
   python volosy.py <a|b|telo|ten> <ширина> <spp>   — уровни 1–3, уровни 4–6, фигура без волос, фигура с тенью от волос"""
import sys, json
from lib import *
from volosy_fig import figure
MODE = sys.argv[1]; GEO = OUT + '/volosy.npz'
rng = np.random.default_rng(7); H0 = np.array([0, -.058, 1.505])  # середина черепа


def smooth(v, f, n, k=.5, m=None):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); e = np.concatenate([e, e[:, ::-1]]); c = np.bincount(e[:, 0], minlength=len(v))[:, None]
    for _ in range(n):
        a = np.zeros_like(v); np.add.at(a, e[:, 0], v[e[:, 1]]); q = a / np.maximum(c, 1); v = v + (q - v) * k * (1 if m is None else m[:, None])
    return v


def normals(v, f):
    n = np.cross(v[f[:, 2]] - v[f[:, 0]], v[f[:, 3]] - v[f[:, 1]]); a = np.zeros_like(v)
    for i in range(4): np.add.at(a, f[:, i], n)
    return a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)


def cape(v, folds=True, NA=360, NZ=150):
    """накидка: ткань натянута на всё, что выше, поэтому на каждой высоте это выпуклый контур шеи, плеч и рук; ниже плеч ложатся складки"""
    a = np.linspace(0, 2 * np.pi, NA, endpoint=False); D = np.stack([np.cos(a), np.sin(a)], 1); Z = np.concatenate([np.linspace(1.398, 1.24, 90), np.linspace(1.238, .72, NZ - 90)]); k = v[(v[:, 2] < 1.405) & (v[:, 2] > .7)]; C = np.array([0, .012]); H = np.empty((NZ, NA)); pr = (k[:, :2] - C) @ D.T
    for i, z in enumerate(Z): H[i] = pr[k[:, 2] >= z - .006].max(0)
    ker = np.exp(-np.linspace(-2, 2, 25) ** 2); ker /= ker.sum()
    for i in range(NZ): H[i] = np.convolve(np.r_[H[i, -12:], H[i], H[i, :12]], ker, 'valid')
    for _ in range(26): H[1:-1] += ((H[2:] + H[:-2]) / 2 - H[1:-1]) * .6
    dn = np.clip((1.30 - Z) / .5, 0, 1)[:, None]; H = H + .013 + .055 * dn ** 1.2; dH = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * a[1]); P = C + H[..., None] * D + dH[..., None] * np.stack([-np.sin(a), np.cos(a)], 1); V = np.concatenate([P, np.broadcast_to(Z[:, None, None], (NZ, NA, 1))], 2)
    if folds:
        r = np.random.default_rng(5); th = a[None] + .10 * dn * np.sin(3 * a[None] + 1) + .05 * np.sin(Z[:, None] * 9 + 2 * a[None]); w = 0
        for f_, A in ((13, 1.0), (21, .6), (34, .28)): s_ = np.sin(f_ * th + r.uniform(0, 6.28) + 1.6 * np.sin(3 * th + r.uniform(0, 6.28))); w = w + A * (1 - np.abs(s_)) ** 2 * (1.5 - .5 * (1 - np.abs(s_)))
        A = np.clip((1.335 - Z) / .34, 0, 1)[:, None] ** 1.35; V[..., :2] += D * ((w - 1.15) * .021 * A)[..., None]
    F = [(j * NA + i, (j + 1) * NA + i, (j + 1) * NA + (i + 1) % NA, j * NA + (i + 1) % NA) for j in range(NZ - 1) for i in range(NA)]; return V.reshape(-1, 3), np.array(F)


class Field:
    """расстояние до тела на сетке 6 мм: быстро проверять тысячи прядей разом"""
    def __init__(self, meshes, lo=(-.34, -.26, .78), hi=(.34, .24, 1.66), h=.008):
        from mathutils.bvhtree import BVHTree
        self.lo = np.array(lo); self.h = h; n = np.ceil((np.array(hi) - lo) / h).astype(int); self.n = n; T = [BVHTree.FromPolygons([tuple(p) for p in v], [tuple(int(j) for j in q) for q in f]) for v, f in meshes]
        g = np.empty(tuple(n), np.float32); t0 = time.time()
        for i in range(n[0]):
            for j in range(n[1]):
                for k in range(n[2]):
                    p = Vector((lo[0] + i * h, lo[1] + j * h, lo[2] + k * h)); b = 9
                    for t in T:
                        c, nn, _, d = t.find_nearest(p); d = d if (p - c).dot(nn) >= 0 or (t is T[0] and p.z < 1.385) else -d; b = min(b, d)  # голова снизу открыта, там знак не нужен
                    g[i, j, k] = b
        self.g = g; self.d = np.stack(np.gradient(g, h), -1); print('поле', n, f'{time.time() - t0:.0f} с', flush=True)

    def __call__(self, p):
        q = np.clip((p - self.lo) / self.h, 0, self.n - 1.001); i = q.astype(int); f = (q - i).astype(np.float32); D = 0; G = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    w = np.abs(1 - a - f[..., 0]) * np.abs(1 - b - f[..., 1]) * np.abs(1 - c - f[..., 2]); I = (i[..., 0] + a, i[..., 1] + b, i[..., 2] + c); D = D + w * self.g[I]; G = G + w[..., None] * self.d[I]
        return D, G / np.maximum(np.linalg.norm(G, axis=-1, keepdims=True), 1e-6)


def scalp(v, f, n):
    """корни волос: точки на голове выше линии роста"""
    c = v[f].mean(1); d = c - H0; a = np.linalg.norm(np.cross(v[f[:, 2]] - v[f[:, 0]], v[f[:, 3]] - v[f[:, 1]]), axis=1) / 2; az = np.degrees(np.arctan2(np.abs(d[:, 0]), d[:, 1]))  # 0 — затылок, 180 — лицо
    lim = np.interp(az, [0, 40, 75, 95, 120, 150, 180], [1.425, 1.432, 1.455, 1.50, 1.535, 1.562, 1.568]); ok = c[:, 2] > lim; g = f[ok]; a = a[ok] / a[ok].sum(); i = rng.choice(len(g), n, p=a); s, t = rng.random((2, n, 1)); q = v[g[i]]
    return (q[:, 0] * (1 - s) + q[:, 1] * s) * (1 - t) + (q[:, 3] * (1 - s) + q[:, 2] * s) * t


def tidy(Q):
    """порядок слоёв: волосы от шеи лежат под волосами с темени; контур причёски без бугров и ступеней"""
    from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
    M = Q.shape[1]; tt = np.linspace(0, 1, M)[None]; lo, h, nx, nz = np.array([-.16, 1.0]), .004, 80, 170; rz = Q[:, 0, 2]; up = rz > 1.535
    # наружная поверхность: где лежат верхние волосы сзади
    a = np.linspace(0, 1, 4, endpoint=False)[None, None, :, None]; s = (Q[up][:, :-1, None] * (1 - a) + Q[up][:, 1:, None] * a).reshape(-1, 3); s = s[s[:, 1] > -.10]; i = np.clip(((s[:, [0, 2]] - lo) / h).astype(int), 0, [nx - 1, nz - 1]); k = i[:, 0] * nz + i[:, 1]; o = np.argsort(k); ks, ys = k[o], s[o, 1]
    E = np.zeros(nx * nz); W = np.zeros(nx * nz); st = np.flatnonzero(np.r_[True, ks[1:] != ks[:-1]]); en = np.r_[st[1:], len(ks)]
    for u, v in zip(st, en):
        if v - u > 12: E[ks[u]] = np.percentile(ys[u:v], 72); W[ks[u]] = min(v - u, 200)
    E, W = E.reshape(nx, nz), W.reshape(nx, nz); sg = (4.5, 3.2); E = gf(E * W, sg) / np.maximum(gf(W, sg), 1e-3); ok = gf(W, sg) > 2
    def env(x, z):
        u = np.clip((x - lo[0]) / h - .5, 0, nx - 1.01); v = np.clip((z - lo[1]) / h - .5, 0, nz - 1.01); i, j = u.astype(int), v.astype(int); f, g = u - i, v - j
        return (E[i, j] * (1 - f) + E[i + 1, j] * f) * (1 - g) + (E[i, j + 1] * (1 - f) + E[i + 1, j + 1] * f) * g, ok[i, j]
    y0, k = env(Q[..., 0], Q[..., 2]); r = rng.random((len(Q), 1)); lk = rng.normal(0, 1, (64, 40)); lk = lk[np.clip(((Q[:, 0, 0] + .16) / .005).astype(int), 0, 63), np.clip(((Q[:, 0, 2] - 1.4) / .0065).astype(int), 0, 39)][:, None]  # пряди: одни лежат выше соседних, другие ниже
    y1 = y0 + .0032 * lk * np.clip(tt * 4, 0, 1); dp = np.where(up[:, None], -.0012 - .0045 * r, .003 + .010 * r + .06 * np.clip(1.535 - rz, 0, .1)[:, None])
    ov = np.clip(Q[..., 1] - (np.where(up[:, None], y1, y0) - dp), 0, .08) * k * np.clip(tt * 9, 0, 1); over = np.where(up[:, None], ov - .004 * np.tanh(ov / .008), ov); Q[..., 1] -= over; print('спрятано вглубь', (over > .002).mean().round(3))
    # контур: сверху по углу вокруг середины головы, ниже по высоте
    c = np.array([0, 1.47]); d = Q[..., [0, 2]] - c; an = np.arctan2(d[..., 0], np.maximum(d[..., 1], 1e-4)); R_ = np.linalg.norm(d, axis=-1); top = d[..., 1] > 0; B = np.linspace(-np.pi / 2, np.pi / 2, 73); b = np.clip(np.digitize(an, B) - 1, 0, 71); m = np.array([np.percentile(R_[top & (b == q)], 98.5) for q in range(72)]); m = m * .75 + m[::-1] * .25; m = g1(m, 3.4, mode='nearest'); lim = np.interp(an, (B[1:] + B[:-1]) / 2, m); fl = .0022 * rng.random((len(Q), 1)) ** 4
    ex = np.maximum(R_ - lim - fl, 0); f = np.where(top, (R_ - ex + .003 * np.tanh(ex / .010)) / np.maximum(R_, 1e-6), 1); Q[..., 0] = c[0] + d[..., 0] * f; Q[..., 2] = c[1] + d[..., 1] * f
    Z = np.arange(1.0, 1.475, .01); bz = np.clip(np.digitize(Q[..., 2], Z) - 1, 0, len(Z) - 1); low = Q[..., 2] < 1.47; w = np.array([np.percentile(np.abs(Q[..., 0][low & (bz == q)]), 98.5) if (low & (bz == q)).sum() > 200 else np.nan for q in range(len(Z))]); g = ~np.isnan(w); w = np.interp(Z, Z[g], w[g]); w[-1] = w[-2] = m[[0, -1]].mean(); w = g1(w, 2., mode='nearest'); L = np.interp(Q[..., 2], Z + .005, w) + fl
    Q[..., 0] = np.where(low, np.sign(Q[..., 0]) * (np.minimum(np.abs(Q[..., 0]), L) + .0035 * np.tanh(np.maximum(np.abs(Q[..., 0]) - L, 0) / .010)), Q[..., 0]); return Q


WAVE = float(os.environ.get('WAVE', .015))


def geo(NG=5600, NC=int(os.environ.get('NC', 92000)), N=60):
    v, f = figure(); sw = cape(v, False); hd = v[:, 2] > 1.37; g = f[hd[f].all(1)]; F = Field([(v, g), sw]); r = scalp(v, f, NG); _, n = F(r); t0 = time.time()
    side = np.sign(r[:, 0] + rng.normal(0, .002, NG)); lay = np.clip((r[:, 2] - 1.43) / .17, 0, 1); lay = lay * lay * (3 - 2 * lay)  # корни у шеи внутри, с темени снаружи
    end = 1.075 + 5 * r[:, 0] ** 2 + rng.normal(0, .009, NG); s = np.full((NG, 1), .0135); jt = rng.random(NG); off = lambda z: (.003 + (.10 + .90 * lay) * np.interp(z, [1.0, 1.2, 1.33, 1.43, 1.52, 1.60, 1.66], [.018, .022, .029, .034, .033, .026, .020]) * (.86 + .22 * jt))[:, None]
    # волосы зачёсаны назад ото лба: завиток макушки остаётся спереди, сзади кожа не просвечивает
    C = np.array([.012, -.085, r[:, 2].max()]); ra = r - C; ra[:, 2] = -.02; ra /= np.linalg.norm(ra, axis=1, keepdims=True); fr = np.clip((-.088 - r[:, 1]) / .03, 0, 1)[:, None]; dn = ra * (1 - fr) + np.stack([r[:, 0] * 2.2, np.full(NG, .95), np.full(NG, .02)], 1) * fr
    dn -= n * (dn * n).sum(1, keepdims=True); dn /= np.linalg.norm(dn, axis=1, keepdims=True); u = dn * .88 + n * .34; q = r.copy(); P = np.empty((NG, N, 3)); P[:, 0] = r
    for j in range(1, N):
        z = q[:, 2:3]; lo = np.clip((1.50 - z) / .12, 0, 1); wd = .118 - .05 * np.clip((1.25 - z) / .3, 0, 1); gx = -(q[:, :1] - np.clip(q[:, :1], -wd, wd)) * 11 * lo - q[:, :1] * .5 * lo; gy = np.clip((.092 - q[:, 1:2]) * 12, -1.0, 1.2) * lo + (q[:, 1:2] < .0) * .22
        u = u * .74 + np.concatenate([gx, gy, -np.ones_like(z)], 1) * .26; u /= np.linalg.norm(u, axis=1, keepdims=True); w = q + u * s; k = np.clip(j / 7, .12, 1)
        oz = off(q[:, 2])[:, 0] * k
        for _ in range(3): D, G = F(w); w = w + G * np.clip(oz - D, 0, .02)[:, None]
        d = w - q; u = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9); q = q + u * s; P[:, j] = q
    for _ in range(14): P[:, 2:-1] += ((P[:, 3:] + P[:, 1:-2]) / 2 - P[:, 2:-1]) * .6
    D, G = F(P); P[:, 2:] += (G * np.clip(np.stack([off(P[:, j, 2])[:, 0] for j in range(N)], 1) * .6 - D, 0, .02)[..., None])[:, 2:]
    # обрезать на нужной высоте и заново разложить точки
    L = np.empty(NG); X = np.linspace(0, 1, N)
    for i in range(NG):
        z = P[i, :, 2]; k = np.argmax(z < end[i]); k = k if k else N - 1; c = k - 1 + np.clip((z[k - 1] - end[i]) / max(z[k - 1] - z[k], 1e-6), 0, 1); P[i] = np.stack([np.interp(X * c, np.arange(N), P[i, :, a]) for a in range(3)], -1); L[i] = c
    print('пряди', f'{time.time() - t0:.0f} с, концы', np.percentile(P[:, -1, 2], [0, 5, 50, 95, 100]).round(3), flush=True)
    # каждая прядь — среднее соседних ведущих, чуть собранное к своей
    from mathutils.kdtree import KDTree
    k = KDTree(NG); [k.insert(r[i] * [1.0, 1, 1] + [side[i] * .05, 0, 0], i) for i in range(NG)]; k.balance(); R = scalp(v, f, NC); sd = np.sign(R[:, 0] + rng.normal(0, .0025, NC)); I = np.empty((NC, 4), int); W = np.empty((NC, 4))
    for i in range(NC):
        z = k.find_n(R[i] + [sd[i] * .05, 0, 0], 4); I[i] = [a[1] for a in z]; W[i] = [1 / (a[2] + .0012) ** 1.6 for a in z]
    W /= W.sum(1, keepdims=True); M = 36; ti = np.linspace(0, N - 1, M); i0 = np.minimum(ti.astype(int), N - 2); fr = (ti - i0)[None, :, None]; Gd = P[:, i0] * (1 - fr) + P[:, i0 + 1] * fr; Q = np.einsum('ij,ijkl->ikl', W, Gd[I] - Gd[I][:, :, :1]) + R[:, None]
    t = np.linspace(0, 1, M)[None, :, None]; lead = Gd[I[:, 0]] + (R - r[I[:, 0]])[:, None] * .25; cl = rng.uniform(.0, .72, (NC, 1, 1)) * t ** 1.2; Q = Q * (1 - cl) + lead * cl
    # локоны: соседние волоски собираются в пряди; соседние пряди изгибаются почти вместе, и блик ложится волной
    for NL, c0, c1, A0 in ((420, .10, .62, WAVE), (3000, .06, .5, WAVE * .30)):
        lk = rng.choice(NG, NL, replace=False); k = KDTree(NL); [k.insert(r[j] + [side[j] * .05, 0, 0], i) for i, j in enumerate(lk)]; k.balance(); own = np.array([k.find(R[i] + [sd[i] * .05, 0, 0])[1] for i in range(NC)]); base = Gd[lk]
        a_ = rng.uniform(.45, 1, (NL, 1)) * A0; f1 = rng.uniform(1.25, 1.75, (NL, 1)); p1 = r[lk][:, :1] * 26 + rng.normal(0, .8, (NL, 1)); p2 = r[lk][:, :1] * 22 + 1 + rng.normal(0, .8, (NL, 1)); tt = t[..., 0] ** 1.1; gr = np.clip((tt - .22) / .5, 0, 1)
        wv = np.stack([np.sin(6.28 * f1 * tt + p1), np.cos(6.28 * f1 * tt + p2) * .8, 0 * tt * a_], -1) * (a_ * gr)[..., None]; c = (c0 + (c1 - c0) * gr) * rng.uniform(.55, 1.15, (NL, 1)); c = np.clip(c, 0, .9)[own][..., None]; rel = R - r[lk][own]; tgt = base[own] + rel[:, None] * .5
        Q = Q * (1 - c) + tgt * c + wv[own]
    ph_ = rng.uniform(0, 6.28, (NC, 3, 1)); fq = rng.uniform(1.5, 5, (NC, 3, 1)); am = (rng.random((NC, 1, 1)) ** 5) * .0075 + .0007; wv = np.sin(fq * t[..., 0][:, None] * 6.28 + ph_).transpose(0, 2, 1); Q = Q + wv * am * np.clip(t * 3, 0, 1)
    ln = 1 - (rng.random(NC) ** 2.6) * .10; Q = R[:, None] + 0 + (np.stack([np.stack([np.interp(np.linspace(0, l, M), np.linspace(0, 1, M), 1.0 * q[:, a]) for a in range(3)], -1) for q, l in zip(Q, ln)]) - R[:, None])
    # ниже шеи волосы собраны за плечами: ширина плавно убывает, пряди лежат на спине, а не на плечах
    gz = np.arange(F.n[2]) * F.h + F.lo[2]; gy_ = np.arange(F.n[1]) * F.h + F.lo[1]; ins = F.g < .001; yb = np.where(ins.any(1), gy_[F.n[1] - 1 - np.argmax(ins[:, ::-1], 1)], -.2); z = Q[..., 2]; k = np.clip((1.435 - z) / .10, 0, 1); k = k * k * (3 - 2 * k)
    B = np.arange(1.0, 1.60, .01); bi = np.clip(np.digitize(z, B), 0, len(B)); wb = np.array([np.percentile(np.abs(Q[..., 0][bi == b]), 97) if (bi == b).sum() > 50 else .1 for b in range(len(B) + 1)]); wb = np.convolve(np.pad(wb, 3, 'edge'), np.ones(7) / 7, 'valid'); wz = np.interp(z, np.r_[B[0] - .01, B] + .005, wb)
    sc = np.minimum(1, np.interp(z, [1.04, 1.14, 1.24, 1.32, 1.40], [.112, .122, .126, .122, .114]) / wz); Q[..., 0] *= 1 - (1 - sc) * k; xi = np.clip((Q[..., 0] - F.lo[0]) / F.h, 0, F.n[0] - 1.01); zi = np.clip((z - F.lo[2]) / F.h, 0, F.n[2] - 1.01); a, b = xi.astype(int), zi.astype(int); fa, fb = xi - a, zi - b
    ys = (yb[a, b] * (1 - fa) + yb[a + 1, b] * fa) * (1 - fb) + (yb[a, b + 1] * (1 - fa) + yb[a + 1, b + 1] * fa) * fb; Q[..., 1] += np.clip(ys + .003 + rng.random((len(Q), 1)) * .016 - Q[..., 1], 0, .2) * k
    for _ in range(6): Q[:, 2:-1] += ((Q[:, 3:] + Q[:, 1:-2]) / 2 - Q[:, 2:-1]) * .5
    D, G = F(Q); m = np.clip(.0016 - D, 0, .03)[..., None]; m[:, :1] = 0; Q += G * m
    # улетевшие волоски убрать: на каждой высоте граница — контур основной массы, чуть шире для пушка
    bi = np.clip(np.digitize(Q[..., 2], B), 0, len(B)); lim = np.array([np.percentile(np.abs(Q[..., 0][bi == b]), 98.6) if (bi == b).sum() > 50 else .02 for b in range(len(B) + 1)]); lim = np.convolve(np.pad(lim, 3, 'edge'), np.ones(7) / 7, 'valid'); lim = np.minimum(lim, np.interp(np.r_[B[0], B], [1.0, 1.2, 1.36, 1.44, 1.52, 1.6], [.128, .134, .130, .122, .120, .115]))
    ok = (Q[..., 2].max(1) < v[:, 2].max() + .0145) & ((np.abs(Q[..., 0]) - lim[bi] - .0025 * rng.random((len(Q), 1)) ** 3).max(1) < .002); print('убрано', (~ok).mean().round(3)); Q = Q[ok]
    Q = tidy(Q)
    np.savez(GEO, q=Q.astype(np.float32), g=P.astype(np.float32)); print('волос', Q.shape, f'{time.time() - t0:.0f} с')


if MODE == 'geo': geo(); sys.exit()
W_, SPP = int(sys.argv[2]), int(sys.argv[3]); s = reset(); v, f = figure()


def solid(name, v, f, m):
    o = obj(name, v.tolist(), [tuple(int(j) for j in q) for q in f], m, smooth=True); x = o.modifiers.new('s', 'SUBSURF'); x.levels = x.render_levels = 2; return o


hd = v[:, 2] > 1.36; g = f[hd[f].all(1)]; sk = mat('kozha', (.52, .34, .27), .85, Specular_IOR_Level=.15, Subsurface_Weight=.4, Subsurface_Radius=(1, .35, .2), Subsurface_Scale=.008); solid('golova', v, g, sk)
# накидка: плотный атлас с мягким блеском, по горловине белый воротничок
at = mat('atlas', (.235, .155, .36), .52, Sheen_Weight=.35, Sheen_Roughness=.5); T_ = at.node_tree
co = T_.nodes.new('ShaderNodeTexCoord'); wv = T_.nodes.new('ShaderNodeTexNoise'); mp = T_.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (900, 140, 900); T_.links.new(co.outputs['Object'], mp.inputs[0]); T_.links.new(mp.outputs[0], wv.inputs['Vector']); bu = T_.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .05; bu.inputs['Distance'].default_value = .0006; T_.links.new(wv.outputs[0], bu.inputs['Height']); T_.links.new(bu.outputs[0], T_.nodes['Principled BSDF'].inputs['Normal'])
cv_, cf_ = cape(v); no = solid('nakidka', cv_, cf_, at); q = no.modifiers.new('t', 'SOLIDIFY'); q.thickness = .0016; q.offset = -1
NA = 360; r = cv_[:NA]; c0 = r.mean(0); n_ = (r - c0) * [1, 1, 0]; n_ /= np.linalg.norm(n_, axis=1, keepdims=True); rows = [(-.004, -.006), (.0015, .004), (.001, .020), (-.0005, .030), (-.003, .031), (-.0035, .02), (-.003, .0)]
VV = np.concatenate([r + n_ * a + [0, 0, b] for a, b in rows]); FF = [(j * NA + i, (j + 1) * NA + i, (j + 1) * NA + (i + 1) % NA, j * NA + (i + 1) % NA) for j in range(len(rows) - 1) for i in range(NA)]; solid('vorot', VV, np.array(FF), mat('vorot', (.88, .87, .86), .8))
if MODE != 'telo':
    Q = np.load(GEO)['q']; n, m_ = Q.shape[:2]; h = bpy.data.hair_curves.new('volosy'); h.add_curves([m_] * n); h.attributes['position'].data.foreach_set('vector', Q.ravel())
    ra = np.random.default_rng(3).uniform(.000040, .000060, (n, 1)) * np.interp(np.linspace(0, 1, m_), [0, .1, .8, 1], [.8, 1, .9, .45])[None]; h.attributes.new('radius', 'FLOAT', 'POINT').data.foreach_set('value', ra.ravel().astype(np.float32))
    for x in list(s.objects):
        if x.type == 'MESH' and MODE != 'ten': x.visible_camera = False  # фигура отбрасывает тень и свет, но в слое только волосы
    o = bpy.data.objects.new('volosy', h); s.collection.objects.link(o); m = bpy.data.materials.new('volos'); m.node_tree or setattr(m, 'use_nodes', True); T_ = m.node_tree; T_.nodes.clear(); b = T_.nodes.new('ShaderNodeBsdfHairPrincipled'); b.model = 'CHIANG'; b.parametrization = 'ABSORPTION'
    for k, x in {'Roughness': .22, 'Radial Roughness': .32, 'Coat': .0, 'IOR': 1.55, 'Offset': math.radians(2.5), 'Random Roughness': .25}.items():
        if k in b.inputs: b.inputs[k].default_value = x
    u = T_.nodes.new('ShaderNodeOutputMaterial'); T_.links.new(b.outputs[0], u.inputs[0]); hi_ = T_.nodes.new('ShaderNodeHairInfo')
    for k, sk_ in (('dlina', 'Intercept'), ('sluch', 'Random')):
        a = T_.nodes.new('ShaderNodeOutputAOV'); a.aov_name = k; T_.links.new(hi_.outputs[sk_], a.inputs['Value']); w = s.view_layers[0].aovs.add(); w.name = k; w.type = 'VALUE'
    # у каждого волоска чуть свой тон, корни темнее концов
    mu = T_.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; T_.links.new(hi_.outputs['Random'], mu.inputs[0]); mu.inputs[1].default_value = .9; mu.inputs[2].default_value = .55; vm = T_.nodes.new('ShaderNodeVectorMath'); vm.operation = 'SCALE'; vm.inputs[0].default_value = (.045, .16, .45) if MODE == 'a' else (1.05, 2.4, 6.5); T_.links.new(mu.outputs[0], vm.inputs['Scale']); T_.links.new(vm.outputs[0], b.inputs['Absorption Coefficient'])
    a = T_.nodes.new('ShaderNodeOutputAOV'); a.aov_name = 'maska'; a.inputs['Value'].default_value = 1; w = s.view_layers[0].aovs.add(); w.name = 'maska'; w.type = 'VALUE'; h.materials.append(m); s.cycles_curves.shape = 'RIBBONS'; o.visible_camera = MODE != 'ten'
cam((.36, 1.9, 1.38), (.005, 0, 1.345), 84, 36); s.camera.data.sensor_fit = 'VERTICAL'; s.camera.data.sensor_height = 30
# свет салона: мягкая рамка слева, полоса справа, верх; каждый в своём слое
area('kl', (-1.0, 1.7, 2.0), (0, 0, 1.34), 40, .55, .9, group='sl'); area('kr', (1.45, 1.0, 1.62), (0, 0, 1.3), 30, .28, 1.3, group='sr'); area('kt', (.1, -.35, 2.45), (0, 0, 1.45), 34, 1.2, .5, group='st')
world(color=(.62, .62, .66), strength=.22, group='sf'); groups('sl', 'sr', 'st', 'sf'); s.render.film_transparent = True
c_ = s.cycles; c_.max_bounces = 14; c_.transmission_bounces = 12; c_.glossy_bounces = 8; c_.transparent_max_bounces = 16; c_.adaptive_threshold = .01
render(OUT + f'/vol-{MODE}.exr', W_, round(W_ * 1.25), SPP, exr=True, denoise=False)
