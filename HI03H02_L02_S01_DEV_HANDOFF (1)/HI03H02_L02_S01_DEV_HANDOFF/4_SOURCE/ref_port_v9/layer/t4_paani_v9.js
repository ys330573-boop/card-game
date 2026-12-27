/* ============================================================== [v9-paani] T4 «पानी, जल, नीर»: the user's water glass with a face (2026-12-26)
   Wraps SlideModules.SETU_MEET.mount: on T4 only, the picture becomes the user's glass with a kawaii face, arms and legs;
   the three bubbles go LEFT / RIGHT / ABOVE (the third bubble's rv-r rv-down becomes rv-top), and the glass looks and
   points at each word as it pops out (data-look = l / r / u, "hand" while the nudge hand shows). The module's own taps,
   audio and timing are untouched. The look lives in t4_paani_v9.css. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-paani]", e && e.message); }catch(_){} } };
  const SRC = "assets/Images/obj_paani_glass.webp";
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };

  /* all in the picture's own pixel box (716 x 890): the water between the surface and the base */
  const EY = 520, XL = 264, XR = 454;
  const eye = (cx)=> '<g class="glass-eye"><ellipse cx="' + cx + '" cy="' + EY + '" rx="46" ry="50" fill="#2A0C0C"/>' +
    '<circle cx="' + (cx + 13) + '" cy="' + (EY - 15) + '" r="16" fill="#fff"/>' +
    '<circle cx="' + (cx - 15) + '" cy="' + (EY + 19) + '" r="7" fill="#fff" opacity=".9"/></g>' +
    '<path class="glass-asleep" d="M' + (cx - 38) + ' ' + EY + ' Q' + cx + ' ' + (EY + 30) + ' ' + (cx + 38) + ' ' + EY + '"/>';
  const FACE = '<svg class="glass-face" viewBox="0 0 716 890" aria-hidden="true"><g class="glass-look">' +
      '<ellipse class="glass-blush" cx="' + (XL - 52) + '" cy="' + (EY + 72) + '" rx="46" ry="27"/>' +
      '<ellipse class="glass-blush" cx="' + (XR + 52) + '" cy="' + (EY + 72) + '" rx="46" ry="27"/>' +
      '<g class="glass-eyes">' + eye(XL) + eye(XR) + '</g>' +
      '<g class="glass-mouth"><path d="M319 572 Q339 564 359 576 Q379 564 399 572 Q397 620 359 624 Q321 620 319 572 Z" fill="#3A0D12"/>' +
        '<path d="M335 607 Q347 597 359 605 Q371 597 383 607 Q372 621 359 621 Q346 621 335 607 Z" fill="#FF9AAE"/></g>' +
    '</g></svg>';
  const arm = (x, s)=> '<g transform="translate(' + x + ' 585)"><g class="glass-arm glass-arm-' + (s < 0 ? "l" : "r") + '">' +
      '<path class="glass-limb" d="M0 0 Q' + (70 * s) + ' 30 ' + (80 * s) + ' 140"/>' +
      '<circle class="glass-hand" cx="' + (80 * s) + '" cy="152" r="26"/></g></g>';
  const LIMBS = '<svg class="glass-limbs" viewBox="0 0 716 890" aria-hidden="true">' +
      arm(86, -1) + arm(630, 1) +
      '<path class="glass-limb" d="M300 850 L292 935"/><ellipse class="glass-foot" cx="276" cy="945" rx="30" ry="17"/>' +
      '<path class="glass-limb" d="M416 850 L424 935"/><ellipse class="glass-foot" cx="440" cy="945" rx="30" ry="17"/>' +
    '</svg>';

  function dress(wrap){
    if(!wrap || wrap.classList.contains("glass-t4")) return;
    const pic = wrap.querySelector(".rv-pic"); if(!pic) return;
    const bubs = [...wrap.querySelectorAll(".rv-bub")];
    wrap.classList.add("glass-t4");
    /* three words: left, right, then ABOVE (the module put 2 and 3 on the right, up and down) */
    if(bubs.length === 3){
      bubs[1].classList.remove("rv-up");
      bubs[2].classList.remove("rv-r", "rv-down"); bubs[2].classList.add("rv-top");
    }
    const body = document.createElement("div");
    body.className = "glass-body";
    body.innerHTML = '<span class="glass-shadow"></span><div class="glass-head"><div class="glass-bob">' + LIMBS +
      '<img class="glass-img" alt="पानी" draggable="false" src="' + SRC + '">' + FACE + "</div></div>";
    const old = pic.querySelector(".rv-img, .rv-emoji");
    if(old) old.replaceWith(body); else pic.prepend(body);

    if(reduce()) wrap.classList.add("glass-awake");
    else setTimeout(()=> wrap.classList.add("glass-awake"), 750);

    let blinkT = null;
    const look = ()=>{
      let dir = "";
      if(!wrap.classList.contains("is-good")){
        const on = bubs.filter(b => b.classList.contains("rv-on"));
        const last = on[on.length - 1];
        if(pic.querySelector(".rv-hand")) dir = "hand";
        else if(last) dir = last.classList.contains("rv-l") ? "l" : (last.classList.contains("rv-top") ? "u" : "r");
      }
      if((wrap.dataset.look || "") === dir) return;
      wrap.dataset.look = dir;
      if(!reduce() && wrap.classList.contains("glass-awake")){
        wrap.classList.remove("glass-blink"); void wrap.offsetWidth; wrap.classList.add("glass-blink");
        clearTimeout(blinkT); blinkT = setTimeout(()=> wrap.classList.remove("glass-blink"), 300);
      }
    };
    const mo = new MutationObserver(()=>{ if(!wrap.isConnected){ mo.disconnect(); return; } look(); });
    bubs.forEach(b => mo.observe(b, { attributes:true, attributeFilter:["class"] }));
    mo.observe(wrap, { attributes:true, attributeFilter:["class"] });
    mo.observe(pic, { childList:true });
    look();
  }

  guard(function(){
    if(typeof SlideModules === "undefined" || !SlideModules.SETU_MEET || SlideModules.SETU_MEET.__paani) return;
    const M = SlideModules.SETU_MEET, _mount = M.mount;
    M.mount = function(host, slide){
      const r = _mount.apply(this, arguments);
      if(slide && slide.id === "T4") guard(()=> dress(host && host.querySelector(".rv-stage")));
      return r;
    };
    M.__paani = true;
    const s = (typeof CARD !== "undefined" && typeof state !== "undefined") ? CARD.slides[state.idx] : null;
    if(s && s.id === "T4") dress(document.querySelector(".rv-stage"));
  });
})();
