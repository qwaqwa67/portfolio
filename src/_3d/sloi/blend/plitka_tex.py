"""Отдельные плитки из фото каталога: пэчворк, клинкер и песчаник сняты уже уложенными, а в сцене каждая плитка лежит сама.
Запуск: python plitka_tex.py <папка _foto/tiles> <папка k/plitka>"""
import sys
import numpy as np
from PIL import Image
S, O = sys.argv[1], sys.argv[2]

def homo(P, Q):
    """P (u,v) → Q (x,y) по наименьшим квадратам"""
    A = []
    for (u, v), (x, y) in zip(P, Q):
        A += [[u, v, 1, 0, 0, 0, -x * u, -x * v, -x], [0, 0, 0, u, v, 1, -y * u, -y * v, -y]]
    h = np.linalg.svd(np.array(A, float))[2][-1]
    return h / h[-1]

def warp(im, H, w, h, box=(0, 0, 1, 1)):
    """вырезать прямоугольник box (в координатах P) в картинку w×h, с двойным запасом точек"""
    a, b, c, d = box; k = 2
    M = H.reshape(3, 3) @ np.array([[(c - a) / (w * k), 0, a], [0, (d - b) / (h * k), b], [0, 0, 1]])
    M = M / M[2, 2]
    return im.transform((w * k, h * k), Image.PERSPECTIVE, tuple(M.flatten()[:8]), Image.BICUBIC).resize((w, h), Image.LANCZOS)

def level(L, amt=.7, sat=1.):
    """снимок темнеет к краям: яркость плиток подравниваем"""
    m = [np.asarray(i, float).mean() for i in L]; t = np.mean(m); R = []
    for i, v in zip(L, m):
        a = np.asarray(i, float) * (1 + (t / v - 1) * amt); g = a.mean(2, keepdims=True)
        R.append(Image.fromarray(np.clip(g + (a - g) * sat, 0, 255).astype('uint8')))
    return R

def sheet(L, n, w, h, name, q=84):
    s = Image.new('RGB', (n * w, -(-len(L) // n) * h))
    for i, im in enumerate(L): s.paste(im, (i % n * w, i // n * h))
    s.save(f'{O}/{name}.jpg', quality=q, progressive=True, subsampling=0); print(name, s.size)

# пэчворк: середины плиток на фото (1400 px) и их место в сетке
C = {(0, 0): (675, 587), (1, 0): (893, 712), (2, 0): (1125, 838), (0, 1): (540, 797), (0, 2): (400, 1035), (0, 3): (243, 1277), (1, 1): (765, 935), (2, 1): (1000, 1077),
     (1, 2): (630, 1175), (2, 2): (865, 1325), (-1, 0): (462, 460), (-2, 0): (247, 345), (0, -1): (800, 375), (1, -1): (1020, 495), (2, -1): (1247, 615), (-1, -1): (587, 258),
     (0, -2): (922, 175), (1, -2): (1135, 290), (-1, 1): (320, 680), (-1, 2): (175, 898), (-2, 1): (110, 545)}
im = Image.open(f'{S}/tiles-06-2.jpg').convert('RGB')
H = homo(list(C), list(C.values())); e = .455
T = [(0, 0), (1, 0), (2, 0), (0, 1), (-1, 0), (0, -1), (1, -1), (2, -1), (0, -2), (1, -2), (-1, 1), (1, 2), (2, 1), (-1, 2), (0, 2), (1, 1)]
sheet(level([warp(im, H, 256, 256, (u - e, v - e, u + e, v + e)) for u, v in T], .75, .86), 4, 256, 256, 'cem')

# клинкер: полоски 4:1 из кирпичей (на снимке 1280 px)
im = Image.open(f'{S}/tiles-10-2.jpg').convert('RGB'); k = im.width / 1280
B = [(602, 120, 376, 94), (610, 226, 352, 88), (152, 668, 388, 97), (166, 768, 368, 92), (606, 668, 390, 97), (606, 768, 390, 97), (400, 925, 520, 130), (20, 408, 420, 105)]
sheet(level([im.crop([round(v * k) for v in (x, y, x + w, y + h)]).resize((512, 128), Image.LANCZOS) for x, y, w, h in B], .5, .74), 2, 512, 128, 'clk')

# песчаник: плиты 2:1 с поправкой наклона (на снимке 1200 px)
im = Image.open(f'{S}/tiles-12-2.jpg').convert('RGB'); k = im.width / 1200
Q = [[(520, 172), (1026, 172), (1130, 346), (526, 316)], [(6, 378), (645, 415), (696, 692), (6, 650)], [(358, 695), (1045, 738), (1180, 1050), (334, 1050)], [(665, 418), (1190, 447), (1190, 612), (694, 584)],
     [(4, 672), (340, 690), (326, 840), (4, 828)], [(120, 238), (362, 250), (360, 372), (88, 356)]]
U = [(0, 0), (1, 0), (1, 1), (0, 1)]
L = level([warp(im, homo(U, [(x * k, y * k) for x, y in q]), 512, 256) for q in Q], .6)
L += [L[2].transpose(Image.FLIP_LEFT_RIGHT), L[1].transpose(Image.ROTATE_180)]
sheet(L, 2, 512, 256, 'sand')
