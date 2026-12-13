"""Check both installed clients' local discovery without generating a response."""

import json
import pathlib
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parents[2]
name = "creative-previs"
if "claude" in sys.argv or len(sys.argv) == 1:
    c = subprocess.run(
        ["claude", "plugin", "validate", str(root / "plugins/mtr")],
        capture_output=True,
        text=True,
        check=True,
    )
    assert "mtr:" + name in c.stdout + c.stderr
    print("Claude Code plugin OK")
if "codex" in sys.argv or len(sys.argv) == 1:
    proc = subprocess.Popen(
        ["codex", "app-server"],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        text=True,
        stderr=subprocess.DEVNULL,
    )

    def send(method, params, num):
        print(
            json.dumps(dict(method=method, id=num, params=params)),
            file=proc.stdin,
            flush=True,
        )
        for line in proc.stdout:
            r = json.loads(line)
            if r.get("id") == num:
                if "error" in r:
                    raise RuntimeError(r["error"])
                return r["result"]
        raise RuntimeError("app server stopped")

    try:
        send(
            "initialize", {"clientInfo": {"name": "skill_test", "version": "1.0.0"}}, 1
        )
        results = send("skills/list", {"cwds": [str(root)], "forceReload": True}, 2)
        found = [
            s
            for item in results["data"]
            for s in item["skills"]
            if s["name"].split(":")[-1] == name
        ]
        print("Codex", [(s["name"], s.get("scope"), s.get("path")) for s in found])
        assert any(s["enabled"] and s["scope"] == "repo" for s in found)
    finally:
        proc.terminate()
        proc.wait(timeout=10)
