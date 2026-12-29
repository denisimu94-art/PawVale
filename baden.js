// Baden: Wasser einlassen, der Hund springt hinein, dann nah vor ihm: erst mit dem Schwamm einseifen, dann mit der Brause abspülen, danach springt er hinaus und schüttelt sich.
// Hier stehen Ablauf, Schwamm und Brause. Wo Schaum und Wasser auf dem Fell sind, merkt sich fell.js, was der Hund dabei macht, steht als T.baden in aktion.js, das Wasser in der Wanne in wanne.js.
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,ring,dreh,schlauch,zeit} from './bau.js';
import {WEISS,GOLD,CREME,PFIRSICH} from './werk.js';
import {lose} from './leckerli.js';
import {egoFinger} from './ego.js';

const klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), winkel=a=>Math.atan2(Math.sin(a),Math.cos(a)), glatt=u=>{ u=klemm(u); return u*u*(3-2*u); };
const BODEN=0.272, HOPP=0.56, SCHRAEG=0.95;      // so hoch steht er in der Wanne · so hoch springt er über den Rand · so schräg steht er zu dir, dann sieht man Gesicht und Flanke
const SEIFT={R:0.090, je:4.8, satt:0.55, genug:0.84}, SPUELT={R:0.112, je:2.2, laeuft:0.8, genug:0.86};      // R: Reichweite · je: Schaum je Meter Schrubben, Spülen je Sekunde · laeuft: was das ablaufende Wasser darunter mitnimmt · genug: so viel vom Fell muss drankommen, den Rest macht das Spiel

/* Wo er wartet und wo er in der Wanne steht. z: Zimmer, l: Lage der Wanne, ich: wo sie steht */
export function badePlatz(z, l, ich){ const c=Math.cos(l.w), s=Math.sin(l.w), welt=(a,b)=>({x:l.x+a*c+b*s, z:l.z-a*s+b*c}), dx=ich.x-l.x, dz=ich.z-l.z, vorn=dx*s+dz*c>=0?1:-1; let best=null, bw=1e9;
  for(const e of [1,-1]) for(const b of [0.84,1.0]) for(const a of [-0.78,-0.6,0.78,0.6,-0.4,0.4,0]){ const q=welt(a,b*e*vorn), p=z.punkt(q.x,q.z,0.12), d=p&&Math.hypot(p.x-ich.x,p.z-ich.z); if(!p||d<0.62) continue; const k=Math.abs(d-0.8)+(e<0?1.2:0)+(a>0.5?0.15:0)+(b-0.84); if(k<bw){ bw=k; best=p; } }      // links ist mehr Platz, rechts liegt das Brett mit der Kerze
  if(!best) return null; const m=welt(-0.08,0), w=Math.atan2(ich.x-m.x,ich.z-m.z); const vw=winkel(Math.atan2(best.x-m.x,best.z-m.z)-w);
  return {id:'badewanne', art:'wanne', seite:vw<0?-1:1, ort:z.name, vor:best, auf:{...m,y:BODEN}, w:w+SCHRAEG*(vorn>0?1:-1), kamera:w, hopp:HOPP}; }

