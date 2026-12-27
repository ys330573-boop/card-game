# engine_local — HI03H02_L02_S01 changes (copied from HI03H05_L02_S01/S02, then the setu look added)

**Base.** The base is the G2 «मात्राओं की रेल» train-module set (engine `2026.08.04b-r4-unified`), kept in `_pristine/`. The shared `factories/*/engine` is never edited.

**Rebuild order:**
```
python patch_moti.py        # restores _pristine, then applies everything below
python inject_train.py      # writes the modules + styles into lesson_template.html
python ../../../scripts/build_skill_HI03H02_L02_S01.py
```

## 1 · First build (2026-11-26): the moti look
- **`CARD.look === "moti"`** draws the shells as pearl shells, with whole-word glow.
- **New modules:** NAAM_MEET (first form) and WORD_HUNT (pearl माला).

## 2 · SME review (2026-11-30): the rope look
Files: `rope_modules.js`, `rope_styles.css` and `tapfill_snippet.js`, all inserted by `patch_moti.py`.

- **Rope kit:** `buildRope`, `ropeCard`, `hang`, `flyCopy`, `liveSeq`.
- **`data.no_heading`.** Hides the top heading and moves Swiftee and the audio chip to the lower left. It works through a `mountSlide` wrapper, so every slide sets or clears the class.
- **NAAM_MEET.** Each card slides along the rope to a focus spot on the right; its word and category are revealed on two VO clips; it then moves to the row, and the row re-centres at the end. There is no rule line.
- **WORD_HUNT.** The rope with empty clips is at the top, the sentence below it, and the picture under that (or beside a multi-line story). Three modes:
  - `auto`: the tutorial demo;
  - `steps`: guided ghost-tap (`ask`, `early`, `explain`, plus `after`);
  - free hunt: the 3-rung ladder.

  Found words fly as copies to the next clip, and the rope is drawn clip by clip.
- **ROPE_TAP** (new). Picture cards on the rope. The prompt plays, then the names are read, then taps open. One counter for the screen.
- **ROPE_SORT** (new). Clips with a capacity, an optional rope label and clip labels.
  - `bin:null` marks a distractor: it stays in the tray and has its own Hint-3 «keep» line, then the first remaining naming card is guided.
  - Per-card counters.
  - Drops outside a clip, drops on a full clip, and taps are not counted.
- **Rope landing** (`landing_hero.kind "rope"`). Four picture cards enter with staggered timing; the round ▶ play button has aria-label «पाठ शुरू करें».
- **SENTENCE_COMPLETE `data.tap_fill`.** The tap is the answer. The VO plays: prompt → `line_pre` → 650 ms pause → `line_post` → option names.
- **Robustness.** Every callback, chain and safety timer checks that its slide is still on screen (`state.idx`), and read-throughs stop on a slide change.
- **Capture-safe.** Every screen is authored settled; live-chain states use `*seq-hidden*` classes, which the review capture strips. Test screens never pre-paint an answer. Category chips on test screens use `wh-cat-off`.
- **Stale preloads removed.** Two preload tags for another lesson's images (`pic_kaam`, `pic_naak`) were removed from `lesson_template.html`.

## 3 · Follow-up notes (2026-11-30): naming words only + the game in the lesson
- **«काम» removed.** The «काम» chip and every «… काम बताता है» line are gone. `bhasha_moti_lib.py` now fails the build on «काम» in any VO line or chip.
- **PLATFORM_GAME** (new; phase `practice`, after the «अब आपकी बारी!» gate):
  - `Game.html` opens in a full-stage iframe; the header, Swiftee and आगे are hidden while it runs.
  - When the game posts "ready", it receives `slide.data` (stages, cards, VO).
  - Game events become SwiftPAL signals (`game_card_correct`, `game_card_wrong`, `game_fall`, `game_stage_complete`, `game_complete`).
  - "complete" calls `completeSlide`, which opens the celebration.
  - Any `mountSlide` tears the overlay down (`gameTeardown`).


