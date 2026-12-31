// Der Pinsel-Modus: Zimmer umstellen. Antippen wählt ein Stück aus, ziehen verschiebt es, dazu drehen, Lager, Zimmer wechseln, rückgängig.
// Solange er an ist, steht das Spiel still (Mädchen und Hund sind weg). Regeln, was wohin passt, stehen in moebel.js.
import * as THREE from 'three';
import {foto} from './foto.js';

const $=id=>document.getElementById(id), klemm=(v,a,b)=>Math.max(a,Math.min(b,v)), ACHTEL=Math.PI/4, GUT=[0xb7e39a,0xfffbe9], SCHLECHT=[0xf07355,0xff8a6b];      // Fläche, Rand
const winkel=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function pinselModus({rd, kamera, sicht, ziel, moebel, raeume, ort, wechsle, neuesLicht, merke, meldung, anfang, ende}){
  const huelle=$('pinsel'), auswahl=$('auswahl'), leer=$('leer'), lager=$('lager'), tabs=$('zimmerwahl'), zurueckKnopf=$('rueckgaengig');
  const strahl=new THREE.Raycaster(), M=new THREE.Matrix4(), V=new THREE.Vector3(), P2=new THREE.Vector2(), R=new THREE.Ray(), soll=new THREE.Vector3(0,0.6,0), rest=new THREE.Vector3();
  let an=false, wahl=null, zug=null, heb=0, wRest=0, halt=null, verlauf=[], alteSicht=null, pruefT=0;
  const finger=new Map(), z=()=>raeume()[ort()], S=()=>moebel.liste.filter(s=>moebel.ortVon(s)===ort());
  const sichtbar=s=>{ const l=s.lage; if(l.auf) return sichtbar(moebel.alle[l.auf]); return !(l.wand||l.sims)||z().wand[l.wand||l.sims].visible; };
  const zeige=(x,y)=>strahl.setFromCamera(P2.set(x/innerWidth*2-1,1-y/innerHeight*2),kamera);
  const aufSchirm=v=>{ v.project(kamera); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; };

  /* ---------- was liegt unter dem Finger? ---------- */
  const eigene=s=>{ const l=[]; (function f(o){ if(o!==s.g&&o.userData.stueck) return; if(o.isMesh&&!o.userData.fleck&&o!==rahmen.f&&o!==rahmen.l&&o.material.visible!==false) l.push(o); o.children.forEach(f); })(s.g); return l; };
  function kasten(s){ if(s.kasten) return s.kasten; const b=new THREE.Box3(), h=new THREE.Box3(); s.g.updateWorldMatrix(true,true); M.copy(s.g.matrixWorld).invert(); const N=new THREE.Matrix4(); for(const m of eigene(s)){ m.geometry.boundingBox??m.geometry.computeBoundingBox(); b.union(h.copy(m.geometry.boundingBox).applyMatrix4(N.multiplyMatrices(M,m.matrixWorld))); } return s.kasten=b; }
  const imKasten=(s,luft)=>{ M.copy(s.g.matrixWorld).invert(); R.copy(strahl.ray).applyMatrix4(M); const b=kasten(s).clone().expandByScalar(luft); return R.intersectBox(b,V) ? V.distanceTo(R.origin) : null; };
  function strahlTreffer(x,y){ zeige(x,y); let best=null, bd=1e9; for(const s of S()){ if(!sichtbar(s)||imKasten(s,0.01)===null) continue; for(const t of strahl.intersectObjects(eigene(s),false)) if(t.distance<bd){ bd=t.distance; best=s; } } return best&&{s:best,d:bd}; }
  function suche(x,y){ const t=strahlTreffer(x,y); let best=null, bd=17;      // Kleinigkeiten sind auf dem Handy winzig: ein paar Punkte daneben zählt auch
    for(const s of S()) if(s.d.klein&&sichtbar(s)){ s.g.getWorldPosition(V); V.y+=(s.d.hoch??0.2)/2; const w=V.distanceTo(kamera.position), [a,b]=aufSchirm(V), d=Math.hypot(a-x,b-y); if(d<bd&&(!t||w<t.d+0.5)){ bd=d; best=s; } }
    if(best) return best; if(t&&t.s.d.art!=='teppich') return t.s;
    for(let i=0;i<8;i++){ const a=i*ACHTEL, q=strahlTreffer(x+Math.cos(a)*11,y+Math.sin(a)*11); if(q&&q.s.d.art!=='teppich') return q.s; } return t?.s??null; }

  /* ---------- Rahmen um das ausgewählte Stück ---------- */
  const stoff=o=>new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,...o}), rahmen={g:new THREE.Group(), f:new THREE.Mesh(new THREE.BufferGeometry(),stoff({opacity:0.50})), l:new THREE.Mesh(new THREE.BufferGeometry(),stoff({opacity:0.95})), h:new THREE.Mesh(new THREE.BufferGeometry(),stoff({opacity:0.38,depthTest:false}))};
  for(const [k,o] of [['f',4],['l',5],['h',6]]){ rahmen[k].renderOrder=o; rahmen[k].userData.fleck=true; rahmen.g.add(rahmen[k]); }
  function rund(x0,y0,x1,y1,r,p=new THREE.Shape()){ r=Math.min(r,(x1-x0)/2,(y1-y0)/2); p.moveTo(x0+r,y0); p.lineTo(x1-r,y0); p.absarc(x1-r,y0+r,r,-Math.PI/2,0); p.lineTo(x1,y1-r); p.absarc(x1-r,y1-r,r,0,Math.PI/2); p.lineTo(x0+r,y1); p.absarc(x0+r,y1-r,r,Math.PI/2,Math.PI); p.lineTo(x0,y0+r); p.absarc(x0+r,y0+r,r,Math.PI,Math.PI*1.5); return p; }
  function umrahme(s){ rahmen.g.removeFromParent(); if(!s) return; let m, r=0.12, dick=0.045, luft=0.09; const d=s.d;
    if(d.wandmass){ m=[...d.wandmass]; if(d.ganzeWand){ m[0]=-s.breit/2+0.1; m[2]=-m[0]; } }
    else if(d.teppich){ m=[-d.teppich.w/2,-d.teppich.d/2,d.teppich.w/2,d.teppich.d/2]; if(d.teppich.rundF) r=9; }
    else { const k=d.koerper[0], rk=k.length===3; m=[k[0]-(rk?k[2]:k[2]/2), -k[1]-(rk?k[2]:k[3]/2), k[0]+(rk?k[2]:k[2]/2), -k[1]+(rk?k[2]:k[3]/2)]; if(rk) r=9; if(d.klein){ luft=0.06; dick=0.022; } }
    const a=[m[0]-luft,m[1]-luft,m[2]+luft,m[3]+luft], ring=rund(...a,r+luft); ring.holes.push(rund(a[0]+dick,a[1]+dick,a[2]-dick,a[3]-dick,r+luft-dick,new THREE.Path()));
    for(const k of ['f','l','h']) rahmen[k].geometry.dispose(); rahmen.f.geometry=new THREE.ShapeGeometry(rund(...a,r+luft),10); rahmen.l.geometry=rahmen.h.geometry=new THREE.ShapeGeometry(ring,10);
    rahmen.f.material.opacity=d.teppich?0.20:0.50; rahmen.g.rotation.x=d.wandmass?0:-Math.PI/2; s.g.add(rahmen.g); farbe(true); }
  const farbe=gut=>{ for(const k of ['f','l','h']) rahmen[k].material.color.set((gut?GUT:SCHLECHT)[k==='f'?0:1]); };

  /* ---------- auswählen ---------- */
  function waehle(s){ if(wahl===s) return; ruhe(); wahl=s; heb=0; umrahme(s); auswahl.hidden=!s; leer.hidden=!!s; if(s){ auswahl.querySelector('b').textContent=s.name; for(const b of auswahl.querySelectorAll('[data-dreh]')) b.hidden=s.d.art==='wand'; auswahl.querySelector('[data-spiegel]').hidden=!moebel.eckig(s); } male(); }
  const imLager=()=>moebel.liste.filter(s=>moebel.ortVon(s)===null&&!s.fehlt);
  function male(){ const n=imLager().length; $('lagerknopf').querySelector('i').textContent=n; $('lagerknopf').querySelector('i').hidden=!n; zurueckKnopf.disabled=!verlauf.length; for(const b of tabs.children) b.setAttribute('aria-pressed',b.dataset.zimmer===ort()); }

  /* ---------- merken, übernehmen, rückgängig ---------- */
  const abzug=()=>Object.fromEntries(moebel.liste.map(s=>[s.id,{...s.lage}]));
  const seiten=()=>moebel.liste.filter(s=>s.spiegel).map(s=>s.id);
  function uebernimm(vorher,davor=seiten()){ moebel.merke(); verlauf.push({ort:ort(),vorher,seiten:davor}); if(verlauf.length>40) verlauf.shift(); moebel.ordne(z()); neuesLicht(z()); merke(); male(); }
  function rueckgaengig(){ const v=verlauf.pop(); if(!v) return; waehle(null); if(v.ort!==ort()) wechsleZu(v.ort,true); for(const s of moebel.liste) if(!!s.spiegel!==v.seiten.includes(s.id)){ moebel.spiegle(s); s.lage={...v.vorher[s.id]}; moebel.setze(s); } else if(JSON.stringify(s.lage)!==JSON.stringify(v.vorher[s.id])){ s.lage={...v.vorher[s.id]}; moebel.setze(s); } moebel.ordne(z()); neuesLicht(z()); moebel.merke(); merke(); male(); }
  /* stellt ein Stück um; das Auge sieht es dorthin gleiten */
  function stelle(s,l){ const g=s.g, w0=g.rotation.y, alt=g.parent?g.getWorldPosition(new THREE.Vector3()):null; s.lage=l; moebel.setze(s); if(alt&&g.parent){ g.parent.updateWorldMatrix(true,false); rest.copy(g.parent.worldToLocal(alt)).sub(g.position); if(rest.length()>2.5) rest.set(0,0,0); if(s.d.art!=='wand') wRest=winkel(w0-g.rotation.y); } }

  /* ---------- verschieben ---------- */
  const WAND={hinten:p=>p.x,vorne:p=>-p.x,links:p=>-p.z,rechts:p=>p.z};
  function wandPunkt(){ const {origin:o,direction:d}=strahl.ray, r=z(); let best=null, bd=1e9; for(const seite in WAND){ if(!r.wand[seite].visible) continue; const n=r.seiten[seite].n, e=n[0]?-n[0]*r.B:-n[2]*r.T, t=n[0]?(e-o.x)/d.x:(e-o.z)/d.z; if(!(t>0)||t>bd) continue; V.copy(d).multiplyScalar(t).add(o); const u=WAND[seite](V), L=n[0]?r.T:r.B; if(Math.abs(u)>L+0.5||V.y<-0.8||V.y>4) continue; bd=t; best={wand:seite,u,y:V.y}; } return best; }
  const ebene=y=>{ const {origin:o,direction:d}=strahl.ray, t=(y-o.y)/d.y; return d.y<-0.02&&t>0 ? {x:o.x+d.x*t, z:o.z+d.z*t, t} : null; };
  function flaeche(s){ const p=ebene(0); let best=p&&{t:p.t, l:{ort:ort(),x:p.x,z:p.z,w:s.wWelt}};      // Tischplatten, Regale, Fensterbänke, sonst der Boden: was der Strahl zuerst trifft
    for(const h of S()) if(h.d.ablage&&h!==s&&sichtbar(h)){ const [ax,az,aw,ad,ay]=h.d.ablage[0]; M.copy(h.g.matrixWorld).invert(); R.copy(strahl.ray).applyMatrix4(M); const t=(ay-R.origin.y)/R.direction.y; if(!(t>0)||R.direction.y>-0.02||(best&&t>best.t)) continue; const x=R.origin.x+R.direction.x*t, zz=R.origin.z+R.direction.z*t; if(Math.abs(x-ax)<aw/2+0.08&&Math.abs(zz-az)<ad/2+0.08) best={t, l:{auf:h.id,x,y:ay,z:zz,w:winkel(s.wWelt-(h.lage.w??h.g.rotation.y))}}; }
    const r=z(); for(const f of r.fensterOrte){ if(!f.bank||!r.wand[f.seite].visible) continue; const n=r.seiten[f.seite].n, q=ebene(f.bank.y); if(!q||(best&&q.t>best.t)) continue; const u=WAND[f.seite](q), tief=n[0]?(n[0]>0?q.x+r.B:r.B-q.x):(n[2]>0?q.z+r.T:r.T-q.z); if(Math.abs(u-f.u)>f.bank.b+0.05||tief<-0.25||tief>0.34) continue; const o=r.seiten[f.seite].o(klemm(u,f.u-f.bank.b+0.08,f.u+f.bank.b-0.08),f.bank.y,0.10); best={t:q.t, l:{ort:ort(),sims:f.seite,x:o[0],y:o[1],z:o[2],w:s.wWelt}}; }
    return best?.l; }
  function greife(s,f){ halt=null; s.g.updateWorldMatrix(true,true); s.wWelt=winkel(s.g.rotation.y+(s.lage.auf?moebel.alle[s.lage.auf].lage.w??moebel.alle[s.lage.auf].g.rotation.y:0)); zug={s, f, vorher:abzug(), alt:{...s.lage}, los:false}; zeige(f.x0,f.y0);
    if(s.d.art==='wand'){ const p=wandPunkt(); zug.du=p&&p.wand===s.lage.wand?s.lage.u-p.u:0; zug.dy=p&&p.wand===s.lage.wand?s.lage.y-p.y:0; }
    else if(s.d.klein){ const [a,b]=aufSchirm(s.g.getWorldPosition(V)); zug.dx=a-f.x0; zug.dy=Math.min(b-f.y0,f.touch?-46:0); }      // ein Stück über dem Finger, sonst sieht man es nicht
    else { const d=imKasten(s,0.06), y=d===null?0:klemm(V.copy(strahl.ray.direction).multiplyScalar(d).add(strahl.ray.origin).y,0,1.2), p=ebene(y); zug.y=y; zug.dx=p?s.lage.x-p.x:0; zug.dz=p?s.lage.z-p.z:0; } }
  function ziehe(dt){ const {s,f}=zug; if(!zug.los){ zug.los=true; neuesLicht(z(),s.g); }      // schon jetzt ohne das Stück rechnen, damit kein Schatten zurückbleibt
    const rx=innerWidth-44, by=innerHeight-190, sx=f.x<44?-1:f.x>rx?1:0, sy=f.y<96?-1:f.y>by?1:0; if(sx||sy) schiebe(-sx*300*dt,-sy*300*dt);      // am Rand wandert das Bild mit
    let l; if(s.d.art==='wand'){ zeige(f.x,f.y); const p=wandPunkt(); if(p) l={ort:ort(),wand:p.wand,u:p.u+zug.du,y:p.y+zug.dy}; }
    else if(s.d.klein){ zeige(f.x+zug.dx,f.y+zug.dy); l=flaeche(s); } else { zeige(f.x,f.y); const p=ebene(zug.y); if(p) l={ort:ort(),x:p.x+zug.dx,z:p.z+zug.dz,w:s.lage.w}; }
    if(l){ s.lage=moebel.klemme(s,l); moebel.setze(s); } if((pruefT-=dt)<0){ pruefT=0.10; zug.grund=moebel.passt(s,s.lage); farbe(!zug.grund); } }
  function lege(){ const {s,vorher,alt,los,grund}=zug; zug=null; if(!los) return; const l=moebel.naechste(s,s.lage,s.d.art==='wand'?1.3:0.9); if(!l){ meldung(moebel.passt(s,s.lage)||grund||'Das passt hier nicht'); stelle(s,alt); neuesLicht(z()); farbe(true); return; } stelle(s,l); farbe(true); uebernimm(vorher); }

  /* ---------- drehen: tippen = 45 Grad weiter, halten = frei ---------- */
  function dreheUm(w,vorher){ const s=wahl, alt=vorher[s.id], l=moebel.naechste(s,{...s.lage,w:winkel(w)},0.7); if(!l){ meldung('Da ist kein Platz zum Drehen'); stelle(s,{...alt}); neuesLicht(z()); farbe(true); return; } stelle(s,l); farbe(true); uebernimm(vorher); }
  for(const b of auswahl.querySelectorAll('[data-dreh]')){ const r=+b.dataset.dreh;
    b.addEventListener('pointerdown',e=>{ if(!wahl||zug) return; b.setPointerCapture(e.pointerId); halt={r,t:0,vorher:abzug()}; });
    for(const n of ['pointerup','pointercancel']) b.addEventListener(n,()=>{ const h=halt; halt=null; if(!h||!wahl) return; const w=wahl.lage.w; dreheUm(h.frei?w:(r>0?Math.floor(w/ACHTEL+0.001)+1:Math.ceil(w/ACHTEL-0.001)-1)*ACHTEL,h.vorher); }); }
  function halteDrehen(dt){ halt.t+=dt; if(halt.t<0.32) return; if(!halt.frei){ halt.frei=true; neuesLicht(z(),wahl.g); } const l=moebel.klemme(wahl,{...wahl.lage,w:winkel(wahl.lage.w+halt.r*1.5*dt)}); wahl.lage=l; moebel.setze(wahl); if((pruefT-=dt)<0){ pruefT=0.10; farbe(!moebel.passt(wahl,l)); } }

  /* ---------- Ecksofa: die lange Seite nach links oder rechts ---------- */
  auswahl.querySelector('[data-spiegel]').addEventListener('click',()=>{ const s=wahl; if(!s||zug||!moebel.eckig(s)) return; const v=abzug(), davor=seiten(), alt={...s.lage}; rahmen.g.removeFromParent(); moebel.spiegle(s); const l=moebel.naechste(s,s.lage,0.9); if(!l){ moebel.spiegle(s); s.lage=alt; moebel.setze(s); umrahme(s); neuesLicht(z()); return meldung('Andersherum ist hier kein Platz'); } stelle(s,l); umrahme(s); uebernimm(v,davor); });

  /* ---------- Lager ---------- */
  function insLager(s){ const q=[s,...moebel.inhalt(s)].find(o=>o.d.bleibt); if(q) return meldung(q.d.bleibt); const v=abzug(); waehle(null); s.lage={lager:true}; moebel.setze(s); uebernimm(v); meldung(s.name+' ist im Lager 📦'); }
  function ausLager(s){ const v=abzug(), o=ort(), w=Math.round(sicht.w/(Math.PI/2))*Math.PI/2; let l=null;
    if(s.d.art==='wand'){ const L={hinten:z().B,vorne:z().B,links:z().T,rechts:z().T}; for(const seite of Object.keys(WAND).sort((a,b)=>z().wand[b].visible-z().wand[a].visible)) if((l=moebel.naechste(s,{ort:o,wand:seite,u:0,y:s.d.start.y??s.d.hoehe},L[seite]))) break; }
    else l=moebel.naechste(s,{ort:o,x:soll.x,z:soll.z,w},7);
    if(!l) return meldung('Hier ist kein Platz dafür. Räum erst etwas weg 🐾'); s.lage=l; moebel.setze(s); lager.hidden=true; uebernimm(v); waehle(s); rest.set(0,s.d.art==='wand'?0:0.35,0); }
  function maleLager(){ const l=imLager(), liste=lager.querySelector('.liste'); liste.innerHTML=''; if(!l.length) liste.innerHTML='<p>Noch leer</p>';
    for(const s of l){ const b=document.createElement('button'), i=document.createElement('img'), n=document.createElement('b'), k=document.createElement('small'), drauf=moebel.inhalt(s); b.type='button'; i.alt=''; if(s.bild) i.src=s.bild; else i.foto=s; n.textContent=s.name; k.textContent=s.lage.auf?'auf: '+moebel.alle[s.lage.auf].name:drauf.length?'mit '+drauf.map(q=>q.name).join(', '):''; b.append(i,n,k); b.addEventListener('click',()=>ausLager(s)); liste.append(b); } fotos(); }
  /* eins je Bild, sonst stockt das Handy, wenn viel im Lager ist */
  function fotos(){ const i=[...lager.querySelectorAll('img')].find(i=>i.foto); if(!i) return; const s=i.foto; i.foto=null; i.src=s.bild??=foto(rd,moebel.hol(s),0.75,[0,s.d.art==='wand'?-0.25:-0.55,0]); moebel.vergiss(s); if(lager.querySelector('img')) requestAnimationFrame(()=>{ if(!lager.hidden) fotos(); }); }

  /* ---------- Kamera ---------- */
  function schiebe(dx,dy){ const k=2*sicht.d*Math.tan(kamera.fov*Math.PI/360)/innerHeight, c=Math.cos(sicht.w), s=Math.sin(sicht.w), a=-dx*k, b=-dy*k/Math.max(0.5,Math.sin(sicht.h)); soll.x=klemm(soll.x+a*c+b*s,-z().B,z().B); soll.z=klemm(soll.z-a*s+b*c,-z().T,z().T); }
  const weit=()=>{ sicht.h=klemm(sicht.h,0.34,1.35); sicht.d=klemm(sicht.d,2.4,Math.min(15,9.7/Math.cos(sicht.h))); };      // weiter weg stünde die Kamera hinter dem Gartenzaun
  function runter(e){ const q=[...finger.values()].filter(f=>f.rolle!=='tot'), f={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),tipp:true,rolle:'dreh',touch:e.pointerType!=='mouse'}; finger.set(e.pointerId,f);
    if(q.length>1||(q.length===1&&q[0].rolle==='zieh')){ f.rolle='tot'; return; } if(q.length===1){ q[0].rolle=f.rolle='zwei'; q[0].tipp=f.tipp=false; return; }
    if(wahl){ zeige(f.x,f.y); const [a,b]=aufSchirm(wahl.g.getWorldPosition(new THREE.Vector3())); if(imKasten(wahl,0.06)!==null||(wahl.d.klein&&Math.hypot(a-f.x,b-f.y)<34)) f.rolle='zieh'; } }
  function zieh(e){ const f=finger.get(e.pointerId); if(!f) return; const dx=e.clientX-f.x, dy=e.clientY-f.y; 
    if(f.rolle==='zwei'){ const g=[...finger.values()].find(q=>q!==f&&q.rolle==='zwei'); if(g){ const a=Math.hypot(f.x-g.x,f.y-g.y), b=Math.hypot(e.clientX-g.x,e.clientY-g.y); if(b>20) sicht.d*=a/b; weit(); schiebe(dx/2,dy/2); } }
    f.x=e.clientX; f.y=e.clientY; if(f.tipp){ if(Math.hypot(f.x-f.x0,f.y-f.y0)<9) return; f.tipp=false; if(f.rolle==='zieh') greife(wahl,f); }
    if(f.rolle==='dreh'){ sicht.w-=dx*0.0065; sicht.h+=dy*0.005; weit(); } }
  function hoch(e){ const f=finger.get(e.pointerId); if(!f) return; finger.delete(e.pointerId); if(f.rolle==='zwei') for(const g of finger.values()) g.rolle='tot'; if(zug?.f===f) return lege(); if(e.type==='pointerup'&&f.tipp&&f.rolle!=='tot'&&performance.now()-f.t<450){ const s=suche(f.x,f.y); if(s!==wahl) waehle(s); } }
  const zoom=k=>{ sicht.d*=k; weit(); };

  /* ---------- jedes Bild ---------- */
  function ruhe(){ if(zug){ const s=zug.s; s.lage=zug.alt; moebel.setze(s); zug=null; moebel.ordne(z()); neuesLicht(z()); } halt=null; if(wahl&&wahl.g.parent){ moebel.setze(wahl); if(wahl.lage.ort===ort()) moebel.ordne(z()); } rest.set(0,0,0); wRest=0; }
  function schritt(dt){ if(zug) ziehe(dt); else if(halt&&wahl) halteDrehen(dt); ziel.lerp(soll,Math.min(1,dt*8));
    const k=Math.exp(-dt*13); rest.multiplyScalar(k); wRest*=k; heb+=((zug?.los?1:0)-heb)*Math.min(1,dt*14);
    if(wahl?.g.parent){ const g=wahl.g, l=wahl.lage, wand=wahl.d.art==='wand', y=l.wand?l.y:l.auf||l.sims?l.y:wahl.d.teppich?(z().teppiche.length?0.006:0):wahl.d.klein?z().hoeheBei(l.x,l.z):0, h=wand?0:heb*(wahl.d.klein?0.03:0.06);
      if(wand) g.position.set(...z().seiten[l.wand].o(l.u,l.y,heb*0.05)).add(rest); else { g.position.set(l.x+rest.x,y+h+rest.y,l.z+rest.z); g.rotation.y=l.w+wRest; }
      const t=wand?0.016:(wahl.d.teppich?wahl.d.teppich.y+0.008:wahl.d.klein?0.006:0.04)-h; rahmen.g.position.set(0,wand?0:t,wand?t:0); const p=0.80+0.20*Math.sin(performance.now()*0.005); rahmen.l.material.opacity=p; } }

  /* ---------- an und aus ---------- */
  const ueberblick=()=>{ sicht.h=Math.max(0.95,sicht.h); sicht.d=3.5+2.2*z().B; weit(); };
  function wechsleZu(n,still){ if(n===ort()) return; waehle(null); wechsle(n); ueberblick(); soll.set(0,0.6,0); ziel.copy(soll); if(!still) male(); }
  function auf(){ if(an||!anfang()) return; an=true; verlauf=[]; alteSicht={...sicht}; ueberblick(); soll.set(klemm(ziel.x,-z().B*0.5,z().B*0.5),0.6,klemm(ziel.z,-z().T*0.5,z().T*0.5)); huelle.hidden=false; document.body.classList.add('pinselt'); waehle(null); auswahl.hidden=true; leer.hidden=false; male(); }
  function fertig(){ if(!an) return; waehle(null); finger.clear(); an=false; huelle.hidden=lager.hidden=true; document.body.classList.remove('pinselt'); Object.assign(sicht,alteSicht); ende(); }
  $('pinselknopf').addEventListener('click',auf); $('pinselfertig').addEventListener('click',fertig); zurueckKnopf.addEventListener('click',rueckgaengig);
  tabs.addEventListener('click',e=>{ const b=e.target.closest('[data-zimmer]'); if(b) wechsleZu(b.dataset.zimmer); });
  auswahl.querySelector('[data-lager]').addEventListener('click',()=>wahl&&insLager(wahl)); auswahl.querySelector('[data-ok]').addEventListener('click',()=>waehle(null));
  $('lagerknopf').addEventListener('click',()=>{ waehle(null); maleLager(); lager.hidden=false; }); lager.addEventListener('click',e=>{ if(e.target===lager||e.target.closest('[data-zu]')) lager.hidden=true; });
  return {get an(){ return an; }, get zieht(){ return !!zug; }, get alteSicht(){ return an?alteSicht:null; }, get wahl(){ return wahl; }, auf, fertig, schritt, runter, zieh, hoch, zoom, waehle, suche, soll, insLager, ausLager, rueckgaengig, wechsleZu};
}
