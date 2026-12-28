import * as THREE from 'three';
import {zeit} from './bau.js';
import {backe} from './licht.js';
import {lichter} from './lichter.js';
import {baueRaum} from './raum.js';
import {baueRadio} from './radio.js';
import {baueBad} from './bad.js';
import {baueKueche} from './kueche.js';
import {baueSchlaf} from './schlaf.js';
import {einrichtung, frei, zu as zuIm} from './moebel.js';
import {pinselModus} from './pinsel.js';
import {stuhlAblauf} from './stuhl.js';
import {ladeFigur} from './figur.js';
import {ladeHund} from './hund.js';
import {hundAktion, GR, R as HUNDBREIT} from './aktion.js';
import {spielstand, vergeht} from './stand.js';
import {pfotenMenue} from './pfote.js';
import {spielzeugKiste} from './spielzeug.js';
import {draussen} from './garten.js';

const $ = id => document.getElementById(id);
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
const stand = spielstand(), moebel = einrichtung({raeume:()=>zimmerAlle, gemerkt:stand.haus.zimmer.moebel ??= {}});
const BAUER = {wohnen:baueRaum, kueche:baueKueche, schlaf:baueSchlaf, bad:baueBad}, zimmerAlle = {}, backen = [];
function baue(n){ if(zimmerAlle[n]) return zimmerAlle[n]; const z=BAUER[n](szene); z.name=n; z.haus.visible=false; z.frei=(p,r)=>frei(z,p,r);
  for(const g of Object.values(z.wand)) g.traverse(m => { if(m.isMesh) m.castShadow = false; });       // Wände werfen keine Schatten, sonst liegt das halbe Zimmer im Dunkeln
  zimmerAlle[n]=z; moebel.richteEin(z); neuesLicht(z); return z; }
function neuesLicht(z,ohne){ z.licht=backe(z,ohne); if(!backen.includes(z)) backen.push(z); }      // läuft im Hintergrund, ohne: das Stück, das gerade verschoben wird
function lichtFertig(z){ if(z.licht){ for(const _ of z.licht); z.licht=null; } z.hell=true; }
function hintergrund(ms){ const t=performance.now(); while(performance.now()-t<ms){ const z=backen[0]; if(!z){ const n=Object.keys(BAUER).find(n=>!zimmerAlle[n]); if(n&&bereit&&!wechsel) baue(n); return; } if(!z.licht||z.licht.next().done){ z.licht=null; z.hell=true; backen.shift(); return; } } }
let bereit = false;
baue('wohnen'); lichtFertig(zimmerAlle.wohnen); backen.length=0;
const RADIO = moebel.alle.radio, radio = baueRadio(moebel.hol(RADIO));

let ort='wohnen', hier=zimmerAlle.wohnen;
const meinHund = stand.hund, W0 = stand.haus.wo || {}, D0 = meinHund.wo, zahl = (v,sonst) => Number.isFinite(v) ? v : sonst;
if(stand.haus.wo) vergeht(meinHund.zustand, (Date.now()-stand.haus.stand)/1000);
const warm = window.claude?.hot?.data || {}, S0=hier.start;
const ich = {x:warm.x??zahl(W0.ich?.x,S0.x), z:warm.z??zahl(W0.ich?.z,S0.z), w:warm.w??zahl(W0.ich?.w,S0.w)};
const sicht = {w:warm.sw??zahl(W0.sicht?.w,0.66), h:warm.sh??zahl(W0.sicht?.h,0.50), d:warm.sd??zahl(W0.sicht?.d,6.9)};
const HUND = {x:-0.55, z:-0.45, y:0.022, w:0.6, v:0, geh:0, ort:'wohnen', platz:null};

/* ---------- Laufen und Anstoßen (gerechnet wird in moebel.js) ---------- */
const RI = 0.26, winkel = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const zu = (n,x,z,r) => zuIm(zimmerAlle[n],x,z,r);

