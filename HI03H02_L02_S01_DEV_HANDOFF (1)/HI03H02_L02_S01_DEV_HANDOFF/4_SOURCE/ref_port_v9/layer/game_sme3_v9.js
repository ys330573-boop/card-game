/* [sme-r3] the card game (game_jodi.html), the SME's third review: put into the game's own script (before howTo()) by
   sme3_patches.py, which also edits the few game lines that call these helpers.
   - the instruction stays on screen in the header: «कार्ड खोलिए। समान अर्थ वाली जोड़ी ढूँढिए।»
   - progress: «पड़ाव 1/2» and «जोड़ियाँ 1/3» (+ one star per pair found), above the cards
   - a wrong pair says it in writing too: «इनका अर्थ अलग है। फिर कोशिश करें।», then the cards close
   - a found pair: both words pulse as the voice says them, a sparkle on each card and a star flies to the progress chip
   - a small hint (the two cards of one pair glow) after two misses in a row or 15 s without a tap; no timer is shown */
const HDR = "कार्ड खोलिए। समान अर्थ वाली जोड़ी ढूँढिए।";
const CUES = __V9_GAME_CUES__;
const REDUCED = (()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } })();
let PROG_LABEL = "", PROG_T = 0, PROG_F = 0;
function prog(label, f, t){
  if(label != null) PROG_LABEL = label;
  if(t != null) PROG_T = t;
  if(f != null) PROG_F = f;
  const el = document.getElementById("prog"); if(!el) return;
  el.querySelector(".pg-st").textContent = PROG_LABEL;
  el.querySelector(".pg-st").style.display = PROG_LABEL ? "" : "none";
  const pr = el.querySelector(".pg-pr");
  pr.style.display = PROG_T ? "" : "none";
  if(PROG_T){
    let s = '<span class="pg-t">जोड़ियाँ ' + PROG_F + "/" + PROG_T + '</span><span class="pg-stars">';
    for(let i = 0; i < PROG_T; i++) s += '<i class="' + (i < PROG_F ? "on" : "") + '"></i>';
    pr.innerHTML = s + "</span>";
  }
}
/* the wrong-pair line, in writing, while the voice says it.
   [v9-no-toast] the user 2026-12-31 «ये वाला जो टेक्स्ट आ रहा है इसको रिमूव कर दो, इसकी नीड नहीं है टेक्स्ट की»: the line is no
   longer written on screen; the voice (vo_gm_miss) still says it, and the cards still close after it. */
const V9_TOAST = false;
function toast(on){
  if(!V9_TOAST) return;
  let t = document.getElementById("v9toast");
  if(!t){ t = document.createElement("div"); t.id = "v9toast"; t.setAttribute("role", "status"); stage.appendChild(t); }
  if(on){ t.textContent = "इनका अर्थ अलग है। फिर कोशिश करें।"; t.classList.add("show"); }
  else t.classList.remove("show");
}
/* the words of a line pulse as they are said (timings from the lesson's own clips, vo_cues.py) */
function cueWords(id, a){
  const list = CUES[id]; if(!list || !list.length) return;
  let k = 0;
  const words = () => [...document.querySelectorAll(".card.open b, .card.done b")];
  (function tick(){
    if(cur !== a) return;
    const ms = (a.currentTime || 0) * 1000;
    while(k < list.length && list[k][1] <= ms + 40){
      const w = list[k++][0];
      words().filter(b => b.textContent.replace(/\s/g, "") === w).forEach(b => {
        b.classList.remove("v9-say"); void b.offsetWidth; b.classList.add("v9-say");
        setTimeout(() => b.classList.remove("v9-say"), 650);
      });
    }
    if(k < list.length && !a.ended) requestAnimationFrame(tick);
  })();
}
/* a found pair: a sparkle on each card, then a star flies up into the progress chip */
const STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 1.5l2.6 7.1 7.4.3-5.8 4.6 2 7.2L12 16.6 5.8 20.7l2-7.2L2 8.9l7.4-.3z" fill="#FFD54A" stroke="#E0A10E" stroke-width="1.2"/></svg>';
function at(el){ const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), z = sr.width / 1333;
  return { x:(r.left - sr.left + r.width / 2) / z, y:(r.top - sr.top + r.height / 2) / z }; }
