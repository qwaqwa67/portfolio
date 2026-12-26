"""Общее для съёмки слоёв: чистая сцена, импорт моделей, материалы, Cycles, чтение слоёв EXR."""
import bpy, os, math, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ph

OUT = os.environ.get('SLOI_OUT', '/tmp/sloi-out')
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.max_bounces = 8
    c.diffuse_bounces = 4
    c.glossy_bounces = 4
    c.transmission_bounces = 8
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.view_settings.view_transform = 'Standard'
    s.render.film_transparent = False
    w = bpy.data.worlds.new('w'); s.world = w
    return s


def glb(name, res='2k', at=(0, 0, 0), rot=0, scale=1.0, by=None):
    """модель Poly Haven: пустышка-родитель с положением, поворотом (градусы) и масштабом"""
    path = by or ph.model(name, res)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None:
            o.parent = e
    e.location = at; e.rotation_euler = (0, 0, math.radians(rot)); e.scale = (scale,) * 3
    bpy.context.view_layer.update()
    return e


def kids(e):
    r = []
    for o in e.children:
        r.append(o); r += kids(o)
    return r


def bounds(e):
    P = [o.matrix_world @ Vector(c) for o in kids(e) + [e] if o.type == 'MESH' for c in o.bound_box]
    a = np.array(P)
    return a.min(0), a.max(0)


def mat(name, color=(.8, .8, .8), rough=.5, metal=0, **k):
    m = bpy.data.materials.new(name)
    if not m.node_tree: m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for n, v in k.items():
        b.inputs[n.replace('_', ' ')].default_value = v
    return m


def texmat(name, a, scale=1.0, res='2k', bump=1.0, tint=None, rough=None, rot=0, sat=None):
    """материал из набора карт; масштаб — повторов на метр по координатам объекта"""
    t = ph.tex(a, res); m = mat(name); T = m.node_tree; b = T.nodes['Principled BSDF']
    co = T.nodes.new('ShaderNodeTexCoord'); mp = T.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale,) * 3; mp.inputs['Rotation'].default_value = (0, 0, math.radians(rot))
    T.links.new(co.outputs['UV'], mp.inputs[0])

    def img(p, data):
        n = T.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(p, check_existing=True)
        if data: n.image.colorspace_settings.name = 'Non-Color'
        T.links.new(mp.outputs[0], n.inputs[0]); return n
    d = img(t.get('Diffuse') or t.get('diff') or t.get('col_01'), 0)
    if sat is not None:
        hs = T.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; T.links.new(d.outputs[0], hs.inputs['Color']); d = hs
    if tint:
        x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
        T.links.new(d.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*tint, 1); T.links.new(x.outputs[2], b.inputs['Base Color'])
    else: T.links.new(d.outputs[0], b.inputs['Base Color'])
    if rough is None and 'Rough' in t: T.links.new(img(t['Rough'], 1).outputs[0], b.inputs['Roughness'])
    elif rough is not None: b.inputs['Roughness'].default_value = rough
    if 'nor_gl' in t:
        n = T.nodes.new('ShaderNodeNormalMap'); n.inputs['Strength'].default_value = bump
        T.links.new(img(t['nor_gl'], 1).outputs[0], n.inputs['Color']); T.links.new(n.outputs[0], b.inputs['Normal'])
    return m


def obj(name, verts, faces, m=None, uv=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if uv is not None:
        l = me.uv_layers.new(name='uv')
        for p in me.polygons:
            for li in p.loop_indices: l.data[li].uv = uv[me.loops[li].vertex_index]
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    return o


def quad(name, a, b, c, d, m, su=1, sv=1):
    """прямоугольник a-b-c-d; развёртка в метрах"""
    A, B, D = Vector(a), Vector(b), Vector(d); u, v = (B - A).length * su, (D - A).length * sv
    return obj(name, [a, b, c, d], [(0, 1, 2, 3)], m, [(0, 0), (u, 0), (u, v), (0, v)])


def box(name, lo, hi, m, bevel=0):
    x0, y0, z0 = lo; x1, y1, z1 = hi
    V = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new(name); W, G, U = [], [], []
    for f in F:
        i = len(W); W += [V[j] for j in f]; G.append((i, i + 1, i + 2, i + 3)); p = [Vector(V[j]) for j in f]
        a, b = (p[1] - p[0]).length, (p[3] - p[0]).length; U += [(0, 0), (a, 0), (a, b), (0, b)]
    o = obj(name, W, G, m, U)
    if bevel:
        w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5
        q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 3; o.data.shade_smooth(); q.harden_normals = False
    return o


def world(hdr=None, strength=1, rot=0, color=None, group=None):
    w = bpy.context.scene.world
    if not w.node_tree: w.use_nodes = True
    T = w.node_tree; T.nodes.clear(); o = T.nodes.new('ShaderNodeOutputWorld'); b = T.nodes.new('ShaderNodeBackground'); T.links.new(b.outputs[0], o.inputs[0])
    b.inputs[1].default_value = strength
    if hdr:
        e = T.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(hdr, check_existing=True)
        c = T.nodes.new('ShaderNodeTexCoord'); m = T.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value = (0, 0, math.radians(rot))
        T.links.new(c.outputs['Generated'], m.inputs[0]); T.links.new(m.outputs[0], e.inputs[0]); T.links.new(e.outputs[0], b.inputs[0])
    elif color is not None: b.inputs[0].default_value = (*color, 1)
    if group: w.lightgroup = group
    return w


def cam(at, to, lens=35, sensor=36, up='Y'):
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); s = bpy.context.scene; s.collection.objects.link(o); s.camera = o
    c.lens = lens; c.sensor_width = sensor; o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', up).to_euler()
    return o


