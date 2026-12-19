# Method cards

Each card: when it fits, the steps, the output the decision uses, and the traps. Read only the cards you picked from the selector in SKILL.md.

## Reframe the decision

### First Principles

Use when requested or when a proposed solution hides a contestable premise.

1. State the outcome in measurable terms. Keep explicit requirements, safety limits and decision authority intact.
2. Break the outcome into inputs. Separate observed facts from conventions and unknowns. Identify the premise that makes the proposed solution seem necessary.
3. Derive the minimum required from the facts. For capacity, compute required runtime and maximum allowable downtime. With qualitative goals, specify the observable acceptance test.
4. Build one alternative by changing the premise. Compare it with the best listed option on the same constraints, including cost and deadline. If the premise is fixed, choose within it.
5. Give a conditional pick with the cheapest check, pass threshold and fallback. A possible improvement is still unverified. Keep the fallback available while testing.

Example: A team wants another analyst for 120 reports a week. One analyst has 30 hours and spends 20 minutes per report. The budget is 30 × 60 / 120 = 15 minutes per report. Test a shared data import on a representative batch. Keep one analyst only if total time including review averages at most 15 minutes with unchanged accuracy. Otherwise arrange extra coverage.

## Diagnose: why is this happening?

### 5 Whys

**Fits:** one clear symptom with a single causal chain (a recurring defect, a missed deadline).
**Steps:** state the symptom as an observed fact. Ask why; each answer is a fact you can check, or is marked as a hypothesis to check. Repeat until you reach a cause the user can change (a process, a rule, a design, a missing check), usually three to five levels.
**Output:** the root cause and the change that removes it, plus the check that confirms it.
**Traps:** stopping at a person ("nhân viên bất cẩn"): ask why the system let the mistake through. An answer with two causes means the chain forks; switch to a fishbone. Guessed answers stacked five deep are a story, not a diagnosis.

### Fishbone (Ishikawa)

**Fits:** several plausible causes, or a team arguing about which one.
**Steps:** put the symptom at the head. Branch by categories that fit the domain:
- operations, manufacturing: people, method, machine, material, measurement, environment;
- software teams: people, process, tools, code and architecture, demand (incoming work), measurement;
- services and sales: product, price, place, promotion, people, process.
Under each, list candidate causes from the facts given. Always check **measurement**: did the metric itself change (new tool, new definition, new estimators)?
**Output:** a short list of hypotheses, each with "if true, we would see…". Then the **discriminating check**: the cheapest observation that separates the likeliest hypotheses (split the time log by work type, compare before and after a date, look at one segment).
**Traps:** treating the diagram as the answer. A fishbone ends in a check or a ranked hypothesis, never a poster.

### Pareto

**Fits:** counts or costs by category exist and you must pick a few to fix.
**Steps:** sort categories by count (or by cost when severity differs a lot), compute each share and the cumulative share. The vital few are where the cumulative curve bends.
**Output:** the ranked table with shares, the chosen categories and their combined share, stated as the real number ("hai nhóm đầu chiếm 61%").
**Traps:** quoting 80/20 when the data show 61/39. A large "other" bucket means the categories need splitting first. Frequency is not impact: a rare cause can cost more per event. After choosing the top cause, run 5 Whys on it: "lỗi đóng gói" is a category, not a root cause.

## Context and strategy

### SWOT, then TOWS

**Fits:** a strategy or positioning question about an organisation or project.
**Steps:** strengths and weaknesses are internal and must be specific and evidenced; opportunities and threats are external. Then cross them into moves: SO (use a strength on an opportunity), WO (fix a weakness to catch an opportunity), ST (use a strength against a threat), WT (limit exposure).
**Output:** two or three TOWS moves, one of which becomes the decision.
**Traps:** a four-box list with no moves decides nothing. Generic entries ("đội ngũ nhiệt huyết") carry no information; drop them.

### PESTEL

**Fits:** entering a new market or country, or a regulatory or macro change hitting the business.
**Steps:** political, economic, social, technological, environmental, legal. For each, write what matters for this decision. Facts the user gave go in as facts. Everything else goes in as a **question to answer**, tagged with how its answer would change the decision ("nếu thuế nhập khẩu máy pha > X thì đội vốn…").
**Output:** the two or three factors that could kill or reshape the move, and how to learn each before committing.
**Traps:** filling the six boxes with remembered statistics. Without a source in hand, a number about a foreign market is a guess; write it as a question.

### MECE issue tree

**Fits:** a messy question whose parts are unclear, or a list of options or causes that may overlap or miss something.
**Steps:** split the question into branches that do not overlap and together cover it. Arithmetic splits are the most reliable: profit = revenue − cost; revenue = customers × orders per customer × order value; delivery time = wait + work + handoffs.
**Output:** the branch where the problem or the leverage actually sits, which then gets its own method.
**Traps:** branches that overlap ("marketing" and "Facebook ads"). Stop splitting once a branch is actionable.

## Structure and process

### Mind map

**Fits:** brainstorming options or causes when the space is wide open.
**Output:** a raw list that you then prune with another method. Never the deliverable.

