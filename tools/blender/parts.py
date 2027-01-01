"""The building parts of the clips: materials, shapes, words, keyframes, camera."""

import math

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


def show(obj, start, end=None):
    """Hidden until `start`, then grows; shrinks away from `end`."""
    key(obj, start, scale=0)
    key(obj, start + 10, scale=1)
    if end is not None:
        key(obj, end, scale=1)
        key(obj, end + 10, scale=0)


def group(name, children, location=(0, 0, 0)):
    """An empty that carries its children: their places count from it."""
    holder = bpy.data.objects.new(name, None)
    holder.location = location
    bpy.context.scene.collection.objects.link(holder)
    for child in children:
        child.parent = holder
    return holder
