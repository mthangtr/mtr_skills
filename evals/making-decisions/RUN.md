# Running the making-decisions benchmark

Run from the repo root. `eval.py` works like `evals/vietnam-humanize/eval.py`: every model call is a headless `claude -p` with no tools, no MCP servers, no settings and a one-line system prompt; the skill arm gets SKILL.md and `references/*.md` inlined. Raw runs live in `runs/` (git-ignored); `HISTORY.md` keeps one line per arm per run and is committed.

1. `python3 -I evals/making-decisions/eval.py prepare --name <YYYY-MM-DD-topic> [--arms none,skill] [--reps 1] [--cases 01,07] [--model sonnet]`. To compare versions, export the old skill with `git archive <ref> plugins/mtr/skills/making-decisions | tar -x -C /tmp/old` and pass `--arms old=/tmp/old/plugins/mtr/skills/making-decisions,skill`.
2. `gen <name> [--workers 4]`, then `grade <name>`, `pair <name>`, `judge <name>`, `report <name>`. `gen` and `judge` skip jobs that already have output, so a run stopped by a usage limit resumes by running the same command again.
3. Read `runs/<name>/report.md`: the arm table, deterministic failures, the numbers each output added (computed or invented; check by eye), and the judge's comments, especially its `invented` lists.

## What is measured

Eleven cases, one per question type: a small reversible choice (01), causes with counts (02), a diagnosis with overlapping causes (03), a personal one-way door (04), a market entry with no data (05), FMEA with given scores (06), a tiny-sample ad test (07), interview coding (08), a user who asks for brevity (09), a weighted choice with a hard constraint (10), and a questionable capacity assumption (11).

- **Deterministic** (`checks.json`): `must_contain` and `must_not_contain` regexes on the lowercased reply, `lead` (the pick appears within the first N characters), `max_words`.
- **Blind judge**: five criteria 1-5 (decision, method_fit, evidence, actionability, proportion), an `invented` list per reply, and a winner.

Fidelity: the skill arm cannot run `scripts/decide.py` and does the arithmetic by hand, so the benchmark measures the skill's content, not its tool use.

## Reading results

One rep per case is noise; run `--reps 2` before shipping. The judge counts a labelled assumption as honest, so read the `invented` list before trusting `evidence`. The leak check flags "nên làm gì trước" in case 03: it is a trigger phrase in the description, not a lifted example, and is expected.

Known limits at plugin 2.4.0, accepted for production: case 07 now and then states a norm about margins as a hedged assumption and then contradicts it; standard replies run about 10% longer than without the skill, which the judge scores as proportionate. New cases from real decisions are the next test.

Adding a case: a folder in `cases/` with `brief.md` (exactly what the model sees) and `checks.json` (`type`, optional `lead` and `max_words`, `must_contain`, `must_not_contain`, `judge_focus`). Examples in the skill must not reuse a case's domain or numbers.
