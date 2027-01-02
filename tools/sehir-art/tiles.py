"""Oyunlar menüsü kutucuk görselleri (720x412): Son Kart (yelpaze kart eli) ve Şehir Kralı (masa üstü natürmort)."""
import bpy, math, os, sys, random
from mathutils import Vector
sys.path.insert(0, os.path.dirname(__file__))
from common import reset, world, light, camera, render, mesh_obj
from kart_assets import lin, rrect, slab, ring, plastic, face_grad, W, H, R, TH
import sehir_assets as SA

OUT = os.path.join(os.path.dirname(__file__), 'out', 'tiles')
os.makedirs(OUT, exist_ok=True)
S = int(os.environ.get('S', 128))
FONT = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
RES = (720, 412)


def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.location = loc; e.rotation_euler = rot
    if parent: e.parent = parent
    return e


def par(ob, p):
    ob.parent = p
    return ob


def text(body, size, mat, loc, rot=0.0, parent=None, ext=0.012):
    bpy.ops.object.text_add(location=(0, 0, 0))
    t = bpy.context.active_object
    t.data.body = body; t.data.size = size; t.data.extrude = ext; t.data.bevel_depth = 0.004
    t.data.font = bpy.data.fonts.load(FONT, check_existing=True)
    t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'
    t.data.materials.append(mat)
    t.location = loc; t.rotation_euler = (0, 0, rot)
    if parent: t.parent = parent
    return t


CC = {'r': ('#ff8a8e', '#e23b43', '#9e1428'), 'y': ('#ffe480', '#f2b705', '#b07400'),
      'g': ('#6fe0a2', '#27a05f', '#0e5f33'), 'b': ('#86bbff', '#2f7fe8', '#1545a0')}


def kcard(kind, sym, p):
    """Son Kart kartı (oyundaki tasarım): renkli gövde, beyaz çerçeve, ortada beyaz baklava ve simge, köşelerde simge."""
    wm = plastic('white', lin('#f4f4f4'), rough=0.25, bump=0.004)
    if kind == 'w':
        fm = face_grad('face_w', lin('#4a4a64'), lin('#1f1f2e'), lin('#09090f'))
        par(slab('body', rrect(W, H, R), 0, TH, fm, bev=0.03), p)
        par(ring('frame', rrect(W - 0.2, H - 0.2, R - 0.1), rrect(W - 0.3, H - 0.3, R - 0.15), TH, 0.03, wm), p)
        rr = 0.82
        par(ring('rim', rrect(2 * rr + 0.16, 2 * rr + 0.16, rr + 0.08, seg=40), rrect(2 * rr, 2 * rr, rr, seg=40), TH, 0.06, wm, bev=0.012), p)
        cols = ['#e23b43', '#f2b705', '#27a05f', '#2f7fe8']
        for q in range(4):
            pts = [(0, 0)] + [(rr * math.cos(math.radians(90 * q + 90 * k / 16)), rr * math.sin(math.radians(90 * q + 90 * k / 16))) for k in range(17)]
            par(slab('q%d' % q, pts, TH, 0.045, plastic('q%d' % q, lin(cols[(1 - q) % 4]), rough=0.2), bev=0.004), p)
        for (x, y, r) in ((-0.78, 1.37, 0), (0.78, -1.37, math.pi)):
            text('+4', 0.34, wm, (x, y, TH + 0.03), r, p)
        return
    fm = face_grad('face_' + kind, *[lin(x) for x in CC[kind]])
    par(slab('body', rrect(W, H, R), 0, TH, fm, bev=0.03), p)
    par(ring('frame', rrect(W - 0.2, H - 0.2, R - 0.1), rrect(W - 0.3, H - 0.3, R - 0.15), TH, 0.03, wm), p)
    par(slab('dm', rrect(1.5, 1.5, 0.3, rot=math.radians(45)), TH, 0.085, wm, bev=0.035), p)
    sm = plastic('sym_' + kind, lin(CC[kind][1]), rough=0.2, bump=0)
    text(sym, 0.95 if len(sym) == 1 else 0.72, sm, (0, 0, TH + 0.085), 0, p, ext=0.02)
    for (x, y, r) in ((-0.78, 1.37, 0), (0.78, -1.37, math.pi)):
        text(sym, 0.4, wm, (x, y, TH + 0.03), r, p)


