"""Şehir Kralı çizimleri: piyonlar (6 renk), ev, otel, jeton, zar yüzleri, dünya küresi, masa sahnesi, Şans/Sürpriz kartları."""
import bpy, math, os, sys, random
from mathutils import Vector
sys.path.insert(0, os.path.dirname(__file__))
from common import reset, world, light, camera, render, mesh_obj
from kart_assets import lin, rrect, slab, ring, plastic

OUT = os.path.join(os.path.dirname(__file__), 'out', 'sehir')
os.makedirs(OUT, exist_ok=True)
S = int(os.environ.get('S', 96))
PC = ['#e5484d', '#3e8ef7', '#30a46c', '#f5c518', '#a46be0', '#f7862a']


def studio(tilt=38, dist=12, ortho=None, lens=70, target=(0, 0, 0), az=0):
    sc = reset()
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    world('studio.exr', 0.5, 0.8)
    light('SUN', (-4, -3, 7), 2.6)
    light('AREA', (3, -4, 5), 180, size=4)
    t = math.radians(tilt)
    a = math.radians(az)
    loc = (target[0] + dist * math.sin(t) * math.sin(a), target[1] - dist * math.sin(t) * math.cos(a), target[2] + dist * math.cos(t))
    camera(loc, target, lens=lens, ortho=ortho)
    return sc


def lathe(name, prof, m, seg=64):
    """prof: [(r, z), ...] alttan üste; dönel yüzey."""
    v, f = [], []
    n = len(prof)
    for k in range(seg):
        a = 2 * math.pi * k / seg
        for r, z in prof:
            v.append((r * math.cos(a), r * math.sin(a), z))
    for k in range(seg):
        k2 = (k + 1) % seg
        for i in range(n - 1):
            f.append([k * n + i, k2 * n + i, k2 * n + i + 1, k * n + i + 1])
    v.append((0, 0, prof[0][1])); v.append((0, 0, prof[-1][1]))
    b, t = len(v) - 2, len(v) - 1
    for k in range(seg):
        k2 = (k + 1) % seg
        f.append([k2 * n, k * n, b])
        f.append([k * n + n - 1, k2 * n + n - 1, t])
    ob = mesh_obj(name, v, f, smooth=True)
    ob.data.materials.append(m)
    return ob


def pawn(i):
    studio(tilt=34, dist=10, ortho=2.55, target=(0, 0, 0.95))
    m = plastic('p', lin(PC[i]), rough=0.18, bump=0)
    prof = [(0.62, 0.0), (0.64, 0.05), (0.64, 0.14), (0.58, 0.2), (0.44, 0.26), (0.36, 0.36), (0.3, 0.55), (0.24, 0.85), (0.2, 1.05), (0.34, 1.1), (0.36, 1.14), (0.2, 1.2)]
    lathe('body', prof, m)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.36, location=(0, 0, 1.5), segments=64, ring_count=32)
    h = bpy.context.active_object; h.data.materials.append(m)
    for p in h.data.polygons: p.use_smooth = True
    render(os.path.join(OUT, 'pawn_%d.png' % i), res=72, res_y=96, samples=S)


def house(kind):
    studio(tilt=55, dist=10, ortho=1.75 if kind == 'house' else 2.75, target=(0, 0, 0.36), az=-35 if kind == 'house' else -20)
    c = '#2ecc71' if kind == 'house' else '#e5322d'
    m = plastic('h', lin(c), rough=0.25, bump=0)
    w = 0.9 if kind == 'house' else 1.9
    d, h = 0.9, 0.55
    # gövde
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, h / 2))
    b = bpy.context.active_object; b.scale = (w, d, h); b.data.materials.append(m)
    bv = b.modifiers.new('B', 'BEVEL'); bv.width = 0.03; bv.segments = 3
    # çatı (üçgen prizma)
    rh = 0.42
    v = [(-w / 2 - 0.04, -d / 2 - 0.04, h), (w / 2 + 0.04, -d / 2 - 0.04, h), (w / 2 + 0.04, d / 2 + 0.04, h), (-w / 2 - 0.04, d / 2 + 0.04, h), (-w / 2 - 0.04, 0, h + rh), (w / 2 + 0.04, 0, h + rh)]
    f = [[0, 1, 5, 4], [2, 3, 4, 5], [0, 4, 3], [1, 2, 5], [0, 3, 2, 1]]
    r = mesh_obj('roof', v, f)
    r.data.materials.append(plastic('r', lin('#1b8f4c' if kind == 'house' else '#a31d1a'), rough=0.3, bump=0))
    rb = r.modifiers.new('B', 'BEVEL'); rb.width = 0.02; rb.segments = 2
    render(os.path.join(OUT, kind + '.png'), res=48 if kind == 'house' else 72, res_y=48, samples=S)


