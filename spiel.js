import * as THREE from 'three';
import {zeit, fertig} from './bau.js';
import {backe} from './licht.js';
import {lichter} from './lichter.js';
import {baueRaum} from './raum.js';
import {baueRadio, radioMenue} from './radio.js';
import {baueBad} from './bad.js';
import {baueKueche} from './kueche.js';
import {baueSchlaf} from './schlaf.js';
import {einrichtung, frei, zu as zuIm} from './moebel.js';
import {GILT, LOOK, anders} from './look.js';
import {vergiss as tuchWeg} from './sofas.js';
import {baueIn} from './werk.js';
import {freierBlick} from './blick.js';
import {pinselModus} from './pinsel.js';
import {streichelModus} from './streicheln.js';
import {fellPflege} from './fell.js';
import {badeModus, badePlatz} from './baden.js';
import {buerstModus} from './buersten.js';
import {trainingModus} from './training.js';
import {wartezeit, dauer as wielang} from './tricks.js';
import {wettkampf, wettMenue} from './wettkampf.js';
import {gassiKarte} from './karte.js';
import {prismaFang} from './gassi.js';
import {spaziergang} from './spaziergang.js';
import {stuhlAblauf} from './stuhl.js';
import {ladeFigur} from './figur.js';
import {umkleide} from './kleiderschrank.js';
import {ladeHund} from './hund.js';
import {hundAktion, vomHund, GR, R as HUNDBREIT} from './aktion.js';
import {hundeLaute} from './laute.js';
import {spielstand, RUDEL, vergeht, zehrt, launeZiel, launeDauer, zaeh, FELL, letztesMahl, voll, frisst, trinkt, nascht, beruhigt, schlaeft, schlafEin, schlummert, schlafRest, wachAuf, binde, schmusesatt, hatGenug, geschmust, gebadet, gebuerstet, loestStaub, glaenzt, spass, MATTE_FASST, MAGEN} from './stand.js';
import {pfotenMenue, fellWort} from './pfote.js';
import {FELLE} from './felle.js';
import {taschenMenue} from './tasche.js';
import {hilfe} from './hilfe.js';
import {POKALE, nachtragen, zuHause} from './pokale.js';
import {nimm, gibZurueck, packe, dabei, imGlas, TASCHE, LECKERLI, PFLEGE, SPIELZEUG, DEKO, sorte, vorrat, auswahl, symbol} from './waren.js';
import {FORM, ROEHRE} from './spielbau.js';
import {traut, lief, stand_, HINDERNISSE} from './hindernis.js';
import {foto} from './foto.js';
import {katalog, napfMenue} from './laden.js';
import {schenker, napfPlaetze, davor as davorIm} from './napf.js';
import {leckerliGeber, streuer, flecken as fleckenIm, wischer, WISCHT, zzz, FLECKGROSS} from './leckerli.js';
import {spielzeugKiste, kistendeckel} from './spielzeug.js';
import {werMenue} from './hundwahl.js';
import {draussen} from './garten.js';

const $ = id => document.getElementById(id);
/* Ladebildschirm (start.js): was fertig ist, meldet spiel.js, danach darf er kurz malen */
const meldeStart = s => { window.__start?.schritt(s); return new Promise(ok=>{ const t=setTimeout(ok,120); requestAnimationFrame(()=>setTimeout(()=>{ clearTimeout(t); ok(); })); }); };
await meldeStart('code');
const rd = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
rd.setPixelRatio(Math.min(devicePixelRatio, 1.75));
rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(rd.domElement);
const szene = new THREE.Scene(); szene.background = new THREE.Color(0xf6ecdc);
const kamera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
lichter(szene, rd);
const garten = draussen(); szene.add(garten);          // statt eines leeren Rands steht das Haus im Garten

/* ---------- Zimmer: das Wohnzimmer sofort, die anderen nach und nach im Hintergrund ---------- */
const SCHAU = new THREE.Vector3();
const stand = spielstand(); Object.assign(GILT, stand.haus.look); const moebel = einrichtung({raeume:()=>zimmerAlle, gemerkt:stand.haus.zimmer.moebel ??= {}, hat:id=>vorrat(stand.haus,'spielzeug',id)>0||vorrat(stand.haus,'deko',id)>0, kopien:stand.haus.deko.filter(id=>id.includes('~')), spiegel:stand.haus.spiegel??=[]});
const BAUER = {wohnen:baueRaum, kueche:baueKueche, schlaf:baueSchlaf, bad:baueBad}, zimmerAlle = {}, backen = [];
function baue(n){ if(zimmerAlle[n]) return zimmerAlle[n]; const z=BAUER[n](szene); z.name=n; z.haus.visible=false; z.frei=(p,r)=>frei(z,p,r);
  for(const g of Object.values(z.wand)) g.traverse(m => { if(m.isMesh) m.castShadow = false; });       // Wände werfen keine Schatten, sonst liegt das halbe Zimmer im Dunkeln
  zimmerAlle[n]=z; moebel.richteEin(z); neuesLicht(z); return z; }
function neuesLicht(z,ohne){ z.licht=backe(z,ohne); if(!backen.includes(z)) backen.push(z); }      // läuft im Hintergrund, ohne: das Stück, das gerade verschoben wird
function lichtFertig(z){ if(z.licht){ for(const _ of z.licht); z.licht=null; } z.hell=true; }
function hintergrund(ms){ const t=performance.now(); while(performance.now()-t<ms){ const z=backen[0]; if(!z){ const n=Object.keys(BAUER).find(n=>!zimmerAlle[n]); if(n&&bereit&&!wechsel) baue(n); return; } if(!z.licht||z.licht.next().done){ z.licht=null; z.hell=true; backen.shift(); return; } } }
let bereit = false;
baue('wohnen'); await meldeStart('raum'); lichtFertig(zimmerAlle.wohnen); backen.length=0; await meldeStart('licht');
const RADIO = moebel.alle.radio, radio = baueRadio(moebel.hol(RADIO)), MUSIK = moebel.sammle(s=>s.d.tipp?.[0].art==='radio');
/* woraus die Musik kommt: aus dem, was sie zuletzt angetippt hat, sonst aus dem, was da ist (Radio, Plattenspieler). Steht nichts davon in der Wohnung, schweigt es */
let quelle = RADIO; function musikAus(s=quelle){ if(moebel.ortVon(s)===null) s=MUSIK.find(q=>moebel.ortVon(q)!==null)??RADIO; if(s!==quelle){ quelle=s; radio.nach(moebel.hol(s),s.d.musik); } return moebel.ortVon(quelle); }
if(musikAus()===null) radio.aus();

let ort='wohnen', hier=zimmerAlle.wohnen;
const W0 = stand.haus.wo || {}, zahl = (v,sonst) => Number.isFinite(v) ? v : sonst;
/* ---------- Bis zu 3 Hunde (Nisi, 30.12.) ----------
   Jeder ist ein Eintrag im Rudel mit allem, was nur ihm gehört: tier (sein Teil vom Spielstand), HUND (wo er ist), welpe (Netz), hunde (Eigenleben), stimme und die Ego-Ansichten.
   `dran` ist der, um den es gerade geht. meinHund, HUND, welpe, hunde, streichel … zeigen immer auf ihn, gewechselt wird nur mit nimmDran(). Was alle betrifft, geht über `rudel` */
const rudel = stand.hunde.liste.slice(0,RUDEL).map(tier => ({tier, war:tier.wo, HUND:{x:-0.55, z:-0.45, y:0.022, w:0.6, v:0, geh:0, ort:'wohnen', platz:null}, welpe:null, hunde:null, stimme:null, streichel:null, fell:null, bade:null, buerste:null, training:null}));
for(const q of rudel) q.andere = rudel.filter(o=>o!==q);
let dran = rudel.find(q=>q.tier===stand.hund) ?? rudel[0], meinHund = dran.tier, HUND = dran.HUND; stand.hunde.aktiv = meinHund.id;
if(stand.haus.wo) for(const q of rudel) vergeht(q.tier, (Date.now()-stand.haus.stand)/1000);
const warm = window.claude?.hot?.data || {}, S0=hier.start;
const ich = {x:warm.x??zahl(W0.ich?.x,S0.x), z:warm.z??zahl(W0.ich?.z,S0.z), w:warm.w??zahl(W0.ich?.w,S0.w)};
const sicht = {w:warm.sw??zahl(W0.sicht?.w,0.66), h:warm.sh??zahl(W0.sicht?.h,0.50), d:warm.sd??zahl(W0.sicht?.d,6.9)};

/* ---------- Laufen und Anstoßen (gerechnet wird in moebel.js) ---------- */
const RI = 0.26, winkel = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const zu = (n,x,z,r) => zuIm(zimmerAlle[n],x,z,r);

/* ---------- Spielzeug, Hund, Figur ---------- */
let meldeT=0; const meldung = (t,sek=2.2) => { const m=$('meldung'); m.textContent=t; m.style.opacity=1; meldeT=sek; };
let figur=null, gassi=null; moebel.hol(moebel.alle.kiste); const kistenOrt = () => moebel.ortVon(moebel.alle.kiste);
/* Auf der Spielwiese (spielwiese.js) benutzt sie dasselbe Spielzeug: Solange ist `wiese` ein Zimmer wie die anderen, und sie steht, wo sie draußen ist */
const wiese_ = () => gassi?.raum ?? null, ichHier = {get x(){ return (wiese_()?gassi.sie:ich).x; }, get z(){ return (wiese_()?gassi.sie:ich).z; }, get w(){ return (wiese_()?gassi.sie:ich).w; }};
const spielzeug = spielzeugKiste({raeume:()=>wiese_()?{...zimmerAlle, wiese:wiese_()}:zimmerAlle, stueck:moebel.alle.kiste, kistenOrt, ich:ichHier, ichOrt:()=>wiese_()?'wiese':ort, zu:(n,x,z,r)=>n==='wiese'?gassi.zu(x,z,r):zu(n,x,z,r), weitWurf:()=>wiese_()?9:5.5, meldung, rd, haelt:()=>figur?.hand, werHat:s=>rudel.length>1?heisst(rudel.find(q=>q.HUND===s.wer)):'dein Welpe', besitzt:id=>vorrat(stand.haus,'spielzeug',id)>0, mehr:()=>laden.oeffne('spielzeug')});
const laute=hundeLaute(); for(const q of rudel) q.stimme=laute.stimme({hoehe:FELLE[q.tier.farbe].hoehe, laut:1/Math.sqrt(rudel.length), nass:()=>q.bade?.phase==='raus'||q.bade?.phase==='da'?1:q.fell?.nassGanz??0});      // zu dritt sind sie zusammen nicht lauter als einer
let nah=false, vorSicht=null, wett=null, {welpe, hunde, stimme, streichel, fell, bade, buerste, training}=dran;
const setzDran = q => { dran=q; meinHund=q.tier; ({HUND, welpe, hunde, stimme, streichel, fell, bade, buerste, training}=q); };
/* hat sie mit ihm gerade etwas vor? Dann wechselt der Hund nicht nebenbei, nur wenn sie ausdrücklich mit einem anderen etwas anfängt */
const hatVor = () => nah || !!(gebe.an||streichel?.phase||bade?.phase||buerste?.phase||training?.phase);
/* wo sie gerade etwas mit ihm macht: Da laufen die anderen nicht durchs Bild */
const mitte = () => HUND.ort===ort && (ego()||training?.phase||buerste?.phase||streichel?.phase) ? {x:(HUND.x+ich.x)/2, z:(HUND.z+ich.z)/2, r:1.15} : null;
/* ab jetzt geht es um q. Was sie mit dem anderen angefangen hat, hört auf. nebenbei: nur, wenn da nichts ist */
function nimmDran(q, nebenbei=false){ if(!q?.hunde||q===dran) return q===dran; if(hatVor()){ if(nebenbei) return false; nahAn(false); egoEnde(); bade.weg(); buerste.weg(); gebe.ab(); gang=null; } setzDran(q); stand.hunde.aktiv=q.tier.id; return true; }
const ego = () => [streichel,bade,buerste,training].find(m=>m?.an);      // die Ansicht aus ihren Augen, falls gerade eine offen ist
let stuhl=null;      // läuft, solange sie sich auf einen herangeschobenen Stuhl setzt, dort sitzt oder aufsteht
let lage=null, letzte=null, weit=0, gang=null, hin=0;      // hin: Sekunden im Ablauf Hinsetzen → Hinlegen
const klemm = x => Math.max(0,Math.min(1,x)), glatt = x => { x=klemm(x); return x*x*(3-2*x); };       // lage: wo sie sitzt/liegt · weit: 0 steht … 1 sitzt/liegt · gang: sie läuft von selbst wohin
const menue = $('hundmenu'); let menueSeit=0, gemeint=null;      // gemeint: für welchen Hund das Menü gerade offen ist
const hundKnopf = $('hundknopf');
/* Ansehen hört nur mit dem Knopf „Zurück“ auf (Nisi, 29.12.): solange schaut() gilt, dreht jeder Finger die Kamera, es zählt nur Antippen des Hundes, und verlässt er das Zimmer, geht sie mit (wechseln). Nur was sie mit ihm zusammen macht (Streicheln, Leckerli geben), löst die Ansicht ab */
const schaut = () => nah && !ego(), alteSicht = () => schaut() ? vorSicht : {...sicht};
function egoEnde(){ streichelEnde(); badeEnde(); buerstEnde(); trainingEnde(); }
const blick = freierBlick(moebel);
function nahAn(an){ if(!an) egoEnde(); if(an===nah) return; if(an && HUND.ort!==ort){ meldung(deiner()+' ist gerade '+WO[HUND.ort]+' 🐾'); return; } nah=an; hundKnopf.hidden=!an; menue.querySelector('[data-tun=ansehen]').hidden=an;
  if(an){ los(); vorSicht={...sicht}; sicht.w=HUND.w+0.5; sicht.h=0.2; sicht.d=2.2; } else { blick.ende(); Object.assign(sicht, vorSicht); } }
hundKnopf.addEventListener('click', () => nahAn(false));
/* ---------- Streicheln (streicheln.js): der Hund bleibt stehen, sie geht zu ihm, dann schwenkt die Kamera in ihren Blick ---------- */
let drin=false;     // die Kamera ist bei ihren Augen angekommen, sie selbst sieht man nicht mehr
let rest=null;      // weicher Schwenk: was vom alten Blickwinkel noch übrig ist, wird immer weniger
const SCHWENK=1.0, uebrig = () => rest ? 1-glatt(rest.t/SCHWENK) : 0;
function schwenk(z,vonNah=true){ const k=uebrig(), a={w:sicht.w+(rest?.w||0)*k, h:sicht.h+(rest?.h||0)*k, d:sicht.d+(rest?.d||0)*k}; Object.assign(sicht,z); rest={w:winkel(a.w-z.w), h:a.h-z.h, d:a.d-z.d, t:0, vonNah}; }      // vonNah: kommt aus ihren Augen, dann ist sie selbst erst einmal unsichtbar
const herzVoll = v => { $('herzvoll').setAttribute('y', 27.5-24*v); $('herz').setAttribute('aria-valuenow', Math.round(v*100)); };
const heisst = (q=dran) => q?.tier.name||'Dein Welpe', deiner = (q=dran) => rudel.length>1 ? heisst(q) : 'Dein Welpe';      // deiner: gibt es nur einen, braucht es keinen Namen
function streicheln(){ if(HUND.ort!==ort) return meldung(deiner()+' ist gerade '+WO[HUND.ort]+' 🐾'); if(hatGenug(meinHund)){ meldung(heisst()+' hat gerade genug vom Streicheln'); return hunde.mach('genug'); } nahAn(false); streichel.ruf(); hunde.mach('streicheln', streichel); }
function streichelStart(){ const P=HUND.platz, vorne=P?.auf?Math.atan2(P.vor.x-P.auf.x,P.vor.z-P.auf.z):null, los_=w=>{ streichel.kamera=w; vorSicht=alteSicht(); nah=true; hundKnopf.hidden=false; $('herz').hidden=false; document.body.classList.add('streichelt'); los(); meldeT=0; $('meldung').style.opacity=0; const hoch=innerWidth<innerHeight; schwenk({w, h:0.34, d:hoch?1.42:1.55}); streichel.los(); };
  if(lage&&P?.auf&&Math.hypot(P.auf.x-lage.pose.x,P.auf.z-lage.pose.z)<1.3) return los_(vorne);      // er liegt schon neben ihr
  vorIhn(vorne, los_, streichel); }
/* Sie stellt sich vor ihn (Streicheln, Bürsten). vorne: von da aus, wenn er auf einem Möbel liegt · los_(w): da, w ist die Richtung von ihm zu ihr */
function vorIhn(vorne, los_, modus){ const P=HUND.platz; let best=null, bw=1e9; for(let i=-1;i<24;i++) for(const r of i<0?[0]:P?[0.85,1.05]:[0.8]){ const p=i<0?{x:ich.x,z:ich.z}:{x:HUND.x+Math.sin(i/24*Math.PI*2)*r,z:HUND.z+Math.cos(i/24*Math.PI*2)*r}, d=Math.hypot(p.x-HUND.x,p.z-HUND.z), w=Math.atan2(p.x-HUND.x,p.z-HUND.z);
    if(d<0.6||d>1.2||(vorne!==null&&Math.abs(winkel(w-vorne))>1.0)) continue; const q=hier.punkt(p.x,p.z,0.01); if(!q) continue;
    let k=Math.hypot(p.x-ich.x,p.z-ich.z)+(vorne!==null?Math.abs(winkel(w-vorne)):0); for(const s of [1.1,1.45]) if(zu(ort,HUND.x+Math.sin(w)*s,HUND.z+Math.cos(w)*s,0.12)) k+=1.5; if(k<bw){ bw=k; best={x:p.x,z:p.z,w}; } }      // lieber da, wo auch hinter ihr kein Möbel im Bild steht
  if(!best){ modus.ab(); return meldung('Da komme ich gerade nicht hin 🐾'); }
  geheZu(best, best.w+Math.PI, ()=>los_(best.w)); modus.hin(); }      // erst danach: geheZu beendet, was vorher lief
