import * as THREE from 'three';
import {baueRaum} from './raum.js';
import {baueBad} from './bad.js';
import {baueKueche} from './kueche.js';
import {baueSchlaf} from './schlaf.js';
import {ladeFigur} from './figur.js';
import {baueHund, hundBewegung} from './hund.js';
import {hundAktion} from './aktion.js';

const rd = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
rd.setPixelRatio(Math.min(devicePixelRatio, 1.75));
rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(rd.domElement);
const szene = new THREE.Scene(); szene.background = new THREE.Color(0xf6e7d2);
const kamera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
szene.add(new THREE.HemisphereLight(0xfffaf0, 0xd9b08c, 1.9));
const sonne = new THREE.DirectionalLight(0xffe4bd, 1.45);
sonne.position.set(-4.5, 9, 3.5); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048,2048); sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.02; sonne.shadow.radius = 4;
Object.assign(sonne.shadow.camera, {left:-8.5,right:8.5,top:8,bottom:-8,near:1,far:24});
szene.add(sonne);

const zimmerAlle = {wohnen:baueRaum(szene), bad:baueBad(szene), kueche:baueKueche(szene), schlaf:baueSchlaf(szene)};
// die Wände werfen keine Schatten, sonst liegt das halbe Zimmer im Dunkeln
for(const z of Object.values(zimmerAlle)) for(const g of Object.values(z.wand)) g.traverse(m => { if(m.isMesh) m.castShadow = false; });
// Der Welpe tapst dir hinterher: er läuft deine Spur nach, so bleibt er nicht an Möbeln hängen
const hund = baueHund(), wau = hundBewegung(hund), HUND = {x:-1.15, z:0.5, w:0.9, v:0, folgt:false};
hund.scale.setScalar(1.2); hund.position.set(HUND.x, 0.022, HUND.z); hund.rotation.y = HUND.w;
let nah = false;                        // Nahansicht vom Hund
const hundKnopf = document.getElementById('hundknopf'); let vorSicht = null;
function nahAn(an){ if(an===nah) return; nah=an; hundKnopf.textContent = an ? 'Zurück' : '🐶 Ansehen';
  if(an){ vorSicht={...sicht}; sicht.w=HUND.w+0.5; sicht.h=0.25; sicht.d=2.3; } else Object.assign(sicht, vorSicht); }
hundKnopf.addEventListener('click', () => nahAn(!nah));
let ort, hier;
function betrete(name){ ort=name; hier=zimmerAlle[name]; hier.haus.add(hund); hunde.neuerRaum(hier); for(const n in zimmerAlle) zimmerAlle[n].haus.visible = n===name; }

const ich = {x:0.2, z:-0.1, w:0.35};
const hunde = hundAktion({hund, wau, HUND, ich, zimmer:()=>hier, frei:(p,r)=>frei(p,r), nah:()=>nah, wohnen:zimmerAlle.wohnen});
const warm = window.claude?.hot?.data || {};
Object.assign(ich, {x:warm.x??ich.x, z:warm.z??ich.z, w:warm.w??ich.w});
const sicht = {w:warm.sw??0.34, h:warm.sh??0.55, d:warm.sd??7.6};
betrete(zimmerAlle[warm.ort]?warm.ort:'wohnen');
window.claude?.hot?.snapshot?.(() => ({ort, x:ich.x, z:ich.z, w:ich.w, sw:(nah?vorSicht:sicht).w, sh:(nah?vorSicht:sicht).h, sd:(nah?vorSicht:sicht).d}));

let figur = null;
ladeFigur().then(f => { figur=f; szene.add(f.objekt); document.getElementById('lade').remove(); })
  .catch(e => { document.getElementById('lade').textContent = 'Die Figur konnte nicht geladen werden. Bitte die Seite neu öffnen.'; console.error(e); });

/* ---------- Steuerung ---------- */
const stick = document.getElementById('stick'), knopf = stick.querySelector('i'), tipp = document.getElementById('tipp');
const joy = {id:null, x:0, y:0}, tasten = {}, finger = new Map(); let abstand = 0;
const knueppel = e => { const r=stick.getBoundingClientRect(), dx=e.clientX-r.left-r.width/2, dy=e.clientY-r.top-r.height/2, l=Math.hypot(dx,dy), k=l>48?48/l:1;
  joy.x=dx*k/48; joy.y=dy*k/48; knopf.style.transform=`translate(${dx*k}px,${dy*k}px)`; };
