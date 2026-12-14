#!/usr/bin/env bash
# Run after installing the creative-previs dependencies. macOS with Linh, uv, FFmpeg and Chrome.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
skill=$(cd "$here/../../../../plugins/mtr/skills/creative-previs" && pwd)
mkdir "${1:?Pass a fresh output directory}"
cd "$1"
mkdir engine
cp -R "$skill"/{profiles,references,scripts,package*.json} engine/
ln -s "$skill/node_modules" engine/node_modules
(cd "$here"; python3 prepare.py "$skill/scripts/stage.js" "$OLDPWD/engine/scripts/stage.js")
node "$here/story.mjs"
node engine/scripts/previs.mjs check project.json
node engine/scripts/previs.mjs board project.json board
node engine/scripts/previs.mjs render project.json cut
node engine/scripts/previs.mjs verify cut
uv run --with numpy "$here/mix.py"
ffmpeg -v error -i cut/animatic.mp4 -i mix.wav -c:v copy -c:a aac -b:a 160k -movflags +faststart Kieu-cuoi.mp4
python3 "$here/review.py"