function streichelEnde(){ if(!streichel?.phase) return; const war=streichel.an; streichel.ab(); if(!war) return; nah=false; hundKnopf.hidden=$('herz').hidden=true; document.body.classList.remove('streichelt'); schwenk(vorSicht); }
/* ---------- Baden (baden.js): Wasser einlassen, er kommt und springt hinein, dann schwenkt die Kamera in ihren Blick. Ablassen muss sie es danach selbst ---------- */
let badSicht=null, badArt='';      // badSicht: der alte Blick, während sie auf Wasser und Hund wartet und die Kamera schon von der Seite schaut
const zeigeBad = (art,v) => { const b=$('bad'); if(badArt!==art){ badArt=art; b.querySelector('i').innerHTML=symbol(art); b.setAttribute('aria-label', {schwamm:'Einseifen',brause:'Abspülen'}[art]??'Bürsten'); } b.querySelector('circle+circle').setAttribute('stroke-dasharray', (v>0.005?v*100:0)+' 200'); b.setAttribute('aria-valuenow', Math.round(v*100)); };
const magNicht = (q=dran) => { const z=q.tier.zustand; return schlaeft(q.tier)?' schläft gerade tief':z.magen>=1?' ist schlecht, jetzt lieber nicht':z.durst>0.9?' hat gerade zu großen Durst':z.hunger>0.9?' hat gerade zu großen Hunger':''; };      // '' = ja, sonst der Rest vom Satz
let shampoo='seife';
function baden(id='seife'){ const w=wanne(), nein=magNicht(); if(!w||bade?.phase) return; if(nein) return meldung(heisst()+nein); shampoo=id;
  const p=moebel.bei(hier,WANNE,0.85), P=p&&badePlatz(hier,WANNE.lage,p); if(!P) return meldung('Da komme ich gerade nicht hin');
  geheZu(p, p.w, ()=>{ if(bade.phase!=='ein') return; if(spielzeug.hand) spielzeug.leg(); w.fuelle(); bade.da=true; badSicht={...sicht}; schwenk({w:P.kamera+0.7*P.seite, h:0.5, d:THREE.MathUtils.clamp(sicht.d,3.4,4.2)}, false); });      // von seiner Seite aus sieht man ihn hineinspringen
  bade.los(P); hunde.mach('baden',bade); }      // er läuft gleich los, dann steht er ihr nicht im Weg
function badeStart(){ if(!nimm(stand.haus,'pflege',shampoo)) shampoo='seife'; fell.farbe=PFLEGE[shampoo].schaum; stand.haus.wanne.benutzt=1; vorSicht=badSicht??alteSicht(); badSicht=null; nah=true; hundKnopf.hidden=false; $('bad').hidden=false; document.body.classList.add('streichelt'); los(); meldeT=0; $('meldung').style.opacity=0; schwenk({w:Math.atan2(ich.x-HUND.x,ich.z-HUND.z), h:0.62, d:innerWidth<innerHeight?1.46:1.62}); merke(); }
function badeEnde(){ if(!bade?.phase) return; const war=bade.an; bade.ab(); if(badSicht){ schwenk({...badSicht, w:sicht.w}, false); badSicht=null; } if(!war) return; nah=false; hundKnopf.hidden=$('bad').hidden=true; document.body.classList.remove('streichelt'); schwenk(vorSicht); }
function ansichtenBauen(q){ const {tier, HUND, welpe, hunde, streichel}=q, fell=q.fell=fellPflege(welpe, streichel.punkte, szene), bade=q.bade=badeModus({kamera, szene, sicht, HUND, tier, fell, wanne, zeig:zeigeBad}), meinHund=tier, heisst_=()=>heisst(q); let lohn=0;
  const drin=bade.drin; bade.drin=()=>{ if(HUND.ort!==ort) return bade.ab(); badeStart(); drin(wanne().hoehe); };
  bade.hinaus=(ganz,anteil)=>{ if(!ganz&&bade.zug==='schwamm') gibZurueck(stand.haus,'pflege',shampoo); lohn=gebadet(meinHund,anteil,ganz,hunde.freut,shampoo); wanne().schaum(ganz?0.8:0.5); if(ganz){ $('bad').hidden=true; const P=bade.platz.vor; schwenk({w:Math.atan2(ich.x-P.x,ich.z-P.z), h:0.42, d:2.1}); } merke(); };
  bade.zuende=ganz=>{ if(bade.an) nahAn(false); if(ganz) meldung(heisst_()+(lohn>0.15?(glaenzt(meinHund.zustand)?' ist sauber und glänzt.':' ist wieder sauber.')+' Laune und Bindung steigen!':' war schon sauber und ist es jetzt erst recht')); };
  buerstenBauen(q);
  const training=q.training=trainingModus({kamera, szene, sicht, tier, haus:stand.haus, HUND, welpe, streichel, herzen:streichel.herzen, freut:hunde.freut, meldung, merke}); training.ende=warum=>{ trainingEnde(); meldung(heisst_()+SCHLUSS[warum]); }; }
/* ---------- Bürsten (buersten.js): sie holt die Bürste am Pflegeschrank, er kommt, sie stellt sich vor ihn, dann schwenkt die Kamera in ihren Blick ---------- */
function buersten(id='buerste'){ const nein=magNicht(); if(!buerste||buerste.phase) return; if(nein) return meldung(heisst()+nein); if(meinHund.zustand.fell>=FELL.schmutzig) return meldung(heisst()+' ist zu schmutzig zum Bürsten, erst muss er baden');
  const p=moebel.bei(hier,SCHRANK,0.62); if(!p) return meldung('Da komme ich gerade nicht hin'); geheZu(p, p.w, ()=>{ if(spielzeug.hand) spielzeug.leg(); buerste.ruf(id); hunde.mach('buersten',buerste); }); }
function buerstEnde(){ if(!buerste?.phase) return; const war=buerste.an; buerste.ab(); if(!war) return; nah=false; hundKnopf.hidden=$('bad').hidden=true; document.body.classList.remove('streichelt'); schwenk(vorSicht); }
function buerstenBauen(q){ const {tier:meinHund, HUND, hunde, fell, streichel}=q, buerste=q.buerste=buerstModus({kamera, szene, sicht, HUND, tier:meinHund, fell, herzen:streichel.herzen, zeig:zeigeBad}); let lohn=0;
  buerste.belohnt=(ganz,anteil)=>{ lohn=gebuerstet(meinHund,anteil,ganz,hunde.freut,buerste.id); if(ganz) $('bad').hidden=true; merke(); };
  buerste.zuende=ganz=>{ if(buerste.an) nahAn(false); if(ganz) meldung(heisst(q)+(lohn>0.15?(glaenzt(meinHund.zustand)?' glänzt richtig schön.':' ist schön gebürstet.')+' Laune und Bindung steigen!':' hat schon vorher geglänzt')); }; }
const buerstStart = () => vorIhn(null, w=>{ const z=meinHund.zustand; vorSicht=alteSicht(); nah=true; hundKnopf.hidden=false; $('bad').hidden=false; document.body.classList.add('streichelt'); los(); meldeT=0; $('meldung').style.opacity=0; schwenk({w, h:0.46, d:innerWidth<innerHeight?1.42:1.55}); buerste.los(w, z.fell, z.fell>0.01?loestStaub(z)/z.fell:0); }, buerste);
/* ---------- Trainieren (training.js): er läuft auf eine freie Stelle, sie stellt sich davor, dann schwenkt die Kamera in ihren Blick ---------- */
/* Eine Stelle, an der er sich drehen und zur Seite wälzen kann und vor der auch sie noch steht, möglichst nah und mit freiem Blick. {x,z, kam: von ihm zu ihr, w: so steht er da, etwas schräg, damit man Sitz, Platz und Stehen unterscheiden kann, seite: dahin ist Platz, steh} */
const SCHRAEG=0.55;
function trainPlatz(){ let best=null, bw=1e9; const m={x:(HUND.x+ich.x)/2, z:(HUND.z+ich.z)/2};
  for(const r of [0,0.45,0.9,1.4,2.0,2.7]) for(let i=0;i<(r?12:1);i++){ const x=m.x+Math.sin(i/12*Math.PI*2)*r, z=m.z+Math.cos(i/12*Math.PI*2)*r; if(zu(ort,x,z,HUNDBREIT+0.16)||!keinHund(x,z,dran,ort,0.7)) continue; const q=hier.punkt(x,z,0.02); if(!q) continue;
    for(let j=0;j<16;j++){ const w=j/16*Math.PI*2, s=Math.sin(w), c=Math.cos(w), eng=k=>zu(ort,x+c*k,z-s*k,HUNDBREIT+0.02), seite=!eng(0.42)?1:!eng(-0.42)?-1:0; if(!seite) continue; const p={x:x+s*1.08,z:z+c*1.08}; if(!hier.punkt(p.x,p.z,0.02)) continue;
      let k=Math.hypot(x-HUND.x,z-HUND.z)*0.6+Math.hypot(p.x-ich.x,p.z-ich.z)+0.25*Math.abs(winkel(w-sicht.w)); for(const a of [0.55,1.5,1.9]) if(zu(ort,x+s*a,z+c*a,0.14)) k+=a<1?1.5:0.8;
      { const dx=p.x-ich.x, dz=p.z-ich.z, u=klemm(((x-ich.x)*dx+(z-ich.z)*dz)/(dx*dx+dz*dz||1)); if(Math.hypot(ich.x+dx*u-x,ich.z+dz*u-z)<0.5) k+=1.2; }      // lieber so, dass sie nicht erst um ihn herum muss
      if(k<bw){ bw=k; best={x,z,w:w+SCHRAEG*seite,kam:w,seite,steh:p}; } } } return best; }
let wartet=0;      // Sekunden, bis beide an ihrem Platz sind. Kommt sie nicht ganz hin, geht es trotzdem los: man sieht sie dabei ja nicht
/* warum gerade nicht trainiert werden kann: '' = es geht, sonst der Rest vom Satz. Dann ist auch der Knopf im Hund-Menü blass (Nisi, 30.12.) */
const ohneTraining = (q=dran) => { const n=magNicht(q)||(q.training.muede()?' ist zu müde zum Trainieren':'')||(q.tier.zustand.laune<0.25?' hat gerade keine Lust':''); if(n) return n; const m=wartezeit(q.tier); return m?' muss das Geübte erst sacken lassen, noch '+wielang(m):''; };
function trainieren(){ if(HUND.ort!==ort) return meldung(deiner()+' ist gerade '+WO[HUND.ort]); const nein=ohneTraining(); if(nein) return meldung(heisst()+nein);
  nahAn(false); const P=trainPlatz(); if(!P) return meldung('Hier ist zu wenig Platz zum Trainieren'); if(spielzeug.hand) spielzeug.leg();
  geheZu(P.steh, P.kam+Math.PI, ()=>{ training.daheim=true; }); wartet=0; training.ruf(P); hunde.mach('trainieren',training); }
function trainingStart(){ const P=training.platz; vorSicht=alteSicht(); nah=true; hundKnopf.hidden=false; document.body.classList.add('streichelt','trainiert'); los(); meldeT=0; $('meldung').style.opacity=0; schwenk({w:P.kam, h:0.30, d:innerWidth<innerHeight?2.15:2.0}); training.los(); }
function trainingEnde(){ if(!training?.phase) return; const war=training.an; training.ab(); if(!war) return; nah=false; hundKnopf.hidden=true; document.body.classList.remove('streichelt','trainiert'); schwenk(vorSicht); }
const SCHLUSS={durst:' hat zu großen Durst und geht zum Napf', hunger:' hat zu großen Hunger und geht zum Napf', muede:' ist müde vom Üben. Nach einer Pause geht es weiter', schlecht:' ist schlecht geworden', platz:' kommt da gerade nicht hin'};
menue.addEventListener('click', e => { const b=e.target.closest('button'); if(!b||(e.isTrusted&&performance.now()-menueSeit<350)) return;      // derselbe Fingertipp klickt sonst gleich mit
  menue.hidden=true; if(gemeint) nimmDran(gemeint); if(b.dataset.tun==='ansehen') nahAn(true); else if(b.dataset.tun==='streicheln') streicheln(); else if(b.dataset.tun==='wecken') wecken(); else if(b.dataset.tun==='leckerli') sorten(); else if(b.dataset.sorte) leckerli(b.dataset.sorte); else if(b.dataset.tun==='trainieren') trainieren(); });
const WO={wohnen:'im Wohnzimmer',kueche:'in der Küche',bad:'im Bad',schlaf:'im Schlafzimmer'};
const stuhlWeg = () => { if(stuhl){ moebel.setze(stuhl.q.s); stuhl=null; } };
function betrete(name){ stuhlWeg(); badeEnde(); buerstEnde(); trainingEnde(); schenk.ab(); gebe.ab(); wisch.ab(); zuschau=null; zuschauT=0; rest=null; lage=letzte=gang=null; weit=hin=0; menuesZu(); hier=baue(name); ort=name; garten.haus(hier.B,hier.T); if(!hier.hell){ lichtFertig(hier); backen.splice(backen.indexOf(hier),1); } for(const n in zimmerAlle) zimmerAlle[n].haus.visible = n===name; }
window.claude?.hot?.snapshot?.(() => ({x:ich.x, z:ich.z, w:ich.w, sw:(nah?vorSicht:sicht).w, sh:(nah?vorSicht:sicht).h, sd:(nah?vorSicht:sicht).d}));
/* lädt einen Hund und baut alles, was nur ihm gehört. Netz und Fellbild holen sich die Browser nur einmal (hund.js) */
async function holeHund(q){ const {tier, HUND}=q, h=await ladeHund(tier.farbe); if(q===dran) meldeStart('hund'); q.welpe=h; h.objekt.scale.setScalar(GR); zimmerAlle[HUND.ort].haus.add(h.objekt); q.traum=traumVon(tier); q.kuschelBei=()=>kuschelPlatz(q);
  const hunde=q.hunde=hundAktion({hund:h.objekt, bewege:h.bewege, tor:h.tor, K:h.K, HUND, ich, raeume:()=>zimmerAlle, ichOrt:()=>ort, zu, spielzeug, nah:()=>nah, meldung, besetzt:()=>lage?.id??gang?.id, geht:()=>laeuft, kuschelBei:q.kuschelBei, fest:()=>weit>0.95&&(!letzte?.kante||hin>1.95), zustand:tier.zustand, binde:(was,wert)=>binde(tier,was,wert), satt:()=>schmusesatt(tier), geschmust:()=>geschmust(tier), zehre:dt=>zehrt(tier,dt), launeZiel, launeDauer, zaeh, napfe:napfeVon(tier), traum:q.traum, flecken, heisst:()=>heisst(q), stimme:q.stimme, uebelZeit:()=>{ meldung(heisst(q)+' ist schlecht geworden'); merke(); }, andere:q.andere, tabu:()=>q===dran?null:mitte(), spass:id=>spass(tier,id), suche, roehre:roehreVon(q), nascht:id=>{ nascht(tier,id,q.hunde.freut); merke(); }});
  const streichel=q.streichel=streichelModus({kamera, rd, szene, sicht, welpe:h, HUND, tier, zeig:herzVoll, meldung}); streichel.schwenk=schwenk; streichel.fertig=mehr=>{ nahAn(false); meldung(heisst(q)+(tier.zustand.fell>=FELL.schmutzig?' freut sich, fühlt sich schmutzig aber nicht wohl':mehr?' ist glücklich. Laune und Bindung steigen!':' ist glücklich. Die Laune steigt!')); }; streichel.genug=()=>{ nahAn(false); meldung(heisst(q)+' reicht es gerade'); };
  ansichtenBauen(q); if(q===dran) setzDran(q); if(schlaeft(tier)) hunde.mach('tief',q.war?.schlaf,true); else if(q.war?.schlaf) hunde.mach('schlafen',q.war.schlaf); }
const fehlt = (was) => e => { window.__start?.fehler(was+' konnte nicht geladen werden.'); console.error(e); };
Promise.all([ladeFigur().then(f => { figur=f; f.farbe(stand.haus.figur); szene.add(f.objekt); meldeStart('figur'); }).catch(fehlt('Die Figur')),
  Promise.all(rudel.map(holeHund)).then(() => { wett=wettkampf({rd, laute, haus:stand.haus, wer:()=>dran, heisst:()=>heisst(), radio, merke, dunkel, hinaus:wettHin, zuhause:wettHeim}); gassi=spaziergang({rd, laute, haus:stand.haus, wer:()=>dran, heisst:()=>heisst(), figur:()=>figur, steuer, sicht, alleHunde:()=>tiere, merke, dunkel, hinaus:gassiHin, heim:gassiHeim, spielzeug, gefunden:id=>spielzeug.dazu(id)}); }).catch(fehlt('Dein Welpe'))
]).then(() => { if(!figur||!wett) return; speicherbar=true; pfoten.abholen(); if(stand.gesperrt) meldung(stand.gesperrt); bereit=true; if(window.__halt) window.__start?.fertig(); window.__spiel.bereit=true; });      // sonst geht der Ladebildschirm nach dem ersten Bild weg

/* ---------- Steuerung: links laufen (der Stick entsteht unsichtbar unter dem Daumen), rechts die Kamera drehen, zwei Finger zoomen ---------- */
const joy = {x:0, y:0}, tasten = {}, finger = new Map(), STICK=48, SCHWELLE=10; let abstand = 0, paar = null, gespielt = -9e9;
const cv = rd.domElement, strahl = new THREE.Raycaster(), box = new THREE.Box3(), ball = new THREE.Sphere(), V = new THREE.Vector3();
const los = () => { paar=null; for(const f of finger.values()){ f.rolle='tot'; f.tipp=false; } joy.x=joy.y=0; };
const zoom = k => { sicht.d = THREE.MathUtils.clamp(sicht.d*k, nah?1.1:2.6, 11); };
/* Kurz über ihn wischen, ohne Ego-Ansicht (Nisi, 30.12.): geht, wenn er bei dir ist. So ein Finger läuft und dreht nicht. Wer doch loslaufen will und zufällig
   auf ihm ansetzt, zieht über ihn hinaus: nach LOBWART Millisekunden gilt der Finger dann ganz normal */
