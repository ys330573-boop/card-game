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
