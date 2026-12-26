"""Фотограф: мраморная Зенобия (Harriet Hosmer, 1859; скан threedscans.com, без ограничений) в свадебной фате под 70 направлениями света (световая сцена). Браузер складывает их в солнце и небо любого часа.
   python fotograf.py <ширина> <spp> [test|проба]  → fot.exr и fot-dir.json"""
import sys, json
from lib import *
W_, SPP = int(sys.argv[1]), int(sys.argv[2]); MODE = sys.argv[3] if len(sys.argv) > 3 else ''
s = reset(); R = np.random.default_rng(4)
TURN = float(os.environ.get('TURN', 100)); z = np.load(os.environ['SLOI_CACHE'] + '/zenobia.npz'); v = z['v']; lo, hi = v.min(0), v.max(0); v = (v - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) / (hi[2] - lo[2]) * 1.72
ta = math.radians(TURN); v = np.stack([v[:, 0] * math.cos(ta) - v[:, 1] * math.sin(ta), v[:, 0] * math.sin(ta) + v[:, 1] * math.cos(ta), v[:, 2]], 1); hd = v[v[:, 2] > 1.56]; v[:, :2] -= (hd.min(0) + hd.max(0))[:2] / 2


def mesh(name, v, f, m=None):
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel().astype(np.float32)); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, f.shape[1], dtype=np.int32)); me.update(); me.validate(); me.shade_smooth()
    if m: me.materials.append(m)
    o = bpy.data.objects.new(name, me); s.collection.objects.link(o); return o


def crop(v, f, z0):
    k = (v[:, 2] > z0)[f].all(1); f = f[k]; u, i = np.unique(f, return_inverse=True); return v[u], i.reshape(f.shape)


def coarse(v, f, g=.012):
    """грубая копия для столкновений: вершины собраны в клетки по 12 мм"""
    k = np.round(v / g).astype(np.int64); _, i = np.unique(k, axis=0, return_inverse=True); i = i.ravel(); n = i.max() + 1; c = np.zeros((n, 3)); np.add.at(c, i, v); c /= np.bincount(i, minlength=n)[:, None]
    f = i[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; return c, f


mr = mat('mramor', (.83, .82, .80), .34, Subsurface_Weight=.35, Subsurface_Radius=(1, .75, .5), Subsurface_Scale=.012, Coat_Weight=.15, Coat_Roughness=.22)
nt = mr.node_tree; no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.2; no.inputs['Detail'].default_value = 9; no.inputs['Distortion'].default_value = 1.6; ra = nt.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .36; ra.color_ramp.elements[0].color = (.70, .69, .68, 1); ra.color_ramp.elements[1].position = .56; ra.color_ramp.elements[1].color = (.84, .83, .81, 1)
tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], no.inputs['Vector']); nt.links.new(no.outputs[0], ra.inputs[0]); nt.links.new(ra.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
fig = mesh('zenobia', *crop(v, z['f'], .55), mr); hd = v[v[:, 2] > 1.52]; bun = hd[np.argmax(hd[:, 0])]; TOP = v[:, 2].max(); print('узел волос', bun.round(3), 'верх', round(float(TOP), 3), 'голова', hd.min(0).round(3), hd.max(0).round(3))

# фата: собрана на гребне над узлом волос, лёгкий ветер относит её назад


def veil(nx=170, ny=130, l=1.35, frames=44):
    """конус складок от гребня на темени; дальше ткань падает сама"""
    CB = Vector((float(hd[:, 0].mean()) + .012, 0, TOP - .012)); V, F, U = [], [], []
    for j in range(ny + 1):
        t = j / ny; d = t * l; r = .035 + d * .56 + .035 * min(1, d * 12); h = d * .80 - .018 * math.sin(min(1, d * 9) * math.pi)
        for i in range(nx + 1):
            u = i / nx - .5; p = u * math.radians(214); q = 1 + (.10 * math.sin(u * 74 + .6) + .05 * math.sin(u * 131)) * min(1, .35 + d * 3)
            V.append((CB.x + math.cos(p) * r * q, math.sin(p) * r * q * .95, CB.z - h)); U.append((u * 2.2, d))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1))
    o = obj('fata', V, F, None, U, smooth=True); g = o.vertex_groups.new(name='pin'); g.add(list(range((nx + 1) * 2)), 1, 'REPLACE')
    q = mesh('telo', *coarse(*crop(v, z_f, .5))); q.modifiers.new('col', 'COLLISION'); q.collision.thickness_outer = .006; q.collision.cloth_friction = 6
    m = o.modifiers.new('cloth', 'CLOTH'); t = m.settings; t.quality = 6; t.mass = .02; t.air_damping = 1.2
    t.tension_stiffness = 12; t.compression_stiffness = 8; t.shear_stiffness = 3; t.bending_stiffness = .004; t.vertex_group_mass = 'pin'; t.pin_stiffness = 1
    m.collision_settings.collision_quality = 2; m.collision_settings.distance_min = .004; m.collision_settings.use_self_collision = False
    m.point_cache.frame_start = 1; m.point_cache.frame_end = frames; sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = frames
    for st, d, fl, sd in ((float(os.environ.get('WIND', 5)), (1, -.12, .12), 2.4, 3), (1.4, (.3, .9, .3), 2.5, 8)):
        w_ = bpy.data.objects.new('wind', None); sc.collection.objects.link(w_); w_.location = (-2, 0, 1); w_.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.view_layer.objects.active = w_; w_.select_set(True); bpy.ops.object.forcefield_toggle(); fd = w_.field; fd.type = 'WIND'; fd.strength = st; fd.noise = fl; fd.seed = sd; fd.flow = .3
    t0 = time.time()
    for f in range(1, frames + 1): sc.frame_set(f)
    print('фата', f'{time.time() - t0:.0f} с', flush=True)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n = bpy.data.objects.new('fata2', me); sc.collection.objects.link(n)
    bpy.data.objects.remove(o); bpy.data.objects.remove(q); return n


