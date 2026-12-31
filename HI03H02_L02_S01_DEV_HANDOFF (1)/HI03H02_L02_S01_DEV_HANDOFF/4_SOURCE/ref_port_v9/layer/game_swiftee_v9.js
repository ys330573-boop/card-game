/* ============================================================== [v9-gm-swiftee] the card game (game_jodi.html): Swiftee on her skateboard
   The user 2026-12-31: «कार्ड स्वैप वाला गेम स्टार्ट होता है, उससे पहले एक कवर पेज टाइप … ये टेक्स्ट आए और … शिफ्टी वहाँ पर आए और आने
   के बाद वहाँ पर रुक जाए, फिर वहाँ पे बोले … और उसके बाद चली जाए … बैकग्राउंड वही रहेगा … पहला पड़ाव, दूसरा पड़ाव … उसकी जगह हमारी
   शिफ्टी जाएगी और बोलते हुए जाएगी … स्केटबोर्ड से».
   1. V9SW.cover(speak): before the game's "how to play", on the game's own table: the wordmark «आइए, खेलना सीखें!» pops in,
      Swiftee rides in on her skateboard and stops under it, says the line (speak(): vo_gm_cover), does her flip and rides
      out; the wordmark goes with her. Then the game goes on exactly as before.
   2. V9SW.stage(n, title, speak, sync): in place of the old «पहला पड़ाव / दूसरा पड़ाव» card: Swiftee rides across while she
      says the stage's own line (speak(): vo_gm_stage1 / vo_gm_stage2), flips, and rides out; the stage's name is the user's
      logo, in time with her words ([v9-gm-padav], below).
   The art: art_src/make_gm_swiftee.py (the user's two GIFs as two sheets with the board at the same place). The game's
   script calls these (sme3_patches._game_swiftee); without them it shows its old card. Reduced motion: no riding, the
   still picture and the voice. The look lives in game_swiftee_v9.css.
   [v9-gm-room] (the user 2026-12-31: «G9 के बाद वाला गेम … ये वाला बैकग्राउंड … शिफ्टी … बैक फ्लिप … पिक्सलेट … ग्लिच … फिक्स …
   जब वो वहाँ से चली जाए … टेक्स्ट … ऊपर की तरफ स्लाइड हो जाए और ये बैकग्राउंड भी … नीचे … टेबल रहे»):
   - the cover stands in the user's room (gm_cover_room.webp), over the whole window, from the moment the game opens (in the
     lesson the lesson paints it, full screen: «i want use full screen»; on its own, the game does);
   - when Swiftee has ridden out, the room and the wordmark slide up together and the table is under them; then the game;
   - the sheets are drawn sharper and cleaner (art_src/make_gm_swiftee.py), each frame with clear pixels round it (PX, PY). */
