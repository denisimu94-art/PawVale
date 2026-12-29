// Musik für den Wettkampf: ein Song auf der Bühne, einer bei der Siegerehrung (beide von Nisi, 29.12.). Das Radio schweigt solange.
/* vorspiel: so viele Sekunden ist der Anfang ganz leise (ein Harfenlauf, während er auf die Bühne läuft), da wird er lauter gedreht. Bei `ab` setzt die Musik richtig ein, genau zum ersten Kommando. Ist der Song zu Ende, geht es dort weiter */
export const LIEDER={buehne:{datei:'a_ribbon_in_the_grass',laut:0.42,vorspiel:6.2,ab:6.7}, ehrung:{datei:'confetti_on_the_podium',laut:0.48}};
export function wettMusik(radio){ let ac=null, jetzt='', vorher=null, mal=1; const L={};
  /* muss direkt beim Fingertipp laufen, sonst bleibt das iPhone stumm. Beide Songs werden dabei einmal kurz angespielt, dann darf der zweite später von selbst anfangen */
  function wecke(){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; if(!ac){ ac=new A(); for(const k in LIEDER){ const a=new Audio(`sounds/${LIEDER[k].datei}.mp3`); a.preload='auto'; a.onended=()=>{ if(jetzt===k){ a.currentTime=LIEDER[k].ab??0; a.play().catch(()=>{}); } }; const g=ac.createGain(); g.gain.value=0; ac.createMediaElementSource(a).connect(g).connect(ac.destination); L[k]={a,g}; } }
    if(ac.state!=='running') ac.resume(); for(const k in L) L[k].a.play().then(()=>{ if(jetzt!==k) L[k].a.pause(); }).catch(()=>{}); }
  function spiel(k){ if(jetzt===k) return; const alt=jetzt; jetzt=k; if(!alt&&k&&radio.an){ vorher=radio.lied; radio.aus(); } if(!ac) return; if(alt){ L[alt].g.gain.setTargetAtTime(0,ac.currentTime,0.35); setTimeout(()=>{ if(jetzt!==alt) L[alt].a.pause(); },1600); }
    if(k){ L[k].a.currentTime=0; L[k].a.play().catch(()=>{}); const g=L[k].g.gain, {laut,vorspiel}=LIEDER[k], t=ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(vorspiel?laut*2:laut,t,0.4); if(vorspiel) g.setTargetAtTime(laut,t+vorspiel,0.08); } else if(vorher){ const v=vorher; vorher=null; setTimeout(()=>radio.spiel(v),900); } }
  /* bellt er auf der Bühne, geht die Musik so lange etwas zurück, sonst hört man ihn nicht */
  function leiser(k){ if(k===mal) return; mal=k; if(ac&&jetzt) L[jetzt].g.gain.setTargetAtTime(LIEDER[jetzt].laut*k,ac.currentTime,k<1?0.05:0.35); }
  document.addEventListener('visibilitychange',()=>{ if(!ac||!jetzt) return; if(document.hidden){ L[jetzt].a.pause(); ac.suspend(); } else { ac.resume(); L[jetzt].a.play().catch(()=>{}); } });
  return {wecke, spiel, leiser, get jetzt(){ return jetzt; }, get laeuft(){ return jetzt&&L[jetzt]?!L[jetzt].a.paused:false; }, get datei(){ return jetzt&&L[jetzt]?L[jetzt].a.src:''; }}; }
