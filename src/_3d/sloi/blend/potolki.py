"""Потолки: гостиная вокруг человека (панорама 204° × 122°). Каждая лампа — свой слой, цвет света и яркость выбирает браузер.
   python potolki.py <полотно: mat sat gl tex star> <ширина> <проб> [вид: pano|flat]"""
from lib import *

FIN = sys.argv[1] if len(sys.argv) > 1 else 'gl'
W_ = int(sys.argv[2]) if len(sys.argv) > 2 else 920
SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 48
W, D, H = 5.8, 4.8, 2.75
CAM = (4.15, .95, 1.42)
LON, LAT = (-102, 102), (-43, 79)  # что видно вокруг человека, градусы
YAW = 38                          # куда смотрит середина: в дальний левый угол
SPOTS = [(x, y) for y in (1.0, 4.2) for x in (.85, 2.2, 3.55, 4.95)]
s = reset(); R = np.random.default_rng(4)
S = [f's{i}' for i in range(len(SPOTS))]
groups('day', *S, 'lu', 'ko', 'to', 'zv')

# --- материалы
wall = mat('wall', (.80, .775, .73), .8)
deep = mat('deep', (.085, .118, .19), .7)
white = mat('white', (.86, .86, .85), .35)
floor = texmat('floor', 'herringbone_parquet', .55, tint=(1.6, 1.6, 1.56), bump=.5, sat=.4)
black = mat('black', (.012, .012, .014), .38); brass = mat('brass', (.75, .52, .24), .24, 1)
sofa = texmat('sofa', 'rough_linen', 3.2, tint=(.74, .71, .66), bump=.8, rough=.9)
blue = texmat('blue', 'cotton_jersey', 5, tint=(.24, .38, .62), rough=.9); mus = texmat('mus', 'cotton_jersey', 5, tint=(.86, .58, .18), rough=.9)
rug = texmat('rug', 'curly_teddy_natural', 1.6, tint=(.9, .88, .84), rough=1, bump=1.4)

# --- полотно
C = {'mat': (.88, .88, .87), 'sat': (.88, .865, .84), 'gl': (.84, .85, .86), 'tex': (.80, .78, .74), 'star': (.012, .018, .045)}[FIN]
ceil = mat('ceil', C, {'mat': .85, 'sat': .30, 'gl': .018, 'tex': .95, 'star': .5}[FIN], IOR={'gl': 2.15, 'sat': 1.7}.get(FIN, 1.45))
if FIN == 'tex':
    ceil = texmat('ceil', 'rough_linen', 1.4, tint=(1.0, .97, .92), rough=.95, bump=1.0)


def shine(m, strength, seen=None, limb=0):
    """добавить материалу свечение: комнату освещает strength, глаз видит seen (к краю шара слабее на limb)"""
    T = m.node_tree; o = next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL'); b = o.inputs[0].links[0].from_socket
    a, e, lp, mx = (T.nodes.new(n) for n in ('ShaderNodeAddShader', 'ShaderNodeEmission', 'ShaderNodeLightPath', 'ShaderNodeMix')); mx.data_type = 'FLOAT'
    mx.inputs[2].default_value = strength; mx.inputs[3].default_value = strength if seen is None else seen
    T.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); T.links.new(mx.outputs[0], e.inputs[1])
    if limb:
        w, q, k = T.nodes.new('ShaderNodeLayerWeight'), T.nodes.new('ShaderNodeMath'), T.nodes.new('ShaderNodeMath'); w.inputs[0].default_value = .5
        q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = -limb; q.inputs[2].default_value = 1; k.operation = 'MULTIPLY'; k.inputs[1].default_value = seen
        T.links.new(w.outputs['Facing'], q.inputs[0]); T.links.new(q.outputs[0], k.inputs[0]); T.links.new(k.outputs[0], mx.inputs[3])
    T.links.new(b, a.inputs[0]); T.links.new(e.outputs[0], a.inputs[1]); T.links.new(a.outputs[0], o.inputs[0]); return m


# слой «zv» — не свет, а маска полотна: по ней браузер рисует звёзды, свет в комнату она не даёт
shine(ceil, 0, 1); ceil.cycles.emission_sampling = 'NONE'