### Process map and value stream

**Fits:** time, throughput or waste problems in a repeated process (order to delivery, request to release, hiring).
**Steps:** list each step with its work time and its waiting time, and who does it. The bottleneck is the step with the least capacity or the longest queue. Value-added ratio = work time ÷ total lead time.
**Output:** the bottleneck and the change that relieves it (remove a step, merge handoffs, add capacity only at the bottleneck).
**Traps:** speeding up a step that is not the bottleneck changes nothing end to end.

### FMEA

**Fits:** a launch, change or process where several things can fail.
**Steps:** for each failure mode score severity S, occurrence O and detection D from 1 to 10 (D high = hard to detect). RPN = S × O × D. Sort by RPN. Then apply the **severity override**: any S of 9 or 10 (money lost, data leaked, safety, legal) is must-fix regardless of rank, because RPN multiplies away rare catastrophes. Actions lower O (prevent) or lower D (detect sooner); re-score after.
**Output:** the ranked list, the must-fix set, the go / no-go rule ("launch only if every severity 9-10 item is fixed and tested two days before; otherwise launch behind a flag to a small group").
**Traps:** arithmetic slips: show each product. Treating RPN as precise; two RPNs within about 20% are a tie.

## Data

### Qualitative: thematic coding

**Fits:** interviews, reviews, support tickets, open survey answers.
**Steps:** give each source an id. Code each source with short labels for what it says (pain, request, praise). Group codes into themes. Build a table: theme, source ids, count, strongest quote, intensity (mild wish vs. costly pain). Count from the ids, never from memory. Look for notes that cut against the leading theme.
**Output:** the dominant theme with its ids, the weight of who said it (largest customer, the buyer vs. the user), and what the sample can and cannot show.
**Traps:** turning 10 interviews into "60% khách hàng". Small samples show direction, not proportion. One loud or large customer is a separate business question (revenue at risk), not an extra vote.

### Quantitative and statistics

**Fits:** a question the user's numbers can answer: did X work, how big is the effect, which segment drives the result.
**Steps:**
1. Pick the metric that matches the goal: profit or contribution, not revenue; retention, not sign-ups.
2. Compare against a baseline and compute the difference and the ratio.
3. Check whether the comparison can carry the claim: how many observations, how much the metric moves on its own, what else changed at the same time (day of week, season, promotion, price, weather). One before-and-after pair cannot separate an effect from noise.
4. When it cannot, design the cheapest test that can: alternate days or weeks, a holdout region or group, a discount code per channel; set the success threshold from the user's own break-even before running it.
5. Regression or correlation only with enough data, roughly 10 to 20 observations per variable, and correlation stays correlation unless the design rules out other causes.
**Output:** the effect size with its honest uncertainty, and either the decision or the test that will settle it, with its threshold and end date.
**Traps:** a percentage lift on a tiny base presented as proof; break-even computed on revenue instead of margin; a margin figure assumed silently. When margin is unknown, show the break-even margin ("kênh này có lời nếu biên gộp trên X%") and let the user check it.

## Choosing

### Weighted decision matrix

**Fits:** two or more options compared on several criteria.
**Steps:**
1. Screen: drop options that fail a must-have.
2. Weights: turn the user's stated priorities into weights summing to 100, before looking at scores. "Most important / moderately important / a bonus" is roughly 50 / 30 / 20.
3. Scores: use the user's scores when given; otherwise score 1-5 with a one-line reason each.
4. Total = Σ weight × score. Show the table.
5. Sensitivity: for the runner-up, find how far a weight must move to make it win. A winner that holds across any reasonable weights is robust; one that flips within ±10 points is a close call: decide on the crux, or take the more reversible option.
**Output:** the table, the winner, and the flip point.
**Traps:** tuning weights after seeing scores; scoring a criterion that is really a must-have.

### Expected value and worst case

**Fits:** uncertain outcomes with money or time at stake (investment, quitting a job, a big launch).
**Steps:** for each option list two or three outcomes with a rough probability (labelled as an estimate) and a payoff. EV = Σ p × payoff. Then check the worst case: can the user survive it? Runway = savings ÷ monthly burn is the usual first number.
**Output:** EV per option, the worst case and whether it is affordable, and the probability at which the decision would flip.
**Traps:** a precise EV built from made-up probabilities; show which estimate it hinges on.

### Reversibility and staging

**Fits:** any one-way door.
**Steps:** find a version of the move that is cheaper to undo: a pilot, a trial period, part-time before full-time, capital released in tranches against milestones, unpaid leave instead of resignation.
**Output:** the staged option, usually the pick, with the milestone that unlocks the next stage.

### Pre-mortem and tripwires

**Pre-mortem:** imagine the chosen option failed a year from now and write the likeliest reason. If the reason is preventable, add the prevention to the plan.
**Tripwires:** decide in advance what observable result, by what date, would make you stop, switch or scale. Each has a metric, a threshold and a date ("nếu sau 8 tuần chi nhánh mới chưa đạt doanh thu hòa vốn đã tính thì không mở chi nhánh thứ hai"). Anchor thresholds to the user's numbers.
