// Leckerli geben (Glas auf dem Futterschränkchen), der Fleck, wenn ihm schlecht war, und das Wegwischen, dazu die Zzz beim Schlafen.
// Preise und Wirkung stehen in waren.js, Magen und Schlaf rechnet stand.js. Was der Hund dabei macht: T.nascht, T.uebel und T.tief in aktion.js.
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,schlauch} from './bau.js';
import {PFIRSICH,CREME,HOLZ_H} from './werk.js';

const klemm=v=>Math.max(0,Math.min(1,v)), glatt=u=>{ u=klemm(u); return u*u*(3-2*u); }, W=k=>Math.abs((Math.sin(k*91.7+3)*43758.5)%1);
export const lose=mal=>{ const g=new THREE.Group(); mal((geo,f,o={})=>teil(g,geo,f,{...o,m:o.m??'matt'})); fertig(); g.traverse(m=>{ m.userData.backen=false; if(m.isMesh){ m.castShadow=true; m.receiveShadow=false; } }); return g; };      // bewegt sich, bekommt also kein festes Raumlicht

/* ---------- Leckerli: am Glas einstecken, überall geben: in die Tasche greifen, warten, bis er vor ihr sitzt, hinhalten ---------- */
const STUECK={
  keks:t=>{ t(zyl(0.013,0.013,0.050,10), 0xc98d4f, {r:[0,0,Math.PI/2]}); for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.016,10,8), 0xc98d4f, {p:[a*0.029,b*0.012,0], s:[1,1,0.8]}); },
  kaese:t=>{ t(rbox(0.042,0.036,0.036,0.006), 0xf2c14e); for(const [x,y,r] of [[-0.009,0.006,0.007],[0.010,-0.006,0.005]]) t(kugel(r,8,6), 0xd9a233, {p:[x,y,0.0165], s:[1,1,0.35]}); },
  lachs:t=>{ t(rbox(0.060,0.018,0.030,0.008), 0xef8f6e); for(const x of [-0.016,0,0.016]) t(rbox(0.003,0.0185,0.029,0.001), 0xf9d2bf, {p:[x,0.0005,0], r:[0,0.35,0]}); },
};
const stueck={}; export const happen = id => stueck[id]??=lose(STUECK[id]);      // ein einzelnes Leckerli, fürs Training
const HOLT=0.85, STECKT=0.55, REICHT=0.55, WEG=0.40, GEDULD=25;      // Sekunden · Geduld: kommt er nicht, legt sie es zurück

