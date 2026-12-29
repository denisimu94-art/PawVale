// Gehorsams-Wettkampf: fünf Klassen, Noten, Konkurrenz, Preisgeld, Aufstieg, wie oft er starten darf. Nur Rechnen, keine Bilder.
// Wie es auf der Bühne abläuft, steht in wettkampf.js, die Bühne selbst in buehne.js. Nach Änderungen an den Zahlen `pruefen.py wettkampf` rechnen lassen.
import {TRICKS, LERNEN, koennen, chance, offen} from './tricks.js';
import {schlaeft, glaenzt, FELL, MAGEN} from './stand.js';

const klemm = (v,a=0,b=1) => Math.max(a, Math.min(b, v)), H = 3.6e6;

/* pflicht: so viele Kommandos je Stufe (leicht, mittel, schwer, Kombo) · halten: Sekunden still sitzen · preis: Platz 1 bis 3 · punkte: so viele braucht der Aufstieg (Platz 1 gibt 3, Platz 2 gibt 2, Platz 3 gibt 1)
   gegner: wie gut die anderen im Schnitt sind und wie sehr das schwankt (Note bis 10) */
export const KLASSEN = [
  {id:'anfaenger', name:'Anfänger', pflicht:[4,0,0,0], halten:10, preis:[30,15,8],     punkte:3, gegner:[6.4,0.5]},
  {id:'offen',     name:'Offen',    pflicht:[2,3,0,0], halten:12, preis:[60,30,15],    punkte:9, gegner:[6.95,0.42]},
  {id:'profi',     name:'Profi',    pflicht:[1,2,2,0], halten:14, preis:[120,60,30],   punkte:16, gegner:[7.45,0.35]},
  {id:'meister',   name:'Meister',  pflicht:[0,2,2,2], halten:16, preis:[200,100,50],  punkte:28, gegner:[8.05,0.25]},
  {id:'champion',  name:'Champion', pflicht:[0,1,2,3], halten:18, preis:[350,175,90],  punkte:0, gegner:[8.62,0.15]},
];
export const WETTKAMPF = {vorrat:3, dazu:2, stunden:8, geschafft:0.2, kraft:0.15, kuer:30, gegner:5};      // je Disziplin (Nisi, 29.12.): so viele Starts auf Vorrat, alle `stunden` kommen `dazu` auf einmal · geschafft: so viel vom Preisgeld gibt es in Klassen, die er schon geschafft hat

/* ---------- Starts: laufen nach der Uhr, auch wenn die App zu ist. `am` ist, seit wann die Stunden bis zum nächsten Schub zählen: ab dem ersten Start vom vollen Vorrat ----------
   Bisher gibt es nur Gehorsam, `hund.wettkampf` ist sein Vorrat. Frisbee und Agility bekommen je einen eigenen */
const schuebe = (w,jetzt) => Math.floor(Math.max(0,jetzt-w.am)/H/WETTKAMPF.stunden);
export const starts = (hund,jetzt=Date.now()) => Math.min(WETTKAMPF.vorrat, Math.floor(hund.wettkampf.starts+1e-6)+schuebe(hund.wettkampf,jetzt)*WETTKAMPF.dazu);
export const naechsterStart = (hund,jetzt=Date.now()) => { if(starts(hund,jetzt)>=WETTKAMPF.vorrat) return 0; const je=WETTKAMPF.stunden*H; return Math.ceil((je-Math.max(0,jetzt-hund.wettkampf.am)%je)/60000); };      // Minuten
export function starte(hund,jetzt=Date.now()){ const n=starts(hund,jetzt); if(n<1) return false; const w=hund.wettkampf; w.am = n>=WETTKAMPF.vorrat ? jetzt : w.am+schuebe(w,jetzt)*WETTKAMPF.stunden*H; w.starts=n-1; hund.zustand.energie=klemm(hund.zustand.energie-WETTKAMPF.kraft); return true; }

/* ---------- Darf er? Nur, wenn es ihm richtig gut geht. Gibt je Punkt [Name, ist gut?] ---------- */
export const pruefliste = hund => { const z=hund.zustand; return [['satt',z.hunger<=0.55],['nicht durstig',z.durst<=0.55],['ausgeruht',!schlaeft(hund)&&z.energie>=0.4],['gute Laune',z.laune>=0.5],['Magen in Ordnung',z.magen<MAGEN.flau],['sauber',z.fell<FELL.schmutzig]]; };
/* Was er für die Klasse schon üben muss: alle Tricks, die drankommen können */
export const vorrat = k => Object.keys(TRICKS).filter(id=>KLASSEN[k].pflicht[TRICKS[id].stufe-1]>0);
export const fehlt = (hund,k) => vorrat(k).filter(id=>!offen(hund,id)||koennen(hund,id)<=0);
export const klasse = hund => klemm(hund.klassen.gehorsam?.k??0,0,KLASSEN.length-1);      // höchste, in der er starten darf
export const punkte = hund => hund.klassen.gehorsam?.p??0;
export const istChampion = hund => !!hund.klassen.gehorsam?.champion;

