"""効果用の素材をBlenderで作り、fx_assets.js に書き出す。
実行: Blender --background --factory-startup --python tools/make_fx.py
"""
import base64, json, math, os, random, tempfile
import bpy, bmesh
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = tempfile.mkdtemp()
random.seed(7)


def tris(mesh):
    """三角形の頂点座標を並べる。Blenderの上(Z)をthree.jsの上(Y)に直す"""
    mesh.calc_loop_triangles()
    out = []
    for t in mesh.loop_triangles:
        for i in t.vertices:
            x, y, z = mesh.vertices[i].co
            out += [round(x, 3), round(z, 3), round(-y, 3)]
    return out


def shard():
    """割れた石のかけら。散らした点を包んで、角ばった塊にする"""
    bm = bmesh.new()
    sx, sy, sz = random.uniform(.7, 1.3), random.uniform(.5, 1.0), random.uniform(.35, .8)
    for _ in range(11):
        d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized() * random.uniform(.6, 1)
        bm.verts.new((d.x * sx * .5, d.y * sy * .5, d.z * sz * .5))
    res = bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.delete(bm, geom=[g for g in res.get('geom_interior', []) if isinstance(g, bmesh.types.BMVert)], context='VERTS')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('shard')
    bm.to_mesh(me)
    bm.free()
    return tris(me)


def muzzle():
    """銃口の火花。前に長い1本と、周りに開く短い花びら"""
    out = []

    def spike(direction, length, width):
        d = Vector(direction).normalized()
        a = d.orthogonal().normalized() * width
        b = d.cross(a).normalized() * width
        tip = d * length
        ring = [a, b, -a, -b]
        for i in range(4):
            p, q = ring[i], ring[(i + 1) % 4]
            for v in (p, q, tip):
                out.extend([round(v.x, 3), round(v.y, 3), round(v.z, 3)])

    spike((0, 0, 1), 1.0, .14)
    for i in range(6):
        t = i / 6 * math.tau + .3
        spike((math.cos(t), math.sin(t), .55), random.uniform(.35, .62), .07)
    return out


def scene(size):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 48
    s.render.resolution_x = s.render.resolution_y = size
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    cam.ortho_scale = 2.2
    c = bpy.data.objects.new('c', cam)
    c.location = (0, 0, 5)
    s.collection.objects.link(c)
    s.camera = c
    return s


def render(s, name):
    s.render.filepath = os.path.join(TMP, name + '.png')
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    bpy.ops.render.render(write_still=True)
    with open(s.render.filepath, 'rb') as f:
        return 'data:image/png;base64,' + base64.b64encode(f.read()).decode()


def smoke():
    """ノイズで濃淡をつけた煙のかたまり"""
    s = scene(160)
    bpy.ops.mesh.primitive_cube_add(size=2)
    cube = bpy.context.object
    m = bpy.data.materials.new('v')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    n = nt.nodes.new
    out, vol = n('ShaderNodeOutputMaterial'), n('ShaderNodeVolumePrincipled')
    geo, length = n('ShaderNodeNewGeometry'), n('ShaderNodeVectorMath')
    length.operation = 'LENGTH'
    fall = n('ShaderNodeMapRange')
    fall.inputs['From Min'].default_value, fall.inputs['From Max'].default_value = .95, .25
    noise = n('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 2.6
    noise.inputs['Detail'].default_value = 6
    sharp = n('ShaderNodeMapRange')
    sharp.inputs['From Min'].default_value, sharp.inputs['From Max'].default_value = .4, .68
    mul, dens = n('ShaderNodeMath'), n('ShaderNodeMath')
    mul.operation = dens.operation = 'MULTIPLY'
    dens.inputs[1].default_value = 7
    link = nt.links.new
    link(geo.outputs['Position'], length.inputs[0])
    link(length.outputs['Value'], fall.inputs['Value'])
    link(geo.outputs['Position'], noise.inputs['Vector'])
    link(noise.outputs['Fac'], sharp.inputs['Value'])
    link(fall.outputs['Result'], mul.inputs[0])
    link(sharp.outputs['Result'], mul.inputs[1])
    link(mul.outputs[0], dens.inputs[0])
    link(dens.outputs[0], vol.inputs['Density'])
    vol.inputs['Color'].default_value = (.9, .9, .9, 1)
    vol.inputs['Emission Color'].default_value = (.55, .55, .55, 1)
    link(dens.outputs[0], vol.inputs['Emission Strength'])
    link(vol.outputs['Volume'], out.inputs['Volume'])
    cube.data.materials.append(m)
    return render(s, 'smoke')


def crack():
    """中心から枝分かれするひびと、割れた欠け"""
    s = scene(256)
    black = bpy.data.materials.new('k')
    black.use_nodes = True
    nt = black.node_tree
    nt.nodes.clear()
    e, o = nt.nodes.new('ShaderNodeEmission'), nt.nodes.new('ShaderNodeOutputMaterial')
    e.inputs['Color'].default_value = (.012, .01, .009, 1)
    nt.links.new(e.outputs[0], o.inputs[0])

    def strip(points, w0):
        verts, faces = [], []
        for i, p in enumerate(points):
            d = points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]
            side = Vector((-d.y, d.x, 0)).normalized() * w0 * (1 - i / len(points))
            verts += [p + side, p - side]
            if i:
                faces.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
        me = bpy.data.meshes.new('s')
        me.from_pydata(verts, [], faces)
        me.materials.append(black)
        ob = bpy.data.objects.new('s', me)
        s.collection.objects.link(ob)

    def walk(start, ang, length, width, depth):
        pts, p = [start], start
        step = length / 9
        for i in range(9):
            ang += random.uniform(-.45, .45)
            p = p + Vector((math.cos(ang), math.sin(ang), 0)) * step
            pts.append(p)
            if depth and i in (3, 6):
                walk(p, ang + random.choice((-1, 1)) * random.uniform(.6, 1.1), length * .42, width * .5, depth - 1)
        strip(pts, width)

    for i in range(9):
        walk(Vector((0, 0, 0)), i / 9 * math.tau + random.uniform(-.25, .25), random.uniform(.65, 1.0), .034, 2)
    ring = [Vector((math.cos(i / 14 * math.tau), math.sin(i / 14 * math.tau), 0)) * random.uniform(.09, .2) for i in range(14)]
    me = bpy.data.meshes.new('hole')
    me.from_pydata(ring, [], [tuple(range(14))])
    me.materials.append(black)
    s.collection.objects.link(bpy.data.objects.new('hole', me))
    return render(s, 'crack')


data = {'shards': [shard() for _ in range(6)], 'muzzle': muzzle()}
data['smoke'] = smoke()
data['crack'] = crack()
with open(os.path.join(ROOT, 'fx_assets.js'), 'w') as f:
    f.write('/* tools/make_fx.py が生成。手で直さない */\nwindow.FX_ASSETS=' + json.dumps(data, separators=(',', ':')) + ';\n')
print('WROTE', len(data['shards']), 'shards')
