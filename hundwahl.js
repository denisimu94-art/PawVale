// Welcher Hund? (Nisi, 30.12.: bis zu 3) Die Reihe mit allen Hunden im Pfoten-Menü und an der Haustür, dazu die kleine Karte über Wanne und Pflegeschrank.
// Gibt es nur einen Hund, kommt nichts davon vor.
import {TRICKBILD} from './trickbild.js';
import {FELLE} from './felle.js';

const sicher=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
/* sein Umriss in seiner Fellfarbe, daran erkennt man ihn auf einen Blick */
export const hundBild=t=>`<svg viewBox="0 0 32 32" style="fill:${FELLE[t.farbe].bild}" aria-hidden="true">${TRICKBILD.sitz}</svg>`;
export const hundName=t=>t.name||'Welpe';
export const hundeReihe=(tiere,jetzt)=>tiere.map(t=>`<button type="button" data-hund="${sicher(t.id)}" aria-pressed="${t===jetzt}"><i>${hundBild(t)}</i><span>${sicher(hundName(t))}</span></button>`).join('');
/* „Bobby, Luna und Kasimir“ */
export const alleNamen=tiere=>{ const l=tiere.map(hundName); return l.length<2?l.join(''):l.slice(0,-1).join(', ')+' und '+l.at(-1); };

/* Karte über einem Möbel, sieht aus wie die am Radio. wort(t): was rechts steht, zum Beispiel wie sauber er ist · blass(t): geht gerade nicht (der Tipp darauf sagt dann, warum) */
export function werMenue({tiere}){ const m=document.getElementById('wermenu'); let seit=0, dann=null, von=null;
  m.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||(e.isTrusted&&performance.now()-seit<350)) return; m.hidden=true; dann(tiere.find(t=>t.id===b.dataset.hund)); });
  return {oeffne(moebel,wort,blass,tu){ von=moebel; dann=tu; m.innerHTML=tiere.map(t=>`<button type="button" data-hund="${sicher(t.id)}"${blass(t)?' class="bald"':''}><i>${hundBild(t)}</i><span>${sicher(hundName(t))}</span><small>${wort(t)}</small></button>`).join(''); m.hidden=false; seit=performance.now(); },
    zu(){ m.hidden=true; }, get offen(){ return !m.hidden; }, get von(){ return von; }, get mass(){ return [m.offsetWidth,m.offsetHeight]; }, set ort([x,y]){ m.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`; }}; }