/* Die Pflicht: zufällig gezogen, kein Trick doppelt, solange es genug gibt, die leichten zuerst */
export function pflicht(k,wuerfel=Math.random){ const l=[]; KLASSEN[k].pflicht.forEach((n,i)=>{ const topf=Object.keys(TRICKS).filter(id=>TRICKS[id].stufe===i+1); let rest=[...topf]; for(let j=0;j<n;j++){ if(!rest.length) rest=[...topf]; l.push(rest.splice(wuerfel()*rest.length|0,1)[0]); } }); return l; }

/* ---------- Noten von 0 bis 10 ---------- */
const streut = (w,b) => (w()*2-1)*b;
/* v: Versuch aus tricks.js, nach: Sekunden, bis man den richtigen Knopf hatte, falsch: der falsche Knopf */
export function noteTrick(v,nach,falsch=false,w=Math.random){ if(!v) return 0; if(falsch) return klemm(1.5+streut(w,0.5),0,10); if(!v.klappt) return klemm({halb:3.2,anders:2.0,ratlos:1.2,abgelenkt:1.0}[v.art]+streut(w,0.4),0,10); return klemm(5.6+3.4*v.k+0.7*klemm((5-nach)/3.5)+streut(w,0.3),0,10); }
export const noteHalten = anteil => 10*Math.pow(klemm(anteil),1.3);
/* Die Kür zählt nur, was klappt. Schwere Tricks und Kombos bringen mehr, Wiederholungen schnell nichts mehr */
const WERT=[0,1,1.7,2.4,3.1], WIEDER=[1,0.35,0.1,0];
export function kuerPunkte(liste){ const mal={}; return liste.reduce((s,v)=>{ if(!v.klappt) return s; const n=mal[v.id]=(mal[v.id]??-1)+1; return s+WERT[TRICKS[v.id].stufe]*(0.55+0.45*v.k)*(WIEDER[n]??0); },0); }
export const noteKuer = p => 10*(1-Math.exp(-p/8));
/* wie die beiden zusammen wirken: vor allem Bindung, dazu Gelassenheit, Lernfreude und ein bisschen Laune */
export const noteHerz = hund => 10*klemm(0.50*hund.zustand.bindung+0.025*hund.werte.gelassenheit+0.020*hund.werte.lernfreude+0.05*hund.zustand.laune);
/* glänzendes Fell und richtig gute Laune: nur ein winziger Bonus (Nisi, 29.12.) */
export const bonus = hund => (glaenzt(hund.zustand)?0.1:0)+(hund.zustand.laune>=0.8?0.1:0);
/* Jeder Richter achtet auf etwas anderes: g = Gewicht von Pflicht, Halten, Kür, Herz */
export const RICHTER = [{name:'Frau Ahorn', achtet:'Genauigkeit', g:[0.50,0.20,0.10,0.20]}, {name:'Herr Fink', achtet:'die Kür', g:[0.30,0.10,0.45,0.15]}, {name:'Oma Linde', achtet:'euch beide', g:[0.30,0.10,0.20,0.40]}];
export const rund = v => Math.round(v*100)/100;
export function werten(hund,{pflicht:p,halten,kuer},w=Math.random){ const n=[p.reduce((s,x)=>s+x,0)/(p.length||1), noteHalten(halten), noteKuer(kuerPunkte(kuer)), noteHerz(hund)], b=bonus(hund); const noten=RICHTER.map(r=>rund(klemm(r.g.reduce((s,g,i)=>s+g*n[i],0)+b+streut(w,0.15),0,10))); return {noten, teile:n.map(rund), summe:rund(noten.reduce((s,x)=>s+x,0)/3)}; }

