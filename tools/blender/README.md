# Blender clips

`make_clip.py` builds the three clips of the Visuals pages from nothing (spec: `docs/architecture/visuals-spec.md` section 2).
Made with Blender 5.3 and ffmpeg 9.1. Neither is needed to build, test or run the app.

```
blender -b --factory-startup -P tools/blender/make_clip.py -- blueprint <frames folder>
ffmpeg -framerate 30 -i <frames folder>/blueprint-%04d.png -c:v libvpx-vp9 -crf 34 -b:v 0 -pix_fmt yuv420p -an frontend/src/visuals/clips/blueprint.webm
```

The same for `wave` and `twins`. The poster is one frame, as PNG with a palette:
`ffmpeg -i <frame>.png -vf "split[a][b];[a]palettegen=128[p];[b][p]paletteuse" frontend/src/visuals/clips/<clip>.png`
(frames used: blueprint 190, wave 250, twins 100).

To look at single frames first, add their numbers: `... -- wave <folder> 65 170 250`.
