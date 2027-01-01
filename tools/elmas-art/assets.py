"""Elmas Avı 3B çizimleri (Blender/Cycles, şeffaf arka plan, gölge yakalayıcı zeminli)."""
import sys, math, random
sys.path.insert(0, '/home/claude/blend')
from common import *

OUT = '/home/claude/blend/out/'


def catcher(size=60, z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z))
    p = bpy.context.active_object
    p.is_shadow_catcher = True
    return p


def node_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']


def noise_bump(nt, bsdf, scale=8.0, strength=0.4, detail=8.0):
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = scale
    nz.inputs['Detail'].default_value = detail
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = strength
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], bsdf.inputs['Normal'])
    return nz


def rock_mat(name='rock', base=(0.2, 0.16, 0.12)):
    m, nt, b = node_mat(name)
    b.inputs['Roughness'].default_value = 0.85
    nz = noise_bump(nt, b, 5.0, 0.9)
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (base[0] * 0.45, base[1] * 0.45, base[2] * 0.45, 1)
    cr.color_ramp.elements[1].color = (*base, 1)
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    return m


def gold_mat():
    m, nt, b = node_mat('gold')
    b.inputs['Base Color'].default_value = (1.0, 0.62, 0.16, 1)
    b.inputs['Metallic'].default_value = 1.0
    b.inputs['Roughness'].default_value = 0.22
    noise_bump(nt, b, 30.0, 0.08)
    return m


