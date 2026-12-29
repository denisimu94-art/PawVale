// Die Pokale im Regal im Schlafzimmer (Nisi, 29.12.): wofür es sie gibt und wann sie vergeben werden. Nur Regeln, das Aussehen steht in pokalbau.js.
// Der Stand liegt im Haushalt (haus.pokale = {profi:{am:Uhrzeit, hund:'Bobby'}}). Einmal gewonnen bleibt gewonnen. Rechnen, wie lange es dauert: pruefen.py pokale.
import {KLASSEN,istChampion} from './klassen.js';
import {TRICKS,koennen} from './tricks.js';

export const TRAUMNOTE=9.2, VERTEIDIGT=10;      // so viele Punkte bei einem Sieg in der Champion-Klasse · so oft den Titel verteidigen
/* text: steht beim Antippen darunter · platz: [seitlich, Höhe] im Regal, oben links und rechts bleiben frei für die Champions in Frisbee und Agility */
const OBEN=0.754, MITTE=0.418, UNTEN=0.098;
export const POKALE={
  anfaenger:{name:'Holzpokal',        text:'Erster Sieg in der Klasse Anfänger',          platz:[-0.53,MITTE]},
  offen:    {name:'Bronzepokal',      text:'Erster Sieg in der Klasse Offen',             platz:[-0.22,MITTE]},
  profi:    {name:'Silberpokal',      text:'Erster Sieg in der Klasse Profi',             platz:[0.22,MITTE]},
  meister:  {name:'Goldpokal',        text:'Erster Sieg in der Klasse Meister',           platz:[0.53,MITTE]},
  champion: {name:'Champion-Pokal',   text:'Champion im Gehorsam',                        platz:[0,OBEN]},
  perfekt:  {name:'Goldener Welpe',   text:'Kann alle Tricks perfekt',                    platz:[-0.53,UNTEN]},
  traum:    {name:'Traumnote',        text:'Sieg bei den Champions mit '+String(TRAUMNOTE).replace('.',',')+' Punkten oder mehr', platz:[-0.22,UNTEN]},
  krone:    {name:'Krone',            text:'Den Titel zehnmal verteidigt',                platz:[0.22,UNTEN]},
  freunde:  {name:'Beste Freunde',    text:'100 % Bindung',                               platz:[0.53,UNTEN]},
};

/* ---------- Verdienen ---------- */
const hat=(haus,id)=>!!haus.pokale?.[id];
function gib(haus,hund,id){ if(hat(haus,id)) return []; (haus.pokale??={})[id]={am:Date.now(), hund:hund.name||'Welpe'}; return [id]; }
/* nach einem Wettkampf. e: das Ergebnis aus abrechnen() */
export function nachWettkampf(haus,hund,e,summe){ if(e.platz!==1) return []; const l=gib(haus,hund,KLASSEN[e.k].id); if(e.k===KLASSEN.length-1){ if(summe>=TRAUMNOTE) l.push(...gib(haus,hund,'traum')); if((hund.klassen.gehorsam.verteidigt||0)>=VERTEIDIGT) l.push(...gib(haus,hund,'krone')); } return l; }
/* zu Hause, alle paar Sekunden: was er durch Üben und Zusammensein schafft */
export function zuHause(haus,hund){ const l=[]; if(!hat(haus,'perfekt')&&Object.keys(TRICKS).every(id=>koennen(hund,id)>=0.995)) l.push(...gib(haus,hund,'perfekt')); if(!hat(haus,'freunde')&&hund.zustand.bindung>=0.995) l.push(...gib(haus,hund,'freunde')); return l; }
/* Stände von vor den Pokalen: Klassen, die er schon hinter sich hat, zählen mit. Wann das war, weiß keiner mehr (am: 0) */
export function nachtragen(haus,hund){ if(haus.pokale) return; haus.pokale={}; const k=hund.klassen.gehorsam?.k??0; KLASSEN.forEach((q,i)=>{ if(i<k||(i===k&&istChampion(hund))) haus.pokale[q.id]={am:0, hund:hund.name||'Welpe'}; }); }
export function pokaleAus(roh){ if(!roh||typeof roh!=='object'||Array.isArray(roh)) return null; const r={}; for(const id in POKALE){ const p=roh[id]; if(p&&typeof p==='object') r[id]={am:Number.isFinite(p.am)?Math.max(0,Math.min(Date.now(),p.am)):0, hund:typeof p.hund==='string'?p.hund.slice(0,16):'Welpe'}; } return r; }