/* ---------- Spielzeug, Hund, Figur ---------- */
let meldeT=0; const meldung = t => { const m=$('meldung'); m.textContent=t; m.style.opacity=1; meldeT=2.2; };
moebel.hol(moebel.alle.kiste); const kistenOrt = () => moebel.ortVon(moebel.alle.kiste);
const spielzeug = spielzeugKiste({raeume:()=>zimmerAlle, stueck:moebel.alle.kiste, kistenOrt, ich, ichOrt:()=>ort, zu, meldung, rd, haelt:()=>figur?.hand});
let figur=null, welpe=null, hunde=null, nah=false, vorSicht=null;
let stuhl=null;      // läuft, solange sie sich auf einen herangeschobenen Stuhl setzt, dort sitzt oder aufsteht
let lage=null, letzte=null, weit=0, gang=null, hin=0;      // hin: Sekunden im Ablauf Hinsetzen → Hinlegen
const klemm = x => Math.max(0,Math.min(1,x)), glatt = x => { x=klemm(x); return x*x*(3-2*x); };       // lage: wo sie sitzt/liegt · weit: 0 steht … 1 sitzt/liegt · gang: sie läuft von selbst wohin
const menue = $('hundmenu'); let menueSeit=0;
const hundKnopf = $('hundknopf');
function nahAn(an){ if(an===nah) return; if(an && HUND.ort!==ort){ meldung('Dein Welpe ist gerade '+WO[HUND.ort]+' 🐾'); return; } nah=an; hundKnopf.hidden=!an; menue.querySelector('[data-tun=ansehen]').hidden=an;
  if(an){ vorSicht={...sicht}; sicht.w=HUND.w+0.5; sicht.h=0.2; sicht.d=2.2; } else Object.assign(sicht, vorSicht); }
hundKnopf.addEventListener('click', () => nahAn(false));
menue.addEventListener('click', e => { const b=e.target.closest('button'); if(!b||(e.isTrusted&&performance.now()-menueSeit<350)) return;      // derselbe Fingertipp klickt sonst gleich mit
  menue.hidden=true; if(b.dataset.tun==='ansehen') nahAn(true); else meldung({streicheln:'Streicheln kommt bald 🐾', trainieren:'Trainieren kommt bald 🐾'}[b.dataset.tun]); });
const WO={wohnen:'im Wohnzimmer',kueche:'in der Küche',bad:'im Bad',schlaf:'im Schlafzimmer'};
const stuhlWeg = () => { if(stuhl){ moebel.setze(stuhl.q.s); stuhl=null; } };
function betrete(name){ stuhlWeg(); lage=letzte=gang=null; weit=hin=0; menue.hidden=true; hier=baue(name); ort=name; garten.haus(hier.B,hier.T); if(!hier.hell){ lichtFertig(hier); backen.splice(backen.indexOf(hier),1); } for(const n in zimmerAlle) zimmerAlle[n].haus.visible = n===name; }
window.claude?.hot?.snapshot?.(() => ({x:ich.x, z:ich.z, w:ich.w, sw:(nah?vorSicht:sicht).w, sh:(nah?vorSicht:sicht).h, sd:(nah?vorSicht:sicht).d}));
const fehlt = (was) => e => { $('lade').hidden=false; $('lade').textContent = was+' konnte nicht geladen werden. Bitte die Seite neu öffnen.'; console.error(e); };
Promise.all([ladeFigur().then(f => { figur=f; szene.add(f.objekt); }).catch(fehlt('Die Figur')),
  ladeHund().then(h => { welpe=h; h.objekt.scale.setScalar(GR); zimmerAlle[HUND.ort].haus.add(h.objekt); hunde=hundAktion({hund:h.objekt, bewege:h.bewege, tor:h.tor, K:h.K, HUND, ich, raeume:()=>zimmerAlle, ichOrt:()=>ort, zu, spielzeug, nah:()=>nah, meldung, besetzt:()=>lage?.id??gang?.id, zustand:meinHund.zustand}); if(D0?.schlaf) hunde.mach('schlafen',D0.schlaf); }).catch(fehlt('Dein Welpe'))
]).then(() => { if(figur&&welpe){ $('lade').hidden=true; speicherbar=true; pfoten.abholen(); if(stand.gesperrt) meldung(stand.gesperrt); } bereit=true; window.__spiel.bereit=true; });

