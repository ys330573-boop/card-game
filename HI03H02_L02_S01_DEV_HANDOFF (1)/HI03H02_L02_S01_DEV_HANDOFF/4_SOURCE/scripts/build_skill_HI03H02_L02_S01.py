# -*- coding: utf-8 -*-
"""Build HI03H02_L02_S01 — Grade 3 Hindi: समान अर्थ वाले शब्द (पर्यायवाची) · v4 SIMPLE (no theme).

v4, 2026-12-14 — THE USER'S RULING: no theme, simple and big.
  * Teaching (T1, T2, T4) = the engine's grid box with स्विफ्टी bottom-left (as in «नाम वाले शब्द»): one
    big picture glows; each tap pops a word-bubble out of it — first to the left («यह घर है।»), then the
    same-meaning words to the right («घर को मकान भी कहते हैं।»). engine_local SETU_MEET (tap-reveal).
  * D1 opens the guided part: a ghost hand shows how to drag a word to its card (zero input).
  * Guided screens = plain white cards (engine_local/simple_styles.css on the cable logic).
  * GAME = «जोड़ी मिलाइए» (game_jodi.html, the user's brief: a Hindi synonym MEMORY game, two stages of
    6 cards, with a ghost how-to and a guided round), before the celebration.
  * The title-screen design is still to come from the user. The v3d cable-car build is in
    _quarantine/cable_v3d_2026-12-14/.

(history) v3: THE CABLE-CAR LOOK.

v3, 2026-12-11 — THE CABLE-CAR LOOK. The user's own theme (Saman_Arth_Cable_Car_Source) on the
same content and the same engine logic: look="cable" → engine_local/cable_modules.js. One square
cabin = one meaning; same-meaning words ride in it. Words wait at the station (left) as tickets and
are dragged RIGHT (or tapped) into the cabin. No game slide (the developer builds the independent
round later). The river-bridge build (v2) and its script are in the bundle's _quarantine.

CONTENT ONLY — the look, the ladder and the guards live in shabd_setu_lib.py (+ engine_local/
setu_modules.js). First build, 2026-12-07, to the user's brief: a completely new flow and design
(no rope), a delightful theme, and a game of my own (the user is also making one).

Curriculum (verbatim, curriculum/hindi_g3_skills.json, from Hindi_fusion master_G3.xlsx):
    HI03H02_L02_S01 · चित्र/वाक्य की सहायता से समान अर्थ (पर्यायवाची) वाले शब्द पहचानता है।
    LO HI03H02_L02 शब्द सेतु (monster गुट्टू) — पढ़ते और कहानी को समझते समय विभिन्न पाठों में आए
    अपरिचित शब्दों के बीच संबंध स्थापित करता/करती है।
Carried (labelled) from the old progression file, old code HI03H02_L01_S01:
    pedagogy  ट्यूटोरियल: एक शब्द और उसके समान-अर्थ वाले शब्द चित्र सहित (सुंदर/खूबसूरत) ·
              गाइडेड: चित्र/वाक्य के सहारे चुने · स्वतंत्र: नए शब्दों के समान-अर्थ स्वयं पहचाने
    interaction  पर्यायवाची मिलान: खींचकर मिलाना, चित्र सहारे के रूप में
    misconceptions  (1) साहचर्य वाले शब्द को समान-अर्थ मानना (सुंदर → फूल, रात → चाँद)
                    (2) एक ही पर्यायवाची रटना, नया संदर्भ न पहचानना

THE DESIGN
  * Theme «केबल कार» (v3): one square cabin = one meaning; its top window shows the picture and the
    word, its lower windows hold the same-meaning words. The words wait in a row of tickets above
    the आगे button and are dragged UP into the cabin (or tapped).
  * PROGRESSION (v3b, the user's ruling 2026-12-11): easy → hard. Tutorial: picture → its words
    (2 words, then 3). Guided: one empty seat (G1, G2, G7) → two empty seats (G6) → three cabins
    (G3, G8) → sentences last: ONE ghost animation with only two words (बगीचा: सुंदर → खूबसूरत)
    shows how and why, then every sentence screen (आसमान, खुश, डर, गुस्सा — feelings last).
  * The core idea is the SUBSTITUTION TEST «बदलकर देखिए» (T3, T5, G4, G5, G9): put the word in the
    sentence — the meaning stays → same meaning (✓, picture unchanged); it changes → not (picture
    muddled, ?). It answers misconception 1 directly: every distractor on a test screen is an
    ASSOCIATED word (पत्ता for पेड़, बिल्ली for डर, हाथी for जंगल …) and its Hint-2 line says why.
  * Misconception 2: one word, more than one same-meaning word — T4 पानी = जल = नीर, G6 आँख =
    नेत्र = नयन (two planks on one crossing).
  * No repetition (the user's S02 note, kept as a rule): no target word appears twice in the
    lesson — enforced by the library's repetition guard.

Pair ledger (v3b order) — tutorial: सूरज-सूर्य · घर-मकान · पानी-जल-नीर
guided: पेड़-वृक्ष · दोस्त-मित्र · जंगल-वन · आँख-नेत्र-नयन · चाँद-चंद्रमा, हवा-पवन, बादल-मेघ ·
        फूल-पुष्प, किताब-पुस्तक, रास्ता-मार्ग · [ghost] सुंदर-खूबसूरत · आसमान-आकाश · खुश-प्रसन्न ·
        डर-भय · गुस्सा-क्रोध
(the v2 game's pairs are kept in _quarantine for the developer's independent round)

Run:  PYTHONUTF8=1 py -3.13 build_skill_HI03H02_L02_S01.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from shabd_setu_lib import SetuLesson   # noqa: E402


class LessonV4(SetuLesson):
    """D1 (a zero-input ghost demo) and the memory game (its own pairs, checked in its own file) have no hint
    ladder, so these two are left out of the content guards. v5: neither repeats any pair of the lesson."""
    def guards(self, src, slides, card):
        return super().guards(src, [s for s in slides if not s.get("_unguarded")], card)

    def card(self, slides):
        c = super().card(slides)
        # v8 (2026-12-15): the master file's scaffold (binduaurchandrabindu.vercel.app) — the question is said again
        # after every 13 s of quiet; no second idle line from the hint ladder; 3 rungs, hand on rung 3, silent finish.
        c["scaffold_rules"] = {"nudge_timeout_ms": {"guided": 13000, "practice": 13000}, "idle_vo_replay_ms": 13000,
                               "idle_hint_ms": 0, "max_attempts": 3, "hint_levels": 3, "hand_on_attempt": 3,
                               "hand_on_hint3": True, "lock_after_hint3": True, "reveal_on_attempt": 3,
                               "silent_after_reveal": True}
        return c


TR = {  # Devanagari word -> ascii slug for clip ids (vo_w_<slug>)
    "सूरज": "suraj", "सूर्य": "surya", "घर": "ghar", "मकान": "makaan", "सुंदर": "sundar",
    "खूबसूरत": "khoobsurat", "फूल": "phool", "ऊँचा": "ooncha", "पानी": "paani", "जल": "jal",
    "नीर": "neer", "आसमान": "aasmaan", "आकाश": "aakash", "तारे": "taare", "चम्मच": "chammach",
    "पेड़": "ped", "वृक्ष": "vriksh", "पत्ता": "patta", "किताब": "kitaab", "दोस्त": "dost",
    "मित्र": "mitra", "खेल": "khel", "बस": "bas", "चाँद": "chaand", "चंद्रमा": "chandrama",
    "हवा": "hawa", "पवन": "pawan", "बादल": "baadal", "मेघ": "megh", "डर": "dar", "भय": "bhay",
    "बिल्ली": "billi", "दूध": "doodh", "खुश": "khush", "प्रसन्न": "prasann", "तोहफ़ा": "tohfa",
    "पेंसिल": "pencil", "आँख": "aankh", "नेत्र": "netra", "नयन": "nayan", "चश्मा": "chashma",
    "जंगल": "jangal", "वन": "van", "शेर": "sher", "रास्ता": "raasta", "मार्ग": "maarg",
    "पुष्प": "pushp", "पुस्तक": "pustak", "गुस्सा": "gussa", "क्रोध": "krodh", "दहाड़": "dahaad",
    "कटोरी": "katori", "धूप": "dhoop",
    # v5: D1 + the memory game take NEW basic pairs (the user: no example twice)
    "आग": "aag", "अग्नि": "agni", "धुआँ": "dhuaan", "लकड़ी": "lakdi", "कुर्सी": "kursi",
    "माँ": "maa", "माता": "maata", "धरती": "dharti", "पृथ्वी": "prithvi", "पहाड़": "pahaad", "पर्वत": "parvat",
    "खाना": "khaana", "भोजन": "bhojan", "सुबह": "subah", "सवेरा": "savera", "समुद्र": "samudra", "सागर": "saagar",
    "बच्चा": "bachcha", "बालक": "baalak", "नाव": "naav", "नौका": "nauka", "चिड़िया": "chidiya", "पक्षी": "pakshi",
    "साँप": "saanp", "सर्प": "sarp",
    # v8: the game's 8-card level + the new wrong options (no word appears twice in the lesson)
    "गाँव": "gaanv", "ग्राम": "graam", "कपड़ा": "kapda", "वस्त्र": "vastra", "दरवाज़ा": "darwaza", "द्वार": "dwaar",
    "टोपी": "topi", "हाथी": "haathi", "घड़ी": "ghadi",
}

L = LessonV4(
    code="HI03H02_L02_S01",
    title_hi="समान अर्थ वाले शब्द", title_en="Words with the same meaning (synonyms)",
    skill_hi="चित्र/वाक्य की सहायता से समान अर्थ (पर्यायवाची) वाले शब्द पहचानता है।",
    landing_vo="नमस्ते दोस्त, मैं हूँ स्विफ्टी! आज हम ऐसे शब्द सीखेंगे, जिनका मतलब एक ही होता है।",
    landing_cards=None,
    look="cable",
    end_title="वाह!", end_msg="आपने समान अर्थ वाले शब्द पहचानना सीख लिया!",
    landing_cabins=[("obj_suraj", "☀️", ["सूरज", "सूर्य"]), ("obj_ghar", "🏠", ["घर", "मकान"])],
    end_cabins=[("obj_suraj", "☀️", ["सूरज", "सूर्य"]), ("obj_paani", "💧", ["पानी", "जल"]),
                ("obj_phool", "🌻", ["फूल", "पुष्प"])],
    recap="वाह! आपने समान अर्थ वाले शब्द पहचानना सीख लिया!",
    word_class="समान अर्थ वाला शब्द",
    hand={"T5": True, "G1": True, "G2": True, "G3": True, "G4": True, "G5": True, "G6": True, "G7": True,
          "G8": True, "G9": True},
    gate_vo={"tutorial": "चलिए, शुरू करें!",
             "guided": "चलिए, साथ में करें!"},
    translit=TR,
)

H1_PICK = "फिर से सोचिए। वह शब्द चुनिए जिसका मतलब {w} जैसा ही हो।"
H1_SWAP = "मतलब बदल गया। फिर से सोचिए।"
H1_PAIR = "फिर से देखिए। शब्द को उस शब्द के साथ रखिए जिसका मतलब वही हो।"
H2_PAIR = "अब सोचिए, किस शब्द का मतलब यही है।"
NOT = "{x} का मतलब {w} नहीं है।"

# ---------------------------------------------------------------- D1: the ghost demo before the guided screens
D1 = L._banner({"id": "D1", "phase": "guided", "eis": "iconic", "type": "PLANK_PICK", "prompt_hi": "ऐसे करते हैं",
    "audio": {"prompt": L.vo("vo_d1_prompt", "पहले देखिए, यह कैसे करते हैं।"),
              "ghost": L.vo("vo_d1_ghost", "आग का समान अर्थ वाला शब्द खींचकर आग के साथ ऐसे जोड़ते हैं।"),
              "summary": L.vo("vo_d1_summary", "आग और अग्नि का मतलब एक ही है। अब आपकी बारी!")},
    "data": {"mode": "demo", "word": "आग", "img": L.img("obj_aag", "🔥"), "emoji": "🔥",
             "audio_word": L.word("आग"), "no_heading": True,
             "options": L._opts("D1", [("लकड़ी", False, None), ("अग्नि", True, None), ("कुर्सी", False, None)])}},
    "पहले देखिए, यह कैसे करते हैं।")
D1["_unguarded"] = True

# ---------------------------------------------------------------- GAME: «जोड़ी मिलाइए» (memory game, game_jodi.html)
# v8 (the user, 2026-12-15): demo 4 cards → 4 → 6 → 8; familiar Grade-3 (NCERT-level) words only
GM_PAIRS = [("पहाड़", "पर्वत"), ("खाना", "भोजन"),                          # 4 cards (first round, with the glow help)
            ("सुबह", "सवेरा"), ("समुद्र", "सागर"), ("बच्चा", "बालक"),        # पड़ाव 1: 6 cards
            ("चिड़िया", "पक्षी"), ("गाँव", "ग्राम"), ("कपड़ा", "वस्त्र"), ("दरवाज़ा", "द्वार")]   # पड़ाव 2: 8 cards
GM_LINES = {
    "howto": "देखिए, यह जोड़ी वाला खेल है। एक कार्ड खोलिए, फिर उसका समान अर्थ वाला कार्ड ढूँढिए।",
    "demo_miss": "माँ और धरती का मतलब एक नहीं है। इसलिए कार्ड फिर से बंद हो गए।",
    "demo_hit": "माँ और माता का मतलब एक ही है। जोड़ी बन गई!",
    "guided": "चलिए, साथ में खेलें! किसी एक कार्ड पर टैप कीजिए।",
    "find": "अब इसका समान अर्थ वाला कार्ड ढूँढिए।",
    "miss": "इन दोनों का मतलब एक नहीं है। फिर से कोशिश कीजिए।",
    "hint": "चमकता हुआ कार्ड खोलकर देखिए।",
    "stage1": "पहला पड़ाव! इन कार्डों में तीन जोड़ियाँ छिपी हैं। सारी जोड़ियाँ ढूँढिए।",
    "stage2": "शाबाश! अब दूसरा पड़ाव। इस बार चार जोड़ियाँ ढूँढिए।",
    "final": "वाह! आपने सारी जोड़ियाँ ढूँढ लीं।"}
GM_VO = {k: L.vo("vo_gm_" + k, t) for k, t in GM_LINES.items()}
for _a, _b in GM_PAIRS:
    GM_VO["ok_" + L.sid(_a)] = L.vo("vo_gm_ok_" + L.sid(_a), "शाबाश! %s और %s का मतलब एक ही है।" % (_a, _b))
    L.word(_a); L.word(_b)
for _a, _b in GM_PAIRS[:2]:   # the guided round: a match after the glow hint gets no «शाबाश»
    GM_VO["rv_" + L.sid(_a)] = L.vo("vo_gm_rv_" + L.sid(_a), "%s और %s का मतलब एक ही है।" % (_a, _b))
for _w in ("माँ", "माता", "धरती", "पृथ्वी"):   # the how-to demo cards
    L.word(_w)
GAME = {"id": "GM", "phase": "practice", "eis": "enactive", "type": "IFRAME_GAME",
        "prompt_hi": "खेल: समान अर्थ वाली जोड़ी मिलाइए।", "audio": {"prompt": GM_VO["howto"]},
        "data": {"src": "game_jodi.html", "game": "jodi", "no_heading": True,
                 # v6: one picture per meaning on the game cards (both words of a pair share it)
                 "pics": [L.img(k, e) for k, e in (("obj_maa", "👩‍👦"), ("obj_dharti", "🌍"), ("obj_parvat", "⛰️"),
                          ("obj_khaana", "🍛"), ("obj_subah", "🌅"), ("obj_samudra", "🌊"), ("obj_bachcha", "👦"),
                          ("obj_chidiya", "🐦"), ("obj_gaanv", "🛖"), ("obj_kapda", "👕"), ("obj_darwaza", "🚪"))],
                 "vo": {k: "assets/Audio/%s.ogg" % v for k, v in GM_VO.items()}},
        "_unguarded": True}

slides = [
    # ------------------------------------------------------------ tutorial (watch only): picture → its words
    L.meet("T1", "सूरज और सूर्य",
           "देखिए, यह क्या है? चित्र पर टैप कीजिए।",
           "सूरज", ["सूर्य"], "obj_suraj", "☀️",
           "यह सूरज है।", ["सूरज को सूर्य भी कहते हैं।"],
           "सूरज और सूर्य, दोनों का मतलब एक ही है।",
           rule="जिन शब्दों का मतलब एक जैसा होता है, उन्हें समान अर्थ वाले शब्द कहते हैं।"),
    L.meet("T2", "घर और मकान", "अब इस चित्र पर टैप कीजिए।",
           "घर", ["मकान"], "obj_ghar", "🏠",
           "यह घर है।", ["घर को मकान भी कहते हैं।"],
           "घर और मकान का मतलब एक ही है।"),
    L.meet("T4", "एक शब्द, कई साथी",
           "एक शब्द के एक से ज़्यादा समान अर्थ वाले शब्द भी हो सकते हैं। चित्र पर टैप कीजिए।",
           "पानी", ["जल", "नीर"], "obj_paani", "💧",
           "यह पानी है।", ["पानी को जल भी कहते हैं।", "और पानी को नीर भी कहते हैं।"],
           "पानी, जल और नीर, तीनों का मतलब एक ही है।"),
    # ------------------------------------------------------------ guided opens: D1 — a ghost hand shows how (zero input)
    D1,
    # ------------------------------------------------------------ guided, level 1: one card, one empty place
    L.pick("G1", "पेड़ का साथी", "पेड़ का समान अर्थ वाला शब्द चुनिए।",
           "पेड़", "obj_ped", "🌳",
           [("पत्ता", False, "पत्ता पेड़ पर लगता है, पर पत्ता का मतलब पेड़ नहीं है।"),
            ("वृक्ष", True, None),
            ("टोपी", False, NOT.format(x="टोपी", w="पेड़"))],   # v8: किताब is G8's pair
           H1_PICK.format(w="पेड़"), "इस शब्द की शुरुआत वृ से होती है।",
           "यह देखिए, वृक्ष। पेड़ और वृक्ष का मतलब एक ही है। वृक्ष पर टैप कीजिए।",
           "शाबाश! पेड़ और वृक्ष का मतलब एक ही है।",
           banner="पेड़ का समान अर्थ वाला शब्द चुनिए।"),
    L.pick("G2", "दोस्त का साथी", "अब दोस्त का समान अर्थ वाला शब्द चुनिए।",
           "दोस्त", "obj_dost", "🧑‍🤝‍🧑",
           [("मित्र", True, None),
            ("खेल", False, "दोस्त के साथ खेलते हैं, पर खेल का मतलब दोस्त नहीं है।"),
            ("बस", False, NOT.format(x="बस", w="दोस्त"))],
           H1_PICK.format(w="दोस्त"), "इस शब्द की शुरुआत मि से होती है।",
           "यह देखिए, मित्र। दोस्त और मित्र का मतलब एक ही है। मित्र पर टैप कीजिए।",
           "शाबाश! दोस्त और मित्र का मतलब एक ही है।",
           banner="दोस्त का समान अर्थ वाला शब्द चुनिए।"),
    L.pick("G7", "जंगल का साथी", "जंगल का समान अर्थ वाला शब्द चुनिए।",
           "जंगल", "scn_jangal", "🌲",
           [("हाथी", False, "हाथी जंगल में रहता है, पर हाथी का मतलब जंगल नहीं है।"),   # v8: शेर is G9's sentence
            ("घड़ी", False, NOT.format(x="घड़ी", w="जंगल")),                              # v8: चम्मच is T5's
            ("वन", True, None)],
           H1_PICK.format(w="जंगल"), "इस शब्द की शुरुआत व से होती है।",
           "यह देखिए, वन। जंगल और वन का मतलब एक ही है। वन पर टैप कीजिए।",
           "शाबाश! जंगल और वन का मतलब एक ही है।",
           banner="जंगल का समान अर्थ वाला शब्द चुनिए।"),
    # ------------------------------------------------------------ level 2: one word, two same-meaning words
    L.pairs("G6", "आँख के दो साथी",
            "आँख के दो समान अर्थ वाले शब्द हैं। दोनों को खींचकर आँख के साथ रखिए।",
            [("aankh", "आँख", "obj_aankh", "👁️", 2)],
            [("नेत्र", "aankh", "आँख और नेत्र, मतलब एक ही!", "नेत्र का मतलब है आँख। नेत्र को आँख के साथ रखिए।", None),
             ("चश्मा", None, None, None, "चश्मा आँखों पर लगाते हैं, पर चश्मा का मतलब आँख नहीं है। इसे किसी के साथ मत रखिए।"),
             ("नयन", "aankh", "आँख और नयन, मतलब एक ही!", "नयन का मतलब भी है आँख। नयन को आँख के साथ रखिए।", None)],
            H1_PAIR, H2_PAIR, banner="दोनों को खींचकर आँख के साथ रखिए।"),
    # ------------------------------------------------------------ level 3: three cabins at once
    L.pairs("G3", "तीन जोड़ियाँ",
            "हर शब्द को खींचकर उसी मतलब वाले शब्द के साथ रखिए।",
            [("chaand", "चाँद", "obj_chaand", "🌙", 1), ("hawa", "हवा", "obj_hawa", "🌬️", 1),
             ("baadal", "बादल", "obj_baadal", "☁️", 1)],
            [("मेघ", "baadal", "बादल और मेघ, मतलब एक ही!", "मेघ का मतलब है बादल। मेघ को बादल के साथ रखिए।", None),
             ("चंद्रमा", "chaand", "चाँद और चंद्रमा, मतलब एक ही!", "चंद्रमा का मतलब है चाँद। चंद्रमा को चाँद के साथ रखिए।", None),
             ("पवन", "hawa", "हवा और पवन, मतलब एक ही!", "पवन का मतलब है हवा। पवन को हवा के साथ रखिए।", None)],
            H1_PAIR, H2_PAIR, banner="हर शब्द को खींचकर उसी मतलब वाले शब्द के साथ रखिए।"),
    L.pairs("G8", "तीन और जोड़ियाँ",
            "इन तीनों शब्दों के समान अर्थ वाले शब्द खींचकर सही शब्द के साथ रखिए।",
            [("phool", "फूल", "obj_phool", "🌻", 1), ("kitaab", "किताब", "obj_kitab", "📘", 1),
             ("raasta", "रास्ता", "scn_rasta", "🛤️", 1)],
            [("पुस्तक", "kitaab", "किताब और पुस्तक, मतलब एक ही!", "पुस्तक का मतलब है किताब। पुस्तक को किताब के साथ रखिए।", None),
             ("मार्ग", "raasta", "रास्ता और मार्ग, मतलब एक ही!", "मार्ग का मतलब है रास्ता। मार्ग को रास्ता के साथ रखिए।", None),
             ("पुष्प", "phool", "फूल और पुष्प, मतलब एक ही!", "पुष्प का मतलब है फूल। पुष्प को फूल के साथ रखिए।", None)],
            H1_PAIR, H2_PAIR, banner="इन तीनों शब्दों के समान अर्थ वाले शब्द खींचकर सही शब्द के साथ रखिए।"),
    # ------------------------------------------------------------ level 4: in a sentence — ONE ghost animation, then the sentences
    L.swap_demo("T3", "वाक्य में बदलकर देखिए",
                "यह वाक्य सुनिए: बगीचा बहुत सुंदर है। आइए, सुंदर की जगह दूसरा शब्द रखकर देखें।",
                "बगीचा बहुत", "सुंदर", "है।", "scn_bagicha", "🌷",
                [("खूबसूरत", True)],
                [("खूबसूरत", "बगीचा बहुत खूबसूरत है। मतलब वही रहा! सुंदर और खूबसूरत का मतलब एक ही है।")],
                "शब्द को वाक्य में रखकर देखिए। मतलब वही रहे, तो वह समान अर्थ वाला शब्द है।",
                phase="guided", ghost="देखिए, शब्द को खींचकर वाक्य में ऐसे रखते हैं।",
                banner="आइए, सुंदर की जगह दूसरा शब्द रखकर देखें।",
                feedback="मतलब वही रहे, तो वह समान अर्थ वाला शब्द है।"),
    L.swap("T5", "आसमान की जगह",
           "यह वाक्य सुनिए: आसमान में पतंग उड़ रही है। आसमान की जगह कौन-सा शब्द रखें, कि मतलब न बदले?",
           "", "आसमान", "में पतंग उड़ रही है।", "scn_patang_aasman", "🪁",
           [("तारे", False, "आसमान में तारे होते हैं, पर तारे का मतलब आसमान नहीं है।"),
            ("आकाश", True, None),
            ("चम्मच", False, NOT.format(x="चम्मच", w="आसमान"))],
           H1_SWAP, "वह शब्द चुनिए जिसका मतलब आसमान जैसा ही हो।",
           "यह देखिए, आकाश। आसमान और आकाश का मतलब एक ही है। आकाश पर टैप कीजिए।",
           "शाबाश! आकाश में पतंग उड़ रही है। मतलब वही रहा।",
           banner="आसमान की जगह कौन-सा शब्द रखें, कि मतलब न बदले?"),
    L.swap("G5", "खुश की जगह",
           "यह वाक्य सुनिए: आज सोनू बहुत खुश है। खुश की जगह कौन-सा शब्द रखें, कि मतलब न बदले?",
           "आज सोनू बहुत", "खुश", "है।", "scn_sonu_khush", "😄",
           [("प्रसन्न", True, None),
            ("तोहफ़ा", False, "तोहफ़ा पाकर सोनू खुश है, पर तोहफ़ा का मतलब खुश नहीं है।"),
            ("पेंसिल", False, NOT.format(x="पेंसिल", w="खुश"))],
           H1_SWAP, "वह शब्द चुनिए जो खुश जैसा ही मन बताए।",
           "यह देखिए, प्रसन्न। खुश और प्रसन्न का मतलब एक ही है। प्रसन्न पर टैप कीजिए।",
           "शाबाश! आज सोनू बहुत प्रसन्न है। मतलब वही रहा।",
           banner="खुश की जगह कौन-सा शब्द रखें, कि मतलब न बदले?"),
    L.swap("G4", "डर की जगह",
           "यह वाक्य सुनिए: बिल्ली को देखकर चूहे को डर लगा। डर की जगह कौन-सा शब्द रखें, कि मतलब न बदले?",
           "बिल्ली को देखकर चूहे को", "डर", "लगा।", "scn_chooha_dar", "🐭",
           [("बिल्ली", False, "बिल्ली से चूहा डरता है, पर बिल्ली का मतलब डर नहीं है।"),
            ("दूध", False, NOT.format(x="दूध", w="डर")),
            ("भय", True, None)],
           H1_SWAP, "वह शब्द चुनिए जो डर जैसा ही एहसास बताए।",
           "यह देखिए, भय। डर और भय का मतलब एक ही है। भय पर टैप कीजिए।",
           "शाबाश! बिल्ली को देखकर चूहे को भय लगा। मतलब वही रहा।",
           banner="डर की जगह कौन-सा शब्द रखें, कि मतलब न बदले?"),
    L.swap("G9", "गुस्सा की जगह",
           "यह वाक्य सुनिए: शेर को बहुत गुस्सा आया। गुस्सा की जगह कौन-सा शब्द रखें, कि मतलब न बदले?",
           "शेर को बहुत", "गुस्सा", "आया।", "scn_sher_gussa", "🦁",
           [("दहाड़", False, "गुस्से में शेर दहाड़ता है, पर दहाड़ का मतलब गुस्सा नहीं है।"),
            ("क्रोध", True, None),
            ("कटोरी", False, NOT.format(x="कटोरी", w="गुस्सा"))],
           H1_SWAP, "वह शब्द चुनिए जो गुस्से जैसा ही मन बताए।",
           "यह देखिए, क्रोध। गुस्सा और क्रोध का मतलब एक ही है। क्रोध पर टैप कीजिए।",
           "शाबाश! शेर को बहुत क्रोध आया। मतलब वही रहा।",
           banner="गुस्सा की जगह कौन-सा शब्द रखें, कि मतलब न बदले?"),
    GAME,
    L.celebration(),
]
TAP_AGAIN = L.vo("vo_tap_again", "फिर से टैप कीजिए।")
for _s in slides:
    if _s["type"] == "SETU_MEET":
        _s["data"]["tap_again"] = TAP_AGAIN

if __name__ == "__main__":
    print("HI03H02_L02_S01 · समान अर्थ वाले शब्द (v4 simple + «जोड़ी मिलाइए»)")
    L.emit(slides)
