#!/bin/bash
# From repo root. Pass a fresh destination and optionally a prior SOIR folder.
set -eu
out=${1:?Supply an empty destination path}
s=plugins/mtr/skills/creative-previs
e=evals/creative-previs
mkdir "$out"
for id in product-commercial narrative-film brand-film ugc motion-graphics;do
  project=$e/cases/$id.json
  prior=""
  if [ "$id" = product-commercial ];then
    project=$s/examples/soir.json
    prior=${2:-}
  fi
  node "$s/scripts/previs.mjs" render "$project" "$out/$id" "$prior"
  node "$s/scripts/previs.mjs" verify "$out/$id"
done
node evals/creative-previs/gallery.mjs "$out"
