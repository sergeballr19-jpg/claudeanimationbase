# Video- und Animations-Skills für Claude

Geprüft und gebaut am 13.12.2026 aus fünf hochgeladenen GitHub-ZIPs.

## Die Skills

| Skill (ZIP in `dist/`) | Wofür | Quelle | Test in einer Linux-Cloud-Umgebung (ohne GPU) |
|---|---|---|---|
| **ffmpeg-skill** | Videos schneiden, auf 9:16 bringen, Untertitel einbrennen, Lautheit, Export für TikTok/Reels/Shorts/YouTube | kajisho5/ffmpeg-skill 4.40.16 (MIT) | ✅ TikTok-Export 1080×1920, -14 LUFS, Prüfung bestanden; ✅ automatische Untertitel |
| **shorts-clipper** | Ein langes Video → mehrere Shorts mit animierten Untertiteln | AgriciDaniel/claude-shorts 1.1.0 (MIT), angepasst | ✅ Transkription, Gesichtserkennung, Remotion-Render, Export, Validierung |
| **whisper-transcribe** | Sprache → Text, .srt/.vtt/.txt, Wort-Zeitstempel | neu geschrieben (nutzt Whisper-Modelle über faster-whisper) | ✅ Englischer Testclip, 22 Wörter, korrekt |
| **clawd-animation** | Handgemalte 2D-Animationen mit Clawd (dieses Repository) | dieses Repository (MIT) | ✅ Rendert, aber langsam: ~10 s pro Bild ohne GPU |

Alle vier wurden auch aus den fertigen ZIPs heraus getestet (entpackt, schreibgeschützt, so wie
claude.ai Skills bereitstellt).

**Nicht als Skill verpackt:**

- **whisper** (openai/whisper) ist eine Python-Bibliothek, kein Skill. Ihre Modelle nutzt
  `whisper-transcribe` über faster-whisper (schneller auf der CPU, ohne PyTorch).
- **yt-dlp** ist ein Download-Programm, kein Skill. Videos anderer Leute herunterzuladen und neu
  hochzuladen verstößt meist gegen das Urheberrecht und die Regeln von YouTube und TikTok. Im
  Sandbox von claude.ai ist YouTube ohnehin nicht erreichbar. Bei Bedarf lässt es sich in einer
  Claude-Code-Sitzung mit `pip install yt-dlp` installieren.
- **ghost-editor** (34 MB): kein Schadcode gefunden, aber es braucht HyperFrames (lädt per `npx`
  nach), API-Schlüssel (Gemini, ElevenLabs, Apify, Pexels), Unter-Agenten von Claude Code und
  einen Posting-Dienst (Zernio). In der Claude-App funktioniert das nicht. Eine spätere Nutzung in
  Claude Code ist möglich.
- Die ffmpeg-skill-ZIP war beim Hochladen **abgeschnitten**: Ordner `scripts/` und `references/`
  fehlten. Deshalb wurde dieselbe Version (4.40.16, gleiche SKILL.md) direkt von GitHub geladen.

## Konflikte vermieden

Die Beschreibungen grenzen sich gegenseitig ab. So weiß Claude, welcher Skill gemeint ist:
- 1 Video bearbeiten / exportieren / Untertitel einbrennen → **ffmpeg-skill**
- 1 langes Video → viele Clips → **shorts-clipper**
- nur Text / Untertitel-Datei → **whisper-transcribe**
- Animation erstellen → **clawd-animation** (danach ffmpeg-skill für 9:16)

`shorts` wurde in `shorts-clipper` umbenannt (der alte Name war zu allgemein).

## Gefundene und behobene Fehler

1. **faster-whisper 1.2.1 + PyAV 16 oder neuer** stürzt ab (`metadata_errors`). Das betrifft
   ffmpeg-skill, shorts-clipper und whisper-transcribe. Lösung: `av<16` (getestet mit 15.1.0).
2. **mediapipe 0.10.30+/1.x** hat `mp.solutions` entfernt, dadurch scheiterte die
   Gesichtserkennung von claude-shorts. Lösung: neues `scripts/_face.py` mit OpenCV als Ersatz.
3. **validate.sh** meldete wegen eines ffprobe-Formatfehlers fälschlich „Resolution is
   1080,x1920,“. Korrigiert, ebenso in `export.sh` und `preflight.sh`.
