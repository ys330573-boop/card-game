/* ============================================================== [v9-ref] the reference's QA behaviour, for this lesson
   From the user's file 1 (github.com/ys330573-boop/SWFITY-RUN, _build/ref_s01/ref_layer.js, ported there from file 2 =
   github.com/Prashantkumar12345678/Bindu-aur-Chandrabindu): the sky hole over the cover card, the Play pop, the grey →
   while a line plays, the question line fitted to its band. Runs after the engine and the FLN kit. Every part is
   wrapped so a throw here can never take the lesson down. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ fn(); }catch(e){ try{ console.warn("[v9-ref]", e && e.message); }catch(_){} } };

  /* ---- [r28] the hole in the sky sits on the cover card, measured (ref _fitSkyHole) ---- */
  function fitSkyHole(){
    const card = document.querySelector(".sg-card"), sky = document.querySelector(".sg-sky");
    if(!card || !sky) return;
    const r = card.getBoundingClientRect();
    if(!r.width || !r.height) return;
    const bleed = 12;
    sky.style.setProperty("--sg-hole-w", (r.width  + bleed * 2) + "px");
    sky.style.setProperty("--sg-hole-h", (r.height + bleed * 2) + "px");
    sky.style.setProperty("--sg-hole-x", (r.left - bleed) + "px");
    sky.style.setProperty("--sg-hole-y", (r.top  - bleed) + "px");
  }
  window._fitSkyHole = fitSkyHole;
  window.addEventListener("resize", ()=> guard(fitSkyHole));
  if(window.visualViewport) window.visualViewport.addEventListener("resize", ()=> guard(fitSkyHole));
  window.addEventListener("load", ()=> guard(fitSkyHole));
  [0, 300, 900, 2000, 4000].forEach(ms => setTimeout(()=> guard(fitSkyHole), ms));

  /* ---- [r98/r103] the cover's Play button appears once the greeting is over, with a pop sound ---- */
  guard(function playButtonAppears(){
    const hook = ()=>{
      const b = document.getElementById("sgBtn"); if(!b) return false;
      let held = false, ob = null;
      const chk = ()=>{
        const waiting = b.disabled || b.classList.contains("sg-waiting");
        if(waiting){ held = true; return; }
        if(!held) return;
        if(ob){ ob.disconnect(); ob = null; }
        if(!b.classList.contains("lt-play-shown")){ b.classList.add("lt-play-shown");
          if(typeof playSfx === "function" && document.body.classList.contains("is-start")) playSfx("sfx_pop"); }
      };
      ob = new MutationObserver(chk);
      ob.observe(b, { attributes:true, attributeFilter:["class", "disabled"] });
      chk();
      return true;
    };
    if(!hook()) document.addEventListener("DOMContentLoaded", hook);
  });

  /* ---- while a voice line plays (and 1.2 s after) body.hi03-vo is on; → is marked .hi03-seen once shown in colour ---- */
  guard(function(){
    let lastOn = 0;
    setInterval(()=>{
      const now = performance.now(), on = (typeof isPlaying !== "undefined" && isPlaying);
      if(on) lastOn = now;
      const busy = on || (lastOn && now - lastOn < 1200);
      if(document.body && document.body.classList.contains("hi03-vo") !== !!busy) document.body.classList.toggle("hi03-vo", !!busy);
      const nb = document.getElementById("navBtn");
      if(nb){ if(!nb.classList.contains("active")) nb.classList.remove("hi03-seen");
              else if(!busy) nb.classList.add("hi03-seen"); }
    }, 60);
  });

  /* ---- the question line at 36 px: a line too long for the band steps down until it fits (never below 26) ---- */
  function fitBand(){
    const t = document.getElementById("promptText"); if(!t) return;
    t.style.fontSize = "";
    const box = t.parentElement; if(!box || !t.textContent) return;
    let fs = parseFloat(getComputedStyle(t).fontSize) || 36;
    const room = ()=> box.clientWidth - (t.offsetLeft - box.offsetLeft) - 24;
    let n = 0;
    while(t.scrollWidth > room() && fs > 26 && n++ < 20){ fs -= 1; t.style.fontSize = fs + "px"; }
  }

  guard(function(){
    if(typeof window.mountSlide === "function" && !window.mountSlide.__v9){
      const _mount = window.mountSlide;
      window.mountSlide = function(idx){
        const r = _mount.apply(this, arguments);
        guard(fitBand); setTimeout(()=> guard(fitBand), 60); setTimeout(()=> guard(fitBand), 600);
        return r;
      };
      window.mountSlide.__v9 = true;
    }
    if(typeof state !== "undefined" && !document.body.classList.contains("is-start")) guard(fitBand);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=> guard(fitBand));
    window.addEventListener("resize", ()=> guard(fitBand));
  });
})();