/* ---------- Steuerung: links laufen (der Stick entsteht unsichtbar unter dem Daumen), rechts die Kamera drehen, zwei Finger zoomen ---------- */
const tipp = $('tipp'), joy = {x:0, y:0}, tasten = {}, finger = new Map(), STICK=48, SCHWELLE=10; let abstand = 0;
const cv = rd.domElement, strahl = new THREE.Raycaster(), box = new THREE.Box3(), ball = new THREE.Sphere(), V = new THREE.Vector3();
const los = () => { for(const f of finger.values()){ f.rolle='tot'; f.tipp=false; } joy.x=joy.y=0; };
const zoom = k => { sicht.d = THREE.MathUtils.clamp(sicht.d*k, nah?1.1:2.6, 11); };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if(pinsel.an) return pinsel.runter(e);
  const x=e.clientX, y=e.clientY, t=performance.now(), halb = x<innerWidth/2 ? 'lauf' : 'dreh', a=[...finger.values()].find(f=>f.rolle!=='tot');
  const f={x, y, x0:x, y0:y, t, halb, rolle:halb, tipp:true, menue:!menue.hidden, sw:sicht.w, sh:sicht.h}; menue.hidden=true;
  if([...finger.values()].filter(f=>f.rolle!=='tot').length>1) f.rolle='tot';
  else if(a){     // zoomen: beide in derselben Hälfte oder gleichzeitig aufgesetzt. Sonst läuft der eine Daumen, der andere dreht.
    if((a.tipp && (a.halb===halb || t-a.t<150)) || (a.rolle==='dreh' && halb==='dreh')){ a.rolle=f.rolle='zoom'; a.tipp=f.tipp=false; joy.x=joy.y=0; abstand=0; }
    else if(a.halb===halb) f.rolle='tot'; }
  finger.set(e.pointerId,f); if(spielzeug.hand) setTimeout(()=>{ if(finger.get(e.pointerId)===f && f.rolle==='lauf' && !f.tipp) stock(f); }, WARTEN+10); });
const WARTEN=220, hoch = (wx,wy) => -wy > Math.abs(wx)*0.5;      // Wisch nach oben (auch schräg) wirft
const stock = f => { const wx=f.x-f.x0, wy=f.y-f.y0, l=Math.hypot(wx,wy), k = l<SCHWELLE ? 0 : 1/Math.max(STICK,l); joy.x=wx*k; joy.y=wy*k; };
cv.addEventListener('pointermove', e => { if(pinsel.an) return pinsel.zieh(e); const f=finger.get(e.pointerId); if(!f) return; const dx=e.clientX-f.x, dy=e.clientY-f.y; f.x=e.clientX; f.y=e.clientY;
  const wx=f.x-f.x0, wy=f.y-f.y0, l=Math.hypot(wx,wy); if(l>SCHWELLE) f.tipp=false;
  const vielleicht = spielzeug.hand && performance.now()-f.t<WARTEN && hoch(wx,wy);      // kann noch ein Wurf werden: erst mal nicht laufen oder drehen
  if(f.rolle==='lauf'){ if(!vielleicht) stock(f); }
  else if(f.rolle==='dreh' && !vielleicht){ sicht.w -= dx*0.0065; sicht.h = THREE.MathUtils.clamp(sicht.h+dy*0.005, nah?0.02:0.16, 1.3); }
  else if(f.rolle==='zoom'){ const [p,q]=[...finger.values()].filter(g=>g.rolle==='zoom'); if(q){ const d=Math.hypot(p.x-q.x,p.y-q.y); if(abstand) zoom(abstand/d); abstand=d; } }
  if(!f.tipp) tipp.style.opacity=0; });
cv.addEventListener('pointerup', e => { const f=finger.get(e.pointerId); if(!f||wechsel||pinsel.an) return; const dauer=performance.now()-f.t, wx=e.clientX-f.x0, wy=e.clientY-f.y0, l=Math.hypot(wx,wy);
  if(f.tipp){ if(dauer<400) getippt(e.clientX,e.clientY,f.menue); }
  else if(spielzeug.hand && !nah && (f.rolle==='lauf'||f.rolle==='dreh') && dauer<320 && l>45 && hoch(wx,wy)){ sicht.w=f.sw; sicht.h=f.sh; werfen(wx,wy,l); } });
for(const n of ['pointerup','pointercancel','lostpointercapture']) cv.addEventListener(n, e => { if(pinsel.an) pinsel.hoch(e); const f=finger.get(e.pointerId); if(!f) return; finger.delete(e.pointerId);
  if(f.rolle==='lauf') joy.x=joy.y=0; if(f.rolle==='zoom'){ abstand=0; for(const g of finger.values()) if(g.rolle==='zoom') g.rolle='tot'; } });