function burst(c){
  if(REDUCED || !Element.prototype.animate) return;
  const p = at(c);
  for(let i = 0; i < 8; i++){
    const s = document.createElement("i"); s.className = "v9spark"; s.innerHTML = STAR_SVG;
    s.style.left = (p.x - 13) + "px"; s.style.top = (p.y - 13) + "px"; stage.appendChild(s);
    const ang = i / 8 * Math.PI * 2 + Math.random() * .4, d = 110 + Math.random() * 50;
    s.animate([{ transform:"translate(0,0) scale(.2)", opacity:0 }, { transform:`translate(${Math.cos(ang) * d * .6}px,${Math.sin(ang) * d * .6}px) scale(1.1)`, opacity:1, offset:.4 },
      { transform:`translate(${Math.cos(ang) * d}px,${Math.sin(ang) * d}px) scale(.5) rotate(140deg)`, opacity:0 }], { duration:850, easing:"ease-out" }).onfinish = () => s.remove();
  }
}
function flyStar(a, b, then){
  const chip = document.querySelector("#prog .pg-stars i:not(.on)") || document.querySelector("#prog .pg-pr");
  if(REDUCED || !chip || !chip.getClientRects().length || !Element.prototype.animate){ then(); return; }   /* no header shown: no flight */
  const p = at(a), q = at(b), from = { x:(p.x + q.x) / 2, y:(p.y + q.y) / 2 }, to = at(chip);
  const s = document.createElement("i"); s.className = "v9spark v9fly"; s.innerHTML = STAR_SVG;
  s.style.left = (from.x - 26) + "px"; s.style.top = (from.y - 26) + "px"; stage.appendChild(s);
  s.animate([{ transform:"translate(0,0) scale(0)", opacity:0 }, { transform:"translate(0,-30px) scale(1.5)", opacity:1, offset:.3 },
    { transform:`translate(${to.x - from.x}px,${to.y - from.y}px) scale(.45) rotate(220deg)`, opacity:1 }], { duration:900, easing:"cubic-bezier(.5,0,.4,1)" })
    .onfinish = () => { s.remove(); sfx.star(1); then(); };
}
/* play-mode hint: the two cards of a pair glow (or, with one card open, its partner) */
function hintPlay(cards, first){
  const left = cards.filter(x => !x.classList.contains("done"));
  if(!left.length) return;
  if(first){ const p = partner(cards, first); if(p) p.classList.add("glow"); return; }
  const a = left[0], b = partner(cards, a);
  a.classList.add("glow"); if(b) b.classList.add("glow");
}

/* [v9-idle-pulse] the user 2026-12-31: «इनएक्टिविटी पे जो मेरे गेम में कार्ड हैं वो पल्सेट होते रहें थोड़े बहुत, हर 7 सेकंड में» -
   when the child has not touched the game for 7 s, the closed cards the child can still open give one soft pulse
   (1 → 1.04 → 1, one after the other), and again every 7 s while the child stays idle. Any touch starts the 7 s again.
   - 7 s of quiet: the clock stands still while a line plays, and starts again from 0 on a touch, while the board is locked
     (a pair or a line playing out), while the result panel is up, while Swiftee rides the stage (v9sw-busy), while the
     demo's hand is on screen (it already shows the card), and while the tab is hidden.
   - Open, found and faded cards do not pulse. The game's own 15 s hint (two cards glow) is not changed.
   - Animates the `scale` property (Web Animations) over whatever the card does; prefers-reduced-motion: no pulse.
   The lesson's answer pages have their own 14 s pulse (layer/idle_pulse_v9.js). */
(function(){
  const EVERY = 7000, TICK = 200;
  let quiet = 0;
  ["pointerdown", "touchstart", "keydown"].forEach(ev => document.addEventListener(ev, () => { quiet = 0; }, { capture: true, passive: true }));
  setInterval(() => {
    if(REDUCED) return;
    try{
      const st = document.getElementById("stage"), bd = document.getElementById("board"), o = document.getElementById("ov"),
            hd = document.getElementById("hand");
      const held = busy || !bd || bd.classList.contains("lock") || (o && o.classList.contains("show"))
        || (st && st.classList.contains("v9sw-busy")) || document.hidden
        || (hd && +getComputedStyle(hd).opacity > .1);
      if(held){ quiet = 0; return; }
      if(cur && !cur.paused && !cur.ended) return;                  /* a line: the clock stands still */
      if((quiet += TICK) < EVERY) return;
      quiet = 0;
      const cards = [...bd.querySelectorAll(".card")].filter(c => !c.classList.contains("open") && !c.classList.contains("done")
        && !c.classList.contains("gone") && c.getBoundingClientRect().width > 4
        && !c.getAnimations().some(a => a.playState === "running" && !(window.CSSTransition && a instanceof CSSTransition)));
      cards.forEach((c, i) => {
        try{ c.animate([{ scale: "1" }, { scale: "1.04", offset: .45 }, { scale: "1" }], { duration: 720, delay: i * 70, easing: "ease-in-out" }); }catch(e){}
      });
    }catch(e){}
  }, TICK);
})();
