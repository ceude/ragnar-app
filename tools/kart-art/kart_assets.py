"""Son Kart çizimleri: kart zeminleri (4 renk, renk seç, arka yüz), yön halkası, parçacıklar, sahne arka planı.
Rakam ve simgeler kartın üstüne kodla yazılır (çeviri ve ölçek için), burada yalnız zemin çizilir."""
import bpy, math, os, sys
from mathutils import Vector
sys.path.insert(0, os.path.dirname(__file__))
from common import reset, world, light, camera, render, mesh_obj

OUT = os.path.join(os.path.dirname(__file__), 'out', 'kart')
os.makedirs(OUT, exist_ok=True)
W, H, R, TH = 2.36, 3.44, 0.26, 0.07


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def rrect(w, h, r, seg=12, cx=0, cy=0, rot=0):
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for x, y, a0 in corners:
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg)
            pts.append((x + r * math.cos(a), y + r * math.sin(a)))
    c, s = math.cos(rot), math.sin(rot)
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]


def slab(name, pts, z0, th, m, bev=0.02):
    n = len(pts)
    v = [(x, y, z0) for x, y in pts] + [(x, y, z0 + th) for x, y in pts]
    f = [list(range(n))[::-1], list(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        f.append([i, j, n + j, n + i])
    ob = mesh_obj(name, v, f)
    ob.data.materials.append(m)
    if bev:
        b = ob.modifiers.new('B', 'BEVEL')
        b.width = bev
        b.segments = 5
        b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(50)
        b.harden_normals = True
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def ring(name, outer, inner, z0, th, m, bev=0.008):
    n = len(outer)
    v = [(x, y, z0) for x, y in outer] + [(x, y, z0) for x, y in inner] + [(x, y, z0 + th) for x, y in outer] + [(x, y, z0 + th) for x, y in inner]
    f = []
    for i in range(n):
        j = (i + 1) % n
        f.append([2 * n + i, 2 * n + j, 3 * n + j, 3 * n + i])  # üst
        f.append([i, n + i, n + j, j])  # alt
        f.append([i, j, 2 * n + j, 2 * n + i])  # dış
        f.append([n + i, 3 * n + i, 3 * n + j, n + j])  # iç
    ob = mesh_obj(name, v, f)
    ob.data.materials.append(m)
    b = ob.modifiers.new('B', 'BEVEL')
    b.width = bev
    b.segments = 3
    b.limit_method = 'ANGLE'
    b.harden_normals = True
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def plastic(name, color, rough=0.32, coat=1.0, bump=0.015, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.16
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1)
        b.inputs['Emission Strength'].default_value = emit
    if bump:
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 260
        nz.inputs['Detail'].default_value = 4
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def face_grad(name, c1, c2, c3):
    """Kart yüzü: köşegen yönünde açıktan koyuya renk geçişi, parlak kaplama."""
    m = plastic(name, c2)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    mth = nt.nodes.new('ShaderNodeMath')
    mth.operation = 'MULTIPLY_ADD'
    mth.inputs[1].default_value = -0.16
    mth2 = nt.nodes.new('ShaderNodeMath')
    mth2.operation = 'MULTIPLY_ADD'
    nt.links.new(sep.outputs['X'], mth2.inputs[0])
    mth2.inputs[1].default_value = 0.12
    nt.links.new(sep.outputs['Y'], mth.inputs[0])
    nt.links.new(mth2.outputs[0], mth.inputs[2])
    mth2.inputs[2].default_value = 0.5
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = 0.15
    cr.color_ramp.elements[0].color = (*c1, 1)
    cr.color_ramp.elements[1].position = 0.92
    cr.color_ramp.elements[1].color = (*c3, 1)
    e = cr.color_ramp.elements.new(0.5)
    e.color = (*c2, 1)
    nt.links.new(mth.outputs[0], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    return m


def stage():
    sc = reset()
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.0
    world('studio.exr', 0.32, 0.6)
    light('SUN', (-4, 5, 6), 2.5)
    ld = light('AREA', (-0.7, 1.0, 3.2), 16, size=1.6, rot=(0, 0, 0))
    ld.data.shape = 'RECTANGLE'
    ld.data.size = 3.4
    ld.data.size_y = 1.5
    ld.rotation_euler = (0, 0, math.radians(-35))
    camera((0, 0, 20), (0, 0, 0), ortho=H * 1.045)


WHITE = None


def card(kind):
    stage()
    wm = plastic('white', lin('#f2f2f2'), rough=0.25, bump=0.004)
    if kind in ('r', 'y', 'g', 'b'):
        C = {'r': ('#ff8a8e', '#e23b43', '#9e1428'), 'y': ('#ffe480', '#f2b705', '#b07400'),
             'g': ('#6fe0a2', '#27a05f', '#0e5f33'), 'b': ('#86bbff', '#2f7fe8', '#1545a0')}[kind]
        fm = face_grad('face', *[lin(x) for x in C])
        slab('body', rrect(W, H, R), 0, TH, fm, bev=0.03)
        ring('frame', rrect(W - 0.2, H - 0.2, R - 0.1), rrect(W - 0.3, H - 0.3, R - 0.15), TH, 0.03, wm)
        slab('dm', rrect(1.5, 1.5, 0.3, rot=math.radians(45)), TH, 0.085, wm, bev=0.035)
    elif kind in ('w', 'f'):
        fm = face_grad('face', lin('#4a4a64'), lin('#1f1f2e'), lin('#09090f'))
        slab('body', rrect(W, H, R), 0, TH, fm, bev=0.03)
        ring('frame', rrect(W - 0.2, H - 0.2, R - 0.1), rrect(W - 0.3, H - 0.3, R - 0.15), TH, 0.03, wm)
        rr = 0.82
        ring('rim', rrect(2 * rr + 0.16, 2 * rr + 0.16, rr + 0.08, seg=40), rrect(2 * rr, 2 * rr, rr, seg=40), TH, 0.06, wm, bev=0.012)
        cols = ['#e23b43', '#f2b705', '#27a05f', '#2f7fe8']
        for q in range(4):
            pts = [(0, 0)] + [(rr * math.cos(math.radians(90 * q + 90 * k / 16)), rr * math.sin(math.radians(90 * q + 90 * k / 16))) for k in range(17)]
            slab('q%d' % q, pts, TH, 0.045, plastic('q%d' % q, lin(cols[(1 - q) % 4]), rough=0.2), bev=0.004)
    else:  # arka yüz: lacivert zemin, 4 renkli çapraz bant, ortada amblem
        fm = face_grad('face', lin('#34416a'), lin('#161c33'), lin('#080b16'))
        nt = fm.node_tree
        b = nt.nodes['Principled BSDF']
        tc = nt.nodes.new('ShaderNodeTexCoord')
        vr = nt.nodes.new('ShaderNodeVectorRotate')
        vr.rotation_type = 'Z_AXIS'
        vr.inputs['Angle'].default_value = math.radians(28)
        nt.links.new(tc.outputs['Object'], vr.inputs['Vector'])
        sp = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(vr.outputs['Vector'], sp.inputs['Vector'])
        ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'
        nt.links.new(sp.outputs['Y'], ab.inputs[0])
        band = nt.nodes.new('ShaderNodeMath'); band.operation = 'LESS_THAN'; band.inputs[1].default_value = 0.36
        nt.links.new(ab.outputs[0], band.inputs[0])
        edge = nt.nodes.new('ShaderNodeMath'); edge.operation = 'LESS_THAN'; edge.inputs[1].default_value = 0.43
        nt.links.new(ab.outputs[0], edge.inputs[0])
        cx = nt.nodes.new('ShaderNodeMath'); cx.operation = 'MULTIPLY_ADD'; cx.inputs[1].default_value = 0.3; cx.inputs[2].default_value = 0.5
        nt.links.new(sp.outputs['X'], cx.inputs[0])
        cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
        cols = ['#e23b43', '#f2b705', '#27a05f', '#2f7fe8']
        cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[0].color = (*lin(cols[0]), 1)
        cr.color_ramp.elements[1].position = 0.75; cr.color_ramp.elements[1].color = (*lin(cols[3]), 1)
        e = cr.color_ramp.elements.new(0.25); e.color = (*lin(cols[1]), 1)
        e = cr.color_ramp.elements.new(0.5); e.color = (*lin(cols[2]), 1)
        nt.links.new(cx.outputs[0], cr.inputs['Fac'])
        base = nt.nodes['Color Ramp'] if 'Color Ramp' in nt.nodes else None
        grad_link = b.inputs['Base Color'].links[0].from_socket
        mw = nt.nodes.new('ShaderNodeMix'); mw.data_type = 'RGBA'
        nt.links.new(edge.outputs[0], mw.inputs['Factor'])
        nt.links.new(grad_link, mw.inputs['A'])
        mw.inputs['B'].default_value = (0.9, 0.9, 0.9, 1)
        mc = nt.nodes.new('ShaderNodeMix'); mc.data_type = 'RGBA'
        nt.links.new(band.outputs[0], mc.inputs['Factor'])
        nt.links.new(mw.outputs['Result'], mc.inputs['A'])
        nt.links.new(cr.outputs['Color'], mc.inputs['B'])
        nt.links.new(mc.outputs['Result'], b.inputs['Base Color'])
        slab('body', rrect(W, H, R), 0, TH, fm, bev=0.03)
        ring('frame', rrect(W - 0.2, H - 0.2, R - 0.1), rrect(W - 0.3, H - 0.3, R - 0.15), TH, 0.03, wm)
        rr = 0.42
        ring('rim', rrect(2 * rr + 0.2, 2 * rr + 0.2, rr + 0.1, seg=40), rrect(2 * rr, 2 * rr, rr, seg=40), TH, 0.06, wm, bev=0.012)
        slab('emb', rrect(2 * rr, 2 * rr, rr, seg=40), TH, 0.03, plastic('emb', lin('#141a30'), rough=0.18), bev=0.005)
        slab('st', [(0.3 * math.cos(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45), 0.3 * math.sin(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45)) for k in range(10)], TH + 0.03, 0.04, plastic('gold', lin('#ffd24a'), rough=0.15), bev=0.006)
    render(os.path.join(OUT, 'card_%s.png' % kind), res=280, res_y=408, samples=int(os.environ.get('S', 96)))


def table_scene(samples=96):
    """Sahne arka planı (1280x720): eğik bakılan yuvarlak oyun masası, renkli kenar, etrafta süzülen parlak şekiller."""
    sc = reset()
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    world('night.exr', 0.25, 0.0)
    wn = bpy.context.scene.world.node_tree.nodes['Background']
    wn.inputs['Color'].default_value = (*lin('#4a22b0'), 1)
    for l in list(bpy.context.scene.world.node_tree.links):
        if l.to_node == wn and l.to_socket.name == 'Color':
            bpy.context.scene.world.node_tree.links.remove(l)
    th = math.radians(63)
    cd = bpy.data.cameras.new('C'); cd.type = 'ORTHO'; cd.ortho_scale = 12.8
    cam = bpy.data.objects.new('C', cd); bpy.context.scene.collection.objects.link(cam)
    cam.rotation_euler = (th, 0, 0)
    d = 30
    cam.location = (0, -d * math.sin(th) - 0.08 / math.cos(th), d * math.cos(th))
    bpy.context.scene.camera = cam
    # zemin
    floor = slab('floor', rrect(60, 60, 1), -0.6, 0.1, plastic('floor', lin('#4a1fae'), rough=0.55, coat=0.4, bump=0), bev=0)
    # masa
    top = plastic('top', lin('#5a22b4'), rough=0.35, coat=1.0, bump=0.01)
    nt = top.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
    nt.links.new(tc.outputs['Object'], ln.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[0].color = (*lin('#8a4ae8'), 1)
    cr.color_ramp.elements[1].position = 1.0; cr.color_ramp.elements[1].color = (*lin('#3a1290'), 1)
    mp = nt.nodes.new('ShaderNodeMath'); mp.operation = 'DIVIDE'; mp.inputs[1].default_value = 4.4
    nt.links.new(ln.outputs['Value'], mp.inputs[0]); nt.links.new(mp.outputs[0], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    circ = lambda r, n=96: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    slab('table', circ(4.3), -0.35, 0.35, top, bev=0.05)
    # renkli kenar: 4 renkli dilim
    cols = ['#e23b43', '#f2b705', '#27a05f', '#2f7fe8']
    for q in range(4):
        a0, a1 = 90 * q + 1.2, 90 * (q + 1) - 1.2
        outer = [(4.66 * math.cos(math.radians(a0 + (a1 - a0) * k / 24)), 4.66 * math.sin(math.radians(a0 + (a1 - a0) * k / 24))) for k in range(25)]
        inner = [(4.33 * math.cos(math.radians(a1 - (a1 - a0) * k / 24)), 4.33 * math.sin(math.radians(a1 - (a1 - a0) * k / 24))) for k in range(25)]
        slab('rim%d' % q, outer + inner, -0.4, 0.5, plastic('rim%d' % q, lin(cols[q]), rough=0.25), bev=0.06)
    ring('inlay', circ(3.85), circ(3.79), 0.0, 0.012, plastic('gold', lin('#ffd24a'), rough=0.2, bump=0))
    ring('inlay2', circ(1.9), circ(1.85), 0.0, 0.01, plastic('gold2', lin('#ffd24a'), rough=0.2, bump=0))
    # süzülen şekiller (köşelerde)
    import random
    random.seed(4)
    spots = [(-5.6, 1.2, 0.9), (5.5, 1.4, 0.8), (-5.4, -7.0, 1.0), (5.5, -7.2, 0.9), (-2.6, -7.9, 0.5), (3.9, 3.0, 0.55), (-6.0, -3.0, 0.5), (6.1, -2.6, 0.55)]
    for i, (x, y, sz) in enumerate(spots):
        c = lin(cols[i % 4])
        m = plastic('fm%d' % i, c, rough=0.18)
        kind = i % 3
        z = 2.0 if y > -5 else 1.0
        if kind == 0:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.45 * sz, location=(x, y, z), segments=48, ring_count=24)
        elif kind == 1:
            bpy.ops.mesh.primitive_torus_add(major_radius=0.5 * sz, minor_radius=0.17 * sz, location=(x, y, z), rotation=(random.random() * 2, random.random() * 2, 0))
        else:
            pts = [(0.62 * sz * math.cos(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45), 0.62 * sz * math.sin(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45)) for k in range(10)]
            st = slab('star%d' % i, pts, 0, 0.28 * sz, m, bev=0.06 * sz)
            st.location = (x, y, z); st.rotation_euler = (random.random() - 0.5, random.random() - 0.5, random.random())
            continue
        ob = bpy.context.active_object; ob.data.materials.append(m)
        for p in ob.data.polygons: p.use_smooth = True
    light('AREA', (-3, -6, 12), 2200, size=9); light('AREA', (0, 0, 9), 500, size=6)
    l2 = light('AREA', (7, 8, 5), 900, size=4, color=lin('#ff6ad5')); l3 = light('AREA', (-8, 8, 5), 900, size=4, color=lin('#5ab0ff'))
    render(os.path.join(OUT, 'bg.png'), res=1280, res_y=720, samples=samples)


def dir_ring(samples=96):
    """Yön halkası: üstten bakılan parlak beyaz halka ve üç ok ucu (CSS ile eğilip döndürülür)."""
    stage()
    bpy.context.scene.camera.data.ortho_scale = 2.3
    wm = plastic('white', lin('#f4f4f4'), rough=0.18, bump=0)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.045, major_segments=160, minor_segments=20)
    t = bpy.context.active_object; t.data.materials.append(wm)
    for p in t.data.polygons: p.use_smooth = True
    for k in range(3):
        a = math.radians(90 + 120 * k)
        pts = [(0.0, 0.16), (-0.13, -0.1), (0.13, -0.1)]
        ob = slab('ar%d' % k, pts, -0.05, 0.1, wm, bev=0.025)
        ob.location = (math.cos(a), math.sin(a), 0)
        ob.rotation_euler = (0, 0, a + math.pi)   # saat yönünde ilerleyen ok
    render(os.path.join(OUT, 'ring.png'), res=560, samples=samples)


def stars(samples=64):
    cols = {'r': '#e23b43', 'y': '#f2b705', 'g': '#27a05f', 'b': '#2f7fe8'}
    for k, c in cols.items():
        stage()
        bpy.context.scene.camera.data.ortho_scale = 1.5
        pts = [(0.62 * math.cos(math.radians(90 + 36 * i)) * (1 if i % 2 == 0 else 0.46), 0.62 * math.sin(math.radians(90 + 36 * i)) * (1 if i % 2 == 0 else 0.46)) for i in range(10)]
        slab('star', pts, 0, 0.2, plastic('s', lin(c), rough=0.15, bump=0), bev=0.08)
        render(os.path.join(OUT, 'star_%s.png' % k), res=72, samples=samples)


if __name__ == '__main__':
    what = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['r']
    for k in what:
        if k == 'bg': table_scene(int(os.environ.get('S', 96)))
        elif k == 'ring': dir_ring()
        elif k == 'stars': stars()
        else: card(k)