const LOBWART=300, LOBNAH=2.2;      // Millisekunden · Meter
const aufHund = (x,y) => { strahl.setFromCamera(new THREE.Vector2(x/innerWidth*2-1, 1-y/innerHeight*2), kamera); return amHund(); };      // der vorderste unter dem Finger oder null
const unterFinger = (x,y) => gassi?.laeuft ? gassi.unterm(x,y) : aufHund(x,y);      // auf der Spielwiese genauso (Nisi, 31.12.)
const lobbar = q => q?.draussen ? q.nah(LOBNAH) : !!q && !nah && !wett?.laeuft && !gassi?.laeuft && !schlaeft(q.tier) && Math.hypot(q.HUND.x-ich.x,q.HUND.z-ich.z)<LOBNAH;
function lobe(f){ const q=f.hund; f.gelobt=true; if(q.draussen) return gassi.lobe(); if(!q.hunde.lob()) return; q.welpe.K.kopf.getWorldPosition(V); for(let i=0;i<3;i++) q.streichel.herzen.neu(V,true,0.09); }
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if(pinsel.an) return pinsel.runter(e); if(ego()) return ego().runter(e);
  const x=e.clientX, y=e.clientY, t=performance.now(), halb = x<innerWidth/2 && !nah ? 'lauf' : 'dreh', a=[...finger.values()].find(f=>f.rolle!=='tot');
  const f={x, y, x0:x, y0:y, t, halb, rolle:halb, tipp:true, mitten:!nah&&t-gespielt<400, menue:!menue.hidden, napf:napfWahl.offen||werWahl.offen, radio:radioWahl.offen, sw:sicht.w, sh:sicht.h}; menuesZu();
  if([...finger.values()].filter(f=>f.rolle!=='tot').length>1) f.rolle='tot';
  else if(a){ a.hund=false;     // zwei Finger: das kann Zwicken werden oder Laufen und Umschauen, das zeigt erst die Bewegung (entscheide)
    const kurz=t-a.t, gleich=a.halb===halb; if(a.rolle==='rest') zwickt(a,f);      // ein Finger blieb nach dem Zoomen liegen: gleich weiter
    else if(kurz<350 || a.tipp || (gleich&&halb==='dreh')){ paar={a, f, ax:a.x, ay:a.y, fx:x, fy:y, t, still:a.tipp, anker:a.tipp&&!a.mitten&&(kurz<250||(gleich&&halb==='dreh')), spielt:false}; f.rolle='offen'; a.tipp=f.tipp=false; if(paar.still) joy.x=joy.y=0; }
    else if(gleich) f.rolle='tot'; }
  if(!a && f.rolle!=='tot' && !nah){ const q=unterFinger(x,y); if(lobbar(q)) Object.assign(f,{hund:q, auf:true, weg:0}); }
  finger.set(e.pointerId,f); if(spielzeug.hand) setTimeout(()=>{ if(finger.get(e.pointerId)===f && f.rolle==='lauf' && !f.tipp && !f.hund) stock(f); }, WARTEN+10); });
/* Zoomen ohne Knöpfe (Nisi, 29.12.: nicht aus Versehen, aber auch nicht zu schwer): Bewegen sich zwei Finger auf ihrer Linie zueinander oder auseinander, ist es Zwicken, egal wie schief. Ein Finger darf dabei ruhen, wenn beide kurz nacheinander kamen (anker).
   Sah es zuerst nach Spielen aus und wird dann doch ein klares Zwicken, zoomt es ab da (spielt). */
function zwickt(a,f){ a.rolle=f.rolle='zoom'; a.tipp=f.tipp=false; joy.x=joy.y=0; abstand=0; paar=null; }
function entscheide(){ const {a,f,ax,ay,fx,fy,anker,spielt,t}=paar, lx=fx-ax, ly=fy-ay, l=Math.hypot(lx,ly)||1, ux=a.x-ax, uy=a.y-ay, vx=f.x-fx, vy=f.y-fy, u=Math.hypot(ux,uy), v=Math.hypot(vx,vy), alle=u+v, ruht=Math.min(u,v)<Math.max(5,alle*0.12); if(alle<14) return;
  const p=(ux*lx+uy*ly)/l/(u||1), q=(vx*lx+vy*ly)/l/(v||1);      // wie genau jeder Finger auf der Linie läuft: -1 oder 1 = genau darauf
  const gegen=(k)=>p*q<0&&Math.min(Math.abs(p),Math.abs(q))>k;      // beide auf der Linie, einer hin, einer her
  const breit=a.mitten||(a.halb!==f.halb&&Math.abs(lx)>innerWidth*0.33&&Math.abs(ly)<Math.abs(lx)*0.7);      // sie läuft oder dreht gerade noch, oder die Finger liegen wie zwei spielende Daumen: da muss es eindeutiger sein
  if(spielt){ if(!ruht && alle>(breit?70:45) && gegen(0.8)) return zwickt(a,f); if(anker && Math.min(u,v)<alle*0.2 && alle>(breit?110:55) && Math.abs(u>v?p:q)>0.88) return zwickt(a,f); if(alle>220) paar=null; return; }
  if(ruht){ if(anker && Math.abs(u>v?p:q)>0.8){ if(alle<24 || (alle<90 && performance.now()-t<140)) return; return zwickt(a,f); } if(alle<24) return; } else if(gegen(breit?0.8:0.68)){ if(alle<(breit?60:26)) return; return zwickt(a,f); } else if(alle<(breit?20:30)) return;
  f.rolle=a.halb===f.halb?'tot':f.halb; paar.spielt=true; paar.still=false; losspielen(a,f); }
const losspielen = (...g) => { for(const f of g) if(f.rolle==='lauf' && !(spielzeug.hand&&performance.now()-f.t<WARTEN)) stock(f); };
function keinPaar(weg){ const {a,f,spielt}=paar; paar=null; if(!spielt) f.rolle = weg===a ? f.halb : 'tot'; losspielen(...[a,f].filter(g=>g!==weg)); }
const WARTEN=220, hoch = (wx,wy) => -wy > Math.abs(wx)*0.5;      // Wisch nach oben (auch schräg) wirft
const stock = f => { const wx=f.x-f.x0, wy=f.y-f.y0, l=Math.hypot(wx,wy), k = l<SCHWELLE ? 0 : 1/Math.max(STICK,l); joy.x=wx*k; joy.y=wy*k; };
cv.addEventListener('pointermove', e => { if(pinsel.an) return pinsel.zieh(e); if(ego()) return ego().zieh(e); const f=finger.get(e.pointerId); if(!f) return; const dx=e.clientX-f.x, dy=e.clientY-f.y; f.x=e.clientX; f.y=e.clientY;
  if(paar){ if(f===paar.a||f===paar.f) entscheide(); if(paar&&!paar.spielt&&(f===paar.f||paar.still)) return; }
  const wx=f.x-f.x0, wy=f.y-f.y0, l=Math.hypot(wx,wy); if(l>SCHWELLE) f.tipp=false;
  if(f.hund){ if(spielzeug.hand && hoch(wx,wy)) f.hund=false;      // mit Spielzeug in der Hand bleibt der Wisch nach oben ein Wurf
    else { const war=f.auf; f.auf=unterFinger(f.x,f.y)===f.hund; if(war||f.auf) f.weg+=Math.hypot(dx,dy); if(f.weg>=160 && !f.gelobt) lobe(f);      // langes Kraulen: nicht erst beim Loslassen
      if(f.auf || f.gelobt || performance.now()-f.t<LOBWART) return; f.hund=false; } }
  const vielleicht = spielzeug.hand && performance.now()-f.t<WARTEN && hoch(wx,wy);      // kann noch ein Wurf werden: erst mal nicht laufen oder drehen
  if(f.rolle==='lauf'){ if(!vielleicht) stock(f); }
  else if(f.rolle==='dreh' && !vielleicht){ sicht.w -= dx*0.0065; sicht.h = THREE.MathUtils.clamp(sicht.h+dy*0.005, nah?0.02:0.16, 1.3); }
  else if(f.rolle==='zoom'){ const [p,q]=[...finger.values()].filter(g=>g.rolle==='zoom'); if(q){ const d=Math.hypot(p.x-q.x,p.y-q.y); if(abstand) zoom(abstand/d); abstand=d; } }
  if(!f.tipp){ if(f.rolle==='lauf'||f.rolle==='dreh') gespielt=performance.now(); } });
cv.addEventListener('pointerup', e => { const f=finger.get(e.pointerId); if(!f||wechsel||pinsel.an||ego()||wett?.laeuft) return; const dauer=performance.now()-f.t, wx=e.clientX-f.x0, wy=e.clientY-f.y0, l=Math.hypot(wx,wy);
  if(gassi?.laeuft){ if(f.tipp){ const g=dauer<400&&gassi.tipp(e.clientX,e.clientY); if(g&&g!=='still') funke(e.clientX,e.clientY); }
    else if(f.hund && !(spielzeug.hand && hoch(wx,wy))){ if(f.weg>=40 && !f.gelobt) lobe(f); }
    else if(spielzeug.hand&&(f.rolle==='lauf'||f.rolle==='dreh')&&dauer<320&&l>45&&hoch(wx,wy)){ sicht.w=f.sw; sicht.h=f.sh; const c=Math.cos(sicht.w), s=Math.sin(sicht.w); gassi.wisch(Math.atan2(wx*c+wy*s,-wx*s+wy*c),l); } return; }      // draußen: was angetippt wurde, weiß spaziergang.js
  if(f.tipp){ if(dauer<400) getippt(e.clientX,e.clientY,f.menue,f.napf,f.radio); }
  else if(f.hund && !(spielzeug.hand && hoch(wx,wy))){ if(f.weg>=40 && !f.gelobt) lobe(f); }
  else if(spielzeug.hand && !nah && (f.rolle==='lauf'||f.rolle==='dreh') && dauer<320 && l>45 && hoch(wx,wy)){ sicht.w=f.sw; sicht.h=f.sh; werfen(wx,wy,l); } });
for(const n of ['pointerup','pointercancel','lostpointercapture']) cv.addEventListener(n, e => { if(pinsel.an) pinsel.hoch(e); streichel?.hoch(e); bade?.hoch(e); buerste?.hoch(e); training?.hoch(e); const f=finger.get(e.pointerId); if(!f) return; finger.delete(e.pointerId); if(paar&&(f===paar.a||f===paar.f)) keinPaar(f);
  if(f.rolle==='lauf') joy.x=joy.y=0; if(f.rolle==='zoom'){ abstand=0; for(const g of finger.values()) if(g.rolle==='zoom') g.rolle='rest'; } });
cv.addEventListener('wheel', e => { e.preventDefault(); (pinsel.an?pinsel.zoom:ego()?.zoom??zoom)(1+e.deltaY*0.001); }, {passive:false});
addEventListener('keydown', e => { if(e.target.tagName==='INPUT') return; tasten[e.code]=true; if(e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { tasten[e.code]=false; });
addEventListener('blur', () => { for(const k in tasten) tasten[k]=false; los(); });

/* ---------- Antippen: die Kästen drehen sich mit ihrem Möbel ---------- */
const innen = new THREE.Ray(), drehung = new THREE.Matrix4();
/* welcher Hund liegt unter dem Finger? Der vorderste, null = keiner */
function amHund(){ let best=null, bd=1e9; for(const q of rudel){ if(!q.welpe||q.HUND.ort!==ort) continue; const p=q.welpe.objekt.position; ball.set(V.set(p.x,p.y+0.24,p.z),0.34); if(!strahl.ray.intersectsSphere(ball)){ q.welpe.K.kopf.getWorldPosition(ball.center); ball.radius=0.22; if(!strahl.ray.intersectsSphere(ball)) continue; } const d=strahl.ray.origin.distanceTo(ball.center); if(d<bd){ bd=d; best=q; } } return best; }
function treffer(x,y){ strahl.setFromCamera(new THREE.Vector2(x/innerWidth*2-1, 1-y/innerHeight*2), kamera); const h=amHund(); if(schaut()) return h && {art:'hund', hund:h};
  if(ort===kistenOrt() && strahl.intersectObject(spielzeug.griff).length) return {art:'kiste'};
  let best=null, bd=1e9; for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo!=='raum'||s.ort!==ort) continue; const d=strahl.ray.distanceToPoint(V.set(s.x,s.y,s.z)), r=0.10+0.022*kamera.position.distanceTo(V); if(d<r&&d<bd){ bd=d; best={art:'spielzeug', id}; } } if(best) return best;
  { const f=stand.haus.fleck, {origin:o, direction:r}=strahl.ray, y=f?hier.hoeheBei(f.x,f.z):0, t=(y-o.y)/r.y; if(f?.ort===ort && t>0 && Math.hypot(o.x+r.x*t-f.x, o.z+r.z*t-f.z)<FLECKGROSS+0.06) return {art:'fleck'}; }
  if(h) return {art:'hund', hund:h};
  const ht=hier.haustuer; if(ht&&hier.wand[ht.seite].visible){ const q=ht.n[0]?0.10:0.60, r=ht.n[1]?0.10:0.60; box.min.set(ht.x-q,0,ht.z-r); box.max.set(ht.x+q,2.25,ht.z+r); if(strahl.ray.intersectBox(box,V)){ bd=V.distanceTo(strahl.ray.origin); best={art:'haustuer'}; } }
  for(const q of hier.tipp){ const [a,b,c,d,e,f]=q.box, an_=q.s.lage.wand||q.s.lage.sims; if(an_&&!hier.wand[an_].visible) continue; box.min.set(a,b,c); box.max.set(d,e,f); innen.copy(strahl.ray).applyMatrix4(drehung.copy(q.s.g.matrixWorld).invert()); if(innen.intersectBox(box,V)){ const w=V.distanceTo(innen.origin); if(w<bd){ bd=w; best=q; } } } return best; }
function funke(x,y){ const f=$('funke'); f.style.left=x+'px'; f.style.top=y+'px'; f.classList.remove('los'); void f.offsetWidth; f.classList.add('los'); }
function geheZu(spot, w, dann, id){ schenk.ab(); gebe.ab(); wisch.ab(); streu.ab(); lage=null; egoEnde(); const weg = hunde?.weg(ort,ich,spot) ?? []; if(!weg.length) weg.push(spot); gang={weg, ziel:spot, w, dann, id, hak:0}; }
function setzHin(q){ geheZu(q.steh, (q.kante??q.pose).w, ()=>{ lage=q; if(q.ziehen) stuhl=stuhlAblauf(q,ich,{einhaendig:()=>!!spielzeug.hand}); else letzte=q; }, q.id); for(const h of rudel) h.hunde?.weiche(q.id); }
/* wo er bei ihr liegen kann: die erste Seite, auf der noch kein anderer liegt oder hinwill. Auf dem Sofa sind es zwei, wenn sie in der Mitte sitzt */
const kuschelPlatz = q => lage?.kuschel?.find(P=>!q.andere.some(o=>o.HUND.spot===P.id+P.seite));
/* ---------- Spielzeug: auf den Boden tippen wirft genau dahin (Nisi, 31.12.), vor ihre Füße tippen legt hin, wischen wirft einfach mal los (je länger, desto weiter) ---------- */
const VORFUESSE=1.0, zielring=(()=>{ const m=new THREE.Mesh(new THREE.RingGeometry(0.15,0.20,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xfffbe9,transparent:true,depthWrite:false,toneMapped:false})); m.visible=false; m.renderOrder=3; m.userData.fleck=true; szene.add(m); let t=0; return {zeig(p,y){ m.position.set(p.x,y+0.03,p.z); t=1.1; m.visible=true; }, schritt(dt){ if(t<=0) return; t-=dt; m.visible=t>0; const u=1-t/1.1; m.scale.setScalar(1.35-0.35*Math.min(1,u*3)+0.05*Math.sin(u*19)); m.material.opacity=Math.min(1,t*3)*0.9; }}; })();
function werfen(wx,wy,l){ const c=Math.cos(sicht.w), s=Math.sin(sicht.w), w=Math.atan2(wx*c+wy*s, -wx*s+wy*c); gang=null; ich.w=w;
  const t=spielzeug.wurf(w, THREE.MathUtils.clamp((l-30)/70, 0.7, 5.5)); if(t) spielzeug.beimWurf?.(t); }
function ablegen(){ const t=spielzeug.hand, {origin:o, direction:r}=strahl.ray; if(!t||nah||r.y>-0.05) return; const p={x:o.x-r.x*o.y/r.y, z:o.z-r.z*o.y/r.y};
  if(Math.abs(p.x)>hier.B-0.05||Math.abs(p.z)>hier.T-0.05) return; hier.frei(p,t.r+0.05);
  const dx=p.x-ich.x, dz=p.z-ich.z, d=Math.hypot(dx,dz), w=Math.atan2(dx,dz), tu=()=>{ if(spielzeug.hand!==t) return; spielzeug.leg(p); spielzeug.beimLeg?.(); };
  if(d>VORFUESSE){ gang=null; ich.w=w; const q=spielzeug.wurfNach(p); if(q){ zielring.zeig(q.ziel,hier.hoeheBei(q.ziel.x,q.ziel.z)); spielzeug.beimWurf?.(q.s); } return; }
  if(!lage && d<0.9){ if(d>0.1) ich.w=w; tu(); } else geheZu({x:p.x-dx/d*0.45, z:p.z-dz/d*0.45}, w, tu); }      // weiter weg: sie geht hin
/* ---------- Kleiderschrank: Farben aussuchen (Nisi, 31.12.) ---------- */
const SCHRANKWEIT=2.65, schrankWahl=umkleide({haus:stand.haus, waehle(){ figur?.farbe(stand.haus.figur); merke(); }, beimZu(){ if(schrankWahl.vor) schwenk(schrankWahl.vor.sicht,false); schrankWahl.vor=null; document.body.classList.remove('umkleidet'); for(const q of rudel) if(q.weg) blende(q,false); }}); let schub=0;
const blende=(q,weg)=>{ q.weg=weg; q.welpe.objekt.traverse(o=>o.layers.set(weg?1:0)); };      // Ebene 1 sieht die Kamera nicht (sichtbar oder nicht bestimmt aktion.js in jedem Bild selbst)
/* Solange die Karte offen ist, rückt das Bild nach oben, damit die Karte sie nicht verdeckt. Läuft sie los oder geht aus dem Zimmer, geht die Karte zu */
function schrankSchritt(dt){ const v=schrankWahl.vor; if(schrankWahl.offen&&v&&(gang||wechsel||nah||pinsel.an||Math.hypot(ich.x-v.x,ich.z-v.z)>0.12)) schrankWahl.zu(); 
  if(schrankWahl.offen) for(const q of rudel) if(q.welpe){ const c=Math.sin(ich.w), s=Math.cos(ich.w), a=q.HUND.x-ich.x, b=q.HUND.z-ich.z, vorn=a*c+b*s, weg=q.HUND.ort===ort&&vorn>0.1&&Math.abs(a*s-b*c)<0.75; if(weg!==!!q.weg)blende(q,weg); }      // ein Hund, der davorsteht, ist solange nicht zu sehen
  const soll=schrankWahl.offen&&(innerHeight>600||innerHeight>innerWidth)?schrankWahl.hoch/2:0; if(!soll&&!schub) return; schub+=(soll-schub)*Math.min(1,dt*7); if(Math.abs(soll-schub)<0.5) schub=soll; if(schub) kamera.setViewOffset(innerWidth,innerHeight,0,schub,innerWidth,innerHeight); else kamera.clearViewOffset(); }