# --- коробка
g = .03  # зазор «парящего» контура
wy0, wy1, wz0, wz1 = .9, 3.5, .02, 2.42  # окно в левой стене
quad('pol', (0, 0, 0), (W, 0, 0), (W, D, 0), (0, D, 0), floor)
quad('dal', (0, D, 0), (W, D, 0), (W, D, H + .1), (0, D, H + .1), deep)
quad('pra', (W, D, 0), (W, 0, 0), (W, 0, H + .1), (W, D, H + .1), wall)
quad('zad', (W, 0, 0), (0, 0, 0), (0, 0, H + .1), (W, 0, H + .1), wall)
for a, b, z0, z1 in ((0, wy0, 0, H + .1), (wy1, D, 0, H + .1), (wy0, wy1, wz1, H + .1), (wy0, wy1, 0, wz0)):
    quad('lev', (0, a, z0), (0, b, z0), (0, b, z1), (0, a, z1), wall)
quad('pot', (g, g, H), (g, D - g, H), (W - g, D - g, H), (W - g, g, H), ceil).lightgroup = 'zv'
quad('nad', (-.3, -.3, H + .1), (W + .3, -.3, H + .1), (W + .3, D + .3, H + .1), (-.3, D + .3, H + .1), mat('nad', (.6, .6, .6)))
# контур: светящаяся полоса в зазоре
ko = glow('ko', 26)
for a, b, c, d in (((0, 0), (W, 0), (W, g), (0, g)), ((0, D - g), (W, D - g), (W, D), (0, D)), ((0, g), (g, g), (g, D - g), (0, D - g)), ((W - g, g), (W, g), (W, D - g), (W - g, D - g))):
    o = quad('kont', (*a, H + .012), (*b, H + .012), (*c, H + .012), (*d, H + .012), ko); o.lightgroup = 'ko'
# плинтус
for a, b in (((0, D - .014, 0), (W, D, .075)), ((W - .014, 0, 0), (W, D, .075)), ((0, 0, 0), (W, .014, .075)), ((0, 0, 0), (.014, wy0, .075)), ((0, wy1, 0), (.014, D, .075))): box('pl', a, b, white, .003)
# окно
for y in (wy0, (wy0 + wy1) / 2 - .03, wy1 - .06): box('r', (-.16, y, wz0), (-.09, y + .06, wz1), black, .004)
for z in (wz0, wz1 - .06): box('r', (-.16, wy0, z), (-.09, wy1, z + .06), black, .004)
for a, b in (((-.2, wy0 - .001, 0), (0, wy0, wz1)), ((-.2, wy1, 0), (0, wy1 + .001, wz1)), ((-.2, wy0, wz1), (0, wy1, wz1 + .001)), ((-.2, wy0, -.01), (0, wy1, wz0))): box('ot', a, b, white)


def curtain(y0, y1, m, x=.13, amp=.045, n=9, top=H - .015, seed=1):
    r = np.random.default_rng(seed); V, F, U = [], [], []; nu, nv = 220, 14; ph = r.uniform(0, 6.28, 5); L = 0; q = None
    for i in range(nu + 1):
        t = i / nu; w = 0
        for j in range(nv + 1):
            z = j / nv; k = 1 - .35 * z
            f = math.sin(t * n * 6.283 + .5 * math.sin(t * 11 + ph[0])) + .28 * math.sin(t * n * 12.6 + ph[1] + z)
            V.append((x + amp * k * f + .012 * math.sin(z * 5 + t * 9 + ph[2]), y0 + (y1 - y0) * t + .012 * k * math.sin(t * n * 12.6 + ph[3]), .012 + (top - .012) * z)); U.append((t * (y1 - y0) * 2.1, z * top))
        if i:
            a = (i - 1) * (nv + 1); b = i * (nv + 1)
            F += [(a + j, b + j, b + j + 1, a + j + 1) for j in range(nv)]
    o = obj('sht', V, F, m, U, True); return o


