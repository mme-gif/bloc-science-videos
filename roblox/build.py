#!/usr/bin/env python3
"""Shorts Roblox-style: <story>.json -> ../videos/<out>.mp4
    python3 build.py story.json [--snap 1,5,9]      (make_vo.py story.json first)
"""
import json, os, re, shutil, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
KIT = Path(os.environ.get("ANIM_KIT", "/root/.claude/plugins/synced/8a7fa76d-26d4-44e7-bf7d-a3eb1a60dfe4_8621fb5e-c580-4a6a-8eaf-02e717c6621e/animation-skills/kit"))
story = json.load(open(sys.argv[1]))
NAME = Path(sys.argv[1]).stem
durs = json.load(open(HERE / "vo" / NAME / "durations.json"))
KEY = {w.lower() for w in story.get("keywords", [])}

# word-by-word captions spread over each line by letter count
words = []
for i, (L, d) in enumerate(zip(story["vo"], durs)):
    ws = [w for w in L["text"].replace("...", " ").split() if w.strip("¿?¡!.,")]
    wt = [len(w.strip("¿?¡!.,")) + 2 + (4 if w[-1] in ".,?!" else 0) for w in ws]
    tot, acc = sum(wt), 0.0
    nxt = story["vo"][i + 1]["t"] if i + 1 < len(story["vo"]) else story["duration"]
    for j, (w, k) in enumerate(zip(ws, wt)):
        t0 = L["t"] + d * acc / tot; acc += k
        t1 = L["t"] + d * acc / tot if j < len(ws) - 1 else min(nxt - .05, L["t"] + d + .45)
        clean = w.strip(".,")
        hi = clean.strip("¿?¡!").lower() in KEY
        words.append({"w": clean.upper() if hi else clean.lower(), "t0": round(t0, 3), "t1": round(t1, 3), "hi": hi})

spec = {k: v for k, v in story.items() if k not in ("vo", "sfx")}
spec.update(words=words, oof=story.get("oof", "oof"))
work = HERE / ".work" / NAME; shutil.rmtree(work, ignore_errors=True); (work / "vendor/three/addons").mkdir(parents=True)
head = (HERE / "kit_head.html").read_text()
html = head + (HERE / story.get("scene", "scene.js")).read_text() + "\n</script>\n</div>\n</body></html>\n"
html = html.replace("__SPEC__", json.dumps(spec, ensure_ascii=False)).replace("__DURATION__", f"{story['duration']:.3f}")
(work / "index.html").write_text(html)
shutil.copytree(KIT / "fonts", work / "fonts")
t = KIT / "node_modules/three"
shutil.copy(t / "build/three.module.js", work / "vendor/three/three.module.js")
for rel in ["environments/RoomEnvironment.js", "geometries/RoundedBoxGeometry.js", "utils/BufferGeometryUtils.js"]:
    (work / "vendor/three/addons" / rel).parent.mkdir(parents=True, exist_ok=True); shutil.copy(t / "examples/jsm" / rel, work / "vendor/three/addons" / rel)
env = dict(os.environ, NODE_PATH=str(KIT / "node_modules"))
render = ["node", str(HERE / "render.mjs"), str(work), "30", str(story["duration"])]
if "--snap" in sys.argv:
    subprocess.run(render + [str(HERE / ".snaps" / NAME), "--snap", sys.argv[sys.argv.index("--snap") + 1]], check=True, env=env); sys.exit()
silent = work / "silent.mp4"
subprocess.run(render + [str(silent)], check=True, env=env)
subprocess.run([sys.executable, str(HERE / "make_audio.py"), sys.argv[1], str(work / "mix.wav")], check=True)
out = (HERE / story["out"]).resolve()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-i", str(work / "mix.wav"), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out)], check=True)
print("done:", out)
