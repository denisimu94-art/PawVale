// Musik für den Wettkampf: ein Song auf der Bühne, einer bei der Siegerehrung (beide von Nisi, 29.12.). Das Radio schweigt solange.
import {ausgang} from './stumm.js';
import {nahtlos} from './nahtlos.js';
/* vorspiel: so viele Sekunden ist der Anfang ganz leise (ein Harfenlauf, während er auf die Bühne läuft), da wird er lauter gedreht. Bei `ab` setzt die Musik richtig ein, genau zum ersten Kommando. Klingt der Song aus, geht es dort ohne Naht weiter (nahtlos.js) */
export const LIEDER={buehne:{datei:'a_ribbon_in_the_grass',laut:0.42,vorspiel:6.2,ab:6.7,raus:113.58}, ehrung:{datei:'confetti_on_the_podium',laut:0.48,ab:0.2,raus:53.7}};
export function wettMusik(radio){ let ac=null, jetzt='', vorher=null, mal=1; const L={};
  /* holt beide Songs schon, wenn das Menü an der Haustür aufgeht, damit sie beim Auftritt pünktlich da sind */
  function lade(){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; if(!ac){ ac=new A(); for(const k in LIEDER){ const g=ac.createGain(); g.gain.value=0; g.connect(ausgang(ac)); L[k]={g, kette:nahtlos(ac,g,{naechstes:()=>LIEDER[k]})}; } }
    for(const k in L) L[k].kette.lade(LIEDER[k]).catch(()=>{}); }
  /* muss direkt beim Fingertipp laufen, sonst bleibt das iPhone stumm */
  function wecke(){ lade(); if(ac&&ac.state!=='running') ac.resume(); }
  function spiel(k){ if(jetzt===k) return; const alt=jetzt; jetzt=k; if(!alt&&k&&radio.an){ vorher=radio.wahl; radio.aus(); } if(!ac) return; if(alt){ L[alt].g.gain.setTargetAtTime(0,ac.currentTime,0.35); setTimeout(()=>{ if(jetzt!==alt) L[alt].kette.halt(); },1600); }
    if(k){ L[k].kette.starte(LIEDER[k]).then(()=>{ if(jetzt!==k) return; const g=L[k].g.gain, {laut,vorspiel}=LIEDER[k], t=ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(vorspiel?laut*2:laut,t,0.4); if(vorspiel) g.setTargetAtTime(laut,t+vorspiel,0.08); }); } else if(vorher){ const v=vorher; vorher=null; setTimeout(()=>radio.spiel(v),900); } }
  /* bellt er auf der Bühne, geht die Musik so lange etwas zurück, sonst hört man ihn nicht */
  function leiser(k){ if(k===mal) return; mal=k; if(ac&&jetzt) L[jetzt].g.gain.setTargetAtTime(LIEDER[jetzt].laut*k,ac.currentTime,k<1?0.05:0.35); }
  document.addEventListener('visibilitychange',()=>{ if(!ac) return; if(document.hidden) ac.suspend(); else if(jetzt) ac.resume(); });
  return {lade, wecke, spiel, leiser, get jetzt(){ return jetzt; }, get laeuft(){ return jetzt&&L[jetzt]?L[jetzt].kette.laeuft:false; }, get datei(){ return jetzt&&L[jetzt]?L[jetzt].kette.datei:''; }}; }
