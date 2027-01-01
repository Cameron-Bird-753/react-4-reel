"""Builds one teaching clip from nothing and renders it as PNG frames.

Spec: docs/architecture/visuals-spec.md section 2. Nothing is downloaded: only
basic shapes, Blender's own font and plain materials.

  blender -b --factory-startup -P tools/blender/make_clip.py -- <clip> <out dir> [frame ...]

With frame numbers only those frames are rendered (a quick look); without them
the whole clip. tools/blender/README.md has the ffmpeg commands.
"""

import math
import sys

import bpy

BACKGROUND = (0.0045, 0.0065, 0.010, 1)
BLUE = (0.06, 0.28, 0.93, 1)
GREY = (0.22, 0.27, 0.34, 1)
ORANGE = (1.0, 0.33, 0.03, 1)
GREEN = (0.05, 0.62, 0.16, 1)
DARK = (0.05, 0.07, 0.10, 1)
WHITE = (0.85, 0.9, 0.96, 1)


def material(name, colour, glow=0.0, alpha=1.0, rough=0.35):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes["Principled BSDF"]
    node.inputs["Base Color"].default_value = colour
    node.inputs["Roughness"].default_value = rough
    node.inputs["Emission Color"].default_value = colour
    node.inputs["Emission Strength"].default_value = glow
    node.inputs["Alpha"].default_value = alpha
    if alpha < 1 and hasattr(mat, "surface_render_method"):
        mat.surface_render_method = "BLENDED"
    return mat


def key_colour(mat, frame, colour=None, glow=None):
    node = mat.node_tree.nodes["Principled BSDF"]
    if colour is not None:
        for name in ("Base Color", "Emission Color"):
            node.inputs[name].default_value = colour
            node.inputs[name].keyframe_insert("default_value", frame=frame)
    if glow is not None:
        node.inputs["Emission Strength"].default_value = glow
        node.inputs["Emission Strength"].keyframe_insert("default_value", frame=frame)


def key(obj, frame, location=None, scale=None, rotation=None):
    if location is not None:
        obj.location = location
        obj.keyframe_insert("location", frame=frame)
    if scale is not None:
        obj.scale = (scale, scale, scale)
        obj.keyframe_insert("scale", frame=frame)
    if rotation is not None:
        obj.rotation_euler = rotation
        obj.keyframe_insert("rotation_euler", frame=frame)


def block(name, size, location, mat, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    edge = obj.modifiers.new("bevel", "BEVEL")
    edge.width = bevel
    edge.segments = 4
    obj.data.materials.append(mat)
    return obj


def ball(name, radius, location, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=location, segments=48, ring_count=24)
    obj = bpy.context.object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def rod(start, end, radius, mat):
    dx, dy, dz = (end[i] - start[i] for i in range(3))
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    middle = [(start[i] + end[i]) / 2 for i in range(3)]
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=length, location=middle)
    obj = bpy.context.object
    obj.rotation_euler = (0, math.acos(dz / length), math.atan2(dy, dx))
    obj.data.materials.append(mat)
    return obj


def words(text, location, size, mat, rotation=(math.pi / 2, 0, 0)):
    bpy.ops.object.text_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.data.body = text
    obj.data.size = size
    obj.data.align_x = "CENTER"
    obj.data.align_y = "CENTER"
    obj.data.extrude = 0.015
    obj.data.materials.append(mat)
    return obj


def stage(frames, distance, height=0.4, look_at=0.0):
    scene = bpy.context.scene
    engines = scene.render.bl_rna.properties["engine"].enum_items.keys()
    scene.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in engines else "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = 32
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    scene.render.fps = 30
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Standard"
    scene.frame_start = 1
    scene.frame_end = frames

    world = bpy.data.worlds.new("night")
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = BACKGROUND

    target = bpy.data.objects.new("target", None)
    target.location = (0, 0, look_at)
    scene.collection.objects.link(target)
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.lens = 50
    camera.location = (0, -distance, look_at + height)
    track = camera.constraints.new("TRACK_TO")
    track.target = target
    scene.collection.objects.link(camera)
    scene.camera = camera

    for name, location, power, size in (
        ("main", (-4, -6, 7), 700, 4),
        ("side", (6, -4, 3), 260, 4),
        ("back", (0, 6, 5), 420, 6),
    ):
        light = bpy.data.objects.new(name, bpy.data.lights.new(name, "AREA"))
        light.data.energy = power
        light.data.size = size
        light.location = location
        aim = light.constraints.new("TRACK_TO")
        aim.target = target
        scene.collection.objects.link(light)


def blueprint():
    stage(220, 17, 1.8, -0.1)
    label = material("label", WHITE, 0.8)
    lit = material("lit", ORANGE, 1.2)
    words("blueprint", (-2.6, -1.3, -2.85), 0.55, label)
    words("page", (2.6, -1.3, -2.85), 0.55, label)
    sizes = [2.4, 2.1, 1.8, 1.5, 1.2]
    changed = 2
    for index, width in enumerate(sizes):
        z = -1.9 + index * 0.9
        glass = material(f"glass{index}", BLUE, 0.9, 0.35)
        block(f"plan{index}", (width, width, 0.8), (-2.6, 0, z), glass)
        solid = block(f"solid{index}", (width, width, 0.8), (2.6, 0, z), material(f"stone{index}", GREY))
        if index == changed:
            key_colour(glass, 40, BLUE, 0.9)
            key_colour(glass, 58, ORANGE, 1.8)
            # The old block leaves, then the new one comes in.
            key(solid, 95, (2.6, 0, z), 1)
            key(solid, 122, (2.6, -3.2, z), 1)
            key(solid, 136, (2.6, -3.2, z), 0)
            new = block("new", (width, width, 0.8), (6.8, 0, z), material("new", ORANGE, 0.35))
            key(new, 122, (6.8, 0, z), 0)
            key(new, 136, (6.8, 0, z), 1)
            key(new, 165, (2.6, 0, z), 1)
    for text, x, start, end in (("render", -2.6, 40, 86), ("commit", 2.6, 95, 205)):
        sign = words(text, (x, 0, 2.55), 0.6, lit)
        key(sign, start - 6, scale=0)
        key(sign, start + 4, scale=1)
        key(sign, end, scale=1)
        key(sign, end + 8, scale=0)