cv.addEventListener('wheel', e => { e.preventDefault(); (pinsel.an?pinsel.zoom:zoom)(1+e.deltaY*0.001); }, {passive:false});
addEventListener('keydown', e => { if(e.target.tagName==='INPUT') return; tasten[e.code]=true; if(e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { tasten[e.code]=false; });
addEventListener('blur', () => { for(const k in tasten) tasten[k]=false; los(); });

/* ---------- Antippen: die Kästen drehen sich mit ihrem Möbel ---------- */
const innen = new THREE.Ray(), drehung = new THREE.Matrix4();
function treffer(x,y){ strahl.setFromCamera(new THREE.Vector2(x/innerWidth*2-1, 1-y/innerHeight*2), kamera);
  if(ort===kistenOrt() && strahl.intersectObject(spielzeug.griff).length) return {art:'kiste'};
  let best=null, bd=1e9; for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo!=='raum'||s.ort!==ort) continue; const d=strahl.ray.distanceToPoint(V.set(s.x,s.y,s.z)), r=0.10+0.022*kamera.position.distanceTo(V); if(d<r&&d<bd){ bd=d; best={art:'spielzeug', id}; } } if(best) return best;
  if(welpe && HUND.ort===ort){ const p=welpe.objekt.position; ball.set(V.set(p.x,p.y+0.24,p.z),0.34); if(strahl.ray.intersectsSphere(ball)) return {art:'hund'}; welpe.K.kopf.getWorldPosition(ball.center); ball.radius=0.22; if(strahl.ray.intersectsSphere(ball)) return {art:'hund'}; }
  for(const q of hier.tipp){ const [a,b,c,d,e,f]=q.box, an_=q.s.lage.wand||q.s.lage.sims; if(an_&&!hier.wand[an_].visible) continue; box.min.set(a,b,c); box.max.set(d,e,f); innen.copy(strahl.ray).applyMatrix4(drehung.copy(q.s.g.matrixWorld).invert()); if(innen.intersectBox(box,V)){ const w=V.distanceTo(innen.origin); if(w<bd){ bd=w; best=q; } } } return best; }
function funke(x,y){ const f=$('funke'); f.style.left=x+'px'; f.style.top=y+'px'; f.classList.remove('los'); void f.offsetWidth; f.classList.add('los'); }
function geheZu(spot, w, dann, id){ lage=null; nahAn(false); const weg = hunde?.weg(ort,ich,spot) ?? []; if(!weg.length) weg.push(spot); gang={weg, ziel:spot, w, dann, id, hak:0}; }
function setzHin(q){ geheZu(q.steh, (q.kante??q.pose).w, ()=>{ lage=q; if(q.ziehen) stuhl=stuhlAblauf(q,ich,{einhaendig:()=>!!spielzeug.hand}); else letzte=q; }, q.id); hunde?.weiche(q.id); }
/* ---------- Spielzeug: wischen wirft (je länger, desto weiter), auf den Boden tippen legt hin ---------- */
function werfen(wx,wy,l){ const c=Math.cos(sicht.w), s=Math.sin(sicht.w), w=Math.atan2(wx*c+wy*s, -wx*s+wy*c); gang=null; ich.w=w;
  const t=spielzeug.wurf(w, THREE.MathUtils.clamp((l-30)/70, 0.7, 5.5)); if(t) spielzeug.beimWurf?.(t); tipp.style.opacity=0; }
function ablegen(){ const t=spielzeug.hand, {origin:o, direction:r}=strahl.ray; if(!t||nah||r.y>-0.05) return; const p={x:o.x-r.x*o.y/r.y, z:o.z-r.z*o.y/r.y};
  if(Math.abs(p.x)>hier.B-0.05||Math.abs(p.z)>hier.T-0.05) return; hier.frei(p,t.r+0.05); tipp.style.opacity=0;
  const dx=p.x-ich.x, dz=p.z-ich.z, d=Math.hypot(dx,dz), w=Math.atan2(dx,dz), tu=()=>{ if(spielzeug.hand!==t) return; spielzeug.leg(p); spielzeug.beimLeg?.(); };
  if(!lage && d<0.9){ if(d>0.1) ich.w=w; tu(); } else geheZu({x:p.x-dx/d*0.45, z:p.z-dz/d*0.45}, w, tu); }      // weiter weg: sie geht hin
