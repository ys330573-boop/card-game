# -*- coding: utf-8 -*-
"""[v9-port] HI03H02_L02_S01 v8 (SME draft) -> v9: the same lesson in the reference frame of the user's file 1 and file 2.

  file 1  github.com/ys330573-boop/SWFITY-RUN               (HI03H11_L01_S03, @2cd406f)  - layout, shell, sizes
  file 2  github.com/Prashantkumar12345678/Bindu-aur-Chandrabindu (HI03H11_L01_S01)       - the master file 1 follows

What changes: the frame around the lesson - 16:9 stage, cover card + sky, round Play, → Next, transition screens,
celebration Swiftie, grey speakers / Next while a line plays, music, tab-away freeze, rotate card, dev tool - and the
SIZES of this lesson's boards so they fill the stage the way file 1 / file 2 do.
What does not change: the SME's content and logic (words, pictures, every VO line, screen order, the v8 hint ladder and
idle rules, the card game's own logic).

The v8 build in ../../3_BUILD is the INPUT and is never edited. The output is ../../3_BUILD_v9 (a full runnable copy).
Every patch is an asserted replace: its anchor must occur exactly once, or the build stops.

usage:  python -I port_v9.py
"""
import json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(ROOT, "3_BUILD")
DST = os.path.join(ROOT, "3_BUILD_v9")
LESSON = "HI03H02_L02_S01.html"


def read(*p):
    s = open(os.path.join(HERE, *p), encoding="utf-8").read()
    for bad in ("</script", "</style"):
        if bad in s.lower():
            raise SystemExit("port_v9: %s contains %s" % (os.path.join(*p), bad))
    return s


class Html:
    def __init__(self, text):
        self.t = text
        self.n = 0

    def patch(self, old, new, count=1, why=""):
        k = self.t.count(old)
        if k != count:
            raise SystemExit("port_v9: anchor found %d times (expected %d): %s\n---\n%s" % (k, count, why, old[:300]))
        self.t = self.t.replace(old, new)
        self.n += 1


