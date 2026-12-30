/* ============================================================== [v9-bgm2] which music plays where (the user 2026-12-30).
   «कार्ड वाला गेम … उसमें जो बैकग्राउंड म्यूजिक है वो ये वाला यूज हो … वॉल्यूम 28% … कवर पेज में … 15%»:
     the cover            → bgm_cute_cats (art_src/bgm_cute_cats_src.mp3, the user's «andriih-cute-cats-pets-logo»), 15 %
     the card game page   → bgm_cute_cats, 28 %, from its start when the game's page opens
     every other page     → the shell's own bgm_standard_2 at its own 14 %, as before
     the end screen       → no music (the shell's bgmStop, as before).
   game_jodi.html is NOT touched: the music is the lesson shell's, playing under the game's iframe. This only chooses
   the shell's track and level. The shell keeps doing the rest with its own code: the step-down while one of its voices
   speaks, mute, tab-away pause, the stop on the end screen. Each track is its own <audio> element through the voice
   AudioContext (a gain node), as the shell does, since a media element can be wired to Web Audio only once.
   Browsers allow sound only after a tap. So the cover music starts with the page when the browser allows it, and
   otherwise on the child's first tap on the cover. */
(function(){
  "use strict";
  const guard = (f)=>{ try{ return f(); }catch(e){} };
  if(typeof bgmUpdate !== "function" || typeof bgmStart !== "function" || window.__v9bgm) return;
  window.__v9bgm = true;

  const CATS = "bgm_cute_cats", STD = BGM_ID;            // STD = "bgm_standard_2"
  const VOL = { cover: 0.15, game: 0.28, lesson: BGM_VOL }; // lesson = the shell's own 0.14
  const tracks = {};                                       // id → { el, gain }
  let started = false, mode = null;

  const make = (id)=>{
    if(tracks[id]) return tracks[id];
    const el = new Audio("assets/Audio/" + id + "." + AUDIO_EXT); el.loop = true; el.preload = "auto";
    let gain = null;
    const c = _resumeVoiceAudio();
    if(c && c.createMediaElementSource){
      try{ const s = c.createMediaElementSource(el); gain = c.createGain(); gain.gain.value = 0;
           s.connect(gain); gain.connect(c.destination); }catch(e){ gain = null; }
    }
    if(!gain) el.volume = 0;
    return (tracks[id] = { el, gain });
  };
  const fadeOut = (t)=>{
    if(t.gain){ const c = t.gain.context, g = t.gain.gain;
      try{ g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(0, c.currentTime + 0.3); }catch(e){ g.value = 0; } }
    else guard(()=>{ t.el.volume = 0; });
    setTimeout(()=>{ if(t.el !== _bgm) guard(()=> t.el.pause()); }, 320);
  };
  /* the shell's _bgm / _bgmGain / BGM_VOL now point at the chosen track; bgmUpdate() does the rest */
  const use = (id, vol, fromStart)=>{
    const t = make(id);
    if(_bgm && _bgm !== t.el){ const old = Object.values(tracks).find(o => o.el === _bgm); if(old) fadeOut(old); }
    if(fromStart && _bgm !== t.el) guard(()=>{ t.el.currentTime = 0; });
    _bgm = t.el; _bgmGain = t.gain; BGM_ID = id; BGM_VOL = vol;
    bgmUpdate();
  };

  /* Play: the lesson's own music from here on (the shell's bgmStart then turns it on, inside the tap) */
  const _start = bgmStart;
  window.bgmStart = function(){
    started = true; mode = "lesson";
    guard(()=> use(STD, VOL.lesson));
    /* the game's track gets its play() inside this tap too, silent, so a phone lets it sound later without a tap */
    guard(()=>{ const t = tracks[CATS]; if(t && t.el.paused){ const p = t.el.play(); if(p && p.then) p.then(()=>{ if(t.el !== _bgm) t.el.pause(); }, ()=>{}); } });
    return _start.apply(this, arguments);
  };

  const want = ()=>{
    const b = document.body;
    if(!started && b.classList.contains("is-start")) return b.classList.contains("loaded") ? "cover" : null;
    const s = (typeof state !== "undefined" && CARD.slides) ? CARD.slides[state.idx] : null;
    if(!s || s.type === "CELEBRATION") return null;   // the end screen: the shell's bgmStop
    return s.type === "IFRAME_GAME" ? "game" : "lesson";
  };
  const tick = ()=> guard(()=>{
    const m = want();
    if(m === mode) return;
    mode = m;
    if(m === "cover"){ use(CATS, VOL.cover); _bgmOn = true; bgmUpdate(); }
    else if(m === "game"){ use(CATS, VOL.game, true); _bgmOn = true; bgmUpdate(); }
    else if(m === "lesson") use(STD, VOL.lesson);      // on only if Play turned it on (as before)
  });
  setInterval(tick, 150); tick();

  /* unmute: the music comes back at once (the shell's setMuted only silences it; the shell brought it back with the
     next voice, and the card game's page has none of the shell's voices) */
  if(typeof setMuted === "function"){
    const _mute = setMuted;
    window.setMuted = function(){ const r = _mute.apply(this, arguments); guard(bgmUpdate); return r; };
  }

  /* a refused start (no tap yet) gets its play() on the first tap */
  ["pointerdown", "touchend", "keydown", "click"].forEach(ev => document.addEventListener(ev, ()=> guard(()=>{
    tick();
    if(_bgmOn && _bgm && _bgm.paused && !document.hidden){ _resumeVoiceAudio(); bgmUpdate(); }
  }), true));

  window.V9BGM = { tracks, mode: ()=> mode, VOL };   // for checks
})();