function getippt(x,y,menueWar,napfWar,radioWar){ const q=treffer(x,y); if(!q) return ablegen(); if(!q.art) return;
  if(q.art==='kiste'){ los(); spielzeug.tippKiste(); }
  else if(q.art==='haustuer'){ funke(x,y); zurTuer(); }
  else if(q.art==='spielzeug') spielzeug.tippSpielzeug(q.id);
  else if(q.art==='fleck'){ funke(x,y); putzen(); }
  else if(q.art==='hund'){ const h=q.hund; if(!schlaeft(h.tier) && lage?.kuschel?.length && h.kuschelBei() && h.hunde.name!=='kuscheln' && h.HUND.platz?.id!==lage.id){ funke(x,y); nimmDran(h,true); return h.hunde.mach('kuscheln', h.kuschelBei); }      // sie sitzt auf dem Sofa: er kommt dazu
    if(!menueWar||h!==gemeint){ gemeint=h; nimmDran(h,true); menue.hidden=false; for(const b of menue.children) b.hidden = b.dataset.tun==='ansehen' ? nah&&h===dran : (b.dataset.tun==='wecken')!==schlaeft(h.tier);      // schläft er tief, gibt es nur Wecken und Ansehen
      taschenKnopf();
      menue.querySelector('[data-tun=streicheln]').classList.toggle('bald',hatGenug(h.tier));      // blass: gerade hat er genug
      menue.querySelector('[data-tun=trainieren]').classList.toggle('bald',!!ohneTraining(h));
      menueSeit=performance.now(); menueSetzen(); } }
  else if(q.sitz){ if(lage?.id===q.id){ if(lage.kuschel?.length){ const h=[dran,...rudel].find(h=>!['kuscheln','streicheln'].includes(h.hunde.name)&&h.kuschelBei()&&(rudel.length<2||!schlaeft(h.tier))); if(h){ funke(x,y); h.hunde.mach('kuscheln', h.kuschelBei); } } return; } if(!q.pose) return meldung('Da komme ich gerade nicht hin 🐾'); funke(x,y); setzHin(q); }
  else if(q.art==='radio'){ if(!radioWar){ musikAus(q.s); radioWahl.oeffne(); radioSetzen(); } }
  else if(q.art==='umkleide'){ if(schrankWahl.offen) return; const l=q.s.lage, p=moebel.bei(hier,q.s,0.78); if(!p) return meldung('Da komme ich gerade nicht hin 🐾'); funke(x,y); geheZu(p, l.w, ()=>{ los(); schrankWahl.vor={sicht:{...sicht}, x:ich.x, z:ich.z}; schrankWahl.oeffne(); document.body.classList.add('umkleidet'); schwenk({w:l.w, h:0.05, d:SCHRANKWEIT}, false); }); }      // sie dreht sich zu dir um, damit man sie von vorn sieht
  else if(q.art==='pokale'){ innen.copy(strahl.ray).applyMatrix4(drehung.copy(REGAL.g.matrixWorld).invert()); const id=REGAL.g.userData.pokale.bei(innen); if(id) zeigPokal(id); else if(!REGAL.g.userData.pokale.da.length) meldung('Noch keine Pokale'); }
  else if(q.art==='wanne'){ const w=wanne(); if(w.z.laeuft<0||rudel.some(q=>q.bade?.phase)) return; if(!w.z.benutzt){ if(napfWar) return; return wer(WANNE,()=>{ if(auswahl(stand.haus,'shampoo')){ napfWahl.oeffne('pflege','shampoo'); return napfSetzen(); } if(rudel.length<2) funke(x,y); baden(); }); }      // frisches Wasser oder keins: baden. Hat sie gutes Shampoo, sucht sie erst eins aus
    const lass=()=>{ funke(x,y); w.ab(); }, p=lage?null:moebel.bei(hier,WANNE,0.85); if(p) geheZu(p, p.w, lass); else lass(); }      // gebraucht: sie lässt es selbst ab
  else if(q.art==='buerste'){ if(napfWar||rudel.some(q=>q.buerste?.phase)) return; wer(SCHRANK,()=>{ if(auswahl(stand.haus,'buerste')){ napfWahl.oeffne('pflege','buerste'); return napfSetzen(); } if(rudel.length<2) funke(x,y); buersten(); }); }
  else if(q.art==='katalog'){ const z=()=>{ funke(x,y); laden.oeffne(); }; KATALOG.g.getWorldPosition(V); const p=lage||Math.hypot(V.x-ich.x,V.z-ich.z)<1.4 ? null : moebel.bei(hier,KATALOG,0.75); if(p) geheZu(p, p.w, z); else z(); }
  else if(q.art==='fressen'){ if(napfWar||schonDran('fressen')) return; const h=durstig('fressen')[0], z=h.tier.zustand; if(stand.haus.napf.menge>0.9&&z.hunger>=0.25&&z.magen<1&&!schlaeft(h.tier)&&h.hunde?.napfVoll('fressen')) return funke(x,y); napfWahl.oeffne('futter'); napfSetzen(); }      // voll und er hat Hunger: er kommt gleich (Nisi, 30.12.), sonst sucht sie Futter aus
  else if(q.art==='glas'){ if(napfWar) return; const n=Object.values(stand.haus.inventar.leckerli).some(z=>z>0); if(!n){ funke(x,y); return laden.oeffne('leckerli'); } if(imGlas(stand.haus)+dabei(stand.haus)<=TASCHE){ funke(x,y); return einstecken(); } napfWahl.oeffne('leckerli'); napfSetzen(); }      // Glas leer: gleich in den Katalog · passt alles in die Tasche: ohne Menü einstecken
  else if(q.art==='matte'){ if(!napfWar) matteTipp(x,y); }
  else if(q.art==='roehre') roehreTipp(x,y,q);
  else if(q.art==='trinken'){ if(schonDran('trinken')) return; if(stand.haus.napf.wasser<=0.95){ funke(x,y); return fuelle('trinken'); }      // voll: nichts zu füllen, er kommt gleich zum Trinken (Nisi, 30.12.)
    const h=durstig('trinken')[0]; if(h.hunde?.napfVoll('trinken')) return funke(x,y); meldung(schlaeft(h.tier)?heisst(h)+' schläft und trinkt später':rudel.length>1?'Gerade hat keiner Durst':heisst(h)+' hat gerade keinen Durst'); }
  else { const h=werGeht(q); if(!h.hunde) return; if(schlaeft(h.tier)) meldung(heisst(h)+' schläft tief'); else if(!h.hunde.da) meldung(deiner(h)+' ist gerade '+WO[h.HUND.ort]+' 🐾'); else { funke(x,y); h.hunde.druck(q.art,q.id); } } }
/* Wen schickt sie ins Körbchen? Liegt schon einer darin (oder will hinein), ist der gemeint, sonst der, um den es gerade geht, sonst der nächste, der hier und wach ist */
function werGeht(q){ const da=h=>h.hunde?.da&&!schlaeft(h.tier); return rudel.find(h=>h.HUND.ort===ort&&(h.HUND.platz?.id===q.id||h.HUND.will===q.id)) ?? (da(dran)?dran:rudel.filter(da).sort((a,b)=>Math.hypot(a.HUND.x-ich.x,a.HUND.z-ich.z)-Math.hypot(b.HUND.x-ich.x,b.HUND.z-ich.z))[0]) ?? dran; }
/* Frisch hingelegtes Spielzeug ist für alle spannend. Wirft sie, holt es der nächste, der kann und will, sonst rennen alle auf einmal los */
spielzeug.beimLeg=()=>{ for(const q of rudel) q.hunde?.beimLeg(); };
spielzeug.beimPusten=o=>{ if(gassi?.laeuft) return; for(const q of rudel) q.hunde?.beimPusten(o); };
spielzeug.beimFang=(s,H)=>{ if(s.id!=='prisma') return 0; const n=prismaFang(stand.haus), g=spielzeug.funkeln, o=s.obj.getWorldPosition(new THREE.Vector3()); g.neu(gassi?.stand==='wiese'?gassi.landschaft.szene:hier.haus,o.x,o.y,o.z,n?26:8,0.16); if(n){ if(!gassi?.laeuft){ pfoten.male(); meldung('Eine Münze ist herausgeglitzert'); } merke(); } return n; };
spielzeug.beimWurf=s=>{ const l=rudel.filter(q=>q.hunde?.kannHolen(s)).sort((a,b)=>Math.hypot(a.HUND.x-ich.x,a.HUND.z-ich.z)-Math.hypot(b.HUND.x-ich.x,b.HUND.z-ich.z)), holt=l[0]??dran; for(const q of rudel) if(q!==holt) q.hunde?.beimLeg(); holt.hunde?.beimWurf(s); };
/* ---------- Haustür: davor gibt es die Wettkämpfe (wettkampf.js). Solange der läuft, steht zu Hause alles still ---------- */
let tuerWar=false;      // sie ist schon dagegen gelaufen: erst wieder, wenn sie einen Schritt zurück ist
const anDerTuer = () => { const t=hier.haustuer; return !!t && Math.hypot(t.x-ich.x,t.z-ich.z)<0.95; };
function zurTuer(){ const t=hier.haustuer, auf=()=>{ tuerWar=true; tuerMenue.oeffne(); wett.musik.lade(); }; if(anDerTuer()&&!lage) return auf(); const p=hier.punkt(t.x-t.n[0]*0.45,t.z-t.n[1]*0.45,0.5); if(!p) return meldung('Da komme ich gerade nicht hin'); geheZu(p, Math.atan2(t.n[0],t.n[1]), auf); }
const eintrag = tier => rudel.find(q=>q.tier===tier), tiere = rudel.map(q=>q.tier);
const plan = gassiKarte({haus:stand.haus, tiere, heisst:t=>heisst(eintrag(t)), los:(t,P)=>{ if(wechsel) return; los(); nahAn(false); nimmDran(eintrag(t)); if(gassi?.los(P)) laute.wecke(); }});
const tuerMenue = wettMenue({haus:stand.haus, gassi:plan, tiere, aktiv:()=>meinHund, heisst:t=>heisst(eintrag(t)), auf:()=>{ los(); menuesZu(); }, los:(k,t)=>{ if(wechsel||!wett) return; los(); nahAn(false); nimmDran(eintrag(t)); wett.los(k); }});
/* sie gehen los: alles, was er gerade tut, hört auf. Was er im Maul hat, bleibt liegen */
function wettHin(){ for(const q of rudel) q.stimme.still(); menuesZu(); schenk.ab(); gebe.ab(); wisch.ab(); streu.ab(); bade.weg(); buerste.weg(); gang=null; warte=true; hunde.pause(); if(hier.haustuer&&!lage) ich.w=Math.atan2(-hier.haustuer.n[0],-hier.haustuer.n[1]); }
/* steht da schon ein anderer Hund? ohne: der zählt nicht mit */
const keinHund = (x,z,ohne=dran,o=ort,weit=0.75) => rudel.every(q=>q===ohne||q.HUND.ort!==o||q.HUND.platz||Math.hypot(q.HUND.x-x,q.HUND.z-z)>weit);
/* zum Spaziergang: dasselbe, und was sie in der Hand hat, legt sie hin. Danach stehen beide wieder an der Haustür */
function gassiHin(){ if(spielzeug.hand) spielzeug.leg(); wettHin(); for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo==='raum'&&!s.liegt){ s.y=s.r+0.024; s.liegt=true; s.vx=s.vy=s.vz=0; s.obj.position.y=s.y; } } lage=letzte=null; weit=hin=0; stuhlWeg(); }
function gassiHeim(sek){ szene.add(figur.objekt); const t=zimmerAlle.wohnen.haustuer; if(t){ if(ort!=='wohnen') betrete('wohnen'); const p=hier.punkt(t.x-t.n[0]*0.7,t.z-t.n[1]*0.7,1.2); if(p) Object.assign(ich,{x:p.x,z:p.z,w:Math.atan2(-t.n[0],-t.n[1])}); tuerWar=true; } wettHeim(sek); }
/* und kommen zusammen heim: er steht neben ihr, nicht da, wo er vorher war */
function wettHeim(sek){ los(); HUND.ort=ort; hier.haus.add(welpe.objekt); const p=hier.punkt(ich.x+Math.sin(ich.w)*0.8,ich.z+Math.cos(ich.w)*0.8,1.5,(x,z)=>Math.hypot(x-ich.x,z-ich.z)>0.6&&!zu(ort,x,z,HUNDBREIT)&&keinHund(x,z))??hier.punkt(ich.x,ich.z,3)??ich; Object.assign(HUND,{x:p.x,z:p.z,w:ich.w}); hunde.pause(); for(const q of rudel) zehrt(q.tier,sek); vorher=performance.now(); ziel.set(ich.x,0.8,ich.z); merke(); }
/* ---------- Näpfe: sie geht hin, füllt ihn (napf.js) und macht Platz. Ist er hungrig oder durstig, kommt er sofort, auch aus anderen Zimmern (napfVoll in aktion.js) ---------- */
let zuschau=null, zuschauT=0;      // solange sie danebensteht und er frisst, rückt der Napf mit ins Bild
const KATALOG = moebel.alle.katalog, NAEPFE = moebel.alle.naepfe, GLAS = moebel.alle.futterschrank, SCHRANK = moebel.alle.pflegeschrank, schenk = schenker(), gebe = leckerliGeber(), wisch = wischer(), streu = streuer(); for(const q of rudel) q.zzz=zzz(szene);
const flecken = fleckenIm({haus:stand.haus, raeume:()=>zimmerAlle}), traumVon = tier => ({get an(){ return schlaeft(tier); }, ein(){ schlafEin(tier); merke(); }, schritt:()=>schlummert(tier), aus(geweckt){ wachAuf(tier,geweckt); merke(); }, get wach(){ return Date.now()<tier.schlaf.wach; }, get rest(){ return schlafRest(tier); }});
const napfeVon = tier => ({fressen:freut=>frisst(stand.haus,tier,freut), trinken:()=>trinkt(stand.haus,tier), get voll(){ return voll(stand.haus); }, get wasser(){ return stand.haus.napf.wasser; }, get fit(){ return letztesMahl(tier).fit; }});      // die Näpfe gehören allen, satt wird, wer daraus frisst
const durstig = art => [...rudel].sort((a,b)=>{ const z=q=>q.tier.zustand[art==='fressen'?'hunger':'durst']-(schlaeft(q.tier)||q.tier.zustand.magen>=1?9:0); return z(b)-z(a); });      // wer es am nötigsten hat, zuerst
const laden = katalog({haus:stand.haus, bildVon:(fach,id,mach)=>['spielzeug','deko'].includes(fach)?warenBild(id,mach):null, zuDa:tuchWeg, eigen:(fach,id)=>fach==='deko'?dekoStand(id):null, taten:(fach,id)=>fach==='deko'?dekoTaten(id):null, stelle:(id,wie)=>{ const wo=stelleHin(id,wie); merke(); return wo; }, gekauft:(fach,id,wie)=>{ pfoten.male(); const wo=fach==='spielzeug'?neuDa(id):fach==='deko'?stelleHin(id,wie,stand.haus.deko.at(-1)):''; merke(); return wo; }, auf:()=>{ los(); menuesZu(); }});
const napfWahl = napfMenue({haus:stand.haus, waehle:(fach,id)=>napfWahl.art==='matte'?verstecke(id):napfWahl.art==='kong'?kongFuellen(id):fach==='futter'?fuelle('fressen',id):fach==='leckerli'?einstecken(id):PFLEGE[id].art==='shampoo'?baden(id):buersten(id), nachkaufen:(fach,art)=>laden.oeffne(fach,art==='buerste'?'weich':undefined)});
function napfSetzen(){ if(!napfWahl.offen) return; const was=napfWahl.art??napfWahl.fach; if(was==='kong'){ if(spielzeug.hand?.id!=='kong') return napfWahl.zu(); V.set(ich.x,1.62,ich.z).project(kamera); } else { const S={futter:NAEPFE,leckerli:GLAS,shampoo:WANNE,buerste:SCHRANK,matte:MATTE}[was]; if(moebel.ortVon(S)!==ort) return napfWahl.zu(); S.g.localToWorld(V.set(...{futter:[-0.26,0.42,0],leckerli:[0.22,1.22,0],shampoo:[0,0.95,0],buerste:[0.30,1.05,0],matte:[0,0.35,0]}[was])).project(kamera); } const b=napfWahl.breit/2+12; napfWahl.ort=[THREE.MathUtils.clamp((V.x+1)/2*innerWidth,b,innerWidth-b), THREE.MathUtils.clamp((1-V.y)/2*innerHeight,120,innerHeight-120)]; }
/* steht schon einer am Napf und frisst oder trinkt, lässt sie ihn */
function schonDran(art){ const tut=art==='fressen'?'frisst':'trinkt', h=rudel.find(h=>h.hunde?.name===art&&h.hunde.text===tut); if(h) meldung(heisst(h)+' '+tut+' gerade'); return !!h; }
function fuelle(art,id){ const n=stand.haus.napf, P=napfPlaetze(hier,NAEPFE.lage,art,sicht.w), wer=durstig(art)[0], kommt=()=>{ const {hunde,tier}=wer, da=hunde?.napfVoll(art); if(art==='fressen'&&!da) meldung(rudel.length>1&&!schlaeft(tier)&&tier.zustand.magen<1?'Gerade hat keiner Hunger, gefressen wird später':heisst(wer)+(schlaeft(tier)?' schläft und frisst später':tier.zustand.magen>=1?' ist schlecht und frisst später':' ist noch satt und frisst später')); };
  if(art==='fressen'&&n.futter===id&&n.menge>0.9){ if(wer.tier.zustand.hunger<0.25) return meldung('Der Napf ist noch voll'); return kommt(); }      // davon liegt schon genug da: nur rufen
  if(!P.steh) return meldung('Da komme ich gerade nicht hin');
  geheZu(P.steh, P.steh.w, ()=>schenk.los(art==='fressen'?id:'wasser', hier.haus, P.napf, {hand:spielzeug.hand?'L':'R',
    voll(){ if(art==='trinken') n.wasser=1; else { if(!nimm(stand.haus,'futter',id)) return false; if(n.menge>0.98) gibZurueck(stand.haus,'futter',n.futter); n.futter=id; n.menge=1; } merke(); return true; },      // lag noch eine ganze Portion darin, kommt sie zurück in den Vorrat
    dann(gestoert){ if(P.weg&&!gestoert){ geheZu(P.weg, P.weg.w, ()=>{}); gang.napf=true; zuschau={...P.napf, t:0}; } kommt(); }})); }