window.V9SW = (function(){
  "use strict";
  const IMG = "assets/Images/";
  const RIDE = { src: IMG + "gm_sw_ride.webp", n: 36, cols: 6, ms: 90 };
  const TRICK = { src: IMG + "gm_sw_trick.webp", n: 25, cols: 5, ms: 40 };
  const TITLE = IMG + "gm_cover_title.webp", ROOM = IMG + "gm_cover_room.webp";
  const FW = 342, FH = 426, PX = 346, PY = 430, AX = 185, AY = 417;   /* one frame, its pitch in the sheet; the board's centre-bottom */
  const W = 1333;
  const reduce = ()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
  const wait = (ms)=> new Promise(r => setTimeout(r, ms));
  const guard = (fn)=>{ try{ return fn(); }catch(e){ try{ console.warn("[v9-gm-swiftee]", e && e.message); }catch(_){} } };

  const pre = {};
  function load(src){
    if(!pre[src]) pre[src] = new Promise(res => {
      const i = new Image(); i.onload = i.onerror = ()=> res(); i.src = src;
      if(i.decode) i.decode().then(res, res);
    });
    return pre[src];
  }
  [ROOM, RIDE.src, TRICK.src, TITLE].forEach(load);
  guard(()=>{ const a = new Audio(); a.preload = "auto"; a.src = "assets/Audio/vo_gm_cover.ogg"; });
  const ready = ()=> Promise.race([Promise.all([RIDE.src, TRICK.src, TITLE].map(load)), wait(3000)]);

  /* Swiftee: a box at (x, y) = where the board's centre-bottom touches the table, drawn at scale S */
  function rider(parent, S, y){
    const pos = document.createElement("div"); pos.className = "v9sw-pos";
    const sh = document.createElement("i"); sh.className = "v9sw-shadow";
    const spr = document.createElement("div"); spr.className = "v9sw-spr";
    Object.assign(pos.style, { width: (FW * S) + "px", height: (FH * S) + "px" });
    Object.assign(spr.style, { width: FW + "px", height: FH + "px", transform: "scale(" + S + ")" });
    Object.assign(sh.style, { left: (AX * S) + "px", top: (AY * S) + "px", width: (210 * S) + "px", height: (34 * S) + "px" });
    pos.appendChild(sh); pos.appendChild(spr); parent.appendChild(pos);
    let anim = RIDE, t0 = 0, raf = 0, loop = true, onEnd = null, x = 0;
    const put = (a)=>{ spr.style.backgroundImage = 'url("' + a.src + '")';
      spr.style.backgroundSize = (a.cols * PX) + "px " + (Math.ceil(a.n / a.cols) * PY) + "px"; };
    const frame = (i)=>{ spr.style.backgroundPosition = (-(i % anim.cols) * PX) + "px " + (-Math.floor(i / anim.cols) * PY) + "px"; };
    function tick(now){
      const f = Math.floor((now - t0) / anim.ms);
      if(!loop && f >= anim.n){ frame(anim.n - 1); raf = 0; const e = onEnd; onEnd = null; if(e) e(); return; }
      frame(f % anim.n); raf = requestAnimationFrame(tick);
    }
    const at = (nx, r)=>{ x = nx; pos.style.transform = "translate(" + (nx - AX * S) + "px," + (y - AY * S) + "px) rotate(" + (r || 0) + "deg)"; };
    return {
      el: pos,
      x: ()=> x,
      at,
      play(a, lp){
        return new Promise(res => {
          cancelAnimationFrame(raf); anim = a; loop = lp !== false; put(a); frame(0); t0 = performance.now();
          if(loop){ res(); } else { onEnd = res; setTimeout(()=>{ if(onEnd === res){ onEnd = null; res(); } }, a.n * a.ms + 800); }
          raf = requestAnimationFrame(tick);
        });
      },
      still(){ cancelAnimationFrame(raf); raf = 0; anim = RIDE; put(RIDE); frame(0); },
      /* ride from where she is to nx in ms (a little lean into the move, upright again at the end) */
      move(nx, ms, ease){
        const x0 = x, lean = nx > x0 ? -4 : 4, from = pos.style.transform;
        at(nx, 0);
        const to = pos.style.transform;
        const mid = "translate(" + ((x0 + nx) / 2 - AX * S) + "px," + (y - AY * S) + "px) rotate(" + lean + "deg)";
        const an = pos.animate([{ transform: from }, { transform: mid, offset: .5 }, { transform: to }],
          { duration: ms, easing: ease || "cubic-bezier(.25,.7,.3,1)" });
        return an.finished.catch(()=>{});
      },
      stop(){ cancelAnimationFrame(raf); raf = 0; }
    };
  }

  /* a voice line, never longer than lim ms here */
  const said = (speak, lim)=> Promise.race([Promise.resolve(guard(speak)).catch(()=>{}), wait(lim)]);

  /* [v9-gm-room] the room, over the whole window. In the lesson the game page is see-through, so the LESSON paints it on its
     own page, full screen (sme3_v9.js 7: "on" / "up" / "off"); opened on its own, the game paints it here, under the stage. */
  const embedded = (()=>{ try{ return window.parent !== window; }catch(e){ return true; } })();
  const tell = (ev, extra)=> guard(()=> parent.postMessage(Object.assign({ type: "v9-gmroom", ev }, extra || {}), "*"));
  function room(st){
    if(embedded){ tell("on"); return { lesson: true, remove: ()=> tell("off") }; }
    const r = document.createElement("div"); r.id = "v9sw-room";
    document.body.insertBefore(r, st);
    return r;
  }
  /* the room and the wordmark go up together: the room by the window's height, the wordmark by the same distance on screen */
  function slideUp(r, t, st, ms){
    const z = st.getBoundingClientRect().height / 750 || 1;
    const ease = "cubic-bezier(.6,0,.3,1)";
    let h = innerHeight;
    if(r.lesson){ guard(()=>{ h = Math.max(h, parent.innerHeight || 0); }); }   /* the lesson's window (same page: it can be read) */
    t.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(" + (-h / z) + "px)", opacity: 1 }], { duration: ms, easing: ease, fill: "forwards" });
    if(r.lesson){ tell("up", { ms }); return wait(ms + 30); }
    const a = r.animate([{ transform: "translateY(0)" }, { transform: "translateY(" + (-h) + "px)" }], { duration: ms, easing: ease, fill: "forwards" });
    return a.finished.catch(()=>{});
  }

  async function cover(speak){
    const st = document.getElementById("stage");
    if(!st) return;
    const rm = room(st);
    await ready();
    const box = document.createElement("div"); box.id = "v9sw-cover";
    const t = document.createElement("img"); t.className = "v9sw-title"; t.src = TITLE; t.alt = "आइए, खेलना सीखें!";
    box.appendChild(t); st.appendChild(box); st.classList.add("v9sw-busy");
    const sw = rider(box, 1, 736), CX = W / 2;
    try{
      if(reduce()){
        t.classList.add("v9sw-shown"); sw.still(); sw.at(CX);
        await said(speak, 9000); await wait(500);
        return;      /* the room and the wordmark simply go */
      }
      sw.at(-260); sw.play(RIDE);
      setTimeout(()=> t.classList.add("v9sw-in"), 150);
      await sw.move(CX, 1700);
      await wait(250);
      t.classList.remove("v9sw-in"); t.classList.add("v9sw-say");     /* [v9-gm-room] no second pop-in when she stops talking */
      await said(speak, 9000);
      t.classList.remove("v9sw-say"); t.classList.add("v9sw-shown");
      await wait(200);
      await sw.play(TRICK, false);
      sw.play(RIDE);
      await sw.move(W + 260, 1250, "cubic-bezier(.55,0,.85,.45)");
      sw.stop(); sw.el.remove();
      /* [v9-gm-room] she is gone: the room and the wordmark slide up, the table is under them */
      await wait(150);
      await slideUp(rm, t, st, 1000);
    } finally {
      sw.stop(); box.remove(); rm.remove(); st.classList.remove("v9sw-busy");
    }
  }

  /* [v9-gm-padav] the stage's name is the user's logo (gm_padav1|2.webp, art_src/make_gm_padav.py). It drops in from above,
     over Swiftee, and lands on the word «पहला» / «दूसरा» of her line; it gives a little bounce on «पड़ाव»; when she has
     said it all and flipped, it goes back up as she rides out. The words' times are the game's own (CUES, vo_cues.py),
     read against the clip's own clock (sync.t(): ms into the clip, -1 once it is not playing). */
  const PADAV = [IMG + "gm_padav1.webp", IMG + "gm_padav2.webp"];
  PADAV.forEach(load);
  const LAND = 390;     /* ms from the drop's start to the moment it lands (60% of v9swDrop's .65s) */
  function wordAt(list, w, from){
    const nf = (x)=> String(x).normalize("NFC").replace(/[^\u0900-\u097F]/g, "");
    for(const e of (list || [])){ if(e[1] >= (from || 0) && nf(e[0]) === nf(w)) return e[1]; }
    return -1;
  }
  /* wait until the clip is ms in (or it has ended / never played: then a little past ms on the wall clock) */
  function until(sync, ms, t0){
    return new Promise(res => {
      (function tick(){
        const t = sync && sync.t ? guard(sync.t) : -1;
        const wall = performance.now() - t0;
        if((typeof t === "number" && t >= ms) || (!(t >= 0) && wall >= ms + 250) || wall >= ms + 1500) return res();
        requestAnimationFrame(tick);
      })();
    });
  }

  async function stage(n, title, speak, sync){
    const st = document.getElementById("stage");
    if(!st) return;
    await Promise.race([Promise.all([ready(), load(PADAV[n] || PADAV[0])]), wait(3000)]);
    const box = document.createElement("div"); box.id = "v9sw-stage";
    const pd = document.createElement("div"); pd.className = "v9sw-pd"; pd.setAttribute("role", "status");
    const bob = document.createElement("span"); bob.className = "v9sw-pdbob";
    const logo = document.createElement("img"); logo.className = "v9sw-pdimg"; logo.alt = title; logo.src = PADAV[n] || PADAV[0];
    logo.onerror = ()=>{ const tx = document.createElement("span"); tx.className = "v9sw-txt"; tx.textContent = title; logo.replaceWith(tx); };
    bob.appendChild(logo); pd.appendChild(bob); box.appendChild(pd); st.appendChild(box); st.classList.add("v9sw-busy");
    const sw = rider(box, .95, 716);
    const words = String(title).split(/\s+/);
    try{
      if(reduce()){
        pd.classList.add("v9sw-shown"); sw.still(); sw.at(W / 2);
        await said(speak, 9000); await wait(400);
        return;
      }
      sw.at(-260); sw.play(RIDE);
      const t0 = performance.now();
      const voice = said(speak, 9000);
      let talking = true; voice.then(()=>{ talking = false; });
      const list = sync && sync.words;
      const w1 = Math.max(0, wordAt(list, words[0], 0)), w2 = wordAt(list, words[1] || "", w1);
      /* the logo: from above, landing on the first word */
      until(sync, Math.max(0, w1 - LAND), t0).then(()=>{
        pd.classList.add("v9sw-drop");
        if(w2 >= 0) until(sync, w2, t0).then(()=>{ if(talking) bob.animate(
          [{ transform: "none" }, { transform: "scale(1.07,.95)" }, { transform: "scale(.98,1.03)" }, { transform: "none" }],
          { duration: 420, easing: "ease-out" }); });
      });
      await sw.move(420, 1300);
      /* while she speaks she keeps rolling, slowly, across the middle */
      const x0 = sw.x(), t1 = performance.now();
      while(talking){
        await new Promise(r => requestAnimationFrame(r));
        sw.at(x0 + Math.min(1, (performance.now() - t1) / 6000) * 420);
      }
      if(!pd.classList.contains("v9sw-drop")) pd.classList.add("v9sw-drop");
      await wait(150);
      await sw.play(TRICK, false);
      sw.play(RIDE);
      /* she rides out; the logo goes back up, the way it came */
      pd.classList.remove("v9sw-drop"); pd.classList.add("v9sw-up");
      await sw.move(W + 260, 1100, "cubic-bezier(.55,0,.85,.45)");
    } finally {
      sw.stop(); box.remove(); st.classList.remove("v9sw-busy");
    }
  }

  return { cover, stage };
})();
