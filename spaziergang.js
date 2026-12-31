// Der Spaziergang (Paket 8): Sie läuft mit ihm an der Leine die Runde, die auf der Karte (karte.js) eingezeichnet wurde.
// Regeln und Zahlen: gassi.js · wie es draußen aussieht: landschaft.js · Leine: leine.js. Der Hund ist ein darsteller wie auf der Bühne. Zu Hause steht solange alles still.
// Die Finger bleiben die von zu Hause (spiel.js): links laufen, rechts umschauen, zwicken zoomt, antippen geht hin.
import * as THREE from 'three';
import {GASSI, FREUND, herzBild, laeuftWeiter, plane, wegAus, stelle, woAuf, nimmKiste, machAuf, strafe, befreundet, freund} from './gassi.js';
import {baueLandschaft, RAND, senke} from './landschaft.js';
import {dingBauen, dingWeg, spritzer} from './unterwegs.js';
import {ladeHund} from './hund.js';
import {schmutzig, MAGEN} from './stand.js';
import {LECKERLI, SPIELZEUG, symbol} from './waren.js';
import {FORM} from './spielbau.js';
import {foto} from './foto.js';
import {baueLeine, LEINE} from './leine.js';
import {darsteller} from './darsteller.js';
import {funkeln} from './streicheln.js';
import {vomHund, GR} from './aktion.js';
import {FELLE} from './felle.js';
import {miniKarte} from './karte.js';
import {hundBild} from './hundwahl.js';

const $=id=>document.getElementById(id), klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), weich=u=>{ u=klemm(u); return u*u*(3-2*u); }, winkel=a=>Math.atan2(Math.sin(a),Math.cos(a)), sicher=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const HUNDNAH=0.40, SEITE=()=>innerWidth<innerHeight?0.10:0.30;      // so nah kommt sie ihm höchstens · so weit seitlich steht die Kamera (Winkel). Hochkant weniger, sonst wäre die rechte Wegseite nicht im Bild