/* ---------- Leckerli, Wegwischen, Wecken (leckerli.js, stand.js) ---------- */
/* Leckerli: am Glas steckt sie alles ein, was in die Tasche passt (Nisi, 29.12.), auch gemischt. Nur wenn es mehr sind, sucht man aus, was zuerst hineinsoll. Geben geht überall: Hund antippen, Leckerli antippen */
const meineSorten = () => Object.keys(LECKERLI).filter(id=>dabei(stand.haus,id)>0);
function taschenKnopf(){ const b=menue.querySelector('[data-tun=leckerli]'), S=meineSorten(); for(const q of menue.querySelectorAll('[data-sorte]')) q.remove(); b.hidden=!S.length||schlaeft((gemeint??dran).tier); if(S.length) b.innerHTML=symbol(S.length>1?'leckerli':S[0])+`<b>${dabei(stand.haus)}</b>`; b.classList.toggle('bald',(gemeint??dran).tier.zustand.magen>=1); }
/* mehrere Sorten dabei: das Menü zeigt stattdessen die Sorten */
function sorten(){ const S=meineSorten(); if(S.length<2||meinHund.zustand.magen>=1) return leckerli(S[0]); for(const b of menue.children) b.hidden=true; menue.insertAdjacentHTML('beforeend', S.map(id=>`<button type="button" data-sorte="${id}" aria-label="${LECKERLI[id].name}">${symbol(id)}<b>${dabei(stand.haus,id)}</b></button>`).join('')); menue.hidden=false; menueSeit=performance.now(); menueSetzen(); }
function einstecken(id){ if(gebe.an) return; if(dabei(stand.haus)>=TASCHE && (!id||dabei(stand.haus,id)>=TASCHE)) return meldung('Mehr als '+TASCHE+' passen nicht in die Tasche');
  const glas=GLAS.g.localToWorld(new THREE.Vector3(0.22,1.03,0.06)), P=davorIm(hier,GLAS.lage,glas,[[0.22,0.55],[0.05,0.55],[0.40,0.55],[0.22,0.68]],0.10); if(!P) return meldung('Da komme ich gerade nicht hin');
  geheZu(P, P.w, ()=>{ const vor={...stand.haus.tasche}, n=packe(stand.haus,id), neu=Object.keys(LECKERLI).flatMap(k=>Array(Math.max(0,dabei(stand.haus,k)-(vor[k]||0))).fill(k)); if(!neu.length) return; merke();      // sie sind sofort drin, der Rest ist nur noch die Bewegung: läuft sie gleich weiter, geht nichts verloren
    meldung(`${n} Leckerli dabei`); gebe.wem=null; const bunt=[...new Set(neu)]; gebe.los(neu[0], hier.haus, glas, {seite:spielzeug.hand?'L':'R', steckt:[...bunt,...neu].slice(0,Math.min(4,neu.length))}); }); }
function leckerli(id=meineSorten()[0]){ const t=stand.haus.tasche; if(!t[id]||gebe.an) return; if(schlaeft(meinHund)) return meldung(heisst()+' schläft gerade'); if(meinHund.zustand.magen>=1) return meldung(heisst()+' ist schlecht, jetzt lieber nicht');
  nahAn(false); const P=lage?.steh??ich, {hunde,tier}=dran, wem=dran;      // sitzt oder liegt sie, steht sie erst auf
  geheZu({x:P.x,z:P.z}, HUND.ort===ort?Math.atan2(HUND.x-P.x,HUND.z-P.z):ich.w, ()=>{ if(!t[id]) return; if(!--t[id]) delete t[id]; gebe.wem=wem; gebe.los(id, hier.haus, null, {seite:spielzeug.hand?'L':'R', gegessen(){ nascht(tier,id,hunde.freut); merke(); if(!dabei(stand.haus)) meldung('Das war das letzte'); }, dann(ja){ if(!ja) t[id]=(t[id]||0)+1; }}); hunde.mach('nascht',gebe); }); }
function putzen(){ const f=stand.haus.fleck; if(!f||wisch.an) return; let best=null, bw=1e9; for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, x=f.x+Math.sin(a)*WISCHT.weit, z=f.z+Math.cos(a)*WISCHT.weit, p=hier.punkt(x,z,0.04), d=p&&Math.hypot(p.x-ich.x,p.z-ich.z); if(p&&d<bw){ bw=d; best=p; } } if(!best) return meldung('Da komme ich gerade nicht hin');
  geheZu(best, Math.atan2(f.x-best.x,f.z-best.z)+WISCHT.dreh, ()=>{ if(stand.haus.fleck!==f) return; if(spielzeug.hand) spielzeug.leg(); const o=new THREE.Vector3(f.x,hier.hoeheBei(f.x,f.z),f.z); wisch.los(hier.haus, o, ()=>{ flecken.weg(); for(const q of rudel) if(rudel.length<2||q.tier.zustand.magen>=1) beruhigt(q.tier); merke(); if(streichel) for(let i=0;i<7;i++) streichel.herzen.neu(o,false,0.16); }); }); }
function wecken(){ if(HUND.ort!==ort) return meldung(deiner()+' ist gerade '+WO[HUND.ort]); const h=dran, p=HUND.platz?.vor??HUND, tu=()=>{ if(!schlaeft(h.tier)) return; h.hunde.weck(); meldung(heisst(h)+' wollte noch schlafen'); }; if(Math.hypot(HUND.x-ich.x,HUND.z-ich.z)<1.1||lage) return tu(); const q=hier.punkt(p.x,p.z,0.8); if(q) geheZu(q, Math.atan2(HUND.x-q.x,HUND.z-q.z), tu); else tu(); }
/* ---------- Aus dem Katalog (Nisi, 30.12.): Spielzeug liegt gleich in der Kiste. Schnüffelmatte und Stoffröhre legt sie dahin, wo im Wohnzimmer am besten Platz ist, sonst kommen sie ins Lager. Umstellen geht mit dem Pinsel ---------- */
const MATTE = moebel.alle.schnueffelmatte, RSTUECK = moebel.alle.roehre;
/* Foto fürs Menü. mach: jetzt eins machen, sonst '' = kommt noch */
const warenBilder = {}; function warenBild(id,mach){ if(warenBilder[id]||!mach) return warenBilder[id]??''; const s=moebel.alle[id]; if(FORM[id]) return warenBilder[id]=spielzeug.bildVon(id);
  if(DEKO[id]?.look){ const g=new THREE.Group(); baueIn(g,(t,G)=>{ if(!anders(DEKO[id].look,t,G,id)){ const war=GILT[DEKO[id].look]; delete GILT[DEKO[id].look]; moebel.alle[DEKO[id].look].d.bau(t,G); GILT[DEKO[id].look]=war; if(id==='kiste_einfach') kistendeckel((g,f,o)=>t(g,f,{...o,p:[o.p[0],o.p[1]+0.475,o.p[2]-0.285]})); } }); fertig(); const b=warenBilder[id]=foto(rd,g,0.75,[0,0.5,0],400,1.5); g.traverse(m=>m.geometry?.dispose()); return b; }
  const D=DEKO[id], art=s.d.art, b=warenBilder[id]=foto(rd, moebel.hol(s,s.d.ganzeWand?3.2:undefined), !D?0.75:art==='wand'?0.10:art==='teppich'?1.1:0.42, !D?(id==='roehre'?[0,-0.65,0]:[0.45,0.3,0]):art==='wand'?[0,0.30,0]:[0,0.45,0], D?400:224, D?1.5:1); if(s.fehlt||!s.lage||s.lage.lager) moebel.vergiss(s); return b; }
/* ein gekauftes Möbel hinstellen: Es soll niemandem auf den Füßen stehen. Matte: freie Stelle am Boden, Röhre: beide Enden müssen offen sein */
function hinstellen(s){ const ziele=['wohnen',ort].filter((o,i,l)=>l.indexOf(o)===i&&zimmerAlle[o]);
  for(const o of ziele){ const z=zimmerAlle[o], weg=(x,zz,d)=>(o!==ort||Math.hypot(ich.x-x,ich.z-zz)>d)&&rudel.every(q=>q.HUND.ort!==o||Math.hypot(q.HUND.x-x,q.HUND.z-zz)>d); let best=null, bw=-1e9;
    for(let i=0;i<=16;i++) for(let j=0;j<=16;j++) for(const w of s.d.teppich?[0]:[0,Math.PI/2,Math.PI/4,-Math.PI/4]){ const l=moebel.klemme(s,{ort:o,x:(i/8-1)*(z.B-0.5),z:(j/8-1)*(z.T-0.5),w}); if(!weg(l.x,l.z,s.d.teppich?0.75:1.25)) continue;
      if(s.d.teppich){ if([[0,0],[0.45,0],[-0.45,0],[0,0.45],[0,-0.45],[0.32,0.32],[-0.32,-0.32],[0.32,-0.32],[-0.32,0.32]].some(([a,b])=>zu(o,l.x+a,l.z+b,0.24))||z.plaetze.some(p=>Math.hypot(p.vor.x-l.x,p.vor.z-l.z)<0.6)) continue; }
      else { if([1,-1].some(e=>[ROEHRE_AB,ROEHRE_AB+0.55].some(d=>zu(o,l.x+Math.cos(w)*e*d,l.z-Math.sin(w)*e*d,0.24)))||moebel.passt(s,l,true)||(!MATTE.fehlt&&MATTE.lage.ort===o&&moebel.formen(s,l).some(f=>moebel.abstand(f,MATTE.lage.x,MATTE.lage.z)<0.75))) continue; }
      let luft=9; for(const h of z.hindernisse) luft=Math.min(luft,moebel.abstand(h,l.x,l.z)); for(const t of z.tueren) luft=Math.min(luft,Math.hypot(t.x-l.x,t.z-l.z)-0.6); const wert=Math.min(luft,1.1)-0.10*Math.hypot(l.x,l.z)-(s.d.teppich?0:(z.hoeheBei(l.x,l.z)?0.4:0)+(w%(Math.PI/2)?0.25:0)); if(wert>bw&&(s.d.teppich||!moebel.passt(s,l))){ bw=wert; best=l; } }
    if(best){ s.lage=best; moebel.setze(s); moebel.ordne(z); neuesLicht(z); moebel.merke(); return o; } } return null; }
/* nach dem Umstellen: Wer oder was jetzt im Möbel steckt, steht oder liegt daneben */
function platzMachen(){ const f=stand.haus.fleck; if(f&&zimmerAlle[f.ort]&&zu(f.ort,f.x,f.z,0.1)) stand.haus.fleck={...f,...zimmerAlle[f.ort].punkt(f.x,f.z,9)??{}};
  for(const [o,r] of [[ich,ort],...rudel.map(q=>[q.HUND,q.HUND.ort])]) if(!o.platz&&zimmerAlle[r]&&zu(r,o.x,o.z,RI)) Object.assign(o, zimmerAlle[r].punkt(o.x,o.z,9)??{}); for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo==='raum') s.liegt=false; } }
/* ---------- Deko hinstellen (Nisi, 30.12.) ---------- */
/* Steht s bei l, und saß oder lag dort oder auf `alt` jemand, steht er auf */
function machtPlatz(z,s,l,alt){ if(alt&&(lage?.id===alt.id||gang?.id===alt.id)){ nahAn(false); gang=lage=letzte=null; weit=hin=0; } if(s.d.art!=='boden') return; for(const q of rudel){ const H=q.HUND; if(H.ort===z.name&&(alt&&(H.platz?.id===alt.id||H.will===alt.id||H.spot?.startsWith(alt.id))||!H.platz&&zuIm({...z,hindernisse:moebel.formen(s,l)},H.x,H.z,RI))) q.hunde?.pause(); } }
const NAH_ORTE = () => ['wohnen',ort].filter((o,i,l)=>l.indexOf(o)===i&&zimmerAlle[o]);
/* Es kommt dahin, wo das alte steht (statt: Sofa gegen Sofa, Tisch gegen Tisch), das alte ins Lager. Was auf dem alten stand, steht danach auf dem neuen. Passt es dort nicht, bleibt alles, wie es ist */
function tausche(s){ const art=s.d.statt; if(!art) return null; const stehen=moebel.liste.filter(q=>q!==s&&q.d.statt===art&&!q.lage.lager&&zimmerAlle[q.lage.ort]), alt=stehen.find(q=>q.lage.ort==='wohnen')??stehen[0], war=alt?.lage, z=zimmerAlle[war?.ort??'wohnen']; if(!z) return null;
  if(alt){ alt.lage={lager:true}; if(moebel.eckig(s)&&moebel.eckig(alt)) moebel.spiegle(s,!!alt.spiegel); }      // die lange Seite bleibt, wo sie war
  const drauf=alt?moebel.inhalt(alt):[], ziel={...war??moebel.liste.find(q=>q.d.statt===art&&!q.d.ware).d.start}; let l=moebel.naechste(s,ziel,0.2);
  if(!l&&art==='sofa'){ const T=moebel.liste.find(q=>q.d.statt==='tisch'&&q.lage.ort===z.name), t0=T?.lage; if(T){ for(let d=0.1;d<=1.41&&!l;d+=0.1){ T.lage=moebel.klemme(T,{...t0,x:t0.x+Math.sin(ziel.w)*d,z:t0.z+Math.cos(ziel.w)*d}); if(!moebel.passt(T,T.lage)) l=moebel.naechste(s,ziel,0.2); } if(l) moebel.setze(T); else T.lage=t0; } }      // Ecksofas ragen nach vorn: lieber rückt der Couchtisch als das Sofa
  l??=moebel.naechste(s,ziel,1.2); if(!l){ if(alt) alt.lage=war; return null; }
  machtPlatz(z,s,l,alt); s.lage=l; if(alt) moebel.setze(alt); moebel.setze(s);
  for(const q of drauf){ const a=s.d.ablage&&moebel.naechste(q,{...q.lage,auf:s.id},0.5); q.lage=a||{lager:true}; if(!a){ const p=platzOben(q,z); if(p) q.lage=p; } moebel.setze(q); }
  moebel.ordne(z);
  /* kommt sie nicht mehr zum Sitzen hin, rückt der Couchtisch davor ein Stück weg, höchstens einen Meter */
  const sitz=moebel.liste.find(q=>q.d.tipp?.[0].sitze&&q.lage.ort===z.name&&['sofa','sessel'].includes(q.d.statt)&&(art==='tisch'||q===s)&&!z.tipp.find(t=>t.id===q.id)?.pose), geht=()=>!!z.tipp.find(t=>t.id===sitz.id)?.pose, T=moebel.liste.find(q=>q.d.statt==='tisch'&&q.lage.ort===z.name); if(sitz&&T){ const t0=T.lage, w=sitz.lage.w; for(let d=0.1;d<=1.01&&!geht();d+=0.1){ const t=moebel.klemme(T,{...t0,x:t0.x+Math.sin(w)*d,z:t0.z+Math.cos(w)*d}); if(moebel.passt(T,t)) continue; T.lage=t; moebel.ordne(z); } if(!geht()) T.lage=t0; moebel.setze(T); moebel.ordne(z); }
  neuesLicht(z); moebel.merke(); platzMachen(); return {o:z.name, alt}; }
/* freie Stelle auf einem Möbel oder Wandbord im Zimmer: da, wo am meisten Luft ist */
function platzOben(s,z){ let best=null, bw=-1; for(const h of moebel.liste){ if(!h.d.ablage||h===s||moebel.ortVon(h)!==z.name) continue; const [ax,az,w,d,y]=h.d.ablage[0], k=s.d.koerper[0], b=k.length===3?2*k[2]:k[2], t=k.length===3?2*k[2]:k[3]; if(b>w+0.06||t>d+0.10) continue; const da=moebel.inhalt(h).filter(q=>q!==s);
    for(let i=0;i<=8;i++) for(let j=0;j<=2;j++){ const l=moebel.klemme(s,{auf:h.id,x:ax+(i/8-0.5)*w,y,z:az+(j/2-0.5)*d,w:0}); if(moebel.passt(s,l)) continue; const luft=Math.min(0.5,...da.map(q=>Math.hypot(q.lage.x-l.x,q.lage.z-l.z))), wert=luft+(h.d.statt==='tisch'?0:0.12)-da.length*0.03; if(wert>bw){ bw=wert; best=l; } } } return best; }
