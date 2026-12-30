// Der Katalog (Shop) und das kleine Menü am Futternapf und am Leckerli-Glas. Was es gibt und was es kostet, steht in waren.js.
import {FAECHER, HOECHSTENS, vorrat, dabei, kaufbar, kaufe, symbol} from './waren.js';

const $ = id => document.getElementById(id), MUENZE='<i class="muenze"></i>';

/* gekauft: danach speichern und die Münzanzeige auffrischen */
/* bildVon(fach,id): Foto statt Symbol (Spielzeug), gibt null, solange es noch keins gibt · nachFoto: macht eins davon */
export function katalog({haus, gekauft, auf, bildVon=()=>null}){
  const huelle=$('laden'), tabs=$('faecher'), liste=huelle.querySelector('.liste'), kasse=$('kasse'), geld=$('ladengeld').querySelector('b'), knopf=$('kaufen'), zahlFeld=kasse.querySelector('output');
  let fach='futter', wahl='dose', zahl=1, seit=0, dankT=0, foto=0;
  /* Die Fotos entstehen nach und nach, eins je Bild, damit das Handy beim Öffnen nicht stockt */
  function fotos(){ cancelAnimationFrame(foto); const i=liste.querySelector('i[data-foto]'); if(!i||huelle.hidden) return; foto=requestAnimationFrame(()=>{ const id=i.dataset.foto, b=bildVon(fach,id,true); i.removeAttribute('data-foto'); if(b) i.innerHTML=`<img src="${b}" alt="">`; fotos(); }); }
  tabs.innerHTML=Object.entries(FAECHER).map(([k,f])=>`<button type="button" data-fach="${k}"${f.bald?' class="bald"':''}><i>${symbol(k)}</i>${f.name}</button>`).join('');

  function male(){ const F=FAECHER[fach]; geld.textContent=haus.muenzen; liste.dataset.fach=fach; for(const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.fach===fach);
    kasse.hidden=!!F.bald; if(F.bald){ liste.innerHTML=`<p>${F.name} kommt später in den Katalog.</p>`; return; }
    let gruppe=''; liste.innerHTML=Object.entries(F.waren).map(([id,w])=>{ const kopf=w.gruppe&&w.gruppe!==gruppe?`<h3>${gruppe=w.gruppe}</h3>`:'', b=bildVon(fach,id), n=vorrat(haus,fach,id), gratis=!w.preis, mit=fach==='leckerli'?dabei(haus,id):0; return kopf+`<button type="button" data-ware="${id}"${gratis?' disabled':''} aria-pressed="${id===wahl}"><i${b===null?'':` class="foto"${b?'':` data-foto="${id}"`}`}>${b===null?symbol(id):b?`<img src="${b}" alt="">`:''}</i><span><b>${w.name}</b><small>${w.text}</small><small class="da">${w.einmal?(gratis?'Hast du immer':n?'Gehört dir':'Hast du noch nicht'):gratis?'Immer im Vorrat':mit?`${mit} in der Tasche${n?`, ${n} im Glas`:''}`:n?`Vorrat: ${n}${w.art==='shampoo'?n>1?' Bäder':' Bad':''}`:'Noch nichts im Vorrat'}</small></span><em>${gratis?'gratis':w.preis+MUENZE}</em></button>`; }).join(''); fotos();
    const w=F.waren[wahl], m=kaufbar(haus,fach,wahl); zahl=Math.max(1,Math.min(zahl,m)); zahlFeld.textContent=zahl; kasse.querySelector('[data-mal="-1"]').disabled=zahl<=1; kasse.querySelector('[data-mal="1"]').disabled=zahl>=m;
    knopf.disabled=m<1; knopf.innerHTML = m>0 ? `Kaufen <span>${w.preis*zahl}${MUENZE}</span>` : w.einmal&&vorrat(haus,fach,wahl) ? 'Hast du schon' : vorrat(haus,fach,wahl)>=HOECHSTENS ? 'Der Vorrat ist voll' : 'Zu wenig Münzen'; }
  function zeige(f,id){ clearTimeout(dankT); fach=f; const W=FAECHER[f].waren; wahl = W?.[id]?.preis ? id : W ? Object.keys(W).find(k=>W[k].preis&&!(W[k].einmal&&vorrat(haus,f,k)))??Object.keys(W).find(k=>W[k].preis) : null; zahl=1; male(); liste.scrollTop=0; }

  const zu = () => { huelle.hidden=true; };
  huelle.addEventListener('click', e=>{ if(e.isTrusted&&performance.now()-seit<350) return;      // derselbe Fingertipp, der den Katalog öffnet, soll darin nichts auslösen
    if(e.target===huelle||e.target.closest('[data-zu]')) return zu();
    const b=e.target.closest('button'); if(!b||b.disabled) return;
    if(b.dataset.fach) zeige(b.dataset.fach); else if(b.dataset.ware){ if(wahl!==b.dataset.ware) zahl=1; wahl=b.dataset.ware; clearTimeout(dankT); male(); } else if(b.dataset.mal){ zahl+=Number(b.dataset.mal); clearTimeout(dankT); male(); }
    else if(b===knopf&&kaufe(haus,fach,wahl,zahl)){ const wo=gekauft(fach,wahl); zahl=1; male(); const da=liste.querySelector(`[data-ware="${wahl}"] .da`); if(wo) da.textContent=wo; da.classList.add('neu'); knopf.textContent='Gekauft'; knopf.disabled=true; clearTimeout(dankT); dankT=setTimeout(male,wo?1700:900); } });      // kurz „Gekauft“, damit ein zweiter Tipp nicht gleich noch einmal kauft
  return {oeffne(f='futter',id){ auf?.(); zeige(f,id); huelle.hidden=false; seit=performance.now(); fotos(); }, zu, get offen(){ return !huelle.hidden; }};
}

/* menge(id): zählt etwas anderes als den Vorrat, zum Beispiel, was in der Tasche ist (Schnüffelmatte, Kong) */
/* Am Futternapf, am Leckerli-Glas, an der Wanne und am Pflegeschrank: ein Kreis je Sorte, die im Vorrat ist, dazu „+“ zum Nachkaufen. art: nur Shampoo oder nur Bürsten. Sieht aus wie das Hund-Menü und schwebt darüber */
export function napfMenue({haus, waehle, nachkaufen}){
  const m=$('napfmenu'); let seit=0, fach='futter', art;
  m.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b||(e.isTrusted&&performance.now()-seit<350)) return; m.hidden=true; if(b.dataset.sorte) waehle(fach,b.dataset.sorte); else nachkaufen(fach,art); });
  return {oeffne(f,a,menge){ fach=f; art=a; const W=FAECHER[f].waren, wieviel=menge??(id=>vorrat(haus,f,id)); m.innerHTML=Object.keys(W).filter(id=>wieviel(id)>0&&(!a||menge||W[id].art===a)).map(id=>{ const n=W[id].einmal?Infinity:wieviel(id); return `<button type="button" data-sorte="${id}" aria-label="${W[id].name}">${symbol(id)}${n===Infinity?'':`<b>${n}</b>`}</button>`; }).join('')+`<button type="button" data-mehr aria-label="Nachkaufen">${symbol('mehr')}</button>`; m.hidden=false; seit=performance.now(); },
    zu(){ m.hidden=true; }, get offen(){ return !m.hidden; }, get fach(){ return fach; }, get art(){ return art; }, set ort([x,y]){ m.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`; }, get breit(){ return m.offsetWidth; }};
}
