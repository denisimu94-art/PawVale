import * as THREE from 'three';
import {zeit} from './bau.js';
import {backe} from './licht.js';
import {lichter} from './lichter.js';
import {baueRaum} from './raum.js';
import {baueBad} from './bad.js';
import {baueKueche} from './kueche.js';
import {baueSchlaf} from './schlaf.js';
import {ladeFigur} from './figur.js';
import {ladeHund} from './hund.js';
import {hundAktion, GR} from './aktion.js';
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
const BAUER = {wohnen:baueRaum, kueche:baueKueche, schlaf:baueSchlaf, bad:baueBad}, zimmerAlle = {}, backen = [];
function baue(n){ if(zimmerAlle[n]) return zimmerAlle[n]; const z=BAUER[n](szene); z.name=n; z.haus.visible=false; z.frei=(p,r)=>frei(z,p,r);
  for(const g of Object.values(z.wand)) g.traverse(m => { if(m.isMesh) m.castShadow = false; });       // Wände werfen keine Schatten, sonst liegt das halbe Zimmer im Dunkeln
  z.licht=backe(z); backen.push(z); return zimmerAlle[n]=z; }
function lichtFertig(z){ if(z.licht){ for(const _ of z.licht); z.licht=null; } }
function hintergrund(ms){ const t=performance.now(); while(performance.now()-t<ms){ const z=backen[0]; if(!z){ const n=Object.keys(BAUER).find(n=>!zimmerAlle[n]); if(n&&bereit&&!wechsel) baue(n); return; } if(!z.licht||z.licht.next().done){ z.licht=null; backen.shift(); return; } } }
let bereit = false;
baue('wohnen'); lichtFertig(zimmerAlle.wohnen); backen.length=0;

let ort='wohnen', hier=zimmerAlle.wohnen;
const warm = window.claude?.hot?.data || {}, S0=hier.start;
const ich = {x:warm.x??S0.x, z:warm.z??S0.z, w:warm.w??S0.w};
const sicht = {w:warm.sw??0.66, h:warm.sh??0.50, d:warm.sd??6.9};
const HUND = {x:-0.55, z:-0.45, y:0.022, w:0.6, v:0, geh:0, ort:'wohnen', platz:null};

/* ---------- Laufen und Anstoßen ---------- */
const RI = 0.26, winkel = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function frei(z, p, R){           // schiebt Figur oder Hund aus Möbeln und Wänden
  p.x = THREE.MathUtils.clamp(p.x, -z.B+R+0.06, z.B-R-0.06); p.z = THREE.MathUtils.clamp(p.z, -z.T+R+0.06, z.T-R-0.06);
  for(let runde=0;runde<2;runde++) for(const h of z.hindernisse){
    if(h.r!==undefined){ const dx=p.x-h.x, dz=p.z-h.z, d=Math.hypot(dx,dz), m=h.r+R; if(d<m && d>1e-4){ p.x=h.x+dx/d*m; p.z=h.z+dz/d*m; } }
    else { const nx=THREE.MathUtils.clamp(p.x,h.x0,h.x1), nz=THREE.MathUtils.clamp(p.z,h.z0,h.z1), dx=p.x-nx, dz=p.z-nz, d=Math.hypot(dx,dz);
      if(d<R){ if(d>1e-4){ p.x=nx+dx/d*R; p.z=nz+dz/d*R; }
        else { const l=p.x-h.x0, r=h.x1-p.x, o=p.z-h.z0, u=h.z1-p.z, m=Math.min(l,r,o,u); if(m===l) p.x=h.x0-R; else if(m===r) p.x=h.x1+R; else if(m===o) p.z=h.z0-R; else p.z=h.z1+R; } } }
    p.x = THREE.MathUtils.clamp(p.x, -z.B+R+0.06, z.B-R-0.06); p.z = THREE.MathUtils.clamp(p.z, -z.T+R+0.06, z.T-R-0.06); }
}
const zu = (n,x,z,r) => { const h=zimmerAlle[n]; if(Math.abs(x)>h.B-r-0.06 || Math.abs(z)>h.T-r-0.06) return true;
  return h.hindernisse.some(o => o.r!==undefined ? Math.hypot(x-o.x,z-o.z)<o.r+r-0.01 : Math.hypot(x-Math.max(o.x0,Math.min(o.x1,x)), z-Math.max(o.z0,Math.min(o.z1,z)))<r-0.01); };