export function leckerliGeber(){ const da={}, hand=new THREE.Vector3(), soll=new THREE.Vector3(), maul=new THREE.Vector3(), blick=new THREE.Vector3(), T=new THREE.Vector3(); let an=null;
  const hole=id=>da[id]??=lose(STUECK[id]);
  const handvoll=ids=>{ if(ids.length<2) return hole(ids[0]); const g=new THREE.Group(); ids.slice(0,4).forEach((id,i)=>{ const c=hole(id).clone(); c.position.set([-0.017,0.017,0,0.004][i],[0,0,0.024,-0.006][i],[0.004,-0.004,0.002,0.024][i]); c.rotation.set(0,i*1.9,i*0.7); c.scale.setScalar(0.9); g.add(c); }); return g; };      // beim Einstecken greift sie mehrere auf einmal
  const tasche=(wer,q,z)=>{ const s=Math.sin(wer.w), c=Math.cos(wer.w); return z.set(wer.x+s*0.13+c*q*0.12, 0.60, wer.z+c*0.13-s*q*0.12); };      // die Bauchtasche vom Hoodie
  /* glas: Weltpunkt überm Glas, ohne = aus der Tasche · steckt: Sorten, die sie nur einsteckt und nicht gibt · gegessen(): jetzt hat er es · dann(ja): fertig, ja = er hat es bekommen */
  const L={get an(){ return !!an; }, get gegessen(){ return !!an?.gegessen; }, get nah(){ return an?.phase==='gibt'; }, get holt(){ return an?.phase==='holt'; }, get steckt(){ return !!an?.steckt; }, bereit:false,
    los(id, haus, glas, {seite='R', steckt=null, gegessen, dann}){ L.ab(); L.bereit=false; an={id, haus, glas, seite, steckt, isst:gegessen, dann, t:0, phase:'holt', obj:steckt?handvoll(steckt):hole(id)}; },
    ab(){ if(!an) return; const a=an; an=null; a.obj.removeFromParent(); a.dann?.(!!a.gegessen); },
    schritt(dt, figur, wer, welpe){ if(!an) return null; const a=an, q=a.seite==='R'?-1:1, s=Math.sin(wer.w), c=Math.cos(wer.w); a.t+=dt; let w=1, beugt=0;
      soll.set(wer.x+s*0.20+c*q*0.10, 0.70, wer.z+c*0.20-s*q*0.10);      // so hält sie es, bis er da ist
      if(a.phase==='holt'){ const u=a.t/HOLT, von=a.glas??tasche(wer,q,T); hand.copy(von).lerp(soll,glatt(u*2-1)); w=glatt(u*2.2); beugt=(a.glas?0.35:0.10)*w*(1-glatt(u*2-1)); blick.copy(von); if(u>0.5&&!a.obj.parent) a.haus.add(a.obj); if(u>=1){ a.phase=a.steckt?'steckt':'haelt'; a.t=0; } }
      else if(a.phase==='steckt'){ const u=a.t/STECKT; tasche(wer,q,T); hand.copy(soll).lerp(T,glatt(u*1.4)); w=1-glatt(u*2.5-1.5); blick.copy(T); if(u>0.68) a.obj.removeFromParent(); if(u>=1){ a.gegessen=true; L.ab(); return null; } }
      else { welpe.K.kopf.localToWorld(maul.set(0,-0.018,0.175)); welpe.K.kopf.getWorldPosition(blick);
        if(a.phase==='haelt'){ hand.copy(soll); if(L.bereit&&a.t>0.25){ a.phase='gibt'; a.t=0; } else if(a.t>GEDULD){ L.ab(); return null; } }
        else if(a.phase==='gibt'){ const u=glatt(a.t/REICHT); hand.copy(soll).lerp(maul,u); beugt=0.9*u; if(a.t>=REICHT){ a.phase='weg'; a.t=0; a.gegessen=true; a.obj.removeFromParent(); a.isst?.(); a.letzt=hand.clone(); } }
        else { const u=glatt(a.t/WEG); hand.copy(a.letzt).lerp(soll,u); w=1-u; beugt=0.9*(1-u); if(a.t>=WEG){ L.ab(); return null; } } }
      // die offene Hand zeigt nach oben, darauf liegt es
      const holt=a.phase==='holt'&&a.t<HOLT*0.5, greif={[a.seite]:{ziel:hand, dir:[0,holt?-0.6:-0.15,1], palm:[holt?-q*0.6:0,holt?-0.5:1,0.15], w}}; if(a.obj.parent){ figur.K['hand'+a.seite].localToWorld(a.obj.position.set(-q*33,-66,10)); a.obj.rotation.set(a.id==='keks'?-1.35:0.1,wer.w+0.6,0); a.obj.scale.setScalar(1.25); } return {greif, beugt, schau:blick}; }};
  return L; }

/* ---------- Leckerli in der Schnüffelmatte verstecken: sie beugt sich vor und lässt sie hineinfallen ---------- */
export function streuer(){ let an=null; const hand=new THREE.Vector3(), blick=new THREE.Vector3(), LANG=2.1;
  const S={get an(){ return !!an; }, los(haus, punkt, id, n, {seite='R', dann}={}){ S.ab(); an={haus, punkt, seite, dann, t:0, l:Array.from({length:n},()=>hole(id).clone())}; }, ab(){ if(!an) return; const a=an; an=null; for(const o of a.l) o.removeFromParent(); a.dann?.(); },
    schritt(dt, figur, wer){ if(!an) return null; const a=an, q=a.seite==='R'?-1:1, s=Math.sin(wer.w), c=Math.cos(wer.w), t=a.t+=dt, w=glatt(t/0.45)*(1-glatt((t-LANG+0.45)/0.45)), k=Math.sin(t*5)*0.05; blick.copy(a.punkt);
      hand.set(wer.x+s*0.36+c*(q*0.06+k), 0.56, wer.z+c*0.36-s*(q*0.06+k)); a.l.forEach((o,i)=>{ const u=(t-0.65-i*0.28)/0.34; if(u<0||u>=1){ o.removeFromParent(); return; } if(!o.parent) a.haus.add(o); const b=i*2.2+0.6; o.position.copy(hand); o.position.y-=0.03; o.position.lerp(V_.set(a.punkt.x+Math.sin(b)*0.13,a.punkt.y,a.punkt.z+Math.cos(b)*0.13),u); o.position.y=0.53+(a.punkt.y-0.53)*u*u; o.rotation.set(u*6,i,u*4); });
      const r={beugt:0.80*w, schau:blick, greif:{[a.seite]:{ziel:hand, dir:[0,-0.75,1], palm:[0,-1,0.1], w}}}; if(t>=LANG){ S.ab(); return null; } return r; }}; const V_=new THREE.Vector3(), da={}, hole=id=>da[id]??=lose(STUECK[id]); return S; }

