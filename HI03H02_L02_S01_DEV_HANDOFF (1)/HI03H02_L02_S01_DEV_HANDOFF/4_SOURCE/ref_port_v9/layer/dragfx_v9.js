/* ============================================================== [v9-df] pages 4-15 (D1 ... G9): drag & drop feel
   1. The demo's small drawn hand (.cb-ghost svg) becomes the user's hand, assets/UI/nudge_hand_new.svg (the engine
      still finds it by .cb-ghost and removes it when the card lands).
   2. A right card that the slot takes is hidden at once (the engine's flying copy, dressed as the card, carries it
      into the slot), so no second card glides back.
   3. A WRONG answer (2nd round, the user: «केवल ऑप्शन वहाँ पे विगल करने लगे, ना कि वहाँ पे जाके लगे»): the card only
      wiggles in its place. The engine still counts the attempt (its hint ladder and voice are unchanged), but what
      it shows for a wrong answer is put back at once: the flying copy is hidden, the slot stays empty / keeps its
      word, the picture is not muddled, the board does not shake, and the card is not hidden.
   4. When a board is complete (every row done), the confetti cannon fires; the engine's completeSlide() already waits
      for the confetti to land before the next page, so the page turn (notebook_v9.js) comes after the confetti.
   Engine code is not touched: input is read from window listeners around the engine's own document listeners
   (capture = before it, bubble = after it), and its wrong-answer marks are undone by a MutationObserver (which runs
   before the browser paints, so they never show). The look lives in dragfx_v9.css. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ return fn(); }catch(e){ try{ console.warn("[v9-df]", e && e.message); }catch(_){} } };
  const on = ()=> document.body.classList.contains("v9-pastel") && !document.body.classList.contains("lk");
  const HAND = "assets/UI/nudge_hand_new.svg";
  guard(()=>{ const i = new Image(); i.src = HAND; });
  const liveScene = ()=> document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)");

  /* ---- 1. the demo hand */
  function swapGhosts(){
    document.querySelectorAll(".cb-scene.pz:not(.nb-ghost) svg.cb-ghost").forEach(g => {
      const img = document.createElement("img");
      img.className = "cb-ghost df-hand"; img.src = HAND; img.alt = ""; img.setAttribute("aria-hidden", "true");
      g.replaceWith(img);
    });
  }

  const wig = (t)=>{ if(!t || !t.isConnected) return;
    t.classList.remove("df-wig"); void t.offsetWidth; t.classList.add("df-wig");
    setTimeout(()=> t.classList.remove("df-wig"), 650); };

  /* ---- 3. a wrong answer: is this card wrong? (one-row boards and sentence boards; the pair boards never fly a
     wrong card, they only refuse the drop) */
  function wrongOpt(t){
    const sc = t.closest(".cb-scene.pz");
    if(!sc || !(sc.classList.contains("cb-pick") || sc.classList.contains("cb-swap"))) return false;
    const s = (typeof CARD !== "undefined" && typeof state !== "undefined") ? CARD.slides[state.idx] : null;
    const opts = s && s.data && s.data.options;
    if(!opts) return false;
    const i = [...sc.querySelectorAll(".cb-opts .cb-opt")].indexOf(t);
    return i >= 0 && !!opts[i] && !opts[i].ok;
  }
  const busy = ()=> (typeof isPlaying !== "undefined" && isPlaying) ||
    (typeof state !== "undefined" && (state.locked || state.revealing || state.demoRunning));

  let wrong = null;   /* { t, sc, until, word } while the engine plays out a wrong answer */
  function armWrong(t, delay){
    const sc = t.closest(".cb-scene.pz");
    const sw = sc.querySelector(".cb-sent:not(.nb-line1) .cb-slot-w");   /* line 2 (notebook_v9.js): the engine's own */
    wrong = { t, sc, until: Date.now() + 2600, word: sw ? sw.innerHTML : null };
    t.classList.add("df-nowig");                       /* the engine's own late shake would be a 2nd wiggle */
    setTimeout(()=>{ t.classList.remove("df-nowig", "df-stay"); }, 2600);
    if(delay) setTimeout(()=> wig(t), delay); else wig(t);
  }
  /* no pop on the slot now, and none replayed later (a pop class left on would play again once df-calm goes) */
  function calm(el){
    el.classList.remove("cb-pop"); el.classList.add("df-calm");
    setTimeout(()=>{ if(!el.classList.contains("is-good") && !el.classList.contains("is-same")) el.classList.remove("cb-pop");
      el.classList.remove("df-calm"); }, 2600);
  }
  function undoWrong(muts){
    if(!wrong || Date.now() > wrong.until){ wrong = null; return; }
    const w = wrong;
    muts.forEach(m => {
      if(m.type === "childList") m.addedNodes.forEach(n => { if(n.nodeType === 1 && n.classList.contains("rp-fly")) n.classList.add("df-hide"); });
      if(m.type !== "attributes") return;
      const el = m.target, c = el.classList;
      if(c.contains("pz-slot") && c.contains("is-bad")){            /* one-row board: the seat stays empty */
        const cw = el.querySelector(".cb-w"); if(cw) cw.textContent = "";
        c.remove("is-bad"); c.add("is-empty"); calm(el);
      }
      if(c.contains("cb-slot") && c.contains("is-diff")){           /* sentence board: the sentence keeps its word */
        const sw = el.querySelector(".cb-slot-w"); if(sw && w.word != null) sw.innerHTML = w.word;
        c.remove("is-diff"); calm(el);
      }
      if(c.contains("is-muddled")) c.remove("is-muddled");
      if(el === w.t && c.contains("cb-out")) c.add("df-stay");     /* the card stays where it is */
    });
  }

  /* ---- 2 + 3. drops and taps */
  let drop = null;
  function beforeUp(e){
    drop = null;
    if(!on()) return;
    const t = document.querySelector(".cb-scene.pz:not(.nb-ghost) .cb-opt.dragging");
    if(!t) return;
    const sc = t.closest(".cb-scene.pz");
    const zone = sc.querySelector(".dd-zone.hover");
    drop = { t, sc, zone, flies: sc.querySelectorAll(".rp-fly").length };
    if(zone && !busy() && wrongOpt(t)) armWrong(t, 380);            /* springs home first, then wiggles */
  }
  function afterUp(){
    const d = drop; drop = null;
    if(!d || !d.sc.isConnected) return;
    if(wrong && wrong.t === d.t) return;
    const flies = d.sc.querySelectorAll(".rp-fly");
    if(flies.length > d.flies){
      const f = flies[flies.length - 1];
      f.classList.add("df-card");
      f.style.width = d.t.offsetWidth + "px"; f.style.height = d.t.offsetHeight + "px";
      hold(d.t);
    } else if(d.zone){
      setTimeout(()=> wig(d.t), 430);                                /* refused (pair boards): springs home, wiggles */
    }
  }
  /* a tap on a wrong card (a drag let go outside the board also ends in a click on the card) */
  function beforeClick(e){
    if(!on()) return;
    const t = e.target && e.target.closest && e.target.closest(".cb-scene.pz:not(.nb-ghost) .cb-opt");
    if(!t || busy() || (wrong && wrong.t === t && Date.now() < wrong.until)) return;
    if(wrongOpt(t)) armWrong(t, 0);
  }
  /* the right card is hidden while its copy flies; it stays out (cb-out) */
  function hold(t){
    t.classList.add("df-held");
    setTimeout(()=> t.classList.remove("df-held"), 3000);
  }

  /* ---- 4. the board is complete: confetti */
  function checkDone(){
    const sc = liveScene();
    if(!sc || sc.__dfConf || !on()) return;
    const rows = sc.querySelectorAll(".cb-cars .cb-car");
    if(!rows.length || ![...rows].every(r => r.classList.contains("is-done"))) return;
    sc.__dfConf = true;
    setTimeout(()=>{ if(sc.isConnected && typeof confettiCannon === "function") confettiCannon(); }, 250);
  }

  window.addEventListener("mouseup", (e)=> guard(()=> beforeUp(e)), true);
  window.addEventListener("touchend", (e)=> guard(()=> beforeUp(e)), true);
  window.addEventListener("mouseup", ()=> guard(afterUp), false);
  window.addEventListener("touchend", ()=> guard(afterUp), false);
  window.addEventListener("click", (e)=> guard(()=> beforeClick(e)), true);

  guard(function(){
    const st = document.getElementById("stage");
    if(!st) return;
    new MutationObserver((muts)=> guard(()=>{
      if(!on()) return;
      swapGhosts();
      undoWrong(muts);
      checkDone();
    })).observe(st, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  });
})();