# ------------------------------------------------------------------ audio measurements (ffmpeg)
def pcm(path, rate=8000):
    """mono 16-bit samples of an audio file, or None"""
    try:
        out = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(rate), "-f", "s16le", "-"],
                             capture_output=True, check=True).stdout
    except Exception:
        return None
    import array
    a = array.array("h"); a.frombytes(out[: len(out) // 2 * 2])
    return a


def envelope(path, step_ms=25, rate=8000):
    a = pcm(path, rate)
    if a is None or not len(a):
        return None
    n = int(rate * step_ms / 1000)
    rms = []
    for i in range(0, len(a), n):
        seg = a[i:i + n]
        rms.append((sum(x * x for x in seg) / max(1, len(seg))) ** .5)
    return rms


def speech_start_ms(path):
    e = envelope(path, 10)
    if not e:
        return None
    th = max(e) * 0.08
    for i, v in enumerate(e):
        if v > th:
            return i * 10
    return 0


def mouth_track(path, step=25):
    """the celebration kit's mouth track: '1' while the voice is loud enough to show an open mouth"""
    e = envelope(path, step)
    if not e:
        return None
    th = max(e) * 0.12
    bits = "".join("1" if v > th else "0" for v in e)
    bits = re.sub(r"(?<=1)0{1,2}(?=1)", lambda m: "1" * len(m.group()), bits)   # no flicker inside a word
    return {"bits": bits, "step_ms": step, "ms": len(bits) * step}


# ------------------------------------------------------------------ the build
def main():
    if not os.path.exists(os.path.join(SRC, LESSON)):
        raise SystemExit("port_v9: the v8 build is missing: " + SRC)
    # refreshed in place (a local server may hold the folder open on Windows)
    shutil.copytree(SRC, DST, dirs_exist_ok=True)
    # [sme-r3] when each word is said in each clip (for the spoken-word pulse in the lesson and the game), see vo_cues.py
    import vo_cues, sme3_patches
    cues = vo_cues.build(os.path.join(SRC, "assets", "Audio"), os.path.join(ROOT, "4_SOURCE", "_vo_script.json"),
                         os.path.join(HERE, "assets_ref", "Audio"))   # [v9-d1-sme] a remade clip is timed from its new file
    # the reference's shell art and sounds (vendored in assets_ref/, see README)
    for base, _, files in os.walk(os.path.join(HERE, "assets_ref")):
        rel = os.path.relpath(base, os.path.join(HERE, "assets_ref"))
        os.makedirs(os.path.join(DST, "assets", rel), exist_ok=True)
        for f in files:
            shutil.copy2(os.path.join(base, f), os.path.join(DST, "assets", rel, f))
    # the card game's own page gets the background of pages 4-16 (layer/game_bg_v9.css) and the new cards (game_cards_v9.css)
    gp = os.path.join(DST, "game_jodi.html")
    if os.path.exists(gp):
        g = open(gp, encoding="utf-8").read()
        assert g.count("</head>") == 1 and g.count("</body>") == 1 and "v9-game-bg" not in g, "game_jodi.html: </head>, </body>"
        # ... and the deal / turn of mock-up 2, «पंखा खुलना» (layer/game_fx_v9.*, the user 2026-12-27), after the game's own
        # script; the ghost-hand demo waits for its cards to land before the hand moves (V9FX.dealt(), see game_fx_v9.js)
        k = 'await wait(700); await line("vo_gm_howto");'
        assert g.count(k) == 1, "game_jodi.html: howTo()"
        g = g.replace(k, k + ' if(window.V9FX) await window.V9FX.dealt();')
        # ... and in the demo the child makes the pair माँ-माता (layer/game_demo_v9.js, the user 2026-12-27)
        k1, k2 = "async function howTo(){", "await ghostTap(maa); await ghostTap(maata);"
        assert g.count(k1) == 1 and g.count(k2) == 1, "game_jodi.html: howTo() ghost taps"
        g = g.replace(k1, read("layer", "game_demo_v9.js") + k1).replace(k2, "await userPair(cards, maa, maata);")
        g = g.replace("</body>", '<script id="v9-cardfx">\n' + read("layer", "game_fx_v9.js") + "</script>\n</body>")
        g = g.replace("</head>", '<style id="v9-game-bg">\n' + read("layer", "game_bg_v9.css") + "\n" + read("layer", "game_cards_v9.css") + "\n" + read("layer", "game_fx_v9.css") + "</style>\n"
                      '<script>try{ if(window.parent === window) document.documentElement.classList.add("v9-solo"); }'
                      'catch(e){ }</script>\n</head>')
        # [sme-r3] the SME's game changes (sme3_patches.game)
        g = sme3_patches.game(g, cues)
        open(gp, "w", encoding="utf-8", newline="\n").write(g)

    h = Html(open(os.path.join(SRC, LESSON), encoding="utf-8").read())

    # ---- 1. the shell (file 1's [file9-chrome] / [file9-view] / [qa-ref], see shell/shell_patches.json)
    for p in json.load(open(os.path.join(HERE, "shell", "shell_patches.json"), encoding="utf-8")):
        h.patch(p["old"], p["new"], why=p["why"])

    # the page title: v8 carried another lesson's
    h.patch("<title>SwiftPAL · MTKGA02_L02_S02 · क्रम में लगाओ</title>",
            "<title>SwiftPAL · HI03H02_L02_S01 · समान अर्थ वाले शब्द</title>", why="title")

    # ---- 2. the transition screens: the headline wipes in when the line starts IN THIS LESSON'S clips (measured)
    cue = {}
    old = {"tutorial": 49, "guided": 3337, "practice": 260, "independent": 1074}
    for ph, cid in (("tutorial", "vo_pt_tutorial"), ("guided", "vo_pt_guided"), ("practice", "vo_pt_practice"),
                    ("independent", "vo_pt_practice")):
        ref = os.path.join(HERE, "assets_ref", "Audio", cid + ".ogg")   # [v9-gate-vo] a clip vendored in assets_ref wins (it replaces SRC's in the build)
        v = speech_start_ms(ref if os.path.exists(ref) else os.path.join(SRC, "assets", "Audio", cid + ".ogg"))
        cue[ph] = v if v is not None else old[ph]
    h.patch("const PHASE_GATE_CUE_MS = { tutorial:49, guided:3337, practice:260, independent:1074 };",
            "const PHASE_GATE_CUE_MS = { tutorial:%d, guided:%d, practice:%d, independent:%d };   /* [v9-port] measured on this lesson's vo_pt_* */"
            % (cue["tutorial"], cue["guided"], cue["practice"], cue["independent"]), why="gate cue")

    # ---- 3. the card: the celebration Swiftie's sheets + the lip-sync track of THIS lesson's closing line
    m = re.search(r'(<script type="application/json" id="cardData">)(.*?)(</script>)', h.t, re.S)
    card = json.loads(m.group(2))
    ea = json.load(open(os.path.join(HERE, "shell", "end_anim_meta.json"), encoding="utf-8"))
    ea.pop("_from", None)
    ea["vo"] = "vo_cel_prompt"
    tr = mouth_track(os.path.join(SRC, "assets", "Audio", "vo_cel_prompt.ogg"))
    ea["track"] = tr or {"bits": "0" * 8 + "1" * 120 + "0" * 12, "step_ms": 25, "ms": 3500}
    card["end_anim"] = ea
    # [sme-r3] the order, the shorter texts, Next after each guided page, the voice timings (sme3_patches.card)
    # [v9-vo-align] the lesson's own timings are MEASURED (vo_align.py -> vo_words.json); the game above keeps the estimate,
    # so game_jodi.html is not changed
    lcues, n_meas = vo_cues.measured(os.path.join(SRC, "assets", "Audio"), os.path.join(ROOT, "4_SOURCE", "_vo_script.json"),
                                     os.path.join(HERE, "assets_ref", "Audio"))
    print("  vo_align: %d clips measured, %d estimated" % (n_meas, len(lcues) - n_meas))
    card = sme3_patches.card(card, lcues)
    # [v9-hl-sync] the one-word clips' own timings (vo_cues.build_spans), for lighting a card exactly while its word sounds
    card["vo_word_span"] = vo_cues.build_spans(os.path.join(SRC, "assets", "Audio"), os.path.join(ROOT, "4_SOURCE", "_vo_script.json"),
                                               os.path.join(HERE, "assets_ref", "Audio"))
    body = json.dumps(card, ensure_ascii=False, indent=2).replace("</", "<\\/")
    h.t = h.t[:m.start(2)] + "\n" + body + "\n" + h.t[m.end(2):]
    json.dump(card, open(os.path.join(DST, "card.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    # ---- 4. file 1's ref_port.py, the parts that are not about file 1's own screens
    # the sky layer and its glow (FLN kit) between the cover's background and the stage
    h.patch('<div class="start-bg" aria-hidden="true"></div>\n',
            '<div class="start-bg" aria-hidden="true"></div>\n'
            '<div class="sg-glow" aria-hidden="true"></div>\n'
            '<div class="sg-sky"  aria-hidden="true"></div>\n', why="sky")
    # say(): a page's chain dies with the page (no voice of the screen you left on the new one)
    h.patch("  function say(src, next){\n    let done = false;\n    const go = () => { if(done) return; done = true; if(next) next(); };",
            "  function say(src, next){\n    let done = false;\n"
            "    const _mine = state.mountSeq;   /* [v9-ref] the page this line belongs to */\n"
            "    const go = () => { if(done) return; done = true; if(_mine !== state.mountSeq) return; if(next) next(); };",
            why="say guard")
    h.patch("function mountSlide(idx){\n  state.idx = idx;",
            "function mountSlide(idx){\n  state.mountSeq = (state.mountSeq || 0) + 1;   /* [v9-ref] see say() */\n  state.idx = idx;",
            why="mountSeq")
    # the Play sound gets ~0.45 s alone before the gate's whoosh (file 1 [s03-ref])
    h.patch('      new Promise(resolve=>setTimeout(resolve, document.querySelector(".sg-card.bb-land") ? 520 : 0))]);',
            '      new Promise(resolve=>setTimeout(resolve, document.querySelector(".sg-card.bb-land") ? 520 : 0)),\n'
            '      new Promise(resolve=>setTimeout(resolve, 450))]);   /* [v9-ref] the Play sound alone first */', why="play sfx alone")
    # ?dev=1: a jump cancels a gate in flight; ⌂ reloads the cover clean; the «16:9» mask
    h.patch("  const go = (i)=>{ i = Math.max(0, Math.min(i, CARD.slides.length - 1)); leaveStart(); mountSlide(i); sync(); };",
            "  /* [r77] a jump also cancels a phase transition in flight */\n"
            "  const cancelGate = ()=>{ try{ _gateToken++; const g = $(\"phaseGate\"); if(g) g.classList.remove(\"show\");\n"
            "    $(\"stage\").classList.remove(\"blurred\", \"gating\"); document.body.classList.remove(\"gating\"); }catch(e){} };\n"
            "  const go = (i)=>{ i = Math.max(0, Math.min(i, CARD.slides.length - 1)); cancelGate(); leaveStart(); mountSlide(i); sync(); };",
            why="dev go")
    h.patch('  land.onclick = ()=>{ const sg = $("startGate"); if(sg){ sg.classList.remove("hidden"); document.body.classList.add("is-start"); } };',
            '  /* [v9-ref] ⌂ = the cover, freshly: the page underneath (its voice, its timers) does not carry on */\n'
            '  land.onclick = ()=>{ try{ stopAudio(); }catch(e){} const q = new URLSearchParams(location.search); q.delete("slide");\n'
            '    location.href = location.pathname + "?" + q.toString(); };', why="dev home")
    h.patch("  bar.append(land, first, prev, sel, lbl, next, last);",
            '  /* [v9-ref] the «16:9» button blacks out everything outside the 16:9 stage; click again to remove. Remembered. */\n'
            '  const mask = mk("16:9", "black out everything outside the 16:9 screen (click again to remove)");\n'
            '  const mv = document.createElement("div"); mv.id = "dev169Mask"; document.body.appendChild(mv);\n'
            '  const setMask = (on)=>{ document.body.classList.toggle("dev-169", on); mask.classList.toggle("on", on);\n'
            '    try{ localStorage.setItem("dev169", on ? "1" : "0"); }catch(e){} };\n'
            '  mask.onclick = ()=> setMask(!document.body.classList.contains("dev-169"));\n'
            '  try{ if(localStorage.getItem("dev169") === "1") setMask(true); }catch(e){}\n'
            "  bar.append(land, first, prev, sel, lbl, next, last, mask);", why="dev mask")

    # ---- 5. this lesson's own patches (module sizes, the game, the end screen): lesson_patches.py
    import lesson_patches
    lesson_patches.apply(h, card)
    sme3_patches.lesson(h)
    # [v9-swr] SWFITY-RUN's QA-passed engine fixes for the speaker, the voice and the sounds (swr_qa.py, copied from its build.py)
    import swr_qa
    swr_qa.lesson(h)

    # ---- 6. CSS and JS, after everything else
    css = (read("shell", "shell_head.css") + "\n" + read("ref_s01", "fln_kit.css") + "\n"
           + read("layer", "ref_layer_v9.css") + "\n" + read("layer", "lesson_v9.css") + "\n" + read("layer", "looks_v9.css") + "\n" + read("layer", "t1_sun_v9.css")
           + "\n" + read("layer", "t2_ghar_v9.css") + "\n" + read("layer", "t4_paani_v9.css")
           + "\n" + read("layer", "boards_bg_v9.css") + "\n" + read("layer", "notebook_v9.css") + "\n" + read("layer", "dragfx_v9.css") + "\n" + read("layer", "ghost_v9.css") + "\n" + read("layer", "answers_v9.css") + "\n" + read("layer", "sme3_v9.css") + "\n" + read("layer", "swr_qa_v9.css")
           + "\n" + read("layer", "cover_panda_v9.css")    # [v9-cover-panda] the cover's panda (art_src/make_cover_panda.py)
           + "\n" + read("layer", "teach_words_v9.css"))   # [v9-teach-words] the teaching pages' word bubbles
    h.patch("</head>", '<style id="v9-ref">\n' + css + "\n</style>\n</head>", why="css")
    h.patch("\nboot();\n", "\nboot();\n" + read("ref_s01", "fln_kit.js") + "\n" + read("layer", "ref_layer_v9.js") + "\n"
            + read("layer", "lesson_v9.js") + "\n" + read("layer", "t1_sun_v9.js") + "\n" + read("layer", "t2_ghar_v9.js") + "\n"
            + read("layer", "t4_paani_v9.js") + "\n" + read("layer", "boards_bg_v9.js") + "\n"
            + read("layer", "notebook_v9.js") + "\n" + read("layer", "dragfx_v9.js") + "\n" + read("layer", "ghost_v9.js") + "\n" + read("layer", "answers_v9.js") + "\n" + read("layer", "sme3_v9.js") + "\n" + read("layer", "swr_qa_v9.js") + "\n"
            + read("layer", "cover_panda_v9.js") + "\n"
            + read("layer", "idle_pulse_v9.js") + "\n"   # [v9-idle-pulse] the answer pages' options pulse after 14 s idle
            + read("layer", "bgm_v9.js") + "\n", why="js")   # [v9-bgm2] the cover's and the card game's music
    # the board look switch (?look=1..5) must be on <body> before the first board is drawn
    h.patch('<body class="is-start">', '<body class="is-start">\n<script>\n' + read("layer", "looks_v9.js") + '\n</script>', why="looks")

    open(os.path.join(DST, LESSON), "w", encoding="utf-8", newline="\n").write(h.t)
    print("port_v9: %d patches -> %s" % (h.n, os.path.join(DST, LESSON)))
    print("  gate cues (ms):", cue, " cel track:", (tr or {}).get("ms"), "ms", " vo cues:", len(cues), "clips")


if __name__ == "__main__":
    sys.path.insert(0, HERE)
    main()
