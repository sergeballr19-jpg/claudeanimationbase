# Derealisation – animiertes Erklärvideo

Ein 76 Sekunden langes Video (1920×1080, 60 fps) über Derealisation, ohne Hintergrundmusik. Mira sitzt in einem Café, als sich plötzlich alles wie eine Kulisse anfühlt. Die Derealisation erscheint als lebende Glasscheibe namens „Nebel“ und erklärt im Dialog, was gerade passiert, warum es passiert und was hilft.

Der Stil orientiert sich am Referenzvideo (siehe [ANALYSE.md](ANALYSE.md)): flache Vektorgrafik mit warmem Randstrich, kosmisches Violett, Untertitel Wort für Wort mit Farbverlauf, Schnitte auf die Stimme.

## Dateien

| Pfad | Inhalt |
|---|---|
| `index.html` | Die Animation. Im Browser öffnen und klicken: sie läuft mit Ton (`?t=42` springt zu Sekunde 42). |
| `src/lib.js` | Zeichenhilfen, Kamera, Hintergrund, Untertitel |
| `src/cast.js` | Mira, Nebel, die Therapeutin, die Menge |
| `src/props.js` | Café, Globus, Karte, Schaltpult, Erdungs-Symbole, Stadt |
| `src/scenes.js` | Die 24 Einstellungen, jede startet auf einem gesprochenen Wort |
| `src/timeline.js` | Wort-Timings (von `tools/assemble.py` erzeugt) |
| `audio/` | Die zwei Sprachaufnahmen (ElevenLabs), ihre Wort-Timings und die geschnittene Dialogspur `voice.wav` |
| `tools/assemble.py` | Schneidet die Aufnahmen in Sätze und setzt den Dialog zusammen |
| `tools/render.mjs` | Rendert MP4, Standbilder oder Kontaktbögen mit Playwright und ffmpeg |
| `out/derealisation.mp4` | Das fertige Video |

## Neu rendern

```bash
python3 tools/assemble.py
node tools/render.mjs out/derealisation.mp4
node tools/render.mjs /tmp/sheet.jpg --sheet 1.5
node tools/render.mjs /tmp/shot --stills 12.5,40
```

Die Bilder sind ausschließlich mit Code gezeichnet (Canvas 2D). Jedes Bild hängt nur von der Zeit ab, deshalb sind Vorschau und Render identisch.

## Fachlicher Inhalt

- Derealisation fühlt sich an, als wäre die Umgebung unwirklich, flach oder hinter Glas.
- Die Realitätsprüfung bleibt erhalten: Betroffene wissen, dass es ein Gefühl ist. Das unterscheidet sie von einer Psychose.
- Häufige Auslöser sind Stress, Angst, Panik und Schlafmangel. Sie gilt als Schutzreaktion des Nervensystems.
- Kurze Episoden sind häufig: etwa jeder zweite Mensch erlebt sie irgendwann.
- Ständiges Beobachten und Kontrollieren hält sie aufrecht. Erdung (5-4-3-2-1, etwas Kaltes, langsames Ausatmen) hilft.
- Hält sie an, ist sie gut behandelbar: Hausarztpraxis, Psychotherapie. TelefonSeelsorge: 0800 111 0 111 (kostenlos, rund um die Uhr).