/* ---------- Spielzeug, Hund, Figur ---------- */
let meldeT=0; const meldung = t => { const m=$('meldung'); m.textContent=t; m.style.opacity=1; meldeT=2.2; };
const spielzeug = spielzeugKiste({raeume:()=>zimmerAlle, ich, ichOrt:()=>ort, zu, meldung, rd, haelt:()=>figur?.hand});
let figur=null, welpe=null, hunde=null, nah=false, vorSicht=null;
const hundKnopf = $('hundknopf');
function nahAn(an){ if(an===nah) return; if(an && HUND.ort!==ort){ meldung('Dein Welpe ist gerade '+WO[HUND.ort]+' 🐾'); return; } nah=an; hundKnopf.textContent = an ? 'Zurück' : '🐶 Ansehen';
  if(an){ vorSicht={...sicht}; sicht.w=HUND.w+0.5; sicht.h=0.2; sicht.d=2.2; } else Object.assign(sicht, vorSicht); }
hundKnopf.addEventListener('click', () => nahAn(!nah));
const WO={wohnen:'im Wohnzimmer',kueche:'in der Küche',bad:'im Bad',schlaf:'im Schlafzimmer'};
function betrete(name){ hier=baue(name); ort=name; garten.haus(hier.B,hier.T); if(hier.licht){ lichtFertig(hier); backen.splice(backen.indexOf(hier),1); } for(const n in zimmerAlle) zimmerAlle[n].haus.visible = n===name; hunde?.neuerRaum(); }
window.claude?.hot?.snapshot?.(() => ({x:ich.x, z:ich.z, w:ich.w, sw:(nah?vorSicht:sicht).w, sh:(nah?vorSicht:sicht).h, sd:(nah?vorSicht:sicht).d}));
const fehlt = (was) => e => { $('lade').hidden=false; $('lade').textContent = was+' konnte nicht geladen werden. Bitte die Seite neu öffnen.'; console.error(e); };
Promise.all([ladeFigur().then(f => { figur=f; szene.add(f.objekt); }).catch(fehlt('Die Figur')),
  ladeHund().then(h => { welpe=h; h.objekt.scale.setScalar(GR); zimmerAlle[HUND.ort].haus.add(h.objekt); hunde=hundAktion({hund:h.objekt, bewege:h.bewege, tor:h.tor, K:h.K, HUND, ich, raeume:()=>zimmerAlle, ichOrt:()=>ort, zu, spielzeug, nah:()=>nah, meldung}); hunde.neuerRaum(); }).catch(fehlt('Dein Welpe'))
]).then(() => { if(figur&&welpe) $('lade').hidden=true; bereit=true; window.__spiel.bereit=true; });

/* ---------- Steuerung ---------- */
const stick = $('stick'), knopf = stick.querySelector('i'), tipp = $('tipp');
const joy = {id:null, x:0, y:0}, tasten = {}, finger = new Map(); let abstand = 0, tippStart=null;
const knueppel = e => { const r=stick.getBoundingClientRect(), dx=e.clientX-r.left-r.width/2, dy=e.clientY-r.top-r.height/2, l=Math.hypot(dx,dy), k=l>48?48/l:1;
  joy.x=dx*k/48; joy.y=dy*k/48; knopf.style.transform=`translate(${dx*k}px,${dy*k}px)`; };
