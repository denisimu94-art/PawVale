// Das Radio im Zimmer: die aufsteigenden Noten und das kleine Menü zum Aussuchen. Songs, Ton und „von allein an“ stehen in radioton.js
import * as THREE from 'three';
import {ton, SONGS, ALLE} from './radioton.js'; import {stumm} from './stumm.js';
export {SONGS, ALLE};

export function baueRadio(gruppe){
  let t=0; const fuss=new THREE.Vector3(0,0.46,0);
  const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); g.font='bold 52px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=7; g.strokeStyle='#fffaf0'; g.strokeText('♪',32,34); g.fillStyle='#c9704a'; g.fillText('♪',32,34);
  const bild=new THREE.CanvasTexture(c); bild.colorSpace=THREE.SRGBColorSpace;
  const noten=[0,1,2].map(() => { const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bild, transparent:true, depthWrite:false})); s.scale.setScalar(0.15); s.visible=false; s.renderOrder=3; gruppe.add(s); return s; });
  function schritt(dt, hier){ for(const s of noten) s.visible=ton.an; if(!ton.an) return; t+=dt; ton.raum(hier);
    noten.forEach((s,i) => { const u=(t*0.42+i/3)%1; s.position.set(fuss.x+Math.sin(u*6+i*2)*0.09, fuss.y+u*0.5, fuss.z); s.material.opacity=Math.sin(Math.PI*u); }); }
  /* die Noten steigen aus einem anderen Stück auf (Plattenspieler) */
  function nach(g,p=[0,0.46,0]){ if(noten[0].parent!==g) g.add(...noten); fuss.set(...p); }
  return {nach, wecke:ton.wecke, spiel:ton.spiel, aus:ton.aus, merke:ton.merke, schritt, get an(){ return ton.an; }, get wahl(){ return ton.wahl; }, get lied(){ return ton.lied; }, get datei(){ return ton.datei; }, get ton(){ return ton.ton; }, get laeuft(){ return ton.laeuft; }, get zeit(){ return ton.zeit; }, get laufend(){ return ton.laufend; }, springe:ton.springe};
}

/* Kleine Karte über dem Radio: antippen spielt den Song oder alle, was läuft, wird mit demselben Knopf wieder ausgeschaltet */
const PLAY='<path d="M11.200 6.300v19.400c0 1.200 1.300 1.900 2.300 1.300l14.600-9.700c.9-.6.900-2 0-2.600L13.500 5c-1-.6-2.300.1-2.300 1.300z"/>', PAUSE='<rect x="7.500" y="5.500" width="6.200" height="21" rx="2.200"/><rect x="18.300" y="5.500" width="6.200" height="21" rx="2.200"/>', RUND='<path d="M4.500 15v-2.500C4.500 10 6.500 8 9 8h12V5.200c0-.8.9-1.200 1.500-.7l6 4.700c.5.4.5 1.100 0 1.500l-6 4.700c-.6.5-1.5.1-1.5-.7V12H9.500c-.6 0-1 .4-1 1v2c0 1.100-.9 2-2 2s-2-.9-2-2zM27.500 17v2.500c0 2.500-2 4.500-4.500 4.500H11v2.800c0 .8-.9 1.200-1.500.7l-6-4.700c-.5-.4-.5-1.100 0-1.500l6-4.700c.6-.5 1.500-.1 1.500.7V20h11.5c.6 0 1-.4 1-1v-2c0-1.100.9-2 2-2s2 .9 2 2z"/>';
export function radioMenue({radio, waehle}){ const m=document.getElementById('radiomenu'); let seit=0;
  const knopf=(id,name,rechts,bild,jetzt)=>{ const an=radio.an&&radio.wahl===id; return `<button type="button" data-song="${id}" aria-pressed="${an}" aria-label="${name}${an?' ausschalten':' spielen'}"${jetzt?' class="jetzt"':''}><i><svg viewBox="0 0 32 32" aria-hidden="true">${an?PAUSE:bild}</svg></i><span>${name}</span><small>${rechts}</small></button>`; };
  function male(){ m.innerHTML=SONGS.map(l=>knopf(l.id,l.name,l.dauer,PLAY, radio.an&&radio.wahl===ALLE&&radio.lied===l.id)).join('')+knopf(ALLE,'Alle nacheinander','',RUND); }      // bei ALLE ist der fett, der gerade läuft
  m.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b||(e.isTrusted&&performance.now()-seit<350)) return; const an=b.getAttribute('aria-pressed')==='true'; m.hidden=true; if(!an) stumm(false); waehle(an?null:b.dataset.song);      // wer einen Song antippt, will ihn hören: dann geht der Ton wieder an
  });
  return {oeffne(){ male(); m.hidden=false; seit=performance.now(); }, zu(){ m.hidden=true; }, get offen(){ return !m.hidden; }, get mass(){ return [m.offsetWidth,m.offsetHeight]; }, set ort([x,y]){ m.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`; }}; }
