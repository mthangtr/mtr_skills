---
name: making-decisions
description: Use when the user delegates a decision ("decide for me", "which should I pick", "should I…", "what do I fix first") or asks for an analysis that must end in a choice: root cause of a problem, prioritising causes, risks or features, a strategy, market or career move, or reading data or interviews to settle a question. Also use when a decision calls for first principles, questioning a false dilemma or "tư duy từ nguyên lý đầu tiên". Vietnamese triggers include "quyết giúp tôi", "chọn giúp", "nên làm gì trước", "có nên … không", "duyệt hay không", "phân tích nguyên nhân", "tìm nguyên nhân gốc rễ", "đánh giá rủi ro".
---

# Making decisions

**Skill folder:** `${CLAUDE_PLUGIN_ROOT}/skills/making-decisions/`, the base directory shown when this skill loads. Use its absolute path for `scripts/decide.py` and `references/methods.md`.

The user handed you the decision. Your job is to make it, with the analysis that a careful analyst would need to stand behind it, and no more. Every method you run must produce something that changes or confirms the choice; a framework that only decorates the reply is cut.

## Procedure

1. **Frame.** Write down, for yourself:
   - the decision in one line, and the goal it serves (ask "để làm gì?" until you reach the user's own end goal, such as profit, time, safety, peace of mind);
   - the must-haves: hard constraints any option has to meet (deadline, budget, legal, a start date);
   - silently check whether the proposed means are actually required. Separate fixed constraints from habits. If a premise could change the pick, use First Principles before screening options, even in a short answer.
   - the question type, from the selector below. Many requests chain two: diagnose, then choose.
   Done when: decision, goal, must-haves and question type are written.

2. **Size it.** Reversibility × stakes sets the depth.

   | | Low stakes | High stakes |
   |---|---|---|
   | **Two-way door** (cheap to undo) | Quick: decide now, no framework names | Standard |
   | **One-way door** (costly to undo) | Standard | Deep, and add a staged option that turns it into a two-way door |

   When the user asks for a short answer, quick wins regardless. Done when: depth chosen.

3. **Facts and the crux.**
   - When capacity is measurable as output per hour, work backwards on the existing process. Show required runtime = target ÷ current rate and allowable downtime = available time − required runtime. If current downtime is customary, check whether it can meet that limit before the decision deadline. Give the purchase pick if fixed or unverified.
   - Compute the key quantities from the user's own numbers and show the arithmetic: shares, deltas, runway (savings ÷ monthly spend), break-even, per-unit margin, RPN, weighted totals. A missed key quantity is the most common gap; ask "what number would a CFO compute first here?"
   - Everything not in the request is an assumption. Label it as one ("giả định", "ước tính") at the point you use it. Industry norms, typical rates and remembered statistics stay labelled assumptions; set thresholds from the user's numbers (their expenses, their margin, their deadline) rather than from a norm.
   - Name the **crux**: the unknown that would flip the decision. If learning it is cheap relative to the stakes, learning it becomes the first action.
   Done when: every number you will use is either from the request, computed from it, or labelled.

4. **Options.** Respect an explicitly closed shortlist. Otherwise keep the user's options, and add the status quo and one staged or hybrid option when they are missing (pilot, trial month, partial budget, unpaid leave). Screen out any option that fails a must-have before scoring, and say so; if the must-have might bend, name the one question that would test it.
   Done when: options are listed and screened.

5. **Analyse.** Pick at most three methods from the selector, and read their cards in `references/methods.md` before using them. Use the method's output, not its name: a ranked cause table, a discriminating check, a scored matrix, an RPN list, a theme count with source ids.
   Done when: each method used has produced an output the decision cites.

6. **Decide.**
   - Pick one option, or one option with an explicit condition ("B, unless X by date"). "It depends" with no pick is not a decision.
   - Multi-criteria choice: weights from the user's stated priorities, set before scoring; then totals; then sensitivity: how far a weight must move to change the winner. Run `python3 <skill>/scripts/decide.py matrix <file.json>` when you have tools (also `fmea` and `pareto`; usage in the script header).
   - Pre-mortem the pick in one line: "a year later this failed; the likeliest reason is…". Fold the fix into the plan.
   - Confidence: high, medium or low, with the reason in a few words.
   Done when: one pick, its confidence, and the condition that would reverse it.

7. **Deliver** in the user's language, with headings and labels in that language too. The shape follows the depth from step 2.

   **Quick** (under 120 words, no headings): the pick in the first sentence; one or two sentences of reason; one sentence naming when to check and what result would make the user switch.
   If the premise is fixed, use the ordinary Quick format and accept stated qualifications. For a short First Principles answer with a contestable premise, use three short sentences targeting 70% of the user’s word limit, counting space-separated tokens including math. (1) Pick the best qualifying option by the deadline unless the premise is disproved in time. (2) Derive the threshold for the current process only, keeping each option’s facts separate. (3) Say what to verify before that deadline to avoid the purchase or change the pick. Omit implementation examples. Stop there.

   **Standard** (about 250-450 words) and **deep** (up to about 700), in this order:
   1. **Decision** and confidence, in the first line.
   2. **Why**: two to four reasons tied to the user's goal, with the numbers from step 3.
   3. **Assumed**: only the assumptions the decision rests on, including any guess about what the user values.
   4. **Next**: the first concrete action, doable this week.
   5. **Change course if**: tripwires, each an observable result with a number or a date.

   Tables only where they carry the analysis (scores, causes, risks). End on the last tripwire; skip summaries and offers of further help.

## Method selector

| Question | Use | Skip |
|---|---|---|
| First principles requested, forced choice based on convention, or every option looks poor | First Principles before scoring (counts toward the three methods) | Reopening settled requirements |
| Why is this happening? (one clear symptom) | 5 Whys | |
| Why is this happening? (several plausible causes) | Fishbone to list hypotheses, then a discriminating check | Fixing all causes at once |
| Which few causes matter most? (counts exist) | Pareto, then 5 Whys on the top cause | Pareto without counts |
| Which option? (several criteria) | Must-have screen, weighted matrix, sensitivity | SWOT |
| Which option? (one dominant criterion or obvious fit) | State the criterion and pick | Any matrix |
| What can go wrong? | FMEA with severity override, pre-mortem | |
| Where do we stand / should we enter? | SWOT turned into TOWS moves; PESTEL for a new market, country or regulation | PESTEL for an internal choice |
| Where is time or money leaking in a process? | Process map, bottleneck | |
| What do interviews, reviews or tickets say? | Thematic coding with source ids | Percentages from small n |
| What do the numbers say? | Baseline comparison, sample and confounder check, a cheap experiment | Regression on a handful of points |
| Big, uncertain, costly to undo | Expected value and worst-case affordability, staged option, tripwires | |
| Messy problem, unclear parts | MECE issue tree to split it; mind map only to brainstorm, never as the deliverable | |

## When to ask instead

Decide, don't interview. Ask only when the decision is a one-way door and the pick flips on something only the user knows (a value, a fact about their life). Even then, give the provisional decision under the likeliest answer, and put the one question in **Assumed**.

## Common mistakes

| Mistake | Instead |
|---|---|
| “The boss says buy” treated as proof of necessity | Derive the minimum needed, check what can change, and still give the best listed fallback |
| Running SWOT, PESTEL or a matrix on a small reversible choice | Quick depth: decision, reason, checkpoint |
| "Thường", "trung bình ngành", "theo kinh nghiệm" figures stated as facts | Label as an assumption, or derive the threshold from the user's numbers |
| Thresholds with no anchor ("đạt 50 đơn/tuần thì mở rộng") | Anchor to the user's numbers: break-even on their spend, their margin, their date |
| Recommending fixes while several causes overlap | The cheapest check that tells the causes apart, then the fix |
| Pareto reported as "80/20" whatever the data say | Report the actual cumulative share |
| Theme counts that drift ("6/10… actually 5") | A table: theme, source ids, count; count from the ids |
| Eliminating an option by eye | Screen on a must-have, or score it like the rest |
| Revenue treated as the goal | Follow it to profit, time or whatever the user's goal is |
| Closing paragraph that restates the decision | End on the last tripwire |