/* ---------- Der Fleck: gibt es höchstens einmal, liegt in haus.fleck {ort,x,z}, bis sie ihn wegwischt ---------- */
function klecks(){ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'), P=[[128,130,66]]; for(let i=0;i<9;i++){ const a=i/9*6.283+W(i)*0.5, r=52+W(i+9)*30; P.push([128+Math.cos(a)*r,130+Math.sin(a)*r*0.92,20+W(i+20)*20]); } for(let i=0;i<4;i++){ const a=i*1.7+0.6; P.push([128+Math.cos(a)*106,130+Math.sin(a)*98,6+W(i+40)*6]); }
  const male=(f,k)=>{ x.fillStyle=f; x.beginPath(); for(const [a,b,r] of P){ const q=Math.max(1,r+k); x.moveTo(a+q,b); x.arc(a,b,q,0,7); } x.fill(); };
  male('#a99a5c',0); male('#c9bb7c',-4); x.globalAlpha=0.55; male('#d9cd93',-15); x.globalAlpha=1;      // Rand, Fläche, hellere Mitte
  for(let i=0;i<15;i++){ const a=i*2.4, r=Math.sqrt(i/15)*62; x.fillStyle=['#a3703f','#8f8b45','#c08a4e'][i%3]; x.beginPath(); x.ellipse(128+Math.cos(a)*r,130+Math.sin(a)*r*0.9,4+W(i+60)*5,3+W(i+80)*3,W(i)*3,0,7); x.fill(); }
  x.globalAlpha=0.7; x.strokeStyle='#fffbe6'; x.lineWidth=5; x.lineCap='round'; x.beginPath(); x.arc(104,104,34,3.4,4.5); x.stroke(); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
export const FLECKGROSS=0.24;
export function flecken({haus, raeume}){ let m=null, da=0, wo=null;
  const netz=()=>{ if(m) return m; const g=new THREE.PlaneGeometry(FLECKGROSS*2,FLECKGROSS*2); g.rotateX(-Math.PI/2); m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:klecks(),transparent:true,roughness:0.28,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})); m.receiveShadow=true; m.renderOrder=1; m.userData.backen=false; m.userData.fleck=true; m.name='fleck'; return m; };
  return {get da(){ return haus.fleck; }, hin(ort,x,z){ haus.fleck={ort,x,z}; da=0; }, weg(){ haus.fleck=null; },
    /* rest: 1 = noch ganz da, 0 = weggewischt */
    schritt(dt, rest=1){ const f=haus.fleck, z=f&&raeume()[f.ort]; if(!z){ m?.removeFromParent(); wo=null; return; } if(wo!==f){ wo=f; z.haus.add(netz()); m.position.set(f.x,(z.hoeheBei?.(f.x,f.z)||0)+0.006,f.z); m.rotation.y=f.x*5; } da=Math.min(1,da+dt*2.2); const s=(0.35+0.65*glatt(da))*(0.45+0.55*rest); m.scale.set(s,1,s); m.material.opacity=Math.min(1,rest*1.5); }}; }

