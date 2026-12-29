// Was es im Katalog gibt, was es kostet und was es bewirkt. Preise und Wirkung stehen nur hier.
// Münzen verdient man erst ab Paket 7, bis dahin müssen die 100 vom Anfang reichen (Rechnung: python3 tools/pruefen.py laden).
/* satt: so schnell wird er danach wieder hungrig (1 = wie nach Trockenfutter) · laune: Bonus, wenn er richtig Hunger hatte · bindung: zählt nur bis zur Tagesgrenze (`fuettern` in stand.js) · fit: so schnell wird er danach müde */
export const FUTTER = {
  basis:   {name:'Trockenfutter', text:'Macht ganz normal satt',                      preis:0,  satt:1,    laune:0,    bindung:0,     fit:1},
  dose:    {name:'Dosenfutter',   text:'Schmeckt besser, hält länger satt',            preis:4,  satt:0.8,  laune:0.06, bindung:0,     fit:1},
  festmahl:{name:'Festmahl',      text:'Hält lange satt, macht glücklich',             preis:10, satt:0.6,  laune:0.12, bindung:0.002, fit:0.85},
};
/* laune, bindung: beim ersten; je voller der Magen, desto weniger · magen: so sehr füllt es ihn. Ab 0.95 wird ihm schlecht (MAGEN in stand.js): 5 Kekse, 4 Käsewürfel oder 7 Lachshappen kurz hintereinander */
export const LECKERLI = {
  keks:  {name:'Hundekeks',   text:'Knusprig und einfach',            preis:2, laune:0.04, bindung:0.0008, magen:0.22},
  kaese: {name:'Käsewürfel',  text:'Die Freude ist größer',           preis:4, laune:0.07, bindung:0.0014, magen:0.25},
  lachs: {name:'Lachshappen', text:'Das Beste, leicht für den Magen', preis:6, laune:0.10, bindung:0.0020, magen:0.15},
};
export const FAECHER = {futter:{name:'Futter', waren:FUTTER}, leckerli:{name:'Leckerli', waren:LECKERLI}, spielzeug:{name:'Spielzeug', bald:true}, pflege:{name:'Pflege', bald:true}, deko:{name:'Deko', bald:true}};

/* Vorrat: Trockenfutter ist immer da */
export const vorrat = (haus,fach,id) => fach==='futter'&&id==='basis' ? Infinity : haus.inventar[fach]?.[id]||0;
export function nimm(haus,fach,id){ if(vorrat(haus,fach,id)<1) return false; if(vorrat(haus,fach,id)!==Infinity) haus.inventar[fach][id]--; return true; }
export function gibZurueck(haus,fach,id){ if(vorrat(haus,fach,id)!==Infinity) haus.inventar[fach][id]=vorrat(haus,fach,id)+1; }
export const HOECHSTENS = 99;
/* Leckerli-Tasche (Nisi, 29.12.): bis zu TASCHE Stück hat sie dabei, immer nur eine Sorte. Nimmt sie eine andere, kommt der Rest zurück ins Glas */
export const TASCHE = 10;
export const dabei = (haus,id) => haus.tasche&&(id===undefined||haus.tasche.sorte===id) ? haus.tasche.zahl : 0;
export function packe(haus,id){ const t=haus.tasche, l=haus.inventar.leckerli; if(t.sorte!==id){ if(t.zahl) l[t.sorte]=(l[t.sorte]||0)+t.zahl; t.sorte=id; t.zahl=0; }
  const n=Math.max(0, Math.min(TASCHE-t.zahl, l[id]||0)); if(n){ l[id]-=n; t.zahl+=n; } return n; }
/* so viele Stück gehen gerade höchstens */
export const kaufbar = (haus,fach,id) => { const p=FAECHER[fach]?.waren?.[id]?.preis; return p>0 ? Math.max(0, Math.min(HOECHSTENS-vorrat(haus,fach,id)-(fach==='leckerli'?dabei(haus,id):0), Math.floor(haus.muenzen/p))) : 0; };
export function kaufe(haus,fach,id,zahl=1){ if(!Number.isInteger(zahl)||zahl<1||zahl>kaufbar(haus,fach,id)) return false; haus.muenzen-=FAECHER[fach].waren[id].preis*zahl; haus.inventar[fach][id]=vorrat(haus,fach,id)+zahl; return true; }

