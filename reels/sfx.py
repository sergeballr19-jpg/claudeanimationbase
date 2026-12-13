"""Sound design for a glow reel: the voice plus subtle synthesized effects, no music.
    python3 sfx.py <reel>
Reads <reel>/vo.wav, <reel>/cues.json (written by render.mjs from the scene's cue() calls) and <reel>/meta.json;
writes <reel>/mix.wav (48 kHz stereo, -14 LUFS)."""
import subprocess, numpy as np, wave, os, sys, json

SR, VO_OFFSET = 48000, 0.4
ROOT = os.path.dirname(os.path.abspath(__file__))
reel = sys.argv[1]; D = os.path.join(ROOT, reel)
DUR = json.load(open(os.path.join(D, 'meta.json')))['duration']
rng = np.random.default_rng(7)
N = int(SR * DUR)
fx = np.zeros(N)

def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def lowpass(x, cut):
    y = np.zeros_like(x); a = np.exp(-2 * np.pi * np.broadcast_to(cut, x.shape) / SR); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc; y[i] = acc
    return y

def pop(f0=520, f1=260, d=0.07):
    n = int(SR * .25); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / .03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, d)
def tick(f=2600, d=.012):
    n = int(SR * .06); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * env(n, .0005, d)
def whoosh(L=.55):
    n = int(SR * L); t = np.arange(n) / SR
    return lowpass(rng.standard_normal(n), 300 + 2600 * np.sin(np.pi * t / L) ** 1.5) * np.sin(np.pi * t / L) ** 2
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
def click():
    return np.concatenate([tick(1800, .006), np.zeros(int(SR * .045)), tick(1300, .01)])
def crackle(L=1.2):
    n = int(SR * L); x = np.zeros(n)
    for _ in range(70):
        i = int(rng.uniform(0, 1) ** 1.6 * (n - 400)); x[i:i + 200] += rng.standard_normal(200) * np.exp(-np.arange(200) / 30) * rng.uniform(.3, 1)
    return x * np.exp(-np.arange(n) / SR / .6)
def shimmer():
    n = int(SR * 1.8); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t + p) for f, p in [(1046.5, 0), (1568, 1), (2093, 2), (3136, .5)]) * env(n, .25, .6) * .3
def coin():
    n = int(SR * .6); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1975 * t) + .6 * np.sin(2 * np.pi * 2637 * t) * (t > .07)) * env(n, .001, .16)
def clap(k=6):
    out = np.zeros(int(SR * 1.6))
    for i in range(k):
        s = int((i * .22 + rng.uniform(0, .04)) * SR); b = lowpass(rng.standard_normal(1600), 3500) * np.exp(-np.arange(1600) / 260)
        out[s:s + 1600] += b
    return out
def alarm():
    out = np.zeros(int(SR * 1.2)); t = np.arange(int(SR * .09)) / SR
    for i in range(6):
        s = int(i * .16 * SR); out[s:s + len(t)] += np.sign(np.sin(2 * np.pi * 2100 * t)) * .25 * env(len(t), .002, .05)
    return lowpass(out, 5000)
def thud():
    n = int(SR * .5); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (70 + 60 * np.exp(-t / .03)) * t) * env(n, .001, .12)
def rise(L=1.2):
    n = int(SR * L); t = np.arange(n) / SR
    return lowpass(rng.standard_normal(n), 200 + 4000 * (t / L) ** 2) * (t / L) ** 2 * np.exp(-np.maximum(0, t - L * .9) / .05)

KIND = {  # kind: (generator, level)
    'pop': (lambda: pop(), .13), 'pop2': (lambda: pop(760, 380, .05), .10), 'tick': (lambda: tick(2700, .01), .045),
    'whoosh': (lambda: whoosh(), 1.0), 'whoosh2': (lambda: whoosh(.9), .07), 'boom': (boom, .18), 'chime': (chime, .07),
    'scratch': (lambda: scratch(), .05), 'click': (click, .2), 'crackle': (lambda: crackle(), .03), 'shimmer': (shimmer, .09),
    'coin': (coin, .05), 'clap': (lambda: clap(), .06), 'alarm': (alarm, .06), 'thud': (thud, .16), 'rise': (lambda: rise(), .05),
}
cache = {}
for t, kind, gain in json.load(open(os.path.join(D, 'cues.json'))):
    gen, lvl = KIND[kind]
    sig = gen() if kind in ('whoosh', 'crackle', 'clap', 'rise', 'scratch', 'whoosh2') else cache.setdefault(kind, gen())
    i = int((t + VO_OFFSET) * SR)
    if 0 <= i < N:
        j = min(N, i + len(sig)); fx[i:j] += sig[: j - i] * lvl * gain

with wave.open(os.path.join(D, 'vo.wav')) as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768
voice = np.zeros(N); i0 = int(VO_OFFSET * SR); voice[i0:i0 + len(vo)] = vo[: N - i0]
voice /= np.max(np.abs(voice)) + 1e-9
mix = np.stack([voice * .8 + fx, voice * .8 + np.roll(fx, int(SR * .0006))], 1)
fade = np.ones(N); fl = int(SR * .9); fade[-fl:] = np.linspace(1, 0, fl) ** 2; mix *= fade[:, None]
mix /= max(1.0, np.max(np.abs(mix)) / .97)
tmp = os.path.join(D, 'premix.wav')
with wave.open(tmp, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', str(SR), os.path.join(D, 'mix.wav')], check=True)
os.remove(tmp)
print(f'{reel}/mix.wav written ({DUR}s)')
