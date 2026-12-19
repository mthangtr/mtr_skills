<div align="center">

<img src=".github/assets/banner.jpg" alt="A risograph cabinet with eleven drawers, one per skill, stamped with the mtr seal" width="100%">

# <img src=".github/assets/logo.png" alt="" width="44" align="top"> mtr-skills

**A Claude Code plugin marketplace with skills for business, marketing, design, motion video, games and review.**

![Plugin version](https://img.shields.io/badge/mtr-v2.6.0-1f2937?style=flat-square)
![Skills](https://img.shields.io/badge/skills-13-1f2937?style=flat-square)
![Claude Code](https://img.shields.io/badge/Claude_Code-plugin-d97757?style=flat-square)

[Install](#install) • [Skills](#skills) • [How a skill is built](#how-a-skill-is-built) • [Evals](#evals) • [Repository layout](#repository-layout)

</div>

Each skill is a short `SKILL.md` that Claude loads when your request matches it, plus references and scripts it reads or runs only when needed. You don't call anything by hand: ask for what you want ("validate this startup idea", "làm slide cho buổi chia sẻ", "this landing page looks generic") and the matching skill takes over.

> [!NOTE]
> This is a personal collection, written for my own work. Several skills understand Vietnamese requests, and `vietnam-humanize` is built for Vietnamese text.

## Install

In Claude Code:

```text
/plugin marketplace add mthangtr/mtr_skills
/plugin install mtr@mtr-skills
```

Or from a terminal:

```bash
claude plugin marketplace add mthangtr/mtr_skills
claude plugin install mtr@mtr-skills
```

Skills trigger on their own. To call one directly, use its namespaced name, for example `/mtr:how-to-gtm`.

## Skills

### Business

| Skill | Use it to |
|---|---|
| `business-brainstorming` | Validate a startup idea, or find one, through a 6-block framework: pain, market size (TAM/SAM/SOM), ICP, moat, unit economics. |
| `defining-business` | Turn a service ("we do X") into an offer: what result you sell, and to whom. |
| `how-to-gtm` | Plan how the current project reaches its first users, picks channels, positions and prices itself, and launches. |

### Marketing and writing

| Skill | Use it to |
|---|---|
| `setting-up-project-marketing` | Create, audit or refresh a standard `marketing/` doc set for any project, shop, agency or SaaS. |
| `vietnam-humanize` | Write, rewrite, translate or review Vietnamese copy and documents so they don't read as AI-written or translated, and don't invent claims. Keeps a claim ledger and ships scanners for AI tells and changed facts. |

### Design and video

| Skill | Use it to |
|---|---|
| `designing-presentation-slides` | Outline, write or review decks and slidedocs where every title states a point. |
| `premium-saas-taste` | Design SaaS landing pages and app screens that look studio-made, not generic. Works alongside `/impeccable`. |
| [`creative-previs`](plugins/mtr/skills/creative-previs/SKILL.md) | Direct narrative and brand films, product spots, UGC or motion graphics. Render silent Three.js previews and export timed scripts, sound direction and generation prompts. [Setup and evaluations](evals/creative-previs/RUN.md). |
| `making-motion-videos` | Build launch films, teasers and explainers as HTML `seek(t)` pages, render them frame by frame in headless Chromium, and QA the result. |

### Games

| Skill | Use it to |
|---|---|
| `game-design` | Turn a game idea into a GDD doc set that coding agents can build from. |
| `game-graphics` | Choose, implement, debug or optimize 2D and 3D rendering: pixel art, lighting, shaders, PBR, post-processing, VFX. |

### Decisions

| Skill | Use it to |
|---|---|
| `making-decisions` | Make a decision you delegate, with only the analysis it needs: frame the goal, size the effort to the stakes and how easy it is to undo, pick the method (First Principles, 5 Whys, fishbone, Pareto, SWOT/TOWS, PESTEL, MECE, process map, FMEA, thematic coding, statistics, weighted matrix), and reply with the pick, its numbers, its assumptions and the results that would reverse it. |

### Review

| Skill | Use it to |
|---|---|
| `stress-testing` | Review any artifact (code, spec, plan, prompt, report) with blind finder agents. A triage script alone writes the ledger and computes the verdict. Two rounds at most; PASS means no verified P0/P1 finding is open. |

## How a skill is built

```text
plugins/mtr/skills/<skill>/
├── SKILL.md       # trigger description + the process, kept short
├── references/    # long-form knowledge, loaded on demand
├── scripts/       # CLIs the skill tells Claude to run
└── assets/ or templates/
```

The `description` in each `SKILL.md` frontmatter decides when the skill fires, so it lists concrete phrasings, Vietnamese ones included.

### Helper scripts

Scripts are standalone. Usage is in each file's header comment.

```bash
node plugins/mtr/skills/making-motion-videos/scripts/render.mjs lint film.html
python3 plugins/mtr/skills/making-motion-videos/scripts/qa.py report film.mp4
python3 -I plugins/mtr/skills/vietnam-humanize/scripts/scan.py draft.md
node plugins/mtr/skills/stress-testing/scripts/triage.mjs init run/ spec.md
python3 plugins/mtr/skills/making-decisions/scripts/decide.py matrix options.json
```

> [!IMPORTANT]
> Dependencies are not pinned. Depending on the skill you need:
> - **Node 22+** and Chrome for `premium-saas-taste` scripts; Node 18+ with `playwright` for `making-motion-videos`.
> - **Python 3** with `numpy`, and **ffmpeg/ffprobe** on `PATH`, for video and audio QA.

## Evals

Skills judged on quality rather than correctness get a benchmark in `evals/<skill>/`. The first one covers `vietnam-humanize`:

- `eval.py` prepares cases, generates output with and without the skill through headless `claude -p`, judges, grades the deterministic checks and pairs results blind.
- [`RUN.md`](evals/vietnam-humanize/RUN.md) is the protocol. [`HISTORY.md`](evals/vietnam-humanize/HISTORY.md) records every run.

In the latest run (`v8-docs`, 32 pairs), output with the skill passed 32/32 checks against 26/32 without it, scored 4.25 vs 2.91 out of 5 on faithfulness to sources, and won 28 of the blind pairwise comparisons.

> [!TIP]
> On average the skill scores lower on persuasion (v6: 3.12 vs 3.62). On pairs where the no-skill draft is also honest, the two persuade alike (3.50 vs 3.57), so most of the gap comes from invented detail. `RUN.md` explains how to read these scores.

`making-decisions` has its own benchmark in [`evals/making-decisions/`](evals/making-decisions/RUN.md) with the same protocol. In its latest run (`v3-full`, 20 pairs over 10 decision types) the skill won all 20 blind comparisons and scored 4.6 vs 3.6 out of 5, with the largest gains on evidence (4.25 vs 3.05: assumptions labelled, key numbers computed) and actionability (5.0 vs 3.45: tripwires with numbers and dates).

## Repository layout

```text
.claude-plugin/marketplace.json     # marketplace manifest, lists plugins
plugins/mtr/.claude-plugin/plugin.json   # plugin manifest and version
plugins/mtr/skills/                 # one directory per skill
evals/                              # benchmarks for judged skills
```

Adding a plugin means a new entry in `marketplace.json` and a `plugins/<name>/.claude-plugin/plugin.json`.
