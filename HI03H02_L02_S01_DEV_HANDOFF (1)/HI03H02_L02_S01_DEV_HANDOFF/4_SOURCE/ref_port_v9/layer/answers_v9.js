/* ============================================================== [v9-ans] pages 4-15 (D1 ... G9): one baseline for the answers, and the solved board (2026-12-27)
   1. For every board scene's answer cards: one font size for the row (the smallest, if the engine shrank a long word),
      and one baseline: the letters' top line sits at the same height in every card, with the core of the letters
      («क» from its top line to its baseline) in the middle of the card's face. Measured on the rendered cards; written
      as --ans-ty on each word (answers_v9.css applies it over the engine's own per-word shift).
   2. When every row of the board is done (.is-done on each .cb-car, as the engine marks a right answer), the scene gets
      .ans-solved (the answers fade away) and the board (.cb-cars) glides down to the middle of the notebook page and
      grows a little: at most 1.12x, never wider than the page inside its spiral, never over the → button.
   Nothing in the engine changes: its taps, drops, voice and timing are untouched. The look lives in answers_v9.css. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-ans]", e && e.message); }catch(_){} } };
  const on = ()=> !document.body.classList.contains("lk");
  const ZOOM_MAX = 1.12;
  const ctx = (()=>{ try{ return document.createElement("canvas").getContext("2d"); }catch(e){ return null; } })();

  /* ---- 1. the answers' words */
  function coreAscent(span, px){
    const cs = getComputedStyle(span);
    if(!ctx) return px * 0.5;
    ctx.font = cs.fontWeight + " " + px + "px " + cs.fontFamily;
    const m = ctx.measureText("क");
    return isFinite(m.actualBoundingBoxAscent) && m.actualBoundingBoxAscent > 0 ? m.actualBoundingBoxAscent : px * 0.5;
  }
  function align(sc){
    if(!sc || !sc.isConnected || !on()) return;
    const cards = [...sc.querySelectorAll(".cb-opts .cb-opt")];
    const words = cards.map(c => c.querySelector(".cb-ow"));
    if(!cards.length || words.some(w => !w)) return;
    if(cards.some(c => c.classList.contains("dragging") || c.classList.contains("is-dragging") || c.classList.contains("nb-pop"))){ later(sc, 400); return; }
    /* one size for the row */
    const sizes = words.map(w => parseFloat(getComputedStyle(w).fontSize) || 0);
    const px = Math.min.apply(null, sizes);
    if(!(px > 0)) return;
    words.forEach((w, i) => { if(Math.abs(sizes[i] - px) > 0.5) w.style.fontSize = px + "px"; });
    const half = coreAscent(words[0], px) / 2;
    cards.forEach((c, i) => {
      const w = words[i], cr = c.getBoundingClientRect();
      if(!c.offsetHeight || cr.height < 4) return;
      const z = cr.height / c.offsetHeight;                     /* stage scale x the card's own pop / nudge scale */
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline;";
      w.appendChild(probe);
      const base = probe.getBoundingClientRect().top;
      w.removeChild(probe);
      const t = getComputedStyle(w).transform;
      const now = (t && t !== "none") ? (new DOMMatrixReadOnly(t)).m42 : 0;
      const at = (base - cr.top) / z - now;                     /* the baseline's place in the card with no shift */
      const face = c.offsetHeight - 7;                          /* the card's face: above its 7 px inner bottom band */
      const ty = Math.round((face / 2 + half - at) * 10) / 10;
      const old = parseFloat(w.style.getPropertyValue("--ans-ty"));
      if(!(Math.abs(old - ty) < 0.5)) w.style.setProperty("--ans-ty", ty + "px");
      w.classList.add("ans-base");
    });
  }
  function later(sc, ms){
    clearTimeout(sc.__ansT);
    sc.__ansT = setTimeout(()=> guard(()=> align(sc)), ms);
  }

  /* ---- 2. the solved board */
  function solved(sc){
    const rows = [...sc.querySelectorAll(".cb-cars .cb-car")];
    return rows.length > 0 && rows.every(r => r.classList.contains("is-done"));
  }
  function grow(sc){
    if(sc.__ansDone || !sc.isConnected || !on()) return;
    sc.__ansDone = true;
    sc.classList.add("ans-solved");
    const cars = sc.querySelector(".cb-cars"), page = sc.querySelector(".nb-page") || sc;
    if(!cars) return;
    const kids = [...cars.querySelectorAll(":scope > .cb-car, :scope > .cb-board")].filter(e => e.offsetWidth);
    if(!kids.length) return;
    const u = kids.map(e => e.getBoundingClientRect()).reduce((a, r) => ({ l:Math.min(a.l, r.left), t:Math.min(a.t, r.top),
      r:Math.max(a.r, r.right), b:Math.max(a.b, r.bottom) }), { l:1e9, t:1e9, r:-1e9, b:-1e9 });
    const pr = page.getBoundingClientRect(), cr = cars.getBoundingClientRect();
    const z = page.offsetWidth ? pr.width / page.offsetWidth : 1;
    /* the room on the page: inside the spiral and the page's edges, and above the → button if it shows */
    let L = pr.left + 46 * z, R = pr.right - 26 * z, T = pr.top + 22 * z, B = pr.bottom - 26 * z;
    const nav = document.getElementById("navBtn");
    if(nav && getComputedStyle(nav).visibility !== "hidden" && getComputedStyle(nav).display !== "none"){
      const nr = nav.getBoundingClientRect();
      if(nr.height && nr.top < B && nr.right > L && nr.left < R) B = Math.min(B, nr.top - 12 * z);
    }
    /* a feedback line under the board (T3's «मतलब वही रहे …») travels with it, just below it */
    const fb = sc.querySelector(".cb-fb");
    const fr = (fb && fb.textContent.trim() && fb.offsetHeight) ? fb.getBoundingClientRect() : null;
    const gap = fr ? 18 * z : 0, fh = fr ? fr.height : 0;
    const uw = u.r - u.l, uh = u.b - u.t;
    let s = Math.min(ZOOM_MAX, (R - L) / uw, (B - T - gap - fh) / uh);
    if(!(s >= 1)) s = 1;
    const ucx = (u.l + u.r) / 2, ucy = (u.t + u.b) / 2;
    const top = (T + B) / 2 - (uh * s + gap + fh) / 2;          /* the group (board + its line) in the middle */
    let dx = ((L + R) / 2 - ucx) / z, dy = (top + uh * s / 2 - ucy) / z;
    if(dy < 0) dy = 0;                                          /* it only ever comes down */
    if(fr){
      const fy = (ucy + dy * z + uh * s / 2 + gap - fr.top) / z;
      fb.style.setProperty("--ans-fy", Math.max(0, fy).toFixed(1) + "px");
      fb.classList.add("ans-move");
    }
    cars.style.setProperty("--ans-ox", ((ucx - cr.left) / z) + "px");
    cars.style.setProperty("--ans-oy", ((ucy - cr.top) / z) + "px");
    cars.style.setProperty("--ans-dx", dx.toFixed(1) + "px");
    cars.style.setProperty("--ans-dy", dy.toFixed(1) + "px");
    cars.style.setProperty("--ans-s", s.toFixed(3));
    void cars.offsetWidth;
    cars.classList.add("ans-zoom");
  }

  /* ---- each board scene, once */
  function dress(sc){
    if(!sc || sc.__ans || sc.classList.contains("nb-ghost")) return;
    sc.__ans = true;
    [0, 350, 1200, 2600].forEach(ms => setTimeout(()=> guard(()=> align(sc)), ms));
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=> later(sc, 50));
    const mo = new MutationObserver((muts)=> guard(()=>{
      if(!sc.isConnected){ mo.disconnect(); return; }
      if(!sc.__ansDone && solved(sc)) setTimeout(()=> guard(()=> grow(sc)), 260);
      /* the engine re-fits a word (its size or shift) after a resize or a re-read: line them up again */
      if(!sc.__ansDone && muts.some(m => m.attributeName === "style" && m.target.classList && m.target.classList.contains("cb-ow"))) later(sc, 120);
    }));
    mo.observe(sc, { subtree:true, attributes:true, attributeFilter:["class", "style"] });
  }
  const scan = ()=> document.querySelectorAll(".cb-scene.pz:not(.nb-ghost)").forEach(dress);

  guard(function(){
    const st = document.getElementById("stage");
    if(st) new MutationObserver(()=> guard(scan)).observe(st, { childList:true, subtree:true });
    let rz = null;
    window.addEventListener("resize", ()=>{ clearTimeout(rz); rz = setTimeout(()=> guard(()=>
      document.querySelectorAll(".cb-scene.pz:not(.nb-ghost)").forEach(sc => later(sc, 0))), 250); });
    guard(scan);
  });
})();