/* ---------- Schwamm und Brause ---------- */
function werkzeug(szene){
  const schwamm=lose(t=>{ for(const a of [-1,0,1]) t(kugel(0.045,20,14), PFIRSICH, {p:[a*0.034,0.002,0], s:[a?0.92:1.02,0.60,a?0.92:1.06]}); t(kugel(0.05,22,12), CREME, {p:[0,-0.013,0], s:[1.42,0.28,0.90]});      // weicher Badeschwamm: drei Wülste, unten eine helle Seite
    for(let i=0;i<46;i++){ const a=i*2.39996, r=Math.sqrt((i+0.5)/46), x=Math.cos(a)*r*0.066, z=Math.sin(a)*r*0.042, y=Math.max(...[-1,0,1].map(q=>{ const u=(x-q*0.034)/(0.045*(q?0.92:1.02)), v=z/(0.045*(q?0.92:1.06)), w=1-u*u-v*v; return w>0?0.002+0.027*Math.sqrt(w):-1; })); if(y>0.004) t(kugel(0.0017+0.0016*((i*7)%5)/4,6,5), 0xc97a55, {p:[x,y,z], s:[1,0.35,1]}); } });
  const brause=lose(t=>{ t(dreh([[0,-0.012],[0.043,-0.012],[0.047,-0.008],[0.046,0.002],[0.030,0.014],[0.012,0.022],[0,0.023]],32), WEISS, {m:'glanz'}); t(ring(0.0465,0.0032,34,8), GOLD, {p:[0,-0.006,0], r:[Math.PI/2,0,0], m:'glanz'}); for(let i=0;i<19;i++){ const r=i?i<7?0.016:0.032:0, a=i<7?i*1.047:i*0.5236; t(zyl(0.0021,0.0021,0.003,6), GOLD, {p:[Math.cos(a)*r,-0.0128,Math.sin(a)*r]}); }
    t(schlauch([[0,0.016,0.012],[0,0.030,0.050],[0,0.026,0.110],[0,0.004,0.185]],0.0125,18,10), WEISS, {m:'glanz'}); t(ring(0.0130,0.0030,18,6), GOLD, {p:[0,0.030,0.054], r:[0.1,0,0], m:'glanz'}); t(zyl(0.0150,0.0135,0.022,16), GOLD, {p:[0,0.001,0.192], r:[Math.PI/2-0.3,0,0], m:'glanz'}); });
  // Der Schlauch hängt vom Griff aus dem Bild: eine Röhre, die im Shader gebogen wird
  const hu={uA:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uC:{value:new THREE.Vector3()}}, hose=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,9,26,true), new THREE.ShaderMaterial({uniforms:hu,
    vertexShader:'uniform vec3 uA,uB,uC; varying vec3 vN; varying float vU; void main(){ float u=uv.y; vec3 p=mix(mix(uA,uB,u),mix(uB,uC,u),u), t=normalize(mix(uB-uA,uC-uB,u)), s=normalize(cross(t,vec3(.31,.93,.17))), b=cross(s,t), n=s*position.x+b*position.z; vU=u; vN=normalMatrix*n; gl_Position=projectionMatrix*viewMatrix*vec4(p+n*.0088,1.); }',
    fragmentShader:'varying vec3 vN; varying float vU; void main(){ vec3 n=normalize(vN); float l=dot(n,normalize(vec3(-.35,.75,.55)))*.5+.5, r=.88+.12*sin(vU*420.); gl_FragColor=vec4(mix(vec3(.42,.27,.08),vec3(.92,.70,.32),l)*r+pow(max(0.,dot(n,normalize(vec3(-.2,.5,1.)))),30.)*.35,1.);\n#include <colorspace_fragment>\n}'})); hose.frustumCulled=false;
  // Wasserstrahlen: 19 dünne Röhrchen von der Brause bis aufs Fell
  const sg=new THREE.CylinderGeometry(1,1,1,6,1,true); sg.translate(0,0.5,0); const strahlen=new THREE.InstancedMesh(sg, new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uZeit:zeit,uAn:{value:0}},
    vertexShader:'varying vec2 vU; varying vec3 vN,vV; varying float vI; void main(){ vU=uv; vI=float(gl_InstanceID); vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.); vN=mat3(modelViewMatrix)*mat3(instanceMatrix)*vec3(normal.x,0.,normal.z); vV=-m.xyz; gl_Position=projectionMatrix*m; }',
    fragmentShader:'varying vec2 vU; varying vec3 vN,vV; varying float vI; uniform float uZeit,uAn; float hz(float x){ return fract(sin(x*91.7)*43758.5); } void main(){ if(vU.y>uAn) discard; float s=vU.y*7.-uZeit*13.+vI*3.7, i=floor(s), f=fract(s), k=mix(hz(i+vI*17.),hz(i+1.+vI*17.),f); float r=1.-abs(dot(normalize(vN),normalize(vV))), a=.30+.45*k+.25*r; vec3 c=mix(vec3(.60,.83,.90),vec3(1.),.35+.5*k+.3*r); gl_FragColor=vec4(c*a,a); }'}), 19); strahlen.frustumCulled=false; strahlen.renderOrder=2.6;
  const g=new THREE.Group(); g.add(schwamm,brause,hose,strahlen); g.visible=false; szene.add(g); return {g, schwamm, brause, hose, hu, strahlen}; }

