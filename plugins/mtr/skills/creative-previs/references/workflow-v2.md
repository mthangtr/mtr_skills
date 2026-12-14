# Editable productions

Resolve the project directory to an absolute path before changing directories, especially with symlinked skills. Run the CLI from the installed skill root or by absolute path. Resolve any local generator outputs relative to the project script to avoid writing film.json into the installed skill. Store every project outside the skill. Read only the relevant sections below. Consult the selected profile for artistic criteria. No engine copies, replacement source strings or hand-built review pages.

## First build

1. Run `node scripts/previs.mjs init PROFILE NEW_DIR`. Edit NEW_DIR/film.json. The outer version is 2. Inside it, project is the v1 object documented in production.md. Replace all placeholders, including the sample shot and direction. Use stable ASCII IDs, and clear missing only after resolving blockers. See `schema v2` for authoring fields and `schema` for project fields.
2. Decide which capability is missing. Prefer the default stage for basic forms. Use framing, pose endpoints, handOf, dialogue, audio tracks and overlays before extending it. Use the local scene recipe below only when geometry or action warrants it.
3. Run `check FILE` to catch invalid fields, event cycles, slots and timing. Inspect `compile FILE` for resolved shot starts, events, active speech and track ranges. Compiled project.json is derived data. Keep film.json as the editable source.
4. Run `board FILE FRESH_DIR`. Check the riskiest cut, contact and title first. A custom board repeats each midpoint after a jump. If it differs, reset every object and seed from absolute time. By default boards estimate mouth motion. Add `--with-audio` to board a voiced v2 project with the same measured envelope as render. This also writes mix.wav. The interactive preview stays silent.
5. Run `render FILE FRESH_DIR [PRIOR_DIR]`, then `verify FRESH_DIR`. Always include the prior directory for revisions when available. Verify the delivered master.mp4 and its audio, including the last frame. Play at speed and test seeking. Open index.html for shot jumps, named markers, dialogue, boards and frame stepping. Clip files and preview.html are silent. Ship the whole output directory for offline review, plus the skill version for rebuilding. A manifest alone does not establish storytelling quality.

## Time, camera and edits

Define events as an object keyed by name. Each value uses exactly one anchor. Examples are {"shot":"A","frame":22}, {"after":"click","frame":-4} and {"beat":2.5}. Frame defaults to zero. Use event names in markers, lines, overlays and audio. Put human intent in cut, never a machine instruction. Use views for shot-specific scene mode IDs. Changing one event must move all of its bindings. Avoid frame constants in separate scripts.

Tempo belongs only to the edit. Use one beat track across the full tempo map. Never put bpm or tempo inside an audio entry. The schema rejects extra fields. For a tempo change use this shape, substituting your own IDs and counts.

```json
{"bpm":100,"beats":{"intro":5,"run":7},"tempo":{"run":140},"events":{"pulse":{"shot":"intro"}},"audio":[{"type":"beat","at":"pulse"}]}
```

With bpm and beats, map every shot ID to its beat count, omit shot.frames, set overlap to zero and supply the locked project.total. tempo optionally changes BPM at a shot ID. Boundaries round cumulatively, even at fractional tempos. Recheck event slots after retiming. For transitions use explicit frames and overlap instead. Stay within the locked duration. Report conflicts before changing the user's timing.

For relative camera endpoints set framing by shot ID. A rule has preset, target and optional offset, endOffset, height, fov, settle. Presets include portrait, medium, wide, hero, macro, chase, side, aerial, follow and shoulder. For shoulder supply over as the other actor ID. Keep the same camera bank on both sides. Offsets are world coordinates relative to the subject or shoulder. Hand-parented targets need explicit camera coordinates. Frame-dependent track movement can use follow in a scene module.

## Dialogue, voice and sound

Lines are independent from subtitles, titles and editorial cues. For example:

