# Warum fühlt sich plötzlich alles langweilig an?

54 s, 1000 × 1400 (5:7 Hochformat), 30 fps, mit deutscher Sprecherstimme. Bild in `dopamin.html` gezeichnet (Canvas 2D, keine Assets), Soundeffekte per Web Audio synthetisiert (Hintergrundmusik aus: `MUSIC = false` in `dopamin.html`).
Neu rendern: `./build.sh` (Bild + Effekte rendern, Stimme `voice.wav` darübermischen; braucht Playwright + ffmpeg).

## Stimme
`voice.wav`: lokal mit [Piper](https://github.com/rhasspy/piper) und der freien Stimme `de_DE-thorsten-high` (CC0) erzeugt, Satz für Satz (Text in `voice-lines.json`).
Wort-Zeitpunkte per faster-whisper ermittelt; daraus baut `sync_voice.py <timeline.json>` die Wort-für-Wort-Untertitel, die Szenenstarts und Zeit-Anker,
damit Schlüsselwörter auf die Aktion fallen („isst“ = Biss, „Erwartung“ = Handy vibriert, „Swipe“ = Jackpot).

## Stil (aus dem Referenzvideo übernommen, eigene Figuren)
Flacher Vektor-Look, dunkles All mit Nebeln, Rim-Light an Figuren und Felsen, Ein-Wort-Kinetik-Untertitel (Pop-in, RGB-Versatz, wandernder Schimmer-Verlauf, Schlüsselwörter in Gold), harter Schnitt mit Zoom-Stoß alle 4–6 s, Kamerafahrten (Pull-out, Push-in durch den Kopf).

## Szenen
| Zeit (Originalraster) | Szene |
|---|---|
| 0–4 | Hook: Lio scrollt gelangweilt auf einem Felsen im All, Kamera zieht auf |
| 4–8 | Bücher, Rausgehen, Freunde werden grau |
| 8–13 | Fahrt in den Kopf: Belohnungsbahn (VTA), Dopamin-Molekül |
| 13–19 | Lust auf Donut: Dopamin-Pegel steigt beim Wollen, fällt beim Essen |
| 19–25 | Benachrichtigung: Spitze beim Signal, kaum bei der Belohnung |
| 25–31 | Handy als Spielautomat (variable Belohnung) |
| 31–38 | Reizflut, Rezeptoren werden herunterreguliert |
| 38–44 | Die Schwelle steigt, Alltägliches kommt nicht mehr drüber |
| 44–52 | Handy weg, Farbe kehrt zurück |
| 52–56 | Langeweile als Neustart |

## Fakten und Quellen
- Dopamin steht für Wollen/Antrieb, weniger für Genuss: Berridge & Robinson (1998), *Brain Res Rev*; Berridge & Kringelbach (2015), *Neuron*.
- Stärkste Aktivität bei der Erwartung (Signal), nicht bei der erwarteten Belohnung: Schultz, Dayan & Montague (1997), *Science*.
- Unvorhersehbare Belohnungen (variable Verstärkung) binden am stärksten: Skinner; Fiorillo, Tobler & Schultz (2003), *Science*.
- Herunterregulierte D2-Rezeptoren bei dauerhafter starker Stimulation, teilweise Erholung bei Abstinenz: Volkow et al. (2001, 2009). Belegt vor allem für Drogen; für Handy/Social Media ist es eine vereinfachte Übertragung (siehe Lembke, *Dopamine Nation*, 2021).
