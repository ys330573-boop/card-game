/* ============================================================== [sme-r3] the SME's third review (Synonyms_Developer_Handoff, 2026-12-28)
   1. VO ↔ text: each word on the screen pulses while the voice says it (CARD.vo_cues, estimated by vo_cues.py at build time)
   2. (removed: the «चित्र पर टैप कीजिए।» pill, the user 2026-12-29)
   3. the reward: on G1 G2 G7 G6 G3 G8 G5 G9 (T5, G4: the chime only) a short picture animation + a soft sound AFTER the
      correct voice line, then Next appears (Next is held while it plays)
   4. G3 (now the first matching page): a ghost hand shows the drag once, while the prompt is read (input is locked then)
   5. a subtle busy look on the answer cards while a line plays
   The engine's own logic, taps and voice are untouched; this wraps play(), setNavActive() and three module mounts.
   The look lives in sme3_v9.css. */
(function(){
  "use strict";
  const guard = (fn)=>{ try{ return fn(); }catch(e){ try{ console.warn("[sme-r3]", e && e.message); }catch(_){} } };
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
  const CUES = (typeof CARD === "object" && CARD && CARD.vo_cues) || {};
  const slideNow = ()=> (typeof CARD === "object" && typeof state === "object") ? (CARD.slides[state.idx] || {}) : {};
  const stageEl = ()=> document.getElementById("stage");
  const norm = (s)=> String(s || "").replace(/[।,!?.:;"“”‘’'()\s\u200c\u200d]/g, "");

  /* ------------------------------------------------------------------ 1. the spoken word pulses */
  const SEL = ".rv-bub b, .cb-w, .cb-ow, .cb-slot-w, .v9w";
  function targets(word){
    const st = stageEl(); if(!st) return [];
    let all = [...st.querySelectorAll(SEL)].filter(e => norm(e.textContent) === word && e.getClientRects().length &&
      !e.closest(".cb-opt.cb-out, .nb-ghost, .nb-turn, .rv-seq-hidden"));
    /* a word that is in the sentence pulses there only (not on an answer card that happens to carry the same word) */
    const inSent = all.filter(e => e.closest(".cb-sent"));
    if(inSent.length) all = inSent;
    /* a sentence page has the sentence twice: line 1 (as it was) and line 2 (the child's). Line 2 once its word is in */
    const two = all.filter(e => e.closest(".nb-line2")), one = all.filter(e => e.closest(".nb-line1"));
    const filled = !!(st.querySelector(".nb-line2 .cb-slot.is-same"));
    if(two.length && one.length) all = all.filter(e => !(filled ? e.closest(".nb-line1") : e.closest(".nb-line2")));
    /* the replacement word said once it is in: the original word on line 1 lights up with it (both words, the SME) */
    if(filled && all.some(e => e.closest(".nb-line2 .cb-slot"))){
      const orig = st.querySelector(".nb-line1 .cb-slot-w");
      if(orig && all.indexOf(orig) < 0) all.push(orig);
    }
    return all;
  }
  function pulse(el, ms){
    el.classList.remove("v9-say"); void el.offsetWidth; el.classList.add("v9-say");
    clearTimeout(el.__v9say); el.__v9say = setTimeout(()=> el.classList.remove("v9-say"), ms);
    /* the user 2026-12-29: only the orange colour, nothing moves */
  }
  let cueRun = 0;
  function armCues(src){
    const id = String(src || "").replace(/^.*\//, "").replace(/\.[a-z0-9]+$/i, "");
    const list = CUES[id];
    const run = ++cueRun;
    if(!list || !list.length) return;
    const gen = (typeof _audioGen !== "undefined") ? _audioGen : 0, seq = state.mountSeq;
    let t0 = 0, k = 0;
    const alive = ()=> run === cueRun && (typeof _audioGen === "undefined" || _audioGen === gen) && state.mountSeq === seq;
    (function tick(){
      if(!alive()) return;
      const started = (typeof currentVoiceSource !== "undefined" && currentVoiceSource) || (typeof currentAudio !== "undefined" && currentAudio);
      if(!t0){ if(started) t0 = performance.now(); else { if(isPlaying) requestAnimationFrame(tick); return; } }
      const el = performance.now() - t0;
      while(k < list.length && list[k][1] <= el + 40){
        const [w, a, b] = list[k++];
        const ms = Math.max(420, Math.min(900, (b - a) + 220));
        targets(w).forEach(e => pulse(e, ms));
      }
      if(k < list.length && isPlaying) requestAnimationFrame(tick);
    })();
  }
  guard(function(){
    if(typeof play !== "function" || play.__sme3) return;
    const _play = play;
    /* the user 2026-12-29: after a page turn, the new page's voice starts 0.5 s after the turn has ended */
    const AFTER_TURN = 500;
    let tok = 0;
    play = function(src){
      const self = this, args = arguments, my = ++tok;
      const run = ()=>{ const r = _play.apply(self, args); guard(()=> armCues(src)); return r; };
      const left = ()=> window.__v9turnEnd ? window.__v9turnEnd + AFTER_TURN - performance.now() : 0;   /* only after a real page turn */
      if(window.__v9turnPending || left() > 0){
        const idx = state.idx;
        setTimeout(function fire(){
          if(my !== tok || state.idx !== idx) return;      /* a newer line, or the page has gone */
          const w = left(); if(w > 0){ setTimeout(fire, w); return; }
          run();
        }, 0);
        return;
      }
      return run();
    };
    play.__sme3 = true;
  });

  /* the sentence boards: each word of the sentence is its own span, so it can pulse alone (both lines) */
  function splitSentence(sc){
    sc.querySelectorAll(".cb-sent > span:not(.cb-slot):not(.v9-split)").forEach(sp => {
      if(sp.children.length) return;
      const words = sp.textContent.split(/(\s+)/);
      sp.innerHTML = words.map(w => /^\s+$/.test(w) || !w ? w : '<span class="v9w">' + w + "</span>").join("");
      sp.classList.add("v9-split");
    });
  }

  /* 2. (removed, the user 2026-12-29: no «चित्र पर टैप कीजिए।» pill; the engine's own idle hand still points at the picture) */

  /* ------------------------------------------------------------------ 3. the reward, then Next */
  let AC = null;
  const ac = ()=>{
    try{ if(typeof _resumeVoiceAudio === "function"){ const c = _resumeVoiceAudio(); if(c) return c; } }catch(e){}
    try{ if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === "suspended") AC.resume(); }catch(e){ AC = null; }
    return AC;
  };
  const muted = ()=> typeof isMuted !== "undefined" && isMuted;
  function tone(f0, f1, dur, vol, delay, type){
    const a = ac(); if(!a || muted()) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "triangle"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }
  function noise(dur, f0, f1, vol, delay){
    const a = ac(); if(!a || muted()) return;
    const t = a.currentTime + (delay || 0), b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
    for(let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = "bandpass"; f.Q.value = 1.1;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start(t);
  }
  const SFX = {
    chime(){ tone(988, 988, .22, .05); tone(1319, 1319, .34, .045, .11); },
    rustle(){ noise(.5, 1800, 3600, .05); noise(.4, 2400, 4200, .035, .2); },
    forest(){ noise(.6, 900, 1600, .03); tone(2400, 3000, .09, .025, .25, "sine"); tone(2600, 3300, .08, .022, .42, "sine"); },
    puff(){ noise(.35, 600, 260, .06); }
  };
  addEventListener("pointerdown", ()=> guard(ac), { capture:true, passive:true });

  const picOf = (sc, key)=>{
    const car = key ? sc.querySelector('.cb-car[data-key="' + key + '"]') : sc.querySelector(".cb-car");
    return car ? car.querySelector(".pz-pic") : null;
  };
  const anim = (el, frames, o)=> (el && el.animate) ? el.animate(frames, Object.assign({ duration:900, easing:"ease-in-out" }, o || {})) : null;
  function over(p){
    if(!p) return null;
    if(p.__v9ov && p.__v9ov.isConnected) return p.__v9ov;
    const sc = p.closest(".cb-scene"), img = p.querySelector("img") || p;
    if(!sc) return p;
    const z = sc.getBoundingClientRect().width / sc.offsetWidth || 1, sr = sc.getBoundingClientRect(), r = img.getBoundingClientRect();
    const o = document.createElement("div");
    o.className = "v9rw-ov"; o.setAttribute("aria-hidden", "true");
    Object.assign(o.style, { left:((r.left - sr.left) / z) + "px", top:((r.top - sr.top) / z) + "px", width:(r.width / z) + "px", height:(r.height / z) + "px" });
    sc.appendChild(o);
    return (p.__v9ov = o);
  }
  function bit(host, cls, html, style){
    if(!host) return null;
    if(host.classList && host.classList.contains("pz-pic")) host = over(host);
    const e = document.createElement("span");
    e.className = "v9rw " + cls; e.setAttribute("aria-hidden", "true");
    if(html) e.innerHTML = html;
    if(style) Object.assign(e.style, style);
    host.appendChild(e);
    return e;
  }
  const LEAF = '<svg viewBox="0 0 40 40"><path d="M20 3C9 9 5 22 20 37 35 22 31 9 20 3Z" fill="#5DBB46" stroke="#2F7D2A" stroke-width="2"/><path d="M20 8V34" stroke="#2F7D2A" stroke-width="2"/></svg>';
  const HEART = '<svg viewBox="0 0 40 36"><path d="M20 34S3 23 3 12A8.5 8.5 0 0 1 20 7 8.5 8.5 0 0 1 37 12C37 23 20 34 20 34Z" fill="#FF6B8B" stroke="#D93A63" stroke-width="2"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.5l2.6 7.1 7.4.3-5.8 4.6 2 7.2L12 16.6 5.8 20.7l2-7.2L2 8.9l7.4-.3z" fill="#FFD54A" stroke="#E0A10E" stroke-width="1.2"/></svg>';
  const FLY = '<svg viewBox="0 0 48 40"><ellipse cx="14" cy="14" rx="12" ry="11" fill="#FF9F43"/><ellipse cx="34" cy="14" rx="12" ry="11" fill="#FF9F43"/>' +
    '<ellipse cx="15" cy="29" rx="9" ry="8" fill="#FFC56B"/><ellipse cx="33" cy="29" rx="9" ry="8" fill="#FFC56B"/><rect x="22" y="8" width="4" height="28" rx="2" fill="#5A3A1E"/></svg>';
  const WIND = '<svg viewBox="0 0 120 60"><path d="M4 18H80c14 0 14-16 2-16M4 34H100c12 0 12 16 0 16M14 26H64" fill="none" stroke="#7CC4F0" stroke-width="5" stroke-linecap="round"/></svg>';
  const PUFF = '<svg viewBox="0 0 60 40"><circle cx="18" cy="24" r="12" fill="#E8E8EE"/><circle cx="32" cy="16" r="14" fill="#F2F2F6"/><circle cx="44" cy="26" r="11" fill="#E8E8EE"/></svg>';
  const sparkles = (host, n, box)=>{
    for(let i = 0; i < n; i++){
      const x = (box ? box[0] : 10) + Math.random() * (box ? box[2] : 80), y = (box ? box[1] : 10) + Math.random() * (box ? box[3] : 70);
      const s = bit(host, "v9rw-star", STAR, { left:x + "%", top:y + "%", animationDelay:(i * 110) + "ms" });
      if(s) setTimeout(()=> s.remove(), 1500 + i * 110);
    }
  };
  /* each reward: the picture the word is about does one short thing (about 1.5 s), then rests. Placeholder motion on the
     lesson's current pictures; when the layered art arrives (see the README) these swap to it. */
  const REWARD = {
    G1(sc){   /* «पेड़ = वृक्ष»: a few new leaves come out on the tree */
      const p = picOf(sc); if(!p) return 0;
      SFX.rustle();
      anim(p.querySelector("img"), [{ rotate:"0deg", transformOrigin:"50% 95%" }, { rotate:"-2deg", transformOrigin:"50% 95%" }, { rotate:"2deg", transformOrigin:"50% 95%" }, { rotate:"0deg", transformOrigin:"50% 95%" }], { duration:1100 });
      [[30, 14], [56, 8], [72, 22], [22, 32], [64, 36], [44, 22]].forEach(([x, y], i) =>
        bit(p, "v9rw-leaf", LEAF, { left:x + "%", top:y + "%", animationDelay:(120 + i * 130) + "ms", rotate:((i % 2 ? 1 : -1) * (20 + i * 9)) + "deg" }));
      return 1500;
    },
    G2(sc){   /* «दोस्त = मित्र»: the two friends hug (a squeeze) and a heart pops up */
      const p = picOf(sc); if(!p) return 0;
      SFX.chime();
      anim(p.querySelector("img"), [{ scale:"1 1" }, { scale:".9 1.03", offset:.4 }, { scale:"1.04 .98", offset:.7 }, { scale:"1 1" }], { duration:1000 });
      bit(p, "v9rw-heart", HEART, { left:"50%", top:"6%" });
      return 1500;
    },
    G7(sc){   /* «जंगल = वन»: a slow look into the forest; a butterfly crosses it */
      const p = picOf(sc); if(!p) return 0;
      SFX.forest();
      anim(p.querySelector("img"), [{ scale:"1" }, { scale:"1.07", offset:.6 }, { scale:"1" }], { duration:1600 });
      bit(p, "v9rw-fly", FLY);
      return 1700;
    },
    G6(sc){   /* «आँख = नेत्र = नयन» (after BOTH words): the eye blinks once */
      const p = picOf(sc); if(!p) return 0;
      anim(p.querySelector("img"), [{ scale:"1 1" }, { scale:"1 1", offset:.3 }, { scale:"1 .08", offset:.42 }, { scale:"1 1", offset:.56 }, { scale:"1 1" }], { duration:1100, easing:"ease-in-out" });
      return 1200;
    },
    G3(sc){   /* after ALL three pairs: the moon twinkles, the wind blows, the cloud drifts — one short sequence */
      SFX.chime();
      const m = picOf(sc, "chaand"), h = picOf(sc, "hawa"), b = picOf(sc, "baadal");
      if(m){ sparkles(m, 4, [8, 6, 80, 60]); anim(m.querySelector("img"), [{ filter:"brightness(1)" }, { filter:"brightness(1.25) drop-shadow(0 0 14px #FFE680)" }, { filter:"brightness(1)" }], { duration:1000 }); }
      if(h){ setTimeout(()=>{ bit(h, "v9rw-wind", WIND); anim(h.querySelector("img"), [{ translate:"0 0" }, { translate:"8px 0" }, { translate:"-4px 0" }, { translate:"0 0" }], { duration:900 }); }, 380); }
      if(b){ setTimeout(()=> anim(b.querySelector("img"), [{ translate:"0 0" }, { translate:"14px -2px", offset:.5 }, { translate:"0 0" }], { duration:1200 }), 720); }
      return 1950;
    },
    G8(sc){   /* after ALL three pairs: the flower blooms, the book opens a little, a sparkle runs along the path */
      SFX.chime();
      const f = picOf(sc, "phool"), k = picOf(sc, "kitaab"), r = picOf(sc, "raasta");
      if(f){ anim(f.querySelector("img"), [{ scale:"1" }, { scale:".88", offset:.25 }, { scale:"1.14", offset:.65 }, { scale:"1" }], { duration:1100 }); sparkles(f, 3, [15, 5, 70, 40]); }
      if(k){ setTimeout(()=>{ anim(k.querySelector("img"), [{ transform:"perspective(400px) rotateY(0deg)" }, { transform:"perspective(400px) rotateY(-24deg)", offset:.5 }, { transform:"perspective(400px) rotateY(0deg)" }], { duration:1000 }); sparkles(k, 2, [30, 10, 40, 40]); }, 350); }
      if(r){ setTimeout(()=>{ const s = bit(r, "v9rw-trail", STAR); if(s) setTimeout(()=> s.remove(), 1300); }, 650); }
      return 2000;
    },
    G5(sc){   /* «खुश = प्रसन्न»: Sonu does one small happy jump */
      const p = picOf(sc); if(!p) return 0;
      SFX.chime();
      anim(p.querySelector("img"), [{ translate:"0 0" }, { translate:"0 -16px", offset:.25 }, { translate:"0 0", offset:.5 }, { translate:"0 -9px", offset:.7 }, { translate:"0 0" }], { duration:1000, easing:"ease-out" });
      sparkles(p, 3, [10, 4, 80, 40]);
      return 1400;
    },
    G9(sc){   /* «गुस्सा = क्रोध»: the lion huffs once (a short shake and a soft puff), then rests */
      const p = picOf(sc); if(!p) return 0;
      SFX.puff();
      anim(p.querySelector("img"), [{ translate:"0 0" }, { translate:"-6px 0", offset:.15 }, { translate:"6px 0", offset:.3 }, { translate:"-4px 0", offset:.45 }, { translate:"0 0", offset:.6 }, { translate:"0 0" }], { duration:1000 });
      bit(p, "v9rw-puff", PUFF, { left:"62%", top:"30%" });
      return 1400;
    },
    T5(){ SFX.chime(); return 600; },
    G4(){ SFX.chime(); return 600; }
  };
  /* D1, the user 2026-12-29: no Next. The campfire (the user's sprite sheet, frame 0 is the page's picture from the
     start) comes alive once the page is done: a canvas over the picture plays the 16-frame strip with a soft cross-fade
     from frame to frame (no image swaps, so no flicker), for a few seconds; then the lesson moves on by itself. */
  /* The same for G2 (the user, 2026-12-29: the two schoolboys high-five). data.fire_sprite may also give: seq (the frames
     in order; default 0..N-1 again and again), step (ms a frame), fade (the part of a step that blends into the next:
     1 = all the time, for the fire; less for poses, so an arm is never seen twice), loop (false: stay on the last frame),
     ms (how long before moving on) and sfx (a sound as it starts). */
  const FIRE_MS = 4200, FIRE_STEP = 105;
  const strips = {};
  const fireStrip = (fs)=>{ if(!strips[fs.strip]){ const im = new Image(); im.decoding = "async"; im.src = fs.strip; strips[fs.strip] = im; } return strips[fs.strip]; };
  function fireThenGo(s, key){
    const fs = s.data.fire_sprite, live = ()=> state.slideStart + ":" + state.mountSeq === key;
    const sc = document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)"), p = sc && picOf(sc), img = p && p.querySelector("img");
    const go = ()=>{ if(!live()) return; const b = document.getElementById("navBtn"); if(b && typeof b.onclick === "function") b.onclick(); };
    const strip = fireStrip(fs), MS = fs.ms || FIRE_MS, STEP = fs.step || FIRE_STEP;
    if(fs.sfx && SFX[fs.sfx]) guard(()=> SFX[fs.sfx]());
    if(!img || reduce() || !strip.complete || !strip.naturalWidth){ setTimeout(go, reduce() ? 1200 : MS); return; }
    if(getComputedStyle(p).position === "static") p.style.position = "relative";
    const cv = document.createElement("canvas"), cx = cv.getContext("2d");
    cv.className = "v9-fire"; cv.setAttribute("aria-hidden", "true");
    Object.assign(cv.style, { position:"absolute", margin:"0", zIndex:"2", pointerEvents:"none", display:"block", maxWidth:"none" });
    p.appendChild(cv);
    const N = fs.frames, fw = strip.naturalWidth / N, fh = strip.naturalHeight;
    const SEQ = fs.seq || [...Array(N).keys()], LOOP = fs.loop !== false, FADE = Math.min(1, Math.max(0.01, fs.fade || 1));
    const place = ()=>{
      const pr = p.getBoundingClientRect(), ir = img.getBoundingClientRect(), z = (pr.width / p.offsetWidth) || 1;   /* the picture's own scale (the board zooms) */
      const w = ir.width / z, h = ir.height / z, dpr = Math.min(2, window.devicePixelRatio || 1);
      Object.assign(cv.style, { left:((ir.left - pr.left) / z - p.clientLeft) + "px", top:((ir.top - pr.top) / z - p.clientTop) + "px", width:w + "px", height:h + "px" });
      const W = Math.round(w * dpr * z), H = Math.round(h * dpr * z);
      if(cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; }
    };
    const draw = (f)=>{
      const W = cv.width, H = cv.height, k = Math.min(W / fw, H / fh), dw = fw * k, dh = fh * k, dx = (W - dw) / 2, dy = (H - dh) / 2;
      const L = SEQ.length, i = LOOP ? Math.floor(f) % L : Math.min(Math.floor(f), L - 1);
      const a = SEQ[i], b = LOOP ? SEQ[(i + 1) % L] : SEQ[Math.min(i + 1, L - 1)];
      const t = Math.max(0, (f - Math.floor(f) - (1 - FADE)) / FADE);
      cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = "lighter";            /* (1-t)·A + t·B: a true blend of two see-through frames */
      cx.globalAlpha = 1 - t; cx.drawImage(strip, a * fw, 0, fw, fh, dx, dy, dw, dh);
      cx.globalAlpha = t;     cx.drawImage(strip, b * fw, 0, fw, fh, dx, dy, dw, dh);
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    };
    place(); draw(0); img.style.visibility = "hidden";   /* same picture (frame 0): the switch does not show */
    const t0 = performance.now();
    (function tick(now){
      if(!cv.isConnected || !img.isConnected){ return; }
      if(state.mountSeq + "" !== key.split(":")[1]){ cv.remove(); img.style.visibility = ""; return; }
      place(); draw((now - t0) / STEP);
      requestAnimationFrame(tick);
    })(t0);
    setTimeout(go, MS);
  }
  guard(function(){ (CARD.slides || []).forEach(x => { if(x.data && x.data.fire_sprite) fireStrip(x.data.fire_sprite); }); });

  function runReward(s, done){
    const sc = document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)");
    let ms = 0;
    if(sc){
      if(reduce()){ SFX.chime(); ms = 400; }
      else ms = guard(()=> REWARD[s.id](sc)) || 0;
    }
    if(sc) sc.classList.add("v9-rewarding");
    setTimeout(()=>{ if(sc) sc.classList.remove("v9-rewarding"); done(); }, ms + 150);
  }
  /* [v9-keep-go] the pages after T3 (data.auto_next: G5, T5, G4, G9; the user 2026-12-30 «स्लाइड का व्यू कंप्लीट होते ही
     नेक्स्ट स्लाइड आ जाए»): where the → would come (the answer right, its reward done), the lesson waits for any voice still
     speaking (8 s at most), holds a short beat on the finished page, then moves on by itself, as the → would (D1 and G2 do
     the same). If it could not move on, the → comes after all, so a child is never stuck. */
  const AUTO_BEAT = 900;
  function autoGo(key, showNext){
    const live = ()=> state.slideStart + ":" + state.mountSeq === key;
    const speaking = ()=> typeof isPlaying !== "undefined" && isPlaying;
    const t0 = performance.now();
    (function wait(){
      if(!live()) return;
      if(speaking() && performance.now() - t0 < 8000){ setTimeout(wait, 150); return; }
      setTimeout(()=>{
        if(!live()) return;
        if(speaking() && performance.now() - t0 < 8000){ wait(); return; }
        const b = document.getElementById("navBtn");
        if(b && typeof b.onclick === "function") guard(()=> b.onclick());
        setTimeout(()=>{ if(live()) showNext(); }, 2500);
      }, AUTO_BEAT);
    })();
  }
  guard(function(){
    if(typeof setNavActive !== "function" || setNavActive.__sme3) return;
    const _sna = setNavActive;
    let shownKey = null, holdKey = null, autoKey = null, autoNext = null;
    setNavActive = function(on){
      const s = slideNow(), key = state.slideStart + ":" + state.mountSeq;
      if(on && s && s.data && s.data.fire_sprite){       /* D1, G2: never a Next; the sprite plays, then on by itself */
        if(shownKey !== key){ shownKey = key; guard(()=> fireThenGo(s, key)); }
        return;
      }
      if(on && autoKey === key && autoNext !== key) return;   /* auto_next pages: no → while it moves on by itself */
      if(on && s && REWARD[s.id] && shownKey !== key){
        if(holdKey === key) return;              /* already playing: Next comes when it ends */
        holdKey = key;
        const args = arguments, self = this;
        runReward(s, ()=>{ holdKey = null; if(state.slideStart + ":" + state.mountSeq !== key) return; shownKey = key;
          if(s.data && s.data.auto_next){ autoKey = key; autoGo(key, ()=>{ autoNext = key; _sna.apply(self, args); }); return; }
          _sna.apply(self, args); });
        return;
      }
      return _sna.apply(this, arguments);
    };
    setNavActive.__sme3 = true;
  });

  /* ------------------------------------------------------------------ 4. G3: the ghost hand shows one drag */
  function dragDemo(sc){
    if(!sc || sc.__v9demo || reduce()) return;
    sc.__v9demo = true;
    const t0 = performance.now(), seq = state.mountSeq;
    const ready = ()=> !sc.querySelector(".nb-wait, .nb-pop") && !document.querySelector("#phaseGate.show") && performance.now() - t0 > 1400;
    (function wait(){
      if(!sc.isConnected || state.mountSeq !== seq) return;
      if(!ready()){ setTimeout(wait, 150); return; }
      const d = slideNow().data || {}, pl = (d.planks || []).findIndex(p => p.bin);
      const tile = sc.querySelectorAll(".cb-opts .cb-opt")[pl];
      const car = pl >= 0 ? sc.querySelector('.cb-car[data-key="' + d.planks[pl].bin + '"]') : null;
      const seat = car && car.querySelector(".cb-seat.is-empty");
      if(!tile || !seat) return;
      const z = sc.getBoundingClientRect().width / sc.offsetWidth || 1, sr = sc.getBoundingClientRect();
      const a = tile.getBoundingClientRect(), b = seat.getBoundingClientRect();
      const ghost = tile.cloneNode(true);
      ghost.classList.add("v9-ghostcopy"); ghost.classList.remove("is-reading", "is-nudge", "nb-pop", "nb-wait");
      Object.assign(ghost.style, { position:"absolute", left:((a.left - sr.left) / z) + "px", top:((a.top - sr.top) / z) + "px",
        width:(a.width / z) + "px", height:(a.height / z) + "px", margin:"0", zIndex:"40", pointerEvents:"none" });
      const hand = document.createElement("img");
      hand.className = "v9-ghosthand"; hand.src = "assets/UI/nudge_hand_new.svg"; hand.alt = "";
      Object.assign(hand.style, { left:((a.left - sr.left + a.width * .5) / z - 30) + "px", top:((a.top - sr.top + a.height * .45) / z) + "px" });
      sc.appendChild(ghost); sc.appendChild(hand);
      const dx = (b.left + b.width / 2 - (a.left + a.width / 2)) / z, dy = (b.top + b.height / 2 - (a.top + a.height / 2)) / z;
      const mv = [{ translate:"0 0", opacity:0 }, { translate:"0 0", opacity:1, offset:.12 }, { translate:"0 0", opacity:1, offset:.25 },
        { translate:dx + "px " + dy + "px", opacity:1, offset:.7 }, { translate:dx + "px " + dy + "px", opacity:1, offset:.82 }, { translate:dx + "px " + dy + "px", opacity:0 }];
      const g = ghost.animate([{ translate:"0 0", opacity:0, scale:"1" }, { translate:"0 0", opacity:.85, scale:"1.04", offset:.25 },
        { translate:dx + "px " + dy + "px", opacity:.85, scale:".92", offset:.7 }, { translate:dx + "px " + dy + "px", opacity:.85, scale:".92", offset:.82 },
        { translate:dx + "px " + dy + "px", opacity:0, scale:".92" }], { duration:2600, easing:"ease-in-out", fill:"forwards" });
      hand.animate(mv, { duration:2600, easing:"ease-in-out", fill:"forwards" });
      seat.classList.add("v9-demo-target");
      g.finished.catch(()=>{}).then(()=>{ ghost.remove(); hand.remove(); seat.classList.remove("v9-demo-target"); });
    })();
  }
  guard(function(){
    if(typeof SlideModules === "undefined" || !SlideModules.PAIR_BRIDGE || SlideModules.PAIR_BRIDGE.__sme3) return;
    const M = SlideModules.PAIR_BRIDGE, _m = M.mount;
    M.mount = function(host, slide){
      const r = _m.apply(this, arguments);
      if(slide && slide.data && slide.data.demo_drag) guard(()=> dragDemo(document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)")));
      return r;
    };
    M.__sme3 = true;
  });

  /* ------------------------------------------------------------------ the sentence split, after every mount (the notebook has
     made its two lines by then) */
  guard(function(){
    if(typeof window.mountSlide !== "function" || window.mountSlide.__sme3) return;
    const _mount = window.mountSlide;
    window.mountSlide = function(){
      const r = _mount.apply(this, arguments);
      guard(()=>{ const sc = document.querySelector("#stage .cb-scene.pz.cb-swap:not(.nb-ghost)"); if(sc) splitSentence(sc); });
      return r;
    };
    window.mountSlide.__sme3 = true;
    const sc = document.querySelector("#stage .cb-scene.pz.cb-swap:not(.nb-ghost)"); if(sc) guard(()=> splitSentence(sc));
  });

  /* ------------------------------------------------------------------ the CEL screen: the SME's one takeaway line
     (the shell clears the CEL headline and subtitle; this writes the takeaway into the subtitle after it) */
  guard(function(){
    if(typeof SlideModules === "undefined" || !SlideModules.CELEBRATION || SlideModules.CELEBRATION.__sme3) return;
    const M = SlideModules.CELEBRATION, _m = M.mount;
    /* its own line on the end screen (the look hides the shell's subtitle, and the celebration clears it) */
    const takeaway = (slide)=>{
      const t = slide && slide.data && slide.data.takeaway_hi, seq = state.mountSeq;
      if(t) (function put(n){
        if(state.mountSeq !== seq) return;
        const es = document.getElementById("endScreen");
        if(!es || !es.classList.contains("show")){ if(n < 200) setTimeout(()=> put(n + 1), 100); return; }
        let el = document.getElementById("v9Takeaway");
        if(!el){ el = document.createElement("div"); el.id = "v9Takeaway"; el.setAttribute("role", "status"); es.appendChild(el); }
        el.textContent = t;
      })(0);
    };
    M.mount = function(host, slide){ const r = _m.apply(this, arguments); guard(()=> takeaway(slide)); return r; };
    /* a dev link straight to the CEL page mounts it before this layer runs */
    if(slideNow().type === "CELEBRATION") takeaway(slideNow());
    M.__sme3 = true;
  });

  /* ------------------------------------------------------------------ 5. busy: while a line plays the cards cannot be tapped
     (the engine's vo-lock, by its owner's ruling with no look on the whole board). A tap in that time now gets a quiet
     answer on the ONE card it touched: a small dip and three dots — "wait, the voice is talking". */
  const busy = ()=> (typeof isPlaying !== "undefined" && isPlaying) || (typeof state !== "undefined" && (state.locked || state.revealing || state.demoRunning));
  document.addEventListener("pointerdown", (e)=> guard(()=>{
    if(!busy()) return;
    const st = stageEl(); if(!st) return;
    const hit = [...st.querySelectorAll(".cb-opts .cb-opt:not(.cb-out), .rv-pic")].find(el => {
      const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if(!hit || hit.classList.contains("v9-wait")) return;
    hit.classList.add("v9-wait");
    setTimeout(()=> hit.classList.remove("v9-wait"), 900);
  }), { capture:true, passive:true });
})();
