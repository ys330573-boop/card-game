# HI03H02_L02_S01 · समान अर्थ वाले शब्द: v9 (reference shell port)

v9 is the v8 first draft (`3_BUILD/`) with the screen shell of the two reference lessons ported in:

- **File 1:** SWFITY-RUN, HI03H11_L01_S03, Compose & Decompose, commit `2cd406f`
- **File 2:** Bindu-aur-Chandrabindu

The lesson's content, words, VO, hint ladder and game come from the v8 build. The review deck asks for these and they stay as they were.

- **Output:** `3_BUILD_v9/` (a self-contained folder; `3_BUILD/` is never edited)
- **Rebuild:** `python port_v9.py` in this folder. It copies `3_BUILD` into `3_BUILD_v9`, then applies the patches. Any patch whose anchor isn't found exactly once stops the build.
- **Run:**
  - `python -m http.server` inside `3_BUILD_v9`, then open `HI03H02_L02_S01.html`
  - `?slide=N` jumps to a page (0 = T1 … 15 = GM, 16 = CEL)
  - `?dev=1` adds the dev bar, with a «16:9» button that masks everything outside the stage

## What changed (all from the references)

| Area | v8 | v9 |
|---|---|---|
| Stage / 16:9 | 1333×750 stage, flat teal bands on tablets and phones | Reference `fit()` safe-area scaling, plus the rotate card on portrait. The bands outside the stage carry the page's own look (sky on the cover, white on teach pages, garden on boards) |
| Cover | Small card, square ▶ | Sky with stars, 1229×646 rimmed garden card, 96 px title, the two meaning cards in the middle, **round gold Play** (waiting state until the VO is ready; pops in with sound) |
| Teach pages (T1, T2, T4) | Small box, आगे bar | Reference 1229×646 teach box. The **→ pill** is grey while Swifty speaks, then pulses. Pictures 300 px and word bubbles 330×148 |
| Header (all task pages) | Unstyled strip | Reference band: 1215×84 white pill at (77, 46), 132 px Swifty, 66 px replay chip, navy 36 px prompt text |
| Boards (D1 to G9) | Cramped, small options | Boards fill the play area (y 160–700). Options 262×132 / 66 px. G6 pieces resized to fit. G3/G8 three-row layout spaced so rings never touch the board |
| Transitions | Plain switch | Reference **talking-Swifty gate** with the magenta headline wipe: «चलिए, शुरू करें!» (tutorial), «चलिए, साथ में करें!» (guided), «अब आपकी बारी!» (practice). The cue is timed from each VO clip |
| Celebration | White screen | Reference sunburst, **Swiftie sprite** (jump «शाबाश», then a lip-synced line timed to `vo_cel_prompt`), confetti sound, yellow → pill |
| Sound | — | Reference background music (`bgm_standard_2`), Play / Next / gate whoosh / confetti sounds. Music and VO pause when the tab is hidden |

## Decisions the SME should confirm

1. **Next on guided pages.** Like file 1, guided pages (D1 to G9, T3, T5) **move on by themselves** after the correct answer, and there is no आगे button. Teach pages still wait for →. The v8 README said "आगे unlocks"; to restore that, set `scaffold_rules.guided_next_button: true` in `card.json` (one line).
2. **No read-along highlight.** File 1 highlights words as the VO reads. Our VO clips have no word timings, so this isn't ported.
3. **No idle "tap →" nudge VO.** File 1's `vo_nav_nudge` is a different voice. The → pill pulses instead.
4. **The जोड़ी game (GM) is unchanged.** It already runs inside its own 16:9 frame (4 cards × 280 px).
5. **The cover art is still a placeholder.** The title and the two meaning cards are built from the lesson's own pictures. A designed title illustration can replace `.sg-art` later.

## Files

| File | What it is |
|---|---|
| `port_v9.py` | The build: copy, shell patches, measured gate cues, celebration meta, CSS/JS layers |
| `extract_shell.py` | One-off: pulled the shell hunks out of file 1's `_build/base_engine_S02.html` into `shell/` |
| `shell/shell_patches.json` | 21 engine/head patches (fit, Play, → pill, gates, celebration, bgm, tab freeze, auto-advance) |
| `shell/shell_head.css` | Reference chrome CSS (Play, → pill, gate, rotate card) |
| `shell/end_anim_meta.json` | Swiftie celebration sprite sheet meta (from file 1) |
| `ref_s01/fln_kit.*` | File 1's sky/stars kit (unchanged) |
| `layer/ref_layer_v9.*` | Generic reference parts: cover card, teach box, header band, Next/Play states |
| `layer/lesson_v9.*` | This lesson's sizes: header numbers, boards, teach page, cover, page bands |
| `lesson_patches.py` | Keeps the reference round Play image on our cover |
| `assets_ref/` | Images and sounds copied from file 1 (Play button, loader, gate Swifty, celebration sprites, sfx, bgm) |

## Checks run

- **Full playthrough** (headless Chromium, 1333×750, driven like a child; one wrong answer then the right one on every guided page; all three game rounds played):
  - cover → «चलिए, शुरू करें!» → T1, T2, T4 (→) → «चलिए, साथ में करें!» → D1 … G9 (auto-advance) → «अब आपकी बारी!» → GM → celebration
  - 7 min 28 s in total
  - **0 page errors, 0 console errors, 0 failed or 4xx/5xx requests**
- **Screen sizes:**
  - 1333×750, 1920×1080, 1024×768 (4:3 tablet) and 844×390 (phone landscape): the stage fits and the bands match the page
  - 390×844 touch phone (portrait): the «फ़ोन को घुमाइए» rotate card shows
