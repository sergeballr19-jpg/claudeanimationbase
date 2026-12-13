// config.js: project settings.
//   duration: the video's length in seconds.
//   bpm:      the rhythm that bounces, dances and pulse() follow. Clawd always moves to some beat; if the video has music,
//             set this to the song's tempo, and set offset to the time in seconds of its first downbeat.
//   w, h:     frame size in pixels (default 1920×1080; this video is vertical 9:16).
//   audio:    soundtrack muxed into --clip and --encode.
const PROJECT = { duration: 17.8, bpm: 83.35, offset: 0.33, w: 1080, h: 1920, audio: 'assets/tanz_audio.m4a' };
