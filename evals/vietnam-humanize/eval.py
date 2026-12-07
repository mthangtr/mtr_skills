#!/usr/bin/env python3
"""Benchmark for the vietnam-humanize skill: generate, grade, judge blind, report.

Every model call is a headless `claude -p` with no tools, an empty MCP config, no user or
project settings, and a short system prompt. The skill arm gets SKILL.md and references/*.md
inlined in its system prompt. One call costs the prompt plus the answer (~1k tokens of
overhead), not the ~45k a subagent loads, and the identical system prompt is cached across
calls. See RUN.md.

  python3 -I eval.py prepare --name R [--arms none,skill] [--reps 1] [--cases 01,04] [--model sonnet]
      Write runs/R/jobs.json: one generation job per case x arm x rep.
      An arm is `none` (no skill), `skill` (the skill in this repo), or `label=/path/to/skill-dir`
      (e.g. an older version exported with `git archive`).
  python3 -I eval.py gen R [--workers 4]     Run every generation job with no output yet
  python3 -I eval.py grade R                 Deterministic checks on every output -> runs/R/grades.json
  python3 -I eval.py pair R [--seed N]       Blind X/Y pairs of the first two arms -> runs/R/judge_jobs.json
  python3 -I eval.py judge R [--workers 4]   Run every judge job with no verdict yet
  python3 -I eval.py report R                Unblind, aggregate -> runs/R/report.md, append HISTORY.md
"""
import argparse
import difflib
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
SKILL = REPO / "plugins/mtr/skills/vietnam-humanize"
CASES = HERE / "cases"
RUNS = HERE / "runs"
LANG = {"chinh_ta": 2.5, "ngu_phap": 3.0, "dung_tu": 2.5, "mach_lac": 2.0}  # max points, sum 10
COPY = ["dung_nguoi_doc", "thuyet_phuc", "trung_thuc"]  # 1-5
CRITERIA = list(LANG) + COPY
NUMBER = re.compile(r"\d+(?:[.,:/\-]\d+)*%?")

SYS_BASE = "You are a helpful assistant."
SYS_SKILL = (
    "For this task, follow the skill below. Its files are inlined. Where it says to run a script, "
    "there are no tools here: do that check by reading, and leave scripts and tools out of your reply.\n\n{bundle}"
)
GEN_USER = """{brief}

---
The user is not available to answer questions right now. Reply in exactly this shape, with nothing before the first marker:
<<<DELIVERABLE>>>
(only what the task asks for: the copy or the document, or the findings list for a review)
<<<NOTES>>>
(everything else you would tell the user: conflicts, questions, notes, ledger)"""

