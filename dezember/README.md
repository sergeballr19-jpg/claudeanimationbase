# „31 Tage“ – Hochformat-Motion-Video (5:7)

Deutsche Neuinterpretation eines englischen Motivations-Reels: weiße Glow-Piktogramme auf Schwarz,
gesperrte Versal-Typo, deutsche KI-Sprecherstimme (ElevenLabs, „KonradKlar“), dezentes Sound-Design, **keine Musik**.

- Format: 1080×1512 (5:7), 30 fps, 85 s, H.264 + AAC, Lautheit −14 LUFS
- Analyse des Originals, Keyframe für Keyframe: [ANALYSE.md](ANALYSE.md)

## Dateien

| Datei | Inhalt |
|---|---|
| `scene.js` | Alle 18 Szenen, Untertitel und der Compositor (Bloom, Vignette, Korn). Jedes Bild ist eine reine Funktion der Zeit. |
| `index.html` | Vorschau im Browser: Schieberegler zum Scrubben, `?t=12.3` springt zu einer Zeit. Per lokalem Server öffnen (wegen der Schriften). |
| `render.mjs` | Headless-Renderer (Playwright): Kontaktbögen, alle Frames, MP4-Encoding. |
| `sfx.py` | Synthetisiert die Effekte (Pops, Ticks, Whooshes, Schalter, Mitternachts-Gong) und mischt sie unter die Stimme. |
| `audio/vo.mp3` | Sprecherstimme. `audio/words.json`: Wort-Zeitstempel, an denen die Animation hängt. |
| `fonts/` | Montserrat (SIL Open Font License). |

## Neu rendern

```bash
export NODE_PATH=$(npm root -g)          # Playwright global installiert
python3 sfx.py                           # → audio/mix.wav
node render.mjs --frames --workers=4     # → out/frames/
node render.mjs --encode --out=out/31-tage-5x7.mp4
node render.mjs --sheet=3,20,60 --out=out/sheet.jpg   # Kontaktbogen zum Prüfen
```
