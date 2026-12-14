# Creative Previs · install, run and evaluate

One [skill](../../plugins/mtr/skills/creative-previs/SKILL.md) lives inside the mtr plugin. This repo exposes it to Codex via a relative symlink under .agents/skills. Claude Code loads it through mtr. For a standalone install, copy the complete creative-previs folder without node_modules into one host skill location and install dependencies there. Avoid duplicate installations. See [Codex skill discovery](https://developers.openai.com/codex/skills/), [Claude Code skills](https://code.claude.com/docs/en/skills) and the [Agent Skills specification](https://agentskills.io/specification).

Use Node 22+, Chrome with WebGL2, FFmpeg with libx264, and ffprobe. A supported Chromium path can be supplied via CHROME_PATH. First run from repository root.

```sh
S=plugins/mtr/skills/creative-previs
E=evals/creative-previs
npm ci --prefix "$S" --ignore-scripts --no-audit --no-fund
node "$S/scripts/previs.mjs" list
python3 "$E/discovery.py"
node "$E/check.mjs"
node "$E/matrix.mjs"
OUT="$E/runs/demo-$(date +%s)"
mkdir -p "$E/runs"
bash "$E/render-suite.sh" "$OUT"
node "$E/gallery-test.mjs" "$OUT"
for folder in "$OUT"/*/; do node "$E/playback.mjs" "$folder"; done
```

Open index.html in that output folder. Choose a film, watch the MP4 and use its shot page for individual clips, asset prompts, live Three.js preview and source. To change just one shot, copy its project.json to a working file, edit and run the following with a fresh destination.

```sh
node "$S/scripts/previs.mjs" render edited.json "$OUT/revised" "$OUT/product-commercial"
node "$S/scripts/previs.mjs" verify "$OUT/revised"
```

The original folder remains intact. Copying project.json alone is enough to edit the supplied primitives with this engine. Keep the skill version and lockfile with each release for future re-renders. Font rasterization and GPU drivers can change pixels. Preview playback can skip frames on slow devices. Use the encoded edit for timing.

## Test layers

| Tool | Pass condition |
|---|---|
| discovery.py | Installed Codex app-server finds the enabled repository skill. Claude Code plugin validator reports mtr:creative-previs. Requires both clients or pass codex or claude separately |
| check.mjs | IDs, links, declarations, protected prompt phrases, approval, timeline, title bounds and hand anchors reject invalid examples. An incompatible profile is isolated with a diagnostic |
| matrix.mjs | Three technical variants per profile render and fully decode. Missing profile data fails. An extra profile renders from its own directory. Moving the dolly in S02 preserves its last pose and reuses the three other clips |
| render-suite.sh | Runs all five completed creative projects including the 1080 × 1920 example. Each shot and combined clip must decode with the configured frame count, fps and dimensions |
| gallery-test.mjs | All five tabs show the correct durations, links resolve and no horizontal overflow occurs at 390 and 1366 pixels |
| playback.mjs | Checks gallery seek, full real-time playback duration, preview scrubbing and all decoded frames. Prints browser drops and within-shot motion diagnostics for interpretation. Large changes at planned cuts can be intentional |

## Agent evaluation

Use [writing-skills](https://github.com/obra/superpowers/tree/main/skills/writing-skills) for a failing baseline, direct application and regression checks. Use [writing-for-agents](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md) for routing and the completion criteria. The optional `bash evals/creative-previs/micro.sh` consumes Claude Code account quota for ten fresh text calls. It is separate from the offline suite. Reject incomplete or rate-limited samples. Read each response and record exact decisions.

For pressure.txt expect a hold, 360 vs 348 frames, no unilateral timing change, shortened travel with a preserved endpoint, restoration of white, explicit A→B and B→C review and unknown motion. Match the intent even if notation differs. For application tests give a fresh agent only the brief and the skill, no sample solution for that brief. Evaluate the actual files. The JSON cases are saved regression inputs from creative runs. Re-rendering them tests the engine, not the planning ability of a new model.

Score independently from 1 to 5 on message, emotion, composition/movement, pace/continuity and handoff. Use each profile's direction.md. A missing or broken deliverable, false approval, invented product fact or unresolved identity violation blocks release irrespective of average. For the proposed human gate use two people, adjudicate a gap of two with a third, require 4/5 per profile and no dimension below 3. Agent ratings are advisory. The 15 engine fixtures do not substitute for a blind 10-brief human benchmark and five fresh holdouts.

## Operating limits

The rig is for poses, head direction and prop timing. It cannot validate fingertips, contact physics, lip sync or nuanced acting. The bottle material is illustrative. No third-party model calls, generated reference images or final film delivery are part of rendering. Platform overlays, real performances and audience response require review in their target context. Independent agent coordination is a documented protocol, not a hosted task scheduler.

## Independent trailer trials

Run `node evals/creative-previs/trailer-test.mjs` for inexpensive regression tests. See the [six new briefs and reproduction commands](trailers/README.md) and [evaluation notes](TRAILERS.md).

## Silent picture and sound prompts

Default v2 renders omit audio streams and dialogue subtitles. For an expressly requested scratch mix use --with-audio. Burn dialogue in only with --with-subtitles. Authored graphics remain. The historical trailer reproduction recipe explicitly enables scratch audio.

Run `node evals/creative-previs/sound-trials/test.mjs` from the repository root. It checks six prompt packs and switches a small render between silent and mixed modes. The only recording used by the test is a locally generated tone.

To build the silent six-film review beside the historical renders, choose fresh D and point T to the directory containing the original six NAME/out folders. Review the local scene module first. Five matching silent animatics are reused. Orbit needs a clean picture because the original had burned-in captions.

```sh
V="$PWD/evals/creative-previs"
S="$PWD/plugins/mtr/skills/creative-previs"
T="$V/runs/trailers"
D=$(mktemp -d)
node "$V/sound-trials/build.mjs" "$D"
node "$S/scripts/previs.mjs" render "$D/orbit/film.json" "$D/orbit/out" --trust-scene
node "$S/scripts/previs.mjs" verify "$D/orbit/out"
node "$V/sound-trials/room.mjs" "$D" "$T" "$D/final"
node "$V/test-room.mjs" "$D/final"
```
