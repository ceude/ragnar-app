"""Elmas Avı çizimleri için ortak Blender kurulumu: sahne, ışık, kamera, render ayarları."""
import bpy, bmesh, math, os
from mathutils import Vector

HDRI = bpy.utils.system_resource('DATAFILES', path='studiolights/world')


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    try:
        sc.cycles.use_denoising = True
        sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    sc.cycles.max_bounces = 16
    sc.cycles.transparent_max_bounces = 16
    sc.cycles.transmission_bounces = 16
    sc.cycles.glossy_bounces = 8
    sc.cycles.caustics_reflective = True
    sc.cycles.caustics_refractive = True
    return sc


def world(name='studio.exr', strength=1.0, rot=0.0):
    w = bpy.data.worlds.new('W')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(os.path.join(HDRI, name))
    mp = nt.nodes.new('ShaderNodeMapping')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp.inputs['Rotation'].default_value[2] = rot
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
    nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])


def light(kind, loc, energy, size=1.0, color=(1, 1, 1), rot=None):
    ld = bpy.data.lights.new('L', kind)
    ld.energy = energy
    ld.color = color
    if kind == 'AREA':
        ld.size = size
    ob = bpy.data.objects.new('L', ld)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    if rot:
        ob.rotation_euler = rot
    else:
        d = Vector((0, 0, 0)) - Vector(loc)
        ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return ob


def camera(loc, target=(0, 0, 0), lens=80, ortho=None):
    cd = bpy.data.cameras.new('C')
    cd.lens = lens
    if ortho:
        cd.type = 'ORTHO'
        cd.ortho_scale = ortho
    ob = bpy.data.objects.new('C', cd)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = ob
    return ob


def mat(name, **k):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for key, v in k.items():
        if key in b.inputs:
            b.inputs[key].default_value = v
    return m


def render(path, res=512, samples=128, res_y=None):
    sc = bpy.context.scene
    sc.render.resolution_x = res
    sc.render.resolution_y = res_y or res
    sc.render.resolution_percentage = 100
    sc.cycles.samples = samples
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def mesh_obj(name, verts, faces, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    link(ob)
    for p in me.polygons:
        p.use_smooth = smooth
    return ob


def brilliant(name, r=1.0, table=0.56, crown=0.32, pav=0.86, n=16):
    """Yuvarlak pırlanta kesimi: tabla, taç yüzeyleri, kuşak ve sivri alt uç."""
    v = []
    nt = n // 2
    # tabla (8 köşe)
    for i in range(nt):
        a = i / nt * 2 * math.pi + math.pi / nt
        v.append((math.cos(a) * r * table, math.sin(a) * r * table, crown))
    # taç orta halkası (yıldız yüzeyleri için)
    for i in range(n):
        a = i / n * 2 * math.pi
        rr = r * (table + 1) / 2 * (1.02 if i % 2 == 0 else 0.98)
        v.append((math.cos(a) * rr, math.sin(a) * rr, crown * 0.52))
    # kuşak (iki halka, ince bant)
    g0 = len(v)
    for i in range(n):
        a = i / n * 2 * math.pi
        v.append((math.cos(a) * r, math.sin(a) * r, 0.02))
    g1 = len(v)
    for i in range(n):
        a = i / n * 2 * math.pi
        v.append((math.cos(a) * r, math.sin(a) * r, -0.02))
    # alt orta halka
    m0 = len(v)
    for i in range(n):
        a = i / n * 2 * math.pi + math.pi / n
        v.append((math.cos(a) * r * 0.55, math.sin(a) * r * 0.55, -pav * 0.45))
    cul = len(v)
    v.append((0, 0, -pav))
    f = []
    f.append(list(range(nt))[::-1][::-1])  # tabla
    t0, s0 = 0, nt
    for i in range(n):
        ti = (i // 2) % nt
        tn = ((i + 1) // 2) % nt
        si, sn = s0 + i, s0 + (i + 1) % n
        if i % 2 == 0:
            f.append([t0 + ti, si, sn])
        else:
            f.append([t0 + ti, si, sn, t0 + tn] if ti != tn else [t0 + ti, si, sn])
        f.append([si, g0 + i, g0 + (i + 1) % n, sn])
    for i in range(n):
        f.append([g0 + i, g1 + i, g1 + (i + 1) % n, g0 + (i + 1) % n])
    for i in range(n):
        f.append([g1 + i, m0 + (i - 1) % n, m0 + i])
        f.append([g1 + i, m0 + i, g1 + (i + 1) % n])
        f.append([m0 + i, cul, m0 + (i - 1) % n][::-1])
    ob = mesh_obj(name, v, f)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return ob


def gem_mat(name, color, ior=2.2, absorb=2.0, disp=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    gl = nt.nodes.new('ShaderNodeBsdfGlass')
    gl.inputs['Color'].default_value = (*color, 1)
    gl.inputs['IOR'].default_value = ior
    gl.inputs['Roughness'].default_value = 0.0
    nt.links.new(gl.outputs['BSDF'], out.inputs['Surface'])
    if absorb:
        va = nt.nodes.new('ShaderNodeVolumeAbsorption')
        va.inputs['Color'].default_value = (*color, 1)
        va.inputs['Density'].default_value = absorb
        nt.links.new(va.outputs['Volume'], out.inputs['Volume'])
    return m