def tulle():
    m = bpy.data.materials.new('tul'); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); N = T.nodes.new; L = T.links.new
    out = N('ShaderNodeOutputMaterial'); mix = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent'); add = N('ShaderNodeMixShader'); d = N('ShaderNodeBsdfDiffuse'); t = N('ShaderNodeBsdfTranslucent')
    d.inputs[0].default_value = (.95, .95, .95, 1); t.inputs[0].default_value = (.95, .95, .95, 1); add.inputs[0].default_value = .5; L(d.outputs[0], add.inputs[1]); L(t.outputs[0], add.inputs[2])
    # чем острее угол, тем плотнее сетка: края и складки светятся, прямо почти не видно
    lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; r = N('ShaderNodeMapRange'); r.inputs[1].default_value = 0; r.inputs[2].default_value = 1; r.inputs[3].default_value = .13; r.inputs[4].default_value = .62
    L(lw.outputs['Facing'], r.inputs[0]); L(r.outputs[0], mix.inputs[0]); L(tr.outputs[0], mix.inputs[1]); L(add.outputs[0], mix.inputs[2]); L(mix.outputs[0], out.inputs[0]); return m


z_f = z['f']; cache = OUT + '/fata.npz'
if os.path.exists(cache) and MODE != 'fata':
    y = np.load(cache); f = obj('fata2', y['v'].tolist(), y['f'].tolist(), None, y['u'].tolist(), smooth=True)
else:
    f = veil(); me = f.data; v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); fc = np.array([p.vertices[:] for p in me.polygons]); uv = np.zeros((len(me.vertices), 2)); lp = me.uv_layers[0].data
    for l_ in me.loops: uv[l_.vertex_index] = lp[l_.index].uv
    np.savez(cache, v=v.reshape(-1, 3), f=fc, u=uv)
if MODE == 'fata': sys.exit()
f.data.materials.clear(); f.data.materials.append(tulle()); q = f.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 1

if MODE == 'glubina':  # расстояние до камеры: по нему кадр чуть поворачивается за пальцем
    cam((.022, -3.1, 1.46), (.022, 0, 1.43), 118, 36); s.camera.data.sensor_fit = 'VERTICAL'; s.camera.data.sensor_height = 32; s.render.film_transparent = True; s.view_layers[0].use_pass_z = True; f.modifiers['s'].render_levels = 0
    render(OUT + '/fot-z.exr', W_, round(W_ * 1.25), 16, exr=True, denoise=False); sys.exit()
# свет: 70 направлений; азимут 0 — из-за камеры, 90 — справа, 180 — в объектив
RING = [(-25, 8), (3, 20), (18, 18), (36, 14), (58, 9), (88, 1)]; DIR = [(e, i * 360 / n) for e, n in RING for i in range(n)]
CA = math.radians(0); cm = cam((.022, -3.1, 1.46), (.022, 0, 1.43), 118, 36); cm.data.sensor_fit = 'VERTICAL'; cm.data.sensor_height = 32
s.render.film_transparent = True
nm = [f'l{i}' for i in range(len(DIR))]
if MODE: use = [i for i, d in enumerate(DIR) if d in ((3, 180.0), (3, 90.0), (18, 40.0), (58, 0.0))]
else: use = range(len(DIR))
for i in use:
    e, a = DIR[i]; l = bpy.data.lights.new(nm[i], 'SUN'); l.energy = 3; l.angle = math.radians(9); o = bpy.data.objects.new(nm[i], l); s.collection.objects.link(o)
    a_, e_ = math.radians(a), math.radians(e); d = Vector((math.sin(a_) * math.cos(e_), -math.cos(a_) * math.cos(e_), math.sin(e_))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.lightgroup = nm[i]
groups(*[nm[i] for i in use]); world(color=(0, 0, 0), strength=0)
c_ = s.cycles; c_.max_bounces = 7; c_.transparent_max_bounces = 24; c_.adaptive_threshold = .006; c_.use_light_tree = True
json.dump({'dir': DIR, 'use': list(use)}, open(OUT + '/fot-dir.json', 'w'))
render(OUT + '/fot' + ('-t' if MODE else '') + '.exr', W_, round(W_ * 1.25), SPP, exr=True, denoise=False)
