// Tricks: welche es gibt, wie er sie lernt, wie oft sie klappen. Nur Rechnen, keine Bilder.
// Wie er sie macht, steht in kunst.js, die Ansicht dazu in training.js. Nach Änderungen an den Zahlen `pruefen.py tricks` rechnen lassen.
import {LECKERLI} from './waren.js';

const klemm = v => Math.max(0, Math.min(1, v)), H = 3.6e6;

/* stufe: 1 leicht, 2 mittel, 3 schwer, 4 Kombo · teile: diese Tricks müssen für die Kombo sitzen */
export const TRICKS = {
  sitz:       {name:'Sitz',            stufe:1},
  pfote:      {name:'Pfötchen',        stufe:1},
  platz:      {name:'Platz',           stufe:1},
  laut:       {name:'Gib Laut',        stufe:1},
  drehen:     {name:'Drehen',          stufe:2},
  verbeugung: {name:'Verbeugung',      stufe:2},
  tot:        {name:'Toter Hund',      stufe:2},
  maennchen:  {name:'Männchen',        stufe:3},
  rolle:      {name:'Rolle',           stufe:3},
  finale:     {name:'Großes Finale',   stufe:4, teile:['drehen','verbeugung']},
  tanzen:     {name:'Tanzen',          stufe:4, teile:['maennchen','drehen']},
  bitte:      {name:'Bitte, bitte',    stufe:4, teile:['maennchen','pfote']},
  schauspieler:{name:'Schauspieler',   stufe:4, teile:['tot','rolle']},
};

/* Lernen (Nisi, 29.12.: Champion nach 3 bis 4 Wochen, ein leichter Trick nach ein bis zwei Tagen).
   Jeder Trick nimmt nur ein paar Übungen auf, dann muss er sacken: Jedes Üben kostet `kostet` von seiner Frische, in `sackt` Stunden ist sie wieder voll. Unter `matt` (nach sieben Mal) ist Pause, bis er wieder ganz frisch ist (etwa dreieinhalb Stunden). Das Ende steht als Uhrzeit in `bis`, gilt also auch, wenn die App zu ist (Nisi, 29.12.).
   je: so viel bringt eine frische, gelungene Übung je Stufe · daneben: Anteil, wenn es nicht klappt · schliff: über `sitzt` geht es langsamer, das ist der Feinschliff für die hohen Klassen */
export const LERNEN = {je:[0,0.050,0.031,0.020,0.024], daneben:0.35, kostet:0.125, matt:0.2, sackt:4, schliff:0.16, kann:0.55, sitzt:0.9, kraft:[0,0.009,0.011,0.013,0.015], schnell:1.5, zuspaet:4.5, lob:0.25};
const leer = () => ({k:0, f:1, am:0, bis:0, n:0, gut:0});
export const lernt = (hund,id) => hund.training[id] ??= leer();
export const koennen = (hund,id) => hund.training[id]?.k||0;
/* wie viel er von dem Trick gerade noch aufnimmt: 1 = frisch, 0 = muss erst sacken */
export const frisch = (hund,id,jetzt=Date.now()) => { const t=hund.training[id]; return t ? klemm(t.f+Math.max(0,jetzt-t.am)/H/LERNEN.sackt) : 1; };
/* matt: dieser Trick macht gerade Pause · pause: noch so viele Minuten */
export const matt = (hund,id,jetzt=Date.now()) => (hund.training[id]?.bis||0)>jetzt;
export const pause = (hund,id,jetzt=Date.now()) => Math.max(0,Math.ceil(((hund.training[id]?.bis||0)-jetzt)/60000));
/* so viele Minuten, bis wieder irgendein Trick geht: 0 = jetzt */
export const wartezeit = (hund,jetzt=Date.now()) => Math.min(...offene(hund).map(id=>pause(hund,id,jetzt)));
export const dauer = min => [min>=60?Math.floor(min/60)+' Std.':'', min%60||min<60?min%60+' Min.':''].filter(Boolean).join(' ');
const sacktBis = (f,am) => am+(1-f)*LERNEN.sackt*H;      // dann ist er wieder ganz frisch
export const wort = k => k>=0.995 ? 'perfekt' : k>=LERNEN.sitzt ? 'sitzt' : k>=LERNEN.kann ? 'klappt oft' : k>=0.2 ? 'übt noch' : 'ganz neu';

/* Was er schon lernen darf: Mittlere, wenn er zwei leichte oft schafft, schwere nach zwei mittleren, Kombos, wenn beide Teile sitzen */
export function offen(hund,id){ const t=TRICKS[id]; if(t.teile) return t.teile.every(q=>koennen(hund,q)>=LERNEN.sitzt); if(t.stufe===1||koennen(hund,id)>0) return true;
  return Object.keys(TRICKS).filter(q=>TRICKS[q].stufe===t.stufe-1&&koennen(hund,q)>=LERNEN.kann).length>=2; }
