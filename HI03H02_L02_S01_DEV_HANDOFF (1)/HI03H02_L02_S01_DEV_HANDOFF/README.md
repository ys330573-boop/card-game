# HI03H02_L02_S01 · समान अर्थ वाले शब्द
## Developer handover v8 · 2026-12-16

**Skill (G3 catalogue):** चित्र/वाक्य की सहायता से समान अर्थ वाले शब्द पहचानता है।

**Scope.** Grade 3 Hindi · LO HI03H02_L02 शब्द सेतु.
- 17 screens: landing, 15 lesson screens, **the game «जोड़ी मिलाइए»**, and the celebration.
- Engine `2026.08.04b-r4-unified` with this lesson's own `engine_local`.
- **The look follows the user's sample screen:**
  - a light garden background;
  - a wooden board hung by ropes;
  - jigsaw pieces in the order [picture] → [word] → [«?» slot];
  - answer pieces hang on gold rings, and the child drags them up into the slot.

**Status.** This is a build, not a change request. Everything below is implemented in `3_BUILD/`. `1_SPEC/IMPLEMENTATION_STATUS.md` covers it version by version, newest first. This v8 package replaces the v7 package of 2026-12-14, which was withdrawn.

**The user's rulings in this build:**
1. **Teaching stays** as built (tap-reveal speech bubbles).
2. **The term «पर्यायवाची» is not used anywhere**, neither on screen nor in the VO.
3. **Puzzle look** on every guided screen. The word piece is fixed; the child drags the matching piece into the «?» slot.
4. **No word and no picture appears twice** anywhere: teaching, demo, guided pages and game. This was checked by an audit.
5. **The hint logic of the master file** (binduaurchandrabindu.vercel.app) is used on every lesson screen, but not inside the card game. See "Hint ladder" below.
6. **Game:**
   - Levels: how-to 4 cards (shown by a ghost hand) → 4 cards → 6 cards → 8 cards.
   - Only familiar Grade-3 (NCERT-level) words.
   - Every card shows a picture plus the word, at 74 px.
   - A found pair turns green, then fades and stays disabled.
   - There is no heading in the game.

---

## Read in this order

| # | File | What it is |
|---|---|---|
| 1 | **`1_SPEC/IMPLEMENTATION_STATUS.md`** | v8 changes and checks, then the history back to v1 |
| 2 | **`2_BUILT_REVIEW_DECK/HI03H02_L02_S01_Built_Review_v8.pptx`** | 23 pages and 3 gates. Each slide's speaker notes describe that page |
| 3 | **`3_BUILD/HI03H02_L02_S01.html`** | Play it. The game is slide index 15 |
| 4 | `1_SPEC/game/_v8_game_screens.jpg` | The game's levels at a glance |

## The flow

Landing → «चलिए, शुरू करें!» → **T1 · T2 · T4** (tutorial: watch and tap only) → «चलिए, साथ में करें!» → **D1 · G1 · G2 · G7 · G6 · G3 · G8 · T3 · T5 · G5 · G4 · G9** (guided) → «अब आपकी बारी!» → **the game** → celebration.

