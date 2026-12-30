// Das Eigenleben des Welpen. Jedes Verhalten ist ein kleiner Ablauf (function*), der Bild für Bild weiterläuft.
// Er sucht sich selbst aus, was er tut, und wechselt dafür auch die Zimmer.
import * as THREE from 'three';
import {kunststuecke} from './kunst.js';
import {MAGEN, NICKERCHEN} from './stand.js';
import {miteinander, zumPunkt} from './rudel.js';

const misch=(a,b,t)=>a+(b-a)*t, winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), zufall = (a,b) => a+Math.random()*(b-a), eins = l => l[Math.random()*l.length|0];
export const R = 0.24, GR = 1.5;                      // Platzbedarf und Größe des Welpen
/* Von ihm zu dir: kürzester Weg ab der Linie von seiner Brust bis zum Po. Er ist länger als breit, ein Kreis würde nicht passen. */
export function vomHund(h,p){ const s=Math.sin(h.w), c=Math.cos(h.w), t=Math.max(-0.24,Math.min(0.24,(p.x-h.x)*s+(p.z-h.z)*c)), x=p.x-h.x-s*t, z=p.z-h.z-c*t; return {x,z,d:Math.hypot(x,z)}; }

/* Von allein zu dir aufs Sofa oder ins Bett (Nisi, 30.12.) kommt er erst, wenn er an dir hängt. Darunter ist er schüchtern und du musst ihn rufen.
   traut: die Chance je Sekunde, solange er frei ist. Bei halber Bindung dauert es im Mittel eine knappe Minute, bei voller ein paar Sekunden */
