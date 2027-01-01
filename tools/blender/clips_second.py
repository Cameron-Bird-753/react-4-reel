"""The clips of wave 2: rows, event-loop, beacon, suspense, cleanup."""

import math

import bpy

from parts import BLUE, DARK, GREEN, GREY, ORANGE, WHITE
from parts import ball, block, group, key, key_colour, material, rod, show, stage, words


def rows():
    """Typed text (flags) on list rows (blocks): index keys, then id keys."""
    stage(265, 18, 1.2, 0)
    label = material("label", WHITE, 0.8)
    ink = material("ink", (0.002, 0.003, 0.005, 1), rough=1)
    pole = material("pole", GREY)
    slots = [1.65, -0.3, -2.25]
    middle = 1.6

    def flag(name, text):
        cloth = material(name, WHITE, 0.15)
        key_colour(cloth, 1, WHITE, 0.15)
        parts = [
            rod((0, 0, 0), (0, 0, 0.8), 0.05, pole),
            block(name, (1.7, 0.08, 0.6), (0.88, 0, 0.5), cloth, 0.03),
            words(text, (0.88, -0.07, 0.5), 0.5, ink),
        ]
        return group(f"flag-{name}", parts), cloth

    for run, start, moves_flags in (("index", 1, False), ("id", 135, True)):
        go = start + 30
        end = 125 if run == "index" else None
        tone = GREEN if moves_flags else ORANGE
        pieces = []
        for index, (name, note) in enumerate((("Apples", "ripe"), ("Bread", "sliced"))):
            here, there = slots[index], slots[index + 1]
            body = block(f"{run}-{name}", (4.6, 1.2, 0.85), (0, 0, 0), material(f"{run}-{name}", BLUE, 0.05), 0.1)
            text = words(name, (-1.1, -0.62, 0), 0.6, label)
            row = group(f"row-{run}-{name}", [body, text])
            # Back, down and forward again, so nothing cuts through a flag.
            key(row, go, (middle, 0, here))
            key(row, go + 12, (middle, 2.2, here))
            key(row, go + 28, (middle, 2.2, there))
            key(row, go + 40, (middle, 0, there))
            pieces.append(row)

            note_flag, cloth = flag(f"{run}-{note}", note)
            if moves_flags:
                note_flag.parent = row
                note_flag.location = (0.35, -0.3, 0.4)
            else:
                note_flag.location = (middle + 0.35, -0.3, here + 0.4)
                pieces.append(note_flag)
            key_colour(cloth, go + 42, WHITE, 0.15)
            key_colour(cloth, go + 50, tone, 0.35)

        body = block(f"{run}-milk", (4.6, 1.2, 0.85), (0, 0, 0), material(f"{run}-milk", ORANGE, 0.1), 0.1)
        milk = group(f"row-{run}-milk", [body, words("Milk", (-1.1, -0.62, 0), 0.6, label)])
        key(milk, go + 14, (middle, 9, slots[0] + 1.4), 0)
        key(milk, go + 24, (middle, 5, slots[0] + 0.8), 1)
        key(milk, go + 42, (middle, 0, slots[0]), 1)
        pieces.append(milk)

        sign = words(f"key = {run}", (-4.15, 0, 1.55), 0.65, label)
        show(sign, start, end)
        verdict = words("right rows" if moves_flags else "wrong rows", (-4.15, 0, -0.3), 0.65, material(f"{run}-verdict", tone, 1.0))
        show(verdict, go + 44, end)
        for piece in pieces:
            if piece is not milk:
                show(piece, start)
            if end is not None:
                key(piece, end, scale=1)
                key(piece, end + 10, scale=0)


