"""Voix off (Kokoro, espagnol) -> vo/line_i.wav + vo/durations.json"""
import json, sys, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
KD = os.environ.get("KOKORO_DIR", "/tmp/claude-0/s/084684965614/scratchpad/kokoro")
KK = Kokoro(f"{KD}/kokoro-v1.0.onnx", f"{KD}/voices-v1.0.bin")
spec = json.load(open(os.path.abspath(sys.argv[1])))
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs("vo", exist_ok=True)
out = []
for i, L in enumerate(spec["vo"]):
    s, sr = KK.create(L.get("say", L["text"]), voice=spec.get("voice", "em_alex"), speed=L.get("speed", spec.get("speed", 1.1)), lang="es")
    s = np.asarray(s, dtype=np.float32)
    # trim silence
    nz = np.where(np.abs(s) > 0.01)[0]; s = s[max(0, nz[0] - 240): nz[-1] + 1200]
    sf.write(f"vo/line_{i}.wav", s, sr)
    out.append(len(s) / sr); print(i, round(len(s) / sr, 2), L["text"])
json.dump(out, open("vo/durations.json", "w"))
