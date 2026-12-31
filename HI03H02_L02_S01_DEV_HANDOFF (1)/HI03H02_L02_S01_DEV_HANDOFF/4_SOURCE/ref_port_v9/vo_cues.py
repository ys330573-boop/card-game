# -*- coding: utf-8 -*-
"""[sme-r3] When each word of a voice-over clip is spoken (the SME's handoff, section 3: «highlight each spoken word»).

The clips have no word timings and there is no speech recogniser here, so the timings are ESTIMATED from the audio:
  1. the clip's loudness every 10 ms gives its voiced runs and the pauses between them;
  2. the script line (4_SOURCE/_vo_script.json) is split into words, each weighted by its syllables (Devanagari
     consonants / vowels) — punctuation adds a pause;
  3. the clear pauses (>= 110 ms) are pinned to the word boundaries they fall nearest (a boundary after , । ! ? is
     preferred), and the syllables are spread over the speech between the pins;
  4. a word boundary that lands within 120 ms of a shorter pause snaps to it.
Accurate to roughly a syllable: enough to pulse a word as it is said. Output, per clip:
  [[word, start_ms, end_ms], ...]   (word without punctuation)

usage (also called by port_v9.py):  python -I vo_cues.py  -> prints a few clips
"""
import array, json, os, re, subprocess

STEP = 10
PUNCT = "।,!?.;:—–\"'“”‘’()"


