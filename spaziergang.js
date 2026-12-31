// Der Spaziergang (Paket 8): Sie läuft mit ihm an der Leine die Runde, die auf der Karte (karte.js) eingezeichnet wurde.
// Regeln und Zahlen: gassi.js · wie es draußen aussieht: landschaft.js · Leine: leine.js. Der Hund ist ein darsteller wie auf der Bühne. Zu Hause steht solange alles still.
// Die Finger bleiben die von zu Hause (spiel.js): links laufen, rechts umschauen, zwicken zoomt, antippen geht hin.
import * as THREE from 'three';
import {GASSI, laeuftWeiter, plane, wegAus, stelle, woAuf} from './gassi.js';
import {baueLandschaft, RAND} from './landschaft.js';
import {baueLeine, LEINE} from './leine.js';
import {darsteller} from './darsteller.js';
import {funkeln} from './streicheln.js';
import {vomHund} from './aktion.js';
import {FELLE} from './felle.js';
import {miniKarte} from './karte.js';

const $=id=>document.getElementById(id), klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), weich=u=>{ u=klemm(u); return u*u*(3-2*u); }, winkel=a=>Math.atan2(Math.sin(a),Math.cos(a)), sicher=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const HUNDNAH=0.40, SEITE=0.34;      // so nah kommt sie ihm höchstens · so weit seitlich steht die Kamera (Winkel)

