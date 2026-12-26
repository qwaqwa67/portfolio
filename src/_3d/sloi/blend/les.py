"""Фотограф: луг и опушка за невестой, те же 70 сторон света, что у fotograf.py.
   Снимается резко; размытие объектива считает fotograf_up.py. python les.py <ширина> <spp> [test]"""
import sys, json, random
from lib import *
W_, SPP, MODE = int(sys.argv[1]), int(sys.argv[2]), (sys.argv[3] if len(sys.argv) > 3 else '')
s = reset(); R = random.Random(4); CAM = (.022, -3.1, 1.46)


def proto(name, res='1k'):
    """модель целиком в одну коллекцию; дальше только копии. Возвращает список деревьев (у Poly Haven их бывает несколько в файле)"""
    before = set(bpy.data.objects); glb(name, res); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update(); out = []
    for o in [o for o in new if o.type == 'MESH']:
        lo, hi = bounds(o); me = o.data; M = o.matrix_world.copy(); out.append((me, M, lo, hi)); print(name, o.name, [round(x, 1) for x in (*lo, *hi)], len(me.polygons))
    for o in new: bpy.data.objects.remove(o)
    return out


def put(p, x, y, h, rot=None, z=0):
    me, M, lo, hi = p; k = h / (hi[2] - lo[2]); c = Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))
    o = bpy.data.objects.new('t', me); s.collection.objects.link(o)
    o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(R.uniform(0, 6.28) if rot is None else rot, 4, 'Z') @ Matrix.Scale(k, 4) @ c @ M; return o


def leafy(me, k=.55, tint=(2.1, 2.3, .8)):
    """листья просвечивают: без этого против солнца они чёрные"""
    for m in me.materials:
        if not m or m.get('l'): continue
        m['l'] = 1; T_ = m.node_tree; b = next((n for n in T_.nodes if n.type == 'BSDF_PRINCIPLED'), None); u = next(n for n in T_.nodes if n.type == 'OUTPUT_MATERIAL')
        if not b: continue
        t = T_.nodes.new('ShaderNodeBsdfTranslucent'); x = T_.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tint, 1)
        c = b.inputs['Base Color']; T_.links.new(c.links[0].from_socket, x.inputs[6]) if c.links else setattr(x.inputs[6], 'default_value', c.default_value); T_.links.new(x.outputs[2], t.inputs[0])
        v = T_.nodes.new('ShaderNodeMix'); v.data_type = 'RGBA'; v.blend_type = 'MULTIPLY'; v.inputs[0].default_value = 1; v.inputs[7].default_value = (1.7, 1.75, 1.2, 1)
        if c.links: T_.links.new(c.links[0].from_socket, v.inputs[6]); T_.links.new(v.outputs[2], c)
        a = T_.nodes.new('ShaderNodeMixShader'); a.inputs[0].default_value = k; T_.links.new(b.outputs[0], a.inputs[1]); T_.links.new(t.outputs[0], a.inputs[2]); q = b.inputs['Alpha']
        if q.links:
            al = q.links[0].from_socket; T_.links.remove(q.links[0]); q.default_value = 1; z = T_.nodes.new('ShaderNodeBsdfTransparent'); w = T_.nodes.new('ShaderNodeMixShader'); T_.links.new(al, w.inputs[0]); T_.links.new(z.outputs[0], w.inputs[1]); T_.links.new(a.outputs[0], w.inputs[2]); a = w
        T_.links.new(a.outputs[0], u.inputs['Surface'])


T = [p for n in ('island_tree_02', 'tree_small_02', 'searsia_burchellii') for p in proto(n) if p[3][2] - p[2][2] > 1.2]
G = proto('grass_medium_02'); F_ = proto('dandelion_01')[:2]
for p in T: leafy(p[0])
for p in G + F_: leafy(p[0], .5)
print('деревьев', len(T), 'трав', len(G))
# опушка в два ряда, ближе — отдельные деревья справа и слева
for i in range(46):  # просвет за фатой: низкое солнце проходит на луг
    x = -26 + i * 1.15 + R.uniform(-.5, .5); g = 1.5 < x < 7.5; put(R.choice(T), x, R.uniform(74, 92), R.uniform(1.8, 2.8) if g else R.uniform(4.6, 8.6), z=-.3)
for i in range(16): put(R.choice(T), -11 + i * 1.5 + R.uniform(-.6, .6), R.uniform(52, 62), R.uniform(1.2, 2.4), z=-.2)
put(T[0], 6.3, 27, 7.5); put(T[-1], -5.6, 34, 5.2)
gm = texmat('lug', 'forrest_ground_01', .35, tint=(.75, 1.0, .45)); quad('zemlya', (-80, 2, 0), (80, 2, 0), (80, 160, 0), (-80, 160, 0), gm)
for i in range(5200):
    y = 4 + 56 * R.random() ** 1.5; f = i % 26 == 0; put(R.choice(F_ if f else G), R.uniform(-.17, .17) * (y + 3.1), y, R.uniform(.2, .3) if f else R.uniform(.3, .62))
RING = [(-25, 8), (3, 20), (18, 18), (36, 14), (58, 9), (88, 1)]; DIR = [(e, i * 360 / n) for e, n in RING for i in range(n)]
cm = cam(CAM, (CAM[0], 0, 1.43), 118, 36); cm.data.sensor_fit = 'VERTICAL'; cm.data.sensor_height = 32
s.render.film_transparent = True; nm = [f'l{i}' for i in range(len(DIR))]
use = [i for i, d in enumerate(DIR) if d in ((3, 180.0), (3, 90.0), (18, 40.0), (58, 0.0))] if MODE else range(len(DIR))
for i in use:
    e, a = DIR[i]; l = bpy.data.lights.new(nm[i], 'SUN'); l.energy = 3; l.angle = math.radians(5); o = bpy.data.objects.new(nm[i], l); s.collection.objects.link(o)
    a_, e_ = math.radians(a), math.radians(e); d = Vector((math.sin(a_) * math.cos(e_), -math.cos(a_) * math.cos(e_), math.sin(e_))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.lightgroup = nm[i]
groups(*[nm[i] for i in use]); world(color=(0, 0, 0), strength=0)
c_ = s.cycles; c_.max_bounces = 5; c_.transparent_max_bounces = 16; c_.adaptive_threshold = .02
json.dump({'dir': DIR, 'use': list(use)}, open(OUT + '/les-dir.json', 'w'))
render(OUT + '/les' + ('-t' if MODE else '') + '.exr', W_, W_, SPP, exr=True, denoise=False)
