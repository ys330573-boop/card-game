# -*- coding: utf-8 -*-
"""[v9-port] One-off: vendor the reference SHELL into shell/ (run once; its output is kept in this folder).

The reference is the user's file 1, github.com/ys330573-boop/SWFITY-RUN (HI03H11_L01_S03), whose
_build/base_engine_S02.html carries the same engine (2026.08.04b-r4-unified) as this lesson plus the shell that
file 1 and file 2 (github.com/Prashantkumar12345678/Bindu-aur-Chandrabindu) share:
  [file9-view]   16:9 stage fitted in the safe area, the «फ़ोन को घुमाइए» card, fullscreen on Play (phones)
  [file9-chrome] round Play button (hidden while the greeting plays, pop + pulse), grey speakers while a voice plays,
                 the → Next pill, the three transition screens, the celebration Swiftie kit
  [qa-ref]       tab-away freeze, background music, zoom / long-press locks, guided pages move on by themselves

Each kept hunk is stored as an exact (old -> new) pair: `old` is THIS lesson's text (it must occur exactly once in the
v8 build), `new` is the reference's. Lesson-specific hunks (the reference's own modules, its round-3 quest, and the
places where this lesson's v8 hint / idle logic differs) are NOT taken - the SME's v8 logic stays.

usage: python -I extract_shell.py <this lesson's v8 HTML> <file1 _build/base_engine_S02.html>
"""
import difflib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))

# engine-script hunks taken (index -> why). Indices are those of SequenceMatcher(...).get_grouped_opcodes(3).
ENGINE_KEEP = {
    0:  "[file9-view] fit(): 16:9 contain-fit inside the safe area, rotate card, fullscreen",
    1:  "[qa-ref] the voice context is not resumed while the tab is hidden",
    2:  "[file9-chrome] grey speakers while a voice plays + [qa-ref] background music, tab-away audio, zoom locks",
    3:  "[qa-ref] confetti sound",
    4:  "[qa-ref] guided pages move on by themselves after the right answer; [file9-chrome] Next stays once shown",
    12: "[qa-ref] say(): the 9 s net waits for a long clip that is still sounding",
    27: "[file9-chrome] clearHost stops the celebration Swiftie's loops",
    28: "[file9-chrome] a new page hides → until its activity is done",
    29: "[qa-ref] no music on the end screen",
    32: "[file9-chrome] the three transition screens (talking Swiftie, whoosh, magenta headline wiping in)",
    33: "[file9-chrome] the celebration Swiftie kit (jump, then lip-synced line)",
    34: "[file9-chrome] warm the new UI art",
    35: "[file9-chrome] the round Play button: hidden while the greeting plays, then pop + pulse",
    36: "[file9-chrome] once heard, a tap on Play is not a replay",
    37: "[file9-chrome] Play's own sound, music on Play, fullscreen on phones",
    38: "[file9-chrome] the → tap plays its sound",
}
HEAD_KEEP = {
    0: "[qa-ref] tab-away freeze + notranslate + viewport-fit=cover",
    4: "[file9-chrome] loader.webp",
    5: "[file9-chrome] the round Play button markup",
    6: "[file9-chrome] the celebration image is the kit's",
    7: "[file9-chrome] the gate image is set per gate + [file9-view] the rotate card",
}


def split(path):
    h = open(path, encoding="utf-8").read()
    i = h.index('<script type="application/json" id="cardData">')
    j = h.index("</script>", i)
    return h[:i].split("\n"), h[j:].split("\n"), h


def hunks(a, b, n):
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    out = []
    for g in sm.get_grouped_opcodes(n):
        i1, i2, j1, j2 = g[0][1], g[-1][2], g[0][3], g[-1][4]
        out.append(("\n".join(a[i1:i2]), "\n".join(b[j1:j2])))
    return out


def main(ours, base):
    oh, oe, _ = split(ours)
    bh, be, braw = split(base)
    eng = hunks(oe, be, 3)
    head = hunks(oh, bh, 2)
    pairs = []
    for k, why in HEAD_KEEP.items():
        old, new = head[k]
        if k == 7:   # the GSAP block that follows the rotate card belongs to file 1's round-3 quest: not taken
            new = new.split("<script>/* [r3-journey]")[0].rstrip("\n")
            old = old.rstrip("\n")
        pairs.append({"part": "head", "why": why, "old": old, "new": new})
    for k, why in ENGINE_KEEP.items():
        old, new = eng[k]
        pairs.append({"part": "engine", "why": why, "old": old, "new": new})
    os.makedirs(os.path.join(HERE, "shell"), exist_ok=True)
    json.dump(pairs, open(os.path.join(HERE, "shell", "shell_patches.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)

    # the shell CSS: [file9-chrome] generic part (page, loader, Play, speakers, Next, gates, end screen),
    # the rotate card, the [qa-ref] teach-Next rule. Cut by their own markers in the reference.
    L = braw.split("\n")
    def block(start_pat, end_pat):
        s = next(i for i, l in enumerate(L) if start_pat in l)
        if not L[s].lstrip().startswith("/*"):   # the marker sits on a comment's second line: take its opening line too
            s -= 1
        e = next(i for i in range(s + 1, len(L)) if end_pat in L[i])
        return "\n".join(L[s:e])
    css = [
        block("[file9-chrome] HI02H04_L03_S02 (File9", "/* ---- option tiles, text boxes, blanks, chips: File9's look"),
        block("/* the screen around the stage (fit()): centred in the phone's safe area", "/* [tut-stack]"),
        block("/* [qa-ref] 2026-12-08, behaviour from HINDI-DEAR-STOTRY + the HTML Self Review Checklist:", "/* ==================================================== [bb-land]"),
    ]
    hdr = ("/* [v9-port] VENDORED from github.com/ys330573-boop/SWFITY-RUN _build/base_engine_S02.html (file 1), the parts of\n"
           "   its [file9-chrome] / [file9-view] / [qa-ref] CSS that are not tied to file 1's own modules. Unchanged. */\n")
    open(os.path.join(HERE, "shell", "shell_head.css"), "w", encoding="utf-8").write(hdr + "\n\n".join(css) + "\n")
    print("pairs:", len(pairs), " css lines:", sum(c.count("\n") + 1 for c in css))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