function getippt(x,y,menueWar){ const q=treffer(x,y); if(!q) return ablegen(); if(!q.art) return; tipp.style.opacity=0;
  if(q.art==='kiste'){ los(); spielzeug.tippKiste(); }
  else if(q.art==='spielzeug') spielzeug.tippSpielzeug(q.id);
  else if(q.art==='hund'){ if(!menueWar){ menue.hidden=false; menueSeit=performance.now(); menueSetzen(); } }
  else if(q.sitz){ if(lage?.id===q.id) return; if(!q.pose) return meldung('Da komme ich gerade nicht hin 🐾'); funke(x,y); setzHin(q); }
  else if(q.art==='radio'){ radio.wecke();       // der Ton muss direkt beim Fingertipp geweckt werden, sonst bleibt das iPhone stumm
    const schalte=()=>{ funke(x,y); radio.schalte(); }; RADIO.g.getWorldPosition(V); const p=lage||Math.hypot(V.x-ich.x,V.z-ich.z)<1.6 ? null : moebel.bei(hier,RADIO); if(!p){ gang=null; schalte(); } else geheZu(p, p.w, schalte); }
  else if(q.art==='wanne'){ const w=wanne(); if(w.leer) return meldung('Baden kommt bald 🛁'); if(w.z.laeuft<0) return;      // sie muss es selbst ablassen
    const lass=()=>{ funke(x,y); w.ab(); }, p=lage?null:moebel.bei(hier,WANNE,0.85); if(p) geheZu(p, p.w, lass); else lass(); }
  else if(hunde){ if(!hunde.da) meldung('Dein Welpe ist gerade '+WO[HUND.ort]+' 🐾'); else { funke(x,y); hunde.druck(q.art,q.id); } } }
function menueSetzen(){ if(menue.hidden) return; if(!welpe||HUND.ort!==ort){ menue.hidden=true; return; }
  V.copy(welpe.objekt.position); V.y+=0.74; V.project(kamera); const x=(V.x+1)/2*innerWidth; let y=(1-V.y)/2*innerHeight;
  if(figur?.objekt.visible){ V.copy(figur.objekt.position); V.y+=1.45; V.project(kamera); if(Math.abs((V.x+1)/2*innerWidth-x)<140) y=Math.min(y,(1-V.y)/2*innerHeight-6); }      // nicht über ihr Gesicht legen
  menue.style.transform=`translate(${THREE.MathUtils.clamp(x,104,innerWidth-104)}px,${THREE.MathUtils.clamp(y,120,innerHeight-170)}px) translate(-50%,-100%)`; }
function groesse(){ const w=innerWidth, h=innerHeight; rd.setSize(w,h); rd.domElement.style.width='100%'; rd.domElement.style.height='100%'; kamera.aspect=w/h; kamera.fov = w<h ? 52 : 40; kamera.updateProjectionMatrix(); }
addEventListener('resize', groesse); groesse();

/* ---------- durch die Tür ---------- */
const ziel = new THREE.Vector3(ich.x, 0.8, ich.z), Z1 = new THREE.Vector3(), dunkel = $('dunkel');
let vorher = performance.now(), wechsel = null, warte = false;      // warte: erst den Kreis loslassen, dann weiterlaufen
function wechseln(dt){ wechsel.t += dt;
  if(!wechsel.drin && wechsel.t>=0.3){ wechsel.drin=true; const von=ort; if(nah) nahAn(false); betrete(wechsel.nach); const s=hier.spawns?.[von] ?? hier.spawn, p=hier.punkt(s.x,s.z,2)??s; ich.x=p.x; ich.z=p.z; ich.w=s.w; sicht.w=s.sw; ziel.set(ich.x,0.8,ich.z); warte=true; vorher=performance.now(); }
  dunkel.style.opacity = Math.max(0, Math.min(1, wechsel.drin ? (0.62-wechsel.t)/0.3 : wechsel.t/0.28));
  if(wechsel.t>=0.65){ wechsel=null; dunkel.style.opacity=0; } }

/* ---------- Badewanne: gibt es erst, wenn das Bad geladen ist. Das Baden (Paket 6) ruft fuelle(), schaum() und ab() ---------- */
const WANNE = moebel.alle.badewanne;
function wanne(dt){ const w=WANNE.g?.userData.wanne; if(!w) return null; const z=stand.haus.wanne; if(w.z!==z) w.z=z; const o=moebel.ortVon(WANNE); if(!o) z.wasser=z.schaum=z.laeuft=0; if(dt!==undefined) w.schritt(dt, zimmerAlle[o]?.fensterLicht); return w; }

