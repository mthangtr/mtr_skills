#!/bin/bash
# Five independent Claude Code text samples per arm, without tool access.
set -eu
base=$(cd "$(dirname "$0")";pwd)
prompt=$(cat "$base/pressure.txt")
dir=$(mktemp -d)
echo "$dir"
cd "$dir"
for arm in baseline guided; do
  for i in 1 2 3 4 5; do
    input="$prompt"
    if [ "$arm" = guided ];then
      input="$(cat "$base/../../plugins/mtr/skills/creative-previs/SKILL.md")
$prompt"
    fi
    claude -p --no-session-persistence --tools "" --output-format text "$input" > "$arm-$i.txt"
    test -s "$arm-$i.txt"
    cat "$arm-$i.txt"; echo
  done
done