def event_loop():
    """One work place; all promise callbacks go before the next timer."""
    stage(262, 17.5, 1.0, 0)
    label = material("label", WHITE, 0.8)
    glass = material("glass", WHITE, 0.05, 0.16)
    stone = material("stone", GREY)
    up, down = 1.5, -0.3
    work = (2.9, 0, 0.75)

    for name, z in (("promises", up), ("timers", down)):
        words(name, (-4.75, 0, z), 0.58, label)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.6, depth=3.9, location=(-1.1, 0, z), rotation=(0, math.pi / 2, 0), vertices=64)
        tube = bpy.context.object
        bpy.ops.object.shade_smooth()
        tube.data.materials.append(glass)
        for x in (-3.05, 0.85):
            bpy.ops.mesh.primitive_torus_add(location=(x, 0, z), rotation=(0, math.pi / 2, 0), major_radius=0.62, minor_radius=0.06, major_segments=64)
            bpy.context.object.data.materials.append(stone)

    # The machine: one seat under one lamp ring.
    block("seat", (1.7, 1.5, 0.35), (work[0], 0, work[2] - 0.72), stone, 0.08)
    block("foot", (0.7, 0.9, 0.75), (work[0], 0, work[2] - 1.25), stone, 0.08)
    bpy.ops.mesh.primitive_torus_add(location=work, rotation=(math.pi / 2, 0, 0), major_radius=0.85, minor_radius=0.08, major_segments=64)
    ring = material("ring", ORANGE, 0.5)
    bpy.context.object.data.materials.append(ring)
    words("one at a time", (work[0], 0, 2.35), 0.55, label)

    block("shelf", (5.6, 1.3, 0.2), (2.4, 0, -3.02), stone, 0.06)
    words("done", (-1.45, 0, -2.5), 0.58, label)

    # kind, place in its tube (0 = front), frame at which its work starts
    step = 42
    starts = [30 + step * index for index in range(5)]
    balls = [("P", up, 0, 0), ("P", up, 1, 1), ("T", down, 0, 2), ("P", up, 0, 3), ("T", down, 1, 4)]
    front = 0.25
    for order, (kind, z, place, turn) in enumerate(balls):
        own = BLUE if kind == "P" else GREY
        mat = material(f"ball{order}", own, 0.1)
        body = ball(f"ball{order}", 0.45, (0, 0, 0), mat)
        item = group(f"item{order}", [body, words(kind, (0, -0.5, 0), 0.55, label)])
        begin = starts[turn]
        if order == 3:
            # The work of the first timer makes a new promise callback.
            born = starts[2] + 12
            key(item, born, (work[0], -0.3, work[2]), 0)
            key(item, born + 7, (1.5, -0.6, 2.75), 1)
            key(item, born + 15, (-2.9, -0.6, 2.75), 1)
            key(item, born + 20, (-3.2, 0, up), 1)
            key(item, born + 28, (front, 0, up), 1)
        else:
            key(item, 1, (front - place * 1.05, 0, z), 1)
            if place:
                # Moves up when the ball before it has left the tube.
                left = starts[0 if kind == "P" else 2]
                key(item, left, (front - place * 1.05, 0, z), 1)
                key(item, left + 12, (front, 0, z), 1)
        key(item, begin, (front, 0, z), 1)
        key(item, begin + 11, work, 1)
        key_colour(mat, begin + 8, own, 0.1)
        key_colour(mat, begin + 13, ORANGE, 0.5)
        key(item, begin + 31, work, 1)
        key_colour(mat, begin + 31, ORANGE, 0.5)
        key_colour(mat, begin + 34, own, 0.1)
        rest = 0.2 + turn * 1.1
        key(item, begin + 37, (work[0], -1.6, -1.2), 1)
        key(item, begin + 46, (rest, 0, -2.46), 1)


def beam(name, start, end, radius, mat):
    """A ray of light that grows from its start."""
    ray = rod(start, end, radius, mat)
    length = math.dist(start, end)
    for vertex in ray.data.vertices:
        vertex.co.z += length / 2
    ray.location = start
    return ray


def grow(obj, frame, length):
    obj.scale = (1, 1, length)
    obj.keyframe_insert("scale", frame=frame)


