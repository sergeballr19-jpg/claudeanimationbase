#!/usr/bin/env bash
# Render one reel end to end: frames → sound → MP4.   ./make.sh <reel>
set -e
cd "$(dirname "$0")"
export NODE_PATH=$(npm root -g)
node render.mjs --reel="$1" --frames --workers=4
python3 sfx.py "$1"
node render.mjs --reel="$1" --encode
