#!/usr/bin/env bash
# Rendert das Video (Bild + synthetisierte Musik) und mischt die Sprecherspur voice.wav darüber (Musik duckt unter der Stimme).
set -euo pipefail
cd "$(dirname "$0")"
TMP=$(mktemp -d)
node ../canvas-render.mjs dopamin.html "$TMP/full.mp4"
ffmpeg -v error -y -i "$TMP/full.mp4" -i voice.wav -filter_complex \
 "[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.15,asplit=2[v][sc];[0:a]volume=0.6[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];[md][v]amix=inputs=2:normalize=0,apad,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
 -map 0:v -map "[a]" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart dopamin-langeweile.mp4
rm -rf "$TMP"
