#!/usr/bin/env python3
"""Arithmetic for the making-decisions skill. Standard library only.

  python3 decide.py matrix FILE.json
      {"weights": {"tech": 50, "comm": 30, "domain": 20},
       "options": {"A": {"tech": 5, "comm": 2, "domain": 2}, "B": {...}},
       "lower_is_better": ["cost"]}            # optional; scores on these are flipped (max+min-score)
      Prints weighted totals (weights normalised to 1), the margin, and for each criterion the
      weight at which the leader changes, holding the other weights' proportions.

  python3 decide.py fmea FILE.json
      [{"name": "double charge", "S": 9, "O": 4, "D": 6}, ...]
      Prints RPN = S*O*D ranked, and flags severity 9-10 as must-fix.

  python3 decide.py pareto FILE.json
      {"wrong size": 168, "colour": 97, ...}
      Prints categories ranked with share and cumulative share.
"""
import json
import sys


def totals(weights, options):
    s = sum(weights.values())
    return {o: sum(weights[c] / s * sc[c] for c in weights) for o, sc in options.items()}


def matrix(d):
    w, opts = d["weights"], d["options"]
    for c in d.get("lower_is_better", []):
        vals = [sc[c] for sc in opts.values()]
        hi, lo = max(vals), min(vals)
        for sc in opts.values():
            sc[c] = hi + lo - sc[c]
    t = totals(w, opts)
    ranked = sorted(t.items(), key=lambda kv: -kv[1])
    s = sum(w.values())
    print("weights (normalised): " + ", ".join(f"{c} {w[c] / s:.0%}" for c in w))
    for o, v in ranked:
        print(f"  {o}: {v:.2f}")
    leader = ranked[0][0]
    if len(ranked) > 1:
        print(f"leader {leader} by {ranked[0][1] - ranked[1][1]:.2f} over {ranked[1][0]}")
    print("sensitivity (weight of one criterion at which the leader changes, others keep their proportions):")
    for c in w:
        base = w[c] / s
        flips = []
        for step in range(0, 101):
            x = step / 100
            rest = 1 - base
            nw = {k: (x if k == c else (w[k] / s) * (1 - x) / rest if rest else 0) for k in w}
            tt = totals(nw, opts)
            top = max(tt, key=tt.get)
            if top != leader:
                flips.append((x, top))
        if not flips:
            print(f"  {c} (now {base:.0%}): no weight from 0% to 100% changes the leader")
        else:
            near = min(flips, key=lambda f: abs(f[0] - base))
            print(f"  {c} (now {base:.0%}): at {near[0]:.0%} the leader becomes {near[1]}")


def fmea(rows):
    for r in rows:
        r["RPN"] = r["S"] * r["O"] * r["D"]
    for r in sorted(rows, key=lambda r: -r["RPN"]):
        flag = "  MUST-FIX (severity >= 9)" if r["S"] >= 9 else ""
        print(f"{r['RPN']:5d} = {r['S']}x{r['O']}x{r['D']}  {r['name']}{flag}")


def pareto(d):
    total = sum(d.values())
    cum = 0
    print(f"total {total}")
    for k, v in sorted(d.items(), key=lambda kv: -kv[1]):
        cum += v
        print(f"{v:6} {v / total:6.1%} cum {cum / total:6.1%}  {k}")


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("matrix", "fmea", "pareto"):
        sys.exit(__doc__)
    with open(sys.argv[2]) as f:
        data = json.load(f)
    {"matrix": matrix, "fmea": fmea, "pareto": pareto}[sys.argv[1]](data)


if __name__ == "__main__":
    main()
