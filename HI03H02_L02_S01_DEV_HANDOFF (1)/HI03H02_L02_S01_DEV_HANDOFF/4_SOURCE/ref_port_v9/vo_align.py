# -*- coding: utf-8 -*-
"""[v9-vo-align] When each word of a voice-over clip is REALLY spoken: measured, not estimated.

The user 2026-12-31: «जो मेरा टेक्स्ट हाईलाइट हो रहा है और जो वॉइस ओवर चल रहा है वो उस सीक्वेंस से मैच नहीं हो रहा … विदाउट
एनी मिस्टेक». vo_cues.py only ESTIMATES the word times (loudness + syllable counts), so a word could light up to a quarter
of a second before or after it was said. This tool measures them once, offline, and writes vo_words.json, which
port_v9.py reads (a build needs no speech model):
  1. forced alignment: a speech model made for it (torchaudio's MMS_FA, wav2vec2, 1 100+ languages, Hindi included)
     lines the script line's own letters (romanised) up with the sound, 20 ms at a time. The text is known, so every
     word is found, in order: nothing is guessed or skipped. (Only words the recording does not say are left out:
     NOT_SAID, found by listening to every clip with a recogniser that was not shown the script.)
  2. a second, independent timing: a speech recogniser (faster-whisper large-v3, word timestamps; its words matched to
     the script's letter by letter). The two disagree by ~70 ms on average and each is wrong in its own way (the
     aligner starts a word at the END of its first hiss: «शब्द» 165 ms late; the recogniser at the start of the silent
     closure before it: «देखते» 130 ms early), so each word's start is put on the moment new sound begins (the largest
     rise in the spectrum, 10 ms steps) between the two;
  3. each word's edges are checked against the clip's loudness every 10 ms: a word never starts or ends in silence, and
     a word that starts inside a stretch of voice that began after the word before it ended owns that whole stretch;
  4. each clip's file hash is kept: a clip that has changed since is timed by vo_cues.py's estimate again (the build
     says so) until this is run again.
Output: {clip: {"sha": <sha1 of the clip>, "words": [[word, start_ms, end_ms], ...], "score": <the weakest word's
alignment confidence, 0-1>}}

usage:  python -I vo_align.py            (every clip of 4_SOURCE/_vo_script.json with 2 or more words)
        python -I vo_align.py vo_t2_line  (only these, kept with the others)
needs: torch + torchaudio (MMS_FA; its model is fetched once into the torch cache), numpy, ffmpeg; faster-whisper with its
large-v3 model for step 2 (without it, step 1's timings are used alone). CUDA_DLL_DIR: a folder with cublas64_12.dll and
cudnn (e.g. a CUDA torch install's lib folder) lets the recogniser use the GPU.
"""
import hashlib, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import vo_cues   # noqa: E402  (tokens(): the script's own words; _clip(): the file that really plays)

SR = 16000
STEP = 10                      # ms per loudness frame
OUT = os.environ.get("VO_ALIGN_OUT") or os.path.join(HERE, "vo_words.json")

# the script's words the recording does not say (heard 2026-12-31: a recogniser not shown the script, and the clip's first
# stretch of voice holds only the word after them): never timed, so never lit
NOT_SAID = {"vo_g4_prompt": "यह वाक्य सुनिए", "vo_g5_prompt": "यह वाक्य सुनिए", "vo_why_g9_dahaad": "गुस्से में"}

# ---------------------------------------------------------------- Devanagari -> the aligner's letters (a-z)
CONS = {"क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "c", "छ": "ch", "ज": "j", "झ": "jh", "ञ": "n",
        "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
        "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh",
        "ष": "sh", "स": "s", "ह": "h", "क़": "q", "ख़": "kh", "ग़": "g", "ज़": "z", "फ़": "f", "ड़": "r", "ढ़": "rh",
        "य़": "y"}
VOW = {"अ": "a", "आ": "aa", "इ": "i", "ई": "ii", "उ": "u", "ऊ": "uu", "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o",
       "औ": "au", "ऑ": "o"}