const los = () => { joy.id=null; joy.x=joy.y=0; knopf.style.transform=''; };
stick.addEventListener('pointerdown', e => { joy.id=e.pointerId; stick.setPointerCapture(e.pointerId); knueppel(e); tipp.style.opacity=0; });
stick.addEventListener('pointermove', e => { if(e.pointerId===joy.id) knueppel(e); });
stick.addEventListener('pointerup', los); stick.addEventListener('pointercancel', los); stick.addEventListener('lostpointercapture', los);
const cv = rd.domElement;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); finger.set(e.pointerId,[e.clientX,e.clientY]); abstand=0; });
cv.addEventListener('pointermove', e => { const a=finger.get(e.pointerId); if(!a) return;
  if(finger.size===1){ sicht.w -= (e.clientX-a[0])*0.0065; sicht.h = THREE.MathUtils.clamp(sicht.h+(e.clientY-a[1])*0.005, nah?0.02:0.18, 1.3); }
  finger.set(e.pointerId,[e.clientX,e.clientY]);
  if(finger.size===2){ const [p,q]=[...finger.values()], d=Math.hypot(p[0]-q[0],p[1]-q[1]); if(abstand) sicht.d=THREE.MathUtils.clamp(sicht.d*abstand/d, nah?1.4:3, 15); abstand=d; }
  tipp.style.opacity=0; });
