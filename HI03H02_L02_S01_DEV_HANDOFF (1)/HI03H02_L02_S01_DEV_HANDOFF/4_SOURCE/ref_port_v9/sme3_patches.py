# -*- coding: utf-8 -*-
"""[sme-r3] the SME's third review (Synonyms_Developer_Handoff.html, 2026-12-28), the build side.

  card(card, cues)  the lesson card: new screen order, shorter on-screen texts, Next after each guided page, the voice
                    timings (vo_cues), G3's drag demo, the CEL takeaway
  lesson(h)         the lesson engine: the card game hands over on «आगे बढ़ें» (the game's "continue"), not on a timer
  game(g, cues)     game_jodi.html: learned pairs, header + progress, wrong-pair message, hint, sparkles, end buttons

Every edit is asserted (its anchor occurs exactly once) so a changed source stops the build instead of drifting.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

# T2 → T1 → T4 → D1 → G1 → G2 → G3 → G8 → G6 → G7 → T3 → G5 → T5 → G4 → G9 → GM → CEL
# [v9-t2-first] the SME (via the user, 2026-12-30): «जो मेरी T1 है वो T2 में चले जाए और जो मेरी T2 है वो T1 में आ जाए» — the
# house page («घर / मकान») is now the first teaching page and the sun page («सूरज / सूर्य») the second (ids unchanged)
# [v9-g7-after-g6] the user 2026-12-31: «मैं चाहता हूँ जो मेरी G7 है वो G6 स्क्रीन के बाद आए।» (was … G2 → G7 → G3 → G8 → G6 → T3 …)
ORDER = ["T2", "T1", "T4", "D1", "G1", "G2", "G3", "G8", "G6", "G7", "T3", "G5", "T5", "G4", "G9", "GM", "CEL"]

TEXT = {
    "T2": "चित्र पर टैप कीजिए।",
    "T4": "चित्र पर टैप कीजिए।",
    "D1": "आइए देखते हैं समान अर्थ वाला शब्द चुनना कैसे है।",   # [v9-d1-sme] the SME 2026-12-31 (was «देखिए, सही शब्द कैसे चुनें।»)
    "G6": "आँख के समान अर्थ वाले दो शब्द चुनिए।",   # [v9-tap-only] a tap now, no drag (was «… चुनकर खींचिए।»)
    "G3": "समान अर्थ वाले शब्दों की जोड़ियाँ बनाइए।",
    "G8": "समान अर्थ वाले शब्दों की जोड़ियाँ बनाइए।",
    "T3": "सुंदर की जगह खूबसूरत रखकर देखिए।",
    "T5": "आसमान की जगह सही शब्द चुनिए।",
    "G5": "खुश की जगह सही शब्द चुनिए।",
    "G4": "डर की जगह सही शब्द चुनिए।",
    "G9": "गुस्सा की जगह सही शब्द चुनिए।",
    "GM": "कार्ड खोलिए। समान अर्थ वाली जोड़ी ढूँढिए।",
    "CEL": "आपने समान अर्थ वाले शब्दों की जोड़ियाँ बनाईं!",
}


def _read(name):
    s = open(os.path.join(HERE, "layer", name), encoding="utf-8").read()
    if "</script" in s.lower() or "</style" in s.lower():
        raise SystemExit("sme3: %s contains a closing tag" % name)
    return s


def _rep(t, old, new, why):
    k = t.count(old)
    if k != 1:
        raise SystemExit("sme3: anchor found %d times (expected 1): %s\n---\n%s" % (k, why, old[:300]))
    return t.replace(old, new)


def card(c, cues):
    by = {s["id"]: s for s in c["slides"]}
    assert sorted(by) == sorted(ORDER), "sme3: the card's screens are not the expected 17: %s" % sorted(by)
    c["slides"] = [by[i] for i in ORDER]
    # [v9-t2-first] the two opening lines keep their places in the lesson: the first page opens with «देखिए यह क्या है, चित्र पर
    # टैप कीजिए» (was T1's) and the second with «अब इस चित्र पर टैप कीजिए» (was T2's); every other line stays with its page
    # (the sun page keeps its words, its «… एक ही है» and its rule «जिन शब्दों का मतलब एक जैसा होता है …»)
    by["T1"]["audio"]["prompt"], by["T2"]["audio"]["prompt"] = by["T2"]["audio"]["prompt"], by["T1"]["audio"]["prompt"]
    # D1 (the user 2026-12-29): the campfire from the user's sprite sheet; no Next, the fire burns once the page is done
    # (the page's picture file is assets/Images/<data.img>.png, so D1 names the campfire directly)
    by["D1"]["data"]["img"] = "obj_aag_campfire"
    c["assets"]["image"]["obj_aag_campfire"] = "assets/Images/obj_aag_campfire.png"
    c.setdefault("_emoji_fallback", {})["obj_aag_campfire"] = "🔥"
    # [v9-fire6] (the user 2026-12-30): the fire is now the user's «Six-Frame Looping Campfire Sprite Sheet» (art_src/make_fire6.py;
    # was the 16-frame sheet): 6 frames, 140 ms a frame (one loop in 0.84 s), the same 4.2 s. Its six poses differ more than
    # the old 16, so each frame is held clear and only the last 30 % of its time blends into the next (a full cross-fade
    # showed two pale flames at once)
    by["D1"]["data"]["fire_sprite"] = {"strip": "assets/Images/obj_aag_fire_strip.png", "frames": 6, "step": 140, "fade": 0.3}
    # G2 (the user 2026-12-29, «like D1»): the two schoolboys from the user's high-five sprite sheet (frame 0 is the page's
    # picture from the start); once «मित्र» is right they high-five twice, then the lesson moves on by itself (no Next)
    by["G2"]["data"]["img"] = "obj_dost_highfive"
    c["assets"]["image"]["obj_dost_highfive"] = "assets/Images/obj_dost_highfive.png"
    c.setdefault("_emoji_fallback", {})["obj_dost_highfive"] = "🧑‍🤝‍🧑"
    by["G2"]["data"]["fire_sprite"] = {"strip": "assets/Images/obj_dost_highfive_strip.png", "frames": 8,
        "seq": [0, 1, 2, 3, 4, 4, 5, 6, 7, 0, 1, 2, 3, 4, 4, 5, 6, 7], "step": 190, "fade": 0.45, "loop": False,
        "ms": 4200, "sfx": "chime"}
    # [v9-pose4] the user 2026-12-30 («इन सबको एनिमेशन में डाल दो, और … लास्ट वाले फ्रेम पे रुक जाए … ताकि वो इमेजेस गायब ना हो»):
    # G5, G9 and G4 get the user's 4-pose sheets (art_src/make_pose4.py) the way D1 and G2 have theirs: frame 0 is the
    # page's picture from the start; once the page is done the poses play twice; then, like every sprite (D1, G2 too),
    # the picture stays on the LAST frame (data.fire_sprite.end, that frame as a picture of its own), also through the
    # page turn. These three still wait for any voice before moving on (auto_next, as before)
    by["D1"]["data"]["fire_sprite"]["end"] = "assets/Images/obj_aag_fire_end.png"
    # [v9-d1-sme] the SME 2026-12-31: «शुरुआती presentation में "लकड़ी, अग्नि, कुर्सी" जैसे options पढ़कर नहीं सुनाने हैं» -
    # D1's demo goes from «आग» straight to the explanation line (vo_d1_ghost) and the hand. Done for every page now by
    # [v9-no-optread] in lesson() below
    # [v9-d1-sme] D1's first line is the new clip assets_ref/Audio/vo_d1_prompt.ogg (art_src/make_vo_d1_prompt.py, another voice
    # for now, the user's choice: Swara, not Leda); its text, as on the screen (4_SOURCE/_vo_script.json has it too, for vo_cues)
    c["assets"].setdefault("audio_text", {})["vo_d1_prompt"] = "आइए देखते हैं समान अर्थ वाला शब्द चुनना कैसे है।"
    by["G2"]["data"]["fire_sprite"]["end"] = "assets/Images/obj_dost_highfive_end.png"
    for sid, nm, emo, sfx in (("G5", "sonu_khush", "😄", "chime"), ("G9", "sher_gussa", "🦁", "puff"), ("G4", "chooha_dar", "🐭", "chime")):
        by[sid]["data"]["img"] = "obj_" + nm
        c["assets"]["image"]["obj_" + nm] = "assets/Images/obj_" + nm + ".png"
        c.setdefault("_emoji_fallback", {})["obj_" + nm] = emo
        by[sid]["data"]["fire_sprite"] = {"strip": "assets/Images/obj_" + nm + "_strip.png", "frames": 4,
            "seq": [0, 1, 2, 3, 0, 1, 2, 3], "step": 380, "fade": 0.25, "loop": False, "ms": 3200, "sfx": sfx,
            "end": "assets/Images/obj_" + nm + "_end.png"}
    # [v9-keep-go] the pages after T3 (the user 2026-12-30: «सही होने पर इमेज गायब ना हो … स्लाइड का व्यू कंप्लीट होते ही नेक्स्ट
    # स्लाइड आ जाए»): once the answer is right the option cards stay where they are (no fade, no board glide), and when the
    # page is done (where its → would have come, after the reward and the voice) the lesson moves on by itself
    # [v9-swap-zoom] the user 2026-12-30 (later: «जैसे ही सही ऑप्शन … लग जाए, तो इमेज और साइड में बॉक्स पैनल नीचे आ जाए और थोड़ा सा
    # जूम हो जाए, जैसे मेरे पिछली स्लाइडों में हो रहा है … G5 की तरह और भी स्क्रीन»): keep_opts is off again on these four SWAP
    # pages: once the word is in place the other options fade away and the board (picture + sentences) glides down to the
    # middle of the page and grows a little (answers_v9.js grow), as on the earlier pages and T3. auto_next stays
    for sid in ("G5", "T5", "G4", "G9"):
        by[sid]["data"]["auto_next"] = True
    # [v9-next-teach] the user 2026-12-30: «नेक्स्ट बटन सिर्फ मेरी टीचिंग स्लाइड में ही आए … उसके बाद नेक्स्ट बटन को मेरी पूरी फाइल
    # से रिमूव कर दो»: the → stays on the three teaching pages at the start (T2, T1, T4); every guided page that still had one
    # moves on by itself once it is done, like the pages above (the option cards behave as before: no keep_opts here)
    for sid in ("G1", "G7", "G3", "G8", "G6", "T3"):
        by[sid]["data"]["auto_next"] = True
    # [v9-t3-nofb] the user 2026-12-30 («remove this text only»): T3's line under the board «मतलब वही रहे, तो वह समान अर्थ वाला
    # शब्द है।» is not shown any more (its voice, vo_t3_summary, is unchanged)
    by["T3"]["data"].pop("feedback", None)
    # [v9-tap-only] the user 2026-12-31: «G3 और G8 में ड्रैग केवल रहे और जितनी बाकी सारी स्लाइड है उन सब में टैपेबल वाला हो,
    # ड्रैगेबल वाला ना हो»: on every other answer page the option cards answer on a TAP only (no drag); the two demos (D1, T3)
    # show the hand TAPPING the card, which then flies into its place; Hint 3 keeps the hand on the right card (no ghost
    # carrying it). G6 (a pair board like G3/G8): a tap sends the word to its cabin, a wrong word wiggles. G3 and G8: unchanged
    for sid in ("D1", "G1", "G2", "G7", "G6", "T3", "G5", "T5", "G4", "G9"):
        by[sid]["data"]["tap_only"] = True
    for sid, t in TEXT.items():
        by[sid]["prompt_hi"] = t
    # the CEL screen shows no text line: the user 2026-12-31 asked to remove the takeaway («ऊपर टेक्स्ट … रिमूव कर दो»),
    # so no data.takeaway_hi is written and sme3_v9.js puts nothing on the end screen
    by["CEL"].setdefault("data", {}).pop("takeaway_hi", None)
    if isinstance(c.get("landing_hero"), dict):
        c["landing_hero"]["end_msg"] = TEXT["CEL"]
    # G3 is now the first matching page: a ghost hand shows one drag while the prompt is read
    by["G3"].setdefault("data", {})["demo_drag"] = True
    # the guided pages' end goes through setNavActive (after its voice and its reward); auto_next turns that into moving on
    c.setdefault("scaffold_rules", {})["guided_next_button"] = True
    # word timings for the spoken-word pulse
    c["vo_cues"] = cues
    # the phases still come in order (tutorial 3, guided 12, practice 1, independent 1)
    ph = [s.get("phase") for s in c["slides"]]
    assert ph == sorted(ph, key=["tutorial", "guided", "practice", "independent"].index), "sme3: phases out of order"
    return c


def lesson(h):
    # the game ends on its own «आगे बढ़ें» button ("continue"), not 4.2 s after "complete"
    h.patch('        if(m.event === "complete"){\n'
            '          /* the game\'s own treasure panel + final line play first (about 4 s), then the celebration */\n'
            '          setTimeout(()=>{ if(state.idx !== mine) return;',
            '        if(m.event === "continue"){\n'
            '          /* [sme-r3] the child taps «आगे बढ़ें» on the game\'s end card */\n'
            '          setTimeout(()=>{ if(state.idx !== mine) return;', why="sme3 game continue")
    h.patch('            completeSlide(true); }, 4200);', '            completeSlide(true); }, 120);', why="sme3 game continue delay")
    # the user 2026-12-29: on the picture pages the hand comes the moment the voice ends «… टैप कीजिए» (not after 5 s)
    h.patch('          pic.appendChild(hand); }, 5000); };', '          pic.appendChild(hand); }, 60); };', why="hand on the prompt's end")
    # the user 2026-12-29 «SWFITY-RUN रेपो वाले रोंग / राइट अटेम्प्ट के SFX … टीचिंग वाली सब स्लाइड्स में; गेम (बबल पॉप) में कुछ नहीं»:
    # that repo (HI03H11_L01_S03, its [s03-fb-sfx] patch, same engine) plays its right / wrong sounds from two files,
    # sfx_fb_correct / sfx_fb_incorrect, at .55, on the voice context; the engine's tone stays as the fallback. The very same
    # patch here, so every page of the lesson that calls sfxCorrect() / sfxWrongSoft() (D1 ... G9: right answer, wrong answer,
    # each right pair) plays them. The card game is game_jodi.html in its own frame with its own sounds: untouched.
    # The confetti, its sound (sfx_confetti), the tap / pop / sparkle tones and the hand / highlight were already the
    # repo's (the same engine and the same sfx_confetti file); nothing else changes.
    h.patch('const sfxCorrect   = ()=> _tone([660, 880, 1180], "sine", 0.42, 0.13);   // rising major arpeggio',
            'function _s03K(n, vol, fb){ try{ if(typeof isMuted !== "undefined" && isMuted) return; const c = _resumeVoiceAudio(); if(!c){ fb(); return; }\n'
            '  _loadVoiceBuffer("assets/Audio/" + n + "." + AUDIO_EXT).then(buf => { const s = c.createBufferSource(), g = c.createGain();\n'
            '    s.buffer = buf; g.gain.value = vol; s.connect(g).connect(c.destination); s.start(0); }).catch(fb); }catch(e){ try{ fb(); }catch(_){} } }   /* [s03-fb-sfx] */\n'
            'const sfxCorrect   = ()=> _s03K("sfx_fb_correct", .55, ()=> _tone([660, 880, 1180], "sine", 0.42, 0.13));   /* [s03-fb-sfx] */\n'
            '/* [v9-fb-warm] both files fetched and decoded early, so the first right / wrong answer sounds at once (after load: no timer\n'
            '   may start while the engine is still being read - SWFITY-RUN\'s [s03-stale-page] timers look at state) */\n'
            'window.addEventListener("load", ()=> setTimeout(()=>{ ["sfx_fb_correct", "sfx_fb_incorrect"].forEach(n => { try{ _loadVoiceBuffer("assets/Audio/" + n + "." + AUDIO_EXT).catch(()=>{}); }catch(e){} }); }, 1500));',
            why="SWFITY-RUN right sound")
    h.patch('const sfxWrongSoft = ()=> _tone([300, 235], "triangle", 0.20, 0.08);      // gentle, never harsh',
            'const sfxWrongSoft = ()=> _s03K("sfx_fb_incorrect", .55, ()=> _tone([300, 235], "triangle", 0.20, 0.08));   /* [s03-fb-sfx] */',
            why="SWFITY-RUN wrong sound")
    # [v9-one-buzz] the user 2026-12-31 «रोंग अटेम्प्ट करता हूँ तो … रोंग अटेम्प्ट वाला एसएफएक्स 2 बार आ रहा है। मैं चाहता हूँ वो एक ही बार आए»:
    # on PLANK_PICK (G1 G2 G7), SWAP (T5 G5 G4 G9) and PAIR_BRIDGE (G6 G3 G8) the page plays the wrong sound itself, the moment
    # the word fails (it tries the seat / the slot / the cabin), and then hands the miss to makeHints' wrong(), which played it
    # AGAIN - 0.9 s later on PLANK_PICK, 2.1 s later on SWAP, at once on PAIR_BRIDGE (measured). Now every wrong sound is stamped
    # (time + page), and wrong() plays it only when that same miss has not already sounded (no stamp from this page in the
    # last 4 s); wrong() then clears the stamp, so the NEXT miss always sounds. Pages whose only wrong sound is wrong()'s keep it.
    h.patch('const sfxWrongSoft = ()=> _s03K("sfx_fb_incorrect", .55, ()=> _tone([300, 235], "triangle", 0.20, 0.08));   /* [s03-fb-sfx] */',
            'const sfxWrongSoft = ()=>{ try{ window.__v9Buzz = { at: Date.now(), idx: state.idx }; }catch(e){}   /* [v9-one-buzz] */\n'
            '  _s03K("sfx_fb_incorrect", .55, ()=> _tone([300, 235], "triangle", 0.20, 0.08)); };   /* [s03-fb-sfx] */',
            why="one wrong sound: stamp")
    h.patch('      stopIdle();\n'
            '      if(typeof sfxWrongSoft === "function") sfxWrongSoft();\n'
            '      if(typeof setSwMood === "function") setSwMood("tryagain");',
            '      stopIdle();\n'
            '      { const b = window.__v9Buzz;   /* [v9-one-buzz] this miss already sounded on its page: not twice */\n'
            '        const heard = !!(b && b.idx === state.idx && Date.now() - b.at < 4000);\n'
            '        if(!heard && typeof sfxWrongSoft === "function") sfxWrongSoft();\n'
            '        window.__v9Buzz = null; }\n'
            '      if(typeof setSwMood === "function") setSwMood("tryagain");',
            why="one wrong sound: hints")
    # [v9-next-1s] the user 2026-12-31 «करेक्ट ऑप्शन कर दूँ उसके बाद 1 सेकंड के बाद … पेज दूसरी स्लाइड की तरफ मूव हो जाए» (their
    # choice: the «शाबाश …» voice in full, the sprite with it, then 1 s): the right sound now also tells sme3_v9.js the answer is
    # right (window.__v9Right), so the page's reward / sprite starts with the voice and the page turns 1 s after the voice ends.
    # __v9Right itself does nothing except on the ten answer pages (not the demos), once per page
    h.patch('const sfxCorrect   = ()=> _s03K("sfx_fb_correct", .55, ()=> _tone([660, 880, 1180], "sine", 0.42, 0.13));   /* [s03-fb-sfx] */',
            'const sfxCorrect   = ()=>{ try{ if(typeof window.__v9Right === "function") window.__v9Right(); }catch(e){}   /* [v9-next-1s] */\n'
            '  _s03K("sfx_fb_correct", .55, ()=> _tone([660, 880, 1180], "sine", 0.42, 0.13)); };   /* [s03-fb-sfx] */',
            why="right answer: reward with the voice")
    # [v9-no-optread] the user 2026-12-31: «जब भी मैं किसी स्क्रीन पे जाता हूँ उसका इंट्रो होता है … पहले क्वेश्चन बोलता है, फिर
    # उसके बाद ऑप्शन का एक एक करके व्यू आता है … मैं चाहता हूँ ऑप्शन का व्यू ना आए, वो हिंट स्क्रीन … इनकरेक्ट वाले पे, वो उस पे ठीक है»
    # - a page's opening no longer reads its options out. readOpts() is the opening read-out of every SWAP (T3, G5, T5, G4,
    #   G9) and PLANK_PICK (D1, G1, G2, G7) page and nothing else calls it, so it now goes straight on;
    # - PAIR_BRIDGE (G3, G8, G6) opens with its cabins' words and then its word tiles: the tiles are no longer read.
    # Kept: the question, the page's own word(s) (PLANK_PICK's «पेड़», the PAIR_BRIDGE cabins), the hints' read-out
    # (Hint 2 walks the options, pzWalk), and a tap on a word.
    h.patch('  const readOpts = (opts, d, done)=> liveSeq(d.options.map((o, i) => ({ clip: clip(o.audio), el: opts[i] })),\n'
            '    (it)=> it.el.classList.add("is-reading"), done);',
            '  const readOpts = (opts, d, done)=> done();   /* [v9-no-optread] the options are not read out when a page opens */',
            why="no option read-out on a page's opening")
    h.patch('liveSeq(rowItems.concat(tkItems), (it)=> it.el.classList.add("is-reading"), open)',
            'liveSeq(rowItems, (it)=> it.el.classList.add("is-reading"), open)   /* [v9-no-optread] not the word tiles */',
            why="PAIR_BRIDGE: no tile read-out on the opening")
    # [v9-tap-only] the user 2026-12-31: «G3 और G8 में ड्रैग केवल रहे … बाकी सारी स्लाइड … टैपेबल वाला हो, ड्रैगेबल वाला ना हो»
    # (data.tap_only, card() above: D1 G1 G2 G7 G6 T3 G5 T5 G4 G9). The cards of SWAP (T3 G5 T5 G4 G9) and PLANK_PICK (D1 G1 G2
    # G7) already answered on a tap (p.onclick); on a tap-only page they are no longer made draggable. G6 (PAIR_BRIDGE) was drag
    # only: on a tap-only page a tap does what a drop on the word's cabin did (onDrop: its seat, voice, hints, the end), a word
    # that belongs to no cabin is refused as a wrong drop was, and wiggles (dragfx's look). G3 and G8 keep their drag.
    h.patch('opts.forEach((p, i) => { p.onclick = ()=> answer(i); makeDraggable(p, (zone)=>{ if(zone === board) answer(i); }, {}); });',
            'opts.forEach((p, i) => { p.onclick = ()=> answer(i); if(!d.tap_only) makeDraggable(p, (zone)=>{ if(zone === board) answer(i); }, {}); });   /* [v9-tap-only] */',
            count=2, why="SWAP: tap only")
    h.patch('opts.forEach((p, i) => { p.onclick = ()=> answer(i); makeDraggable(p, (zone)=>{ if(zone === cab) answer(i); }, {}); });',
            'opts.forEach((p, i) => { p.onclick = ()=> answer(i); if(!d.tap_only) makeDraggable(p, (zone)=>{ if(zone === cab) answer(i); }, {}); });   /* [v9-tap-only] */',
            why="PLANK_PICK: tap only")
    h.patch('      tiles.forEach((t, i) => {\n'
            '        makeDraggable(t, onDrop, {\n'
            '          onTap: ()=>{ if(armed && !state.locked && !isPlaying && !state.revealing && !placed.has(i)) sayLocked(sc, clip(d.planks[i].audio), ()=>{}); }',
            '      tiles.forEach((t, i) => {\n'
            '        if(d.tap_only){   /* [v9-tap-only] a tap = a drop on the word\'s own cabin (no cabin: refused, like a wrong drop) */\n'
            '          t.onclick = ()=>{\n'
            '            if(!armed || state.locked || isPlaying || state.revealing || placed.has(i)) return;\n'
            '            const c = d.planks[i];\n'
            '            onDrop((c.bin && cabFor(c.bin)) || cabs[0], t);\n'
            '            if(!placed.has(i)){   /* the wiggle of a wrong answer (dragfx_v9.css df-wig), in place of the engine\'s shake */\n'
            '              t.classList.remove("df-wig"); void t.offsetWidth; t.classList.add("df-wig", "df-nowig");\n'
            '              setTimeout(()=> t.classList.remove("df-wig", "df-nowig"), 650);\n'
            '            }\n'
            '          };\n'
            '          return;\n'
            '        }\n'
            '        makeDraggable(t, onDrop, {\n'
            '          onTap: ()=>{ if(armed && !state.locked && !isPlaying && !state.revealing && !placed.has(i)) sayLocked(sc, clip(d.planks[i].audio), ()=>{}); }',
            why="PAIR_BRIDGE: tap only on a tap-only page")
    # the demos: the hand taps the right card (dragfx_v9.js makes the engine's GHOST svg the user's hand, which taps), presses
    # (sme3_v9.css .v9-tapped), and the card flies into its place the way a child's tap sends it (flyTo, card-sized:
    # V9TAP.fly in sme3_v9.js); then the page goes on exactly as after the drag demo (same landing, sounds and callback)
    h.patch('        const ghostDrag = (then)=>{\n'
            '          const p = opts[ci];',
            '        const ghostTap = (then)=>{   /* [v9-tap-only] */\n'
            '          const p = opts[ci];\n'
            '          p.insertAdjacentHTML("beforeend", GHOST); p.classList.add("is-ghost");\n'
            '          setTimeout(()=>{ if(!live()) return;\n'
            '            p.classList.add("v9-tapped"); if(typeof sfxTap === "function") sfxTap();\n'
            '            setTimeout(()=>{ if(!live()) return;\n'
            '              const g = p.querySelector(".cb-ghost"); if(g) g.remove();\n'
            '              p.classList.remove("is-ghost", "v9-tapped");\n'
            '              seat.classList.add("is-nudge");\n'
            '              flyTo(sc, p, seat, d.options[ci].w, ()=>{ if(!live()) return;\n'
            '                seat.classList.remove("is-nudge");\n'
            '                p.classList.add("cb-out");\n'
            '                fillSeat(seat, d.options[ci].w, "is-good"); cab.__top.classList.add("is-good"); cab.classList.add("is-done");\n'
            '                opts.forEach((x, n) => { if(n !== ci) x.classList.add("is-done-other"); });\n'
            '                sparkle(); if(typeof sfxCorrect === "function") sfxCorrect();\n'
            '                then();\n'
            '              });\n'
            '              if(window.V9TAP) V9TAP.fly(sc, p);\n'
            '            }, cbReduced() ? 100 : 380);\n'
            '          }, cbReduced() ? 200 : 1500);\n'
            '        };\n'
            '        const ghostDrag = (then)=>{\n'
            '          const p = opts[ci];',
            why="PLANK_PICK demo: the hand taps")
    h.patch('              ghostDrag(()=>{ moved = true; both(); });',
            '              (d.tap_only ? ghostTap : ghostDrag)(()=>{ moved = true; both(); });   /* [v9-tap-only] */',
            why="PLANK_PICK demo: tap on a tap-only page")
    h.patch('        const ghostDrag = (i, then)=>{\n'
            '          const p = opts[i];',
            '        const ghostTap = (i, then)=>{   /* [v9-tap-only] */\n'
            '          const p = opts[i];\n'
            '          p.insertAdjacentHTML("beforeend", GHOST); p.classList.add("is-ghost");\n'
            '          setTimeout(()=>{ if(!live()) return;\n'
            '            p.classList.add("v9-tapped"); if(typeof sfxTap === "function") sfxTap();\n'
            '            setTimeout(()=>{ if(!live()) return;\n'
            '              const g = p.querySelector(".cb-ghost"); if(g) g.remove();\n'
            '              p.classList.remove("is-ghost", "v9-tapped");\n'
            '              slot.classList.add("is-hover");\n'
            '              flyTo(sc, p, slot, d.options[i].w, ()=>{ if(!live()) return;\n'
            '                slot.classList.remove("is-hover");\n'
            '                p.classList.add("cb-out");\n'
            '                setSlot(d.options[i].w, "is-same"); showSame(); sparkle();\n'
            '                if(typeof sfxCorrect === "function") sfxCorrect();\n'
            '                then();\n'
            '              });\n'
            '              if(window.V9TAP) V9TAP.fly(sc, p);\n'
            '            }, cbReduced() ? 100 : 380);\n'
            '          }, cbReduced() ? 200 : 1500);\n'
            '        };\n'
            '        const ghostDrag = (i, then)=>{\n'
            '          const p = opts[i];',
            why="SWAP demo: the hand taps")
    h.patch('              ghostDrag(st.o, ()=>{ moved = true; both(); });',
            '              (d.tap_only ? ghostTap : ghostDrag)(st.o, ()=>{ moved = true; both(); });   /* [v9-tap-only] */',
            why="SWAP demo: tap on a tap-only page")


GAME_CLIPS = ("vo_gm_", "vo_ok_g3_", "vo_ok_g8_")


def game(g, cues):
    gc = {k: v for k, v in cues.items() if k.startswith(GAME_CLIPS)}
    # content: the learned pairs come back (फूल-पुष्प, चाँद-चंद्रमा, किताब-पुस्तक); चिड़िया-पक्षी, समुद्र-सागर, बच्चा-बालक leave
    g = _rep(g, 'darwaza:"दरवाज़ा", dwaar:"द्वार" };',
             'darwaza:"दरवाज़ा", dwaar:"द्वार",\n  phool:"फूल", pushp:"पुष्प", chaand:"चाँद", chandrama:"चंद्रमा", kitaab:"किताब", pustak:"पुस्तक" };', "W")
    g = _rep(g, 'kapda:"vastra", darwaza:"dwaar" };', 'kapda:"vastra", darwaza:"dwaar", phool:"pushp", chaand:"chandrama", kitaab:"pustak" };', "PAIR")
    g = _rep(g, 'darwaza:"obj_darwaza" };', 'darwaza:"obj_darwaza", phool:"obj_phool", chaand:"obj_chaand", kitaab:"obj_kitab" };', "PIC")
    g = _rep(g, 'const STAGES = [ ["subah", "saagar", "bachcha", "savera", "baalak", "samudra"],\n'
                '                 ["kapda", "chidiya", "dwaar", "gaanv", "vastra", "darwaza", "pakshi", "graam"] ];',
             '/* [sme-r3] the SME: reuse the pairs the child learned; चिड़िया-पक्षी is out */\n'
             'const STAGES = [ ["phool", "chandrama", "subah", "pushp", "savera", "chaand"],\n'
             '                 ["kitaab", "vastra", "dwaar", "gaanv", "pustak", "darwaza", "kapda", "graam"] ];', "STAGES")
    g = _rep(g, 'const okText = (s, praise) =>',
             '/* [sme-r3] the learned pairs speak the lesson\'s own line («फूल और पुष्प, मतलब एक ही!») */\n'
             'const OKID = { phool:"vo_ok_g8_pushp", chaand:"vo_ok_g3_chandrama", kitaab:"vo_ok_g8_pustak" };\n'
             'const okText = (s, praise) =>', "OKID")
    g = _rep(g, 'await line((praise ? "vo_gm_ok_" : "vo_gm_rv_") + k, okText(k, praise));',
             'await line(OKID[k] || ((praise ? "vo_gm_ok_" : "vo_gm_rv_") + k), okText(k, praise));', "ok line")
    # the header shows the instruction (fixed); the wrong-pair line is also written
    g = _rep(g, 'function line(id, text){ bub.textContent = text != null ? text : TXT[id]; curVO = id; return say(id); }',
             'function line(id, text){ bub.textContent = HDR; curVO = id;\n'
             '  if(id === "vo_gm_miss"){ toast(true); return say(id).then(() => toast(false)); }\n'
             '  return say(id); }', "line")
    g = _rep(g, '    const p = a.play(); if(p && p.catch) p.catch(() => setTimeout(fin, 800));',
             '    const p = a.play(); if(p && p.catch) p.catch(() => setTimeout(fin, 800));\n    cueWords(id, a);', "say cues")
    g = _rep(g, '<div id="dots"><i></i><i></i></div>',
             '<div id="dots"><i></i><i></i></div><div id="prog"><span class="pg-st"></span><span class="pg-pr"></span></div>', "prog")
    # round(): progress, sparkle + star per pair, the play-mode hint
    g = _rep(g, '    let first = null, helped = false, needHint = false, found = 0;\n    const total = cards.length / 2;',
             '    let first = null, helped = false, needHint = false, found = 0, misses = 0, idleT = null;\n'
             '    const total = cards.length / 2;\n'
             '    prog(null, 0, total);\n'
             '    const idle = () => { clearTimeout(idleT); if(mode !== "play") return;\n'
             '      idleT = setTimeout(() => { if(!busy && !ov.classList.contains("show")) hintPlay(cards, first); }, 15000); };\n'
             '    idle();', "round vars")
    g = _rep(g, '      busy = true; board.classList.add("lock");\n      await open(c);',
             '      busy = true; board.classList.add("lock"); clearTimeout(idleT);\n      await open(c);', "round click")
    g = _rep(g, '        busy = false; board.classList.remove("lock"); return;\n      }',
             '        busy = false; board.classList.remove("lock"); idle(); return;\n      }', "round first")
    g = _rep(g, '        a.classList.add("done"); b.classList.add("done"); sfx.ok(); found++; post("pair", { pair: head(a.dataset.s), helped });',
             '        a.classList.add("done"); b.classList.add("done"); sfx.ok(); found++; post("pair", { pair: head(a.dataset.s), helped });\n'
             '        misses = 0; burst(a); burst(b); { const f = found; flyStar(a, b, () => prog(null, f, total)); }', "round pair")
    g = _rep(g, '        if(found === total){ busy = false; board.classList.remove("lock"); resolve(); return; }',
             '        if(found === total){ clearTimeout(idleT); busy = false; board.classList.remove("lock"); resolve(); return; }', "round end")
    g = _rep(g, '        if(mode === "guided") needHint = true;\n      }\n      await wait(350); busy = false; board.classList.remove("lock");',
             '        if(mode === "guided") needHint = true;\n'
             '        else if(++misses >= 2){ misses = 0; setTimeout(() => hintPlay(cards, first), 400); }\n'
             '      }\n      await wait(350); busy = false; board.classList.remove("lock"); idle();', "round miss")
    # the progress label per part; the end card's two buttons; «फिर खेलें» plays the two stages again
    g = _rep(g, '  $("#dots").style.visibility = "hidden";\n  const cards = deal(DEMO);',
             '  $("#dots").style.visibility = "hidden"; bub.textContent = HDR; prog("कैसे खेलें", 0, 0);\n  const cards = deal(DEMO);', "howto prog")
    g = _rep(g, '  const g = deal(GUIDED); board.classList.add("lock");',
             '  prog("साथ में", 0, 0);\n  const g = deal(GUIDED); board.classList.add("lock");', "guided prog")
    start = g.index('  /* the two stages */\n  $("#dots").style.visibility = "visible";')
    end = g.index('window.JODI = {')
    g = g[:start] + (
        '  await stages(); await finale();\n'
        '}\n'
        '/* [sme-r3] the two stages, then the end card with «आगे बढ़ें» and «फिर खेलें» */\n'
        'async function stages(){\n'
        '  for(let n = 0; n < STAGES.length; n++){\n'
        '    board.innerHTML = ""; prog("पड़ाव " + (n + 1) + "/" + STAGES.length, 0, STAGES[n].length / 2);\n'
        '    overlay(n === 0 ? "पहला पड़ाव" : "दूसरा पड़ाव", "");\n'
        '    await line(n === 0 ? "vo_gm_stage1" : "vo_gm_stage2"); await wait(300);\n'
        '    ov.classList.remove("show"); await wait(350);\n'
        '    const cards = deal(STAGES[n]); await round(cards, "play");\n'
        '    post("stage_done", { stage: n + 1 }); await wait(900);\n'
        '  }\n'
        '}\n'
        'async function finale(){\n'
        '  board.innerHTML = "";\n'
        '  overlay("वाह!", "आपने सारी जोड़ियाँ ढूँढ लीं।", true); confetti(90);\n'
        '  [...ov.querySelectorAll(".stars svg")].forEach((s, i) => { s.style.transform = "scale(0)"; setTimeout(() => { s.style.transition = "transform .45s cubic-bezier(.3,1.8,.5,1)"; s.style.transform = "none"; sfx.star(i); }, 250 + i * 260); });\n'
        '  setTimeout(() => confetti(60), 1300);\n'
        '  await line("vo_gm_final");\n'
        '  post("complete", { stages: STAGES.length });\n'
        '  const box = ov.querySelector(".btn");\n'
        '  box.innerHTML = (EMBED ? \'<button class="go v9-next">आगे बढ़ें →</button>\' : "") + \'<button class="go v9-again">फिर खेलें</button>\';\n'
        '  const nx = box.querySelector(".v9-next"), ag = box.querySelector(".v9-again");\n'
        '  if(nx) nx.onclick = () => { nx.disabled = true; ag.disabled = true; stopVO(); post("continue"); };\n'
        '  ag.onclick = async () => { box.innerHTML = ""; stopVO(); ov.classList.remove("show"); post("replay"); await wait(350);\n'
        '    await stages(); await finale(); };\n'
        '}\n') + g[end:]
    g = _rep(g, 'async function howTo(){', _read("game_sme3_v9.js").replace("__V9_GAME_CUES__", json.dumps(gc, ensure_ascii=False))
             + "\nasync function howTo(){", "helpers")
    # after the game's own v9 look (bg, cards, fx), so these rules win
    k = '</style>\n<script>try{ if(window.parent === window)'
    g = _rep(g, k, "\n" + _read("game_sme3_v9.css") + k, "game css")
    return _game_swiftee(_game_demo(g))


def _game_demo(g):
    """[v9-gm-pairs] / [v9-gm-demo] the card game (the user 2026-12-31):
    - the two cards of a pair have the same colours: deal() numbers the pairs of each deal (data-pc, game_cards_v9.css);
    - the demo «कैसे खेलें» goes on until both pairs are made: after माँ-माता the child makes धरती-पृथ्वी too, the hand on
      each card to tap (userPair(), layer/game_demo_v9.js); its line is vo_gm_demo_hit2 (art_src/make_vo_gm_demo_hit2.py)."""
    # [v9-gm-hand-mid] the user 2026-12-31 «hand nudge show in the center»: the ghost hand of the miss demo sits in the middle
    # of the card too (handMid(), layer/game_demo_v9.js)
    g = _rep(g, '  const x = (r.left - sr.left + r.width * .6) / z, y = (r.top - sr.top + r.height * .55) / z;\n'
                '  hand.style.opacity = "1"; hand.style.left = (x - 30) + "px"; hand.style.top = (y - 6) + "px";',
             '  const [x, y] = handMid(c);   /* [v9-gm-hand-mid] */\n'
             '  hand.style.opacity = "1"; hand.style.left = x + "px"; hand.style.top = y + "px";', "hand in the middle")
    g = _rep(g, 'c.className = "card deal"; c.dataset.s = s;',
             'c.className = "card deal"; c.dataset.s = s;\n'
             '    { const h = head(s); if(hs.indexOf(h) < 0) hs.push(h); c.dataset.pc = hs.indexOf(h) % 4; }   /* [v9-gm-pairs] */',
             "deal pair colour")
    g = _rep(g, '  return slugs.map((s, i) => {\n    const c = document.createElement("div");',
             '  const hs = [];\n  return slugs.map((s, i) => {\n    const c = document.createElement("div");', "deal pair list")
    g = _rep(g, '  await line("vo_gm_demo_hit"); maa.classList.add("gone"); maata.classList.add("gone"); await wait(700);\n',
             '  await line("vo_gm_demo_hit"); maa.classList.add("gone"); maata.classList.add("gone"); await wait(700);\n'
             '  /* [v9-gm-demo] the demo stays until both pairs are made: the child makes धरती-पृथ्वी too, the hand on each card */\n'
             '  { const prithvi = cards[3]; await userPair(cards, dharti, prithvi);\n'
             '    dharti.classList.add("done"); prithvi.classList.add("done"); sfx.ok(); hand.style.opacity = "0";\n'
             '    await line("vo_gm_demo_hit2"); dharti.classList.add("gone"); prithvi.classList.add("gone"); await wait(700); }\n',
             "demo second pair")
    return g


def _game_swiftee(g):
    """[v9-gm-swiftee] the user 2026-12-31: a cover before the card game (the wordmark «आइए, खेलना सीखें!», Swiftee rides in on her
    skateboard, stops, says it, rides out) and Swiftee riding across, saying the stage's line, in place of the «पहला / दूसरा
    पड़ाव» card. layer/game_swiftee_v9.js|css (V9SW), art_src/make_gm_swiftee.py, art_src/make_vo_gm_cover.py. The script goes in
    the head: run() asks for V9SW the moment the game's own script starts it.
    [v9-gm-padav] the stage's name is the user's logo, in time with the line: stage() gets the words' times and the clip's clock
    (art_src/make_gm_padav.py)."""
    g = _rep(g, "</head>", '<style id="v9-swiftee">\n' + _read("game_swiftee_v9.css") + "</style>\n"
             '<script id="v9-swiftee-js">\n' + _read("game_swiftee_v9.js") + "</script>\n</head>", "swiftee head")
    g = _rep(g, "async function run(){\n  await howTo();",
             'async function run(){\n  if(window.V9SW) await window.V9SW.cover(() => line("vo_gm_cover"));   /* [v9-gm-swiftee] the cover */\n'
             "  await howTo();", "swiftee cover")
    g = _rep(g, '    overlay(n === 0 ? "पहला पड़ाव" : "दूसरा पड़ाव", "");\n'
                '    await line(n === 0 ? "vo_gm_stage1" : "vo_gm_stage2"); await wait(300);\n'
                '    ov.classList.remove("show"); await wait(350);\n',
             '    if(window.V9SW) await window.V9SW.stage(n, n === 0 ? "पहला पड़ाव" : "दूसरा पड़ाव",\n'
             '      () => line(n === 0 ? "vo_gm_stage1" : "vo_gm_stage2"),   /* [v9-gm-swiftee] Swiftee rides across */\n'
             '      /* [v9-gm-padav] her logo lands on her words: their times (CUES) and the clip\'s own clock */\n'
             '      { words: CUES[n === 0 ? "vo_gm_stage1" : "vo_gm_stage2"], t: () => { const a = cache[n === 0 ? "vo_gm_stage1" : "vo_gm_stage2"];\n'
             '        return a && cur === a ? a.currentTime * 1000 : -1; } });\n'
             '    else { overlay(n === 0 ? "पहला पड़ाव" : "दूसरा पड़ाव", "");\n'
             '      await line(n === 0 ? "vo_gm_stage1" : "vo_gm_stage2"); await wait(300);\n'
             '      ov.classList.remove("show"); await wait(350); }\n', "swiftee stages")
    return g