## 3 · HI03H02_L02_S01 (2026-12-07): «शब्द सेतु» — the river-bridge look
Files: `setu_modules.js` and `setu_styles.css`, appended by `patch_moti.py` after the rope modules (they reuse
`noHeadSync`, `liveSeq`, `flyCopy`, `shakeEl`, `makeHints`, `makeDraggable` and the iframe game shell).
The rope modules stay in the file but no slide of this lesson uses them. `CARD.look === "setu"` puts
`look-setu` on `<html>` (the celebration gets the night-fair picture).

- **SETU_MEET** (tutorial): picture in the sky, a word on each bank's signboard, the plank drops, स्विफ्टी walks
  across; `b` may hold two words (two planks).
- **SWAP** «बदलकर देखिए»: the substitution test. `mode` demo / guided (ghost-tap, hand from the start) / test
  (3-rung ladder; rung 2 plays the tapped plank's own «why» line). A wrong swap greys and wobbles the picture
  with a «?» badge, then the word floats back.
- **PLANK_PICK**: three planks bob in the water; the right one flies into the gap and becomes the bridge; a
  wrong one tips and sinks, then floats back.
- **PAIR_BRIDGE**: drag planks onto up to three crossings; `cap 2` = two same-meaning words; `bin:null` =
  a distractor that stays in the water (Hint-3 «keep»). One counter per plank.
- **Landing `kind "setu"`**: title, the river-and-fair picture, two floating pair-planks, round ▶.
- Capture rule kept: settled by default, live chain hides with `*seq-hidden*`. स्विफ्टी on PLANK_PICK starts
  with `su-walk-start` (not seq-hidden) so the capture shows him still on the near bank.


## 4 · HI03H02_L02_S01 v2 (2026-12-08): the master-file look
`setu_styles.css` and `setu_modules.js` rewritten for the G3 master file; module names, data and logic unchanged.
- Helpers `riverBg(on)` (puts `su-bg` = painted river on `#stage`; cleared on every mount via the `__setu` mountSlide wrap),
  `cardEl`, `plankEl`, `signEl`, `pillar`, `splashAt`.
- **SETU_MEET:** whiteboard row of white picture cards joined by «=» planks (`su-link`); no river, no walker.
- **SWAP:** picture card left + sentence card right; on the river when `mode !== "demo"`.
- **PLANK_PICK:** full 1333×600 scene (`su-full`): signboards, pillars, fixed planks, a gap; the right plank keeps `su-float`
  and adds `su-in-gap` (removing `su-float` lost its position).
- **PAIR_BRIDGE:** `su-col` per crossing (card + two pillars + 1–2 `dd-zone`s); `is-built` when full.
- **Landing:** master hero card with `scn_setu_landing`.
- Words inside cards/signs sit in their own wrapper because `centerInkGlyph` centres a glyph inside its parent element.
- Guided banners come from the lib (`banner=` → `prompt_hi`, `no_heading:false`), not from the engine.


## 7 · «केबल कार» look (2026-12-11)
Files: `cable_modules.js`, `cable_styles.css` (appended by `patch_moti.py` after the setu files). Active only when
`CARD.look === "cable"`; then SETU_MEET / SWAP / PLANK_PICK / PAIR_BRIDGE and the landing are replaced. Data schema and
engine logic (makeHints, revealHand, sayLocked, liveSeq, emits) are copied from setu_modules.js unchanged.
- **Scene layer** `.cb-scene` (1333×750) is inserted first in `.stage-inner`; a `mountSlide` wrapper removes the old one.
  `.look-cable .slide-host{pointer-events:none}` — the empty host sat over the scene and swallowed taps (found in the drive test).
- **`.dd-zone` override:** the engine styles every `.dd-zone` (150×150, relative, dashed). Cabins and the sentence board are
  drop zones, so `.cb-scene .cb-cab.dd-zone` / `.cb-board.dd-zone` reset it.
- **Capture:** the settled DOM shows boarded tickets faded with ✓; live-only hiding uses `cb-tk-seq-hidden`,
  `cb-seat-seq-hidden`, `cb-eq-seq-hidden`, `cb-chip-seq-hidden`.
- **Double input guard:** tap + drag on one ticket fire once (`once()`, 450 ms).
- **आगे:** modules set `navBtn.onclick` to depart-then-`completeSlide` (guarded against double taps).

### 7b · v3b (2026-12-11): the theme value for value
`cable_modules.js` / `cable_styles.css` rewritten. Scene = towers + cable + `.cb-cars` (flex, top-aligned) + `.cb-opts` (ticket
row above आगे) + `.cb-fb` (✓ line). `cabinEl()` builds the theme car (hanger, shell body, window frame, glass top = picture +
word in a `.cb-wbox`, seat row with «?» socket); `fitWords()` shrinks long words. The engine header is shown on tutorial
screens too and restyled through its `--mascot-*` / `--band-*` / `--chip-*` vars; `.nav-btn` becomes the theme pill.
SWAP demo with `data.ghost` plays the ghost-hand drag (theme SVG). Title/finish hero images need `.look-cable .cl-car img…`
specificity to beat the engine's `.sg-art img{max-height}`.

## 8 · v4 «simple» (2026-12-14)
- `simple_styles.css` (appended by `patch_moti.py`): no cable-car theme, big plain pieces.
- SETU_MEET rewritten as **tap-reveal**: the picture glows; 1st tap → bubble LEFT «यह घर है।», 2nd tap → bubble RIGHT
  «इसे मकान भी कहते हैं।»; आगे stays locked until the end (5 s idle hand, 90 s fallback).
- PLANK_PICK `mode:"demo"` (slide D1): a ghost hand drags the right piece; zero input.
- Motion sounds removed; depart 420 ms. Old file `_quarantine/cable_v3d_2026-12-14/`.

## 9 · v5 PUZZLE look (2026-12-14, the user's sample screen)
- `puzzle_styles.css` appended last. `scene()` adds `.pz`; `cabinEl()` builds one ROW per meaning:
  `.pz-pic` → `.pz-word` → `.pz-slot` (jigsaw tab right / blank left). Options are `.pz-piece.pz-opt` on gold `.pz-ring`s.
- `pzDraw(root)` draws the jigsaw outlines as SVG (`PZ = {r:24, gap:14, R:18, n:11, k:8, Rb:21}`); `settle()` calls it.
- The SWAP sentence board gets `pz-piece pz-sent`. Old file `_quarantine/cable_modules_v4_2026-12-14.js`.
- **makeHints (the 3-rung ladder) is untouched** — byte-identical to HI03H05_L02_S01/S02 and G2 S04/S05.

## 10 · Game `game_jodi.html` (v4 → v7, 2026-12-14)
- A standalone memory game in an `IFRAME_GAME` slide; it posts `{type:"swiftpal-game", event: ready|pair|stage_done|complete}`.
- v6: picture + word on every card; a found pair turns green, then fades and stays disabled.
- v7: no heading — the whole screen is the card table (the lines are still spoken).

## 11 · v8 (2026-12-16): the master file's hint logic (binduaurchandrabindu)
- `cable_modules.js`: `pzWalk()` (Hint 2 read-through with a pop per word) and `afterRung3()` (chip + idle repeat the
  Hint-3 line with the hand) used by PLANK_PICK, SWAP and PAIR_BRIDGE; landing cards drop the repeated picture; the
  celebration drops its doubled-picture row. Old file `_quarantine/cable_modules_v7_2026-12-15.js`.
- `puzzle_styles.css`: `.pz-say` pop; `.cb-opt.is-frozen` grey + locked.
- `patch_moti.py`: makeHints honours `idle_hint_ms: 0`.
- `inject_train.py`: replaces `armIdleVo` with the master file's version (13 s, repeats after each quiet stretch,
  `.dragging` / hidden-tab guards, skips IFRAME_GAME). Old copies in `_quarantine/*_v7_2026-12-15.py`.
