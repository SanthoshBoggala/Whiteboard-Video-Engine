"""Render contact sheets of cartoon assets so they can be checked by eye.

  .venv/bin/python scripts/preview_cartoon.py places  name1 name2 ... --out /tmp/places
  .venv/bin/python scripts/preview_cartoon.py icons   --extras --out /tmp/icons     (all names from pipeline/cartoon_catalog/icons.json)
  .venv/bin/python scripts/preview_cartoon.py poses   --extras --out /tmp/poses

Writes <out>_1.png, <out>_2.png, ... (20 tiles per sheet, 5 columns; poses: 32 per sheet, cropped). Renders at half size, so it takes about a minute.
"""
import argparse, json, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipeline"))
from models import EXTRA, Storyboard  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("kind", choices=["places", "icons", "poses"])
ap.add_argument("names", nargs="*")
ap.add_argument("--extras", action="store_true", help="use every name in pipeline/cartoon_catalog/<kind>.json")
ap.add_argument("--out", required=True)
a = ap.parse_args()
names = a.names or ([e["name"] for e in EXTRA[a.kind]] if a.extras else [])
if not names:
    sys.exit("no names given")

C = lambda pose="down", mood="happy": {"mood": mood, "pose": pose}
scenes = []
if a.kind == "places":
    scenes = [{"layout": "stage", "place": n, "characters": [C("point")], "items": [{"kind": "coin", "label": "item"}], "caption": n} for n in names]
elif a.kind == "poses":
    scenes = [{"layout": "stage", "place": "plain", "characters": [C(n)], "caption": n} for n in names]
else:
    for i in range(0, len(names), 4):
        g = names[i:i + 4]
        scenes.append({"layout": "stage", "place": "plain", "characters": [C()], "items": [{"kind": n, "label": n[:16]} for n in g], "caption": " ".join(g)[:44]})
sb = Storyboard.model_validate({"meta": {"theme": "cartoon"}, "scenes": [
    {"id": f"s{i + 1:03d}", "type": "CartoonScene", "narration": "x", "props": p} for i, p in enumerate(scenes)]})
t = 0
for s in sb.scenes:
    s.start_frame, s.duration_frames = t, 40
    t += 40
sb.meta.total_frames = t
tmp = Path(tempfile.mkdtemp(prefix="cartoon_prev_"))
pub = tmp / "public"
shutil.copytree(ROOT / "renderer" / "public" / "fonts", pub / "fonts")
shutil.copy(ROOT / "renderer" / "public" / "mixed.wav", pub / "mixed.wav")
(pub / "storyboard.json").write_text(sb.model_dump_json(by_alias=True))
mp4 = tmp / "prev.mp4"
subprocess.run(["npx", "remotion", "render", "src/index.ts", "Video", str(mp4), f"--public-dir={pub}", "--scale=0.5", "--concurrency=50%"],
               cwd=ROOT / "renderer", check=True, capture_output=True)
n = len(sb.scenes)
per, tile, crop = (32, "8x4", "crop=iw*0.34:ih:iw*0.33:0,") if a.kind == "poses" else (20, "5x4", "")  # poses: crop to the figure
for k in range(0, n, per):
    lo, hi = k * 40, min(k + per, n) * 40
    out = f"{a.out}_{k // per + 1}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vf",
                    f"select='eq(mod(n,40),34)*gte(n,{lo})*lt(n,{hi})',{crop}tile={tile}", "-frames:v", "1", out], check=True)
    print(out)
shutil.rmtree(tmp, ignore_errors=True)