let woT=0, flott=1;
function bildschritt(dt){
  zeit.value += dt; wanne(dt); if(pinsel.an){ pinsel.schritt(dt); return zeichne(dt); }
  let x = joy.x + (tasten.KeyD||tasten.ArrowRight?1:0) - (tasten.KeyA||tasten.ArrowLeft?1:0), y = joy.y + (tasten.KeyS||tasten.ArrowDown?1:0) - (tasten.KeyW||tasten.ArrowUp?1:0), l = Math.hypot(x,y), tempo = 0; if(l<=0.12) flott=1;
  if(warte && l<=0.12) warte=false;
  if(l>0.12 && !warte){ gang=null; lage=null; nahAn(false); }
  if(wechsel) wechseln(dt);
  // Ins Bett: erst auf die Kante setzen, kurz sitzen, dann Beine hoch und zurücklehnen. Aufstehen läuft rückwärts.
  const E = letzte?.kante; let setzen, legen;
  if(E){ hin = Math.max(0, Math.min(2, hin+(lage?dt:-dt*1.25))); setzen=klemm(hin/0.7); legen=klemm((hin-0.95)/1.05); weit=glatt(setzen); }
  else weit += ((lage?1:0)-weit)*(1-Math.exp(-6*dt));
  let St=null; if(stuhl){ St=stuhl.schritt(dt,!!lage); ich.x=St.x; ich.z=St.z; ich.w=St.w; tempo=St.tempo; if(St.fertig) stuhlWeg(); }
  const steht = weit<0.15 && !St;      // erst aufstehen, dann loslaufen
  if(l>0.12 && !wechsel && !warte && steht){ if(l>1){ x/=l; y/=l; l=1; }
    const c=Math.cos(sicht.w), s=Math.sin(sicht.w), vx = x*c + y*s, vz = -x*s + y*c, ax=ich.x, az=ich.z; flott += ((l<0.5 ? 0.35+1.8*l : 1.25+2.25*Math.min(1,(l-0.5)/0.35))-flott)*Math.min(1,dt*8); const v=flott/l*dt;      // leicht gedrückt geht sie, ganz gedrückt läuft sie (3,5 m/s)
    ich.x += vx*v; ich.z += vz*v; frei(hier,ich,RI); tempo = dt>0 ? Math.hypot(ich.x-ax, ich.z-az)/dt : 0;
    ich.w += winkel(Math.atan2(vx,vz)-ich.w)*Math.min(1,dt*12);
    for(const t of hier.tueren){ const [nx,nz]=t.n;    // n zeigt durch die Tür nach draußen
      if(Math.abs(nx ? ich.z-t.z : ich.x-t.x)<0.5 && (t.x-ich.x)*nx+(t.z-ich.z)*nz<0.5 && vx*nx+vz*nz>0.35*l) wechsel={t:0, nach:t.nach}; }
    const ht=hier.haustuer; if(ht && Math.hypot(ht.x-ich.x,ht.z-ich.z)<0.62 && vx*ht.n[0]+vz*ht.n[1]>0.5*l){ if(meldeT<=0) meldung('Nach draußen geht es bald 🌳'); } }
  else if(gang && !wechsel && steht){ const z=gang.weg[0];      // angetippt: sie geht selbst hin und dreht sich richtig herum
    if(z){ const dx=z.x-ich.x, dz=z.z-ich.z, d=Math.hypot(dx,dz); if(d<(gang.weg.length>1?0.18:0.04)) gang.weg.shift();
      else { const s=Math.min(d,1.2*dt), ax=ich.x, az=ich.z; ich.x+=dx/d*s; ich.z+=dz/d*s; frei(hier,ich,RI); const m=Math.hypot(ich.x-ax,ich.z-az); tempo = dt>0 ? m/dt : 0; ich.w+=winkel(Math.atan2(dx,dz)-ich.w)*Math.min(1,dt*10); if((gang.hak = m<s*0.4 ? gang.hak+dt : 0)>0.5) gang.weg.length=0; } }
    else if(Math.hypot(gang.ziel.x-ich.x, gang.ziel.z-ich.z)>0.6){ gang=null; meldung('Da komme ich gerade nicht hin 🐾'); }
    else { const d=winkel(gang.w-ich.w); if(Math.abs(d)>0.1) ich.w+=d*Math.min(1,dt*10); else { const g=gang; gang=null; ich.w=g.w; g.dann(); } } }
  const P=letzte?.pose; let S=P; if(E){ const l=glatt(legen); S={x:E.x+(P.x-E.x)*l, z:E.z+(P.z-E.z)*l, w:E.w+winkel(P.w-E.w)*l}; }
  const fx = S ? ich.x+(S.x-ich.x)*weit : ich.x, fz = S ? ich.z+(S.z-ich.z)*weit : ich.z, fw = S ? ich.w+winkel(S.w-ich.w)*weit : ich.w;
  let schau; const ha=welpe?.K.kopf.getObjectByName('augen'); if(ha && HUND.ort===ort){ const dx=HUND.x-fx, dz=HUND.z-fz, d=Math.hypot(dx,dz);     // Hund in der Nähe und nicht hinter ihr: Ziel sind seine Augen
    if(d<2.0 && d>0.15 && Math.abs(winkel(Math.atan2(dx,dz)-fw))<2.2){ if(!ha.geometry.boundingBox) ha.geometry.computeBoundingBox(); ha.updateWorldMatrix(true,false); schau=ha.localToWorld(ha.geometry.boundingBox.getCenter(SCHAU)); } }
  if(figur){ const t=hier.hoeheBei(ich.x,ich.z); figur.objekt.position.set(fx,figur.objekt.position.y+(t*(1-weit)-figur.objekt.position.y)*Math.min(1,dt*14),fz); figur.objekt.rotation.y=fw; figur.animiere(dt,tempo,fw,{haelt:!!spielzeug.hand, haltung:lage?.pose.haltung, sitz:P?.sitz, knie:E?1:P?.knie, setzen, legen, schau, ...St?.o}); figur.objekt.visible=!nah; }
  if(P && !lage && weit<0.002) letzte=null;
  spielzeug.schritt(dt); hunde?.schritt(dt);
  if(nah && HUND.ort!==ort) nahAn(false);
  ziel.lerp(nah ? Z1.set(HUND.x, HUND.y+0.40, HUND.z) : Z1.set(fx, 0.8, fz), Math.min(1,dt*6));
  if((woT-=dt)<0 && hunde){ woT=0.35; const w=$('wo'), t='🐾 '+(hunde.da ? hunde.text : hunde.text+' · '+WO[HUND.ort]); if(w.textContent!==t) w.textContent=t; w.hidden=false; }
  zeichne(dt); }