/* ---------- Wischen: der Fleck liegt schräg rechts vor ihr, der Stiel läuft quer vor dem Bauch vorbei. Die linke Hand hält ihn oben, die rechte führt ihn weiter unten, so kreuzen sich die Arme nicht ---------- */
const PUTZT=3.2, GRIFF={oben:[0.030,0.825,0.340], unten:0.850, polL:[1.1,-0.5,-0.2], polR:[-1.3,-1,0], beugt:1.35, geht:0.015}, HANDTIEF=0.052, HANDDICK=0.021;      // oben: wo die linke Hand den Stiel fasst (links, hoch, vor ihr) · unten: Anteil bis dorthin, an dem die rechte sitzt · pol: wohin die Ellbogen zeigen, geht: wie weit die Hände mitgehen. Ausgemessen, damit die Ärmel nicht im Hoodie stecken (der Test misst nach) · Handgelenk bis Handmitte, Dicke der Hand
export const WISCHT = {weit:0.58, dreh:0.66};      // so weit steht sie weg, so weit dreht sie sich vom Fleck weg nach links
export function wischer(){ let g=null, an=null; const K=new THREE.Vector3(), O=new THREE.Vector3(), A=new THREE.Vector3(), P=new THREE.Vector3(), F=new THREE.Vector3(), D=new THREE.Vector3(), N=new THREE.Vector3(), Q=new THREE.Quaternion(), hoch=new THREE.Vector3(0,1,0), zL=new THREE.Vector3(), zR=new THREE.Vector3();
  const baue=()=>g??=lose(t=>{ t(zyl(0.0115,0.0115,0.93,12), HOLZ_H, {p:[0,0.515,0]}); t(kugel(0.0165,10,8), HOLZ_H, {p:[0,0.985,0]}); t(zyl(0.026,0.034,0.055,14), CREME, {p:[0,0.060,0]}); for(let i=0;i<20;i++){ const a=i*2.4, r=0.030+0.085*Math.sqrt(i/20); t(schlauch([[Math.cos(a)*0.014,0.055,Math.sin(a)*0.014],[Math.cos(a)*r*0.75,0.040,Math.sin(a)*r*0.75],[Math.cos(a)*r*1.15,0.012,Math.sin(a)*r*1.15]],0.0135,8,6), i%3?0xf6ecda:PFIRSICH); } });
  const S={GRIFF, get an(){ return !!an; }, get rest(){ return an ? 1-glatt((an.t-0.7)/(PUTZT-1.1)) : 1; },
    los(haus, fleck, dann){ S.ab(); an={haus, fleck, dann, t:0}; haus.add(baue()); g.name='mopp'; }, ab(){ if(!an) return; an=null; g.removeFromParent(); },
    schritt(dt, wer, figur){ if(!an) return null; const t=an.t+=dt, w=glatt(t/0.45)*(1-glatt((t-PUTZT+0.4)/0.4)), zug=Math.sin(Math.max(0,t-0.45)*6.4)*glatt((t-0.45)/0.3)*(1-glatt((t-PUTZT+0.7)/0.3)), s=Math.sin(wer.w), c=Math.cos(wer.w), dx=an.fleck.x-wer.x, dz=an.fleck.z-wer.z, l=Math.hypot(dx,dz)||1;
      K.set(an.fleck.x+dz/l*zug*0.15, an.fleck.y+0.008+0.10*(1-glatt(t/0.45)), an.fleck.z-dx/l*zug*0.15);      // der Kopf wischt quer zu ihrer Blickrichtung, die Hände gehen ein Stück mit
      const x=GRIFF.oben[0]+zug*GRIFF.geht, v=GRIFF.oben[2]; O.set(wer.x+c*x+s*v, GRIFF.oben[1], wer.z-s*x+c*v); A.subVectors(O,K); const lang=A.length(); A.divideScalar(lang); g.position.copy(K); g.quaternion.setFromUnitVectors(hoch,A); g.visible=t>0.33&&t<PUTZT-0.30;
      F.set(s,0,c); D.copy(F).addScaledVector(A,-F.dot(A)).normalize(); N.crossVectors(A,D).normalize(); if(N.x*c-N.z*s>0) N.negate(); figur.K.brust.getWorldQuaternion(Q).invert();      // D: Finger nach vorn über den Stiel · N: Handfläche der linken Hand, zeigt nach rechts zum Stiel
      const griff=(ziel,u,q,pol)=>{ P.copy(A).multiplyScalar(lang*u).add(K); ziel.copy(P).addScaledVector(D,-HANDTIEF).addScaledVector(N,-q*HANDDICK); return {ziel, dir:D.clone().applyQuaternion(Q).toArray(), palm:N.clone().multiplyScalar(q).applyQuaternion(Q).toArray(), pol, w}; };
      const o={beugt:GRIFF.beugt*w, dreht:-zug*0.10*w, schau:K, greif:{L:griff(zL,1,1,GRIFF.polL), R:griff(zR,GRIFF.unten,-1,GRIFF.polR)}}; if(t>=PUTZT){ const d=an.dann; S.ab(); d?.(); } return o; }}; return S; }

/* ---------- Zzz überm Kopf, nur wenn er richtig tief schläft ---------- */
export function zzz(szene){ const c=document.createElement('canvas'); c.width=c.height=96; const x=c.getContext('2d'); x.lineJoin=x.lineCap='round'; const z=()=>{ x.beginPath(); x.moveTo(28,28); x.lineTo(68,28); x.lineTo(28,70); x.lineTo(70,70); x.stroke(); }; x.strokeStyle='#fffaf0'; x.lineWidth=23; z(); x.strokeStyle='#6b4630'; x.lineWidth=11; z();
  const bild=new THREE.CanvasTexture(c); bild.colorSpace=THREE.SRGBColorSpace; const l=[0,1,2].map(()=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bild,transparent:true,depthWrite:false,toneMapped:false})); s.visible=false; s.renderOrder=3; szene.add(s); return s; }); let t=0, seit=0;
  return {schritt(dt,schlaeft,p){ seit=schlaeft?seit+dt:0; const an=seit>2.5; if(an) t+=dt;      // erst, wenn er wirklich liegt
    l.forEach((s,i)=>{ s.visible=an; if(!an) return; const u=(t*0.27+i/3)%1; s.position.set(p.x+0.05+u*0.13+Math.sin(u*5+i)*0.03, p.y+0.12+u*0.46, p.z); s.scale.setScalar(0.075+0.075*u); s.material.opacity=Math.min(1,u*5)*Math.min(1,(1-u)*2.6); }); }}; }
