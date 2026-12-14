# Six fresh trailer trials

Each brief was delegated to a context-isolated agent using the repository skill, without access to the previous example productions in its instructions. Creative direction was delegated. The parent provided the duration, genre, delivery language, working directory and rendering budget. A separate session finished the interrupted disaster trailer from the first worker's board. These are development trials with feedback, not a blind leaderboard. All productions use local Three.js scenes.

| Folder | Brief and constraint | What to inspect |
|---|---|---|
| orbit | Vietnamese space mystery, 48 s | Two cockpit shots replace repetitive exterior coverage. Does the time paradox read before the fleet reveal? |
| horror | Psychological horror, 45 s | One recurring corridor, no dialogue. Check the silhouette, warning placement and final knock. |
| flood | Disaster spectacle, 54 s | Red helicopter and child in yellow. Check the change of course, the raised hand and the interruption of engine sound. |
| memory | Daylight science fiction, no spacecraft, 60 s | Gravity changes when someone drops a weight. Check the mother's choice and the quiet passage at 44–50 s. |
| depth | Underwater ecological suspense, no dialogue, 45 s | The cable releases before the graphic reveal. The probe is small in the widest view. |
| lantern | Vietnamese folk mystery, 90 s | Final holdout. Two standing figures at a lantern festival. One gesture changes meaning. The worker was explicitly asked to use kit.standing and the mix command. |

## Reproduce from the repository root

Follow [setup](../RUN.md). The voiced cases use the macOS Linh scratch voice. Check availability before rendering. For other systems supply recorded takes. Read the local scene modules before using the trust flag. Run only in a new temporary copy. The audio generator writes score.wav there.

```sh
set -e
V="$PWD/evals/creative-previs"
CLI="$PWD/plugins/mtr/skills/creative-previs/scripts/previs.mjs"
D=$(mktemp -d)
cp -R "$V/trailers/." "$D/"
(cd "$D/horror" && node score.mjs)
for name in orbit horror flood memory depth lantern
do
  P="$D/$name"
  node "$CLI" check "$P/film.json"
  node "$CLI" mix "$P/film.json" "$P/mix"
  node "$CLI" board "$P/film.json" "$P/board" --trust-scene --with-audio
  node "$CLI" render "$P/film.json" "$P/out" --trust-scene --with-audio
  node "$CLI" verify "$P/out"
  node "$V/verify-review.mjs" "$P/out"
done
node "$V/trailer-room.mjs" "$D"
node "$V/test-room.mjs" "$D"
echo "$D/index.html"
```

The room checks unique masters, the inclusive 45–90 second range, audible streams and seek counts. Each board row contains the first, middle and final frame of a cut interval decoded from the master. Inspect alongside playback. Muted browser tests cannot grade music, timing of a scare or emotional impact. See [trial notes](../TRAILERS.md).
