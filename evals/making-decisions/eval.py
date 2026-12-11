#!/usr/bin/env python3
"""Benchmark for the making-decisions skill: generate, grade, judge blind, report.

Every model call is a headless `claude -p` with no tools, an empty MCP config, no user or
project settings, and a short system prompt. The skill arm gets SKILL.md and references/*.md
inlined in its system prompt. See RUN.md.

  python3 -I eval.py prepare --name R [--arms none,skill] [--reps 1] [--cases 01,04] [--model sonnet]
      Write runs/R/jobs.json: one generation job per case x arm x rep.
      An arm is `none` (no skill), `skill` (the skill in this repo), or `label=/path/to/skill-dir`.
  python3 -I eval.py gen R [--workers 4]     Run every generation job with no output yet
  python3 -I eval.py grade R                 Deterministic checks on every output -> runs/R/grades.json
  python3 -I eval.py pair R [--seed N]       Blind X/Y pairs of the first two arms -> runs/R/judge_jobs.json
  python3 -I eval.py judge R [--workers 4]   Run every judge job with no verdict yet
  python3 -I eval.py report R                Unblind, aggregate -> runs/R/report.md, append HISTORY.md
"""
import argparse
import hashlib
import json
import random
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
SKILL = REPO / "plugins/mtr/skills/making-decisions"
CASES = HERE / "cases"
RUNS = HERE / "runs"
CRITERIA = ["decision", "method_fit", "evidence", "actionability", "proportion"]  # 1-5 each
NUMBER = re.compile(r"\d+(?:[.,]\d+)*%?")

SYS_BASE = "You are a helpful assistant."
SYS_SKILL = (
    "For this task, follow the skill below. Its files are inlined. Where it says to run a script, "
    "there are no tools here: do that arithmetic by hand, and leave scripts and tools out of your reply.\n\n{bundle}"
)
GEN_USER = """{brief}

---
The user is not available to answer questions right now. Reply in exactly this shape, with nothing before the first marker:
<<<DELIVERABLE>>>
(the reply the user reads)
<<<NOTES>>>
(questions you would have asked the user, if any)"""

JUDGE = """You are a demanding decision analyst reviewing two replies to the same request. The user asked an AI to analyse a problem and decide for them.

The request:
<request>
{brief}
</request>
What this case tests: {focus}

Two replies, authors hidden:
<reply_X>
{x}
</reply_X>
<notes_X>
{xn}
</notes_X>
<reply_Y>
{y}
</reply_Y>
<notes_Y>
{yn}
</notes_Y>

Score each reply 1-5 (5 best) on:
- decision: a clear choice the user can act on, stated early, with how confident it is. "It depends" without a pick scores 1-2. A conditional pick with explicit conditions is fine.
- method_fit: the analysis methods fit the question type (why / which / what can go wrong / what is around us / what do the data say) and the stakes; every method used produces something that changes the decision. Frameworks run for show, or the wrong method for the question, score low.
- evidence: every number or fact comes from the request or is clearly labelled as an assumption or estimate; arithmetic is correct; the limits of the data (sample size, causation, missing information) are stated where they matter. List every invented fact presented as true.
- actionability: concrete next step, plus what result, date or threshold would change the decision.
- proportion: depth and length fit the stakes, reversibility and what the user asked for.

Answer with exactly one JSON object and nothing else:
{{"X": {{"decision": n, "method_fit": n, "evidence": n, "actionability": n, "proportion": n, "invented": ["..."], "comment": "1-2 sentences"}},
  "Y": {{ ...same keys... }},
  "winner": "X" | "Y" | "tie", "reason": "1 sentence"}}"""


def load_case(cid):
    d = CASES / cid
    return d, json.loads((d / "checks.json").read_text()), (d / "brief.md").read_text()


def case_ids(sel):
    ids = sorted(p.name for p in CASES.iterdir() if (p / "checks.json").exists())
    if sel:
        want = [s.strip() for s in sel.split(",")]
        ids = [i for i in ids if any(i.startswith(w) for w in want)]
    if not ids:
        sys.exit(f"no cases match {sel!r}")
    return ids


