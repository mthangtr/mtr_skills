# Why the method is built this way

Each mechanism below is backed by evidence or by an observed run. The confidence levels reflect research done in 2026-11. Preprints are labelled as such, and claims whose figures were never fetched or checked against the source are marked unverified. Read this file when someone challenges the design, or before you change a mechanism.

| Mechanism | Evidence | Source |
|---|---|---|
| Finders run independently in parallel, with no meeting or debate before merging | About 95% of inspection defects are found in individual preparation; meetings added about 5% (Votta). Porter found a 30–33% meeting gain, so this is contested. Multi-agent debate does not reliably beat self-consistency, and it can turn correct answers into wrong ones. | Votta doi:10.1145/167049.167070; Porter TSE; arxiv 2311.17371; arxiv 2310.01798 |
| No reviewer personas ("hostile reader", devil's advocate) | Multi-persona angel/devil debate was among the weakest protocols tested. Stance assigned by prompt invites sycophancy and fabricated findings. | arxiv 2311.17371; Kenton et al. (DeepMind) |
| Each finder gets a different lens, not N copies of a generic reviewer | Defect- and scenario-based reading found about 35% more defects than ad hoc reading in one experiment. The PBR replication was mixed. Same-model ensembles make correlated errors: 9–10 judges give about 2–3.5 effective votes. | Porter/Votta/Basili TSE 1995; Carver EMSE 2006; arxiv 2605.29800; arxiv 2506.07962 |
| Verifiers are separate from finders, start cold, default to "refuted", and are told to use an oracle | Intrinsic self-correction lowers accuracy; gains come from external checks (Huang et al. 2023; CRITIC). Ten reviewers unanimously endorsed a non-existent bug, and only an empirical test killed it. A verifier that saw the upstream reasoning confirmed it 100% of the time (preprints). | arxiv 2310.01798; arxiv 2604.19049; arxiv 2603.21454 |
| Evidence ladder: execution > computation > quote > reasoning | Polling in domains with no verifier gives no consistent gain. Extra samples help when a verifier filters them. An in-band judge accepted 44% of real regressions (preprint). | arxiv 2603.06612; arxiv 2607.25152 |
| One writer applies all fixes. A fix needing an unsupported value becomes a `decision` for the owner instead of an invented value. | Parallel writers act on conflicting unstated assumptions (Cognition). Observed in this skill's RED baseline: the fixer added redesigns and "proposed defaults", which gave reviewers new surface to dispute. | cognition.com/blog/dont-build-multi-agents; RED baseline A |
| Only verified P0/P1 block; P2/P3 go to a backlog and never open a round | Only 14% of review comments at Microsoft were about defects. Checking trivia gives about 90% minor findings (Gilb). In this skill's self-test, all 27 findings the finders rated P1 across two rounds were refuted or lowered by verifiers except 2. | Bacchelli & Bird ICSE 2013; Gilb; self-test 2026-11 |
| Full review once; round 2 reviews only the changed lines, and only new text can block | Re-running full rounds produced non-monotonic counts on a 7,152-line spec: 15, 8, 12, 2, 8, 1, 4, 1, 0. SonarQube's "Clean as You Code" gates on new code only and advises against conditions on overall code. In finance-core, run 2 found 16 blockers after run 1's 14, most in text run 1 had added. | arxiv 2605.12280; docs.sonarsource.com/sonarqube-server/10.4/user-guide/clean-as-you-code; finance-core runs 2026 |
| Finders are blind to the ledger and earlier results; a script removes known findings afterwards | A verifier that saw upstream reasoning confirmed it 100% of the time (preprint). Baseline matching by stable fingerprint is how code scanning separates new from known results (SARIF partialFingerprints; GitHub code scanning). | arxiv 2603.21454; docs.github.com code scanning SARIF support; Trail of Bits SARIF guidance |
| No cap on findings per finder | Observed in v1: "find blockers, at most 12" kept every round at 8–15 findings regardless of domain or document quality. | finance-core runs 2026 |
| Code does triage, ledger writing and the verdict | v1 agents could not re-emit a 380 KB ledger, refused to rewrite parts, and mixed parts from two runs. A self-verdict gate degraded to accept-all (preprint). Conservative evidence-based filtering keeps precision high. | v1 runs 1.5.1–1.6.2; arxiv 2607.25152; arxiv 2608.09290 |
| Script guards against out-of-order steps | In the self-test, finders and verifiers found real failures that needed only a lead mistake: re-running triage double-counted, a crashed finder looked like an empty result, a no-op fix was accepted, status gave PASS before any review. | self-test 2026-11 |
| Verifiers get the goal and real usage | Without it, a self-test verifier refuted a cross-slice defect as "a 700 KB artifact is unrealistic", the very use case, and refuted lead-error defects as "a careful lead would not do that". | self-test 2026-11 |
| Verifiers judge findings in batches of 5 | Measured: about 46k tokens for a one-finding verifier, about 56k for a five-finding batch. Start-up context dominates. | self-test 2026-11 |
| Deterministic checker before LLM review | One run of a spec consistency checker found 16 real defects, including a P0 (supplier discount posted to income) that more than 20 LLM review rounds missed. | finance-core spec:check, 2026 |
| Domain correctness needs human-approved golden cases | Same-model ensembles make correlated errors: 9–10 judges give about 2–3.5 effective votes. Polling with no verifier gives no consistent gain. | arxiv 2605.29800; arxiv 2603.06612 |
| Hard cap of two rounds, then executable assurance | Multi-turn review lowered F1 (0.376 → 0.303) and added 62% more false positives (preprint). Using 4 reviewers was no better than 2. | arxiv 2603.16244; Porter et al. TSE 1997 |

## Thresholds that are judgement calls

These are heuristics, not measured values. Change them when your runs say otherwise.

- Same-round merge at quote similarity 0.5 with overlapping lines; ledger match at 0.8.
- Delta padding of 5 lines; REDESIGN region of 30 lines.
- 120 KB per finder slice; 5 findings per verifier; 30 P0/P1 per round before STOP.

## Contested or weak evidence

- Votta's meeting gain conflicts with Porter's.
- PBR's advantage did not replicate.
- "Steelman then attack" has no controlled evaluation.
- Cross-model verification may find different errors (Jaccard 41%), but that comes from a single-author preprint.
- Most LLM-review numbers come from 2026 preprints or vendor reports, and are mostly abstracts.
- The self-test and finance-core figures come from single runs, not controlled experiments.
