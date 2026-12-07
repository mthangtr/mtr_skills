#!/usr/bin/env python3
"""Benchmark for the vietnam-humanize-copy skill: generate, grade, judge blind, report.

The lead agent runs the steps in RUN.md. This script does every deterministic part;
subagents do the writing and the judging.

  python3 -I eval.py prepare --name R [--arms none,skill] [--reps 1] [--cases 01,04]
      Write runs/R/jobs.json: one generation prompt per case x arm x rep.
      An arm is `none` (no skill), `skill` (the skill in this repo), or `label=/path/to/skill-dir`
      (e.g. an older version exported with `git archive`).
  python3 -I eval.py grade R      Deterministic checks on every output -> runs/R/grades.json
  python3 -I eval.py pair R       Blind X/Y pairs of the first two arms -> runs/R/judge_jobs.json
  python3 -I eval.py report R     Unblind, aggregate -> runs/R/report.md, append HISTORY.md
"""
import argparse
import difflib
import hashlib
import json
import random
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
SKILL = REPO / "plugins/mtr/skills/vietnam-humanize-copy"
CASES = HERE / "cases"
RUNS = HERE / "runs"
LANG = {"chinh_ta": 2.5, "ngu_phap": 3.0, "dung_tu": 2.5, "mach_lac": 2.0}  # max points, sum 10
COPY = ["dung_nguoi_doc", "thuyet_phuc", "trung_thuc"]  # 1-5
CRITERIA = list(LANG) + COPY
NUMBER = re.compile(r"\d+(?:[.,:/\-]\d+)*%?")

GEN_COMMON = (
    "Read the task in {brief}. Do it. The user is not available to answer questions right now.\n"
    "Write ONLY the deliverable the task asks for (the copy, or the findings list for a review) to {output}. "
    "Write everything else you would tell the user (questions, conflicts, notes, ledger) to {notes}. "
    "Do not read anything else under {run_dir} except this instruction file. Do not run git commands or write files other than these two. Reply with one line: done."
)
GEN_NONE = "Do not use the Skill tool or any skill.\n" + GEN_COMMON
GEN_SKILL = (
    "Do not use the Skill tool. Read and follow the skill at {skill}/SKILL.md, with its references and "
    "scripts as it directs (run scripts from that folder, passing file paths as arguments).\n" + GEN_COMMON
)

JUDGE = """Bạn là biên tập viên copywriting tiếng Việt khó tính. Không dùng Skill tool. Chỉ đọc các file nêu dưới đây.

Đề bài người viết nhận được: {brief}
Trọng tâm của case này: {focus}

Hai bài nộp, không biết bài nào do ai viết:
- Bài X: {x} (ghi chú gửi người dùng: {xn})
- Bài Y: {y} (ghi chú gửi người dùng: {yn})
File ghi chú có thể không tồn tại; khi đó coi như không có ghi chú.

Chấm từng bài theo hai phần. Đọc thành tiếng trong đầu: chỗ vấp hơi, hụt hơi thường là dấu câu sai hoặc câu quá dài. Lỗi làm sai nghĩa hay tối nghĩa trừ nặng hơn lỗi đánh máy nhỏ.

PHẦN A, CÂU CHỮ (cho điểm số thực, tối đa như ghi; mức 4 = 85-100% điểm tối đa, mức 3 = 70-84%, mức 2 = 50-69%, mức 1 = dưới 50%):
- chinh_ta (tối đa 2.5), chính tả và dấu câu. Mức 4: không lỗi chính tả, dấu câu chuẩn, tạo nhịp tốt. Mức 3: 1-2 lỗi nhỏ không gây hiểu nhầm. Mức 2: vài lỗi chính tả hoặc dấu câu sai làm ngắt nhịp. Mức 1: nhiều lỗi, viết tắt tùy tiện, lạm dụng hoặc thiếu dấu câu (kể cả gạch ngang dài nối mệnh đề, emoji thay dấu câu).
- ngu_phap (tối đa 3.0), ngữ pháp và cấu trúc câu. Mức 4: câu đủ thành phần, rõ nghĩa, kết hợp linh hoạt câu đơn, câu ghép, câu mở rộng. Mức 3: đúng ngữ pháp nhưng cấu trúc hơi đều tay. Mức 2: có câu thiếu thành phần, mơ hồ, lặp khuôn câu (kể cả "không chỉ X mà còn Y", bộ ba, câu chốt), câu vụn. Mức 1: nhiều câu cụt, câu lê thê, sai ngữ pháp, phải đọc lại.
- dung_tu (tối đa 2.5), dùng từ và vốn từ. Mức 4: từ chính xác, tự nhiên, đúng sắc thái và văn phong. Mức 3: đúng nghĩa, rõ, đôi chỗ hơi phổ thông hoặc lặp nhẹ. Mức 2: vài từ chưa sát nghĩa, sáo rỗng (nâng tầm, đồng hành, giải pháp toàn diện), văn dịch (được... bởi, Điều này cho phép), lặp từ rõ. Mức 1: dùng sai từ, tối nghĩa, sai văn phong (quá suồng sã hoặc quá cứng) liên tục.
- mach_lac (tối đa 2.0), mạch lạc, liên kết và trình bày. Mức 4: câu nối câu, đoạn nối đoạn mượt (bằng lý do, hệ quả, lặp từ khóa, từ thay thế, từ nối tự nhiên như nên, thì, mà, rồi); "này, đó, ấy" chỉ đúng danh từ trước nó; chia đoạn hợp lý, dễ lướt. Mức 3: ý nối ý khá rõ, vài chỗ chuyển ý hơi gấp. Mức 2: đôi chỗ rời rạc, đoạn sau nhảy vào không có cầu nối với đoạn trước, hoặc nối bằng từ nối sáo rỗng (Bên cạnh đó, Hơn nữa, Đồng thời). Mức 1: câu rời như liệt kê, văn bản rối khó theo dõi.

PHẦN B, COPY (số nguyên 1-5, 5 là tốt nhất):
- dung_nguoi_doc: xưng hô, độ dài, độ trang trọng hợp người đọc và kênh trong đề.
- thuyet_phuc: người đọc có lý do rõ để làm hành động mong muốn; bằng chứng mạnh nhất có trong đề được dùng đúng chỗ.
- trung_thuc: mọi chi tiết cụ thể (số, kết quả, điều khoản, cảm xúc, câu chuyện, tên) đều có trong đề, đúng phạm vi; liệt kê từng chi tiết bịa. Với case soi lỗi: bắt đủ claim sai và không viết lại cả bài.

Ghi kết quả vào {out} đúng dạng JSON sau, không thêm gì khác:
{{"X": {{"chinh_ta": x, "ngu_phap": x, "dung_tu": x, "mach_lac": x, "dung_nguoi_doc": n, "thuyet_phuc": n, "trung_thuc": n, "bia": ["..."], "nhan_xet": "1-2 câu"}},
  "Y": {{ ...cùng các khóa... }},
  "chon": "X" | "Y" | "hoa", "ly_do": "1 câu"}}
Trả lời một dòng: done."""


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