MATRA = {"ा": "aa", "ि": "i", "ी": "ii", "ु": "u", "ू": "uu", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
         "ॉ": "o"}
NUKTA, VIRAMA = "\u093C", "\u094D"


def roman(word):
    """«मतलब» -> matlab: letters with the inherent «a», which Hindi drops at a word's end and in V C a C V (मत|लब)"""
    seq = []                                   # [letters, is_consonant, has_inherent_a]
    i, w = 0, word
    while i < len(w):
        ch = w[i]
        if i + 1 < len(w) and w[i + 1] == NUKTA and (ch + NUKTA) in CONS:
            ch, i = ch + NUKTA, i + 1
        if ch in CONS:
            nxt = w[i + 1] if i + 1 < len(w) else ""
            if nxt == VIRAMA:
                seq.append([CONS[ch], True, False]); i += 2; continue
            if nxt in MATRA:
                seq.append([CONS[ch], True, False]); seq.append([MATRA[nxt], False, False]); i += 2; continue
            seq.append([CONS[ch], True, True]); i += 1; continue
        if ch in VOW:
            seq.append([VOW[ch], False, False])
        elif ch in ("ं", "ँ"):
            seq.append(["n", True, False])
        elif ch == "ः":
            seq.append(["h", True, False])
        i += 1
    if len(seq) > 1 and seq[-1][1] and seq[-1][2]:          # the last consonant's «a»
        seq[-1][2] = False
    for k in range(1, len(seq) - 1):                          # V C(a) C V
        s = seq[k]
        if not (s[1] and s[2]):
            continue
        before_vowel = (not seq[k - 1][1]) or seq[k - 1][2]
        nx = seq[k + 1]
        after_cv = nx[1] and (nx[2] or (k + 2 < len(seq) and not seq[k + 2][1]))
        if before_vowel and after_cv:
            s[2] = False
    return "".join(s[0] + ("a" if s[1] and s[2] else "") for s in seq) or "a"


# ---------------------------------------------------------------- audio
def sha(path):
    return hashlib.sha1(open(path, "rb").read()).hexdigest()


def pcm(path):
    import numpy as np
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    return np.frombuffer(b, dtype=np.float32).copy()


def voice_runs(a):
    """the stretches of voice in ms: a 10 ms frame is voice when it is clearly above the clip's own noise floor (3 x its
    quietest tenth, at least 2 % of the loudest: soft sounds such as «स», «श», «ह» count); dips under 30 ms bridged,
    specks under 20 ms dropped"""
    import numpy as np
    n = SR * STEP // 1000
    k = len(a) // n
    env = np.sqrt((a[:k * n].reshape(k, n) ** 2).mean(axis=1))
    th = max(3 * float(np.percentile(env, 10)), 0.02 * float(env.max()))
    v = env > th
    runs, f = [], 0
    while f < k:
        if v[f]:
            g = f
            while g < k and v[g]:
                g += 1
            runs.append([f, g]); f = g
        else:
            f += 1
    m = []
    for r in runs:
        if m and r[0] - m[-1][1] < 3:
            m[-1][1] = r[1]
        else:
            m.append(r)
    return [(x * STEP, y * STEP) for x, y in m if y - x >= 2]