/* ---------- Symbole: 32er Raster, eine Farbe (--tinte), Aussparungen in der Farbe des Kreises dahinter (--loch) ---------- */
const PFOTE=(x,y,g=1)=>`<g class="loch" transform="translate(${x} ${y}) scale(${g})"><ellipse cx="-3.900" cy="-1" rx="1.250" ry="1.650" transform="rotate(-20 -3.900 -1)"/><ellipse cx="-1.450" cy="-3.300" rx="1.250" ry="1.700"/><ellipse cx="1.450" cy="-3.300" rx="1.250" ry="1.700"/><ellipse cx="3.900" cy="-1" rx="1.250" ry="1.650" transform="rotate(20 3.900 -1)"/><path d="M0-.6c1.900 0 3.500 2.100 3.500 3.600 0 1.200-.9 1.700-1.900 1.700-.6 0-1-.3-1.600-.3s-1 .3-1.600.3c-1 0-1.900-.5-1.900-1.700C-3.500 1.500-1.900-.6 0-.6z"/></g>`;
const KNOCHEN=(x,y,g=1,w=0,k='')=>`<path class="${k}" transform="translate(${x} ${y}) rotate(${w}) scale(${g})" d="M-5.500-2.200h11c-.6-2.300.8-4 2.700-4 1.700 0 2.900 1.300 2.800 2.900 1.500.1 2.700 1.200 2.700 2.800S12.500 2.300 11 2.400c.1 1.600-1.100 2.900-2.800 2.900-1.900 0-3.300-1.700-2.700-3.500h-11c.6 1.800-.8 3.500-2.700 3.500-1.700 0-2.900-1.300-2.800-2.900-1.500-.1-2.700-1.300-2.700-2.900s1.200-2.700 2.700-2.800c-.1-1.600 1.100-2.900 2.800-2.900 1.900 0 3.300 1.700 2.700 4z"/>`;
const BILDER = {
  basis:`<path d="M9.200 3.200h13.600c.8 0 1.300.7 1.100 1.400l-.9 3.200H9l-.9-3.200c-.2-.7.3-1.400 1.100-1.400z"/><path d="M8.700 9.600h14.600c2.300 4.300 3.200 9.300 2.700 15.900-.2 2-1.500 3.300-3.500 3.300h-13C7.500 28.800 6.200 27.500 6 25.500c-.5-6.600.4-11.600 2.700-15.900z"/>${PFOTE(16,19.700,1.120)}`,
  dose:`<ellipse cx="16" cy="7.300" rx="10" ry="3.900"/><path d="M6 10.600c2 1.700 5.700 2.600 10 2.600s8-.9 10-2.600v14c0 2.400-4.500 4.300-10 4.300S6 27 6 24.600z"/><path class="linie" d="M13.200 7.400c0-1.200 5.600-1.200 5.600 0s-5.600 1.200-5.600 0z" stroke-width="1.300"/>${PFOTE(16,21.300,0.980)}`,
  festmahl:`<path d="M21.300 9.300c2.300 4.200 1.500 8.300-1.800 10.900-1.500 1.200-3 1.500-4.600 2.300-3.600 1.800-7.500 1.200-9.900-1.600C1.500 17 2 10.300 6.500 6.200c4.900-4.500 12-3.200 14.800 3.100z"/><path d="M18.200 21.900l2.700-2.700 3.900 3.700c1.300-.8 2.800-.6 3.600.5.900 1.200.5 2.800-.8 3.500-.4 1.500-1.900 2.300-3.300 1.700-1.300-.5-1.800-2-1.200-3.300z"/><path class="linie" d="M6.300 15.700c-.5-3.200.8-6 3.600-7.500" stroke-width="2"/>`,
  keks:`${KNOCHEN(16,16.300,1.060,-38)}<path transform="rotate(-38 16 16.3)" d="M9.500 13h13v6.600h-13z"/><g class="loch"><circle cx="16" cy="16" r="1.150"/><circle cx="12.500" cy="18.900" r="1.150"/><circle cx="19.500" cy="13.300" r="1.150"/></g>`,
  kaese:`<path d="M4.200 15.700 18.900 6.300c.5-.3 1-.5 1.600-.4 4.800.5 8.300 4.400 8.400 9.800z"/><path d="M3.200 17.500h25.700v7.300c0 1.200-.9 2.100-2.100 2.100H5.300c-1.200 0-2.100-.9-2.100-2.100z"/><g class="loch"><circle cx="10" cy="22.500" r="2.300"/><circle cx="18.300" cy="20.900" r="1.500"/><circle cx="23.900" cy="23.600" r="1.900"/><circle cx="20.800" cy="11.800" r="1.700"/></g>`,
  lachs:`<path d="M2.300 16C5.500 9.900 10.900 7 16 7.700c3.700.5 6.500 2.600 8.600 5.300l3.700-3.300c.9-.8 2.100-.1 1.900 1-.6 3.600-.6 7 0 10.600.2 1.100-1 1.800-1.900 1L24.600 19c-2.100 2.700-4.900 4.800-8.600 5.300C10.900 25 5.500 22.100 2.300 16z"/><circle class="loch" cx="8.900" cy="14.300" r="1.450"/><path class="linie" d="M13.500 11.200c1.900 3 1.900 6.600 0 9.600M18.300 13.200c1 1.800 1 3.800 0 5.600" stroke-width="1.700"/>`,
  futter:`<path d="M7.600 13.600c.6-4.400 4-7.500 8.400-7.500s7.800 3.100 8.400 7.500z"/><path d="M5.600 15.300h20.800c.8 0 1.500.5 1.700 1.300l1.900 7.700c.4 1.500-.7 2.900-2.200 2.900H4.200c-1.500 0-2.600-1.400-2.200-2.900l1.900-7.700c.2-.8.9-1.300 1.700-1.300z"/>${KNOCHEN(16,21.300,0.580,0,'loch')}`,
  leckerli:`<rect x="8.300" y="3" width="15.400" height="4.900" rx="1.900"/><path d="M9.700 9.400h12.600c2.700 1.600 4.200 4.200 4.200 7.300v8.200c0 2.400-1.600 4-4 4h-13c-2.400 0-4-1.600-4-4v-8.200c0-3.100 1.500-5.700 4.200-7.300z"/>${KNOCHEN(16,19.300,0.580,-28,'loch')}`,
  spielzeug:`<circle cx="16" cy="16" r="12.600"/><path class="linie" d="M6.500 7.700c4.800 3.700 6.700 10.400 4.300 19.200M25.500 24.300c-4.800-3.700-6.700-10.400-4.300-19.200" stroke-width="2"/>`,
  pflege:`<path d="M12.800 2.800h6.400v2.900h-6.400zM10.700 7h10.600v2.800H10.700z"/><path d="M10.800 11.200h10.400c2.700 1 4.300 3.300 4.300 6.300v7.700c0 2.200-1.500 3.700-3.700 3.700H10.200c-2.200 0-3.700-1.500-3.700-3.700v-7.700c0-3 1.600-5.300 4.300-6.300z"/><path class="loch" d="M16 14.800c2.300 2.700 3.500 4.600 3.500 6.300a3.500 3.500 0 0 1-7 0c0-1.700 1.200-3.600 3.500-6.300z"/>`,
  deko:`<path d="M8.200 19.300h15.600c.8 0 1.300.7 1.200 1.400l-1.500 6.600c-.2 1-1 1.600-2 1.600h-11c-1 0-1.800-.6-2-1.600L7 20.700c-.1-.7.4-1.400 1.200-1.400z"/><path d="M15 17.800C14.600 9.600 12 4.700 5.300 4.300c-.6 7.300 2.800 11.900 9.700 13.500zM17 17.800c.2-6.200 3.100-10.200 9.900-10.400.3 6.100-3.200 9.900-9.900 10.400z"/>`,
  schwamm:`<path fill-rule="evenodd" d="M8.300 12.300c2.200-1.800 5-.9 7.700-1 2.700.1 5.500-.8 7.700 1 1.500 1.200 3.600 2 4.300 4 .7 2.200-.6 4.100-.8 6.200-.3 2.700-1.800 4.900-4.700 5.200-2.200.2-4.300-.5-6.500-.5s-4.300.7-6.500.5c-2.900-.3-4.400-2.500-4.700-5.200-.2-2.100-1.500-4-.8-6.200.7-2 2.800-2.800 4.300-4z"/><g class="loch"><ellipse cx="11" cy="17" rx="2.100" ry="1.700"/><ellipse cx="18.300" cy="16" rx="1.500" ry="1.200"/><ellipse cx="15.700" cy="22" rx="1.800" ry="1.500"/><ellipse cx="22.800" cy="20.300" rx="2" ry="1.700"/><circle cx="9.600" cy="22.400" r="1.100"/></g><circle cx="11.200" cy="6.200" r="2.900"/><circle cx="17.700" cy="4.700" r="1.900"/><circle cx="22.200" cy="7.600" r="2.200"/>`,
  brause:`<path d="M5.300 6.300c-.8-.8-.8-1.900 0-2.600 3.700-3.200 9.200-3 12.700.4s3.700 9 .5 12.700c-.7.800-1.800.800-2.600 0z"/><path d="M17.200 6.500c4.300-1.300 9.800.6 10.500 6.300v14.400" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/><path d="M6.200 12.200l-2.200 2.200M10.200 16.200l-2.200 2.200M14.200 20.200l-2.200 2.200M5.600 18.200l-1.700 1.700M9.600 22.200l-1.700 1.700" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>`,
  mehr:`<path d="M16 6.500v19M6.500 16h19" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/>`,
};
export const symbol = n => `<svg viewBox="0 0 32 32" aria-hidden="true">${BILDER[n]}</svg>`;