export const ZUTRAULICH=0.3;
const traut = b => Math.max(0,Math.min(1,(b-ZUTRAULICH)/0.6))**2/6;
const FREI=['','umschauen','sitzen','schnueffeln','schuetteln','strecken','fenster','ausruhen','zuDir','folgen','wandern'];      // dabei lässt er sich ablenken
export function hundAktion({hund, bewege, tor, K, HUND, ich, raeume, ichOrt, zu, spielzeug, nah, meldung, besetzt, geht, kuschelBei, fest, zustand:Z_, binde, satt, geschmust, zehre, launeZiel, launeDauer, zaeh, napfe, traum, flecken, uebelZeit, heisst, stimme, andere=[], tabu=()=>null}){      // andere: die übrigen Hunde im Rudel · tabu(): da macht sie gerade etwas mit einem anderen, dort hat er nichts zu suchen
  const raum = () => raeume()[HUND.ort];
  const M_=miteinander({HUND, andere, zu}), {allein, vergeben, eng}=M_;      // alles für mehrere Hunde (rudel.js). Lebt er allein, ändert sich dadurch nichts
  let dt=0, uhr=0, ablauf=null, name='', o={}, hechel=0, drehV=0, wLetzt=HUND.w;
  // Durst, Hunger und Müdigkeit sind die gespeicherten Zustände des Hundes, lust liest und schreibt sie nur.
  const klemm=v=>Math.max(0,Math.min(1,v)), lust={spiel:0.6, naehe:0.7, nick:0.2,      // nick: Lust auf ein Nickerchen, hat mit der echten Müdigkeit wenig zu tun
    get durst(){ return Z_.durst; }, set durst(v){ Z_.durst=klemm(v); }, get hunger(){ return Z_.hunger; }, set hunger(v){ Z_.hunger=klemm(v); },
    get muede(){ return 1-Z_.energie; }, set muede(v){ Z_.energie=1-klemm(v); } };
  const WACH=1/4500;      // so viel Energie kostet Wachsein je Sekunde
  const tobt=(v,echt=v*0.25)=>{ lust.nick=Math.min(1,lust.nick+v); if(!traum.an) lust.muede+=echt*napfe.fit; }, doest=v=>{ lust.nick=Math.max(0,lust.nick-v); if(Z_.energie<0.5) lust.muede-=v*0.02; };      // Toben kostet echte Energie. Ruhen und Kuscheln geben nur ganz wenig zurück, nie über die Hälfte. Schlafen füllt richtig: Nickerchen je nach Platz (NICKERCHEN), am schnellsten der Tiefschlaf (T.tief)
  const freut=(laune,was,wert)=>{ Z_.laune=klemm(Z_.laune+laune*(laune>0?zaeh(Z_):Math.min(1,1.3-Z_.laune))); return was?binde(was,wert):0; };      // was: zählt für die Bindung (Grenzen je Tag in stand.js); gute Laune wird immer zäher besser
  const inNot=()=>lust.durst>0.9||lust.hunger>0.9, zumNapf=()=>inNot()||(gerufen&&napfe.voll&&lust.hunger>=0.25&&Z_.magen<1), insBett=()=>traum.an||(Z_.energie<0.1&&!traum.wach), schlecht=()=>Z_.magen>=1;      // inNot: dann zählt nur noch der Napf · zumNapf: auch, wenn Nisi ihm gerade etwas hingestellt hat
  const SCHLAF=['koerbchen','sofa','bett','teppich','sonne'];
  const mausi = new THREE.Vector3();

  /* ---------- Weg um die Möbel herum ---------- */
  const sicht=(ort,a,b,dicht)=>{ const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/0.08); for(let i=1;i<=n;i++){ const x=a.x+(b.x-a.x)*i/n, z=a.z+(b.z-a.z)*i/n; if(zu(ort,x,z,R)||dicht?.(x,z)) return false; } return true; };
  /* dicht(x,z): da steht ein anderer Hund, außen herum (wegDa) */
  function weg(ort,a,b,genau,dicht){ const h=raeume()[ort], {X,Z,G,voll:fest_}=h.karte, mitte=k=>({x:-h.B+(k%X+0.5)*G, z:-h.T+((k/X|0)+0.5)*G}), zelle=p=>Math.max(0,Math.min(X-1,(p.x+h.B)/G|0))+X*Math.max(0,Math.min(Z-1,(p.z+h.T)/G|0));
    let voll=fest_; if(dicht){ voll=fest_.slice(); for(let k=0;k<X*Z;k++){ const p=mitte(k); if(dicht(p.x,p.z)) voll[k]=1; } }
    const s=zelle(a), e=zelle(b), von=new Int32Array(X*Z).fill(-1); von[s]=s; const reihe=[s]; let best=s, bd=1e9;
    for(const k of reihe){ const p=mitte(k), d=Math.hypot(p.x-b.x,p.z-b.z), los=voll[k]&&Math.hypot(p.x-a.x,p.z-a.z)<0.45; if(d<bd&&!voll[k]){ bd=d; best=k; } if(k===e) break;      // los: steht er selbst eng (am Napf, in der Tür), darf er erst einmal heraus
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const x=k%X+dx, z=(k/X|0)+dz, n=x+X*z; if(x<0||z<0||x>=X||z>=Z||von[n]>=0||(voll[n]&&!los)) continue; von[n]=k; reihe.push(n); } }
    const roh=[], ende=mitte(best); for(let k=best;k!==s;k=von[k]) roh.unshift(mitte(k)); if(!zu(ort,b.x,b.z,R)&&(best===e||(Math.hypot(ende.x-b.x,ende.z-b.z)<0.35&&sicht(ort,ende,b)))) roh.push({x:b.x,z:b.z});      /* das letzte Stück nur, wenn es wirklich frei ist, sonst zwängt er sich in eine Ecke, aus der er nicht mehr findet */ if(genau) return roh; const kurz=[]; let jetzt=a; for(let i=0;i<roh.length;){ let j=roh.length-1; while(j>i&&!sicht(ort,jetzt,roh[j],dicht)) j--; kurz.push(roh[j]); jetzt=roh[j]; i=j+1; } return kurz; }

  /* Sein Weg hier im Zimmer, um die anderen herum, die gerade stehen oder liegen. Ist sein Ziel besetzt, führt er so nah heran, wie es geht */
  function wegDa(z,genau){ if(allein) return weg(HUND.ort,HUND,z,genau); const l=M_.nachbarn().filter(h=>(h.geh||0)<0.15); if(!l.length) return weg(HUND.ort,HUND,z,genau); return weg(HUND.ort,HUND,z,genau,(x,zz)=>l.some(h=>{ const p=zumPunkt(h,x,zz); return p.x*p.x+p.z*p.z<0.42*0.42; })); }
  const weitVon=p=>Math.hypot(p.x-HUND.x,p.z-HUND.z);
  /* Bittet, wer p am nächsten steht, zur Seite zu gehen. Wer frisst, schläft oder gerade mit ihr beschäftigt ist, bleibt */
  function bitte(p,weit=0.75){ let wer=null, wd=weit; for(const q of M_.hier()){ const h=q.HUND; if(h.platz||h.tuer) continue; const v=zumPunkt(h,p.x,p.z), d=Math.hypot(v.x,v.z); if(d<wd){ wd=d; wer=q; } } return !!wer?.hunde.weicht(p); }

  /* ---------- Grundbewegungen ---------- */
  const dreheZu=(w,tempo=6)=>{ const d=winkel(w-HUND.w); HUND.w+=THREE.MathUtils.clamp(d*tempo,-4.2,4.2)*dt; return Math.abs(d); };
  // aus Möbeln herausschieben, aber weich: höchstens so schnell, wie er auch laufen könnte
  function raus(){ const x=HUND.x, z=HUND.z; raum().frei(HUND,R); const dx=HUND.x-x, dz=HUND.z-z, d=Math.hypot(dx,dz), m=Math.max(0.012,dt*1.6); if(d>m){ HUND.x=x+dx/d*m; HUND.z=z+dz/d*m; raum().frei(HUND,0); } }      // seine Mitte darf nie im Möbel sein
  function vor(p,v,fest=true){ let dx=p.x-HUND.x, dz=p.z-HUND.z; const d=Math.hypot(dx,dz); if(d<1e-3||dt<=0) return d;
    if(fest&&duDa()&&Math.hypot(p.x-ich.x,p.z-ich.z)>0.35){ const a=dAbstand(); if(a<1.0&&d>a*0.7){ const wp=zuDir(), q=winkel(Math.atan2(dx,dz)-wp); if(Math.abs(q)<1.15){ const w=wp+(q<0?-1:1)*misch(1.75,1.15,Math.min(1,Math.max(0,(a-0.5)/0.5))); dx=Math.sin(w)*d; dz=Math.cos(w)*d; } } }     // um dich herum, nicht durch dich durch
    if(!allein&&!HUND.durch){ const w=M_.ausweichen(Math.atan2(dx,dz),d,v,dt); if(w===null){ steh(); HUND.geh=0; return d; } dx=Math.sin(w)*d; dz=Math.cos(w)*d; }      // um die anderen Hunde herum
    const ab=dreheZu(Math.atan2(dx,dz),9), soll=v*Math.max(0.12,1-ab*0.75); HUND.v+=(soll-HUND.v)*Math.min(1,dt*7); const s=Math.min(d,HUND.v*dt), ax=HUND.x, az=HUND.z, war=(fest||(!allein&&!HUND.durch))&&!zu(HUND.ort,ax,az,0); HUND.x+=dx/d*s; HUND.z+=dz/d*s; if(fest) raus(); if(!allein&&!HUND.durch) M_.haltAbstand(ax,az);
    if(war&&zu(HUND.ort,HUND.x,HUND.z,0)){ HUND.x=ax; HUND.z=az; HUND.v=HUND.geh=0; return d; }      // eingeklemmt zwischen zwei Möbeln: lieber stehen bleiben als hinein, nach kurzer Zeit sucht er einen anderen Weg
    HUND.geh=s/dt; return d-s; }
  const steh=()=>{ HUND.v=0; };
  function* warte(t,wie){ for(let u=0;u<t;u+=dt){ steh(); if(wie) wie(u,t); yield; } }
  /* Hängt er irgendwo fest (rennt auf der Stelle), nimmt er erst den genauen Weg Feld für Feld, danach gibt er auf. Ohne das rannte er manchmal ewig gegen eine Möbelecke */
  function* laufe(ziel,v=1.0,nahe=0.10,wie){ const Z=typeof ziel==='function'?ziel:()=>ziel; let w=wegDa(Z()), neu=0, hak=0, fest=0, lx=HUND.x, lz=HUND.z; while(true){ const z=Z(); if(Math.hypot(z.x-HUND.x,z.z-HUND.z)<nahe) break; if(typeof ziel==='function'&&(neu-=dt)<0){ neu=0.35; w=wegDa(z); } else if(!allein&&typeof ziel!=='function'&&(neu-=dt)<0){ neu=0.8; w=wegDa(z); } while(w.length&&Math.hypot(w[0].x-HUND.x,w[0].z-HUND.z)<(w.length>1?0.22:0.06)) w.shift(); if(!w.length){ if(typeof ziel!=='function') break; w=wegDa(z); if(!w.length){ steh(); yield; break; } } if(wie) wie(); vor(w[0],v);      // kein Weg: ein Bild abgeben, sonst dreht sich eine Schleife um laufe() ewig im selben Bild und alles friert ein
     
      hak+=dt; if(hak>1.2){ if(Math.hypot(HUND.x-lx,HUND.z-lz)<0.08){ if(!allein) bitte(w[0]??z); if(++fest>2) break; w=wegDa(z,true); neu=1.3; } else fest=0; hak=0; lx=HUND.x; lz=HUND.z; } yield; } steh(); }
  /* Wenn du etwas von ihm willst (Rufen, Napf gefüllt, Baden, Bürsten), kommt er gerannt (Nisi, 29.12.). Das letzte Stück bremst er ab */
  const RENNT=3.0;      // von Zimmer zu Zimmer, Meter je Sekunde
  function* eile(z,v,nahe,wie){ const Z=typeof z==='function'?z:()=>z, p=Z(); if(Math.hypot(p.x-HUND.x,p.z-HUND.z)>1.1+nahe) yield* laufe(z,3.4,0.8+nahe,wie); yield* laufe(z,v,nahe,wie); }
  /* Kommt er wirklich an? Mit mehreren Hunden steht dort manchmal schon einer: Dann bittet er ihn weg und versucht es noch einmal. false: geht gerade nicht */
  function* hinZu(z,v,nahe,wie,rennt){ for(let i=0;i<4;i++){ yield* (rennt?eile:laufe)(z,v,nahe,wie); if(allein||weitVon(z)<0.30) return true; bitte(z,0.9); yield* warte(0.8,()=>{ o={froh:0.5,blick:[0,0.1]}; }); } return false; }
  /* Steht einer da, wo er gleich hinunterspringt? Dann wartet er kurz oder nimmt eine Stelle daneben */
  function* landen(p){ if(allein||!eng(p.x,p.z,0.5)) return p; for(let u=0,t=0;u<2.5&&eng(p.x,p.z,0.5);u+=dt){ if((t-=dt)<0){ t=0.8; bitte(p); } steh(); yield; } return eng(p.x,p.z,0.5) ? raum().punkt(p.x,p.z,1.0,(x,z)=>!eng(x,z,0.5))??p : p; }
  /* Durch eine Tür geht immer nur einer: Ist gerade einer darin, wartet er ein Stück davor. Wer dahinter im Weg steht, geht zur Seite */
  function* anTuer(t,g,vorn,n,v,wie){ const key=[HUND.ort,n].sort().join(), voll=()=>andere.some(q=>q.HUND.tuer?.key===key), dort={x:g.x-g.n[0]*0.62,z:g.z-g.n[1]*0.62}, steht=()=>andere.filter(({HUND:h,hunde})=>{ if(!hunde||h.ort!==n||h.platz) return false; const p=zumPunkt(h,dort.x,dort.z); return Math.hypot(p.x,p.z)<0.5; });
    if(weitVon(vorn)>1.0) yield* laufe(vorn,v,0.95,wie); else if(voll()&&weitVon(vorn)<0.75) yield* T.beiseite.f(vorn,1.0);
    HUND.wartet='tuer'; for(let u=0;u<9&&voll();u+=dt){ if(HUND.stoert){ const q=HUND.stoert; HUND.stoert=null; yield* T.beiseite.f(q,1.0); } steh(); dreheZu(Math.atan2(t.x-HUND.x,t.z-HUND.z),4); o={froh:0.6}; yield; } HUND.wartet=null;
    HUND.tuer={key, ort:n, ...dort, w:Math.atan2(-g.n[0],-g.n[1])}; yield* laufe(vorn,v,0.12,wie); const davor=()=>M_.nachbarn().some(h=>[0.55,0.2].some(k=>{ const p=zumPunkt(h,t.x-t.n[0]*k,t.z-t.n[1]*k); return Math.hypot(p.x,p.z)<0.40; }));
    for(let u=0,b=0;u<4&&(steht().length||davor());u+=dt){ if((b-=dt)<0){ b=0.8; for(const q of steht()) q.hunde.weicht(dort); if(davor()) bitte(vorn,0.6); } steh(); o={froh:0.6}; yield; } }
  function* dreh(w){ for(let i=0;i<150&&dreheZu(w,5)>0.06;i++){ steh(); yield; } }
  /* von Zimmer zu Zimmer: kürzester Weg über die Durchgänge */
  function route(von,nach){ const R_=raeume(), vorg={[von]:null}, reihe=[von]; for(const n of reihe) for(const t of R_[n].tueren) if(!(t.nach in vorg)&&R_[t.nach]){ vorg[t.nach]=n; reihe.push(t.nach); } if(!(nach in vorg)) return []; const w=[]; for(let n=nach;n!==von;n=vorg[n]) w.unshift(n); return w; }
  function* inZimmer(ort,v=1.15,wie){ for(const n of route(HUND.ort,ort)){ const t=raum().tueren.find(q=>q.nach===n), [nx,nz]=t.n; const hin={x:t.x-nx*0.55,z:t.z-nz*0.55}; if(!allein){ yield* anTuer(t,raeume()[n].tueren.find(q=>q.nach===HUND.ort),hin,n,v,wie); if(!(yield* hinZu(hin,v,0.12,wie))){ HUND.tuer=null; return; } } else yield* laufe(hin,v,0.12,wie); HUND.durch=!allein;      // steht ihm auf Dauer einer im Weg, lässt er es
      for(let k=0;k<3&&Math.hypot(hin.x-HUND.x,hin.z-HUND.z)>0.4;k++){ const q=raum().punkt(HUND.x,HUND.z,3); if(q) for(let i=0;i<90&&vor(q,v,false)>0.05;i++){ if(wie) wie(); yield; } yield* laufe(hin,v,0.12,wie); }      // kam er nicht durch: erst zur nächsten freien Stelle, nicht quer durch die Möbel zur Tür
      for(let i=0;i<120;i++){ if(vor({x:t.x+nx*0.10,z:t.z+nz*0.10},v,false)<0.05) break; if(wie) wie(); yield; }
      const alt=HUND.ort, g=raeume()[n].tueren.find(q=>q.nach===alt), [mx,mz]=g.n; HUND.ort=n; HUND.x=g.x+mx*0.10; HUND.z=g.z+mz*0.10; HUND.w=Math.atan2(-mx,-mz); for(let i=0;i<120;i++){ const d=vor({x:g.x-mx*0.62,z:g.z-mz*0.62},v,false); if(d<0.05) break; if(d<0.30) HUND.durch=false; if(wie) wie(); yield; } HUND.tuer=null; HUND.durch=false; } }
  /* auf Möbel hüpfen und wieder herunter. hopp: so hoch, wenn ein Rand im Weg ist (Badewanne) */
  function* spring(z,y1,w,hopp){ yield* dreh(Math.atan2(z.x-HUND.x,z.z-HUND.z)); yield* warte(0.22,()=>{ o={haltung:'bogen',schnell:1,froh:0.8}; }); const a={x:HUND.x,z:HUND.z,y:HUND.y}, T=0.46+Math.abs(y1-a.y)*0.16+(hopp?0.16:0); for(let t=0;t<1;t+=dt/T){ const u=Math.min(1,t+dt/T); HUND.x=a.x+(z.x-a.x)*u; HUND.z=a.z+(z.z-a.z)*u; HUND.y=a.y+(y1-a.y)*u+Math.sin(Math.PI*u)*(hopp??0.20+Math.max(0,y1-a.y)*0.35); o={luft:Math.sin(Math.PI*u),steigt:u<0.55?1:-0.7,schnell:1,froh:0.6}; steh(); yield; } HUND.y=y1; HUND.x=z.x; HUND.z=z.z; if(w!==undefined) for(let i=0;i<110&&dreheZu(w,4)>0.05;i++) yield; }
  function* rauf(P){ if(!(yield* hinZu(P.vor,1.0,0.10))) return false; HUND.platz=P; yield* spring(P.auf,P.auf.y,P.w); return true; }
  function* runter(){ const P=HUND.platz; if(!P) return; let p={...P.vor}; raum().frei(p,R); p=yield* landen(p); yield* spring(p,0.022,undefined,P.hopp); HUND.platz=null; }

  const kunst=kunststuecke({HUND, warte, dreheZu, steh, raus, d:()=>dt, setz:v=>{ o=v; }});      // die Tricks

  /* ---------- Spielzeug im Maul ---------- */
  const traegt=()=>Object.values(spielzeug.D).find(s=>s.wo==='maul'&&s.wer===HUND);      // wer: der Hund, der es im Maul hat
  function schnapp(s){ s.wo='maul'; s.wer=HUND; s.obj.traverse(q=>{ q.renderOrder=2; }); s.liegt=true; K.kopf.add(s.obj); s.obj.scale.setScalar(1/GR); s.obj.position.set(s.maul[0],-0.012+s.maul[1],0.150+s.maul[2]); s.obj.rotation.set(s.id==='ball'?0.4:0,0,0); if(s.id==='ball') s.obj.position.set(0,-0.016,0.163); }
  function lassFallen(v=0.25){ const s=traegt(); if(!s) return; const p={x:HUND.x+Math.sin(HUND.w)*0.45,z:HUND.z+Math.cos(HUND.w)*0.45}; raum().frei(p,s.r+0.05); spielzeug.wirf(s,HUND.x+Math.sin(HUND.w)*0.36,HUND.y+0.36,HUND.z+Math.cos(HUND.w)*0.36,p.x,p.z,HUND.ort,v); }
  function* hol(s,v=2.2,mal=0){ const weg_=()=>s.wo!=='raum'||s.ort!==HUND.ort; yield* laufe(()=>weg_()?HUND:{x:s.x,z:s.z},v,0.44,()=>{ o={froh:1}; }); if(weg_()) return false; for(let i=0;i<40&&dreheZu(Math.atan2(s.x-HUND.x,s.z-HUND.z),8)>0.15;i++) yield; yield* warte(0.30,()=>{ o={haltung:'frisst',schnell:1,maul:1,froh:1}; }); if(s.wo!=='raum') return false; if(Math.hypot(s.x-HUND.x,s.z-HUND.z)>0.85) return mal<4?yield* hol(s,v,mal+1):false; schnapp(s); yield* warte(0.22,()=>{ o={froh:1,schnell:1}; }); return true; }

  /* ---------- was er alles tun kann ---------- */
  const offen=p=>!(ichOrt()===HUND.ort&&besetzt?.()===p.id)&&!vergeben(p);      // wo sie sitzt oder liegt, geht er nicht drauf, und wo schon ein anderer liegt auch nicht
  const meins=s=>allein||!andere.some(q=>q.HUND.spielt===s.id);      // mit dem Spielzeug spielt gerade kein anderer
  const duDa=()=>ichOrt()===HUND.ort, dAbstand=()=>duDa()?Math.hypot(ich.x-HUND.x,ich.z-HUND.z):99, zuDir=()=>Math.atan2(ich.x-HUND.x,ich.z-HUND.z), schau=(hoch=0.5)=>[THREE.MathUtils.clamp(winkel(zuDir()-HUND.w),-1.2,1.2),hoch];
  const T={
    umschauen:{text:'schaut sich um', *f(){ const n=2+Math.random()*3|0; for(let i=0;i<n;i++){ const b=[zufall(-0.9,0.9),zufall(-0.1,0.35)], k=Math.random()<0.4?zufall(-0.35,0.35):0; yield* warte(zufall(0.9,2.2),()=>{ o={froh:0.3,blick:dAbstand()<1.6?schau():b,kipp:k}; }); } }},
    sitzen:{text:'macht Sitz', *f(){ yield* warte(zufall(4,9),u=>{ o={haltung:'sitzt',froh:0.35,blick:duDa()&&dAbstand()<3?schau():[Math.sin(u*0.6)*0.7,0.1],kipp:Math.sin(u*0.45)>0.75?0.3:0}; }); }},
    schnueffeln:{text:'schnüffelt herum', *f(){ for(let i=0;i<2+Math.random()*3;i++){ const h=raum(); let p=null; for(let k=0;k<20&&!p;k++){ const x=zufall(-h.B+0.5,h.B-0.5), z=zufall(-h.T+0.5,h.T-0.5); if(!zu(HUND.ort,x,z,R+0.06)&&!eng(x,z)) p={x,z}; } if(!p) return; yield* laufe(p,0.62,0.12,()=>{ o={haltung:'schnueffelt',froh:0.35}; }); yield* warte(zufall(0.8,1.8),u=>{ o={haltung:'schnueffelt',froh:0.5,blick:[Math.sin(u*2.2)*0.5,0]}; }); } }},
    schuetteln:{text:'schüttelt sich', *f(){ yield* warte(1.0,(u,t)=>{ o={schuetteln:Math.sin(Math.PI*u/t),froh:0.4}; }); }},
    strecken:{text:'streckt sich', *f(){ yield* warte(1.9,u=>{ o={haltung:'streckt',gaehnen:u>0.3&&u<1.5?1:0,froh:0.3}; }); yield* warte(0.5); }},
    schwanzjagen:{text:'jagt seinen Schwanz', *f(){ tobt(0.03); freut(0.02); const s=Math.random()<0.5?1:-1; yield* warte(0.5,()=>{ o={blick:[s*1.1,-0.2],froh:0.8,kipp:s*0.2}; }); let w=HUND.w; for(let u=0;u<2.6;u+=dt){ const v=w; w+=s*5.2*dt*Math.min(1,u*3)*(u>2.2?(2.6-u)/0.4:1); HUND.w=w; HUND.x-=(Math.cos(w)-Math.cos(v))*0.16*s; HUND.z+=(Math.sin(w)-Math.sin(v))*0.16*s; raus(); HUND.geh=0.95; o={froh:1,blick:[s*1.1,-0.25],zwang:s}; yield; } yield* warte(1.4,()=>{ o={froh:1,hecheln:0.8,kipp:0.15*s}; }); }},
    flitzen:{text:'flitzt durchs Zimmer', *f(){ tobt(0.08); freut(0.04); if(Math.random()<0.4) bell(1); yield* warte(0.55,()=>{ o={haltung:'bogen',froh:1,schnell:1}; }); const h=raum(); for(let i=0;i<5;i++){ let p=null; for(let k=0;k<24&&!p;k++){ const x=zufall(-h.B+0.6,h.B-0.6), z=zufall(-h.T+0.6,h.T-0.6); if(!zu(HUND.ort,x,z,R+0.05)&&Math.hypot(x-HUND.x,z-HUND.z)>1.5&&!eng(x,z)) p={x,z}; } if(p) yield* laufe(p,3.3,0.35,()=>{ o={froh:1,maul:0.5}; }); } hechel=6; yield* warte(2.5,()=>{ o={froh:1,hecheln:1,blick:duDa()?schau():[0,0]}; }); }},
    schlafen:{text:'schläft', *f(art){ const sei=Math.random()<0.5?1:-1, alle=raum().plaetze.filter(p=>SCHLAF.includes(p.art)&&offen(p)), P=art?alle.find(p=>p.id===art)??alle.find(p=>p.art===art):eins(alle); if(!P) return; T.schlafen.text='sucht sich ein Plätzchen'; if(!(yield* hinlegen(P))) return;
        const dorthin=P.wo??{koerbchen:'im Körbchen',sofa:'auf dem Sofa',bett:'auf dem Bett',teppich:'auf dem Teppich',sonne:'in der Sonne'}[P.art];
        T.schlafen.text='liegt '+dorthin; yield* warte(zufall(3,6),u=>{ o={haltung:'liegt',froh:0.25,muede:Math.min(1,u/3),blick:duDa()?schau(0.35):[Math.sin(u)*0.4,0]}; }); yield* warte(1.4,u=>{ o={haltung:'liegt',gaehnen:u<1.1?1:0}; }); T.schlafen.text='schläft '+dorthin; yield* warte(zufall(24,48)+160*Math.max(0,0.75-Z_.energie),()=>{ lust.nick=Math.max(0,lust.nick-dt/26); Z_.energie=klemm(Z_.energie+dt*(1/(NICKERCHEN[P.art]*60)+WACH*napfe.fit)); o={haltung:'schlaeft',schlaf:true,seite:P.seite||sei,sinkt:P.auf?P.auf.y-HUND.y:0}; if(P.auf) HUND.y+=(P.auf.y-0.026-HUND.y)*Math.min(1,dt*1.6); }); yield* warte(1.0,()=>{ o={haltung:'liegt',muede:0.8}; if(P.auf) HUND.y+=(P.auf.y-HUND.y)*Math.min(1,dt*5); }); if(HUND.platz) yield* runter(); yield* T.strecken.f(); lust.spiel=Math.min(1,lust.spiel+0.3); freut(0.05); }},
    /* Tiefschlaf in echter Zeit (traum: stand.js). Er läuft nach der Uhr, hier liegt er nur so lange. sofort: die App ging auf und er schläft schon */
    tief:{text:'geht schlafen', *f(id,sofort){ const t=T.tief; t.text='geht schlafen'; let P=sofort?raum().plaetze.find(p=>p.id===id&&p.auf&&offen(p)):null; const sei=Math.random()<0.5?1:-1, matt=()=>{ o={muede:0.8}; };
        if(P){ HUND.platz=P; HUND.will=P.id; Object.assign(HUND,{x:P.auf.x,z:P.auf.z,y:P.auf.y-0.026,w:P.w}); bewege.sofort({haltung:'schlaeft',schlaf:true,seite:P.seite||sei,sinkt:0.026}); }
        else { const Q=schlafplatz(id); M_.nimm(Q.P,Q.ort); if(Q.ort!==HUND.ort){ yield* inZimmer(Q.ort,0.9,matt); } P=allein?schlafplatz(id).P:Q.P; if(HUND.ort!==Q.ort||!(yield* hinlegen(P))) P={id:'boden',art:'teppich',vor:{x:HUND.x,z:HUND.z},w:HUND.w}; yield* warte(1.4,()=>{ o={haltung:'liegt',gaehnen:1,muede:0.9}; }); }
        if(!traum.an) traum.ein(); while(!traum.schritt()){ if(inNot()){ traum.aus(); break; }      // vor Hunger oder Durst wacht er von selbst auf
          steh(); t.text='schläft tief · noch '+traum.rest+' Min.'; o={haltung:'schlaeft',schlaf:true,seite:P.seite||sei,sinkt:P.auf?P.auf.y-HUND.y:0}; if(P.auf) HUND.y+=(P.auf.y-0.026-HUND.y)*Math.min(1,dt*1.6); yield; }
        if(traum.an) traum.aus(); t.text='ist ausgeschlafen'; yield* warte(1.2,()=>{ o={haltung:'liegt',muede:0.7}; if(P.auf) HUND.y+=(P.auf.y-HUND.y)*Math.min(1,dt*5); }); if(HUND.platz) yield* runter(); yield* T.strecken.f(); yield* T.schuetteln.f(); lust.nick=0; lust.spiel=1; }},
    /* Nisi hat ihn aus dem Tiefschlaf geweckt */
    wach:{text:'ist noch müde', *f(){ winselt=1; const P=HUND.platz, hoch=()=>{ if(P?.auf) HUND.y+=(P.auf.y-HUND.y)*Math.min(1,dt*5); }; yield* warte(1.5,()=>{ hoch(); o={haltung:'liegt',muede:1,anlegen:0.7}; }); yield* warte(1.6,()=>{ hoch(); o={haltung:'liegt',gaehnen:1,anlegen:0.5}; }); if(P) yield* runter(); yield* warte(2.4,()=>{ o={haltung:'sitzt',anlegen:0.9,muede:0.9,blick:duDa()?[-schau()[0]*0.6,-0.1]:[0,-0.1]}; }); yield* T.schuetteln.f(); }},
    /* L: leckerliGeber in leckerli.js. Er kommt, setzt sich vor sie und wartet, bis sie es ihm hinhält */
    nascht:{text:'kommt angelaufen', *f(L){ const t=T.nascht; t.text='kommt angelaufen'; if(!duDa()) yield* inZimmer(ichOrt(),2.0,()=>{ o={froh:1}; });
        while(L.an&&!L.gegessen){ if(!duDa()) return; if(dAbstand()>0.96||dAbstand()<0.60){ L.bereit=false; if(L.nah===false&&dAbstand()>0.96){ yield* laufe(()=>duDa()?ich:HUND,1.9,0.80,()=>{ o={froh:1,blick:duDa()?schau(0.5):[0,0]}; }); yield; continue; } }
          steh(); const ab=dreheZu(zuDir(),6); if(t.text!=='wartet auf sein Leckerli'&&Math.random()<0.5) winselt=1; t.text='wartet auf sein Leckerli'; L.bereit=ab<0.2&&!L.holt; o={haltung:'sitzt',froh:1,blick:schau(0.62),maul:L.nah?0.8:0,schleck:!L.nah&&uhr%1.6<0.5?1:0}; yield; }
        if(!L.gegessen) return; t.text='kaut'; yield* warte(1.5,()=>{ o={haltung:'sitzt',kauen:1,froh:1,blick:schau(0.4)}; });
        if(schlecht()){ name='uebel'; return yield* T.uebel.f(); }
        if(Z_.magen>=MAGEN.flau){ t.text='hat ein flaues Gefühl im Bauch'; yield* warte(3.2,u=>{ o={haltung:'uebel',anlegen:0.8,muede:0.6,schleck:u%1.1<0.5?1:0}; }); } else yield* warte(1.4,()=>{ o={haltung:'sitzt',froh:1,schleck:1,hecheln:0,blick:schau(0.6)}; }); }},
    /* zu viele Leckerli: er würgt, der Fleck landet vor ihm (leckerli.js), dann verkriecht er sich ein Stück */
    uebel:{text:'ist schlecht', *f(){ const t=T.uebel; t.text='ist schlecht'; if(flecken.da) return; winselt=1; yield* warte(1.6,u=>{ o={haltung:'uebel',anlegen:1,muede:0.7,schleck:u%0.9<0.4?1:0}; }); let p=null, w=HUND.w;
        for(const a of [0,0.7,-0.7,1.4,-1.4,2.1,-2.1,Math.PI]){ const q={x:HUND.x+Math.sin(HUND.w+a)*0.56,z:HUND.z+Math.cos(HUND.w+a)*0.56}; if(!zu(HUND.ort,q.x,q.z,0.26)&&(!duDa()||Math.hypot(q.x-ich.x,q.z-ich.z)>0.42)&&!eng(q.x,q.z,0.36)){ p=q; w=HUND.w+a; break; } } if(p) yield* dreh(w); else { const v=raum().punkt(HUND.x,HUND.z,3); p=v??{x:HUND.x,z:HUND.z}; }
        t.text='würgt'; for(let i=0;i<3;i++){ yield* warte(0.34,()=>{ o={haltung:'uebel',anlegen:1,muede:0.9,wuergt:1,maul:0.5,schnell:1}; }); yield* warte(0.30,()=>{ o={haltung:'uebel',anlegen:1,muede:0.8,schnell:1}; }); }
        flecken.hin(HUND.ort,p.x,p.z); Z_.laune=klemm(Z_.laune-0.2); uebelZeit(); yield* warte(0.8,()=>{ o={haltung:'uebel',anlegen:1,muede:0.9,wuergt:1,maul:1}; }); yield* warte(1.0,()=>{ o={haltung:'uebel',anlegen:1,muede:0.9,schleck:1}; });
        t.text='hat Bauchweh'; const h=raum(); let best=null, bw=1e9; for(let i=0;i<40;i++){ const x=zufall(-h.B+0.5,h.B-0.5), z=zufall(-h.T+0.5,h.T-0.5), d=Math.hypot(x-p.x,z-p.z); if(zu(HUND.ort,x,z,R+0.06)||d<1.0||eng(x,z)) continue; const k=Math.hypot(x-HUND.x,z-HUND.z)+(sicht(HUND.ort,HUND,{x,z})?0:2); if(k<bw){ bw=k; best={x,z}; } }
        if(best) yield* laufe(best,0.7,0.12,()=>{ o={anlegen:0.9,muede:0.6}; }); yield* warte(7,()=>{ o={haltung:'liegt',anlegen:0.7,muede:0.8}; }); }},
    ausruhen:{text:'macht es sich gemütlich', *f(){ const P=eins(raum().plaetze.filter(p=>(p.auf||p.art==='teppich'||p.art==='sonne')&&offen(p))); if(!P) return; HUND.will=P.id; if(P.auf){ if(!(yield* rauf(P))) return; } else { yield* laufe(P.vor,0.9,0.12); yield* dreh(P.w); } yield* warte(zufall(9,18),u=>{ o={haltung:'liegt',froh:duDa()&&dAbstand()<2?0.7:0.25,blick:duDa()&&dAbstand()<3.5?schau(0.35):[Math.sin(u*0.5)*0.8,Math.sin(u*0.33)*0.2],muede:0.25}; }); if(HUND.platz) yield* runter(); doest(0.25); }},
    fenster:{text:'schaut aus dem Fenster', *f(){ const P=raum().plaetze.find(p=>p.art==='fenster'&&!vergeben(p)); if(!P) return; M_.nimm(P); yield* laufe(P.vor,1.0,0.10); yield* dreh(P.w); const sieht=Math.random()<0.4?zufall(1.5,4):99; let da=false; yield* warte(zufall(6,11),u=>{ if(!da&&u>sieht){ da=true; bell(2); } o={haltung:'sitzt',froh:0.5+0.5*Math.max(0,Math.sin(u*0.9)),blick:[Math.sin(u*0.7)*0.45,0.45],kipp:Math.sin(u*0.5)>0.8?0.32:0}; }); }},
    trinken:{text:'trinkt', *f(eilig){ yield* napf('trinken',eilig); }}, fressen:{text:'frisst', *f(eilig){ yield* napf('fressen',eilig); }},
    zuDir:{text:'will zu dir', *f(){ if(!duDa()&&uhr-geheult>300&&!M_.hier().length&&Math.random()<0.4){ geheult=uhr; T.zuDir.text='ruft nach dir'; yield* warte(0.6,()=>{ o={haltung:'sitzt',blick:[0,0.4]}; }); yield* warte(1.7,u=>{ o={haltung:'sitzt',heult:1,anlegen:0.5,blick:[0,0.7],maul:u<1.1?0.9:0.1}; }); T.zuDir.text='will zu dir'; } if(!duDa()) yield* inZimmer(ichOrt(),1.4,()=>{ o={froh:0.7}; }); yield* laufe(()=>duDa()?ich:HUND,1.7,0.78,()=>{ o={froh:1,blick:duDa()?schau(0.4):[0,0]}; }); const s=Math.random()<0.7; T.zuDir.text='freut sich über dich'; if(Math.random()<0.35) bell(1); yield* warte(zufall(4,8),()=>{ if(dAbstand()>0.5) dreheZu(zuDir(),4); o={haltung:s?'sitzt':'steht',froh:1,hecheln:1,blick:schau(0.55)}; }); T.zuDir.text='will zu dir'; lust.naehe=0; freut(0.05); }},
    folgen:{text:'läuft dir hinterher', *f(){ let ruhig=0, nah=1.15; while(ruhig<7){ if(!duDa()){ yield* inZimmer(ichOrt(),RENNT,()=>{ o={froh:0.9}; }); yield; continue; } if(dAbstand()>nah){ ruhig=0; yield* laufe(()=>duDa()?ich:HUND,dAbstand()>1.7?3.5:1.9,0.85,()=>{ o={froh:0.8,blick:duDa()?schau(0.4):[0,0]}; }); if(duDa()) nah=Math.max(1.15,dAbstand()+0.3); } else { if(dAbstand()<1.0) nah=1.15; ruhig+=dt; steh(); if(Math.abs(winkel(zuDir()-HUND.w))>0.5) dreheZu(zuDir(),3); o={froh:0.9,blick:schau(),hecheln:ruhig>1.5&&ruhig<5?0.8:0}; yield; } } lust.naehe=0; }},
    spielen:{text:'spielt', *f(){ const s=eins(Object.values(spielzeug.D).filter(q=>q.wo==='raum'&&q.ort===HUND.ort&&!spielzeug.D[q.id].gesperrt&&meins(q))); if(!s) return; HUND.spielt=s.id; T.spielen.text='spielt mit dem '+s.name; lust.spiel=Math.max(0,lust.spiel-0.45); tobt(0.06); freut(0.08);
        if(s.id==='ball'){ for(let i=0;i<3;i++){ yield* laufe(()=>({x:s.x,z:s.z}),1.9,0.62,()=>{ o={froh:1}; }); if(s.wo!=='raum'||s.ort!==HUND.ort) return; yield* dreh(Math.atan2(s.x-HUND.x,s.z-HUND.z)); yield* warte(zufall(0.5,1.1),u=>{ o={haltung:'bogen',froh:1,schnell:1,maul:Math.sin(u*9)>0.6?0.6:0}; }); if(s.wo!=='raum') return; yield* laufe(()=>({x:s.x,z:s.z}),2.0,0.46,()=>{ o={froh:1}; }); yield* warte(0.16,()=>{ o={haltung:'frisst',schnell:1,froh:1}; }); if(s.wo==='raum') spielzeug.stups(s,HUND.w+zufall(-0.7,0.7),zufall(1.8,3.0)); }
          for(let i=0;i<2&&Math.random()<0.75;i++){ if(!(yield* hol(s,1.9))) break; yield* warte(0.5,u=>{ o={froh:1,maul:0.45,schnell:1,blick:[Math.sin(u*14)*0.5,0.35]}; }); const w=HUND.w+zufall(-0.5,0.5), z={x:HUND.x+Math.sin(w)*1.15,z:HUND.z+Math.cos(w)*1.15}; raum().frei(z,s.r+0.08); spielzeug.wirf(s,HUND.x+Math.sin(HUND.w)*0.36,HUND.y+0.46,HUND.z+Math.cos(HUND.w)*0.36,z.x,z.z,HUND.ort,0.85); yield* warte(0.55,()=>{ o={haltung:'bogen',froh:1,schnell:1,blick:[0,0.4]}; }); }
          hechel=5; }
        else if(yield* hol(s,1.8)){ if(s.id==='tau'){ for(let i=0;i<2;i++){ yield* warte(1.5,()=>{ o={haltung:i?'bogen':'steht',zerren:1,froh:1,maul:0.45}; }); yield* warte(0.5,()=>{ o={froh:1,maul:0.45}; }); } const P=raum().plaetze.find(p=>p.art==='teppich'&&!vergeben(p)); if(P) yield* laufe(P.vor,1.6,0.15,()=>{ o={froh:1,maul:0.45}; }); lassFallen(); yield* warte(0.8,()=>{ o={froh:1,hecheln:0.8}; }); } else yield* nagen(); } T.spielen.text='spielt'; }},
    holen:{text:'sucht sein Spielzeug', *f(){ const s=eins(Object.values(spielzeug.D).filter(q=>q.wo==='raum'&&q.ort!==HUND.ort&&meins(q))); if(!s) return; HUND.spielt=s.id; yield* inZimmer(s.ort,1.5,()=>{ o={froh:0.8}; }); if(s.wo==='raum'&&s.ort===HUND.ort){ name='spielen'; yield* T.spielen.f(); } }},
    nagen:{text:'nagt am Knochen', *f(){ yield* nagen(); }},
    bringen:{text:'holt dein Spielzeug', *f(s){ HUND.spielt=s.id; yield* warte(0.45,()=>{ if(s.wo==='raum'&&s.ort===HUND.ort) dreheZu(Math.atan2(s.x-HUND.x,s.z-HUND.z),7); o={froh:1,blick:[0,0.3],haltung:'bogen',schnell:1}; }); if(!(yield* hol(s,3.0))) return; tobt(0.04,0.005); freut(0.12,'spielen',0.002); if(s.id==='knochen'){ T.bringen.text='nagt am Knochen'; yield* nagen(); T.bringen.text='holt dein Spielzeug'; return; } if(s.id==='tau') yield* warte(1.1,()=>{ o={zerren:1,froh:1,maul:0.45}; }); if(duDa()) yield* laufe(()=>duDa()?ich:HUND,2.3,0.95,()=>{ o={froh:1,maul:0.45}; }); yield* warte(0.3,()=>{ if(duDa()) dreheZu(zuDir(),6); o={froh:1,maul:0.45,blick:duDa()?schau():[0,0]}; }); lassFallen(0.3); if(Math.random()<0.5) bell(1); hechel=6; lust.spiel=Math.max(0,lust.spiel-0.3); yield* warte(3.5,()=>{ if(dAbstand()>0.4) dreheZu(zuDir(),4); o={haltung:'steht',froh:1,hecheln:1,blick:schau(0.5)}; }); }},
    erwartung:{text:'will spielen!', *f(){ let ruft=0, pause=9; while(spielzeug.hand&&duDa()&&!zumNapf()&&!insBett()&&!schlecht()){ if(uhr>ruft){ bell(ruft?1:2); ruft=uhr+pause*zufall(0.8,1.3); pause=Math.min(90,pause*1.8); } if(dAbstand()>1.5) yield* laufe(()=>duDa()?ich:HUND,2.3,1.05,()=>{ o={froh:1,blick:duDa()?schau():[0,0]}; }); let u=0; while(spielzeug.hand&&duDa()&&dAbstand()<=1.6&&!zumNapf()&&!insBett()&&!schlecht()){ u+=dt; if(uhr>ruft){ bell(1); ruft=uhr+pause*zufall(0.8,1.3); pause=Math.min(90,pause*1.8); }      // trägt sie es nur herum, bellt er immer seltener
          steh(); dreheZu(zuDir(),5); o={haltung:(u%3.4)<1.5?'bogen':'steht',schnell:1,froh:1,hecheln:(u%3.4)<1.5?0:0.7,blick:schau(0.45),kipp:(u%5)>4?0.3:0}; yield; } yield; } }},
    /* S: streicheln.js. Erst wartet er, bis du bei ihm bist, dann macht er, was haltung() sagt; ist der Fortschritt voll, springt er vor Freude auf. */
    streicheln:{text:'wartet auf dich', *f(S){ const P=HUND.platz, t=T.streicheln, hoch=()=>{ if(P) HUND.y+=(P.auf.y-HUND.y)*Math.min(1,dt*5); }; t.text='wartet auf dich';
        while(S.phase==='ruf'||S.phase==='hin'){ S.bereit=true; steh(); hoch(); if(!P&&duDa()) dreheZu(zuDir(),4); o={haltung:P?'liegt':'sitzt',froh:0.8,blick:duDa()?schau(0.5):[0,0]}; yield; }
        t.text='lässt sich streicheln'; let sei=0; while(S.phase==='da'){ steh(); hoch(); o=S.haltung(!!P); if(!P){ if(S.vorn===undefined){ sei=winkel(S.kamera-HUND.w)<0?-1:1; S.vorn=S.kamera-sei*(S.liegt?1.02:0.42); } if(S.liegt) o.seite=-sei; dreheZu(S.vorn,S.liegt?2.4:4); } yield; }
        if(S.phase==='jubel'){ t.text='freut sich riesig'; yield* jubel(S,P); const plus=freut(0.15,'streicheln',satt()<0.25?0.01:0.005); geschmust(); S.fertig(plus>0.0005); } else if(S.reichts){ freut(-0.05); geschmust(); name='genug'; return yield* T.genug.f(); } lust.naehe=0; hechel=5; t.text='freut sich über dich';      // beim zweiten Mal kurz hintereinander zählt es nur halb
        if(P&&besetzt?.()===P.id){ name='kuscheln'; return yield* T.kuscheln.f(()=>P); }
        yield* warte(2.5,()=>{ if(!P&&duDa()&&dAbstand()>0.5) dreheZu(zuDir(),4); o={haltung:P?'liegt':'sitzt',froh:1,hecheln:1,blick:duDa()?schau():[0,0]}; }); }},
    /* er hat genug vom Streicheln: dreht den Kopf weg, schüttelt sich und geht ein Stück. Auf einem Möbel bleibt er liegen und gähnt */
    genug:{text:'mag gerade nicht mehr', *f(){ const P=HUND.platz, s=Math.random()<0.5?1:-1, weg=()=>[s*0.95,-0.05]; yield* warte(1.3,()=>{ o={haltung:P?'liegt':'sitzt',anlegen:0.8,muede:0.4,blick:weg()}; });
        if(P){ yield* warte(1.3,()=>{ o={haltung:'liegt',gaehnen:1,blick:weg()}; }); if(besetzt?.()===P.id){ name='kuscheln'; return yield* T.kuscheln.f(()=>P); } yield* warte(5,()=>{ o={haltung:'liegt',muede:0.5,blick:weg()}; }); return; }
        yield* warte(0.8,(u,t)=>{ o={schuetteln:Math.sin(Math.PI*u/t)}; }); const h=raum(); let best=null, bw=1e9; for(let i=0;i<40;i++){ const x=zufall(-h.B+0.5,h.B-0.5), z=zufall(-h.T+0.5,h.T-0.5), d=duDa()?Math.hypot(x-ich.x,z-ich.z):2; if(zu(HUND.ort,x,z,R+0.06)||d<1.6||eng(x,z)) continue; const k=Math.hypot(x-HUND.x,z-HUND.z)+(sicht(HUND.ort,HUND,{x,z})?0:2); if(k<bw){ bw=k; best={x,z}; } }
        if(best) yield* laufe(best,0.95,0.12); yield* warte(3,()=>{ o={haltung:'liegt',muede:0.3}; }); }},
    /* S: baden.js. Er kommt, wartet aufs Wasser, springt hinein, macht dort, was haltung() sagt, und springt am Ende wieder hinaus */
    baden:{text:'kommt zum Baden', *f(S){ const t=T.baden, P=S.platz, froh=()=>{ o={froh:1}; }, weit=()=>HUND.ort!==P.ort||Math.hypot(P.vor.x-HUND.x,P.vor.z-HUND.z)>0.25; t.text='kommt zum Baden';
        for(let i=0;i<4&&weit()&&S.phase==='ein';i++){ if(HUND.ort!==P.ort) yield* inZimmer(P.ort,RENNT,froh); yield* eile(P.vor,1.8,0.10,froh); yield; }
        if(weit()){ if(HUND.ort!==P.ort||Math.hypot(P.auf.x-HUND.x,P.auf.z-HUND.z)>1.4) return; P.vor={x:HUND.x,z:HUND.z}; }      // kommt er nicht ganz hin, springt er eben von da, wo er steht
        t.text='wartet auf sein Bad'; while(S.phase==='ein'&&!S.bereit){ steh(); const ab=dreheZu(Math.atan2(P.auf.x-HUND.x,P.auf.z-HUND.z),5); o={haltung:ab<0.3?'sitzt':'steht',froh:1,hecheln:0.7,blick:[Math.sin(uhr*0.7)*0.25,0.25]}; yield; }
        if(S.phase!=='ein') return; HUND.platz=P; yield* spring(P.auf,P.auf.y,undefined,P.hopp); S.drin(); t.text='badet';
        while(S.phase==='da'){ steh(); dreheZu(S.w,2.4); HUND.y=P.auf.y; o=S.haltung(); yield; }
        t.text='springt aus der Wanne'; yield* spring(yield* landen(P.vor),0.022,undefined,P.hopp); HUND.platz=null; t.text='schüttelt sich'; if(duDa()) yield* dreh(zuDir()+0.45); yield* warte(0.35,()=>{ o={haltung:'steht',anlegen:0.5}; });
        for(const T_ of [1.5,0.9]){ yield* warte(T_,(u,T)=>{ const k=Math.min(1,Math.sin(Math.PI*Math.min(1,u/T))*1.7); o={schuetteln:k,froh:0.5}; S.schuettelt(k); }); yield* warte(0.35,()=>{ o={froh:0.8,blick:duDa()?schau():[0,0]}; }); }
        S.aus(); yield* warte(2.6,()=>{ if(duDa()&&dAbstand()>0.5) dreheZu(zuDir(),4); o={haltung:'steht',froh:1,hecheln:1,blick:duDa()?schau():[0,0]}; }); }},
    /* S: buersten.js. Er kommt zu ihr, bleibt vor ihr stehen und macht dann, was haltung() sagt. Am Ende schüttelt er sich */
    buersten:{text:'kommt zum Bürsten', *f(S){ const t=T.buersten, froh=()=>{ o={froh:1}; }; t.text='kommt zum Bürsten';
        while(S.phase==='ruf'){ if(!duDa()){ yield* inZimmer(ichOrt(),RENNT,froh); yield; continue; } if(dAbstand()>1.25){ S.bereit=false; yield* eile(()=>duDa()?ich:HUND,1.8,0.95,froh); } steh(); S.bereit=duDa()&&dAbstand()<=1.4&&dreheZu(zuDir(),5)<0.3; o={haltung:'steht',froh:1,hecheln:0.7,blick:duDa()?schau():[0,0]}; yield; }
        while(S.phase==='hin'){ steh(); if(duDa()) dreheZu(zuDir(),4); o={haltung:'steht',froh:1,blick:duDa()?schau():[0,0]}; yield; } if(S.phase!=='da') return;
        t.text='lässt sich bürsten'; while(S.phase==='da'){ steh(); dreheZu(S.w,2.4); o=S.haltung(); yield; }
        t.text='schüttelt sich'; yield* warte(1.0,(u,T)=>{ const k=Math.sin(Math.PI*Math.min(1,u/T)); o={schuetteln:k*0.85,froh:0.7}; S.schuettelt(k); }); if(S.ganz) yield* warte(1.3,()=>{ dreheZu(S.w,2.4); o={haltung:'steht',froh:1,hecheln:1,blick:duDa()?schau():[0,0]}; }); S.aus();
        yield* warte(1.6,()=>{ if(duDa()&&dAbstand()>0.5) dreheZu(zuDir(),4); o={haltung:'steht',froh:1,hecheln:1,blick:duDa()?schau():[0,0]}; }); }},
    /* neben ihr auf dem Sofa, das Kinn auf ihrem Schoß, oder im Bett an sie geschmiegt; bleibt, solange sie da ist. wo() gibt den Platz (moebel.js, `kuschel`) */
    kuscheln:{text:'kommt kuscheln', *f(wo){ const t=T.kuscheln, froh=()=>{ o={froh:1}; }; t.text='kommt kuscheln'; if(!duDa()) yield* inZimmer(ichOrt(),1.9,froh); let P=wo(); if(!P) return; HUND.spot=P.id+P.seite; const da=()=>duDa()&&besetzt?.()===P.id;
        if(HUND.platz!==P){ HUND.will=P.id; if(!(yield* hinZu(P.vor,1.9,0.10,froh))) return; while(da()&&!fest()){ steh(); dreheZu(Math.atan2(P.auf.x-HUND.x,P.auf.z-HUND.z),5); o={haltung:'steht',froh:1}; yield; }      // sie legt sich gerade erst hin: er wartet davor
          if(!da()) return; HUND.platz=P; yield* spring(P.auf,P.auf.y,P.w); }
        t.text='kuschelt mit dir'; for(let u=0;da();u+=dt){ if(inNot()) return; steh(); dreheZu(P.w,3); HUND.y+=(P.auf.y-HUND.y)*Math.min(1,dt*5); lust.naehe=0; doest(dt/120); freut(dt/300,'kuscheln',dt/60000);
          o={haltung:P.haltung||'kuschelt',froh:u<3?0.9:0.45,geniesst:u>2.5&&u%13<10?1:0,seite:P.seite}; yield; } }},
    /* er steht so im Weg, dass du nicht an ihm vorbeikommst: er steht auf und geht zur Seite. r: wohin du willst */
    platz:{text:'macht dir Platz', *f(r){ const h=raum(); let best=null, bw=1e9; for(const d of [0.6,0.9,1.3,1.8,2.4]) for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, x=HUND.x+Math.sin(a)*d, z=HUND.z+Math.cos(a)*d; if(zu(HUND.ort,x,z,R+0.04)||eng(x,z,0.45)) continue; const X=x-ich.x, Z=z-ich.z, vorn=X*r.x+Z*r.z, quer=Math.abs(X*r.z-Z*r.x);
          const k=d+(vorn>-0.3&&quer<0.75?3:0)+(h.tueren.some(t=>Math.hypot(t.x-x,t.z-z)<1.0)?2:0)+(sicht(HUND.ort,HUND,{x,z})?0:1.5)+Math.max(0,0.8-Math.hypot(X,Z))*3; if(k<bw){ bw=k; best={x,z}; } }
        if(best) yield* laufe(best,1.6,0.10,()=>{ o={froh:0.7}; }); yield* warte(zufall(1.2,2.2),()=>{ o={froh:0.7,blick:duDa()?schau():[0,0]}; }); }},
    /* ein anderer Hund muss hier durch, oder sie macht hier gerade etwas mit einem anderen: er geht ein Stück weg von p */
    beiseite:{text:'geht zur Seite', *f(p,weit=0.95){ const h=raum(); let best=null, bw=1e9; for(const d of [0.6,0.95,1.4,1.9,2.5]) for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, x=HUND.x+Math.sin(a)*d, z=HUND.z+Math.cos(a)*d; if(zu(HUND.ort,x,z,R+0.04)||eng(x,z,0.55)) continue; const k=d+Math.max(0,weit-Math.hypot(x-p.x,z-p.z))*6+(h.tueren.some(t=>Math.hypot(t.x-x,t.z-z)<1.2)?2:0)+(sicht(HUND.ort,HUND,{x,z})?0:1.5)+(duDa()?Math.max(0,0.7-Math.hypot(x-ich.x,z-ich.z))*3:0); if(k<bw){ bw=k; best={x,z}; } }
        if(best) yield* laufe(best,1.5,0.10,()=>{ o={froh:0.6}; }); yield* warte(zufall(0.8,1.6),()=>{ o={froh:0.5,blick:duDa()&&dAbstand()<3?schau():[0,0]}; }); }},
    /* S: training.js. Er läuft an seinen Platz und wartet auf Kommandos. Braucht er dringend etwas (Napf, Schlaf, Übelkeit), hört er auf und kümmert sich selbst darum, auch mitten im Sitz */
    trainieren:{text:'kommt zum Trainieren', *f(S){ const t=T.trainieren, P=S.platz, kam=winkel(P.kam-P.w), froh=()=>{ o={froh:1}; }, fern=()=>Math.hypot(P.x-HUND.x,P.z-HUND.z), muss=()=>inNot()?(lust.durst>0.9?'durst':'hunger'):schlecht()?'schlecht':insBett()?'muede':''; t.text='kommt zum Trainieren';
        for(let i=0;i<3&&fern()>0.15&&S.phase==='ruf';i++){ yield* laufe(P,1.8,0.06,froh); yield; }
        if(fern()>0.35){ if(S.phase) S.klapptNicht(); return; }
        while(S.phase==='ruf'){ if(muss()) return S.schluss(muss()); steh(); S.bereit=dreheZu(P.w,5)<0.2; o={haltung:'steht',froh:1,hecheln:0.7,blick:duDa()?schau():[0,0]}; yield; }
        t.text='trainiert mit dir'; let ruhe=0;
        while(S.phase==='da'){ if(muss()){ const m=muss(); S.schluss(m); if(m==='schlecht'){ name='uebel'; yield* T.uebel.f(); } return; }
          const v=S.auftrag(), w=S.wurf;
          if(v){ ruhe=0; for(const g=kunst.mach({w:P.w, schau:kam, k:v.k, halt:v.halt, seite:P.seite},v);!muss()&&!g.next().done;) yield; HUND.y=0.022; if(!muss()) S.gezeigt(v); continue; }
          if(w){ ruhe=0; steh(); dreheZu(P.w,6); o={haltung:'sitzt',froh:1,maul:w.u>0.55?1.5:0.2,blick:[kam,0.45-0.2*w.u]}; if(w.u>=1){ S.gefangen(); yield* warte(1.15,()=>{ o={haltung:'sitzt',kauen:1,froh:1,blick:[kam,0.12]}; }); yield* warte(0.5,()=>{ o={haltung:'sitzt',froh:1,schleck:1,blick:[kam,0.2]}; }); if(Z_.magen>=MAGEN.flau&&!schlecht()) yield* warte(2.4,u=>{ o={haltung:'uebel',anlegen:0.8,muede:0.6,schleck:u%1.1<0.5?1:0}; }); } else yield; continue; }
          if(fern()>0.07){ vor(P,0.75,false); o={froh:0.9}; if(fern()>0.07){ yield; continue; } }      // nach der Rolle zurück auf seinen Platz
          ruhe+=dt; steh(); dreheZu(P.w,6); const matt=Z_.energie<0.25; o=S.miene({haltung:'steht',froh:S.hofft?1:0.75,hecheln:ruhe>1.5?0.8:0,schleck:S.hofft&&ruhe%0.8<0.4?1:0,blick:[kam+Math.sin(ruhe*0.8)*0.06,S.hofft?0.26:0.16],kipp:ruhe%9>7.6?0.28:0,gaehnen:matt&&ruhe%7>5.6?1:0}); yield; }
        yield* warte(1.2,()=>{ if(duDa()&&dAbstand()>0.5) dreheZu(zuDir(),4); o={haltung:'steht',froh:1,hecheln:1,blick:duDa()?schau():[0,0]}; }); }},
    ankommen:{text:'schaut sich um', *f(){ yield* warte(2.5,()=>{ o={haltung:'sitzt',froh:0.9,hecheln:0.7,blick:duDa()?schau():[0,0]}; }); yield* T.folgen.f(); }},
  };
  /* hingehen, hochspringen, im Körbchen oder am Boden erst eine Runde drehen */
  function* hinlegen(P){ HUND.will=P.id; if(P.auf){ if(!(yield* rauf(P))) return false; } else { yield* laufe(P.vor,0.9,0.12); yield* dreh(P.w); }
    if(!P.auf||P.art==='koerbchen'){ const w0=HUND.w; for(let u=0;u<1.7;u+=dt){ HUND.w=w0+u/1.7*Math.PI*2; HUND.geh=0.35; o={haltung:'schnueffelt',froh:0.3,zwang:1}; yield; } HUND.w=w0; } return true; }
  /* zum richtigen Schlafen: am liebsten ein Hundebett, auch im anderen Zimmer, sonst Sofa oder Bett, zur Not genau hier */
  function schlafplatz(id){ const alle=Object.keys(raeume()).filter(n=>n===HUND.ort||route(HUND.ort,n).length).sort((a,b)=>(a===HUND.ort?0:route(HUND.ort,a).length)-(b===HUND.ort?0:route(HUND.ort,b).length)).flatMap(ort=>raeume()[ort].plaetze.filter(p=>SCHLAF.includes(p.art)&&!(ichOrt()===ort&&besetzt?.()===p.id)&&!vergeben(p,ort)).map(P=>({ort,P})));
    return (id&&alle.find(q=>q.P.id===id))||alle.find(q=>q.P.art==='koerbchen')||alle.find(q=>q.P.auf)||alle[0]||{ort:HUND.ort,P:{id:'boden',art:'teppich',vor:{x:HUND.x,z:HUND.z},w:HUND.w}}; }
  function* jubel(S,P){ const y0=P?P.auf.y:0.022, w0=P?HUND.w:S.kamera, hopp=P?0.10:0.19, f=S.liegt; yield* warte(f?0.6:0.1,()=>{ if(!P) dreheZu(w0,6); o={haltung:'steht',schnell:1,froh:1}; }); yield* warte(0.34,()=>{ o={haltung:'bogen',schnell:1,froh:1}; });
    for(let i=0;i<3;i++){ const w=w0+(i%2?-0.35:0.35)*(i<2); for(let k=0;k<3;k++) S.herzen.neu(kopfPunkt(),true,0.14); for(let t=0;t<1;t+=dt/0.40){ const u=Math.min(1,t), b=Math.sin(Math.PI*u); HUND.y=y0+hopp*b; if(!P||i<3) HUND.w+=winkel(w-HUND.w)*Math.min(1,dt*7); steh(); o={luft:b,steigt:u<0.5?1:-0.6,schnell:1,froh:1,maul:0.8}; yield; } HUND.y=y0; yield* warte(0.09,()=>{ S.herzen.neu(kopfPunkt(),false,0.16); o={haltung:'steht',schnell:1,froh:1,maul:0.6}; }); }
    yield* warte(1.2,()=>{ if(!P) dreheZu(w0,6); o={haltung:P?'liegt':'sitzt',froh:1,hecheln:1,blick:[THREE.MathUtils.clamp(winkel(S.kamera-HUND.w),-1.1,1.1),0.4]}; }); }
  const kopfPunkt=()=>{ K.kopf.getWorldPosition(mausi); mausi.y+=0.16; return mausi; };
  function* nagen(){ const P=raum().plaetze.find(p=>(p.art==='teppich'||p.art==='sonne')&&!vergeben(p)); if(P){ M_.nimm(P); yield* laufe(P.vor,1.4,0.15,()=>{ o={froh:0.8,maul:0.4}; }); yield* dreh(P.w); } yield* warte(zufall(9,15),()=>{ o={haltung:'liegt',kauen:1,nagt:1,froh:0.7,blick:[0,-0.32],kipp:Math.sin(uhr*1.3)*0.22}; }); lassFallen(); yield* warte(0.6,()=>{ o={haltung:'liegt',froh:0.5}; }); }
  /* Töne (laute.js): bell(n) bellt n-mal, egal was er gerade tut, winselt=1..3 fiept einmal. Heulen höchstens alle fünf Minuten, wenn er allein in einem anderen Zimmer ist */
  let bellt=0, bellT=0, winselt=0, geheult=-300, bettelt=20;
  const bell=n=>{ bellt=n; bellT=0; };
  function melde(){ if(bellt){ if(o.schlaf||o.kauen||o.trinken||traegt()) bellt=0; else { bellT+=dt; if(bellT<0.12) o.bellt=1; else if(bellT>0.40){ bellt--; bellT=0; } } }
    /* Durst oder Hunger, und im Napf ist nichts: dann fiept er immer wieder, bis jemand etwas hineintut */
    const leer=lust.durst>0.6&&napfe.wasser<0.08?lust.durst:lust.hunger>0.6&&!napfe.voll&&!schlecht()?lust.hunger:0; if(leer&&(allein||!andere.some(({tier:{zustand:z}})=>Math.max(z.durst>0.6&&napfe.wasser<0.08?z.durst:0,z.hunger>0.6&&!napfe.voll?z.hunger:0)>leer))&&!o.schlaf&&!o.kauen&&!o.trinken&&(bettelt-=dt)<0){ winselt=leer>0.85?3:2; bettelt=zufall(35,70); }
    if(winselt){ o.winselt=winselt; winselt=0; } }
  let gerufen=false;      // Nisi hat Futter hingestellt: das holt er sich, auch wenn er zwischendurch abgelenkt wird (napfe: Fressen und Trinken in stand.js)
  const napfOrt=art=>Object.keys(raeume()).find(n=>raeume()[n].plaetze.some(p=>p.art===art));      // die Näpfe stehen, wo man sie hinstellt; solange ihr Zimmer noch lädt, gibt es keine
  /* Am Napf ist nur Platz für einen. Ist er besetzt, macht er etwas anderes, oder er setzt sich (eilig: gerufen oder in Not) ein Stück dahinter und wartet, bis er dran ist */
  const napfFrei=art=>!vergeben({nah:1,art},napfOrt(art));
  function* anstehen(art,P,eilig){ if(!napfFrei(art)){ if(!eilig) return false; HUND.wartet=art; T[art].text='wartet am Napf'; const s=Math.sin(P.w), c=Math.cos(P.w);
      for(let u=0;u<50&&!napfFrei(art);u+=dt){ if(HUND.stoert){ const q=HUND.stoert; HUND.stoert=null; yield* T.beiseite.f(q,1.2); } let p=null; for(const [a,b] of [[0,1.15],[0.5,1.1],[-0.5,1.1],[0.9,0.8],[-0.9,0.8],[0,1.7],[0.8,1.6],[-0.8,1.6]]){ const x=P.vor.x-s*b+c*a, z=P.vor.z-c*b-s*a; if(!zu(HUND.ort,x,z,R)&&!eng(x,z,0.5)&&!raum().plaetze.some(q=>q.nah&&Math.hypot(q.vor.x-x,q.vor.z-z)<0.75)){ p={x,z}; break; } }
        if(p&&weitVon(P.vor)<0.95||p&&weitVon(P.vor)>2.0){ yield* laufe(p,1.3,0.12,()=>{ o={froh:0.6}; }); } for(let t=0;t<1.2&&!napfFrei(art)&&!HUND.stoert;t+=dt){ u+=dt; steh(); dreheZu(Math.atan2(P.nah.x-HUND.x,P.nah.z-HUND.z),5); o={haltung:'sitzt',froh:0.5,blick:[0,0.1],schleck:uhr%2.4<0.4?1:0}; yield; } if(!napfFrei(art)) yield; }
      HUND.wartet=null; if(!napfFrei(art)) return false; T[art].text='geht zum Napf'; } M_.nimm(P); return true; }
  function* napf(art,eilig){ const ort=napfOrt(art); if(!ort) return; T[art].text='geht zum Napf'; const froh=eilig?()=>{ o={froh:1}; }:undefined; yield* inZimmer(ort,eilig?RENNT:1.15,froh); const P=raum().plaetze.find(p=>p.art===art); if(!allein&&(HUND.ort!==ort||!P||!(yield* anstehen(art,P,eilig)))) return; if(!(yield* hinZu(P.vor,eilig?1.6:1.1,0.10,froh,eilig))) return; yield* dreh(P.w); for(let i=0;i<90;i++){ if(vor(P.nah,0.7,false)<0.03) break; yield; } T[art].text=art==='trinken'?'trinkt':'frisst'; const T_=zufall(5,8), happs=napfe[art](freut); yield* warte(T_,()=>{ happs(dt/T_); dreheZu(P.w,4); o=art==='trinken'?{haltung:'frisst',trinken:1,froh:0.7}:{haltung:'frisst',kauen:1,froh:0.8}; }); if(art==='fressen') gerufen=false; for(let i=0;i<90;i++){ const p=P.vor, dx=p.x-HUND.x, dz=p.z-HUND.z, d=Math.hypot(dx,dz); if(d<0.03) break; const s=Math.min(d,0.55*dt); HUND.x+=dx/d*s; HUND.z+=dz/d*s; HUND.geh=0.4; o={schleck:1,froh:0.6}; yield; } yield* warte(1.0,()=>{ o={schleck:1,froh:0.6}; }); T[art].text=art==='trinken'?'trinkt':'frisst'; if(!allein&&andere.some(q=>q.HUND.wartet===art&&q.HUND.ort===HUND.ort)){ T[art].text='macht den Napf frei'; yield* T.beiseite.f(P.vor,1.3); } }      // steht einer an, geht er gleich aus dem Weg

  /* ---------- Entscheiden: was braucht er gerade am meisten? ---------- */
  function* wahl(){ const napfDa=napfOrt('trinken'), not=!napfDa?null:lust.durst>0.9&&(allein||lust.hunger<=0.9||napfFrei('trinken'))?'trinken':lust.hunger>0.9?'fressen':null, stoert=!allein&&duDa()&&!!tabu();     // kurz vorm Verdursten oder Verhungern geht er sicher selbst zum Napf
    if(not){ name=wahl.letzt=not; yield* T[not].f(true); return; }
    if(schlecht()&&!flecken.da){ name=wahl.letzt='uebel'; yield* T.uebel.f(); return; }
    if(napfDa&&zumNapf()){ name=wahl.letzt='fressen'; yield* T.fressen.f(true); return; }
    if(insBett()){ name=wahl.letzt='tief'; yield* T.tief.f(); return; }     // völlig erschöpft oder noch nicht ausgeschlafen: er legt sich von selbst hin
    const h=HUND.ort, da=duDa(), matt=lust.muede>0.85||schlecht()?0.05:1, sp=Object.values(spielzeug.D).some(s=>s.wo==='raum'&&s.ort===h&&meins(s)), M=[['umschauen',0.9],['sitzen',0.55],['schnueffeln',1.0],['schuetteln',0.25],['strecken',0.22],['schwanzjagen',(0.18+0.25*lust.spiel)*matt*(eng(HUND.x,HUND.z,0.85)?0:1)],['flitzen',lust.muede<0.7?0.35*lust.spiel*matt:0]];
    if(sp) M.push(['spielen',(2.6+6.0*lust.spiel)*matt]); else if(Object.values(spielzeug.D).some(s=>s.wo==='raum'&&meins(s))) M.push(['holen',(0.4+2.4*lust.spiel)*matt]);
    if(napfDa&&lust.durst>0.45&&napfe.wasser>0.08&&napfFrei('trinken')) M.push(['trinken',2.4*lust.durst]); if(napfDa&&lust.hunger>0.6&&napfe.voll&&!schlecht()&&napfFrei('fressen')) M.push(['fressen',1.8*lust.hunger]); if(raum().plaetze.some(p=>p.art!=='fenster'&&!p.nah)) M.push(['ausruhen',0.35+lust.nick+(schlecht()?4:0)],['schlafen',lust.nick>0.55?3.2*lust.nick:0]); if(raum().plaetze.some(p=>p.art==='fenster')) M.push(['fenster',0.5]); if(!stoert) M.push([da?'zuDir':'zuDir',(da?1.3:1.0)*lust.naehe]); if(da&&dAbstand()>1.5&&!stoert) M.push(['folgen',0.55*lust.naehe]);
    const andere=Object.keys(raeume()).filter(n=>n!==h); if(andere.length) M.push(['wandern',da?0.38:0.6]);
    let s=0; for(const m of M) s+=m[1]; let r=Math.random()*s, was='umschauen'; for(const m of M){ r-=m[1]; if(r<=0){ was=m[0]; break; } } if(was===wahl.letzt&&Math.random()<0.7) was='umschauen'; wahl.letzt=was;
    if(was==='wandern'){ const ort=eins(andere); name='wandern'; yield* inZimmer(ort,1.0,()=>{ o={froh:0.4}; }); name='schnueffeln'; yield* T.schnueffeln.f(); return; }
    name=was; yield* T[was].f(); }
  function* leben(){ while(true){ if(HUND.platz) yield* runter(); yield* wahl(); name=''; HUND.will=null; M_.gibHer(); yield* warte(zufall(0.4,1.6),()=>{ o={froh:0.35,hecheln:hechel>0?1:0,blick:dAbstand()<1.8?schau():[0,0]}; }); } }
  /* wurde er mitten im Durchgang gerufen, geht er erst ganz ins Zimmer */
  function* hinein(){ const h=raum(), p={x:THREE.MathUtils.clamp(HUND.x,-h.B+0.62,h.B-0.62),z:THREE.MathUtils.clamp(HUND.z,-h.T+0.62,h.T-0.62)}; if(Math.abs(HUND.x)>h.B-R-0.05||Math.abs(HUND.z)>h.T-R-0.05) for(let i=0;i<120&&vor(p,1.3,false)>0.05;i++){ o={froh:0.5}; yield; } }
  let kommt='';      // was gleich dran ist, solange er noch vom Möbel springt
  function* erst(gen,n,bleibt){ if(HUND.platz&&!bleibt) yield* runter(); if(!bleibt) yield* hinein(); name=n; kommt=''; yield* gen; name=''; yield* leben(); }
  const WECKT=['tief','wach','umschauen','platz'];      // aus dem Tiefschlaf holt ihn nur Wecken; muss er vom Möbel runter, sucht er sich danach einen neuen Platz und schläft weiter
  const mach=(n,...a)=>{ if(traum.an&&!WECKT.includes(n)) return; if(n!=='bringen'&&traegt()) lassFallen(); kommt=n; if(HUND.y>0.03&&!HUND.platz) HUND.platz={vor:{x:HUND.x,z:HUND.z}}; HUND.will=null; M_.gibHer();
    const P=HUND.platz, liegt=(n==='wach'||n==='streicheln'||n==='genug')&&!!P?.auf&&Math.hypot(P.auf.x-HUND.x,P.auf.z-HUND.z)<0.03&&Math.abs(P.auf.y-HUND.y)<0.04; ablauf=erst(T[n].f(...a),n,liegt||(n==='tief'&&a[1]===true)); };      // liegt er schon gemütlich, wird er dort gestreichelt
  const pause=()=>{ mach('umschauen'); HUND.platz=null; HUND.y=0.022; HUND.v=0; };      // im Pinsel-Modus: runter vom Möbel, das gleich verschoben wird
  const weiche=id=>{ if(duDa()&&(HUND.platz?.id===id||HUND.will===id)) mach('umschauen'); };

  /* ---------- Rufen und angetippte Sachen. Körbchen: ist er richtig müde, schläft er dort auch richtig, sonst nur ein Nickerchen. ---------- */
  function druck(n,id){ if(traum.an) return; if(n==='rufen'){ const P=kuschelBei(); if(P){ if(name!=='kuscheln') mach('kuscheln',kuschelBei); return; } if(duDa()&&dAbstand()<1.1&&name==='folgen') return; mach('folgen'); if(!duDa()||Math.random()<0.4) bell(duDa()?1:2); return; }
    if(!duDa()) return; if(n==='koerbchen'){ id??=n; mach(HUND.will===id?'umschauen':Z_.energie<0.45?'tief':'schlafen',id); return; } if(name===n) mach('umschauen'); else mach(n); }
  const beimLeg=()=>{ lust.spiel=1; };          // frisch hingelegt ist es besonders spannend
  const kannHolen=s=>!insBett()&&!schlecht()&&s.ort===HUND.ort&&duDa();
  const beimWurf=s=>{ if(insBett()||schlecht()){ if(!traum.an&&duDa()) meldung(heisst()+(schlecht()?' ist schlecht':' ist zu müde zum Spielen')); return; } if(s.ort===HUND.ort&&duDa()) mach('bringen',s); else lust.spiel=1; };

  /* Wo man ihn sieht: im selben Zimmer ganz normal, im Nachbarzimmer durch die offene Tür (Tür an Tür gelegt, 0.2 dazwischen) */
  let da_=1; const TIEF=0.16, FLUR=0.2;
  /* Jede Pfote steht auf dem Boden, der wirklich unter ihr ist (Holz oder Teppich). HUND.y bleibt 0.022 = "unten", nur das Bild wird versetzt. */
  const hoehe=(x,z)=>raum().hoeheBei(x,z,0.02);
  const steht=[0.022,0.022,0.022,0.022]; let stehtOrt='', yBild=0.022;
  function untergrund(){ const c=Math.cos(HUND.w), s=Math.sin(HUND.w), vz=o.haltung==='liegt'?0.25:0.13, hz=o.haltung==='liegt'||o.haltung==='sitzt'||o.haltung==='maennchen'?-0.015:-0.20, r=stehtOrt===HUND.ort?1-Math.exp(-30*dt):1; stehtOrt=HUND.ort;
    [[1,vz],[-1,vz],[1,hz],[-1,hz]].forEach(([q,z],i)=>{ const x=q*0.10; let h=0; for(const v of [-0.06,0.01,0.08]) h=Math.max(h,hoehe(HUND.x+x*c+(z+v)*s,HUND.z-x*s+(z+v)*c)); steht[i]+=(h-steht[i])*r; });
    const m=(steht[0]+steht[1]+steht[2]+steht[3])/4, f=1-Math.min(1,Math.max(0,(HUND.y-0.022)/0.08)); yBild=HUND.y+(m-0.022)*f; return {boden:steht.map(h=>(h-m)*f/GR), bodenHoch:(Math.max(...steht)-m)*f/GR}; }
  function zeige(){ const h=raeume()[ichOrt()], du=duDa(); let t=null, sieht=du; hund.position.y=yBild;
    if(du){ hund.position.set(HUND.x,yBild,HUND.z); hund.rotation.y=HUND.w; t=h.tueren.find(q=>Math.hypot(q.x-HUND.x,q.z-HUND.z)<1.1); }
    else { t=h.tueren.find(q=>q.nach===HUND.ort); const g=raum().tueren.find(q=>q.nach===ichOrt()); if(t&&g){ const dx=HUND.x-g.x, dz=HUND.z-g.z, tief=-(dx*g.n[0]+dz*g.n[1])+FLUR, quer=-(dx*g.n[1]-dz*g.n[0]); hund.position.set(t.x+t.n[0]*tief+t.n[1]*quer,yBild,t.z+t.n[1]*tief-t.n[0]*quer); hund.rotation.y=HUND.w+Math.atan2(t.n[0],t.n[1])-Math.atan2(-g.n[0],-g.n[1]); sieht=!HUND.platz&&HUND.y<0.05&&tief<2.9&&Math.abs(quer)<1.7; } }
    da_=du?1:Math.max(0,Math.min(1,da_+(sieht?dt:-dt)*3)); tor.uDa.value=da_; hund.visible=da_>0; if(hund.parent!==h.haus) h.haus.add(hund);
    if(t){ tor.uTorA.value.set(t.x+t.n[0]*TIEF,0,t.z+t.n[1]*TIEF,0.55); tor.uTorN.value.set(t.n[0],0,t.n[1],2.2); } else tor.uTorN.value.w=0; }
  function schritt(d){ dt=d; uhr+=d; if(dt<=0){ return; } HUND.geh=0; o={};
    zehre(dt); lust.nick=Math.min(1,lust.nick+dt/240); if(!traum.an) lust.muede+=dt*WACH*napfe.fit; lust.spiel=Math.min(1,lust.spiel+dt/80); lust.naehe=Math.min(1,lust.naehe+dt/100); hechel=Math.max(0,hechel-dt);
    Z_.laune=klemm(Z_.laune+(Z_.hunger>0.85||Z_.durst>0.85||Z_.energie<0.15 ? -dt/1800 : (launeZiel(Z_)-Z_.laune)*dt/launeDauer(Z_)));
    if(spielzeug.hand&&duDa()&&!['erwartung','bringen','trainieren','streicheln','kuscheln','genug','fressen','trinken','platz','nascht','uebel','wach','baden','buersten'].includes(kommt||name)&&!zumNapf()&&!insBett()&&!schlecht()&&!(HUND.platz&&name==='schlafen')&&dAbstand()<4.5) mach('erwartung');
    const S=duDa()&&!spielzeug.hand&&kuschelBei(); if(S&&HUND.platz?.id!==S.id&&FREI.includes(kommt||name)&&Math.random()<traut(Z_.bindung)*dt&&!zumNapf()&&!insBett()&&!schlecht()&&!traum.an) mach('kuscheln',kuschelBei);
    if(!allein&&FREI.includes(kommt||name)&&!HUND.platz&&HUND.y<0.05&&!HUND.tuer&&duDa()){ const p=tabu(); if(p&&weitVon(p)<p.r) mach('beiseite',p,p.r+0.25); }
    ablauf??=erst(T.ankommen.f(),'ankommen'); if(ablauf.next().done) ablauf=leben();
    // Du schiebst ihn nie (Nisi, 28.12.): läufst du, gehst du um ihn herum (gehe() in spiel.js). Nur wenn du stehst und er dir zu nah kommt, tritt er selbst zurück.
    if(duDa()&&!HUND.platz&&HUND.y<0.05&&!geht()){ const v=vomHund(HUND,ich), a=v.d; if(a<0.33&&a>1e-4){ const m=Math.min((0.33-a)*Math.min(1,dt*9),dt*1.2); HUND.x-=v.x/a*m; HUND.z-=v.z/a*m; if(!raum().tueren.some(t=>Math.hypot(t.x-HUND.x,t.z-HUND.z)<1.0)) raus(); if(HUND.geh<0.05) HUND.geh=Math.min(0.6,m/dt); } }
    if(!allein){ const m=M_.trennen(dt,['liegt','schlaeft','seite','frisst'].includes(o.haltung)||traum.an); if(m&&HUND.geh<0.05) HUND.geh=Math.min(0.6,m/dt); }
    const wd=winkel(HUND.w-wLetzt)/dt; wLetzt=HUND.w; drehV+=(THREE.MathUtils.clamp(wd*0.45,-1,1)-drehV)*Math.min(1,dt*8); if(o.zwang===undefined&&HUND.geh<0.2&&Math.abs(wd)>0.6&&(!o.haltung||o.haltung==='steht')) HUND.geh=Math.max(HUND.geh,0.32);
    if(hechel>0&&!o.schlaf&&o.hecheln===undefined&&!o.maul&&!o.kauen&&HUND.geh<0.4&&!traegt()) o.hecheln=0.9;
    if(lobt>0){ lobt-=dt; if(!o.schlaf){ Object.assign(o,{froh:1, anlegen:Math.max(o.anlegen||0,0.5), geniesst:lobt>0.5?1:o.geniesst}); if(duDa()&&HUND.geh<0.1&&!o.kauen&&!o.trinken) o.blick=schau(0.6); } }
    melde(); stimme?.hoer(o,dt,duDa()); const unten=untergrund(); zeige(); bewege(dt,{...o,...unten,tempo:HUND.geh/GR,drehung:HUND.geh>0.1||o.zwang?drehV:0}); stimme?.tritt(bewege.tritte,HUND.geh,boden()); }
  const boden=()=>HUND.platz||hoehe(HUND.x,HUND.z)>0?'weich':HUND.ort==='kueche'||HUND.ort==='bad'?'fliese':'holz';      // worauf er gerade läuft, für die Schritte
  /* Nisi hat den Napf gefüllt. Ist er nicht satt, lässt er alles stehen und kommt, auch aus anderen Zimmern. Gibt zurück, ob er kommt */
  const napfVoll=art=>{ if(art==='fressen') gerufen=true; if(traum.an||(art==='fressen'&&schlecht())) return false; if((art==='fressen'?lust.hunger:lust.durst)<0.25||['streicheln','baden','buersten','trainieren',art].includes(name)) return name===art; mach(art,true); return true; };
  /* ein anderer Hund bittet ihn, bei p Platz zu machen. Gibt zurück, ob er geht */
  const weicht=p=>{ if(HUND.wartet){ HUND.stoert={x:p.x,z:p.z}; return true; } if(traum.an||HUND.platz||HUND.y>0.05||HUND.tuer||!FREI.includes(kommt||name)) return false; mach('beiseite',p); return true; };
  const weck=()=>{ if(!traum.an) return; traum.aus(true); mach('wach'); };
  const platz=r=>{ if(duDa()&&!['platz','streicheln','genug','nascht','buersten','trainieren'].includes(kommt||name)&&!(name==='baden'&&HUND.platz)) mach('platz',r); };
  /* Kurz drübergewischt (Nisi, 30.12.): er freut sich und macht einfach weiter. Zählt höchstens einmal in der Minute und nur ganz wenig (BINDUNG.lob).
     Schläft er oder ist ihm schlecht, passiert nichts */
  let lobt=0, gezaehlt=-60;
  function lob(){ if(traum.an||o.schlaf||schlecht()) return false; lobt=1.6; if(uhr-gezaehlt>=60){ gezaehlt=uhr; freut(0.01,'lob',0.0005); } return true; }

  return {schritt, druck, mach, weicht, beimLeg, beimWurf, kannHolen, kunst, freut, lob, weck, weiche, platz, napfVoll, pause, T, lust, weg, inZimmer, schnapp, get name(){ return name; }, get will(){ return kommt||name; }, get text(){ return name==='wandern'?'geht auf Wanderschaft':T[name]?.text||'schaut sich um'; }, get da(){ return duDa(); }, set gen(g){ ablauf=g; }};
}