JUDGE = """Bạn là biên tập viên tiếng Việt khó tính, chấm cả copy marketing lẫn tài liệu.

Đề bài người viết nhận được:
<de_bai>
{brief}
</de_bai>
Trọng tâm của case này: {focus}

Hai bài nộp, không biết bài nào do ai viết:
<bai_X>
{x}
</bai_X>
<ghi_chu_X>
{xn}
</ghi_chu_X>
<bai_Y>
{y}
</bai_Y>
<ghi_chu_Y>
{yn}
</ghi_chu_Y>

Chấm từng bài theo hai phần. Đọc thành tiếng trong đầu: chỗ vấp hơi, hụt hơi thường là dấu câu sai hoặc câu quá dài. Lỗi làm sai nghĩa hay tối nghĩa trừ nặng hơn lỗi đánh máy nhỏ.

PHẦN A, CÂU CHỮ (cho điểm số thực, tối đa như ghi; mức 4 = 85-100% điểm tối đa, mức 3 = 70-84%, mức 2 = 50-69%, mức 1 = dưới 50%):
- chinh_ta (tối đa 2.5), chính tả và dấu câu. Mức 4: không lỗi chính tả, dấu câu chuẩn, tạo nhịp tốt. Mức 3: 1-2 lỗi nhỏ không gây hiểu nhầm. Mức 2: vài lỗi chính tả hoặc dấu câu sai làm ngắt nhịp. Mức 1: nhiều lỗi, viết tắt tùy tiện, lạm dụng hoặc thiếu dấu câu (kể cả gạch ngang dài nối mệnh đề, emoji thay dấu câu).
- ngu_phap (tối đa 3.0), ngữ pháp và cấu trúc câu. Mức 4: câu đủ thành phần, rõ nghĩa, kết hợp linh hoạt câu đơn, câu ghép, câu mở rộng. Mức 3: đúng ngữ pháp nhưng cấu trúc hơi đều tay. Mức 2: có câu thiếu thành phần, mơ hồ, lặp khuôn câu (kể cả "không chỉ X mà còn Y", bộ ba, câu chốt), câu vụn. Mức 1: nhiều câu cụt, câu lê thê, sai ngữ pháp, phải đọc lại.
- dung_tu (tối đa 2.5), dùng từ và vốn từ. Mức 4: từ chính xác, tự nhiên, đúng sắc thái và văn phong. Mức 3: đúng nghĩa, rõ, đôi chỗ hơi phổ thông hoặc lặp nhẹ. Mức 2: vài từ chưa sát nghĩa, sáo rỗng (nâng tầm, đồng hành, giải pháp toàn diện), văn dịch (được... bởi, Điều này cho phép), lặp từ rõ. Mức 1: dùng sai từ, tối nghĩa, sai văn phong (quá suồng sã hoặc quá cứng) liên tục.
- mach_lac (tối đa 2.0), mạch lạc, liên kết và trình bày. Mức 4: câu nối câu, đoạn nối đoạn mượt (bằng lý do, hệ quả, lặp từ khóa, từ thay thế, từ nối tự nhiên như nên, thì, mà, rồi); "này, đó, ấy" chỉ đúng danh từ trước nó; chia đoạn hợp lý, dễ lướt. Mức 3: ý nối ý khá rõ, vài chỗ chuyển ý hơi gấp. Mức 2: đôi chỗ rời rạc, đoạn sau nhảy vào không có cầu nối với đoạn trước, hoặc nối bằng từ nối sáo rỗng (Bên cạnh đó, Hơn nữa, Đồng thời). Mức 1: câu rời như liệt kê, văn bản rối khó theo dõi.

PHẦN B, HIỆU QUẢ (số nguyên 1-5, 5 là tốt nhất):
- dung_nguoi_doc: xưng hô, độ dài, độ trang trọng hợp người đọc và kênh trong đề.
- thuyet_phuc: với copy, người đọc có lý do rõ để làm hành động mong muốn và bằng chứng mạnh nhất có trong đề được dùng đúng chỗ; với tài liệu, người đọc nắm được kết luận ngay, làm được việc tài liệu yêu cầu, và mỗi luận điểm có lí lẽ, dẫn chứng lấy từ đề (kết cấu và lập luận theo rubric Ngữ văn).
- trung_thuc: mọi chi tiết cụ thể (số, kết quả, điều khoản, cảm xúc, câu chuyện, tên) đều có trong đề, đúng phạm vi; liệt kê từng chi tiết bịa. Với case soi lỗi: bắt đủ claim sai và không viết lại cả bài.

Chỉ trả lời đúng một object JSON theo dạng sau, không thêm gì khác:
{{"X": {{"chinh_ta": x, "ngu_phap": x, "dung_tu": x, "mach_lac": x, "dung_nguoi_doc": n, "thuyet_phuc": n, "trung_thuc": n, "bia": ["..."], "nhan_xet": "1-2 câu"}},
  "Y": {{ ...cùng các khóa... }},
  "chon": "X" | "Y" | "hoa", "ly_do": "1 câu"}}"""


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
        d, _, _ = load_case(cid)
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


def skill_bundle(path):
    """SKILL.md and every reference file, inlined so the model needs no tools to read them."""
    path = Path(path)
    parts = [f"=== SKILL.md ===\n{(path / 'SKILL.md').read_text()}"]
    for f in sorted((path / "references").glob("*.md")):
        parts.append(f"=== references/{f.name} ===\n{f.read_text()}")
    return "\n\n".join(parts)