- **Reference match:**
  - header band, teach box, Play and → pill measured against file 1 at the same stage size
  - gate cue timings measured from the VO clips with ffmpeg (tutorial 340 ms, guided 220 ms, practice 290 ms)

## Board looks for D1 to G6 (under review)

`layer/looks_v9.css` holds five alternative looks for the one-blank and two-blank board screens (D1, G1, G2, G7, G6). Add `?look=1` … `?look=5` to the URL to see one; without it, the current look shows. The side-by-side review is in `6_LOOKS_REVIEW/index.html`. When the SME picks a look, it becomes the default and is extended to G3, G8 and the SWAP screens.
## T1 sun with a face (2026-12-26)

T1 «सूरज और सूर्य» now uses the user's own sun (`assets/Images/obj_suraj_face.webp`, vendored in
`4_SOURCE/ref_port_v9/assets_ref/Images/`; cropped around the disc, faint halo removed, 640 px WebP) with no white card.
Files: `layer/t1_sun_v9.css` and `layer/t1_sun_v9.js` (wired in `port_v9.py`). Only T1 changes; T2 and T4 are as before.

1. The sun rises with its eyes closed; one cloud drifts in from each side over its edges, then both drift off the board.
2. The sun opens its eyes and smiles; the eyes keep blinking.
3. When «सूरज» pops out to the left, the sun looks left; when «सूर्य» pops out to the right, it looks right.
4. Once both words are said, it looks ahead with a wide smile and hops twice.

The taps, voice-over and timing of the page are unchanged. Reduced-motion: no clouds, eyes open at once.
Checked: `?slide=0` and from the cover (Play → T1), both taps, no errors; T2 still shows its own picture card.

## Answer cards and the solved board, pages 4-15 (2026-12-27)

Files: `layer/answers_v9.css` and `layer/answers_v9.js` (wired in `port_v9.py`, after `dragfx_v9`).

1. **One baseline for the answer cards.** All the words were already 66 px. The engine moved each word by its own
   ink, though, so a word with a matra above (टोपी) sat low and one with a matra below (वृक्ष) sat high (shifts of
   10.6 to 29 px in one row). Now every card in the row shares one shift, so the letters' top line (शिरोरेखा) is at
   the same height in each card, with the core of the letters in the middle of the card's face. If the engine
   ever shrinks a long word, the whole row takes that one size.
2. **When the board is solved** (every row `.is-done`), the answers fade down and away, and the board glides down to
   the middle of the notebook page and grows a little. It grows at most 1.12x and stays inside the page and its
   spiral, clear of the → button. On T3, the feedback line moves down with the board and stays just below it.
   The board never moves up.

The taps, drops, voice-over and timing are unchanged. Checked on D1, G1, G5, G6, G8 and T3: the board stays inside
the page; T3's line sits 18 px under the board.

## SME review 3 (Synonyms_Developer_Handoff, 2026-12-28)

Files: `sme3_patches.py` (card, engine and game edits), `vo_cues.py` (word timings), `layer/sme3_v9.css/.js` (lesson),
`layer/game_sme3_v9.css/.js` (card game). All are wired in `port_v9.py`.

**P1**
- **Next.** It is fully hidden until the page is done; there is no grey placeholder on T1, T2 or T4. Every guided page
  now shows Next (`scaffold_rules.guided_next_button`) after the voice, the answer and the reward, instead of moving
  on by itself.
- **Spoken words light up.** `vo_cues.py` estimates when each word is said in each clip (123 clips; from the audio's
  pauses and the syllables of the script text). While a clip plays, the matching word on screen pulses once and
  returns to rest. This covers:
  - T1, T2 and T4: each word as its picture tap reveals it, and again in the summary line.
  - Answer pairs, such as पेड़ and वृक्ष.
  - Sentences: word by word. When the replacement word is said, the original word on line 1 lights up with it.

  A word that is in the sentence pulses only there, not on an answer card with the same word. Replay keeps the sync,
  and leaving the page stops it.
- **Picture pages.** No «चित्र पर टैप कीजिए।» pill (removed 2026-12-29, the user); the engine's own hand now comes the moment the voice ends «… टैप कीजिए» (was 5 s later), at the bottom centre over the picture, tapping straight up (layer/lesson_v9.css, t4_paani_v9.css).
- **The game.**
  - The header is back, showing «कार्ड खोलिए। समान अर्थ वाली जोड़ी ढूँढिए।».
  - Progress chips: «कैसे खेलें», «साथ में», «पड़ाव 1/2», plus «जोड़ियाँ n/N» with one star per pair.
  - The end card has «आगे बढ़ें →» (to the celebration) and «फिर खेलें» (plays both stages again). The lesson now
    waits for «आगे बढ़ें» instead of a 4.2 s timer.

**P2**
- **Shorter on-screen texts**, as listed in the handoff. The VO is unchanged.
- **New order:** T1 T2 T4 D1 G1 G2 G7 **G3 G8 G6** T3 **G5 T5** G4 G9 GM CEL.
- **G6.** Its reward plays only after both words are placed.
- **G3.** At the start, a ghost hand drags one word to its row once.
- **Busy cue.** A tap while the voice plays gives that one card a small dip (the «• • •» dots were removed 2026-12-29, the user). The engine's owner ruled out
  dimming the whole board.
