// Oben links die Münzen, oben rechts die Pfote. Im Pfoten-Menü: dein Hund, seine Zustände, Rufen, Sicherung.
import {pruefe, tag, FELL, MAGEN, glaenzt} from './stand.js';
import {TRICKS, LERNEN, koennen} from './tricks.js';
import {FELLE} from './felle.js';
import {hundeReihe, hundBild, alleNamen} from './hundwahl.js';
import {FREUND, freundeVon, herzBild} from './gassi.js';

const $ = id => document.getElementById(id);
const WERTE={tempo:'Tempo', sprungkraft:'Sprungkraft', ausdauer:'Ausdauer', lernfreude:'Lernfreude', gelassenheit:'Gelassenheit'};
const stufe=(v,namen,ab)=>namen[ab.filter(g=>v>=g).length];
const ZUSTAENDE=[     // Name, Balken (voll = gut), Wort
  ['Hunger',  z=>1-z.hunger,  z=>stufe(z.hunger,['Satt','Normal','Hungrig','Ausgehungert'],[0.25,0.55,0.85])],
  ['Durst',   z=>1-z.durst,   z=>stufe(z.durst,['Kein Durst','Normal','Durstig','Sehr durstig'],[0.25,0.55,0.85])],
  ['Energie', z=>z.energie,   (z,h)=>h.schlaf.bis>0?'Schläft':stufe(z.energie,['Erschöpft','Müde','Normal','Ausgeruht'],[0.15,0.45,0.75])],
  ['Magen',   z=>1-z.magen,   z=>stufe(z.magen,['Normal','Etwas flau','Übel'],[MAGEN.flau,1])],
  ['Fell',    z=>1-z.fell,    z=>glaenzt(z)?'Glänzend':stufe(z.fell,['Sauber','Normal','Schmutzig','Sehr schmutzig'],[FELL.sauber,FELL.schmutzig,FELL.juckt])],
  ['Laune',   z=>z.laune,     z=>Math.round(z.laune*100)+' %'],
  ['Bindung', z=>z.bindung,   z=>Math.round(z.bindung*100)+' %'],
];
export const fellWort = hund => ZUSTAENDE.find(q=>q[0]==='Fell')[2](hund.zustand);
const wann = ms => new Date(ms).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});