/* wer(): der Eintrag im Rudel, der mitkommt · figur(): das Mädchen · steuer(): Stick und Tasten {x,y} · sicht: der Blickwinkel, den die Finger drehen · hinaus(), heim(sek): zu Hause aufräumen (spiel.js) */
export function spaziergang({rd, laute, haus, wer, heisst, figur:holeFigur, steuer, sicht, merke, dunkel, hinaus, heim:zuhause}){
  const kam=new THREE.PerspectiveCamera(52,1,0.1,140), huelle=$('gassi'), oben=$('gassioben'), sagt=$('gassisagt'), karte=$('gassiende'), frage=$('gassifrage'), mini=$('gassikarte'), V=new THREE.Vector3(), V2=new THREE.Vector3(), HAND=new THREE.Vector3(), AUGEN=new THREE.Vector3();
  let A=null, leine=null, herzen=null, figur=null, q=null, hund=null, ich=null, W=null, ablauf=null, stand='', auf=false, dt=0, t=0, licht0=null, sichtWar=null;
  const meine=new Map(), G={x:0,z:0,w:0,s:0,q:0,v:0}, ziel=new THREE.Vector3(); let kurs=0, flott=1, tempo=0, gang=null, warteStick=false, weit=0, sW=0, straff=0, steht=0, buecken=null, gesagtBis=0, karteT=0, liste=[], beute=null;
  const name=()=>heisst();
  const sag=(text,sek=2.4)=>{ sagt.textContent=text; sagt.hidden=false; sagt.style.animation='none'; void sagt.offsetWidth; sagt.style.animation=''; gesagtBis=t+sek; };
  const chip=(titel,klein,sek=2.6)=>{ oben.innerHTML=`<div class="schild">${klein?`<small>${klein}</small>`:''}<b>${titel}</b></div>`; oben.hidden=false; chip.bis=t+sek; }; chip.bis=0;

  /* ---------- Ablauf ---------- */
  function* warte(s){ for(let u=0;u<s;u+=dt) yield; }
  function* blende(tu){ for(let u=0;u<0.35;u+=dt){ dunkel.style.opacity=u/0.35; yield; } dunkel.style.opacity=1; yield; tu(); yield; yield; for(let u=0;u<0.45;u+=dt){ dunkel.style.opacity=1-u/0.45; yield; } dunkel.style.opacity=0; }

  /* ---------- Sie läuft: dasselbe Tempo wie zu Hause. Wer ungefähr nach vorn drückt, folgt dem Weg, auch in der Kurve ---------- */
  function schiebe(x,z){ const p=woAuf(W,{x,z},G.s); let s=klemm(p.s,0.4,W.n+2), qq=klemm(p.q,RAND.links,RAND.rechts); let P=s!==p.s||qq!==p.q?stelle(W,s,qq):{x,z}; for(const f of A.fest){ const dx=P.x-f.x, dz=P.z-f.z, d=Math.hypot(dx,dz), r=f.r+0.24; if(d<r&&d>1e-4) P={x:f.x+dx/d*r,z:f.z+dz/d*r}; } G.x=P.x; G.z=P.z; G.s=s; G.q=qq; }
  function gehe(vx,vz,v){ const ax=G.x, az=G.z; let x=ax+vx*v*dt, z=az+vz*v*dt; const n=vomHund(ich.H,{x,z}), w=vomHund(ich.H,{x:ax,z:az}); if(n.d<HUNDNAH&&n.d<w.d){ const nx=w.x/(w.d||1), nz=w.z/(w.d||1), quer=-vx*nz+vz*nx, r=(Math.sign(quer)||1)*Math.max(0.6,Math.abs(quer)); x=ax-nz*r*v*dt; z=az+nx*r*v*dt; const m=vomHund(ich.H,{x,z}); if(m.d<HUNDNAH-0.02&&m.d>1e-3){ const f=Math.min(HUNDNAH-0.02-m.d,dt*1.2)/m.d; x+=m.x*f; z+=m.z*f; } }      // er ist fest: um ihn läuft sie herum
    schiebe(x,z);
    /* die Leine ist zu Ende: Hält ihn etwas fest, bremst sie das kurz, dann gibt er nach */
    const dx=G.x-ich.H.x, dz=G.z-ich.H.z, d=Math.hypot(dx,dz); if(d>LEINE.lang){ if(haelt()){ straff+=dt; const f=LEINE.lang/d; schiebe(ich.H.x+dx*f,ich.H.z+dz*f); } else if(d>LEINE.lang+0.05){ const f=(d-LEINE.lang)/d; ich.H.x+=dx*f; ich.H.z+=dz*f; } }
    return Math.hypot(G.x-ax,G.z-az)/Math.max(dt,1e-4); }
  function laufen(){ const {x:sx,y:sy}=steuer(); let x=sx, y=sy, l=Math.hypot(x,y); tempo=0; if(l<=0.12){ flott=1; warteStick=false; } if(straff>0&&d_()<LEINE.lang-0.12) straff=Math.max(0,straff-dt*2);
    if(l>0.12&&!warteStick&&!buecken&&stand==='weg'){ gang=null; if(l>1){ x/=l; y/=l; l=1; } const c=Math.cos(sicht.w), s=Math.sin(sicht.w); let w=Math.atan2(x*c+y*s,-x*s+y*c); const wegW=stelle(W,G.s).w; for(const r of [wegW,wegW+Math.PI]){ const ab=winkel(w-r), a=Math.abs(ab); if(a<0.95){ w=r+ab*weich((a-0.30)/0.65); } }
      flott+=((l<0.5?0.35+1.8*l:1.25+2.25*Math.min(1,(l-0.5)/0.35))-flott)*Math.min(1,dt*8); tempo=gehe(Math.sin(w),Math.cos(w),flott); G.w+=winkel(w-G.w)*Math.min(1,dt*12); }
    else if(gang&&stand==='weg'){ const dx=gang.x-G.x, dz=gang.z-G.z, d=Math.hypot(dx,dz); if(d>(gang.nah??0.05)&&(gang.t=(gang.t||0)+dt)<9){ const w=Math.atan2(dx,dz); tempo=gehe(Math.sin(w),Math.cos(w),Math.min(d>2.5?2.4:1.5,0.4+d*2.6)); G.w+=winkel(w-G.w)*Math.min(1,dt*10); if(tempo<0.12) gang.t+=dt*3; } else { const g=gang, w=g.w??G.w; const ab=winkel(w-G.w); if(Math.abs(ab)>0.12&&!g.fertig){ G.w+=ab*Math.min(1,dt*9); } else { gang=null; g.dann?.(d<(g.nah??0.05)+0.7); } } }
    G.v+=(tempo-G.v)*Math.min(1,dt*6); steht=tempo<0.15?steht+dt:0; if(tempo>0.3){ const w=Math.atan2(Math.sin(G.w),Math.cos(G.w)); kurs+=winkel(w-kurs)*Math.min(1,dt*4); } }
  const d_=()=>Math.hypot(G.x-ich.H.x,G.z-ich.H.z);
  const geheZu=(p,nah,dann,w)=>{ gang={x:p.x,z:p.z,nah,dann,w}; };

  /* ---------- Er läuft neben ihr. `lockt`: etwas, das ihn gerade interessiert {p, tu} ---------- */
  let lockt=null; const haelt=()=>!!lockt?.fest;
  const zuIhr=()=>winkel(Math.atan2(G.x-ich.H.x,G.z-ich.H.z)-ich.H.w), schau=(h=0.45)=>[klemm(zuIhr(),-1.15,1.15),h];
  /* ein Schritt auf z zu, so schnell wie nötig */
  function vor(z,v,nah=0.06,wie){ const H=ich.H, dx=z.x-H.x, dz=z.z-H.z, d=Math.hypot(dx,dz); if(d<nah){ H.v*=Math.exp(-9*dt); return d; } const ab=ich.dreheZu(Math.atan2(dx,dz),9), soll=Math.min(v,0.25+d*3.4)*Math.max(0.12,1-ab*0.75); H.v+=(soll-H.v)*Math.min(1,dt*8); const s=Math.min(d,H.v*dt); H.x+=dx/d*s; H.z+=dz/d*s; H.geh=s/Math.max(dt,1e-3); if(wie) ich.setz(wie); return d; }
  const abstandHalten=()=>{ const v=vomHund(ich.H,G); if(v.d<0.36&&v.d>1e-3){ const m=Math.min((0.36-v.d)*Math.min(1,dt*9),dt*1.4); ich.H.x-=v.x/v.d*m; ich.H.z-=v.z/v.d*m; } for(const f of A.fest){ const dx=ich.H.x-f.x, dz=ich.H.z-f.z, d=Math.hypot(dx,dz), r=f.r+0.26; if(d<r&&d>1e-4){ ich.H.x=f.x+dx/d*r; ich.H.z=f.z+dz/d*r; } } const p=woAuf(W,ich.H,G.s), qq=klemm(p.q,RAND.links+0.02,RAND.rechts+0.6); if(qq!==p.q){ const k=stelle(W,p.s,qq); ich.H.x=k.x; ich.H.z=k.z; } };
  function* beiIhr(){ let ruhe=0, was='', wasT=0, seite=1, hechel=0, naechst=9+Math.random()*10; while(true){ const H=ich.H, v=G.v, s=Math.sin(kurs), c=Math.cos(kurs);
      if(lockt){ const l=lockt; yield* l.tu(l); if(lockt===l) lockt=null; ruhe=0; continue; }
      const vorn=0.42+0.22*Math.min(3.5,v)+0.10*Math.sin(t*0.6), quer=0.66*seite+0.08*Math.sin(t*0.43), z={x:G.x+s*vorn-c*quer, z:G.z+c*vorn+s*quer}, d=Math.hypot(z.x-H.x,z.z-H.z);
      if(steht<0.5||d>1.15&&ruhe<0.1){ ruhe=0; if(v>2.4) hechel=Math.min(7,hechel+dt*1.6); vor(z,Math.min(4.4,Math.max(1.1,v*1.18+d*1.5)),0.10,{froh:0.9,maul:v>2.4?0.35:0,blick:[Math.sin(t*0.9)*0.25,0.05]}); if(d<0.45&&v>0.3) ich.dreheZu(kurs,5); if(d<0.10) ich.setz({froh:0.8});
        if((naechst-=dt)<0&&v<1.9&&v>0.4){ naechst=12+Math.random()*14; const p=woAuf(W,H,G.s), z2=stelle(W,p.s+1.1+v*0.5,1.5+Math.random()*0.7); lockt={art:'schnuppert', p:z2, tu:schnuppert}; } }
      else { if(ruhe===0){ was=hechel>1.5?'sitzt':['sitzt','schaut','schnueffelt','sitzt'][Math.random()*4|0]; wasT=0; } ruhe+=dt; wasT+=dt; hechel=Math.max(0,hechel-dt); H.v=0; if(wasT>5.5){ was=['sitzt','schaut','schnueffelt','sitzt','schuettelt'][Math.random()*5|0]; wasT=0; }
        if(Math.abs(zuIhr())>0.8&&was!=='schnueffelt') ich.dreheZu(Math.atan2(G.x-H.x,G.z-H.z),3); ich.setz(was==='sitzt'?{haltung:'sitzt',froh:0.7,hecheln:hechel>0?1:0,blick:schau(0.5),kipp:Math.sin(t*0.8)>0.85?0.28:0}:was==='schnueffelt'?{haltung:'schnueffelt',froh:0.5,blick:[Math.sin(t*2.2)*0.5,0]}:was==='schuettelt'&&wasT<0.9?{schuetteln:Math.sin(Math.PI*wasT/0.9),froh:0.4}:{froh:0.7,hecheln:hechel>0?1:0,blick:schau(0.4)}); }
      abstandHalten(); yield; } }
  /* schnuppert kurz am Wegrand, läuft sie weiter, kommt er nach */
  function* schnuppert(l){ for(let u=0;u<2.2&&d_()<LEINE.lang-0.15;u+=dt){ if(vor(l.p,1.6,0.10,{haltung:'schnueffelt',froh:0.5})<0.12) break; abstandHalten(); yield; } for(let u=0;u<1.7&&d_()<LEINE.lang-0.25;u+=dt){ ich.H.v=0; ich.setz({haltung:'schnueffelt',froh:0.6,blick:[Math.sin(u*2.4)*0.5,0]}); yield; } }

  /* ---------- Bild ---------- */
  function haltung(){ const s=Math.sin(G.w), c=Math.cos(G.w), kopf=ich.K.kopf.getObjectByName('augen'); let sch; if(kopf){ const dx=ich.H.x-G.x, dz=ich.H.z-G.z; if(Math.abs(winkel(Math.atan2(dx,dz)-G.w))<1.9&&(steht>0.6||tempo<1.5&&Math.sin(t*0.37)>0.55)){ if(!kopf.geometry.boundingBox) kopf.geometry.computeBoundingBox(); kopf.updateWorldMatrix(true,false); sch=kopf.localToWorld(kopf.geometry.boundingBox.getCenter(AUGEN)); } }
    const zug=klemm((d_()-LEINE.lang+0.35)/0.35), r=0.27-0.05*zug, y=0.615+0.10*zug+0.012*Math.sin(t*(tempo>1.5?11:6))*Math.min(1,tempo), v=0.17+0.10*zug, o={schau:sch, greif:{R:{ziel:V2.set(G.x+s*v-c*r,y,G.z+c*v+s*r).clone(), dir:[0.05,-0.60+0.5*zug,0.8], palm:[1,0,0], w:1}}};      // die rechte Hand hält die Leine, zieht er, geht der Arm mit
    if(buecken){ buecken.t+=dt; const u=buecken.t/buecken.T, b=Math.sin(Math.PI*klemm(u)); o.beugt=1.15*b; o.schau=buecken.p; if(!buecken.tat&&u>0.45){ buecken.tat=true; buecken.tu?.(); } if(u>=1){ const f=buecken; buecken=null; f.dann?.(); } }
    figur.objekt.position.set(G.x,0,G.z); figur.objekt.rotation.y=G.w; figur.animiere(dt,tempo,G.w,o); }
  function kamera(sofort){ const hoch=innerWidth<innerHeight; kam.aspect=innerWidth/innerHeight; kam.fov=hoch?52:40; kam.updateProjectionMatrix(); const w=stelle(W,G.s).w; if(!sofort) sicht.w+=winkel(w-sW); sW=w; sicht.d=klemm(sicht.d,2.9,8.5); sicht.h=klemm(sicht.h,0.10,1.2);
    const f=winkel(sicht.w-Math.PI-w), nach=Math.cos(f)*1.10; V.set(G.x+(ich.H.x-G.x)*0.36+Math.sin(w)*nach,0.84,G.z+(ich.H.z-G.z)*0.36+Math.cos(w)*nach); if(sofort) ziel.copy(V); else ziel.lerp(V,1-Math.exp(-6*dt));
    let d=sicht.d+0.55*Math.max(0,d_()-1.2); const cw=Math.cos(sicht.h); for(let i=0;i<14;i++){ const p=woAuf(W,{x:ziel.x+Math.sin(sicht.w)*cw*d,z:ziel.z+Math.cos(sicht.w)*cw*d},G.s); if(p.q>RAND.links-0.15&&p.q<3.7) break; d*=0.93; } weit+=((d-weit))*(sofort?1:1-Math.exp(-8*dt));      // nicht durch Zaun und Büsche schauen
    kam.position.set(ziel.x+Math.sin(sicht.w)*cw*weit, Math.max(0.35,ziel.y+Math.sin(sicht.h)*weit), ziel.z+Math.cos(sicht.w)*cw*weit); kam.lookAt(ziel); }

  /* ---------- Hinein und hinaus ---------- */
  function baue(){ if(A) return; A=baueLandschaft(); leine=baueLeine(A.szene); herzen=funkeln(A.szene); }
  function los(punkte){ if(ablauf) return false; q=wer(); hund=q.tier; W=wegAus(punkte); beute={muenzen:0, leckerli:{}, spielzeug:[], treffen:[], strafe:0, pfuetzen:0}; ablauf=function*(){ stand='hin'; yield* blende(()=>{ hinaus(); baue(); tritt(); huelle.hidden=false; document.body.classList.add('spaziert'); }); stand='weg'; hund.gassi.mal++; while(G.s<W.n-0.4) yield; yield* ankunft(); }(); return true; }
  function tritt(){ figur=holeFigur(); const w=q.welpe; if(!meine.has(w)) meine.set(w, darsteller(w,{hoehe:()=>0, stimme:laute.stimme({hoehe:FELLE[hund.farbe].hoehe, laut:1.15})})); ich=meine.get(w); licht0??=w.licht.value.clone(); w.tor.uTorN.value.w=0; w.tor.uDa.value=1; w.objekt.visible=true; A.szene.add(w.objekt,figur.objekt); figur.objekt.visible=true; figur.objekt.position.y=0; leine.an(w.K); leine.zeig(true);
    A.starte(W,(Math.random()*1e6|0)+1); liste=plane(W,haus,hund); const p=stelle(W,0.8,-0.35), h=stelle(W,1.3,0.40); Object.assign(G,{x:p.x,z:p.z,w:p.w,s:0.8,q:-0.35,v:0,max:0}); kurs=p.w; ich.stelle(h.x,h.z,p.w); ich.tu(beiIhr()); lockt=gang=buecken=null; straff=steht=tempo=0; flott=1; t=0; gesagtBis=chip.bis=0; warteStick=true; auf=true;
    sichtWar={...sicht}; sW=p.w; Object.assign(sicht,{w:p.w+Math.PI+SEITE,h:0.30,d:innerWidth<innerHeight?5.1:5.0}); weit=sicht.d; karte.hidden=frage.hidden=sagt.hidden=oben.hidden=true; mini.innerHTML=miniKarte(W); karteT=0; kamera(true); }
  function raeumAuf(){ ich.still(); leine.ab(); leine.zeig(false); q.welpe.licht.value.copy(licht0); licht0=null; q.welpe.objekt.removeFromParent(); figur.objekt.removeFromParent(); huelle.hidden=karte.hidden=frage.hidden=true; document.body.classList.remove('spaziert'); auf=false; stand=''; Object.assign(sicht,sichtWar); sichtWar=null; }
  /* zu Hause angekommen: Laune und Bindung, dann die Karte mit allem, was war */
  function lohn(anteil){ const wie=klemm(G.s/260)*klemm(anteil); if(G.s<20){ hund.gassi.bis=0; return; } q.hunde.freut(0,'spaziergang',0.006*wie); hund.gassi.bis=Date.now()+GASSI.pause*60000; }
  function* ankunft(){ stand='da'; gang=null; lohn(1); merke(); yield* warte(0.5); yield* ende(); }
  function* ende(){ stand='karte'; zeigEnde(); while(!karte.hidden) yield; yield* blende(()=>{ raeumAuf(); zuhause(t); merke(); }); }
  function zeigEnde(){ const z=[], b=beute, m=(bild,text,wert)=>z.push(`<li><i>${bild}</i><span>${text}</span><b>${wert??''}</b></li>`); if(b.muenzen) m('<em class="muenze"></em>','Gefunden','+'+b.muenzen);
    karte.innerHTML=`<h2>Wieder zu Hause</h2><p>${sicher(name())} ist glücklich und ${hund.zustand.fell>=0.8?'sehr schmutzig':'schmutzig'}.</p>${z.length?`<ul>${z.join('')}</ul>`:''}<button type="button" class="weiter" data-tun="heim">Hinein</button>`; karte.hidden=false; }
  karte.addEventListener('click',e=>{ if(e.target.closest('[data-tun=heim]')) karte.hidden=true; });
  $('gassiraus').addEventListener('click',()=>{ if(stand==='weg') frage.hidden=false; });
  frage.addEventListener('click',e=>{ const b=e.target.closest('button'); if(e.target===frage||b?.dataset.tun==='bleib') frage.hidden=true; else if(b?.dataset.tun==='raus'){ frage.hidden=true; lohn(G.s/W.n); ablauf=function*(){ stand='da'; yield* blende(()=>{ raeumAuf(); zuhause(t); merke(); }); }(); } });

  /* ---------- Antippen: Hund, sonst hingehen ---------- */
  const strahl=new THREE.Raycaster(), ball=new THREE.Sphere();
  const treffer=(x,y)=>{ strahl.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),kam); const p=q.welpe.objekt.position; ball.set(V.set(p.x,p.y+0.26,p.z),0.38); return strahl.ray.intersectsSphere(ball)?{art:'hund'}:null; };
  function tipp(x,y){ if(stand!=='weg') return false; const g=treffer(x,y); if(!g) return false; if(g.art==='hund') lobe(); return true; }
  function lobe(){ ich.K.kopf.getWorldPosition(V); for(let i=0;i<3;i++) herzen.neu(V,true,0.09); q.hunde.lob(); }

  return {los, tipp, get sichtWar(){ return sichtWar; }, get laeuft(){ return !!ablauf; }, get an(){ return !!ablauf&&auf; }, get stand(){ return stand; }, get ich(){ return ich; }, get sie(){ return G; }, get weg(){ return W; }, get landschaft(){ return A; }, get leine(){ return leine; }, get liste(){ return liste; }, get beute(){ return beute; }, get straff(){ return straff; }, get lockt(){ return lockt; }, get zeit(){ return t; }, get tempo(){ return tempo; }, kam, baue, geheZu,
    schritt(d){ if(!ablauf) return false; if(auf&&!frage.hidden) d=0; dt=d; const war=auf; if(auf) t+=d; if(d||!auf) if(ablauf.next().done) ablauf=null; if(!auf) return war; if(!d){ if(!window.__ohneBild) rd.render(A.szene,kam); return true; }
      laufen(); if(stand==='weg'&&G.s>G.max){ laeuftWeiter(hund,G.s-G.max,W.n); G.max=G.s; }
      ich.schritt(dt); haltung(); figur.objekt.updateMatrixWorld(true); q.welpe.objekt.updateMatrixWorld(true); figur.hand.getWorldPosition(HAND); leine.schritt(dt,HAND,ich.H);
      const w=stelle(W,G.s).w; A.schritt(G,G.s,w); q.welpe.licht.value.set(Math.sin(w+2.45)*0.55,0.75,Math.cos(w+2.45)*0.55).normalize(); kamera(); herzen.schritt(dt,rd.domElement.height); if(t>gesagtBis) sagt.hidden=true; if(t>chip.bis) oben.hidden=true; if((karteT-=dt)<0){ karteT=0.25; mini.querySelector('.punkt')?.setAttribute('transform',`translate(${W.karte[klemm(Math.round(G.s),0,W.n)].x} ${W.karte[klemm(Math.round(G.s),0,W.n)].y})`); }
      if(!window.__ohneBild) rd.render(A.szene,kam); return true; }};
}
