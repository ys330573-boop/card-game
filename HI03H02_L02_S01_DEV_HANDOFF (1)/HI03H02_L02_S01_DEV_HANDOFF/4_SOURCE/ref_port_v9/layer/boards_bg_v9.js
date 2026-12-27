/* ============================================================== [v9-bg] pages 4-16 (D1 ... G9, GM) get the user's background (boards_bg_v9.css) */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-bg]", e && e.message); }catch(_){} } };
  /* the user's pages 4 to 16 = ?slide=3 ... 15 */
  const IDS = ["D1", "G1", "G2", "G7", "G6", "G3", "G8", "T3", "T5", "G5", "G4", "G9", "GM"];
  function bgFor(idx){
    const i = (typeof idx === "number") ? idx : (typeof state !== "undefined" ? state.idx : -1);
    const s = (typeof CARD !== "undefined") ? CARD.slides[i] : null;
    const on = !!(s && IDS.indexOf(s.id) >= 0) && !document.body.classList.contains("is-start");
    if(document.body.classList.contains("v9-pastel") !== on) document.body.classList.toggle("v9-pastel", on);
  }
  guard(function(){
    if(typeof window.mountSlide === "function" && !window.mountSlide.__v9bg){
      const _mount = window.mountSlide;
      /* set BEFORE the page is drawn too, so the board is laid out (and its words fitted) in the notebook sizes */
      window.mountSlide = function(i){ guard(()=> bgFor(i)); const r = _mount.apply(this, arguments); guard(()=> bgFor()); return r; };
      window.mountSlide.__v9bg = true;
    }
    guard(bgFor);
  });
})();
