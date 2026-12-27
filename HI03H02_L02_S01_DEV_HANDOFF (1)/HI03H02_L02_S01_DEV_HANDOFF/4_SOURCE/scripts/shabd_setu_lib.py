# -*- coding: utf-8 -*-
"""«शब्द सेतु» — the lesson builder for LO HI03H02_L02 (Grade 3 Hindi vocabulary: पर्यायवाची, विलोम).

THE RIVER-BRIDGE LOOK (2026-12-07). The LO's own name is शब्द सेतु («word bridge»), so the lesson
is a river crossing: स्विफ्टी wants to reach the village fair on the far bank, and every pair of
words laid side by side becomes one plank. The rope/clip look of HI03H05_L02 is NOT used here (the
user: «रोप धागे वाला सिर्फ नाउन और वर्ब के लिए था — यह कॉन्सेप्ट बिल्कुल अलग है»).

Modules (engine_local/setu_modules.js, patched in by patch_moti.py):
  SETU_MEET    tutorial: picture in the sky, a word on each bank, the plank drops, स्विफ्टी crosses
  SWAP         «बदलकर देखिए» — the substitution test (demo / guided ghost-tap / test with ladder)
  PLANK_PICK   tap the same-meaning plank bobbing in the water; it flies into the gap
  PAIR_BRIDGE  drag planks across up to three crossings; cap 2 = two same-meaning words
  IFRAME_GAME  the round-3 game in an iframe (shell shared with the rope modules)

THE CABLE-CAR LOOK (2026-12-11, look="cable"): the user's own theme (Saman_Arth_Cable_Car_Source)
on the SAME card data — engine_local/cable_modules.js replaces the four modules when CARD.look ==
"cable". One square cabin = one meaning; words board it as tickets from the station. No game slide
(the independent round is built later).

This class REUSES bhasha_moti_lib.Lesson for the plumbing (vo registry, card, stale-audio
quarantine, emit) and replaces the card look and the guards. Content lives in build_skill_*.py.
Register: आप. The mascot is «स्विफ्टी».
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from bhasha_moti_lib import Lesson, VER_RE, bare   # noqa: E402

SETU_MODULES = ["SETU_MEET", "SWAP", "PLANK_PICK", "PAIR_BRIDGE", "IFRAME_GAME"]
SETU_CODE = [("function renderSetuLanding(", "the setu landing"),
             ("function cardEl(", "the v2 master-card kit"),
             ("function makeHints(", "the three-rung hint ladder"),
             ("function revealHand(", "the per-slide Hint-3 hand switch"),
             ("function sayLocked(", "the per-item praise under an input lock")]
BAD_THEME = ["रस्सी", "क्लिप", "मोती", "माला", "सीपी", "सुफ्ती", "डालिए"]
CABLE_CODE = [("function renderCableLanding(", "the cable-car landing"), ("function cabinEl(", "the square cabin")]
CABLE_BAD = ["तख़्त", "तख्त", "पुल", "नदी", "पत्थर", "मेला", "मेले"]   # river-bridge words must not leak into the cable look
TUM = ["करो", "देखो", "सुनो", "बताओ", "डालो", "चुनो", "सोचो", "पढ़ो", "तुम", "तुमने", "ढूँढो", "रखो", "खींचो"]


class SetuLesson(Lesson):
    def __init__(self, *a, landing_img=None, landing_planks=None, translit=None, look="setu", landing_cabins=None,
                 end_cabins=None, end_title="", end_msg="", **kw):
        kw["landing_cards"] = []                 # the setu landing has no picture cards: a scene + planks
        super().__init__(*a, **kw)
        self.landing_planks = list(landing_planks or [])
        self.landing_img = landing_img
        self.tr = dict(translit or {})      # Devanagari word -> ascii slug for clip ids
        self.look = look
        self.landing_cabins = list(landing_cabins or [])   # [(img_key, emoji, [word, word])]
        self.end_cabins = list(end_cabins or [])
        self.end_title, self.end_msg = end_title, end_msg

    def sid(self, w):
        w = bare(w)
        if w not in self.tr:
            raise KeyError("no ascii slug for %r — add it to the builder's TR table" % w)
        return self.tr[w]

    def word(self, w):
        """the word alone, spoken — one shared clip per word across the whole lesson"""
        return self.vo("vo_w_" + self.sid(w), bare(w))

    # ------------------------------------------------------------------ tutorial
    def meet(self, sid, heading, prompt, a, b, img_key, emoji, line_a, lines_b, line, rule=None, chip=None, banner=None):
        s = sid.lower()
        au = {"prompt": self.vo("vo_%s_prompt" % s, prompt)}
        if rule:
            au["rule"] = self.vo("vo_%s_rule" % s, rule)
        d = {"a": a, "b": list(b), "img": self.img(img_key, emoji), "emoji": emoji,
             "audio_a": self.vo("vo_%s_a" % s, line_a),
             "audio_b": [self.vo("vo_%s_b%d" % (s, i + 1), t) for i, t in enumerate(lines_b)],
             "line": self.vo("vo_%s_line" % s, line), "no_heading": True}
        if chip:
            d["chip"] = chip
        return self._banner({"id": sid, "phase": "tutorial", "eis": "iconic", "type": "SETU_MEET",
                "prompt_hi": heading, "audio": au, "data": d}, banner)

    def _opts(self, sid, options):
        """options = [(word, ok, why_or_None)]"""
        out = []
        for w, ok, why in options:
            o = {"w": w, "ok": bool(ok), "audio": self.word(w)}
            if why:
                o["why"] = self.vo("vo_why_%s_%s" % (sid.lower(), self.sid(w)), why)
            out.append(o)
        return out

    def swap_demo(self, sid, heading, prompt, pre, word, post, img_key, emoji, options, demo, summary,
                  phase="tutorial", ghost=None, banner=None, feedback=None):
        """demo = [(option_word, line)] — tried in order, zero input.
        cable v3: phase="guided" + ghost=<line> → the ghost hand drags the ticket into the sentence
        (one ghost animation that opens the sentence block); feedback = the ✓ line shown at the end."""
        s = sid.lower()
        opts = self._opts(sid, [(w, ok, None) for w, ok in options])
        idx = {o["w"]: i for i, o in enumerate(opts)}
        sl = {"id": sid, "phase": phase, "eis": "iconic", "type": "SWAP", "prompt_hi": heading,
                "audio": {"prompt": self.vo("vo_%s_prompt" % s, prompt),
                          "summary": self.vo("vo_%s_summary" % s, summary)},
                "data": {"mode": "demo", "pre": pre, "word": word, "post": post,
                         "img": self.img(img_key, emoji), "emoji": emoji, "options": opts, "no_heading": True,
                         "demo": [{"o": idx[w], "line": self.vo("vo_%s_d%d" % (s, n + 1), t)}
                                  for n, (w, t) in enumerate(demo)]}}
        if ghost:
            sl["data"]["ghost"] = self.vo("vo_%s_ghost" % s, ghost)
        if feedback:
            sl["data"]["feedback"] = feedback
        return self._banner(sl, banner)

    def swap_guided(self, sid, heading, prompt, pre, word, post, img_key, emoji, options, ask, early, explain, banner=None):
        s = sid.lower()
        return self._banner({"id": sid, "phase": "guided", "eis": "enactive", "type": "SWAP", "prompt_hi": heading,
                "audio": {"prompt": self.vo("vo_%s_prompt" % s, prompt)},
                "data": {"mode": "guided", "pre": pre, "word": word, "post": post,
                         "img": self.img(img_key, emoji), "emoji": emoji, "no_heading": True,
                         "options": self._opts(sid, [(w, ok, None) for w, ok in options]),
                         "ask": self.vo("vo_%s_ask" % s, ask), "early": self.vo("vo_%s_early" % s, early),
                         "explain": self.vo("vo_%s_explain" % s, explain)}}, banner)

    def _rungs(self, sid, prompt, hint1, hint2, hint3=None, correct=None):
        return super()._rungs(sid, prompt, hint1, hint2, hint3, correct)

    def swap(self, sid, heading, prompt, pre, word, post, img_key, emoji, options, hint1, hint2, hint3, correct, banner=None):
        return self._banner({"id": sid, "phase": "guided", "eis": "symbolic", "type": "SWAP", "prompt_hi": heading,
                "audio": self._rungs(sid, prompt, hint1, hint2, hint3, correct),
                "data": {"mode": "test", "pre": pre, "word": word, "post": post,
                         "img": self.img(img_key, emoji), "emoji": emoji, "no_heading": True,
                         "hint3_hand": self.hand.get(sid, True), "options": self._opts(sid, options)}}, banner)

    def pick(self, sid, heading, prompt, word, img_key, emoji, options, hint1, hint2, hint3, correct, banner=None):
        return self._banner({"id": sid, "phase": "guided", "eis": "symbolic", "type": "PLANK_PICK", "prompt_hi": heading,
                "audio": self._rungs(sid, prompt, hint1, hint2, hint3, correct),
                "data": {"word": word, "img": self.img(img_key, emoji), "emoji": emoji,
                         "audio_word": self.word(word), "no_heading": True,
                         "hint3_hand": self.hand.get(sid, True), "options": self._opts(sid, options)}}, banner)

    def pairs(self, sid, heading, prompt, rows, planks, hint1, hint2, banner=None):
        """rows = [(key, word, img_key, emoji, cap)];
           planks = [(word, bin_or_None, correct_line, reveal_line, why_or_keep)]"""
        s = sid.lower()
        R = [{"key": k, "word": w, "img": self.img(ik, e), "emoji": e, "audio": self.word(w), "cap": cap}
             for k, w, ik, e, cap in rows]
        P = []
        for w, b, ok_line, rev, extra in planks:
            p = {"w": w, "bin": b, "audio": self.word(w)}
            if b:
                p["correct"] = self.vo("vo_ok_%s_%s" % (s, self.sid(w)), ok_line)
                p["reveal"] = self.vo("vo_rev_%s_%s" % (s, self.sid(w)), rev)
            else:
                p["keep"] = self.vo("vo_keep_%s_%s" % (s, self.sid(w)), extra)
                p["why"] = p["keep"]
            P.append(p)
        a = {"prompt": self.vo("vo_%s_prompt" % s, prompt), "hint1": self.vo("vo_%s_hint1" % s, hint1),
             "hint2": self.vo("vo_%s_hint2" % s, hint2)}
        return self._banner({"id": sid, "phase": "guided", "eis": "enactive", "type": "PAIR_BRIDGE", "prompt_hi": heading,
                "audio": a, "data": {"rows": R, "planks": P, "no_heading": True,
                                     "hint3_hand": self.hand.get(sid, True)}}, banner)

    def _banner(self, slide, banner):
        """v2 (master file): a guided screen shows the instruction banner. Its text must be spoken
        word for word in one of the slide's own VO lines (shown text == VO)."""
        if banner:
            slide["prompt_hi"] = banner
            slide["data"]["no_heading"] = False
            slide["_banner"] = True
        return slide

    def stones_game(self, sid, src, heading, stages, lines):
        """«पत्थरों पर छलाँग» — stages = [{"name", "hops":[{"word","ok","others":[w,w]}]}];
           lines = {key: text} for the fixed lines. Every hop's ask/praise is recorded."""
        vo = {k: self.vo("vo_gm_" + k, t) for k, t in lines.items()}
        st = []
        for n, sg in enumerate(stages):
            hops = []
            for h in sg["hops"]:
                w, ok = h["word"], h["ok"]
                hid = self.sid(w)
                hops.append({"word": w, "ok": ok, "others": h["others"],
                             "ask": self.vo("vo_gm_ask_" + hid, "%s। इसका समान अर्थ वाला पत्थर चुनिए।" % w),
                             "praise": self.vo("vo_gm_ok_" + hid, "शाबाश! %s और %s का मतलब एक ही है।" % (w, ok)),
                             "names": {x: self.word(x) for x in [ok] + list(h["others"])}})
            st.append({"name": sg["name"], "hops": hops})
        clips = {k: "assets/Audio/%s.ogg" % v for k, v in vo.items()}
        return {"id": sid, "phase": "practice", "eis": "enactive", "type": "IFRAME_GAME", "prompt_hi": heading,
                "audio": {"prompt": vo["intro"]},
                "data": {"src": src, "game": "stones", "no_heading": True, "stages": st, "vo": clips}}

    # ------------------------------------------------------------------ card look
    def card(self, slides):
        c = super().card(slides)
        if self.look == "cable":
            cab = lambda L: [{"img": self.img(k, e), "emoji": e, "words": list(ws)} for k, e, ws in L]
            c["look"] = "cable"
            c["theme"] = "cable"
            c["landing_hero"] = {"kind": "cable", "cells": cab(self.landing_cabins), "end_cells": cab(self.end_cabins),
                                 "end_title": self.end_title, "end_msg": self.end_msg}
            c["assets"]["theme_files"] = ["assets/Images/bg_cable_valley.svg", "assets/Images/cable_cabin.svg",
                                          "assets/Images/cable_swiftee.webp"]
            c["_emoji_fallback"] = dict(self.images)
            c["assets"]["image"] = {k: "assets/Images/%s.png" % k for k in sorted(self.images)}
            c["assets"]["scene_svg"] = "assets/Images/bg_cable_valley.svg"
            c["phase_transition_audio"] = {k: v for k, v in c["phase_transition_audio"].items()
                                           if k in self.gate_vo or k == "tutorial"}
            c["signals_expected"] = ["slide_entered", "slide_completed", "setu_swap", "setu_pick",
                                     "setu_pair_item", "setu_pair_complete", "answer_wrong", "hint_shown",
                                     "idle_cue", "phase_transition", "lesson_completed"]
            return c
        c["look"] = "setu"
        c["theme"] = "setu"
        c["landing_hero"] = {"kind": "setu", "img": self.landing_img, "emoji": "🌉",
                             "cells": [{"word": w} for w in self.landing_planks]}
        for k, e in (("bg_setu_nadi", "🏞️"), ("obj_takhta", "🪵"), ("obj_board", "🪧"), ("obj_khamba", "🗿")):
            self.img(k, e)
        if self.landing_img:
            self.img(self.landing_img, "🌉")
            c["_emoji_fallback"] = dict(self.images)
            c["assets"]["image"] = {k: "assets/Images/%s.png" % k for k in sorted(self.images)}
        c["signals_expected"] = ["slide_entered", "slide_completed", "setu_swap", "setu_pick",
                                 "setu_pair_item", "setu_pair_complete", "answer_wrong", "hint_shown",
                                 "idle_cue", "phase_transition", "game_started", "game_hop",
                                 "game_complete", "lesson_completed"]
        return c

    # ------------------------------------------------------------------ guards
    def guards(self, src, slides, card):
        m = VER_RE.search(src)
        if not m:
            sys.exit("X  no ENGINE_VERSION in engine_local")
        for name in sorted(set(SETU_MODULES) | {s["type"] for s in slides if s["type"] != "CELEBRATION"}):
            if ("SlideModules." + name + " = ") not in src:
                sys.exit("X  engine_local lacks %s — run engine_local/patch_moti.py + inject_train.py" % name)
        for need, why in SETU_CODE + (CABLE_CODE if self.look == "cable" else []):
            if need not in src:
                sys.exit("X  engine_local lacks %s — run engine_local/patch_moti.py + inject_train.py" % why)
        print("  OK  engine: %s  (per-game engine_local, %s look)" % (m.group(1), self.look))

        ph = [s["phase"] for s in slides]
        order = {"tutorial": 0, "guided": 1, "practice": 2, "independent": 2}
        if ph[0] != "tutorial" or "guided" not in ph or ph[-1] != "independent" or \
           [order[p] for p in ph] != sorted(order[p] for p in ph):
            sys.exit("X  flow guard: phases %s" % ph)
        print("  OK  flow guard: %s" % card["phase_distribution"])

        texts = list(self.audio.items()) + [("", s.get("prompt_hi", "")) for s in slides] + [("", self.title_hi)]
        for vid, t in texts:
            for b in TUM:
                if re.search(r"(?<![ऀ-ॿ])" + b + r"(?![ऀ-ॿ])", t):
                    sys.exit("X  register guard: %r is a तुम form in: %s" % (b, t))
            for b in BAD_THEME + self.banned + (CABLE_BAD if self.look == "cable" else []):
                if b in t:
                    sys.exit("X  theme guard: %r in: %s" % (b, t))
        for s in slides:
            if not (s.get("prompt_hi") or "").strip():
                sys.exit("X  prompt guard: %s has no heading text" % s["id"])
        norm = lambda t: re.sub(r"[\s।,!?]+", " ", t).strip()
        for s in slides:
            if s.get("_banner"):
                dd = s["data"]
                said = [self.audio.get(v, "") for v in list((s.get("audio") or {}).values()) +
                        [dd.get(k) for k in ("ask", "explain", "audio_a", "line", "ghost") if dd.get(k)] +
                        list(dd.get("audio_b") or [])]
                if not any(norm(s["prompt_hi"]) in norm(t) for t in said):
                    sys.exit("X  banner guard: %s banner %r is not spoken in its VO" % (s["id"], s["prompt_hi"]))
        if self.look == "cable":   # every on-screen feedback / end line must be spoken somewhere
            allvo = [norm(t) for t in self.audio.values()]
            shown = [s["data"]["feedback"] for s in slides if (s.get("data") or {}).get("feedback")]
            hero = card.get("landing_hero") or {}
            shown += [hero.get("end_title", ""), hero.get("end_msg", "")]
            for t in shown:
                if t and not any(norm(t) in v for v in allvo):
                    sys.exit("X  shown-text guard: %r is shown but never spoken" % t)
            for f in card["assets"].get("theme_files", []):
                if not os.path.exists(os.path.join(self.bundle, f)):
                    sys.exit("X  theme guard: missing %s" % f)
        print("  OK  prompt + register + theme guard: आप throughout (%d clips)" % len(self.audio))

        # no word pair twice: every target word is met once in the lesson (the user: «रिपीटेशन मत करो»)
        seen = {}
        for s in slides:
            d, a = s.get("data") or {}, s.get("audio") or {}
            t = s["type"]
            words = []
            if t == "SETU_MEET":
                words = [d["a"]] + d["b"]
            elif t == "SWAP":
                words = [d["word"]] + [o["w"] for o in d["options"] if o["ok"]]
                if sum(o["ok"] for o in d["options"]) != 1:
                    sys.exit("X  swap guard: %s needs exactly one same-meaning option" % s["id"])
                if d["mode"] == "test":
                    for need in ("prompt", "hint1", "hint2", "hint3", "correct"):
                        if not a.get(need):
                            sys.exit("X  hint guard: %s has no %s" % (s["id"], need))
                    for o in d["options"]:
                        if not o["ok"] and not o.get("why"):
                            sys.exit("X  hint guard: %s distractor %r has no Hint-2 «why» line" % (s["id"], o["w"]))
            elif t == "PLANK_PICK":
                words = [d["word"]] + [o["w"] for o in d["options"] if o["ok"]]
                if sum(o["ok"] for o in d["options"]) != 1:
                    sys.exit("X  pick guard: %s needs exactly one same-meaning plank" % s["id"])
                for need in ("prompt", "hint1", "hint2", "hint3", "correct"):
                    if not a.get(need):
                        sys.exit("X  hint guard: %s has no %s" % (s["id"], need))
                for o in d["options"]:
                    if not o["ok"] and not o.get("why"):
                        sys.exit("X  hint guard: %s distractor %r has no Hint-2 «why» line" % (s["id"], o["w"]))
            elif t == "PAIR_BRIDGE":
                caps = {r["key"]: r["cap"] for r in d["rows"]}
                got = {}
                for p in d["planks"]:
                    if p["bin"]:
                        if p["bin"] not in caps:
                            sys.exit("X  pair guard: %s plank %r for a row that does not exist" % (s["id"], p["w"]))
                        got[p["bin"]] = got.get(p["bin"], 0) + 1
                        words.append(p["w"])
                    elif not p.get("keep"):
                        sys.exit("X  hint guard: %s distractor %r lacks its Hint-3 «keep» line" % (s["id"], p["w"]))
                if got != caps:
                    sys.exit("X  pair guard: %s row capacity %s != planks %s" % (s["id"], caps, got))
                words += [r["word"] for r in d["rows"]]
            elif t == "IFRAME_GAME":
                if not os.path.exists(os.path.join(self.bundle, d["src"])):
                    sys.exit("X  game guard: %s not found in the bundle" % d["src"])
                for n, sg in enumerate(d.get("stages", [])):
                    if len(sg["hops"]) != 3:
                        sys.exit("X  game guard: stage %d needs 3 hops" % (n + 1))
                    for h in sg["hops"]:
                        if len(h["others"]) != 2:
                            sys.exit("X  game guard: hop %r needs 2 distractors" % h["word"])
                for sg in d.get("stages", []):
                    for h in sg["hops"]:
                        words += [h["word"], h["ok"]]
                for k in ("intro", "wrong", "stage_done", "final"):
                    if k not in d.get("vo", {}):
                        sys.exit("X  game guard: missing VO %s" % k)
            for w in words:
                w = bare(w)
                if w in seen and seen[w] != s["id"]:
                    sys.exit("X  repetition guard: %r appears on %s and %s" % (w, seen[w], s["id"]))
                seen[w] = s["id"]
            if t in ("SWAP", "PLANK_PICK", "PAIR_BRIDGE") and d.get("mode") not in ("demo", "guided") \
               and "hint3_hand" not in d:
                sys.exit("X  hint guard: %s does not say whether Hint 3 shows the hand" % s["id"])
        print("  OK  content guard: one same-meaning answer per screen, every distractor explained, "
              "no target word twice (%d words)" % len(seen))

        declared = set(card["assets"]["audio"])
        for s in slides:
            for v in (s.get("audio") or {}).values():
                if v not in declared:
                    sys.exit("X  audio guard: %s -> %s undeclared" % (s["id"], v))
        print("  OK  audio guard: %d clips declared" % len(declared))
