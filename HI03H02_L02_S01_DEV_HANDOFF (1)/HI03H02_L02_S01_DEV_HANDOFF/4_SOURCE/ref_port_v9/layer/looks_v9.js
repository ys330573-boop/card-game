/* ============================================================== [v9-looks] ?look=1 … ?look=5 picks one of the five board looks
   for D1 … G6 (looks_v9.css). No ?look = the current look. */
(function(){
  "use strict";
  try{
    const m = /[?&]look=([1-5])\b/.exec(location.search);
    if(m){ document.body.classList.add("lk", "lk" + m[1]); }
  }catch(e){}
})();
