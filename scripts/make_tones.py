"""Generate MiGPA alarm tones as 16-bit mono WAV files (28 s, under iOS's 30 s notification-sound limit).

"blast" is designed to be as loud as a phone speaker allows: square waves (highest RMS for a given peak)
at 2.6-3.2 kHz, where human hearing is most sensitive and small speakers are efficient, with no silent gaps.
Everything except "rise" is soft-limited so it sits near full scale. Run: python3 scripts/make_tones.py
"""
import math, struct, wave, os

RATE, SECONDS, CYCLE = 22050, 28, 1.5
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "tones")

def osc(kind, f, t):
    ph = (f * t) % 1.0
    if kind == "sine": return math.sin(2 * math.pi * ph)
    if kind == "square": return 1.0 if ph < 0.5 else -1.0
    if kind == "saw": return 2 * ph - 1
    if kind == "tri": return 4 * abs(ph - 0.5) - 1

def env(t, a, b, decay=False):
    if t < a or t >= b: return 0.0
    if decay: return math.exp(-4 * (t - a) / (b - a))
    fade = 0.008
    return min(1.0, (t - a) / fade, (b - t) / fade)

def sample(tone, t):
    c = t % CYCLE
    if tone == "blast":
        return env(c, 0, 0.745) * osc("square", 3150, t) + env(c, 0.75, 1.495) * osc("square", 2600, t)
    if tone == "siren":
        # frequency sweeps 600 -> 1500 -> 600 Hz; integrate phase so the sweep is smooth
        return None
    if tone == "digital":
        return sum(env(c, a, a + 0.09) for a in (0, .14, .28, .42)) * osc("square", 2048, t)
    if tone == "radar":
        return sum(env(c, a, a + 0.18) for a in (0, .25, .5)) * osc("sine", 880, t)
    if tone == "bell":
        return env(c, 0, 1.45, True) * (osc("tri", 660, t) + 0.6 * osc("sine", 990, t) + 0.3 * osc("sine", 1320, t)) / 1.9
    if tone == "rise":
        return sum(env(c, i * .33, i * .33 + .3) * osc("sine", f, t) for i, f in enumerate((523, 659, 784, 1047)))

def render(tone):
    n = RATE * SECONDS
    data, phase = [], 0.0
    for i in range(n):
        t = i / RATE
        if tone == "siren":
            c = t % CYCLE
            f = 600 + 900 * (c / 0.75 if c < 0.75 else (CYCLE - c) / 0.75)
            phase = (phase + f / RATE) % 1.0
            x = 2 * phase - 1
        else:
            x = sample(tone, t)
        data.append(x)
    peak = max(abs(x) for x in data) or 1
    gain, soft = {"rise": (0.8, False)}.get(tone, (2.2, True))
    out = []
    for x in data:
        y = x / peak
        y = math.tanh(gain * y) / math.tanh(gain) if soft else y * gain
        out.append(max(-1, min(1, y * 0.98)))
    return out

def write(tone):
    path = os.path.join(OUT, f"{tone}.wav")
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(v * 32767)) for v in render(tone)))
    return path

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for tone in ("blast", "siren", "digital", "radar", "bell", "rise"):
        print(write(tone))