```json
{
  "events":{"question":{"shot":"A","frame":12},"reply":{"after":"question","frame":40}},
  "lines":[
    {"at":"question","speaker":"lead","text":"Đi chưa?","frames":32},
    {"at":"reply","speaker":"caller","offscreen":true,"text":"Chờ nhé.","frames":34}
  ],
  "voices":{"lead":{"name":"Linh","pitch":0.94,"rate":175},"caller":{"name":"Linh","pitch":1.05}},
  "subtitles":false,
  "markers":{"reply":"Offscreen response"}
}
```

A caller heard but never seen needs no visible actor. The on-camera speaker must be present. Use an offscreen line for an off-camera continuation. Keep lines in range. To move the first line by 12 frames change its event, re-evaluate dependent events and test the gap to any independently anchored reply. Keep visible listener business separate. The mouth follows speech energy, not phonemes.

For audio-heavy edits run `node scripts/previs.mjs mix FILE FRESH_DIR` before rendering. This writes mix.wav and timeline.json with measured speech timing without running the scene. Use it to catch missing voices, oversized takes or mistimed impacts cheaply.

Prefer a supplied local WAV take on a line. A named macOS voice uses say. Check local voices first. If neither is available, explicitly agree on a silent timing pass or keep the take as a blocker for voiced delivery. Never claim a recorded performance from a scratch voice. For a subtitle-only pass author titles and note the unvoiced script in sound. Oversized takes fail. Synthetic speech may speed up by at most 28 percent. Read the measured samples in timeline.json and listen at normal speed.

Set audio to a list of tracks with at, type, optional end event, gain, offset in frames, pan, seconds or hz. Types include drone, riser, file (requires file), note, click, air, room, rush, kick, engine and beat. Beat needs bpm. Drone is sustained, riser sweeps from hz to four times hz. Set an end event or seconds to bound them. Notes decay even with a long duration. Room, drone and riser default to the remaining slot. Seconds caps playback even with a later end event. Engine hz sets its base pitch. Check overlapping tracks for buildup. Keep files next to film.json. Use overlays with at, type and optional frames. Choose vignette, flash, caption or title. The last two need text, split a title into left and right with a vertical bar. No frames means hold until the end.

## Local modules

Run `node scripts/previs.mjs module PROJECT_DIR` to write a starter. Register scene with {"id":"custom","api":1,"module":"scene.mjs","params":{}}. Optionally add requires with event names, schema with a local *.schema.json for params, and textures mapping names to local JPG, PNG or WebP files. Textures arrive as base64 RGBA data at 384 × 960 for the can helper. Inspect code before adding --trust-scene to board or render. Use only locally authored or reviewed code. Never execute downloaded skill scripts or import arbitrary dependencies.

A self-contained module exports createScene(context) returning sample and dispose. Use the supplied Three.js instance T, renderer, width, height, fps, events, params, textures, asset(id), ease, mix, lerp and mesh. See scripts/modules/rigs.js for kit.portrait with gaze, gesture and contact, motors.car, motors.can, follow and aim. Set camera and all object state from sample({shot, local, frame, view, zoom, speech}). The two frame arguments are local and master time. Use speech(actorId) for a normalized mouth opening. Sample the same frame before and after jumping across cuts to test determinism. No wall clock, incremental positions or unseeded randomness. For a new behavior keep its implementation local until a second distinct use establishes what is reusable.

Use `const pose = kit.standing(parent, asset(id))` for a planted full-body proxy. Call `pose({o, q, talk: speech(id)})` each sample with the current shot actor and normalized progress. It reads scale, turn, gaze, pitch, gesture and arm from the actor. Call `pose({})` to hide. Provide explicit yaw or pitch to override. A positive reach switches to the negative-X arm with a world-space contact point. Check the transition and keep contact within reach. Walking needs separate leg animation. The close-up kit.portrait helper keeps its manual pitch, yaw and reach controls.

## Revision checks

Verify shot pairs at each changed boundary, compare cached and clean builds, and compare start, stop and speaker with the waveform. Inspect late title holds, cropped faces, missing assets, overlaps, audio drift and unsupported assumptions. Log the observed frame, one changed variable and evidence after the fix. Preserve prior outputs. Ask for one decision that affects the cut.
