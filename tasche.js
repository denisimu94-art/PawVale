// Was sie dabeihat (Nisi, 29.12.): der Knopf neben dem Pinsel mit der Zahl daran, die Karte zeigt jedes Leckerli in seinem Fach. Darunter sucht man aus, welches Spielzeug zum Spaziergang mitkommt (`haus.beutel`), das benutzt sie auf der Spielwiese (spielwiese.js).
import {LECKERLI, SPIELZEUG, TASCHE, dabei, symbol} from './waren.js';
import {BEUTEL, beutel, mitnehmbar} from './gassi.js';

const $ = id => document.getElementById(id);
/* bildVon(id): Foto vom Spielzeug (spielzeug.js) · merke(): speichern */
export function taschenMenue({haus, auf, bildVon, merke}){ const knopf=$('taschenknopf'), zahl=knopf.querySelector('b'), huelle=$('tasche'), faecher=$('taschenfaecher'), text=$('taschentext'); let seit=0, war=-1;
  function male(){ const n=dabei(haus); if(n!==war){ war=n; zahl.textContent=n; zahl.hidden=!n; knopf.setAttribute('aria-label',`Tasche, ${n} Leckerli dabei`); }
    if(huelle.hidden) return; const l=Object.keys(LECKERLI).flatMap(id=>Array(dabei(haus,id)).fill(id)), neu=l.join(); if(faecher.dataset.da===neu) return; faecher.dataset.da=neu;
    $('taschenzahl').textContent=`${n} von ${TASCHE}`; faecher.innerHTML=Array.from({length:TASCHE},(_,i)=>l[i]?`<i role="img" aria-label="${LECKERLI[l[i]].name}">${symbol(l[i])}</i>`:'<i class="leer"></i>').join('');
    text.textContent = n ? Object.entries(LECKERLI).filter(([id])=>dabei(haus,id)).map(([id,w])=>`${dabei(haus,id)} × ${w.name}`).join(' · ') : 'Noch nichts dabei'; }
  /* Spielzeug für unterwegs: antippen packt ein oder wieder aus. Die Fotos entstehen eins je Bild, sonst stockt das Handy beim Öffnen */
  const liste=$('beutel'); let voll=0;
  function packen(){ const da=mitnehmbar(haus), mit=beutel(haus), sortiert=[...mit,...da.filter(id=>!mit.includes(id))]; $('beutelzahl').textContent=`${mit.length} von ${BEUTEL}`; $('beuteltext').textContent=voll?'Mehr passt nicht hinein':mit.length?mit.map(id=>SPIELZEUG[id].name).join(' · '):'Noch nichts eingepackt';
    if(liste.dataset.da!==da.join()){ liste.dataset.da=da.join(); liste.innerHTML=sortiert.map(id=>`<button type="button" data-pack="${id}" aria-label="${SPIELZEUG[id].name}"></button>`).join(''); const male1=()=>{ const b=[...liste.children].find(b=>!b.firstChild); if(!b||huelle.hidden) return; b.innerHTML=`<img src="${bildVon(b.dataset.pack)}" alt="">`; requestAnimationFrame(male1); }; requestAnimationFrame(male1); }
    for(const b of liste.children) b.setAttribute('aria-pressed',mit.includes(b.dataset.pack)); }
  liste.addEventListener('click',e=>{ const id=e.target.closest('button')?.dataset.pack; if(!id||(e.isTrusted&&performance.now()-seit<350)) return; const mit=beutel(haus); clearTimeout(voll); voll=0; if(mit.includes(id)) haus.beutel=mit.filter(q=>q!==id); else if(mit.length<BEUTEL) haus.beutel=[...mit,id]; else voll=setTimeout(()=>{ voll=0; packen(); },1800); packen(); merke(); });
  const zu=()=>{ huelle.hidden=true; };
  knopf.addEventListener('click',()=>{ auf(); huelle.hidden=false; seit=performance.now(); faecher.dataset.da='?'; male(); liste.dataset.da='?'; packen(); });
  huelle.addEventListener('click',e=>{ if(e.isTrusted&&performance.now()-seit<350) return; if(e.target===huelle||e.target.closest('[data-zu]')) zu(); });
  setInterval(male,400); male(); return {male, zu, get offen(){ return !huelle.hidden; }}; }