def wood_mat(dark=1.0):
    m, nt, b = node_mat('wood')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.wave_type = 'RINGS'
    wv.inputs['Scale'].default_value = 3.0
    wv.inputs['Distortion'].default_value = 6.0
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (0.16 * dark, 0.08 * dark, 0.03 * dark, 1)
    cr.color_ramp.elements[1].color = (0.42 * dark, 0.24 * dark, 0.1 * dark, 1)
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector'])
    nt.links.new(wv.outputs['Fac'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.7
    return m


def emit_mat(name, c1, c2, strength=12.0):
    """Alev: alttan üste sarıdan kırmızıya giden ışık yayan yüzey."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (*c1, 1)
    cr.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    nt.links.new(sep.outputs['Z'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], em.inputs['Color'])
    em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    return m


def flame(loc, h, w, tilt=(0, 0), twist=30, mat=None, seed=1):
    N, R = 28, 18
    v, f = [], []
    for j in range(R + 1):
        t = j / R
        r = w * (math.sin(math.pi * min(1, t * 1.25)) ** 0.8) * (1 - t) ** 0.55
        z = t * h
        for k in range(N):
            a = k / N * 2 * math.pi + t * math.radians(twist)
            v.append((math.cos(a) * r, math.sin(a) * r, z))
    for j in range(R):
        for k in range(N):
            a0, a1 = j * N + k, j * N + (k + 1) % N
            f.append((a0, a1, a1 + N, a0 + N))
    o = mesh_obj('flame', v, f, smooth=True)
    t = bpy.data.textures.new('fl%d' % seed, 'CLOUDS'); t.noise_scale = 0.35
    d = o.modifiers.new('D', 'DISPLACE'); d.texture = t; d.strength = w * 0.35; d.texture_coords = 'GLOBAL'
    o.location = loc
    o.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), 0)
    if mat:
        o.data.materials.append(mat)
    return o


def ico(loc, r, sub=3, m=None, disp=0.35, seed=0, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.active_object
    o.scale = scale
    if disp:
        t = bpy.data.textures.new('T%d' % seed, 'CLOUDS')
        t.noise_scale = 0.7
        d = o.modifiers.new('D', 'DISPLACE')
        d.texture = t
        d.strength = disp * r
        d.texture_coords = 'GLOBAL'
        o.location = (loc[0] + seed * 0.37, loc[1], loc[2])
        o.location = loc
    if m:
        o.data.materials.append(m)
    bpy.ops.object.shade_flat()
    return o


def setup(cam=(0, -6, 4.2), target=(0, 0, 0.6), lens=55, hdri='courtyard.exr', hs=1.0, k=0.45, exp=0.0, std=False):
    reset()
    if std:
        bpy.context.scene.view_settings.view_transform = 'Standard'
        bpy.context.scene.view_settings.look = 'None'
    bpy.context.scene.view_settings.exposure = exp
    world(hdri, hs, rot=0.4)
    light('AREA', (2.5, -3.5, 5), 1100 * k, size=3)
    light('AREA', (-4, -1, 3), 350 * k, size=3, color=(0.85, 0.9, 1))
    light('AREA', (0, 4, 3), 700 * k, size=2, color=(1, 0.9, 0.75))
    camera(cam, target, lens)


# ---------------- nesneler ----------------

def pile(path):
    setup(cam=(0, -6.6, 5.4), target=(0, 0, 0.25), lens=60, k=1.0)
    catcher()
    random.seed(7)
    ruby = gem_mat('ruby', (0.92, 0.03, 0.09), ior=1.77, absorb=1.1)
    dia = gem_mat('dia', (0.97, 0.99, 1.0), ior=2.42, absorb=0.05)
    spots = [(0, -0.1, 1.25, 8, 0, 0.7), (-1.05, -.2, .38, 20, 30, .8), (1.05, -.15, .38, -25, -20, .8), (-.5, .85, .35, 35, 60, .72), (.55, .8, .35, -30, 10, .72), (-.1, -1.0, .3, 10, -40, .6), (1.5, .7, .3, 50, 5, .55), (-1.55, .65, .3, -45, 80, .55)]
    for i, (x, y, z, rx, rz, s) in enumerate(spots):
        g = brilliant('P%d' % i, r=s, table=0.55, crown=0.36 * s, pav=0.9 * s)
        g.data.materials.append(dia if i == 0 else ruby)
        g.location = (x, y, z * s + 0.3 * s)
        g.rotation_euler = (math.radians(rx), math.radians(random.uniform(-20, 20)), math.radians(rz))
    render(path, res=384, samples=140)


def relic(path):
    setup(cam=(0, -6.8, 3.0), target=(0, 0, 1.55), lens=55, k=0.8)
    catcher()
    g = gold_mat()
    prof = [(0.0, 0.0), (1.05, 0.0), (1.1, 0.08), (0.95, 0.18), (0.32, 0.35), (0.2, 0.7), (0.34, 0.95), (0.2, 1.2), (0.26, 1.45), (0.75, 1.65), (1.15, 2.1), (1.32, 2.75), (1.38, 3.05), (1.3, 3.08), (1.22, 2.78), (1.05, 2.2), (0.7, 1.82), (0.0, 1.75)]
    N = 64
    v, f = [], []
    for (r, z) in prof:
        for k in range(N):
            a = k / N * 2 * math.pi
            v.append((math.cos(a) * r, math.sin(a) * r, z))
    for ri in range(len(prof) - 1):
        for k in range(N):
            a0, a1 = ri * N + k, ri * N + (k + 1) % N
            f.append((a0, a1, a1 + N, a0 + N))
    o = mesh_obj('cup', v, f, smooth=True)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.001); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    o.data.materials.append(g)
    ruby = gem_mat('ruby', (0.92, 0.03, 0.09), ior=1.77, absorb=1.0)
    tq = gem_mat('tq', (0.1, 0.85, 0.75), ior=1.6, absorb=1.2)
    for k in range(8):
        a = k / 8 * 2 * math.pi - math.pi / 2
        gm = brilliant('r%d' % k, r=0.17, crown=0.07, pav=0.16)
        rr = 1.2
        gm.location = (math.cos(a) * rr, math.sin(a) * rr, 2.45)
        gm.rotation_euler = (math.radians(90), 0, a + math.pi / 2)
        gm.data.materials.append(ruby if k % 2 == 0 else tq)
    render(path, res=384, samples=110)


def torch(path):
    setup(cam=(0, -8.6, 3.0), target=(0.15, 0, 2.55), lens=52, hdri='night.exr', hs=0.9, std=True)
    # sap
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.2, depth=3.2, location=(0, 0, 1.6))
    s = bpy.context.active_object; s.rotation_euler = (0, math.radians(8), 0)
    tp = s.modifiers.new('T', 'SIMPLE_DEFORM'); tp.deform_method = 'TAPER'; tp.factor = 0.4
    s.data.materials.append(wood_mat())
    # sargı
    cl, nt, b = node_mat('cloth'); b.inputs['Base Color'].default_value = (0.35, 0.25, 0.15, 1); b.inputs['Roughness'].default_value = 0.95
    noise_bump(nt, b, 40, 0.5)
    for i in range(4):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.3 - i * 0.01, minor_radius=0.09, location=(0.22 + 0.01 * i, 0, 3.05 + i * 0.13))
        t = bpy.context.active_object; t.rotation_euler = (0, math.radians(8), 0); t.data.materials.append(cl)
    # alev: dil dil
    outer = emit_mat('fo', (1, .42, .06), (.85, .08, .01), 2.4)
    mid = emit_mat('fm', (1, .66, .16), (1, .3, .03), 3.2)
    core = emit_mat('fc', (1, .95, .7), (1, .72, .2), 4.5)
    flame((0.34, 0, 3.35), 2.0, 0.55, (0, 6), 50, outer, 1)
    flame((0.5, -0.05, 3.4), 1.3, 0.32, (0, 24), 70, outer, 2)
    flame((0.15, 0.05, 3.4), 1.2, 0.3, (0, -18), -60, outer, 3)
    flame((0.34, -0.08, 3.38), 1.4, 0.36, (4, 4), 40, mid, 4)
    flame((0.34, -0.15, 3.4), 0.8, 0.2, (0, 2), 20, core, 5)
    light('POINT', (0.35, -0.3, 4.0), 260, color=(1, 0.55, 0.2))
    render(path, res=320, samples=110, res_y=384)


def tent(path):
    setup(cam=(4.2, -6.5, 3.4), target=(0.3, -0.4, 0.9), lens=46, hdri='sunset.exr', hs=0.6, k=0.35)
    catcher()
    w, d, hgt = 2.4, 3.0, 2.2
    v = [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (0, -d / 2, hgt), (-w / 2, d / 2, 0), (w / 2, d / 2, 0), (0, d / 2, hgt)]
    f = [(0, 2, 5, 3), (1, 4, 5, 2), (0, 1, 2), (3, 5, 4)]
    o = mesh_obj('Tent', v, f)
    sb = o.modifiers.new('S', 'SUBSURF'); sb.levels = 1; sb.subdivision_type = 'SIMPLE'
    so = o.modifiers.new('So', 'SOLIDIFY'); so.thickness = 0.04
    m, nt, b = node_mat('canvas'); b.inputs['Base Color'].default_value = (0.03, 0.16, 0.09, 1); b.inputs['Roughness'].default_value = 0.9
    noise_bump(nt, b, 60, 0.25)
    o.data.materials.append(m)
    # kapı
    dv = [(-0.45, -d / 2 - 0.03, 0), (0.45, -d / 2 - 0.03, 0), (0, -d / 2 - 0.03, 1.45)]
    door = mesh_obj('Door', dv, [(0, 1, 2)])
    dm, _, db = node_mat('door'); db.inputs['Base Color'].default_value = (0.02, 0.02, 0.015, 1)
    door.data.materials.append(dm)
    # direk ve iple
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=0.5, location=(0, -d / 2 - 0.02, hgt + 0.15))
    bpy.context.active_object.data.materials.append(wood_mat())
    # küçük kamp ateşi
    for a in (0, 60, 120):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.09, depth=0.9, location=(2.0, -2.2, 0.1))
        lg = bpy.context.active_object; lg.rotation_euler = (math.radians(90), 0, math.radians(a)); lg.data.materials.append(wood_mat(0.7))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.28, location=(2.0, -2.2, 0.45))
    bpy.data.objects.remove(bpy.context.active_object)
    flame((2.0, -2.2, 0.15), 0.9, 0.3, (0, 0), 50, emit_mat('fire', (1, .6, .12), (.9, .15, .02), 2.8), 40)
    flame((2.0, -2.3, 0.15), 0.5, 0.15, (0, 0), 30, emit_mat('fire2', (1, .95, .7), (1, .7, .2), 4), 41)
    light('POINT', (2.0, -2.4, 0.7), 180, color=(1, 0.55, 0.2))
    render(path, res=384, samples=110)


def rocks(path):
    setup(cam=(0, -7, 3.2), target=(0, 0, 1.1), lens=55)
    catcher()
    m = rock_mat()
    random.seed(3)
    for i, (x, y, z, r) in enumerate([(-1.0, 0.2, 0.55, 0.75), (0.9, 0.3, 0.6, 0.85), (0.0, -0.4, 0.4, 0.55), (-0.2, 0.9, 0.5, 0.6)]):
        ico((x, y, z), r, 4, m, 0.55, i, (1, 1, 0.75))
    for i, (x, z, r) in enumerate([(-0.6, 2.4, 0.28), (0.5, 3.0, 0.22), (1.3, 2.2, 0.18), (-1.3, 3.2, 0.16), (0.1, 3.7, 0.14)]):
        o = ico((x, -0.2, z), r, 2, m, 0.5, 10 + i)
        o.rotation_euler = (random.random() * 3, random.random() * 3, random.random() * 3)
    render(path, res=384, samples=110)


def spider(path):
    setup(cam=(0, -5.5, 5.2), target=(0, 0.2, 0.3), lens=55)
    catcher()
    m, nt, b = node_mat('chitin'); b.inputs['Base Color'].default_value = (0.02, 0.02, 0.025, 1); b.inputs['Roughness'].default_value = 0.25
    b.inputs['Coat Weight'].default_value = 0.8 if 'Coat Weight' in b.inputs else 0
    noise_bump(nt, b, 25, 0.15)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=(0, 0.75, 0.75)); ab = bpy.context.active_object; ab.scale = (0.85, 1.05, 0.7); bpy.ops.object.shade_smooth(); ab.data.materials.append(m)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.55, location=(0, -0.55, 0.55)); th = bpy.context.active_object; th.scale = (1, 1.1, 0.7); bpy.ops.object.shade_smooth(); th.data.materials.append(m)
    # kırmızı kum saati işareti
    rm, _, rb = node_mat('mark'); rb.inputs['Base Color'].default_value = (0.8, 0.02, 0.03, 1); rb.inputs['Roughness'].default_value = 0.3
    for z, s in ((1.28, 0.22), (1.18, 0.16)):
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=s, depth=0.05, location=(0, 0.55 + (z - 1.2) * 2, z))
        c = bpy.context.active_object; c.rotation_euler = (math.radians(-12), 0, math.radians(90 if z > 1.2 else -90)); c.data.materials.append(rm)
    # gözler
    em = emit_mat('eye', (1, .1, .05), (1, .2, .1), 6)
    for x in (-0.17, 0.17, -0.32, 0.32):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07 if abs(x) < 0.2 else 0.05, location=(x, -1.05, 0.68 + (0.05 if abs(x) < 0.2 else 0)))
        bpy.context.active_object.data.materials.append(em)
    # bacaklar: eğri + kalınlık
    for side in (-1, 1):
        for k in range(4):
            cu = bpy.data.curves.new('leg', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.055; cu.bevel_resolution = 4
            sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
            ang = math.radians(-50 + k * 33)
            x0, y0 = side * 0.4, -0.55 + k * 0.12
            pts = [(x0, y0, 0.6), (side * (0.4 + 1.2 * math.cos(ang)), y0 + 1.2 * math.sin(ang) * 0.9, 1.35), (side * (0.4 + 2.3 * math.cos(ang)), y0 + 2.3 * math.sin(ang) * 0.9, 0.02)]
            for p, q in zip(sp.bezier_points, pts):
                p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
            sp.bezier_points[0].radius = 1.2; sp.bezier_points[2].radius = 0.45
            o = bpy.data.objects.new('leg', cu); link(o); o.data.materials.append(m)
    render(path, res=384, samples=110)


def snake(path):
    setup(cam=(0, -6.5, 4.4), target=(0, 0, 0.7), lens=55, hdri='forest.exr', hs=1.3)
    catcher()
    m, nt, b = node_mat('scales')
    tc = nt.nodes.new('ShaderNodeTexCoord'); vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 28
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.05, 0.22, 0.03, 1); cr.color_ramp.elements[1].color = (0.35, 0.7, 0.12, 1)
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector']); nt.links.new(vo.outputs['Distance'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.6; nt.links.new(vo.outputs['Distance'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.35
    cu = bpy.data.curves.new('body', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.24; cu.bevel_resolution = 6
    sp = cu.splines.new('BEZIER')
    pts = []
    for i in range(14):
        t = i / 13
        a = t * 3.2 * math.pi
        r = 1.5 - t * 0.9
        pts.append((math.cos(a) * r, math.sin(a) * r * 0.85, 0.25 + t * 0.15))
    pts += [(0.45, -0.15, 0.9), (0.35, -0.55, 1.75)]
    sp.bezier_points.add(len(pts) - 1)
    for p, q in zip(sp.bezier_points, pts):
        p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = 1.0
    sp.bezier_points[0].radius = 0.15; sp.bezier_points[1].radius = 0.5
    sp.bezier_points[-1].radius = 0.85
    o = bpy.data.objects.new('snake', cu); link(o); o.data.materials.append(m)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.34, location=(0.33, -0.78, 1.95)); hd = bpy.context.active_object
    hd.scale = (0.85, 1.35, 0.6); hd.rotation_euler = (math.radians(-25), 0, 0); bpy.ops.object.shade_smooth(); hd.data.materials.append(m)
    ey = emit_mat('eye', (1, .85, .1), (1, .9, .2), 4)
    for x in (0.12, 0.54):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(x, -1.0, 2.05)); bpy.context.active_object.data.materials.append(ey)
    tm, _, tb = node_mat('tongue'); tb.inputs['Base Color'].default_value = (0.8, 0.05, 0.08, 1)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.025, depth=0.5, location=(0.33, -1.35, 1.75)); tg = bpy.context.active_object; tg.rotation_euler = (math.radians(70), 0, 0); tg.data.materials.append(tm)
    render(path, res=384, samples=110)


def mummy(path):
    setup(cam=(1.2, -7.2, 2.4), target=(0, 0, 1.85), lens=52, hdri='night.exr', hs=0.5, k=0.35)
    light('AREA', (-3, 2.5, 4), 700, size=1.5, color=(0.6, 0.75, 1))
    catcher()
    m, nt, b = node_mat('bandage')
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 9; wv.inputs['Distortion'].default_value = 4.5
    wv.bands_direction = 'Z'
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.09, 0.065, 0.035, 1); cr.color_ramp.elements[1].color = (0.6, 0.52, 0.36, 1)
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); nt.links.new(wv.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1.0; bp.inputs['Distance'].default_value = 0.15; nt.links.new(wv.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.95
    def part(loc, r, scale, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=loc)
        o = bpy.context.active_object; o.scale = scale; o.rotation_euler = rot; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
    def cyl(loc, r, d, rot=(0, 0, 0), r2=None):
        bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=r, radius2=r2 if r2 else r * 0.85, depth=d, location=loc)
        o = bpy.context.active_object; o.rotation_euler = rot; bpy.ops.object.shade_smooth()
        bv = o.modifiers.new('B', 'BEVEL'); bv.width = r * 0.35; bv.segments = 4
        o.data.materials.append(m); return o
    cyl((0, 0, 1.75), 0.52, 1.5, r2=0.46)
    part((0, 0, 2.95), 0.38, (0.92, 0.9, 1.12))
    cyl((0, 0, 2.58), 0.18, 0.3)
    for s_ in (-1, 1):
        cyl((s_ * 0.62, -0.55, 2.25), 0.15, 1.2, (math.radians(95), 0, math.radians(-s_ * 8)), 0.12)
        cyl((s_ * 0.24, 0, 0.55), 0.2, 1.1, (0, math.radians(s_ * 4), 0), 0.17)
    ey = emit_mat('eye', (1, .75, .1), (1, .85, .3), 6)
    for x in (-0.13, 0.13):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.055, location=(x, -0.33, 3.0)); bpy.context.active_object.data.materials.append(ey)
    light('POINT', (0, -1.2, 2.9), 30, color=(1, 0.8, 0.3))
    render(path, res=320, samples=110, res_y=384)


def fire(path):
    setup(cam=(0, -6.8, 2.8), target=(0, 0, 1.2), lens=55, hdri='night.exr', hs=0.6, std=True)
    catcher()
    for a in (0, 60, 120, 30, 150):
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.16, depth=2.2, location=(0, 0, 0.18))
        lg = bpy.context.active_object; lg.rotation_euler = (math.radians(90), math.radians(8 if a % 60 else -6), math.radians(a)); lg.data.materials.append(wood_mat(0.8))
    outer = emit_mat('fo', (1, .4, .05), (.85, .07, .01), 2.2)
    mid = emit_mat('fm', (1, .64, .15), (1, .3, .03), 3.0)
    core = emit_mat('fc', (1, .95, .7), (1, .72, .2), 4.5)
    for k, (x, y, h, w, tx, ty, tw) in enumerate([(0, 0, 2.7, .8, 0, 0, 60), (.5, .1, 1.9, .5, 0, 18, 80), (-.55, .05, 2.0, .5, 0, -20, -70), (.2, -.35, 1.6, .45, -12, 8, 40), (-.25, .35, 1.7, .45, 12, -8, -40), (.75, -.1, 1.2, .32, 0, 30, 90), (-.8, -.1, 1.1, .3, 0, -30, -90)]):
        flame((x, y, 0.2), h, w, (tx, ty), tw, outer, 10 + k)
    flame((0, -0.2, 0.22), 1.7, 0.5, (0, 0), 30, mid, 30)
    flame((0.3, -0.25, 0.22), 1.1, 0.3, (0, 12), 50, mid, 31)
    flame((0, -0.35, 0.22), 0.9, 0.28, (0, 0), 20, core, 32)
    light('POINT', (0, -0.6, 1.2), 500, color=(1, 0.5, 0.15))
    render(path, res=384, samples=110)


ALL = {'pile': pile, 'relic': relic, 'torch': torch, 'tent': tent, 'rocks': rocks, 'spider': spider, 'snake': snake, 'mummy': mummy, 'fire': fire}
if __name__ == '__main__':
    import os
    os.makedirs(OUT, exist_ok=True)
    which = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else list(ALL)
    for w in which:
        ALL[w](OUT + w + '.png')