| idx | id | Module | What (✓ = right answer; others are the wrong options) |
|---|---|---|---|
| 0 | T1 | SETU_MEET (tap-reveal) | सूरज → सूर्य, then the rule «जिन शब्दों का मतलब एक जैसा होता है, उन्हें समान अर्थ वाले शब्द कहते हैं।» |
| 1 | T2 | SETU_MEET | घर → मकान |
| 2 | T4 | SETU_MEET | पानी → जल + नीर |
| 3 | D1 | PLANK_PICK `mode:"demo"` | A ghost hand drags अग्नि ✓ to आग (लकड़ी, कुर्सी). Zero input |
| 4 | G1 | PLANK_PICK | पेड़ → वृक्ष ✓ (पत्ता, टोपी) |
| 5 | G2 | PLANK_PICK | दोस्त → मित्र ✓ (खेल, बस) |
| 6 | G7 | PLANK_PICK | जंगल → वन ✓ (हाथी, घड़ी) |
| 7 | G6 | PAIR_BRIDGE (2 slots) | आँख ← नेत्र + नयन; चश्मा stays out |
| 8 | G3 | PAIR_BRIDGE (3 rows) | चाँद–चंद्रमा · हवा–पवन · बादल–मेघ |
| 9 | G8 | PAIR_BRIDGE (3 rows) | फूल–पुष्प · किताब–पुस्तक · रास्ता–मार्ग |
| 10 | T3 | SWAP demo | «बगीचा बहुत [सुंदर] है।» → खूबसूरत |
| 11 | T5 | SWAP | «[आसमान] में पतंग उड़ रही है।» → आकाश (तारे, चम्मच) |
| 12–14 | G5 · G4 · G9 | SWAP | खुश → प्रसन्न · डर → भय · गुस्सा → क्रोध |
| 15 | GM | IFRAME_GAME | `game_jodi.html` «जोड़ी मिलाइए» |
| 16 | CEL | CELEBRATION | «वाह!» + line + स्विफ्टी |

## Hint ladder (the master file's logic, v8)

| Step | What happens |
|---|---|
| Hint 1 (1st wrong) | The piece shakes and goes back; «फिर से सोचिए…» (`hint1`) |
| Hint 2 (2nd wrong) | A **read-through**: each option still in play says its own word, left to right, and only the word being said pops (grows 1.13×, then settles; no colour change). Then the page's clue line (`hint2`, e.g. «इस शब्द की शुरुआत वृ से होती है।») |
| Hint 3 (3rd wrong) | The wrong options **grey out and lock**; the right piece and its slot glow; the hand shows the move; `hint3` (one-answer pages) or the item's `vo_rev_*` clip (multi-row pages). The answer is never placed for the child |
| After Hint 3 | The speaker chip **and** each idle reminder say the Hint-3 line again, with the hand back on the answer |
| Finish after Hint 3 | **No praise.** The piece snaps in and आगे unlocks |
| Idle | The question is said again after **every 13 s of quiet** (`idle_vo_replay_ms`), and again after each new action. It never fires while a card is held, while the tab is hidden, or over the card game |

**Code.**
- `engine_local/cable_modules.js` has `pzWalk()` and `afterRung3()`.
- `puzzle_styles.css` has `.pz-say` and the grey, locked `.is-frozen` state.
- `inject_train.py` puts the master file's `armIdleVo` into this lesson's template (marker `[v8 master idle]`).
- `patch_moti.py` turns off makeHints' own second idle line (`idle_hint_ms: 0`).
- Settings are in `card.json` → `scaffold_rules`.

**Tested live.** G1, G3 and G5 were each driven with 3 wrong answers, then the right one:
- **Hint 2:** the pops happened in screen order.
- **Hint 3:** wrong options were greyed and locked, and the hand showed the move.
- **After Hint 3:** the chip and the idle reminder repeated the Hint-3 line.
- **Finish:** no praise after the right answer.

On G2 the idle question came at 13 s and again at 26 s. 0 JS errors.

## The game (`3_BUILD/game_jodi.html`, slide 15) — its own logic, unchanged by v8 except the levels

- **How it runs.** It is a standalone memory game inside the lesson (iframe, `?embed=1`).
  - It posts `{type:"swiftpal-game", event:"ready"|"pair"|"stage_done"|"complete"}` to the parent.
  - On `complete`, the lesson opens the celebration.
- **Levels.**

  | Level | Cards | Pairs |
  |---|---|---|
  | How to play (ghost hand, zero input) | 4 | माँ–माता, धरती–पृथ्वी |
  | Level 1 | 4 | पहाड़–पर्वत, खाना–भोजन. After a miss, the partner card glows |
  | पड़ाव 1 | 6 | सुबह–सवेरा, समुद्र–सागर, बच्चा–बालक |
  | पड़ाव 2 | 8 | चिड़िया–पक्षी, गाँव–ग्राम, कपड़ा–वस्त्र, दरवाज़ा–द्वार |
