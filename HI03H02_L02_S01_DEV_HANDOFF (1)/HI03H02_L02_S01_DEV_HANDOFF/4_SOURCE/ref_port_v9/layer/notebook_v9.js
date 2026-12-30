/* ============================================================== [v9-nb] pages 4-15 (D1 ... G9): the notebook page, one-by-one pop, page turn
   On every board scene (.cb-scene.pz) of a body.v9-pastel page: puts the CSS notebook page (with its spiral on the
   left) behind the pieces, then pops the board's pieces in one by one and the answers one by one, each answer with
   sfx_pop («पुक-पुक»); waits while a phase transition screen covers the stage. When a board page leads straight to
   the next board page, a copy of the old page turns over from right to left on the spiral (the user: «फ्लिप हो जाए
   राइट टू लेफ्ट»), and the new page's pieces pop in under it. 4th round: a purple hard cover under the page, and
   the sheet turns only up to edge-on at the spine, so nothing is cut at the stage's left edge. The look lives in notebook_v9.css. Load after
   boards_bg_v9.js (it sets body.v9-pastel). */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-nb]", e && e.message); }catch(_){} } };
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
  const on = ()=> document.body.classList.contains("v9-pastel") && !document.body.classList.contains("lk");
  const PAGE_H = 548, RING_GAP = 44, RING_PAD = 34;   /* = .nb-page height in notebook_v9.css */
  const TURN_MS = 1150, POP_AFTER_TURN = 620;
  let turning = false;

  function place(sc){
    const page = document.createElement("div");
    page.className = "nb-page"; page.setAttribute("aria-hidden", "true");
    let html = "";
    for(let y = RING_PAD; y <= PAGE_H - RING_PAD; y += RING_GAP)
      html += '<span class="nb-hole" style="top:' + y + 'px"></span><span class="nb-ring" style="top:' + y + 'px"></span>';
    page.innerHTML = html;
    sc.insertBefore(page, sc.firstChild);
    /* the hard cover under the page (3D look, 4th round) */
    const cover = document.createElement("div");
    cover.className = "nb-cover"; cover.setAttribute("aria-hidden", "true");
    sc.insertBefore(cover, page);
  }

  function pop(sc, delay){
    const pieces = [...sc.querySelectorAll(".cb-cars .pz-piece")];
    const opts = [...sc.querySelectorAll(".cb-opts .cb-opt")];
    const all = pieces.concat(opts);
    if(reduce() || !all.length) return;
    all.forEach(el => el.classList.add("nb-wait"));
    let started = false, waitT = null;
    const gating = ()=> document.body.classList.contains("gating") ||
      !!document.querySelector("#stage.gating, #phaseGate.show");
    const start = ()=>{
      if(started) return; started = true; clearTimeout(waitT); mo.disconnect();
      if(!sc.isConnected){ all.forEach(el => el.classList.remove("nb-wait")); return; }
      const step = pieces.length > 4 ? 90 : 130;
      let t = 100 + (delay || 0);
      const go = (el, d, sound)=>{
        el.style.setProperty("--nbd", d + "ms");
        el.classList.remove("nb-wait"); el.classList.add("nb-pop");
        if(sound) setTimeout(()=>{ if(sc.isConnected && typeof playSfx === "function") playSfx("sfx_pop"); }, d + 60);
        setTimeout(()=>{ el.classList.remove("nb-pop"); el.style.removeProperty("--nbd"); }, d + 620);
      };
      pieces.forEach(el => { go(el, t, false); t += step; });
      t += 220;
      opts.forEach(el => { go(el, t, true); t += 260; });
    };
    const mo = new MutationObserver(()=>{ if(!gating()) start(); });
    if(gating()){
      mo.observe(document.body, { attributes:true, attributeFilter:["class"] });
      const st = document.getElementById("stage"); if(st) mo.observe(st, { attributes:true, attributeFilter:["class"] });
      const pg = document.getElementById("phaseGate"); if(pg) mo.observe(pg, { attributes:true, attributeFilter:["class"] });
      waitT = setTimeout(start, 9000);   /* never leave the pieces hidden */
    } else start();
  }

  /* a sentence board, two lines (the user 2026-12-27: «पहली वाली लाइन भी रहे और उसके नीचे एक और लाइन आए … ताकि बच्चे
     को ऐसा ना लगे कि ऊपर वाली लाइन गलत है»): line 1 is a still copy of the sentence with its word (.nb-line1); line 2
     is the engine's own sentence, whose slot is shown empty ("?") until a word is put in it (the right word stays
     there; a wrong one is undone by dragfx_v9.js). Nothing in the engine changes: its slot, drops and voice are line 2's. */
  function twoLines(sc){
    const cap = sc.querySelector(".cb-board .cb-cap"), s = cap && cap.querySelector(".cb-sent");
    if(!s || cap.querySelector(".nb-line1")) return;
    const l1 = s.cloneNode(true);
    l1.classList.add("nb-line1"); l1.setAttribute("aria-hidden", "true");
    l1.querySelectorAll("[id]").forEach(e => e.removeAttribute("id"));
    l1.querySelectorAll(".cb-slot").forEach(x => { x.classList.remove("is-same", "is-diff", "is-hover", "is-nudge", "is-reading", "cb-pop"); x.classList.add("nb-orig"); });
    cap.insertBefore(l1, s);
    s.classList.add("nb-line2"); cap.classList.add("nb-two");
  }

  function dress(sc){
    if(!sc || sc.__nb || !on()) return;
    sc.__nb = true;
    if(sc.classList.contains("cb-swap")) guard(()=> twoLines(sc));
    guard(()=> place(sc));
    guard(()=> pop(sc, turning ? POP_AFTER_TURN : 0));
  }
  const scan = ()=> document.querySelectorAll(".cb-scene.pz:not(.nb-ghost)").forEach(sc => dress(sc));

  /* the page turn: copy the old page just before the engine clears it, lay the copy over the new page, turn it */
  function ghostOf(old){
    const g = old.cloneNode(true);
    g.__nb = true;
    g.classList.add("nb-ghost"); g.classList.remove("cb-departing");
    g.setAttribute("aria-hidden", "true");
    g.querySelectorAll("[id]").forEach(e => e.removeAttribute("id"));
    g.querySelectorAll(".nb-wait, .nb-pop, .is-reading, .is-nudge").forEach(e => e.classList.remove("nb-wait", "nb-pop", "is-reading", "is-nudge"));
    g.querySelectorAll(".rv-hand, .cb-ghost, .rp-fly").forEach(e => e.remove());
    return g;
  }
  function turn(g){
    const sc = document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)");
    if(!sc || !sc.parentNode || !on()) return;
    const wrap = document.createElement("div");
    wrap.className = "nb-turn"; wrap.setAttribute("aria-hidden", "true");
    const flip = document.createElement("div"); flip.className = "nb-flip";
    const cast = document.createElement("div"); cast.className = "nb-cast";
    flip.appendChild(g); wrap.appendChild(cast); wrap.appendChild(flip);
    sc.parentNode.appendChild(wrap);
    setTimeout(()=> wrap.remove(), TURN_MS + 80);
  }

  guard(function(){
    if(typeof window.mountSlide === "function" && !window.mountSlide.__v9nb){
      const _mount = window.mountSlide;
      window.mountSlide = function(){
        let g = null;
        guard(()=>{
          document.querySelectorAll(".nb-turn").forEach(w => w.remove());
          const old = document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)");
          if(on() && !reduce() && old && old.querySelector(".nb-page")) g = ghostOf(old);
        });
        window.__v9turnPending = !!g;                    /* the voice waits for the turn (sme3_v9.js, play) */
        let r;
        try{ r = _mount.apply(this, arguments); } finally { window.__v9turnPending = false; }
        /* only when the new page is a board page too */
        const next = document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)");
        turning = !!(g && on() && next);
        guard(scan);
        window.__v9turnEnd = turning ? performance.now() + TURN_MS : 0;
        if(turning) guard(()=> turn(g));
        turning = false;
        return r;
      };
      window.mountSlide.__v9nb = true;
    }
    /* a scene drawn again inside the same page is dressed too */
    const st = document.getElementById("stage");
    if(st) new MutationObserver(()=> guard(scan)).observe(st, { childList:true, subtree:true });
    guard(scan);
  });
})();
