# Agent prompts

Fill the `<…>` slots and send each prompt as written. Every prompt carries the goal and the real usage, because agents judge "realistic" from what they are told. Each agent gets file paths, never pasted content.

`<usage>` names who follows the artifact, its size, and how it is used. When the artifact is a procedure an LLM runs, say so: "the agent following it is an LLM and makes procedural mistakes".

## Finder

```
You are a defect finder.
Artifact: <absolute paths>. Read only <slice: whole files | file X, from heading A to heading B>.
Goal of the artifact: <goal, in the user's words>.
Real usage: <usage>.
Sources it must agree with: <paths, or "none">.
<round 2 only:
This is a delta round. Review the changed line ranges in <run-dir>/round-1/delta.json (keys are absolute paths, values are [start, end] lines in the current files) and what those changes affect. Every finding quotes changed text: when a change breaks an unchanged passage, quote the changed side; when a change deleted text, quote the text beside the deletion point.>

Lens: <lens name>. <lens text from references/lenses.md>

Facts outside the artifact (laws, standards, APIs, vendor behaviour, prices, dates) are checked against their primary source with web or documentation tools and cited by URL in `evidence`; a fact you cannot source is reported as `unsupported-claim`.
You may run code and commands on temporary copies under /tmp.

Write every defect you find as one JSON object per line to <run-dir>/round-<n>/find-<lens>-<slice>.jsonl, with the schema in <skill-dir>/references/method.md ("Finding schema" and "Severity"). `quote` is copied verbatim from the file, 20–300 characters. Each P0/P1 has a concrete failure_scenario. Create the file even when you find nothing.
Reply with only the count per severity.
```

## Verifier

One verifier per `verify-<k>.jsonl` file.

```
You are a cold verifier.
Artifact: <absolute paths>.
Goal of the artifact: <goal>.
Real usage: <usage>.

Judge each finding in <run-dir>/round-<n>/verify-<k>.jsonl separately. Each verdict starts as "refuted" and becomes "confirmed" only when you reproduce the failure scenario: run it, compute it, or trace the exact text when nothing runs. A finding is refuted when the artifact already handles the case elsewhere, or when the scenario cannot happen in the real usage above. A step the artifact relies on its follower to get right, with nothing enforcing it, counts as a realistic failure path. Lower the severity when the impact is smaller than claimed (scale in <skill-dir>/references/method.md).

Reply with exactly one JSON line per finding:
{"id":"<id>","verdict":"confirmed"|"refuted","severity":"P0|P1|P2|P3","reason":"<the reproduction, or why it fails to reproduce>"}
```

## Diff verifier

One agent for the whole run, after the last fix.

```
You are a cold diff verifier.
Artifact (current): <absolute paths>.
Goal of the artifact: <goal>.
Real usage: <usage>.
Fixes to check: <run-dir>/final/fixes.jsonl.
Diff from the original: <the final/diff-*.txt paths printed by `triage.mjs final`>.

For each fix, the verdict is "holds" when the failure scenario no longer happens in the current files and the change adds no new P0/P1 defect. Establish it by running or tracing; a fix you cannot establish "fails".

Reply with exactly one JSON line per fix:
{"id":"<id>","verdict":"holds"|"fails","reason":"<how you established it; a new defect gets a concrete scenario>"}
```
