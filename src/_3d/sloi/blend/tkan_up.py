# Ткани для магазина одежды: из сканов Poly Haven (CC0) вырезается бесшовный квадрат, в одну картинку кладётся
# наклон ниток (красный, зелёный) и светлота (синий). Запуск: python tkan_up.py <папка со сканами> <папка k/tkan>
import sys
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1:3]
# ткань: скан, сколько точек скана взять, поворот, усиление наклона
F = {'hlopok': ('cotton_jersey', 900, 1, 2.2), 'futer': ('jogging_melange', 1000, 0, 1.0), 'tvil': ('terlenka', 900, 0, 1.5), 'plash': ('bi_stretch', 1000, 0, 2.6)}
N = 640


def load(p):
    return np.asarray(Image.open(p).convert('RGB'), np.float32) / 255


def blur(a, r):
    """размытие тремя проходами по прямоугольнику"""
    for _ in range(3):
        for ax in (0, 1):
            p = [(0, 0)] * a.ndim
            p[ax] = (r + 1, r)
            c = np.cumsum(np.pad(a, p, 'edge'), ax, np.float64)
            n = a.shape[ax]
            a = ((np.take(c, np.arange(2 * r + 1, n + 2 * r + 1), ax) - np.take(c, np.arange(n), ax)) / (2 * r + 1)).astype(np.float32)
    return a


def seamless(a, m):
    """края накладываются внахлёст: справа на левый, снизу на верхний"""
    h = a.shape[0] - m
    t = np.linspace(0, 1, m, dtype=np.float32)
    w = np.sqrt(t), np.sqrt(1 - t)  # шум не бледнеет на стыке
    a = a - .5
    b = a[:, :h].copy()
    b[:, :m] = a[:, :m] * w[0][None, :, None] + a[:, h:h + m] * w[1][None, :, None]
    c = b[:h].copy()
    c[:m] = b[:m] * w[0][:, None, None] + b[h:h + m] * w[1][:, None, None]
    return c + .5


for name, (sc, px, rot, k) in F.items():
    d, n = load(f'{SRC}/{sc}_diff.jpg'), load(f'{SRC}/{sc}_nor_gl.jpg')
    o = (d.shape[0] - px) // 2
    m = px // 8
    d, n = d[o:o + px + m, o:o + px + m], n[o:o + px + m, o:o + px + m] * 2 - 1
    if rot:  # петли идут столбиками сверху вниз
        d, n = np.rot90(d), np.rot90(n)
        n = np.stack([-n[..., 1], n[..., 0], n[..., 2]], -1)
    g = d @ np.array([.2126, .7152, .0722], np.float32)
    g = g / blur(g, 60 if name == 'futer' else 24) * .5  # крупные пятна скана не нужны
    xy = n[..., :2] - blur(n[..., :2], 30)
    a = np.dstack([xy[..., 0] * k * .5 + .5, xy[..., 1] * k * .5 + .5, g])
    a = seamless(a.astype(np.float32), m)
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((N, N), Image.LANCZOS)
    im.save(f'{OUT}/{name}.jpg', quality=80, subsampling=0, optimize=True)
    print(name, a.shape, np.std(a, (0, 1)).round(3))
