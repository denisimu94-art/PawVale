// Der Spielstand. Haushalt (geteilt) und Hunde (jeder für sich) liegen unter getrennten Schlüsseln.
// DreamVale wohnt auf derselben Adresse: Schlüssel immer mit pawvale_, nie localStorage.clear().
import {gueltig} from './kleiderschrank.js';
import {DEKO, FUTTER, LECKERLI, PFLEGE, SPIELZEUG, HOECHSTENS, TASCHE} from './waren.js';
import {trainingAus} from './tricks.js';
import {klassenAus, starts, WETTKAMPF} from './klassen.js';
import {FELLE} from './felle.js';
import {agilityAus} from './hindernis.js';
import {pokaleAus} from './pokale.js';
import {gassiAus, freundeAus, draussenAus} from './gassi.js';
export const VERSION = 2, RUDEL = 3;      // VERSION 2: Siege statt Punkte im Wettkampf · RUDEL: so viele Hunde leben höchstens gleichzeitig in der Wohnung (Nisi, 30.12.)
const HAUS='pawvale_haushalt', HUNDE='pawvale_hunde', OFFEN='pawvale_offen', KEINE='Das ist keine PawVale-Sicherung.';
export const MATTE_FASST = 3;      // so viele Leckerli passen in die Schnüffelmatte
export const tag = (d=new Date()) => [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
export const klemm = v => Math.max(0, Math.min(1, v));

const neuerHaushalt = () => ({v:VERSION, stand:Date.now(), gesichert:0, muenzen:100, halterpunkte:0, hundeplaetze:1,
  inventar:{futter:{basis:'immer'}, leckerli:{}, spielzeug:['ball','tau','knochen'], pflege:{}},     // Basis-Futter ist immer gratis
  figur:{}, kleidung:[], deko:[], look:{}, spiegel:[], zimmer:{},      // spiegel: ids der Ecksofas, deren lange Seite auf der anderen Seite ist · look: Aussehen von Näpfen und Spielzeugkiste, {naepfe:'re_naepfe'}
  napf:{futter:'basis', menge:1, wasser:1},      // was im Futternapf liegt und wie voll beide Näpfe sind
  tasche:{},      // Leckerli, die sie dabeihat: {keks:3, lachs:2}
  pokale:null,      // {profi:{am, hund}}, null: Stand von vor den Pokalen (pokale.js)
  matte:null,      // in der Schnüffelmatte versteckt: {sorte, n}
  fleck:null, wanne:{wasser:0, schaum:0, laeuft:0, benutzt:0}, outfit:{},      // laeuft: 1 Wasser läuft ein, -1 läuft ab · benutzt: darin wurde schon gebadet, jetzt kann man es nur noch ablassen
  kisten:{n:3, am:0}, fund:{seit:0, tag:'', prisma:0}, wiese:{tag:'', wer:[]}, beutel:['ball'],      // Spaziergang (gassi.js): Geschenkboxen auf Vorrat, Boxen seit dem letzten Spezial-Fund, wer heute auf der Spielwiese ist, Spielzeug für unterwegs
  rotation:{boutique:'', tierheim:''}, wo:null});
const neuerHund = () => ({id:'hund1', name:'', rasse:'labrador', farbe:'gelb', persoenlichkeit:null, petDislikeZones:null, discoveredPetDislikeZones:[], seit:tag(), kleidung:[],
  werte:{tempo:6, sprungkraft:6, ausdauer:7, lernfreude:5, gelassenheit:6},
  zustand:{hunger:0.4, durst:0.35, fell:0.25, energie:0.8, laune:0.7, bindung:0.1, magen:0, glanz:0},        // hunger, durst, fell: 0 = gut · energie, laune, bindung: 1 = gut
  heute:{tag:'', bindung:{}}, mahl:'basis', pflege:{staub:1, matt:1}, schmuse:{satt:0, am:0}, schlaf:{seit:0, bis:0, von:0, wach:0}, uebelBis:0, tricks:[], training:{}, agility:{}, gespielt:{}, klassen:{}, wettkampf:{starts:WETTKAMPF.vorrat, am:0}, gassi:{bis:0, mal:0}, freunde:{}, wo:null});      // gassi.bis: bis dahin ruht er sich nach dem Spaziergang aus · freunde: {Mokka:{p, tag, heute}}

const objekt = o => !!o && typeof o==='object' && !Array.isArray(o);
/* was fehlt oder nicht passt, kommt aus dem Muster; Unbekanntes bleibt erhalten */
function fuelle(muster, roh){
  if(muster===null) return roh??null;
  if(Array.isArray(muster)) return Array.isArray(roh) ? roh : muster;
  if(objekt(muster)){ const q=objekt(roh)?roh:{}, r={...q}; for(const k in muster) r[k]=fuelle(muster[k], q[k]); return r; }
  return typeof roh===typeof muster && (typeof roh!=='number'||Number.isFinite(roh)) ? roh : muster;
}
export const haushaltAus = roh => { const h=fuelle(neuerHaushalt(), roh), n=h.napf; h.muenzen=Math.max(0, Math.floor(h.muenzen)); h.v=VERSION; h.inventar.futter.basis='immer';
  for(const [fach,waren] of [['futter',FUTTER],['leckerli',LECKERLI],['pflege',PFLEGE]]) for(const id in waren) if(waren[id].preis&&id in h.inventar[fach]) h.inventar[fach][id]=Math.max(0, Math.min(waren[id].einmal?1:HOECHSTENS, Math.floor(Number(h.inventar[fach][id])||0)));
  { const t=h.tasche, alt=t.sorte?{[t.sorte]:t.zahl}:t; let platz=TASCHE; h.tasche={}; for(const id in LECKERLI){ const n=Math.max(0, Math.min(platz, Math.floor(Number(alt[id])||0))); if(n){ h.tasche[id]=n; platz-=n; } } }      // bis 29.12. war es {sorte, zahl}
  h.inventar.spielzeug=[...new Set(['ball','tau','knochen',...h.inventar.spielzeug.filter(id=>typeof id==='string')])]; h.deko=[...new Set(h.deko.filter(id=>typeof id==='string'))]; h.figur=gueltig(h.figur); h.spiegel=Array.isArray(h.spiegel)?[...new Set(h.spiegel.filter(id=>typeof id==='string'))]:[]; for(const k in h.look) if(DEKO[h.look[k]]?.look!==k||!h.deko.includes(h.look[k])) delete h.look[k]; { const m=h.matte, n=Math.max(0,Math.min(MATTE_FASST,Math.floor(Number(m?.n)||0))); h.matte=n&&LECKERLI[m.sorte]?{sorte:m.sorte,n}:null; }
  h.pokale=pokaleAus(h.pokale); draussenAus(h); if(!FUTTER[n.futter]) n.futter='basis'; n.menge=klemm(n.menge); n.wasser=klemm(n.wasser);
  if(!(['wohnen','kueche','schlaf','bad'].includes(h.fleck?.ort)&&Number.isFinite(h.fleck.x+h.fleck.z))) h.fleck=null; return h; };
const hundeAus = roh => {
  const liste=(Array.isArray(roh?.liste)&&roh.liste.length ? roh.liste : [null]).map(x=>{ const h=fuelle(neuerHund(), x); h.name=h.name.trim().slice(0,16); if(!Object.hasOwn(FELLE,h.farbe)) h.farbe='gelb';
    for(const k in h.zustand) if(typeof h.zustand[k]==='number') h.zustand[k]=klemm(h.zustand[k]);
    h.training=trainingAus(h.training); h.agility=agilityAus(h.agility); for(const id in h.gespielt) if(!Number.isFinite(h.gespielt[id])) delete h.gespielt[id]; h.klassen=klassenAus(h.klassen); h.gassi=gassiAus(h.gassi); h.freunde=freundeAus(h.freunde); h.uebelBis=Math.min(h.uebelBis,Date.now()+MAGEN.krank*60000); { const w=h.wettkampf; h.wettkampf={starts:Math.max(0,Math.min(WETTKAMPF.vorrat,w.starts)), am:Math.min(Date.now(),w.am)}; } const s=h.schlaf; if(!(s.bis>s.seit&&s.bis-s.seit<=SCHLAF.lang*MIN+1000)) s.bis=0; return h; });
  liste.forEach((h,i)=>{ if(liste.findIndex(q=>q.id===h.id)<i){ let n=2; while(liste.some(q=>q.id==='hund'+n)) n++; h.id='hund'+n; } }); teileStarts(liste);      // jeder braucht seine eigene id
  return {v:VERSION, aktiv: liste.some(h=>h.id===roh?.aktiv) ? roh.aktiv : liste[0].id, liste};
};

/* Die Wettkampf-Starts gelten vorerst für alle Hunde zusammen (Nisi, 30.12.), sonst gäbe es dreimal so viele Münzen: Alle benutzen dasselbe `wettkampf`, und zwar das mit den wenigsten Starts, sonst brächte ein neuer Hund frische mit.
   Kommt ein Hund dazu (Tierheim), danach einmal aufrufen. Sollen die Starts je Hund gelten, reicht es, das hier wegzulassen: Gespeichert wird es weiter bei jedem */
export function teileStarts(liste){ const w=liste.map(h=>h.wettkampf).reduce((a,b)=>starts({wettkampf:b})<starts({wettkampf:a})?b:a); for(const h of liste) h.wettkampf=w; }

/* Bindung wächst langsam (Nisi, 28.12.: nichts zu leicht, das Spiel soll lange Spaß machen). Jede Beschäftigung zählt am Tag nur bis zu ihrer Grenze, alles zusammen nur bis `ganz`,
   und je mehr Bindung schon da ist, desto zäher geht es. Von 10 auf 100 % dauert es so mindestens vier Wochen, auch wenn man jeden Tag alles ausschöpft. */
export const BINDUNG = {ganz:0.05, streicheln:0.03, kuscheln:0.01, spielen:0.01, tricks:0.005, fuettern:0.004, leckerli:0.004, baden:0.008, buersten:0.006, wettkampf:0.01, lob:0.002, spaziergang:0.008, wiese:0.005};
export function binde(hund, was, wert){ const h=hund.heute; if(h.tag!==tag()){ h.tag=tag(); h.bindung={}; }
  const war=k=>Number(h.bindung[k])||0, summe=Object.keys(h.bindung).reduce((s,k)=>s+war(k),0), zaehlt=Math.max(0, Math.min(wert, (BINDUNG[was]||0)-war(was), BINDUNG.ganz-summe));
  h.bindung[was]=war(was)+zaehlt; const plus=zaehlt*(1-0.6*hund.zustand.bindung); hund.zustand.bindung=klemm(hund.zustand.bindung+plus); return plus; }
/* Streicheln geht nicht pausenlos: jedes Mal macht ihn halb satt, nach zweimal hintereinander hat er genug. In drei Stunden ist wieder Platz für ein Mal. */
export const schmusesatt = hund => { const s=hund.schmuse; return klemm(s.satt-Math.max(0, Date.now()-s.am)/3.6e6/6); };
export const hatGenug = hund => schmusesatt(hund)>0.501;
export function geschmust(hund){ hund.schmuse.satt=klemm(schmusesatt(hund)+0.5); hund.schmuse.am=Date.now(); }

/* Abwechslung (30.12.): Mit gekauftem Spielzeug hat er mehr Spaß, wenn er eine Weile nicht damit gespielt hat. Gibt zurück, wie viel mal so viel Laune es bringt (1 = wie die drei vom Anfang), und merkt sich die Uhrzeit. Die Bindung bleibt davon unberührt, da gilt die Tagesgrenze */
export const REIZ = 6;      // nach so vielen Stunden ist ein Spielzeug wieder ganz spannend
export const reiz = (hund,id) => klemm((Date.now()-(hund.gespielt[id]||0))/3.6e6/REIZ);
export function spass(hund,id){ const s=SPIELZEUG[id]?.spass; if(!s) return 1; const r=reiz(hund,id); hund.gespielt[id]=Date.now(); return 1+s*r; }

/* Hunger und Durst je Stunde: solange gespielt wird und solange die App zu ist. Gutes Futter hält länger satt (`satt` in waren.js). Satt nach dem Fressen ist er bei 0, ab 0.55 „hungrig“, ab 0.9 geht er sicher selbst. */
/* hilfe.js nennt, um wie viel langsamer es bei geschlossener App geht („Langsamer, wenn das Spiel zu ist“ und die Liste darüber): Zahlen dort mitändern */
export const ZEHRT = {spiel:{hunger:0.24, durst:0.36, fell:0.10, glanz:0.12}, weg:{hunger:0.08, durst:0.12, fell:0.02, glanz:0.04}};
export const letztesMahl = hund => FUTTER[hund.mahl]??FUTTER.basis;
export const launeZiel = z => z.fell>=FELL.juckt ? 0.2 : z.fell>=FELL.schmutzig ? 0.3 : z.hunger>0.6||z.durst>0.6||z.magen>=1 ? 0.4 : glaenzt(z) ? 0.65 : 0.6;      // dahin pendelt sich die Laune ein: hungrig, durstig oder mit Bauchweh tiefer, schmutzig am tiefsten, glänzend ein bisschen höher
export function zehrt(hund, sek, wann='spiel'){ const z=hund.zustand, h=Math.max(0, sek/3600)||0; z.hunger=klemm(z.hunger+h*ZEHRT[wann].hunger*letztesMahl(hund).satt); z.durst=klemm(z.durst+h*ZEHRT[wann].durst); if(z.magen<1) z.magen=klemm(z.magen-h*MAGEN.ruhe); else if(!hund.uebelBis) hund.uebelBis=Date.now()+MAGEN.krank*60000; else if(Date.now()>hund.uebelBis) beruhigt(hund); staubt(hund, h, wann); }
/* Zeit, in der die App zu war: er ruht sich aus, Hunger und Durst wachsen sanft, höchstens bis „hungrig“ und „durstig“ */
export function vergeht(hund, sek){
  const z=hund.zustand, h=Math.max(0, sek/3600)||0, hu=z.hunger, du=z.durst; zehrt(hund, sek, 'weg'); z.hunger=Math.max(hu, Math.min(0.7, z.hunger)); z.durst=Math.max(du, Math.min(0.7, z.durst));
  if(!schlaeft(hund)) z.energie=klemm(z.energie+h*0.6); else if(Date.now()>hund.schlaf.bis+2*MIN) wachAuf(hund);      // längst ausgeschlafen
  z.laune+=(launeZiel(z)-z.laune)*(launeDauer(z)<1800 ? 1-Math.exp(-h*3600/LAUNE.sinkt) : Math.min(1,h/24));
}

/* ---------- Fell: 0 = frisch gewaschen, 1 = sehr schmutzig ----------
   Zu Hause staubt es langsam ein (`ZEHRT`, echte Stunden), auch wenn die App zu ist, und nie weiter als bis `zuhause`. Draußen wird er richtig schmutzig: schmutzig(hund,'spaziergang') und so weiter.
   Nach jedem Spaziergang ist er deutlich schmutzig, davon sinkt die Laune in ein paar Minuten, und mit schlechter Laune geht er nicht wieder raus (Nisi, 29.12.): keineLust(). Danach `pruefen.py baden` rechnen lassen. */
export const FELL = {zuhause:0.6, sauber:0.25, glanz:0.4, schmutzig:0.5, juckt:0.8};      // ab sauber „Normal“, ab schmutzig „Schmutzig“, ab juckt „Sehr schmutzig“ · bis glanz kann er gebürstet „Glänzend“ sein
export const SCHMUTZ = {spaziergang:0.65, pfuetze:0.12, buddeln:0.12, frisbee:0.35, agility:0.30};      // einmal davon, die Pfütze zählt zum Spaziergang dazu
const dreckig = z => z.fell>=FELL.schmutzig;
export const glaenzt = z => z.fell<FELL.glanz&&z.glanz>=0.5;
const staubt = (hund, h, wann) => { const z=hund.zustand; if(z.fell<FELL.zuhause) z.fell=Math.min(FELL.zuhause, z.fell+h*ZEHRT[wann].fell*Math.min(hund.pflege.staub, z.glanz>=0.5?GLATT:1)); z.glanz=klemm(z.glanz-h*ZEHRT[wann].glanz*hund.pflege.matt); };
export function schmutzig(hund, was, mal=1){ const z=hund.zustand, d=(SCHMUTZ[was]||0)*mal; z.fell=klemm(z.fell+d); z.glanz=klemm(z.glanz-d*1.6); }
/* Warum er gerade nicht raus will, '' = er kommt mit. Die halbe Stunde Pause nach dem Spaziergang kommt in gassi.js dazu (`bleibtDa`) */
export const LAUNE = {schlecht:0.4, dreck:0.38, sinkt:600};      // unter `schlecht` hat er keine Lust · schmutzig kommt sie durch Streicheln und Leckerli nicht über `dreck` · sinkt: in so vielen Sekunden zieht sie der Schmutz herunter
export const keineLust = hund => { const z=hund.zustand; return schlaeft(hund)?'schläft tief':z.magen>=1?'ist schlecht':z.hunger>0.85?'hat zu großen Hunger':z.durst>0.85?'hat zu großen Durst':z.energie<0.15?'ist zu müde':z.laune<LAUNE.schlecht?(dreckig(z)?'fühlt sich schmutzig nicht wohl und mag nicht raus':'hat gerade keine Lust'):''; };
/* so viel zählt gute Laune gerade: je besser sie schon ist, desto weniger, und schmutzig fast nichts */
export const zaeh = z => dreckig(z) ? Math.max(0, Math.min(0.4, (LAUNE.dreck-z.laune)*4)) : Math.min(1,1.3-z.laune);
export const launeDauer = z => dreckig(z)&&z.laune>launeZiel(z) ? LAUNE.sinkt : 1800;      // so schnell pendelt sie sich ein, solange gespielt wird
export const badLohn = fell => klemm(fell/FELL.schmutzig);      // Laune und Bindung gibt es nur, soweit er es nötig hatte: ein sauberer Hund bringt nichts
/* anteil: wie viel schon abgespült ist. Ganz fertig gibt es dazu gute Laune, abgebrochen ist er nur ein Stück sauberer */
export function gebadet(hund, anteil, fertig, freut, shampoo='seife'){ const z=hund.zustand, l=badLohn(z.fell), w=PFLEGE[shampoo]; z.fell=fertig?0:z.fell*(1-klemm(anteil)); z.glanz=fertig?w.glanz:0; if(fertig) hund.pflege={staub:w.staub, matt:1}; if(fertig) freut(0.20*l, 'baden', BINDUNG.baden*l); return fertig?l:0; }

/* Bürsten löst Staub (`STAUB`) und macht das Fell glänzend. Glänzt er noch, bringt es nichts, also lohnt es sich nur alle paar Stunden. Gegen Matsch hilft es nicht: Ab „Schmutzig“ muss er erst baden */
const STAUB=0.1, GLATT=0.6;      // so viel löst die Bürste höchstens · an glattem Fell bleibt weniger Staub hängen, darum muss er gebürstet seltener baden
export const buerstLohn = glanz => klemm(1-glanz), loestStaub = z => Math.min(z.fell, STAUB*buerstLohn(z.glanz));
export function gebuerstet(hund, anteil, fertig, freut, id='buerste'){ const z=hund.zustand, l=buerstLohn(z.glanz), w=PFLEGE[id]; z.fell-=loestStaub(z)*klemm(anteil); z.glanz=fertig?1:klemm(z.glanz+l*0.6*klemm(anteil)); if(fertig){ hund.pflege.matt=w.matt; freut(w.laune*l, 'buersten', BINDUNG.buersten*l); } return fertig?l:0; }

/* ---------- Leckerli: jedes füllt den Magen, er leert sich langsam. Ab `flau` merkt man es ihm an (nach dem achten Keks), ab `uebel` steht der Magen auf 1, bis der Fleck weggewischt ist, längstens zehn Minuten (Nisi, 29.12.) ---------- */
export const MAGEN = {flau:0.7, uebel:0.95, ruhe:1.2, danach:0.5, krank:10};      // ruhe: so viel beruhigt er sich je Stunde, flau ist ihm damit höchstens etwa zehn Minuten · krank: Minuten, bis es auch ohne Wischen vorbei ist · danach: so voll ist er nach dem Wegwischen noch
export function nascht(hund, id, freut){ const z=hund.zustand, w=LECKERLI[id], platz=1-z.magen; freut(w.laune*platz, 'leckerli', w.bindung*platz); z.magen+=w.magen; if(z.magen>=MAGEN.uebel){ z.magen=1; hund.uebelBis=Date.now()+MAGEN.krank*60000; } }
export const beruhigt = hund => { hund.uebelBis=0; if(hund.zustand.magen>MAGEN.danach) hund.zustand.magen=MAGEN.danach; };

/* ---------- Tiefschlaf in echter Zeit (Nisi, 28.12.: 10 bis 15 Minuten): je erschöpfter, desto länger. Gerechnet wird nach der Uhr, darum läuft er auch weiter, wenn die App zu ist ---------- */
const MIN=60000;
/* Nickerchen (T.schlafen; Nisi, 30.12.): Auch da steigt die Energie, je bequemer er liegt, desto schneller. Die Zahl sind Minuten Schlaf von leer bis voll. Der Tiefschlaf (10 bis 15) bleibt vorn */
export const NICKERCHEN = {koerbchen:18, sofa:27, bett:27, teppich:40, sonne:40, kamin:40};
export const SCHLAF = {kurz:10, lang:15, muede:0.45, erschoepft:0.1, wach:4};      // Minuten · unter `muede` schläft er im Körbchen richtig, unter `erschoepft` geht er von selbst · wach: so lange bleibt er nach dem Wecken mindestens auf
export const schlaeft = hund => hund.schlaf.bis>0;
export function schlafEin(hund){ const e=hund.zustand.energie, t=Date.now(); hund.schlaf={seit:t, bis:t+(SCHLAF.kurz+(SCHLAF.lang-SCHLAF.kurz)*klemm(1-e/SCHLAF.muede))*MIN, von:e, wach:0}; }
const anteil = hund => { const s=hund.schlaf, t=Date.now(); if(t<s.seit-MIN){ s.bis+=t-s.seit; s.seit=t; } return klemm((t-s.seit)/(s.bis-s.seit)); };      // Uhr zurückgestellt: er fängt von vorn an
export function schlummert(hund){ const u=anteil(hund); hund.zustand.energie=klemm(hund.schlaf.von+(1-hund.schlaf.von)*u); return u>=1; }      // wahr: ausgeschlafen
export const schlafRest = hund => Math.max(1, Math.ceil((hund.schlaf.bis-Date.now())/MIN));
/* geweckt: Energie nur für die Zeit, die er wirklich geschlafen hat, und schlechtere Laune, je früher, desto mehr */
export function wachAuf(hund, geweckt=false){ const s=hund.schlaf, u=anteil(hund), z=hund.zustand; schlummert(hund); s.bis=0; if(geweckt){ z.laune=klemm(z.laune-0.06-0.12*(1-u)); s.wach=Date.now()+SCHLAF.wach*MIN; } else if(u>=1) z.laune=klemm(z.laune+0.05); }

/* ---------- Fressen und Trinken: gibt eine Funktion zurück, die Bild für Bild den Anteil k (0..1) erledigt. Wird er gestört, bleibt der Rest im Napf ----------
   Ein kleiner Rest liegt immer da, auch wenn der Napf leer ist: Davon wird er nicht satt und er mag es nicht, aber er verhungert nie. */
export const voll = haus => haus.napf.menge>0.02, WASSER=2;      // ein voller Wassernapf löscht zweimal den ganzen Durst
export function frisst(haus, hund, freut){ const n=haus.napf, z=hund.zustand, h0=z.hunger, m0=n.menge, da=voll(haus), w=FUTTER[n.futter], lohn=m0*Math.min(1,h0/0.5); let u=0; if(da) hund.mahl=n.futter;
  return k=>{ k=Math.min(k,1-u); u=u+k>0.999?1:u+k; if(!da){ z.hunger=h0-Math.max(0,h0-0.5)*u; z.laune=klemm(z.laune-0.04*k); return; } n.menge=m0*(1-u); z.hunger=h0*(1-u); if(w.laune||w.bindung) freut(w.laune*lohn*k, 'fuettern', w.bindung*lohn*k); }; }
export function trinkt(haus, hund){ const n=haus.napf, z=hund.zustand, d0=z.durst, w0=n.wasser, weg=Math.min(d0, w0*WASSER), bleibt=Math.min(d0-weg, 0.5); let u=0; return k=>{ u=u+k>0.999?1:u+k; z.durst=d0+(bleibt-d0)*u; n.wasser=w0-weg/WASSER*u; }; }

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
  /* Offen ist PawVale manchmal zweimal (Browser und App auf dem Home-Bildschirm). Nur das zuletzt geöffnete Fenster darf speichern, sonst überschreibt ein altes im Hintergrund alles Neue: Münzen, Tricks, Wartezeiten */
  const ich=Date.now().toString(36)+Math.random().toString(36).slice(2,8); try{ sp?.setItem(OFFEN,ich); }catch{}
  const alt = () => { try{ return !!sp&&sp.getItem(OFFEN)!==ich; }catch{ return false; } };
  const schreib = (h, d) => { sp.setItem(HAUS, JSON.stringify(h)); sp.setItem(HUNDE, JSON.stringify(d)); };
  return {haus, hunde, get hund(){ return hunde.liste.find(h=>h.id===hunde.aktiv); }, get gesperrt(){ return gesperrt; },
    /* wahr: inzwischen ist ein anderes Fenster dran. Dann neu laden, bevor hier weitergespielt wird */
    get veraltet(){ return alt(); },
    speichere(){ if(gesperrt||alt()) return false; haus.stand=Date.now(); try{ schreib(haus, hunde); return true; }catch{ return false; } },
    packe(){ return JSON.stringify({spiel:'PawVale', v:VERSION, am:Date.now(), haushalt:haus, hunde}); },
    ersetze(d){ try{ d.haushalt.stand=Date.now(); schreib(d.haushalt, d.hunde); gesperrt='wird neu geladen'; return true; }catch{ return false; } },   // danach Seite neu laden
  };
}