- **Cards.**
  - Each card shows one picture per meaning (both words of a pair show the same picture), with the word below at 74 px.
  - Card sizes: 280×420 with 4 cards, 350×320 with 6, and 300×322 with 8 (4×2).
- **Match.**
  - The pair turns green with ✓ while «शाबाश! … का मतलब एक ही है।» plays.
  - Then the cards fade and stay disabled.
- **No heading.** Every line is still spoken.
- **Audio.** The game builds `vo_w_<slug>` clip names at runtime. That is why `_verify_assets.py` warns that they are "referenced by nothing"; the warning is expected.

## Developer items

1. **There is no button to stop the voice-over.**
   - The engine has `setMuted(true|false)`, which stops the current clip and silences later ones, but nothing calls it.
   - Suggestion:
     1. Wire the app's sound toggle to `setMuted`.
     2. Forward it to the game, which has its own `stopVO()`. A small `postMessage({type:"swiftpal-mute", on})` listener in `game_jodi.html` is enough.
2. **The title-screen design is still pending from the user.** The landing screen may change.
3. **Fallback-voice clips to ear-check:**
   - vo_w_gaanv (new)
   - vo_w_agni · vo_w_kursi · vo_w_pahaad · vo_w_saagar · vo_w_bachcha · vo_w_chidiya
4. **D1.** «धुआँ» could not be recorded, so the third piece is «लकड़ी». The fire picture shows logs.

## What is in the folder

```
1_SPEC/               IMPLEMENTATION_STATUS.md, _review_overview.txt, game/_v8_game_screens.jpg
2_BUILT_REVIEW_DECK/  HI03H02_L02_S01_Built_Review_v8.pptx
3_BUILD/              HI03H02_L02_S01.html + game_jodi.html + card.json + assets/ (runnable; 40 images, 196 clips)
4_SOURCE/             scripts/ (build_skill_HI03H02_L02_S01.py, shabd_setu_lib.py, bhasha_moti_lib.py),
                      engine_local/ (cable_modules.js, puzzle_styles.css, simple_styles.css, cable_styles.css,
                      setu_*, rope_*, train_*, tapfill_snippet.js, patch_moti.py, inject_train.py, CHANGES.md, _pristine/),
                      art/ (ART_BRIEF.md + prompt specs), _verify_assets.py, _vo_script.json
5_SCREENSHOTS/        23 pages (18–22 = game levels) + _gates/
```

## Running it

```bash
cd 3_BUILD
python -m http.server 8000
```

- Open `http://127.0.0.1:8000/HI03H02_L02_S01.html` over http, not as a file, because the game iframe needs http.
- Add `?slide=15` to jump to the game (slide indices start at 0).

**Rebuild.** Work inside the factory, in `FLN_Content_Factory/G3/HI03H02_L02_S01`, and run these in order with `PYTHONUTF8=1`:
1. `engine_local/patch_moti.py`.
2. `engine_local/inject_train.py`.
3. `scripts/build_skill_HI03H02_L02_S01.py`.

Never hand-edit the lesson HTML. Never edit the shared `factories/*/engine/*`.

## State of the build

| | |
|---|---|
| Voice-over | 190 lesson clips + game clips (196 files) · `_verify_assets.py` **0 FAIL**, 1 expected WARN (above) |
| Images | 40, all generated illustration: no text, nothing pink in cut-outs |
| Build guards | All pass. Flow: tutorial 3 / guided 12 / practice 1 / independent 1. Register: आप. No target word twice |
| Cold load of THIS package (fresh Chrome profile, served from `3_BUILD/`) | All 17 slides mount. Every asset resolves (only favicon 404). 0 JS errors |
| Driven in the browser (this package) | The whole game inside the lesson: ready → 5 pairs → stage_done → 4 pairs → stage_done → complete → celebration (128 s) |