function zeichne(dt){
  if(meldeT>0 && (meldeT-=dt)<=0) $('meldung').style.opacity=0;
  const f = Math.cos(sicht.h)*sicht.d; kamera.position.set(ziel.x+Math.sin(sicht.w)*f, ziel.y+Math.sin(sicht.h)*sicht.d, ziel.z+Math.cos(sicht.w)*f); kamera.lookAt(ziel); kamera.updateMatrixWorld(); menueSetzen(); radio.schritt(dt, ort===moebel.ortVon(RADIO));
  const {B,T,wand} = hier;                               // Wand weg, sobald die Kamera dahinter steht
  wand.links.visible = kamera.position.x > -B+0.3; wand.rechts.visible = kamera.position.x < B-0.3; wand.hinten.visible = kamera.position.z > -T+0.3; wand.vorne.visible = kamera.position.z < T-0.3;
  if(!window.__ohneBild) rd.render(szene, kamera);
}
/* ---------- Spielstand: alle paar Sekunden und immer, wenn die App in den Hintergrund geht ---------- */
let speicherbar=false, wegSeit=0;          // erst speichern, wenn alles geladen ist, sonst überschreibt der Start den Stand
function merke(){ if(!speicherbar) return false;
  const liegt={}; for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo==='raum') liegt[id]={wo:'raum', ort:s.ort, x:s.x, z:s.z, q:s.obj.quaternion.toArray()}; else if(s.wo==='hand') liegt[id]={wo:'hand'}; else if(s.wo==='maul') liegt[id]={wo:'raum', ort:HUND.ort, x:HUND.x, z:HUND.z}; }
  const {w,h,d} = pinsel.alteSicht ?? (nah?vorSicht:sicht); stand.haus.wo={ort, ich:{x:ich.x, z:ich.z, w:ich.w}, sicht:{w,h,d}, lage:lage?.id??null, spielzeug:liegt};
  const p=HUND.platz?.vor??HUND; meinHund.wo={ort:HUND.ort, x:p.x, z:p.z, w:HUND.w, schlaf: hunde.name==='schlafen' ? HUND.will??HUND.platz?.art??null : null};
  return stand.speichere(); }
