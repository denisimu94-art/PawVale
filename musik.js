// Musik für den Wettkampf: ein Song auf der Bühne, einer bei der Siegerehrung (beide von Nisi, 29.12.). Das Radio schweigt solange.
const LIEDER={buehne:{datei:'merrymaking_at_the_orchard_gate',laut:0.42}, ehrung:{datei:'glueck_auf_vier_pfoten',laut:0.48}};
export function wettMusik(radio){ let ac=null, jetzt='', vorher=null; const L={};
  /* muss direkt beim Fingertipp laufen, sonst bleibt das iPhone stumm. Beide Songs werden dabei einmal kurz angespielt, dann darf der zweite später von selbst anfangen */
  function wecke(){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; if(!ac){ ac=new A(); for(const k in LIEDER){ const a=new Audio(`sounds/${LIEDER[k].datei}.mp3`); a.loop=true; a.preload='auto'; const g=ac.createGain(); g.gain.value=0; ac.createMediaElementSource(a).connect(g).connect(ac.destination); L[k]={a,g}; } }
    if(ac.state!=='running') ac.resume(); for(const k in L) L[k].a.play().then(()=>{ if(jetzt!==k) L[k].a.pause(); }).catch(()=>{}); }
  function spiel(k){ if(jetzt===k) return; const alt=jetzt; jetzt=k; if(!alt&&k&&radio.an){ vorher=radio.lied; radio.aus(); } if(!ac) return; if(alt){ L[alt].g.gain.setTargetAtTime(0,ac.currentTime,0.35); setTimeout(()=>{ if(jetzt!==alt) L[alt].a.pause(); },1600); }
    if(k){ L[k].a.currentTime=0; L[k].a.play().catch(()=>{}); L[k].g.gain.cancelScheduledValues(ac.currentTime); L[k].g.gain.setTargetAtTime(LIEDER[k].laut,ac.currentTime,0.4); } else if(vorher){ const v=vorher; vorher=null; setTimeout(()=>radio.spiel(v),900); } }
  document.addEventListener('visibilitychange',()=>{ if(!ac||!jetzt) return; if(document.hidden){ L[jetzt].a.pause(); ac.suspend(); } else { ac.resume(); L[jetzt].a.play().catch(()=>{}); } });
  return {wecke, spiel, get jetzt(){ return jetzt; }, get laeuft(){ return jetzt&&L[jetzt]?!L[jetzt].a.paused:false; }, get datei(){ return jetzt&&L[jetzt]?L[jetzt].a.src:''; }}; }