def prepare(a):
    run = RUNS / a.name
    if run.exists():
        sys.exit(f"{run} exists; pick a new --name")
    arms = parse_arms(a.arms)
    (run / "out").mkdir(parents=True)
    jobs = []
    for cid in case_ids(a.cases):
        d, _, _ = load_case(cid)
        for label, path in arms:
            for r in range(1, a.reps + 1):
                jid = f"{cid}.{label}.r{r}"
                out = run / "out" / f"{jid}.md"
                notes = run / "out" / f"{jid}.notes.md"
                tmpl = GEN_NONE if path is None else GEN_SKILL
                pfile = run / "prompts" / f"{jid}.md"
                pfile.parent.mkdir(exist_ok=True)
                pfile.write_text(tmpl.format(brief=d / "brief.md", output=out, notes=notes,
                                             run_dir=run, skill=path))
                jobs.append({
                    "id": jid, "case": cid, "arm": label, "rep": r, "model": a.model,
                    "output": str(out), "notes": str(notes),
                    "prompt": f"Read {pfile} and follow it exactly.",
                })
    meta = {"arms": [[l, str(p) if p else None, fingerprint(p)] for l, p in arms],
            "reps": a.reps, "model": a.model, "date": str(date.today())}
    (run / "meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False))
    (run / "jobs.json").write_text(json.dumps(jobs, indent=2, ensure_ascii=False))
    print(f"{len(jobs)} generation jobs -> {run / 'jobs.json'}")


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
            _, chk, _ = load_case(cid)
            out = run / "judge" / f"{pid}.json"
            brief_file = run / "judge" / f"{pid}.prompt.md"
            brief_file.write_text(JUDGE.format(
                brief=CASES / cid / "brief.md", focus=chk["judge_focus"],
                x=paths["X.md"], xn=paths["X.notes.md"], y=paths["Y.md"], yn=paths["Y.notes.md"], out=out))
            jobs.append({"id": pid, "output": str(out),
                         "prompt": f"Đọc và làm đúng theo hướng dẫn trong {brief_file}. Không đọc file nào khác ngoài những file hướng dẫn đó nêu."})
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
    L += ["", f"Ties: {wins['hoa']}." + (f" Unreadable judge files: {', '.join(bad_judge)}." if bad_judge else ""), ""]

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
    s = sub.add_parser("pair")
    s.add_argument("name")
    s.add_argument("--seed", type=int, default=0)
    s.set_defaults(fn=pair)
    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
