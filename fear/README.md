# Warum fürchten wir etwas, das wir noch nie erlebt haben?

73-second philosophical explainer, 16:9, 3840×2160 @ 60 fps. Every frame is drawn in code on a canvas
(`film.html` + `lib.js` + `scenes.js`), the score and sound design are synthesized with Web Audio (`score.js`),
the narration is ElevenLabs (voice "Vat", German). See `STORYBOARD.md` for the shot list.

```bash
python3 build_vo.py                     # cut narration into paragraphs, place them on the 73 s timeline -> audio/vo.wav, words.js
node render4k.mjs --scale=2 --workers=4 --out=out/video_silent.mp4 --score=audio/score.wav
./mix.sh                                # voice + ducked score, -14 LUFS -> audio/mix.wav
ffmpeg -i out/video_silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t 73 out/final.mp4
```
Open `film.html` in a browser to preview live (click to start the sound). `untertitel.srt` holds the subtitles as a file.
