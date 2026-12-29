// Bürsten: sie holt die Bürste am Pflegeschrank, er kommt zu ihr, dann nah vor ihm: übers Fell wischen, Staub löst sich, das Fell glänzt.
// Wo schon gebürstet ist, merkt sich fell.js, was der Hund dabei macht, steht als T.buersten in aktion.js, was es bringt, in stand.js (gebuerstet) und waren.js (PFLEGE).
import * as THREE from 'three';
import {rbox,zyl,kugel,ring} from './bau.js';
import {BLAU,CREME,PFIRSICH,SALBEI,GOLD,HOLZ_D} from './werk.js';
import {lose} from './leckerli.js';
import {PFLEGE} from './waren.js';
import {egoFinger, wieErSchaut} from './ego.js';

const klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), winkel=a=>Math.atan2(Math.sin(a),Math.cos(a));
const SCHRAEG=0.95, STRICH={R:0.086, je:4.6, genug:0.86};      // so schräg steht er zu dir · Reichweite, Wirkung je Meter Strich, so viel vom Fell muss drankommen (den Rest macht das Spiel)

/* Die Borsten zeigen nach unten (-y), der Griff nach +z. Die einfache sieht aus wie die auf dem Pflegeschrank */
const borsten=(t,farbe,X,Z,n,m,lang,dick)=>{ for(let i=0;i<n;i++) for(let k=0;k<m;k++){ const x=(i/(n-1)*2-1)*X, z=(k/(m-1)*2-1)*Z; if((x/X)**2+(z/Z)**2>1.25) continue; t(zyl(dick,dick*0.7,lang,5), farbe, {p:[x,-lang/2-0.006,z], r:[z*0.8,0,-x*0.8]}); } };
const BUERSTE={
  buerste:t=>{ t(rbox(0.066,0.024,0.125,0.011,3), BLAU, {m:'glanz'}); t(rbox(0.024,0.017,0.105,0.008,2), BLAU, {p:[0,0.001,0.108], m:'glanz'}); borsten(t,0xc6ced2,0.024,0.050,6,10,0.026,0.0016); },
  weich:t=>{ t(kugel(0.05,24,14), PFIRSICH, {p:[0,0.004,0], s:[0.86,0.34,1.28], m:'glanz'}); t(zyl(0.0105,0.0085,0.095,12), PFIRSICH, {p:[0,0.004,0.104], r:[Math.PI/2,0,0], m:'glanz'}); t(kugel(0.0115,12,8), CREME, {p:[0,0.004,0.152], m:'glanz'}); borsten(t,CREME,0.034,0.053,10,15,0.022,0.0026); },
  profi:t=>{ t(rbox(0.108,0.022,0.062,0.010,3), SALBEI, {m:'glanz'}); t(rbox(0.092,0.006,0.048,0.003,2), HOLZ_D, {p:[0,-0.012,0]}); t(zyl(0.0125,0.0105,0.115,14), HOLZ_D, {p:[0,0.003,0.086], r:[Math.PI/2,0,0]}); for(const z of [0.036,0.140]) t(ring(0.0128,0.0026,20,6), GOLD, {p:[0,0.003,z], m:'glanz'}); borsten(t,0x7a5236,0.042,0.020,13,5,0.027,0.0019); },
};

