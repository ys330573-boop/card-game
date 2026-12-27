# -*- coding: utf-8 -*-
"""[v9-port] this lesson's own engine patches (called by port_v9.py). h.patch(old, new) is asserted (exactly once)."""


def apply(h, card):
    # [v9-play] the cover: this lesson's landing turned #sgBtn into a flat ▶ glyph (lr-play). The reference's Play is the
    # round gold button (img), which the shell swaps between its waiting and ready art - so the img stays.
    h.patch("""    const t = document.getElementById("sgTitle"); if(t) t.classList.add("lr-title");
    const b = document.getElementById("sgBtn");
    if(b && !b.dataset.play){
      b.dataset.play = "1";
      b.classList.add("lr-play");
      b.setAttribute("aria-label", "पाठ शुरू करें");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10.2-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.9 3.9 8 4.4 8 5.2z"/></svg>';
    }
    const end = document.getElementById("endScreen");
    if(end && !end.querySelector(".ce-deco")){""",
            """    const t = document.getElementById("sgTitle"); if(t) t.classList.add("lr-title");
    const b = document.getElementById("sgBtn");
    if(b && !b.dataset.play){
      b.dataset.play = "1";
      b.setAttribute("aria-label", "पाठ शुरू करें");   /* [v9-play] the reference's round gold Play (img) stays */
    }
    const end = document.getElementById("endScreen");
    if(end && !end.querySelector(".ce-deco")){""", why="v9-play")
