# Footer film

Source for the animated footer ("Code. Coffee. Chaos. Repeat."). Every frame is drawn in code on a canvas and encoded to MP4, so nothing here ships to the browser except the finished files in `public/video`.

| File | What it holds |
| --- | --- |
| `story.mjs` | Beats, body keyframes, walk planner, hand targets, mug state, camera |
| `rig.mjs` | Skeleton, IK, limbs, hands, clothing |
| `head.mjs` | Profile and front drawings of the head, expressions |
| `scene.mjs` | Room, props, dog, coffee, lighting, layer order |
| `screens.mjs` | Code editor and browser preview on the two monitors |
| `draw.mjs` | Inking, cel shading and keyframe helpers |
| `check.mjs` | Continuity test over the whole loop |
| `skyline.png` | Painted backdrop, carried over from the first version |

Needs Node 20+ and FFmpeg on PATH.

    npm ci
    node check.mjs                        # foot slides, pops, detached hands
    node render.mjs wide still 35.2       # one frame into ./stills
    node render.mjs wide strip 32 34 0.1  # contact sheet of a time range
    npm run wide                          # 1920 x 480, screens above 680px
    npm run compact                       # 1080 x 600, phones

To change the timing, edit `BEAT` in `story.mjs` and the keyframes around it, then run the check before rendering.