def beacon():
    """Context: the value reaches the readers only, also behind memo."""
    stage(225, 18, 0.9, 0)
    label = material("label", WHITE, 0.8)
    stone = material("stone", DARK)
    top = (0, 0, 2.3)
    lamp = material("lamp", DARK)
    ball("lamp", 0.72, top, lamp)
    words("provider", (-2.6, 0, 2.3), 0.58, label)

    for x in (-3.6, -1.0, 1.0, 3.6):
        block(f"between{x}", (1.0, 1.0, 0.8), (x, 0, 0.2), stone, 0.08)
    words("not reading", (-5.4, 0, 0.2), 0.43, label)

    def value(text, place, start, end=None):
        show(words(text, place, 0.75, label), start, end)

    blue_on, orange_on = 20, 105
    key_colour(lamp, blue_on, DARK, 0)
    key_colour(lamp, blue_on + 8, BLUE, 0.7)
    key_colour(lamp, orange_on, BLUE, 0.7)
    key_colour(lamp, orange_on + 8, ORANGE, 0.6)
    value("1", (0, -0.78, 2.3), blue_on, orange_on - 6)
    value("2", (0, -0.78, 2.3), orange_on + 4)

    for index, x in enumerate((-4.2, 0, 4.2)):
        mat = material(f"reader{index}", DARK)
        place = (x, 0, -2.15)
        block(f"reader{index}", (1.5, 1.2, 1.1), place, mat, 0.1)
        words("reader", (x, 0, -3.12), 0.5, label)
        for name, tone, start, end, width in (("blue", BLUE, blue_on + 10, orange_on + 30, 0.1), ("orange", ORANGE, orange_on + 10, None, 0.13)):
            ray = beam(f"{name}{index}", top, (x, 0, -1.6), width, material(f"{name}{index}", tone, 1.0, 0.75))
            grow(ray, start, 0)
            grow(ray, start + 24, 1)
            if end is not None:
                grow(ray, end, 1)
                grow(ray, end + 1, 0)
        for tone, before, lit in ((BLUE, DARK, blue_on + 34), (ORANGE, BLUE, orange_on + 34)):
            key_colour(mat, lit - 2, before, 0 if before is DARK else 0.3)
            key_colour(mat, lit + 5, tone, 0.3)
        value("1", (x, -0.63, -2.15), blue_on + 32, orange_on + 26)
        value("2", (x, -0.63, -2.15), orange_on + 36)

    wall = block("wall", (2.1, 1.3, 0.12), (4.0, 0, -0.9), material("glass", GREEN, 0.5, 0.4), 0.04)
    wall.rotation_euler = (0.35, 0, 0)
    words("memo", (5.45, 0, -0.25), 0.55, material("memo", GREEN, 1.2))


def suspense():
    """A fallback holds one gap; the rest of the wall stands from the start."""
    stage(225, 17.5, 1.0, 0.25)
    label = material("label", WHITE, 0.8)
    wide, high = 2.5, 1.4
    gap = (0.5 * wide, 0, 0)
    for row in range(3):
        for column in range(4):
            place = ((column - 1.5) * wide, 0, (row - 1) * high - 0.35)
            if row == 1 and column == 2:
                gap = place
                continue
            block(f"brick{row}{column}", (wide - 0.12, 1.2, high - 0.12), place, material(f"brick{row}{column}", BLUE, 0.05), 0.08)

    lit = material("lit", ORANGE, 0.6)
    inner_w, inner_h = wide - 0.2, high - 0.2
    bars = [
        block("bar-top", (inner_w, 0.5, 0.13), (0, 0, inner_h / 2 - 0.06), lit, 0.03),
        block("bar-low", (inner_w, 0.5, 0.13), (0, 0, -inner_h / 2 + 0.06), lit, 0.03),
        block("bar-left", (0.13, 0.5, inner_h), (-inner_w / 2 + 0.06, 0, 0), lit, 0.03),
        block("bar-right", (0.13, 0.5, inner_h), (inner_w / 2 - 0.06, 0, 0), lit, 0.03),
        words("loading", (0, -0.1, 0), 0.52, label),
    ]
    frame = group("frame", bars, gap)
    swap = 150
    key(frame, swap - 4, gap, 1)
    key(frame, swap + 10, (gap[0], -2.2, gap[2] - 0.9), 1)
    key(frame, swap + 20, (gap[0], -2.6, gap[2] - 2.5), 0)

    mat = material("late", ORANGE, 0.3)
    late = block("late", (wide - 0.12, 1.2, high - 0.12), (0, 0, 0), mat, 0.08)
    key(late, 1, (14, 42, 7.0), 1)
    key(late, 105, (3.6, 3, 3.05), 1)
    key(late, 128, (2.2, -3.2, 2.2), 1)
    key(late, swap + 2, (gap[0], -2.4, gap[2] + 0.9), 1)
    key(late, swap + 18, gap, 1)
    key_colour(mat, swap + 25, ORANGE, 0.3)
    key_colour(mat, swap + 40, BLUE, 0.05)

    show(words("fallback", (-2.5, 0, 2.75), 0.7, material("sign-a", ORANGE, 0.9)), 14, swap)
    show(words("ready", (-2.5, 0, 2.75), 0.7, material("sign-b", GREEN, 1.0)), swap + 18)


