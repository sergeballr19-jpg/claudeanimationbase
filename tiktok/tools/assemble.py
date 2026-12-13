"""Cut the two ElevenLabs takes into lines, interleave them as a dialogue and
write audio/voice.wav + src/timeline.json (word-level timings on the final timeline).
Usage: python tools/assemble.py <words.json from whisper (narr)>"""
import json, subprocess, sys, numpy as np
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SR = 48000

NARR = [  # canonical caption text, word counts must match the takes
 "Warum stößt du manchmal genau die Menschen weg, die dir am meisten bedeuten?",
 "Ach nein? Sie schreibt: „Ich vermisse dich.“ Und du antwortest: „ok.“",
 "Und letzten Freitag? Sie kuschelt sich an dich … und du fängst plötzlich Streit an. Wegen dem Abwasch.",
 "Weil dein Gehirn Nähe mit Gefahr verwechselt.",
 "Wer früh gelernt hat, dass man sich auf Nähe nicht verlassen kann, baut sich eine Alarmanlage.",
 "Und die schlägt genau dann an, wenn es schön wird.",
 "Bindungsforscher nennen das Deaktivierung. Du gehst auf Abstand, bevor dich jemand verlassen kann.",
 "Genau. Und das Fiese: Je mehr dir jemand bedeutet, desto lauter wird der Alarm.",
 "Gar nicht. Aber du kannst ihn aussprechen. Sag einfach: „Ich merke, ich zieh mich gerade zurück. Das liegt nicht an dir.“",
 "Dieser eine Satz ist mutiger als jede Mauer, die du je gebaut hast.",
 "Und die Person, an die du gerade denkst … die wartet noch.",
]
DU = ["Mach ich doch gar nicht.", "Ich war halt müde!", "Okay … aber warum mach ich das?",
      "Ich schütze mich also … indem ich alles kaputt mache?", "Und wie stell ich das ab?"]
ORDER = ["N0","D0","N1","D1","N2","D2","N3","N4","N5","N6","D3","N7","D4","N8","N9","N10"]
# extra breath (s) inserted BEFORE a line: dramatic pauses
BREATH = {"D0":0.05,"N3":0.15,"N5":0.1,"D3":0.2,"N8":0.25,"N9":0.2,"N10":0.45}
DU_WORDS = [["Mach",0.08,0.24],["ich",0.32,0.4],["doch",0.48,0.56],["gar",0.64,0.8],["nicht.",0.88,1.24],
 ["Ich",1.497,1.52],["war",1.6,1.68],["halt",1.8,1.92],["müde!",2,2.68],
 ["Okay…",3.464,3.76],["aber",4,4.24],["warum",4.56,4.88],["mach",4.96,5.04],["ich",5.12,5.2],["das?",5.28,5.8],
 ["Ich",6.293,6.32],["schütze",6.44,6.72],["mich",6.773,6.88],["also…",6.96,7.68],["indem",7.76,7.92],["ich",8.04,8.16],["alles",8.24,8.48],["kaputt",8.64,8.96],["mache?",9,9.48],
 ["Und",9.76,10.16],["wie",10.24,10.32],["stell",10.44,10.56],["ich",10.6,10.64],["das",10.72,10.88],["ab?",10.96,11.44]]

def toks(s):  # caption tokens: words; standalone "…" glued to the previous word
    out = []
    for t in s.split():
        if t == "…" and out: out[-1] += "…"
        else: out.append(t)
    return out

def load(path):
    raw = subprocess.run(["ffmpeg","-v","error","-i",str(path),"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def split(lines, words, audio, dur):
    out, i = [], 0
    spans = []
    for ln in lines:
        n = len(toks(ln)); spans.append(words[i:i+n]); i += n
    assert i == len(words), (i, len(words))
    for k, (ln, ws) in enumerate(zip(lines, spans)):
        s, e = ws[0][1], ws[-1][2]
        prev_e = spans[k-1][-1][2] if k else 0.0
        nxt_s = spans[k+1][0][1] if k+1 < len(spans) else dur
        a = max(prev_e + 0.02, s - 0.12) if k else 0.0
        b = min(nxt_s - 0.04, e + 0.30)
        seg = audio[int(a*SR):int(b*SR)].copy()
        f = int(0.012*SR); seg[:f] *= np.linspace(0,1,f); seg[-f:] *= np.linspace(1,0,f)
        out.append(dict(text=ln, audio=seg, words=[[w, ws_-a, we-a] for (_,ws_,we),w in zip(ws, toks(ln))]))
    return out

wj = json.load(open(sys.argv[1]))
narr_words = next(v for k,v in wj.items() if k.endswith("narr.mp3"))
na, da = load(ROOT/"audio/narr.mp3"), load(ROOT/"audio/du.mp3")
N = split(NARR, narr_words, na, len(na)/SR)
D = split(DU, DU_WORDS, da, len(da)/SR)
t, chunks, lines = 0.0, [], []
for key in ORDER:
    src = N if key[0]=="N" else D
    L = src[int(key[1:])]
    t += BREATH.get(key, 0.0)
    gain = 1.0 if key[0]=="N" else 1.12
    pad = int(round(t*SR)) - sum(len(c) for c in chunks)
    if pad > 0: chunks.append(np.zeros(pad, np.float32))
    chunks.append(L["audio"]*gain)
    lines.append(dict(id=key, who="narr" if key[0]=="N" else "du", start=round(t,3), end=round(t+len(L["audio"])/SR,3),
                      text=L["text"], words=[dict(w=w, s=round(t+s,3), e=round(t+e,3)) for w,s,e in L["words"]]))
    t += len(L["audio"])/SR + 0.06
tail = np.zeros(int(2.2*SR), np.float32)
voice = np.concatenate(chunks + [tail])
import wave
with wave.open(str(ROOT/"audio/voice.wav"),"wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(voice,-1,1)*32767).astype(np.int16).tobytes())
TEMPO = 1.10  # snappier delivery, pitch preserved
subprocess.run(["ffmpeg","-v","error","-y","-i",str(ROOT/"audio/voice.wav"),"-af",f"atempo={TEMPO}",str(ROOT/"audio/voice_fast.wav")],check=True)
(ROOT/"audio/voice_fast.wav").replace(ROOT/"audio/voice.wav")
for L in lines:
    L["start"]=round(L["start"]/TEMPO,3); L["end"]=round(L["end"]/TEMPO,3)
    for w in L["words"]: w["s"]=round(w["s"]/TEMPO,3); w["e"]=round(w["e"]/TEMPO,3)
dur = len(voice)/SR/TEMPO
(ROOT/"src").mkdir(exist_ok=True)
json.dump(dict(duration=round(dur,3), lines=lines), open(ROOT/"src/timeline.json","w"), ensure_ascii=False, indent=1)
for L in lines: print(f'{L["id"]:4} {L["start"]:6.2f}-{L["end"]:6.2f}  {L["text"]}')
print("duration", round(dur,2))
