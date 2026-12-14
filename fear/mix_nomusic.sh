#!/bin/sh
# Mix narration over the score: VO gets a gentle EQ/compression, the score ducks under the voice, master -14 LUFS.
set -e
cd "$(dirname "$0")"
ffmpeg -y -v error -i audio/vo.wav -i audio/score_nomusic.wav -filter_complex "\
[0:a]aresample=48000,apad=whole_len=3504000,atrim=end=73,highpass=f=70,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=0.12:ratio=3:attack=5:release=120:makeup=1.6,asplit=2[vo][key];\
[1:a]aresample=48000,volume=0.62[mus];\
[mus][key]sidechaincompress=threshold=0.035:ratio=5:attack=25:release=380:makeup=1[ducked];\
[vo][ducked]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11:linear=true,volume=1dB,alimiter=limit=0.84:level=false[m]" \
  -map "[m]" -ar 48000 -c:a pcm_s16le audio/mix_nomusic.wav
ffmpeg -v info -i audio/mix_nomusic.wav -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak"
