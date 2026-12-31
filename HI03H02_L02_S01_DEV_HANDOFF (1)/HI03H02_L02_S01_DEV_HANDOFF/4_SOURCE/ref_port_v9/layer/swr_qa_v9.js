/* ============================================================== [v9-swr] SWFITY-RUN's QA-passed speaker triggers, for this lesson
   The user, 2026-12-29: «SWFITY-RUN रेपो QA पास्ड है - वॉल्यूम आइकन, कवर पेज और बाकी जगह उसी के ट्रिगर यूज़ करो».
   Copied from github.com/ys330573-boop/SWFITY-RUN @cfdef63, _build/ref_s01/ref_layer.js: [s03-wrap-keep] (lines 1-8),
   [s03-spk-repo] (1204-1306) and [s03-spk-sure] (1308-1382), as they are, with three changes marked [v9-swr]: no
   «इस बटन पर टैप कीजिए।» line (that clip is another voice), and nothing on the card game's page (GM). The engine half of these
   fixes ([s03-spk-blue], [s03-vo-sure], [s03-audio-wake], [s03-net-*], [s03-stale-page], [s03-idle-bg]) is swr_qa.py. */
/* [s03-wrap-keep] user 2026-12-23 «live पर VO ग्लिच / पूरा VO बंद; dev tool से आगे-पीछे जाने पर ग्लिच» - found: the parts below that wrap the
   engine's play() and mountSlide() each looked for its OWN mark on the outermost function and, not seeing it, wrapped again;
   no wrapper carried the others' marks, so two or more of them took turns for good (~38 wraps a second on play, ~21 on
   mountSlide). The chain grew without end: ~900 layers after 5 s, ~7,200 after 2 min, and at ~4 min every play() threw
   «Maximum call stack size exceeded» - no voice anywhere; long before that each voice restarted the read-along / cue
   highlights hundreds of times and each page change ran every layer's work. Every wrapper now passes on the marks of the
   function it wraps (as [s03-spk-sure] already did), so each part wraps once and the chain stays a few layers deep. */
window.__s03Inherit = function(w, old){ try{ Object.keys(old).forEach(k => { try{ if(!(k in w)) w[k] = old[k]; }catch(e){} }); }catch(e){} return w; };

/* ==== [s03-spk-repo] user 2026-12-23 «QA bugs: स्पीकर और नेक्स्ट बटन के ट्रिगर Bindu-aur-Chandrabindu रेपो जैसे करो; गेम के मैकेनिक्स कुछ
   नहीं बदलने»: the speaker / Next / Swifty triggers of that repo (HI03H11_L01_S01), nothing else.
   - SPEAKER GREY = DEAF (its BUG_09 / BUG_07 / BUG_16): besides the voice + 0.7 s the engine already greys it for, the speaker
     is grey from the first frame of a page until the page's opening voice is over (something spoken, then 0.7 s of quiet;
     a page that says nothing lets go after 8 s), after the right answer until the next page, and from the आगे tap until the
     next page is up. body.s03-spk-hold (ref_layer.css).
   - A SPEAKER TAP (its BUG_01 / BUG_12): आगे is grey from the tap (body.hi03-vo, above) and the hand on आगे goes away.
     On a teach page whose आगे is already up the speaker says «इस बटन पर टैप कीजिए।» with आगे grey and no hand. Once hint 3
     has put the hand on the answer, the speaker says that last line (hint 3) again, the hand coming back when it ends
     (its BUG_11). Otherwise the page's own replay runs as before.
   - SWIFTY (its BUG_06): the sad (try-again) face stays for the whole wrong-answer moment - the buzz, the hint line, any
     read-out - and turns back to her normal face 0.25 s after it is over (after 3 s if nothing is said). ==== */