for(const n of ['pointerup','pointercancel','lostpointercapture']) cv.addEventListener(n, e => { finger.delete(e.pointerId); abstand=0; });
cv.addEventListener('wheel', e => { e.preventDefault(); sicht.d=THREE.MathUtils.clamp(sicht.d*(1+e.deltaY*0.001), nah?1.4:3, 15); }, {passive:false});
addEventListener('keydown', e => { tasten[e.code]=true; if(e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { tasten[e.code]=false; });
addEventListener('blur', () => { for(const k in tasten) tasten[k]=false; los(); });

function groesse(){ const w=innerWidth, h=innerHeight; rd.setSize(w,h); kamera.aspect=w/h;
  kamera.fov = w<h ? 52 : 40; kamera.updateProjectionMatrix(); }
addEventListener('resize', groesse); groesse();

/* ---------- Laufen und Anstoßen ---------- */
const R = 0.26;
const winkel = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function frei(ich, R){           // schiebt Figur oder Hund aus Möbeln und Wänden
  const {B,T} = hier;
  ich.x = THREE.MathUtils.clamp(ich.x, -B+R+0.06, B-R-0.06);
  ich.z = THREE.MathUtils.clamp(ich.z, -T+R+0.06, T-R-0.06);
  for(const h of hier.hindernisse){
    if(h.r!==undefined){ const dx=ich.x-h.x, dz=ich.z-h.z, d=Math.hypot(dx,dz), m=h.r+R; if(d<m && d>1e-4){ ich.x=h.x+dx/d*m; ich.z=h.z+dz/d*m; } }
    else { const nx=THREE.MathUtils.clamp(ich.x,h.x0,h.x1), nz=THREE.MathUtils.clamp(ich.z,h.z0,h.z1), dx=ich.x-nx, dz=ich.z-nz, d=Math.hypot(dx,dz);
      if(d<R){ if(d>1e-4){ ich.x=nx+dx/d*R; ich.z=nz+dz/d*R; }
        else { const l=ich.x-h.x0, r=h.x1-ich.x, o=ich.z-h.z0, u=h.z1-ich.z, m=Math.min(l,r,o,u);
          if(m===l) ich.x=h.x0-R; else if(m===r) ich.x=h.x1+R; else if(m===o) ich.z=h.z0-R; else ich.z=h.z1+R; } } }
  }
}

const ziel = new THREE.Vector3(ich.x, 0.8, ich.z);
let vorher = performance.now();
/* ---------- durch die Tür ---------- */
const dunkel = document.getElementById('dunkel');
let wechsel = null, warte = false;      // warte: erst den Kreis loslassen, dann weiterlaufen
function wechseln(dt){
  wechsel.t += dt;
  if(!wechsel.drin && wechsel.t>=0.3){ wechsel.drin=true; const von=ort; betrete(wechsel.nach);
    const s=hier.spawns?.[von] ?? hier.spawn; ich.x=s.x; ich.z=s.z; ich.w=s.w; sicht.w=s.sw; sicht.h=s.sh; sicht.d=s.sd; ziel.set(ich.x,0.8,ich.z); warte=true; hundHer(); }
  dunkel.style.opacity = Math.max(0, Math.min(1, wechsel.drin ? (0.62-wechsel.t)/0.3 : wechsel.t/0.28));
  if(wechsel.t>=0.65){ wechsel=null; dunkel.style.opacity=0; }
}
function hundHer(){ Object.assign(HUND, {x:ich.x-Math.sin(ich.w)*0.45+Math.cos(ich.w)*0.35, z:ich.z-Math.cos(ich.w)*0.45-Math.sin(ich.w)*0.35, w:ich.w, v:0});
  frei(HUND,0.22); hund.position.set(HUND.x,0.022,HUND.z); hund.rotation.y=HUND.w; }
if(warm.x!==undefined) hundHer();
function bildschritt(dt){
  let x = joy.x + (tasten.KeyD||tasten.ArrowRight?1:0) - (tasten.KeyA||tasten.ArrowLeft?1:0);
  let y = joy.y + (tasten.KeyS||tasten.ArrowDown?1:0) - (tasten.KeyW||tasten.ArrowUp?1:0);
  let l = Math.hypot(x,y), tempo = 0;
  if(warte && l<=0.12) warte=false;
  if(nah && l>0.12) nahAn(false);
  if(wechsel) wechseln(dt);
  if(l>0.12 && !wechsel && !warte){ if(l>1){ x/=l; y/=l; l=1; }
    const c=Math.cos(sicht.w), s=Math.sin(sicht.w), vx = x*c + y*s, vz = -x*s + y*c;
    const ax=ich.x, az=ich.z, v=2.7*dt;
    ich.x += vx*v; ich.z += vz*v; frei(ich,R); frei(ich,R);
    tempo = dt>0 ? Math.hypot(ich.x-ax, ich.z-az)/dt : 0;
    const zw=Math.atan2(vx,vz), d=Math.atan2(Math.sin(zw-ich.w), Math.cos(zw-ich.w));
    ich.w += d*Math.min(1,dt*12);
    for(const t of hier.tueren){ const [nx,nz]=t.n;    // n zeigt durch die Tür nach draußen
      if(Math.abs(nx ? ich.z-t.z : ich.x-t.x)<0.5 && (t.x-ich.x)*nx+(t.z-ich.z)*nz<0.5 && vx*nx+vz*nz>0.35*l) wechsel={t:0, nach:t.nach}; }
  }
  if(figur){ figur.objekt.position.set(ich.x,0.022,ich.z); figur.objekt.rotation.y=ich.w; figur.animiere(dt,tempo,ich.w); }
  hunde.schritt(dt);
  ziel.lerp(nah ? new THREE.Vector3(HUND.x, 0.4, HUND.z) : new THREE.Vector3(ich.x, 0.8, ich.z), Math.min(1,dt*6));
  if(figur) figur.objekt.visible = !nah;
  const f = Math.cos(sicht.h)*sicht.d;
  kamera.position.set(ziel.x+Math.sin(sicht.w)*f, ziel.y+Math.sin(sicht.h)*sicht.d, ziel.z+Math.cos(sicht.w)*f);
  kamera.lookAt(ziel);
  // Wand weg, sobald die Kamera dahinter steht
  const {B,T,wand} = hier;
  wand.links.visible = kamera.position.x > -B+0.3; wand.rechts.visible = kamera.position.x < B-0.3;
  wand.hinten.visible = kamera.position.z > -T+0.3; wand.vorne.visible = kamera.position.z < T-0.3;
  if(!window.__ohneBild) rd.render(szene, kamera);
}
rd.setAnimationLoop(() => { const t=performance.now(), dt=Math.min(0.05,(t-vorher)/1000); vorher=t; if(!window.__halt) bildschritt(dt); });
window.__spiel = {hunde, nahAn, HUND, hund, wau, ich, sicht, ziel, bildschritt, rd, szene, betrete, get hindernisse(){ return hier.hindernisse; }, get ort(){ return ort; }, get figur(){ return figur; }};
