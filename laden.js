// Der Katalog (Shop) und das kleine Menü am Futternapf und am Leckerli-Glas. Was es gibt und was es kostet, steht in waren.js.
import {FAECHER, STILE, HOECHSTENS, vorrat, dabei, kaufbar, kaufe, symbol} from './waren.js';

const $ = id => document.getElementById(id), MUENZE='<i class="muenze"></i>';

/* gekauft: danach speichern und die Münzanzeige auffrischen */
/* bildVon(fach,id): Foto statt Symbol (Spielzeug), gibt null, solange es noch keins gibt · nachFoto: macht eins davon */
/* eigen(fach,id): wo ihr Stück ist und was der Knopf damit tut ({wo, tu}) · stelle(id): tut es · zuDa: der Katalog ist zu, Bilder dürfen weg */
/* taten(fach,id): mehrere Knöpfe statt einem ({wie, text, frei}), für Möbel, die man beliebig oft kaufen kann. gekauft und stelle bekommen das `wie` dann mit */
export function katalog({haus, gekauft, auf, bildVon=()=>null, eigen=()=>null, taten=()=>null, stelle, zuDa}){
  const huelle=$('laden'), tabs=$('faecher'), liste=huelle.querySelector('.liste'), kasse=$('kasse'), geld=$('ladengeld').querySelector('b'), knopf=$('kaufen'), zahlFeld=kasse.querySelector('output'), stile=$('stile'); let stil='alle';
  let fach='futter', wahl='dose', zahl=1, seit=0, dankT=0, foto=0;
  /* Die Fotos entstehen nach und nach, eins je Bild, damit das Handy beim Öffnen nicht stockt */
  function fotos(){ cancelAnimationFrame(foto); if(huelle.hidden) return; const r=liste.getBoundingClientRect(), i=[...liste.querySelectorAll('i[data-foto]')].find(i=>{ const b=i.getBoundingClientRect(); return b.top<r.bottom+260&&b.bottom>r.top-60; }); if(!i) return;      // nur was man gleich sieht, der Rest beim Scrollen
     foto=requestAnimationFrame(()=>{ const id=i.dataset.foto, b=bildVon(fach,id,true); i.removeAttribute('data-foto'); if(b) i.innerHTML=`<img src="${b}" alt="">`; fotos(); }); }
  tabs.innerHTML=Object.entries(FAECHER).map(([k,f])=>`<button type="button" data-fach="${k}"${f.bald?' class="bald"':''}><i>${symbol(k)}</i>${f.name}</button>`).join('');

  liste.addEventListener('scroll',()=>fotos(),{passive:true});
  stile.innerHTML=Object.entries(STILE).map(([k,n])=>`<button type="button" data-stil="${k}">${n}</button>`).join('');
  const passt=w=>!w.fund&&(!w.stil||stil==='alle'||w.stil==='alle'||w.stil.split(' ').includes(stil));      // Fundstücke gibt es nur beim Spaziergang

  function male(){ const F=FAECHER[fach]; stile.hidden=fach!=='deko'; for(const b of stile.children) b.setAttribute('aria-pressed', b.dataset.stil===stil); geld.textContent=haus.muenzen; liste.dataset.fach=fach; for(const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.fach===fach);
    kasse.hidden=!!F.bald; if(F.bald){ liste.innerHTML=`<p>${F.name} kommt später in den Katalog.</p>`; return; }
    let gruppe=''; liste.innerHTML=Object.entries(F.waren).filter(([,w])=>passt(w)).map(([id,w])=>{ const kopf=w.gruppe&&w.gruppe!==gruppe?`<h3>${gruppe=w.gruppe}</h3>`:'', b=bildVon(fach,id), n=vorrat(haus,fach,id), gratis=!w.preis, meins=n?eigen(fach,id):null, mit=fach==='leckerli'?dabei(haus,id):0; return kopf+`<button type="button" data-ware="${id}"${gratis&&!meins?' disabled':''} aria-pressed="${id===wahl}"><i${b===null?'':` class="foto"${b?'':` data-foto="${id}"`}`}>${b===null?symbol(id):b?`<img src="${b}" alt="">`:''}</i><span><b>${w.name}</b><small>${w.text}</small><small class="da">${meins?meins.wo:w.einmal||w.oft?(gratis?'Hast du immer':n?'Gehört dir':'Hast du noch nicht'):gratis?'Immer im Vorrat':mit?`${mit} in der Tasche${n?`, ${n} im Glas`:''}`:n?`Vorrat: ${n}${w.art==='shampoo'?n>1?' Bäder':' Bad':''}`:'Noch nichts im Vorrat'}</small></span><em>${gratis?'gratis':meins&&!w.oft?'Gehört dir':w.preis+MUENZE}</em></button>`; }).join(''); fotos();
    const w=F.waren[wahl], m=kaufbar(haus,fach,wahl), meins=vorrat(haus,fach,wahl)>0?eigen(fach,wahl):null; kasse.classList.toggle('einzeln',!!(w.einmal||w.oft)); for(const b of kasse.querySelectorAll('[data-tat]')) b.remove(); knopf.dataset.wie=''; zahl=Math.max(1,Math.min(zahl,m)); zahlFeld.textContent=zahl; kasse.querySelector('[data-mal="-1"]').disabled=zahl<=1; kasse.querySelector('[data-mal="1"]').disabled=zahl>=m;
    const T=taten(fach,wahl); if(T){ if(m<1&&T.every(t=>!t.frei)){ knopf.disabled=true; knopf.textContent='Zu wenig Münzen'; return; }
      T.forEach((t,i)=>{ const b=i?document.createElement('button'):knopf; if(i){ b.type='button'; b.dataset.tat=i; b.className=i>1?'breit':''; kasse.append(b); } b.dataset.wie=t.wie; b.dataset.frei=t.frei?1:''; b.disabled=!t.frei&&m<1; b.innerHTML=t.text+(t.frei?'':` <span>${w.preis}${MUENZE}</span>`); }); return; }
    if(meins){ knopf.disabled=!meins.tu; knopf.textContent=meins.tu||meins.wo; return; }
    knopf.disabled=m<1; knopf.innerHTML = m>0 ? `Kaufen <span>${w.preis*zahl}${MUENZE}</span>` : w.einmal&&vorrat(haus,fach,wahl) ? 'Hast du schon' : vorrat(haus,fach,wahl)>=HOECHSTENS ? 'Der Vorrat ist voll' : 'Zu wenig Münzen'; }
  function zeige(f,id){ clearTimeout(dankT); if(id&&!passt(FAECHER[f].waren?.[id]??{})) stil='alle'; fach=f; const W=FAECHER[f].waren; const K=W?Object.keys(W).filter(k=>W[k].preis&&passt(W[k])):[]; wahl = W?.[id]?.preis ? id : K.find(k=>!(W[k].einmal&&vorrat(haus,f,k)))??K[0]??null; zahl=1; male(); liste.scrollTop=0; }

  const zu = () => { if(!huelle.hidden) zuDa?.(); huelle.hidden=true; };
  huelle.addEventListener('click', e=>{ if(e.isTrusted&&performance.now()-seit<350) return;      // derselbe Fingertipp, der den Katalog öffnet, soll darin nichts auslösen
    if(e.target===huelle||e.target.closest('[data-zu]')) return zu();
    const b=e.target.closest('button'); if(!b||b.disabled) return;
    if(b.dataset.stil){ stil=b.dataset.stil; b.scrollIntoView({block:'nearest',inline:'center'}); zeige('deko'); } else if(b.dataset.fach) zeige(b.dataset.fach); else if(b.dataset.ware){ if(wahl!==b.dataset.ware) zahl=1; wahl=b.dataset.ware; clearTimeout(dankT); male(); } else if(b.dataset.mal){ zahl+=Number(b.dataset.mal); clearTimeout(dankT); male(); }
    else if(b.dataset.wie){ const frei=!!b.dataset.frei, wie=b.dataset.wie; if(!frei&&!kaufe(haus,fach,wahl)) return; dank(frei?stelle(wahl,wie):gekauft(fach,wahl,wie), frei?'Fertig':'Gekauft'); }
    else if(b===knopf&&vorrat(haus,fach,wahl)>0&&eigen(fach,wahl)){ if(eigen(fach,wahl).tu){ const wo=stelle(wahl); male(); const da=liste.querySelector(`[data-ware="${wahl}"] .da`); da.textContent=wo; da.classList.add('neu'); } }
    else if(b===knopf&&kaufe(haus,fach,wahl,zahl)) dank(gekauft(fach,wahl),'Gekauft'); });
  /* kurz „Gekauft“, damit ein zweiter Tipp nicht gleich noch einmal kauft */
  function dank(wo,text){ zahl=1; male(); const da=liste.querySelector(`[data-ware="${wahl}"] .da`); if(wo) da.textContent=wo; da.classList.add('neu'); for(const b of kasse.querySelectorAll('[data-tat]')) b.remove(); knopf.dataset.wie=''; knopf.textContent=text; knopf.disabled=true; clearTimeout(dankT); dankT=setTimeout(male,wo?1700:900); }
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