const los = () => { joy.id=null; joy.x=joy.y=0; knopf.style.transform=''; };
stick.addEventListener('pointerdown', e => { joy.id=e.pointerId; stick.setPointerCapture(e.pointerId); knueppel(e); tipp.style.opacity=0; });
stick.addEventListener('pointermove', e => { if(e.pointerId===joy.id) knueppel(e); });
stick.addEventListener('pointerup', los); stick.addEventListener('pointercancel', los); stick.addEventListener('lostpointercapture', los);
const cv = rd.domElement, strahl = new THREE.Raycaster();
function getippt(x,y){ strahl.setFromCamera(new THREE.Vector2(x/innerWidth*2-1, 1-y/innerHeight*2), kamera);   // Kiste, Spielzeug oder Hund angetippt?
  if(ort==='wohnen' && strahl.intersectObject(spielzeug.griff).length) return 'kiste';
  const p=new THREE.Vector3(); let best=null, bd=1e9; for(const id in spielzeug.D){ const s=spielzeug.D[id]; if(s.wo!=='raum'||s.ort!==ort) continue; const d=strahl.ray.distanceToPoint(p.set(s.x,s.y,s.z)), weit=0.10+0.022*kamera.position.distanceTo(p); if(d<weit&&d<bd){ bd=d; best=id; } } return best; }
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); finger.set(e.pointerId,[e.clientX,e.clientY]); abstand=0; tippStart=finger.size===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null; });
cv.addEventListener('pointermove', e => { const a=finger.get(e.pointerId); if(!a) return; if(tippStart&&Math.hypot(e.clientX-tippStart.x,e.clientY-tippStart.y)>9) tippStart=null;
  if(finger.size===1){ sicht.w -= (e.clientX-a[0])*0.0065; sicht.h = THREE.MathUtils.clamp(sicht.h+(e.clientY-a[1])*0.005, nah?0.02:0.16, 1.3); }
  finger.set(e.pointerId,[e.clientX,e.clientY]);
  if(finger.size===2){ const [p,q]=[...finger.values()], d=Math.hypot(p[0]-q[0],p[1]-q[1]); if(abstand) sicht.d=THREE.MathUtils.clamp(sicht.d*abstand/d, nah?1.1:2.6, 11); abstand=d; }
  if(!tippStart) tipp.style.opacity=0; });
