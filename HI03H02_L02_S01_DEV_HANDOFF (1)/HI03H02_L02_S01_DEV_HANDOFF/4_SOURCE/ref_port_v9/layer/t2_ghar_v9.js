/* ============================================================== [v9-ghar] T2 «घर और मकान»: the user's cottage with eyes (2026-12-26)
   Wraps SlideModules.SETU_MEET.mount: on T2 only, the picture becomes the user's cottage with drawn eyes, and the eyes
   follow the word bubbles (data-look = l / r, "hand" while the nudge hand shows). The module's own taps, audio and timing
   are untouched. The look lives in t2_ghar_v9.css. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-ghar]", e && e.message); }catch(_){} } };
  const SRC = "assets/Images/obj_ghar_cottage.webp";
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };

  /* the face, in the picture's own pixel box (1024 x 992): the wall between the gable ornament and the door */
  const EY = 466, RX = 60, RY = 73;
  const eye = (cx, k)=>
    '<g class="ghar-eye">' +
      '<ellipse cx="' + cx + '" cy="' + (EY + 7) + '" rx="' + (RX + 11) + '" ry="' + (RY + 11) + '" fill="#E9BE86" opacity=".42"/>' +
      '<g class="ghar-ball">' +
        '<ellipse cx="' + cx + '" cy="' + EY + '" rx="' + RX + '" ry="' + RY + '" fill="url(#gharW)"/>' +
        '<g clip-path="url(#gharC' + k + ')">' +
          '<g class="ghar-iris">' +
            '<circle cx="' + cx + '" cy="' + (EY + 8) + '" r="41" fill="url(#gharI)"/>' +
            '<circle cx="' + cx + '" cy="' + (EY + 8) + '" r="23" fill="#170C05"/>' +
            '<circle cx="' + (cx - 14) + '" cy="' + (EY - 8) + '" r="14" fill="#fff"/>' +
            '<circle cx="' + (cx + 16) + '" cy="' + (EY + 23) + '" r="6" fill="#fff" opacity=".9"/>' +
          '</g>' +
          '<ellipse cx="' + cx + '" cy="' + (EY - RY * 0.72) + '" rx="' + RX + '" ry="' + (RY * 0.42) + '" fill="#8A5A2B" opacity=".13"/>' +
          '<g class="ghar-lid"><rect x="' + (cx - RX - 8) + '" y="' + (EY - 222) + '" width="' + (RX * 2 + 16) + '" height="' + (222 + RY + 8) + '" fill="url(#gharL)"/>' +
            '<path d="M' + (cx - RX) + ' ' + (EY + RY - 4) + ' Q' + cx + ' ' + (EY + RY + 6) + ' ' + (cx + RX) + ' ' + (EY + RY - 4) + '" fill="none" stroke="#7A4523" stroke-width="6"/></g>' +
        '</g>' +
        '<ellipse cx="' + cx + '" cy="' + EY + '" rx="' + RX + '" ry="' + RY + '" fill="none" stroke="#6E3E1E" stroke-width="7"/>' +
      '</g>' +
      '<path class="ghar-lidline" d="M' + (cx - 48) + ' ' + (EY + 6) + ' Q' + cx + ' ' + (EY + 44) + ' ' + (cx + 48) + ' ' + (EY + 6) + '"/>' +
      '<path class="ghar-brow" d="M' + (cx - 38) + ' ' + (EY - 104) + ' Q' + cx + ' ' + (EY - 128) + ' ' + (cx + 38) + ' ' + (EY - 104) + '"/>' +
    '</g>';
  const XL = 381, XR = 643;
  const FACE = '<svg class="ghar-face" viewBox="0 0 1024 992" aria-hidden="true"><defs>' +
      '<radialGradient id="gharW" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#FBFAF7"/><stop offset="1" stop-color="#E7E3DC"/></radialGradient>' +
      '<radialGradient id="gharI" cx="50%" cy="62%" r="58%"><stop offset="0" stop-color="#B2793F"/><stop offset=".55" stop-color="#7A4A22"/><stop offset="1" stop-color="#3C200C"/></radialGradient>' +
      '<linearGradient id="gharL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE6C6"/><stop offset="1" stop-color="#F0CD9A"/></linearGradient>' +
      '<clipPath id="gharC0"><ellipse cx="' + XL + '" cy="' + EY + '" rx="' + RX + '" ry="' + RY + '"/></clipPath>' +
      '<clipPath id="gharC1"><ellipse cx="' + XR + '" cy="' + EY + '" rx="' + RX + '" ry="' + RY + '"/></clipPath>' +
    '</defs>' +
    '<ellipse class="ghar-cheek" cx="' + (XL - 46) + '" cy="' + (EY + 104) + '" rx="40" ry="20"/>' +
    '<ellipse class="ghar-cheek" cx="' + (XR + 46) + '" cy="' + (EY + 104) + '" rx="40" ry="20"/>' +
    '<g class="ghar-eyes">' + eye(XL, 0) + eye(XR, 1) + '</g>' +
    '<path class="ghar-smile" d="M474 584 Q512 616 550 584"/>' +
    '<g class="ghar-grin"><path d="M456 576 Q512 660 568 576 Q512 594 456 576 Z" fill="#9B3A1A"/>' +
      '<path d="M488 620 Q512 606 536 620 Q512 636 488 620 Z" fill="#FF7F6B"/></g>' +
    '</svg>';

  function dress(wrap){
    if(!wrap || wrap.classList.contains("ghar-t2")) return;
    const pic = wrap.querySelector(".rv-pic"); if(!pic) return;
    wrap.classList.add("ghar-t2");
    const body = document.createElement("div");
    body.className = "ghar-body";
    body.innerHTML = '<span class="ghar-shadow"></span><div class="ghar-head"><img class="ghar-img" alt="घर" draggable="false" src="' + SRC + '">' + FACE + "</div>";
    const old = pic.querySelector(".rv-img, .rv-emoji");
    if(old) old.replaceWith(body); else pic.prepend(body);

    /* wakes up once the house has popped in */
    if(reduce()) wrap.classList.add("ghar-awake");
    else setTimeout(()=> wrap.classList.add("ghar-awake"), 750);

    /* the eyes follow the newest word bubble (or the nudge hand); ahead again once the page is done */
    const bubs = [...wrap.querySelectorAll(".rv-bub")];
    let blinkT = null;
    const look = ()=>{
      let dir = "";
      if(!wrap.classList.contains("is-good")){
        const on = bubs.filter(b => b.classList.contains("rv-on"));
        const last = on[on.length - 1];
        if(pic.querySelector(".rv-hand")) dir = "hand";
        else if(last) dir = last.classList.contains("rv-l") ? "l" : "r";
      }
      if((wrap.dataset.look || "") === dir) return;
      wrap.dataset.look = dir;
      if(!reduce() && wrap.classList.contains("ghar-awake")){
        wrap.classList.remove("ghar-blink"); void wrap.offsetWidth; wrap.classList.add("ghar-blink");
        clearTimeout(blinkT); blinkT = setTimeout(()=> wrap.classList.remove("ghar-blink"), 300);
      }
    };
    const mo = new MutationObserver(()=>{ if(!wrap.isConnected){ mo.disconnect(); return; } look(); });
    bubs.forEach(b => mo.observe(b, { attributes:true, attributeFilter:["class"] }));
    mo.observe(wrap, { attributes:true, attributeFilter:["class"] });
    mo.observe(pic, { childList:true });
    look();
  }

  guard(function(){
    if(typeof SlideModules === "undefined" || !SlideModules.SETU_MEET || SlideModules.SETU_MEET.__ghar) return;
    const M = SlideModules.SETU_MEET, _mount = M.mount;
    M.mount = function(host, slide){
      const r = _mount.apply(this, arguments);
      if(slide && slide.id === "T2") guard(()=> dress(host && host.querySelector(".rv-stage")));
      return r;
    };
    M.__ghar = true;
    /* a page opened straight on T2 may already be drawn */
    const s = (typeof CARD !== "undefined" && typeof state !== "undefined") ? CARD.slides[state.idx] : null;
    if(s && s.id === "T2") dress(document.querySelector(".rv-stage"));
  });
})();
