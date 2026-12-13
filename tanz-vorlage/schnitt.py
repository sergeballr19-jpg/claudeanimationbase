#!/usr/bin/env python3
"""Schneidet eure eigene Tanz-Aufnahme im Stil der Vorlage zu einem fertigen 9:16-Video.

Beispiel:
  python3 schnitt.py eure_aufnahme.mov -o final.mp4 --referenz vorlage.mp4
  python3 schnitt.py eure_aufnahme.mov -o final.mp4 --start 2.4 --logo wappen.png

Schritte: HDR -> SDR (iPhone), 1080x1920, leichte Entrauschung, Kontrast/Farbe, Schärfe,
Einblendung, Tanzteil (13,5 s) per Audio-Abgleich oder --start, eigener Abspann mit
Überblendung, Lautheit auf -14 LUFS (Social-Media-Standard).
Benötigt: ffmpeg, ffprobe, python3 mit numpy.
"""
import argparse, json, subprocess, sys, tempfile, os
import numpy as np

FONT = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
FONT_LIGHT = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
W, H, FPS = 1080, 1920, 30
TANZ_LAENGE = 13.5   # Länge des Tanzteils der Vorlage in Sekunden
SR = 8000            # Abtastrate für den Audio-Abgleich


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("ffmpeg-Fehler:\n" + r.stderr[-2000:])
    return r.stdout


def probe(path):
    j = json.loads(run(["ffprobe", "-v", "error", "-print_format", "json",
                        "-show_streams", "-show_format", path]))
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    rot = 0
    for sd in v.get("side_data_list", []):
        rot = int(sd.get("rotation", 0) or 0)
    w, h = v["width"], v["height"]
    if abs(rot) in (90, 270):
        w, h = h, w
    return {"w": w, "h": h, "dauer": float(j["format"]["duration"]),
            "hdr": v.get("color_transfer") in ("arib-std-b67", "smpte2084"),
            "audio": any(s["codec_type"] == "audio" for s in j["streams"])}