cloth = texmat('port', 'rough_linen', 2.4, tint=(.56, .60, .66), rough=.95, bump=.7)
curtain(.12, 1.02, cloth, .15, .055, 6, seed=2); curtain(3.42, 4.5, cloth, .15, .055, 7, seed=5)
sheer = bpy.data.materials.new('tul'); sheer.node_tree or setattr(sheer, 'use_nodes', True); T = sheer.node_tree; T.nodes.clear()
o_, mx, tr, tl, df = (T.nodes.new(n) for n in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeBsdfTransparent', 'ShaderNodeBsdfTranslucent', 'ShaderNodeBsdfDiffuse'))
m2 = T.nodes.new('ShaderNodeMixShader'); m2.inputs[0].default_value = .5; tl.inputs[0].default_value = df.inputs[0].default_value = (.95, .94, .92, 1)
T.links.new(tl.outputs[0], m2.inputs[1]); T.links.new(df.outputs[0], m2.inputs[2]); T.links.new(tr.outputs[0], mx.inputs[1]); T.links.new(m2.outputs[0], mx.inputs[2]); mx.inputs[0].default_value = .42; T.links.new(mx.outputs[0], o_.inputs[0])
curtain(.95, 1.75, sheer, .07, .03, 7, seed=7); curtain(2.75, 3.48, sheer, .07, .03, 7, seed=9)


def puff(name, lo, hi, m, h=.05, seed=0, wr=.006, k=5):
    """подушка: коробка со скруглением, вздутая к середине, с лёгкими складками"""
    r = np.random.default_rng(seed); lo, hi = np.array(lo), np.array(hi); c, e = (lo + hi) / 2, (hi - lo) / 2; n = 26
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=n, use_grid_fill=True)
    ph_ = r.uniform(0, 6.28, (4, 3)); fr = r.uniform(2, 7, (4, 3)); uvl = bm.loops.layers.uv.new('uv')
    for f in bm.faces:
        a = max(range(3), key=lambda i: abs(f.normal[i])); q = [i for i in range(3) if i != a]
        for l in f.loops: l[uvl].uv = (l.vert.co[q[0]] * e[q[0]], l.vert.co[q[1]] * e[q[1]])
    for v in bm.verts:
        p = np.array(v.co); a = np.abs(p) ** k; l = a.sum() ** (1 / k); p = p / max(l, 1e-6) * 1.0 if l > 1 else p
        t = int(np.argmin(e)); q = [i for i in range(3) if i != t]
        b = (1 - abs(p[q[0]]) ** 3) * (1 - abs(p[q[1]]) ** 3)
        w = sum(math.sin(p @ fr[i] + ph_[i, 0]) for i in range(4)) / 4 * wr
        d = p * e; d[t] += np.sign(p[t]) * (h * b * abs(p[t]) + w); v.co = c + d
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); s.collection.objects.link(o); me.materials.append(m); me.shade_smooth(); return o


def group(at, rot, *os):
    e = bpy.data.objects.new('g', None); s.collection.objects.link(e)
    for o in os: o.parent = e
    e.location = at; e.rotation_euler = (0, 0, math.radians(rot)); return e


def sofa_(at, rot, L=2.5):
    o = [puff('osn', (-L / 2, -.46, .12), (L / 2, .46, .30), sofa, .0, 1, .0, 9)]
    for i in (-1, 1): o.append(puff('ruc', (i * L / 2 - .11, -.47, .12), (i * L / 2 + .11, .46, .62), sofa, .02, 3 + i, .003, 6))
    o.append(puff('sp', (-L / 2, .28, .12), (L / 2, .48, .80), sofa, .01, 6, .003, 7)); w = (L - .24) / 2
    for i in range(2):
        x = -L / 2 + .12 + w * i; o.append(puff('sid', (x + .004, -.48, .29), (x + w - .004, .30, .46), sofa, .035, 10 + i, .004, 6))
        b = puff('pod', (x + .02, .10, .46), (x + w - .02, .32, .86), sofa, .05, 20 + i, .008, 5); o.append(b)
    for x, m, a, z in ((-.86, blue, 12, 8), (.80, mus, -10, -6), (.52, blue, -16, 4)):
        p = puff('dek', (-.23, -.07, -.23), (.23, .07, .23), m, .05, int(x * 10) + 40, .006, 4); p.location = (x, .02, .70); p.rotation_euler = (math.radians(-18), math.radians(a), math.radians(z)); o.append(p)
    for x in (-L / 2 + .12, L / 2 - .12):
        for y in (-.36, .36): o.append(box('n', (x - .02, y - .02, 0), (x + .02, y + .02, .13), black))
    return group(at, rot, *o)