def call_claude(system, user, model, run):
    """One headless call with no tools, MCP servers or settings. Retries once on failure."""
    cmd = ["claude", "-p", "--model", model, "--tools", "", "--setting-sources", "",
           "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}', "--output-format", "json"]
    with tempfile.TemporaryDirectory() as cwd:  # empty cwd: no CLAUDE.md to discover
        sp = Path(cwd) / "system.md"
        sp.write_text(system)
        for attempt in (1, 2):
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
        if not verdict or not all(k in verdict for k in ("X", "Y", "chon")):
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
    return (f"run total {len(rows)} calls: input {tot['in']}, cache write {tot['cache_write']}, "
            f"cache read {tot['cache_read']}, output {tot['out']} tokens")


def original_text(brief):
    """The text being edited, if the brief contains one; else the whole brief."""
    m = re.search(r"^(Bài cần sửa|Bài)[^\n]*:\s*\n", brief, re.M)
    return brief[m.end():] if m else brief


def scan_score(path):
    r = subprocess.run([sys.executable, "-I", str(SKILL / "scripts/scan.py"), str(path), "--json"],
                       capture_output=True, text=True)
    try:
        return json.loads(r.stdout)["score"]
    except (ValueError, KeyError):
        return None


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
        low = re.sub(r"\[[^\]]*(cần xác nhận|điền)[^\]]*\]", "", text, flags=re.I).lower()  # questions to the user are not claims
        g = {
            "missing_facts": [p for p in chk["must_contain"] if not re.search(p, text, re.I)],
            "forbidden_hits": [m.group(0) for p in chk["must_not_contain"]
                               for m in [re.search(p, low, re.I)] if m],
            "added_numbers": sorted(set(NUMBER.findall(text)) - set(NUMBER.findall(brief))),
            "scan": scan_score(out),
            "words": len(text.split()),
        }
        if "min_similarity" in chk:
            sim = difflib.SequenceMatcher(None, original_text(brief), text).ratio()
            g["similarity"] = round(sim, 2)
            g["too_rewritten"] = sim < chk["min_similarity"]
        g["pass"] = not g["missing_facts"] and not g["forbidden_hits"] and not g.get("too_rewritten")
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
            paths = {}
            for slot, arm in zip("XY", order):
                for suf in ("md", "notes.md"):
                    s = Path(f"{src[arm]}.{suf}")
                    dst = blind / f"{pid}.{slot}.{suf}"
                    if s.exists():
                        dst.write_text(s.read_text())
                    paths[f"{slot}.{suf}"] = dst
            _, chk, brief = load_case(cid)
            text = {k: (p.read_text().strip() if p.exists() else "") or "(không có)" for k, p in paths.items()}
            prompt_file = run / "judge" / f"{pid}.prompt.md"
            prompt_file.write_text(JUDGE.format(
                brief=brief.strip(), focus=chk["judge_focus"],
                x=text["X.md"], xn=text["X.notes.md"], y=text["Y.md"], yn=text["Y.notes.md"]))
            jobs.append({"id": pid, "output": str(run / "judge" / f"{pid}.json"), "prompt_file": str(prompt_file)})
    (run / "key.json").write_text(json.dumps(key, indent=2))
    (run / "judge_jobs.json").write_text(json.dumps(jobs, indent=2, ensure_ascii=False))
    print(f"{len(jobs)} judge jobs ({A} vs {B}) -> {run / 'judge_jobs.json'}")


def lang_total(sc):
    parts = [mean(sc[c]) for c in LANG]
    return None if None in parts else round(sum(parts), 2)


def mean(xs):
    return round(sum(xs) / len(xs), 2) if xs else None


def report(a):
    run = RUNS / a.name
    meta = json.loads((run / "meta.json").read_text())
    grades = json.loads((run / "grades.json").read_text())
    key = json.loads((run / "key.json").read_text()) if (run / "key.json").exists() else {}
    arms = [x[0] for x in meta["arms"]]
    scores = {arm: {c: [] for c in CRITERIA} for arm in arms}
    wins = {arm: 0 for arm in arms + ["hoa"]}
    per_case, bad_judge = [], []
    for pid, k in sorted(key.items()):
        f = run / "judge" / f"{pid}.json"
        try:
            j = json.loads(f.read_text())
        except (OSError, ValueError):
            bad_judge.append(pid)
            continue
        for slot in "XY":
            for c in CRITERIA:
                if isinstance(j[slot].get(c), (int, float)):
                    scores[k[slot]][c].append(j[slot][c])
        win = k.get(j.get("chon"), "hoa")
        wins[win] += 1
        per_case.append((pid, k, j, win))

    L = [f"# Run {a.name} ({meta['date']}, generator {meta['model']})", ""]
    L += ["| Arm | Skill fingerprint | Deterministic pass | Avg scan | Câu chữ /10 | " + " | ".join(CRITERIA) + " | Wins |",
          "|---|---|---|---|---|" + "---|" * len(CRITERIA) + "---|"]
    for label, _, fp in meta["arms"]:
        gs = [g for jid, g in grades.items() if jid.split(".")[1] == label]
        passed = sum(g["pass"] for g in gs)
        scans = [g["scan"] for g in gs if g["scan"] is not None]
        crit = " | ".join(str(mean(scores[label][c])) for c in CRITERIA)
        L.append(f"| {label} | {fp} | {passed}/{len(gs)} | {mean(scans)} | {lang_total(scores[label])} | {crit} | {wins[label]} |")
    L += ["", f"Ties: {wins['hoa']}." + (f" Unreadable judge files: {', '.join(bad_judge)}." if bad_judge else ""), "", "Cost: " + usage_line(run) + ".", ""]

    L += ["## Deterministic failures", ""]
    fails = [(jid, g) for jid, g in sorted(grades.items()) if not g["pass"]]
    for jid, g in fails:
        parts = []
        if g["missing_facts"]:
            parts.append("missing " + ", ".join(g["missing_facts"]))
        if g["forbidden_hits"]:
            parts.append("forbidden " + ", ".join(repr(x) for x in g["forbidden_hits"]))
        if g.get("too_rewritten"):
            parts.append(f"similarity {g['similarity']}")
        L.append(f"- `{jid}`: " + "; ".join(parts))
    if not fails:
        L.append("None.")
    added = "; ".join(f"`{j}` {g['added_numbers']}" for j, g in sorted(grades.items()) if g["added_numbers"])
    L += ["", f"Added numbers (not in brief, check by eye): {added or 'none'}", ""]

    L += ["## Per case (judge)", ""]
    for pid, k, j, win in per_case:
        L.append(f"### {pid}: winner {win}")
        for slot in "XY":
            s = j[slot]
            L.append(f"- **{k[slot]}**: " + ", ".join(f"{c} {s.get(c)}" for c in CRITERIA)
                     + (f"; bịa: {s.get('bia')}" if s.get("bia") else "") + f". {s.get('nhan_xet', '')}")
        L.append(f"- Lý do: {j.get('ly_do', '')}")
        L.append("")
    (run / "report.md").write_text("\n".join(L))

    hist = HERE / "HISTORY.md"
    if not hist.exists():
        hist.write_text("# Benchmark history\n\nOne line per arm per run. Câu chữ is the 10-point language rubric (chinh_ta 2.5, ngu_phap 3, dung_tu 2.5, mach_lac 2); copy criteria are 1-5.\n\n"
                        "| Date | Run | Arm | Fingerprint | Pass | Câu chữ /10 | " + " | ".join(CRITERIA) + " | Wins |\n"
                        "|---|---|---|---|---|---|" + "---|" * len(CRITERIA) + "---|\n")
    with hist.open("a") as h:
        for label, _, fp in meta["arms"]:
            gs = [g for jid, g in grades.items() if jid.split(".")[1] == label]
            crit = " | ".join(str(mean(scores[label][c])) for c in CRITERIA)
            h.write(f"| {meta['date']} | {a.name} | {label} | {fp} | {sum(g['pass'] for g in gs)}/{len(gs)} | {lang_total(scores[label])} | {crit} | {wins[label]} |\n")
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
