# SFX cue list for the NIVEA MEN ad; writes sfx_mix.wav and audio_final.wav (voice + SFX)
import subprocess
W=-0.25
cues=[
 ('pop',4.825,-12),
 ('whoosh',4.868,-10),
 ('pop',5.087,-13),
 ('typing',5.188,-12),
 ('click',5.464,-8),
 ('whoosh',5.439,-12),
 ('sparkle',6.186,-4),
 ('whoosh',6.587,-15),
 ('pop',6.791,-11),
 ('pop',9.391,-11),
 ('pop',10.991,-11),
 ('pop',13.304,-11),
 ('pop',13.983,-10),
 ('sparkle',14.016,-7),
 ('whoosh',15.227,-15),
 ('whoosh',15.391,-9),
 ('pop',17.084,-11),
 ('cash',16.868,-9),
 ('whoosh',18.514,-10),
 ('whoosh',19.005,-12),
 ('stamp',20.090,-7),
 ('cash',19.762,-8),
 ('sparkle',20.260,-6),
 ('whoosh',21.642,-10),
 ('sparkle',22.023,-3),
 ('sparkle',22.447,-8),
 ('whoosh',22.673,-14),
 ('pop',23.015,-13),
 ('pop',23.114,-13),
 ('pop',23.391,-10),
 ('click',24.130,-8),
 ('sparkle',24.246,-7),
 ('cash',2.435,-10)
]
args=['ffmpeg','-y','-v','error']
for f,_,_ in cues: args+=['-i',f'../nivea/sfx/{f}.wav']
fc=''
for i,(f,t,g) in enumerate(cues):
    norm={'sparkle':13,'pop':5,'click':5}.get(f,0)
    fc+=f'[{i}:a]volume={g+norm}dB,adelay={int(t*1000)}|{int(t*1000)}[a{i}];'
fc+=''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,atrim=0:25[out]'
subprocess.run(args+['-filter_complex',fc,'-map','[out]','-ar','48000','sfx_mix.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','vo.wav','-i','sfx_mix.wav','-filter_complex',
 '[0:a]aformat=channel_layouts=stereo,apad=whole_dur=25,asplit[v][sc];[1:a][sc]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=250[s];'
 '[v][s]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:25[o]','-map','[o]','-ar','48000','audio_final.wav'],check=True)
