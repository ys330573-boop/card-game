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
- **CEL.** No text line on the end screen (removed 2026-12-31 at the user's request; it now follows the shell's
  "no text on the last page" rule). The voice line still plays.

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

## [v9-d1-sme] D1: the new opening line, no option read-out (the SME 2026-12-31)
- On-screen instruction (sme3_patches.py TEXT) and the first voice line are now «आइए देखते हैं समान अर्थ वाला शब्द चुनना कैसे है।»
  (were «देखिए, सही शब्द कैसे चुनें।» / «पहले देखिए, यह कैसे करते हैं।»). The explanation (vo_d1_ghost) and summary are unchanged.
- The new clip, assets_ref/Audio/vo_d1_prompt.ogg (port_v9.py copies it over the v8 clip of that name), is made by
  art_src/make_vo_d1_prompt.py. **Voice: Microsoft hi-IN-SwaraNeural (edge-tts, rate -8%), not Leda.** Leda cannot be made on
  this machine; the user chose another voice for now. To swap in a Leda take later, save it as that file (24 kHz mono WAV named
  .ogg, like the other clips) and rebuild. The clip: 5.03 s, voice 0.24-4.52 s, -17.2 LUFS (the Leda lines: -16.4 to -19.6).
- 4_SOURCE/_vo_script.json and card assets.audio_text carry the new text. vo_cues.py build() / build_spans() take an
  `over_dir` (port_v9.py passes assets_ref/Audio), so a remade clip is timed from its new file, not the v8 one.
- The «लकड़ी, अग्नि, कुर्सी» read-out is gone from D1's opening (now by [v9-no-optread], below, for every page).
  The demo is now: the line → «आग» → explanation + hand → summary.
- Checked: D1 plays vo_d1_prompt (5.0 s) → vo_w_aag → vo_d1_ghost → vo_d1_summary → G1, no option clips; the instruction
  fits the header on one line; full run MOUNT 0..15, 54 LIT lines, no page errors; game_jodi.html byte-identical.

## [v9-no-optread] no page reads its options out when it opens (the user 2026-12-31)
- «पहले क्वेश्चन बोलता है, फिर उसके बाद ऑप्शन का एक एक करके व्यू आता है … मैं चाहता हूँ ऑप्शन का व्यू ना आए, वो हिंट स्क्रीन …
  इनकरेक्ट वाले पे, वो उस पे ठीक है».
