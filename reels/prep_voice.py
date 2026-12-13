"""Prepare a reel's voice: word timestamps (faster-whisper) and, if needed, extra breathing room between
sentences so the finished video lands on a target length.
    python3 prep_voice.py <reel> [--target 60]
reads <reel>/vo_raw.mp3, writes <reel>/vo.wav and <reel>/words.json ([[start, end, word], ...])."""
import sys, json, subprocess, os, numpy as np
from faster_whisper import WhisperModel

SR = 48000
VO_OFFSET, TAIL = 0.4, 1.6
reel = sys.argv[1]
target = float(sys.argv[sys.argv.index('--target') + 1]) if '--target' in sys.argv else 60.0
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), reel)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(d, 'vo_raw.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.float32).copy()
a16 = a[::3]  # 16 kHz for whisper
m = WhisperModel('small', compute_type='int8')
segs, _ = m.transcribe(a16, language='de', word_timestamps=True)
words = [[w.start, w.end, w.word.strip()] for s in segs for w in s.words]
# trust the audio's real end, not whisper's
last = len(a) / SR
nz = np.nonzero(np.abs(a) > 0.01)[0]; voice_end = nz[-1] / SR if len(nz) else last

need = target - VO_OFFSET - TAIL - voice_end
gaps = [i for i in range(len(words) - 1) if words[i][2][-1:] in '.?!:' and words[i + 1][0] - words[i][1] > 0.05]
extra = max(0.0, need) / max(1, len(gaps))
extra = min(extra, 0.9)
print(f'{reel}: voice {voice_end:.2f}s, target video {target}s, {len(gaps)} sentence gaps, +{extra:.2f}s each')

pieces, cut, shift, out_words = [], 0, 0.0, []
shifts = {}
for i in gaps:
    mid = (words[i][1] + words[i + 1][0]) / 2
    j = int(mid * SR); pieces.append(a[cut:j]); pieces.append(np.zeros(int(extra * SR), dtype=np.float32)); cut = j
pieces.append(a[cut:])
b = np.concatenate(pieces)
gi = 0
for k, w in enumerate(words):
    out_words.append([round(w[0] + shift, 3), round(w[1] + shift, 3), w[2]])
    if gi < len(gaps) and gaps[gi] == k: shift += extra; gi += 1
# trim trailing silence to voice end + 0.3 s
end = int((voice_end + shift + 0.3) * SR); b = b[:end]
import wave
with wave.open(os.path.join(d, 'vo.wav'), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(b, -1, 1) * 32767).astype('<i2').tobytes())
json.dump(out_words, open(os.path.join(d, 'words.json'), 'w'), ensure_ascii=False)
meta = {'voice_seconds': round(len(b) / SR, 3), 'duration': round(VO_OFFSET + voice_end + shift + TAIL, 2)}
json.dump(meta, open(os.path.join(d, 'meta.json'), 'w'))
print(meta)
print(' '.join(f'{w[0]:.2f}:{w[2]}' for w in out_words))
