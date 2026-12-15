# SFX cue list for the NIVEA MEN ad; writes sfx_mix.wav and audio_final.wav (voice + SFX)
import subprocess
W=-0.25
cues=[
 ('pop',2.182,-12),
 ('whoosh',2.239,-10),
 ('pop',2.480,-13),
 ('typing',2.647,-12),
 ('click',3.171,-8),
 ('whoosh',3.124,-12),
 ('sparkle',4.797,-4),
 ('whoosh',5.280,-15),
 ('pop',5.676,-11),
 ('pop',7.238,-11),
 ('pop',9.067,-11),
 ('pop',10.286,-11),
 ('pop',11.429,-10),
 ('sparkle',11.478,-7),
 ('whoosh',13.276,-15),
 ('whoosh',13.519,-9),
 ('pop',14.534,-11),
 ('cash',14.487,-9),
 ('whoosh',16.271,-10),
 ('whoosh',17.486,-12),
 ('stamp',18.461,-7),
 ('cash',18.211,-8),
 ('sparkle',18.606,-6),
 ('whoosh',20.065,-10),
 ('sparkle',20.497,-3),
 ('sparkle',21.860,-8),
 ('whoosh',22.618,-14),
 ('pop',23.350,-13),
 ('pop',23.586,-13),
 ('pop',24.246,-10),
 ('click',25.048,-8),
 ('sparkle',25.175,-7)
]
args=['ffmpeg','-y','-v','error']
for f,_,_ in cues: args+=['-i',f'../nivea/sfx/{f}.wav']
fc=''
for i,(f,t,g) in enumerate(cues):
    norm={'sparkle':13,'pop':5,'click':5}.get(f,0)
    fc+=f'[{i}:a]volume={g+norm}dB,adelay={int(t*1000)}|{int(t*1000)}[a{i}];'
fc+=''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,atrim=0:26[out]'
subprocess.run(args+['-filter_complex',fc,'-map','[out]','-ar','48000','sfx_mix.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','vo.wav','-i','sfx_mix.wav','-filter_complex',
 '[0:a]aformat=channel_layouts=stereo,apad=whole_dur=26,asplit[v][sc];[1:a][sc]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=250[s];'
 '[v][s]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:26[o]','-map','[o]','-ar','48000','audio_final.wav'],check=True)