def envelope(path, rate=8000):
    try:
        out = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(rate), "-f", "s16le", "-"],
                             capture_output=True, check=True).stdout
    except Exception:
        return None
    a = array.array("h"); a.frombytes(out[: len(out) // 2 * 2])
    n = rate * STEP // 1000
    return [(sum(x * x for x in a[i:i + n]) / max(1, len(a[i:i + n]))) ** .5 for i in range(0, len(a), n)]


def syllables(w):
    n = 0
    for i, ch in enumerate(w):
        o = ord(ch)
        if 0x0905 <= o <= 0x0914:                    # independent vowel
            n += 1
        elif 0x0915 <= o <= 0x0939 or 0x0958 <= o <= 0x095F:   # consonant, unless a virama follows (a cluster)
            nxt = w[i + 1] if i + 1 < len(w) else ""
            nn = w[i + 2] if i + 2 < len(w) else ""
            if nxt == "\u094D" or (nxt == "\u093C" and nn == "\u094D"):
                continue
            n += 1
        elif o in (0x0902, 0x0901):                  # anusvara / chandrabindu: a little longer
            n += .3
    return max(1.0, n)


def tokens(text):
    out = []
    for raw in text.split():
        w = raw.strip(PUNCT)
        if not w:
            continue
        out.append((w, raw[-1] in "।,!?" if raw else False))
    return out


def runs(env):
    th = max(env) * 0.06
    v = [x > th for x in env]
    segs, i = [], 0
    while i < len(v):
        if v[i]:
            j = i
            while j < len(v) and v[j]:
                j += 1
            segs.append([i, j])
            i = j
        else:
            i += 1
    # merge across tiny gaps; drop specks
    m = []
    for s in segs:
        if m and s[0] - m[-1][1] < 6:
            m[-1][1] = s[1]
        else:
            m.append(s)
    m = [s for s in m if s[1] - s[0] >= 3]
    return [(a * STEP, b * STEP) for a, b in m]


def cues(path, text):
    env = envelope(path)
    tk = tokens(text)
    if not env or not tk:
        return None
    seg = runs(env)
    if not seg:
        return None
    S, E = seg[0][0], seg[-1][1]
    gaps = [(seg[k][1], seg[k + 1][0]) for k in range(len(seg) - 1)]          # (gap start, gap end)
    w = [syllables(t[0]) for t in tk]
    n = len(tk)
    # the proportional first guess of each boundary (between word i and i+1), punctuation counts as a pause
    unit = [w[i] + (1.6 if tk[i][1] and i < n - 1 else .25) for i in range(n)]
    tot = sum(unit)
    est, acc = [], 0.0
    for i in range(n - 1):
        acc += unit[i]
        est.append(S + (E - S) * acc / tot)
    # pin the clear pauses to boundaries, biggest pause first, keeping the order
    pins = {}
    for g in sorted([g for g in gaps if g[1] - g[0] >= 110], key=lambda g: g[0] - g[1]):
        c = (g[0] + g[1]) / 2
        best, bc = None, 1e9
        for j in range(n - 1):
            if j in pins:
                continue
            lo = max([pins[k][1] for k in pins if k < j], default=S)
            hi = min([pins[k][0] for k in pins if k > j], default=E)
            if not (lo <= g[0] and g[1] <= hi):
                continue
            cost = abs(est[j] - c) - (220 if tk[j][1] else 0)
            if cost < bc:
                best, bc = j, cost
        if best is not None and abs(est[best] - c) < 700:
            pins[best] = g
    # word starts: between pins, the speech is shared out by syllables
    start = [None] * n
    end = [None] * n
    anchors = [(-1, S)] + sorted((j, pins[j][1]) for j in pins) + [(n - 1, None)]
    ends_at = {j: pins[j][0] for j in pins}
    for a in range(len(anchors) - 1):
        j0, t0 = anchors[a]
        j1 = anchors[a + 1][0]
        t1 = ends_at.get(j1, E)
        idx = list(range(j0 + 1, j1 + 1))
        ws = [w[i] + (.25 if i != idx[-1] else 0) for i in idx]
        tw = sum(ws) or 1
        t = t0
        for i, x in zip(idx, ws):
            start[i] = t
            t += (t1 - t0) * x / tw
            end[i] = t
    # snap free boundaries to a nearby short pause
    for j in range(n - 1):
        if j in pins:
            continue
        b = start[j + 1]
        near = [g for g in gaps if 40 <= g[1] - g[0] < 110 and abs((g[0] + g[1]) / 2 - b) < 120]
        if near:
            g = min(near, key=lambda g: abs((g[0] + g[1]) / 2 - b))
            if start[j] < g[0] and g[1] < (end[j + 1] or E):
                end[j], start[j + 1] = g[0], g[1]
    return [[tk[i][0], int(round(start[i])), int(round(end[i]))] for i in range(n)]


def _clip(audio_dir, cid, over_dir):
    """[v9-d1-sme] a clip remade for v9 (assets_ref/Audio, copied over the v8 one by port_v9.py) is the one that plays"""
    if over_dir and os.path.exists(os.path.join(over_dir, cid + ".ogg")):
        return os.path.join(over_dir, cid + ".ogg")
    return os.path.join(audio_dir, cid + ".ogg")


def build(audio_dir, script_path, over_dir=None):
    script = json.load(open(script_path, encoding="utf-8"))
    out = {}
    for cid, text in script.items():
        p = _clip(audio_dir, cid, over_dir)
        if not os.path.exists(p) or not isinstance(text, str):
            continue
        c = cues(p, text)
        if c and len(c) > 1:
            out[cid] = c
    return out


def measured(audio_dir, script_path, over_dir=None, words_path=None):
    """[v9-vo-align] the lesson's timings: build()'s estimate, with every clip that vo_align.py has MEASURED (vo_words.json)
    in its place, as long as the clip is still the one it measured (same file hash); a clip changed since keeps the
    estimate and is named here (run vo_align.py again). Words the recording does not say are not in a measured clip."""
    import hashlib
    est = build(audio_dir, script_path, over_dir)
    words_path = words_path or os.path.join(os.path.dirname(os.path.abspath(__file__)), "vo_words.json")
    if not os.path.exists(words_path):
        print("  vo_align: no vo_words.json, the voice timings are estimated")
        return est, 0
    got = json.load(open(words_path, encoding="utf-8"))
    out, n, stale = dict(est), 0, []
    for cid, v in got.items():
        p = _clip(audio_dir, cid, over_dir)
        if not os.path.exists(p):
            continue
        if hashlib.sha1(open(p, "rb").read()).hexdigest() != v.get("sha"):
            stale.append(cid)
            continue
        out[cid] = [list(w) for w in v["words"]]
        n += 1
    if stale:
        print("  vo_align: these clips changed since they were measured, estimated instead (run vo_align.py):", ", ".join(stale))
    return out, n


def build_spans(audio_dir, script_path, over_dir=None):
    """[v9-hl-sync] the one-word clips (a card's own word, «लकड़ी»): when the word starts and ends in its clip, {clip: [start_ms,
    end_ms]}. build() leaves them out (its timings are for lines of two words or more, and the game uses them), so the lesson
    gets these apart, as CARD.vo_word_span: a card read aloud is lit exactly while its word sounds."""
    script = json.load(open(script_path, encoding="utf-8"))
    out = {}
    for cid, text in script.items():
        p = _clip(audio_dir, cid, over_dir)
        if not os.path.exists(p) or not isinstance(text, str):
            continue
        c = cues(p, text)
        if c and len(c) == 1:
            out[cid] = [c[0][1], c[0][2]]
    return out


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    here = os.path.dirname(os.path.abspath(__file__))
    root = os.path.dirname(os.path.dirname(here))
    a = os.path.join(root, "3_BUILD", "assets", "Audio")
    s = json.load(open(os.path.join(root, "4_SOURCE", "_vo_script.json"), encoding="utf-8"))
    for cid in sys.argv[1:] or ["vo_t2_line", "vo_t2_b1", "vo_t2_a", "vo_g1_correct", "vo_g5_correct", "vo_ok_g3_megh", "vo_t3_d1"]:
        print(cid, cues(os.path.join(a, cid + ".ogg"), s[cid]))
