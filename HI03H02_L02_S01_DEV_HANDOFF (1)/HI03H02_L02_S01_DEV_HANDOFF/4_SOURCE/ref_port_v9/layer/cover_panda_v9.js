/* ============================================================== [v9-cover-panda] the cover's panda (see cover_panda_v9.css).
   One timeline like cover mockup 1 «झाँककर उठाना» (5.3 s), then an idle loop: left, middle, right, middle, each held 1.5 s,
   a blink every 3.3 s, the word looked at a little bigger. It runs only while the cover shows (body.is-start), and with
   reduced motion it shows its last frame at once. The picture's house is part of the panda's picture, so the panda
   "shows" it with a hop rather than lifting it. window.V9COVER.at(ms) holds one frame (for checks), .run() restarts. */
(function(){
  "use strict";
  try{
    const body = document.body, card = document.querySelector(".start-gate .sg-card");
    if(!card || !body.classList.contains("is-start") || document.querySelector(".cpz")) return;

    const IMG = "assets/Images/";
    const root = document.createElement("div");
    root.className = "cpz"; root.setAttribute("aria-hidden", "true");
    root.innerHTML =
      '<div class="cpz-sc">' +
        '<div class="cpz-tb"><i class="l"></i><i class="m"></i><i class="r"></i></div>' +
        '<i class="cpz-sh h"></i><i class="cpz-sh p"></i>' +
        '<div class="cpz-clip"><div class="cpz-p"><img src="' + IMG + 'cover_panda.webp" alt="" draggable="false">' +
          '<div class="cpz-eyes"><i class="cpz-ir l"></i><i class="cpz-ir r"></i><i class="cpz-lid l"></i><i class="cpz-lid r"></i></div>' +
        '</div></div>' +
      '</div>' +
      '<div class="cpz-w l">घर</div><div class="cpz-w r">मकान</div>';
    card.insertBefore(root, card.firstChild);
    const $ = (s) => root.querySelector(s);
    const el = { clip:$(".cpz-clip"), p:$(".cpz-p"), irL:$(".cpz-ir.l"), irR:$(".cpz-ir.r"), lidL:$(".cpz-lid.l"), lidR:$(".cpz-lid.r"),
      shH:$(".cpz-sh.h"), shP:$(".cpz-sh.p"), wL:$(".cpz-w.l"), wR:$(".cpz-w.r") };

    /* ---- easing and tracks (as in the mockup) */
    const E = {
      lin: t => t, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t,
      inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
      back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
    };
    function at(tr, t){
      if(t <= tr[0][0]) return tr[0][1];
      for(let i = 1; i < tr.length; i++){
        const [t1, v1, e] = tr[i];
        if(t <= t1){ const [t0, v0] = tr[i - 1]; const k = t1 > t0 ? (t - t0) / (t1 - t0) : 1; return v0 + (v1 - v0) * E[e || "inout"](k); }
      }
      return tr[tr.length - 1][1];
    }
    const tri = (t, a, len) => (t >= a && t <= a + len) ? 1 - Math.abs((t - a) / len * 2 - 1) : 0;

    /* ---- places, in the card's inside (stage px less 60) */
    const LX = 210, LY = 345, RX = 1002, RY = 345;          /* «घर» left of the house, «मकान» right of the panda */
    const HOUSE = [500, 325], PAW = [700, 480];             /* where the words come from: the house, the right paw */
    const DUR = 5300;
    const TR = {
      py:   [[0, 560], [350, 560], [1050, -24, "out"], [1250, 0]],        /* picture px: up from behind the table */
      clip: [[0, 0], [1000, 0], [1250, 50]],                              /* the paws come over the table's edge */
      sh:   [[0, 0], [1150, 0], [1400, 1]],
      look: [[0, 0], [1450, 0], [1700, -.7], [2950, -.7], [3150, -1], [3700, -1], [3950, 1], [4500, 1], [4800, 0]],
      hy:   [[0, 0], [1900, 0], [2150, -24, "out"], [2400, 0, "in"], [2520, -7, "out"], [2640, 0, "in"]],   /* shows the house */
      hr:   [[0, 0], [1900, 0], [2150, -3.5], [2640, 0]],
      lo: [[0, 0], [3000, 0], [3040, 1]], ls: [[0, .2], [3000, .2], [3450, 1, "back"]], lr: [[0, -30], [3000, -30], [3450, 0, "out"]],
      lx: [[0, HOUSE[0]], [3000, HOUSE[0]], [3450, LX, "out"]], ly: [[0, HOUSE[1]], [3000, HOUSE[1]], [3450, LY, "back"]],
      ro: [[0, 0], [3800, 0], [3840, 1]], rs: [[0, .2], [3800, .2], [4250, 1, "back"]], rr: [[0, 20], [3800, 20], [4250, 0, "out"]],
      rx: [[0, PAW[0]], [3800, PAW[0]], [4250, RX, "out"]], ry: [[0, PAW[1]], [3800, PAW[1]], [4250, RY, "back"]]
    };
    const FX = [[2150, 500, 300], [3450, LX, LY], [4250, RX, RY]];

    function state(t){
      const S = {};
      for(const k in TR) S[k] = at(TR[k], t);
      S.blink = tri(t, 1300, 160);
      S.breath = 0;
      return S;
    }
    function idle(S, t2){
      const seq = [-1, 0, 1, 0], p = t2 % 6000, i = Math.floor(p / 1500), f = E.inout(Math.min(1, (p % 1500) / 350));
      const prev = seq[(i + 3) % 4], cur = seq[i];
      S.look = prev + (cur - prev) * f;
      S.blink = Math.max(S.blink, tri(t2 % 3300, 2100, 160));
      S.breath = Math.sin(t2 / 600);
      S.ls *= 1 + .07 * Math.max(0, -S.look); S.rs *= 1 + .07 * Math.max(0, S.look);
    }
    const f1 = n => n.toFixed(1), f3 = n => n.toFixed(3);
    function draw(S){
      el.clip.style.height = f1(925 + S.clip) + "px";
      el.p.style.transform = "translate(" + f1(S.look * 8) + "px," + f1(S.py + S.hy + S.breath * 3) + "px) rotate(" + f1(S.look * 3 + S.hr) + "deg)";
      const ir = "translate(" + f1(S.look * 7) + "px,0)";
      el.irL.style.transform = ir; el.irR.style.transform = ir;
      const lid = "scaleY(" + f3(Math.min(1, S.blink)) + ")";
      el.lidL.style.transform = lid; el.lidR.style.transform = lid;
      const sh = Math.max(0, Math.min(1, S.sh)) * (1 - Math.max(0, -S.hy) / 40);
      el.shH.style.opacity = f3(sh); el.shP.style.opacity = f3(Math.max(0, Math.min(1, S.sh)));
      el.wL.style.transform = "translate(" + f1(S.lx) + "px," + f1(S.ly) + "px) translate(-50%,-50%) rotate(" + f1(S.lr) + "deg) scale(" + f3(S.ls) + ")";
      el.wL.style.opacity = f3(Math.max(0, Math.min(1, S.lo)));
      el.wR.style.transform = "translate(" + f1(S.rx) + "px," + f1(S.ry) + "px) translate(-50%,-50%) rotate(" + f1(S.rr) + "deg) scale(" + f3(S.rs) + ")";
      el.wR.style.opacity = f3(Math.max(0, Math.min(1, S.ro)));
    }
    function sparkle(x, y){
      if(!Element.prototype.animate) return;
      for(let i = 0; i < 10; i++){
        const s = document.createElement("i"); s.className = "cpz-spk"; s.style.left = x + "px"; s.style.top = y + "px"; root.appendChild(s);
        const a = i / 10 * Math.PI * 2 + Math.random() * .4, d = 110 + Math.random() * 60;
        const an = s.animate([{ transform:"translate(0,0) scale(.2)", opacity:0 },
          { transform:"translate(" + Math.cos(a) * d * .6 + "px," + Math.sin(a) * d * .6 + "px) scale(1.1)", opacity:1, offset:.4 },
          { transform:"translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px) scale(.4) rotate(160deg)", opacity:0 }], { duration:800, easing:"ease-out" });
        an.onfinish = () => s.remove();
      }
    }

    const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let t0 = 0, fired = 0, frozen = null, live = false, started = false;
    const onCover = () => body.classList.contains("is-start") && document.contains(root);
    function frame(now){
      if(!onCover()){ live = false; return; }
      const t = frozen != null ? frozen : (REDUCED ? DUR : now - t0);
      const S = state(Math.min(t, DUR));
      if(t > DUR && !REDUCED) idle(S, t - DUR);
      if(frozen == null && !REDUCED){ while(fired < FX.length && FX[fired][0] <= t){ sparkle(FX[fired][1], FX[fired][2]); fired++; } }
      else fired = FX.filter(f => f[0] <= t).length;
      draw(S);
      if(REDUCED && frozen == null){ live = false; return; }
      requestAnimationFrame(frame);
    }
    function loop(){ if(!live){ live = true; requestAnimationFrame(frame); } }
    function run(){ started = true; frozen = null; t0 = performance.now(); fired = 0; loop(); }
    draw(state(0));
    window.V9COVER = { run, at(ms){ frozen = ms; loop(); }, play(){ frozen = null; loop(); } };

    /* [v9-cover-rise] the user: «पांडा नीचे से ऊपर की तरफ आए, होम लेके». It did rise, but unseen: it started 2.5 s after this
       script whatever was in, while the loading screen was still fading and before the table's pictures (queued behind
       Swiftee's big animations, in at ~5.6 s) — so it came up on an empty card. Now: the table's pictures are asked for
       first (high priority), and the panda starts only when the loading screen has gone (body.loaded + its 450 ms fade)
       AND the panda and the table are in; on a slow network it starts anyway 4 s after the loading screen. */
    const imgs = [root.querySelector(".cpz-p img")].concat(["cover_table_l.webp", "cover_table_m.webp", "cover_table_r.webp", "cover_panda_eye.webp"]
      .map(f => { const im = new Image(); try{ im.fetchPriority = "high"; }catch(e){} im.src = IMG + f; return im; }));
    const pics = Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve()));
    const shown = new Promise(r => {
      const ok = () => body.classList.contains("loaded") && !document.querySelector("#bootLoader:not(.done)");
      if(ok()) return r();
      const mo = new MutationObserver(() => { if(ok()){ mo.disconnect(); r(); } });
      mo.observe(body, { attributes:true, attributeFilter:["class"] });
    }).then(() => new Promise(r => setTimeout(r, 500)));
    shown.then(() => Promise.race([pics, new Promise(r => setTimeout(r, 4000))]))
      .then(() => { if(!started && frozen == null && onCover()) run(); });
  }catch(e){ try{ console.warn("[v9-cover-panda]", e && e.message); }catch(_){} }
})();