(function(){
  "use strict";
  const onGame = ()=>{ try{ const s = CARD.slides[state.idx]; return !!(s && s.type === "IFRAME_GAME"); }catch(e){ return false; } };   /* [v9-swr] the card game's page: untouched */
  const H3 = /(_hint3|^vo_rev_)/;
  let voQuiet = 0;
  let page = null, heard = false, openAt = 0, quietSince = 0, leaving = -1, sadAt = 0, sadHeard = false, h3 = null, h3Idx = -1;
  window.__spkIntro = false;
  const B = ()=> document.body;
  const playing = ()=> (typeof isPlaying !== "undefined" && isPlaying);
  function hold(on){ const b = B(); if(b && b.classList.contains("s03-spk-hold") !== on) b.classList.toggle("s03-spk-hold", on); }
  function hook(){
    if(typeof window.play === "function" && !window.play.__s03spk){
      const op = window.play;
      const w = function(src){
        try{ const id = String(src || "").split("/").pop().split("?")[0].replace(/\.[a-z0-9]+$/i, "");
             if(H3.test(id) && typeof state !== "undefined"){ h3 = src; h3Idx = state.idx; } }catch(e){}
        return op.apply(this, arguments); };
      window.__s03Inherit(w, op); w.__s03spk = true; window.play = w;
    }
    if(typeof window.mountSlide === "function" && !window.mountSlide.__s03spk){
      const om = window.mountSlide;
      const w = function(){ try{ window.__spkIntro = true; hold(true); }catch(e){} return om.apply(this, arguments); };
      window.__s03Inherit(w, om); w.__s03spk = true; window.mountSlide = w;
    }
  }
  hook(); setTimeout(hook, 0); setTimeout(hook, 1500);
  setInterval(()=>{
    try{
      hook();
      if(typeof state === "undefined") return;
      const now = performance.now();
      const seq = playing() || !!state.revealing || !!state.demoRunning;
      const vo = playing();                                         /* [s03-spk-blue] grey = a voice, not a silent demo */
      if(state.slideStart !== page){ page = state.slideStart; heard = false; openAt = now; quietSince = 0; voQuiet = 0; window.__spkIntro = page != null; }
      if(seq){ quietSince = 0; } else if(!quietSince) quietSince = now;
      if(vo){ voQuiet = 0; heard = true; } else if(!voQuiet) voQuiet = now;
      const settled = !vo && now - voQuiet >= 700;
      if(window.__spkIntro && ((heard && settled) || (!heard && now - openAt > 8000))) window.__spkIntro = false;
      hold(!onGame() && !!(window.__spkIntro || state.locked || leaving === state.idx));
      /* Swifty back to normal when the wrong-answer moment is over */
      if(typeof swMood !== "undefined" && swMood === "tryagain"){
        if(!sadAt){ sadAt = now; sadHeard = false; }
        if(seq) sadHeard = true;
        if((sadHeard && !seq && now - quietSince >= 250) || (!sadHeard && now - sadAt > 3000)){
          sadAt = 0; if(typeof setSwMood === "function") setSwMood("point");
        }
      } else sadAt = 0;
    }catch(e){}
  }, 80);
  const stop = e => { e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); };
  document.addEventListener("click", e => {
    try{
      const t = e.target, b = B();
      if(!t || !t.closest || typeof state === "undefined") return;
      if(t.closest("#navBtn")){                                   /* leaving this page: the speaker stays grey till the next one */
        const nb = document.getElementById("navBtn");
        if(nb && nb.classList.contains("active") && !nb.disabled) leaving = state.idx;
        return;
      }
      const chip = t.closest("#audioChip, .audio-chip, .tut-audio");
      if(!chip || chip.closest("#startGate") || onGame()) return;
      if(b.classList.contains("spk-busy") || b.classList.contains("s03-spk-hold") || playing()){ stop(e); return; }
      const sl = (typeof CARD !== "undefined") ? CARD.slides[state.idx] : null, nb = document.getElementById("navBtn");
      window.__hi03ReplayAt = performance.now();
      const nh = document.getElementById("nudgeHand");
      /* [v9-swr] SWFITY-RUN's [s03-tspk-nav] («इस बटन पर टैप कीजिए।» on a finished teach page) is left out: its clip is another
         voice (README: «No idle "tap →" nudge VO»); there the page's own replay runs, as before */
      if(typeof window.__s03TapAgainSay === "function" && window.__s03TapAgainSay.idx === state.idx){
        stop(e); window.__s03TapAgainSay(); return;                 /* [s03-spk-blue] T2 waiting for taps: its line again */
      }
      if(h3 && h3Idx === state.idx && nh && (nh.classList.contains("show") || document.querySelector("#stage .is-nudge")) && !state.locked){   /* [s03-g12-nohand] G1/G2 show the answer with no hand */
        stop(e);                                                    /* the hand stays; [s03-hand-when-live] hides it while it speaks */
        if(typeof play === "function") play(h3, ()=>{});
        return;
      }
      if(typeof stopNudge === "function") stopNudge();              /* the page's own replay; the hand goes */
      /* [s03-spk-dead] user 2026-12-23 «कभी-कभी स्पीकर दबाने पर कुछ नहीं होता»: the engine's replay silently refuses while a page is
         still bringing its options in (state.revealing - G4, G7, G8 right after the question) or runs a silent demo, though the
         speaker is blue there (no voice). Then the speaker says the page's question itself, so a blue speaker always speaks. */
      if(state.revealing || state.demoRunning || (state.ownsAudio && !state.replayAudio)){
        const src = (sl && typeof audioFor === "function") ? (audioFor(sl, "prompt") || audioFor(sl, "instruction")) : null;
        if(src && typeof play === "function"){ stop(e); state.audioReplays = (state.audioReplays || 0) + 1; play(src, ()=>{}); }
        return;
      }
    }catch(err){}
  }, true);
})();