def wave():
    stage(260, 16, 0.9, 0)
    line = material("line", GREY)
    places = {
        "root": (0, 0, 2.2),
        "left": (-2.6, 0, 0),
        "right": (2.6, 0, 0),
        "l1": (-3.8, 0, -2.2),
        "l2": (-1.4, 0, -2.2),
        "r1": (1.4, 0, -2.2),
        "r2": (3.8, 0, -2.2),
    }
    parents = {"left": "root", "right": "root", "l1": "left", "l2": "left", "r1": "right", "r2": "right"}
    # Node -> the frame at which it lights up, first and second run.
    first = {"root": 20, "left": 50, "right": 50, "l1": 80, "l2": 80, "r1": 80, "r2": 80}
    second = {"root": 155, "left": 185, "l1": 215, "l2": 215}
    spark = material("spark", ORANGE, 6)
    wall_x = 1.45

    for name, place in places.items():
        mat = material(name, DARK, 0.0)
        ball(name, 0.52, place, mat)
        key_colour(mat, 1, DARK, 0)
        for run in (first, second):
            if name in run:
                key_colour(mat, run[name] - 3, DARK, 0)
                key_colour(mat, run[name] + 5, ORANGE, 1.6)
        key_colour(mat, 112, ORANGE, 1.6)
        key_colour(mat, 124, DARK, 0)
        if name in second:
            # Hold dark until the second run reaches it.
            key_colour(mat, second[name] - 3, DARK, 0)

    for child, parent in parents.items():
        start, end = places[parent], places[child]
        rod(start, end, 0.05, line)
        for run, runs in (("a", first), ("b", second)):
            stopped = run == "b" and child == "right"
            if run == "b" and child not in second and not stopped:
                continue
            go = runs[parent]
            stop = tuple(start[i] + (end[i] - start[i]) * 0.42 for i in range(3)) if stopped else end
            arrive = go + (14 if stopped else 30)
            light = ball(f"spark-{run}-{child}", 0.17, start, spark)
            key(light, go - 1, start, 0)
            key(light, go, start, 1)
            key(light, arrive, stop, 1)
            key(light, arrive + 6, stop, 0)

    glass = material("glass", GREEN, 0.5, 0.4)
    wall = block("wall", (0.12, 1.8, 1.9), (wall_x, 0, 1.0), glass, 0.03)
    wall.rotation_euler = (0, 0.7, 0)
    key(wall, 126, scale=0)
    key(wall, 142, scale=1)
    sign = words("memo", (3.35, 0, 1.75), 0.55, material("sign", GREEN, 1.4))
    key(sign, 130, scale=0)
    key(sign, 144, scale=1)


def twins():
    stage(250, 11, 1.2, 0)
    label = material("label", WHITE, 0.9)
    back = material("back", ORANGE, 1.6)
    for index, x in enumerate((-2.1, 2.1)):
        box = block(f"box{index}", (2.3, 2.3, 2.3), (x, 0, 0), material(f"box{index}", BLUE, 0.05), 0.12)
        front = words("{ dark }", (0, -1.17, 0), 0.55, label)
        number = words(str(index + 1), (0, 1.17, 0), 1.5, back, (math.pi / 2, 0, math.pi))
        for child in (front, number):
            child.parent = box
        key(box, 30, (x, 0, 0), 1, (0, 0, 0))
        key(box, 78, (x, 0, 0), 1, (0, 0, math.pi))
        key(box, 125, (x, 0, 0), 1, (0, 0, math.pi))
        if index == 0:
            key(box, 155, (1.5, 0, 0), 1, (0, 0, math.pi))
        else:
            key(box, 142, (4.5, 0, 0), 0, (0, 0, math.pi))

    for name, z, tone in (("a", 1.0, GREEN), ("b", -1.0, ORANGE)):
        mat = material(f"arrow-{name}", tone, 1.0)
        holder = bpy.data.objects.new(f"holder-{name}", None)
        bpy.context.scene.collection.objects.link(holder)
        start, end = (-2.6, 0, z), (-0.35, 0, z * 0.35)
        shaft = rod(start, end, 0.07, mat)
        bpy.ops.mesh.primitive_cone_add(radius1=0.22, radius2=0, depth=0.5, location=end)
        tip = bpy.context.object
        tip.rotation_euler = shaft.rotation_euler
        tip.data.materials.append(mat)
        text = words(name, (-3.1, 0, z), 0.9, mat)
        for child in (shaft, tip, text):
            child.parent = holder
        key(holder, 160, (-5, 0, 0), 0)
        key(holder, 161, (-5, 0, 0), 1)
        key(holder, 190, (0, 0, 0), 1)


CLIPS = {"blueprint": blueprint, "wave": wave, "twins": twins}


def main():
    clip, out, *frames = sys.argv[sys.argv.index("--") + 1 :]
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    CLIPS[clip]()
    scene = bpy.context.scene
    if frames:
        for frame in frames:
            scene.frame_set(int(frame))
            scene.render.filepath = f"{out}/{clip}-{int(frame):04d}"
            bpy.ops.render.render(write_still=True)
    else:
        scene.render.filepath = f"{out}/{clip}-"
        bpy.ops.render.render(animation=True)


main()