/* wer(): der Eintrag im Rudel, der mitkommt · figur(): das Mädchen · steuer(): Stick und Tasten {x,y} · sicht: der Blickwinkel, den die Finger drehen · hinaus(), heim(sek): zu Hause aufräumen (spiel.js) */
export function spaziergang({rd, laute, haus, wer, heisst, figur:holeFigur, steuer, sicht, merke, dunkel, hinaus, heim:zuhause, gefunden}){
  const kam=new THREE.PerspectiveCamera(52,1,0.1,140), huelle=$('gassi'), oben=$('gassioben'), sagt=$('gassisagt'), karte=$('gassiende'), frage=$('gassifrage'), mini=$('gassikarte'), V=new THREE.Vector3(), V2=new THREE.Vector3(), HAND=new THREE.Vector3(), AUGEN=new THREE.Vector3();
  let A=null, leine=null, herzen=null, figur=null, q=null, hund=null, ich=null, W=null, ablauf=null, stand='', auf=false, dt=0, t=0, licht0=null, sichtWar=null;
  const meine=new Map(), G={x:0,z:0,w:0,s:0,q:0,v:0}, ziel=new THREE.Vector3(); let kurs=0, stoss=0, seite=1, flott=1, tempo=0, gang=null, warteStick=false, weit=0, sW=0, straff=0, steht=0, buecken=null, gesagtBis=0, karteT=0, liste=[], beute=null, spritz=null, gast=null, schwebt=null;
  const name=()=>heisst();
  const sag=(text,sek=2.4)=>{ sagt.textContent=text; sagt.hidden=false; sagt.style.animation='none'; void sagt.offsetWidth; sagt.style.animation=''; gesagtBis=t+sek; };
  const chip=(titel,klein,sek=2.6)=>{ oben.innerHTML=`<div class="schild">${klein?`<small>${klein}</small>`:''}<b>${titel}</b></div>`; oben.hidden=false; chip.bis=t+sek; }; chip.bis=0;

  /* ---------- Ablauf ---------- */
  function* warte(s){ for(let u=0;u<s;u+=dt) yield; }
  function* blende(tu){ for(let u=0;u<0.35;u+=dt){ dunkel.style.opacity=u/0.35; yield; } dunkel.style.opacity=1; yield; tu(); yield; yield; for(let u=0;u<0.45;u+=dt){ dunkel.style.opacity=1-u/0.45; yield; } dunkel.style.opacity=0; }

  /* ---------- Sie läuft: dasselbe Tempo wie zu Hause. Wer ungefähr nach vorn drückt, folgt dem Weg, auch in der Kurve ---------- */
  function schiebe(x,z){ const p=woAuf(W,{x,z},G.s); let s=klemm(p.s,0.4,W.n+2), qq=klemm(p.q,RAND.links,RAND.rechts); let P=s!==p.s||qq!==p.q?stelle(W,s,qq):{x,z}; for(const f of A.fest){ const dx=P.x-f.x, dz=P.z-f.z, d=Math.hypot(dx,dz), r=f.r+0.24; if(d<r&&d>1e-4) P={x:f.x+dx/d*r,z:f.z+dz/d*r}; } G.x=P.x; G.z=P.z; G.s=s; G.q=qq; }
  function gehe(vx,vz,v){ const ax=G.x, az=G.z; let x=ax+vx*v*dt, z=az+vz*v*dt; const n=vomHund(ich.H,{x,z}), w=vomHund(ich.H,{x:ax,z:az}); if(n.d<HUNDNAH&&n.d<w.d){ stoss=Math.min(1,stoss+dt*2); const nx=w.x/(w.d||1), nz=w.z/(w.d||1), quer=-vx*nz+vz*nx, r=(Math.sign(quer)||1)*Math.max(0.6,Math.abs(quer)); x=ax-nz*r*v*dt; z=az+nx*r*v*dt; const m=vomHund(ich.H,{x,z}); if(m.d<HUNDNAH-0.02&&m.d>1e-3){ const f=Math.min(HUNDNAH-0.02-m.d,dt*1.2)/m.d; x+=m.x*f; z+=m.z*f; } }      // er ist fest: um ihn läuft sie herum
    schiebe(x,z);
    /* die Leine ist zu Ende: Hält ihn etwas fest, bremst sie das kurz, dann gibt er nach */
    const dx=G.x-ich.H.x, dz=G.z-ich.H.z, d=Math.hypot(dx,dz); if(d>LEINE.lang){ if(haelt()){ straff+=dt; const f=LEINE.lang/d; schiebe(ich.H.x+dx*f,ich.H.z+dz*f); } else if(d>LEINE.lang+0.05){ const f=Math.min(d-LEINE.lang,dt*6)/d; ich.H.x+=dx*f; ich.H.z+=dz*f; } }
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
  /* nie ineinander: Ist er beschäftigt, tritt sie ein Stück zur Seite, sonst er */
  const trenne=()=>{ const v=vomHund(ich.H,G); if(v.d>=0.36||v.d<1e-3) return; const m=Math.min((0.36-v.d)*Math.min(1,dt*9),dt*1.5)/v.d; if(haelt()) schiebe(G.x+v.x*m,G.z+v.z*m); else { ich.H.x-=v.x*m; ich.H.z-=v.z*m; } };
  const abstandHalten=()=>{ for(const f of A.fest){ const dx=ich.H.x-f.x, dz=ich.H.z-f.z, d=Math.hypot(dx,dz), r=f.r+0.26; if(d<r&&d>1e-4){ const m=Math.min(r-d,dt*3)/d; ich.H.x+=dx*m; ich.H.z+=dz*m; } } const p=woAuf(W,ich.H,G.s), qq=klemm(p.q,RAND.links+0.02,RAND.rechts+0.6); if(qq!==p.q){ const m=klemm(qq-p.q,-dt*3,dt*3); ich.H.x-=Math.cos(p.w)*m; ich.H.z+=Math.sin(p.w)*m; } };
  function* beiIhr(){ let ruhe=0, was='', wasT=0, hechel=0, naechst=9+Math.random()*10; while(true){ const H=ich.H, v=G.v, s=Math.sin(kurs), c=Math.cos(kurs);
      if(lockt){ const l=lockt; yield* l.tu(l); if(lockt===l) lockt=null; ruhe=0; continue; }
      /* er läuft rechts neben ihr. Ist da kein Platz (Rand, Bank, Laterne) oder steht er ihr im Weg, wechselt er die Seite */
      if(stoss>0.45){ seite=-seite; stoss=0; } else if(seite>0&&G.q>2.35) seite=-1; else if(seite<0&&G.q<0.9&&(G.q<-1.2||v>0.5)) seite=1; stoss=Math.max(0,stoss-dt*0.4);
      const vorn=0.42+0.22*Math.min(3.5,v)+0.10*Math.sin(t*0.6), quer=0.66*seite+0.08*Math.sin(t*0.43), z={x:G.x+s*vorn-c*quer, z:G.z+c*vorn+s*quer}, d=Math.hypot(z.x-H.x,z.z-H.z);
      if(steht<0.5||d>1.15&&ruhe<0.1){ ruhe=0; if(v>2.4) hechel=Math.min(7,hechel+dt*1.6); vor(z,Math.min(4.4,Math.max(1.1,v*1.18+d*1.5)),0.10,{froh:0.9,maul:v>2.4?0.35:0,blick:[Math.sin(t*0.9)*0.25,0.05]}); if(d<0.45&&v>0.3) ich.dreheZu(kurs,5); if(d<0.10) ich.setz({froh:0.8});
        if((naechst-=dt)<0&&v<1.9&&v>0.4){ naechst=12+Math.random()*14; const p=woAuf(W,H,G.s), z2=stelle(W,p.s+1.1+v*0.5,1.5+Math.random()*0.7); lockt={art:'schnuppert', p:z2, tu:schnuppert}; } }
      else { if(ruhe===0){ was=hechel>1.5?'sitzt':['sitzt','schaut','schnueffelt','sitzt'][Math.random()*4|0]; wasT=0; } ruhe+=dt; wasT+=dt; hechel=Math.max(0,hechel-dt); H.v=0; if(wasT>5.5){ was=['sitzt','schaut','schnueffelt','sitzt','schuettelt'][Math.random()*5|0]; wasT=0; }
        if(Math.abs(zuIhr())>0.8&&was!=='schnueffelt') ich.dreheZu(Math.atan2(G.x-H.x,G.z-H.z),3); ich.setz(was==='sitzt'?{haltung:'sitzt',froh:0.7,hecheln:hechel>0?1:0,blick:schau(0.5),kipp:Math.sin(t*0.8)>0.85?0.28:0}:was==='schnueffelt'?{haltung:'schnueffelt',froh:0.5,blick:[Math.sin(t*2.2)*0.5,0]}:was==='schuettelt'&&wasT<0.9?{schuetteln:Math.sin(Math.PI*wasT/0.9),froh:0.4}:{froh:0.7,hecheln:hechel>0?1:0,blick:schau(0.4)}); }
      abstandHalten(); yield; } }
  /* schnuppert kurz am Wegrand, läuft sie weiter, kommt er nach */
  function* schnuppert(l){ for(let u=0;u<2.2&&d_()<LEINE.lang-0.15;u+=dt){ if(vor(l.p,1.6,0.10,{haltung:'schnueffelt',froh:0.5})<0.12) break; abstandHalten(); yield; } for(let u=0;u<1.7&&d_()<LEINE.lang-0.25;u+=dt){ ich.H.v=0; ich.setz({haltung:'schnueffelt',froh:0.6,blick:[Math.sin(u*2.4)*0.5,0]}); yield; } }

  /* ---------- Was unterwegs passiert (plane() in gassi.js). Jedes Ereignis ist nur da, solange es in der Nähe ist ---------- */
  const weg_=(e,p)=>Math.hypot(e.x-p.x,e.z-p.z), hinten=9, vorne=50;
  const herz=(p,n,h=true,streu=0.16)=>{ for(let i=0;i<n;i++) herzen.neu(p,h,streu); };
  const kopf=d=>d.K.kopf.getWorldPosition(new THREE.Vector3());
  /* ruft ihn weg: antippen oder an der Leine weiterziehen */
  const weggezogen=()=>straff>0.75;
  function ereignisse(){ for(const e of liste){ const nah=e.s-G.s, da=nah>-hinten-(e.art==='haufen'?14:0)&&nah<vorne&&!e.weg;
      if(e.art==='nachbar'){ nachbarn(e,nah); continue; }
      if(e.art==='haufen'&&!e.gemacht){ if(!lockt?.fest&&stand==='weg'&&nah<2.5&&nah>-6&&d_()<1.6) lockt={art:'haufen', e, fest:true, muss:true, tu:macht}; continue; }
      if(da&&!e.ding){ const p=e.art==='haufen'?e:stelle(W,e.s,e.q); e.x=p.x; e.z=p.z; e.ding=dingBauen(A,e,p); A.szene.add(e.ding); if(e.art==='muell') e.reizt=Math.random()<0.88; if(e.art==='pfuetze') e.reizt=Math.random()<0.62; if(e.art==='kiste') e.reizt=Math.random()<0.7; } else if(!da&&e.ding){ dingWeg(e.ding); e.ding=null; } if(!e.ding) continue;
      const dH=weg_(e,ich.H), dG=weg_(e,G), frei=stand==='weg'&&(!lockt||lockt.art==='schnuppert')&&!e.fertig&&d_()<LEINE.lang-0.2;
      if(e.art==='kiste'){ if(!e.fertig){ const u=(t*0.45+e.s)%1; e.ding.scale.set(1+0.035*Math.sin(t*3.1+e.s),1-0.03*Math.sin(t*3.1+e.s),1+0.035*Math.sin(t*3.1+e.s)); if(u<dt*0.45&&nah<16) herzen.neu(V.set(e.x,0.36,e.z),false,0.20); if(dG<0.80&&stand==='weg'&&!buecken) oeffne(e); else if(frei&&e.reizt&&dH<2.2&&nah>-0.3){ e.reizt=false; lockt={art:'kiste', e, tu:zeigtAn}; } } else if(e.auf!==undefined){ e.auf=Math.min(1,e.auf+dt*2.6); const k=e.ding.userData.deckel, u=e.auf; k.position.set(0.10*u-0.02,0.262+0.30*Math.sin(Math.PI*Math.min(1,u*0.72))*1.2-0.27*Math.max(0,u-0.6)/0.4*0.62,-0.30*u); k.rotation.set(-2.15*weich(u),0.25*u,0); e.ding.scale.setScalar(1); } }
      else if(e.art==='pfuetze'){ const st=e.ding.userData.stoss; st.value+=dt; const drin=dH<e.r*0.80; if(drin&&!e.war){ platsch(e,ich.H.v>1.2?1:0.7); } if(drin&&ich.H.geh>0.6&&(e.tropf=(e.tropf||0)-dt)<0){ e.tropf=0.22; spritz.neu(ich.H.x,ich.H.z,4,0.55); } e.war=drin; if(dG<e.r*0.75&&tempo>0.8&&(e.ihr=(e.ihr||0)-dt)<0){ e.ihr=0.28; spritz.neu(G.x,G.z,5,0.5); st.value=Math.min(st.value,0.3); }
        if(frei&&e.reizt&&dH<2.3&&!drin){ e.reizt=false; lockt={art:'pfuetze', e, tu:planscht}; } }
      else if(e.art==='muell'){ if(frei&&e.reizt&&dH<2.5){ e.reizt=false; lockt={art:'muell', e, fest:true, tu:schnappt}; } }
      else if(e.art==='haufen'){ if(!e.gewarnt&&nah<-8&&!e.fertig){ e.gewarnt=true; sag('Das Häufchen liegt noch da'); } } }
    if(schwebt){ schwebt.t+=dt; const s=schwebt, u=s.t; s.o.position.set(s.x,0.55+0.42*weich(u/0.7)+0.025*Math.sin(u*2.6),s.z); s.o.rotation.y=u*1.6; s.o.scale.setScalar(1.9*weich(u/0.5)*(u>s.T-0.4?Math.max(0.001,(s.T-u)/0.4):1)); if((s.f=(s.f||0)-dt)<0){ s.f=0.10; herzen.neu(s.o.position,false,0.20); } if(u>=s.T){ s.o.removeFromParent(); schwebt=null; } } }
  function platsch(e,wucht){ e.ding.userData.stoss.value=0; spritz.neu(ich.H.x,ich.H.z,16,wucht); if(!e.nass){ e.nass=true; schmutzig(hund,'pfuetze'); beute.pfuetzen++; sag('Platsch!',1.6); } }
  /* die Box: sie beugt sich hin, der Deckel springt auf */
  const bild3d=id=>foto(rd,FORM[id].bau(),0.75,FORM[id].ansicht??[0.25,0.55,0.18]);
  function oeffne(e){ if(e.fertig||buecken) return; gang=null; const w=Math.atan2(e.x-G.x,e.z-G.z); G.w+=winkel(w-G.w)*0.6; if(!nimmKiste(haus)){ e.fertig=true; e.auf=0; return sag('Leider leer'); } e.fertig=true;
    buecken={t:0, T:1.25, p:new THREE.Vector3(e.x,0.25,e.z), tu(){ e.auf=0; const f=machAuf(haus), P=new THREE.Vector3(e.x,0.5,e.z); e.fund=f; herz(P,12,false,0.32); if(f.art==='muenzen'){ beute.muenzen+=f.zahl; chip(`<i class="muenze"></i> ${f.zahl} Münzen`); } else if(f.art==='leckerli'){ beute.leckerli[f.id]=(beute.leckerli[f.id]||0)+f.zahl; chip(`<i class="happen">${symbol(f.id)}</i> ${f.zahl} × ${LECKERLI[f.id].name}`, f.glas?'Die Tasche ist voll, der Rest kommt ins Glas':''); }
        else { beute.spielzeug.push(f.id); chip(SPIELZEUG[f.id].name,'Etwas ganz Besonderes!',6); const o=FORM[f.id].bau(); o.traverse(m=>{ m.castShadow=false; }); A.szene.add(o); schwebt={o,t:0,T:5.5,x:e.x,z:e.z}; gefunden?.(f.id); } merke(); }}; }
  /* er zeigt ihr die Box: läuft hin, schnuppert daran und schaut zu ihr */
  function* zeigtAn(l){ const e=l.e; for(let u=0;u<2.5&&!e.fertig&&d_()<LEINE.lang-0.15;u+=dt){ if(vor(e,2.0,0.56,{froh:1})<0.58) break; abstandHalten(); yield; } for(let u=0;u<2.4&&d_()<LEINE.lang-0.15&&(!e.fertig||u<0.6);u+=dt){ ich.H.v=0; ich.dreheZu(Math.atan2(e.x-ich.H.x,e.z-ich.H.z),6); ich.setz(u<1.2?{haltung:'schnueffelt',froh:0.9,blick:[Math.sin(u*3)*0.3,0]}:{froh:1,blick:schau(0.5),kipp:0.2}); yield; } }
  /* er rennt hinein und hüpft, außer sie zieht ihn vorher weiter oder ruft ihn (antippen) */
  function* planscht(l){ const e=l.e; let zieht=0; while(weg_(e,ich.H)>e.r*0.45){ if(l.genug) return yield* hoert(); zieht=d_()>LEINE.lang-0.12?zieht+dt:0; if(zieht>0.22) return; vor(e,3.0,0.1,{froh:1,maul:0.4}); yield; }
    for(let i=0;i<3&&d_()<LEINE.lang-0.1&&!l.genug;i++){ l.fest=true; const a=Math.random()*6.28, z={x:e.x+Math.cos(a)*e.r*0.35,z:e.z+Math.sin(a)*e.r*0.35}; yield* ich.satz(z,0.17,0.34); l.fest=false; platsch(e,1); if(i%2===0) ich.setz({bellt:1,froh:1}); yield; } for(let u=0;u<0.5&&d_()<LEINE.lang-0.1;u+=dt){ vor(stelle(W,woAuf(W,G,G.s).s+0.5,G.q+0.8),2.0,0.1,{froh:1}); yield; }
    for(let u=0;u<1.1;u+=dt){ ich.H.v=0; ich.setz({schuetteln:Math.sin(Math.PI*u/1.1),froh:0.6}); if((l.n=(l.n||0)-dt)<0){ l.n=0.12; spritz.neu(ich.H.x,ich.H.z,3,0.9); } yield; } }
  function* hoert(){ for(let u=0;u<0.9;u+=dt){ ich.H.v=0; ich.dreheZu(Math.atan2(G.x-ich.H.x,G.z-ich.H.z),7); ich.setz({froh:0.9,blick:schau(0.5),anlegen:u<0.4?0.6:0}); yield; } }
  /* Müll: Er schnuppert ein paar Sekunden daran. Ruft oder zieht sie ihn nicht weg, frisst er davon, und ihm wird flau */
  function* schnappt(l){ const e=l.e, brav=()=>l.genug||weggezogen()||e.weg; let u=0; while(weg_(e,ich.H)>0.42){ if(brav()) break; vor(e,2.1,0.30,{froh:0.8,haltung:weg_(e,ich.H)<1?'schnueffelt':undefined}); if((u+=dt)>4) break; yield; } for(u=0;u<2.3&&!brav();u+=dt){ ich.H.v=0; ich.dreheZu(Math.atan2(e.x-ich.H.x,e.z-ich.H.z),7); ich.setz({haltung:'schnueffelt',froh:0.8,blick:[Math.sin(u*4)*0.35,0]}); yield; }
    if(brav()){ l.fest=false; e.fertig=true; if(!e.weg){ q.hunde.freut(0.02,'spaziergang',0.0006); herz(kopf(ich),3); sag('Brav!',1.6); } return yield* hoert(); }
    for(u=0;u<0.5;u+=dt){ ich.setz({haltung:'frisst',schnell:1,maul:0.9,froh:1}); yield; } e.weg=true; e.fertig=true; l.fest=false; const z=hund.zustand; z.magen=Math.max(z.magen,MAGEN.flau+0.10+0.04*Math.random()); z.laune=klemm(z.laune-0.06); beute.muell++; sag(`${name()} hat Müll gefressen, ihm ist flau`,3); merke();
    for(u=0;u<1.3;u+=dt){ ich.setz({kauen:1,froh:0.8}); yield; } for(u=0;u<2.6;u+=dt){ ich.H.v=0; ich.setz({haltung:'uebel',anlegen:0.8,muede:0.6,schleck:u%1.1<0.5?1:0}); yield; } }
  /* Häufchen: Er sucht sich eine Stelle am Rand, dreht eine Runde und macht. Solange muss sie warten */
  function* macht(l){ const e=l.e, p=woAuf(W,ich.H,G.s), z=stelle(W,p.s+0.7,1.62+Math.random()*0.25); for(let u=0;u<3&&weg_(ich.H,z)>0.12;u+=dt){ vor(z,1.5,0.10,{haltung:'schnueffelt',froh:0.5}); yield; } const w0=ich.H.w; for(let u=0;u<1.3;u+=dt){ ich.H.w=w0+u/1.3*Math.PI*2; ich.H.geh=0.4; ich.setz({haltung:'schnueffelt',froh:0.4,zwang:1}); yield; } ich.H.w=w0;
    for(let u=0;u<3.0;u+=dt){ ich.H.v=0; ich.setz({haltung:'hockt',froh:0.1,anlegen:0.35,blick:schau(0.35)}); if(u>2.1&&!e.gemacht){ e.gemacht=true; Object.assign(e,{x:ich.H.x-Math.sin(ich.H.w)*0.34,z:ich.H.z-Math.cos(ich.H.w)*0.34,w:ich.H.w}); e.s=woAuf(W,e,G.s).s; } yield; }
    for(let u=0;u<0.35;u+=dt){ vor({x:ich.H.x+Math.sin(ich.H.w),z:ich.H.z+Math.cos(ich.H.w)},1.4,0.1,{froh:0.8}); yield; } l.fest=false; for(let u=0;u<0.8;u+=dt){ ich.H.v=0; ich.setz({schuetteln:Math.sin(Math.PI*u/0.8),froh:0.8}); yield; } }
  /* Nachbarshund: sitzt am Zaun. Bleibt sie stehen, beschnuppern sich die beiden */
  function nachbarn(e,nah){ if(!gast) return; if(!e.x){ const p=stelle(W,e.s,e.q); e.x=p.x; e.z=p.z; e.w=p.w; }
    if(gast.e!==e){ if(nah<44&&nah>-4&&(!gast.e||gast.e.s-G.s<-hinten)){ gast.e=e; gast.d.wird(e.wer.fell); gast.d.stelle(e.x,e.z,e.w+Math.PI/2+0.5); gast.d.tu(sitztDa(e)); A.szene.add(gast.d.objekt); gast.d.objekt.visible=true; } return; }
    if(nah<-hinten-3){ gast.e=null; gast.d.still(); gast.d.objekt.removeFromParent(); return; } const d=weg_(ich.H,gast.d.H);
    if(!e.nahe&&weg_(G,gast.d.H)<6.5){ e.nahe=true; const p=freund(hund,e.wer.name); chip(`${hundBild({farbe:e.wer.fell})}${sicher(e.wer.name)}`,p>=FREUND.stufen[2]?'Dein Freund wartet schon':'von '+sicher(e.wer.mensch),4.5); }
    if(!e.fertig&&stand==='weg'&&(!lockt||lockt.art==='schnuppert')&&d<2.7&&d_()<LEINE.lang-0.25){ e.fertig=true; lockt={art:'nachbar', e, fest:true, tu:trifft}; } }
  const gastSchau=(d,z)=>[klemm(winkel(Math.atan2(z.x-d.H.x,z.z-d.H.z)-d.H.w),-1.15,1.15),0.25];
  function* sitztDa(e){ const d=gast.d; while(true){ const n=weg_(G,d.H)<9; if(n&&!e.bellt&&Math.random()<dt*0.5){ e.bellt=true; for(let u=0;u<0.12;u+=d.dt){ d.setz({haltung:'steht',bellt:1,froh:1}); yield; } } if(n) d.dreheZu(Math.atan2(ich.H.x-d.H.x,ich.H.z-d.H.z),2.5); d.setz(e.halloNoch&&!e.vorbei?{froh:1,schnell:1,haltung:'steht',blick:gastSchau(d,ich.H)}:{haltung:'sitzt',froh:n?1:0.4,hecheln:n?0.7:0,blick:n?gastSchau(d,ich.H):[Math.sin(d.uhr*0.6)*0.6,0.1],kipp:Math.sin(d.uhr*0.7)>0.8?0.25:0}); yield; } }
  function* trifft(l){ const e=l.e, d=gast.d, h=d.H; e.halloNoch=true; let u=0; const ab=()=>weggezogen()||l.genug; while(vomHund(ich.H,h).d>0.62&&!ab()){ vor(h,2.4,0.5,{froh:1}); if((u+=dt)>3) break; yield; }
    const nase=(o,z)=>({haltung:'schnueffelt',froh:1,blick:[Math.sin(o*3)*0.35,0]}); let zeit=0, seite=1; d.tu(function*(){ while(!e.vorbei){ d.dreheZu(Math.atan2(ich.H.x-h.x,ich.H.z-h.z),5); d.setz(zeit>1.1&&zeit<2.8?nase(d.uhr):zeit>=2.8?{haltung:'bogen',froh:1,schnell:1}:{froh:1,blick:gastSchau(d,ich.H)}); yield; } yield* sitztDa(e); }());
    while(zeit<4.6&&!ab()){ zeit+=dt; const w=Math.atan2(h.x-ich.H.x,h.z-ich.H.z); ich.dreheZu(w,6); ich.H.v=0; if(zeit>2.8&&!l.hopp){ l.hopp=true; ich.setz({bellt:1,froh:1}); } else ich.setz(zeit<2.8?nase(t):{haltung:'bogen',froh:1,schnell:1}); if(zeit>2.6&&!l.zaehlt){ l.zaehlt=true; const f=befreundet(hund,e.wer.name,'weg'); beute.treffen.push({...e.wer,p:f.p,stufe:f.stufe,neu:f.neu}); q.hunde.freut(0.05,'spaziergang',0.0008); herz(kopf(ich),4); herz(kopf(d),4); if(f.neu&&f.stufe>1){ chip(`${hundBild({farbe:e.wer.fell})}${sicher(e.wer.name)}`,'Jetzt '+FREUND.worte[f.stufe],4); } } yield; }
    e.vorbei=true; l.fest=false; for(u=0;u<0.4;u+=dt){ ich.setz({froh:1}); yield; } }

  /* ---------- Bild ---------- */
  function haltung(){ const s=Math.sin(G.w), c=Math.cos(G.w), kopf=ich.K.kopf.getObjectByName('augen'); let sch; if(kopf){ const dx=ich.H.x-G.x, dz=ich.H.z-G.z; if(Math.abs(winkel(Math.atan2(dx,dz)-G.w))<1.9&&(steht>0.6||tempo<1.5&&Math.sin(t*0.37)>0.55)){ if(!kopf.geometry.boundingBox) kopf.geometry.computeBoundingBox(); kopf.updateWorldMatrix(true,false); sch=kopf.localToWorld(kopf.geometry.boundingBox.getCenter(AUGEN)); } }
    const zug=klemm((d_()-LEINE.lang+0.35)/0.35), r=0.27-0.05*zug, y=0.615+0.10*zug+0.012*Math.sin(t*(tempo>1.5?11:6))*Math.min(1,tempo), v=0.17+0.10*zug, o={schau:sch, greif:{R:{ziel:V2.set(G.x+s*v-c*r,y,G.z+c*v+s*r).clone(), dir:[0.05,-0.60+0.5*zug,0.8], palm:[1,0,0], w:1}}};      // die rechte Hand hält die Leine, zieht er, geht der Arm mit
    if(buecken){ buecken.t+=dt; const u=buecken.t/buecken.T, b=Math.sin(Math.PI*klemm(u)); o.beugt=1.15*b; o.schau=buecken.p; if(!buecken.tat&&u>0.45){ buecken.tat=true; buecken.tu?.(); } if(u>=1){ const f=buecken; buecken=null; f.dann?.(); } }
    figur.objekt.position.set(G.x,0,G.z); figur.objekt.rotation.y=G.w; figur.animiere(dt,tempo,G.w,o); }
  let zuIhm=0.4, zurSeite=0;      // so weit schaut die Kamera zu ihm hinüber, wenn er etwas entdeckt hat, mehr · und so weit zu dem, was gleich am Weg liegt
  function kamera(sofort){ const hoch=innerWidth<innerHeight; kam.aspect=innerWidth/innerHeight; kam.fov=hoch?52:40; kam.updateProjectionMatrix(); const w=stelle(W,G.s).w; if(!sofort) sicht.w+=winkel(w-sW); sW=w; sicht.d=klemm(sicht.d,2.9,8.5); sicht.h=klemm(sicht.h,0.10,1.2);
    const f=winkel(sicht.w-Math.PI-w), nach=Math.cos(f)*1.10; zuIhm+=((lockt||stand!=='weg'?0.52:0.40)-zuIhm)*(sofort?1:1-Math.exp(-2.5*dt)); { let soll=0; if(!lockt) for(const e of liste) if(!e.fertig&&!e.weg&&(e.ding||gast?.e===e)&&e.s-G.s>-0.8&&e.s-G.s<11){ soll=klemm((e.q-G.q)*0.30,-0.6,0.6); break; } zurSeite+=(soll-zurSeite)*(sofort?1:1-Math.exp(-1.8*dt)); } V.set(G.x+(ich.H.x-G.x)*zuIhm+Math.sin(w)*nach-Math.cos(w)*zurSeite,0.84,G.z+(ich.H.z-G.z)*zuIhm+Math.cos(w)*nach+Math.sin(w)*zurSeite); if(stand==='karte'&&hoch) V.set(G.x+(ich.H.x-G.x)*0.5,-0.25,G.z+(ich.H.z-G.z)*0.5); if(sofort) ziel.copy(V); else ziel.lerp(V,1-Math.exp(-6*dt));
    let d=sicht.d+(hoch?1.05:0.5)*Math.max(0,d_()-1.2); const cw=Math.cos(sicht.h); for(let i=0;i<14;i++){ const p=woAuf(W,{x:ziel.x+Math.sin(sicht.w)*cw*d,z:ziel.z+Math.cos(sicht.w)*cw*d},G.s); if(p.q>RAND.links-0.15&&p.q<4.0) break; d*=0.93; } weit+=((d-weit))*(sofort?1:1-Math.exp(-8*dt));      // nicht durch Zaun und Büsche schauen
    kam.position.set(ziel.x+Math.sin(sicht.w)*cw*weit, Math.max(0.35,ziel.y+Math.sin(sicht.h)*weit), ziel.z+Math.cos(sicht.w)*cw*weit); kam.lookAt(ziel); }

  /* ---------- Hinein und hinaus ---------- */
  function baue(){ if(A) return; A=baueLandschaft(); leine=baueLeine(A.szene); herzen=funkeln(A.szene); spritz=spritzer(A.szene); }
  /* der Hund, der unterwegs am Zaun sitzt: einmal geladen, dann färbt er sich für jeden Nachbarn um */
  let laedt=null; const ladeGast=()=>laedt??=ladeHund('schoko').then(m=>{ m.objekt.scale.setScalar(GR); gast={d:darsteller(m,{hoehe:(x,z)=>-senke(Math.hypot(x-G.x,z-G.z)), stimme:laute.stimme({laut:0.7})}), m, e:null}; }).catch(e=>{ console.warn('Nachbarshund fehlt',e); laedt=null; });
  function los(punkte){ if(ablauf) return false; q=wer(); hund=q.tier; W=wegAus(punkte); beute={muenzen:0, leckerli:{}, spielzeug:[], treffen:[], strafe:0, pfuetzen:0, muell:0}; ladeGast(); ablauf=function*(){ stand='hin'; yield* blende(()=>{ hinaus(); baue(); tritt(); huelle.hidden=false; document.body.classList.add('spaziert'); }); stand='weg'; hund.gassi.mal++; while(G.s<W.n-0.4) yield; yield* ankunft(); }(); return true; }
  function tritt(){ figur=holeFigur(); const w=q.welpe; if(!meine.has(w)) meine.set(w, darsteller(w,{hoehe:()=>0, stimme:laute.stimme({hoehe:FELLE[hund.farbe].hoehe, laut:1.15})})); ich=meine.get(w); licht0??=w.licht.value.clone(); w.tor.uTorN.value.w=0; w.tor.uDa.value=1; w.objekt.visible=true; A.szene.add(w.objekt,figur.objekt); figur.objekt.visible=true; figur.objekt.position.y=0; leine.an(w.K); leine.zeig(true);
    A.starte(W,(Math.random()*1e6|0)+1); liste=plane(W,haus,hund); const p=stelle(W,0.8,-0.35), h=stelle(W,1.3,0.40); Object.assign(G,{x:p.x,z:p.z,w:p.w,s:0.8,q:-0.35,v:0,max:0}); kurs=p.w; ich.stelle(h.x,h.z,p.w); ich.tu(beiIhr()); lockt=gang=buecken=schwebt=null; if(gast) gast.e=null; straff=steht=tempo=stoss=0; flott=seite=1; t=0; gesagtBis=chip.bis=0; warteStick=true; auf=true;
    sichtWar={...sicht}; sW=p.w; Object.assign(sicht,{w:p.w+Math.PI+SEITE(),h:0.30,d:innerWidth<innerHeight?5.6:5.1}); weit=sicht.d; karte.hidden=frage.hidden=sagt.hidden=oben.hidden=true; mini.innerHTML=miniKarte(W); karteT=0; kamera(true); }
  function raeumAuf(){ ich.still(); leine.ab(); leine.zeig(false); q.welpe.licht.value.copy(licht0); licht0=null; q.welpe.objekt.removeFromParent(); figur.objekt.removeFromParent(); for(const e of liste) if(e.ding){ dingWeg(e.ding); e.ding=null; } if(gast){ gast.d.still(); gast.d.objekt.removeFromParent(); gast.e=null; } schwebt?.o.removeFromParent(); liste=[]; huelle.hidden=karte.hidden=frage.hidden=true; document.body.classList.remove('spaziert'); auf=false; stand=''; Object.assign(sicht,sichtWar); sichtWar=null; }
  /* zu Hause angekommen: Laune und Bindung, dann die Karte mit allem, was war */
  function lohn(anteil){ const wie=klemm(G.s/260)*klemm(anteil); beute.liegt=liste.filter(e=>e.art==='haufen'&&e.gemacht&&!e.fertig).length; if(beute.liegt) beute.strafe=strafe(haus,beute.liegt); if(G.s<20){ hund.gassi.bis=0; return; } q.hunde.freut(0,'spaziergang',0.006*wie); hund.gassi.bis=Date.now()+GASSI.pause*60000; }
  function* ankunft(){ stand='da'; gang=null; lohn(1); merke(); yield* warte(0.5); yield* ende(); }
  function* ende(){ stand='karte'; zeigEnde(); while(!karte.hidden) yield; yield* blende(()=>{ raeumAuf(); zuhause(t); merke(); }); }
  function zeigEnde(){ const z=[], b=beute, m=(bild,text,wert)=>z.push(`<li><i>${bild}</i><span>${text}</span><b>${wert??''}</b></li>`); if(b.muenzen) m('<em class="muenze"></em>','Gefunden','+'+b.muenzen); for(const id in b.leckerli) m(symbol(id),LECKERLI[id].name,'+'+b.leckerli[id]); for(const id of b.spielzeug) m(`<img src="${bild3d(id)}" alt="">`,`${SPIELZEUG[id].name}<small>Liegt in der Spielzeugkiste</small>`,'neu'); const T={}; for(const f of b.treffen) T[f.name]=f; for(const f of Object.values(T)) m(hundBild({farbe:f.fell}),`${sicher(f.name)}<small>${FREUND.worte[f.stufe][0].toUpperCase()+FREUND.worte[f.stufe].slice(1)}</small>`,herzBild(f.p)); if(b.liegt) m('<em class="haufen"></em>','Häufchen liegen gelassen<small>Ordnungsgeld</small>','−'+b.strafe);
    karte.innerHTML=`<h2>Wieder zu Hause</h2><p>${sicher(name())} ist glücklich und ${hund.zustand.fell>=0.8?'sehr schmutzig':'schmutzig'}.${b.muell?' Der Müll liegt ihm noch im Magen.':''}</p>${z.length?`<ul>${z.join('')}</ul>`:''}<button type="button" class="weiter" data-tun="heim">Hinein</button>`; karte.hidden=false; }
  karte.addEventListener('click',e=>{ if(e.target.closest('[data-tun=heim]')) karte.hidden=true; });
  $('gassiraus').addEventListener('click',()=>{ if(stand==='weg') frage.hidden=false; });
  frage.addEventListener('click',e=>{ const b=e.target.closest('button'); if(e.target===frage||b?.dataset.tun==='bleib') frage.hidden=true; else if(b?.dataset.tun==='raus'){ frage.hidden=true; lohn(G.s/W.n); ablauf=function*(){ stand='da'; yield* blende(()=>{ raeumAuf(); zuhause(t); merke(); }); }(); } });

  /* ---------- Antippen: Hund, sonst hingehen ---------- */
  const strahl=new THREE.Raycaster(), ball=new THREE.Sphere();
  const treffer=(x,y)=>{ strahl.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),kam); const p=q.welpe.objekt.position; ball.set(V.set(p.x,p.y+0.26,p.z),0.38); const h=strahl.ray.intersectsSphere(ball)?{art:'hund'}:null; let best=null, bd=1e9; for(const e of liste) if(e.ding&&!e.fertig&&['kiste','muell','haufen'].includes(e.art)){ const r=e.art==='kiste'?0.36:0.30+0.02*kam.position.distanceTo(e.ding.position), d=strahl.ray.distanceToPoint(V.set(e.x,e.art==='kiste'?0.2:0.06,e.z)); if(d<r&&d<bd){ bd=d; best={art:e.art,e}; } } if(gast?.e){ const g=gast.d.objekt.position; ball.set(V.set(g.x,g.y+0.26,g.z),0.36); if(!best&&!h&&strahl.ray.intersectsSphere(ball)) return {art:'nachbar',e:gast.e}; } return best&&(!h||best.art==='haufen'||bd<0.18)?best:h; };
  function tipp(x,y){ if(stand!=='weg') return false; const g=treffer(x,y); if(!g) return false; const e=g.e; if(g.art==='hund'){ if(lockt&&['muell','pfuetze','nachbar'].includes(lockt.art)&&!lockt.genug) lockt.genug=true; else lobe(); }
    else if(g.art==='kiste') geheZu(e,0.70,ok=>{ if(ok) oeffne(e); }); else if(g.art==='muell'){ if(lockt?.e===e&&weg_(e,ich.H)<1.0) lockt.genug=true; else geheZu(e,0.45,ok=>{ if(ok&&!e.weg) buecken={t:0,T:1.1,p:new THREE.Vector3(e.x,0.05,e.z),tu(){ if(!e.weg){ e.weg=e.fertig=true; sag('Aufgehoben',1.6); } }}; }); }
    else if(g.art==='haufen') geheZu(e,0.45,ok=>{ if(ok&&!e.fertig) buecken={t:0,T:1.3,p:new THREE.Vector3(e.x,0.05,e.z),tu(){ e.weg=e.fertig=true; herz(V.set(e.x,0.12,e.z),5,false,0.14); sag('Weggeräumt',1.6); }}; }); else if(g.art==='nachbar') geheZu(e,1.15,()=>{}); return true; }
  function lobe(){ ich.K.kopf.getWorldPosition(V); for(let i=0;i<3;i++) herzen.neu(V,true,0.09); q.hunde.lob(); }

  return {los, tipp, get sichtWar(){ return sichtWar; }, get laeuft(){ return !!ablauf; }, get an(){ return !!ablauf&&auf; }, get stand(){ return stand; }, get ich(){ return ich; }, get sie(){ return G; }, get weg(){ return W; }, get landschaft(){ return A; }, get leine(){ return leine; }, get liste(){ return liste; }, get beute(){ return beute; }, get gast(){ return gast; }, get innen(){ return {buecken:!!buecken, gang:gang&&[gang.x,gang.z,gang.t], warteStick, stoss, seite, steht}; }, get straff(){ return straff; }, get lockt(){ return lockt; }, get zeit(){ return t; }, get tempo(){ return tempo; }, kam, baue, geheZu,
    schritt(d){ if(!ablauf) return false; if(auf&&!frage.hidden) d=0; dt=d; const war=auf; if(auf) t+=d; if(d||!auf) if(ablauf.next().done) ablauf=null; if(!auf) return war; if(!d){ if(!window.__ohneBild) rd.render(A.szene,kam); return true; }
      laufen(); trenne(); ereignisse(); gast?.e&&gast.d.schritt(dt); spritz.schritt(dt); if(stand==='weg'&&G.s>G.max){ laeuftWeiter(hund,G.s-G.max,W.n); G.max=G.s; }
      ich.schritt(dt); haltung(); figur.objekt.updateMatrixWorld(true); q.welpe.objekt.updateMatrixWorld(true); figur.hand.getWorldPosition(HAND); leine.schritt(dt,HAND,ich.H);
      const w=stelle(W,G.s).w; A.schritt(G,G.s,w); q.welpe.licht.value.set(Math.sin(w+2.45)*0.55,0.75,Math.cos(w+2.45)*0.55).normalize(); kamera(); herzen.schritt(dt,rd.domElement.height); if(t>gesagtBis) sagt.hidden=true; if(t>chip.bis) oben.hidden=true; if((karteT-=dt)<0){ karteT=0.25; mini.querySelector('.punkt')?.setAttribute('transform',`translate(${W.karte[klemm(Math.round(G.s),0,W.n)].x} ${W.karte[klemm(Math.round(G.s),0,W.n)].y})`); }
      if(!window.__ohneBild) rd.render(A.szene,kam); return true; }};
}