def kart_tile():
    sc = reset(); sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    world('night.exr', 0.2, 0.0)
    wn = sc.world.node_tree.nodes['Background']
    for l in list(sc.world.node_tree.links):
        if l.to_node == wn and l.to_socket.name == 'Color':
            sc.world.node_tree.links.remove(l)
    wn.inputs['Color'].default_value = (*lin('#4a22b0'), 1)
    # masa: parlak mor, ortası açık
    top = plastic('top', lin('#5a22b4'), rough=0.3, coat=1.0, bump=0.004)
    nt = top.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
    nt.links.new(tc.outputs['Object'], ln.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[0].color = (*lin('#8d4cf0'), 1)
    cr.color_ramp.elements[1].position = 1.0; cr.color_ramp.elements[1].color = (*lin('#2a0c72'), 1)
    mp = nt.nodes.new('ShaderNodeMath'); mp.operation = 'DIVIDE'; mp.inputs[1].default_value = 9.0
    nt.links.new(ln.outputs['Value'], mp.inputs[0]); nt.links.new(mp.outputs[0], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 1.0, 0))
    bpy.context.active_object.data.materials.append(top)
    # yelpaze: el kartları, masadan hafif kalkık
    root = empty('fan', (0, -0.9, 0.05), (math.radians(22), 0, 0))
    hand = [('r', '7'), ('y', '+2'), ('b', '5'), ('w', '')]
    for k, (kind, sym) in enumerate(hand):
        o = k - 1.5
        c = empty('c%d' % k, (o * 1.58, 1.72 - abs(o) * 0.2, 0.13 * k), (0, 0, math.radians(-o * 7)), root)
        kcard(kind, sym, c)
    # süzülen şekiller
    cols = ['#e23b43', '#f2b705', '#27a05f', '#2f7fe8']
    def star(x, y, z, sz, col, rx, ry, rz):
        pts = [(0.62 * sz * math.cos(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45), 0.62 * sz * math.sin(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else 0.45)) for k in range(10)]
        st = slab('star', pts, 0, 0.28 * sz, plastic('st' + col, lin(col), rough=0.18), bev=0.06 * sz)
        st.location = (x, y, z); st.rotation_euler = (rx, ry, rz)
    star(4.3, 2.9, 1.9, 0.8, '#f2b705', 0.5, -0.3, 0.3)
    star(-3.9, -1.35, 1.0, 0.5, '#27a05f', -0.4, 0.5, 0.8)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.42, minor_radius=0.15, location=(-4.3, 3.1, 1.8), rotation=(1.0, 0.4, 0))
    t = bpy.context.active_object; t.data.materials.append(plastic('tor', lin('#2f7fe8'), rough=0.18))
    for p in t.data.polygons: p.use_smooth = True
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.34, location=(3.95, -1.4, 0.7), segments=48, ring_count=24)
    s = bpy.context.active_object; s.data.materials.append(plastic('sph', lin('#e23b43'), rough=0.15))
    for p in s.data.polygons: p.use_smooth = True
    camera((0, -8.6, 7.6), (0, 0.75, 0.95), lens=40)
    light('AREA', (-3, -5, 9), 900, size=6, color=lin('#fff4e8'))
    light('AREA', (6, 6, 4), 380, size=5, color=lin('#ff6ad5'))
    light('AREA', (-7, 6, 4), 380, size=5, color=lin('#5ab0ff'))
    render(os.path.join(OUT, 'kart_tile.png'), res=RES[0], res_y=RES[1], samples=S)