/* phase: '' aus · 'ein' Wasser läuft ein, er kommt und wartet · 'da' er steht in der Wanne · 'raus' er springt hinaus und schüttelt sich. zug: schwamm → wechsel → brause */
export function badeModus({kamera, szene, sicht, HUND, tier, fell:F, wanne, zeig, meldung}){
  const W=werkzeug(szene), strahl=new THREE.Raycaster(), maus=new THREE.Vector2(), hoch=new THREE.Vector3(0,1,0), H=new THREE.Vector3(), N=new THREE.Vector3(), V=new THREE.Vector3(), D=new THREE.Vector3(), R=new THREE.Vector3(), U=new THREE.Vector3(), Q=new THREE.Quaternion(), M=new THREE.Matrix4(), X=new THREE.Vector3(), Y=new THREE.Vector3(), Z=new THREE.Vector3();
  let phase='', zug='schwamm', ego=false, fort=0, t=0, seit=0, ruhe=0, wohl=0, zone='', seite=1, zaehlt=[], seif=null, wasser=0.45, an=0, plumps=0, dreht=0, sauber=false, still=0, bisher=0; const ort=new THREE.Vector3(), dreh_=new THREE.Quaternion(), schwimmt=new THREE.Vector3();
  const treff=(x,y)=>{ strahl.setFromCamera(maus.set(x/innerWidth*2-1,1-y/innerHeight*2),kamera); return F.trifft(strahl.ray); };
  const finger=egoFinger({sicht, auf:(x,y)=>phase==='da'&&zug!=='wechsel'&&treff(x,y)>=0});
  const meterJePixel=()=>2*sicht.d*Math.tan(kamera.fov*Math.PI/360)/innerHeight, hoechstens=(l,i,v)=>{ if(l[i]<v) l[i]=v; };

  /* Was zum Fortschritt zählt: alles überm Wasser, was man sieht, wenn er schräg zu dir steht. Links und rechts getrennt, damit er sich umdrehen kann */
  function zaehlen(){ const c=Math.cos(0.6), s=Math.sin(0.6), l=[]; for(let i=0;i<F.N;i++){ const a=i*3, z=F.punkte[i].zone; if(F.gesicht(i)||!/back|hind|chest|tail|ears|head/.test(z)||F.p0[a+1]<(wasser-BODEN)/1.5+0.02) continue; const e=Math.sign(F.p0[a])||1; const kopf=/head|ears/.test(z);      // der Kopf schaut immer zu dir, also zählt an ihm nur, was vorne und oben ist
      if((kopf?0:F.n0[a]*e*Math.sin(SCHRAEG)*c)+F.n0[a+1]*s+F.n0[a+2]*(kopf?1:Math.cos(SCHRAEG))*c>0.28) l.push([i,Math.abs(F.p0[a])<0.02?0:e]); } return l; }
  const wert=zug_=>zug_==='schwamm' ? i=>Math.min(1,F.schaum[i]/SEIFT.satt) : i=>Math.min(1,F.rein[i]/0.85);
  function stand(){ const v=wert(zug), g={'0':[0,0],'1':[0,0],'-1':[0,0]}; for(const [i,e] of zaehlt){ g[e][0]+=v(i); g[e][1]++; } const q=e=>g[e][1]?g[e][0]/g[e][1]:1; fort=(g[0][0]+g[1][0]+g[-1][0])/Math.max(1,zaehlt.length); return q; }

  function seife(k,weg){ F.rundum(k,SEIFT.R,(i,nah)=>{ if(F.p[i*3+1]<wasser) return; hoechstens(F.nass,i,Math.min(1,F.nass[i]+weg*8*nah)); if(!F.gesicht(i)) F.schaum[i]=Math.min(1,F.schaum[i]+weg*SEIFT.je*Math.min(1,nah*1.7)); hoechstens(seif,i,F.schaum[i]); }); F.neu(); }
  function spuele(k,dt){ const a=k*3; F.rundum(k,0.24,(i,nah,unter)=>{ const d=(1-nah)*0.24, war=F.schaum[i]; let v=0; if(d<SPUELT.R) v=SPUELT.je*Math.min(1,(1-d/SPUELT.R)*1.8); else if(unter>0&&d*d-unter*unter<0.0052) v=SPUELT.laeuft; if(!v) return; hoechstens(F.nass,i,Math.min(1,F.nass[i]+dt*v*1.5)); F.schaum[i]=Math.max(0,war-dt*v); hoechstens(F.rein,i,Math.min(seif[i]*1.4,1-F.schaum[i]));
      if(war>0.25&&Math.random()<dt*2.2*v*nah) F.wirf(F.p[i*3],F.p[i*3+1],F.p[i*3+2],F.n[i*3]*0.35,0.1,F.n[i*3+2]*0.35,{art:1,g:0.022+Math.random()*0.020,unten:wasser,T:1.2}); }); F.neu();
    for(let n=0;n<3;n++) F.wirf(H.x+(Math.random()-0.5)*0.10,H.y+(Math.random()-0.5)*0.05,H.z+(Math.random()-0.5)*0.10,N.x*0.7+(Math.random()-0.5)*0.9,0.5+Math.random()*0.7,N.z*0.7+(Math.random()-0.5)*0.9,{g:0.009+Math.random()*0.008,unten:wasser,T:0.7}); }

  /* wo Schwamm oder Brause gerade sind: am Finger, sonst warten sie vorne rechts im Bild */
  function halte(dt,k){ const dist=sicht.d*0.70; kamera.getWorldDirection(D); R.crossVectors(D,hoch).normalize(); U.crossVectors(R,D); const f=Math.tan(kamera.fov*Math.PI/360)*dist, breit=Math.min(f*kamera.aspect,f*0.9);
    const frei=()=>V.copy(kamera.position).addScaledVector(D,dist).addScaledVector(R,breit*0.52).addScaledVector(U,-f*0.60+Math.sin(t*1.6)*0.008), schnell=1-Math.exp(-dt*(k>=0?22:7));
    const schw=zug==='schwamm'; W.schwamm.visible=true; W.brause.visible=W.hose.visible=!schw&&(zug==='brause'||plumps>0.55);
    if(schw){ if(k>=0){ V.copy(H).addScaledVector(N,0.020); Q.setFromUnitVectors(hoch,N); Y.copy(R).applyQuaternion(Q.clone().invert()); Q.multiply(new THREE.Quaternion().setFromAxisAngle(hoch,Math.atan2(-Y.z,Y.x)+Math.sin(t*15)*0.10*klemm(wohl*2))); } else { frei(); Q.setFromUnitVectors(hoch,X.copy(D).multiplyScalar(-0.75).addScaledVector(U,0.65).normalize()); }
      ort.lerp(V,schnell); dreh_.slerp(Q,schnell); W.schwamm.position.copy(ort); W.schwamm.quaternion.copy(dreh_); const druck=k>=0?0.80+0.08*Math.sin(t*15):1; W.schwamm.scale.set(1.06/Math.sqrt(druck),1.06*druck,1.06/Math.sqrt(druck)); return; }
    // der Schwamm plumpst ins Wasser und schwimmt
    if(plumps<1){ const vor=plumps; plumps=Math.min(1,plumps+dt/0.75); V.copy(ort).lerp(schwimmt,plumps); V.y+=Math.sin(Math.PI*plumps)*0.22*(1-plumps*0.3); W.schwamm.position.copy(V); W.schwamm.rotation.set(plumps*5,plumps*2,0); W.schwamm.scale.setScalar(1.06); if(vor<1&&plumps>=1){ platsch(schwimmt.x,schwimmt.z,14,0.7); ort.copy(frei()); } }
    else { W.schwamm.position.set(schwimmt.x+Math.sin(t*0.5)*0.02,wasser+0.006+Math.sin(t*1.7)*0.004,schwimmt.z+Math.cos(t*0.4)*0.015); W.schwamm.rotation.set(Math.sin(t*1.3)*0.06,t*0.12,Math.cos(t*1.1)*0.07); }
    if(zug!=='brause'){ if(W.brause.visible) legBrause(frei(),X.copy(D),1); an=0; return; }
    if(k>=0){ V.copy(H).addScaledVector(N,0.05).addScaledVector(D,-0.15).addScaledVector(R,0.03); V.y=Math.max(V.y+0.15,H.y+0.13); legBrause(V,X.copy(H).sub(V).normalize(),schnell); } else legBrause(frei(),X.copy(D).multiplyScalar(0.8).addScaledVector(U,-0.6).addScaledVector(R,-0.5).normalize(),schnell);
    an=klemm(an+(k>=0?dt*7:-dt*9)); W.strahlen.visible=an>0.02; W.strahlen.material.uniforms.uAn.value=an; if(!W.strahlen.visible) return;
    W.brause.updateMatrixWorld(true); for(let i=0;i<19;i++){ const r=i?i<7?0.016:0.032:0, a=i<7?i*1.047:i*0.5236; V.set(Math.cos(a)*r,-0.013,Math.sin(a)*r).applyMatrix4(W.brause.matrixWorld); X.set(Math.cos(a)*r*1.9,0,Math.sin(a)*r*1.9).applyQuaternion(W.brause.quaternion).add(k>=0?H:V.clone().addScaledVector(D,0.2)).addScaledVector(N,-0.03).sub(V); const l=X.length(); M.compose(V,Q.setFromUnitVectors(hoch,X.divideScalar(l)),Y.set(0.0032,l,0.0032)); W.strahlen.setMatrixAt(i,M); } W.strahlen.instanceMatrix.needsUpdate=true; }
  /* wo: Brausekopf · wohin: dahin spritzt sie. Der Griff zeigt zu dir */
  function legBrause(wo,wohin,schnell){ Y.copy(wohin).negate(); Z.copy(D).multiplyScalar(-0.55).addScaledVector(R,0.55).addScaledVector(U,-0.62); Z.addScaledVector(Y,-Z.dot(Y)).normalize(); X.crossVectors(Y,Z); Q.setFromRotationMatrix(M.makeBasis(X.clone(),Y.clone(),Z.clone())); ort.lerp(wo,schnell); dreh_.slerp(Q,schnell); W.brause.position.copy(ort); W.brause.quaternion.copy(dreh_); W.brause.scale.setScalar(1.12); W.brause.updateMatrixWorld(true);
    W.hu.uA.value.set(0,-0.003,0.198).applyMatrix4(W.brause.matrixWorld); W.hu.uC.value.copy(kamera.position).addScaledVector(D,0.42).addScaledVector(U,-0.62).addScaledVector(R,0.10); W.hu.uB.value.set(0,-0.05,0.36).applyMatrix4(W.brause.matrixWorld).addScaledVector(U,-0.10); }
  /* Wasser spritzt hoch */
  function platsch(x,z,zahl,stark){ wanne()?.welle(x,z,stark); for(let i=0;i<zahl;i++){ const a=Math.random()*6.283, v=(0.35+Math.random()*0.9)*stark; F.wirf(x+Math.cos(a)*0.12*stark,wasser+0.01,z+Math.sin(a)*0.12*stark,Math.cos(a)*v,(0.9+Math.random()*1.5)*stark,Math.sin(a)*v,{g:0.012+Math.random()*0.016,unten:wasser-0.04,T:1.3}); } }

  function schritt(dt){ if(!phase) return; t+=dt; seit+=dt; if(phase!=='da'){ W.g.visible=false; return; }
    wohl=Math.max(0,wohl-dt); ruhe+=dt; W.g.visible=ego; const f=finger.hand; let k=-1; if(zug==='wechsel'){ if(seit<0.75) schuettelt(0.7,false); if(seit>1.15){ zug='brause'; seit=ruhe=fort=bisher=still=0; meldung('Jetzt mit der Brause abspülen'); } }
    else if(f){ k=treff(f.x,f.y); if(k>=0){ const a=k*3; H.set(F.p[a],F.p[a+1],F.p[a+2]); N.set(F.n[a],F.n[a+1],F.n[a+2]); if(H.y<wasser){ H.y=wasser; N.set(0,1,0); } const weg=Math.min(f.weg*meterJePixel(),dt*1.7+0.004); ruhe=0; if(weg>0.0004||zug==='brause') wohl=0.4; zone=F.gesicht(k)?'gesicht':F.punkte[k].zone; if(Math.abs(F.p0[a])>0.03) seite=Math.sign(F.p0[a]);
        if(zug==='schwamm') seife(k,weg); else spuele(k,dt); } f.weg=0; }
    halte(dt,k); const q=stand(), w=wanne(); if(fort>bisher+0.008){ bisher=fort; still=0; } else if(k>=0) still+=dt; const eben=zug==='schwamm'?0.6*fort:0.6+0.4*fort; w?.schaum(zug==='schwamm'?0.34*fort:0.34+0.42*(zug==='brause'?fort:0));
    for(let i=0;i<F.N;i++) if(F.p[i*3+1]<wasser+0.015){ F.nass[i]=1; F.schaum[i]=0; hoechstens(F.rein,i,eben); }      // was im Wasser steht, weicht von selbst ein
    if(zug!=='wechsel'){ const cam=winkel(sicht.w-HUND.w), e=cam<0?-1:1; if((dreht-=dt)<=0&&(q(e)>0.86||still>1.1&&q(e)>0.6)&&q(-e)<0.80&&Math.abs(winkel(S.w-HUND.w))<0.15){ S.w=sicht.w+SCHRAEG*e; dreht=2.2; still=0; wanne()?.welle(HUND.x,HUND.z,0.5); }      // eine Seite ist fertig: er dreht sich um
      if(ruhe>2.6&&ruhe-dt<=2.6) meldung(zug==='schwamm'?'Seife ihn mit dem Schwamm ein, daneben wischen dreht':'Spül den Schaum mit der Brause ab, daneben wischen dreht');
      const fast=still>2.4&&q(1)>0.62&&q(-1)>0.62;      // kommt sie an die letzten Stellen nicht heran, reicht es auch so
      if(zug==='schwamm'&&(fort>=SEIFT.genug||fast)){ zug='wechsel'; seit=0; plumps=0; finger.tot(); schwimmt.set(HUND.x+Math.sin(sicht.w+1.25)*0.36,wasser,HUND.z+Math.cos(sicht.w+1.25)*0.20); }
      else if(zug==='brause'&&(sauber||fort>=SPUELT.genug||fast)){ for(let i=0;i<F.N;i++) F.schaum[i]=Math.max(0,F.schaum[i]-dt*1.4); if((sauber||=0.0001)&&(sauber+=dt)>0.9) return S.raus(true); F.neu(); } }
    if(zug==='wechsel') for(const [i] of zaehlt){ F.schaum[i]=Math.min(1,F.schaum[i]+dt*0.9*(F.schaum[i]<0.6?1:0)); hoechstens(seif,i,F.schaum[i]); F.nass[i]=1; }      // was übrig blieb, schäumt von selbst nach
    F.neu(); zeig(zug==='schwamm'?'schwamm':'brause', zug==='wechsel'?0:klemm(fort/(zug==='schwamm'?SEIFT.genug:SPUELT.genug))); }

  /* er schüttelt sich: Tropfen fliegen, und was noch an Schaum da ist, auch */
  function schuettelt(stark, weg=true){ F.spritz(stark, phase==='da'?wasser:0); for(let n=0;n<3;n++){ const i=Math.random()*F.N|0, a=i*3; if(F.schaum[i]>0.2) F.wirf(F.p[a],F.p[a+1],F.p[a+2],F.n[a]*1.2,0.8+Math.random()*0.6,F.n[a+2]*1.2,{art:1,g:0.02+Math.random()*0.02,unten:phase==='da'?wasser:0,T:1.3}); } if(weg){ for(let i=0;i<F.N;i++) F.schaum[i]*=0.95; F.neu(); } }

  /* wie er dabei aussieht: o für hund.js */
  function haltung(){ const b=[klemm(winkel(sicht.w-HUND.w),-1.1,1.1),0.42]; if(zug==='wechsel') return {haltung:'steht', schuetteln:Math.sin(Math.PI*klemm(seit/0.8)), froh:0.8, blick:b}; const o={haltung:'steht', froh:0.75, blick:b, hecheln:ruhe>1.2?0.8:0}; if(wohl<=0) return o;
    if(zone==='gesicht') return {...o, geniesst:1, anlegen:0.7, froh:0.2, blick:[b[0]*0.7,0.10]};      // im Gesicht mag er es nicht so: Augen zu
    if(tier.petDislikeZones?.includes(zone)) return {...o, anlegen:0.9, froh:0.1, muede:0.3};
    const s=seite; return {...o, froh:1, lehnt:s*0.35, ...({head:{geniesst:1, blick:[b[0]*0.8,0.30], lehnt:0}, ears:{kipp:s*0.24, geniesst:1}, chest:{blick:[b[0]*0.9,0.55], lehnt:0}, chin:{blick:[b[0]*0.9,0.6], lehnt:0}, back:{geniesst:zug==='schwamm'?1:0}, tail:{blick:[b[0]*0.8,0.2]}}[zone])}; }

  const S={runter:finger.runter, zieh:finger.zieh, hoch:finger.hoch, zoom:finger.zoom, schritt, haltung, w:0, platz:null, voll:false,
    /* Wasser läuft, er kommt */
    los(platz){ phase='ein'; S.platz=platz; S.da=S.kurz=ego=false; }, get bereit(){ return phase==='ein'&&S.da&&S.voll; },      // da: sie steht an der Wanne
    /* er ist hineingesprungen */
    drin(hoehe){ phase='da'; zug='schwamm'; ego=true; wasser=hoehe; S.w=S.platz.w; fort=t=seit=ruhe=wohl=an=plumps=dreht=bisher=still=0; sauber=false; finger.leer(); F.leer(); F.badet=true; seif=new Float32Array(F.N); F.lage(); zaehlt=zaehlen(); kamera.getWorldPosition(ort); for(let i=0;i<F.N;i++) F.nass[i]=F.p[i*3+1]<wasser+0.05?1:F.p[i*3+1]<wasser+0.16?0.35*Math.random():0; platsch(HUND.x,HUND.z,46,1); zeig('schwamm',0); },
    /* er springt hinaus. ganz: fertig gebadet, sonst hat sie vorher aufgehört */
    raus(ganz){ if(phase!=='da') return; let r=0; for(let i=0;i<F.N;i++) r+=F.rein[i]; phase='raus'; seit=0; S.ganz=ganz; W.g.visible=false; if(ganz){ F.schaum.fill(0); F.rein.fill(1); F.nass.fill(1); } F.neu(); platsch(HUND.x,HUND.z,26,0.8); S.hinaus(ganz, r/F.N); },
    schuettelt, /* fertig geschüttelt */ aus(){ if(phase!=='raus') return; S.zuende(S.ganz); S.weg(); },
    /* alles aufräumen, auch mittendrin */
    weg(){ if(!phase) return; if(phase==='da') S.raus(false); if(phase==='raus'){ F.leer(tier.zustand.fell); F.nassGanz=S.ganz?0.85:0.6; } phase=''; ego=false; W.g.visible=false; finger.leer(); },
    ab(){ if(phase==='da') S.raus(false); else if(phase==='ein') phase=''; ego=false; W.g.visible=false; finger.leer(); },
    get an(){ return ego; }, get phase(){ return phase; }, get zug(){ return zug; }, get fort(){ return fort; }, get wasser(){ return wasser; }, W, zaehlt:()=>zaehlt, treff};
  return S; }
