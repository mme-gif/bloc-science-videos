"""Mix: voice lines + synthesized SFX + light music loop -> wav (48 kHz stereo)."""
import json, sys
import numpy as np, soundfile as sf
from pathlib import Path
HERE = Path(__file__).resolve().parent
story = json.load(open(sys.argv[1])); out = sys.argv[2]
SR = 48000; N = int(story["duration"] * SR) + SR
NAME = Path(sys.argv[1]).stem
S = story["scenes"]; HITS = story.get("hits", []); T_PUNCH = S["s3"] + 2.3; T_POKE = S["s6"] + 1.75; T_POP = T_POKE + .12
rng = np.random.default_rng(1)
mix = np.zeros(N); voice = np.zeros(N)
def at(buf, t, x, g=1.0):
    i = int(t * SR); x = x[: max(0, N - i)]; buf[i:i + len(x)] += g * x
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=.005, r=None):
    t = tt(d); e = np.minimum(1, t / a); return e * np.exp(-t / (r or d / 4))
def lp(x, k):  # one-pole low-pass
    y = np.zeros_like(x); v = 0.0
    for i in range(len(x)): v += k * (x[i] - v); y[i] = v
    return y
def thump(big=1.0):
    d = .45; t = tt(d); f = 160 * np.exp(-t * 18) + 45
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .002, .12)
    crack = lp(rng.standard_normal(len(t)), .35) * env(d, .001, .03)
    return (body * 1.0 + crack * .9) * big
def whoosh(d=.45, up=True):
    t = tt(d); n = rng.standard_normal(len(t)); k = np.linspace(.02, .25, len(t)) if up else np.linspace(.25, .02, len(t))
    y = np.zeros_like(n); v = 0.0
    for i in range(len(n)): v += k[i] * (n[i] - v); y[i] = v
    return y * np.sin(np.pi * t / d) ** 2 * 1.2
def chime(base=660, steps=(0, 4, 7, 12), gap=.06):
    y = np.zeros(int((gap * len(steps) + .6) * SR))
    for j, s in enumerate(steps):
        f = base * 2 ** (s / 12); t = tt(.5); n = (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * env(.5, .003, .15)
        i = int(j * gap * SR); y[i:i + len(n)] += n * .5
    return y
def fire(d=1.4):
    t = tt(d); n = lp(rng.standard_normal(len(t)), .08) * (1 + .5 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .3)
    return n * 1.6
def pop():
    d = .25; t = tt(d); f = 900 * np.exp(-t * 25) + 200
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .001, .05)
def crowd(d, g=1.0):
    t = tt(d); n = lp(lp(rng.standard_normal(len(t)), .12), .3) * (1 + .3 * np.sin(2 * np.pi * 3.3 * t + 1)) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .8)
    return n * 3 * g
# voice
from math import gcd
for i, L in enumerate(story["vo"]):
    v, sr = sf.read(str(HERE / "vo" / NAME / f"line_{i}.wav"))
    if v.ndim > 1: v = v.mean(1)
    # resample 24k -> 48k (linear)
    x = np.interp(np.arange(int(len(v) * SR / sr)) * sr / SR, np.arange(len(v)), v)
    at(voice, L["t"], x, 1.0)
def boing(h=1.0):
    d = .32; t = tt(d); f = 260 + 520 * h * (t / d) ** .7
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .004, .12) * (1 + .3 * np.sin(2 * np.pi * 28 * t))
def rumble(d=.9):
    t = tt(d); n = lp(lp(rng.standard_normal(len(t)), .03), .05) * 8 * np.minimum(1, t / .01) * np.exp(-t / (d / 3))
    th = thump(1.2); m = max(len(t), len(th)); y = np.zeros(m); y[:len(n)] += n; y[:len(th)] += th
    return y
def fall(d=.65):
    t = tt(d); f = 1800 - 1300 * (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .03) * .6
