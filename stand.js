// Der Spielstand. Haushalt (geteilt) und Hunde (jeder für sich) liegen unter getrennten Schlüsseln.
// DreamVale wohnt auf derselben Adresse: Schlüssel immer mit pawvale_, nie localStorage.clear().
export const VERSION = 1;
const HAUS='pawvale_haushalt', HUNDE='pawvale_hunde', KEINE='Das ist keine PawVale-Sicherung.';
export const tag = (d=new Date()) => [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
export const klemm = v => Math.max(0, Math.min(1, v));

const neuerHaushalt = () => ({v:VERSION, stand:Date.now(), gesichert:0, muenzen:100, halterpunkte:0, hundeplaetze:1,
  inventar:{futter:{basis:'immer'}, leckerli:{}, spielzeug:['ball','tau','knochen'], pflege:{}},     // Basis-Futter ist immer gratis
  kleidung:[], deko:[], zimmer:{}, wanne:{wasser:0, schaum:0, laeuft:0}, outfit:{},      // laeuft: 1 Wasser läuft ein, -1 läuft ab
  rotation:{boutique:'', tierheim:''}, wo:null});
const neuerHund = () => ({id:'hund1', name:'', rasse:'labrador', farbe:'gelb', persoenlichkeit:null, petDislikeZones:null, discoveredPetDislikeZones:[], seit:tag(), kleidung:[],
  werte:{tempo:6, sprungkraft:6, ausdauer:7, lernfreude:5, gelassenheit:6},
  zustand:{hunger:0.15, durst:0.35, fell:0.25, energie:0.8, laune:0.7, bindung:0.1, magen:0},        // hunger, durst, fell: 0 = gut · energie, laune, bindung: 1 = gut
  heute:{tag:'', bindung:{}}, schmuse:{satt:0, am:0}, schlafSeit:0, tricks:[], training:{}, klassen:{}, wettkampf:{tag:'', zahl:0}, wo:null});

const objekt = o => !!o && typeof o==='object' && !Array.isArray(o);
/* was fehlt oder nicht passt, kommt aus dem Muster; Unbekanntes bleibt erhalten */
function fuelle(muster, roh){
  if(muster===null) return roh??null;
  if(Array.isArray(muster)) return Array.isArray(roh) ? roh : muster;
  if(objekt(muster)){ const q=objekt(roh)?roh:{}, r={...q}; for(const k in muster) r[k]=fuelle(muster[k], q[k]); return r; }
  return typeof roh===typeof muster && (typeof roh!=='number'||Number.isFinite(roh)) ? roh : muster;
}
const haushaltAus = roh => { const h=fuelle(neuerHaushalt(), roh); h.muenzen=Math.max(0, Math.floor(h.muenzen)); h.v=VERSION; return h; };
const hundeAus = roh => {
  const liste=(Array.isArray(roh?.liste)&&roh.liste.length ? roh.liste : [null]).map(x=>{ const h=fuelle(neuerHund(), x); h.name=h.name.trim().slice(0,16);
    for(const k in h.zustand) if(typeof h.zustand[k]==='number') h.zustand[k]=klemm(h.zustand[k]); return h; });
  return {v:VERSION, aktiv: liste.some(h=>h.id===roh?.aktiv) ? roh.aktiv : liste[0].id, liste};
};

/* Bindung wächst langsam (Nisi, 28.12.: nichts zu leicht, das Spiel soll lange Spaß machen). Jede Beschäftigung zählt am Tag nur bis zu ihrer Grenze, alles zusammen nur bis `ganz`,
   und je mehr Bindung schon da ist, desto zäher geht es. Von 10 auf 100 % dauert es so mindestens vier Wochen, auch wenn man jeden Tag alles ausschöpft. */
export const BINDUNG = {ganz:0.05, streicheln:0.03, kuscheln:0.01, spielen:0.01, tricks:0.005};
export function binde(hund, was, wert){ const h=hund.heute; if(h.tag!==tag()){ h.tag=tag(); h.bindung={}; }
  const war=k=>Number(h.bindung[k])||0, summe=Object.keys(h.bindung).reduce((s,k)=>s+war(k),0), zaehlt=Math.max(0, Math.min(wert, (BINDUNG[was]||0)-war(was), BINDUNG.ganz-summe));
  h.bindung[was]=war(was)+zaehlt; const plus=zaehlt*(1-0.6*hund.zustand.bindung); hund.zustand.bindung=klemm(hund.zustand.bindung+plus); return plus; }
/* Streicheln geht nicht pausenlos: jedes Mal macht ihn halb satt, nach zweimal hintereinander hat er genug. In drei Stunden ist wieder Platz für ein Mal. */
export const schmusesatt = hund => { const s=hund.schmuse; return klemm(s.satt-Math.max(0, Date.now()-s.am)/3.6e6/6); };
export const hatGenug = hund => schmusesatt(hund)>0.501;
export function geschmust(hund){ hund.schmuse.satt=klemm(schmusesatt(hund)+0.5); hund.schmuse.am=Date.now(); }

/* Zeit, in der die App zu war: er ruht sich aus, Hunger und Durst wachsen sanft, höchstens bis „hungrig“ und „durstig“ */
export function vergeht(z, sek){
  const h=Math.max(0, sek/3600)||0, bis=(v,je,max)=> v>=max ? v : Math.min(max, v+h*je);
  z.hunger=bis(z.hunger, 0.08, 0.7); z.durst=bis(z.durst, 0.12, 0.7); z.energie=klemm(z.energie+h*0.6); z.laune+=(0.6-z.laune)*Math.min(1,h/24);
}

/* liest eine Sicherungsdatei; wirft mit einem Satz für den Bildschirm, wenn sie nicht passt */
export function pruefe(text){
  let o=null; try{ o=JSON.parse(text); }catch{ }
  if(o?.spiel!=='PawVale' || !objekt(o.haushalt) || !o.hunde?.liste?.length) throw new Error(KEINE);
  if(o.v>VERSION) throw new Error('Die Sicherung ist neuer als diese Seite. Bitte erst neu laden.');
  return {am:o.am, haushalt:haushaltAus(o.haushalt), hunde:hundeAus(o.hunde)};
}

export function spielstand(){
  let sp=null, gesperrt='';
  try{ sp=window.localStorage; sp.getItem(HAUS); }catch{ sp=null; gesperrt='Speichern geht in diesem Browser nicht.'; }
  const lies = k => { const t=sp?.getItem(k); if(!t) return null;
    try{ const o=JSON.parse(t); if(o?.v>VERSION) gesperrt='Dein Spielstand ist neuer als diese Seite. Bitte neu laden.'; return o; }
    catch{ try{ sp.setItem(k+'_kaputt', t); }catch{ } return null; } };      // nichts Unlesbares einfach überschreiben
  const haus=haushaltAus(lies(HAUS)), hunde=hundeAus(lies(HUNDE));
  const schreib = (h, d) => { sp.setItem(HAUS, JSON.stringify(h)); sp.setItem(HUNDE, JSON.stringify(d)); };
  return {haus, hunde, get hund(){ return hunde.liste.find(h=>h.id===hunde.aktiv); }, get gesperrt(){ return gesperrt; },
    speichere(){ if(gesperrt) return false; haus.stand=Date.now(); try{ schreib(haus, hunde); return true; }catch{ return false; } },
    packe(){ return JSON.stringify({spiel:'PawVale', v:VERSION, am:Date.now(), haushalt:haus, hunde}); },
    ersetze(d){ try{ d.haushalt.stand=Date.now(); schreib(d.haushalt, d.hunde); gesperrt='wird neu geladen'; return true; }catch{ return false; } },   // danach Seite neu laden
  };
}
