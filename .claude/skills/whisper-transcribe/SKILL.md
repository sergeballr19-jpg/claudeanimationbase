---
name: whisper-transcribe
description: >-
  Speech-to-text with OpenAI's Whisper models (via faster-whisper, CPU-friendly): turns an
  audio or video file into a transcript and subtitle files (.srt, .vtt, .txt) plus word-level
  timestamps (.json) for animated captions, in German, English and ~95 other languages. Use
  when the user wants a transcript, "Untertitel-Datei", "Text aus dem Video", subtitles to
  download, word timings, or a translation of what is said. To burn captions INTO a video use
  ffmpeg-skill (caption.py --transcribe); to cut a long video into many shorts use
  shorts-clipper.
---

# whisper-transcribe

One script: `scripts/transcribe.py`. It never invents text: if no engine runs, it says so.

## 1. Find the skill and make sure an engine is installed

```bash
WT=""
for d in /mnt/skills/user/whisper-transcribe "$(git rev-parse --show-toplevel 2>/dev/null)/.claude/skills/whisper-transcribe" \
         "$HOME/.claude/skills/whisper-transcribe"; do
  [ -f "$d/scripts/transcribe.py" ] && WT="$d" && break
done
[ -z "$WT" ] && WT="$(dirname "$(dirname "$(find / -path '*whisper-transcribe/scripts/transcribe.py' 2>/dev/null | head -1)")")"
python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper "av<16"
```
`av<16` is required: PyAV 16+ breaks faster-whisper 1.2.1 (`unexpected keyword argument
'metadata_errors'`). In a cloud sandbox (claude.ai) packages are gone after the session:
install again each time.

## 2. Transcribe

```bash
python3 "$WT/scripts/transcribe.py" INPUT --language de --model small --out-base /mnt/user-data/outputs/NAME
```
- Outputs: `NAME.srt`, `NAME.vtt`, `NAME.txt`, `NAME.json` (segments with words +
  `captions: [{text, startMs, endMs}]`, the format Remotion caption components use).
  On claude.ai write to `/mnt/user-data/outputs/` so the user can download the files.
- `--language`: set it when known (`de`, `en`, ...); auto-detection on short clips can be wrong.
- `--model`: `tiny`/`base` fast and rough, `small` default, `medium`/`large-v3` best but slow
  without a GPU (large-v3 is ~3 GB). Long videos on CPU: start with `base`.
- Short cues for vertical video: `--max-chars 32 --max-dur 3` (defaults). Landscape: `--max-chars 42`.
- The last stdout line is JSON: `status`, `engine`, `language`, `words`, `wrote`. Report from it.

## 3. Errors (report them honestly, do not fake a transcript)

| JSON `reason` | Meaning | What to do |
|---|---|---|
| `no_engine` | faster-whisper not installed | `pip install faster-whisper "av<16"` |
| `engine_failed` + network error | model download (huggingface.co) blocked | tell the user the network blocks the model download; offer to work with a transcript they paste |
| `engine_failed` + `metadata_errors` | PyAV too new | `pip install "av<16"` |
| `input_not_found` | wrong path | uploaded files on claude.ai are in `/mnt/user-data/uploads/` |

## Notes
- Translation: transcribe in the original language, then translate the `.srt` text yourself,
  keeping every timestamp line unchanged.
- Check names and technical terms in the transcript and fix obvious mishearings with the
  user before using the text for captions.
- Whisper is MIT-licensed (openai/whisper); faster-whisper is MIT-licensed (SYSTRAN).
