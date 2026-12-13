#!/usr/bin/env python3
"""Transcribe audio/video with Whisper models and write subtitle files.

Engine: faster-whisper (same Whisper models as openai/whisper, CPU-friendly,
no PyTorch). Falls back to openai-whisper if only that is installed.

Writes next to --out-base (default: input path without extension):
  .srt   subtitles (lines of at most --max-chars characters)
  .vtt   WebVTT subtitles
  .txt   plain transcript
  .json  segments with word timestamps
         + "captions": [{text, startMs, endMs}] per word (Remotion format)

Exit codes: 0 ok, 2 bad input, 3 no engine installed, 4 engine/model failed.
The last line of stdout is always a JSON status object.
"""

import argparse
import json
import os
import sys
import time


def status(obj, code):
    print(json.dumps(obj, ensure_ascii=False))
    sys.exit(code)


def ts(sec, sep=","):
    ms = max(0, int(round(sec * 1000)))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}{sep}{ms:03d}"


def run_faster_whisper(path, model, language, device):
    from faster_whisper import WhisperModel
    compute = "int8" if device == "cpu" else "float16"
    if device == "auto":
        try:
            import ctranslate2
            device = "cuda" if ctranslate2.get_cuda_device_count() > 0 else "cpu"
        except Exception:
            device = "cpu"
        compute = "float16" if device == "cuda" else "int8"
    m = WhisperModel(model, device=device, compute_type=compute)
    segs, info = m.transcribe(path, language=language, word_timestamps=True,
                              vad_filter=True)
    out = []
    for s in segs:
        words = [{"word": w.word.strip(), "start": round(w.start, 3),
                  "end": round(w.end, 3), "prob": round(w.probability, 3)}
                 for w in (s.words or [])]
        out.append({"start": round(s.start, 3), "end": round(s.end, 3),
                    "text": s.text.strip(), "words": words})
    return out, info.language, f"faster-whisper ({device}/{compute})"


def run_openai_whisper(path, model, language, device):
    import whisper
    m = whisper.load_model(model, device=None if device == "auto" else device)
    r = m.transcribe(path, language=language, word_timestamps=True,
                     fp16=False if device == "cpu" else True)
    out = []
    for s in r["segments"]:
        words = [{"word": w["word"].strip(), "start": round(w["start"], 3),
                  "end": round(w["end"], 3), "prob": round(w.get("probability", 0), 3)}
                 for w in s.get("words", [])]
        out.append({"start": round(s["start"], 3), "end": round(s["end"], 3),
                    "text": s["text"].strip(), "words": words})
    return out, r.get("language"), "openai-whisper"


def cues(segments, max_chars, max_dur):
    """Group words into short subtitle cues (good for vertical video)."""
    result = []
    for seg in segments:
        words = seg["words"] or [{"word": seg["text"], "start": seg["start"], "end": seg["end"]}]
        cur, start = [], None
        for w in words:
            text = " ".join(x["word"] for x in cur + [w])
            if cur and (len(text) > max_chars or w["end"] - start > max_dur):
                result.append((start, cur[-1]["end"], " ".join(x["word"] for x in cur)))
                cur, start = [], None
            if start is None:
                start = w["start"]
            cur.append(w)
        if cur:
            result.append((start, cur[-1]["end"], " ".join(x["word"] for x in cur)))
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("input", help="audio or video file")
    p.add_argument("--model", default="small",
                   help="tiny, base, small (default), medium, large-v3, large-v3-turbo")
    p.add_argument("--language", default=None, help="e.g. de, en (default: auto-detect)")
    p.add_argument("--device", default="auto", choices=["auto", "cpu", "cuda"])
    p.add_argument("--out-base", default=None, help="output path without extension")
    p.add_argument("--max-chars", type=int, default=32, help="max characters per subtitle cue")
    p.add_argument("--max-dur", type=float, default=3.0, help="max seconds per subtitle cue")
    a = p.parse_args()

    if not os.path.isfile(a.input):
        status({"status": "error", "reason": "input_not_found", "input": a.input}, 2)
    base = a.out_base or os.path.splitext(a.input)[0]
    os.makedirs(os.path.dirname(os.path.abspath(base)), exist_ok=True)

    engines = []
    try:
        import faster_whisper  # noqa: F401
        engines.append(run_faster_whisper)
    except Exception:
        pass
    try:
        import whisper  # noqa: F401
        engines.append(run_openai_whisper)
    except Exception:
        pass
    if not engines:
        status({"status": "error", "reason": "no_engine",
                "fix": "pip install faster-whisper 'av<16'"}, 3)

    t0 = time.time()
    errors = []
    for eng in engines:
        try:
            segments, lang, name = eng(a.input, a.model, a.language, a.device)
            break
        except Exception as e:  # report, try next engine
            errors.append(f"{eng.__name__}: {type(e).__name__}: {e}")
    else:
        status({"status": "error", "reason": "engine_failed", "details": errors,
                "hint": "first run downloads the model (Hugging Face); a blocked network "
                        "or PyAV>=16 with faster-whisper 1.2 are the usual causes"}, 4)

    cl = cues(segments, a.max_chars, a.max_dur)
    with open(base + ".srt", "w", encoding="utf-8") as f:
        for i, (s, e, t) in enumerate(cl, 1):
            f.write(f"{i}\n{ts(s)} --> {ts(e)}\n{t}\n\n")
    with open(base + ".vtt", "w", encoding="utf-8") as f:
        f.write("WEBVTT\n\n")
        for s, e, t in cl:
            f.write(f"{ts(s, '.')} --> {ts(e, '.')}\n{t}\n\n")
    with open(base + ".txt", "w", encoding="utf-8") as f:
        f.write("\n".join(s["text"] for s in segments) + "\n")
    captions = [{"text": w["word"], "startMs": int(w["start"] * 1000), "endMs": int(w["end"] * 1000)}
                for s in segments for w in s["words"]]
    with open(base + ".json", "w", encoding="utf-8") as f:
        json.dump({"language": lang, "engine": name, "model": a.model,
                   "segments": segments, "captions": captions}, f, ensure_ascii=False, indent=1)

    words = sum(len(s["words"]) for s in segments)
    status({"status": "ok", "engine": name, "model": a.model, "language": lang,
            "segments": len(segments), "words": words, "cues": len(cl),
            "seconds": round(time.time() - t0, 1),
            "wrote": [base + x for x in (".srt", ".vtt", ".txt", ".json")]}, 0)


if __name__ == "__main__":
    main()