/* ==== [s03-spk-sure] user 2026-12-23 QA «काफ़ी देर पेज पर रहकर, VO चलते समय स्पीकर आइकन 3-4 बार दबाने के बाद उस आइकन से VO आना ही बंद
   हो जाता है, पूरी फ़ाइल में» (video: G4, the speaker blue, taps on it, no voice, the speaker never turns grey - so no clip was even
   started). Not reproduced here (fast taps, long idle, idle repeats, normal autoplay rules: every tap spoke), so two nets that
   hold whatever swallowed it:
   1. A tap on a BLUE speaker (no voice, no grey hold) that has not started a clip within 0.3 s plays the page's line itself:
      on a finished teach page the Next line, after Hint 3 the hint-3 line still on screen, otherwise the page's question.
   2. A stale lock: isPlaying on with no clip behind it (no Web Audio source, no <audio>, no speech) for 4 s is cleared with
      stopAudio(), so the speaker, the answers and Next can never stay dead behind a voice that is not there. ==== */
(function(){
  "use strict";
  let lastPlay = 0, lastSrc = null;
  function hook(){
    const op = window.play;
    if(typeof op !== "function" || op.__s03sure) return;
    const w = function(src){ lastPlay = performance.now(); lastSrc = src || null;
      /* [s03-net-queue] a line that still has to download goes first: the background warm-up waits for it */
      try{ if(src && typeof _voiceBuffers !== "undefined" && !_voiceBuffers.has(src) && typeof _loadVoiceBuffer === "function"){
        window.__s03PlayWait = (window.__s03PlayWait || 0) + 1;
        const back = ()=>{ window.__s03PlayWait = Math.max(0, (window.__s03PlayWait || 1) - 1); };
        _loadVoiceBuffer(src).then(back, back); } }catch(e){}
      return op.apply(this, arguments); };
    Object.keys(op).forEach(k => { try{ w[k] = op[k]; }catch(e){} });     /* keep the other wrappers' marks */
    w.__s03sure = true; window.play = w;
  }
  hook(); setTimeout(hook, 0); setTimeout(hook, 1600);
  const playing = ()=> (typeof isPlaying !== "undefined" && isPlaying);
  const onGame = ()=>{ try{ const s = CARD.slides[state.idx]; return !!(s && s.type === "IFRAME_GAME"); }catch(e){ return false; } };   /* [v9-swr] the card game's page: untouched */
  function lineFor(){
    try{
      const sl = CARD.slides[state.idx], nb = document.getElementById("navBtn");
      if(sl && sl.phase === "tutorial" && nb && nb.classList.contains("active")) return null;   /* [v9-swr] no Next line here: the page's replay */
      if(sl && document.querySelector("#stage .is-nudge") && typeof audioFor === "function"){
        const h = audioFor(sl, "hint3") || null; if(h) return h; }
      return (sl && typeof audioFor === "function") ? (audioFor(sl, "prompt") || audioFor(sl, "instruction")) : null;
    }catch(e){ return null; }
  }
  document.addEventListener("click", e => {
    try{
      hook();
      const t = e.target, b = document.body;
      const chip = t && t.closest && t.closest("#audioChip, .audio-chip, .tut-audio");
      if(!chip || chip.closest("#startGate") || typeof state === "undefined" || onGame()) return;
      if(playing() || b.classList.contains("spk-busy") || b.classList.contains("s03-spk-hold")) return;   /* grey: taps are meant to do nothing */
      const tap = performance.now(), idx = state.idx;
      setTimeout(()=>{
        try{
          if(state.idx !== idx || lastPlay >= tap || playing()) return;
          const src = lineFor(); if(!src) return;
          if(typeof SwiftPAL !== "undefined") SwiftPAL.emit("speaker_rescue", { slide_id: (CARD.slides[idx] || {}).id });
          play(src, ()=>{});
        }catch(err){}
      }, 300);
    }catch(err){}
  }, true);
  let staleSince = 0;
  /* [s03-vo-sure] a stale lock ends the line the normal way (its onEnd runs, so the page goes on); stopAudio() only if that is gone */
  function finish(){ try{ if(!(typeof window.__s03VoFinish === "function" && window.__s03VoFinish()) && typeof stopAudio === "function") stopAudio(); }catch(e){} }
  /* [s03-vo-sure] a tap while the lock has had no clip behind it for 1.5 s (and nothing is downloading) frees it at once */
  document.addEventListener("pointerdown", ()=>{ try{
    if(!staleSince || performance.now() - staleSince < 1500) return;
    if(lastSrc && typeof _voiceLoads !== "undefined" && _voiceLoads.has(lastSrc)) return;
    staleSince = 0; finish(); }catch(e){} }, true);
  setInterval(()=>{
    try{
      hook();
      const none = playing() && !(typeof currentVoiceSource !== "undefined" && currentVoiceSource)
                   && !(typeof currentAudio !== "undefined" && currentAudio)
                   && !(window.speechSynthesis && speechSynthesis.speaking);
      if(!none){ staleSince = 0; return; }
      if(!staleSince){ staleSince = performance.now(); return; }
      /* [s03-net-stall] while this line is still downloading (a slow live network) it gets 12 s, not 4 */
      let cap = 4000; try{ if(lastSrc && typeof _voiceLoads !== "undefined" && _voiceLoads.has(lastSrc)) cap = 12000; }catch(e){}
      if(performance.now() - staleSince > cap){ staleSince = 0; finish(); }
    }catch(e){}
  }, 250);
})();