/* alles wieder dorthin, wo es war */
function zurueck(){
  const liegt=Object.entries(W0.spielzeug||{});
  if([W0.ort, D0?.ort, ...liegt.map(([,q])=>q.ort)].some(o=>BAUER[o]&&o!=='wohnen')) Object.keys(BAUER).forEach(baue);     // sonst findet der Hund den Weg nicht
  betrete(BAUER[W0.ort]?W0.ort:'wohnen');
  if(D0&&BAUER[D0.ort]){ Object.assign(HUND,{ort:D0.ort, x:zahl(D0.x,HUND.x), z:zahl(D0.z,HUND.z), w:zahl(D0.w,HUND.w)}); baue(D0.ort).frei(HUND,HUNDBREIT); }
  for(const [id,q] of liegt){ const s=spielzeug.D[id]; if(!s) continue;
    if(q.wo==='hand') spielzeug.nimm(s);
    else if(BAUER[q.ort]&&Number.isFinite(q.x+q.z)){ const p={x:q.x, z:q.z}; baue(q.ort).frei(p,s.r); spielzeug.inRaum(s,q.ort,p.x,s.r+0.024,p.z); if(q.q?.length===4) s.obj.quaternion.fromArray(q.q); s.liegt=true; } }
  if(zu(ort,ich.x,ich.z,RI-0.08)) Object.assign(ich, hier.punkt(ich.x,ich.z,8));      // steht da jetzt ein Möbel?
  const sitzt=hier.tipp.find(t=>t.pose&&(t.id===W0.lage||t.art===W0.lage)); if(sitzt?.ziehen){ lage=sitzt; Object.assign(ich,{x:sitzt.pose.x,z:sitzt.pose.z,w:sitzt.pose.w}); stuhl=stuhlAblauf(sitzt,ich,{sofort:true, einhaendig:()=>!!spielzeug.hand}); } else if(sitzt){ lage=letzte=sitzt; weit=1; hin=2; } }
setInterval(() => { if(!document.hidden) merke(); }, 3000);
addEventListener('pagehide', merke);
document.addEventListener('visibilitychange', () => { if(document.hidden){ wegSeit=Date.now(); merke(); } else if(wegSeit){ vergeht(meinHund.zustand,(Date.now()-wegSeit)/1000); wegSeit=0; } });
const pfoten = pfotenMenue({stand, merke, rufe:()=>hunde?.druck('rufen'), auf:()=>{ los(); menue.hidden=true; }});
/* ---------- Pinsel-Modus: alles hält an, Mädchen und Hund gehen kurz raus; danach stehen beide irgendwo, wo Platz ist ---------- */
let davor=null;      // wo sie stand, als der Pinsel aufging
const pinsel = pinselModus({rd, kamera, sicht, ziel, moebel, raeume:()=>zimmerAlle, ort:()=>ort, neuesLicht, merke, meldung, wechsle:n=>{ betrete(n); const s=n===davor.ort?davor:hier.spawn; ich.x=s.x; ich.z=s.z; ich.w=s.w; },
  anfang(){ if(!bereit||wechsel) return false; los(); nahAn(false); menue.hidden=true; tipp.style.opacity=0; stuhlWeg(); davor={ort, x:ich.x, z:ich.z, w:ich.w}; gang=lage=letzte=null; weit=hin=0; hunde.pause(); for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo==='raum'&&!s.liegt){ s.y=s.r+0.024; s.liegt=true; s.vx=s.vy=s.vz=0; s.obj.position.y=s.y; } }      // nichts bleibt in der Luft hängen
    figur.objekt.visible=welpe.objekt.visible=false; if(spielzeug.hand) spielzeug.hand.obj.visible=false; Object.keys(BAUER).forEach(baue); return true; },
  ende(){ for(const [o,r] of [[ich,ort],[HUND,HUND.ort]]) if(zu(r,o.x,o.z,RI)) Object.assign(o, zimmerAlle[r].punkt(o.x,o.z,9)??{}); if(spielzeug.hand) spielzeug.hand.obj.visible=true;
    for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo==='raum') s.liegt=false; } if(moebel.ortVon(RADIO)===null&&radio.an) radio.schalte(); ziel.set(ich.x,0.8,ich.z); merke(); }});
window.__spiel = {stand, merke, moebel, wanne, setzHin, pinsel, neuesLicht, get hunde(){ return hunde; }, get welpe(){ return welpe; }, spielzeug, nahAn, HUND, ich, sicht, ziel, bildschritt, rd, szene, baue, betrete, zimmerAlle, lichtFertig, tasten, joy, radio, treffer, get lage(){ return lage; }, get stuhl(){ return stuhl; }, get gang(){ return gang; }, get nah(){ return nah; }, get ort(){ return ort; }, get figur(){ return figur; }};
zurueck();
rd.setAnimationLoop(() => { const t=performance.now(), dt=Math.min(0.05,(t-vorher)/1000); vorher=t; if(!window.__halt){ bildschritt(dt); if(bereit) hintergrund(pinsel.an&&!pinsel.zieht?10:5); } });
