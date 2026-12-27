"""Салон: фигура MakeHuman (CC0) с опущенными руками — её берут накидка и волосы."""
import os, math
import numpy as np
TELO = os.environ.get('TELO', os.path.dirname(os.environ['SLOI_CACHE']) + '/mh/telo.npz')


def figure():
    """женская фигура MakeHuman (CC0): руки опущены"""
    z = np.load(TELO); v, f = z['v'].copy(), z['f']
    for sx in (1, -1):
        p = np.array([.155 * sx, .012, 1.315]); d = v - p; ax = np.array([.70 * sx, 0, -.71]); t = d @ ax; w = np.clip((t + .015) / .10, 0, 1); w = w * w * (3 - 2 * w) * (v[:, 0] * sx > .10)
        a = math.radians(33) * sx * w; c, s_ = np.cos(a), np.sin(a); x, zz = d[:, 0].copy(), d[:, 2].copy(); v[:, 0] = p[0] + x * c + zz * s_; v[:, 2] = p[2] - x * s_ + zz * c
    return v, f


def smooth(v, f, n, k=.5, m=None):
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); e = np.concatenate([e, e[:, ::-1]]); c = np.bincount(e[:, 0], minlength=len(v))[:, None]
    for _ in range(n):
        a = np.zeros_like(v); np.add.at(a, e[:, 0], v[e[:, 1]]); q = a / np.maximum(c, 1); v = v + (q - v) * k * (1 if m is None else m[:, None])
    return v


def normals(v, f):
    n = np.cross(v[f[:, 2]] - v[f[:, 0]], v[f[:, 3]] - v[f[:, 1]]); a = np.zeros_like(v)
    for i in range(4): np.add.at(a, f[:, i], n)
    return a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-9)
