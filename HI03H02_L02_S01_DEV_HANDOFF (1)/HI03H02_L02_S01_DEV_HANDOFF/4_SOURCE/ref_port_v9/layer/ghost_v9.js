/* ============================================================== [v9-ghost] the drag shown as a GHOST (pages 4-15, D1 ... G9)
   The user 2026-12-30: «जो ड्रैग एंड ड्रॉप की एनिमेशन है उसको और ज़्यादा बेटर करो, मतलब एनिमेशन गोस्ट एनिमेशन से दिखाओ … हैंड
   नज और ऑप्शन दोनों एक साथ जाए गोस्ट एनिमेशन से».
   A ghost = a see-through copy of the card with the hand pressed on it. It lifts off the card, travels with the hand to the
   place the card belongs, settles in, and fades. The real card stays where it is (so the child sees which card to take and
   where it goes), and nothing is answered by the ghost.
   1. The engine's demos (D1, T3: the hand used to carry the REAL card): the real card now stays home, a little faded, while
      its ghost and the hand travel; when the engine fills the slot (its own timing, unchanged) the ghost melts into it and
      the card leaves the row as before.
   2. Hint 3 (G1 G2 G7 G3 G8 G6 G5 T5 G4 G9): the engine puts its hand on the right card (#nudgeHand) and rings the slot.
      While that hand is up, the hand and the card's ghost travel together from the card to the slot, again and again
      (the engine's still hand is hidden meanwhile). It stops the moment the engine takes its hand away (the child
      picks a card, the page changes), and while the child holds a card.
   3. V9GH.fly(card, target): one ghost run, used by the G3 drag demo (sme3_v9.js).
   Engine code is untouched: the demo is read from the classes the engine puts on the card (is-ghost, is-dragging), the hint
   from #nudgeHand.show + the .is-nudge marks. The look lives in ghost_v9.css. Reduced motion: no ghosts, as before. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ return fn(); }catch(e){ try{ console.warn("[v9-ghost]", e && e.message); }catch(_){} } };
  const on = ()=> document.body.classList.contains("v9-pastel") && !document.body.classList.contains("lk");
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
  const HAND = "assets/UI/nudge_hand_new.svg";
  const scene = ()=> document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)");
  const gScale = ()=> parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  const zoomOf = (sc)=> (sc.getBoundingClientRect().width / sc.offsetWidth) || 1;
  const DROP = /^(is-|nb-|df-|gh-|v9-|dragging$|cb-out$|cb-shake$|cb-pop$|pz-say$)/;

  /* the ghost of a card, over the card, in the board's own coordinates */
  function makeGhost(sc, card){
    const z = zoomOf(sc), sr = sc.getBoundingClientRect(), a = card.getBoundingClientRect();
    const g = card.cloneNode(true);
    g.removeAttribute("id"); g.removeAttribute("style"); g.setAttribute("aria-hidden", "true");
    [...g.classList].forEach(c => { if(DROP.test(c)) g.classList.remove(c); });
    g.querySelectorAll("img.df-hand, .cb-ghost").forEach(n => n.remove());
    g.querySelectorAll(".v9-say").forEach(n => n.classList.remove("v9-say"));
    g.classList.add("gh-copy");
    Object.assign(g.style, { left:((a.left - sr.left) / z) + "px", top:((a.top - sr.top) / z) + "px",
      width:(a.width / z) + "px", height:(a.height / z) + "px" });
    const hand = document.createElement("img");
    hand.className = "gh-hand"; hand.src = HAND; hand.alt = "";
    g.appendChild(hand);
    sc.appendChild(g);
    return { g, hand, z, a };
  }
  /* the move from a card's centre to a target's centre, in board units */
  function delta(z, a, tgt){
    const b = tgt.getBoundingClientRect();
    return { dx:(b.left + b.width / 2 - (a.left + a.width / 2)) / z, dy:(b.top + b.height / 2 - (a.top + a.height / 2)) / z };
  }
  const T = (dx, dy, s, r)=> "translate(" + dx + "px," + dy + "px) rotate(" + (r || 0) + "deg) scale(" + s + ")";

  /* ---- 3. one ghost run: appear on the card, press, lift, travel, settle into the target, fade.
     opts: dur (ms), wait (ms of rest at the end, invisible). Returns { done: Promise, cancel() } */
  function fly(card, tgt, opts){
    const sc = card && card.closest(".cb-scene.pz");
    if(!sc || !tgt || reduce()) return null;
    const o = Object.assign({ dur:2300, wait:0 }, opts || {});
    const { g, hand, z, a } = makeGhost(sc, card), { dx, dy } = delta(z, a, tgt);
    const total = o.dur + o.wait, k = (t)=> Math.min(1, t / total);
    const ga = g.animate([
      { transform:T(0, 0, 1), opacity:0, offset:0 },
      { transform:T(0, 0, 1), opacity:.9, offset:k(220) },
      { transform:T(0, 0, 1.06, -3), opacity:.9, offset:k(520) },
      { transform:T(dx, dy, 1.04, -3), opacity:.9, offset:k(o.dur - 620), easing:"ease-out" },
      { transform:T(dx, dy, .94), opacity:.9, offset:k(o.dur - 380) },
      { transform:T(dx, dy, .94), opacity:0, offset:k(o.dur) },
      { transform:T(dx, dy, .94), opacity:0, offset:1 }
    ], { duration:total, easing:"ease-in-out", fill:"forwards" });
    hand.animate([
      { transform:"translate(26px,44px) rotate(12deg)", opacity:0, offset:0 },
      { transform:"none", opacity:1, offset:k(220) },
      { transform:"translateY(-8px)", offset:k(340) },
      { transform:"translateY(3px) scale(.92)", offset:k(480) },
      { transform:"translateY(3px) scale(.92)", offset:k(o.dur - 380) },
      { transform:"translateY(-12px)", opacity:1, offset:k(o.dur - 150) },
      { transform:"translateY(-12px)", opacity:0, offset:k(o.dur) },
      { transform:"translateY(-12px)", opacity:0, offset:1 }
    ], { duration:total, easing:"ease-in-out", fill:"forwards" });
    tgt.classList.add("gh-target");
    let over = false;
    const end = ()=>{ if(over) return; over = true; g.remove(); tgt.classList.remove("gh-target"); };
    const done = ga.finished.catch(()=>{}).then(end);
    return { done, g, cancel(){ try{ ga.cancel(); }catch(e){} end(); } };
  }

  /* ---- 1. the engine's demo: it adds .is-dragging to the card (with .is-ghost, its demo mark) and slides the card by an
     inline transform; the card is kept home (ghost_v9.css) and a ghost does the travelling instead */
  const demos = new WeakMap();
  function demoStart(card){
    if(demos.has(card) || reduce()) return;
    const sc = card.closest(".cb-scene.pz");
    const m = /translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px\s*\)/.exec(card.style.transform || "");
    if(!sc || !m) return;
    card.classList.add("gh-src");
    const { g, hand, z, a } = makeGhost(sc, card);
    const k = gScale() / z, dx = parseFloat(m[1]) * k, dy = parseFloat(m[2]) * k;
    const ga = g.animate([
      { transform:T(0, 0, 1), opacity:.9, offset:0 },
      { transform:T(0, 0, 1.06, -3), opacity:.9, offset:.15 },
      { transform:T(dx, dy, 1.02, -3), opacity:.9, offset:.85 },
      { transform:T(dx, dy, .96), opacity:.9, offset:1 }
    ], { duration:1350, easing:"ease-in-out", fill:"forwards" });
    hand.animate([{ transform:"translateY(-6px)" }, { transform:"translateY(3px) scale(.92)" }], { duration:250, easing:"ease-out", fill:"forwards" });
    demos.set(card, { g, ga, sc });
  }
  function demoEnd(card){
    const d = demos.get(card);
    if(!d) return;
    demos.delete(card);
    card.classList.remove("gh-src");
    const g = d.g;
    let tr = "";
    try{ tr = getComputedStyle(g).transform; }catch(e){}
    try{ d.ga.cancel(); }catch(e){}
    if(!tr || tr === "none") tr = "translate(0px,0px)";
    g.style.transform = tr;
    g.animate([{ transform:tr, opacity:.9 }, { transform:tr + " scale(.9)", opacity:0 }], { duration:320, easing:"ease-out", fill:"forwards" })
      .finished.catch(()=>{}).then(()=> g.remove());
    setTimeout(()=> g.remove(), 900);
  }

  /* ---- 2. hint 3: the hand and the right card's ghost go to the slot, on a loop, while the engine's hand is up */
  let loop = null;   /* { src, tgt, run, seq, timer } */
  function shownEl(el){
    if(!el || !el.isConnected || !el.getClientRects().length) return false;
    if(el.closest(".nb-ghost, .nb-line1, .gh-copy")) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none";
  }
  function hintPair(){
    const sc = scene(), nh = document.getElementById("nudgeHand");
    if(!sc || !nh || !nh.classList.contains("show")) return null;
    if(typeof state !== "undefined" && state.demoRunning) return null;
    /* [v9-tap-only] a tap-only page (all but G3 G8): no ghost carrying the card; the engine's hand stays on it, tapping */
    if(typeof CARD !== "undefined" && typeof state !== "undefined"){
      const s = CARD.slides[state.idx]; if(s && s.data && s.data.tap_only) return null; }
    if(sc.querySelector(".cb-opt.dragging")) return null;
    const src = sc.querySelector(".cb-opts .cb-opt.is-nudge:not(.cb-out)");
    if(!src || !shownEl(src)) return null;
    const tgt = [...sc.querySelectorAll(".is-nudge")].find(el => !el.closest(".cb-opts") && !el.classList.contains("cb-opt") && shownEl(el));
    return tgt ? { src, tgt } : null;
  }
  function stopLoop(){
    if(!loop) return;
    clearTimeout(loop.timer);
    if(loop.run) loop.run.cancel();
    loop = null;
    document.body.classList.remove("gh-loop");
  }
  function startLoop(p){
    stopLoop();
    loop = { src:p.src, tgt:p.tgt, run:null, timer:0, seq:(typeof state !== "undefined" ? state.mountSeq : 0) };
    document.body.classList.add("gh-loop");
    const L = loop;
    (function pass(){
      if(loop !== L) return;
      L.run = fly(L.src, L.tgt, { dur:2300, wait:550 });
      if(!L.run){ stopLoop(); return; }
      L.run.done.then(()=>{ if(loop === L) L.timer = setTimeout(pass, 0); });
    })();
  }
  function checkHint(){
    if(!on() || reduce()){ stopLoop(); return; }
    const p = hintPair();
    if(!p){ stopLoop(); return; }
    const seq = (typeof state !== "undefined") ? state.mountSeq : 0;
    if(loop && loop.src === p.src && loop.tgt === p.tgt && loop.seq === seq) return;
    startLoop(p);
  }

  window.V9GH = { fly };

  guard(function(){
    const st = document.getElementById("stage");
    if(!st) return;
    new MutationObserver((muts)=> guard(()=>{
      if(!on()) return;
      muts.forEach(m => {
        const el = m.target;
        if(m.type !== "attributes" || !el.classList || !el.classList.contains("cb-opt") || el.classList.contains("gh-copy")) return;
        /* the engine's demo ends by putting the card out (cb-out) and clearing its transform; is-dragging stays on */
        if(demos.has(el)){ if(el.classList.contains("cb-out") || !el.classList.contains("is-dragging")) demoEnd(el); }
        else if(el.classList.contains("is-dragging") && el.classList.contains("is-ghost") && !el.classList.contains("cb-out")) demoStart(el);
      });
    })).observe(st, { subtree:true, attributes:true, attributeFilter:["class"] });
  });
  setInterval(()=> guard(checkHint), 150);
})();