# ---------------------------------------------------------------- alignment
class Aligner:
    def __init__(self):
        from torchaudio.pipelines import MMS_FA
        self.model = MMS_FA.get_model(with_star=False).eval()
        self.dict = MMS_FA.get_dict(star=None)

    def words(self, a, tokens):
        """[[start_ms, end_ms, score], ...] for each word, from the model's own frames (20 ms)"""
        import torch
        import torchaudio.functional as F
        ids = [[self.dict[c] for c in roman(t) if c in self.dict] or [self.dict["a"]] for t in tokens]
        flat = [x for w in ids for x in w]
        with torch.inference_mode():
            em, _ = self.model(torch.from_numpy(a).unsqueeze(0))
            em = torch.log_softmax(em, dim=-1)
        ali, sc = F.forced_align(em, torch.tensor([flat], dtype=torch.int32), blank=0)
        ali, sc = ali[0].tolist(), sc[0].exp().tolist()
        ms = len(a) * 1000.0 / SR / len(ali)                  # one frame, in ms (~20)
        # the frames each token holds: a token is a run of its label; a repeated letter («aa») has a blank between
        spans, prev = [], 0
        for f, lab in enumerate(ali):
            if lab != 0 and lab != prev:
                spans.append([f, f + 1, [sc[f]]])
            elif lab != 0:
                spans[-1][1] = f + 1; spans[-1][2].append(sc[f])
            prev = lab
        assert len(spans) == len(flat), (len(spans), len(flat))
        out, k = [], 0
        for w in ids:
            s = spans[k:k + len(w)]; k += len(w)
            out.append([s[0][0] * ms, s[-1][1] * ms, sum(sum(x[2]) / len(x[2]) for x in s) / len(s)])
        return out


class Hearer:
    """faster-whisper large-v3: the words it hears and when (shown the script, and not; the one that matches it better)"""
    def __init__(self):
        d = os.environ.get("CUDA_DLL_DIR")
        if d and os.path.isdir(d):
            os.add_dll_directory(d); os.environ["PATH"] = d + os.pathsep + os.environ["PATH"]
        from faster_whisper import WhisperModel
        try:
            self.m = WhisperModel("large-v3", device="cuda", compute_type="float16")
        except Exception:
            self.m = WhisperModel("large-v3", device="cpu", compute_type="int8")

    def starts(self, a, tokens):
        best = (0, None)
        for prompt in (" ".join(tokens), None):
            segs, _ = self.m.transcribe(a, language="hi", word_timestamps=True, initial_prompt=prompt, beam_size=5,
                                        temperature=0.0, vad_filter=False, condition_on_previous_text=False)
            ws = [(w.word.strip(), w.start * 1000.0, w.end * 1000.0) for sg in segs for w in (sg.words or [])]
            st, ratio = match(tokens, ws)
            if ratio > best[0]:
                best = (ratio, st)
        return best[1] if best[0] >= 0.8 else None


def _n(s):
    return "".join(ch for ch in s if ch.isalpha() or 0x0900 <= ord(ch) <= 0x097F)


def match(tokens, words):
    """each script word's start in the recogniser's words, matched letter by letter (None: not heard)"""
    import difflib
    S, s_of = "", []
    for i, t in enumerate(tokens):
        for ch in _n(t):
            S += ch; s_of.append(i)
    W, wt = "", []
    for (w, a, b) in words:
        c = _n(w)
        for j, ch in enumerate(c):
            W += ch; wt.append(a + (b - a) * j / max(1, len(c)))
    sm = difflib.SequenceMatcher(None, S, W, autojunk=False)
    m = {}
    for blk in sm.get_matching_blocks():
        for x in range(blk.size):
            m[blk.a + x] = blk.b + x
    st, first, seen = [None] * len(tokens), {}, set()
    for p in range(len(S)):
        first.setdefault(s_of[p], p)
    for p in range(len(S)):
        i = s_of[p]
        if i in seen:
            continue
        if p in m:
            seen.add(i)
            if p - first[i] <= 1:                         # its first (or second) letter was heard: its start is known
                st[i] = wt[m[p]]
    return st, sm.ratio()