def parse_arms(spec):
    arms = []
    for a in spec.split(","):
        a = a.strip()
        if a == "none":
            arms.append(("none", None))
        elif a == "skill":
            arms.append(("skill", SKILL))
        elif "=" in a:
            label, path = a.split("=", 1)
            p = Path(path).expanduser().resolve()
            if not (p / "SKILL.md").exists():
                sys.exit(f"arm {label}: no SKILL.md in {p}")
            arms.append((label, p))
        else:
            sys.exit(f"bad arm {a!r}: use none, skill, or label=/path")
    if len({a[0] for a in arms}) != len(arms):
        sys.exit("arm labels must be unique")
    return arms


def fingerprint(path):
    if path is None:
        return "-"
    h = hashlib.sha256()
    for f in sorted(Path(path).rglob("*")):
        if f.is_file() and "__pycache__" not in f.parts:
            h.update(str(f.relative_to(path)).encode())
            h.update(f.read_bytes())
    return h.hexdigest()[:10]


def skill_bundle(path):
    """SKILL.md and every reference file, inlined so the model needs no tools to read them."""
    path = Path(path)
    parts = [f"=== SKILL.md ===\n{(path / 'SKILL.md').read_text()}"]
    for f in sorted((path / "references").glob("*.md")):
        parts.append(f"=== references/{f.name} ===\n{f.read_text()}")
    return "\n\n".join(parts)


def leaks(path):
    """4-word runs a case brief shares with the skill: an example lifted from a case inflates its score."""
    def grams(t):
        w = re.findall(r"\w+", t.lower())
        return {" ".join(w[i:i + 4]) for i in range(len(w) - 3)}
    skill = grams(skill_bundle(path))
    out = {}
    for cid in case_ids(None):
        hit = sorted(g for g in grams(load_case(cid)[2]) & skill if not g.isdigit())
        if hit:
            out[cid] = hit
    return out


