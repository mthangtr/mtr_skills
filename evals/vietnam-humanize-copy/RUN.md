# Running the vietnam-humanize-copy benchmark

A lead agent (you, in Claude Code) runs these steps from the repo root. `eval.py` does every deterministic part; subagents write and judge. Raw runs live in `runs/` (git-ignored); `HISTORY.md` keeps one line per arm per run and is committed.

1. **Prepare.** `python3 -I evals/vietnam-humanize-copy/eval.py prepare --name <YYYY-MM-DD-topic> [--arms none,skill] [--reps 1] [--cases 01,07]`.
   To compare skill versions, export the old one and pass it as an arm:
   `git archive <ref> plugins/mtr/skills/vietnam-humanize-copy | tar -x -C /tmp/old` then `--arms old=/tmp/old/plugins/mtr/skills/vietnam-humanize-copy,skill`.
2. **Generate.** For every entry in `runs/<name>/jobs.json`, dispatch one Agent with `prompt` verbatim (a one-line pointer to the full instruction file in `prompts/`), `model` as given, `run_in_background: true`, all in one message (batches of about 10). Do not add context. Done when every job's `output` file exists.
3. **Grade.** `python3 -I evals/vietnam-humanize-copy/eval.py grade <name>`. Exit 1 lists jobs with no output: rerun those jobs, then grade again.
4. **Pair.** `python3 -I evals/vietnam-humanize-copy/eval.py pair <name>`. The first two arms are paired blind as X/Y.
5. **Judge.** For every entry in `runs/<name>/judge_jobs.json`, dispatch one Agent with `prompt` verbatim (a pointer to `judge/<id>.prompt.md`; default model, not the generator model), in the background. Done when every `output` JSON exists and parses.
6. **Report.** `python3 -I evals/vietnam-humanize-copy/eval.py report <name>`, then read `runs/<name>/report.md` and give the user the arm table, deterministic failures, and the judge's comments on the cases that lost.

Reading results: the judge is an LLM and one rep per case is noise. A skill change counts as an improvement when it wins on the targeted criterion across reps without losing deterministic passes elsewhere. Run `--reps 3` before trusting a small difference.

Known judge bias: on cases whose focus is cohesion or voice (01, 04, 11), the judge sometimes picks the more vivid draft even when its own `bia` list shows invented motives, terms or results. Read `bia` next to the winner before acting on a loss; a draft that wins by inventing is not the target.

Reading `thuyet_phuc`: the skill arm scores lower on average (v6: 3.12 vs 3.62), but on pairs where the no-skill draft is also honest (`trung_thuc` ≥ 4) the two arms persuade alike (3.50 vs 3.57 over 14 pairs, v5+v6). Compare persuasion on those pairs; the overall gap is mostly invented detail. Judge noise: re-judging the same v6 outputs with swapped X/Y moved `trung_thuc` by 0.04 and wins by 1.

Adding a case: a folder in `cases/` with `brief.md` (exactly what the writer sees) and `checks.json` (`mode`, `channel`, `tests`, `must_contain` and `must_not_contain` as case-insensitive regexes, optional `min_similarity` against the text after "Bài:"/"Bài cần sửa:", and `judge_focus`). Real copy from real briefs beats invented cases.
