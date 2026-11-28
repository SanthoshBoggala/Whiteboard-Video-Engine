"""Post-render checker: output/<name>/storyboard.json (+ final_video.mp4) -> check_report.txt + contact_sheet.png.
Flags what hurt retention on our own videos: a slow opening, long scenes, a late subscribe ask. Free, no AI."""
import math
import re
import subprocess
import sys
from pathlib import Path

from common import OUTPUT
from models import Storyboard

NUM = re.compile(r"\d|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|percent)\b", re.I)
PROMISE = re.compile(r"by the end of this video|in this video|you will (?:see|learn|know)|you'll (?:see|learn|know)", re.I)
MAX_SCENE, MAX_SCENE_OPENING, OPENING, SUB_BY = 12, 8, 80, 150  # seconds


def check(sb: Storyboard) -> list[str]:
    fps, out = sb.meta.fps, []
    words = " ".join(sc.narration for sc in sb.scenes).split()
    first = re.split(r"(?<=[.!?])\s", " ".join(words))[0].split()
    if len(first) > 15:
        out.append(f"opening sentence is {len(first)} words (max 15): lead with the number")
    if not NUM.search(" ".join(words[:15])):
        out.append("no number in the first 15 words")
    head = " ".join(words[:60])
    m_p, m_n = PROMISE.search(head), NUM.search(head)
    if m_p and (not m_n or m_p.start() < m_n.start()):
        out.append("a promise (\"by the end of this video...\") comes before the first number")
    for i, sc in enumerate(sb.scenes):
        t, d = sc.start_frame / fps, sc.duration_frames / fps
        if d > MAX_SCENE or (t < OPENING and d > MAX_SCENE_OPENING):
            out.append(f"scene {i} at {int(t // 60)}:{int(t % 60):02d} lasts {d:.1f}s (max {MAX_SCENE_OPENING if t < OPENING else MAX_SCENE}s): split it or add a visual")
        if i >= 2 and sc.props.get("place") and len({s.props.get("place") for s in sb.scenes[i - 2:i + 1]}) == 1:
            out.append(f"scene {i}: same place '{sc.props['place']}' three scenes in a row")
    sub = next((sc.start_frame / fps for sc in sb.scenes if "subscribe" in sc.narration.lower()), None)
    if sub is None:
        out.append("no subscribe line")
    elif sub > SUB_BY and sb.meta.total_frames / fps > 240:
        out.append(f"first subscribe ask at {int(sub // 60)}:{int(sub % 60):02d}: add one right after the first payoff (before 2:30)")
    return out


def contact_sheet(video: Path, dest: Path, secs: float, every: int = 15) -> None:
    n = math.ceil(secs / every)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(video), "-vf", f"fps=1/{every},scale=480:-1,tile=4x{math.ceil(n / 4)}",
                    "-frames:v", "1", str(dest)], check=True)


def main():
    sb = Storyboard.model_validate_json((OUTPUT / "storyboard.json").read_text())
    if sb.meta.theme.endswith("shorts"):
        return print("check: Shorts skipped")
    problems = check(sb)
    video = OUTPUT / "final_video.mp4"
    if video.exists():
        try:
            contact_sheet(video, OUTPUT / "contact_sheet.png", sb.meta.total_frames / sb.meta.fps)
        except Exception as e:
            problems.append(f"(contact sheet failed: {str(e)[:80]})")
    text = "\n".join(f"- {p}" for p in problems) or "no problems found"
    (OUTPUT / "check_report.txt").write_text(text + "\n")
    print("check report:\n" + text)


if __name__ == "__main__":
    sys.exit(main())
