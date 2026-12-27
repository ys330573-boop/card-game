/* ============================================================== [v9-lesson] this lesson's page behind the 16:9 stage */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-lesson]", e && e.message); }catch(_){} } };
  /* body.v9-tut on the teach screens: the bands outside the stage are white there, the garden elsewhere (lesson_v9.css) */
  function pageFor(){
    const s = (typeof CARD !== "undefined" && typeof state !== "undefined") ? CARD.slides[state.idx] : null;
    const tut = !!(s && s.phase === "tutorial");
    if(document.body.classList.contains("v9-tut") !== tut) document.body.classList.toggle("v9-tut", tut);
  }
  guard(function(){
    if(typeof window.mountSlide === "function" && !window.mountSlide.__v9l){
      const _mount = window.mountSlide;
      window.mountSlide = function(){ const r = _mount.apply(this, arguments); guard(pageFor); return r; };
      window.mountSlide.__v9l = true;
    }
    if(typeof state !== "undefined" && !document.body.classList.contains("is-start")) guard(pageFor);
  });
})();
