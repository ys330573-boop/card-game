# HI03H02_L02_S01 · समान अर्थ वाले शब्द (पर्यायवाची) — implementation status

**Stage:** v8 — **packaged dev-ready 2026-12-16** (the user: «इस फाइल को अपडेट कर दो और इसको डेवलपर रेडी कर दो») → `Downloads/HI03H02_L02_S01_DEV_HANDOFF` + zip. (The v7 package of 2026-12-14 was withdrawn at the user's request.)
(v3d cable-car build: `_quarantine/cable_v3d_2026-12-14/`; theme trials: `G3/_quarantine/theme_trials_2026-12-14/`.)
(v2 river build 2026-12-08: `_quarantine/review_v2_setu_2026-12-08/`; v1: `_quarantine/review_v1_2026-12-07/`.)

**Skill (G3 catalogue):** चित्र/वाक्य की सहायता से समान अर्थ (पर्यायवाची) वाले शब्द पहचानता है।
**LO:** HI03H02_L02 शब्द सेतु.

## v8 (2026-12-16) — the user's changes before hand-off
- **Game levels** (`game_jodi.html`, old file `_quarantine/game_jodi_v7_2026-12-15.html`): how-to 4 cards (ghost) → 4 cards
  (glow help after a miss) → पड़ाव 1, 6 cards → पड़ाव 2, **8 cards** (`#board.c8`: 4×2, 300×322; word still 74 px).
  New 8-card pairs, familiar Grade-3 words: चिड़िया–पक्षी, गाँव–ग्राम, कपड़ा–वस्त्र, दरवाज़ा–द्वार. Removed नाव–नौका and साँप–सर्प
  (नौका/सर्प are less familiar). New pictures obj_gaanv, obj_kapda, obj_darwaza (`_art/_v8_game_spec.json`); the old ones are in
  `_quarantine/game_v7_assets/`. «दूसरा पड़ाव» line now «… इस बार चार जोड़ियाँ ढूँढिए।».
- **The master file's hint logic** (binduaurchandrabindu.vercel.app, its QA rulings 2026-12-14/15), every lesson screen, NOT the card game:
  - Hint 2 = a read-through: each option still in play says its word, left to right, and only the one being said pops
    (`pzWalk`, `.pz-say` = scale 1.13); then the page's clue line. (Before: the chosen wrong word's «why» line + the clue.)
  - Hint 3 = wrong options grey (grayscale .9, opacity .42) and lock (pointer-events none); right one glows; hand.
  - After Hint 3: the speaker chip and every idle reminder say the Hint-3 line again with the hand (`afterRung3`).
  - Idle reminder = the engine's question replay after every 13 s of quiet (`idle_vo_replay_ms` 13000), re-armed by each
    tap; never while a card is held (`.dragging`), never in a hidden tab (`_away()`), never over the card game (IFRAME_GAME).
    makeHints' own second idle line is off (`idle_hint_ms: 0`, honoured by a patch in `patch_moti.py`).
    The idle code replaces `armIdleVo` in this lesson's template via `inject_train.py` (marker `[v8 master idle]`).
