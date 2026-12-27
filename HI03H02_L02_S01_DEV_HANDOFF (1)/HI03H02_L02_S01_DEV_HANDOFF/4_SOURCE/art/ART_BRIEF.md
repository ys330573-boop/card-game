# Art brief — HI03H02_L02_S01 · समान अर्थ वाले शब्द (v8, 2026-12-16)

**40 images in use**, all checked on contact sheets. Every picture is a generated illustration:
- no text in any picture;
- nothing pink in the cut-outs;
- each picture shows the word itself, not something that only goes with it. For example, «हवा» is a pinwheel in the wind, not a kite.

## Prompts

| File | What it made | Tool |
|---|---|---|
| `_art/_art_manifest.json`, `_art/_v2_objects*.json` | lesson cut-outs | `gen_objects.py` (magenta key) |
| `_art/_scene_spec.json`, `_art/_redo1.json`, `_art/_v2_wide*.json` | lesson scenes | `gen_art.py --no-key` |
| `_art/_v5_bg_spec.json` | the garden background `bg_puzzle_bagicha.jpg` (center-cropped to 16:9) | `gen_art.py --no-key` |
| `_art/_v6_game_spec.json` | game-card pictures (v6) | `gen_art.py` (keyed) |
| `_art/_v8_game_spec.json` | obj_gaanv, obj_kapda, obj_darwaza (the 8-card level) | `gen_art.py` (keyed) |

`obj_aag` and `obj_parvat` come from the rail-look trial (`G3/_quarantine/theme_trials_2026-12-14/`).

The wooden board, ropes, jigsaw pieces and hooks are drawn in CSS/SVG (`engine_local/puzzle_styles.css`, `pzDraw()` in `cable_modules.js`), not generated, so they stay crisp and can animate.

## Where each picture is used

| Where | Pictures |
|---|---|
| every lesson screen + game | **bg_puzzle_bagicha.jpg**: light garden (sky, clouds, grass, bushes, daisies) |
| T1 · T2 · T4 (teaching) | obj_suraj · obj_ghar · obj_paani |
| D1 (watch-first demo) | obj_aag |
| G1 · G2 · G7 | obj_ped · obj_dost · scn_jangal |
| G6 | obj_aankh |
| G3 | obj_chaand · obj_hawa · obj_baadal |
| G8 | obj_phool (a sunflower, never pink) · obj_kitab · scn_rasta |
| T3 · T5 (sentence screens) | scn_bagicha · scn_patang_aasman |
| G5 · G4 · G9 | scn_sonu_khush · scn_chooha_dar · scn_sher_gussa |
| game «जोड़ी मिलाइए» (one picture per MEANING; both words of a pair show it) | obj_maa (माँ/माता) · obj_dharti (धरती/पृथ्वी) · obj_parvat (पहाड़/पर्वत) · obj_khaana (खाना/भोजन) · obj_subah (सुबह/सवेरा) · obj_samudra (समुद्र/सागर) · obj_bachcha (बच्चा/बालक) · obj_chidiya (चिड़िया/पक्षी) · obj_gaanv (गाँव/ग्राम) · obj_kapda (कपड़ा/वस्त्र) · obj_darwaza (दरवाज़ा/द्वार) |

## Fixes on first look
- scn_chooha_dar showed «FLOUR» on the sack, so it was regenerated with a plain sack.
- The garden background came back square (1024²), so it was center-cropped to 16:9.

Older art is in `_quarantine/`.
