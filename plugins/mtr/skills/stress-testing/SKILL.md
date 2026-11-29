---
name: stress-testing
description: Use when an artifact (code, design or architecture doc, spec, plan, prompt or skill, report) must hold up so well that a fresh agent with no context cannot dispute it; when asked to stress-test, harden, red-team, audit or "make airtight" something; or when a review→fix loop keeps raising new findings, never converges, or burns through quota.
---

# Stress-testing

**Skill folder:** `${CLAUDE_PLUGIN_ROOT}/skills/stress-testing/`, the base directory shown when this skill loads. Use its absolute path for `scripts/triage.mjs` and `references/`.

## Overview

LLM reviewers always find something, so a review loop that stops at "zero findings" never stops. This method stops on its own:

- **Code decides what code can decide.** `triage.mjs` validates findings, removes known ones, routes by severity, writes the ledger and computes the verdict. Agents find and judge; they never count, route or write the ledger.
- **Find blind, filter after.** Finders never see the ledger, earlier findings or checker output.
- **Only the delta can block.** Round 1 reviews everything. Round 2 reviews only what the fixes changed.
- **Only verified P0/P1 drive work.** P2/P3 go to the backlog and never open a round.
- **Two rounds, then a diff check.** The script refuses a third round.

You are the **lead**: you run every step, spawn every agent, and are the only fixer.

## Before running

This spawns subagents. Run directly when the user asked for a stress test; otherwise state the expected agent count (budget below) and ask first.

Settle these, then write them down in the run directory as `run.md`:

| Item | Rule |
|---|---|
| Goal | What the artifact must achieve, in the user's words |
| Usage | Who follows it, at what size, how; it goes into every prompt |
| Lenses | Three from `references/lenses.md` for the artifact type, always including `consistency` and `failure-scenarios` |
| Slices | Each finder reads at most about 120 KB. Split by file, then top-level heading, then equal parts. Number them 1, 2, …; finder files are `find-<lens>-<slice number>.jsonl`. Finders per round = lenses × slices |
| Checker | A deterministic check the project already has (tests, `spec:check`, a linter, a schema validator), or none. When the same consistency defects keep recurring and no checker exists, building one comes before this review. |
| Run dir | `<project root>/.stress-test/<name>/`; when the checker scans the whole project, exclude this folder from it |

Budget: at most lenses × slices finders per round, 6 verifiers per round and 1 diff verifier. Three lenses on one slice: at most 19 agents. Models: Sonnet for finders and verifiers; you, the lead, on the strongest model.

## Procedure

Script calls are `node <skill-dir>/scripts/triage.mjs <command> <run-dir> …`. Prompts for every agent are in `references/prompts.md`.

1. **Checker, then init.** Run the checker and fix its failures. Then `init <run-dir> <artifact files…>`.
   Done when: the checker passes (or none exists) and the ledger exists.

2. **Round 1 finders.** Spawn one finder per lens × slice, in parallel, with the finder prompt. Then `triage <run-dir> 1 --finders <n>`.
   Done when: triage prints its counts and the `verify-<k>.jsonl` files. When it prints `STOP`, the run ends here: go to step 8 (status is FAIL) and tell the user to split or redesign the artifact.

3. **Round 1 verifiers.** One verifier per `verify-<k>.jsonl`, in parallel, with the verifier prompt. Concatenate their replies into `round-1/verdicts.jsonl`, then `verdicts <run-dir> 1`.
   Done when: no entry is `to-verify`.

4. **Round 1 fix.** Fix the `confirmed` findings, grouped by shared cause. A fix removes or simplifies text before it adds any. A fix uses only facts in the artifact or its sources. Choosing which of two conflicting statements wins is the owner's call unless a source settles it. When a fix needs such a choice or any other missing fact, run `mark <run-dir> decision <id>` and list options for the owner. Then `fixed <run-dir> 1 <ids…>`.
   When nothing was confirmed, this is the last fix: include the P2/P3 backlog items worth fixing, then go to step 7 after round 2. With nothing to fix at all, including when every confirmed finding became a `decision`, skip to step 8: there is no round 2.
   Done when: every `confirmed` entry is `fixed` or `decision`.

