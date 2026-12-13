# Tanz-Vorlage zum Nachfilmen – SG Heimersheim

Ziel: Eure drei Spieler tanzen die Choreografie der Vorlage selbst nach, und `schnitt.py` macht daraus ein fertiges 9:16-Video mit Farbkorrektur, Überblendung und Vereins-Abspann.

## 1. Üben

- `uebung_halbes_tempo.mp4`: halbe Geschwindigkeit, Tonhöhe bleibt gleich
- `uebung_originaltempo.mp4`: Originaltempo

Beide zeigen eine **Spiegelansicht**: Ihr steht davor wie vor einem Spiegel und macht alles genauso. Die gelbe Zahl ist die Zählzeit (1–8), unten steht der Abschnitt.

Tempo: ca. **83 BPM**, ein Schlag alle **0,72 s**. Der erste Schlag fällt auf 0,33 s, die ganze Tanzsequenz dauert **13,5 s**, also gut zwei Achter.

| Abschnitt | Zeit (s) | Zählzeit | Bewegung |
|---|---|---|---|
| A | 0,0–0,7 | Auftakt | Startpose: locker stehen, Arme unten |
| B | 0,7–2,0 | 1–2 | Arm-Welle zur Seite, Kopf mitdrehen |
| C | 2,0–3,0 | 3–4 | Arm-Swipe quer vor dem Körper |
| D | 3,0–4,3 | 5–6 | Hände an die Hüfte, Schultern im Takt wippen |
| E | 4,3–6,0 | 7–8 | Groove: Knie-Pop und Seitschritt |
| F | 6,0–7,3 | 1–2 | Beide Arme hoch, nach hinten lehnen (Highlight) |
| G | 7,3–8,0 | 3 | Runterkommen, Arme weit öffnen |
| H | 8,0–9,8 | 4–5 | Tiefer Groove, Hände vor dem Bauch |
| I | 9,8–11,1 | 6–7 | Arme über den Kopf (eine Hand hinter dem Kopf, Ellbogen hoch) |
| J | 11,1–11,7 | 8 | Arm-Schwung quer |
| K | 11,7–12,8 | 1–2 | Hände vor der Brust kreuzen, Richtung Kamera, federn |
| L | 12,8–13,5 | 3 | Abgang: der rechte Spieler läuft rechts aus dem Bild |

Die Tabelle ist nur eine grobe Orientierung. Maßgeblich sind die Übungsvideos, denn die drei Tänzer machen nicht alles exakt synchron.

## 2. Filmen

- **Aufstellung** (vom Handy aus gesehen): ein Spieler vorne links, einer etwas **weiter hinten in der Mitte**, einer vorne rechts. Der rechte Spieler läuft am Ende rechts raus.
- **Handy hochkant** auf ein Stativ oder einen Stapel stellen, ungefähr auf **Hüfthöhe**, leicht nach oben gekippt. Die Kamera bewegt sich nicht.
- **Abstand** ca. 3–4 m, sodass alle drei von Kopf bis Schuhe im Bild sind und oben etwas Luft bleibt.
- **Hauptkamera** statt Selfie-Kamera verwenden, mit 30 fps in 1080p oder 4K. Sie ist schärfer.
- **Licht**: gleichmäßig von vorne, nicht gegen ein Fenster filmen. Ein Flur, die Halle oder draußen im Schatten funktionieren gut.
- **Musik** laut über einen Lautsprecher laufen lassen. Ein paar Sekunden vor dem Tanz die Aufnahme starten und am Ende 1–2 s weiterlaufen lassen.
- Mehrere Takes aufnehmen und den besten nehmen.
- Trikots: das weiße Heimtrikot, damit es zum Abspann passt.

## 3. Schneiden

Benötigt werden `ffmpeg` und `python3` mit `numpy`.

```bash
# Tanzstart automatisch über die Musik finden (Vorlage-Video als Referenz)
python3 schnitt.py eure_aufnahme.mov -o final.mp4 --referenz vorlage.mp4

# oder den Startpunkt selbst angeben (Sekunde, in der der Tanz beginnt)
python3 schnitt.py eure_aufnahme.mov -o final.mp4 --start 2.4

# mit Wappen im Abspann (PNG, am besten freigestellt)
python3 schnitt.py eure_aufnahme.mov -o final.mp4 --start 2.4 --logo wappen.png
```

Das Skript macht Folgendes:
- iPhone-HDR in normales SDR umwandeln, damit das Video nicht ausgewaschen wirkt
- mittig auf 9:16 zuschneiden, mit Lanczos auf 1080×1920 skalieren und auf 30 fps setzen
- leicht entrauschen, Kontrast und Farbe anheben, dezent schärfen
- 13,5 s Tanzteil herausschneiden, Einblendung am Anfang
- Überblendung über Schwarz in einen 2,5 s Abspann („SG HEIMERSHEIM“, Gold-Linie, „AHR“, optional Wappen)
- Lautheit auf −14 LUFS (Standard für Instagram und TikTok)

Weitere Optionen: `--musik song.mp3` ersetzt den Ton durch eine saubere Musikdatei. `--titel`/`--untertitel` ändern den Abspann-Text. `--spiegeln` spiegelt das Bild. `--laenge` setzt eine andere Länge.

Tipp für TikTok/Instagram: Wenn ihr den Ton direkt in der App aus dem Original-Sound wählt, gibt es keine Probleme mit Musikrechten.