- **No repetition:** G1 किताब → टोपी (किताब is G8's pair); G7 शेर → हाथी (शेर is G9's sentence), चम्मच → घड़ी (चम्मच is T5's).
  Landing cards show each picture once (was three times); the celebration's doubled pictures are removed.
  Audit: no word and no picture on two screens (lesson + game).
- **Checks:** build guards OK; 190/190 clips (ear-check `vo_w_gaanv`, wrapped); 0 JS errors. Driven: G1, G3, G5 ladders
  (rung-2 pops in screen order, rung-3 grey + lock + hand, chip and idle repeat Hint 3, silent finish); idle on G2 = the
  question at 13 s and again at 26 s; the game 4 → 4 → 6 → 8 inside the lesson → celebration (128 s).
- Test browsers now run muted (`--mute-audio`) — the user heard the test VO.

## Pre-handoff checks (2026-12-14)
- **Hint ladder = the house ladder.** `makeHints` is byte-identical to HI03H05_L02_S01 (नाम वाले शब्द), HI03H05_L02_S02 and
  G2 HI02H11_L02_S04/S05; same `scaffold_rules` (max_attempts 3, hand on 3, silent after reveal). Live drive, wrong ×3 then right:
  - G1 (PLANK_PICK): hint1 → why-clip + hint2 → hint3; others frozen, answer + slot glow, hand shown; a wrong tap after the
    reveal is ignored; the right answer finishes with NO praise; आगे on.
  - G3 (PAIR_BRIDGE): hint1 → word + hint2 → per-item reveal clip (`vo_rev_g3_megh`); glow + hand; no praise.
  - G5 (SWAP): hint1 → why + hint2 → hint3; glow + hand; no praise; आगे on. 0 JS errors.
  - Multi-item slides (G3/G6/G8) reveal per item (`vo_rev_*`) instead of one hint3 clip — the same pattern as S01's sort/hunt pages.
- **Voice-over stop:** there is no on-screen mute/stop. The engine has `setMuted(true|false)` (stops the current clip and
  silences later ones) but nothing calls it; the header chip only REPLAYS. Leaving a slide stops its audio. The game has its
  own audio (`stopVO()` inside `game_jodi.html`), not tied to `setMuted`. Developer item in the README.

## v7 (2026-12-14) — game without a heading
- The user: the heading made the game feel like reading. `#hdr` hidden (VO still plays); board top 24 → bottom 24;
  cards 280×420 (4) / 350×320 (6); «?» 130 px; word stays 74 px. Old file `_quarantine/game_jodi_v6_2026-12-14.html`.

## v6 (2026-12-14) — game cards with pictures; found pairs fade
- `game_jodi.html` (old: `_quarantine/game_jodi_v5_2026-12-14.html`): each card face = picture (one per meaning, both words of a
  pair share it: obj_maa, obj_dharti, obj_parvat, obj_khaana, obj_subah, obj_samudra, obj_bachcha, obj_naav, obj_chidiya,
  obj_saanp — generated, `_art/v6/`) + the word at the SAME 74 px. Cards 262×300 (4) / 292×270 (6).
- A found pair turns green (✓) while the praise plays, then fades (opacity .42, desaturated) and stays disabled (also in the demo).
- Pictures registered in the card (`pics`) so the image guard checks them. Game drive inside the lesson → CEL, 0 JS errors.

## v5 (2026-12-14) — the user's sample screen: jigsaw pieces on a wooden board; no pair twice
- **Teaching kept** (the user: «बिल्कुल ठीक है»). Only change: T1 rule VO drops «इन्हें पर्यायवाची भी कहते हैं।» and the chip
  «समान अर्थ वाले शब्द = पर्यायवाची शब्द» is gone; T2 line drops «घर और मकान पर्यायवाची शब्द हैं।» too (it used the term).
- **Guided = PUZZLE look** (`engine_local/puzzle_styles.css`, appended after simple_styles; `cabinEl()` rewritten in
  cable_modules.js; old file `_quarantine/cable_modules_v4_2026-12-14.js`): light garden background
  (`assets/Images/bg_puzzle_bagicha.jpg`, generated), a wooden board hung by two ropes from the header, one ROW per meaning:
  [picture] → [word] → [empty «?» slot] as jigsaw pieces (SVG outlines by `pzDraw()`: tab right, blank left); the word and slot
  hang from a rope on gold hooks (one-row screens). Answer pieces hang below on gold rings; drag UP into the slot (tap also
  works); a right piece turns green and slides into the tab («जुड़ जाता है»). Three-row board for G3/G8; picture+sentence for SWAP.
- **No repeats:** D1 is now आग → अग्नि (धुआँ related, कुर्सी unrelated; art obj_aag from the rail trial). The game uses 10 new
  pairs: demo माँ-माता, धरती-पृथ्वी · guided पहाड़-पर्वत, खाना-भोजन · पड़ाव 1 सुबह-सवेरा, समुद्र-सागर, बच्चा-बालक ·
  पड़ाव 2 नाव-नौका, चिड़िया-पक्षी, साँप-सर्प. Game background = the same garden.
- **Checks:** guards OK; drag tests D1/G1 ladder/G6/G3/G5 pass; T1 has no chip; 0 JS errors.

## v4 (2026-12-14) — the user's ruling: forget the themes, simple and BIG, tap-to-reveal teaching, memory game
- **Flow:** Landing → gate → T1 सूरज-सूर्य · T2 घर-मकान · T4 पानी-जल-नीर → gate → **D1 ghost demo** → G1 G2 G7 · G6 · G3 G8 ·
  T3 (ghost) T5 · G5 G4 G9 → gate «अब आपकी बारी!» → **GM «जोड़ी मिलाइए»** → CEL. Content and order unchanged otherwise.
- **Teaching (SETU_MEET rewritten, engine_local/cable_modules.js):** the engine's grid box (`.tut-card`) with स्विफ्टी standing
  bottom-left (as «नाम वाले शब्द»); one big glowing picture, VO asks for a tap (hand after 5 s); tap → word-bubble pops out
  LEFT (audio_a), tap → RIGHT (audio_b…; T4 has three); then the line, all green, rule + chip on T1. आगे locked until the end;
  90 s fallback settles everything. Capture shows the settled state (`rv-seq-hidden`).
- **Look:** `engine_local/simple_styles.css` (from the simple trial) appended by `patch_moti.py` after `cable_styles.css`:
  white cards, no scenery, no motion sounds; tutorial box restored for `.stage.tut`; bigger word cards (206×92, 44 px);
  single-card screens `scale:1.22` (use the `scale` property — the entrance animation locks `transform`).
- **D1:** PLANK_PICK `mode:"demo"` (ghost drags सूर्य onto सूरज; धूप/चम्मच distractors), `_unguarded` (re-uses a taught pair).
- **Game:** `game_jodi.html` at the bundle root (IFRAME_GAME; posts ready/pair/stage_done/complete). How-to ghost (सूरज·घर·सूर्य·मकान,
  one miss then a match) → guided 4 cards (पानी-जल, पेड़-वृक्ष; partner glows after a miss; no «शाबाश» after the glow) →
  पड़ाव 1 (चाँद-चंद्रमा, फूल-पुष्प, किताब-पुस्तक) → पड़ाव 2 (आँख-नयन, जंगल-वन, दोस्त-मित्र) → stars → complete.
  6 pairs vs the user's «5 pairs» (6 cards × 2 पड़ाव) — flagged. Font: `assets/fonts_baloo.css` (from the lesson's Baloo 2).
