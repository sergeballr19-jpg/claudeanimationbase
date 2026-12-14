// config.js: project settings.
//   duration: the video's length in seconds.
//   bpm:      the rhythm that bounces, dances and pulse() follow. Clawd always moves to some beat; if the video has music,
//             set this to the song's tempo, and set offset to the time in seconds of its first downbeat.
//   width/height: the frame size. Default for every video: 5:7 portrait, 1000 × 1400. Lay every shot out for this
//             frame (nothing cut off, nothing stretched, no black bars); see "Format" in ANIMATION_GUIDE.md.
const PROJECT = { duration: 11, bpm: 120, offset: 0, width: 1000, height: 1400 };