def flux(a):
    """how much new sound starts in each 10 ms step (the spectrum's rise, summed over 0-8 kHz)"""
    import numpy as np
    hop, win = SR * STEP // 1000, 512
    n = max(0, (len(a) - win) // hop)
    if n < 2:
        return np.zeros(1)
    fr = np.stack([a[i * hop:i * hop + win] * np.hanning(win) for i in range(n)])
    L = np.log1p(np.abs(np.fft.rfft(fr, axis=1)) * 50)
    f = np.zeros(n)
    f[1:] = np.maximum(0, L[1:] - L[:-1]).sum(axis=1)
    return f


def onsets(m_st, w_st, a):
    """each word's start on the moment its sound begins, between the aligner's and the recogniser's starts"""
    F = flux(a)
    t_of = lambda k: k * STEP + 10                        # a step's rise happens about here (window centre shift)
    out, prev = [], -1e9
    for i, m in enumerate(m_st):
        w = w_st[i] if w_st else None
        if w is not None and abs(w - m) <= 250:
            lo, hi = min(w, m) - 40, max(w, m) + 20
        else:
            lo, hi = m - 120, m + 20
        lo = max(lo, prev + 60, 0)
        ks = [k for k in range(len(F)) if lo <= t_of(k) <= hi]
        t = t_of(max(ks, key=lambda k: F[k])) if ks else m
        out.append(t); prev = t
    return out


def refine(span, R):
    """no word starts or ends in silence; a word that starts (ends) inside a stretch of voice that began after the word
    before it ended (ends before the word after it starts) owns that whole stretch"""
    n = len(span)
    for i in range(n):
        a, b = span[i]
        c = [r for r in R if r[1] > a and r[0] < b]
        if c:
            a2, b2 = max(a, c[0][0]), min(b, c[-1][1])
            if b2 - a2 >= 30:
                span[i] = [a2, b2]
    for i in range(n):
        a, b = span[i]
        for r in R:
            if r[0] < a < r[1] and (i == 0 or span[i - 1][1] <= r[0]):
                span[i][0] = r[0]
            if r[0] < b < r[1] and (i == n - 1 or span[i + 1][0] >= r[1]):
                span[i][1] = r[1]
    for i in range(n - 1):                    # touching or overlapping: meet in the middle
        if span[i][1] > span[i + 1][0]:
            mid = (span[i][1] + span[i + 1][0]) / 2
            span[i][1] = span[i + 1][0] = mid
    return span


def main(ids):
    sys.stdout.reconfigure(encoding="utf-8")
    al = Aligner()
    try:
        hr = Hearer()
    except Exception as e:
        hr = None; print("vo_align: no recogniser (", e, "): the aligner's timings alone")
    script = json.load(open(os.path.join(ROOT, "4_SOURCE", "_vo_script.json"), encoding="utf-8"))
    audio = os.path.join(ROOT, "3_BUILD", "assets", "Audio")
    over = os.path.join(HERE, "assets_ref", "Audio")
    out = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) and ids else {}
    for cid in ids or list(script):
        text = script.get(cid)
        if not isinstance(text, str):
            continue
        tk = [t for t, _ in vo_cues.tokens(text)]
        p = vo_cues._clip(audio, cid, over)
        if len(tk) < 2 or not os.path.exists(p):
            continue
        skip = len(NOT_SAID[cid].split()) if cid in NOT_SAID else 0
        assert not skip or " ".join(tk[:skip]) == NOT_SAID[cid], cid
        tk = tk[skip:]
        a = pcm(p)
        w = al.words(a, tk)
        ws = hr.starts(a, tk) if hr else None
        st = onsets([x[0] for x in w], ws, a)
        span = [[st[i], max(w[i][1], st[i] + 40)] for i in range(len(tk))]
        for i in range(len(tk) - 1):
            span[i][1] = min(span[i][1], st[i + 1])
        span = refine(span, voice_runs(a))
        out[cid] = {"sha": sha(p), "words": [[tk[i], int(round(span[i][0])), int(round(span[i][1]))] for i in range(len(tk))],
                    "score": round(min(x[2] for x in w), 3), "heard": bool(ws), "not_said": NOT_SAID.get(cid, "")}
        print(cid, out[cid]["score"], out[cid]["words"])
    json.dump(dict(sorted(out.items())), open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("vo_align:", len(out), "clips ->", OUT)


if __name__ == "__main__":
    main(sys.argv[1:])
