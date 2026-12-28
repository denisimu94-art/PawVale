// Das Radio: spielt den Song aus sounds/ in Schleife, dazu steigen Noten auf
import * as THREE from 'three';

const SONG = 'sounds/sunlight_on_the_rug.mp3', LAUT = 0.5, NEBENAN = 0.18;      // im Wohnzimmer / in den anderen Zimmern

export function baueRadio(haus, ort){
  let ac=null, laut=null, an=false, t=0;
  const song=new Audio(); song.preload='none'; song.loop=true; song.src=SONG;      // lädt erst, wenn jemand das Radio antippt
  const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); g.font='bold 52px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=7; g.strokeStyle='#fffaf0'; g.strokeText('♪',32,34); g.fillStyle='#c9704a'; g.fillText('♪',32,34);
  const bild=new THREE.CanvasTexture(c); bild.colorSpace=THREE.SRGBColorSpace;
  const noten=[0,1,2].map(() => { const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bild, transparent:true, depthWrite:false})); s.scale.setScalar(0.15); s.visible=false; s.renderOrder=3; haus.add(s); return s; });
  const spiele = () => song.play().then(() => { if(!an) song.pause(); }).catch(() => {});
  function wecke(){ const A=window.AudioContext||window.webkitAudioContext;       // beim Fingertipp: iPhones erlauben Ton nur so
    if(A && !ac){ ac=new A(); laut=ac.createGain(); laut.gain.value=0; ac.createMediaElementSource(song).connect(laut).connect(ac.destination); }      // Umweg, weil das iPhone die Lautstärke sonst nicht regeln lässt
    if(ac && ac.state!=='running') ac.resume(); if(!an) spiele(); }
  function schalte(){ an=!an; for(const s of noten) s.visible=an;
    if(an){ spiele(); laut?.gain.setTargetAtTime(LAUT,ac.currentTime,0.1); }
    else { laut?.gain.setTargetAtTime(0,ac.currentTime,0.08); setTimeout(() => { if(!an) song.pause(); }, 400); }
    return an; }
  function schritt(dt, hier){ if(!an) return; t+=dt; laut?.gain.setTargetAtTime(hier?LAUT:NEBENAN, ac.currentTime, 0.3);
    noten.forEach((s,i) => { const u=(t*0.42+i/3)%1; s.position.set(ort.x+Math.sin(u*6+i*2)*0.09, ort.y+0.46+u*0.5, ort.z); s.material.opacity=Math.sin(Math.PI*u); }); }
  document.addEventListener('visibilitychange', () => { if(document.hidden){ song.pause(); ac?.suspend(); } else if(an){ ac?.resume(); spiele(); } });
  addEventListener('pointerup', () => { if(an && (song.paused || (ac && ac.state!=='running'))){ ac?.resume(); spiele(); } });
  return {wecke, schalte, schritt, get an(){ return an; }, get ton(){ return ac?.state; }, get laeuft(){ return !song.paused; }, get zeit(){ return song.currentTime; }};
}