def die_at(loc, rz, faces, mats):
    """Zar: top/front/right yüzlerinde değer; loc tabanın ortası."""
    wm, dm, rm = mats
    p = empty('die', (loc[0], loc[1], loc[2] + 0.5), (0, 0, rz))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    c = bpy.context.active_object; c.data.materials.append(wm); c.parent = p
    bv = c.modifiers.new('B', 'BEVEL'); bv.width = 0.16; bv.segments = 8
    for q in c.data.polygons: q.use_smooth = True
    P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)], 5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}
    for n, face in zip(faces, ('top', 'front', 'right', 'left')):
        for (a, b) in P[n]:
            r = 0.085 if n != 1 else 0.13
            circ = [(r * math.cos(2 * math.pi * k / 24), r * math.sin(2 * math.pi * k / 24)) for k in range(24)]
            ob = slab('pip', circ, 0, 0.012, rm if n == 1 else dm, bev=0)
            ob.parent = p
            if face == 'top':
                ob.location = (a * 0.26, b * 0.26, 0.5 - 0.004)
            elif face == 'front':
                ob.rotation_euler = (math.radians(90), 0, 0); ob.location = (a * 0.26, -0.5 + 0.004, b * 0.26)
            elif face == 'right':
                ob.rotation_euler = (0, math.radians(90), 0); ob.location = (0.5 - 0.004, a * 0.26, b * 0.26)
            else:
                ob.rotation_euler = (0, math.radians(-90), 0); ob.location = (-0.5 + 0.004, a * 0.26, b * 0.26)
    return p


def pawn_at(loc, col, scale=1.0):
    m = plastic('pw' + col, lin(col), rough=0.18, bump=0)
    p = empty('pawn', loc); p.scale = (scale, scale, scale)
    prof = [(0.62, 0.0), (0.64, 0.05), (0.64, 0.14), (0.58, 0.2), (0.44, 0.26), (0.36, 0.36), (0.3, 0.55), (0.24, 0.85), (0.2, 1.05), (0.34, 1.1), (0.36, 1.14), (0.2, 1.2)]
    SA.lathe('body', prof, m).parent = p
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.36, location=(0, 0, 1.5), segments=64, ring_count=32)
    h = bpy.context.active_object; h.data.materials.append(m); h.parent = p
    for q in h.data.polygons: q.use_smooth = True
    return p


def house_at(loc, rz, kind, scale=1.0):
    c = '#2ecc71' if kind == 'house' else '#e5322d'
    m = plastic('h' + kind, lin(c), rough=0.25, bump=0)
    rm = plastic('r' + kind, lin('#1b8f4c' if kind == 'house' else '#a31d1a'), rough=0.3, bump=0)
    p = empty(kind, loc, (0, 0, rz)); p.scale = (scale, scale, scale)
    w = 0.9 if kind == 'house' else 1.9
    d, h = 0.9, 0.55
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, h / 2))
    b = bpy.context.active_object; b.scale = (w, d, h); b.data.materials.append(m); b.parent = p
    bv = b.modifiers.new('B', 'BEVEL'); bv.width = 0.03; bv.segments = 3
    rh = 0.42
    v = [(-w / 2 - 0.04, -d / 2 - 0.04, h), (w / 2 + 0.04, -d / 2 - 0.04, h), (w / 2 + 0.04, d / 2 + 0.04, h), (-w / 2 - 0.04, d / 2 + 0.04, h), (-w / 2 - 0.04, 0, h + rh), (w / 2 + 0.04, 0, h + rh)]
    f = [[0, 1, 5, 4], [2, 3, 4, 5], [0, 4, 3], [1, 2, 5], [0, 3, 2, 1]]
    r = mesh_obj('roof', v, f); r.data.materials.append(rm); r.parent = p
    rb = r.modifiers.new('B', 'BEVEL'); rb.width = 0.02; rb.segments = 2
    return p