cv.addEventListener('pointerup', e => { if(tippStart&&performance.now()-tippStart.t<400&&!wechsel){ const w=getippt(e.clientX,e.clientY); if(w==='kiste') spielzeug.tippKiste(); else if(w) spielzeug.tippSpielzeug(w); if(w) tipp.style.opacity=0; } tippStart=null; });
for(const n of ['pointerup','pointercancel','lostpointercapture']) cv.addEventListener(n, e => { finger.delete(e.pointerId); abstand=0; });
cv.addEventListener('wheel', e => { e.preventDefault(); sicht.d=THREE.MathUtils.clamp(sicht.d*(1+e.deltaY*0.001), nah?1.1:2.6, 11); }, {passive:false});
addEventListener('keydown', e => { tasten[e.code]=true; if(e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { tasten[e.code]=false; });
addEventListener('blur', () => { for(const k in tasten) tasten[k]=false; los(); });
function groesse(){ const w=innerWidth, h=innerHeight; rd.setSize(w,h); rd.domElement.style.width='100%'; rd.domElement.style.height='100%'; kamera.aspect=w/h; kamera.fov = w<h ? 52 : 40; kamera.updateProjectionMatrix(); }
addEventListener('resize', groesse); groesse();

/* ---------- durch die Tür ---------- */
const ziel = new THREE.Vector3(ich.x, 0.8, ich.z), Z1 = new THREE.Vector3(), dunkel = $('dunkel');
let vorher = performance.now(), wechsel = null, warte = false;      // warte: erst den Kreis loslassen, dann weiterlaufen
function wechseln(dt){ wechsel.t += dt;
  if(!wechsel.drin && wechsel.t>=0.3){ wechsel.drin=true; const von=ort; if(nah) nahAn(false); betrete(wechsel.nach); const s=hier.spawns?.[von] ?? hier.spawn; ich.x=s.x; ich.z=s.z; ich.w=s.w; sicht.w=s.sw; sicht.h=s.sh; sicht.d=s.sd; ziel.set(ich.x,0.8,ich.z); warte=true; vorher=performance.now(); }
  dunkel.style.opacity = Math.max(0, Math.min(1, wechsel.drin ? (0.62-wechsel.t)/0.3 : wechsel.t/0.28));
  if(wechsel.t>=0.65){ wechsel=null; dunkel.style.opacity=0; } }

let woT=0, lang=0, flott=0.8;
function bildschritt(dt){
  zeit.value += dt;
  let x = joy.x + (tasten.KeyD||tasten.ArrowRight?1:0) - (tasten.KeyA||tasten.ArrowLeft?1:0), y = joy.y + (tasten.KeyS||tasten.ArrowDown?1:0) - (tasten.KeyW||tasten.ArrowUp?1:0), l = Math.hypot(x,y), tempo = 0; if(l<=0.12){ lang=0; flott=0.8; }
  if(warte && l<=0.12) warte=false;
  if(nah && l>0.12) nahAn(false);
  if(wechsel) wechseln(dt);
  if(l>0.12 && !wechsel && !warte){ if(l>1){ x/=l; y/=l; l=1; }
    const c=Math.cos(sicht.w), s=Math.sin(sicht.w), vx = x*c + y*s, vz = -x*s + y*c, ax=ich.x, az=ich.z; lang = l>0.9 ? lang+dt : 0; flott += ((lang>1.2 ? 2.2 : 1.25*l)-flott)*Math.min(1,dt*4); const v=flott/l*dt;      // sie geht gemütlich; wer den Kreis länger ganz drückt, bringt sie ins Traben
    ich.x += vx*v; ich.z += vz*v; frei(hier,ich,RI); tempo = dt>0 ? Math.hypot(ich.x-ax, ich.z-az)/dt : 0;
    ich.w += winkel(Math.atan2(vx,vz)-ich.w)*Math.min(1,dt*12);
    for(const t of hier.tueren){ const [nx,nz]=t.n;    // n zeigt durch die Tür nach draußen
      if(Math.abs(nx ? ich.z-t.z : ich.x-t.x)<0.5 && (t.x-ich.x)*nx+(t.z-ich.z)*nz<0.5 && vx*nx+vz*nz>0.35*l) wechsel={t:0, nach:t.nach}; }
    const ht=hier.haustuer; if(ht && Math.hypot(ht.x-ich.x,ht.z-ich.z)<0.62 && vx*ht.n[0]+vz*ht.n[1]>0.5*l){ if(meldeT<=0) meldung('Nach draußen geht es bald 🌳'); } }
  if(figur){ const t=hier.teppiche?.find(t=>t.rundF?Math.hypot(ich.x-t.x,ich.z-t.z)<t.w/2:Math.abs(ich.x-t.x)<t.w/2&&Math.abs(ich.z-t.z)<t.d/2); figur.objekt.position.set(ich.x,figur.objekt.position.y+((t?t.y-0.002:0)-figur.objekt.position.y)*Math.min(1,dt*14),ich.z); figur.objekt.rotation.y=ich.w; figur.animiere(dt,tempo,ich.w,{haelt:!!spielzeug.hand}); figur.objekt.visible=!nah; }
  spielzeug.schritt(dt); hunde?.schritt(dt);
  if(nah && HUND.ort!==ort) nahAn(false);
  ziel.lerp(nah ? Z1.set(HUND.x, HUND.y+0.40, HUND.z) : Z1.set(ich.x, 0.8, ich.z), Math.min(1,dt*6));
  if((woT-=dt)<0 && hunde){ woT=0.35; const w=$('wo'), t='🐾 '+(hunde.da ? hunde.text : hunde.text+' · '+WO[HUND.ort]); if(w.textContent!==t) w.textContent=t; w.hidden=false; }
  if(meldeT>0 && (meldeT-=dt)<=0) $('meldung').style.opacity=0;
  const f = Math.cos(sicht.h)*sicht.d; kamera.position.set(ziel.x+Math.sin(sicht.w)*f, ziel.y+Math.sin(sicht.h)*sicht.d, ziel.z+Math.cos(sicht.w)*f); kamera.lookAt(ziel);
  const {B,T,wand} = hier;                               // Wand weg, sobald die Kamera dahinter steht
  wand.links.visible = kamera.position.x > -B+0.3; wand.rechts.visible = kamera.position.x < B-0.3; wand.hinten.visible = kamera.position.z > -T+0.3; wand.vorne.visible = kamera.position.z < T-0.3;
  if(!window.__ohneBild) rd.render(szene, kamera);
}
window.__spiel = {get hunde(){ return hunde; }, get welpe(){ return welpe; }, spielzeug, nahAn, HUND, ich, sicht, ziel, bildschritt, rd, szene, baue, betrete, zimmerAlle, lichtFertig, tasten, get ort(){ return ort; }, get figur(){ return figur; }};
betrete('wohnen');
rd.setAnimationLoop(() => { const t=performance.now(), dt=Math.min(0.05,(t-vorher)/1000); vorher=t; if(!window.__halt){ bildschritt(dt); if(bereit) hintergrund(5); } });