def gear(name, colour, number, label):
    """A toothed wheel with a number; returns its holder and the wheel."""
    mat = material(name, colour, 0.1)
    bpy.ops.mesh.primitive_cylinder_add(radius=1.0, depth=0.45, vertices=64, rotation=(math.pi / 2, 0, 0))
    disc = bpy.context.object
    disc.data.materials.append(mat)
    parts = [disc]
    teeth = 10
    for index in range(teeth):
        angle = index * 2 * math.pi / teeth
        tooth = block(f"{name}-tooth{index}", (0.42, 0.45, 0.36), (math.cos(angle) * 1.1, 0, math.sin(angle) * 1.1), mat, 0.05)
        tooth.rotation_euler = (0, -angle, 0)
        parts.append(tooth)
    hole = material(f"{name}-hole", DARK)
    for index in range(5):
        angle = index * 2 * math.pi / 5
        bpy.ops.mesh.primitive_cylinder_add(radius=0.14, depth=0.5, location=(math.cos(angle) * 0.74, 0, math.sin(angle) * 0.74), rotation=(math.pi / 2, 0, 0))
        bpy.context.object.data.materials.append(hole)
        parts.append(bpy.context.object)
    wheel = group(f"{name}-wheel", parts)
    return group(name, [wheel, words(str(number), (0, -0.27, 0), 0.8, label)]), wheel, mat


def spin(wheel, start, stop):
    """Even turning: a key every other frame, so no easing between them."""
    for frame in range(start, stop + 1, 2):
        key(wheel, frame, rotation=(0, (frame - start) * 0.07, 0))


def cleanup():
    """An effect starts a gear: without a cleanup they pile up."""
    frames = 270
    stage(frames, 16.5, 1.0, 0)
    label = material("label", WHITE, 0.8)
    warn = material("warn", ORANGE, 0.9)
    good = material("good", GREEN, 1.0)
    change = 122

    show(words("no cleanup", (0, 0, 2.45), 0.7, warn), 1, change)
    for index, start in enumerate((12, 40, 68)):
        x = (index - 1) * 3.4
        holder, wheel, mat = gear(f"pile{index}", ORANGE, index + 1, label)
        key(holder, start, (x + 2.5, 0, 0.1), 0)
        key(holder, start + 12, (x, 0, 0.1), 1)
        key(holder, change, (x, 0, 0.1), 1)
        key(holder, change + 10, (x, 0, 0.1), 0)
        key_colour(mat, start + 18, ORANGE, 0.1)
        key_colour(mat, start + 26, BLUE, 0.1)
        spin(wheel, start, change + 10)
        show(words(f"{index + 1} running", (0, 0, -2.4), 0.65, warn if index else label), start + 6, start + 24 if index < 2 else change)

    begin = change + 12
    show(words("with cleanup", (0, 0, 2.45), 0.7, good), begin)
    starts = (begin + 2, begin + 50, begin + 98)
    for index, start in enumerate(starts):
        holder, wheel, mat = gear(f"clean{index}", ORANGE, index + 1, label)
        key(holder, start, (4.2, 0, 0.1), 0)
        key(holder, start + 12, (0, 0, 0.1), 1)
        key_colour(mat, start + 18, ORANGE, 0.1)
        key_colour(mat, start + 26, BLUE, 0.1)
        last = index == len(starts) - 1
        show(words("1 running", (0, 0, -2.4), 0.65, good), start + 4, None if last else start + 22)
        if last:
            spin(wheel, start, frames)
            continue
        # The cleanup: stop, then away, and only then the next one.
        stop = start + 30
        spin(wheel, start, stop)
        show(words(f"stop {index + 1}", (0, 0, -2.4), 0.65, label), stop, stop + 14)
        key_colour(mat, stop, BLUE, 0.1)
        key_colour(mat, stop + 4, GREY, 0)
        key(holder, stop + 4, (0, 0, 0.1), 1)
        key(holder, stop + 14, (-4.2, 0, 0.1), 1)
        key(holder, stop + 18, (-5.2, 0, 0.1), 0)
