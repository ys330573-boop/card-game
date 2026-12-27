  /* ================================================================================================
     «केबल कार» — HI03H02_L02_S01 · समान अर्थ वाले शब्द (पर्यायवाची) · v3b, 2026-12-11.
     THEME = the user's own Saman_Arth_Cable_Car_Source, copied value for value (its CSS was written
     for a 1600×900 stage; every number here is × 0.8333 for our 1333×750 stage). Colours unchanged.
     CONTENT, VO and LOGIC = this lesson's card + this engine (makeHints / revealHand / sayLocked …).
     Active only when CARD.look === "cable": it replaces the four setu modules and the landing.

     LAYOUT (the user's ruling 2026-12-11)
       header  : the engine header (स्विफ्टी in a circle + speaker + pill) on EVERY screen, tutorial too
       cable   : y 162, towers at both edges (theme .line / .tower)
       cabins  : SQUARE 300×300, hanging from the cable, aligned to the top, centred across the screen
                 top window = the picture + the word you know; lower window(s) = its same-meaning seats
       sentence: hangs beside the cabin on a framed glass board (two clamps on the cable)
       words   : a row of theme tickets just above the आगे button (theme .options, y 543) —
                 dragged UP into the cabin, or tapped
       feedback: the theme's ✓ line under the tickets (y 635); shown text is always spoken
     MOTION/SFX: cabins arrive from the left (theme .67 s), ride off to the right on आगे (theme 1.75 s,
       sway); cable whirr · dock clunk · ding-ding bell; engine tap / correct / wrong.
     CAPTURE RULE: every screen is authored SETTLED; the live chain hides with "*seq-hidden*".
     ================================================================================================ */
  const CABLE = ()=> !!(typeof CARD === "object" && CARD && CARD.look === "cable");
  if(CABLE()){
  try { document.documentElement.classList.add("look-cable"); } catch(e){}
  const cbMood = (m)=>{ if(typeof setSwMood === "function") setSwMood(m); };
  const cbSay = (src, cb)=>{ if(src) say(src, cb || (()=>{})); else if(cb) cb(); };
  const cbReduced = ()=>{ try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch(e){ return false; } };
  const COLORS = ["cb-orange", "cb-teal", "cb-purple", "cb-blue"];
  const S = 300;                       /* one cabin size everywhere: square */
  const HANGER = '<div class="cb-hanger"><svg viewBox="0 0 110 100" aria-hidden="true"><defs><linearGradient id="cbMetal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d7e4ea"/><stop offset=".4" stop-color="#8cabb9"/><stop offset="1" stop-color="#456375"/></linearGradient></defs><rect x="17" y="0" width="76" height="26" rx="9" fill="url(#cbMetal)" stroke="#344f63" stroke-width="3"/><circle cx="33" cy="13" r="8" fill="#546c7a" stroke="#e1edf0" stroke-width="2"/><circle cx="77" cy="13" r="8" fill="#546c7a" stroke="#e1edf0" stroke-width="2"/><path d="M43 26H67V52L87 74V91H23V74L43 52Z" fill="url(#cbMetal)" stroke="#344f63" stroke-width="3" stroke-linejoin="round"/><path d="M49 29V57L32 77" fill="none" stroke="#e2f0f2" stroke-width="3" stroke-linecap="round"/><circle cx="55" cy="76" r="6" fill="#4d6a7c" stroke="#e0edf0" stroke-width="2"/></svg></div>';
  const GHOST = '<svg class="cb-ghost" viewBox="0 0 48 54" aria-hidden="true"><path d="M13 29V8C13 0 23 0 23 8V22C26 14 32 17 32 24C35 19 41 21 41 28V38C41 47 36 52 25 52C18 52 12 47 8 40L2 31C-1 25 6 22 13 29Z" fill="white" stroke="#466e8a" stroke-width="2"/></svg>';

  /* ---------------------------------------------------------------- sound */
  const cbTone = (f, w, d, v)=>{ if(typeof _tone === "function") _tone(f, w, d, v); };
  function sfxCable(dur){
    try {
      const c = (typeof _ac === "function") ? _ac() : null; if(!c) return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(68, t); o.frequency.linearRampToValueAtTime(104, t + dur * 0.5); o.frequency.linearRampToValueAtTime(78, t + dur);
      f.type = "lowpass"; f.frequency.value = 380;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.12);
      g.gain.setValueAtTime(0.045, t + Math.max(0.15, dur - 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f).connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch(e){}
  }
  const sfxDock = ()=> cbTone([170, 115], "sine", 0.18, 0.09);
  const sfxBell = ()=> cbTone([1318, 1318], "sine", 0.55, 0.055);
  const sfxBoard = ()=> cbTone([620, 880], "sine", 0.16, 0.07);

  /* ---------------------------------------------------------------- the scene */
  function clearScenes(){ document.querySelectorAll(".cb-scene").forEach(n => n.remove()); }
  (function wrapMountCable(){
    try {
      if(typeof mountSlide !== "function" || mountSlide.__cable) return;
      const orig = mountSlide;
      const w = function(i){ clearScenes(); return orig.apply(this, arguments); };
      w.__cable = true; mountSlide = w;
    } catch(e){}
  })();
  function scene(slide, cls){
    clearScenes();
    const sc = document.createElement("div");
    sc.className = "cb-scene pz " + (cls || "");   /* v5: the PUZZLE look (the user's sample, 2026-12-14) */
    sc.innerHTML = '<span class="cb-tower"></span><span class="cb-tower cb-right"></span><span class="cb-line"></span>' +
                   '<div class="cb-cars"></div><div class="cb-station"><div class="cb-awn"></div><div class="cb-opts"></div></div><div class="cb-fb" role="status"></div>';
    const si = document.querySelector("#stage .stage-inner") || document.getElementById("stage");
    si.insertBefore(sc, si.firstChild);
    return { sc: sc, cars: sc.querySelector(".cb-cars"), opts: sc.querySelector(".cb-opts"), fb: sc.querySelector(".cb-fb") };
  }
  /* theme .option — the word ticket */
  function ticketEl(w){
    const t = document.createElement("div");
    t.className = "cb-opt pz-piece pz-opt";
    t.dataset.t = "ring";
    t.innerHTML = '<span class="pz-ring" aria-hidden="true"></span><span class="cb-opt-in"><b class="cb-ow ink-glyph">' + w + "</b></span>";
    return t;
  }
  /* theme .glass with a word; a seat also carries the theme socket «?» for its empty state */
  const wordBox = (w)=> '<span class="cb-wbox"><strong class="cb-w ink-glyph">' + (w == null ? "" : w) + "</strong></span>";
  /* every same-meaning word sits WITH the cabin's picture (the user's ruling 2026-12-14: the picture is the
     reference for the meaning, on all screens); a wrong word (.is-bad) shows no picture */
  const seatPic = (img, emoji)=> (img || emoji) ? '<span class="cb-spic">' + imgOrEmoji(img, emoji, "cb-spic-i", "cb-semoji") + "</span>" : "";
  function seatEl(w, pic){
    const s = document.createElement("div");
    s.className = "cb-glass cb-seat" + (w == null ? " is-empty" : "");
    s.innerHTML = (pic || "") + wordBox(w) + '<span class="cb-socket">?</span>';
    return s;
  }
  /* v5 PUZZLE (the user's sample 2026-12-14): one meaning = one ROW of jigsaw pieces on a wooden board —
     [picture] → [word] → [empty «?» slot(s)]. The child drags a hanging piece up into the slot; it clicks in.
     o = {img, emoji, word, seats:[word|null], picOnly}. Keeps the old hooks: c.__top (the word piece), c.__seats. */
  function cabinEl(o){
    const c = document.createElement("div");
    const n = o.seats ? o.seats.length : 0;
    c.className = "cb-car pz-row" + (o.picOnly ? " cb-piconly" : "") + (n > 1 ? " cb-two" : "");
    const pic = (o.img || o.emoji) ? imgOrEmoji(o.img, o.emoji, "cb-pic", "cb-pemoji") : "";
    c.innerHTML = '<div class="pz-piece pz-pic" data-r="tab"><span class="pz-spark pz-spark-l" aria-hidden="true"></span>' + pic + "</div>" +
      (o.picOnly ? "" : '<div class="pz-piece pz-word cb-glass cb-top" data-l="blank"' + (n ? ' data-r="tab"' : "") + '><span class="pz-hook" aria-hidden="true"></span>' + wordBox(o.word) + "</div>");
    const seats = [];
    for(let k = 0; k < n; k++){
      const st = seatEl(o.seats[k], "");
      st.classList.add("pz-piece", "pz-slot");
      st.dataset.l = "blank"; if(k < n - 1) st.dataset.r = "tab";
      st.insertAdjacentHTML("afterbegin", '<span class="pz-hook" aria-hidden="true"></span>');
      c.appendChild(st); seats.push(st);
    }
    c.__top = c.querySelector(".cb-top") || c.querySelector(".pz-pic");
    c.__seats = seats;
    return c;
  }
  /* draw each piece's jigsaw outline (SVG, behind its content): rounded box, a round TAB on the right that
     reaches across the gap into the next piece's BLANK on the left, and a top bump for the hanging pieces */
  const PZ = { r: 24, gap: 14, R: 18, n: 11, k: 8, Rb: 21 };
  function pzPath(W, H, l, r, t){
    const { r: c, gap, R, n, k, Rb } = PZ, cy = H / 2;
    const xa = W + gap + k - Math.sqrt(R * R - n * n);
    const nb = Math.sqrt(Rb * Rb - k * k);
    let d = "M" + c + ",0";
    if(t === "ring"){ const cx = W / 2; d += " H" + (cx - 26) + " Q" + (cx - 24) + ",-18 " + cx + ",-18 Q" + (cx + 24) + ",-18 " + (cx + 26) + ",0"; }
    d += " H" + (W - c) + " Q" + W + ",0 " + W + "," + c;
    if(r === "tab") d += " V" + (cy - n) + " H" + xa + " A" + R + "," + R + " 0 1 1 " + xa + "," + (cy + n) + " H" + W;
    d += " V" + (H - c) + " Q" + W + "," + H + " " + (W - c) + "," + H + " H" + c + " Q0," + H + " 0," + (H - c);
    if(l === "blank") d += " V" + (cy + nb) + " A" + Rb + "," + Rb + " 0 1 0 0," + (cy - nb);
    return d + " V" + c + " Q0,0 " + c + ",0 Z";
  }
  function pzDraw(root){
    const list = root.classList && root.classList.contains("pz-piece") ? [root] : [...root.querySelectorAll(".pz-piece")];
    list.forEach(p => {
      const W = p.offsetWidth, H = p.offsetHeight; if(!W || !H) return;
      let svg = p.querySelector(":scope > .pz-svg");
      if(!svg){ svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "pz-svg"); svg.setAttribute("aria-hidden", "true"); p.insertBefore(svg, p.firstChild); }
      svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("width", W); svg.setAttribute("height", H);
      svg.innerHTML = '<path class="pz-fill" d="' + pzPath(W, H, p.dataset.l, p.dataset.r, p.dataset.t) + '"/>';
    });
  }
  /* shrink a word until it fits its window (long words like चंद्रमा in a narrow seat) */
  function fitWords(root){
    root.querySelectorAll(".cb-w").forEach(w => {
      w.style.fontSize = "";
      const box = w.parentElement, max = box.clientWidth - 6;
      if(max <= 0) return;
      let fs = parseFloat(getComputedStyle(w).fontSize) || 40;
      while(w.scrollWidth > max && fs > 22){ fs -= 2; w.style.fontSize = fs + "px"; }
    });
  }
  function settle(root){ fitWords(root); _glyphs(root); pzDraw(root); }
  function fillSeat(seat, w, cls){
    seat.querySelector(".cb-w").textContent = w;
    seat.classList.remove("is-empty", "is-bad", "is-good", "is-nudge", "cb-seat-seq-hidden");
    if(cls) seat.classList.add(cls);
    seat.classList.remove("cb-pop"); void seat.offsetWidth; seat.classList.add("cb-pop");
    settle(seat);
  }
  function emptySeat(seat){
    seat.querySelector(".cb-w").textContent = "";
    seat.classList.remove("is-bad", "is-good");
    seat.classList.add("is-empty");
  }
  function feedback(fb, text, hidden){
    fb.innerHTML = '<span class="cb-tick">✓</span><span class="cb-fb-t">' + text + "</span>";
    if(hidden) fb.classList.add("cb-fb-seq-hidden");
  }
  /* motion: arrive from the left / ride off to the right (theme timings) */
  function arrive(sc){
    if(cbReduced()) return;
    const cars = sc.querySelector(".cb-cars");
    cars.classList.add("cb-arrive");
    /* v4 simple look: no motion sounds */
    setTimeout(()=> cars.classList.remove("cb-arrive"), 800);
  }
  function depart(sc, then){
    if(sc.__gone) return;
    sc.__gone = true;
    sc.classList.add("cb-departing");
    setTimeout(then, cbReduced() ? 150 : 420);
  }
  function goOn(sc, ft){
    return ()=>{ if(sc.__gone) return; setNavActive(false); depart(sc, ()=> completeSlide(ft)); };
  }
  function flyTo(sc, from, to, w, done){ sfxBoard(); flyCopy(sc, from, to, w, done); }
  /* one press = one answer: a drag ends in a drop AND a click on the same ticket — keep the first */
  function once(fn){ let last = 0; return function(){ const n = Date.now(); if(n - last < 450) return; last = n; return fn.apply(this, arguments); }; }
  const readOpts = (opts, d, done)=> liveSeq(d.options.map((o, i) => ({ clip: clip(o.audio), el: opts[i] })),
    (it)=> it.el.classList.add("is-reading"), done);

  /* ================================================================ SETU_MEET — tutorial (v4, the user's ruling 2026-12-14)
     NO theme while teaching: the engine's own grid box (.tut-card) with स्विफ्टी standing bottom-left, like
     «नाम वाले शब्द». One big picture in the middle glows; the child taps it and a word-bubble pops OUT of the
     picture — first to the LEFT («यह घर है।»), then each same-meaning word to the RIGHT («घर को मकान भी
     कहते हैं।»). After the last word: the meaning line, ✓ chip, rule. Settled by default for the capture
     (every bubble painted); the live chain hides them with *seq-hidden*.
       data: a, b[], img, emoji, audio_a, audio_b[], line, chip?, tap_again   audio: prompt, rule? */
  /* [v8, 2026-12-15] THE MASTER FILE'S HINT LOGIC (binduaurchandrabindu.vercel.app, its QA rulings 2026-12-14/15),
     the user: «हिंट लॉजिक … पूरी फाइल में लगा देना» (not in the card game):
     · rung 2 = a READ-THROUGH: every option still in play says its own word, left to right, and only the one being
       said pops (grows, then settles) in its own colour — then this page's clue line;
     · rung 3 = the wrong options grey out and lock, the right one glows, the hand shows the move (unchanged);
     · after rung 3 the speaker chip AND each idle reminder say the rung-3 line again with the hand back on the answer. */
  function pzWalk(els, clips, done){
    const items = els.map((el, i)=> ({ el, clip: clips[i] }))
      .filter(x => x.el && x.el.isConnected && x.clip && !x.el.classList.contains("cb-out"))
      .sort((a, b)=> a.el.getBoundingClientRect().left - b.el.getBoundingClientRect().left);
    let k = 0;
    (function step(){
      if(k >= items.length){ if(done) done(); return; }
      const it = items[k++];
      it.el.classList.add("pz-say");
      say(it.clip, ()=>{ it.el.classList.remove("pz-say"); setTimeout(step, 220); });
    })();
  }
  function afterRung3(el, slide, line){
    state.replayAudio = ()=>{ if(el && el.isConnected) revealHand(el, slide); if(line) say(line, ()=>{}); };
  }

  SlideModules.SETU_MEET = {
    mount(host, slide){
      noHeadSync(state.idx);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const words = [d.a].concat(d.b), n = words.length;
      const wrap = document.createElement("div");
      wrap.className = "rv-stage rv-n" + n;
      let html = '<div class="rv-pic rv-seq-hidden-tap">' + imgOrEmoji(d.img, d.emoji, "rv-img", "rv-emoji") + '<span class="rv-ring"></span></div>';
      words.forEach((w, i) => {
        const side = i === 0 ? "rv-l" : (n === 2 ? "rv-r" : (i === 1 ? "rv-r rv-up" : "rv-r rv-down"));
        html += '<div class="rv-bub ' + side + ' rv-seq-hidden" data-i="' + i + '"><b class="ink-glyph">' + w + "</b></div>";
      });
      html += d.chip ? '<div class="rv-chip rv-seq-hidden"><span class="cb-tick">✓</span>' + d.chip + "</div>" : "";
      wrap.innerHTML = html;
      host.appendChild(wrap);
      _glyphs(wrap);
      const pic = wrap.querySelector(".rv-pic"), bubs = [...wrap.querySelectorAll(".rv-bub")], chip = wrap.querySelector(".rv-chip");
      state.ownsAudio = true; state.demoRunning = true; setNavActive(false);
      cbMood("teach");
      let k = 0, armed = false, idleT = null, hand = null;
      const clearIdle = ()=>{ clearTimeout(idleT); if(hand){ hand.remove(); hand = null; } };
      const arm = ()=>{ if(!live()) return; armed = true; pic.classList.add("can-tap");
        clearIdle(); idleT = setTimeout(()=>{ if(!live() || !armed) return;
          hand = document.createElement("img"); hand.className = "rv-hand"; hand.src = "assets/UI/nudge_hand_new.svg"; hand.alt = "";
          pic.appendChild(hand); }, 5000); };
      const finish = ()=>{
        if(!live()) return;
        state.demoRunning = false; armed = false; clearIdle(); pic.classList.remove("can-tap");
        state.replayAudio = ()=> sayAll([clip(d.audio_a)].concat(d.audio_b.map(clip), [clip(d.line)]).filter(Boolean), ()=>{});
        $("navBtn").onclick = ()=> completeSlide(true);
        setNavActive(true);
      };
      const after = ()=>{
        wrap.classList.add("is-good"); sparkle(); if(typeof sfxCorrect === "function") sfxCorrect();
        cbSay(clip(d.line), ()=>{ if(!live()) return;
          if(chip){ chip.classList.remove("rv-seq-hidden"); chip.classList.add("rv-on"); }
          cbSay(A(slide, "rule"), ()=> setTimeout(finish, 300));
        });
      };
      const reveal = ()=>{
        if(!armed || !live() || isPlaying) return;
        armed = false; clearIdle(); pic.classList.remove("can-tap");
        if(typeof sfxTap === "function") sfxTap();
        pic.classList.remove("rv-squash"); void pic.offsetWidth; pic.classList.add("rv-squash");
        const i = k++, b = bubs[i];
        b.classList.remove("rv-seq-hidden"); b.classList.add("rv-on", "is-reading"); sfxBoard();
        cbSay(clip(i === 0 ? d.audio_a : d.audio_b[i - 1]), ()=>{ if(!live()) return;
          b.classList.remove("is-reading");
          if(k >= n){ setTimeout(after, 300); return; }
          cbSay(clip(d.tap_again), arm);
        });
      };
      pic.addEventListener("click", reveal);
      pic.classList.remove("rv-seq-hidden-tap"); pic.classList.add("rv-in");
      cbSay(A(slide, "prompt"), arm);
      setTimeout(()=>{ if(live() && state.demoRunning){
        wrap.querySelectorAll('[class*="seq-hidden"]').forEach(e => e.setAttribute("class", e.getAttribute("class").replace(/\S*seq-hidden\S*/g, "").trim()));
        finish(); } }, 90000);
    }
  };

  /* ================================================================ SWAP «बदलकर देखिए» */
  SlideModules.SWAP = {
    mount(host, slide){
      noHeadSync(state.idx);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const ci = d.options.findIndex(o => o.ok);
      const { sc, cars, opts: row, fb } = scene(slide, "cb-swap");
      const cab = cabinEl({ color: "cb-blue", img: d.img, emoji: d.emoji, picOnly: true });
      cars.appendChild(cab);
      const board = document.createElement("div");
      board.className = "cb-board dd-zone pz-piece pz-sent";
      board.dataset.l = "blank";
      board.innerHTML = HANGER + HANGER + '<div class="cb-bd"><div class="cb-glass cb-cap"><div class="cb-sent">' +
        (d.pre ? '<span>' + d.pre + '</span> ' : '') +
        '<span class="cb-slot"><span class="cb-slot-w ink-glyph">' + d.word + '</span></span>' +
        (d.post ? ' <span>' + d.post + '</span>' : '') + '</div></div></div>';
      cars.appendChild(board);
      const slot = board.querySelector(".cb-slot"), slotW = board.querySelector(".cb-slot-w");
      const opts = d.options.map((o, i) => { const t = ticketEl(o.w); t.dataset.i = String(i); row.appendChild(t); return t; });
      if(d.feedback) feedback(fb, d.feedback, true);
      settle(sc);
      state.ownsAudio = true; setNavActive(false);
      arrive(sc);
      const setSlot = (w, cls)=>{
        slotW.textContent = w;
        slot.classList.remove("is-same", "is-diff");
        if(cls) slot.classList.add(cls);
        slot.classList.remove("cb-pop"); void slot.offsetWidth; slot.classList.add("cb-pop");
        _glyphs(slot);
      };
      const showSame = ()=>{ cab.classList.remove("is-muddled"); cab.classList.add("is-same"); };
      const showDiff = ()=>{ cab.classList.remove("is-same"); cab.classList.add("is-muddled"); };
      const reset = ()=>{ cab.classList.remove("is-same", "is-muddled"); setSlot(d.word, null); opts.forEach(p => p.classList.remove("cb-out")); };
      const tryOpt = (i, then)=>{
        const p = opts[i];
        flyTo(sc, p, slot, d.options[i].w, ()=>{
          if(!live()) return;
          p.classList.add("cb-out");
          const ok = !!d.options[i].ok;
          setSlot(d.options[i].w, ok ? "is-same" : "is-diff");
          if(ok){ showSame(); sparkle(); } else { showDiff(); if(typeof sfxWrongSoft === "function") sfxWrongSoft(); }
          if(then) then(ok);
        });
      };

      /* ---------------- the ghost animation: the hand drags the word into the sentence (zero input) */
      if(d.mode === "demo"){
        state.demoRunning = true; cbMood("teach");
        const finish = ()=>{ if(!live()) return;
          state.demoRunning = false;
          state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
          $("navBtn").onclick = goOn(sc, true); setNavActive(true); };
        const end = ()=>{ if(!live()) return;
          cab.classList.add("is-done");
          cbSay(A(slide, "summary"), ()=>{ if(!live()) return;
            if(d.feedback){ fb.classList.remove("cb-fb-seq-hidden"); fb.classList.add("cb-pop"); }
            setTimeout(finish, 300); });
        };
        const ghostDrag = (i, then)=>{
          const p = opts[i];
          p.insertAdjacentHTML("beforeend", GHOST);
          p.classList.add("is-ghost");
          const a = p.getBoundingClientRect(), b = slot.getBoundingClientRect(), z = _sc();
          const dx = (b.left + b.width / 2 - (a.left + a.width / 2)) / z, dy = (b.top + b.height / 2 - (a.top + a.height / 2)) / z;
          setTimeout(()=>{ if(!live()) return;
            p.classList.add("is-dragging");
            p.style.transform = "translate(" + dx + "px," + dy + "px) scale(.92)";
            slot.classList.add("is-hover");
            setTimeout(()=>{ if(!live()) return;
              slot.classList.remove("is-hover");
              p.classList.add("cb-out"); p.style.transform = "";
              const g = p.querySelector(".cb-ghost"); if(g) g.remove();
              sfxBoard();
              setSlot(d.options[i].w, "is-same"); showSame(); sparkle();
              if(typeof sfxCorrect === "function") sfxCorrect();
              then();
            }, cbReduced() ? 200 : 1500);
          }, 600);
        };
        const steps = d.demo || [];
        if(d.ghost){
          cbSay(A(slide, "prompt"), ()=>{ if(!live()) return;
            readOpts(opts, d, ()=>{ if(!live()) return;
              const st = steps[0] || { o: ci };
              let said = false, moved = false;
              const both = ()=>{ if(said && moved) cbSay(clip(st.line), end); };
              cbSay(clip(d.ghost), ()=>{ said = true; both(); });
              ghostDrag(st.o, ()=>{ moved = true; both(); });
            });
          });
        } else {
          let k = 0;
          const step = ()=>{ if(!live()) return;
            if(k >= steps.length){ if(ci >= 0){ setSlot(d.options[ci].w, "is-same"); showSame(); opts[ci].classList.add("cb-out"); } end(); return; }
            const s2 = steps[k++];
            reset();
            setTimeout(()=>{ if(!live()) return;
              opts[s2.o].classList.add("is-reading");
              tryOpt(s2.o, ()=>{ opts[s2.o].classList.remove("is-reading"); cbSay(clip(s2.line), ()=> setTimeout(step, 700)); });
            }, 500);
          };
          cbSay(A(slide, "prompt"), ()=>{ if(!live()) return; readOpts(opts, d, ()=> setTimeout(step, 300)); });
        }
        setTimeout(()=>{ if(live() && state.demoRunning){ setSlot(d.options[ci].w, "is-same"); showSame();
          opts.forEach(p => p.classList.add("cb-out")); fb.classList.remove("cb-fb-seq-hidden"); finish(); } }, 70000);
        return;
      }

      /* ---------------- guided ghost-tap (kept for other lessons; this lesson uses the ghost animation) */
      if(d.mode === "guided"){
        let armed = false;
        state.replayAudio = ()=> say(clip(d.ask), ()=>{});
        const answer = once((i)=>{
          if(!armed || state.locked || isPlaying) return;
          if(i !== ci){ shakeEl(opts[i], "cb-shake"); sayLocked(sc, clip(d.early), ()=>{}); return; }
          armed = false; state.locked = true;
          if(typeof stopNudge === "function") stopNudge();
          opts[i].classList.remove("is-nudge");
          if(typeof sfxTap === "function") sfxTap();
          tryOpt(i, ()=>{
            if(typeof sfxCorrect === "function") sfxCorrect();
            cab.classList.add("is-done"); cbMood("celebrate");
            SwiftPAL.emit("setu_swap", { slide_id: slide.id, phase: slide.phase, word: d.options[i].w, first_try: true, guided: true });
            cbSay(clip(d.explain), ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = goOn(sc, true); });
          });
        });
        opts.forEach((p, i) => { p.onclick = ()=> answer(i); makeDraggable(p, (zone)=>{ if(zone === board) answer(i); }, {}); });
        cbSay(A(slide, "prompt"), ()=>{ if(!live()) return;
          readOpts(opts, d, ()=>{ if(!live()) return;
            opts.forEach((p, i) => { if(i !== ci) p.classList.add("is-frozen"); });
            opts[ci].classList.add("is-nudge");
            revealHand(opts[ci], Object.assign({}, slide, { data: Object.assign({}, d, { hint3_hand: true }) }));
            cbSay(clip(d.ask), ()=>{ armed = true; });
          });
        });
        return;
      }

      /* ---------------- test: the 3-rung ladder */
      let armed = false;
      state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
      const hints = makeHints(slide, {
        host: sc, scope: ()=> "_",
        shake: (k, i)=> shakeEl(opts[i], "cb-shake"),
        hint2: (k, i, done)=> pzWalk(opts, d.options.map(o => clip(o.audio)), ()=> say(A(slide, "hint2"), done)),
        reveal: (k, i, done)=>{
          opts.forEach((p, n) => { if(n !== ci) p.classList.add("is-frozen"); });
          opts[ci].classList.add("is-nudge"); slot.classList.add("is-nudge");
          revealHand(opts[ci], slide);
          afterRung3(opts[ci], slide, A(slide, "hint3") || A(slide, "hint2"));
          say(A(slide, "hint3") || A(slide, "hint2"), done);
        },
        idle: ()=> pulseIdle(row)
      });
      const answer = once((i)=>{
        if(!armed || state.locked || isPlaying || state.revealing) return;
        const p = opts[i];
        if(i !== ci && hints.revealed()){ shakeEl(p, "cb-shake"); return; }
        hints.touch();
        if(typeof sfxTap === "function") sfxTap();
        armed = false;
        if(i === ci){
          const silent = hints.revealed();
          state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
          state.locked = true; hints.stop();
          if(typeof stopNudge === "function") stopNudge();
          p.classList.remove("is-nudge"); slot.classList.remove("is-nudge");
          opts.forEach((x, n) => { if(n !== ci) x.classList.add("is-done-other"); });
          tryOpt(i, ()=>{
            if(typeof sfxCorrect === "function") sfxCorrect();
            cab.classList.add("is-done"); cbMood("celebrate");
            SwiftPAL.emit("setu_swap", { slide_id: slide.id, phase: slide.phase, word: d.options[i].w,
              first_try: hints.total() === 0, attempts: hints.total() + 1, latency_ms: Date.now() - state.slideStart });
            const unlock = ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = goOn(sc, hints.total() === 0); };
            if(silent) setTimeout(unlock, 900); else say(A(slide, "correct"), unlock);
          });
        } else {
          lockInput(sc, true);
          tryOpt(i, ()=>{
            setTimeout(()=>{ if(!live()) return; reset(); lockInput(sc, false); armed = true; hints.wrong("_", i); }, 1300);
          });
        }
      });
      opts.forEach((p, i) => { p.onclick = ()=> answer(i); makeDraggable(p, (zone)=>{ if(zone === board) answer(i); }, {}); });
      cbSay(A(slide, "prompt"), ()=>{ if(!live()) return; readOpts(opts, d, ()=>{ if(!live()) return; armed = true; hints.arm(); }); });
    }
  };

  /* ================================================================ PLANK_PICK — one cabin, one empty seat */
  SlideModules.PLANK_PICK = {
    mount(host, slide){
      noHeadSync(state.idx);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const ci = d.options.findIndex(o => o.ok);
      const { sc, cars, opts: row } = scene(slide, "cb-pick");
      const cab = cabinEl({ color: COLORS[state.idx % 3], img: d.img, emoji: d.emoji, word: d.word, seats: [null] });
      cab.classList.add("dd-zone");
      cars.appendChild(cab);
      const seat = cab.__seats[0];
      const opts = d.options.map(o => { const t = ticketEl(o.w); row.appendChild(t); return t; });
      settle(sc);
      state.ownsAudio = true; setNavActive(false);
      state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
      arrive(sc);
      /* ---------------- v4 D1 — before the guided screens a ghost hand shows how to place a word (zero input) */
      if(d.mode === "demo"){
        state.demoRunning = true; cbMood("teach");
        opts.forEach(p => p.classList.add("is-frozen-demo"));
        const finish = ()=>{ if(!live()) return;
          state.demoRunning = false;
          state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
          $("navBtn").onclick = goOn(sc, true); setNavActive(true); };
        const ghostDrag = (then)=>{
          const p = opts[ci];
          p.insertAdjacentHTML("beforeend", GHOST); p.classList.add("is-ghost");
          const a = p.getBoundingClientRect(), b = seat.getBoundingClientRect(), z = _sc();
          const dx = (b.left + b.width / 2 - (a.left + a.width / 2)) / z, dy = (b.top + b.height / 2 - (a.top + a.height / 2)) / z;
          setTimeout(()=>{ if(!live()) return;
            p.classList.add("is-dragging"); p.style.transform = "translate(" + dx + "px," + dy + "px) scale(.92)";
            seat.classList.add("is-nudge");
            setTimeout(()=>{ if(!live()) return;
              seat.classList.remove("is-nudge");
              p.classList.add("cb-out"); p.style.transform = "";
              const g = p.querySelector(".cb-ghost"); if(g) g.remove();
              sfxBoard();
              fillSeat(seat, d.options[ci].w, "is-good"); cab.__top.classList.add("is-good"); cab.classList.add("is-done");
              opts.forEach((x, n) => { if(n !== ci) x.classList.add("is-done-other"); });
              sparkle(); if(typeof sfxCorrect === "function") sfxCorrect();
              then();
            }, cbReduced() ? 200 : 1600);
          }, 600);
        };
        cbSay(A(slide, "prompt"), ()=>{ if(!live()) return;
          cab.__top.classList.add("is-reading");
          cbSay(clip(d.audio_word), ()=>{ if(!live()) return; cab.__top.classList.remove("is-reading");
            readOpts(opts, d, ()=>{ if(!live()) return;
              let said = false, moved = false;
              const both = ()=>{ if(said && moved) cbSay(A(slide, "summary"), ()=> setTimeout(finish, 300)); };
              cbSay(A(slide, "ghost"), ()=>{ said = true; both(); });
              ghostDrag(()=>{ moved = true; both(); });
            });
          });
        });
        setTimeout(()=>{ if(live() && state.demoRunning){ fillSeat(seat, d.options[ci].w, "is-good"); opts[ci].classList.add("cb-out"); finish(); } }, 60000);
        return;
      }
      let armed = false;
      const hints = makeHints(slide, {
        host: sc, scope: ()=> "_",
        shake: (k, i)=> shakeEl(opts[i], "cb-shake"),
        hint2: (k, i, done)=> pzWalk(opts, d.options.map(o => clip(o.audio)), ()=> say(A(slide, "hint2"), done)),
        reveal: (k, i, done)=>{
          opts.forEach((p, n) => { if(n !== ci) p.classList.add("is-frozen"); });
          opts[ci].classList.add("is-nudge"); seat.classList.add("is-nudge");
          revealHand(opts[ci], slide);
          afterRung3(opts[ci], slide, A(slide, "hint3") || A(slide, "hint2"));
          say(A(slide, "hint3") || A(slide, "hint2"), done);
        },
        idle: ()=> pulseIdle(row)
      });
      const answer = once((i)=>{
        if(!armed || state.locked || isPlaying || state.revealing) return;
        const p = opts[i];
        if(i !== ci && hints.revealed()){ shakeEl(p, "cb-shake"); return; }
        hints.touch();
        if(typeof sfxTap === "function") sfxTap();
        if(i === ci){
          const silent = hints.revealed();
          state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
          state.locked = true; hints.stop(); armed = false;
          if(typeof stopNudge === "function") stopNudge();
          p.classList.remove("is-nudge", "is-reading"); seat.classList.remove("is-nudge");
          opts.forEach((x, n) => { if(n !== ci) x.classList.add("is-done-other"); });
          flyTo(sc, p, seat, d.options[i].w, ()=>{
            if(!live()) return;
            p.classList.add("cb-out");
            fillSeat(seat, d.options[i].w, "is-good"); cab.__top.classList.add("is-good");
            cab.classList.add("is-done");
            sparkle(); if(typeof sfxCorrect === "function") sfxCorrect();
            cbMood("celebrate");
          });
          SwiftPAL.emit("setu_pick", { slide_id: slide.id, phase: slide.phase, word: d.options[i].w, value: true,
            first_try: hints.total() === 0, attempts: hints.total() + 1, latency_ms: Date.now() - state.slideStart });
          const unlock = ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = goOn(sc, hints.total() === 0); };
          if(silent) setTimeout(unlock, 1400); else setTimeout(()=> live() && say(A(slide, "correct"), unlock), 500);
        } else {
          /* the word tries the seat, does not fit (theme .bad), and goes back to the row */
          lockInput(sc, true);
          flyTo(sc, p, seat, d.options[i].w, ()=>{
            if(!live()) return;
            fillSeat(seat, d.options[i].w, "is-bad");
            cab.classList.remove("cb-no"); void cab.offsetWidth; cab.classList.add("cb-no");
            if(typeof sfxWrongSoft === "function") sfxWrongSoft();
            setTimeout(()=>{ if(!live()) return;
              emptySeat(seat); cab.classList.remove("cb-no");
              shakeEl(p, "cb-shake");
              lockInput(sc, false);
              hints.wrong("_", i);
            }, 900);
          });
        }
      });
      opts.forEach((p, i) => { p.onclick = ()=> answer(i); makeDraggable(p, (zone)=>{ if(zone === cab) answer(i); }, {}); });
      cbSay(A(slide, "prompt"), ()=>{ if(!live()) return;
        cab.__top.classList.add("is-reading");
        cbSay(clip(d.audio_word), ()=>{ if(!live()) return; cab.__top.classList.remove("is-reading");
          readOpts(opts, d, ()=>{ if(!live()) return; armed = true; hints.arm(); }); });
      });
    }
  };

  /* ================================================================ PAIR_BRIDGE — drag every word into its cabin */
  SlideModules.PAIR_BRIDGE = {
    mount(host, slide){
      noHeadSync(state.idx);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const { sc, cars, opts: row } = scene(slide, "cb-pairs cb-n" + d.rows.length);
      const cabs = d.rows.map((r, k) => {
        const seats = []; for(let c = 0; c < (r.cap || 1); c++) seats.push(null);
        const c = cabinEl({ color: COLORS[k % 3], img: r.img, emoji: r.emoji, word: r.word, seats: seats });
        c.classList.add("dd-zone"); c.dataset.key = r.key; c.dataset.row = String(k);
        cars.appendChild(c);
        return c;
      });
      const tiles = d.planks.map((c, i) => { const t = ticketEl(c.w); t.dataset.idx = String(i); row.appendChild(t); return t; });
      settle(sc);
      state.ownsAudio = true; setNavActive(false);
      state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
      arrive(sc);
      const need = d.planks.map((c, i) => (c.bin ? i : -1)).filter(i => i >= 0);
      const placed = new Set();
      let guide = -1, guideCab = null, armed = false;
      const freeSeat = (cab)=> cab.__seats.find(s => s.classList.contains("is-empty"));
      const cabFor = (key)=> cabs.find(c => c.dataset.key === key && freeSeat(c));
      const unguide = ()=>{
        guide = -1; guideCab = null;
        tiles.forEach(t => t.classList.remove("is-frozen", "is-nudge"));
        sc.querySelectorAll(".cb-seat.is-nudge").forEach(s => s.classList.remove("is-nudge"));
      };
      const hints = makeHints(slide, {
        host: sc,
        scope: (k)=> String(k),
        shake: (k)=> shakeEl(tiles[k], "cb-shake"),
        hint2: (k, t, done)=>{
          const left = d.planks.map((c, i)=> i).filter(i => !placed.has(i));
          pzWalk(left.map(i => tiles[i]), left.map(i => clip(d.planks[i].audio)), ()=> say(A(slide, "hint2"), done));
        },
        reveal: (k, t, done)=>{
          const pre = [];
          let tgt = k;
          if(!d.planks[k].bin){
            if(d.planks[k].keep) pre.push(clip(d.planks[k].keep));
            tgt = need.find(i => !placed.has(i));
          }
          if(tgt == null){ sayAll(pre, done); return; }
          const cab = cabFor(d.planks[tgt].bin);
          guide = tgt; guideCab = cab;
          tiles.forEach((el, i) => { if(i !== tgt && !placed.has(i)) el.classList.add("is-frozen"); });
          tiles[tgt].classList.add("is-nudge");
          if(cab){ const s = freeSeat(cab); if(s) s.classList.add("is-nudge"); }
          revealHand(tiles[tgt], slide);
          afterRung3(tiles[tgt], slide, clip(d.planks[tgt].reveal));
          sayAll(pre.concat([clip(d.planks[tgt].reveal)]), done);
        },
        idle: ()=> pulseIdle(row)
      });
      function place(i, cab){
        const t = tiles[i], seat = freeSeat(cab);
        if(!seat) return;
        placed.add(i);
        t.classList.add("cb-out");
        seat.classList.remove("is-empty"); seat.classList.add("is-pending");
        flyTo(sc, t, seat, d.planks[i].w, ()=>{ seat.classList.remove("is-pending"); fillSeat(seat, d.planks[i].w, "is-good");
          if(cab.__seats.every(s => s.classList.contains("is-good"))){ cab.classList.add("is-done", "filled"); cab.__top.classList.add("is-good"); }
        });
      }
      function onDrop(cab, tile){
        if(!armed || state.locked || state.revealing) return;
        if(!cab.classList.contains("cb-car")) return;
        const i = +tile.dataset.idx, c = d.planks[i];
        if(placed.has(i)) return;
        if(guide >= 0 && (i !== guide || (guideCab && cab.dataset.key !== guideCab.dataset.key))){ shakeEl(tile, "cb-shake"); return; }
        hints.touch();
        if(c.bin && c.bin === cab.dataset.key && freeSeat(cab)){
          const wasGuided = (guide === i) || hints.revealed(String(i));
          if(wasGuided) state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
          unguide();
          if(typeof stopNudge === "function") stopNudge();
          place(i, cab);
          sparkle();
          SwiftPAL.emit("setu_pair_item", { slide_id: slide.id, word: c.w, first_try: hints.at(String(i)) === 0 });
          if(need.every(m => placed.has(m))){
            state.locked = true; hints.stop();
            if(typeof sfxCorrect === "function") setTimeout(sfxCorrect, 450);
            cbMood("celebrate");
            tiles.forEach((el, m) => { if(!placed.has(m)) el.classList.add("is-done-other"); });
            SwiftPAL.emit("setu_pair_complete", { slide_id: slide.id, phase: slide.phase, value: true,
              first_try: hints.total() === 0, attempts: hints.total() + 1, latency_ms: Date.now() - state.slideStart });
            const unlock = ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = goOn(sc, hints.total() === 0); };
            if(wasGuided) setTimeout(unlock, 1200); else setTimeout(()=> live() && say(clip(c.correct), unlock), 500);
          } else if(!wasGuided){
            sayLocked(sc, clip(c.correct), ()=>{});
          }
        } else {
          cab.classList.remove("cb-no"); void cab.offsetWidth; cab.classList.add("cb-no");
          setTimeout(()=> cab.classList.remove("cb-no"), 600);
          if(typeof sfxWrongSoft === "function") sfxWrongSoft();
          hints.wrong(i, i);
        }
      }
      tiles.forEach((t, i) => {
        makeDraggable(t, onDrop, {
          onTap: ()=>{ if(armed && !state.locked && !isPlaying && !state.revealing && !placed.has(i)) sayLocked(sc, clip(d.planks[i].audio), ()=>{}); }
        });
      });
      lockInput(sc, true);
      const rowItems = d.rows.map((r, k) => ({ clip: clip(r.audio), el: cabs[k].__top }));
      const tkItems = d.planks.map((c, i) => ({ clip: clip(c.audio), el: tiles[i] }));
      const open = ()=>{ if(!live()) return; lockInput(sc, false); armed = true; hints.arm(); };
      say(A(slide, "prompt"), ()=> live() && liveSeq(rowItems.concat(tkItems), (it)=> it.el.classList.add("is-reading"), open));
      setTimeout(()=>{ if(live() && !armed) open(); }, 40000);
    }
  };

  /* ================================================================ TITLE (the «नाम वाले शब्द» landing) + CELEBRATION (theme finish)
     Title = the engine start card exactly like HI03H05_L02_S01: ✦ title ✦, standing स्विफ्टी, round ▶ — with the
     rope swapped for a cable carrying TWO theme cabins (picture + its two same-meaning words). */
  const heroCar = (c)=>{
    const p = c.img ? '<img class="cl-hw cl-l" src="assets/Images/' + c.img + '.png" alt=""><img class="cl-hw cl-r" src="assets/Images/' + c.img + '.png" alt="">' : "";
    return '<div class="cl-car"><img class="cl-shell" src="assets/Images/cable_cabin.svg" alt="">' + p + "</div>";
  };
  const heroRow = (cells)=> '<span class="cl-line"></span><div class="cl-cabins">' + (cells || []).map(heroCar).join("") + "</div>";
  const titleCab = (c, k)=>{
    const words = (c.words || []).map(w => '<div class="cb-glass cb-seat">' + wordBox(w) + "</div>").join("");   /* v8: no repeated picture */
    return '<div class="lt-float" style="animation-delay:' + (0.3 + k * 0.6) + 's">' +
      '<div class="cb-car ' + COLORS[k % 3] + ' lt-car" style="--s:236px">' + HANGER +
      '<div class="cb-body"><div class="cb-win"><div class="cb-glass cb-top">' + imgOrEmoji(c.img, c.emoji, "cb-pic", "cb-pemoji") + "</div>" +
      '<div class="cb-row">' + words + "</div></div></div></div></div>";
  };
  function renderCableLanding(){
    const hero = CARD.landing_hero, el = document.getElementById("sgHero");
    if(!hero || hero.kind !== "cable" || !el || el.dataset.cable) return;
    el.dataset.cable = "1";
    el.innerHTML = '<div class="lt-box"><span class="lt-line"></span>' + (hero.cells || []).slice(0, 2).map(titleCab).join("") + "</div>";
    el.classList.add("show", "lr-show", "lt-show");
    settle(el);
    const content = el.closest && el.closest(".sg-content");
    if(content) content.classList.add("has-hero", "lr-content");
    const t = document.getElementById("sgTitle"); if(t) t.classList.add("lr-title");
    const b = document.getElementById("sgBtn");
    if(b && !b.dataset.play){
      b.dataset.play = "1";
      b.classList.add("lr-play");
      b.setAttribute("aria-label", "पाठ शुरू करें");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10.2-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.9 3.9 8 4.4 8 5.2z"/></svg>';
    }
    const end = document.getElementById("endScreen");
    if(end && !end.querySelector(".ce-deco")){
      const deco = document.createElement("div");
      deco.className = "ce-deco";
      deco.innerHTML = '<div class="ce-title">' + (hero.end_title || "") + '</div><div class="ce-msg">' + (hero.end_msg || "") + "</div>" +
        '<div class="cl-mascot"><img src="assets/Images/cable_swiftee.webp" alt="स्विफ्टी"></div>';
      end.insertBefore(deco, end.firstChild);
    }
  }
  if(document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", ()=> setTimeout(renderCableLanding, 0));
  else setTimeout(renderCableLanding, 0);
  window.addEventListener("load", renderCableLanding);
  }
