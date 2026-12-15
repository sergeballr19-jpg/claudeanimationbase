# Depersonalisation – Remotion-Projekt

Die Remotion-Komposition `Depersonalisation` (1920×1080, 60 fps).
Figur, Untertitel, Hintergrund und Kamera sind der unveränderte Zeichencode des Derealisation-Videos
(`../src`). `npm run engine` packt ihn in `src/engine.generated.js`, und `src/Depersonalisation.tsx`
zeichnet damit jedes Remotion-Frame in ein Canvas. Stimme und Soundeffekte (keine Musik) stehen in `src/sound.ts`.

```bash
npm install
npm run studio                                # Vorschau
npm run stills -- out/f.png --frame=640       # ein Standbild
npm run render                                # out/depersonalisation.mp4
npm run render -- --frames=0-599              # nur die ersten 10 Sekunden
```
