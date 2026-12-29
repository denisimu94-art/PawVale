// Was aus dem Radio kommt. Läuft als eigenes Modul vor spiel.js, damit die Musik schon auf dem Ladebildschirm anfängt (Nisi, 29.12.): darum hier nichts aus three.
// Sie ist von allein an, bis man sie am Radio ausmacht. Neuer Song = Datei in sounds/ und eine Zeile in SONGS (raus und ab: siehe nahtlos.js)
import {nahtlos} from './nahtlos.js';

/* laut: gleicht aus, dass die Aufnahmen verschieden laut sind. Der erste spielt, solange niemand etwas anderes gewählt hat */
export const SONGS = [
  {id:'wobbly', name:'Sunlight and Wobbly Paws', datei:'sunlight_and_wobbly_paws', dauer:'2:52', laut:1,    ab:0.09,  raus:163.35},
  {id:'rug',    name:'Sunlight on the Rug',      datei:'sunlight_on_the_rug',      dauer:'2:58', laut:1,    ab:2.13,  raus:165.85},
  {id:'hearth', name:'Sunlight on the Hearth',   datei:'sunlight_on_the_hearth',   dauer:'2:56', laut:0.88, ab:12.4,  raus:158.22},
  {id:'window', name:'The View from the Window', datei:'the_view_from_the_window', dauer:'2:58', laut:0.84, ab:14.37, raus:167.44},
];
export const ALLE = 'alle';            // statt eines Songs: alle nacheinander
const LAUT = 0.5, NEBENAN = 0.18, MERKE = 'pawvale_radio';      // im selben Zimmer / in den anderen Zimmern · MERKE: was zuletzt am Radio gewählt wurde, 'aus', ein Song oder ALLE

export const ton = (() => {
  let ac=null, laut=null, kette=null, an=false, wahl=SONGS[0].id, lied=SONGS[0];      // wahl: ein Song oder ALLE · lied: der gerade dran ist
  const such=id=>SONGS.find(l=>l.id===id), naechstes=l=>wahl===ALLE?SONGS[(SONGS.indexOf(l)+1)%SONGS.length]:such(wahl);
  /* Zu hören ist erst ab spiel() */
  function wecke(id){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return;
    if(!ac){ ac=new A(); laut=ac.createGain(); laut.gain.value=0; laut.connect(ac.destination); kette=nahtlos(ac,laut,{naechstes, pegel:l=>l.laut, gewechselt:l=>{ lied=l; }}); }
    if(ac.state!=='running') ac.resume(); if(!an) kette.oeffne(such(id)??lied); }
  /* was gerade schon läuft, fängt beim Umschalten nicht von vorn an */
  function spiel(w=wahl){ const lief=an, l=such(w)??lied; wahl=w; an=true; if(!kette||(lief&&l===lied)) return; lied=l;
    laut.gain.cancelScheduledValues(ac.currentTime); laut.gain.setValueAtTime(0,ac.currentTime); kette.starte(l); laut.gain.setTargetAtTime(LAUT,ac.currentTime,0.15); }
  function aus(){ an=false; laut?.gain.setTargetAtTime(0,ac.currentTime,0.08); setTimeout(() => { if(!an) kette?.halt(); }, 400); }
  function raum(hier){ if(an) laut?.gain.setTargetAtTime(hier?LAUT:NEBENAN, ac.currentTime, 0.3); }
  const merke=w=>{ try{ localStorage.setItem(MERKE, w||'aus'); }catch{} };

  document.addEventListener('visibilitychange', () => { if(document.hidden){ kette?.halt(); ac?.suspend(); } else if(an){ ac?.resume(); kette?.weiter(); } });
  /* Die meisten Browser (das iPhone immer) lassen Ton erst nach einem Fingertipp zu: Dann fängt die Musik beim ersten an, auch auf dem Ladebildschirm */
  const tipp=()=>{ if(!an||!kette||document.hidden) return; if(ac.state!=='running') ac.resume(); kette.weiter(); kette.oeffne(lied); };
  for(const n of ['pointerup','touchend','click','keydown']) addEventListener(n,tipp,{capture:true, passive:true});

  let war=null; try{ war=localStorage.getItem(MERKE); }catch{}
  if(war!=='aus'){ const w=war===ALLE||such(war)?war:SONGS[0].id; wecke(w); spiel(w); }      // wo der Browser es erlaubt (App auf dem Home-Bildschirm unter Android), gleich
  return {wecke, spiel, aus, raum, merke, get an(){ return an; }, get wahl(){ return wahl; }, get lied(){ return lied.id; }, get datei(){ return kette?.a.src??''; }, get ton(){ return ac?.state; }, get laeuft(){ return !!kette&&!kette.a.paused; }, get zeit(){ return kette?.a.currentTime??0; }, get abspieler(){ return kette?.beide??[]; }};
})();
