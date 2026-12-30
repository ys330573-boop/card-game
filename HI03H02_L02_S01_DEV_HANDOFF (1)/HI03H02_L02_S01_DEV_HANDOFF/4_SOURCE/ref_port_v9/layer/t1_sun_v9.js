/* ============================================================== [v9-sun] T1 «सूरज और सूर्य»: the sun with a face
   [v9-sun2] 2026-12-30: the SME's new sun («Cool Sun with Friendly Cartoon Eyes», art_src/make_sun_t1.py cuts it into a base
   with its irises painted over + the two irises + the two eye openings as masks), animated as the old one: it rises, it
   opens its eyes and blinks (no clouds since [v9-no-cloud]), its eyes (and head) follow the word bubbles (data-look = l / r), and it hops
   when both words are said. (Was the user's faceless sun obj_suraj_face.webp with a drawn SVG face, 2026-12-26.)
   Wraps SlideModules.SETU_MEET.mount: on the sun page only (id T1; since [v9-t2-first] the 2nd teaching page). The
   module's own taps, audio and timing are untouched. The look lives in t1_sun_v9.css. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-sun]", e && e.message); }catch(_){} } };
  const IMG = "assets/Images/obj_sun_t1";
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
  guard(()=>{ [IMG + ".webp", IMG + "_irisL.webp", IMG + "_irisR.webp", IMG + "_eyeL.png", IMG + "_eyeR.png"].forEach(u => { const i = new Image(); i.src = u; }); });
  /* an eye: its opening (a mask, t1_sun_v9.css), the iris that moves inside it, the lid that closes over it */
  const EYE = (k)=> '<div class="sun-eye2 ' + k + '"><img class="sun-iris" alt="" draggable="false" src="' + IMG + '_iris' + k.toUpperCase() + '.webp"><i class="sun-lid"></i></div>';
  /* (the clouds' SVG was here; removed with them, [v9-no-cloud]) */

  function dress(wrap){
    if(!wrap || wrap.classList.contains("sun-t1")) return;
    const pic = wrap.querySelector(".rv-pic"); if(!pic) return;
    wrap.classList.add("sun-t1");
    const body = document.createElement("div");
    body.className = "sun-body";
    body.innerHTML = '<span class="sun-glow"></span><div class="sun-head"><img class="sun-img" alt="सूरज" draggable="false" src="' + IMG + '.webp">' + EYE("l") + EYE("r") + "</div>";
    const old = pic.querySelector(".rv-img, .rv-emoji");
    if(old) old.replaceWith(body); else pic.prepend(body);

    /* the intro: the sun rises with its eyes shut, then opens them ([v9-no-cloud] the user 2026-12-30 «remove the cloude in
       t1»: the two clouds that passed over it are gone; the eyes open once it has risen, 1.4 s, instead of after them) */
    if(reduce()) wrap.classList.add("sun-awake");
    else setTimeout(()=> wrap.classList.add("sun-awake"), 1400);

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
    /* [v9-sun-shine] the user 2026-12-30: once the page is done and all its voice is over, the sun's rays (the ring outside
       its face) start turning, and a few soft light beams come out and turn round it too. The rays are a second copy of the
       picture under it, turning; the picture on top is then cut to its face (t1_sun_v9.css). "All its voice is over": the
       → is lit, or no voice for 1.2 s after the page is done. */
    const head = body.querySelector(".sun-head"), img = body.querySelector(".sun-img");
    if(head && img){
      const rays = document.createElement("img");
      rays.className = "sun-rays"; rays.alt = ""; rays.draggable = false; rays.src = img.src; rays.setAttribute("aria-hidden", "true");
      head.insertBefore(rays, img);
      const beams = document.createElement("span"); beams.className = "sun-beams"; beams.setAttribute("aria-hidden", "true");
      body.insertBefore(beams, body.firstChild);
      let quiet = 0;
      const iv = setInterval(()=>{
        if(!wrap.isConnected){ clearInterval(iv); return; }
        if(!wrap.classList.contains("is-good")){ quiet = 0; return; }
        const nav = document.getElementById("navBtn");
        const speaking = typeof isPlaying !== "undefined" && isPlaying;
        quiet = speaking ? 0 : quiet + 200;
        if((nav && nav.classList.contains("active")) || quiet >= 1200){ wrap.classList.add("sun-shine"); clearInterval(iv); }
      }, 200);
    }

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