export const offene = hund => Object.keys(TRICKS).filter(id=>offen(hund,id));

/* Wie sicher der Trick klappt. Das Können zählt am meisten, dazu ein wenig Bindung, Gelassenheit, Laune und ob er wach ist */
export function chance(hund,id){ const z=hund.zustand, k=koennen(hund,id); return Math.max(0.08, Math.min(0.985, 0.22+0.72*k+0.08*z.bindung+0.012*(hund.werte.gelassenheit-5)+0.12*Math.min(0.2,z.laune-0.6)-(z.energie<0.25?0.12:0))); }
/* Ein Versuch: {klappt, art, statt, k}. art, wenn es danebengeht: 'ratlos' schaut nur · 'halb' fängt an und bricht ab · 'anders' macht einen anderen Trick · 'abgelenkt' schnüffelt lieber */
export function versuch(hund,id,wuerfel=Math.random){ const k=koennen(hund,id), klappt=wuerfel()<chance(hund,id); if(klappt) return {id, klappt, k};
  const andere=Object.keys(TRICKS).filter(q=>q!==id&&!TRICKS[q].teile&&koennen(hund,q)>=0.35), ruhig=hund.werte.gelassenheit/10;
  const M=[['ratlos',1.3-k],['halb',0.5+k],['anders',andere.length?0.8:0],['abgelenkt',1.2-ruhig]]; let r=wuerfel()*M.reduce((s,m)=>s+m[1],0); const art=(M.find(m=>(r-=m[1])<0)??M[0])[0];
  return {id, klappt, k, art, statt:art==='anders'?andere[wuerfel()*andere.length|0]:undefined}; }
/* Nach dem Versuch: er lernt. Gibt zurück, wie viel dazukam */
export function uebt(hund,id,klappt,jetzt=Date.now()){ const t=lernt(hund,id), f=frisch(hund,id,jetzt), zaehlt=matt(hund,id,jetzt)?0:1, war=t.k;
  t.k=klemm(t.k+zaehlt*menge(hund,id,f)*(klappt?1:LERNEN.daneben)); t.f=Math.max(0,f-zaehlt*LERNEN.kostet); t.am=jetzt; if(zaehlt&&t.f<LERNEN.matt) t.bis=sacktBis(t.f,jetzt); t.n++; if(klappt) t.gut++; hund.zustand.energie=klemm(hund.zustand.energie-LERNEN.kraft[TRICKS[id].stufe]); return {plus:t.k-war, f:zaehlt*f}; }
const menge = (hund,id,f) => LERNEN.je[TRICKS[id].stufe]*f*(0.75+0.05*hund.werte.lernfreude)*(koennen(hund,id)>=LERNEN.sitzt?LERNEN.schliff:1);
/* Leckerli gleich nach dem gelungenen Trick: dieselbe Übung bringt gut das Dreifache (`lernt` in waren.js). Streicheln (sorte 'lob') hilft auch, aber viel weniger (Nisi, 29.12.). Kommt es zu spät, weiß er nicht mehr, wofür. nach: Sekunden seit dem Trick, f: Frische davor */
export function belohnt(hund,id,sorte,nach,f){ if(nach>LERNEN.zuspaet) return 0; const t=lernt(hund,id), war=t.k, eile=nach<=LERNEN.schnell?1:1-0.6*(nach-LERNEN.schnell)/(LERNEN.zuspaet-LERNEN.schnell); t.k=klemm(t.k+menge(hund,id,f)*(sorte==='lob'?LERNEN.lob:LECKERLI[sorte].lernt)*eile); return t.k-war; }

/* aus einem gespeicherten Stand: nur, was es gibt, und nur gültige Zahlen */
export function trainingAus(roh){ const r={}, jetzt=Date.now(); for(const id in TRICKS){ const t=roh?.[id]; if(!t||typeof t!=='object') continue; const z=(v,s)=>Number.isFinite(v)?v:s, f=klemm(z(t.f,1)), am=Math.min(jetzt,z(t.am,0)); r[id]={k:klemm(z(t.k,0)), f, am, bis:Math.max(0,Math.min(sacktBis(0,jetzt),z(t.bis,f<LERNEN.matt?sacktBis(f,am):0))), n:Math.max(0,z(t.n,0)|0), gut:Math.max(0,z(t.gut,0)|0)}; } return r; }
/* wie lange er etwas halten kann, in Sekunden: wächst mit dem Üben */
export const haelt = k => 1.2+3.6*k;