/* ---------- Die Konkurrenz: 42 Hunde aus dem Ort, die man immer wieder trifft, später auch auf der Spielwiese. Farben: felle.js. Je Farbe sechs: So bleiben auch nach vier Wettkämpfen ohne Wiederholung (FRISCH) noch genug übrig ---------- */
export const NACHBARN = Object.entries({
  schoko:  'Mokka · Frau Sommer, Praline · Frau Zucker, Brownie · Herr Ofen, Nougat · Herr Mandel, Kakao · Mila, Kastanie · Förster Buche',
  schwarz: 'Lakritz · Herr Bohne, Kohle · Herr Schmied, Holunder · Frau Beere, Espresso · Herr Kanne, Mohn · Frau Feld, Käpten · Opa Hansen',
  creme:   'Flöckchen · Familie Winter, Vanille · Lotte, Schneeball · Jonte, Wolke · Frau Himmel, Kokos · Familie Palm, Milchreis · Ben',
  fuchs:   'Rosti · Frau Käsbier, Karamell · Frau Butterblum, Zimt · Frau Stern, Paprika · Herr Pfeffer, Rübe · Bauer Krause, Mango · Ida',
  honig:   'Biscuit · Opa Henning, Pünktchen · Familie Klee, Krümel · Bäcker Korn, Waffel · Tante Erna, Nudel · Familie Rossi, Toffee · Frau Sahne',
  milch:   'Latte · Frau Becher, Nüsschen · Herr Eichhorn, Sandy · Familie Strand, Cappu · Herr Röst, Muffin · Oma Rosi, Cookie · Paul',
  silber:  'Nebel · Frau Morgen, Luna · Frau Mond, Wolfi · Opa Wolf, Kiesel · Herr Bach, Flanell · Frau Faden, Stups · Nele',
}).flatMap(([fell,l])=>l.split(', ').map(x=>{ const [name,mensch]=x.split(' · '); return {name,mensch,fell}; }));
const FRISCH = 4;      // wer da war, kommt frühestens nach so vielen Wettkämpfen wieder (Nisi, 29.12.: nicht immer gegen dieselben)
const normal = w => { let s=0; for(let i=0;i<6;i++) s+=w(); return (s-3)*1.414; };
/* Nie jemand mit seinem Namen, in seiner Fellfarbe oder aus den letzten Wettkämpfen (`zuletzt`, merkt sich `abrechnen`) */
export function konkurrenz(k,hund,w=Math.random){ const zuletzt=hund.klassen?.gehorsam?.zuletzt??[], l=NACHBARN.filter(n=>n.name.toLowerCase()!==String(hund.name).toLowerCase()&&n.fell!==hund.farbe&&!zuletzt.includes(n.name)), aus=[], [m,s]=KLASSEN[k].gegner; while(aus.length<WETTKAMPF.gegner){ const rest=l.filter(n=>!aus.some(q=>q.fell===n.fell)); { const L=rest.length?rest:NACHBARN; aus.push({...L[w()*L.length|0], summe:rund(klemm(m+s*normal(w),1,9.95))}); } } return aus; }      // jeder in einer anderen Fellfarbe, sonst sehen zwei auf dem Podest gleich aus

/* ---------- Ergebnis: Rangliste, Preisgeld, Punkte, Aufstieg. Trägt alles beim Hund und im Haushalt ein ---------- */
export function abrechnen(haus,hund,k,summe,gegner){ const ich={name:hund.name||'Welpe', eigen:true, fell:hund.farbe??'gelb', summe}, liste=[...gegner,ich].sort((a,b)=>b.summe-a.summe||(a.eigen?-1:b.eigen?1:0)), platz=liste.indexOf(ich)+1, g=hund.klassen.gehorsam??={k:0,p:0,champion:false,siege:0,starts:0}, vorher={k:g.k,p:g.p}, alt=k<g.k||(k===KLASSEN.length-1&&g.champion);
  const voll=KLASSEN[k].preis[platz-1]||0, geld=alt?Math.round(voll*WETTKAMPF.geschafft):voll; haus.muenzen+=geld; g.starts++; if(platz===1){ g.siege++; if(k===KLASSEN.length-1&&g.champion) g.verteidigt=(g.verteidigt||0)+1; } g.zuletzt=[...gegner.map(q=>q.name),...(g.zuletzt??[])].slice(0,FRISCH*WETTKAMPF.gegner);
  let auf=false, champion=false; if(k===g.k){ if(k===KLASSEN.length-1){ if(platz===1&&!g.champion) champion=g.champion=true; } else { g.p+=[3,2,1][platz-1]||0; if(g.p>=KLASSEN[k].punkte){ g.k++; g.p=0; auf=true; } } }
  return {liste, platz, geld, alt, auf, champion, k, neu:g.k, punkte:auf?KLASSEN[k].punkte:g.p, vorher:vorher.p}; }
/* aus einem gespeicherten Stand */
export function klassenAus(roh){ const g=roh?.gehorsam, z=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0; if(!g||typeof g!=='object') return {...(roh&&typeof roh==='object'&&!Array.isArray(roh)?roh:{}), gehorsam:undefined}; return {...roh, gehorsam:{...g, k:Math.min(KLASSEN.length-1,z(g.k)), p:z(g.p), champion:!!g.champion, siege:z(g.siege), starts:z(g.starts), verteidigt:z(g.verteidigt), zuletzt:(Array.isArray(g.zuletzt)?g.zuletzt:[]).filter(n=>NACHBARN.some(q=>q.name===n)).slice(0,FRISCH*WETTKAMPF.gegner)}}; }
export {chance, LERNEN};
