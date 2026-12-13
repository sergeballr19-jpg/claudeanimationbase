# Overthinking – animiertes Erklärvideo

76 Sekunden, 1920×1080, 60 fps, ohne Hintergrundmusik. 41 Einstellungen (im Schnitt 1,9 s) mit harten Schnitten, Kreisblenden, Reißschwenks und Zooms durch Objekte. Stil wie im Referenzvideo, die Analyse steht in [ANALYSE.md](ANALYSE.md).

**Hook:** „Dein Gehirn erschafft manchmal Probleme, die überhaupt nicht existieren. Und du merkst es nicht mal.“

## Spannungsbogen (offene Schleifen)

| Zeit | Schleife | wird aufgelöst bei |
|---|---|---|
| 0:00 | Probleme, die nicht existieren | 1:10 „Das Problem hat nie existiert.“ |
| 0:06 | Lena antwortet nur „Okay.“ mit Punkt | 1:07 „Sorry, war im Zug! Klar, gerne!“ |
| 0:24 | „Und das Seltsame …“ | 0:28 Grübeln wird mit Problemlösen verwechselt |
| 0:34 | „Aber hier ist der Haken …“ | 0:36 Grübeln löst fast nie etwas |
| 0:47 | „Eine Frage, die sich fast niemand stellt …“ | 0:50 „Kann ich gerade etwas tun?“ |
| 1:03 | „Ach, übrigens … die Antwort?“ | 1:07 die echte Antwort |

## Dateien

| Pfad | Inhalt |
|---|---|
| `index.html` | Die Animation (im Browser öffnen, klicken: läuft mit Ton; `?t=30` springt) |
| `src/lib.js`, `src/cast.js`, `src/props_base.js` | gemeinsamer Bausatz aus dem Derealisation-Film |
| `src/props.js` | Gehirn, Problem-Monster, Handy-Chat, Kopfkino, Stoppuhr, Maschine, Haken, Laufband, Bett, Fragekarte, Notizbuch, „Später“-Kiste, Rückblick |
| `src/scenes.js` | die 41 Einstellungen; jede startet auf einem gesprochenen Wort |
| `src/main.js` | Übergänge (`iris`, `whip`, `zoom`), Untertitel |
| `audio/` | Erzähler (ElevenLabs „Markus“, auf ×1,12 beschleunigt) und Mira („Merle“), Wort-Timings, `voice.wav` |
| `tools/assemble.py`, `tools/render.mjs` | Dialogschnitt und Rendern |
| `out/overthinking.mp4` | das fertige Video |

```bash
python3 tools/assemble.py
node tools/render.mjs out/overthinking.mp4
```

## Fachlicher Hintergrund

- Grübeln wird vom Gehirn oft als Problemlösen erlebt; Überzeugungen wie „Nachdenken macht mich sicher“ halten es aufrecht (metakognitives Modell).
- Grübeln fühlt sich produktiv an, führt aber selten zu Lösungen.
- Der Körper reagiert auf vorgestellte Bedrohungen mit echter Stressreaktion: Herzrasen, Anspannung, Schlafprobleme.
- Hilfreich: unterscheiden, ob man handeln kann (dann kleinster nächster Schritt) oder nicht (dann aufschreiben und eine feste „Grübelzeit“ geben), und Aufmerksamkeit in die Gegenwart holen.
