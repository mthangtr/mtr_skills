# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A personal Claude Code **plugin marketplace** (`mtr-skills`). There is no app, build step, or test suite — the product is skill content (Markdown) plus small helper scripts that skills tell Claude to run.

- `.claude-plugin/marketplace.json` — lists every plugin (`name`, `source`, `description`). Adding a plugin means adding an entry here **and** creating `plugins/<name>/.claude-plugin/plugin.json`.
- `plugins/<plugin>/skills/<skill>/SKILL.md` — one skill per directory. Frontmatter `name` must match the directory; `description` is the trigger text (phrased "Use when…" / "This skill should be used when…" with concrete user phrasings, sometimes Vietnamese).
- Supporting material sits beside `SKILL.md`: `references/` (long-form knowledge loaded on demand), `scripts/` (runnable helpers), `assets/` / `templates/`. SKILL.md stays short and points into these.

Single plugin: `mtr` (`plugins/mtr/`). Skills cover business (idea validation, offer definition, GTM), marketing (`setting-up-project-marketing`: standard `marketing/` doc set per project), Vietnamese writing (`vietnam-humanize`: rewrite, write, translate or audit Vietnamese marketing copy and documents such as reports, guidelines, technical docs and research text, without AI tells or invented claims, with a claim ledger and vendored MIT scanners), design (presentation slides; `premium-saas-taste`: premium SaaS landing pages and app screens, used together with /impeccable), motion videos (`making-motion-videos`: HTML `seek(t)` pages rendered to video via headless Chromium), decisions (`making-decisions`: a delegated decision framed, sized by stakes and reversibility, analysed with method cards in `references/methods.md`, arithmetic in `scripts/decide.py`, delivered as pick, reasons, assumptions, next step and tripwires), game (GDD doc sets, 2D/3D graphics techniques), and review (`stress-testing`: a lead-run review of any artifact with blind Sonnet finders, a triage script that alone writes the ledger and computes the verdict, two rounds at most with round 2 limited to the delta, and PASS = no verified P0/P1 open).

## Evals

`evals/<skill>/` holds benchmarks for skills whose quality is judged, not compiled. `evals/vietnam-humanize/RUN.md` is the protocol: `eval.py` prepares, generates and judges through headless `claude -p` calls (no tools, skill inlined, no subagents), grades deterministically, pairs blind and reports. `runs/` is git-ignored; `HISTORY.md` keeps the trend and is committed. `evals/making-decisions/` follows the same protocol with a decision-quality judge.

## Versioning

`plugins/mtr/.claude-plugin/plugin.json` carries the plugin version.

## Running the helper scripts

Scripts are standalone CLIs; usage is in each file's header docstring/comment. Examples:

```bash
node plugins/mtr/skills/making-motion-videos/scripts/render.mjs lint <page.html>
```

Python deps (not pinned anywhere): `numpy`; ffmpeg/ffprobe on PATH. Quick sanity check for edited Python: `python3 -m py_compile <file>`. Node scripts: `node --check <file>`.
