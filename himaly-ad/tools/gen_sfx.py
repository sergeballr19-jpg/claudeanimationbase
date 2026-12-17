"""Procedural sound effects for the Himaly ad (numpy only, no samples)."""
import numpy as np, wave, os, sys

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/sfx"
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(SR * d)) / SR

def env(n, a=0.005, r=0.2, curve=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    d = t[-1] if n else 1
    return e * np.exp(-curve * np.maximum(0, t - a) / max(r, 1e-4) * 1.0)

def svf(x, fc, q=0.7, mode="bp"):
    """State-variable filter, fc may be an array (sweeps)."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    lp = bp = 0.0; y = np.zeros_like(x); k = 1 / q
    for i in range(len(x)):
        f = 2 * np.sin(np.pi * min(fc[i], SR * 0.22) / SR)
        hp = x[i] - lp - k * bp
        bp += f * hp; lp += f * bp
        y[i] = bp if mode == "bp" else (lp if mode == "lp" else hp)
    return y

def osc(freq, d, kind="sine"):
    f = np.broadcast_to(np.asarray(freq, float), (int(SR * d),))
    ph = 2 * np.pi * np.cumsum(f) / SR
    if kind == "sine": return np.sin(ph)
    if kind == "tri": return 2 / np.pi * np.arcsin(np.sin(ph))
    if kind == "square": return np.sign(np.sin(ph)) * 0.6
    if kind == "saw": return 2 * ((ph / (2 * np.pi)) % 1) - 1

def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak

def save(name, x, peak=0.9):
    x = norm(x, peak)
    fade = min(len(x), 200)
    x[-fade:] *= np.linspace(1, 0, fade)
    st = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def noise(d): return rng.standard_normal(int(SR * d))

# --- whoosh: band-passed noise sweeping up then down
def whoosh(d=0.45, f0=300, f1=3200, q=1.2):
    n = int(SR * d); t = np.linspace(0, 1, n)
    fc = f0 + (f1 - f0) * np.sin(np.pi * t) ** 1.5
    e = np.sin(np.pi * t) ** 2
    return svf(noise(d), fc, q) * e
save("whoosh", whoosh())
save("whoosh_fast", whoosh(0.28, 600, 5000, 1.0))
save("swoosh_low", whoosh(0.6, 120, 1400, 0.9))

# --- pop (bubble / UI pop)
def pop(f0=380, f1=1100, d=0.11):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** 0.5
    return osc(f, d) * np.exp(-t * 38) + 0.15 * svf(noise(d), 2500, 2) * np.exp(-t * 90)
save("pop", pop())
save("pop_hi", pop(700, 1700, 0.09))
save("bubble", pop(250, 900, 0.14) * 0.9)

# --- magic transform: shimmering upward arpeggio + glitter
def magic():
    d = 0.9; x = np.zeros(int(SR * d))
    notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0]
    for i, fr in enumerate(notes):
        st = int(i * 0.06 * SR); dd = d - i * 0.06; t = t_(dd)
        tone = (osc(fr, dd) + 0.4 * osc(fr * 2.01, dd) + 0.2 * osc(fr * 3.02, dd)) * np.exp(-t * 5)
        x[st:st + len(tone)] += tone[: len(x) - st]
    g = svf(noise(d), 7000, 3) * np.exp(-t_(d) * 3) * (rng.random(int(SR * d)) > 0.995) * 6
    return x + g + 0.3 * svf(noise(d), 6000, 1.5) * np.exp(-t_(d) * 4)
save("magic", magic())

# --- poof: soft noise burst with low thump
def poof():
    d = 0.5; t = t_(d)
    return svf(noise(d), 900 + 600 * np.exp(-t * 8), 0.8) * np.exp(-t * 9) + 0.8 * osc(110 * np.exp(-t * 3), d) * np.exp(-t * 14)
save("poof", poof())

# --- footstep / thud
def step(f=95, d=0.16):
    t = t_(d)
    return osc(f * np.exp(-t * 6), d) * np.exp(-t * 30) + 0.35 * svf(noise(d), 1800, 1) * np.exp(-t * 70)
save("step", step())
def thud():
    d = 0.45; t = t_(d)
    return 1.2 * osc(70 * np.exp(-t * 4), d) * np.exp(-t * 11) + 0.5 * svf(noise(d), 600, 0.8) * np.exp(-t * 25) + 0.25 * osc(160, d, "tri") * np.exp(-t * 18)
save("thud", thud())

# --- digital beep double
def beep():
    d1 = 0.07; gap = int(0.05 * SR)
    b = osc(2093, d1, "square") * env(int(SR * d1), 0.002, 0.06, 2)
    return np.concatenate([b, np.zeros(gap), b])
save("beep", beep(), 0.6)

# --- counter ticks (rolling digits)
def ticks(n=10, span=0.6):
    x = np.zeros(int(SR * (span + 0.05)))
    for i in range(n):
        st = int(i / n * span * SR); d = 0.02; t = t_(d)
        c = osc(3200 + 150 * i, d, "square") * np.exp(-t * 300)
        x[st:st + len(c)] += c
    return x
save("ticks", ticks(), 0.45)

# --- page flip
def flip():
    d = 0.32; t = t_(d); n = noise(d)
    a = svf(n, 2600 + 2000 * t / d, 0.9) * np.exp(-((t - 0.06) / 0.035) ** 2)
    b = svf(n, 1400, 0.8) * np.exp(-((t - 0.16) / 0.05) ** 2) * 0.8
    return a + b
save("flip", flip())

# --- glitch / delete
def glitch():
    d = 0.55; t = t_(d); x = np.zeros(int(SR * d)); pos = 0
    while pos < len(x):
        seg = int(SR * rng.uniform(0.015, 0.05)); kind = rng.integers(0, 3)
        if kind == 0: s = osc(rng.uniform(200, 1800), seg / SR, "square")
        elif kind == 1: s = np.sign(noise(seg / SR)) * 0.5
        else: s = osc(rng.uniform(60, 300), seg / SR, "saw")
        m = min(len(s), len(x) - pos)
        x[pos:pos + m] = s[:m] * rng.uniform(0.3, 1)
        pos += max(m, 1)
    x = np.round(x * 4) / 4
    return x * np.minimum(1, (d - t) * 8)
save("glitch", glitch(), 0.5)

def delete_bloop():
    d = 0.35; t = t_(d)
    return osc(900 * np.exp(-t * 6), d, "tri") * np.exp(-t * 7)
save("delete", delete_bloop(), 0.7)

def crumple():
    d = 0.4; x = np.zeros(int(SR * d))
    for _ in range(40):
        st = int(rng.uniform(0, 0.33) * SR); dd = rng.uniform(0.005, 0.02)
        c = svf(noise(dd), rng.uniform(1500, 6000), 2) * np.exp(-t_(dd) * 200)
        x[st:st + len(c)] += c * rng.uniform(0.3, 1)
    return x
save("crumple", crumple(), 0.6)

# --- riser + impact
def riser(d=0.8):
    t = t_(d); p = t / d
    return svf(noise(d), 300 + 6000 * p ** 2, 1.5) * p ** 2 + 0.3 * osc(200 + 900 * p ** 2, d, "saw") * p ** 3
save("riser", riser(), 0.6)
def impact():
    d = 1.2; t = t_(d)
    boom = 1.3 * osc(55 * np.exp(-t * 2.5) + 25, d) * np.exp(-t * 4)
    crack = svf(noise(d), 3000, 0.7) * np.exp(-t * 30)
    body = svf(noise(d), 400, 0.6) * np.exp(-t * 6) * 0.6
    return boom + crack + body
save("impact", impact())

# --- shine / sparkle
def shine():
    d = 0.8; t = t_(d); x = np.zeros(int(SR * d))
    for i, fr in enumerate([2637, 3136, 3951, 4699]):
        st = int(i * 0.05 * SR); dd = d - i * 0.05; tt = t_(dd)
        tone = osc(fr, dd) * np.exp(-tt * 6)
        x[st:st + len(tone)] += tone[: len(x) - st] * 0.6
    sw = svf(noise(d), 5000 + 4000 * np.sin(np.pi * t / d), 2) * np.sin(np.pi * t / d) ** 2 * 0.5
    return x + sw
save("shine", shine(), 0.55)

# --- bluetooth connect chime + sonar ping
def chime(freqs=(1046.5, 1568.0), gap=0.11, d=0.7):
    x = np.zeros(int(SR * (d + gap * len(freqs))))
    for i, fr in enumerate(freqs):
        t = t_(d); tone = (osc(fr, d) + 0.3 * osc(fr * 2, d) + 0.1 * osc(fr * 3, d)) * np.exp(-t * 6) * np.minimum(1, t * 400)
        st = int(i * gap * SR); x[st:st + len(tone)] += tone
    return x
save("connect", chime())
def ping():
    d = 0.5; t = t_(d)
    return osc(1760, d) * np.exp(-t * 9) * np.minimum(1, t * 300) + 0.3 * osc(2640, d) * np.exp(-t * 14)
save("ping", ping(), 0.5)

# --- UI blip / tick / click
def blip(f=1200):
    d = 0.06; t = t_(d)
    return osc(f + 600 * (t / d), d, "tri") * np.exp(-t * 60)
save("blip", blip(), 0.5)
save("blip_hi", blip(1700), 0.5)
def click():
    d = 0.04; t = t_(d)
    return svf(noise(d), 4000, 1.5) * np.exp(-t * 250) + 0.5 * osc(1500, d) * np.exp(-t * 200)
save("click", click(), 0.6)

# --- chart draw (rising swish)
def draw():
    d = 0.7; t = t_(d); p = t / d
    return svf(noise(d), 800 + 4000 * p, 3) * np.sin(np.pi * p) * 0.7 + 0.25 * osc(400 + 800 * p, d, "tri") * np.sin(np.pi * p)
save("draw", draw(), 0.5)

# --- cash register cha-ching
def chaching():
    d = 1.3; x = np.zeros(int(SR * d))
    # mechanical "cha"
    c = svf(noise(0.08), 2500, 0.8) * np.exp(-t_(0.08) * 60)
    x[: len(c)] += c * 0.8
    # bell "ching": inharmonic partials
    st = int(0.09 * SR); dd = d - 0.09; t = t_(dd)
    bell = np.zeros(len(t))
    for fr, a, dec in [(2093, 1, 3.5), (2637 * 1.002, 0.7, 4), (4186 * 1.01, 0.5, 5), (5274, 0.35, 7), (3322, 0.4, 5)]:
        bell += a * osc(fr, dd) * np.exp(-t * dec)
    bell *= (1 + 0.25 * np.sin(2 * np.pi * 9 * t))  # shimmer tremolo
    x[st:st + len(bell)] += bell * np.minimum(1, t * 500)
    # coins jingle
    for _ in range(14):
        s = int(rng.uniform(0.12, 0.6) * SR); ddd = 0.06
        cc = osc(rng.uniform(5000, 8000), ddd) * np.exp(-t_(ddd) * 60) * 0.25
        x[s:s + len(cc)] += cc
    return x
save("chaching", chaching())

# --- confetti burst (party popper)
def popper():
    d = 0.6; t = t_(d)
    bang = svf(noise(d), 1500, 0.6) * np.exp(-t * 40) + 0.6 * osc(140 * np.exp(-t * 10), d) * np.exp(-t * 25)
    rustle = svf(noise(d), 6000, 1) * np.exp(-t * 5) * 0.25
    return bang + rustle
save("popper", popper())

# --- cartoon "huh?" boing (question)
def boing():
    d = 0.45; t = t_(d)
    f = 300 + 120 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 4) + 200 * t
    return osc(f, d, "tri") * np.exp(-t * 6)
save("boing", boing(), 0.6)

# --- tail swish (goldfish swim)
save("splash", svf(noise(0.35), 1800, 0.7) * np.exp(-t_(0.35) * 12), 0.5)
print("ok")