- **VO:** all «केबल कार» lines reworded (simple-copy wording); new tap prompts + «फिर से टैप कीजिए।», D1 ×3, game 20 lines.
  168/168 recorded (Leda; 18 reused from the simple copy, 34 new). Ear-check: `vo_gm_rv_ped` (Kore), `vo_w_dhoop` (wrapped).
- **Checks:** guards OK; 0 JS errors; T2 tap reveal (nav locked until end); D1 fills सूर्य; G1 ladder 1→2→3 then no praise;
  game played inside the lesson over http → events ready…complete → CEL. Secret scan clean.
- **Open:** the user's title-screen design was announced but never received — landing is still the simple house title.

## v3d (2026-12-14) — picture with every word
- User: the picture is the meaning reference, so every lower window needs it too, on all screens. `seatEl()` now carries
  the cabin picture (`.cb-spic`), shown only when the right word sits there (hidden when empty / pending / `.is-bad`);
  two-seat cabins stack picture over word. Title cabins too. Drive test 0 JS errors. v3c → `_quarantine/cable_v3c_2026-12-14/`.

## v3c (2026-12-14) — user's follow-up on v3b
- **Title screen** back to the «नाम वाले शब्द» (HI03H05_L02_S01) design: engine start card, ✦ title ✦ (`lr-title`), standing
  स्विफ्टी, round ▶ (`lr-play`) — with a cable carrying TWO theme cabins (सूरज = सूर्य, घर = मकान) that glide in and sway.
