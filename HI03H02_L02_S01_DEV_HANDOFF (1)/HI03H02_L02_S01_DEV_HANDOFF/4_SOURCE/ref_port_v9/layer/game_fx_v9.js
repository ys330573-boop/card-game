/* [v9-cardfx] page 16, the card game (game_jodi.html): mock-up 2 of 4_SOURCE/mockups, «पंखा खुलना» (the user,
   2026-12-27: «जो सेकंड वाली थी … वो वाली इम्प्लीमेंट कर दो», in place of mock-up 1).
   - Deal: every time the game lays out cards (its deal() adds .card.deal to #board) they come up as one small stack in
     the middle of the table, open into a fan like playing cards, then fly one by one along a curve to their places.
   - Turn: when a card gets .open (the game's open()) it turns a little past its back, swings back like a spring and
     stops, with a small squash and its shadow on the table; losing .open (the game's close()) turns it back the same way.
   It plays in every part of the game: the ghost-hand demo (कैसे खेलें), the guided round and both stages. In the lesson
   the game starts at once (?embed=1), before this script runs, so the cards already on the board are dealt here too.
   window.V9FX.dealt() resolves when the cards of the last deal have landed (the demo waits for it before its ghost
   hand moves, so the hand never points at a card still in the air).
   The game's code is not touched: this only watches its board. Put into game_jodi.html by port_v9.py, after the game. */