def huellkurve(path, sekunden=None):
    """Lautstärke-Anstiege (Onsets) als Signal mit 100 Werten pro Sekunde."""
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if sekunden:
        cmd += ["-t", str(sekunden)]
    cmd += ["-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    pcm = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.int16).astype(np.float32)
    hop = SR // 100
    n = len(pcm) // hop
    e = np.sqrt((pcm[: n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-9)
    e = np.log(e)
    on = np.maximum(np.diff(e, prepend=e[0]), 0)
    return (on - on.mean()) / (on.std() + 1e-9)


def finde_start(aufnahme, referenz):
    ref = huellkurve(referenz, TANZ_LAENGE)
    auf = huellkurve(aufnahme)
    if len(auf) < len(ref):
        sys.exit("Die Aufnahme ist kürzer als der Tanzteil der Vorlage.")
    korr = np.correlate(auf, ref, mode="valid") / len(ref)
    i = int(np.argmax(korr))
    sicherheit = float(korr[i])
    return i / 100.0, sicherheit


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("aufnahme")
    p.add_argument("-o", "--out", default="final.mp4")
    p.add_argument("--referenz", help="Vorlage-Video: findet den Tanzstart automatisch über die Musik")
    p.add_argument("--start", type=float, help="Tanzstart in eurer Aufnahme (Sekunden), statt --referenz")
    p.add_argument("--laenge", type=float, default=TANZ_LAENGE)
    p.add_argument("--musik", help="Tonspur ersetzen (z. B. sauberer Song ab Tanzstart)")
    p.add_argument("--titel", default="SG HEIMERSHEIM")
    p.add_argument("--untertitel", default="AHR")
    p.add_argument("--logo", help="PNG (am besten freigestellt) für den Abspann")
    p.add_argument("--abspann", type=float, default=2.5)
    p.add_argument("--spiegeln", action="store_true", help="Bild spiegeln (wie Selfie-Kamera)")
    a = p.parse_args()

    info = probe(a.aufnahme)
    if a.start is not None:
        start = a.start
    elif a.referenz:
        start, sicher = finde_start(a.aufnahme, a.referenz)
        print(f"Tanzstart gefunden bei {start:.2f} s (Übereinstimmung {sicher:.2f})")
        if sicher < 0.3:
            print("WARNUNG: unsichere Erkennung, bitte prüfen oder --start angeben.")
    else:
        start = 0.0
    laenge = min(a.laenge, info["dauer"] - start)

    # --- Bildkette für den Tanzteil -------------------------------------------------
    v = []
    if info["hdr"]:
        v.append("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,"
                 "tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p")
    if a.spiegeln:
        v.append("hflip")
    # auf 9:16 zuschneiden (mittig), dann hochwertig skalieren
    if info["w"] / info["h"] > W / H:
        v.append(f"crop=ih*{W}/{H}:ih")
    else:
        v.append(f"crop=iw:iw*{H}/{W}")
    v += [f"scale={W}:{H}:flags=lanczos", f"fps={FPS}",
          "hqdn3d=1.2:1.2:4:4",                              # leichtes Entrauschen
          "eq=contrast=1.06:saturation=1.10:gamma=0.98",       # etwas knackiger
          "unsharp=5:5:0.55:5:5:0.0",                          # dezente Schärfe
          "fade=t=in:st=0:d=0.35", "setsar=1", "format=yuv420p"]
    tanz_v = ",".join(v)

    # --- Abspann ----------------------------------------------------------------------
    d = a.abspann
    abspann = (f"color=c=0x0d0f14:s={W}x{H}:r={FPS}:d={d},"
               f"drawbox=x=0:y=ih*0.62:w=iw:h=6:color=0xc9a45c:t=fill,"
               f"drawtext=fontfile={FONT}:text='{a.titel}':fontsize=112:fontcolor=white:"
               f"x=(w-tw)/2:y=h*0.62-th-56+60*pow(1-min(1\\,max(0\\,(t-0.2)/0.6))\\,3):"
               f"alpha='min(1,max(0,(t-0.2)/0.45))',"
               f"drawtext=fontfile={FONT_LIGHT}:text='{a.untertitel}':fontsize=64:fontcolor=0xc9a45c:"
               f"x=(w-tw)/2:y=h*0.62+56-40*pow(1-min(1\\,max(0\\,(t-0.45)/0.6))\\,3):alpha='min(1,max(0,(t-0.5)/0.4))',"
               f"fade=t=out:st={d-0.4}:d=0.4,format=yuv420p")

    ueberblend = 0.5
    with tempfile.TemporaryDirectory() as tmp:
        cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.3f}", "-t", f"{laenge:.3f}", "-i", a.aufnahme]
        idx = 1
        if a.musik:
            cmd += ["-t", f"{laenge + d:.3f}", "-i", a.musik]
            musik_idx = idx; idx += 1
        if a.logo:
            cmd += ["-loop", "1", "-t", str(d), "-i", a.logo]
            logo_idx = idx; idx += 1
        fc = [f"[0:v]{tanz_v}[t]", f"{abspann}[ab0]"]
        if a.logo:
            fc.append(f"[{logo_idx}:v]scale=-1:360,format=rgba,"
                      f"fade=t=in:st=0.1:d=0.4:alpha=1[lg]")
            fc.append(f"[ab0][lg]overlay=(W-w)/2:H*0.62-560:shortest=1,format=yuv420p[ab]")
        else:
            fc.append("[ab0]null[ab]")
        fc.append(f"[t][ab]xfade=transition=fadeblack:duration={ueberblend}:offset={laenge - ueberblend:.3f}[v]")
        gesamt = laenge + d - ueberblend
        if a.musik:
            fc.append(f"[{musik_idx}:a]atrim=0:{gesamt:.3f},afade=t=out:st={gesamt - 1.2:.3f}:d=1.2,"
                      f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
        elif info["audio"]:
            fc.append(f"[0:a]apad=whole_dur={gesamt:.3f},afade=t=in:d=0.2,"
                      f"afade=t=out:st={laenge - 0.6:.3f}:d=0.8,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
        else:
            fc.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{gesamt:.3f}[a]")
        cmd += ["-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "192k", "-ac", "2", a.out]
        run(cmd)
    print(f"Fertig: {a.out}  ({gesamt:.2f} s, {W}x{H}, {FPS} fps)")


if __name__ == "__main__":
    main()
