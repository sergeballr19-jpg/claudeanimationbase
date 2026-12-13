# Glow-Reels: Motivation · Geld · Disziplin · Ruhm

Vier 60-Sekunden-Reels im Stil von [`dezember/`](../dezember): weiße Glow-Piktogramme auf Schwarz,
gesperrte Versal-Typo, deutsche Sprecherstimme (ElevenLabs „KonradKlar“), dezentes Sound-Design, **keine Musik**.
Format 1080×1512 (5:7), 30 fps, −14 LUFS.

| Reel | Kernaussage | Datei |
|---|---|---|
| Motivation | Motivation kommt nach dem ersten Schritt. Der perfekte Moment ist eine Entscheidung – jetzt. | `motivation/motivation-5x7.mp4` |
| Geld | Reich durch das, was du behältst. Zinseszins, zahl dich zuerst selbst, Geld = Freiheit. | `geld/geld-5x7.mp4` |
| Disziplin | Motivation ist laut, Disziplin leise. 1 % besser am Tag. Du entscheidest jeden Morgen. | `disziplin/disziplin-5x7.mp4` |
| Ruhm | Ruhm ist ein Nebeneffekt von Können. Die Jahre davor. Werde unübersehbar. | `ruhm/ruhm-5x7.mp4` |

## Aufbau

| Datei | Inhalt |
|---|---|
| `engine.js` | Gemeinsame Engine: Zeichen-Helfer, Piktogramme (Person, Kalender, Münze, Glas, Uhr, Hantel, Buch, Pokal, Auge, Spotlight …), Bloom-Compositor, Zeitleiste (`scene`, `cap`, `cue`). |
| `<reel>/scene.js` | Szenen, Untertitel und Sound-Cues des Reels, in Sprecher-Zeit. |
| `<reel>/vo_raw.mp3` | Original-Sprecherspur von ElevenLabs. |
| `<reel>/vo.wav`, `words.json`, `meta.json` | Von `prep_voice.py`: Stimme mit etwas mehr Atempause zwischen Sätzen (Ziel 60 s), Wort-Zeitstempel, Videolänge. |
| `index.html` | Vorschau: `index.html?reel=geld&t=12` über einen lokalen Server öffnen. |
| `render.mjs` | Renderer (Playwright): `--reel=geld --sheet=…`, `--frames`, `--encode`. |
| `sfx.py` | Erzeugt die Effekte aus den `cue()`-Aufrufen und mischt sie unter die Stimme. |
| `make.sh` | Alles für ein Reel: `./make.sh geld`. |

## Neues Reel

1. Sprecherspur als `<name>/vo_raw.mp3` ablegen.
2. `python3 prep_voice.py <name> --target 60` → Wort-Zeiten und Länge.
3. `<name>/scene.js` schreiben (Vorlage: eines der vier Reels), mit `--sheet` prüfen.
4. `./make.sh <name>`.
