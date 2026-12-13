# TikTok: „Warum stößt du manchmal genau die Menschen weg, die dir am meisten bedeuten?“

9:16 · 1080×1920 · 30 fps · 64,7 s · -14 LUFS. Fertiges Video: `out/tiktok.mp4` (wird lokal gerendert, nicht eingecheckt).

## Analyse des Referenzvideos (62 s, 16:9, 60 fps)

| Element | Referenz | Hier übernommen / verbessert |
|---|---|---|
| Format | 16:9 quer | **9:16 hochkant**, alle Bildelemente für den Handy-Screen neu komponiert |
| Look | Flat-Vector, dunkler Kosmos (Lila/Navy), Nebel in Türkis/Amber, Sternenstaub, Saturn-Planeten, schwebende Felsinseln mit rotem Rand | gleicher Look, eigene Figuren und Formen |
| Figuren | Magenta-Strichfigur mit orangem Rimlight; riesiges Nebel-Wesen mit Punktaugen als Gegenüber | „Du“ in Magenta, „Mia“ in Türkis, das Universum als Erzähler mit Stimmungsaugen (skeptisch, sanft, fröhlich) |
| Struktur | Dialog Mensch ↔ kosmisches Wesen, Fragen und Antworten | gleiche Dialog-Mechanik mit zwei Stimmen, aber **psychologischer Bogen**: Ertappen → Alltagsbeweise → Ursache → Muster benennen → Ausweg |
| Schnitt | etwa alle 1,5–4 s neue Szene, Push-ins und Whip-Pans | 16 Szenen plus Unterbeats, Wechsel alle ~2–5 s; Zoom-, Whip- und Iris-Übergänge |
| Untertitel | ein Wort zur Zeit, mittig, fett, Farb-Sweep durch die Buchstaben | wortgenau getimt (Word-Timestamps), Pop-in, Farbband-Sweep, **Schlüsselwörter in Gold**, Farbe je Sprecher; Hook baut sich als ganze Frage auf |
| Motive | „Akte · Tom“-Karte, Zählwerk, Erinnerungs-Kreis (Bullauge) | „Akte · Du“ mit Stempel DEAKTIVIERUNG, Erinnerungs-Bullauge für die Kindheit |
| Ende | Pointe ohne CTA | Pointe („…die wartet noch“) läuft nahtlos zurück in den Hook (Loop) + sanfter Share-CTA |

**TikTok-Anpassungen:** Hook-Frage ab Frame 0 lesbar; Text nie in der oberen Tab-Leiste oder in der unteren Beschreibungs-/Button-Zone; Einstieg ohne Musik-Intro; offene Schleifen („Und wie stell ich das ab?“ – „Gar nicht. Aber…“) halten bis zum Ende.

## Storyboard

| # | Zeit | Text | Bild |
|---|---|---|---|
| 1 | 0,0 | **Hook** – Warum stößt du … | Mia greift nach dir, du stößt sie weg, die Insel bricht, sie driftet davon |
| 2 | 4,8 | „Mach ich doch gar nicht.“ | Universum senkt sich herab, hebt skeptisch die Lider |
| 3 | 6,2 | Nachricht „Ich vermisse dich“ → „ok.“ | Chatverlauf (vorher schon: „Wie war dein Tag?“ – „gut“), das Herz zerbricht |
| 4 | 11,1 | „Ich war halt müde!“ | Fake-Gähnen mit Handy |
| 5 | 12,6 | Kuscheln → Streit wegen dem Abwasch | Couch, Herz platzt, roter Wut-Bubble mit Teller und Schwamm |
| 6 | 18,6 | „Warum mach ich das?“ | Hände am Kopf, das Universum wird sanft |
| 7 | 21,3 | Gehirn verwechselt Nähe mit Gefahr | Herz im Gehirn → Warnschild, ♥ = ⚠ |
| 8 | 24,4 | früh gelernt … Alarmanlage | Erinnerungs-Bullauge: Kind greift nach Elternfigur, die geht; Sirene landet auf dem Kopf |
| 9 | 29,2 | schlägt an, wenn es schön wird | Umarmung → Sirene geht los |
| 10 | 32,0 | Bindungsforscher: Deaktivierung | Akte mit Stempel → du gehst zurück, eine Mauer wächst |
| 11 | 37,2 | „…indem ich alles kaputt mache?“ | zwei Herzhälften hinter der Mauer |
| 12 | 40,5 | Je mehr jemand bedeutet, desto lauter | Bedeutungs-Pegel steigt, Sirene wächst, Bild wackelt |
| 13 | 45,5 | „Und wie stell ich das ab?“ | Aus-Schalter bricht ab |
| 14 | 47,2 | Benennen statt flüchten (Satz zum Mitnehmen) | Der Satz füllt die Sprechblase, eine Lichtbrücke wächst zu ihr |
| 15 | 54,4 | mutiger als jede Mauer | Mauer stürzt ein, Hände treffen sich |
| 16 | 59,1 | „…die wartet noch.“ | Mia wartet mit Laterne, CTA „Schick ihr/ihm dieses Video.“ |

Psychologischer Kern: deaktivierende Bindungsstrategien (vermeidende Bindung, Mikulincer & Shaver). Nähe aktiviert das Bindungssystem, wer früh gelernt hat, dass Nähe unzuverlässig ist, reagiert mit Rückzug oder Streit. Je wichtiger die Beziehung, desto stärker der Reflex. Gegenmittel: das Muster aussprechen, statt es auszuagieren.

## Neu bauen

```bash
python tools/assemble.py audio/narr_words.json # schneidet die zwei Sprecher-Takes zum Dialog → audio/voice.wav + src/timeline.json
python tools/mix.py                              # Stimme + SFX, ohne Hintergrundmusik (MUSIC=1 für Score) → audio/mix.wav
ffmpeg -i audio/mix.wav -af loudnorm=I=-14:TP=-1.2 audio/mix_n.wav && mv audio/mix_n.wav audio/mix.wav
node render.mjs --sheet=1,5,12 --out=out/sheet.jpg  # Kontaktbogen zum Prüfen
node render.mjs --out=out/tiktok.mp4                # Video (~2,5 min)
```
Vorschau mit Scrubber: `index.html` im Browser öffnen (vorher einmal `render.mjs` laufen lassen, das schreibt `src/timeline.js`).
Stimmen: ElevenLabs v4, Erzähler „KonradKlar“, Du „Erik Johannsen“. Jede Szene ist an gesprochene Wörter gebunden; ein neuer Voice-Take verschiebt das ganze Video automatisch.