def render(path, w, h, spp=64, exr=False, denoise=True):
    s = bpy.context.scene; r = s.render; r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 100
    s.cycles.samples = spp; s.cycles.use_denoising = denoise
    try: s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    f = r.image_settings
    if exr:
        try: f.media_type = 'MULTI_LAYER_IMAGE'
        except Exception: pass
        f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '16'
    else:
        try: f.media_type = 'IMAGE'
        except Exception: pass
        f.file_format = 'PNG'; f.color_mode = 'RGB'
    r.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); print('кадр', os.path.basename(path), w, h, spp, f'{time.time() - t:.1f} с', flush=True)
    return path


def srgb(x):
    x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)


def jpg(a, path, q=88, sub=0):
    """массив 0…1 (уже в нужной гамме) → JPEG без прореживания цвета"""
    from PIL import Image
    a = np.clip(a * 255 + .5, 0, 255).astype(np.uint8); Image.fromarray(a).save(path, quality=q, subsampling=sub, optimize=True); return os.path.getsize(path)


def groups(*names):
    """слои света: каждый источник потом отдельной картинкой"""
    vl = bpy.context.view_layer
    for n in names: vl.lightgroups.add(name=n)
    vl.cycles.denoising_store_passes = True


def spot(name, at, to, watts, angle=70, blend=.6, radius=.03, color=(1, 1, 1), group=None):
    l = bpy.data.lights.new(name, 'SPOT'); l.energy = watts; l.spot_size = math.radians(angle); l.spot_blend = blend; l.shadow_soft_size = radius; l.color = color
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    if group: o.lightgroup = group
    return o


def area(name, at, to, watts, sx, sy=None, color=(1, 1, 1), group=None, seen=False):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = watts; l.color = color; l.size = sx
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = seen
    if group: o.lightgroup = group
    return o


def glow(name, strength, color=(1, 1, 1)):
    m = bpy.data.materials.new(name)
    if not m.node_tree: m.use_nodes = True
    T = m.node_tree; T.nodes.clear(); o = T.nodes.new('ShaderNodeOutputMaterial'); e = T.nodes.new('ShaderNodeEmission'); T.links.new(e.outputs[0], o.inputs[0]); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = strength
    return m


def exr(path):
    """слои многослойного EXR: {имя: массив h×w×(3|1)}"""
    import OpenEXR
    r = {}
    with OpenEXR.File(path, separate_channels=True) as f:
        for p in f.parts:
            for n, c in p.channels.items():
                k, ch = n.rsplit('.', 1); r.setdefault(k.split('.', 1)[-1], {})[ch] = np.asarray(c.pixels, np.float32)
    o = {}
    for k, v in r.items():
        q = [c for c in ('R', 'G', 'B') if c in v] or [c for c in ('X', 'Y', 'Z') if c in v] or list(v)
        o[k] = np.stack([v[c] for c in q], -1)
        if k == 'Combined' and 'A' in v: o['A'] = v['A']
    return o


def clean(c, L, q='high'):
    """убрать шум с одного слоя, опираясь на цвет и рельеф поверхности"""
    import pyoidn
    a, n = L.get('Denoising Albedo'), L.get('Denoising Normal')
    return pyoidn.denoise(np.ascontiguousarray(c), a, n, hdr=True, quality=q)


def lum(c): return c @ np.array([.2126, .7152, .0722], np.float32)
