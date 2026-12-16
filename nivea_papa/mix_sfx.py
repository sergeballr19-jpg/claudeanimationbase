# SFX cue list for the NIVEA MEN ad; writes sfx_mix.wav and audio_final.wav (voice + SFX)
import subprocess
W=-0.25
cues=[
 ('pop',2.782,-14),
 ('whoosh',2.991,-12),
 ('pop',12.1,-15),
 ('typing',12.237,-14),
 ('click',12.613,-10),
 ('whoosh',12.579,-14),
 ('sparkle',13.561,-6),
 ('whoosh',13.945,-17),
 ('pop',14.16,-13),
 ('pop',14.72,-13),
 ('pop',15.32,-13),
 ('pop',15.92,-13),
 ('pop',16.64,-12),
 ('sparkle',16.683,-9),
 ('whoosh',18.284,-17),
 ('whoosh',18.5,-11),
 ('pop',19.304,-13),
 ('cash',19.288,-11),
 ('whoosh',20.493,-12),
 ('whoosh',21.008,-14),
 ('stamp',21.972,-9),
 ('cash',21.675,-10),
 ('sparkle',22.123,-8),
 ('whoosh',23.296,-12),
 ('sparkle',23.637,-5),
 ('sparkle',24.741,-10),
 ('whoosh',25.366,-16),
 ('pop',26.219,-15),
 ('pop',26.503,-15),
 ('pop',27.3,-12),
 ('click',28.95,-10),
 ('sparkle',29.05,-9),
 ('pop',4.0,-18),
 ('pop',5.2,-10),
 ('whoosh',7.0,-16),
 ('sparkle',9.3,-8),
 ('whoosh',9.65,-16),
 ('pop',11.16,-16)
]
args=['ffmpeg','-y','-v','error']
for f,_,_ in cues: args+=['-i',f'../nivea/sfx/{f}.wav']
fc=''
for i,(f,t,g) in enumerate(cues):
    norm={'sparkle':13,'pop':5,'click':5}.get(f,0)
    fc+=f'[{i}:a]volume={g+norm}dB,adelay={int(t*1000)}|{int(t*1000)}[a{i}];'
fc+=''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,atrim=0:30.5[out]'
subprocess.run(args+['-filter_complex',fc,'-map','[out]','-ar','48000','sfx_mix.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','vo.wav','-i','sfx_mix.wav','-filter_complex',
 '[0:a]aformat=channel_layouts=stereo,apad=whole_dur=30.5,asplit[v][sc];[1:a][sc]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=250[s];'
 '[v][s]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:30.5[o]','-map','[o]','-ar','48000','audio_final.wav'],check=True)
