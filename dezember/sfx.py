"""Sound design for „31 Tage“: voice + subtle synthesized effects, no music.
Writes audio/mix.wav (48 kHz stereo). Event times are in VOICE time; the voice starts at VO_OFFSET."""
import subprocess, numpy as np, wave, os

SR, DUR, VO_OFFSET = 48000, 85.0, 0.4
ROOT = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
N = int(SR * DUR)
fx = np.zeros(N)

def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def lowpass(x, cut):  # one-pole, cut may be an array
    y = np.zeros_like(x); a = np.exp(-2 * np.pi * np.broadcast_to(cut, x.shape) / SR); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc; y[i] = acc
    return y

def add(t, sig, gain):
    i = int((t + VO_OFFSET) * SR)
    if i < 0 or i >= N: return
    j = min(N, i + len(sig)); fx[i:j] += sig[: j - i] * gain

def pop(f0=520, f1=260, d=0.07):
    n = int(SR * .25); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / .03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, d)

def tick(f=2600, d=.012):
    n = int(SR * .06); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * env(n, .0005, d)

def whoosh(L=.55):
    n = int(SR * L); t = np.arange(n) / SR
    shape = np.sin(np.pi * t / L) ** 2
    cut = 300 + 2600 * np.sin(np.pi * t / L) ** 1.5
    return lowpass(rng.standard_normal(n), cut) * shape

def boom():
    n = int(SR * 1.6); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (48 + 30 * np.exp(-t / .08)) * t) * env(n, .003, .45) + .3 * lowpass(rng.standard_normal(n), 400) * env(n, .001, .08)

def chime():
    n = int(SR * 2.2); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * t) for f, a in [(880, 1), (1318.5, .55), (1760, .3), (2637, .12)]) * env(n, .004, .7)

def scratch(L=.3):
    n = int(SR * L); t = np.arange(n) / SR
    x = rng.standard_normal(n); x = x - lowpass(x, 1800)
    return lowpass(x, 6000) * np.sin(np.pi * t / L) ** .5 * np.exp(-t / .18)

def click2():
    return np.concatenate([tick(1800, .006), np.zeros(int(SR * .045)), tick(1300, .01)])

def crackle(L=1.2):
    n = int(SR * L); x = np.zeros(n)
    for _ in range(70):
        i = int(rng.uniform(0, 1) ** 1.6 * (n - 400)); x[i:i + 200] += rng.standard_normal(200) * np.exp(-np.arange(200) / 30) * rng.uniform(.3, 1)
    return x * np.exp(-np.arange(n) / SR / .6)

def shimmer():
    n = int(SR * 1.8); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t + p) for f, p in [(1046.5, 0), (1568, 1), (2093, 2), (3136, .5)]) * env(n, .25, .6) * .3

# ---- the cue sheet (voice time) ----
for t in [4.0, 5.6, 10.9, 17.55, 21.95, 28.2, 34.0, 37.4, 39.95, 42.1, 56.4, 63.3, 67.95, 72.05, 76.6, 80.85]:
    add(t - .28, whoosh(), .06)
for t in [2.3, 3.1, 4.1, 20.6, 27.3, 27.6, 37.45, 38.8, 40.0, 41.1, 42.15, 56.6, 58.9, 64.3, 67.15, 77.4, 79.7]:
    add(t, pop(), .13)
for t in [7.8, 10.95, 13.7, 15.5, 16.45, 18.9, 30.75, 31.5, 32.1, 32.95, 36.0, 44.0, 45.6, 48.25, 50.9, 61.15, 74.0]:
    add(t, pop(760, 380, .05), .10)
for i in range(6): add(65.4 + i * .1, pop(820 + 40 * i, 420, .04), .07)
for d in range(31): add(4.05 + d * .022, tick(3200, .006), .03)            # December grid ripples in
for i in range(31): add(6.0 + 4.2 * (1 - (1 - (i + 1) / 31) ** (1 / 3)), tick(2400, .01), .045)  # path dots (easeOut)
for d in range(31): add(22.6 + (d + .3) / 31 * 3.4, tick(2900, .009), .05)  # check marks
for i in range(20): add(44.2 + i * .07, tick(3400, .006), .025)             # habit dots
for i in range(16): add(45.8 + 1.8 * (1 - (1 - (i + 1) / 16) ** (1 / 3)), tick(2200, .008), .04)  # money counter
for i in range(30): add(48.4 + 2.2 * (1 - (1 - (i + 1) / 30) ** (1 / 3)), tick(2600, .008), .035)  # TAG counter
# clock: one tick per day, eased in-out
def inv_ease(y):
    lo, hi = 0.0, 1.0
    for _ in range(40):
        m = (lo + hi) / 2; e = 4 * m ** 3 if m < .5 else 1 - (-2 * m + 2) ** 3 / 2
        lo, hi = (m, hi) if e < y else (lo, m)
    return lo
for d in range(1, 31): add(68.1 + 2.8 * inv_ease(d / 30), tick(1500 if d % 7 else 1100, .014), .07)
add(12.4, scratch(), .05); add(12.7, scratch(), .05)
add(36.45, scratch(.25), .045); add(57.6, scratch(.35), .05); add(55.0, scratch(.2), .03)
add(59.9, click2(), .22)
add(62.1, boom(), .16); add(62.1, pop(300, 150, .1), .15)
add(70.85, boom(), .22); add(70.85, chime(), .07)
for i in range(4): add(56.6 + i * .22, crackle(), .03)
for i in range(3): add(77.6 + i * .3, crackle(), .025)
add(78.9, whoosh(.9), .07)
add(81.0, shimmer(), .09); add(80.9, boom(), .08)

# ---- mix with the voice ----
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'audio', 'vo.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
vo = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
voice = np.zeros(N); i0 = int(VO_OFFSET * SR); voice[i0:i0 + len(vo)] = vo[: N - i0]
voice /= np.max(np.abs(voice)) + 1e-9
fx_l = fx.copy(); fx_r = np.roll(fx, int(SR * .0006))   # a hair of width on the effects
mix = np.stack([voice * .8 + fx_l, voice * .8 + fx_r], 1)
fade = np.ones(N); fl = int(SR * .9); fade[-fl:] = np.linspace(1, 0, fl) ** 2; mix *= fade[:, None]
mix /= max(1.0, np.max(np.abs(mix)) / .97)
tmp = os.path.join(ROOT, 'audio', 'premix.wav')
with wave.open(tmp, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', str(SR), os.path.join(ROOT, 'audio', 'mix.wav')], check=True)
os.remove(tmp)
print('audio/mix.wav written')
