/* [v9-demo] page 16, the card game (game_jodi.html), «कैसे खेलें»: the ghost hand still shows the miss (माँ, धरती), but
   the matching pair is the child's to make (the user, 2026-12-27: «जब माँ और माता आ जाए उसके बाद यूजर उस वाले पे
   क्लिक करे … जब उस पे क्लिक कर दे तो दूसरे वाले पे हैंड ना जाए»).
   - The hand points at माँ and keeps tapping it; only माँ can be tapped.
   - The child taps माँ: it opens, the hand goes away ("अब इसका समान अर्थ वाला कार्ड ढूँढिए") and does not show माता.
   - The child taps a card: माता makes the pair and the demo goes on as before; any other card shakes and closes again
     ("फिर से कोशिश कीजिए"), माँ stays open and माता glows ("चमकता हुआ कार्ड खोलकर देखिए").
   Put into the game's own script, before howTo(), by port_v9.py; howTo() awaits userPair() in place of its two
   ghost taps on माँ and माता. */
function pointAt(c){
  const r = c.getBoundingClientRect(), sr = stage.getBoundingClientRect(), z = sr.width / 1333;
  hand.style.opacity = "1";
  hand.style.left = ((r.left - sr.left + r.width * .6) / z - 30) + "px"; hand.style.top = ((r.top - sr.top + r.height * .55) / z - 6) + "px";
}
function userPair(cards, a, b){
  return new Promise(resolve => {
    let step = 0;
    const poke = () => { if(step) return; hand.classList.remove("tap"); void hand.offsetWidth; hand.classList.add("tap"); };
    cards.forEach(c => { if(c !== a) c.style.pointerEvents = "none"; });
    pointAt(a); board.classList.remove("lock"); busy = false;
    const t0 = setTimeout(poke, 900), nudge = setInterval(poke, 1800);
    const free = () => { clearTimeout(t0); clearInterval(nudge); };
    const lock = on => { busy = on; board.classList.toggle("lock", on); };
    const tapped = async e => {
      const c = e.target.closest(".card");
      if(!c || busy || c.classList.contains("open") || c.classList.contains("done")) return;
      if(step === 0){
        if(c !== a) return;
        step = 1; free(); hand.style.opacity = "0"; lock(true);
        await open(a);
        cards.forEach(x => { x.style.pointerEvents = ""; });
        await line("vo_gm_find"); lock(false); return;
      }
      lock(true);
      await open(c);
      if(c === b){ board.removeEventListener("click", tapped); b.classList.remove("glow"); busy = false; resolve(); return; }
      c.classList.add("miss"); sfx.miss();
      await line("vo_gm_miss"); await wait(250); c.classList.remove("open", "miss");
      b.classList.add("glow"); await line("vo_gm_hint"); lock(false);
    };
    board.addEventListener("click", tapped);
  });
}
