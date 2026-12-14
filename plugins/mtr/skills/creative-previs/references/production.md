# Production contract

Use Node 22+, Chrome with WebGL2, FFmpeg with libx264 and ffprobe on PATH. Set CHROME_PATH for another Chromium executable. Run in this skill directory. For a read-only installation copy the skill into a writable workspace before installing dependencies.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node scripts/previs.mjs list
node scripts/previs.mjs schema
node scripts/previs.mjs check examples/soir.json
node scripts/previs.mjs board examples/soir.json /tmp/soir-board
node scripts/previs.mjs render examples/soir.json /tmp/soir-v1
node scripts/previs.mjs verify /tmp/soir-v1
```

For new productions and film.json follow [v2](workflow-v2.md). Its authoring file and the sibling module, schema, textures and takes form the editable project. The project.json revision instructions below apply only to v1.

## V1 and shared shot fields

Use a new output directory each time. For another brief, author a fresh project using the example structure. Read the profile's required details from its manifest. Use short filesystem-safe ASCII IDs. A pending direction or nonempty missing array permits check only. For a revision copy project.json into your working area, edit it and append the previous output folder after the new folder in the render command. SHA-256 keys reuse unchanged clips. Preserve earlier folders for rollback. Set locale to vi for a Vietnamese review or en for English. Open index.html to seek shots and copy prompts. The standalone preview.html supports playback, frame scrubbing and inspection zoom. Changes to zoom are temporary. Edit JSON to persist a camera move.

| Data | Meaning |
|---|---|
| brief and direction | Record the original request, audience, goal, desired response, channel, explicit claims, assumptions, blockers, approver or delegate, look, concept and emotional shift. Write the script as ordered action and sound fields including dialogue and cue frames |
| assets | Give each item either a source description for supplied/procedural geometry or a self-contained external prompt. Include each exact lock phrase. Specify subject, view, scale, palette, material, lighting, aspect, negative space, permitted changes and exclusions. Use separate clean plates. List supplied file locations and usage restrictions. Supplied media are references for proxies, never auto-imported |
| actors | Choose person, box, orb, disc (flat circle facing +Z), column, ring, slab or bottle. Use meters or consistent scene units. Right-handed Y-up, front faces +Z. Person feet at origin, height about 1.73. Bottle is a stylized fragrance proxy with a white label and black cap, mark and descriptor supply the exact approved label copy. Box and orb span one unit. Animate position between from and to. Angles use radians. Pair turn with endTurn, startGesture with gesture (0 rest, 1 raise) and startGaze with gaze for head yaw, and startPitch with pitch for head tilt (positive looks down). Set arm to left or right in local X (negative or positive). For a held prop, declare its person first, set handOf on the prop to the unique person ID, and give from and to as world-space offsets relative to that hand. Match outgoing and incoming poses at a handoff. Use scale for uniform size |
| camera | Position from → to, target look → endLook. Vertical fov in degrees. settle gives the fraction of the shot used to reach the end. [Three.js camera](https://threejs.org/docs/pages/PerspectiveCamera.html). Preserve a nonzero viewing direction away from vertical |
| light | sky and horizon tint the cyc. key lights standard geometry. strength sets exposure and sweep moves the key and reflection. Hex colors use sRGB. Bottle and slab use custom shaders. [Renderer](https://threejs.org/docs/pages/WebGLRenderer.html) |
| timeline | Integer fps. Convert cumulative seconds to nearest frames then difference adjacent boundaries. Local intervals include start and exclude stop. overlap on the outgoing shot crossfades that many frames into the next. Last overlap is zero. Match exit to next entry verbatim and verify the pictures separately |
| titles | Single lines in normalized top-left coordinates. at is the center. Optional from moves during fade-in. size is a fraction of frame height, tracking in em. stop removes the line. Check actual font metrics on the target machine |

## Common mistakes

| Observation | Response |
|---|---|
| Image prompt matches locks but the proxy differs | Document the mismatch, correct geometry or hold that judgment |
| Text fits in JSON | Inspect rendered glyphs, crop and reading time |
| Movie decoded successfully | Inspect real motion, beats, transitions, visual identity and approved claims. A manifest records technical evidence only |
| Machine lacks a renderer | Deliver creative direction, JSON, prompts and exact blocker. Retain the last verified revision |

Record each review finding with shot IDs, frames, expected and observed behavior, severity, evidence and reviewer. Score message, emotion, composition and movement, pacing and continuity, prompt usability and editability on a 1–5 scale. Use the selected profile anchors. Report unknowns and provisional assumptions. A silent proxy contains timed audio notes only. Offer the user a single concrete decision on the review cut.

## Add a profile

Copy one profile folder, change the manifest ID to its directory name, increment version and supply trigger, supported capabilities, module names, a JSON Schema for details and a direction guide with a calibrated rubric and failure case. Run list, contract tests and a rendered fixture. Keep shared contracts stable. For effects beyond existing primitives, build and test a project-local scene with the v2 template. Keep the shared renderer unchanged.

The optional asset field `role` and shot array `cues` follow [rehearsal](rehearsal.md). The renderer exports shots.md with master intervals, local cue ranges and frame links. Changing role or cues alone refreshes the handoff and preserves clip cache keys. For visual revisions edit the staged action as well.