- **Game pairs.**
  - Learned pairs are reused: फूल-पुष्प, चाँद-चंद्रमा and किताब-पुस्तक, each with its own lesson line.
  - चिड़िया-पक्षी, समुद्र-सागर and बच्चा-बालक are removed.
  - Stage 1 is फूल, चाँद, सुबह. Stage 2 is किताब, गाँव, कपड़ा, दरवाज़ा.
- **Game feedback.**
  - Wrong pair: the message «इनका अर्थ अलग है। फिर कोशिश करें।» shows, then the cards close.
  - Found pair: it stays readable, its two words pulse with the voice, and a sparkle plus a star flies to the
    progress chip.
  - Hint: a pair glows after 2 misses or 15 s idle. No timer is shown.
  - The finale has more confetti.
- **CEL.** The takeaway «आपने समान अर्थ वाले शब्दों की जोड़ियाँ बनाईं!» shows at the top. Note: the shell's rule is
  "no text on the last page"; the SME asked for this line.

**P3 rewards.** Each takes about 1–2 s and plays once, after the correct line and before Next appears. A replay does
not trigger it again. The soft sound is skipped when muted; with reduced motion, only the chime plays.
- G1: new leaves on the tree.
- G2: the friends squeeze together, with a heart.
- G7: a zoom into the forest and a butterfly.
- G6: the eye blinks.
- G3: the moon twinkles, the wind blows, the cloud drifts.
- G8: the flower blooms, the book opens, sparkles along the path.
- G5: Sonu hops.
- G9: the lion huffs.
- T5 and G4: chime only.

These use the current single pictures. With layered art (below) they can be made properly.

**Pictures to ask for** (transparent PNG, same size and position as the current picture, so the frames line up):

| Page | Current | Needed |
|---|---|---|
| G1 | obj_ped | the tree without its crown, plus 4–6 separate leaf clusters |
| G2 | obj_dost | a second frame: the two friends hugging or giving a high-five |
| G7 | scn_jangal | a wider forest picture (for the zoom) and a butterfly, 2 wing frames |
| G6 | obj_aankh | the eye closed (half-closed is optional) |
| G3 | obj_chaand, obj_hawa, obj_baadal | moon with a separate glow; wind lines on their own; cloud on its own |
| G8 | obj_phool, obj_kitab, scn_rasta | flower as a bud, and open; book closed, and open; the path without sparkles |
| G5 | scn_sonu_khush | Sonu smiling wider or jumping (second frame) |
| G9 | scn_sher_gussa | the lion's angry face, and a calm or relieved face |

**For the SME or content QA (not done; these need new recordings):**
- Better distractors: G5 पेंसिल → उदास, G4 दूध → अच्छा, G9 कटोरी → मज़ा.
- The learned-pair game lines say «फूल और पुष्प, मतलब एक ही!» (the G3/G8 voice). A «शाबाश! …» version would need
  new VO.

**Checks run (headless Chromium, the full lesson twice, Play → CEL)**
- No page errors.
- No grey Next on any page.
- The new order holds.
- On all 10 reward pages, Next appeared only after the reward.
- Pulses landed on the spoken words, including both words of each pair.
- Game:
  - wrong pair: the message shows, then the cards close
  - hint: shows after 2 misses and after 15 s idle
  - progress: 1/3 → 3/3, then 1/4 → 4/4
  - «आगे बढ़ें» goes to CEL

**D1 campfire (the user, 2026-12-29)**
- The fire picture is the user's campfire sprite sheet (`art_src/campfire_sprite_sheet.png`). `art_src/make_fire.py`
  cleans the faint red specks, lines the 16 frames up on the logs, puts them in the smoothest loop order and writes one
  strip, `assets_ref/Images/obj_aag_fire_strip.png`. Its frame 0 is D1's picture from the start (`data.img = obj_aag_campfire`).
- D1 has no Next. Once the page is done, a canvas over the picture plays the strip with a soft cross-fade between frames
  (no image swaps, so no flicker) for 4.2 s, then the lesson moves on to G1 by itself through the page's own exit
  (`data.fire_sprite`, `fireThenGo` in `layer/sme3_v9.js`). With reduced motion the fire stays still and the page moves on after 1.2 s.

**Reading highlight and page-turn voice (the user, 2026-12-29)**
- The word or option being read is highlighted in orange (`#F57C00`) only: text and border. Nothing lifts, scales,
  glows or pulses, so the words stay still (lesson: `layer/sme3_v9.css`; game: `layer/game_sme3_v9.css`).
- After a notebook page turn, the new page's voice starts 0.5 s after the turn ends (`play` in `layer/sme3_v9.js`,
  told by `layer/notebook_v9.js` when a turn is under way). Pages reached without a turn speak at once, as before.

