"""Фотограф: 70 снимков с разным светом → несколько картинок-основ, из которых браузер собирает кадр при любом солнце.
   python fotograf_up.py <папка EXR> <папка вывода>"""
import sys, json
from lib import *
from PIL import Image
SRC_, DST = sys.argv[1], sys.argv[2]; os.makedirs(DST, exist_ok=True); META = {}


def load(p):
    L = exr(p); J = json.load(open(os.path.splitext(p)[0].replace('-t', '') + '-dir.json')); D = J['dir']; I = np.stack([np.maximum(clean(L[f'Combined_l{i}'], L), 0) for i in J['use']]).astype(np.float32); return D, J['use'], I, L['A'].astype(np.float32)


def size(a, w, h, f=Image.HAMMING):
    if a.ndim == 2: a = a[..., None]
    return np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32), 'F').resize((w, h), f)) for i in range(a.shape[2])], -1)


def disc(I, A, r):
    """размытие объектива: каждая точка расплывается в ровный кружок"""
    h, w = A.shape; p = int(np.ceil(r)) + 2; y, x = np.mgrid[:h + 2 * p, :w + 2 * p]; y = np.minimum(y, h + 2 * p - y); x = np.minimum(x, w + 2 * p - x); k = np.clip(r + .5 - np.sqrt(x * x + y * y), 0, 1); k /= k.sum(); K = np.fft.rfft2(k)
    g = lambda a: np.fft.irfft2(np.fft.rfft2(np.pad(a, p, 'edge')) * K, s=k.shape)[p:-p, p:-p].clip(0).astype(np.float32)
    return np.stack([np.stack([g(q[..., c]) for c in range(3)], -1) for q in I]), g(A)


def pack(name, I, A, K, W, extra=None, q=88):
    """средний кадр + K основ (главные компоненты), по три в картинке"""
    n, h, w, _ = I.shape; M = I.mean(0); e = .004 * M.max(); m = M + e; X = (I / m).transpose(0, 3, 1, 2).reshape(n * 3, -1); wt = np.sqrt(np.minimum(M.mean(-1), M.mean() * 3)).ravel(); ix = np.random.default_rng(0).choice(h * w, 160000, replace=True, p=wt / wt.sum()); S = X[:, ix].astype(np.float64)
    ev, V = np.linalg.eigh(S @ S.T); V = V[:, ::-1][:, :K]; B = (V.T.astype(np.float32) @ X); lo = np.percentile(B[:, ix], .05, axis=1); hi = np.percentile(B[:, ix], 99.95, axis=1); kb = 0; H = round(W * h / w); mx = float(np.percentile(m, 99.97)) * 1.05
    kb += jpg(size((np.clip(m, 0, mx) / mx) ** (1 / 2.4), W, H).clip(0, 1), f'{DST}/{name}-m.jpg', q + 2); Q = np.clip((B - lo[:, None]) / (hi - lo)[:, None], 0, 1).reshape(K, h, w)
    for j in range(0, K, 3): kb += jpg(size(Q[j:j + 3].transpose(1, 2, 0), W, H).clip(0, 1), f'{DST}/{name}-b{j // 3 + 1}.jpg', q)
    a = np.stack([A, extra if extra is not None else A * 0, A * 0], -1); kb += jpg(size(a, W, H).clip(0, 1), f'{DST}/{name}-a.jpg', q)
    R = ((V.astype(np.float32) @ (Q.reshape(K, -1)[:, ix] * (hi - lo)[:, None] + lo[:, None])) * m.transpose(2, 0, 1).reshape(3, -1)[:, ix][np.arange(n * 3) % 3]); T = I.transpose(0, 3, 1, 2).reshape(n * 3, -1)[:, ix]; er = np.sqrt(((R - T) ** 2).mean()) / T.max()
    META[name] = {'k': K, 'mx': round(mx, 5), 'lo': [round(float(x), 5) for x in lo], 'd': [round(float(x), 5) for x in hi - lo], 'v': [[round(float(x), 4) for x in r] for r in V]}; print(name, W, H, kb // 1024, 'КБ, ошибка', f'{er:.4f}', flush=True); return kb


if __name__ == '__main__':
    T = '-t' if len(sys.argv) > 3 else ''
    D, use, I, A = load(f'{SRC_}/fot{T}.exr'); z = None
    if os.path.exists(f'{SRC_}/fot-z.exr'):
        L = exr(f'{SRC_}/fot-z.exr'); d = L[[k for k in L if k.lower() in ('depth', 'z')][0]][..., 0]; z = np.where(d < 50, np.clip((3.35 - d) / .6, 0, 1), 0); z = size(z, A.shape[1], A.shape[0])[..., 0]
        for _ in range(3): z = np.maximum(z, 0); z = np.asarray(Image.fromarray((z * 255).astype(np.uint8)).resize((A.shape[1] // 8, A.shape[0] // 8), Image.BOX).resize((A.shape[1], A.shape[0]), Image.BICUBIC)) / 255
    K = min(15, len(use) * 3); h, w = A.shape; f = I[:, int(h * .14):int(h * .52), int(w * .26):int(w * .62)]; META['dir'] = [D[i] for i in use]; META['face'] = [[round(float(x), 5) for x in q.mean((0, 1))] for q in f]
    pack('n', I, A, K, min(1080, w), z, 90); pack('nm', I, A, K, min(720, w), z, 90); del I
    if os.path.exists(f'{SRC_}/les{T}.exr'):
        D, use, I, A = load(f'{SRC_}/les{T}.exr'); h = A.shape[0]
        for n, r, W in (('l1', .05, 520), ('l2', .025, 640), ('l3', .0085, 880)): J, a = disc(I, A, r * h); pack(n, J, a, min(6, len(use) * 3), min(W, h), q=96 if n < 'l3' else 92)
    json.dump(META, open(f'{DST}/meta.json', 'w'), separators=(',', ':')); print('meta', os.path.getsize(f'{DST}/meta.json') // 1024, 'КБ')