EDL = story.get("edl")
def real(tau):  # story time of the original cut -> time in the long cut (None if that moment is cut out)
    if not EDL: return tau
    for sg in EDL:
        if "old" in sg and sg["old"] <= tau < sg["old"] + sg["len"]: return sg["at"] + tau - sg["old"]
    return None
def atS(buf, tau, x, g=1.0):
    r = real(tau)
    if r is not None: at(buf, r, x, g)
SFX = dict(whoosh=whoosh, thump=thump, chime=chime, pop=pop, crowd=crowd, fire=fire, boing=boing, rumble=rumble, fall=fall)
# sfx
if "sfx" in story:
    for ev in story["sfx"]:
        t0, kind, g, *args = ev
        if kind == "chime" and args: args = [args[0], tuple(args[1])] if len(args) > 1 else args
        atS(mix, t0, SFX[kind](*args), g)
else:
  for t0 in [S["s2"] + .25, S["s3"] + .35, S["s4"] + 1.0, S["s5"] + .3]: atS(mix, t0 - .1, whoosh(.35), .2)
  atS(mix, S["s3"] + .2, fire(1.6), .15)
  atS(mix, T_PUNCH - .3, whoosh(.32), .35); atS(mix, T_PUNCH, thump(1.3), .9); atS(mix, T_PUNCH, crowd(1.0, 1.0), .2)
  atS(mix, T_PUNCH + .7, thump(.6), .6)
  atS(mix, S["s4"] + 1.0, chime(660), .55)
  for j, h in enumerate(HITS):
      atS(mix, h - .2, whoosh(.22), .2); atS(mix, h, thump(.9), .75); atS(mix, h + .05, chime(660 * 2 ** (j * 3 / 12), (0, 7, 12)), .4)
  atS(mix, T_POKE, pop(), .5); atS(mix, T_POP, thump(.7), .6); atS(mix, T_POP + .05, chime(880, (0, 4, 7, 12, 16)), .3)
  atS(mix, T_POP, crowd(1.8, 1.0), .25)
for ev in story.get("sfx_new", []):
    t0, kind, g, *args = ev
    if kind == "chime" and len(args) > 1: args = [args[0], tuple(args[1])]
    at(mix, t0, SFX[kind](*args), g)
# music: simple bouncy loop, 120 bpm
bpm = 120; beat = 60 / bpm; music = np.zeros(N)
roots = [55, 55 * 2 ** (5 / 12), 55 * 2 ** (3 / 12), 55 * 2 ** (7 / 12)]
nb = int(story["duration"] / beat) + 1
for b in range(nb):
    t0 = b * beat; root = roots[(b // 4) % 4]
    at(music, t0, thump(.5)[: int(.3 * SR)], .35 if b % 2 == 0 else .0)
    if b % 2 == 1: at(music, t0, lp(rng.standard_normal(int(.12 * SR)), .6) * env(.12, .001, .03), .25)
    for k in (0, .5):
        tb = tt(beat / 2 * .9); at(music, t0 + k * beat, np.sign(np.sin(2 * np.pi * root * 2 * tb)) * env(beat / 2 * .9, .005, .12) * .3, .35)
    for k, s in enumerate((12, 16, 19, 24)):
        f = root * 4 * 2 ** (s / 12); tb = tt(.12); at(music, t0 + k * beat / 4, np.sin(2 * np.pi * f * tb) * env(.12, .002, .04), .12)
music = lp(music, .5)
# duck music + sfx under voice
venv = np.convolve(np.abs(voice), np.ones(4800) / 4800, mode="same"); duck = 1 - .75 * np.clip(venv / (venv.max() * .3 + 1e-9), 0, 1)
fade = np.minimum(1, np.minimum(np.arange(N) / (SR * .3), (story["duration"] * SR - np.arange(N)) / (SR * 1.2))).clip(0, 1)
y = (voice * 1.6 + (mix * .5 + music * .35) * duck) * fade
y = np.tanh(y / max(1e-6, np.percentile(np.abs(y), 99.9)) * .9) * .92
y = y[: int(story["duration"] * SR)]
sf.write(out, np.stack([y, y], 1), SR)
print("audio:", out)