def coin():
    studio(tilt=52, dist=10, ortho=1.35, target=(0, 0, 0.05))
    m = plastic('g', lin('#f7b928'), rough=0.22, coat=1.0, bump=0)
    m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.35
    circ = lambda r, n=72: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    slab('c', circ(0.5), 0, 0.09, m, bev=0.025)
    ring('rim', circ(0.44), circ(0.38), 0.09, 0.02, m, bev=0.006)
    st = [(0.22 * math.cos(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45), 0.22 * math.sin(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45)) for k in range(10)]
    slab('s', st, 0.09, 0.025, m, bev=0.006)
    render(os.path.join(OUT, 'coin.png'), res=56, samples=S)


def die(v):
    """Zar: üst yüzde v, ön ve sağ yüzde başka değerler; 3/4 açıdan."""
    studio(tilt=48, dist=10, ortho=2.1, target=(0, 0, 0.5), az=-32)
    wm = plastic('w', lin('#fbfaf6'), rough=0.2, bump=0)
    dm = plastic('d', lin('#1d2a44'), rough=0.3, coat=0.5, bump=0)
    rm = plastic('rd', lin('#d92b2b'), rough=0.3, coat=0.5, bump=0)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.5))
    c = bpy.context.active_object; c.data.materials.append(wm)
    bv = c.modifiers.new('B', 'BEVEL'); bv.width = 0.16; bv.segments = 8
    for p in c.data.polygons: p.use_smooth = True
    P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)], 5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}
    front = {1: 2, 2: 3, 3: 2, 4: 5, 5: 4, 6: 5}[v]
    right = {1: 3, 2: 1, 3: 6, 4: 6, 5: 1, 6: 3}[v]
    def pips(n, face):
        for (a, b) in P[n]:
            r = 0.085 if n != 1 else 0.13
            circ = [(r * math.cos(2 * math.pi * k / 24), r * math.sin(2 * math.pi * k / 24)) for k in range(24)]
            ob = slab('pip', circ, 0, 0.012, rm if n == 1 else dm, bev=0)
            if face == 'top':
                ob.location = (a * 0.26, b * 0.26, 1.0 - 0.004)
            elif face == 'front':
                ob.rotation_euler = (math.radians(90), 0, 0); ob.location = (a * 0.26, -0.5 + 0.004, 0.5 + b * 0.26)
            else:
                ob.rotation_euler = (0, math.radians(90), 0); ob.location = (0.5 - 0.004, a * 0.26, 0.5 + b * 0.26)
    pips(v, 'top'); pips(front, 'front'); pips(right, 'right')
    render(os.path.join(OUT, 'die_%d.png' % v), res=96, samples=S)


def earth_mat(flat=False):
    m = bpy.data.materials.new('earth'); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6 if not flat else 0.55; nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = 0.62
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    el = cr.color_ramp.elements
    if not flat:
        el[0].position = 0.0; el[0].color = (*lin('#0b3d91'), 1)
        el[1].position = 0.485; el[1].color = (*lin('#2d8fe0'), 1)
        for pos, c in ((0.5, '#e9d8a6'), (0.515, '#5cb85c'), (0.63, '#3a8f3a'), (0.76, '#a68a5b')):
            e = el.new(pos); e.color = (*lin(c), 1)
    else:
        el[0].position = 0.0; el[0].color = (*lin('#bcd9ef'), 1)
        el[1].position = 0.52; el[1].color = (*lin('#d5e8f5'), 1)
        for pos, c in ((0.535, '#8fb0c8'), (0.545, '#e8eccb'), (0.7, '#dfe7bd')):
            e = el.new(pos); e.color = (*lin(c), 1)
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.45 if not flat else 0.8
    if not flat:
        b.inputs['Coat Weight'].default_value = 0.4
    return m