sofa_((2.55, D - .56, 0), 0)
quad('kover', (1.15, 1.75, .012), (4.05, 1.75, .012), (4.05, 3.75, .012), (1.15, 3.75, .012), rug); box('kr', (1.15, 1.75, 0), (4.05, 3.75, .0115), rug)
glb('modern_coffee_table_01', at=(2.6, 2.72, .012), rot=90); glb('tea_set_01', at=(2.72, 2.74, .405), rot=30, scale=.9); glb('book_encyclopedia_set_01', at=(2.25, 2.7, .405), rot=12) if 0 else None
glb('mid_century_lounge_chair', at=(4.62, 2.95, 0), rot=-58)
e = glb('pachira_aquatica_01', at=(5.1, 4.2, .30), rot=200, scale=.92)  # берём одно растение из набора
for o in kids(e):
    if o.type == 'MESH':
        if o.name.endswith('_d'): o.location.x -= 4
        else: bpy.data.objects.remove(o)
P_ = [(.0, .0), (.15, .0), (.165, .02), (.19, .32), (.185, .34), (.172, .34), (.165, .30), (0, .30)]; n = 72
obj('kashpo', [(r * math.cos(i / n * 6.2832) + 5.1, r * math.sin(i / n * 6.2832) + 4.2, z) for r, z in P_ for i in range(n)], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(P_) - 1) for i in range(n)], mat('kashpo', (.80, .78, .74), .55), None, True)
glb('modern_wooden_cabinet', at=(W - .3, 1.55, 0), rot=-90, scale=.86); glb('ceramic_vase_01', at=(W - .32, 2.2, .585), rot=0, scale=.9)
# дверь и выключатель на задней стене
box('dv', (1.35, 0, 0), (2.25, .035, 2.1), white, .003); box('nl', (1.27, 0, 0), (1.35, .05, 2.18), white, .004); box('nl', (2.25, 0, 0), (2.33, .05, 2.18), white, .004); box('nl', (1.27, 0, 2.1), (2.33, .05, 2.18), white, .004)
for z in (.14, 1.12): box('fl', (1.47, .033, z), (2.13, .037, z + .84), mat('fl', (.80, .80, .79), .4), .003)
box('ru', (2.12, .035, 1.0), (2.14, .08, 1.02), black); box('ru', (2.02, .07, 1.0), (2.14, .085, 1.018), black, .003); box('vy', (2.44, 0, .95), (2.52, .012, 1.03), white, .003)
# картины
paper = mat('paper', (.86, .83, .77), .7)


def art(at, rot, w, h, shapes):
    o = [box('ram', (-w / 2 - .015, -.03, -h / 2 - .015), (w / 2 + .015, 0, h / 2 + .015), black, .002), quad('list', (-w / 2, -.031, -h / 2), (w / 2, -.031, -h / 2), (w / 2, -.031, h / 2), (-w / 2, -.031, h / 2), paper)]
    for i, (kind, x, z, r, c) in enumerate(shapes):
        n = 64; y = -.0315 - .0003 * i; a0, a1 = (0, 2 * math.pi) if kind == 'o' else (0, math.pi)
        o.append(obj('f', [(x, y, z)] + [(x + r * math.cos(a0 + (a1 - a0) * k / n), y, z + r * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)], [(0, k + 1, k + 2) for k in range(n)], mat('c', c, .8)))
    return group(at, rot, *o)


art((1.95, D, 1.62), 0, .62, .84, [('o', .04, .12, .17, (.80, .36, .14)), ('h', -.02, -.30, .24, (.10, .16, .30)), ('h', .10, -.30, .13, (.86, .62, .28))])
art((2.78, D, 1.62), 0, .62, .84, [('h', 0, -.10, .22, (.42, .55, .72)), ('o', -.10, -.22, .09, (.86, .62, .28)), ('o', .11, .22, .06, (.10, .16, .30))])
art((W, 1.55, 1.52), -90, 1.15, .78, [('h', -.25, -.28, .30, (.10, .16, .30)), ('h', .22, -.28, .24, (.62, .72, .84)), ('o', .16, .16, .10, (.86, .52, .20))])

# --- лампы
ring = mat('ring', (.82, .82, .82), .22); opal = lambda n, *k: shine(mat(n, (.90, .90, .885), .22), *k)  # матовое белое стекло: выключенная лампа остаётся белой, а не чёрной
for i, (x, y) in enumerate(SPOTS):
    bpy.ops.mesh.primitive_torus_add(location=(x, y, H - .002), major_radius=.047, minor_radius=.006, major_segments=40); bpy.context.object.data.materials.append(ring)
    bpy.ops.mesh.primitive_circle_add(vertices=40, radius=.042, fill_type='NGON', location=(x, y, H - .003), rotation=(math.pi, 0, 0)); o = bpy.context.object; o.data.materials.append(opal('g', 55, 1.9)); o.lightgroup = S[i]
    o.visible_diffuse = False
    spot('sp', (x, y, H - .012), (x, y, 0), 34, 78, .75, .035, group=S[i])
