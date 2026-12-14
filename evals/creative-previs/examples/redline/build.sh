#!/usr/bin/env bash
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
skill=$(cd "$here/../../../../plugins/mtr/skills/creative-previs" && pwd)
mkdir "${1:?Provide a new destination folder}"
cd "$1"
mkdir engine
cp -R "$skill"/{profiles,references,scripts,package*.json} engine/
ln -s "$skill/node_modules" engine/node_modules
curl -fLsS 'https://www.redbull.com/energydrink/v1/resources/storyblok/images/f/287059/528x1348/53e078bcb9/gb_ed_250ml_energy-drink_country_rgb__cold_closed_front_com_full.png/m/686x0' -o can.png
node "$here/edit.mjs"
python3 "$here/prep.py" "$skill/scripts/stage.js" "$here/race.js"
python3 "$here/timing.py"
node engine/scripts/previs.mjs check project.json
node engine/scripts/previs.mjs board project.json board
uv run --with numpy --with scipy "$here/sound.py"
bash "$here/finish.sh"
python3 "$here/review.py"
