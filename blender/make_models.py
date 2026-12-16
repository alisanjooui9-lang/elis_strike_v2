import bpy, os, math, random

OUT = os.path.abspath('godot/models')
os.makedirs(OUT, exist_ok=True)
random.seed(7)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.8, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m

def box(x, y, z, sx, sy, sz, m, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    if bevel:
        md = o.modifiers.new('bevel', 'BEVEL')
        md.width = bevel
        md.segments = 1
    return o

def export(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_apply=True)

def building(name, w, d, floors, color):
    reset()
    wall = mat('wall', color)
    trim = mat('trim', (0.12, 0.11, 0.1))
    glass = mat('glass', (0.05, 0.12, 0.2), 0.1, 0.6)
    h = floors * 3.2
    box(0, 0, h / 2, w, d, h, wall)
    box(0, 0, h + 0.25, w + 0.5, d + 0.5, 0.5, trim)
    for f in range(floors):
        z = f * 3.2 + 1.8
        for i in range(int(w // 2.5)):
            x = -w / 2 + 1.5 + i * 2.5
            for side in (-1, 1):
                if f == 0 and side == -1 and i == int(w // 2.5) // 2:
                    box(x, side * d / 2, 1.2, 1.4, 0.2, 2.4, trim)
                    continue
                box(x, side * d / 2, z, 1.3, 0.1, 1.5, glass)
                box(x, side * (d / 2 + 0.05), z - 0.85, 1.6, 0.25, 0.12, trim)
    export(name)

def tree(name):
    reset()
    bark = mat('bark', (0.09, 0.05, 0.025))
    leaf = mat('leaf', (0.03, 0.14, 0.03))
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.35, radius2=0.18, depth=3, location=(0, 0, 1.5))
    bpy.context.object.data.materials.append(bark)
    for i in range(4):
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=2.2 - i * 0.4, radius2=0, depth=2.2, location=(0, 0, 3 + i * 1.1))
        o = bpy.context.object
        o.data.materials.append(leaf)
        for v in o.data.vertices:
            v.co.x *= random.uniform(0.85, 1.15)
            v.co.y *= random.uniform(0.85, 1.15)
    export(name)

def rock(name):
    reset()
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.2, location=(0, 0, 0.6))
    o = bpy.context.object
    for v in o.data.vertices:
        v.co *= random.uniform(0.75, 1.25)
    o.data.materials.append(mat('stone', (0.18, 0.17, 0.15), 1.0))
    export(name)

building('house', 8, 7, 2, (0.55, 0.42, 0.28))
building('apartment', 12, 10, 5, (0.3, 0.12, 0.08))
building('tower', 15, 15, 10, (0.25, 0.3, 0.36))
tree('pine')
rock('rock')
