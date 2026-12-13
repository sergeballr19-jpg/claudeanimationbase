"""Procedural score + SFX, ducked under the dialogue → audio/mix.wav.
Everything is placed from src/timeline.json, so it follows the voice take."""
import json, os, wave, numpy as np
MUSIC = os.environ.get("MUSIC", "0") == "1"  # background score off by default (MUSIC=1 to bring it back)
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; SR = 48000
TL = json.load(open(ROOT / "src/timeline.json"))
def rd(p):
    w = wave.open(str(p)); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return a if w.getnchannels() == 1 else a.reshape(-1, 2).mean(1)
voice = rd(ROOT / "audio/voice.wav"); N = len(voice); dur = N / SR
t = np.arange(N) / SR
norm = lambda s: ''.join(c for c in s.lower() if c.isalpha())
L = {l["id"]: l for l in TL["lines"]}
def wd(i, w, n=0): return [x["s"] for x in L[i]["words"] if norm(x["w"]) == norm(w)][n]
rs = np.random.default_rng(5)
def env(n, a, r): e = np.ones(n); a = int(a * SR); r = int(r * SR); e[:a] = np.linspace(0, 1, a) if a else 1; e[n - r:] *= np.linspace(1, 0, r); return e
def add(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x));
    if j > i: buf[i:j] += x[:j - i] * g
def lp(x, a):  # one-pole lowpass, a in (0,1]
    y = np.empty_like(x); acc = 0.0
    for k in range(len(x)): acc += a * (x[k] - acc); y[k] = acc
    return y
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- score ----------
music = np.zeros(N, np.float32)
turn = wd("N8", "Aber") - .3              # minor → major at the turning point
bpm = 84; beat = 60 / bpm; bar = 4 * beat
A = [[57, 60, 64], [53, 57, 60], [48, 52, 55, 60], [55, 59, 62]]      # Am F C G
B = [[48, 52, 55, 60], [55, 59, 62, 67], [57, 60, 64], [53, 57, 60, 65]]  # C G Am F
def pad(notes, n):
    tt = np.arange(n) / SR; x = np.zeros(n)
    for m in notes:
        for det in (-.07, .07):
            f = midi(m + 12) * 2 ** (det / 12)
            x += (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt) + .12 * np.sin(6 * np.pi * f * tt))
    return x / (len(notes) * 2)
def pluck(m, n=int(.9 * SR)):
    tt = np.arange(n) / SR; f = midi(m)
    return (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 5.5)
k = 0; tb = 0.0
while tb < dur:
    major = tb >= turn; prog = B if major else A
    ch = prog[k % 4]; n = int(bar * 2 * SR)
    add(music, pad(ch, n) * env(n, .6, .8), tb, .085)
    add(music, np.sin(2 * np.pi * midi(ch[0] - 12) * np.arange(n) / SR) * env(n, .3, .6), tb, .07)   # sub
    arp = ch + [ch[1] + 12]
    for i in range(16):  # eighth-note arpeggio
        add(music, pluck(arp[i % len(arp)] + 12 + (12 if major and i % 4 == 3 else 0)), tb + i * beat / 2, .05 if not major else .065)
    if major:  # shimmer
        for i in range(4): add(music, pluck(ch[-1] + 24, int(1.6 * SR)) * .6, tb + i * bar / 2 + beat, .04)
    tb += bar * 2; k += 1
