# Running the vietnam-humanize benchmark

Run from the repo root. `eval.py` does everything: each model call is a headless `claude -p` with no tools, no MCP servers, no user or project settings and a one-line system prompt; the skill arm gets SKILL.md and `references/*.md` inlined into its system prompt. A call costs its prompt plus answer (about 14k tokens for a skill generation, 6k for a judge verdict), where a subagent loads about 45-55k before it starts, and the identical skill prompt is cached across calls. No subagents are spawned. Raw runs live in `runs/` (git-ignored); `HISTORY.md` keeps one line per arm per run and is committed; `runs/<name>/usage.jsonl` logs the tokens of every call.

1. **Prepare.** `python3 -I evals/vietnam-humanize/eval.py prepare --name <YYYY-MM-DD-topic> [--arms none,skill] [--reps 1] [--cases 01,07] [--model sonnet]`.
   To compare skill versions, export the old one and pass it as an arm:
   `git archive <ref> plugins/mtr/skills/vietnam-humanize | tar -x -C /tmp/old` then `--arms old=/tmp/old/plugins/mtr/skills/vietnam-humanize,skill`.
2. **Generate.** `python3 -I evals/vietnam-humanize/eval.py gen <name> [--workers 4]`. It runs only jobs with no output yet, so a run stopped by a usage limit resumes by running the same command again.
3. **Grade.** `python3 -I evals/vietnam-humanize/eval.py grade <name>`. Exit 1 lists jobs with no output: run `gen` again, then grade.
4. **Pair.** `python3 -I evals/vietnam-humanize/eval.py pair <name> [--seed N]`. The first two arms are paired blind as X/Y.
5. **Judge.** `python3 -I evals/vietnam-humanize/eval.py judge <name> [--workers 4]`, with the run's model. Resumable the same way.
6. **Report.** `python3 -I evals/vietnam-humanize/eval.py report <name>`, then read `runs/<name>/report.md` and give the user the arm table, deterministic failures, cost line, and the judge's comments on the cases that lost.

Fidelity: the skill arm sees every reference at once and cannot run `scan.py` or `check_facts.py` (it is told to do those checks by reading). In real use the agent loads references on demand and runs the scripts, so the benchmark measures the skill's content, not its tool use. `grade` still runs `scan.py` on every output.

Leak check: `prepare` warns when the skill shares a 4-word run with a case brief. An example lifted from a case teaches the benchmark's answer and inflates its score, so rewrite the example with a new product, place and numbers, never the case. Stock clichés the skill names as patterns ("bỏ lỡ cơ hội", "tiến hành thực hiện", "số lượng có hạn") show up too and are expected. Until v10 the skill's examples reused cases 01-05, 14 and 16; v11 is the first run without that, so compare later runs with v11, not earlier ones.

Known limits at 2.3.2, accepted for production: case 19 (literature review) wins about 3 in 4, sometimes turning the topic sentence into an uncited claim; case 15 (SOP) now and then adds a word that hardens a rule ("mới được nhận"). New cases from real briefs are the next test.

Cost levers, cheapest first: `--cases` for the cases a change targets, `--reps 1` while iterating, a full `--reps 2` run before shipping, `--workers` 2-4 (more only spends the limit faster).

Reading results: the judge is an LLM and one rep per case is noise. A skill change counts as an improvement when it wins on the targeted criterion across reps without losing deterministic passes elsewhere. Run `--reps 3` before trusting a small difference.

Known judge bias: on cases whose focus is cohesion or voice (01, 04, 11), the judge sometimes picks the more vivid draft even when its own `bia` list shows invented motives, terms or results. Read `bia` next to the winner before acting on a loss; a draft that wins by inventing is not the target.

Reading `thuyet_phuc`: through v6 the skill arm persuaded less on average (3.12 vs 3.62), almost all of it on pairs where the no-skill draft invented detail; on honest pairs the arms were level. Since v7 the copy reference lists what sells when the brief holds no proof (the offer's arithmetic, the maker, plain honesty, the brand's warmth), and v10 copy cases score level (3.50 vs 3.50). Judge noise: re-judging the same v6 outputs with swapped X/Y moved `trung_thuc` by 0.04 and wins by 1; single document cases (13, 15) flip between runs, so read them across runs.

Adding a case: a folder in `cases/` with `brief.md` (exactly what the writer sees) and `checks.json` (`mode`, `kind` (`copy` by default, or `doc`), `channel`, `tests`, `must_contain` and `must_not_contain` as case-insensitive regexes, optional `min_similarity` against the text after "Bài:"/"Bài cần sửa:", and `judge_focus`). Real copy from real briefs beats invented cases.

Judge rubric: Part A is the 10-point language rubric (chính tả 2,5, ngữ pháp 3, dùng từ 2,5, mạch lạc 2) used for the Ngữ văn exam. Part B scores fit to reader, effect and truth 1-5; for documents, effect means the reader gets the conclusion and the task, with every point backed by reasons and evidence from the brief (the kết cấu and lập luận criteria of the HCMUE rubric for argumentative writing).