/* ==== [s03-vo-lock-all] copied from SWFITY-RUN _build/ref_s01/ref_layer.js (user 2026-12-15 «जब भी VO चलता है (idle repeat भी),
   ड्रैग/टैप वाले कार्ड जैसे हैं वैसे ही रहें, बस ड्रैग और क्लिक न हों - हमेशा»); here for the user 2026-12-30 «जैसे मेरे रेपो में जब वीओ
   चल रहा होता है तो कोई भी बटन एक्टिव नहीं रहता … उसी तरीके से बिहेव करे». One capture-phase gate for the whole stage: while a voice
   plays, a press that STARTS on a stage element is swallowed (pointerdown / mousedown / touchstart and the same press's click).
   Nothing visual changes. Kept reachable: the replay chips, Next (it has its own grey state), the mascot. One decision per press,
   made at pointerdown. Safety: the lock never outlives the clip's own length + 1.5 s (20 s if that is unknown), so a stalled
   clip can't leave a dead screen. [v9-swr]: #navBtn named in FREE; never on the card game's page (GM). ==== */
(function(){
  "use strict";
  const FREE = ".audio-chip, .tut-audio, .nav-btn, #navBtn, .mascot-wrap, .sg-vo, .start-gate";
  const onGame = ()=>{ try{ const s = CARD.slides[state.idx]; return !!(s && s.type === "IFRAME_GAME"); }catch(e){ return false; } };
  function voLive(){
    if(typeof isPlaying === "undefined" || !isPlaying) return false;
    let dur = 0;
    try{
      if(currentVoiceSource && currentVoiceSource.buffer) dur = currentVoiceSource.buffer.duration;
      else if(currentAudio && isFinite(currentAudio.duration)) dur = currentAudio.duration;
    }catch(e){}
    const cap = dur ? dur * 1000 + 1500 : 20000;
    return (typeof _voStart === "undefined") || (Date.now() - _voStart) < cap;
  }
  let dec = 0, at = 0;                     // 0 none · 1 allow · 2 block
  function decide(e){
    const t = e.target;
    if(!t || !t.closest || !t.closest("#stage") || t.closest(FREE) || onGame()) return 1;
    return voLive() ? 2 : 1;
  }
  function gate(e){
    const now = Date.now();
    let d;
    if(e.type === "pointerdown" || !dec || now - at > (e.type === "click" ? 1500 : 400)){ d = decide(e); if(e.type === "pointerdown" || e.type === "touchstart"){ dec = d; at = now; } }
    else d = dec;
    if(d === 2){ e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); }
  }
  ["pointerdown","mousedown","click"].forEach(t => document.addEventListener(t, gate, true));
  document.addEventListener("touchstart", gate, {capture:true, passive:false});
})();

