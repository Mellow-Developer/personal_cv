#!/usr/bin/env python3
"""Render documentation previews of the stylized train + broken track (original geometry)."""
import math, os, shutil
import bpy
from mathutils import Vector, Euler

OUT = os.path.expanduser(
    "~/Library/Application Support/Cursor/AgentStores/"
    "cursor_agent_stores/bc-18ea1df5-c0aa-4c56-949b-e4a177b93f2a/files/"
    "media/train-track"
)
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets", "train"))
os.makedirs(OUT, exist_ok=True)
os.makedirs(REPO, exist_ok=True)

def clear():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

def mat(name, col, metal=0.2, rough=0.5, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    out = n.new("ShaderNodeOutputMaterial")
    b = n.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit[0], 1)
        b.inputs["Emission Strength"].default_value = emit[1]
    m.node_tree.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    return m

def add_cube(size, loc, rot=(0,0,0), material=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    if material: o.data.materials.append(material)
    return o

clear()
rail = mat("Rail", (0.4,0.42,0.45), 0.9, 0.3)
tie = mat("Tie", (0.28,0.16,0.08), 0.05, 0.85)
train = mat("Train", (0.18,0.35,0.58), 0.35, 0.45)
accent = mat("Accent", (0.72,0.32,0.14), 0.2, 0.5)
dark = mat("Dark", (0.1,0.11,0.13), 0.4, 0.5)
glow = mat("Glow", (0.7,0.4,1.0), 0.0, 0.4, ((0.7,0.4,1.0), 3))
ground_m = mat("Gnd", (0.93,0.93,0.94), 0.0, 0.95)

# Ground
bpy.ops.mesh.primitive_circle_add(radius=8, fill_type="NGON", location=(0,0,0))
g = bpy.context.active_object
g.data.materials.append(ground_m)

RX, RZ = 4.2, 3.5
# Ties + break
for i in range(48):
    a = i / 48 * math.tau
    x, y = math.cos(a)*RX, math.sin(a)*RZ
    broken = 6 <= i <= 9
    if broken:
        add_cube((0.55, 0.12, 0.05), (x+0.25*(i%2), y-0.2, 0.02), (0.5, a, 0.4), tie)
    else:
        add_cube((0.55, 0.12, 0.05), (x, y, 0.03), (0, 0, a), tie)

# Simple rail rings (torus approx with cylinders along path)
for off in (0.2, -0.2):
    for i in range(48):
        if 6 <= i <= 9: continue
        a = i / 48 * math.tau
        side = Vector((-math.sin(a), math.cos(a), 0))
        p = Vector((math.cos(a)*RX, math.sin(a)*RZ, 0.06)) + side * off
        bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.55, location=p, rotation=(math.pi/2, 0, a))
        bpy.context.active_object.data.materials.append(rail)

# Train
add_cube((0.35, 0.55, 0.28), (RX, 0, 0.22), material=train)
add_cube((0.32, 0.25, 0.3), (RX, -0.2, 0.4), material=dark)
bpy.ops.mesh.primitive_cylinder_add(radius=0.12, depth=0.45, location=(RX, 0.05, 0.32), rotation=(math.pi/2,0,0))
bpy.context.active_object.data.materials.append(train)
bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=0.22, location=(RX, 0.18, 0.55))
bpy.context.active_object.data.materials.append(dark)
add_cube((0.32, 0.4, 0.26), (RX, -0.7, 0.2), material=accent)
add_cube((0.32, 0.4, 0.26), (RX, -1.2, 0.2), material=train)

# Break marker
bpy.ops.mesh.primitive_torus_add(major_radius=0.4, minor_radius=0.04, location=(math.cos(7.5/48*math.tau)*RX, math.sin(7.5/48*math.tau)*RZ, 0.08))
bpy.context.active_object.data.materials.append(glow)

# Stylized giant silhouette (simple blocks — not the character mesh)
iron = mat("Iron", (0.22,0.23,0.25), 0.85, 0.4)
add_cube((0.9, 0.7, 1.2), (0, 0, 0.9), material=iron)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.55, location=(0, 0, 1.85))
bpy.context.active_object.data.materials.append(iron)

# Lights + camera
bpy.ops.object.light_add(type="AREA", location=(4, -3, 6))
bpy.context.active_object.data.energy = 400
bpy.context.active_object.data.size = 4
bpy.ops.object.light_add(type="AREA", location=(-3, 4, 3))
bpy.context.active_object.data.energy = 120
bpy.ops.object.camera_add(location=(7.5, -7.2, 4.2))
cam = bpy.context.active_object
cam.rotation_euler = Euler((math.radians(65), 0, math.radians(46)), "XYZ")
bpy.context.scene.camera = cam
try:
    bpy.context.scene.render.engine = "BLENDER_EEVEE_NEXT"
except Exception:
    bpy.context.scene.render.engine = "BLENDER_EEVEE"
bpy.context.scene.render.resolution_x = 1280
bpy.context.scene.render.resolution_y = 800
bpy.context.scene.render.film_transparent = False
bpy.context.scene.render.image_settings.file_format = "PNG"

# Shot 1 — overview with break
path1 = os.path.join(OUT, "track-overview.png")
bpy.context.scene.render.filepath = path1
bpy.ops.render.render(write_still=True)
shutil.copy2(path1, os.path.join(REPO, "track-overview.png"))
print("OK", path1)

# Shot 2 — closer on break + train
cam.location = (5.8, -2.5, 2.4)
cam.rotation_euler = Euler((math.radians(72), 0, math.radians(70)), "XYZ")
path2 = os.path.join(OUT, "broken-track-closeup.png")
bpy.context.scene.render.filepath = path2
bpy.ops.render.render(write_still=True)
shutil.copy2(path2, os.path.join(REPO, "broken-track-closeup.png"))
print("OK", path2)