/* alles andere: Kleines auf ein Möbel, Wandstücke an die Wand, Großes mit dem Rücken an die Wand und nicht vor ein Fenster */
function freierPlatz(s,orte=NAH_ORTE(),nurSuchen){ const d=s.d; for(const o of orte){ const z=zimmerAlle[o]; let l=null;
    if(d.art==='klein') l=platzOben(s,z);
    else if(d.teppich){ let bw=-1e9; const da=moebel.liste.filter(q=>q!==s&&q.d.teppich&&q.lage.ort===o); for(let i=0;i<=12;i++) for(let j=0;j<=12;j++) for(const w of [0,Math.PI/2]){ const p=moebel.klemme(s,{ort:o,x:(i/6-1)*z.B,z:(j/6-1)*z.T,w}), wert=Math.min(3,...da.map(q=>Math.hypot(q.lage.x-p.x,q.lage.z-p.z)))-0.12*Math.hypot(p.x,p.z)-(w!==0?0.05:0); if(wert>bw){ bw=wert; l=p; } } }      // da, wo noch keiner liegt
    else if(d.ganzeWand){ const w=['hinten','links','rechts','vorne'].find(w=>!moebel.liste.some(q=>q.d.ganzeWand&&q.lage.ort===o&&q.lage.wand===w&&Math.abs(q.lage.y-d.hoehe)<0.4)); if(w) l={ort:o,wand:w,u:0,y:d.hoehe}; }
    else if(d.art==='wand'){ let bw=-1; for(const w of ['hinten','links','rechts','vorne']){ const L=(z.seiten[w].n[0]?z.T:z.B)-0.3, da=moebel.liste.filter(q=>q.lage.ort===o&&q.lage.wand===w&&!q.d.ganzeWand); for(let u=-L;u<=L;u+=0.15) for(const dy of [0,0.25,-0.25]){ const p=moebel.klemme(s,{ort:o,wand:w,u,y:d.hoehe+dy}); if(moebel.passt(s,p)) continue; const wert=Math.min(1,...da.map(q=>Math.abs(q.lage.u-p.u)))-Math.abs(dy)-(w==='vorne'?0.3:0); if(wert>bw){ bw=wert; l=p; } } } }
    else { const T=[]; for(const [w,dreh] of [['hinten',0],['rechts',-Math.PI/2],['links',Math.PI/2],['vorne',Math.PI]]){ const n=z.seiten[w].n, L=n[0]?z.T:z.B; for(let u=-L+0.3;u<=L-0.3;u+=0.15){ const p=moebel.klemme(s,{ort:o,x:n[0]?-n[0]*z.B:u,z:n[0]?u:-n[2]*z.T,w:dreh}), F=moebel.formen(s,p), nah=(x,zz,r)=>F.some(f=>moebel.abstand(f,x,zz)<r); if(moebel.passt(s,p,true)||nah(ich.x,ich.z,o===ort?0.45:-9)||z.plaetze.some(q=>nah(q.vor.x,q.vor.z,0.30))||z.tipp.some(q=>q.steh&&nah(q.steh.x,q.steh.z,0.28))) continue;
          const fenster=(d.hoch??0)>1&&z.fensterOrte.some(f=>f.seite===w&&F.some(q=>f.b+0.35>Math.abs((n[0]?(w==='links'?-1:1)*q.z:(w==='vorne'?-1:1)*q.x)-f.u))), luft=Math.min(0.5,...z.hindernisse.map(h=>moebel.abstand(h,p.x,p.z)-(d.koerper[0][2]/2)),...z.tueren.map(t=>Math.hypot(t.x-p.x,t.z-p.z)-0.9)); T.push([luft-(fenster?(d.hoch>1.9?9:1):0),p]); } }
      T.sort((a,b)=>b[0]-a[0]); for(const [wert,p] of T.slice(0,14)) if(wert>-5&&!moebel.passt(s,p)){ l=p; break; }
      /* an der Wand ist nichts mehr frei: Sofa, Sessel, Tisch, Lampe und Körbchen dürfen auch mitten im Zimmer stehen */
      if(!l&&d.statt){ const M=[]; for(let i=-9;i<=9;i++) for(let j=-8;j<=8;j++) for(const w of [0,Math.PI/2,Math.PI,-Math.PI/2]){ const p=moebel.klemme(s,{ort:o,x:i/9*z.B,z:j/8*z.T,w}); if(moebel.passt(s,p,true)) continue; const F=moebel.formen(s,p); if(o===ort&&F.some(f=>moebel.abstand(f,ich.x,ich.z)<0.45)) continue; M.push([-Math.min(...F.map(f=>Math.min(z.B-Math.abs(f.x),z.T-Math.abs(f.z))))-0.05*Math.hypot(p.x,p.z)+0.4*Math.min(0.6,...z.plaetze.map(q=>Math.min(...F.map(f=>moebel.abstand(f,q.vor.x,q.vor.z))))),p]); } M.sort((a,b)=>b[0]-a[0]); for(const [,p] of M.slice(0,40)) if(!moebel.passt(s,p)){ l=p; break; } } }
    if(l&&nurSuchen) return l;
    if(l){ machtPlatz(z,s,l); s.lage=l; moebel.setze(s); moebel.ordne(z); neuesLicht(z); moebel.merke(); platzMachen(); return {o}; } } return null; }
/* Ein Kamin oder großes Regal braucht viel Wand. Ist keine frei, zieht ein einzelnes niedriges Stück um (die Spielzeugkiste zum Beispiel), wenn es woanders im Zimmer unterkommt */
function zurSeite(s){ if(s.d.art!=='boden'||(s.d.hoch??0)<1.4) return null; const z=zimmerAlle.wohnen; if(!z) return null; for(const q of moebel.liste.filter(q=>q.lage.ort==='wohnen'&&q.d.art==='boden'&&(q.d.hoch??0)<1&&!q.d.statt&&!q.d.bleibt)){ const war=q.lage; q.lage={lager:true}; moebel.ordne(z); const l=freierPlatz(s,['wohnen'],true); if(l){ const alt=s.lage; moebel.hol(s); s.lage=l; moebel.ordne(z); const neu=freierPlatz(q,['wohnen'],true); if(neu){ s.lage=alt; machtPlatz(z,q,neu,q); q.lage=neu; moebel.setze(q); moebel.ordne(z); freierPlatz(s,['wohnen']); platzMachen(); return {o:'wohnen', um:q}; } s.lage=alt; } q.lage=war; moebel.ordne(z); } return null; }
const STEHT = s => s.d.art==='wand'||moebel.alle[s.lage.auf]?.d.art==='wand'&&s.d.art==='wand' ? 'Hängt ' : s.d.art==='teppich' ? 'Liegt ' : 'Steht ';
/* Was einem Stück entspricht und schon steht (Sofa für Sofa, Tisch für Tisch), im Wohnzimmer zuerst */
function gleiche(id){ const art=moebel.alle[id].d.statt, l=art?moebel.liste.filter(q=>q.d.statt===art&&!q.lage.lager&&zimmerAlle[q.lage.ort]):[], w=l.filter(q=>q.lage.ort==='wohnen'); return w.length?w:l; }
/* wie: 'tausch' = an den Platz vom alten, 'dazu' = das alte bleibt stehen (Nisi, 31.12.: ihre Entscheidung). neu: id des Stücks, das gerade gekauft wurde, sonst kommt eins aus dem Lager */
function stelleHin(id,wie,neu){ const w=DEKO[id]; if(w.look){ if(LOOK[w.look][id]) GILT[w.look]=stand.haus.look[w.look]=id; else { delete GILT[w.look]; delete stand.haus.look[w.look]; } const s=moebel.alle[w.look]; moebel.umbauen(s); const z=zimmerAlle[moebel.ortVon(s)]; if(z) neuesLicht(z); return 'Benutzt du jetzt'; }
  const s=neu?moebel.dazu(neu):meine(id).find(q=>moebel.ortVon(q)===null)??moebel.alle[id], q=(wie==='tausch'||!gleiche(id).length?tausche(s):null)??freierPlatz(s)??zurSeite(s); return q ? STEHT(s)+WO[q.o]+(q.alt?', das alte ist im Lager':q.um?'. Umgezogen: '+q.um.name:'') : 'Kein Platz frei, ist im Lager'; }
const meine = id => moebel.liste.filter(s=>sorte(s.id)===id&&!s.fehlt);
/* was im Katalog unter einem Stück steht, das ihr gehört, und was der Knopf dann tut */
function dekoStand(id){ const w=DEKO[id]; if(w.look){ const an=(stand.haus.look[w.look]??w.look+'_einfach')===id; return {wo:an?'Benutzt du gerade':'Gehört dir', tu:an?'':'Benutzen'}; } const l=meine(id), wo={}; for(const s of l){ const o=moebel.ortVon(s)??'lager'; wo[o]=(wo[o]||0)+1; } if(l.length===1) return {wo:wo.lager?'Ist im Lager':STEHT(l[0])+WO[moebel.ortVon(l[0])]}; return {wo:['wohnen','kueche','schlaf','bad','lager'].filter(o=>wo[o]).map(o=>(wo[o]+'× '+(WO[o]??'im Lager')).replace(/ /g,'\u00a0')).join(', ')}; }
/* die Knöpfe unter dem Katalog: [{wie, text, frei}]. frei: Es gehört ihr schon und liegt im Lager, kostet also nichts. Steht genau ein anderes gleicher Art da, sucht sie aus, ob es weg soll */
function dekoTaten(id){ if(DEKO[id].look) return null; const l=meine(id), frei=l.some(s=>moebel.ortVon(s)===null), da=gleiche(id), tausch=da.length===1&&sorte(da[0].id)!==id, t=tausch?[{wie:'tausch',text:'Tauschen',frei},{wie:'dazu',text:'Dazustellen',frei}]:[{wie:'dazu',text:frei?'Hinstellen':l.length?'Noch eins':'Kaufen',frei}]; return frei?[...t,{wie:'dazu',text:t.length>1?'Noch eins kaufen':'Noch eins'}]:t; }
const ROEHRE_AB = ROEHRE.lang/2+0.42;      // so weit von der Mitte steht er vor der Öffnung
function neuDa(id){ if(!SPIELZEUG[id].moebel){ spielzeug.dazu(id); return 'Liegt in der Spielzeugkiste'; } const o=hinstellen(moebel.alle[id]); matteMalen(); return o ? (id==='roehre'?'Steht ':'Liegt ')+WO[o] : 'Ist im Lager (Pinsel)'; }

/* Schnüffelmatte: versteckt sind bis zu drei Leckerli aus der Tasche (haus.matte = {sorte, n}). Was er nicht findet, bleibt für später liegen */
const suche = {ort:()=>MATTE.fehlt?null:moebel.ortVon(MATTE), punkt:()=>MATTE.lage, n:()=>stand.haus.matte?.n||0, nimm(){ const m=stand.haus.matte; if(!m?.n) return null; if(!--m.n) stand.haus.matte=null; matteMalen(); merke(); return m.sorte; }};
const matteMalen = () => { const m=stand.haus.matte; MATTE.g?.userData.futter(m?.n||0, m?{keks:0xb87a40,kaese:0xefb93f,lachs:0xe98564}[m.sorte]:undefined); };
function matteTipp(x,y){ const h=werGeht({id:'matte'}), ruf=()=>{ if(!h.hunde?.da||schlaeft(h.tier)) return meldung(heisst(h)+(schlaeft(h.tier)?' schläft und sucht später':' sucht später')); funke(x,y); h.hunde.mach('matte',true); };
  if(suche.n()){ const nein=h.tier.zustand.magen>=MAGEN.flau&&' hat gerade genug Leckerli'; return nein?meldung(heisst(h)+nein):ruf(); }
  const S=meineSorten(); if(!S.length) return meldung('Dafür brauchst du Leckerli in der Tasche'); if(S.length>1){ napfWahl.oeffne('leckerli','matte',id=>dabei(stand.haus,id)); return napfSetzen(); } funke(x,y); verstecke(S[0]); }
function verstecke(id){ if(suche.n()||streu.an) return; const l=MATTE.lage, p=hier.punkt(...[...Array(12)].map((_,i)=>{ const a=i/12*Math.PI*2; return [l.x+Math.sin(a)*0.52,l.z+Math.cos(a)*0.52]; }).filter(([a,b])=>!zu(ort,a,b,RI)).sort((a,b)=>Math.hypot(a[0]-ich.x,a[1]-ich.z)-Math.hypot(b[0]-ich.x,b[1]-ich.z))[0]??[l.x,l.z+0.5],0.3); if(!p) return meldung('Da komme ich gerade nicht hin');
  geheZu(p, Math.atan2(l.x-p.x,l.z-p.z), ()=>{ const t=stand.haus.tasche, n=Math.min(MATTE_FASST,t[id]||0); if(!n||suche.n()) return; if(!(t[id]-=n)) delete t[id]; stand.haus.matte={sorte:id,n}; merke();      // sofort gemerkt, der Rest ist nur noch die Bewegung
    streu.los(hier.haus, new THREE.Vector3(l.x,0.06,l.z), id, n, {seite:spielzeug.hand?'L':'R', dann(){ matteMalen(); const h=werGeht({id:'matte'}); if(h.hunde?.da&&!schlaeft(h.tier)&&h.tier.zustand.magen<MAGEN.flau) h.hunde.mach('matte',true); }}); }); }
/* Kong: nimmt sie ihn leer in die Hand und hat Leckerli dabei, kann sie gleich eins aussuchen. Wer das nicht will, tippt einfach woandershin */
spielzeug.beimNimm = s => { if(s.id==='kong'&&!s.voll&&meineSorten().length) setTimeout(()=>{ if(spielzeug.hand===s&&!s.voll&&!napfWahl.offen&&!laden.offen){ napfWahl.oeffne('leckerli','kong',id=>dabei(stand.haus,id)); napfSetzen(); } },380); };
const KONGFARBE = {keks:0xb87a40, kaese:0xefb93f, lachs:0xe98564};
function kongFuellen(id){ const s=spielzeug.hand, t=stand.haus.tasche; if(s?.id!=='kong'||s.voll||!t[id]) return; if(!--t[id]) delete t[id]; spielzeug.fuelle(s,id,KONGFARBE[id]); meldung('Der Kong ist gefüllt'); merke(); }

/* Stoffröhre: antippen, sie geht an ein Ende und ruft, er kommt durch. Was er dabei lernt, rechnet hindernis.js */
function roehreVon(q){ return {traut:()=>Math.random()<traut(q.tier,'roehre'), lage(){ const l=RSTUECK.lage; if(RSTUECK.fehlt||l.lager||!zimmerAlle[l.ort]) return null; return {ort:l.ort, ende(e){ const x=l.x+Math.cos(l.w)*e*ROEHRE_AB, z=l.z-Math.sin(l.w)*e*ROEHRE_AB; return {x,z,frei:!zu(l.ort,x,z,HUNDBREIT-0.02)}; }}; }}; }
function roehreTipp(x,y,q){ const h=werGeht(q); if(!h.hunde) return; const nein=magNicht(h)||(h.tier.zustand.energie<0.12?' ist zu müde zum Toben':''); if(nein) return meldung(heisst(h)+nein); if(!h.hunde.da) return meldung(deiner(h)+' ist gerade '+WO[h.HUND.ort]+' 🐾'); if(h.hunde.name==='roehre'&&h.HUND.innen) return;
  const G=roehreVon(h).lage(), E=[1,-1].map(e=>({e,...G.ende(e)})); if(E.some(a=>!a.frei)) return meldung('Vor der Röhre braucht er mehr Platz'); const l=RSTUECK.lage, vor=E.map(a=>{ const c=Math.cos(l.w)*a.e, s=-Math.sin(l.w)*a.e; for(const [d,quer] of [[1.15,0],[1.0,0],[0.85,0.35],[0.85,-0.35],[0.6,0.55],[0.6,-0.55]]){ const p=hier.punkt(l.x+c*(ROEHRE.lang/2+d)-s*quer,l.z+s*(ROEHRE.lang/2+d)+c*quer,0.12); if(p) return {e:a.e,p}; } return null; }).filter(Boolean).sort((a,b)=>Math.hypot(a.p.x-ich.x,a.p.z-ich.z)-Math.hypot(b.p.x-ich.x,b.p.z-ich.z))[0];
  if(!vor) return meldung('Da komme ich gerade nicht hin'); funke(x,y); nimmDran(h,true); const S={seite:vor.e, bereit:false, fertig(ja){ if(ja===null) return meldung('Da kommt er gerade nicht hin'); const u=lief(h.tier,'roehre',ja), n=HINDERNISSE.roehre.name; merke(); if(ja) for(let i=0;i<5;i++) h.streichel.herzen.neu(h.welpe.K.kopf.getWorldPosition(new THREE.Vector3()),false,0.16);
    meldung(u.voll ? n+': Besser wird er drinnen nicht. Mehr lernt er später im Agility-Park' : u.sackt ? n+': Das muss jetzt sacken. Toben darf er trotzdem' : ja ? n+': '+stand_(h.tier,'roehre') : heisst(h)+' traut sich noch nicht'); }};
  h.hunde.mach('roehre',S); geheZu(vor.p, Math.atan2(l.x-vor.p.x,l.z-vor.p.z), ()=>{ S.bereit=true; }); }
/* der Stoff wölbt sich, wo gerade einer durchläuft */
function roehreWoelben(dt){ const l=RSTUECK.lage; if(!RSTUECK.g||l.lager) return; let x=null; for(const q of rudel) if(q.HUND.innen&&q.HUND.ort===l.ort){ const dx=q.HUND.x-l.x, dz=q.HUND.z-l.z, a=dx*Math.cos(l.w)-dz*Math.sin(l.w); if(Math.abs(a)<ROEHRE.lang/2+0.1) x=a; } RSTUECK.g.userData.beule?.(x,dt); }

/* ---------- Radio: erst den Song aussuchen, dann geht sie hin und schaltet es ein (radio.js) ---------- */
const radioWahl = radioMenue({radio, waehle(id){ radio.merke(id); if(id) radio.wecke(id);       // der Ton muss direkt beim Fingertipp geweckt werden, sonst bleibt das iPhone stumm
  const tu=()=>{ if(id) radio.spiel(id); else radio.aus(); }; quelle.g.getWorldPosition(V); const p=lage||Math.hypot(V.x-ich.x,V.z-ich.z)<1.6 ? null : moebel.bei(hier,quelle,quelle===RADIO?0.65:0.80); if(!p){ gang=null; tu(); } else geheZu(p, p.w, tu); }});