/* ==== [v9-ready] the user 2026-12-30 «जब मेरा वॉइस ओवर चल रहा है तो किसी भी आइटम … ऑप्शन पे मैं क्लिक करूँ … माउस ओवर वगैरह कुछ भी
   करूँ जब तक वो … क्लिकेबल नहीं है तब तक वो ऐसे बिहेव ना करे कि वो क्लिकेबल है … वॉइस ओवर ख़त्म होता है तो … जैसा वो चल रहा है वैसा
   चले». body.vo-lock ([s03-vo-lock-all]) covers only the moments a clip is actually sounding. But the engine also refuses an answer
   between the clips of a chain (prompt → its word → each card read, 220 ms apart), while the page opens, while a wrong card flies
   back (state.revealing), during a demo (state.demoRunning) and after the right answer (state.locked). In those moments a card
   could still be PICKED UP (makeDraggable lifts it and lets it follow the mouse, then drops it back: it looked clickable and did
   nothing). Now body.v9-busy is on for every one of them, and the answer cards then take no pointer at all (swr_qa_v9.css): no
   hover, no press, no pick-up, the arrow cursor. It goes off 0.4 s after the last voice of the page went quiet (the chain's own
   gaps are shorter), when the engine is taking answers again. The teaching pages' picture reacts only while it glows (.can-tap).
   Never on the card game's page (GM). A card already in the child's hand (.dragging) is never dropped by this. ==== */
(function(){
  "use strict";
  const QUIET = 400, NOVOICE = 6000;
  let seq = -1, heard = false, quietAt = 0, mountAt = 0, was = null;
  const loud = ()=>{
    if(typeof isPlaying === "undefined" || !isPlaying) return false;
    let dur = 0;
    try{ if(currentVoiceSource && currentVoiceSource.buffer) dur = currentVoiceSource.buffer.duration;
         else if(currentAudio && isFinite(currentAudio.duration)) dur = currentAudio.duration; }catch(e){}
    return (typeof _voStart === "undefined") || (Date.now() - _voStart) < (dur ? dur * 1000 + 1500 : 20000);
  };
  function busyNow(){
    if(typeof state === "undefined" || typeof CARD === "undefined") return false;
    const s = CARD.slides[state.idx];
    if(!s || s.type === "IFRAME_GAME") return false;
    const sc = document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)");
    if(!sc) return false;
    const now = Date.now();
    if(state.mountSeq !== seq){ seq = state.mountSeq; heard = false; quietAt = 0; mountAt = now; }
    const l = loud();
    if(l){ heard = true; quietAt = 0; } else if(!quietAt) quietAt = now;
    if(l || state.locked || state.revealing || state.demoRunning) return true;
    if(sc.querySelector(".nb-wait, .nb-pop") || document.querySelector("#phaseGate.show")) return true;
    return heard ? (now - quietAt < QUIET) : (now - mountAt < NOVOICE);
  }
  function tick(){
    let b = false;
    try{ b = busyNow(); }catch(e){}
    if(b !== was){ was = b; document.body.classList.toggle("v9-busy", b); }
  }
  setInterval(tick, 60);
})();

/* ==== [v9-sw-normal] the user 2026-12-31 «टेक्स्ट बॉक्स में जो मेरी स्विफ्टी है वो नॉर्मल स्टेट में ही रहे»: Swiftee in the
   text box always shows her normal face (sw_head_talking.webp) - never the hint, sad (try-again) or celebrate face, on any
   page. swMood still changes as before (the QA rules above read it); only the picture stays normal. A direct write to the
   picture is put back at once (before it is painted). ==== */
(function(){
  "use strict";
  const NORMAL = "assets/UI/sw_head_talking.webp", FALLBACK = "assets/UI/mascot.webp";
  const ok = s => s === NORMAL || s === FALLBACK;
  function keep(){
    const img = document.getElementById("swBuddyImg"), w = document.getElementById("swBuddy");
    if(img && !ok(img.getAttribute("src"))){
      img.onerror = () => { img.onerror = null; img.src = FALLBACK; };
      img.src = NORMAL;
    }
    if(w && w.dataset.expr !== "talking") w.dataset.expr = "talking";
  }
  function hook(){
    if(typeof setSwMood !== "function" || setSwMood.__v9Normal) return;
    const w = function(m){ try{ swMood = m; }catch(e){} keep(); };
    w.__v9Normal = true;
    window.setSwMood = w;
  }
  hook(); setTimeout(hook, 0); setTimeout(hook, 1500);
  keep();
  const img = document.getElementById("swBuddyImg");
  if(img && typeof MutationObserver === "function")
    new MutationObserver(keep).observe(img, { attributes: true, attributeFilter: ["src"] });
})();
