# Method reference

The rules `scripts/triage.mjs` applies, and the meaning of its outputs. Read this when a triage count, a status or a refusal from the script needs explaining, or before changing a rule.

## Finding schema

Finders write one JSON object per line to `round-<n>/find-<lens>-<slice>.jsonl`:

| Field | Required | Rule |
|---|---|---|
| `file` | yes | Artifact path as given to the finder. A bare name matching more than one artifact is rejected. |
| `quote` | yes | Verbatim text from the current file, 20–300 characters after whitespace normalisation, or the finding is rejected. |
| `anchor` | no | Nearest heading or requirement ID |
| `category` | yes | `contradiction`, `wrong-result`, `missing-case`, `ambiguity`, `unsupported-claim`, `broken-reference`, `security` or `other` |
| `severity` | yes | `P0`–`P3` |
| `claim` | yes | One sentence: what is wrong |
| `failure_scenario` | for P0/P1 | Concrete input or situation → the wrong outcome when the artifact is followed exactly |
| `evidence` | no | Source URL, computation, command, or a second quote |

## Severity

| Level | Meaning |
|---|---|
| P0 | Following the artifact on a normal path gives a wrong result, data loss, a legal breach or a security hole |
| P1 | Wrong result on a realistic edge path, or wording two competent implementers would build differently with material consequence |
| P2 | Real defect with low impact, or no concrete failure scenario |
| P3 | Wording, clarity or style |

Only verified P0/P1 block. A P0/P1 without `failure_scenario` is capped at P2. Verifiers may lower a severity, never raise it.

## Ledger statuses

| Status | Meaning | Blocks PASS |
|---|---|---|
| `to-verify` | New P0/P1 awaiting a verifier | yes |
| `confirmed` | Verifier reproduced it; awaiting a fix | yes |
| `refuted` | Verifier could not reproduce it | no |
| `fixed` | Lead fixed it; awaiting the diff verifier | yes |
| `fix-checked` | Diff verifier accepted the fix | no |
| `decision` | Needs the owner; the fix needs a fact the artifact does not hold | yes |
| `decided` | Owner decided; `mark decided <id> --ref <reference>` records where | no |
| `backlog` | P2/P3, or a non-P0 finding outside the delta | no |

## Triage rules, in order

1. **Invalid** (bad JSON, missing field, unknown category or severity, unknown or ambiguous file, quote length outside 20–300): dropped and counted.
2. **Unanchored** (quote not in the current file): dropped and counted. This removes invented quotes.
3. **No scenario:** P0/P1 without `failure_scenario` becomes P2.
4. **Same-round merge:** same fingerprint, or same file with quote similarity ≥ 0.5 and overlapping lines. Keeps the highest severity; counts `hits`.
5. **Ledger match** (entries from earlier rounds; same fingerprint, or same file with quote similarity ≥ 0.8):
   - `refuted` or `decided`: suppressed at any severity;
   - `backlog` re-reported as P2/P3: suppressed;
   - `fixed` or `fix-checked` re-reported as P0/P1: reopened as `to-verify` (regression);
   - `to-verify`, `confirmed`, `decision`: duplicate, `hits` increases.
6. **Outside the delta** (round 2): no occurrence of the quote within the changed lines ± 5 → `backlog`, unless P0.
7. **Route:** P0/P1 → `to-verify`; P2/P3 → `backlog`.

The fingerprint is a hash of file, category and normalised quote. Similarity is token Jaccard on the quotes. Matching under-merges on purpose: a missed duplicate costs one verification, a false merge loses a defect. Claims are not compared, because finders paraphrase the same defect very differently.

Triage writes the `to-verify` queue as `round-<n>/verify-<k>.jsonl`, 5 findings per file, 30 per round. Above 30, it prints `STOP`: the artifact is not ready for review.

## Guards

The lead is an LLM, so the script refuses out-of-order steps rather than trusting the procedure:

- a round already triaged (re-running double-counts), a round above 2, or round 2 without a recorded fix;
- a finder-file count different from `--finders` (a missing file is a crashed finder, not an empty result), or a finder file whose lines are all invalid or unanchored (rerun that finder);
- a verdicts file with an unknown id, a wrong status, a bad value or two lines for one id; nothing is recorded unless every line is valid;
- `fixed` when the artifact did not change since the last snapshot;
- `final` with no `fixed` entry, or with round-1 fixes before round 2 was triaged;
- `status` before any triage, or without `--checker`.

## Verdict

`status` prints one of:

| Status | Condition |
|---|---|
| PASS | Checker passed or none ran; no blocking entry; artifact identical to the last snapshot |
| FAIL | A blocking entry, a failed checker, or an edit made after the last snapshot (unreviewed) |
| REDESIGN | One region (same anchor, or within 30 lines) had confirmed P0/P1 in both rounds |

Notes never change the status: per-round counts (raw, routed, confirmed), open backlog by severity, findings reported as P0/P1 outside the delta, no checker, unchecked cross-slice consistency, and unproven domain correctness.

## Files in a run directory

`ledger.json` (script-written), `snapshots/r<n>/`, `round-<n>/find-*.jsonl`, `round-<n>/verify-<k>.jsonl`, `round-<n>/verdicts.jsonl`, `round-<n>/delta.json` (changed lines of that round, cumulative against the previous round's snapshot), `final/fixes.jsonl` and `final/diff-*.txt` (written by `final`), `final/verdicts.jsonl`.