(() => {
  const board = document.getElementById("board"), stage = document.getElementById("stage");
  const done = Promise.resolve();
  window.V9FX = { dealt: () => done };
  if(!board || !stage || !Element.prototype.animate) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- sounds: a soft swish as a card flies and a tap as it lands (the game keeps its own flip sound) */
  let AC = null;
  const ac = () => { try{ if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === "suspended") AC.resume(); }catch(e){ AC = null; } return AC; };
  addEventListener("pointerdown", ac, { capture:true, passive:true });
  function swish(vol = .045){
    const a = ac(); if(!a || a.state !== "running") return;
    const len = .22, b = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate), d = b.getChannelData(0);
    for(let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = "bandpass"; f.Q.value = 1.4;
    f.frequency.setValueAtTime(900, a.currentTime); f.frequency.exponentialRampToValueAtTime(3200, a.currentTime + len);
    g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start();
  }
  function tap(){
    const a = ac(); if(!a || a.state !== "running") return;
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = "sine";
    o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + .09);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .09);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + .12);
  }

  /* ---- helpers */
  const f1 = v => (+v).toFixed(1);
  const bez = (p0, p1, p2, n) => Array.from({ length:n + 1 }, (_, k) => { const t = k / n, u = 1 - t;
    return [u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]]; });
  const play = (el, frames, o) => el.animate(frames, Object.assign({ fill:"none", easing:"linear" }, o));
  const quiet = a => a.finished.catch(() => {});
  /* where a card's middle is on the 1333×750 stage (layout px; the stage's scale does not matter) */
  const geo = c => ({ x:board.offsetLeft + c.offsetLeft + c.offsetWidth / 2, y:board.offsetTop + c.offsetTop + c.offsetHeight / 2 });
  const shadow = c => c.querySelector(":scope > .v9sh") || c.insertBefore(Object.assign(document.createElement("i"), { className:"v9sh" }), c.firstChild);

  /* ---- the deal: a stack in the middle, a fan, then each card along a curve to its place */
  let dealN = 0, dealing = done;
  const flying = new WeakMap();                              /* card -> its deal animation, while it runs */
  function land(c){ c.style.zIndex = ""; c.style.transformOrigin = ""; flying.delete(c); }
  function deal(cards){
    const id = ++dealN;
    cards.forEach(c => { c.classList.remove("deal"); c.style.animationDelay = ""; shadow(c); });
    if(still || !cards.length){ dealing = done; board.classList.remove("v9-dealing"); return; }
    board.classList.add("v9-dealing");
    /* in ms: the stack shows by 230, opens into a fan by 560, holds, then card i leaves at 900 + i*gap and flies 720 */
    const cx = 666, cy = 420, n = cards.length, FLY = 720, gap = n > 6 ? 100 : 120, LEAVE = 900, spread = n > 4 ? 11 : 17;
    tap(); setTimeout(() => id === dealN && swish(.035), 260);
    const runs = cards.map((c, i) => {
      const g = geo(c), sx = cx - g.x, sy = cy - g.y, ang = (i - (n - 1) / 2) * spread;
      const go = LEAVE + i * gap, T = go + FLY, o = ms => ms / T, mid = bez([sx, sy], [sx * .5, sy * .5 - 160], [0, 0], 4);
      const fr = [
        { offset:0,      opacity:0, transform:`translate(${f1(sx)}px,${f1(sy + 120)}px) rotate(0deg) scale(.6)` },
        { offset:o(230), opacity:1, transform:`translate(${f1(sx)}px,${f1(sy)}px) rotate(0deg) scale(.6)` },
        { offset:o(560), opacity:1, transform:`translate(${f1(sx)}px,${f1(sy)}px) rotate(${ang}deg) scale(.6)` },
        { offset:o(go),  opacity:1, transform:`translate(${f1(sx)}px,${f1(sy)}px) rotate(${ang}deg) scale(.6)` } ];
      mid.slice(1).forEach((p, k) => { const t = (k + 1) / 4;
        fr.push({ offset:o(go + FLY * t * .86), opacity:1,
          transform:`translate(${f1(p[0])}px,${f1(p[1])}px) rotate(${f1(ang * (1 - t))}deg) scale(${(.6 + .4 * t + (t === 1 ? .04 : 0)).toFixed(3)})` }); });
      fr.push({ offset:1, opacity:1, transform:"translate(0px,0px) rotate(0deg) scale(1)" });
      c.style.zIndex = 10 + i; c.style.transformOrigin = "50% 135%";   /* the fan opens round a point under the stack */
      setTimeout(() => id === dealN && c.isConnected && swish(), go);
      setTimeout(() => id === dealN && c.isConnected && tap(), go + FLY * .86);
      const a = play(c, fr, { duration:T });
      flying.set(c, a);
      return quiet(a).then(() => { if(flying.get(c) === a) land(c); });
    });
    dealing = Promise.all(runs).then(() => { if(id === dealN) board.classList.remove("v9-dealing"); });
  }
  window.V9FX.dealt = () => dealing;

  /* ---- the turn: past its back, a spring swing, stop (back: the same toward the face-down side) */
  const TURN = 900;
  const OPEN = [{ transform:"rotateY(0deg)" }, { transform:"rotateY(200deg)", offset:.55 }, { transform:"rotateY(172deg)", offset:.78 }, { transform:"rotateY(183deg)", offset:.9 }, { transform:"rotateY(180deg)" }];
  const SHUT = [{ transform:"rotateY(180deg)" }, { transform:"rotateY(-20deg)", offset:.55 }, { transform:"rotateY(8deg)", offset:.78 }, { transform:"rotateY(-3deg)", offset:.9 }, { transform:"rotateY(0deg)" }];
  const turning = new WeakMap();                             /* card -> its turn animations */
  function turn(c, back){
    if(still) return;
    const inn = c.querySelector(":scope > .in"); if(!inn) return;
    const f = flying.get(c); if(f){ try{ f.finish(); }catch(e){} land(c); }   /* asked to turn while still flying: land it first */
    (turning.get(c) || []).forEach(a => a.cancel());
    c.style.zIndex = 19;                                     /* over the other cards, under the ghost hand (20) */
    const runs = [
      play(inn, back ? SHUT : OPEN, { duration:TURN, easing:"cubic-bezier(.3,.6,.3,1)" }),
      play(shadow(c), [{ opacity:0, transform:"translateY(0px) scale(1)" }, { opacity:.44, transform:"translateY(21px) scale(1.05)", offset:.45 }, { opacity:0, transform:"translateY(0px) scale(1)" }], { duration:TURN, easing:"ease-in-out" }),
      play(c, [{ transform:"scale(1,1)" }, { transform:"scale(1.1,.95)", offset:.3 }, { transform:"scale(.98,1.02)", offset:.65 }, { transform:"scale(1,1)" }], { duration:TURN, easing:"ease-out" }) ];
    turning.set(c, runs);
    runs[2].finished.then(() => { if(turning.get(c) === runs){ turning.delete(c); c.style.zIndex = ""; } }, () => {});
  }

  /* ---- watch the game's board */
  const wasOpen = new WeakMap();
  new MutationObserver(list => {
    const fresh = [];
    for(const m of list){
      if(m.type === "childList") m.addedNodes.forEach(n => { if(n.nodeType === 1 && n.classList.contains("card")){ wasOpen.set(n, n.classList.contains("open")); if(n.classList.contains("deal")) fresh.push(n); } });
      else if(m.target.classList && m.target.classList.contains("card")){
        const c = m.target, open = c.classList.contains("open");
        if(open !== !!wasOpen.get(c)){ wasOpen.set(c, open); turn(c, !open); }
      }
    }
    if(fresh.length) deal(fresh.filter(c => c.isConnected));
  }).observe(board, { childList:true, subtree:true, attributes:true, attributeFilter:["class"] });

  /* in the lesson the game has already laid out the demo cards before this script ran: deal those too */
  const early = [...board.querySelectorAll(":scope > .card.deal")];
  early.forEach(c => wasOpen.set(c, c.classList.contains("open")));
  if(early.length) deal(early);
})();
