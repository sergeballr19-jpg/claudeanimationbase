#!/bin/bash
# voice on top, music ducked under the voice (sidechain), 22 s, final limiter
ffmpeg -y -v error -i vo.wav -i music.wav -filter_complex \
"[0:a]aformat=channel_layouts=stereo,adelay=0|0,apad=whole_dur=22,asplit[v][sc];\
[1:a]aformat=channel_layouts=stereo,volume=-3dB,apad=whole_dur=22,afade=t=out:st=20.9:d=1.0[m0];\
[m0][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=350[m];\
[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.89,atrim=0:22[o]" -map "[o]" -ar 48000 mix.wav