function radioSetzen(){ if(!radioWahl.offen) return; if(musikAus()!==ort) return radioWahl.zu(); { const [x,y,z]=quelle.d.musik??[0,0.46,0]; quelle.g.localToWorld(V.set(x,y+0.16,z)).project(kamera); } const [b,h]=radioWahl.mass; radioWahl.ort=[THREE.MathUtils.clamp((V.x+1)/2*innerWidth,b/2+12,innerWidth-b/2-12), THREE.MathUtils.clamp((1-V.y)/2*innerHeight,h+70,innerHeight-20)]; }
/* ---------- Wen badet oder bürstet sie? Mit mehreren Hunden sucht man es über Wanne oder Schrank aus (hundwahl.js), rechts steht, wie sein Fell ist oder warum es gerade nicht geht (magNicht) ---------- */
const werWahl = werMenue({tiere:rudel.map(q=>q.tier)});
function wer(moebel_, dann){ if(rudel.length<2) return dann(); werWahl.oeffne(moebel_, t=>{ const z=t.zustand; return schlaeft(t)?'Schläft':z.magen>=1?'Übel':z.durst>0.9?'Sehr durstig':z.hunger>0.9?'Ausgehungert':fellWort(t); }, t=>!!magNicht(eintrag(t))||(moebel_===SCHRANK&&t.zustand.fell>=FELL.schmutzig), t=>{ const q=eintrag(t), nein=magNicht(q); if(nein) return meldung(heisst(q)+nein); nimmDran(q); dann(); }); werSetzen(); }
function werSetzen(){ if(!werWahl.offen) return; const S=werWahl.von; if(moebel.ortVon(S)!==ort) return werWahl.zu(); S.g.localToWorld(V.set(...S===WANNE?[0,0.95,0]:[0.30,1.05,0])).project(kamera); const [b,h]=werWahl.mass; werWahl.ort=[THREE.MathUtils.clamp((V.x+1)/2*innerWidth,b/2+12,innerWidth-b/2-12), THREE.MathUtils.clamp((1-V.y)/2*innerHeight,h+70,innerHeight-20)]; }
/* ---------- Pokale: antippen zeigt, wofür es ihn gab, wann und mit wem (pokale.js) ---------- */
const REGAL = moebel.alle.pokalregal, schild=$('pokalschild'); let schildVon=''; nachtragen(stand.haus,meinHund);
function zeigPokal(id){ const p=stand.haus.pokale[id], [n,t,w]=schild.children; if(!p) return; schildVon=id; n.textContent=POKALE[id].name; t.textContent=POKALE[id].text; w.textContent=(p.am?new Date(p.am).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})+' ':'')+'mit '+p.hund; schild.hidden=false; pokalSetzen(); }
function pokalSetzen(){ if(schild.hidden) return; if(moebel.ortVon(REGAL)!==ort||!REGAL.g.userData.pokale.kopf(schildVon,V)){ schild.hidden=true; return; } REGAL.g.localToWorld(V).project(kamera); const b=schild.offsetWidth/2+12, h=schild.offsetHeight; schild.style.transform=`translate(${THREE.MathUtils.clamp((V.x+1)/2*innerWidth,b,innerWidth-b)}px,${THREE.MathUtils.clamp((1-V.y)/2*innerHeight,h+70,innerHeight-30)}px) translate(-50%,-100%)`; }
/* was er zu Hause schafft: alle Tricks perfekt, ganze Bindung */
function pokaleSchauen(){ if(!speicherbar||wett?.laeuft||gassi?.laeuft) return; const neu=rudel.flatMap(q=>zuHause(stand.haus,q.tier)); if(neu.length) meldung('Neuer Pokal'+(moebel.ortVon(REGAL)==='schlaf'?' im Schlafzimmer':'')+': '+neu.map(id=>POKALE[id].name).join(', '),5); }
const menuesZu = () => { menue.hidden=true; napfWahl.zu(); radioWahl.zu(); werWahl.zu(); schild.hidden=true; };
function menueSetzen(){ napfSetzen(); radioSetzen(); werSetzen(); pokalSetzen(); if(menue.hidden) return; const {welpe,HUND}=gemeint??dran; if(!welpe||HUND.ort!==ort){ menue.hidden=true; return; }
  V.copy(welpe.objekt.position); V.y+=0.74; V.project(kamera); const x=(V.x+1)/2*innerWidth, rand=Math.max(104,menue.offsetWidth/2+12); let y=(1-V.y)/2*innerHeight;
  if(figur?.objekt.visible){ V.copy(figur.objekt.position); V.y+=1.45; V.project(kamera); if(Math.abs((V.x+1)/2*innerWidth-x)<140) y=Math.min(y,(1-V.y)/2*innerHeight-6); }      // nicht über ihr Gesicht legen
  menue.style.transform=`translate(${THREE.MathUtils.clamp(x,rand,innerWidth-rand)}px,${THREE.MathUtils.clamp(y,120,innerHeight-170)}px) translate(-50%,-100%)`; }
function groesse(){ const w=innerWidth, h=innerHeight; rd.setSize(w,h); rd.domElement.style.width='100%'; rd.domElement.style.height='100%'; kamera.aspect=w/h; kamera.fov = w<h ? 52 : 40; kamera.updateProjectionMatrix(); }
addEventListener('resize', groesse); groesse();

/* Beim Kuscheln krault sie ihn: die Hand auf seiner Seite streicht vom Nacken über den Rücken und zurück */
const KR1 = new THREE.Vector3(), KR2 = new THREE.Vector3(), KRQ = new THREE.Quaternion(); let krault=0, kraulT=0, kraulS='L', kraulWen=null;
function kraulen(dt){ const liegt=q=>!!lage && q.hunde?.name==='kuscheln' && q.HUND.platz?.id===lage.id && q.HUND.y>q.HUND.platz.auf.y-0.05 && Math.abs(q.HUND.y-q.HUND.platz.auf.y)<0.02; if(!kraulWen||krault<0.02&&!liegt(kraulWen)) kraulWen=[dran,...rudel].find(liegt)??dran; const {HUND,welpe}=kraulWen, an=liegt(kraulWen) && weit>0.9 && !nah;      // liegen zwei bei ihr, krault sie einen davon if(an) kraulS=HUND.platz.seite>0?'L':'R'; krault+=((an&&!(kraulS==='R'&&spielzeug.hand)?1:0)-krault)*(1-Math.exp(-2.5*dt)); if(krault<0.01) return undefined; kraulT+=dt;
  const u=0.5-0.5*Math.cos(kraulT*1.5), q=kraulS==='L'?1:-1;
  if((lage??letzte)?.pose.haltung==='liegt'){ welpe.K.kopf.getWorldPosition(KR1); figur.K['arm'+kraulS].getWorldPosition(KR2); KR2.subVectors(KR1,KR2).setY(0).normalize(); figur.K.brust.getWorldQuaternion(KRQ).invert();      // im Bett liegt sein Kopf an ihrer Hüfte: sie krault ihn am Ohr (weiter reicht der Arm nicht)
    KR1.addScaledVector(KR2,-0.225).setY(KR1.y-0.04+0.08*u); KR1.x-=Math.sin(HUND.w)*0.07; KR1.z-=Math.cos(HUND.w)*0.07; const lokal=v=>v.applyQuaternion(KRQ).toArray(); return {[kraulS]:{ziel:KR1.clone(), dir:lokal(KR2.clone().setY(1.1)), palm:lokal(KR2.clone().setY(-0.4)), w:krault}}; }
  welpe.K.hals.getWorldPosition(KR1); welpe.K.brust.getWorldPosition(KR2); KR1.lerp(KR2,0.35+0.65*u); KR1.y+=0.155+0.012*Math.sin(kraulT*3); return {[kraulS]:{ziel:KR1.clone(), dir:[q*0.75,-0.30,0.35], palm:[0,-1,0], w:krault}}; }

/* ---------- durch die Tür ---------- */
const ziel = new THREE.Vector3(ich.x, 0.8, ich.z), Z1 = new THREE.Vector3(), ZU = new THREE.Vector3(), ZK = new THREE.Vector3(), dunkel = $('dunkel');
let vorher = performance.now(), wechsel = null, warte = false;      // warte: erst den Kreis loslassen, dann weiterlaufen
function wechseln(dt){ wechsel.t += dt;
  if(!wechsel.drin && wechsel.t>=0.3){ wechsel.drin=true; const von=ort, mit=schaut(); if(nah&&!mit) nahAn(false); betrete(mit?HUND.ort:wechsel.nach); const s=hier.spawns?.[von] ?? hier.spawn, p=hier.punkt(s.x,s.z,2,(x,z)=>rudel.every(({HUND})=>HUND.ort!==ort||HUND.platz||vomHund(HUND,{x,z}).d>HUNDNAH))??hier.punkt(s.x,s.z,2)??s; ich.x=p.x; ich.z=p.z; ich.w=s.w; (mit?vorSicht:sicht).w=s.sw; if(mit) ziel.set(HUND.x,HUND.y+0.40,HUND.z); else ziel.set(ich.x,0.8,ich.z); warte=true; vorher=performance.now(); }
  dunkel.style.opacity = Math.max(0, Math.min(1, wechsel.drin ? (0.62-wechsel.t)/0.3 : wechsel.t/0.28));
  if(wechsel.t>=0.65){ wechsel=null; dunkel.style.opacity=0; } }

/* ---------- Badewanne: gibt es erst, wenn das Bad geladen ist ---------- */
const WANNE = moebel.alle.badewanne, SOFAS = moebel.sammle(s=>s.d.tipp?.[0].art==='sofa'), KAMINE = moebel.sammle(s=>s.d.plaetze?.[0].art==='kamin');
/* Lose Kissen rutschen weg, wenn dort ein Hund liegt oder gerade hinspringt (raum.js, sofas.js). l: wo auf dem Sofa, nach links minus, von links nach rechts. Das erste Sofa achtet nur auf den, der bei ihr kuschelt */
function kissen(dt){ for(const s of SOFAS){ const k=s.g?.userData.kissen, l=s.lage; if(!k||l.ort!==ort) continue; k(pinsel.an?9:dt, pinsel.an?[]:rudel.filter(({HUND:{platz:P},hunde})=>P?.id===s.id&&P.auf&&(s.id!=='sofa'||hunde?.name==='kuscheln')).map(({HUND:{platz:P}})=>((P.auf.x-l.x)*Math.cos(l.w)-(P.auf.z-l.z)*Math.sin(l.w))*(s.spiegel?-1:1)).sort((a,b)=>a-b)); } }
function wanne(dt){ const w=WANNE.g?.userData.wanne; if(!w) return null; const z=stand.haus.wanne; if(w.z!==z) w.z=z; const o=moebel.ortVon(WANNE); if(!o) z.wasser=z.schaum=z.laeuft=z.benutzt=0; if(dt!==undefined) w.schritt(dt, zimmerAlle[o]?.fensterLicht); return w; }

/* ---------- Ein Schritt. Der Hund ist fest: sie bleibt vor ihm stehen und läuft dann um ihn herum. Kommt sie nicht vorbei, macht er selbst Platz ---------- */
const HUNDNAH=0.38, amWeg = q => !!q.welpe&&q.HUND.ort===ort&&!q.HUND.platz&&q.HUND.y<=0.05;      // steht er bei ihr am Boden, kann sie gegen ihn laufen
const imWeg = () => { let best=null, bd=1e9; for(const q of rudel) if(amWeg(q)){ const d=vomHund(q.HUND,ich).d; if(d<bd){ bd=d; best=q; } } return best; };      // der nächste
let laeuft=false, kontakt=0, eng=0, seitlich=0, gewendet=0;      // kontakt: wie lange sie schon an ihm steht · eng: wie lange es nicht vorwärts geht · seitlich: auf welcher Seite sie vorbeigeht
function gehe(dx,dz,dt){ const ax=ich.x, az=ich.z, s=Math.hypot(dx,dz); if(s<1e-6||dt<=0) return 0; laeuft=true; gewendet-=dt; ich.x+=dx; ich.z+=dz;
  const q_=imWeg(); if(!q_){ frei(hier,ich,RI); return Math.hypot(ich.x-ax,ich.z-az); } const {HUND,hunde}=q_;
  const v=vomHund(HUND,{x:ax,z:az}), soll=Math.min(HUNDNAH, v.d+dt*0.9); let n=vomHund(HUND,ich);
  if(n.d<soll){ const nx=v.d>1e-3?v.x/v.d:-dx/s, nz=v.d>1e-3?v.z/v.d:-dz/s, t=dz*nx-dx*nz; let q=t;      // t: wie viel vom Schritt seitlich an ihm vorbeigeht
    if(!seitlich||(gewendet<=0&&Math.abs(t)>s*0.35)) seitlich=Math.sign(t)||1; if(Math.abs(t)<s*0.75||t*seitlich<0) q = kontakt<0.25&&Math.abs(t)<s*0.35 ? 0 : seitlich*s*0.75;
    ich.x=ax-nz*q; ich.z=az+nx*q; n=vomHund(HUND,ich); if(n.d<soll&&n.d>1e-3){ ich.x+=n.x/n.d*(soll-n.d); ich.z+=n.z/n.d*(soll-n.d); } kontakt+=dt; }
  else if(n.d>HUNDNAH+0.12){ kontakt=0; seitlich=0; }
  frei(hier,ich,RI); if(vomHund(HUND,ich).d<Math.min(soll,v.d)-0.004){ ich.x=ax; ich.z=az; seitlich=-seitlich; gewendet=0.8; eng+=0.6; }      // da steht ein Möbel: andere Seite
  const vorwaerts=((ich.x-ax)*dx+(ich.z-az)*dz)/s; eng = kontakt>0 ? Math.max(0, eng+(vorwaerts<s*0.3?dt:-dt*2)) : 0; if(rudel.length<2){ if(eng>1.6){ eng=0; hunde.platz({x:dx/s, z:dz/s}); } } else if(eng>0.7){ eng=0; for(const q of rudel) if(amWeg(q)){ const v=vomHund(q.HUND,ich); if(v.d<1.1&&v.x*dx+v.z*dz<0.1*s) q.hunde.platz({x:dx/s, z:dz/s}); } }      // stehen mehrere da, gehen gleich alle zur Seite, die vor ihr sind
  if(rudel.length>1) for(const q of rudel) if(q!==q_&&amWeg(q)&&vomHund(q.HUND,ich).d<Math.min(HUNDNAH-0.02,vomHund(q.HUND,{x:ax,z:az}).d-0.002)){ ich.x=ax; ich.z=az; seitlich=-seitlich; gewendet=0.8; if((eng+=dt)>1.2) q.hunde.platz({x:dx/s, z:dz/s}); break; }      // zwischen zwei Hunden kommt sie nicht durch: einer macht Platz
  return Math.hypot(ich.x-ax,ich.z-az); }

