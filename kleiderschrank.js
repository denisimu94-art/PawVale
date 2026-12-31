// Der Kleiderschrank: Hautfarbe, Haarfarbe und Augenfarbe des Mädchens, immer gratis und jederzeit (Nisi, 31.12.). Kleidung kommt später dazu.
// Gefärbt wird im Shader (farbe() in figur.js). Der erste Eintrag jeder Reihe ist das Aussehen von Anfang an, der lässt die gemalten Bilder, wie sie sind.
export const FARBEN = {
  haut:{name:'Haut', liste:[['pfirsich','Pfirsich',0xffd8b1],['porzellan','Porzellan',0xffe6d6],['rosig','Rosig',0xf7cdb4],['honig','Honig',0xe9b98a],['karamell','Karamell',0xc98f62],['kastanie','Kastanie',0x9a6340],['kakao','Kakao',0x6e4430]]},
  haar:{name:'Haare', liste:[['braun','Braun',0x8a5432],['schwarz','Schwarz',0x352b2f],['dunkelbraun','Dunkelbraun',0x5a3626],['haselnuss','Haselnuss',0xa9744a],['blond','Blond',0xd8a75c],['hellblond','Hellblond',0xeed09a],['kupfer','Kupfer',0xb9552c],['rot','Rot',0x96332e],['silber','Silber',0xc3bfc6],['rosa','Rosa',0xe79ab0],['flieder','Flieder',0xa98bcb],['blau','Blau',0x5f86c0],['tuerkis','Türkis',0x58aaa6],['mint','Mint',0x9ccbae]]},
  auge:{name:'Augen', liste:[['lila','Lila',0xae5cc8],['blau','Blau',0x3f8fe0],['himmel','Himmelblau',0x6cc7ee],['gruen','Grün',0x55b56a],['braun','Braun',0xa8683a],['bernstein','Bernstein',0xe0a030],['rosa','Rosa',0xec6f9c]]},
};
/* gibt [id, Name, Farbe] zurück, Unbekanntes ist das Aussehen von Anfang an */
export const farbeVon = (art,id) => FARBEN[art].liste.find(f=>f[0]===id)??FARBEN[art].liste[0];
export const gueltig = f => Object.fromEntries(Object.keys(FARBEN).map(a=>[a,farbeVon(a,f?.[a])[0]]));

/* Die Karte unten im Bild. Darüber sieht man sie die ganze Zeit. waehle(art,id): gleich umfärben */
export function umkleide({haus, waehle, beimZu}){
  const m=document.getElementById('umkleide'), liste=m.querySelector('.reihen'); let seit=0; const hex=f=>'#'+f.toString(16).padStart(6,'0');
  function male(){ liste.innerHTML=Object.entries(FARBEN).map(([a,{name,liste:l}])=>`<h3>${name}</h3><div>${l.map(([id,n,f])=>`<button type="button" data-art="${a}" data-id="${id}" aria-label="${name}: ${n}" aria-pressed="${haus.figur[a]===id}" style="--f:${hex(f)}"></button>`).join('')}</div>`).join(''); }
  m.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||(e.isTrusted&&performance.now()-seit<350)) return; if('zu' in b.dataset) return self.zu(); haus.figur[b.dataset.art]=b.dataset.id; for(const q of liste.querySelectorAll(`[data-art=${b.dataset.art}]`)) q.setAttribute('aria-pressed',q===b); waehle(); });
  const self={oeffne(){ male(); m.hidden=false; seit=performance.now(); }, zu(){ if(m.hidden) return; m.hidden=true; beimZu?.(); }, get offen(){ return !m.hidden; }, get hoch(){ return m.firstElementChild.offsetHeight; }};
  return self; }