**Options stay still on load; highlight with no glow (the user, 2026-12-29, 2nd round)**
- The answer cards' words no longer jump up or down after they appear. answers_v9.js used to wait for each card's pop-in to
  end before moving its word onto the shared line (a 3-12 px jump about 2 s in). It now measures in layout px (offsets,
  untouched by the pop's scale), so every word has its place before its card pops in; answers_v9.css keeps the words
  hidden until then (`.ans-ready` on the scene, set after the first full alignment with the font loaded; 3 s at the latest).
- A card being read or nudged: orange rim (and orange word while read) only. The yellow ring / glow around it is gone (it
  keeps its own shadow), the engine's yellow outline is off, and a nudged empty slot no longer grows (sme3_v9.css).

**T1: no ring (the user, 2026-12-29)**
- The pulsing yellow tap ring around the sun is hidden (`.sun-t1 .rv-ring{ display:none }`, t1_sun_v9.css), as on T2 and T4. The sun's own warm glow still pulses while it waits for a tap.

**G2 «दोस्त»: the high-five, like D1 (the user, 2026-12-29)**
- The picture is now the user's two schoolboys (`assets/Images/obj_dost_highfive.png`, frame 0 of their sprite sheet), from
  the start. Once «मित्र» is right (after the praise voice and the board's glide), they high-five twice with a soft chime
  (`obj_dost_highfive_strip.png`, 8 frames, played 0-7 twice, 190 ms a frame, a short blend between poses) and the lesson
  moves on by itself after about 4 s: no Next on G2. This replaces G2's old reward (the squeeze and the heart).
- Art: `art_src/highfive_sprite_sheet.png` (the user's sheet) -> `art_src/make_highfive.py` removes the red/yellow haze in
  the sheet, aligns every frame on the boys' feet, and saves a 256-colour strip (about 230 KB).
- The D1 sprite code is shared: `data.fire_sprite` may now carry `seq`, `step`, `fade`, `loop`, `ms` and `sfx`
  (sme3_v9.js; set in sme3_patches.py `card()`).

**Right / wrong sounds from SWFITY-RUN (the user, 2026-12-29)**
- The engine's right and wrong sounds (`sfxCorrect()` / `sfxWrongSoft()`) were synthesized tones. They now play the two files
  SWFITY-RUN (HI03H11_L01_S03) uses, `assets/Audio/sfx_fb_correct.ogg` / `sfx_fb_incorrect.ogg` (copied byte for byte from that
  repo), at its volume .55, through that repo's own engine patch `[s03-fb-sfx]` (sme3_patches.py `lesson()`); the tone stays as
  the fallback if a file cannot play. Both files are fetched and decoded 1.5 s after load (`[v9-fb-warm]`).
- Every lesson page that answers right or wrong uses them (D1 ... G9, T3 / T5 included). The card game (GM, `game_jodi.html`,
  the bubble-pop game in its own frame) has its own sounds and is not changed.
- Already the same as SWFITY-RUN, so not changed: the confetti cannon and its sound (`sfx_confetti.ogg`, identical file), the
  tap / pop / sparkle tones, the Play / whoosh / Next sounds. SWFITY-RUN's hand nudge and option highlight make no sound of
  their own (the voice reads the option), the same as here.

**SWFITY-RUN's QA-passed triggers: speaker, cover, voice (the user, 2026-12-29)**
The user: "the repo file is qa passed so use trigger on the volume icon, cover page and other side". SWFITY-RUN (@cfdef63) runs the
same engine; its QA fixes are copied as they are, not retyped:
- `swr_qa.py`: 23 engine patches, generated from SWFITY-RUN `_build/build.py` (old / new text and its comments, with the
  line each came from): `[s03-spk-blue]` the speaker is grey only while a voice plays (a teach page waiting for taps turns it
  blue 2.5 s after its voice); `[s03-audio-wake]` a tablet waking from sleep / an interrupted audio context resumes on the
  next tap; `[s03-net-stall]` a stalled download gets 10 s + one retry and never holds the page; `[s03-net-queue]` the line
  about to be spoken downloads first; `[s03-vo-sure]` a stuck line ends the normal way; `[s03-stale-page]` a timer from a page
  you left can no longer speak or switch on Next on the new page; `[s03-idle-bg]` idle voices only while the page is in front.
- `layer/swr_qa_v9.js` (its ref_layer.js `[s03-wrap-keep]`, `[s03-spk-repo]`, `[s03-spk-sure]`): the speaker is grey while a
  page opens (until its first voice is over), after the right answer and after Next; a tap on a blue speaker always speaks
  (the question; after Hint 3 the Hint-3 line); a stuck voice lock frees itself after 4 s; the mascot's sad face ends with the
  wrong-answer moment. Left out on purpose ([v9-swr]): its «इस बटन पर टैप कीजिए।» line (another voice, see above), and all of
  it on the card game's page (GM).
- `layer/swr_qa_v9.css` (its ref_layer.css): the speaker hold look; the cover's speaker grey until the greeting is over; Play
  grey (in place, no taps) while the cover's speaker replays the greeting.
- Checked: T1 (speaker blue while waiting, a tap says the line), G1 (question, then the Hint-3 line; grey after the right
  answer and after Next), the cover (speaker grey during the greeting, replay greys Play, Play sound + whoosh), `play` /
  `mountSlide` wrapped once (2 min, no re-wrapping), and a full playthrough.
- `[v9-fb-warm]` (the right / wrong sound warm-up) now starts after `load`: a timer started while the engine is still being read
  would meet `[s03-stale-page]` before `state` exists.

## [v9-cover-panda] the cover's panda
The cover shows the user's picture «Smiling Panda in a Cozy Toy House» (`art_src/cover_panda_src.png`), animated like
cover mockup 1 «झाँककर उठाना»: the panda peeks up from behind the table, blinks, shows its house with a hop, looks left
(«घर» pops up) and right («मकान» pops up), then keeps looking left and right. `art_src/make_cover_panda.py` cuts the
picture into `assets_ref/Images/cover_panda*.{webp,png}` and `cover_table_{l,m,r}.webp` (rerun it with `python -I` if the
picture changes); `layer/cover_panda_v9.css/js` draw and move them. The old two-card hero (#sgHero) is hidden; title,
Swiftee, speaker and Play are unchanged. The house is part of the panda's picture, so it cannot be lifted on its own.
`[v9-cover-rise]` (the user: «पांडा नीचे से ऊपर की तरफ आए, होम लेके»): the panda did rise, but nobody saw it. It started
2.5 s after its script whatever had loaded, so it came up while the loading screen was still fading, and before the table's
pictures (queued behind Swiftee's big animations, in only at ~5.6 s): the child saw it already sitting on an empty card. Now
the table's pictures are asked for first (in by ~1 s), and the panda waits until the loading screen has gone (+0.5 s) and its
pictures are in, then comes up from behind the blue table with its house; on a slow network it starts anyway 4 s later.

**`[v9-title-pink]` the cover's title (the user: "font like solid 3d shading pink")**: `layer/lesson_v9.css`. The title is
pink (#FF4F9E) on a solid 10 px deep-pink 3D block (stacked text-shadows, darker toward the bottom), with one white outline
round the letters and their block together (four drop-shadows) and a soft shadow under it. Before: navy with a white stroke.
Replaced on 2026-12-30 by `[v9-title-teal]`.

**`[v9-title-teal]` the cover's title as the user's picture (2026-12-30: «Title Screen ka style esa chahiye is design ka
simple»)**: `layer/lesson_v9.css`. Plain teal-green letters (#12705F), a thick white outline (four drop-shadows) and a soft shadow
under them - no 3D block; a gold four-point sparkle ✦ on each side (an inline SVG in the title's ::before / ::after, level with
the middle of the letters), twinkling softly (still with reduced motion). The panda, the घर / मकान cards, the table and Play
are as before.
Later the same day (the user: «स्टार्स … हटा दो … वॉल … वाइट … मकान … और घर का … बॉक्स दोनों सेम … थोड़ा सा छोटा»): the sparkles are
off; the cover's wall is plain white (`cover_panda_v9.css`, was the picture's cream); `[v9-cover-words]` «घर» and «मकान» sit in
the same orange box, both 230 x 108 (a little smaller), both words 62 px, so neither looks bigger.

**`[v9-keep-go]` the pages after T3 keep their options and move on by themselves (the user, 2026-12-30: «T3 के बाद … सही
होने पर इमेज गायब हो जा रही है … गायब ना हो … स्लाइड का व्यू कंप्लीट होते ही नेक्स्ट स्लाइड आ जाए»)**: G5, T5, G4, G9 get
`data.keep_opts` and `data.auto_next` (`sme3_patches.card()`).
- `keep_opts` (`answers_v9.js/css`): once the answer is right, the option cards stay (the solved board's fade-away and its
  glide/zoom, asked for on 2026-12-27, no longer run on these four pages; D1 ... T3 keep them); only taps on them are
  switched off (`.ans-kept`). The wrong ones keep the engine's own grey "done" look (`.cb-opt.is-frozen`, as before).
- `auto_next` (`sme3_v9.js`, the setNavActive wrapper): where the → would have come (the answer right, its reward and the
  engine's voice done), the lesson waits for any voice still speaking (8 s at most), 0.9 s on the finished page, then moves
  on as the → would (G9 goes on to «अब आपकी बारी!» and the game). If it could not, the → comes after all (2.5 s later).
  This overrides "Next appears on every guided page" (SME r3) for these four pages only.
- Checked: G5 → T5 → G4 → G9 → the game, each moving on ~8 s after the right answer, options still on screen; G4 with three
  wrong taps (Hint 3) then the right one moves on too; no Next shown; no errors; `game_jodi.html` unchanged.

**`[v9-ra]` the read-along: one word at a time, only where the voice reads the screen (the user, 2026-12-30: «कोई भी वर्ड
कभी भी हाइलाइट हो जा रहा है … ग्लिच … जैसे मेरे रेपो में … वन बाय वन … वही सेंटेंस हाइलाइट हो जिसका वॉइस ओवर हो … जैसे वॉइस
ओवर में डर आ रहा है … उस टाइम हाइलाइट हो रहा है»)**: `layer/sme3_v9.js` section 1, rewritten after SWFITY-RUN's read-along
(its ref_layer.js READ-ALONG and `[s03-ra-fix]`). Before, every word the voice said lit EVERY on-screen word equal to it, for at
least 420 ms, overlapping: hint 2 «…जो डर जैसा ही एहसास बताए» lit the sentence's «डर», hint 3 «भय पर टैप कीजिए» the answer card.
Now one word is lit at a time, for its own stretch (`CARD.vo_cues`), on the clip's own clock (its Web Audio source's start +
output latency). A stretch of the voice that reads a line on the screen (3+ words in a row of one sentence) lights that line's
words in order - the question's sentence on line 1, the right answer's new sentence on line 2; a line that is 80 %+ the
screen's own words lights the n-th of a word on the n-th; a word merely mentioned lights nothing. Checked over the whole
lesson: the only words lit are the sentences of T3, G5, T5, G4, G9, in order; the teaching pages and the word boards (T1-T4,
D1, G1-G8) light nothing, as in the repo, because their lines only mention the words on the screen.

**`[s03-vo-lock-all]` nothing on the stage answers while a voice plays (the user, 2026-12-30: «जैसे मेरे रेपो में जब वीओ चल रहा
होता है तो कोई भी बटन एक्टिव नहीं रहता … माउस ओवर … उसी तरीके से बिहेव करे»)**: `layer/swr_qa_v9.js` (SWFITY-RUN's capture-phase
gate, copied: a press that starts on the stage while a voice plays is swallowed; the speaker, Next and the mascot stay
reachable; never longer than the clip + 1.5 s) and `layer/swr_qa_v9.css` (body.vo-lock: the answer cards and the teaching
pages' picture take no pointer - no tap, no drag, no hover, the arrow cursor - pointer-events only, they look the same, as the
repo rules). The speaker (grey, spk-busy) and Next (grey, no pulse, hi03-vo) were already as in the repo. Not on the game page.
Checked: G1 (cards dead during the hint voice, a tap on the right card there does not count), T1 (the picture dead during the
question; during a speaker replay Next grey, no pulse, a tap on it does nothing; back after the voice), and a full lesson run.

**`[v9-ready]` a card that cannot be answered does not act as if it could (the user, 2026-12-30: «जब तक वो … क्लिकेबल नहीं है
तब तक वो ऐसे बिहेव ना करे कि वो क्लिकेबल है … माउस ओवर करूँ या उस पर क्लिक करूँ जब तक मेरा वॉइस ओवर चल रहा है तब तक वो कुछ ना
हो»)**: `layer/swr_qa_v9.js/.css`. `body.vo-lock` only covers the moments a clip is sounding; the engine also refuses answers in the
gaps of a voice chain (prompt → word → each card read, 220 ms apart), while the page opens, while a wrong card flies back, during
a demo and after the right answer - and there a card could still be picked up (it lifted and followed the mouse, then dropped
back). Now `body.v9-busy` is on in all of those, and the answer cards take no pointer (no hover, press or pick-up, the arrow
cursor, same look); it goes off 0.4 s after the page's last voice. The teaching pages' picture takes a tap only while it glows
(`.can-tap`). The card "wait" dip on a too-early tap (`sme3_v9.js` section 5, `.v9-wait`) is removed: such a tap now does nothing.
Checked: the mouse never reached a card while a voice or the engine was busy; on G1 G2 G7 G3 G8 G5 G4 a tap made the very
moment the lock lifted was taken by the engine (so the cards never open too early).

**`[v9-ghost]` the drag is shown as a ghost, the hand and the card together (the user, 2026-12-30: «ड्रैग एंड ड्रॉप की एनिमेशन …
गोस्ट एनिमेशन से दिखाओ … हैंड नज और ऑप्शन दोनों एक साथ जाए»)**: `layer/ghost_v9.js/.css` (new; `port_v9.py` adds them after
dragfx). A ghost = a see-through copy of the card with the hand pressed on it; it lifts, travels with the hand to the card's place,
settles and fades; the real card stays where it is; the ghost never takes a pointer and is never read aloud.
- D1 and T3 (the engine's demos, which slid the REAL card): the real card stays home, faded, while its ghost travels; the slot
  fills on the engine's own timing and the ghost melts into it.
- Hint 3 on every board (the engine's hand on the right card + the slot ringed): while that hand is up, the hand and the card's
  ghost travel from the card to the slot on a loop (the engine's still hand is hidden meanwhile, its logic untouched); it stops
  when the engine takes the hand away (the right card is placed, the page changes) and while the child holds a card.
- G3's one-time drag demo (`sme3_v9.js` section 4) uses the same ghost (`V9GH.fly`).
- Reduced motion: no ghosts, as before. Checked: D1, T3, G3 demos; hint 3 on G1 and G4 (loop runs, the right card dragged by
  the mouse is taken, the ghosts go); no errors.

**`[v9-nb-wide]` the notebook a bit lower and wider, the answer cards a little smaller, the picture card white (the user,
2026-12-30: «ऊपर से … टेक्स्ट बॉक्स से थोड़ी सी ओवरलैप … बहुत ही थोड़ा सा नीचे … लेफ्ट और राइट … पूरा कवर कर ले … सेंटर अलाइन …
ऑप्शंस … थोड़े से छोटे … इमेज के अंदर … सॉलिड ब्लू … वाइट कर दो»)**: `layer/notebook_v9.css/.js`, `layer/lesson_v9.css`.
- The book: page x 60..1281, y 162..722 (was 110..1230, 150..716); cover 48..1299 x 152..736; spiral from x 34, so 34 px either
  side on the 1333 px stage (was 84), a little wider than the question band and clear of it and of the mascot. The page-turn
  pivot and its shadow follow; `PAGE_H` (the spiral's rings) = 560.
- The boards moved down with it (one-row and sentence boards: top 192, answers 568; three-row boards: 172 / 606).
- The answer cards: 240 x 120, words 60 px (were 262 x 132, 66 px); three-row boards 226 x 96, 52 px (were 244 x 104, 56 px).
- The picture's card (`.pz-pic`) is white with the same lavender rim (was light blue); right / wrong / hint colours unchanged.
- Later the same day (the user: «ये भी जो अंदर ब्लू कलर है ये भी व्हाइट … बुक … थोड़ी सी और … नीचे की तरफ छोटी हो जाए»): the word,
  slot and sentence cards (`.pz-word, .pz-slot, .pz-sent`) are white too, their inner bottom band lavender (also in the orange
  "being read" look, `sme3_v9.css`); the book's top went 12 px lower again (page y 174..722, cover 164..736, `PAGE_H` 548), its
  foot unchanged, and the boards with it (one-row / sentence boards top 200, three-row boards 182; the answers unchanged).

**`[v9-sun2]` the sun page's new sun (the SME via the user, 2026-12-30: «जो मेरी T1 में जो सन है वो मेरे SME को पसंद नहीं आया, तो
ये वाला उसमें इम्प्लीमेंट कर देना … जैसे वो एनिमेट किया था ऐसे ही इसको भी एनिमेट कर दो»)**: the SME's «Cool Sun with Friendly
Cartoon Eyes» (`art_src/sun_t1_src.png`), cut by `art_src/make_sun_t1.py` into `obj_sun_t1.webp` (the sun on a 720 px square,
stray specks off, the irises painted over with the eye-white, row by row), `obj_sun_t1_irisL/R.webp` and
`obj_sun_t1_eyeL/R.png` (each eye's opening below the upper lid, as a mask). `layer/t1_sun_v9.js/.css`: the same animation as
before - it rises, the two clouds pass while its eyes are shut, it opens them and blinks now and then, its irises (and its
head) turn to the word that just popped out, and it hops when both words are said. The picture's own face replaces the drawn
SVG face (the old `obj_suraj_face.webp` is no longer used). If the art script is run again, the eye boxes it prints go into
`t1_sun_v9.css` (`.sun-eye2.l / .r`, `.sun-iris`).

**`[v9-t2-first]` the house page first, the sun page second (the SME via the user, 2026-12-30: «जो मेरी T1 है वो T2 में चले जाए
और जो मेरी T2 है वो T1 में आ जाए»)**: `sme3_patches.py` ORDER = T2, T1, T4, … (the ids stay as they were, so the dev bar shows
«1. T2», «2. T1»). The two opening lines keep their places in the lesson: the first page opens with «देखिए यह क्या है, चित्र पर
टैप कीजिए» and the second with «अब इस चित्र पर टैप कीजिए» (their `audio.prompt` swapped); every other line stays with its page
(the sun page keeps «सूरज और सूर्य दोनों का मतलब एक ही है» and the rule «जिन शब्दों का मतलब एक जैसा होता है …»).
Checked: the sun page's intro, look-left / look-right on the two taps, the hops, no errors; a full lesson run from the cover
(house → sun → water → … → the game), no errors.

## [v9-teach-words] / [v9-sun-shine] the teaching pages (2026-12-30)
- The word bubbles of T2, T1, T4 (`layer/teach_words_v9.css`): one orange rim for all, green words all the time, a light-orange
  highlight (no pulse) while a word is read and on all bubbles once the page is done. `sme3_v9.css` no longer sets
  `animation:none` on `.rv-bub.is-reading`: that held the bubble's pop-out back and replayed it when the reading ended.
- The sun page (`t1_sun_v9.js/css`, `.sun-shine`): once the page is done and its voice is over, the rays turn round the
  still face (a turning copy of the picture under it, the top one cut to its disc) and soft light beams turn round it.

**`[v9-no-cloud]` no clouds on the sun page (the user, 2026-12-30: «remove the cloude in t1»)**: `layer/t1_sun_v9.js/.css`. The
two clouds that drifted over the sun as the page opened are gone (their SVG, layer and CSS removed). The sun still rises with its
eyes shut and opens them 1.4 s in, once it has risen (was after the clouds, 2.4 s). Everything else on the page is as before,
the turning rays at the end (`[v9-sun-shine]`) included. Checked: no cloud at any moment, eyes shut then open, look left /
right, the rays at the end, no errors.

**`[v9-fire6]` D1's campfire from the six-frame sheet (the user, 2026-12-30: «Six-Frame Looping Campfire Sprite Sheet.png»)**:
`art_src/campfire_sheet6_src.png` (the sheet) → `art_src/make_fire6.py` → `assets_ref/Images/obj_aag_fire_strip.png` (6 frames,
448 x 518 each) and `obj_aag_campfire.png` (frame 1, the page's still picture); `sme3_patches.py` D1 `fire_sprite` = 6 frames,
140 ms a frame, `fade` 0.3. The sheet is 3 x 2; the bottom fires' flames reach above the grid line, so each column is cut in
the empty band between its two fires. The faint red haze round the flames (alpha < 30) is cleared; the fire, logs, stones,
pebbles and sparks are kept; every frame is placed on the stone ring's bottom centre, so the stones and logs stay still. The
six poses differ more than the old 16 frames, so each is held clear and only the last 30 % of its time blends into the next
(a full cross-fade showed two pale flames). The same page code (`fireThenGo`) plays it: the fire burns once the page is done,
then the lesson moves on by itself. The old 16-frame source and `make_fire.py` stay in `art_src`. Checked in the browser:
the fire burns over the picture in its place, the lesson moves on to G1, no errors; the game page unchanged.

**`[v9-swap-orange]` both words orange in the swap pages' end view (the user, 2026-12-30, on T3: «सुंदर की जगह खूबसूरत …
वो दोनों हाईलाइट हो ऑरेंज वाले से … जितनी भी ऐसी स्लाइड है, सब में»)**: `layer/notebook_v9.css`, CSS only. Once line 2 has
the right word (the engine's `.is-same`), both words, line 1's and the one that took its place in line 2, turn the opening
pages' orange (fill `#FFE9C7`, rim `#F57C00`, word `#C2570C`; was lavender and green), with a 0.35 s fade. All the SWAP pages:
T3, G5, T5, G4, G9. Nothing else on the pages changes (a wrong word is still undone as before). Checked in a full run of the
lesson: all five pages turn orange at their end view; every page reached, no errors; the game page unchanged.

**`[v9-hl-sync]` every highlight on the voice (the user, 2026-12-30: «हाईलाइट … रह ही जा रहे हैं … हाईलाइट तब हो जब बिल्कुल
एकदम वीओ के साथ … उससे पहले हाईलाइट ना हो … ना आगे ना पीछे … सभी में»)**: `layer/sme3_v9.js` (section 1b), `sme3_v9.css`,
`teach_words_v9.css`, `notebook_v9.css`, `vo_cues.py` (`build_spans`), `port_v9.py` (`card.vo_word_span`). Before: the engine lit
a card or bubble (`.is-reading`) as soon as its clip was asked for (so «यह घर है» lit «घर» from «यह», a one-word clip's card
0.2 s before its word) and kept it lit until 0.2 s after the clip; the teaching pages' two bubbles stayed orange once the page
was done; the swap pages' two words stayed orange once the word was in ([v9-swap-orange], an hour earlier). Now:
- a card or bubble the engine marks is lit only while the voice says its word: in a line, its word's stretch (`vo_cues`); in a
  one-word clip, from the word's start to its end (`vo_word_span`, measured from the audio: 67 clips); never before the voice
  starts, never after it ends. The engine's marking is kept and only hidden until then (a MutationObserver), so its logic is
  untouched; a bubble shows it on its word (`.v9-hl`), so its pop-out is never restarted;
- the words a page is about light in order each time the voice says them: the teaching bubbles («घर और मकान …»: «घर», then
  «मकान») and, once the swap is made, the swap pages' two words («सुंदर और खूबसूरत …»); a swap word lit by the read-along or
  this gets the orange box. Words merely mentioned elsewhere (hints, prompts) still light nothing (`[v9-ra]`);
- the bubble and swap-word colour changes take 0.1 s (were 0.25 / 0.2 s), so a short word («जल», 0.2 s) lights fully.
Unchanged: the read-along (already on the voice), hint 3's pointer (the right card and its place stay marked, with the hand,
until the child acts: it is the hint, not a reading). `vo_cues` and the game page are unchanged. Checked: a full run (every
page, 196 highlight samples, each within its own word's time, none without the voice), hints 1-3 on G1, G3, G5 (no errors).

## [v9-pose4] G5, G9, G4 pose sprites; every sprite stops on its last frame (2026-12-30)
- The user's 2 x 2 pose sheets (art_src/sonu_khush_sheet4_src.png, sher_gussa_sheet4_src.png, chooha_dar_sheet4_src.png)
  are cut by `art_src/make_pose4.py` into `obj_<name>_strip.png` (4 frames), `obj_<name>.png` (frame 0, the page's picture
  from the start) and `obj_<name>_end.png` (the last frame). The same script also writes `obj_aag_fire_end.png` (D1) and
  `obj_dost_highfive_end.png` (G2).
- sme3_patches.py: G5, G9, G4 get `data.fire_sprite` (seq 0-3 twice, 380 ms a frame, blend 0.25, no loop); every sprite gets `end`.
- sme3_v9.js `fireThenGo`: the canvas stops on the last frame (a looping fire on the last frame of its last whole loop),
  then the page's picture becomes `end` and the canvas is removed, so the picture stays, also in the page-turn copy
  (a cloned canvas is blank, which was why the picture vanished during the turn). G5/G9/G4 (auto_next) then wait for the
  voice, as before; D1/G2 move on as before. No → on any of them.

## [v9-swap-zoom] G5, T5, G4, G9: the board glides down and grows once the word is in (2026-12-30)
- sme3_patches.py: `keep_opts` is no longer set on these four SWAP pages (auto_next stays). So, as on the earlier pages
  and T3, once the right word is in the sentence the other options fade away and the board (picture + sentences) glides
  down to the middle of the notebook page and grows a little (answers_v9.js `grow`, at most 1.12; here 1.106). The G5/G9/G4
  sprite then plays on the grown picture and stays on its last frame ([v9-pose4]).

## [v9-bgm2] the cover's and the card game's music (2026-12-30)
- The user's track «andriih-cute-cats-pets-logo» (art_src/bgm_cute_cats_src.mp3, 25.4 s) → assets_ref/Audio/bgm_cute_cats.ogg
  (ffmpeg, libopus 112k 48 kHz stereo, like bgm_standard_2; -17.1 LUFS, the same as the mp3). Not cut: its last 1.4 s
  are its own closing hit, not a repeat of its opening, so the whole track loops.
- layer/bgm_v9.js (after cover_panda_v9.js in port_v9.py) chooses the shell's music track and level:
  cover → bgm_cute_cats 15 %; the card game's page (IFRAME_GAME) → bgm_cute_cats 28 %, from its start;
  every other page → the shell's bgm_standard_2 at its own 14 %; end screen → none (the shell's bgmStop).
  game_jodi.html is not touched: the music is the shell's, under the game's iframe. The shell still ducks the music
  to 2 % while one of its own voices speaks (also the cover's greeting), pauses it on tab-away, and stops it at the end.
- Each track is its own <audio> through the voice AudioContext (a gain node), as the shell's bgmStart does.
  The cover music starts with the cover when the browser allows sound, otherwise on the first tap. On Play, the
  game's track also gets a silent play() inside the tap, so that a phone lets it sound later without another tap.
- setMuted(false) now brings the music back at once (before, it came back only with the next shell voice).
- Checked (Playwright, sound allowed and sound blocked): cover 0.15 (0.02 under the greeting), Play → bgm_standard_2
  0.14 / 0.02 under voices, the cover track paused; game page → bgm_cute_cats from 0 s at 0.28, the other paused;
  end screen → both paused; the loop wraps at 25.4 s; mute / unmute; full run MOUNT 0..15, no page errors;
  game_jodi.html byte-identical.