/* tiere: alle Hunde in der Wohnung · rufe(hund) · waehle(hund): ab jetzt geht es um ihn (oben im Bild steht dann, was er macht) */
export function pfotenMenue({stand, tiere, rufe, waehle, merke, auf}){
  let hund=stand.hund;      // der, den das Menü gerade zeigt
  const haus=stand.haus, huelle=$('pfoten'), name=$('hundname'), feld=$('namefeld'), taufe=$('taufe'), tauf=$('taufname'), klapp=$('spielstand'), datei=$('datei'), frage=$('frage'), text=$('sichertext');
  let neu=null;
  $('zustaende').innerHTML=ZUSTAENDE.map(([n])=>`<dt>${n}</dt><dd><i><b></b></i><span></span></dd>`).join('');
  /* zeigt diesen Hund: Name, Fell, Werte. Der Rest kommt mit male() */
  function zeig(h){ hund=h; $('hundart').textContent='Labrador · '+FELLE[hund.farbe].name;
    $('werte').innerHTML=Object.entries(WERTE).map(([k,n])=>`<span>${n} <b>${Number(hund.werte[k])||0}</b></span>`).join(''); reihe(); }
  const reihe=()=>{ const r=$('pfotenhunde'); r.hidden=tiere.length<2; if(!r.hidden) r.innerHTML=hundeReihe(tiere,hund); };
  zeig(hund);

  function male(){
    $('muenzen').querySelector('span').textContent=haus.muenzen;
    if(huelle.hidden) return;
    $('zustaende').querySelectorAll('dd').forEach((dd,i)=>{ const [,balken,wort]=ZUSTAENDE[i], v=balken(hund.zustand), b=dd.querySelector('b'); b.style.width=Math.round(v*100)+'%'; b.className=v<0.45?'knapp':''; dd.querySelector('span').textContent=wort(hund.zustand,hund); });
    { const f=freundeVon(hund), neu=hund.id+f.map(q=>q.name+q.p.toFixed(2)).join(), k=$('freunde'); if(k.dataset.da!==neu){ k.dataset.da=neu; k.hidden=!f.length; const gut=f.filter(q=>q.stufe>=3).length; k.querySelector('b').textContent=gut?(gut===1?'1 Freund':gut+' Freunde'):f.length===1?'1 Bekannter':f.length+' Bekannte'; k.querySelector('ul').innerHTML=f.map(q=>`<li>${hundBild({farbe:q.fell})}<span>${q.name}<small>${FREUND.worte[q.stufe][0].toUpperCase()+FREUND.worte[q.stufe].slice(1)}</small></span>${herzBild(q.p)}</li>`).join(''); } }      // mit wem er sich auf der Spielwiese und unterwegs angefreundet hat
    const l=Object.keys(TRICKS).filter(id=>koennen(hund,id)>=LERNEN.sitzt).map(id=>TRICKS[id].name); $('kann').hidden=!l.length; $('kann').querySelector('span').textContent=l.join(', ');
  }
  const gesichert = () => { text.textContent = haus.gesichert ? 'Zuletzt gesichert: '+wann(haus.gesichert) : 'Noch nie gesichert'; };
  const zeigName = () => { name.textContent=hund.name||'Welpe'; name.hidden=false; feld.hidden=true; reihe(); };
  const zu = () => { feld.blur(); huelle.hidden=true; frage.hidden=true; neu=null; };

  $('pfotenknopf').addEventListener('click', ()=>{ auf(); if(hund!==stand.hund) zeig(stand.hund); zeigName(); klapp.open=$('freunde').open=false; frage.hidden=true; gesichert(); huelle.hidden=false; male(); });
  huelle.addEventListener('click', e=>{ if(e.target===huelle||e.target.closest('[data-zu]')) zu(); });
  $('pfotenhunde').addEventListener('click', e=>{ const h=tiere.find(t=>t.id===e.target.closest('button')?.dataset.hund); if(!h||h===hund) return; feld.blur(); zeig(h); zeigName(); waehle(h); male(); });
  // Name: beim Abholen vergeben, später über den Stift daneben ändern
  const taufen = wert => { const n=wert.trim().slice(0,16); if(n){ hund.name=n; merke(); } zeigName(); return !!n; };
  $('stift').addEventListener('click', ()=>{ if(!feld.hidden) return feld.blur(); feld.value=hund.name; name.hidden=true; feld.hidden=false; feld.focus(); feld.select(); });
  $('stift').addEventListener('pointerdown', e=>e.preventDefault());     // sonst verliert das Feld den Fokus und der Stift öffnet es gleich wieder
  feld.addEventListener('blur', ()=>{ if(!feld.hidden) taufen(feld.value); });
  feld.addEventListener('keydown', e=>{ if(e.key==='Enter') feld.blur(); });
  tauf.addEventListener('input', ()=>{ taufe.querySelector('button').disabled=!tauf.value.trim(); });
  taufe.addEventListener('submit', e=>{ e.preventDefault(); if(taufen(tauf.value)){ tauf.blur(); taufe.hidden=true; } });
  for(const k of [klapp,$('freunde')]) k.addEventListener('toggle', ()=>{ if(k.open) k.scrollIntoView({block:'nearest'}); });
  $('rufen').addEventListener('click', ()=>{ zu(); rufe(hund); });

  $('sichern').addEventListener('click', async ()=>{
    merke(); const d=new File([stand.packe()], `pawvale-sicherung-${tag()}.json`, {type:'application/json'});
    const fertig=()=>{ haus.gesichert=Date.now(); merke(); gesichert(); };
    if(navigator.canShare?.({files:[d]})){ try{ await navigator.share({files:[d]}); return fertig(); }catch(e){ if(e.name==='AbortError') return; } }     // iPhone: „In Dateien sichern“
    const a=document.createElement('a'); a.href=URL.createObjectURL(d); a.download=d.name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 10000); fertig();
  });
  $('einspielen').addEventListener('click', ()=>{ datei.value=''; datei.click(); });
  datei.addEventListener('change', async ()=>{
    const d=datei.files[0]; if(!d) return; frage.hidden=true; neu=null;
    try{ neu=pruefe(d.size<1e6 ? await d.text() : ''); }catch(e){ text.textContent=e.message; return; }
    const h=neu.hunde.liste.find(x=>x.id===neu.hunde.aktiv);
    frage.querySelector('p').textContent=`Sicherung${neu.am?' vom '+wann(neu.am):''}: ${neu.hunde.liste.length>1?alleNamen(neu.hunde.liste):h.name||'Welpe'}, ${neu.haushalt.muenzen} Münzen. Der jetzige Stand wird dabei ersetzt.`;
    frage.hidden=false; frage.scrollIntoView({block:'nearest'});
  });
  frage.addEventListener('click', e=>{
    if(e.target.closest('[data-nein]')){ frage.hidden=true; neu=null; }
    else if(e.target.closest('[data-ja]')&&neu){ if(stand.ersetze(neu)) location.reload(); else text.textContent='Das Einspielen hat nicht geklappt.'; }
  });

  navigator.storage?.persist?.();          // bittet den Browser, den Stand nicht von sich aus zu löschen
  setInterval(male, 400); male();
  return {male, zu, abholen:()=>{ const neu=tiere.find(t=>!t.name); if(neu){ zeig(neu); taufe.hidden=false; } }, get hund(){ return hund; }};
}
