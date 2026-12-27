  /* ================================================================================================
     «शब्द सेतु» v2 — HI03H02_L02_S01 · समान अर्थ वाले शब्द (पर्यायवाची), redesigned 2026-12-08 to the
     Grade 3 MASTER-FILE design system (binduaurchandrabindu + the final G2 games):
       tutorial  the clean whiteboard — white picture cards, big navy words, a painted plank "=" link
       guided    the instruction banner + a full-bleed painted river; painted planks, signboards and
                 stone pillars carry the answers
     Inserted by patch_moti.py after the rope modules, inside the train-module IIFE, so it shares
     say / sayAll / clip / makeHints / revealHand / sayLocked / lockInput / makeDraggable / liveSeq /
     shakeEl / noHeadSync / pop / sparkle. The pedagogy and the hint ladders are unchanged from v1.

       SETU_MEET     tutorial: card A (picture + word), then card B — THE SAME PICTURE, another word —
                     then a plank «=» drops between them. b may hold 2 words (पानी = जल = नीर)
       SWAP          «बदलकर देखिए» — picture left, sentence card right, the word slot is a plank; a
                     plank from the water goes in: same meaning → the picture stays ✓; not → muddled ?
                     mode "demo" (tutorial) · "guided" (ghost-tap) · "test" (3-rung ladder)
       PLANK_PICK    a bridge with one plank missing; picture card above the gap; the near signboard
                     shows the word; tap the same-meaning plank floating in the river → it flies into
                     the gap, the far signboard shows it, स्विफ्टी walks across
       PAIR_BRIDGE   master P1 layout: picture cards on top, a plank gap (between two pillars) under
                     each, planks in the water; drag each plank to its gap; cap 2 = two gaps
       renderSetuLanding   the hero card is the painted broken bridge; two pair-planks bob over it

     CAPTURE RULE: every screen is authored SETTLED; the live chain hides things with classes that
     contain "seq-hidden", which the review capture strips.
     ================================================================================================ */
  const SETU = ()=> !!(typeof CARD === "object" && CARD && CARD.look === "setu");
  try { if(SETU()) document.documentElement.classList.add("look-setu"); } catch(e){}
  const sayQ = (src, cb)=>{ if(src) say(src, cb || (()=>{})); else if(cb) cb(); };
  const WALKER = "assets/UI/start_mascot.webp";
  const mood = (m)=>{ if(typeof setSwMood === "function") setSwMood(m); };
  function unhideAll(root){
    root.querySelectorAll('[class*="seq-hidden"]').forEach(e =>
      e.setAttribute("class", e.getAttribute("class").replace(/\S*seq-hidden\S*/g, "").trim()));
  }
  /* the painted river belongs to the guided setu screens only: every mount clears it, the module sets it */
  function riverBg(on){ const st = document.getElementById("stage"); if(st) st.classList.toggle("su-bg", !!on); }
  (function wrapMountSetu(){
    try {
      if(typeof mountSlide !== "function" || mountSlide.__setu) return;
      const orig = mountSlide;
      const w = function(i){ riverBg(false); return orig.apply(this, arguments); };
      w.__setu = true; mountSlide = w;
    } catch(e){}
  })();

  function plankEl(word, cls){
    const p = document.createElement("div");
    p.className = "su-plank" + (cls ? " " + cls : "");
    p.innerHTML = '<span class="su-plank-word ink-glyph">' + word + "</span>";
    return p;
  }
  function cardEl(word, img, emoji, cls){
    const c = document.createElement("div");
    c.className = "su-card" + (cls ? " " + cls : "");
    c.innerHTML = imgOrEmoji(img, emoji, "su-cimg", "su-cemoji") +
      (word != null ? '<span class="su-cwbox"><span class="su-cword ink-glyph">' + word + "</span></span>" : "") +
      '<span class="su-tick" aria-hidden="true">✓</span>';
    return c;
  }
  function signEl(word, cls){
    const s = document.createElement("div");
    s.className = "su-sign " + (cls || "");
    s.innerHTML = '<span class="su-sword"><span class="su-swg ink-glyph">' + word + "</span></span>";
    return s;
  }
  function pillar(x, y, cls){
    const p = document.createElement("span");
    p.className = "su-pil" + (cls ? " " + cls : "");
    if(x != null){ p.style.left = x + "px"; p.style.top = y + "px"; }
    return p;
  }
  function splashAt(host, el){
    try {
      const hr = host.getBoundingClientRect(), r = el.getBoundingClientRect(), k = hr.width / host.offsetWidth || 1;
      const s = document.createElement("span");
      s.className = "su-splash";
      s.style.left = ((r.left + r.width / 2 - hr.left) / k) + "px";
      s.style.top = ((r.bottom - hr.top) / k) + "px";
      host.appendChild(s);
      setTimeout(()=> s.remove(), 900);
    } catch(e){}
  }

  /* ================================================================ SETU_MEET (tutorial whiteboard) */
  /* data: { a, b:[w…], img, emoji, audio_a, audio_b:[…], line, chip? }   audio: prompt, rule? */
  SlideModules.SETU_MEET = {
    mount(host, slide){
      noHeadSync(state.idx);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const wrap = document.createElement("div");
      wrap.className = "su-stage su-wb" + (d.b.length > 1 ? " su-n3" : "");
      const row = document.createElement("div");
      row.className = "su-wb-row";
      wrap.appendChild(row);
      const cA = cardEl(d.a, d.img, d.emoji, "su-card-a");
      row.appendChild(cA);
      const links = [], cBs = [];
      d.b.forEach((w, i) => {
        const l = plankEl("=", "su-link");
        row.appendChild(l); links.push(l);
        const c = cardEl(w, d.img, d.emoji, "su-card-b");
        row.appendChild(c); cBs.push(c);
      });
      let chip = null;
      if(d.chip){
        chip = document.createElement("div");
        chip.className = "su-chip"; chip.innerHTML = '<span class="ink-glyph">' + d.chip + "</span>";
        wrap.appendChild(chip);
      }
      host.appendChild(wrap);
      _glyphs(wrap);
      state.ownsAudio = true; state.demoRunning = true; setNavActive(false);
      mood("teach");
      /* live chain: hide what the narration reveals */
      cA.classList.add("su-card-seq-hidden");
      cBs.forEach(c => c.classList.add("su-card-seq-hidden"));
      links.forEach(l => l.classList.add("su-link-seq-hidden"));
      if(chip) chip.classList.add("su-chip-seq-hidden");
      const all = [cA].concat(cBs);
      const finish = ()=>{
        if(!live()) return;
        state.demoRunning = false;
        state.replayAudio = ()=> sayAll([clip(d.audio_a)].concat(d.audio_b.map(clip), [clip(d.line), A(slide, "rule")]).filter(Boolean), ()=>{});
        $("navBtn").onclick = ()=> completeSlide(true);
        setNavActive(true);
      };
      const after = ()=>{
        all.forEach(c => { c.classList.remove("is-on"); c.classList.add("is-same"); });
        sparkle(); if(typeof sfxCorrect === "function") sfxCorrect();
        sayQ(clip(d.line), ()=>{ if(!live()) return;
          if(chip){ chip.classList.remove("su-chip-seq-hidden"); chip.classList.add("su-pop"); sparkle(); }
          sayQ(A(slide, "rule"), ()=> setTimeout(finish, 300));
        });
      };
      let k = 0;
      const nextB = ()=>{ if(!live()) return;
        if(k >= d.b.length){ after(); return; }
        const i = k++;
        const c = cBs[i];
        c.classList.remove("su-card-seq-hidden"); c.classList.add("su-pop", "is-on"); pop();
        sayQ(clip(d.audio_b[i]), ()=>{ if(!live()) return;
          c.classList.remove("is-on");
          const l = links[i];
          l.classList.remove("su-link-seq-hidden");
          l.classList.remove("su-drop"); void l.offsetWidth; l.classList.add("su-drop");
          if(typeof sfxPopSoft === "function") sfxPopSoft();
          setTimeout(nextB, 700);
        });
      };
      sayQ(A(slide, "prompt"), ()=>{ if(!live()) return;
        cA.classList.remove("su-card-seq-hidden"); cA.classList.add("su-pop", "is-on"); pop();
        sayQ(clip(d.audio_a), ()=>{ if(!live()) return; cA.classList.remove("is-on"); setTimeout(nextB, 250); });
      });
      setTimeout(()=>{ if(live() && state.demoRunning){ unhideAll(wrap); finish(); } }, 60000);
    }
  };

  /* ================================================================ SWAP («बदलकर देखिए») */
  /* data: { mode, pre, word, post, img, emoji, options:[{w, ok, audio, why?}],
             demo:[{o, line}]  (demo mode), ask/early/explain (guided), hint3_hand }
     audio: prompt, hint1, hint2, hint3, correct, summary? */
  SlideModules.SWAP = {
    mount(host, slide){
      noHeadSync(state.idx);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const ci = d.options.findIndex(o => o.ok);
      const onRiver = d.mode !== "demo";
      if(onRiver) riverBg(true);
      const wrap = document.createElement("div");
      wrap.className = "su-stage su-swap" + (onRiver ? " su-on-river" : "");
      wrap.innerHTML =
        '<div class="su-swtop"><div class="su-swpic">' + imgOrEmoji(d.img, d.emoji, "su-swimg", "su-swemoji") +
          '<span class="su-badge su-ok" aria-hidden="true">✓</span><span class="su-badge su-q" aria-hidden="true">?</span></div>' +
        '<div class="su-sentcard"><div class="su-sent">' + (d.pre ? '<span>' + d.pre + '</span> ' : '') +
          '<span class="su-slot"><span class="su-slot-w ink-glyph">' + d.word + '</span></span>' +
          (d.post ? ' <span>' + d.post + '</span>' : '') + '</div></div></div>' +
        '<div class="su-tray"><div class="su-tray-row"></div></div>';
      host.appendChild(wrap);
      const pic = wrap.querySelector(".su-swpic"), slot = wrap.querySelector(".su-slot"),
            slotW = wrap.querySelector(".su-slot-w"), row = wrap.querySelector(".su-tray-row");
      const opts = d.options.map((o, i) => {
        const p = plankEl(o.w, "su-float su-f" + (i + 1));
        p.dataset.i = String(i);
        row.appendChild(p);
        return p;
      });
      _glyphs(wrap);
      state.ownsAudio = true; setNavActive(false);
      const setSlot = (w, cls)=>{
        slotW.textContent = w;
        slot.classList.remove("is-same", "is-diff", "is-orig");
        if(cls) slot.classList.add(cls);
        slot.classList.remove("su-pop"); void slot.offsetWidth; slot.classList.add("su-pop");
        _glyphs(slot);
      };
      const showSame = ()=>{ pic.classList.remove("is-muddled"); pic.classList.add("is-same"); };
      const showDiff = ()=>{ pic.classList.remove("is-same"); pic.classList.add("is-muddled"); };
      const reset = ()=>{ pic.classList.remove("is-same", "is-muddled"); setSlot(d.word, null);
                         opts.forEach(p => p.classList.remove("su-out")); };
      const tryOpt = (i, then)=>{
        const p = opts[i];
        flyCopy(wrap, p, slot, d.options[i].w, ()=>{
          if(!live()) return;
          p.classList.add("su-out");
          const ok = !!d.options[i].ok;
          setSlot(d.options[i].w, ok ? "is-same" : "is-diff");
          if(ok){ showSame(); sparkle(); } else { showDiff(); if(typeof sfxWrongSoft === "function") sfxWrongSoft(); }
          if(then) then(ok);
        });
      };
      const readOpts = (done)=> liveSeq(d.options.map((o, i) => ({ clip: clip(o.audio), el: opts[i] })),
        (it)=> it.el.classList.add("is-reading"), done);

      /* ---------------- demo: zero input */
      if(d.mode === "demo"){
        state.demoRunning = true; mood("teach");
        const steps = d.demo || [];
        const finish = ()=>{ if(!live()) return;
          state.demoRunning = false;
          state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
          $("navBtn").onclick = ()=> completeSlide(true); setNavActive(true); };
        let k = 0;
        const step = ()=>{ if(!live()) return;
          if(k >= steps.length){
            if(ci >= 0){ setSlot(d.options[ci].w, "is-same"); showSame(); opts[ci].classList.add("su-out"); }
            sayQ(A(slide, "summary"), ()=> setTimeout(finish, 300));
            return;
          }
          const st = steps[k++];
          reset();
          setTimeout(()=>{ if(!live()) return;
            opts[st.o].classList.add("is-reading");
            tryOpt(st.o, ()=>{ opts[st.o].classList.remove("is-reading");
              sayQ(clip(st.line), ()=> setTimeout(step, 700)); });
          }, 500);
        };
        sayQ(A(slide, "prompt"), ()=>{ if(!live()) return; readOpts(()=> setTimeout(step, 300)); });
        setTimeout(()=>{ if(live() && state.demoRunning) finish(); }, 70000);
        return;
      }

      /* ---------------- guided: ghost-tap — only the right plank, hand from the start */
      if(d.mode === "guided"){
        let armed = false;
        state.replayAudio = ()=> say(clip(d.ask), ()=>{});
        opts.forEach((p, i) => {
          p.classList.add("is-tappable");
          p.onclick = ()=>{
            if(!armed || state.locked || isPlaying) return;
            if(i !== ci){ shakeEl(p, "su-shake"); sayLocked(host, clip(d.early), ()=>{}); return; }
            armed = false; state.locked = true;
            if(typeof stopNudge === "function") stopNudge();
            p.classList.remove("is-nudge");
            if(typeof sfxTap === "function") sfxTap();
            tryOpt(i, ()=>{
              if(typeof sfxCorrect === "function") sfxCorrect();
              mood("celebrate");
              SwiftPAL.emit("setu_swap", { slide_id: slide.id, phase: slide.phase, word: d.options[i].w, first_try: true, guided: true });
              sayQ(clip(d.explain), ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = ()=> completeSlide(true); });
            });
          };
        });
        sayQ(A(slide, "prompt"), ()=>{ if(!live()) return;
          readOpts(()=>{ if(!live()) return;
            opts.forEach((p, i) => { if(i !== ci) p.classList.add("is-frozen"); });
            opts[ci].classList.add("is-nudge");
            revealHand(opts[ci], Object.assign({}, slide, { data: Object.assign({}, d, { hint3_hand: true }) }));
            sayQ(clip(d.ask), ()=>{ armed = true; });
          });
        });
        return;
      }

      /* ---------------- test: the 3-rung ladder */
      let armed = false;
      state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
      const hints = makeHints(slide, {
        host: host, scope: ()=> "_",
        shake: (k, i)=> shakeEl(opts[i], "su-shake"),
        hint2: (k, i, done)=>{
          const why = d.options[i] && d.options[i].why;
          sayAll([clip(why), A(slide, "hint2")].filter(Boolean), done);
        },
        reveal: (k, i, done)=>{
          opts.forEach((p, n) => { if(n !== ci) p.classList.add("is-frozen"); });
          opts[ci].classList.add("is-nudge");
          revealHand(opts[ci], slide);
          say(A(slide, "hint3") || A(slide, "hint2"), done);
        },
        idle: ()=> pulseIdle(row)
      });
      opts.forEach((p, i) => {
        p.classList.add("is-tappable");
        p.onclick = ()=>{
          if(!armed || state.locked || isPlaying || state.revealing) return;
          if(i !== ci && hints.revealed()){ shakeEl(p, "su-shake"); return; }
          hints.touch();
          if(typeof sfxTap === "function") sfxTap();
          armed = false;
          if(i === ci){
            const silent = hints.revealed();
            state.locked = true; hints.stop();
            if(typeof stopNudge === "function") stopNudge();
            p.classList.remove("is-nudge");
            opts.forEach((x, n) => { if(n !== ci) x.classList.add("is-done-other"); });
            tryOpt(i, ()=>{
              if(typeof sfxCorrect === "function") sfxCorrect();
              mood("celebrate");
              SwiftPAL.emit("setu_swap", { slide_id: slide.id, phase: slide.phase, word: d.options[i].w,
                first_try: hints.total() === 0, attempts: hints.total() + 1, latency_ms: Date.now() - state.slideStart });
              const unlock = ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = ()=> completeSlide(hints.total() === 0); };
              if(silent) setTimeout(unlock, 900); else say(A(slide, "correct"), unlock);
            });
          } else {
            lockInput(host, true);
            tryOpt(i, ()=>{
              setTimeout(()=>{ if(!live()) return;
                reset(); lockInput(host, false); armed = true;
                hints.wrong("_", i);
              }, 1300);
            });
          }
        };
      });
      sayQ(A(slide, "prompt"), ()=>{ if(!live()) return; readOpts(()=>{ if(!live()) return; armed = true; hints.arm(); }); });
    }
  };

  /* ================================================================ PLANK_PICK (river scene, 1333 × 600) */
  /* data: { word, img, emoji, audio_word, options:[{w, ok, audio, why?}], hint3_hand }
     audio: prompt, hint1, hint2, hint3, correct */
  SlideModules.PLANK_PICK = {
    mount(host, slide){
      noHeadSync(state.idx);
      riverBg(true);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const ci = d.options.findIndex(o => o.ok);
      const wrap = document.createElement("div");
      wrap.className = "su-stage su-pick su-full";
      host.appendChild(wrap);
      /* the bridge: two planks, the gap, two planks — on stone pillars — between two signboards */
      [320, 548, 784, 1010].forEach(x => wrap.appendChild(pillar(x - 29, 308)));
      [236, 406, 756, 926].forEach(x => { const p = plankEl("", "su-fixed"); p.style.left = x + "px"; wrap.appendChild(p); });
      const gap = document.createElement("div"); gap.className = "su-gap"; wrap.appendChild(gap);
      const signL = signEl(d.word, "su-sign-l"), signR = signEl("?", "su-sign-r");
      wrap.appendChild(signL); wrap.appendChild(signR);
      const pic = cardEl(null, d.img, d.emoji, "su-picard");
      wrap.appendChild(pic);
      const walker = document.createElement("img");
      walker.className = "su-walker"; walker.src = WALKER; walker.alt = "";
      walker.onerror = ()=>{ walker.style.display = "none"; };
      wrap.appendChild(walker);
      const opts = d.options.map((o, i) => {
        const p = plankEl(o.w, "su-float su-pf" + (i + 1));
        wrap.appendChild(p);
        return p;
      });
      _glyphs(wrap);
      state.ownsAudio = true; setNavActive(false);
      state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
      const readAll = (done)=> liveSeq(d.options.map((o, i) => ({ clip: clip(o.audio), el: opts[i] })),
        (it)=> it.el.classList.add("is-reading"), done);
      let armed = false;
      const hints = makeHints(slide, {
        host: host, scope: ()=> "_",
        shake: (k, i)=> shakeEl(opts[i], "su-shake"),
        hint2: (k, i, done)=>{
          const why = d.options[i] && d.options[i].why;
          sayAll([clip(why), A(slide, "hint2")].filter(Boolean), done);
        },
        reveal: (k, i, done)=>{
          opts.forEach((p, n) => { if(n !== ci) p.classList.add("is-frozen"); });
          opts[ci].classList.add("is-nudge"); gap.classList.add("is-nudge");
          revealHand(opts[ci], slide);
          say(A(slide, "hint3") || A(slide, "hint2"), done);
        },
        idle: ()=> pulseIdle(wrap)
      });
      opts.forEach((p, i) => {
        p.classList.add("is-tappable");
        p.onclick = ()=>{
          if(!armed || state.locked || isPlaying || state.revealing) return;
          if(i !== ci && hints.revealed()){ shakeEl(p, "su-shake"); return; }
          hints.touch();
          if(typeof sfxTap === "function") sfxTap();
          if(i === ci){
            const silent = hints.revealed();
            state.locked = true; hints.stop();
            if(typeof stopNudge === "function") stopNudge();
            p.classList.remove("is-nudge", "is-reading"); gap.classList.remove("is-nudge");
            opts.forEach((x, n) => { if(n !== ci) x.classList.add("is-done-other"); });
            /* the plank flies up into the gap and completes the bridge */
            p.classList.add("su-in-gap");          /* keeps su-float (its absolute top/left) so the move transitions */
            setTimeout(()=>{ gap.style.visibility = "hidden"; }, 520);
            signR.querySelector(".su-swg").textContent = d.options[i].w;
            signR.classList.add("is-same", "su-pop"); signL.classList.add("is-same"); _glyphs(signR);
            sparkle(); if(typeof sfxCorrect === "function") sfxCorrect();
            mood("celebrate");
            setTimeout(()=>{ if(!live()) return;
              walker.classList.add("su-walking", "su-across");
              setTimeout(()=> walker.classList.remove("su-walking"), 1950);
            }, 650);
            SwiftPAL.emit("setu_pick", { slide_id: slide.id, phase: slide.phase, word: d.options[i].w, value: true,
              first_try: hints.total() === 0, attempts: hints.total() + 1, latency_ms: Date.now() - state.slideStart });
            const unlock = ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = ()=> completeSlide(hints.total() === 0); };
            if(silent) setTimeout(unlock, 2600); else say(A(slide, "correct"), unlock);
          } else {
            p.classList.remove("su-sink"); void p.offsetWidth; p.classList.add("su-sink");
            splashAt(wrap, p);
            setTimeout(()=> p.classList.remove("su-sink"), 1250);
            hints.wrong("_", i);
          }
        };
      });
      sayQ(A(slide, "prompt"), ()=>{ if(!live()) return;
        signL.classList.add("is-on");
        sayQ(clip(d.audio_word), ()=>{ if(!live()) return; signL.classList.remove("is-on");
          readAll(()=>{ if(!live()) return; armed = true; hints.arm(); }); });
      });
    }
  };

  /* ================================================================ PAIR_BRIDGE (river scene, master P1 layout) */
  /* data: { rows:[{key, word, img, emoji, audio, cap}], planks:[{w, bin|null, audio, reveal?, correct?,
             keep?}], hint3_hand }   audio: prompt, hint1, hint2 */
  SlideModules.PAIR_BRIDGE = {
    mount(host, slide){
      noHeadSync(state.idx);
      riverBg(true);
      const d = slide.data, mine = state.idx, live = ()=> state.idx === mine;
      const wrap = document.createElement("div");
      wrap.className = "su-stage su-pairs su-full su-rows" + d.rows.length;
      const n = d.rows.length;
      const xs = n === 1 ? [666] : n === 2 ? [480, 853] : [300, 666, 1033];
      const zones = [], rowEls = [];
      d.rows.forEach((r, k) => {
        const col = document.createElement("div");
        col.className = "su-col";
        col.style.left = xs[k] + "px";
        col.appendChild(cardEl(r.word, r.img, r.emoji, ""));
        col.appendChild(pillar(null, null, "su-pil-l"));
        col.appendChild(pillar(null, null, "su-pil-r"));
        for(let c = 0; c < (r.cap || 1); c++){
          const z = document.createElement("div");
          z.className = "dd-zone su-zone su-zone" + (c + 1);
          z.dataset.key = r.key; z.dataset.row = String(k);
          col.appendChild(z); zones.push(z);
        }
        if((r.cap || 1) > 1) col.querySelectorAll(".su-pil").forEach(p => { p.style.height = "190px"; });
        wrap.appendChild(col); rowEls.push(col);
      });
      const tray = document.createElement("div");
      tray.className = "su-tray";
      tray.innerHTML = '<div class="su-tray-row"></div>';
      wrap.appendChild(tray);
      const trow = tray.querySelector(".su-tray-row");
      const tiles = d.planks.map((c, i) => {
        const t = plankEl(c.w, "su-float su-drag");
        t.dataset.idx = String(i);
        trow.appendChild(t);
        return t;
      });
      host.appendChild(wrap);
      _glyphs(wrap);
      state.ownsAudio = true; setNavActive(false);
      state.replayAudio = ()=> say(A(slide, "prompt"), ()=>{});
      const need = d.planks.map((c, i) => (c.bin ? i : -1)).filter(i => i >= 0);
      const placed = new Set();
      let guide = -1, guideZone = null, armed = false;
      const freeZoneFor = (key)=> zones.find(z => z.dataset.key === key && !z.classList.contains("filled"));
      const unguide = ()=>{
        guide = -1; guideZone = null;
        tiles.forEach(t => t.classList.remove("is-frozen", "is-nudge"));
        zones.forEach(z => z.classList.remove("is-nudge"));
      };
      const hints = makeHints(slide, {
        host: host,
        scope: (k)=> String(k),
        shake: (k)=> shakeEl(tiles[k], "su-shake"),
        hint2: (k, t, done)=>{
          const el = tiles[k]; el.classList.add("is-reading");
          const c = d.planks[k];
          say(clip(c.audio), ()=>{ el.classList.remove("is-reading");
            sayAll([clip(c.why), A(slide, "hint2")].filter(Boolean), done); });
        },
        reveal: (k, t, done)=>{
          const pre = [];
          let tgt = k;
          if(!d.planks[k].bin){
            if(d.planks[k].keep) pre.push(clip(d.planks[k].keep));
            tgt = need.find(i => !placed.has(i));
          }
          if(tgt == null){ sayAll(pre, done); return; }
          const z = freeZoneFor(d.planks[tgt].bin);
          guide = tgt; guideZone = z;
          tiles.forEach((el, i) => { if(i !== tgt && !placed.has(i)) el.classList.add("is-frozen"); });
          tiles[tgt].classList.add("is-nudge");
          if(z) z.classList.add("is-nudge");
          revealHand(tiles[tgt], slide);
          sayAll(pre.concat([clip(d.planks[tgt].reveal)]), done);
        },
        idle: ()=> pulseIdle(tray)
      });
      function place(i, zone){
        const t = tiles[i];
        zone.appendChild(t);
        t.classList.add("snapped", "su-placed");
        t.classList.remove("su-float");
        t.style.transform = "";
        t.classList.remove("su-drop"); void t.offsetWidth; t.classList.add("su-drop");
        placed.add(i);
        zone.classList.add("filled");
        const col = rowEls[+zone.dataset.row];
        if([...col.querySelectorAll(".su-zone")].every(z => z.classList.contains("filled"))) col.classList.add("is-built");
        _glyphs(t);
      }
      function onDrop(zone, tile){
        if(!armed || state.locked || state.revealing) return;
        const i = +tile.dataset.idx, c = d.planks[i];
        if(placed.has(i)) return;
        if(guide >= 0 && (i !== guide || (guideZone && zone.dataset.key !== guideZone.dataset.key))){ shakeEl(tile, "su-shake"); return; }
        hints.touch();
        if(c.bin && c.bin === zone.dataset.key){
          const wasGuided = (guide === i) || hints.revealed(String(i));
          unguide();
          if(typeof stopNudge === "function") stopNudge();
          place(i, zone);
          sparkle();
          SwiftPAL.emit("setu_pair_item", { slide_id: slide.id, word: c.w, first_try: hints.at(String(i)) === 0 });
          const all = need.every(n => placed.has(n));
          if(all){
            state.locked = true; hints.stop();
            if(typeof sfxCorrect === "function") sfxCorrect();
            mood("celebrate");
            wrap.classList.add("is-done");
            tiles.forEach((el, n) => { if(!placed.has(n)) el.classList.add("is-done-other"); });
            SwiftPAL.emit("setu_pair_complete", { slide_id: slide.id, phase: slide.phase, value: true,
              first_try: hints.total() === 0, attempts: hints.total() + 1, latency_ms: Date.now() - state.slideStart });
            const unlock = ()=>{ if(!live()) return; setNavActive(true); $("navBtn").onclick = ()=> completeSlide(hints.total() === 0); };
            if(wasGuided) setTimeout(unlock, 900); else say(clip(c.correct), unlock);
          } else if(!wasGuided){
            sayLocked(host, clip(c.correct), ()=>{});
          }
        } else {
          hints.wrong(i, i);
        }
      }
      tiles.forEach((t, i) => {
        makeDraggable(t, onDrop, {
          onTap: ()=>{ if(armed && !state.locked && !isPlaying && !state.revealing && !placed.has(i))
                         sayLocked(host, clip(d.planks[i].audio), ()=>{}); }
        });
      });
      lockInput(host, true);
      const rowItems = d.rows.map((r, k) => ({ clip: clip(r.audio), el: rowEls[k] }));
      const plankItems = d.planks.map((c, i) => ({ clip: clip(c.audio), el: tiles[i] }));
      const open = ()=>{ if(!live()) return; lockInput(host, false); armed = true; hints.arm(); };
      say(A(slide, "prompt"), ()=> live() && liveSeq(rowItems.concat(plankItems), (it)=> it.el.classList.add("is-reading"), open));
      setTimeout(()=>{ if(live() && !armed) open(); }, 40000);
    }
  };

  /* ================================================================ the setu LANDING (master hero card) */
  function renderSetuLanding(){
    const hero = CARD.landing_hero, el = document.getElementById("sgHero");
    if(!hero || hero.kind !== "setu" || !el || el.dataset.setu) return;
    el.dataset.setu = "1";
    el.innerHTML = "";
    (hero.cells || []).forEach((c, i) => {
      const p = plankEl(c.word, "sl-plank sl-p" + (i + 1));
      p.style.animationDelay = (0.4 + i * 0.6) + "s, " + (1.2 + i * 0.6) + "s";
      el.appendChild(p);
    });
    el.classList.add("show", "sl-show");
    const content = el.closest && el.closest(".sg-content");
    if(content) content.classList.add("has-hero", "sl-content");
    const t = document.getElementById("sgTitle"); if(t) t.classList.add("sl-title");
    const b = document.getElementById("sgBtn");
    if(b && !b.dataset.play){
      b.dataset.play = "1";
      b.classList.add("lr-play");
      b.setAttribute("aria-label", "पाठ शुरू करें");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10.2-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.9 3.9 8 4.4 8 5.2z"/></svg>';
    }
    _glyphs(el);
  }
  if(document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", ()=> setTimeout(renderSetuLanding, 0));
  else setTimeout(renderSetuLanding, 0);
  window.addEventListener("load", renderSetuLanding);