/* phase: '' aus · 'ruf' sie hat die Bürste, er kommt · 'hin' sie stellt sich vor ihn · 'da' bürsten · 'fertig' er schüttelt sich */
export function buerstModus({kamera, szene, sicht, HUND, tier, fell:F, herzen, zeig, meldung}){
  const da={}, strahl=new THREE.Raycaster(), maus=new THREE.Vector2(), H=new THREE.Vector3(), N=new THREE.Vector3(), V=new THREE.Vector3(), D=new THREE.Vector3(), R=new THREE.Vector3(), U=new THREE.Vector3(), X=new THREE.Vector3(), Y=new THREE.Vector3(), Z=new THREE.Vector3(), Q=new THREE.Quaternion(), M=new THREE.Matrix4(), hoch=new THREE.Vector3(0,1,0), ort=new THREE.Vector3(), lage=new THREE.Quaternion();
  let phase='', ego=false, id='buerste', g=null, fort=0, bisher=0, still=0, ruhe=0, wohl=0, zone='', seite=1, dreht=0, zaehlt=[], t=0, staubig=0, funkelt=0, zieht=0;
  const treff=(x,y)=>{ strahl.setFromCamera(maus.set(x/innerWidth*2-1,1-y/innerHeight*2),kamera); return F.trifft(strahl.ray); };
  const finger=egoFinger({sicht, auf:(x,y)=>phase==='da'&&treff(x,y)>=0, hoehe:[0.05,1.25]}), meterJePixel=()=>2*sicht.d*Math.tan(kamera.fov*Math.PI/360)/innerHeight;

  function streiche(k,weg){ const w=PFLEGE[id].weit; F.rundum(k,STRICH.R*w,(i,nah)=>{ if(F.gesicht(i)) return; const war=F.glatt[i], v=F.glatt[i]=Math.min(1,war+weg*STRICH.je*w*Math.min(1,nah*1.7)); F.rein[i]=v*S.staub; if(war<0.35&&v>=0.35&&Math.random()<staubig) F.staub(i,1+(Math.random()*2|0)); }); F.neu();
    if((funkelt+=weg)>0.22){ funkelt=0; if(F.glatt[k]>0.6) herzen.neu(V.copy(H).addScaledVector(N,0.02),false,0.05); } }
  /* Bürste am Finger, sonst wartet sie vorne rechts im Bild */
  function halte(dt,k,weg){ const dist=sicht.d*0.70, f=Math.tan(kamera.fov*Math.PI/360)*dist, breit=Math.min(f*kamera.aspect,f*0.9); kamera.getWorldDirection(D); R.crossVectors(D,hoch).normalize(); U.crossVectors(R,D); zieht+=((weg>0.001?1:0)-zieht)*Math.min(1,dt*8);
    if(k>=0){ V.copy(H).addScaledVector(N,0.034-0.006*zieht); Y.copy(N); } else { V.copy(kamera.position).addScaledVector(D,dist).addScaledVector(R,breit*0.50).addScaledVector(U,-f*0.60+Math.sin(t*1.6)*0.008); Y.copy(D).multiplyScalar(-0.45).addScaledVector(U,0.80).addScaledVector(R,-0.35).normalize(); }
    Z.copy(D).multiplyScalar(-0.35).addScaledVector(R,0.62).addScaledVector(U,-0.70); Z.addScaledVector(Y,-Z.dot(Y)).normalize(); X.crossVectors(Y,Z); Q.setFromRotationMatrix(M.makeBasis(X,Y,Z)); const schnell=1-Math.exp(-dt*(k>=0?22:7)); ort.lerp(V,schnell); lage.slerp(Q,schnell); g.position.copy(ort); g.quaternion.copy(lage); g.scale.setScalar(1.22); }

  function schritt(dt){ if(!phase) return; t+=dt; if(phase!=='da'){ if(g) g.visible=false; return; }
    wohl=Math.max(0,wohl-dt); ruhe+=dt; g.visible=ego; const f=finger.hand; let k=-1, weg=0;
    if(f){ k=treff(f.x,f.y); if(k>=0){ const a=k*3; H.set(F.p[a],F.p[a+1],F.p[a+2]); N.set(F.n[a],F.n[a+1],F.n[a+2]); weg=Math.min(f.weg*meterJePixel(),dt*1.7+0.004); if(weg>0.0004){ ruhe=0; wohl=0.45; } zone=F.gesicht(k)?'gesicht':F.punkte[k].zone; if(Math.abs(F.p0[a])>0.03) seite=Math.sign(F.p0[a]); streiche(k,weg); } f.weg=0; }
    halte(dt,k,weg); const q=F.anteile(zaehlt,i=>Math.min(1,F.glatt[i]/0.6)); fort=q.ganz; if(fort>bisher+0.008){ bisher=fort; still=0; } else if(k>=0) still+=dt;
    const e=winkel(sicht.w-HUND.w)<0?-1:1; if((dreht-=dt)<=0&&(q.seite(e)>0.86||still>1.1&&q.seite(e)>0.6)&&q.seite(-e)<0.80&&Math.abs(winkel(S.w-HUND.w))<0.15){ S.w=sicht.w+SCHRAEG*e; dreht=2.2; still=0; }      // eine Seite ist fertig: er dreht sich um
    if(ruhe>2.6&&ruhe-dt<=2.6) meldung('Wisch mit der Bürste über sein Fell, daneben wischen dreht'); zeig(id,klemm(fort/STRICH.genug));
    if(fort>=STRICH.genug||still>2.4&&q.seite(1)>0.62&&q.seite(-1)>0.62) S.raus(true); }
  function haltung(){ const o={haltung:'steht', froh:0.75, blick:[klemm(winkel(sicht.w-HUND.w),-1.1,1.1),0.40], hecheln:ruhe>1.2||fort>0.5?0.8:0}; return wohl>0 ? wieErSchaut(o, zone, seite, tier.petDislikeZones?.includes(zone)) : o; }

  const S={runter:finger.runter, zieh:finger.zieh, hoch:finger.hoch, zoom:finger.zoom, schritt, haltung, treff, w:0, bereit:false, staub:0,
    ruf(was){ phase='ruf'; id=was; S.bereit=ego=false; }, hin(){ phase='hin'; },
    /* kam: von wo aus du schaust · staub: Anteil vom Schmutz, den die Bürste gleich löst */
    los(kam, fell, staub){ phase='da'; ego=true; g=da[id]??=lose(BUERSTE[id]); szene.add(g); for(const k in da) da[k].visible=false; S.staub=staub; staubig=klemm(0.10+fell*1.6); S.w=kam+SCHRAEG*(winkel(HUND.w-kam)<0?-1:1); fort=bisher=still=ruhe=wohl=t=dreht=funkelt=zieht=0; finger.leer(); F.leer(); F.badet=true; F.lage(); zaehlt=F.zaehlen(0.10,SCHRAEG); kamera.getWorldPosition(ort); zeig(id,0); },
    /* ganz: fertig gebürstet, sonst hat sie vorher aufgehört */
    raus(ganz){ if(phase!=='da') return; phase='fertig'; S.ganz=ganz; if(g) g.visible=false; if(ganz){ for(const [i] of zaehlt){ F.glatt[i]=1; F.rein[i]=S.staub; } F.neu(); for(let n=0;n<14;n++){ const a=zaehlt[Math.random()*zaehlt.length|0][0]*3; herzen.neu(V.set(F.p[a]+F.n[a]*0.03,F.p[a+1]+F.n[a+1]*0.03,F.p[a+2]+F.n[a+2]*0.03),false,0.03); } } S.belohnt(ganz, klemm(fort/STRICH.genug)); },
    schuettelt(stark){ for(let n=0;n<2;n++) if(Math.random()<stark*staubig) F.staub(Math.random()*F.N|0,1); },
    aus(){ if(phase==='fertig'){ S.zuende(S.ganz); S.weg(); } }, ab(){ if(phase==='da') S.raus(false); else if(phase!=='fertig') phase=''; ego=false; if(g) g.visible=false; finger.leer(); },
    weg(){ if(!phase) return; if(phase==='da') S.raus(false); if(phase==='fertig') F.leer(tier.zustand.fell,tier.zustand.glanz); phase=''; ego=false; if(g) g.visible=false; finger.leer(); },
    get an(){ return ego; }, get phase(){ return phase; }, get zug(){ return 'buerste'; }, get fort(){ return fort; }, get id(){ return id; }, get g(){ return g; }, zaehlt:()=>zaehlt};
  return S; }
