# Himaly smart scale – 28 s TikTok Shop ad (Remotion, 2D)

Vertical 1080 × 1920 @ 30 fps, German voice-over (ElevenLabs, voice "Leon – Friendly German Creator"),
word-synced animated subtitles, sound effects only (synthesised in code, no music).

**Finished video:** [`export/himaly-ad.mp4`](export/himaly-ad.mp4)

| Time | Scene | What happens |
|---|---|---|
| 0–3 s | Goldfisch | Confused old scale ("Alte Waage") scratches its head, shakes, *poof* → turns into Goldi the goldfish, question marks pop |
| 3–8 s | Vergessen | Whip pan into a bathroom. Leon walks in, hops on the old scale (78,4), calendar flips Montag→Dienstag (window day→night→day), the measurement becomes a file, glitches and is deleted ("Messung gelöscht"), Leon shrugs |
| 8–13 s | Reveal | Glitch cut to black, riser, the black Himaly scale slams in (impact, shockwave, spotlight), glare sweep, LED display lights up, callouts for the 4 silver sensors and display, Leon points at it |
| 13–21 s | Bluetooth + App | Zoom through the glass. Scale pairs with Leon's phone ("Verbunden"), camera dives into the phone: weight, history, trend chart and estimated body values build up. App UI is labelled as illustrative/example values |
| 21–28 s | Preis | Match cut: the phone lands next to the scale on cream. "Aktuell nur", rolling price 17,49 € with cha-ching + confetti, "17,49 € – Preis kann variieren", TikTok Shop badge, "Link unten" CTA, Goldi returns happy. Disclosure: "Werbung \| Körperfettwerte sind Schätzwerte." |

A small "Werbung" label is visible for the whole video.

## Run / render

```bash
npm install
npm run studio          # preview & scrub in the browser
npm run render          # → out/himaly-ad.mp4
```
`render` points Remotion at `/opt/pw-browsers/chromium`; elsewhere drop `--browser-executable` (Remotion downloads its own headless Chrome).

Contact sheet of single frames: `node tools/stills.mjs 30,120,300 out/sheet.png 0.3`

## Layout

- `src/HimalyAd.tsx` – scene sequencing, transitions (whip pan, glitch, zoom-through, match cut), SFX cue list (`SFX_GAIN` sets the overall effect level), VO
- `src/scenes/Scene1–5.tsx` – the five scenes
- `src/characters/` – Leon, Goldi, Alte Waage (original SVG characters with eyes/brows/mouth rigs)
- `src/product/` – Himaly scale (from the product photo: black glass, grey rim, 4 brushed-silver sensors, logo, hidden LED display), phone, illustrative app UI
- `src/captions.ts` – word timings from the ElevenLabs alignment → subtitle chunks
- `public/vo/` – voice-over takes (`voN.mp3` = original ElevenLabs take, `voN_loud.wav` = compressed + normalised to −14 LUFS, used in the mix) · `public/sfx/` – SFX, regenerate with `python3 tools/gen_sfx.py public/sfx`

No invented features, medical claims, testimonials or results: the app values are example data and labelled as such, and body values are called estimates.