4. **preflight.sh / SKILL.md** setzten feste Pfade voraus (`~/.shorts-skill`,
   `~/.claude/skills/shorts`). Jetzt werden auch claude.ai (`/mnt/skills/user/...`), der
   Repository-Ordner und normales `python3` gefunden.
5. Standard-Whisper-Modell von `large-v3` (3 GB, GPU) auf `small` (CPU-tauglich) geändert.

## Sicherheitsprüfung

Durchsucht wurden alle Skripte nach `curl|sh`, base64-Code, `eval`/`exec` mit Fremddaten, Zugriff
auf SSH-Schlüssel und Shell-Profile, versteckten Hooks, eingebetteten Schlüsseln und
Netzwerkzielen.
- **ffmpeg-skill:** nur lokal, keine Netzwerkaufrufe in `scripts/`. Die Entwicklerdatei
  `.claude/settings.json` des Repos (aktiviert fremde Plugins) wurde **nicht** übernommen.
- **claude-shorts:** nur lokal; Netzwerk nur für pip/npm und den Modell-Download.
- **ghost-editor:** spricht viele externe Dienste an (siehe oben) und veröffentlicht über Zernio
  erst nach ausdrücklicher Freigabe. Kein Schadcode, aber großer Funktions- und Abhängigkeitsumfang.
- **whisper, yt-dlp:** offizielle Quellen (openai/whisper, yt-dlp 2026.12.12), unauffällig.
- Hinweis: Das yt-dlp-Projekt verbietet KI-Beiträge (Issues/PRs) zu seinem Repository. Die
  Nutzung des Programms betrifft das nicht.

## Installation auf dem iPhone (Claude Pro)

### Weg A: Claude-App (claude.ai) – Skills hochladen
1. Die ZIPs aus `claude-skills/dist/` aufs iPhone laden (aus dieser Unterhaltung oder auf GitHub
   die Datei öffnen → „Download“). In der Dateien-App **nicht entpacken**.
2. In Claude: **Einstellungen → Fähigkeiten (Capabilities)** → „Code-Ausführung und Dateierstellung“
   einschalten.
3. Unter **Skills → „Skill hochladen“** jede ZIP einzeln hochladen. Falls die iPhone-App diesen
   Knopf nicht anzeigt: claude.ai in Safari öffnen (ggf. „Desktop-Website anfordern“).
4. Testen: ein kurzes Video in den Chat laden und „Mach daraus ein TikTok mit Untertiteln“
   schreiben.

**Ehrlicher Hinweis:** Die Sandbox der Claude-App konnte ich von hier aus **nicht** testen. Ob sie
FFmpeg, Chrome und Zugang zu Hugging Face (Whisper-Modelle) hat, ist unbestätigt. Die Skills
prüfen das selbst und melden klar, was fehlt. Am ehesten funktionieren dort ffmpeg-skill und
whisper-transcribe. shorts-clipper (Remotion braucht Chrome) und clawd-animation (sehr
rechenintensiv) sind dort experimentell.

### Weg B: Claude Code in der App (empfohlen für Video und Animation)
Dieses Repository enthält die Skills unter `.claude/skills/`. Jede Claude-Code-Sitzung auf diesem
Repository (Claude-App → Code, oder claude.ai/code) lädt sie automatisch. Diese Umgebung hat
FFmpeg, Python, Node.js und Chromium; alle Tests oben liefen genau dort.

## Benötigte Programme (installieren die Skills selbst, sofern das Netzwerk es erlaubt)

| Programm | Gebraucht von | Installation |
|---|---|---|
| FFmpeg ≥ 6.1 + ffprobe | allen | meist vorhanden; sonst `apt-get install ffmpeg` |
| Python ≥ 3.10 | ffmpeg-skill, shorts-clipper, whisper-transcribe | vorhanden |
| faster-whisper + `av<16` | Untertitel/Transkription | `pip install faster-whisper "av<16"` |
| Whisper-Modell (tiny…large-v3) | Untertitel/Transkription | lädt beim ersten Mal von huggingface.co |
| opencv-python-headless, numpy | shorts-clipper | `pip install -r requirements.txt` |
| Node.js ≥ 18 + npm | shorts-clipper (Remotion), clawd-animation | vorhanden in Claude Code |
| Chrome/Chromium | shorts-clipper, clawd-animation | in Claude Code vorhanden; Remotion lädt sonst eigenes |
| GPU (optional) | schneller rendern/transkribieren | nicht nötig, aber ohne GPU langsam |

## Neu bauen

```bash
python3 claude-skills/build.py
```
