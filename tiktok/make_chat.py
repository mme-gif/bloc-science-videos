import json, os, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
EMO = "/home/claude/emo/package/img/google/64"
FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
FONTB = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
f_msg = ImageFont.truetype(FONT, 46)
f_ban = ImageFont.truetype(FONTB, 52)

spec = json.load(open(sys.argv[1]))
out = sys.argv[2]
work = out + "_frames"
os.makedirs(work, exist_ok=True)

EMO_RE = re.compile("([\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50\u2705]\ufe0f?)")

def emoji_img(ch, size):
    code = "-".join(f"{ord(c):04x}" for c in ch if ord(c) != 0xFE0F)
    for name in (code, code + "-fe0f"):
        p = f"{EMO}/{name}.png"
        if os.path.exists(p):
            return Image.open(p).convert("RGBA").resize((size, size), Image.LANCZOS)
    return None

def tokens(text):
    return [t for t in EMO_RE.split(text) if t]

def measure(text, font):
    w = 0
    for t in tokens(text):
        w += font.size + 6 if EMO_RE.fullmatch(t) else font.getlength(t)
    return w

def draw_rich(img, d, xy, text, font, fill):
    x, y = xy
    for t in tokens(text):
        if EMO_RE.fullmatch(t):
            e = emoji_img(t, font.size)
            if e: img.alpha_composite(e, (int(x), int(y + 4)))
            x += font.size + 6
        else:
            d.text((x, y), t, font=font, fill=fill)
            x += font.getlength(t)

def wrap(text, font, maxw):
    lines = []
    for para in text.split("\n"):
        if not para:
            lines.append(""); continue
        cur = ""
        for word in para.split(" "):
            test = (cur + " " + word).strip()
            if measure(test, font) <= maxw: cur = test
            else:
                lines.append(cur); cur = word
        lines.append(cur)
    return lines

LH = 64
def msg_height(m):
    lines = wrap(m["text"], f_msg, 640 if m["who"] == "user" else 820)
    return len(lines) * LH + (60 if m["who"] == "user" else 30), lines

def render(msgs):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(img)
    # chat, bottom-anchored when it overflows
    blocks = [(m, *msg_height(m)) for m in msgs]
    total = sum(h + 50 for _, h, _ in blocks)
    top, bottom = 600, 1700
    y = top if total <= bottom - top else bottom - total
    for m, h, lines in blocks:
        if m["who"] == "user":
            tw = max(measure(l, f_msg) for l in lines)
            bx2 = W - 90 - tw - 70
            if y > top - 30:
                d.rounded_rectangle([bx2, y, W - 90, y + h], radius=48, fill=(27, 58, 110))
                for i, l in enumerate(lines):
                    draw_rich(img, d, (bx2 + 35, y + 28 + i * LH), l, f_msg, (235, 240, 255))
        else:
            for i, l in enumerate(lines):
                if y + 15 + i * LH > top - 30:
                    draw_rich(img, d, (110, y + 15 + i * LH), l, f_msg, (235, 235, 235))
        y += h + 50
    # mask above chat area so scrolled text doesn't touch banner
    d.rectangle([0, 0, W, top - 30], fill=(0, 0, 0))
    # banner
    bw = measure(spec["banner"], f_ban) + 80
    bx = (W - bw) / 2
    d.rectangle([bx, 300, bx + bw, 470], fill=(255, 255, 255))
    draw_rich(img, d, (bx + 40, 355), spec["banner"], f_ban, (10, 10, 10))
    return img.convert("RGB")

# voices
from kokoro_onnx import Kokoro
KK = Kokoro("/home/claude/kokoro/kokoro-v1.0.onnx", "/home/claude/kokoro/voices-v1.0.bin")
SR = 24000
def speak(m):
    txt = m.get("say") or EMO_RE.sub("", m["text"]).replace("\n", " ")
    if m["who"] == "user":
        s, _ = KK.create(txt, voice=spec.get("kid_voice", "ef_dora"), speed=1.05, lang="es")
        # pitch up to sound like a child, same length
        import librosa
        s = librosa.effects.pitch_shift(s.astype(np.float32), sr=SR, n_steps=spec.get("kid_pitch", 4))
    else:
        s, _ = KK.create(txt, voice=spec.get("ai_voice", "em_alex"), speed=1.1, lang="es")
    return np.asarray(s, dtype=np.float64)

timeline = []   # (msgs, duration)
events = []     # (time, kind, samples)
shown = []
t = 0.0
for m in spec["messages"]:
    v = speak(m); vd = len(v) / SR
    if m["who"] == "user":
        shown.append(dict(m))
        events.append((t, "pop", None)); events.append((t + 0.15, "voice", v))
        d = 0.15 + vd + m.get("pause", 0.35)
        timeline.append(([dict(x) for x in shown], d)); t += d
    else:
        words = m["text"].split(" ")
        cur = dict(m); shown.append(cur)
        events.append((t, "voice", v))
        n = len(words); step = max(1, n // 20)
        ks = list(range(step, n + step, step)); per = max(0.05, vd * 0.9 / len(ks))
        for k in ks:
            cur["text"] = " ".join(words[:k])
            timeline.append(([dict(x) for x in shown], per)); t += per
        cur["text"] = m["text"]
        rest = max(0.2, vd - per * len(ks)) + m.get("pause", 0.35)
        timeline.append(([dict(x) for x in shown], rest)); t += rest
t_end = t + spec.get("end_hold", 0.8)
timeline[-1] = (timeline[-1][0], timeline[-1][1] + spec.get("end_hold", 0.8))

concat = []
for i, (msgs, dur) in enumerate(timeline):
    p = f"{work}/{i:04d}.png"
    render(msgs).save(p)
    concat.append(f"file '{p}'\nduration {dur:.3f}")
concat.append(f"file '{work}/{len(timeline)-1:04d}.png'")
open(f"{work}/list.txt", "w").write("\n".join(concat))

audio = np.zeros(int(SR * (t_end + 0.5)))
pt = np.arange(int(SR * 0.09)) / SR
popw = np.sin(2 * np.pi * (900 - 3000 * pt) * pt) * np.exp(-pt * 45) * 0.35
for s, kind, v in events:
    w = popw if kind == "pop" else v / (np.abs(v).max() + 1e-9) * 0.85
    a = int(s * SR); seg = w[: len(audio) - a]; audio[a:a + len(seg)] += seg
with wave.open(f"{work}/a.wav", "w") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())

subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{work}/list.txt",
                "-i", f"{work}/a.wav", "-vf", f"fps={FPS},format=yuv420p", "-c:v", "libx264", "-preset", "veryfast",
                "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-shortest", "-movflags", "+faststart", out], check=True)
print("total", round(t_end, 1), "s")
