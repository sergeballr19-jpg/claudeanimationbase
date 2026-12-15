# SFX cue list for the NIVEA MEN ad; writes sfx_mix.wav and audio_final.wav (voice + SFX)
import subprocess
W=-0.25
cues=[
 ('pop',2.43,-12),('whoosh',2.78+W,-10),('pop',2.95,-13),('typing',3.15,-12),('click',3.70,-8),
 ('whoosh',3.90+W,-12),('sparkle',5.40,-4),
 ('whoosh',5.98+W,-15),('pop',6.0,-11),('pop',6.63,-11),('pop',7.18,-11),('pop',7.9,-11),
 ('pop',9.15,-10),('sparkle',9.2,-7),
 ('whoosh',11.3+W,-15),('whoosh',11.55+W,-9),
 ('pop',13.03,-11),('cash',12.95,-9),
 ('whoosh',14.62+W,-10),('whoosh',15.77+W,-12),('stamp',16.42,-7),('cash',16.2,-8),('sparkle',16.55,-6),
 ('whoosh',18.15+W,-10),('sparkle',18.3,-3),('sparkle',19.8,-8),('whoosh',20.9+W,-14),
 ('pop',21.45,-13),('pop',21.7,-13),('pop',22.4,-10),('click',23.25,-8),('sparkle',23.35,-7),
]
args=['ffmpeg','-y','-v','error']
for f,_,_ in cues: args+=['-i',f'../nivea/sfx/{f}.wav']
fc=''
for i,(f,t,g) in enumerate(cues):
    norm={'sparkle':13,'pop':5,'click':5}.get(f,0)
    fc+=f'[{i}:a]volume={g+norm}dB,adelay={int(t*1000)}|{int(t*1000)}[a{i}];'
fc+=''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,atrim=0:24[out]'
subprocess.run(args+['-filter_complex',fc,'-map','[out]','-ar','48000','sfx_mix.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','vo.wav','-i','sfx_mix.wav','-filter_complex',
 '[0:a]aformat=channel_layouts=stereo,apad=whole_dur=24,asplit[v][sc];[1:a][sc]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=250[s];'
 '[v][s]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:24[o]','-map','[o]','-ar','48000','audio_final.wav'],check=True)