const steuer = () => ({x:joy.x+(tasten.KeyD||tasten.ArrowRight?1:0)-(tasten.KeyA||tasten.ArrowLeft?1:0), y:joy.y+(tasten.KeyS||tasten.ArrowDown?1:0)-(tasten.KeyW||tasten.ArrowUp?1:0)});      // Stick und Tasten zusammen
let woT=0, flott=1;
/* wen sie anschaut: den, mit dem sie gerade etwas macht, sonst den nächsten. Den, den sie schon anschaut, behält sie, bis ein anderer deutlich näher ist */
let schautWen=null; function schautAn(x,z){ if(rudel.length<2||ego()||gebe.an) return schautWen=gebe.an&&gebe.wem||dran; const weit=q=>q.HUND.ort===ort?Math.hypot(q.HUND.x-x,q.HUND.z-z)-(q===schautWen?0.4:0):99; return schautWen=rudel.reduce((a,b)=>weit(b)<weit(a)?b:a); }
function bildschritt(dt){
  zeit.value += dt; if(wett?.schritt(dt)) return; if(gassi?.schritt(dt)){ const n=gassi.nimmNass(); for(const q of rudel){ if(n&&q.tier===gassi.tier) q.fell.nassGanz=n; q.fell.schritt(dt,q.tier.zustand.fell,q.tier.zustand.glanz,rd.domElement.height); } return; }      // draußen wird das Fell auch nass, schmutzig und wieder trocken
  if(tuerWar&&!anDerTuer()&&!tuerMenue.offen) tuerWar=false; wanne(dt); NAEPFE.g?.userData.napf?.zeige(stand.haus.napf,dt); REGAL.g?.userData.pokale.zeige(stand.haus.pokale); kissen(dt); if(pinsel.an){ pinsel.schritt(dt); return zeichne(dt); }
  let {x,y} = steuer(), l = Math.hypot(x,y), tempo = 0; if(schaut()) x=y=l=0; if(l<=0.12) flott=1;
  if(warte && l<=0.12) warte=false;
  if(l>0.12 && !warte){ gang=null; lage=null; nahAn(false); schenk.ab(); gebe.ab(); wisch.ab(); }
  if(streichel?.phase==='ruf' && streichel.bereit) streichelStart(); else if(streichel?.phase==='hin' && !gang) streichel.ab();      // unterwegs umgelenkt: dann eben nicht
  if(buerste?.phase && hunde.will!=='buersten'){ buerstEnde(); buerste.weg(); } else if(buerste?.phase==='ruf' && buerste.bereit) buerstStart(); else if(buerste?.phase==='hin' && !gang) buerste.ab();
  if(training?.phase){ if(hunde.will!=='trainieren') trainingEnde(); else if(training.phase==='ruf'){ wartet+=dt; if(!gang||wartet>6) training.daheim=true; if(training.daheim&&training.bereit){ gang=null; trainingStart(); } } }
  if(bade?.phase){ bade.voll=!!wanne()?.voll; const will=hunde.will, ein=bade.phase==='ein'; if(ein&&!bade.da&&!gang) badeEnde(); else if(ein&&will==='platz') bade.kurz=true; else if(will!=='baden'){ if(ein&&bade.kurz){ bade.kurz=false; hunde.mach('baden',bade); } else { badeEnde(); bade.weg(); } } }      // kurz: er macht ihr nur Platz und kommt dann wieder. Sonst ist ihm etwas anderes wichtiger
  if(wechsel) wechseln(dt);
  // Ins Bett: erst auf die Kante setzen, kurz sitzen, dann Beine hoch und zurücklehnen. Aufstehen läuft rückwärts.
  const E = letzte?.kante; let setzen, legen;
  if(E){ hin = Math.max(0, Math.min(2, hin+(lage?dt:-dt*1.25))); setzen=klemm(hin/0.7); legen=klemm((hin-0.95)/1.05); weit=glatt(setzen); }
  else weit += ((lage?1:0)-weit)*(1-Math.exp(-6*dt));
  if(!laeuft) kontakt=eng=seitlich=gewendet=0; laeuft=false; let St=null; if(stuhl){ St=stuhl.schritt(dt,!!lage); ich.x=St.x; ich.z=St.z; ich.w=St.w; tempo=St.tempo; if(St.fertig) stuhlWeg(); }
  const steht = weit<0.15 && !St;      // erst aufstehen, dann loslaufen
  if(l>0.12 && !wechsel && !warte && steht){ if(l>1){ x/=l; y/=l; l=1; }
    const c=Math.cos(sicht.w), s=Math.sin(sicht.w), vx = x*c + y*s, vz = -x*s + y*c, ax=ich.x, az=ich.z; flott += ((l<0.5 ? 0.35+1.8*l : 1.25+2.25*Math.min(1,(l-0.5)/0.35))-flott)*Math.min(1,dt*8); const v=flott/l*dt;      // leicht gedrückt geht sie, ganz gedrückt läuft sie (3,5 m/s)
    const m=gehe(vx*v, vz*v, dt); tempo = dt>0 ? m/dt : 0;
    ich.w += winkel((kontakt>0&&m>v*l*0.3 ? Math.atan2(ich.x-ax,ich.z-az) : Math.atan2(vx,vz))-ich.w)*Math.min(1,dt*12);      // geht sie um ihn herum, schaut sie auch dorthin
    for(const t of hier.tueren){ const [nx,nz]=t.n;    // n zeigt durch die Tür nach draußen
      if(Math.abs(nx ? ich.z-t.z : ich.x-t.x)<0.5 && (t.x-ich.x)*nx+(t.z-ich.z)*nz<0.5 && vx*nx+vz*nz>0.35*l) wechsel={t:0, nach:t.nach}; }
    const ht=hier.haustuer; if(ht && Math.hypot(ht.x-ich.x,ht.z-ich.z)<0.62 && vx*ht.n[0]+vz*ht.n[1]>0.5*l){ if(!tuerWar) zurTuer(); } }
  else if(gang && !wechsel && steht){ const z=gang.weg[0];      // angetippt: sie geht selbst hin und dreht sich richtig herum
    if(z){ const dx=z.x-ich.x, dz=z.z-ich.z, d=Math.hypot(dx,dz), offen=d+gang.weg.length*9; if(!(offen>(gang.best??1e9)-0.04)){ gang.best=offen; gang.fest=0; } else if((gang.fest=(gang.fest||0)+dt)>1.6){ const l=rudel.filter(q=>q.HUND.ort===ort&&!q.HUND.platz&&vomHund(q.HUND,ich).d<0.9); if(l.length){ gang.fest=0; for(const q of l) q.hunde?.platz({x:dx/d, z:dz/d}); } }      // sie kommt seit einer Weile nicht näher, und er steht im Weg: dann geht er zur Seite
      if(d<(gang.weg.length>1?0.18:0.04)) gang.weg.shift();
      else { const s=Math.min(d,1.2*dt), ax=ich.x, az=ich.z; if(d<1.2 && gang.weg.length===1) for(const q of rudel) if(vomHund(q.HUND,gang.ziel).d<HUNDNAH && q.HUND.ort===ort && !q.HUND.platz) q.hunde?.platz({x:dx/d, z:dz/d});      // er sitzt genau da, wo sie hin will
        const m=gehe(dx/d*s, dz/d*s, dt); tempo = dt>0 ? m/dt : 0; ich.w+=winkel((kontakt>0&&m>s*0.3 ? Math.atan2(ich.x-ax,ich.z-az) : Math.atan2(dx,dz))-ich.w)*Math.min(1,dt*10); if((gang.hak = m<s*0.4 ? gang.hak+dt : 0)>(kontakt>0?2.5:0.5)) gang.weg.length=0; } }
    else if(Math.hypot(gang.ziel.x-ich.x, gang.ziel.z-ich.z)>0.6){ gang=null; meldung('Da komme ich gerade nicht hin 🐾'); }
    else { const d=winkel(gang.w-ich.w); if(Math.abs(d)>0.1) ich.w+=d*Math.min(1,dt*10); else { const g=gang; gang=null; ich.w=g.w; g.dann(); } } }
  const P=letzte?.pose; let S=P; if(E){ const l=glatt(legen); S={x:E.x+(P.x-E.x)*l, z:E.z+(P.z-E.z)*l, w:E.w+winkel(P.w-E.w)*l}; }
  const fx = S ? ich.x+(S.x-ich.x)*weit : ich.x, fz = S ? ich.z+(S.z-ich.z)*weit : ich.z, fw = S ? ich.w+winkel(S.w-ich.w)*weit : ich.w;
  let schau; const wen=schautAn(fx,fz), ha=wen.welpe?.K.kopf.getObjectByName('augen'); if(ha && wen.HUND.ort===ort){ const {HUND}=wen, dx=HUND.x-fx, dz=HUND.z-fz, d=Math.hypot(dx,dz);     // Hund in der Nähe und nicht hinter ihr: Ziel sind seine Augen
    if(d<2.0 && d>0.15 && Math.abs(winkel(Math.atan2(dx,dz)-fw))<2.2){ if(!ha.geometry.boundingBox) ha.geometry.computeBoundingBox(); ha.updateWorldMatrix(true,false); schau=ha.localToWorld(ha.geometry.boundingBox.getCenter(SCHAU)); } }
  if(figur){ const t=hier.hoeheBei(ich.x,ich.z), gi=schenk.schritt(dt,figur,ich)??wisch.schritt(dt,ich,figur)??streu.schritt(dt,figur,ich)??(welpe&&gebe.schritt(dt,figur,ich,(gebe.wem??dran).welpe)); { const {HUND}=gebe.wem??dran; if(gebe.an&&!gebe.holt&&HUND.ort===ort) ich.w+=winkel(Math.atan2(HUND.x-ich.x,HUND.z-ich.z)-ich.w)*Math.min(1,dt*7); } figur.objekt.position.set(fx,figur.objekt.position.y+(t*(1-weit)-figur.objekt.position.y)*Math.min(1,dt*14),fz); figur.objekt.rotation.y=fw; figur.animiere(dt,tempo,fw,{haelt:!!spielzeug.hand, haltung:lage?.pose.haltung, sitz:P?.sitz, knie:E?1:P?.knie, setzen, legen, schau, greif:kraulen(dt), ...gi, ...St?.o}); if(!ego()) drin=false; else if(uebrig()<=0.45) drin=true; figur.objekt.visible = ego() ? !drin : !nah && !(rest?.vonNah && uebrig()>0.55); }
  if(P && !lage && weit<0.002) letzte=null;
  spielzeug.schritt(dt); roehreWoelben(dt); for(const q of rudel) if(q.hunde){ const z=q.tier.zustand; q.streichel.schritt(dt); q.hunde.schritt(dt); q.fell.schritt(dt,z.fell,z.glanz,rd.domElement.height); q.bade.schritt(dt); q.buerste.schritt(dt); q.training.schritt(dt); }
  zielring.schritt(dt); flecken.schritt(dt,wisch.rest); for(const {hunde,tier,HUND,welpe,zzz} of rudel) zzz.schritt(dt, !!hunde&&hunde.name==='tief'&&schlaeft(tier)&&HUND.ort===ort&&hunde.text.startsWith('schläft'), welpe?welpe.K.kopf.getWorldPosition(ZK):ZK);
  if(nah && HUND.ort!==ort){ if(!schaut()) nahAn(false); else if(!wechsel) wechsel={t:0, nach:HUND.ort}; }      // beim Ansehen geht sie mit ihm mit
  if(zuschau && (l>0.12 || lage || (gang&&!gang.napf) || ((zuschau.t+=dt)>0.5 && !rudel.some(q=>['fressen','trinken'].includes(q.hunde?.name))))) zuschau=null; else if(zuschau){ ZU.x=zuschau.x; ZU.z=zuschau.z; }
  zuschauT+=((zuschau?1:0)-zuschauT)*(1-Math.exp(-2.5*dt)); const zk=0.45*krault, zn=0.6*zuschauT;
  const mitte = streichel?.an&&streichel.liegt ? 0.10 : 0;      // liegt er auf der Seite, rückt der Kopf mit ins Bild
  schrankSchritt(dt); ziel.lerp(schrankWahl.offen ? Z1.set(ich.x,0.98,ich.z) : nah&&HUND.ort!==ort ? Z1.copy(welpe.objekt.position).setY(HUND.y+0.40) : nah ? Z1.set(HUND.x+Math.sin(HUND.w)*mitte, HUND.y+(streichel?.an ? (streichel.liegt||HUND.platz ? 0.22 : 0.34) : bade?.an ? 0.36 : buerste?.an ? 0.32 : training?.an ? 0.16 : 0.40), HUND.z+Math.cos(HUND.w)*mitte) : Z1.set(fx+(HUND.x-fx)*zk+(ZU.x-fx)*zn, 0.8-0.25*zn, fz+(HUND.z-fz)*zk+(ZU.z-fz)*zn), Math.min(1,dt*(ego()||rest?4:schaut()?8:6)));
  if((woT-=dt)<0 && hunde){ woT=0.35; const w=$('wo'), t='🐾 '+(rudel.length>1 ? heisst()+' ' : '')+(hunde.da ? hunde.text : hunde.text+' · '+WO[HUND.ort]); if(w.textContent!==t) w.textContent=t; w.hidden=false; }
  zeichne(dt); }
function zeichne(dt){
  if(meldeT>0 && (meldeT-=dt)<=0) $('meldung').style.opacity=0;
  let {w,h,d} = sicht; if(rest){ const k=uebrig(); w+=rest.w*k; h+=rest.h*k; d+=rest.d*k; if((rest.t+=dt)>=SCHWENK) rest=null; }
  if(schaut()||training?.an) d=blick.schritt(hier,ziel,w,h,d,dt); else if(blick.an) blick.ende();      // beim Ansehen rutscht sie nicht durch Möbel (blick.js)
  const f = Math.cos(h)*d; kamera.position.set(ziel.x+Math.sin(w)*f, ziel.y+Math.sin(h)*d, ziel.z+Math.cos(w)*f); kamera.lookAt(ziel); kamera.updateMatrixWorld(); menueSetzen(); radio.schritt(dt, ort===musikAus()); if(radio.an&&quelle.g?.userData.teller) quelle.g.userData.teller.rotation.y-=dt*3.5;
  const {B,T,wand} = hier;                               // Wand weg, sobald die Kamera dahinter steht
  for(const s of KAMINE) if(s.g?.parent){ const l=s.lage; s.g.userData.oben.visible=(kamera.position.x-l.x)*Math.sin(l.w)+(kamera.position.z-l.z)*Math.cos(l.w)>-0.12; }      // von hinten gesehen verschwindet der Schornstein wie die Wand
  wand.links.visible = kamera.position.x > -B+0.3; wand.rechts.visible = kamera.position.x < B-0.3; wand.hinten.visible = kamera.position.z > -T+0.3; wand.vorne.visible = kamera.position.z < T-0.3;
  if(!window.__ohneBild) rd.render(szene, kamera);
}
/* ---------- Spielstand: alle paar Sekunden und immer, wenn die App in den Hintergrund geht ---------- */
let speicherbar=false, wegSeit=0;          // erst speichern, wenn alles geladen ist, sonst überschreibt der Start den Stand
function merke(){ if(!speicherbar) return false;
  const liegt={}; for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(gassi?.stand==='wiese'&&(s.ort==='wiese'||s.wo!=='raum')) continue;      /* draußen dabei: zu Hause liegt es in der Kiste */ if(s.wo==='raum') liegt[id]={wo:'raum', ort:s.ort, x:s.x, z:s.z, q:s.obj.quaternion.toArray()}; else if(s.wo==='hand') liegt[id]={wo:'hand'}; else if(s.wo==='maul'){ const H=s.wer??HUND; liegt[id]={wo:'raum', ort:H.ort, x:H.x, z:H.z}; } if(s.voll) (liegt[id]??={wo:'kiste'}).voll=s.voll; }
  const {w,h,d} = gassi?.sichtWar ?? pinsel.alteSicht ?? badSicht ?? (nah?vorSicht:sicht); stand.haus.wo={ort, ich:{x:ich.x, z:ich.z, w:ich.w}, sicht:{w,h,d}, lage:lage?.id??null, spielzeug:liegt};
  for(const {tier,HUND,hunde} of rudel){ const p=HUND.platz?.vor??HUND; tier.wo={ort:HUND.ort, x:p.x, z:p.z, w:HUND.w, schlaf: ['schlafen','tief'].includes(hunde.name) ? HUND.will??HUND.platz?.art??null : null}; }
  return stand.speichere(); }
/* alles wieder dorthin, wo es war */
function zurueck(){
  const liegt=Object.entries(W0.spielzeug||{});
  if([W0.ort, ...rudel.map(q=>q.war?.ort), ...liegt.map(([,q])=>q.ort)].some(o=>BAUER[o]&&o!=='wohnen')) Object.keys(BAUER).forEach(baue);     // sonst findet der Hund den Weg nicht
  betrete(BAUER[W0.ort]?W0.ort:'wohnen');
  rudel.forEach((q,i)=>{ const D=q.war, H=q.HUND; if(D&&BAUER[D.ort]){ Object.assign(H,{ort:D.ort, x:zahl(D.x,H.x), z:zahl(D.z,H.z), w:zahl(D.w,H.w)}); baue(D.ort).frei(H,HUNDBREIT); }
    const eng=(x,z)=>rudel.slice(0,i).some(o=>o.HUND.ort===H.ort&&Math.hypot(o.HUND.x-x,o.HUND.z-z)<0.8); if(i&&eng(H.x,H.z)) Object.assign(H, baue(H.ort).punkt(H.x,H.z,3,(x,z)=>!eng(x,z))??{}); });      // nicht zwei an derselben Stelle
  for(const [id,q] of liegt){ const s=spielzeug.D[id]; if(!s) continue; if(id==='kong'&&LECKERLI[q.voll]) spielzeug.fuelle(s,q.voll,KONGFARBE[q.voll]);
    if(q.wo==='hand') spielzeug.nimm(s);
    else if(BAUER[q.ort]&&Number.isFinite(q.x+q.z)){ const p={x:q.x, z:q.z}; baue(q.ort).frei(p,s.weit); spielzeug.inRaum(s,q.ort,p.x,s.r+0.024,p.z); if(q.q?.length===4) s.obj.quaternion.fromArray(q.q); s.liegt=true; } }
  if(zu(ort,ich.x,ich.z,RI-0.08)) Object.assign(ich, hier.punkt(ich.x,ich.z,8));      // steht da jetzt ein Möbel?
  matteMalen(); const sitzt=hier.tipp.find(t=>t.pose&&(t.id===W0.lage||t.art===W0.lage)); if(sitzt?.ziehen){ lage=sitzt; Object.assign(ich,{x:sitzt.pose.x,z:sitzt.pose.z,w:sitzt.pose.w}); stuhl=stuhlAblauf(sitzt,ich,{sofort:true, einhaendig:()=>!!spielzeug.hand}); } else if(sitzt){ lage=letzte=sitzt; weit=1; hin=2; } }
setInterval(() => { if(!document.hidden){ pokaleSchauen(); merke(); } }, 3000);
addEventListener('pagehide', merke);
const frisch = () => { if(speicherbar&&stand.veraltet){ location.reload(); return true; } };      // ein anderes Fenster hat weitergespielt: dessen Stand holen
addEventListener('pageshow', frisch); addEventListener('pointerdown', frisch, true);
document.addEventListener('visibilitychange', () => { if(!document.hidden&&frisch()) return; if(document.hidden){ wegSeit=Date.now(); merke(); } else if(wegSeit){ for(const q of rudel) vergeht(q.tier,(Date.now()-wegSeit)/1000); wegSeit=0; } });
const pfoten = pfotenMenue({stand, merke, tiere, waehle:t=>nimmDran(eintrag(t),true), rufe:t=>{ const q=eintrag(t); if(schlaeft(t)) return meldung(heisst(q)+' schläft tief'); nimmDran(q,true); q.hunde?.druck('rufen'); }, auf:()=>{ los(); menuesZu(); }});
const tasche = taschenMenue({haus:stand.haus, merke, bildVon:id=>spielzeug.bildVon(id), auf:()=>{ los(); menuesZu(); }}), erklaert = hilfe({mehrere:rudel.length>1, auf:()=>{ los(); menuesZu(); }});
/* ---------- Pinsel-Modus: alles hält an, Mädchen und Hund gehen kurz raus; danach stehen beide irgendwo, wo Platz ist ---------- */
let davor=null;      // wo sie stand, als der Pinsel aufging
const pinsel = pinselModus({rd, kamera, sicht, ziel, moebel, raeume:()=>zimmerAlle, ort:()=>ort, neuesLicht, merke, meldung, wechsle:n=>{ betrete(n); const s=n===davor.ort?davor:hier.spawn; ich.x=s.x; ich.z=s.z; ich.w=s.w; },
  anfang(){ if(!bereit||wechsel) return false; los(); nahAn(false); bade.weg(); buerste.weg(); trainingEnde(); menuesZu(); schenk.ab(); gebe.ab(); wisch.ab(); streu.ab(); stuhlWeg(); davor={ort, x:ich.x, z:ich.z, w:ich.w}; gang=lage=letzte=null; weit=hin=0; for(const q of rudel){ q.hunde.pause(); q.stimme.still(); } for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo==='raum'&&!s.liegt){ s.y=s.r+0.024; s.liegt=true; s.vx=s.vy=s.vz=0; s.obj.position.y=s.y; } }      // nichts bleibt in der Luft hängen
    figur.objekt.visible=false; for(const q of rudel) q.welpe.objekt.visible=false; if(spielzeug.hand) spielzeug.hand.obj.visible=false; Object.keys(BAUER).forEach(baue); return true; },
  ende(){ platzMachen(); if(spielzeug.hand) spielzeug.hand.obj.visible=true; if(musikAus()===null&&radio.an) radio.aus(); ziel.set(ich.x,0.8,ich.z); merke(); }});
window.__spiel = {plan, werWahl, zeigPokal, pokaleSchauen, tasche, laute, get stimme(){ return stimme; }, rudel, get dran(){ return dran; }, nimmDran, stand, merke, moebel, wanne, laden, radioWahl, schenk, fuelle, gebe, wisch, leckerli, einstecken, putzen, wecken, baden, get bade(){ return bade; }, buersten, get buerste(){ return buerste; }, trainieren, get training(){ return training; }, get wett(){ return wett; }, get gassi(){ return gassi; }, tuerMenue, schrankWahl, zurTuer, napfWahl, blick, get fell(){ return fell; }, get traum(){ return dran.traum; }, setzHin, pinsel, neuesLicht, get hunde(){ return hunde; }, get welpe(){ return welpe; }, spielzeug, nahAn, streicheln, get streichel(){ return streichel; }, get HUND(){ return HUND; }, ich, sicht, ziel, bildschritt, rd, szene, baue, betrete, zimmerAlle, lichtFertig, tasten, joy, radio, treffer, get lage(){ return lage; }, get stuhl(){ return stuhl; }, get gang(){ return gang; }, get nah(){ return nah; }, get ort(){ return ort; }, get figur(){ return figur; }};
zurueck();
let bilder=0; rd.setAnimationLoop(() => { const t=performance.now(), dt=Math.min(0.05,(t-vorher)/1000); vorher=t; if(!bereit||window.__halt) return; bildschritt(dt); if(++bilder===2) window.__start?.fertig(); hintergrund(pinsel.an&&!pinsel.zieht?10:5); });      // solange er lädt, wird nichts gemalt, das man eh nicht sieht
