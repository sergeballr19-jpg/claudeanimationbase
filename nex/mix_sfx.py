# SFX cue list for the NIVEA MEN ad; writes sfx_mix.wav and audio_final.wav (voice + SFX)
import subprocess
W=-0.25
cues=[
 ('pop',2.922,-14),
 ('whoosh',3.336,-12),
 ('pop',12.5,-15),
 ('typing',12.605,-14),
 ('click',12.895,-10),
 ('whoosh',12.868,-14),
 ('sparkle',13.64,-6),
 ('whoosh',14.001,-17),
 ('pop',15.5,-13),
 ('pop',17.24,-13),
 ('pop',19.23,-13),
 ('pop',19.75,-13),
 ('pop',20.1,-12),
 ('sparkle',20.109,-9),
 ('whoosh',20.453,-17),
 ('whoosh',20.5,-11),
 ('pop',21.154,-13),
 ('cash',21.138,-11),
 ('whoosh',22.139,-12),
 ('whoosh',22.608,-14),
 ('stamp',23.572,-9),
 ('cash',23.275,-10),
 ('sparkle',23.732,-8),
 ('whoosh',25.136,-12),
 ('sparkle',25.526,-5),
 ('sparkle',26.899,-10),
 ('whoosh',27.711,-16),
 ('pop',28.24,-15),
 ('pop',28.334,-15),
 ('pop',28.6,-12),
 ('click',29.75,-10),
 ('sparkle',29.85,-9),
 ('whoosh',6.7,-16),
 ('pop',7.0,-18),
 ('pop',8.56,-10),
 ('whoosh',10.0,-16),
 ('sparkle',12.0,-8)
]
args=['ffmpeg','-y','-v','error']
for f,_,_ in cues: args+=['-i',f'../nivea/sfx/{f}.wav']
fc=''
for i,(f,t,g) in enumerate(cues):
    norm={'sparkle':13,'pop':5,'click':5}.get(f,0)
    fc+=f'[{i}:a]volume={g+norm}dB,adelay={int(t*1000)}|{int(t*1000)}[a{i}];'
fc+=''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,atrim=0:31[out]'
subprocess.run(args+['-filter_complex',fc,'-map','[out]','-ar','48000','sfx_mix.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','vo.wav','-i','sfx_mix.wav','-filter_complex',
 '[0:a]aformat=channel_layouts=stereo,apad=whole_dur=31,asplit[v][sc];[1:a][sc]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=250[s];'
 '[v][s]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:31[o]','-map','[o]','-ar','48000','audio_final.wav'],check=True)
