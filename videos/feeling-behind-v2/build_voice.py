import json, subprocess
W = json.load(open('raw/words_raw.json'))
words = [w for w in W if not w['text'].startswith('[') and not w['text'].endswith(']') and w['text'] != '...']
LEAD = 0.3
cuts = [(2.35,0.6),(5.28,0.6),(6.77,0.15),(8.10,0.15),(9.96,0.5),(13.75,0.6),(16.0,0.3),(18.18,0.6),(19.4,0.35),(20.9,0.6),(24.44,0.9)]
def shift(t): return LEAD + t + sum(d for c,d in cuts if t > c)
out = [{'w': w['text'], 's': round(shift(w['start']),3), 'e': round(shift(w['end']),3)} for w in words]
json.dump(out, open('src/words.json','w'), indent=0)
# audio: split at cuts and insert silence
pts = [0]+[c for c,_ in cuts]+[26.75]
parts=[]; filt=[]
for i in range(len(pts)-1):
    filt.append(f"[0:a]atrim={pts[i]}:{pts[i+1]},asetpts=PTS-STARTPTS[a{i}]")
    parts.append(f"[a{i}]")
    if i < len(cuts):
        filt.append(f"anullsrc=r=44100:cl=mono,atrim=0:{cuts[i][1]}[s{i}]"); parts.append(f"[s{i}]")
filt.append(f"anullsrc=r=44100:cl=mono,atrim=0:{LEAD}[lead]")
filt.append("[lead]"+''.join(parts)+f"concat=n={len(parts)+1}:v=0:a=1,aresample=48000[out]")
subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i','raw/voice.mp3','-filter_complex',';'.join(filt),'-map','[out]','-ac','1','public/voice.wav'],check=True)
print(out[-1], len(out))