5. **Round 2.** Run the checker; record any checker fix with `fixed <run-dir> 1` (no ids). Spawn finders with the round-2 delta block filled in, then `triage <run-dir> 2 --finders <n>`. Spawn one verifier per `verify-<k>.jsonl` it wrote, then `verdicts <run-dir> 2`; with none written, skip both. On `STOP`, go to step 8 as in step 2.
   Done when: no entry is `to-verify`.

6. **Last fix.** Fix round 2's `confirmed` findings, plus the P2/P3 backlog items worth fixing, in one pass. Then `fixed <run-dir> 2 <ids…>`. With nothing to fix, make no `fixed` call.
   Done when: every `confirmed` entry is `fixed` or `decision`.

7. **Diff check.** When no entry is `fixed`, skip to step 8. Otherwise run the checker; record any checker fix with `fixed <run-dir> <last round>`. Run `final <run-dir>`: it writes `final/fixes.jsonl` and one `final/diff-*.txt` per changed file. Spawn one diff verifier on those, save its replies as `final/verdicts.jsonl`, then `verdicts <run-dir> final`.
   Done when: no entry is `fixed`.

8. **Status.** `status <run-dir> --checker pass|fail|none`.

When the owner decides a `decision` entry, apply it, run `mark <run-dir> decided <id> --ref <where it was decided>`, and record the edit with `fixed`.

## Verdict

| Status | Meaning | Next move |
|---|---|---|
| PASS | No blocking entry, checker passed or absent, no unreviewed edit | Deliver; pass the notes on as known risks |
| FAIL | A blocker is open, the checker failed, or the artifact changed outside `fixed` | Show each blocker with its evidence, and the options for each `decision` |
| REDESIGN | One region had confirmed P0/P1 in both rounds | Stop patching that region; redesign it with the user |

Report the status line and every note verbatim, the three numbers per round (raw, routed, confirmed: only the last measures the artifact), agents spawned, and the path to `ledger.json`. Statuses, triage rules and script refusals are explained in `references/method.md`.

When FAIL remains after the diff check, the next step is executable assurance: tests, a checker, or approved worked examples tied to the open findings. A fresh run starts only on a materially changed artifact, in a new run directory.

## Domain correctness

Finders and verifiers share one model's blind spots, so a PASS says the artifact is consistent and survives blind review. Whether it is right about a business domain, law or standard is proven only by golden cases: worked examples with inputs, expected outputs and sources, approved by a human expert, then locked into tests. Say "domain correctness unproven" when they do not exist.

## Common mistakes

| Mistake | Instead |
|---|---|
| Re-reviewing the whole artifact each round | Round 2 reviews the delta; the script caps rounds at 2 |
| Giving finders the ledger, earlier findings or checker output "for context" | Finders get the artifact, goal, usage and lens only; triage removes known findings |
| Capping finders at N findings | No limit and no minimum; severity and triage do the filtering |
| Treating every finding as a blocker | Only verified P0/P1 block; P2/P3 wait for the last fix |
| Writing or patching `ledger.json` by hand or through an agent | Only `triage.mjs` writes it; a refused command means a step is out of order |
| Editing the artifact without `fixed` | Every edit goes through `fixed`, or status reports an unreviewed edit |
| A fixer that adds rules, defaults or mechanisms | Remove or simplify first; missing facts become `decision` |
| One verifier per finding | Batches of 5: most of an agent's cost is its start-up context |
| Using LLM review for cross-reference and arithmetic checks | That is the checker's job; a script finds those defects in one run |
| Starting run 3 when run 2 still fails | Move the remaining assurance into tests or golden cases |

Why each mechanism exists, with sources: `references/evidence.md`.