- sme3_patches.lesson(): the cable modules' readOpts() (the opening read-out of every SWAP page T3, G5, T5, G4, G9 and every
  PLANK_PICK page D1, G1, G2, G7, and nothing else) now goes straight on; PAIR_BRIDGE (G3, G8, G6) reads its cabins' words but
  no longer its word tiles. (D1's own say_opts switch from [v9-d1-sme] is folded into this.)
- Kept: the question; the page's own word(s) (PLANK_PICK «पेड़ / दोस्त / जंगल», PAIR_BRIDGE «चाँद, हवा, बादल» …); Hint 2's
  walk over the options (pzWalk) after the 2nd wrong answer; Hint 3; a tap on a word.
- Checked: each page's opening clips (D1 … G9) contain no option clip; G2 / G3 / G5 with wrong answers: Hint 1, Hint 2 reads
  the options, Hint 3; full run MOUNT 0..15, 54 LIT lines, no page errors (pages 3-4 s shorter); game_jodi.html byte-identical.

## [v9-hl-orange] highlights are orange only, like SWFITY-RUN (the user 2026-12-31)
- «हाइलाइट होने पे वो रेड की थीम आ रही है, मतलब पर्पल होकर … केवल ऑरेंज ही दिखे हाइलाइट पे, जैसे मेरी रेपो में … सारे ऑप्शंस पे».
  The cause: since 2026-12-29 a highlighted card kept its own purple edge and shadow and only its rim turned orange (orange over
  purple read as red / pink); Hint 2's read-out (.pz-say, pzWalk) changed no colour at all, it only grew the card; the [v9-ghost]
  copy kept the card's purple; and the swap pages' empty «?» stayed lavender under Hint 3.
- sme3_v9.css: every highlighted piece (.is-reading, Hint 2 .pz-say, Hint 3 .is-nudge; options, the page's words, the seats)
  now looks like SWFITY-RUN's (HI03H11_L01_S03) highlight: rim #FF8A00, fill #FFF1E0, 3D edge #F3C99A, ring rgba(255,138,0,.24),
  no purple; it comes on at once (no .25s fade from purple); Hint 2 no longer grows the card and its word is orange as in
  .is-reading; the swap pages' empty «?» is orange when pointed at.
- ghost_v9.css: the ghost copy is orange like the highlight; the place it goes has the same orange ring (was gold).
- Checked: computed colours sampled every 100 ms on D1 (demo), G2 / G5 (wrong ×3: Hint 1-3, ghost loop), G3 (Hint 2):
  no purple or blue in any highlighted piece's rim or shadow; screenshots; full run MOUNT 0..15, 54 LIT lines, no page errors;
  game_jodi.html byte-identical.
- Seen, not changed: on G3 / G8 / G6 the cabin words read at the opening do not light while read (as in the older build).

## [v9-gate-vo] the «अब आपकी बारी!» gate speaks the repo's line (2026-12-31)
- The user: the gate before the card game (after G9) should be «अब आपकी बारी!» as in the repo (SWFITY-RUN). Its look and code
  were already the repo's (same gate function; only the measured cues differ). The engine plays `assets/Audio/vo_pt_practice.ogg`
  at that gate, and that file was an older 4.2 s kit clip. Now `assets_ref/Audio/vo_pt_practice.ogg` is SWFITY-RUN's own clip
  (copied byte for byte, 2.5 s, md5 d3bb232a…), which replaces it in the build; port_v9.py measures the gate cue from the
  assets_ref clip when there is one (290 ms). The tutorial and guided gates keep this lesson's own clips.
- Checked: G9 → gate (headline with the voice, ~2.7 s) → the game; no errors.

## [v9-tap-only] tap only, except G3 and G8 (2026-12-31)
- The user: «G3 और G8 में ड्रैग केवल रहे और जितनी बाकी सारी स्लाइड है उन सब में टैपेबल वाला हो, ड्रैगेबल वाला ना हो».
- `sme3_patches.card()`: `data.tap_only` on D1 G1 G2 G7 G6 T3 G5 T5 G4 G9. G6's screen line is now «आँख के समान अर्थ वाले दो शब्द चुनिए।»
  (it said «… चुनकर खींचिए।»).
- `sme3_patches.lesson()` (engine, 7 patches):
  - SWAP and PLANK_PICK already answered on a tap; on a tap-only page the cards are no longer draggable.
  - PAIR_BRIDGE was drag only. On a tap-only page (G6) a tap does what a drop on the word's own cabin did: same `onDrop`, voice,
    hints and ending. A word with no cabin (चश्मा) is refused like a wrong drop, and the card wiggles (dragfx `df-wig`).
  - The D1 and T3 demos (`ghostTap`): the hand taps the right card twice, presses, then the card flies into its place.
    The landing, sounds and timing after it are the same as with the old drag demo.
- `layer/sme3_v9.js` 6. `V9TAP`: when a tap sends the right card, the card is hidden at once and the flying copy is
  card-sized, as on a drop (dragfx 2.). A wrong tap is left to dragfx.
- `layer/ghost_v9.js`: no Hint 3 ghost loop on tap-only pages; the engine's hand stays on the right card.
- `layer/sme3_v9.css`: the demo hand's press (`.v9-tapped`).
- G3 and G8: unchanged (drag, the G3 drag demo, the ghost loop).
- Checked (Playwright, mouse and touch):
  - On all 10 pages a drag does nothing: no `.dragging`, nothing placed.
  - A wrong tap wiggles; a right tap flies the card in; each page then moves on by itself.
  - D1 and T3 demos: tap → fly → the page goes on, with no ghost copy and no `.is-dragging`.
  - Hint 3 on G1 and G6: the hand is on the card, with no ghost loop.
  - G3 and G8 still drag.
  - No page errors.
- Still to decide (voice, not changed): three clips still say «खींचकर» (drag):
  - `vo_d1_ghost` «… खींचकर आग के साथ ऐसे जोड़ते हैं।»
  - `vo_t3_ghost` «देखिए, शब्द को खींचकर वाक्य में ऐसे रखते हैं।»
  - `vo_g6_prompt` «… दोनों को खींचकर आँख के साथ रखिए।»

## [v9-vo-align] the voice's word timings are measured, not estimated (2026-12-31)
- The user: «जो मेरा टेक्स्ट हाईलाइट हो रहा है और जो वॉइस ओवर चल रहा है वो उस सीक्वेंस से मैच नहीं हो रहा … विदाउट एनी मिस्टेक».
- Why it slipped:
  - `vo_cues.py` only ESTIMATED when each word is said (loudness + syllable counts). Against the real sound, a third of the
    word starts were more than 150 ms off, the worst about 1 s (`vo_d1_ghost` «अर्थ / वाला» 230 ms late).
  - Three lines in `_vo_script.json` have words the recording does not say, so every later word was placed too early:
    `vo_g4_prompt` and `vo_g5_prompt` start straight at the sentence (no «यह वाक्य सुनिए»), and `vo_why_g9_dahaad` has no
    «गुस्से में».
- New `vo_align.py` (run once, offline; it writes `vo_words.json`, which the build reads, so a build needs no speech model):
  1. forced alignment (torchaudio MMS_FA) lines the script's own letters up with the sound, 20 ms at a time, with every word
     in order and none skipped; the words a clip does not say are listed in `NOT_SAID` and never lit;
  2. a second, independent timing from a recogniser (faster-whisper large-v3). Each word's start is the moment its sound
     begins (the biggest rise in the spectrum) between the two timings. The aligner alone starts a word late, at the end of
     its first hiss («शब्द» +105 ms); the recogniser alone starts it early, in the silence before it («बहुत» −120 ms);
  3. no word starts or ends in silence (the clip's loudness every 10 ms);
  4. each clip's file hash is stored: if a clip is re-recorded, the build prints its name and uses the estimate for it
     until `vo_align.py` is run again (`python -I vo_align.py <clip>` re-measures just that clip).
- `vo_cues.measured()` / `port_v9.py`: the lesson's `CARD.vo_cues` are the measured timings (123 clips). The card game keeps
  the estimate, so `game_jodi.html` is unchanged. One-word clips (`vo_word_span`) were already measured from the sound.
- Checked:
  - spectrogram spot checks of word boundaries;
  - a full playthrough, logging every highlight on the voice's own clock, to confirm that each lit word is the word being
    said and that it lights at its measured start.

## [v9-nudge-green] the answer the hand shows is green, as in the repo (2026-12-31)
- The user: «जब मेरा हैंड नज वाला ऑप्शन आ जाए किसी कार्ड पे … वो ग्रीन कलर का हाईलाइटेड दिखे, जैसा मेरी रेपो में दिखता है … पूरी फाइल में».
- `layer/sme3_v9.css`: a card that the hand points at (`.is-nudge`, Hint 2/3) or that a demo moves (`.is-ghost`, D1 and T3),
  and the ghost copy (`.gh-copy`, G1 and G3 loops), use the repo's green: border #00B132, white face, a green ring around
  the card. The ghost copy keeps its drop shadow, and the fill line under it (`.pz-fill`) is green too.
- Not changed: a card being read out (`is-reading`, `pz-say`) and the slots stay orange ([v9-hl-orange]).
- Checked: D1 and T3 (demo), G1 and G3 (with the ghost copy), G6 and G5 (nudge) all show the green border, white face and ring.

## [v9-gm-swiftee] the card game: a cover, and Swiftee rides across at each stage (2026-12-31)
- The user: a cover before the card game, with the given wordmark and Swiftee on her skateboard; she rides in, stops, says the
  wordmark, then leaves. «पहला / दूसरा पड़ाव» no longer shows the old card: Swiftee rides across saying the stage line,
  and leaves with a skateboard trick. The table background stays.
- Art (`art_src/make_gm_swiftee.py`, from the user's two GIFs and PNG, copied in as `gm_sw_*_src.gif` and `gm_cover_title_src.png`):
  - `gm_sw_ride.webp` (riding and waving, 36 frames, 6×6) and `gm_sw_trick.webp` (the flip, 25 frames, 5×5). Both are scaled by
    the board's width so that the board is the same size and place in both sheets.
  - `gm_cover_title.webp` «आइए, खेलना सीखें!»: the PNG with its stray pink specks removed.
- Voice: `vo_gm_cover.ogg` «आइए, खेलना सीखें!» (`art_src/make_vo_gm_cover.py`, Swara, as for `vo_d1_prompt`). It is a stand-in:
  put a real recording at `assets_ref/Audio/vo_gm_cover.ogg` and rebuild. The stage lines are the game's own clips
  (`vo_gm_stage1`, `vo_gm_stage2`).
- `layer/game_swiftee_v9.js` / `.css` (`window.V9SW`), put in the game's `<head>` by `sme3_patches._game_swiftee()`:
  - `cover()`: the wordmark pops in; Swiftee rides to the middle (1.7 s), speaks, does the trick, and rides out as the wordmark
    goes. Then the game's own `howTo()` starts.
  - `stage(n, …)`: a pill with the stage name; Swiftee rides in, keeps riding slowly while the line plays, then does the
    trick and leaves; then the cards are dealt as before.
  - While she is on, the board, the game's hand and `#ov` are hidden (`#stage.v9sw-busy`). With reduced motion she stands still
    and only the voice plays.
- `game_jodi.html`: only two hooks (the cover in `run()`, the stage call in `stages()`); if `V9SW` is missing the old overlay runs.
  Rules, rounds and scoring are unchanged. The game has two stages; a third would get the same ride.
- Checked: a full automatic playthrough inside the lesson (slide 15): the cover is spoken and gone by ~9.7 s, how-to, stage 1
  and stage 2 with Swiftee, the end card; the old stage card never shows; no errors.

## [v9-gm-pairs] / [v9-gm-demo] the card game: pair colours, faded pairs, the demo's two pairs (2026-12-31)
- The user: «जब तक चारों कार्ड को करेक्ट ना कर दूं … तब तक ये हटे ना … कार्ड … टेक्स्ट और पीछे का कलर … दोनों सेम ही रहे
  … ग्रीन टाइप की हाईलाइट ना हो, थोड़ा फेड हो जाए … हैंड नज प्रॉपर ही आना चाहिए». The user's answers: one colour per pair;
  the hand only in the demo.
- Colours (`layer/game_cards_v9.css`, `sme3_patches._game_demo()`): deal() numbers the pairs of each deal 0-3 (`data-pc`), and
  the card colours (edge, word, picture window) go by pair, not by place. The two cards of a pair now look alike.
- A found pair: no green edge or glow; it keeps its own colours while its line is said, then fades to half
  (`.gone`, `layer/game_sme3_v9.css`) and stays where it is. This applies to the demo, the guided round and both stages.
- The demo «कैसे खेलें» (`layer/game_demo_v9.js`, `_game_demo()`):
  - The ghost hand still shows the miss (माँ, धरती).
  - Then the child makes माँ-माता, then धरती-पृथ्वी. The hand points at and taps each card the child is to tap
    (first card → its partner; after a wrong card the hand comes back to the glowing partner).
  - No timer: the demo stays until both pairs are made.
  - The guided round and the stages have no hand (unchanged).
- Voice: `vo_gm_demo_hit2` «धरती और पृथ्वी का मतलब एक ही है। जोड़ी बन गई!» (`art_src/make_vo_gm_demo_hit2.py`, Swara, a
  stand-in like `vo_gm_cover`); its text is in `_vo_script.json`, so the words light as it is said.
- Checked:
  - in the lesson (slide 15): the hand is on माँ → माता → (a wrong tap: back on माता) → धरती → पृथ्वी; after 15 s with no tap,
    the demo is still there;
  - pairs share colours (demo, guided);
  - found pairs fade to 0.5 with no green;
  - a full automatic playthrough reaches the end card;
  - no errors.

## [v9-gm-room] the card game's cover: the room, a cleaner flip, the slide up (2026-12-31)
- The user: «G9 के बाद वाला … गेम … ये वाला बैकग्राउंड … आए और एज इट इज … सब कुछ सेम रहे … बैक फ्लिप … पिक्सलेट … ग्लिच
  … फिक्स … जब वो वहाँ से चली जाए … टेक्स्ट … ऊपर की तरफ स्लाइड हो जाए और ये बैकग्राउंड भी … नीचे … टेबल रहे».
- The room (`gm_cover_room.webp`, from the user's PNG via `art_src/make_gm_swiftee.py`):
  - it is under the whole cover, over the whole window (`#v9sw-room`, `layer/game_swiftee_v9.css`), from the moment the game
    opens;
  - the wordmark, Swiftee, her ride, line and flip are as before.
- When Swiftee has ridden out, the room and the wordmark slide up together (1 s), the table is under them, and the game goes on
  as before. The stage transitions (पहला / दूसरा पड़ाव) stay on the table.
- The flip (and the ride) were pixelated and glitchy (`art_src/make_gm_swiftee.py`, the user's GIFs):
  - the GIF cut-out had a row of dark dots round Swiftee and a hard edge. That row is removed and the edge is smoothed;
  - the sheets are drawn 1.5x the page's size, so the trick, which was enlarged twice, is no longer blocky;
  - each frame has 4 clear px round it, so no sliver of the next frame shows;
  - the box is 6 px taller (three landing frames touched its bottom);
  - `game_swiftee_v9.js` reads the new pitch (PX 346, PY 430, FH 426).
- The wordmark no longer pops in a second time when Swiftee stops talking (an old glitch: its pop-in class came back).
- Checked:
  - a 1920x1080 video of the cover: room → ride in → line → flip → ride out → slide up → table and cards;
  - the flip frames at full size: no dots, no slivers;
  - a full automatic playthrough: both stage rides, the end card, no errors.

## [v9-one-buzz] one wrong sound per wrong answer (2026-12-31)

The user: «रोंग अटेम्प्ट करता हूँ तो … रोंग अटेम्प्ट वाला एसएफएक्स 2 बार आ रहा है। मैं चाहता हूँ वो एक ही बार आए».

- Why it played twice: on every answer page the page plays the wrong sound itself, the moment the word fails. It then hands the miss to the hint ladder, makeHints' `wrong()`, which played the sound again. Measured gaps:
  - PLANK_PICK (G1 G2 G7): 0.9 s later;
  - SWAP (G5 T5 G4 G9): 2.1 s later;
  - PAIR_BRIDGE (G3 G8 G6): at the same moment.
- The fix (sme3_patches.lesson, two patches):
  - `sfxWrongSoft()` stamps each wrong sound with the time and the page;
  - `wrong()` plays the sound only if no stamp from this page is less than 4 s old;
  - `wrong()` then clears the stamp, so the next miss always sounds;
  - pages whose only wrong sound is `wrong()`'s are unchanged.
- The card game (game_jodi.html) is not touched.
- Checked (each page opened with `?slide=N`, real mouse, every Web Audio start logged):
  - without the fix: 2 sounds per miss on all 10 answer pages;
  - with it: exactly 1 per miss on all 10, for the 1st, 2nd and 3rd miss;
  - the hint voice, Hint 2's read-out and Hint 3 are unchanged;
  - no page errors.
- Full screen (the user: «i want use full screen»; the room stopped at the game's 16:9 box and the bands beside it showed
  the table):
  - in the lesson the game page is see-through, so the LESSON now paints the room on its own page, over the whole window
    like the table (`layer/sme3_v9.js` 7, `layer/sme3_v9.css` 7);
  - the game asks for it by message (`{type:"v9-gmroom", ev:"on" | "up" | "off"}`, only from the game's own frame);
  - at "up" the room slides up by the window's height, at the same time as the wordmark;
  - if the page leaves the game, the room goes;
  - opened on its own, the game still paints the room itself.
  - Checked at 1916x1032: the room reaches both edges, then slides up to the table. The classes come and go on time, also
    when the page is left mid-cover. No errors.

## [v9-gm-hand-mid] the card game's hand sits in the middle of the card (2026-12-31)

The user: «hand nudge show in the center».

- Before: the hand's fingertip pointed at 60% across and 55% down the card, so the hand sat low and to the right.
- Now the hand's own centre is on the card's centre, in both places that place it:
  - `pointAt()`, the hand on each card the child is to tap: layer/game_demo_v9.js, new `handMid()`;
  - `ghostTap()`, the ghost hand's miss demo: sme3_patches._game_demo.
- Checked in the browser (the lesson, page 16): on माँ, धरती, माता and पृथ्वी the hand is within 3 px of the card's centre; no errors.

## [v9-no-toast] the card game's wrong-pair line is no longer written on screen (2026-12-31)

- The user: «ये वाला जो टेक्स्ट आ रहा है इसको रिमूव कर दो, इसकी नीड नहीं है टेक्स्ट की» (about the box «इनका अर्थ अलग है। फिर कोशिश करें।»).
- `toast()` in layer/game_sme3_v9.js now does nothing (`V9_TOAST = false`). Its one caller, `line("vo_gm_miss")`, still plays the voice, and the cards still close after it.
- Checked in the browser (page 16): vo_gm_miss plays to its end, no #v9toast element is made, the text is not on the page, no errors.

## [v9-gm-padav] the card game's stage names are the user's logos, in time with Swiftee's line (2026-12-31)

- The user: «पहला पड़ाव और दूसरा पड़ाव का जो टेक्स्ट है, ये मतलब सिफ्टी जब आती है तो उसके ऊपर से आए और फिर आकर चला जाए, तो उसकी जगह ये वाला यूज करो। और मतलब व्यू के साथ सिंक रहे जो वॉइस ओवर है उसके सीक्वेंस में।» (two logos, «पहला पड़ाव» / «दूसरा पड़ाव»).
- Art: art_src/gm_padav1_src.png, gm_padav2_src.png (the user's files) -> art_src/make_gm_padav.py -> assets_ref/Images/gm_padav1.webp, gm_padav2.webp (specks removed, trimmed, both at the same scale so «पड़ाव» is the same size, 600 px tall; shown 280 px tall on the 1333x750 page).
- layer/game_swiftee_v9.js `V9SW.stage(n, title, speak, sync)`: the white pill is gone; the logo sits over Swiftee. As she rides in and her line starts, the logo drops in from above and lands on the word «पहला» / «दूसरा», gives a small bounce on «पड़ाव», bobs while she speaks; after her flip it goes back up as she rides out. Look: layer/game_swiftee_v9.css (.v9sw-pd, v9swDrop / v9swFloat / v9swUp).
- Timing: the words' times are the game's own CUES (vo_words.json, measured), read against the clip's own clock: sme3_patches._game_swiftee passes `{ words: CUES[id], t: () => ms into the clip }`. If the clip does not play, the wall clock stands in. If the logo image fails, the stage name shows as text. Reduced motion: the logo simply stands there.
- Checked: stage1 logo lands ~390 ms in («पहला» 250-610 ms), bounce at 700 ms («पड़ाव» 690 ms); stage2 lands ~1540 ms («दूसरा» 1517 ms), bounce at 1828 ms («पड़ाव» 1820 ms); full playthrough in the lesson to the end card, no errors.

## [v9-g7-after-g6] G7 now comes after G6 (2026-12-31)

- The user: «मैं चाहता हूँ जो मेरी G7 है वो G6 स्क्रीन के बाद आए।»
- sme3_patches.py `ORDER`: T2 → T1 → T4 → D1 → G1 → G2 → G3 → G8 → G6 → **G7** → T3 → G5 → T5 → G4 → G9 → GM → CEL (was … G2 → G7 → G3 → G8 → G6 → T3 …). Nothing else changed: every page rule is keyed by its id, not its place.
- Checked in the browser: G2 solved -> G3; G6 solved -> G7; G7 solved -> T3; no errors.

## [v9-idle-pulse] options and cards pulse when the child is idle (2026-12-31)

The user: «इनएक्टिविटी पे जो मेरे गेम में कार्ड हैं वो पल्सेट होते रहें थोड़े बहुत, हर 7 सेकंड में … पूरी फाइल … जो ऑप्शन है वो थोड़े थोड़े पल्सेट होते रहें इनएक्टिविटी पे 14 सेकंड पर».

- **Answer pages** (PLANK_PICK, SWAP, PAIR_BRIDGE; not the demos D1 / T3), in new layer/idle_pulse_v9.js, added to port_v9.py:
  - after 14 s with no touch, the options the child can still tap give one soft pulse (scale 1 → 1.05 → 1, one after the other);
  - this repeats every 14 s while the child stays idle;
  - the clock starts after the page's opening voice (or 20 s with none), stands still while any voice plays, and starts again from 0 on a touch, on a new page, or while an answer or hint plays out;
  - touches are heard on `window` (capture), before swr_qa_v9.js swallows a tap made during a voice.
- **Card game** (page 16), in layer/game_sme3_v9.js:
  - after 7 s with no touch, the closed cards pulse (1 → 1.04 → 1), repeating every 7 s;
  - nothing pulses while the board is locked, a line plays, the result panel is up, Swiftee rides the stage, or the demo's hand is showing.
- Both animate the CSS `scale` property (Web Animations), so they never fight a card's or option's own transform, glow or hand. With prefers-reduced-motion there is no pulse.
- The engine's own idle reminders (the replayed question) and the game's 15 s hint glow are unchanged.
- Checked in the browser, timed on the page's own clock:
  - G5 and G6: each pulse came after 14.2–14.5 s of quiet, none before the opening question, and a tap made during the voice restarted the clock;
  - G1: 3 options per pulse;
  - the game's guided round: all 4 cards pulsed at 6.9, 13.9 and 20.9 s, and 6.9 s after a touch;
  - no page errors.

## [v9-next-1s] Right answer → next page 1 s after the voice (2026-12-31)

The user: «करेक्ट ऑप्शन कर दूँ उसके बाद 1 सेकंड के बाद मेरे जो है पेज दूसरी स्लाइड की तरफ मूव हो जाए। अभी काफ़ी देर तक रुकता है।»
They were asked whether the voice could be cut off, and chose: the «शाबाश …» voice plays in full, the sprite plays with it, and the page turns 1 s after.

- **Before:** after a right answer, the voice played first (2.4–5 s), then the reward or sprite (1.5–3.3 s), then a beat, so the page changed 6–9.5 s after the tap.
- **Now:** on the ten answer pages (G1 G2 G3 G8 G6 G7 G5 T5 G4 G9):
  - the reward or sprite starts the moment the answer is right, together with the voice;
  - the page turns 1 s after the voice ends.
- **No voice** (the answer was shown by the hint): the page turns 1 s after the reward or sprite ends.
- **How it works:**
  - sme3_patches.py: `sfxCorrect` calls `window.__v9Right`;
  - layer/sme3_v9.js: `__v9Right` starts the reward or sprite once per page;
  - `goSoon` waits for the voice and the animation to end, then 1 s, and then presses the → itself. goOn's 420 ms departure is counted inside that second.
- **Unchanged:**
  - the demos D1 and T3;
  - the teaching pages with their → (T2 T1 T4);
  - the card game and the end screen;
  - the phase screen before the game: after G9 it starts 1 s after the voice.
- **Fallbacks:** if the hook ever does not run, the page moves on the old way. If the page has not moved 2.5 s later, the → appears, so a child is never stuck.
- **Checked in the browser**, timed on the page's own clock:
  - voice end → page change: G1 1.05 s, G2 1.02, G3 1.02, G8 1.02, G6 1.05, G7 1.05, G5 1.05, T5 1.02, G4 1.03; G9 → phase screen 1.05;
  - tap → page change is now 4.3–6.6 s (was 6–9.5 s);
  - with the answer shown by the hint: G1 3.4 s; G5 and G4 1.06–1.08 s after their sprite ends;
  - D1 and T3: as before;
  - sprites and rewards play on the picture while the voice speaks (screenshots: G2 high-five, G5 jump while its board grows, G1 leaves);
  - no page errors.
