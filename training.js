// Trainieren (Hund-Menü): er steht vor dir, unten die Knöpfe für seine Tricks, rechts die Leckerli aus der Tasche. Klappt etwas, gibt man ihm gleich danach eins, dann lernt er schneller. Oder man lobt ihn mit Streicheln, das hilft auch ein bisschen.
// Welche Tricks es gibt und wie er lernt: tricks.js. Wie er sie macht: kunst.js. Was der Hund dabei liest: T.trainieren in aktion.js.
import * as THREE from 'three';
import {TRICKS, LERNEN, offene, koennen, frisch, matt, pause, dauer, wort, versuch, uebt, belohnt, haelt} from './tricks.js';
import {TRICKBILD} from './trickbild.js';
import {LECKERLI, dabei, symbol} from './waren.js';
import {nascht, MAGEN} from './stand.js';
import {happen} from './leckerli.js';
import {egoFinger, wieErSchaut} from './ego.js';

const $ = id => document.getElementById(id), klemm = v => Math.max(0,Math.min(1,v));
const FLIEGT=0.62, ENERGIE=0.15, LOBT=0.20;      // Sekunden, die das Leckerli fliegt · darunter ist er zu müde zum Üben · so viele Meter muss man streicheln, bis es als Lob zählt
const bild = id => `<svg viewBox="0 0 32 32" aria-hidden="true">${TRICKBILD[id]}</svg>`;
const ring = '<svg class="ring" viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="26"/><circle cx="29" cy="29" r="26" pathLength="100" stroke-dasharray="0 200"/></svg>';

