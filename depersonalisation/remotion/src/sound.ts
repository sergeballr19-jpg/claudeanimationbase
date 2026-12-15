// Sound: one premixed track (dialogue + sound effects, no music, -15 LUFS),
// built by ../tools/mix.py from the word timings. The effect cues are listed in sfx.generated.json.
export const SOUND: { voice: string | null; sfx: { at: number; file: string; volume?: number }[] } = {
  voice: 'soundtrack.wav',
  sfx: [],
};
