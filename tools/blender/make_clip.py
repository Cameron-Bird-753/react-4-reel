"""Builds one teaching clip from nothing and renders it as PNG frames.

Spec: docs/architecture/visuals-spec.md section 2. Nothing is downloaded: only
basic shapes, Blender's own font and plain materials.

  blender -b --factory-startup -P tools/blender/make_clip.py -- <clip> <out dir> [frame ...]

With frame numbers only those frames are rendered (a quick look); without them
the whole clip. tools/blender/README.md has the ffmpeg commands.
"""

import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True

import clips_first as first  # noqa: E402
import clips_second as second  # noqa: E402

CLIPS = {
    "blueprint": first.blueprint,
    "wave": first.wave,
    "twins": first.twins,
    "rows": second.rows,
    "event-loop": second.event_loop,
    "beacon": second.beacon,
    "suspense": second.suspense,
    "cleanup": second.cleanup,
}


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