/* phase: '' aus · 'ruf' beide gehen an ihren Platz · 'da' üben */
export function trainingModus({kamera, szene, sicht, tier, haus, HUND, welpe, streichel, herzen, freut, meldung, merke}){
  const huelle=$('training'), reihe=$('trickreihe'), wahl=$('trickhappen'), schild=$('trickname'), V=new THREE.Vector3(), A=new THREE.Vector3(), B=new THREE.Vector3();
  let phase='', ego=false, dran='', zeigt='', letzter=null, wurf=null, da='', schildT=0, lob={weg:0, wohl:0, zone:'', seite:1, doof:false, herz:0};
  const finger=egoFinger({sicht, auf:(x,y)=>phase==='da'&&!!streichel.tast(x,y), hoehe:[0.04,0.95], weite:[1.5,2.9]});
  const sorten=()=>Object.keys(LECKERLI).filter(id=>dabei(haus,id)>0);

  /* ---------- Streicheln als Lob: der Finger auf ihm. Wo er es nicht mag, sieht man es ihm an, und es zählt nicht ---------- */
  function streiche(dt){ lob.wohl=Math.max(0,lob.wohl-dt); const f=finger.hand; if(!f||zeigt||wurf){ if(f) f.weg=0; if(!f) lob.weg=0; return; } const q=streichel.tast(f.x,f.y), weg=Math.min(f.weg*2*sicht.d*Math.tan(kamera.fov*Math.PI/360)/innerHeight, dt*1.3+0.004); f.weg=0; if(q) streichel.fuehl(weg,dt); if(!q||weg<0.0005) return;      // fuehl: vibriert wie beim großen Streicheln, seine Pause läuft auch bei ruhigem Finger
   
    Object.assign(lob,{wohl:0.6, zone:q.zone, seite:q.seite, doof:!!tier.petDislikeZones?.includes(q.zone)}); if(lob.doof){ lob.weg=0; return; }
    lob.weg+=weg; if((lob.herz+=weg)>0.13){ lob.herz=0; herzen.neu(q.w,Math.random()<0.5); } const l=letzter; if(l?.klappt&&!l.gelobt&&l.t<LERNEN.zuspaet){ l.t=Math.max(0,l.t-dt); if(lob.weg>=LOBT){ l.gelobt=true; const vor=offene(tier), k=koennen(tier,l.id); belohnt(tier,l.id,'lob',0,l.f); freut(0.01,'tricks',0.0004); beschrifte(l.id); weiter(vor,k,l.id); merke(); male(); } } }      // solange sie streichelt, läuft die Zeit nicht ab

  /* ---------- Knöpfe ---------- */
  function male(){ if(!ego) return; const l=offene(tier), neu=l.join();
    if(neu!==da){ const war=da.split(','); reihe.innerHTML=l.map(id=>`<button type="button" data-trick="${id}" class="${war[0]&&!war.includes(id)?'neu':''}">${ring}${bild(id)}</button>`).join(''); da=neu; }
    for(const b of reihe.children){ const id=b.dataset.trick, k=koennen(tier,id), m=matt(tier,id); { const c=b.querySelector('circle+circle'); c.setAttribute('stroke-dasharray',k*100+' 200'); c.style.opacity=k>0.01?1:0; } b.classList.toggle('sitzt',k>=LERNEN.sitzt); b.classList.toggle('matt',m); b.classList.toggle('dran',id===zeigt||id===dran); b.setAttribute('aria-label',TRICKS[id].name+', '+wort(k)+(m?', muss sacken':'')); }
    const S=sorten(), flau=tier.zustand.magen>=MAGEN.flau; wahl.innerHTML=S.map(id=>`<button type="button" data-happen="${id}" class="${flau?'matt':''}" aria-label="${LECKERLI[id].name} geben">${symbol(id)}<b>${dabei(haus,id)}</b></button>`).join(''); wahl.classList.toggle('hofft',!!S_.hofft);
    document.body.style.setProperty('--leiste',huelle.offsetHeight+'px'); }
  function beschrifte(id){ const m=matt(tier,id); schild.innerHTML=`<b>${TRICKS[id].name}</b> ${m?'muss sacken, noch '+dauer(Math.max(1,pause(tier,id))):wort(koennen(tier,id))}`; schild.hidden=false; schildT=4.5; }
  huelle.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b||phase!=='da') return; if(b.dataset.trick) S_.sag(b.dataset.trick); else if(b.dataset.happen) S_.gib(b.dataset.happen); });

  function weiter(vor,jetzt,id){ const name=TRICKS[id].name, k=koennen(tier,id), neu=offene(tier).filter(q=>!vor.includes(q)).map(q=>TRICKS[q].name);
    const satz = jetzt<LERNEN.sitzt&&k>=LERNEN.sitzt ? `${name} sitzt!` : jetzt<0.995&&k>=0.995 ? `${name} kann er jetzt perfekt!` : '';
    if(satz||neu.length) meldung([satz, neu.length?`Neu zum Üben: ${neu.join(', ')}`:''].filter(Boolean).join(' ')); }

  const kopf=v=>{ welpe.K.kopf.getWorldPosition(v); v.y+=0.14; return v; };
  const S_={runter:finger.runter, zieh:finger.zieh, hoch:finger.hoch, zoom:finger.zoom, platz:null, bereit:false, daheim:false,
    ruf(platz){ phase='ruf'; ego=false; S_.platz=platz; S_.bereit=S_.daheim=false; dran=zeigt=''; letzter=wurf=null; },
    los(){ phase='da'; ego=true; da=''; huelle.hidden=false; schild.hidden=true; finger.leer(); male(); },
    /* ein Kommando: solange er noch etwas zeigt, merkt er sich nur das letzte */
    sag(id){ if(phase!=='da'||!offene(tier).includes(id)) return; if(matt(tier,id)){ beschrifte(id); return male(); } dran=id; beschrifte(id); male(); },      // macht der Trick Pause, steht nur da, wie lange noch
    /* holt sich der Hund: der Versuch steht fest, sobald er anfängt */
    auftrag(){ if(!dran||wurf) return null; if(matt(tier,dran)){ dran=''; male(); return null; } const v=versuch(tier,dran), f=frisch(tier,dran); zeigt=dran; dran=''; letzter=null; v.f=f; v.halt=Math.min(haelt(v.k),0.8+1.2*v.k); male(); return v; },
    gezeigt(v){ const vor=offene(tier), k=koennen(tier,v.id), u=uebt(tier,v.id,v.klappt); zeigt=''; letzter={id:v.id, klappt:v.klappt, f:u.f, t:0, belohnt:false}; freut(v.klappt?0.012:-0.004, v.klappt?'tricks':undefined, 0.0006);
      if(v.klappt) for(let i=0;i<4;i++) herzen.neu(kopf(V),false,0.14); if(!dran) beschrifte(v.id); weiter(vor,k,v.id); merke(); male(); if(v.klappt&&Object.values(tier.training).reduce((s,t)=>s+t.gut,0)<4) meldung('Das hat geklappt!'); if(tier.zustand.energie<ENERGIE) S_.schluss('muede'); },
    /* Leckerli: fliegt, sobald er fertig ist. Wie schnell man war, zählt ab dem Fingertipp */
    gib(id){ if(phase!=='da'||wurf||!dabei(haus,id)) return; if(tier.zustand.magen>=1) return; const t=haus.tasche; if(!--t[id]) delete t[id]; wurf={id, u:0, nach:letzter?letzter.t:zeigt?0:99, frueh:!!zeigt, obj:null}; male(); },
    get wurf(){ return wurf&&!zeigt ? wurf : null; },
    gefangen(){ if(!wurf) return; const w=wurf, l=letzter; wurf=null; w.obj?.removeFromParent(); nascht(tier,w.id,freut);
      if(l?.klappt&&!l.belohnt){ const vor=offene(tier), k=koennen(tier,l.id), plus=belohnt(tier,l.id,w.id,w.frueh?0:w.nach,l.f); l.belohnt=true; if(plus>0){ herzen.neu(kopf(V),true,0.10); herzen.neu(kopf(V),true,0.10); beschrifte(l.id); weiter(vor,k,l.id); } } merke(); male(); },
    miene:o=>lob.wohl>0?wieErSchaut(o,lob.zone,lob.seite,lob.doof):o,      // wie er schaut, während sie ihn streichelt
    get hofft(){ return !!letzter?.klappt&&!letzter.belohnt&&letzter.t<LERNEN.zuspaet&&!wurf&&sorten().length>0; },      // er hat es gut gemacht und schaut nach einem Leckerli
    schritt(dt){ if(!ego) return; streiche(dt); if(schildT>0&&(schildT-=dt)<=0) schild.hidden=true; const h=S_.hofft; if(letzter&&!wurf) letzter.t+=dt; if(h!==wahl.classList.contains('hofft')) wahl.classList.toggle('hofft',h);
      if(wurf&&!zeigt){ const o=wurf.obj??=happen(wurf.id); if(!o.parent) szene.add(o); wurf.u=Math.min(1,wurf.u+dt/FLIEGT); const u=wurf.u; kamera.getWorldDirection(V); A.copy(kamera.position).addScaledVector(V,0.75); A.y-=0.42; welpe.K.kopf.localToWorld(B.set(0,-0.018,0.165)); o.position.lerpVectors(A,B,u); o.position.y+=Math.sin(Math.PI*u)*0.26; o.rotation.set(u*7,0.5,u*4); o.scale.setScalar(1.25); } },
    schluss(warum){ S_.ende?.(warum); }, klapptNicht(){ S_.ende?.('platz'); },
    ab(){ if(wurf){ haus.tasche[wurf.id]=(haus.tasche[wurf.id]||0)+1; wurf.obj?.removeFromParent(); wurf=null; } phase=''; ego=false; dran=zeigt=''; letzter=null; huelle.hidden=true; finger.leer(); },
    get an(){ return ego; }, get phase(){ return phase; }, get zeigt(){ return zeigt; }, get letzter(){ return letzter; }, get wartet(){ return dran; }, male, muede:()=>tier.zustand.energie<ENERGIE+0.05};
  return S_; }
