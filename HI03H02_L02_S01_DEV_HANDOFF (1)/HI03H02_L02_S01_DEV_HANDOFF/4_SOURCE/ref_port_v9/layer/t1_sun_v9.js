/* ============================================================== [v9-sun] T1 «सूरज और सूर्य»: the user's sun with a face (2026-12-26)
   Wraps SlideModules.SETU_MEET.mount: on T1 only, the picture becomes the user's sun with a drawn face, the clouds' intro
   plays, and the sun's eyes follow the word bubbles (data-look = l / r). The module's own taps, audio and timing are untouched.
   The look lives in t1_sun_v9.css. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-sun]", e && e.message); }catch(_){} } };
  const SRC = "assets/Images/obj_suraj_face.webp";
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };

  const eye = (x)=> '<g class="sun-eye"><ellipse cx="' + x + '" cy="46.5" rx="4.2" ry="5.3" fill="#fff"/>' +
    '<g class="sun-pupil"><circle cx="' + x + '" cy="47.2" r="2.75" fill="#3D2200"/><circle cx="' + (x - 0.95) + '" cy="45.9" r=".95" fill="#fff"/></g></g>' +
    '<path class="sun-lash" d="M' + (x - 4) + ' 47 Q' + x + ' 50.2 ' + (x + 4) + ' 47"/>';
  const FACE = '<svg class="sun-face" viewBox="0 0 100 100" aria-hidden="true">' +
    '<ellipse class="sun-cheek" cx="37" cy="55.5" rx="3.6" ry="2.1"/><ellipse class="sun-cheek" cx="63" cy="55.5" rx="3.6" ry="2.1"/>' +
    eye(42.6) + eye(57.4) +
    '<path class="sun-smile" d="M43 56.6 Q50 63.2 57 56.6"/>' +
    '<g class="sun-grin"><path d="M41.8 55.6 Q50 67.5 58.2 55.6 Z"/><path class="sun-tongue" d="M46 61.6 Q50 59.4 54 61.6 Q50 64.6 46 61.6 Z"/></g>' +
    '</svg>';
  const CLOUD = '<svg viewBox="0 0 240 140">' +
    '<path d="M52 124 Q16 124 16 96 Q16 68 46 66 Q48 34 84 30 Q106 8 138 22 Q168 10 184 40 Q220 40 226 74 Q240 86 234 104 Q228 124 202 124 Z" fill="#D6E4F3"/>' +
    '<path d="M52 116 Q16 116 16 88 Q16 60 46 58 Q48 26 84 22 Q106 0 138 14 Q168 2 184 32 Q220 32 226 66 Q240 78 234 96 Q228 116 202 116 Z" fill="#FFFFFF"/>' +
    '<path d="M60 52 Q66 34 88 34" fill="none" stroke="#EAF3FC" stroke-width="7" stroke-linecap="round"/>' +
    '</svg>';

  function dress(wrap){
    if(!wrap || wrap.classList.contains("sun-t1")) return;
    const pic = wrap.querySelector(".rv-pic"); if(!pic) return;
    wrap.classList.add("sun-t1");
    const body = document.createElement("div");
    body.className = "sun-body";
    body.innerHTML = '<span class="sun-glow"></span><div class="sun-head"><img class="sun-img" alt="सूरज" draggable="false" src="' + SRC + '">' + FACE + "</div>";
    const old = pic.querySelector(".rv-img, .rv-emoji");
    if(old) old.replaceWith(body); else pic.prepend(body);

    /* the intro: clouds in and out, then the eyes open */
    if(reduce()) wrap.classList.add("sun-awake");
    else {
      const sky = document.createElement("div");
      sky.className = "sun-sky"; sky.setAttribute("aria-hidden", "true");
      sky.innerHTML = '<div class="sun-cloud sun-cl">' + CLOUD + '</div><div class="sun-cloud sun-cr">' + CLOUD + "</div>";
      wrap.appendChild(sky);
      wrap.classList.add("sun-intro");
      setTimeout(()=> wrap.classList.add("sun-awake"), 2400);
      setTimeout(()=>{ wrap.classList.remove("sun-intro"); sky.remove(); }, 3900);
    }

    /* the eyes follow the newest word bubble; ahead again once the page is done */
    const bubs = [...wrap.querySelectorAll(".rv-bub")];
    const look = ()=>{
      let dir = "";
      if(!wrap.classList.contains("is-good")){
        const on = bubs.filter(b => b.classList.contains("rv-on"));
        const last = on[on.length - 1];
        if(last) dir = last.classList.contains("rv-l") ? "l" : "r";
      }
      if((wrap.dataset.look || "") !== dir) wrap.dataset.look = dir;
    };
    const mo = new MutationObserver(()=>{ if(!wrap.isConnected){ mo.disconnect(); return; } look(); });
    bubs.forEach(b => mo.observe(b, { attributes:true, attributeFilter:["class"] }));
    mo.observe(wrap, { attributes:true, attributeFilter:["class"] });
    look();
  }

  guard(function(){
    if(typeof SlideModules === "undefined" || !SlideModules.SETU_MEET || SlideModules.SETU_MEET.__sun) return;
    const M = SlideModules.SETU_MEET, _mount = M.mount;
    M.mount = function(host, slide){
      const r = _mount.apply(this, arguments);
      if(slide && slide.id === "T1") guard(()=> dress(host && host.querySelector(".rv-stage")));
      return r;
    };
    M.__sun = true;
    /* a page opened straight on T1 may already be drawn */
    const s = (typeof CARD !== "undefined" && typeof state !== "undefined") ? CARD.slides[state.idx] : null;
    if(s && s.id === "T1") dress(document.querySelector(".rv-stage"));
  });
})();
