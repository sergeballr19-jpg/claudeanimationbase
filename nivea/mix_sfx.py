# Builds sfx_mix.wav (SFX under the voice) from a cue list.  Usage: python3 -I mix_sfx.py
import subprocess
# (file, start seconds, gain dB)
W=-0.25  # whoosh peaks 0.3 s in
cues=[
 ('pop',1.98,-12),                       # gift
 ('whoosh',2.42+W,-10),                  # hook exits
 ('pop',2.62,-13),                       # search pill appears
 ('typing',2.98,-12),
 ('click',3.70,-8),
 ('whoosh',3.92+W,-12),                  # pill -> product card
 ('sparkle',5.95,-4),                    # "Sanfte Auszeit"
 ('whoosh',6.66+W,-15),                  # zoom into details
 ('pop',6.85,-11),('pop',8.25,-11),('pop',9.30,-11),('pop',10.72,-11),  # chat bubbles
 ('whoosh',11.55+W,-9),                  # card collapses, switch to black
 ('ticks',12.20,-12),                    # -25 % counts up
 ('pop',12.95,-12),
 ('cash',14.05,-9),                      # 11,99 €
 ('whoosh',15.70+W,-10),                 # back to white
 ('whoosh',16.70+W,-12),                 # coupon flies in
 ('stamp',17.46,-7),                     # coupon slams on the price
 ('cash',17.25,-8),                      # 5,99 €
 ('sparkle',17.60,-6),
 ('whoosh',19.15+W,-10),                 # into the Christmas night
 ('sparkle',19.35,-3),
 ('sparkle',20.70,-8),                   # "Freude"
 ('whoosh',21.80+W,-14),
 ('pop',22.35,-13),('pop',22.60,-13),    # chips
 ('pop',23.15,-10),                      # CTA button
 ('click',23.95,-8),
 ('sparkle',24.05,-7),
]
args=['ffmpeg','-y','-v','error']
for f,_,_ in cues: args+=['-i',f'sfx/{f}.wav']
fc=''
for i,(f,t,g) in enumerate(cues):
    norm={'sparkle':13,'pop':5,'click':5}.get(f,0)   # level-match quiet sources
    fc+=f'[{i}:a]volume={g+norm}dB,adelay={int(t*1000)}|{int(t*1000)}[a{i}];'
fc+=''.join(f'[a{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,atrim=0:25[out]'
args+=['-filter_complex',fc,'-map','[out]','-ar','48000','sfx_mix.wav']
subprocess.run(args,check=True)
# voice + sfx; sfx ducked slightly under speech, then final limiter
subprocess.run(['ffmpeg','-y','-v','error','-i','vo.wav','-i','sfx_mix.wav','-filter_complex',
 '[0:a]aformat=channel_layouts=stereo,apad=whole_dur=25,asplit[v][sc];[1:a][sc]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=250[s];'
 '[v][s]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:25[o]','-map','[o]','-ar','48000','audio_final.wav'],check=True)
