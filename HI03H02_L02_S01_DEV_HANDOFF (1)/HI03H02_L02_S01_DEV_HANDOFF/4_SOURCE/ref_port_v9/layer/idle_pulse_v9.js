/* [v9-idle-pulse] the user 2026-12-31: «मेरी जो पूरी फाइल है उसमें भी जो ऑप्शन है वो थोड़े थोड़े पल्सेट होते रहें इनएक्टिविटी पे
   14 सेकंड पर» - on every answer page (PLANK_PICK, SWAP, PAIR_BRIDGE; not the zero-input demos D1 / T3), when the child has
   not touched the screen for 14 s, the options the child can still tap give one soft pulse (1 → 1.05 → 1), one after the
   other; and again every 14 s for as long as the child stays idle. Any touch, key or drag starts the 14 s again.
   - The 14 s are 14 s of quiet: the clock starts when the page's opening voice has played (or 20 s with none), stands
     still while any voice plays (the replayed question, a hint) and goes on after it; it starts again from 0 on a touch, on a new page, while a hint / answer plays out
     (state.locked / revealing / hintActive / demoRunning), while the tab is hidden or the lesson paused, and while dragging.
   - The engine's own idle reminders (the question replayed once, scaffold_rules.idle_vo_replay_ms) are not changed.
   - Only options that can still be tapped pulse (not the used, frozen or placed ones).
   - The pulse animates the CSS `scale` property (Web Animations), so it never fights an option's own transform,
     its glow or its hand; prefers-reduced-motion: no pulse.
   The card game (page 16) has its own 7 s pulse: layer/game_sme3_v9.js. */
(function(){
  const EVERY = 14000, TICK = 200;
  const TYPES = new Set(["PLANK_PICK", "SWAP", "PAIR_BRIDGE"]);
  const OUT = ["is-frozen", "is-frozen-demo", "is-done-other", "is-done", "done", "used", "tile-disabled", "cb-out", "su-out",
               "crossed", "nope", "is-boarded", "is-ghost"];
  const REDUCED = (()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } })();
  let quiet = 0, lastIdx = -1, mountAt = 0, heard = false;
  const touched = ()=>{ quiet = 0; };
  /* on window (capture): it runs before swr_qa_v9.js, which swallows a tap on the page while a voice plays - that tap
     still means the child is there */
  ["pointerdown", "touchstart", "keydown", "wheel"].forEach(ev => window.addEventListener(ev, touched, { capture: true, passive: true }));

  function slide(){ try{ return CARD.slides[state.idx]; }catch(e){ return null; } }
  function live(){
    return [...document.querySelectorAll(".cb-opt")].filter(el => {
      if(OUT.some(k => el.classList.contains(k))) return false;
      const r = el.getBoundingClientRect(); if(r.width < 4 || r.height < 4) return false;
      const cs = getComputedStyle(el);
      if(cs.visibility !== "visible" || cs.pointerEvents === "none" || +cs.opacity < .5) return false;
      if(el.closest(".hint-locked")) return false;
      /* already moving (a flight, a shake, the ghost): leave it */
      return !el.getAnimations().some(a => a.playState === "running" && !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition));
    });
  }
  function pulse(els){
    els.forEach((el, i) => {
      try{ el.animate([{ scale: "1" }, { scale: "1.05", offset: .45 }, { scale: "1" }],
                      { duration: 760, delay: i * 90, easing: "ease-in-out" }); }catch(e){}
    });
  }
  setInterval(()=>{
    if(REDUCED) return;
    const s = slide();
    let idx = -1; try{ idx = state.idx; }catch(e){}
    if(idx !== lastIdx){ lastIdx = idx; quiet = 0; mountAt = Date.now(); heard = false; }
    const busy = !s || !TYPES.has(s.type) || (s.data && s.data.mode === "demo")
      || state.locked || state.revealing || state.hintActive || state.demoRunning
      || document.hidden || window.__lessonPaused || document.querySelector(".dragging")
      || document.body.classList.contains("is-start");
    if(busy){ quiet = 0; return; }
    const talking = typeof isPlaying !== "undefined" && isPlaying;
    if(talking) heard = true;
    /* the page's opening voice first: until it has played (or 20 s with none), nothing counts - a slow first download
       must not pass for an idle child */
    if(!heard && Date.now() - mountAt < 20000){ quiet = 0; return; }
    if(talking) return;                                              /* a voice: the clock stands still */
    if((quiet += TICK) < EVERY) return;
    const els = live();
    quiet = 0;                           /* the next pulse 14 s after this one, unless the child touches first */
    if(els.length) pulse(els);
  }, TICK);
})();
