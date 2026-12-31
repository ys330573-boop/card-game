/* [v9-demo] page 16, the card game (game_jodi.html), «कैसे खेलें»: the ghost hand still shows the miss (माँ, धरती), but
   the matching pairs are the child's to make (the user, 2026-12-27).
   [v9-gm-demo] (the user 2026-12-31: «जब तक चारों कार्ड को करेक्ट ना कर दूं … तब तक ये हटे ना … हैंड नज प्रॉपर ही आना
   चाहिए … जो टैपेबल है इस वाली स्लाइड में खासकर, क्योंकि हम यहाँ पे बता रहे हैं»): the hand now shows every card the
   child is to tap, and the demo goes on until both pairs are made (howTo() calls userPair() for माँ-माता, then for
   धरती-पृथ्वी; see sme3_patches._game_demo).
   - The hand points at the pair's first card and keeps tapping it; only that card can be tapped.
   - The child taps it: it opens, «अब इसका समान अर्थ वाला कार्ड ढूँढिए», then the hand moves to its partner and taps there.
   - The child taps a card: the partner makes the pair; any other card shakes and closes again («फिर से कोशिश कीजिए»), the
     first card stays open, the partner glows («चमकता हुआ कार्ड खोलकर देखिए») and the hand is back on it.
   - No timer: the demo waits for the child.
   Put into the game's own script, before howTo(), by port_v9.py; howTo() awaits userPair() in place of its two
   ghost taps on माँ and माता. */
/* [v9-gm-hand-mid] the user 2026-12-31 «hand nudge show in the center»: the hand sits in the middle of the card (its own
   centre on the card's centre; it used to point at 60% / 55%, low and to the right). The same for ghostTap() (sme3_patches). */
function handMid(c){
  const r = c.getBoundingClientRect(), sr = stage.getBoundingClientRect(), z = sr.width / 1333;
  const hw = hand.offsetWidth || 84, hh = hand.offsetHeight || 105;
  return [(r.left - sr.left + r.width / 2) / z - hw / 2, (r.top - sr.top + r.height / 2) / z - hh / 2];
}
function pointAt(c){
  const [x, y] = handMid(c);
  hand.style.opacity = "1";
  hand.style.left = x + "px"; hand.style.top = y + "px";
}
function userPair(cards, a, b){
  return new Promise(resolve => {
    let step = 0, target = null;
    const poke = () => { if(!target || busy) return; hand.classList.remove("tap"); void hand.offsetWidth; hand.classList.add("tap"); };
    const show = c => { target = c; pointAt(c); };
    const hide = () => { target = null; hand.classList.remove("tap"); hand.style.opacity = "0"; };
    cards.forEach(c => { if(c !== a) c.style.pointerEvents = "none"; });
    show(a); board.classList.remove("lock"); busy = false;
    const t0 = setTimeout(poke, 900), nudge = setInterval(poke, 1800);
    const lock = on => { busy = on; board.classList.toggle("lock", on); };
    const tapped = async e => {
      const c = e.target.closest(".card");
      if(!c || busy || c.classList.contains("open") || c.classList.contains("done")) return;
      if(step === 0){
        if(c !== a) return;
        step = 1; hide(); lock(true);
        await open(a);
        cards.forEach(x => { x.style.pointerEvents = ""; });
        await line("vo_gm_find"); show(b); lock(false); return;
      }
      hide(); lock(true);
      await open(c);
      if(c === b){
        clearTimeout(t0); clearInterval(nudge); board.removeEventListener("click", tapped);
        b.classList.remove("glow"); busy = false; resolve(); return;
      }
      c.classList.add("miss"); sfx.miss();
      await line("vo_gm_miss"); await wait(250); c.classList.remove("open", "miss");
      b.classList.add("glow"); await line("vo_gm_hint"); show(b); lock(false);
    };
    board.addEventListener("click", tapped);
  });
}