# the score breathes in at the start and swells at the end
music *= np.clip(t / .8, 0, 1) * (1 + .5 * np.clip((t - turn) / 6, 0, 1))
if not MUSIC: music[:] = 0
# heartbeat under the alarm sections
def thump(): n = int(.18 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * (55 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 18)
for a, b in [(L["N3"]["start"], L["N4"]["start"]), (wd("N5", "an"), L["N5"]["end"]), (wd("N7", "je"), L["N7"]["end"])]:
    x = a
    while x < b: add(music, thump(), x, .5); add(music, thump(), x + .22, .35); x += .75
# duck under the voice
ve = np.abs(voice); win = int(.08 * SR); ve = np.convolve(ve, np.ones(win) / win, "same")
duck = 1 - .5 * np.clip(ve / .05, 0, 1); duck = np.convolve(duck, np.ones(int(.15 * SR)) / int(.15 * SR), "same")
music *= duck

# ---------- sfx ----------
sfx = np.zeros(N, np.float32)
def noise(n): return rs.standard_normal(n).astype(np.float32)
def whoosh(l=.45):
    n = int(l * SR); x = noise(n); x = lp(x, .08) - lp(x, .01); e = np.sin(np.linspace(0, np.pi, n)) ** 2; return x * e * 2.2
def pop(f=900):
    n = int(.12 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * f * (1 + 2 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 35)
def thud(f=70, l=.35):
    n = int(l * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * f * tt * (1 + .8 * np.exp(-tt * 20))) * np.exp(-tt * 12) + lp(noise(n), .05) * np.exp(-tt * 30) * .6
def crack():
    n = int(.5 * SR); tt = np.arange(n) / SR; x = noise(n) * np.exp(-tt * 9); return (x - lp(x, .2)) * 1.2 + thud(50, .5) * .8
def chime(m, l=1.8):
    n = int(l * SR); tt = np.arange(n) / SR; f = midi(m); return (np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 2.5)
def siren(l):
    n = int(l * SR); tt = np.arange(n) / SR; f = 700 + 220 * np.sign(np.sin(2 * np.pi * 1.6 * tt)); ph = np.cumsum(2 * np.pi * f / SR)
    return (np.sin(ph) + .3 * np.sin(2 * ph)) * env(n, .05, .2) * .5
# scene cuts (match scenes.js starts)
cuts = [L["D0"]["start"] - .12, L["N1"]["start"] - .1, L["D1"]["start"] - .1, L["N2"]["start"] - .1, L["D2"]["start"] - .1, L["N3"]["start"] - .15,
        L["N4"]["start"] - .1, L["N5"]["start"] - .1, L["N6"]["start"] - .1, L["D3"]["start"] - .15, L["N7"]["start"] - .1, L["D4"]["start"] - .1,
        L["N8"]["start"] - .12, L["N9"]["start"] - .12, L["N10"]["start"] - .15, wd("N6", "Du") - .15, wd("N7", "Fiese") - .1, wd("N8", "Aber") - .15]
for c in cuts: add(sfx, whoosh(), c - .22, .16)
add(sfx, crack(), wd("N0", "weg") - .1, .45)
add(sfx, pop(1100), wd("N1", "vermisse") - .35, .35); add(sfx, pop(800), wd("N1", "ok"), .35)
add(sfx, crack() * .5, wd("N1", "ok") + .25, .25)
add(sfx, pop(1300), wd("N2", "kuschelt") + .2, .2)
add(sfx, thud(90, .3), wd("N2", "Streit") - .15, .5); add(sfx, pop(500), wd("N2", "Abwasch") - .25, .4)
add(sfx, thud(60, .4), wd("N3", "Gefahr") - .05, .6)
add(sfx, thud(120, .25), wd("N4", "baut") + .2, .4); add(sfx, siren(.6), wd("N4", "Alarmanlage") + .1, .25)
add(sfx, siren(L["N5"]["end"] - wd("N5", "an") + .2), wd("N5", "an"), .22)
add(sfx, thud(55, .5), wd("N6", "Deaktivierung") - .05, .7)
b0, b1 = wd("N6", "Du") + .05, wd("N6", "verlassen") + .3
for i in range(9): add(sfx, thud(140 + 10 * i, .15), b0 + (b1 - b0) * (i + .5) / 9, .25)
s7 = siren(L["N7"]["end"] - wd("N7", "je") + .3); s7 *= np.linspace(.15, 1, len(s7)); add(sfx, s7, wd("N7", "je"), .3)
add(sfx, pop(300), wd("D4", "stell"), .4); add(sfx, thud(200, .2), wd("D4", "ab") + .05, .5)
for i, m in enumerate([72, 76, 79, 84]): add(sfx, chime(m), wd("N9", "gebaut") + i * .09, .07)
for i in range(6): add(sfx, thud(110 - i * 8, .2), wd("N9", "Satz") + i * .28, .2)
mix = voice * 1.0 + music * .7 + sfx * .75
mix /= max(1.0, np.abs(mix).max() / .95)
st = np.stack([mix, mix], 1)
with wave.open(str(ROOT / "audio/mix.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print("mix", round(dur, 2), "s")