def globe():
    sc = studio(tilt=75, dist=10, ortho=2.5, target=(0, 0, 0))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, segments=96, ring_count=48)
    g = bpy.context.active_object; g.data.materials.append(earth_mat()); g.rotation_euler = (0.4, 0.2, 0.8)
    for p in g.data.polygons: p.use_smooth = True
    # bulutlar
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.025, segments=96, ring_count=48)
    cl = bpy.context.active_object
    m = bpy.data.materials.new('cl'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); mix = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); df = nt.nodes.new('ShaderNodeBsdfDiffuse')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.5; nz.inputs['Detail'].default_value = 6
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.55; cr.color_ramp.elements[1].position = 0.75
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(df.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    cl.data.materials.append(m)
    for p in cl.data.polygons: p.use_smooth = True
    render(os.path.join(OUT, 'globe.png'), res=200, samples=S)


def center():
    """Tahtanın ortası: soluk dünya haritası ve pusula gülü (üstten)."""
    sc = reset(); sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    world('studio.exr', 0.9, 0.0)
    camera((0, 0, 20), (0, 0, 0), ortho=4.68)
    bpy.ops.mesh.primitive_plane_add(size=4.8)
    pl = bpy.context.active_object; pl.data.materials.append(earth_mat(flat=True))
    pts = []
    for k in range(16):
        r = 1.15 if k % 4 == 0 else (0.62 if k % 2 == 0 else 0.3)
        a = math.radians(90 + 22.5 * k)
        pts.append((r * math.cos(a), r * math.sin(a)))
    slab('rose', pts, 0.0, 0.02, plastic('rose', lin('#c9b68a'), rough=0.5, coat=0.2, bump=0), bev=0.004)
    circ = lambda r, n=96: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    ring('rr', circ(1.32), circ(1.29), 0.0, 0.01, plastic('rr', lin('#b49a63'), rough=0.5, coat=0.2, bump=0), bev=0)
    light('SUN', (-3, 3, 6), 1.2)
    render(os.path.join(OUT, 'center.png'), res=700, samples=max(32, S // 2))


def wood_mat():
    m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.35, 3.2, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 6; nz.inputs['Distortion'].default_value = 0.6
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 1.6; wv.inputs['Distortion'].default_value = 7; wv.inputs['Detail'].default_value = 4
    nt.links.new(mp.outputs['Vector'], nz.inputs['Vector']); nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = 0.35
    nt.links.new(nz.outputs['Fac'], mx.inputs[0]); nt.links.new(wv.outputs['Fac'], mx.inputs[2])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = 0.2; cr.color_ramp.elements[0].color = (*lin('#4a2a14'), 1)
    cr.color_ramp.elements[1].position = 0.95; cr.color_ramp.elements[1].color = (*lin('#9a6436'), 1)
    e = cr.color_ramp.elements.new(0.55); e.color = (*lin('#6e3f1e'), 1)
    nt.links.new(mx.outputs[0], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.08
    nt.links.new(mx.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.42; b.inputs['Coat Weight'].default_value = 0.5; b.inputs['Coat Roughness'].default_value = 0.2
    return m


def felt_mat():
    m = bpy.data.materials.new('felt'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 900; n1.inputs['Detail'].default_value = 2
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 3; n2.inputs['Detail'].default_value = 4
    for n in (n1, n2): nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = 0.25; cr.color_ramp.elements[0].color = (*lin('#123463'), 1)
    cr.color_ramp.elements[1].position = 0.8; cr.color_ramp.elements[1].color = (*lin('#18427a'), 1)
    nt.links.new(n2.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.35; bp.inputs['Distance'].default_value = 0.02
    nt.links.new(n1.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.95
    try:
        b.inputs['Sheen Weight'].default_value = 0.6; b.inputs['Sheen Tint'].default_value = (*lin('#9cc3ff'), 1)
    except Exception:
        pass
    return m


def table():
    """Arka plan: lacivert keçe masa, tahtanın altında kalın tahta kenarı ve yumuşak gölgesi."""
    sc = reset(); sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    world('interior.exr', 0.05, 0.0)
    camera((0, 0, 30), (0, 0, 0), ortho=12.8)
    bpy.ops.mesh.primitive_plane_add(size=40)
    bpy.context.active_object.data.materials.append(felt_mat())
    # tahta: ekranda (28..668, 66..706) → merkez (-2.92, -0.26), 6.4 × 6.4; 4 px görünür kenar
    edge = plastic('bedge', lin('#efe4c8'), rough=0.55, coat=0.3, bump=0.004)
    ob = slab('board', rrect(6.58, 6.58, 0.05), 0, 0.16, edge, bev=0.04)
    ob.location = (-2.92, -0.26, 0)
    top = plastic('btop', lin('#fdf8ec'), rough=0.6, coat=0.1, bump=0)
    ob2 = slab('btop', rrect(6.38, 6.38, 0.0), 0.16, 0.005, top, bev=0)
    ob2.location = (-2.92, -0.26, 0)
    # ışık: tahtanın üstünde sıcak lamba, sağda serin dolgu
    sp = light('SPOT', (-3.0, 1.2, 14), 9000, color=lin('#ffe9cc'))
    sp.data.spot_size = math.radians(70); sp.data.spot_blend = 1.0; sp.data.shadow_soft_size = 2.5
    light('SUN', (-3, 4, 6), 1.1, color=lin('#fff1dd')).data.angle = math.radians(6)
    light('AREA', (8, -1, 7), 250, size=5, color=lin('#bcd6ff'))
    render(os.path.join(OUT, 'table.png'), res=1280, res_y=720, samples=S)


def chance_card(kind):
    """Şans (turuncu, ?) ve Sürpriz (turkuaz, hediye) kart zemini, yatay."""
    from kart_assets import face_grad
    sc = reset()
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    world('studio.exr', 0.32, 0.6)
    light('SUN', (-4, 5, 6), 2.4)
    ld = light('AREA', (-0.9, 0.6, 3.2), 14, size=2.0, rot=(0, 0, 0))
    camera((0, 0, 20), (0, 0, 0), ortho=3.9 * 1.04)
    C = ('#ffc46b', '#f7861a', '#b94a05') if kind == 'c' else ('#7eeedb', '#15a89a', '#086058')
    fm = face_grad('face', *[lin(x) for x in C])
    wm = plastic('white', lin('#f6f1e6'), rough=0.25, bump=0.004)
    slab('body', rrect(3.9, 2.34, 0.24), 0, 0.07, fm, bev=0.03)
    ring('frame', rrect(3.72, 2.16, 0.16), rrect(3.62, 2.06, 0.11), 0.07, 0.03, wm)
    em = plastic('em', lin(C[0]), rough=0.3, bump=0)
    if kind == 'c':
        bpy.ops.object.text_add(location=(1.25, -0.62, 0.07))
        tx = bpy.context.active_object; tx.data.body = '?'; tx.data.size = 1.8; tx.data.extrude = 0.04; tx.data.bevel_depth = 0.02
        tx.data.materials.append(em)
    else:
        for (x, y, w, h) in ((1.3, 0.0, 0.9, 0.8),):
            slab('box', rrect(w, h, 0.06, cx=x, cy=y - 0.1), 0.07, 0.05, em, bev=0.02)
            slab('rb1', rrect(0.14, h + 0.02, 0.02, cx=x, cy=y - 0.1), 0.12, 0.02, wm, bev=0.006)
            slab('rb2', rrect(w + 0.02, 0.14, 0.02, cx=x, cy=y - 0.1), 0.12, 0.02, wm, bev=0.006)
            slab('knot', rrect(0.2, 0.2, 0.04, cx=x, cy=y - 0.1), 0.12, 0.04, wm, bev=0.01)
            for sgn in (-1, 1):
                slab('bow', [(x, y + 0.32), (x + sgn * 0.34, y + 0.56), (x + sgn * 0.3, y + 0.34)], 0.12, 0.03, wm, bev=0.01)
    render(os.path.join(OUT, 'card_%s.png' % kind), res=480, res_y=288, samples=S)


def bars():
    """Hapis parmaklıkları: metal çerçeve ve 6 çubuk, önden hafif üstten."""
    studio(tilt=84, dist=10, ortho=2.3, target=(0, 0, 0), az=0)
    mt = bpy.data.materials.new('steel'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin('#9aa3b2'), 1); b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = 0.28
    dk = plastic('dk', lin('#2b3342'), rough=0.35, bump=0)
    for k in range(6):
        x = -0.75 + 0.3 * k
        bpy.ops.mesh.primitive_cylinder_add(radius=0.055, depth=1.9, location=(x, 0, 0))
        c = bpy.context.active_object; c.data.materials.append(mt)
        for p in c.data.polygons: p.use_smooth = True
    for z in (0.9, -0.9, 0.0):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z))
        r = bpy.context.active_object; r.scale = (1.9, 0.14, 0.14 if z else 0.09); r.data.materials.append(dk if z else mt)
        bv = r.modifiers.new('B', 'BEVEL'); bv.width = 0.02; bv.segments = 3
    light('AREA', (0, -6, -2), 400, size=6)
    render(os.path.join(OUT, 'bars.png'), res=160, samples=S)


if __name__ == '__main__':
    what = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for k in what:
        if k == 'pawns':
            for i in range(6): pawn(i)
        elif k in ('house', 'hotel'): house(k)
        elif k == 'coin': coin()
        elif k.startswith('pawn'): pawn(int(k[4:]))
        elif k == 'dice':
            for v in range(1, 7): die(v)
        elif k == 'globe': globe()
        elif k == 'bars': bars()
        elif k == 'center': center()
        elif k == 'table': table()
        elif k in ('chance', 'chest'): chance_card('c' if k == 'chance' else 's')
