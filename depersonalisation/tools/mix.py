# Mixes the dialogue (audio/voice.wav) with the sound effects (remotion/public/sfx) on word cues,
# no music, and normalises the result to -15 LUFS: remotion/public/soundtrack.wav.
# The cue list is also written to remotion/src/sfx.generated.json for reference.
import json, os, re, subprocess, wave, numpy as np
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = f'{D}/remotion/public'; SR = 48000
LINES = json.loads(re.search(r'LINES = (.*);', open(f'{D}/src/timeline.js').read()).group(1))
DUR = float(re.search(r'DURATION = ([\d.]+)', open(f'{D}/src/timeline.js').read()).group(1))
ta = lambda l, i: LINES[l]['words'][i][1]

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

# (time in s, file, gain in dB, max length in s or None, fade-out in s)
CUES = [
    (0.0, 'rain', 16, ta(1, 0) + .3, 1.0),                 # hook: rain on Mira's window
    (ta(1, 0) - .25, 'whoosh', 10, None, 0),               # room shrinks to a stage set
    (ta(3, 3) - .15, 'reveal', -5, None, 0),               # name reveal
    (ta(5, 0) - .05, 'creak', -11, None, 0),                # marionette strings
    (ta(6, 9) - .05, 'click', 6, None, 0),                 # bulb: "merkst"
    (ta(8, 2) - .03, 'pop', -7, None, 0),                  # kettle: Stress
    (ta(8, 3) - .03, 'pop', -7, None, 0),                  # bell: Angst
    (ta(8, 7) - .03, 'pop', -7, None, 0),                  # eye: Schlaf
    (ta(10, 0) - .05, 'shutter', -7, None, 0),             # camera on tripod
    (ta(12, 2) - .02, 'thump', -3, None, 0),                # feet into the floor
    (ta(12, 10) - .1, 'rain', 10, 2.4, .6),                # back in the room
    *[(ta(12, i) - .03, 'pop', -13, None, 0) for i in (11, 12, 13, 14)],  # labels
    (ta(14, 0) - .1, 'rain', 8, 1.9, .6),                  # warm room again
    (ta(14, 4) - .25, 'whoosh', 10, None, 0),              # pull back to the stage set
    (ta(14, 9) - .1, 'boom', -9, None, 0),                 # "wer schaut da zu?"
    (ta(15, 0) - .05, 'pop', -7, None, 0),                 # comment card
]

voice = load(f'{D}/audio/voice.wav')
mix = np.zeros(int((DUR + .5) * SR), np.float32); mix[:len(voice)] += voice
for at, name, db, maxlen, fade in CUES:
    s = load(f'{PUB}/sfx/{name}.mp3') * 10 ** (db / 20)
    if maxlen: s = s[:int(maxlen * SR)]
    if fade: n = int(fade * SR); s[-n:] *= np.linspace(1, 0, n)
    i = int(at * SR); s = s[:len(mix) - i]; mix[i:i + len(s)] += s
mix = mix[:int(DUR * SR)]
tmp = f'{D}/audio/premix.wav'
w = wave.open(tmp, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(mix / max(1, np.abs(mix).max() / .95), -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

# two-pass loudness normalisation to -15 LUFS, true peak -1.5 dBTP
p = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(p[p.rindex('{'):])
af = f"loudnorm=I=-15:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-ac', '2', f'{PUB}/soundtrack.wav'], check=True)
os.remove(tmp)
json.dump([{'at': round(a, 3), 'file': f'{n}.mp3', 'gainDb': g} for a, n, g, _, _ in CUES], open(f'{D}/remotion/src/sfx.generated.json', 'w'), indent=1)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{PUB}/soundtrack.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(r[r.rindex('Summary'):])