# люстра: три матовых шара на латуни
for k, (dx, dy, z) in enumerate(((0, .0, 2.02), (.30, .12, 2.22), (-.24, .20, 2.30))):
    x, y = 2.75 + dx, 2.4 + dy
    bpy.ops.mesh.primitive_uv_sphere_add(radius=(.13, .10, .085)[k], location=(x, y, z), segments=48, ring_count=24); o = bpy.context.object; o.data.shade_smooth(); o.data.materials.append(opal('sh', 9, 3.4, .72)); o.lightgroup = 'lu'
    bpy.ops.mesh.primitive_cylinder_add(radius=.006, depth=H - z - .08, location=(x, y, (H + z + .08) / 2)); bpy.context.object.data.materials.append(brass)
    bpy.ops.mesh.primitive_cylinder_add(radius=.03, depth=.03, location=(x, y, z + (.13, .10, .085)[k] + .008)); bpy.context.object.data.materials.append(brass)
bpy.ops.mesh.primitive_cylinder_add(radius=.17, depth=.025, vertices=64, location=(2.77, 2.5, H - .013)); bpy.context.object.data.materials.append(brass)
# торшер у дивана
tx, ty = 4.18, D - .42
bpy.ops.mesh.primitive_cylinder_add(radius=.15, depth=.02, vertices=64, location=(tx, ty, .01)); bpy.context.object.data.materials.append(black)
bpy.ops.mesh.primitive_cylinder_add(radius=.009, depth=1.5, location=(tx, ty, .76)); bpy.context.object.data.materials.append(black)
n = 64; sh = bpy.data.materials.new('abaj'); sh.node_tree or setattr(sh, 'use_nodes', True); T = sh.node_tree; T.nodes.clear(); a, b, c, d = (T.nodes.new(x) for x in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeBsdfTranslucent', 'ShaderNodeBsdfDiffuse')); c.inputs[0].default_value = d.inputs[0].default_value = (.9, .84, .74, 1); T.links.new(c.outputs[0], b.inputs[1]); T.links.new(d.outputs[0], b.inputs[2]); T.links.new(b.outputs[0], a.inputs[0])
V = [((.15 if j else .21) * math.cos(i / n * 6.2832) + tx, (.15 if j else .21) * math.sin(i / n * 6.2832) + ty, 1.36 + .28 * j) for j in (0, 1) for i in range(n)]
obj('ab', V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], sh, None, True)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.045, location=(tx, ty, 1.50)); o = bpy.context.object; o.data.materials.append(glow('t', 70)); o.lightgroup = 'to'
# день за окном
world(ph.hdri('kloppenheim_06', '2k'), 2.6, 205, group='day')
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 13; sun.angle = .02; so = bpy.data.objects.new('sun', sun); s.collection.objects.link(so); so.rotation_euler = Vector((.86, .22, -.52)).to_track_quat('-Z', 'Y').to_euler(); so.lightgroup = 'day'
area('port', (-.25, (wy0 + wy1) / 2, 1.2), (3, (wy0 + wy1) / 2, 1.2), 1, 2.6, 2.4, group='day').data.cycles.is_portal = True

# --- камера и съёмка
c = cam(CAM, (CAM[0] + math.sin(math.radians(-YAW)), CAM[1] + math.cos(math.radians(-YAW)), CAM[2]), 14)
view = sys.argv[4] if len(sys.argv) > 4 else 'pano'
h = round(W_ * 9 / 16)
if view == 'pano':
    c.data.type = 'PANO'; q = c.data if hasattr(c.data, 'latitude_min') else c.data.cycles
    q.panorama_type = 'EQUIRECTANGULAR'; q.latitude_min, q.latitude_max = (math.radians(v) for v in LAT); q.longitude_min, q.longitude_max = (math.radians(v) for v in LON)
    h = round(W_ * (LAT[1] - LAT[0]) / (LON[1] - LON[0]))
if FIN in ('mat', 'sat', 'tex') and view == 'pano':  # комната та же, что под глянцем: снимаем только потолок
    r = s.render; r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_max_y = 0, 1, 1; r.border_min_y = (10 - LAT[0]) / (LAT[1] - LAT[0])
render(f'{OUT}/pot-{FIN}.exr', W_, h, SPP, exr=True, denoise=False)
