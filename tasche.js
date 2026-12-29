// Was sie dabeihat (Nisi, 29.12.): der Knopf neben dem Pinsel mit der Zahl daran, die Karte zeigt jedes Leckerli in seinem Fach. Spielzeug für unterwegs kommt mit dem Spaziergang (Paket 8) dazu.
import {LECKERLI, TASCHE, dabei, symbol} from './waren.js';

const $ = id => document.getElementById(id);
export function taschenMenue({haus, auf}){ const knopf=$('taschenknopf'), zahl=knopf.querySelector('b'), huelle=$('tasche'), faecher=$('taschenfaecher'), text=$('taschentext'); let seit=0, war=-1;
  function male(){ const n=dabei(haus); if(n!==war){ war=n; zahl.textContent=n; zahl.hidden=!n; knopf.setAttribute('aria-label',`Tasche, ${n} Leckerli dabei`); }
    if(huelle.hidden) return; const l=Object.keys(LECKERLI).flatMap(id=>Array(dabei(haus,id)).fill(id)), neu=l.join(); if(faecher.dataset.da===neu) return; faecher.dataset.da=neu;
    $('taschenzahl').textContent=`${n} von ${TASCHE}`; faecher.innerHTML=Array.from({length:TASCHE},(_,i)=>l[i]?`<i role="img" aria-label="${LECKERLI[l[i]].name}">${symbol(l[i])}</i>`:'<i class="leer"></i>').join('');
    text.textContent = n ? Object.entries(LECKERLI).filter(([id])=>dabei(haus,id)).map(([id,w])=>`${dabei(haus,id)} × ${w.name}`).join(' · ') : 'Noch nichts dabei'; }
  const zu=()=>{ huelle.hidden=true; };
  knopf.addEventListener('click',()=>{ auf(); huelle.hidden=false; seit=performance.now(); faecher.dataset.da='?'; male(); });
  huelle.addEventListener('click',e=>{ if(e.isTrusted&&performance.now()-seit<350) return; if(e.target===huelle||e.target.closest('[data-zu]')) zu(); });
  setInterval(male,400); male(); return {male, zu, get offen(){ return !huelle.hidden; }}; }