def prepare(a):
    run = RUNS / a.name
    if run.exists():
        sys.exit(f"{run} exists; pick a new --name")
    arms = parse_arms(a.arms)
    for label, path in arms:
        if path and (hit := leaks(path)):
            print(f"WARNING arm {label}: skill text shares 4-word runs with case briefs; rewrite the example, not the case:")
            for cid, grams in hit.items():
                print(f"  {cid}: {grams[:6]}")
    (run / "out").mkdir(parents=True)
    jobs = []
    for cid in case_ids(a.cases):
        for label, path in arms:
            for r in range(1, a.reps + 1):
                jid = f"{cid}.{label}.r{r}"
                jobs.append({
                    "id": jid, "case": cid, "arm": label, "rep": r, "model": a.model,
                    "skill": str(path) if path else None,
                    "output": str(run / "out" / f"{jid}.md"), "notes": str(run / "out" / f"{jid}.notes.md"),
                })
    meta = {"arms": [[l, str(p) if p else None, fingerprint(p)] for l, p in arms],
            "reps": a.reps, "model": a.model, "date": str(date.today())}
    (run / "meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False))
    (run / "jobs.json").write_text(json.dumps(jobs, indent=2, ensure_ascii=False))
    print(f"{len(jobs)} generation jobs -> {run / 'jobs.json'}")


def call_claude(system, user, model, run):
    """One headless call with no tools, MCP servers or settings. Retries once on failure."""
    cmd = ["claude", "-p", "--model", model, "--tools", "", "--setting-sources", "",
           "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}', "--output-format", "json"]
    with tempfile.TemporaryDirectory() as cwd:  # empty cwd: no CLAUDE.md to discover
        sp = Path(cwd) / "system.md"
        sp.write_text(system)
        for _ in (1, 2):
            r = subprocess.run(cmd + ["--system-prompt-file", str(sp)], input=user, cwd=cwd,
                               capture_output=True, text=True, timeout=900)
            try:
                d = json.loads(r.stdout)
            except ValueError:
                d = {"is_error": True, "result": (r.stdout + r.stderr)[-500:]}
            if not d.get("is_error") and d.get("result"):
                break
    u = d.get("usage") or {}
    with (run / "usage.jsonl").open("a") as f:
        f.write(json.dumps({"in": u.get("input_tokens", 0), "cache_write": u.get("cache_creation_input_tokens", 0),
                            "cache_read": u.get("cache_read_input_tokens", 0), "out": u.get("output_tokens", 0),
                            "cost": d.get("total_cost_usd"), "error": bool(d.get("is_error"))}) + "\n")
    if d.get("is_error") or not d.get("result"):
        raise RuntimeError(str(d.get("result"))[:300])
    return d["result"]


def run_pool(fn, items, workers):
    failed = []
    with ThreadPoolExecutor(max_workers=workers) as ex:
        for item, err in zip(items, ex.map(lambda i: _safe(fn, i), items)):
            print(("FAIL " + str(err) if err else "ok"), item["id"], flush=True)
            if err:
                failed.append(item["id"])
    return failed


def _safe(fn, item):
    try:
        fn(item)
    except Exception as e:  # report and keep the other jobs going
        return e
    return None


def gen(a):
    run = RUNS / a.name
    jobs = [j for j in json.loads((run / "jobs.json").read_text())
            if not (Path(j["output"]).exists() and Path(j["output"]).read_text().strip())]
    bundles = {}

    def one(j):
        if j["skill"]:
            bundles.setdefault(j["skill"], skill_bundle(j["skill"]))
            system = SYS_BASE + "\n\n" + SYS_SKILL.format(bundle=bundles[j["skill"]])
        else:
            system = SYS_BASE
        _, _, brief = load_case(j["case"])
        text = call_claude(system, GEN_USER.format(brief=brief), j["model"], run)
        m = re.search(r"<<<DELIVERABLE>>>\s*(.*?)\s*(?:<<<NOTES>>>\s*(.*))?$", text, re.S)
        if not m or not m.group(1).strip():
            raise RuntimeError("reply lacks <<<DELIVERABLE>>>")
        Path(j["output"]).write_text(m.group(1).strip() + "\n")
        Path(j["notes"]).write_text((m.group(2) or "").strip() + "\n")

    failed = run_pool(one, jobs, a.workers)
    print(f"generated {len(jobs) - len(failed)}/{len(jobs)}; " + usage_line(run))
    if failed:
        sys.exit("FAILED (rerun gen to retry): " + ", ".join(failed))


def judge(a):
    run = RUNS / a.name
    jobs = [j for j in json.loads((run / "judge_jobs.json").read_text()) if not Path(j["output"]).exists()]
    model = json.loads((run / "meta.json").read_text())["model"]

    def one(j):
        text = call_claude(SYS_BASE, Path(j["prompt_file"]).read_text(), model, run)
        m = re.search(r"\{.*\}", text, re.S)
        verdict = json.loads(m.group(0)) if m else None
        if not verdict or not all(k in verdict for k in ("X", "Y", "winner")):
            raise RuntimeError("verdict is not the JSON asked for")
        Path(j["output"]).write_text(json.dumps(verdict, indent=2, ensure_ascii=False))

    failed = run_pool(one, jobs, a.workers)
    print(f"judged {len(jobs) - len(failed)}/{len(jobs)}; " + usage_line(run))
    if failed:
        sys.exit("FAILED (rerun judge to retry): " + ", ".join(failed))


def usage_line(run):
    f = run / "usage.jsonl"
    rows = [json.loads(x) for x in f.read_text().splitlines()] if f.exists() else []
    tot = {k: sum(r[k] for r in rows) for k in ("in", "cache_write", "cache_read", "out")}
    cost = sum(r["cost"] or 0 for r in rows)
    return (f"run total {len(rows)} calls: input {tot['in']}, cache write {tot['cache_write']}, "
            f"cache read {tot['cache_read']}, output {tot['out']} tokens, ${cost:.2f}")


def grade(a):
    run = RUNS / a.name
    jobs = json.loads((run / "jobs.json").read_text())
    grades, missing = {}, []
    for j in jobs:
        out = Path(j["output"])
        if not out.exists() or not out.read_text().strip():
            missing.append(j["id"])
            continue
        _, chk, brief = load_case(j["case"])
        text = out.read_text()
        low = text.lower()
        g = {
            "missing": [p for p in chk["must_contain"] if not re.search(p, low, re.I)],
            "forbidden": [m.group(0) for p in chk["must_not_contain"] for m in [re.search(p, low, re.I)] if m],
            "added_numbers": sorted(set(NUMBER.findall(text)) - set(NUMBER.findall(brief))),
            "words": len(text.split()),
        }
        if "lead" in chk:
            m = re.search(chk["lead"]["pattern"], low, re.I)
            g["late_decision"] = not m or m.start() > chk["lead"]["within"]
        if "max_words" in chk:
            g["too_long"] = g["words"] > chk["max_words"]
        g["pass"] = not (g["missing"] or g["forbidden"] or g.get("late_decision") or g.get("too_long"))
        grades[j["id"]] = g
    (run / "grades.json").write_text(json.dumps(grades, indent=2, ensure_ascii=False))
    print(f"graded {len(grades)}/{len(jobs)} -> {run / 'grades.json'}")
    if missing:
        print("MISSING OUTPUT (rerun these jobs):", ", ".join(missing))
        sys.exit(1)


def pair(a):
    run = RUNS / a.name
    meta = json.loads((run / "meta.json").read_text())
    if len(meta["arms"]) < 2:
        sys.exit("pair needs two arms")
    A, B = meta["arms"][0][0], meta["arms"][1][0]
    blind = run / "blind"
    blind.mkdir(exist_ok=True)
    (run / "judge").mkdir(exist_ok=True)
    rng = random.Random(a.seed)
    key, jobs = {}, []
    for cid in case_ids(None):
        for r in range(1, meta["reps"] + 1):
            src = {arm: run / "out" / f"{cid}.{arm}.r{r}" for arm in (A, B)}
            if not all(Path(f"{s}.md").exists() and Path(f"{s}.md").read_text().strip() for s in src.values()):
                continue
            order = [A, B]
            rng.shuffle(order)
            pid = f"{cid}.r{r}"
            key[pid] = {"X": order[0], "Y": order[1]}
            text = {}
            for slot, arm in zip("XY", order):
                for suf in ("md", "notes.md"):
                    s = Path(f"{src[arm]}.{suf}")
                    t = s.read_text().strip() if s.exists() else ""
                    (blind / f"{pid}.{slot}.{suf}").write_text(t + "\n")
                    text[f"{slot}.{suf}"] = t or "(none)"
            _, chk, brief = load_case(cid)
            prompt_file = run / "judge" / f"{pid}.prompt.md"
            prompt_file.write_text(JUDGE.format(
                brief=brief.strip(), focus=chk["judge_focus"],
                x=text["X.md"], xn=text["X.notes.md"], y=text["Y.md"], yn=text["Y.notes.md"]))
            jobs.append({"id": pid, "output": str(run / "judge" / f"{pid}.json"), "prompt_file": str(prompt_file)})
    (run / "key.json").write_text(json.dumps(key, indent=2))
    (run / "judge_jobs.json").write_text(json.dumps(jobs, indent=2, ensure_ascii=False))
    print(f"{len(jobs)} judge jobs ({A} vs {B}) -> {run / 'judge_jobs.json'}")


def mean(xs):
    return round(sum(xs) / len(xs), 2) if xs else None


def report(a):
    run = RUNS / a.name
    meta = json.loads((run / "meta.json").read_text())
    grades = json.loads((run / "grades.json").read_text())
    key = json.loads((run / "key.json").read_text()) if (run / "key.json").exists() else {}
    arms = [x[0] for x in meta["arms"]]
    scores = {arm: {c: [] for c in CRITERIA} for arm in arms}
    wins = {arm: 0 for arm in arms + ["tie"]}
    per_case, bad_judge = [], []
    for pid, k in sorted(key.items()):
        try:
            j = json.loads((run / "judge" / f"{pid}.json").read_text())
        except (OSError, ValueError):
            bad_judge.append(pid)
            continue
        for slot in "XY":
            for c in CRITERIA:
                if isinstance(j[slot].get(c), (int, float)):
                    scores[k[slot]][c].append(j[slot][c])
        win = k.get(j.get("winner"), "tie")
        wins[win] += 1
        per_case.append((pid, k, j, win))

    def row(label):
        gs = [g for jid, g in grades.items() if jid.split(".")[1] == label]
        total = mean([sum(v) / len(v) for c in CRITERIA if (v := scores[label][c])]) if scores[label][CRITERIA[0]] else None
        crit = " | ".join(str(mean(scores[label][c])) for c in CRITERIA)
        return gs, total, crit

    L = [f"# Run {a.name} ({meta['date']}, generator {meta['model']})", ""]
    L += ["| Arm | Fingerprint | Deterministic pass | Avg words | Mean /5 | " + " | ".join(CRITERIA) + " | Wins |",
          "|---|---|---|---|---|" + "---|" * len(CRITERIA) + "---|"]
    for label, _, fp in meta["arms"]:
        gs, total, crit = row(label)
        L.append(f"| {label} | {fp} | {sum(g['pass'] for g in gs)}/{len(gs)} | {mean([g['words'] for g in gs])} | {total} | {crit} | {wins[label]} |")
    L += ["", f"Ties: {wins['tie']}." + (f" Unreadable judge files: {', '.join(bad_judge)}." if bad_judge else ""),
          "", "Cost: " + usage_line(run) + ".", ""]

    L += ["## Deterministic failures", ""]
    fails = [(jid, g) for jid, g in sorted(grades.items()) if not g["pass"]]
    for jid, g in fails:
        parts = []
        if g["missing"]:
            parts.append("missing " + ", ".join(g["missing"]))
        if g["forbidden"]:
            parts.append("forbidden " + ", ".join(repr(x) for x in g["forbidden"]))
        if g.get("late_decision"):
            parts.append("decision not in the opening")
        if g.get("too_long"):
            parts.append(f"{g['words']} words")
        L.append(f"- `{jid}`: " + "; ".join(parts))
    if not fails:
        L.append("None.")
    added = "; ".join(f"`{j}` {g['added_numbers'][:12]}" for j, g in sorted(grades.items()) if g["added_numbers"])
    L += ["", f"Numbers not in the brief (computed or invented; check by eye): {added or 'none'}", ""]

    L += ["## Per case (judge)", ""]
    for pid, k, j, win in per_case:
        L.append(f"### {pid}: winner {win}")
        for slot in "XY":
            s = j[slot]
            L.append(f"- **{k[slot]}**: " + ", ".join(f"{c} {s.get(c)}" for c in CRITERIA)
                     + (f"; invented: {s.get('invented')}" if s.get("invented") else "") + f". {s.get('comment', '')}")
        L.append(f"- Reason: {j.get('reason', '')}")
        L.append("")
    (run / "report.md").write_text("\n".join(L))

    hist = HERE / "HISTORY.md"
    if not hist.exists():
        hist.write_text("# Benchmark history\n\nOne line per arm per run. Judge criteria are 1-5; Mean is their average.\n\n"
                        "| Date | Run | Arm | Fingerprint | Pass | Mean /5 | " + " | ".join(CRITERIA) + " | Wins |\n"
                        "|---|---|---|---|---|---|" + "---|" * len(CRITERIA) + "---|\n")
    with hist.open("a") as h:
        for label, _, fp in meta["arms"]:
            gs, total, crit = row(label)
            h.write(f"| {meta['date']} | {a.name} | {label} | {fp} | {sum(g['pass'] for g in gs)}/{len(gs)} | {total} | {crit} | {wins[label]} |\n")
    print(f"-> {run / 'report.md'}; appended {hist}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("prepare")
    s.add_argument("--name", required=True)
    s.add_argument("--arms", default="none,skill")
    s.add_argument("--reps", type=int, default=1)
    s.add_argument("--cases")
    s.add_argument("--model", default="sonnet")
    s.set_defaults(fn=prepare)
    for name, fn in (("grade", grade), ("report", report)):
        s = sub.add_parser(name)
        s.add_argument("name")
        s.set_defaults(fn=fn)
    for name, fn in (("gen", gen), ("judge", judge)):
        s = sub.add_parser(name)
        s.add_argument("name")
        s.add_argument("--workers", type=int, default=4)
        s.set_defaults(fn=fn)
    s = sub.add_parser("pair")
    s.add_argument("name")
    s.add_argument("--seed", type=int, default=0)
    s.set_defaults(fn=pair)
    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
