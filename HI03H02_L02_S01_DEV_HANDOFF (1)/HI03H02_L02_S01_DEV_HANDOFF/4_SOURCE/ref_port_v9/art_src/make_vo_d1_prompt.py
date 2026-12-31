# -*- coding: utf-8 -*-
"""[v9-d1-sme] D1's new opening line (the SME 2026-12-31): «आइए देखते हैं समान अर्थ वाला शब्द चुनना कैसे है।»

The lesson's other lines are Leda recordings, which cannot be made on this machine; the user chose (2026-12-31) another voice
for now: Microsoft hi-IN-SwaraNeural through edge-tts (online), rate -8%. The clip is written the way the lesson's clips are:
a 24 kHz mono 16-bit WAV named .ogg, 0.24 s of silence before the voice (as vo_d1_prompt / vo_d1_ghost / vo_g1_prompt),
0.5 s after it, loudness -17 LUFS (the Leda lines measure -16.4 to -19.6).
  -> assets_ref/Audio/vo_d1_prompt.ogg (port_v9.py copies it over the v8 clip of the same name)
usage:  python -I art_src/make_vo_d1_prompt.py
"""
import asyncio, os, re, shutil, subprocess, tempfile
import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "assets_ref", "Audio", "vo_d1_prompt.ogg")
TEXT = "आइए देखते हैं समान अर्थ वाला शब्द चुनना कैसे है।"
VOICE, RATE, LEAD, TAIL, LUFS = "hi-IN-SwaraNeural", "-8%", 0.24, 0.5, -17


async def synth(mp3):
    comm = edge_tts.Communicate(TEXT, VOICE, rate=RATE)
    with open(mp3, "wb") as fh:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                fh.write(ch["data"])


def first_sound(path):
    """seconds of silence before the voice (-45 dB)"""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "silencedetect=n=-45dB:d=0.05", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.search(r"silence_start: (-?[0-9.]+)\s*\n.*?silence_end: ([0-9.]+)", r, re.S)
    return float(m.group(2)) if m and abs(float(m.group(1))) < 0.01 else 0.0


def last_sound(path):
    """seconds at which the voice ends (-45 dB): the start of the silence that runs to the end"""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "silencedetect=n=-45dB:d=0.05", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    st = re.findall(r"silence_start: ([0-9.]+)", r)
    en = re.findall(r"silence_end: ([0-9.]+) \| silence_duration", r)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                               capture_output=True, text=True).stdout)
    if st and (len(st) > len(en) or abs(float(en[-1]) - dur) < 0.02):
        return float(st[-1])
    return dur


def main():
    tmp = tempfile.mkdtemp(prefix="vo_d1_")
    mp3 = os.path.join(tmp, "raw.mp3")
    asyncio.run(synth(mp3))
    if os.path.getsize(mp3) < 1000:
        raise SystemExit("edge-tts returned no audio")
    cut = first_sound(mp3)
    af = ("atrim=start=%.3f,asetpts=PTS-STARTPTS,adelay=%d:all=1,apad=pad_dur=1,"
          "loudnorm=I=%d:TP=-1.5:LRA=11,aresample=24000" % (cut, int(LEAD * 1000), LUFS))
    wav = os.path.join(tmp, "out.wav")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", mp3, "-af", af, "-ac", "1", "-ar", "24000",
                    "-c:a", "pcm_s16le", "-map_metadata", "-1", "-f", "wav", wav], check=True)
    # loudnorm can move the head; the voice starts LEAD in and ends TAIL before the clip's end
    lead_now, end_now = first_sound(wav), last_sound(wav)
    fin = os.path.join(tmp, "fin.wav")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", wav, "-af",
                    "atrim=start=%.3f:end=%.3f,asetpts=PTS-STARTPTS" % (max(0.0, lead_now - LEAD), end_now + TAIL),
                    "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", "-f", "wav", fin], check=True)
    shutil.copyfile(fin, OUT)
    print("wrote", OUT)


if __name__ == "__main__":
    main()
