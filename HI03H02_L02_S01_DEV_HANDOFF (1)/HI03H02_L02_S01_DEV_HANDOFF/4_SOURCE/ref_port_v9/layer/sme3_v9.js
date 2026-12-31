/* ============================================================== [sme-r3] the SME's third review (Synonyms_Developer_Handoff, 2026-12-28)
   1. VO ↔ text: the word being said lights, one at a time, only where the voice reads the screen ([v9-ra], 2026-12-30;
      CARD.vo_cues, estimated by vo_cues.py at build time)
      1b. every other highlight (a card read aloud, the teaching bubbles, the swap words) only while the voice says its word
      ([v9-hl-sync], 2026-12-30)
   2. (removed: the «चित्र पर टैप कीजिए।» pill, the user 2026-12-29)
   3. the reward: on G1 G2 G7 G6 G3 G8 G5 G9 (T5, G4: the chime only) a short picture animation + a soft sound AFTER the
      correct voice line, then Next appears (Next is held while it plays)
   4. G3 (now the first matching page): a ghost hand shows the drag once, while the prompt is read (input is locked then)
   5. (removed 2026-12-30, [v9-ready]: no look at all on a card that cannot be answered yet)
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

  /* ------------------------------------------------------------------ 1. the spoken word lights: read-along [v9-ra]
     The user 2026-12-30: «कोई भी वर्ड कभी भी हाइलाइट हो जा रहा है … ग्लिच … जैसे मेरे रेपो में हो रहा है, वन बाय वन … वही
     सेंटेंस हाइलाइट हो जिसका वॉइस ओवर हो … जैसे वॉइस ओवर में डर आ रहा है … उस टाइम हाइलाइट हो रहा है». Before, every word the
     voice said lit EVERY on-screen word equal to it, for at least 420 ms, overlapping: a hint «…जो डर जैसा ही एहसास बताए» lit
     the sentence's «डर», «भय पर टैप कीजिए» lit the answer card. Now as SWFITY-RUN's read-along (its ref_layer.js READ-ALONG,
     [s03-ra-fix]), on this lesson's mixed lines («यह वाक्य सुनिए। <the sentence> डर की जगह …»):
       - ONE word is lit at a time, for exactly its own stretch of the clip (CARD.vo_cues, vo_cues.py), on the clip's own clock
         (the moment its Web Audio source starts + the output latency; an <audio> fallback: its currentTime);
       - a stretch of the voice that READS a line on the screen (3 or more words in a row of one sentence, or a whole short
         line) lights that line's words, one by one, in order: the line that matches it longest (the child's line 2 once its
         word is in; the first line on a tie);
       - a line that is mostly the screen's own words (80 %, counting repeats) lights the n-th «के» said on the n-th «के» shown;
       - anything else, a word merely mentioned (a prompt, a hint, a praise), lights nothing.
     The look: .v9-say (sme3_v9.css), orange only. */
  const SEL = ".rv-bub b, .cb-w, .cb-ow, .cb-slot-w, .v9w";
  function shown(el){
    if(!el.isConnected || !el.getClientRects().length) return false;
    if(el.closest(".cb-opt.cb-out, .nb-ghost, .nb-turn, .rv-seq-hidden, .gh-copy")) return false;
    for(let n = el; n && n.id !== "stage"; n = n.parentElement){
      const cs = getComputedStyle(n);
      if(cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.15) return false;
    }
    return true;
  }
  /* the words on the screen, in reading order, grouped by line: a sentence (.cb-sent) or a bubble is one group, any other
     word (a card, a label) a group of its own */
  function groups(){
    const st = stageEl(); if(!st) return [];
    const box = new Map(), out = [];
    [...st.querySelectorAll(SEL)].forEach(el => {
      const k = norm(el.textContent);
      if(!k || !shown(el)) return;
      const b = el.closest(".cb-sent, .rv-bub");
      if(!b){ out.push([{ el, k }]); return; }
      if(!box.has(b)){ const g = []; box.set(b, g); out.push(g); }
      box.get(b).push({ el, k });
    });
    return out;
  }
  function makePlan(list){
    const W = list.map(c => norm(c[0])), n = W.length, plan = new Array(n).fill(null), G = groups();
    /* the stretches of the voice that read a line */
    const runs = [];
    G.forEach((g, gi) => {
      if(g.length < 2) return;
      for(let i = 0; i < n; i++) for(let j = 0; j < g.length; j++){
        if(W[i] !== g[j].k || (i > 0 && j > 0 && W[i - 1] === g[j - 1].k)) continue;      /* only where a run starts */
        let m = 0; while(i + m < n && j + m < g.length && W[i + m] === g[j + m].k) m++;
        if(m >= Math.min(3, g.length)) runs.push({ i, j, m, gi });
      }
    });
    runs.sort((a, b) => b.m - a.m || a.gi - b.gi || a.i - b.i);
    runs.forEach(r => {
      for(let x = 0; x < r.m; x++) if(plan[r.i + x]) return;
      for(let x = 0; x < r.m; x++) plan[r.i + x] = G[r.gi][r.j + x].el;
    });
    if(plan.some(Boolean)) return plan;
    /* a line that reads the screen: the n-th of a word on the n-th */
    const have = {}; [].concat(...G).forEach(x => (have[x.k] = have[x.k] || []).push(x.el));
    const seen = {}; let hit = 0;
    const nth = W.map(k => { const c = seen[k] = (seen[k] || 0) + 1, e = (have[k] || [])[c - 1] || null; if(e) hit++; return e; });
    return (n && hit / n >= 0.8) ? nth : plan;
  }
  /* the clip's own clock: when its Web Audio source really starts (stamped here, for every source) */
  guard(function(){
    const P = window.AudioBufferSourceNode && AudioBufferSourceNode.prototype;
    if(!P || P.start.__v9ra) return;
    const _start = P.start;
    P.start = function(when){
      try{ const c = this.context;
        this.__v9At = performance.now() + ((when && when > c.currentTime) ? (when - c.currentTime) * 1000 : 0)
                      + ((c.baseLatency || 0) + (c.outputLatency || 0)) * 1000; }catch(e){}
      return _start.apply(this, arguments);
    };
    P.start.__v9ra = true;
  });
  function raClear(){ document.querySelectorAll(".v9-say").forEach(e => { if(!e.closest(".card")) e.classList.remove("v9-say"); }); }
  let cueRun = 0;
  function armCues(src){
    const id = String(src || "").replace(/[?#].*$/, "").replace(/^.*\//, "").replace(/\.[a-z0-9]+$/i, "");
    const list = CUES[id];
    const run = ++cueRun;
    guard(()=> hlClip(id, run));
    guard(raClear);
    if(!list || !list.length) return;
    const gen = (typeof _audioGen !== "undefined") ? _audioGen : 0, seq = state.mountSeq, t0 = performance.now();
    const alive = ()=> run === cueRun && (typeof _audioGen === "undefined" || _audioGen === gen) && state.mountSeq === seq;
    const heard = ()=>{
      try{
        const s = (typeof currentVoiceSource !== "undefined") && currentVoiceSource;
        if(s && s.__v9At != null) return performance.now() - s.__v9At;
        const a = (typeof currentAudio !== "undefined") && currentAudio;
        if(a && !a.paused && a.currentTime > 0) return a.currentTime * 1000;
      }catch(e){}
      return null;
    };
    let plan = null, cur = -1, litEl = null, began = false;
    const light = (el)=>{
      if(litEl === el) return;
      if(litEl) litEl.classList.remove("v9-say");
      litEl = (el && el.isConnected) ? el : null;
      if(litEl) litEl.classList.add("v9-say");
    };
    (function tick(){
      if(!alive() || (began && !isPlaying) || (!began && !isPlaying && performance.now() - t0 > 3000)){ if(run === cueRun) light(null); return; }
      const t = heard();
      if(t != null && t >= 0){
        began = true;
        /* the word being said: from its start until the next word starts (a short pause keeps it lit, a long one does not) */
        let i = -1;
        for(let k = 0; k < list.length; k++){
          const end = Math.min(k + 1 < list.length ? list[k + 1][1] : Infinity, list[k][2] + 150);
          if(t >= list[k][1] && t < end){ i = k; break; }
          if(t < list[k][1]) break;
        }
        if(i !== cur){
          cur = i;
          if(i >= 0){
            /* planned when a word is due; again while nothing matched yet (the board may still be fading in as the voice
               starts) or a planned word has been redrawn */
            if(!plan || !plan.some(Boolean) || (plan[i] && !plan[i].isConnected)) plan = guard(()=> makePlan(list)) || new Array(list.length).fill(null);
            light(plan[i] && shown(plan[i]) ? plan[i] : null);
          } else light(null);
        }
      }
      requestAnimationFrame(tick);
    })();
  }
  /* ------------------------------------------------------------------ 1b. every highlight on the voice: [v9-hl-sync]
     The user 2026-12-30: «वर्ड वगैरह हाईलाइट … रह ही जा रहे हैं … हाईलाइट तब हो जब बिल्कुल एकदम वीओ के साथ … उससे पहले हाईलाइट
     ना हो और उसके सीक्वेंस में ही हो, ना आगे ना पीछे … सभी में». Before: the engine lit a card or bubble (.is-reading) as soon
     as its clip was asked for (before the voice: «यह घर है» lit «घर» from «यह») and kept it lit 0.2 s past the clip's end; the
     teaching pages' two bubbles stayed orange once the page was done; the swap pages' two words stayed orange once the word
     was in. Now:
       - a card or bubble the engine marks as being read lights only while the voice says ITS word: in a line, for that
         word's stretch (CARD.vo_cues); in a one-word clip, from the word's start to its end (CARD.vo_word_span); a clip
         with no timings, while it sounds. Never before the voice starts, never after it ends. The engine's own marking is
         kept (it is only hidden until its word), so its logic is untouched;
       - the words a page is about light, in order, each time the voice says them: the teaching pages' bubbles («घर और
         मकान का मतलब एक ही है»: «घर», then «मकान») and, once the swap is made, the swap pages' two words («सुंदर और
         खूबसूरत …»). Any other word merely mentioned still lights nothing ([v9-ra]).
     The look is the lesson's own: .is-reading on a card, .v9-hl (= .v9-say) on a word. */
  const SPANS = (typeof CARD === "object" && CARD && CARD.vo_word_span) || {};
  let HL = null;                                    /* the clip now asked for: {list, span, n, gen, seq, t0, words} */
  function hlClip(id, n){
    const list = CUES[id] || null;
    HL = { list, span: SPANS[id] || null, n, gen: (typeof _audioGen !== "undefined") ? _audioGen : 0, seq: state.mountSeq,
           t0: performance.now(), words: new Set((list || []).map(c => norm(c[0]))) };
  }
  const hlAlive = (r)=> r && r.n === cueRun && (typeof _audioGen === "undefined" || _audioGen === r.gen) && state.mountSeq === r.seq;
  function heardNow(){
    try{
      const s = (typeof currentVoiceSource !== "undefined") && currentVoiceSource;
      if(s && s.__v9At != null) return performance.now() - s.__v9At;
      const a = (typeof currentAudio !== "undefined") && currentAudio;
      if(a && !a.paused && a.currentTime > 0) return a.currentTime * 1000;
    }catch(e){}
    return null;
  }
  /* what the voice is saying right now: {word (normalised, or null between words), inClip (speaking at all)} or null */
  function sayingNow(){
    const r = HL; if(!hlAlive(r) || !isPlaying) return null;
    const t = heardNow(); if(t == null || t < 0) return null;
    if(r.list && r.list.length){
      const L = r.list; let word = null;
      for(let k = 0; k < L.length; k++){
        const end = Math.min(k + 1 < L.length ? L[k + 1][1] : Infinity, L[k][2] + 150);
        if(t >= L[k][1] && t < end){ word = norm(L[k][0]); break; }
        if(t < L[k][1]) break;
      }
      return { r, word, inClip: t >= L[0][1] && t < L[L.length - 1][2] + 150 };
    }
    if(r.span) return { r, word: null, inClip: t >= r.span[0] && t < r.span[1] + 150 };
    return { r, word: null, inClip: true };
  }
  const wants = new Map();                          /* an element the engine marked as being read -> {t, r} */
  const litRead = (el, on)=>{ el.__v9lit = on; if(on) el.classList.add("is-reading"); else el.classList.remove("is-reading"); };
  const off = (el)=> el.closest(".nb-ghost, .nb-turn, .gh-copy");
  guard(function(){
    const root = document.getElementById("stage") || document.body;
    new MutationObserver((recs)=>{
      const seen = new Set(recs.map(x => x.target));
      seen.forEach(el => {
        if(!el.classList) return;
        const has = el.classList.contains("is-reading");
        if(has && !el.__v9lit){                       /* the engine marked it: hidden until its word is said */
          if(off(el)) return;
          wants.set(el, { t: performance.now(), r: null });
          el.__v9lit = false; el.classList.remove("is-reading");
        } else if(!has && el.__v9lit){                /* the engine cleared it */
          el.__v9lit = false; wants.delete(el);
        }
      });
      guard(hlTick);
    }).observe(root, { subtree:true, attributes:true, attributeFilter:["class"] });
  });
  const hlWords = new Set();                        /* the words lit by this section (.v9-hl) */
  function subjects(){
    const st = stageEl(); if(!st) return [];
    const out = [...st.querySelectorAll(".rv-stage .rv-bub b")];
    const sc = st.querySelector(".cb-scene.pz:not(.nb-ghost) .cb-cap.nb-two");
    if(sc && sc.querySelector(".nb-line2 .cb-slot.is-same")) out.push(...sc.querySelectorAll(".cb-slot .cb-slot-w"));
    return out;
  }
  function hlTick(){
    const now = sayingNow(), want = new Set();
    wants.forEach((w, el) => {
      if(!el.isConnected || off(el)){ wants.delete(el); if(el.__v9lit) litRead(el, false); return; }
      if(!w.r && HL && HL.t0 >= w.t - 60) w.r = HL;                 /* the clip asked for with it (or the next one) */
      if(w.r && w.r !== HL){ wants.delete(el); if(el.__v9lit) litRead(el, false); return; }   /* a newer clip: done */
      let on = false;
      if(now && w.r === now.r){
        const k = norm(el.matches(".rv-bub") ? (el.querySelector("b") || el).textContent : el.textContent);
        on = (now.r.words.has(k)) ? now.word === k : now.inClip;
      }
      if(el.matches(".rv-bub")){                    /* a bubble shows it on its word (it pops out while marked: never toggle that) */
        if(el.__v9lit) litRead(el, false);
        const b = el.querySelector("b"); if(on && b) want.add(b);
      } else if(on !== !!el.__v9lit) litRead(el, on);
    });
    if(now && now.word) subjects().forEach(b => { if(norm(b.textContent) === now.word && shown(b)) want.add(b); });
    hlWords.forEach(b => { if(!want.has(b)){ b.classList.remove("v9-hl"); hlWords.delete(b); } });
    want.forEach(b => { if(!hlWords.has(b)){ b.classList.add("v9-hl"); hlWords.add(b); } });
  }
  (function loop(){ guard(hlTick); requestAnimationFrame(loop); })();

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
  /* [v9-pose4] the user 2026-12-30 («लास्ट वाले फ्रेम पे रुक जाए … ताकि वो इमेजेस गायब ना हो»): every sprite now ends on its
     last frame and stays there: the canvas stops on it, then the page's picture itself becomes that frame (data.fire_sprite.end)
     and the canvas goes. (Before, the canvas played on to the end and the picture under it was hidden, so the page-turn copy,
     which cannot copy a canvas's pixels, showed an empty board.) A looping sprite (the fire) ends on the last frame of its
     last whole loop. then (optional): what to do once it is done in place of the → (G5, G9, G4: wait for the voice). */
  const fireEnd = (fs)=> fs.end ? fireStrip({ strip:fs.end }) : null;
  function fireThenGo(s, key, then){
    const fs = s.data.fire_sprite, live = ()=> state.slideStart + ":" + state.mountSeq === key;
    const sc = document.querySelector("#stage .cb-scene.pz:not(.nb-ghost)"), p = sc && picOf(sc), img = p && p.querySelector("img");
    const go = ()=>{ if(!live()) return; if(then){ guard(then); return; } const b = document.getElementById("navBtn"); if(b && typeof b.onclick === "function") b.onclick(); };
    const strip = fireStrip(fs), MS = fs.ms || FIRE_MS, STEP = fs.step || FIRE_STEP;
    fireEnd(fs);
    if(fs.sfx && SFX[fs.sfx]) guard(()=> SFX[fs.sfx]());
    if(!img || reduce() || !strip.complete || !strip.naturalWidth){
      if(img && fs.end) setTimeout(()=>{ if(live()) img.src = fs.end; }, reduce() ? 0 : MS - STEP);   /* still its last frame */
      setTimeout(go, reduce() ? 1200 : MS); return;
    }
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
    const t0 = performance.now(), L = SEQ.length;
    const F_END = LOOP ? Math.max(1, Math.floor(MS / STEP / L)) * L - 1 : L - 1;   /* [v9-pose4] the frame it stops on */
    let still = false;
    const settle = ()=>{                                 /* the picture becomes the last frame; then the canvas goes */
      const end = fireEnd(fs);
      const swap = ()=>{ if(!cv.isConnected || !img.isConnected || !live()) return; img.style.visibility = ""; cv.remove(); still = true; };
      if(!end){ still = true; return; }                  /* no picture of it: the canvas stays on the last frame */
      img.src = fs.end;
      (img.decode ? img.decode() : Promise.resolve()).then(swap, swap);
    };
    (function tick(now){
      if(!cv.isConnected || !img.isConnected){ return; }
      if(state.mountSeq + "" !== key.split(":")[1]){ cv.remove(); img.style.visibility = ""; return; }
      const f = (now - t0) / STEP;
      place(); draw(Math.min(f, F_END));
      if(f >= F_END){ guard(settle); return; }
      requestAnimationFrame(tick);
    })(t0);
    (function goWhenStill(){                             /* on at MS, once the picture is the last frame (0.8 s grace) */
      if(!live()) return;
      if(still || performance.now() - t0 > MS + 800) go(); else setTimeout(goWhenStill, 60);
    })();
  }
  guard(function(){ (CARD.slides || []).forEach(x => { if(x.data && x.data.fire_sprite){ fireStrip(x.data.fire_sprite); fireEnd(x.data.fire_sprite); } }); });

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
  /* [v9-next-1s] the user 2026-12-31 («करेक्ट ऑप्शन कर दूँ उसके बाद 1 सेकंड के बाद … पेज दूसरी स्लाइड की तरफ मूव हो जाए। अभी काफ़ी
     देर तक रुकता है»; asked, they chose: the «शाबाश …» voice in full, the sprite WITH the voice, then 1 s): on the ten answer
     pages (G1 G2 G3 G8 G6 G7 G5 T5 G4 G9; not the demos D1 / T3) the reward or sprite now starts the moment the answer is
     right (sfxCorrect calls window.__v9Right, a patch in sme3_patches.py), together with the voice, not after it. When the
     voice ends (setNavActive(true)), goSoon waits for the voice and the reward / sprite to be over, then 1 s, and the page
     turns: goOn's departure (depart(): 420 ms, 150 reduced) is counted inside that second. If the → could not move it on,
     the → comes after all (2.5 s), so a child is never stuck. Any page where the hook did not run keeps the old way. */
  const NEXT_GAP = 1000, early = {};
  const rightPage = (s)=> !!(s && s.data && s.data.mode !== "demo" && (s.data.auto_next || s.data.fire_sprite)
    && /^(PLANK_PICK|SWAP|PAIR_BRIDGE)$/.test(s.type || ""));
  window.__v9Right = function(){
    const s = slideNow(), key = state.slideStart + ":" + state.mountSeq;
    if(!rightPage(s) || !state.locked || early[key]) return;
    const e = early[key] = { done:false }, fin = ()=>{ e.done = true; };
    if(s.data.fire_sprite) guard(()=> fireThenGo(s, key, fin));
    else if(REWARD[s.id]) runReward(s, fin);
    else fin();
  };
  function goSoon(key, e, showNext){
    const live = ()=> state.slideStart + ":" + state.mountSeq === key;
    const speaking = ()=> typeof isPlaying !== "undefined" && isPlaying;
    const lead = reduce() ? 150 : 420, t0 = performance.now();
    let quiet = null;
    (function wait(){
      if(!live()) return;
      const now = performance.now();
      if(now - t0 < 8000 && (speaking() || !e.done)){ quiet = null; setTimeout(wait, 40); return; }
      if(quiet === null) quiet = now;
      if(now - quiet < NEXT_GAP - lead){ setTimeout(wait, 40); return; }
      const b = document.getElementById("navBtn");
      if(b && typeof b.onclick === "function") guard(()=> b.onclick());
      setTimeout(()=>{ if(live()) showNext(); }, 2500);
    })();
  }
  guard(function(){
    if(typeof setNavActive !== "function" || setNavActive.__sme3) return;
    const _sna = setNavActive;
    let shownKey = null, holdKey = null, autoKey = null, autoNext = null;
    setNavActive = function(on){
      const s = slideNow(), key = state.slideStart + ":" + state.mountSeq;
      if(on && early[key] && autoNext !== key){          /* [v9-next-1s] reward already playing: 1 s after the voice, on */
        if(shownKey !== key){
          shownKey = key; autoKey = key;
          const args = arguments, self = this;
          goSoon(key, early[key], ()=>{ autoNext = key; _sna.apply(self, args); });
        }
        return;
      }
      if(on && s && s.data && s.data.fire_sprite){       /* D1, G2: never a Next; the sprite plays, then on by itself */
        if(shownKey !== key){
          shownKey = key;
          const args = arguments, self = this;   /* [v9-pose4] G5, G9, G4 (auto_next): after the sprite, wait for the voice */
          const then = s.data.auto_next ? ()=>{ autoKey = key; autoGo(key, ()=>{ autoNext = key; _sna.apply(self, args); }); } : null;
          guard(()=> fireThenGo(s, key, then));
        }
        return;
      }
      if(on && autoKey === key && autoNext !== key) return;   /* auto_next pages: no → while it moves on by itself */
      if(on && s && s.data && s.data.auto_next && !REWARD[s.id] && shownKey !== key){   /* [v9-next-teach] T3: no reward, on by itself */
        shownKey = key; autoKey = key;
        const args = arguments, self = this;
        autoGo(key, ()=>{ autoNext = key; _sna.apply(self, args); });
        return;
      }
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
      /* [v9-ghost] the same ghost as every other drag hint (ghost_v9.js): the card's see-through copy and the hand together */
      if(window.V9GH && typeof V9GH.fly === "function"){
        seat.classList.add("v9-demo-target");
        const run = V9GH.fly(tile, seat, { dur:2600 });
        if(run){ run.done.then(()=> seat.classList.remove("v9-demo-target")); return; }
        seat.classList.remove("v9-demo-target");
      }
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

  /* ------------------------------------------------------------------ 5. (removed, [v9-ready] the user 2026-12-30 «जब तक वो
     क्लिकेबल नहीं है तब तक वो ऐसे बिहेव ना करे कि वो क्लिकेबल है … माउस ओवर या क्लिक करूँ … तब तक वो कुछ ना हो»): a tap on a card
     while it could not be answered used to make that card dip («wait»). Now nothing at all happens - see swr_qa_v9.js [v9-ready]. */

  /* ------------------------------------------------------------------ 6. [v9-tap-only] the user 2026-12-31: «G3 और G8 में ड्रैग
     केवल रहे … बाकी सारी स्लाइड … टैपेबल वाला हो, ड्रैगेबल वाला ना हो» (data.tap_only; the engine side is sme3_patches.lesson).
     A right card that a TAP sends to its place looks as a dropped one did (dragfx_v9.js 2.): the card itself is hidden at
     once and the engine's flying copy, card-sized, carries it in - so no second card is left behind for the flight.
     A wrong tap is dragfx's (it hides that flight and wiggles the card): left alone here. V9TAP.fly: the same, for the
     demos' tap (D1, T3). */
  const tapOnly = ()=>{ const s = slideNow(); return !!(s.data && s.data.tap_only); };
  function tapFly(sc, card){
    if(!sc || !card || !document.body.classList.contains("v9-pastel")) return;
    const fl = sc.querySelectorAll(".rp-fly:not(.df-hide)"), f = fl[fl.length - 1];
    if(!f || f.classList.contains("df-card")) return;
    f.classList.add("df-card");
    f.style.width = card.offsetWidth + "px"; f.style.height = card.offsetHeight + "px";
    card.classList.add("df-held");
    setTimeout(()=> card.classList.remove("df-held"), 3000);
  }
  window.V9TAP = { fly: (sc, card)=> guard(()=> tapFly(sc, card)) };
  let tapPre = null;
  window.addEventListener("click", (e)=> guard(()=>{
    tapPre = null;
    const t = e.target && e.target.closest && e.target.closest("#stage .cb-scene.pz:not(.nb-ghost) .cb-opt");
    if(!t || !tapOnly()) return;
    const sc = t.closest(".cb-scene.pz");
    tapPre = { t, sc, n: sc.querySelectorAll(".rp-fly").length };
  }), true);
  window.addEventListener("click", ()=> guard(()=>{
    const p = tapPre; tapPre = null;
    if(!p || !p.sc.isConnected || p.t.classList.contains("df-nowig")) return;   /* df-nowig: dragfx's wrong answer */
    if(p.sc.querySelectorAll(".rp-fly").length > p.n) tapFly(p.sc, p.t);
  }), false);

  /* ------------------------------------------------------------ 7. [v9-gm-room] the card game's cover room, full screen
     The user 2026-12-31: «i want use full screen» (the room stopped at the game's 16:9 box; the bands beside it showed
     the table). The game page is see-through in the lesson, so the room is painted HERE, on the lesson's own page
     (over the whole window, like the table), and shows through the game's box with no seam. game_swiftee_v9.js asks for
     it: "on" while its cover plays, "up" when Swiftee has gone (the room slides up, as the wordmark does in the game,
     and the table is under it), "off" at the end. The look: sme3_v9.css 7. Only the card game's own frame is heard;
     if the page leaves the game, the room goes. */
  (function gmRoom(){
    const root = document.documentElement;
    new Image().src = "assets/Images/gm_cover_room.webp";
    let dog = 0;
    const off = ()=>{ root.classList.remove("v9-gmroom", "v9-gmroom-up"); root.style.removeProperty("--v9gmroom-ms"); clearInterval(dog); dog = 0; };
    const fromGame = (src)=> [...document.querySelectorAll("iframe")].some(f => { try{ return f.contentWindow === src; }catch(e){ return false; } });
    addEventListener("message", (e)=> guard(()=>{
      const m = e.data;
      if(!m || m.type !== "v9-gmroom" || !fromGame(e.source)) return;
      if(m.ev === "on" && slideNow().type === "IFRAME_GAME"){
        root.classList.remove("v9-gmroom-up"); root.classList.add("v9-gmroom");
        clearInterval(dog); dog = setInterval(()=>{ if(slideNow().type !== "IFRAME_GAME") off(); }, 400);
      } else if(m.ev === "up" && root.classList.contains("v9-gmroom")){
        root.style.setProperty("--v9gmroom-ms", Math.max(0, +m.ms || 1000) + "ms");
        root.classList.add("v9-gmroom-up");
      } else if(m.ev === "off") off();
    }));
  })();
})();