- **Word station back on the LEFT**, slimmer (176 px, striped awning, pale-blue booth); drag RIGHT. Spoken MEET words stay
  faded with ✓. Cabins 300 square, top-aligned, centred right of the station. Finish screen unchanged (theme finish).
- Drive test 0 JS errors (same paths as v3b); deck v3c; `_v3c_key_screens.jpg`. v3b → `_quarantine/cable_v3b_2026-12-11/`.

## v3b «केबल कार» — the user's theme, value for value (2026-12-11)
The user's ruling on v3a: the theme and UI/UX drifted from their file (स्विफ्टी position, title screen, inner parts); the
progression was not easy→hard; the बगीचा sentence needs only 2 words and one ghost animation before the sentence block; the
left station wastes space — put the words just above आगे; cabins a little smaller, top-aligned, across the full screen;
do not change their colours; fit it inside what our other files follow.
- **Theme copied from their CSS** (1600×900 → × 0.8333): valley + wash, cable/towers, cabin shell (orange/teal/purple/blue),
  dark window frame + glass, «?» socket, blue option tickets, ✓ feedback line, yellow pills. No invented colours.
- **Header on every screen** (tutorial too): स्विफ्टी in a white circle + speaker + pale-blue pill (engine header restyled via
  its CSS vars). `.tut-card` hidden in the cable look.
- **Title / finish = theirs:** cabin.svg hero cars with the picture twice, sloped cable, स्विफ्टी circle, start pill; finish
  «वाह!» + «आपने समान अर्थ वाले शब्द पहचानना सीख लिया!» (both in the recap VO).
- **Layout:** square 300 cabins hung at the top, centred; tickets in one row at y 543 (just above आगे); drag UP or tap.
- **Progression:** T1 सूरज, T2 घर, T4 पानी (teach) → G1 पेड़, G2 दोस्त, G7 जंगल (one seat) → G6 आँख (two seats) → G3, G8 (three
  cabins) → T3 ghost animation (बगीचा: सुंदर → खूबसूरत, 2 words only) → T5 आसमान, G5 खुश, G4 डर, G9 गुस्सा (tests) → CEL.
- **VO:** 9 new (Leda): `vo_t3_ghost`, `vo_t5_prompt/hint1/hint2/hint3/correct`, `vo_why_t5_taare/chammach`,
  `vo_keep_g6_chashma` (now «इसे केबल कार में मत बिठाइए।»). Unused T3/T5 demo clips quarantined by the build.
- **Verified:** guards OK, audio 137/137, images 18/18; drive test 0 JS errors — T1 chain + depart, T3 ghost drag, T5 wrong
  (muddled) then right, G1 full ladder (Hint 3 freeze + nudge + hand, silent finish), G4, G6 two seats, G3 three cabins,
  landing 3 + finish 3 hero cabins. Deck v3b (16 pages + 2 gates); `_v3b_key_screens.jpg`. v3a → `_quarantine/cable_v3a_2026-12-11/`.

## v3a «केबल कार» (2026-12-11, superseded)
The user's brief: take ONLY the theme from `Saman_Arth_Cable_Car_Source` (their own design), keep this lesson's content and
our engine logic, no game for now (it comes later), design the title screen, square cabins, drag to the RIGHT, decide the SFX.
- **Look switch:** `look="cable"` in `SetuLesson` → `CARD.look = "cable"` → `engine_local/cable_modules.js` + `cable_styles.css`
  replace the four setu modules and the landing. Same card data, same hint ladders, same signals.
