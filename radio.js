// Das Radio: Songs aus sounds/, der gewählte läuft in Schleife, dazu steigen Noten auf. Darunter das kleine Menü zum Aussuchen.
// Neuer Song = Datei in sounds/ und eine Zeile in SONGS
import * as THREE from 'three';

/* laut: gleicht aus, dass die Aufnahmen verschieden laut sind */
export const SONGS = [
  {id:'rug',    name:'Sunlight on the Rug',      datei:'sunlight_on_the_rug',      dauer:'2:58', laut:1},
  {id:'hearth', name:'Sunlight on the Hearth',   datei:'sunlight_on_the_hearth',   dauer:'2:56', laut:0.88},
  {id:'window', name:'The View from the Window', datei:'the_view_from_the_window', dauer:'2:58', laut:0.84},
];
const LAUT = 0.5, NEBENAN = 0.18;      // im selben Zimmer / in den anderen Zimmern

export function baueRadio(gruppe){
  let ac=null, laut=null, an=false, t=0, lied=SONGS[0], drin=null;      // lied: gewählt · drin: welcher Song gerade geladen ist
  const song=new Audio(); song.preload='none'; song.loop=true;      // lädt erst, wenn jemand einen Song wählt
  const lege=l=>{ if(drin!==l){ drin=l; song.src=`sounds/${l.datei}.mp3`; } };
  const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); g.font='bold 52px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=7; g.strokeStyle='#fffaf0'; g.strokeText('♪',32,34); g.fillStyle='#c9704a'; g.fillText('♪',32,34);
  const bild=new THREE.CanvasTexture(c); bild.colorSpace=THREE.SRGBColorSpace;
  const noten=[0,1,2].map(() => { const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bild, transparent:true, depthWrite:false})); s.scale.setScalar(0.15); s.visible=false; s.renderOrder=3; gruppe.add(s); return s; });
  const spiele = () => song.play().then(() => { if(!an) song.pause(); }).catch(() => {});
  /* beim Fingertipp aufrufen, bevor sie zum Radio geht: iPhones erlauben Ton nur so. Zu hören ist er erst ab spiel() */
  function wecke(id){ const A=window.AudioContext||window.webkitAudioContext;
    if(A && !ac){ ac=new A(); laut=ac.createGain(); laut.gain.value=0; ac.createMediaElementSource(song).connect(laut).connect(ac.destination); }      // Umweg, weil das iPhone die Lautstärke sonst nicht regeln lässt
    if(ac && ac.state!=='running') ac.resume(); if(!an){ lege(SONGS.find(l=>l.id===id)??lied); spiele(); } }
  function spiel(id){ lied=SONGS.find(l=>l.id===id)??lied; const neu=!an||drin!==lied; an=true; for(const s of noten) s.visible=true; if(!neu) return; laut?.gain.cancelScheduledValues(ac.currentTime); laut?.gain.setValueAtTime(0,ac.currentTime); lege(lied); song.currentTime=0; spiele(); laut?.gain.setTargetAtTime(LAUT*lied.laut,ac.currentTime,0.15); }
  function aus(){ an=false; for(const s of noten) s.visible=false; laut?.gain.setTargetAtTime(0,ac.currentTime,0.08); setTimeout(() => { if(!an) song.pause(); }, 400); }
  function schritt(dt, hier){ if(!an) return; t+=dt; laut?.gain.setTargetAtTime((hier?LAUT:NEBENAN)*lied.laut, ac.currentTime, 0.3);
    noten.forEach((s,i) => { const u=(t*0.42+i/3)%1; s.position.set(Math.sin(u*6+i*2)*0.09, 0.46+u*0.5, 0); s.material.opacity=Math.sin(Math.PI*u); }); }
  document.addEventListener('visibilitychange', () => { if(document.hidden){ song.pause(); ac?.suspend(); } else if(an){ ac?.resume(); spiele(); } });
  addEventListener('pointerup', () => { if(an && (song.paused || (ac && ac.state!=='running'))){ ac?.resume(); spiele(); } });
  return {wecke, spiel, aus, schritt, get an(){ return an; }, get lied(){ return lied.id; }, get datei(){ return song.src; }, get ton(){ return ac?.state; }, get laeuft(){ return !song.paused; }, get zeit(){ return song.currentTime; }};
}

/* Kleine Karte über dem Radio: antippen spielt den Song, der laufende wird mit demselben Knopf wieder ausgeschaltet */
const PLAY='<path d="M11.200 6.300v19.400c0 1.200 1.300 1.900 2.300 1.300l14.600-9.700c.9-.6.900-2 0-2.600L13.500 5c-1-.6-2.300.1-2.300 1.300z"/>', PAUSE='<rect x="7.500" y="5.500" width="6.200" height="21" rx="2.200"/><rect x="18.300" y="5.500" width="6.200" height="21" rx="2.200"/>';
export function radioMenue({radio, waehle}){ const m=document.getElementById('radiomenu'); let seit=0;
  function male(){ m.innerHTML=SONGS.map(l=>{ const an=radio.an&&radio.lied===l.id; return `<button type="button" data-song="${l.id}" aria-pressed="${an}" aria-label="${l.name}${an?' ausschalten':' spielen'}"><i><svg viewBox="0 0 32 32" aria-hidden="true">${an?PAUSE:PLAY}</svg></i><span>${l.name}</span><small>${l.dauer}</small></button>`; }).join(''); }
  m.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b||(e.isTrusted&&performance.now()-seit<350)) return; const an=b.getAttribute('aria-pressed')==='true'; m.hidden=true; waehle(an?null:b.dataset.song); });
  return {oeffne(){ male(); m.hidden=false; seit=performance.now(); }, zu(){ m.hidden=true; }, get offen(){ return !m.hidden; }, get mass(){ return [m.offsetWidth,m.offsetHeight]; }, set ort([x,y]){ m.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`; }}; }