def sehir_tile():
    sc = reset(); sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    world('interior.exr', 0.08, 0.0)
    bpy.ops.mesh.primitive_plane_add(size=60)
    bpy.context.active_object.data.materials.append(SA.felt_mat())
    # tahta köşesi (arkada, sağda): kâğıt kareler ve renk bantları
    board = empty('board', (2.2, 3.2, 0), (0, 0, math.radians(-8)))
    paper = plastic('paper', lin('#fdf8ec'), rough=0.6, coat=0.1, bump=0.003)
    edge = plastic('bedge', lin('#efe4c8'), rough=0.55, coat=0.3, bump=0)
    par(slab('bslab', rrect(9.0, 5.0, 0.05), 0, 0.12, edge, bev=0.03), board)
    par(slab('btop', rrect(8.9, 4.9, 0.0), 0.12, 0.004, paper, bev=0), board)
    gc = ['#e5322d', '#e5322d', '#f2cf1d', '#1fa35b', '#1fa35b', '#2350c8', '#2350c8']
    for k, col in enumerate(gc):
        x = -3.9 + k * 1.2
        par(slab('sq%d' % k, rrect(1.14, 1.7, 0.0, cx=x, cy=-1.5), 0.124, 0.004, plastic('sqp', lin('#fbf5e6'), rough=0.6, bump=0), bev=0), board)
        par(slab('band%d' % k, rrect(1.14, 0.36, 0.0, cx=x, cy=-0.5), 0.128, 0.006, plastic('band%d' % k, lin(col), rough=0.35, bump=0), bev=0), board)
    # dünya küresi ayakta
    gold = plastic('gold', lin('#e8b03a'), rough=0.22, coat=0.6, bump=0)
    gold.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.6
    circ = lambda r, n=64: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    gx, gy = -1.45, 0.75
    base = slab('gbase', circ(0.62), 0, 0.14, gold, bev=0.04); base.location = (gx, gy, 0)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.7, location=(gx, gy, 0.48))
    bpy.context.active_object.data.materials.append(gold)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.05, location=(gx, gy, 1.9), segments=96, ring_count=48)
    g = bpy.context.active_object; g.data.materials.append(SA.earth_mat()); g.rotation_euler = (0.4, 0.2, 2.2)
    for q in g.data.polygons: q.use_smooth = True
    bpy.ops.mesh.primitive_torus_add(major_radius=1.18, minor_radius=0.045, major_segments=96, location=(gx, gy, 1.9), rotation=(math.radians(90), math.radians(23), math.radians(-20)))
    t = bpy.context.active_object; t.data.materials.append(gold)
    for q in t.data.polygons: q.use_smooth = True
    # zarlar, piyonlar, ev ve otel, jeton yığınları
    dmats = (plastic('dw', lin('#fbfaf6'), rough=0.2, bump=0), plastic('dd', lin('#1d2a44'), rough=0.3, coat=0.5, bump=0), plastic('dr', lin('#d92b2b'), rough=0.3, coat=0.5, bump=0))
    d1 = die_at((0.35, -1.55, 0), math.radians(28), (5, 1, 3, 4), dmats); d1.scale = (0.62, 0.62, 0.62); d1.location.z = 0.31
    d2 = die_at((1.3, -1.05, 0), math.radians(-14), (6, 3, 2, 5), dmats); d2.scale = (0.62, 0.62, 0.62); d2.location.z = 0.31
    pawn_at((2.55, -0.55, 0), '#e5484d', 0.62)
    pawn_at((3.3, -0.1, 0), '#3e8ef7', 0.62)
    pawn_at((3.0, -1.2, 0), '#f5c518', 0.62)
    house_at((1.6, 1.05, 0.13), math.radians(-20), 'house', 0.75)
    house_at((2.55, 1.35, 0.13), math.radians(-14), 'house', 0.75)
    house_at((3.9, 1.3, 0.13), math.radians(-10), 'hotel', 0.75)
    gm = plastic('coin', lin('#f7b928'), rough=0.22, coat=1.0, bump=0)
    gm.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.35
    random.seed(5)
    for (x, y, n) in ((-3.2, -0.9, 7), (-2.55, -1.55, 4), (-3.8, -1.75, 3)):
        for k in range(n):
            c = slab('c', circ(0.34, 48), k * 0.07, 0.065, gm, bev=0.016)
            c.location = (x + random.uniform(-0.03, 0.03), y + random.uniform(-0.03, 0.03), 0)
    lone = slab('c', circ(0.34, 48), 0, 0.065, gm, bev=0.016); lone.location = (-1.9, -2.2, 0.0); lone.rotation_euler = (0, 0, 0)
    camera((0.2, -7.9, 5.2), (0.2, 0.15, 0.95), lens=42)
    sp = light('SPOT', (-3.0, -2.0, 11), 9000, color=lin('#ffe9cc'))
    sp.data.spot_size = math.radians(80); sp.data.spot_blend = 1.0; sp.data.shadow_soft_size = 2.0
    light('AREA', (6, -4, 5), 380, size=5, color=lin('#bcd6ff'))
    light('AREA', (-6, 5, 4), 300, size=5, color=lin('#ffd9a8'))
    render(os.path.join(OUT, 'sehir_tile.png'), res=RES[0], res_y=RES[1], samples=S)


if __name__ == '__main__':
    what = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['kart', 'sehir']
    for k in what:
        {'kart': kart_tile, 'sehir': sehir_tile}[k]()