- **One square cabin = one meaning.** Window = picture, seats = words. Sizes: teach 440–470, pick 390, sentence 350, single
  pair cabin 420, three cabins 292. Word size = 12 % of the side.
- **Station on the left** holds the words as blue tickets (the theme's option tile). Drag RIGHT into the cabin (or tap).
- **Sentence screens:** the sentence hangs on a white board clipped to the cable beside the cabin (never inside it).
- **Motion:** arrive from the left, leave to the right on आगे; gentle sway; reduced-motion respected.
- **SFX (procedural):** whirr (move), clunk (dock), bell (leave), board tick; engine tap/correct/wrong.
- **Title screen:** valley, big navy title, sloping cable with three cabins, स्विफ्टी, ▶. **Celebration:** two finished cabins + confetti.
- **No game slide.** Flow: landing → tutorial 4 → guided 10 → celebration. `Patthar_Chhalang.html` → `_quarantine/game_v1/Patthar_Chhalang_v2skin.html`.
- **VO:** 109 clips reused; 26 re-recorded (Leda, no fallback voice) because they named the river/bridge/plank theme. 49 game clips quarantined as unused.
- **Guard:** in the cable look any of «तख़्त, पुल, नदी, पत्थर, मेला, मेले» in VO stops the build.
- **Verified 2026-12-11:** all guards OK, audio 135/135, images 18/18; headless drive with 0 JS errors — T1 chain + depart → T2,
  T3 demo, T5 ghost-tap, G1 full ladder (Hint 3 freezes + hand, silent finish), G1 drag-right, G4 wrong (muddled) then right,
  G6 wrong cabin then 2 placed, G3 three cabins built. Deck `HI03H02_L02_S01_Built_Review.pptx` (v3, 16 pages + 2 gates).

## History — v2 and earlier
### v2 design rework (2026-12-08)
The user's feedback on v1: «Logic achhha hai design wise or better krna padega». Their quality bar is the G3 master file
(binduaurchandrabindu.vercel.app: better use of space, less padding, आगे inside the box) and the G2 finals (`Engine/Hindi`).
**Logic, VO, hint ladders and flow are unchanged; only the look changed.**
- **Landing:** master hero card — white-bordered painted scene `scn_setu_landing` (broken bridge, the fair across), big navy title, ▶.
- **Tutorial:** master whiteboard (blue-bordered grid). White picture cards with big navy words, wooden «=» planks; padding cut to 44/64/40, आगे inside the box.
- **Guided:** the engine's own header banner (स्विफ्टी + blue pill) is switched on with a short instruction per screen; a lib guard checks that the banner text is spoken in that screen's VO. The background is the painted river `bg_setu_nadi`.
- **Painted parts instead of CSS shapes:** `obj_takhta` (plank), `obj_board` (signboard), `obj_khamba` (pillar), `obj_patthar` (stone).
- **PAIR screens:** master P1 layout — cards in a row, a plank gap between two pillars under each, planks in the water.
- **Game:** the painted river (zoomed 140 %, anchored right so the fair stays in view), painted stones with the word on them, progress pill top-right. v1 game kept in `_quarantine/game_v1/`.
- **Fixed during v2:** the engine's `centerInkGlyph` centres a word inside its *parent*, so card and sign words are wrapped in their own box (`.su-cwbox`, `.su-sword > .su-swg`).

## The brief and the design
The user asked for a completely new flow and design for this concept: no rope, a delightful theme, and a game of my own.

- **Theme «शब्द सेतु — नदी पार का मेला».** स्विफ्टी wants to reach the village fair across the river. Every same-meaning pair lays a wooden plank, and he walks across. The celebration is the fair lit up at night.
- **Core idea: the substitution test «बदलकर देखिए».** The child puts the word into the sentence:
  - If the meaning stays, the picture stays and gets a green ✓.
  - If the meaning changes, the picture greys and wobbles, an orange «?» appears, and the word floats back out.
- **Misconception 1** (an associated word taken for a same-meaning one, e.g. सुंदर → फूल): every distractor on a test screen is an *associated* word, and its Hint-2 line explains why. For example: «पत्ता पेड़ पर लगता है, पर पत्ता का मतलब पेड़ नहीं है।»
- **Misconception 2** (one memorised synonym): T4 पानी = जल = नीर, and G6 आँख = नेत्र = नयन (two planks on one crossing).
- **No repetition.** No target word appears twice anywhere in the lesson or the game. The build enforces this with a repetition guard.

## Flow (16 slides + landing)
Landing → «चलिए, शुरू करें!» → T1–T4 → «चलिए, साथ में करें!» → T5, G1–G9 → «अब आपकी बारी!» → game → celebration.

| Page | id | Module | What |
|---|---|---|---|
| 1 | landing | setu landing | Title, river-and-fair picture, planks «सूरज = सूर्य» «घर = मकान», ▶ |
| 2 | T1 | SETU_MEET | सूरज ↔ सूर्य, then the rule: समान अर्थ वाले शब्द = पर्यायवाची (chip) |
| 3 | T2 | SETU_MEET | घर ↔ मकान |
| 4 | T3 | SWAP demo | «बगीचा बहुत [सुंदर] है।»: खूबसूरत ✓ (meaning stays), फूल ✗ (meaning changes) |
| 5 | T4 | SETU_MEET | पानी ↔ जल + नीर (one word, two same-meaning words) |
| 6 | T5 | SWAP guided | «[आसमान] में पतंग उड़ रही है।» → आकाश (ghost-tap with the hand) |
| 7 | G1 | PLANK_PICK | पेड़ → वृक्ष (पत्ता, किताब) |
| 8 | G2 | PLANK_PICK | दोस्त → मित्र (खेल, बस) |
| 9 | G3 | PAIR_BRIDGE | चाँद–चंद्रमा · हवा–पवन · बादल–मेघ |
| 10 | G4 | SWAP | «बिल्ली को देखकर चूहे को [डर] लगा।» → भय (बिल्ली, दूध) |
| 11 | G5 | SWAP | «आज सोनू बहुत [खुश] है।» → प्रसन्न (तोहफ़ा, पेंसिल) |
| 12 | G6 | PAIR_BRIDGE | आँख ← नेत्र + नयन; चश्मा stays in the water |
| 13 | G7 | PLANK_PICK | जंगल → वन (शेर, चम्मच) |
| 14 | G8 | PAIR_BRIDGE | फूल–पुष्प · किताब–पुस्तक · रास्ता–मार्ग |
| 15 | G9 | SWAP | «शेर को बहुत [गुस्सा] आया।» → क्रोध (दहाड़, कटोरी) |
| 16 | GM | IFRAME_GAME | My game «पत्थरों पर छलाँग» |
| 17 | CEL | CELEBRATION | The fair at night |

**Gestures:**
- watch (4 slides);
- tap: plank pick ×3, swap ×4;
- drag: pair bridge ×3;
- jump game.

**Hint ladder on every test:**
1. Shake + Hint 1.
2. The tapped plank's own «why» line + a clue.
3. Glow + hand.

No praise after Hint 3.

## The game «पत्थरों पर छलाँग» (`Patthar_Chhalang.html`)
- **Play.** स्विफ्टी stands on a stone with a flag showing a word. Three stones float ahead, and the child taps the same-meaning one; स्विफ्टी jumps onto it.
  - **A wrong stone** sinks («गुडुप!»). Nothing happens to स्विफ्टी, and the other stones stay.
  - **Length:** 3 stretches (घाट के पास → बीच नदी → मेले के पास) × 3 jumps, then the night fair with «9 / 9».
  - **No score and no timer.**
- **Words:** चिड़िया-पक्षी · पैर-पाँव · समुद्र-सागर · बच्चा-बालक · गाना-गीत · धरती-पृथ्वी · आग-अग्नि · रात-रात्रि · सच-सत्य. Each has an associated distractor and an unrelated one.
- **Changed while recording:** the voice engine refused «मुँह» and «कंघी». So मुँह-मुख became **रात-रात्रि** (distractors चाँद, गिलास), and आग's unrelated stone कंघी became **तकिया**.
- **Voice.** Every line is a recorded clip: the ask, the three stone words, and the praise for each jump, plus the fixed lines. The game reads them from the card.
- **Lesson protocol.** Same shell as S02 (`ready` → config → `started` / `hop` / `stage_complete` / `complete`). Opened on its own, the game reads `card.json`.
- **The user is making a game of their own.** When it arrives, it can replace this one in the GM slide.

## Code
- **Content:** `../../scripts/build_skill_HI03H02_L02_S01.py`.
- **Library:** `../../scripts/shabd_setu_lib.py`. `SetuLesson` reuses `bhasha_moti_lib.Lesson`'s plumbing and has its own guards.
- **Engine:** `engine_local/setu_modules.js` + `setu_styles.css`, appended by `patch_moti.py`; log in `engine_local/CHANGES.md`. The shared engine is not touched.
- **Notes:** `../../scripts/setu_notes.py` writes the deck's notes from `card.json`.

## Verification v2 (2026-12-08)
- Build guards all OK (flow, register, banner == VO, content, repetition, audio). 185/185 audio, 23/23 images.
- **Driven headless on the v2 DOM (VO stubbed), 0 JS errors:**
  - T1 cards → «=» → both green ✓;
  - T3 demo settles on खूबसूरत ✓;
  - T5 ghost-tap;
  - G1 3 wrong → glow + hand → right plank flies into the gap, sign shows वृक्ष, स्विफ्टी crosses;
  - G4 wrong → muddled picture → भय ✓;
  - G6 wrong drag rejected, नेत्र + नयन → bridge built;
  - G3 three drags → 3 bridges built;
  - G7 banner shown with the river background; T2 whiteboard has no river.
- **Game driven headless:** start → wrong stone sinks → right stone jump → pan → next word, progress dot filled. 0 JS errors.
- Secret scan of the folder, the scripts and the deck: clean.

## Verification v1 (2026-12-07)
- **Build guards:**
  - flow (tutorial 4 · guided 10 · practice 1 · independent 1);
  - register (आप);
  - theme (no rope / clip words);
  - one right answer per screen, every distractor explained;
  - no target word twice;
  - audio declared.
- **Driven headless (VO stubbed):**
  - T1 chain + walk;
  - T3 demo (settles on खूबसूरत ✓);
  - T5 ghost-tap;
  - G1 3 wrong → hand → silent finish;
  - G4 wrong → muddled picture → right;
  - G6 wrong drag → Hint 1, two planks → built;
  - G3 three drags;
  - GM all 9 jumps (each with one wrong stone) → fair → celebration.
  - 0 JS errors.
- **Audio:**
  - 185/185 clips are recorded and served.
  - `_verify_assets.py`: 0 FAIL, 0 WARN.
  - T5's opening line came out cut short twice (takes are in `_quarantine/truncated_audio/`). It is now «आइए, साथ में देखें। सुनिए, आसमान में पतंग उड़ रही है।», which records at its full length.
  - Secret scan of the folder and the deck: clean.

## Ear-check (these clips used the fallback voice, so the timbre may differ)
vo_g2_hint2, vo_g7_hint2, vo_w_ped, vo_w_phool, vo_w_vriksh, vo_w_patta, vo_w_mitra, vo_w_khoobsurat, vo_w_aankh, vo_w_jangal, vo_w_paanv, vo_w_pakshi, vo_w_prithvi, vo_w_geet, vo_w_dhuan, vo_w_khidki, vo_w_satya, vo_w_baat, vo_w_pawan, vo_w_raatri.

## Review deck
`HI03H02_L02_S01_Built_Review.pptx` — v2 (SME layout, DRAFT notes written from card.json by `setu_notes.py`, which now also lists each guided banner).
