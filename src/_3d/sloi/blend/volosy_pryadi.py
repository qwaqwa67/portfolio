"""Салон: линии, вдоль которых лежат пряди. Направление волос читается с готового слоя m.jpg (у каждого волоска свой тон),
   от уровня лопаток линии ведутся вверх и вниз. Результат — таблица line в k/volosy/meta.json: ny строк сверху вниз, в каждой nx чисел, x*1000.
   python volosy_pryadi.py ../k/volosy [превью.png]"""
import sys, json
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw
K = sys.argv[1]; im = np.asarray(Image.open(K + '/m.jpg')).astype(np.float32) / 255; H, W = im.shape[:2]; M, S = im[..., 0], im[..., 2]
w = np.clip((M - .75) / .2, 0, 1); w = nd.minimum_filter(w, 7); gx, gy = nd.gaussian_filter(S, 1.2, (0, 1)), nd.gaussian_filter(S, 1.2, (1, 0)); sg = (34, 16); A = nd.gaussian_filter(w, sg) + 1e-6
xx, yy, xy = (nd.gaussian_filter(w * a, sg) / A for a in (gx * gx, gy * gy, gx * gy)); th = .5 * np.arctan2(2 * xy, xx - yy)  # угол градиента; волос идёт поперёк
dx = np.clip(-np.tan(th), -1.6, 1.6)  # сдвиг по x на один пиксель вниз
ok = nd.gaussian_filter(w, sg) > .12; sm = lambda a: nd.gaussian_filter(a * ok, (22, 14)) / np.maximum(nd.gaussian_filter(ok * 1., (22, 14)), 1e-3); D = sm(dx)
top, bot = .905, .045; NY, NX = 19, 27; Y0 = .33; Ys = np.linspace(top, bot, NY); r = round((1 - Y0) * H); c = np.where(M[r] > .5)[0]; a, b = c.min(), c.max(); X = np.linspace(a - 14, b + 14, NX); P = np.empty((H, NX)); P[r] = X
at = lambda y, x: nd.map_coordinates(D, [np.full(NX, y), np.clip(x, 0, W - 1)], order=1, mode='nearest')
for y in range(r, H - 1): P[y + 1] = P[y] + at(y, P[y])
for y in range(r, 0, -1): P[y - 1] = P[y] - at(y, P[y])
T = np.array([P[min(H - 1, max(0, round((1 - y) * H)))] for y in Ys]) / W; J = json.load(open(K + '/meta.json')); J['line'] = {'nx': NX, 'ny': NY, 'top': top, 'bot': bot, 'x': [int(round(v * 1000)) for v in T.ravel()]}; json.dump(J, open(K + '/meta.json', 'w'), separators=(',', ':'))
print('ширина на строках', (T[:, -1] - T[:, 0]).round(3).tolist())
if len(sys.argv) > 2:
    q = Image.fromarray((np.stack([S * M] * 3, -1) * 255).astype(np.uint8)); d = ImageDraw.Draw(q)
    for i in range(NX): d.line([(T[j, i] * W, (1 - Ys[j]) * H) for j in range(NY)], fill=(255, 80 + i * 6, 0), width=2)
    q.save(sys.argv[2])
