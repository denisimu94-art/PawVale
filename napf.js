// Die Näpfe: was darin liegt und wie voll sie sind, und wie Nisi sie füllt (Schaufel, Dose, Topf, Krug).
// Der Stand liegt im Spielstand (haus.napf: futter, menge, wasser), hier wird er nur gezeigt. Napf und Matte selbst stehen in kueche.js.
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,dreh,ring,wuerfel} from './bau.js';
import {CREME,PFIRSICH,SALBEI,BLAU,WEISS,HOLZ_H} from './werk.js';

const klemm=v=>Math.max(0,Math.min(1,v)), glatt=u=>{ u=klemm(u); return u*u*(3-2*u); }, misch=(a,b,t)=>a+(b-a)*t, W=k=>Math.abs((Math.sin(k*91.7+3)*43758.5)%1);      // W: Zufall, der immer gleich ausfällt
const NAPF=0.26, WASSERFARBE=0xa9d8e8;      // so weit liegen die beiden Näpfe links und rechts von der Mitte
const BUNT={basis:[0x9a5f36,0x84502c], dose:[0xa9563a,0x8c4430,0xbd6b48], festmahl:[0xb06a44,0xe8924a,0x8fae5c,0xf3e6c8]};

/* von innen nach außen gestapelt: wird es weniger, verschwindet zuerst der Rand, die letzten Stücke bleiben als kleiner Rest liegen */
const HAUFEN={
  basis:t=>{ for(let i=0;i<54;i++){ const a=i*2.4, r=Math.sqrt(i/54)*0.120; t(kugel(0.026,7,5), i%3?0x9a5f36:0x84502c, {p:[Math.cos(a)*r,0.155+(1-r/0.13)*0.045+wuerfel()*0.010,Math.sin(a)*r], s:[1,0.75,1]}); } },
  dose:t=>{ for(let i=0;i<40;i++){ const a=i*2.4, r=Math.sqrt(i/40)*0.114; t(rbox(0.044,0.034,0.038,0.010), BUNT.dose[i%3], {p:[Math.cos(a)*r,0.158+(1-r/0.13)*0.040+W(i)*0.010,Math.sin(a)*r], r:[W(i+50)*0.9-0.45,W(i+90)*3,W(i+130)*0.9-0.45]}); } },
  festmahl:t=>{ for(let i=0;i<52;i++){ const a=i*2.4, r=Math.sqrt(i/52)*0.116, p=[Math.cos(a)*r,0.158+(1-r/0.13)*0.044+W(i+7)*0.010,Math.sin(a)*r], o={p, r:[W(i+50)*1.2-0.6,W(i+90)*3,W(i+130)*1.2-0.6]}, k=i%5;
      if(k===0||k===3) t(rbox(0.046,0.036,0.038,0.011), BUNT.festmahl[0], o); else if(k===1) t(zyl(0.021,0.021,0.016,12), BUNT.festmahl[1], o); else if(k===2) t(kugel(0.016,9,7), BUNT.festmahl[2], o); else t(kugel(0.019,8,6), BUNT.festmahl[3], {...o,s:[1.3,0.8,0.9]}); } },
};
export function napfInhalt(G){
  const teile={}; for(const id in HAUFEN){ const g=new THREE.Group(), ab=[0]; HAUFEN[id]((geo,f,o)=>{ teil(g,geo,f,{...o,m:'matt'}); ab.push(ab.at(-1)+(geo.index??geo.attributes.position).count); }); g.position.x=-NAPF; g.visible=id==='basis'; G.add(g); teile[id]={g,ab}; }
  const see=new THREE.Group(); see.position.x=NAPF; teil(see, zyl(0.144,0.132,0.014,30), WASSERFARBE, {p:[0,0.192,0], m:'glanz'}); G.add(see); fertig();
  let da='basis', f=1, w=1;
  G.userData.napf={get fuell(){ return f; }, get nass(){ return w; },
    zeige(n,dt){ if(n.futter!==da){ teile[da].g.visible=false; da=n.futter; teile[da].g.visible=true; f=0; }
      const geh=(v,z)=>v+Math.max(-dt*2,Math.min(dt*1.25,z-v)); f=dt===undefined?n.menge:geh(f,n.menge); w=dt===undefined?n.wasser:geh(w,n.wasser);
      const {g,ab}=teile[da], s=0.90+0.10*f; g.position.y=-0.034*(1-f); g.scale.set(s,1,s); g.children[0].geometry.setDrawRange(0, ab[Math.max(6, Math.round((ab.length-1)*Math.min(1,0.12+f)))]);
      const y=-0.046*(1-w), r=(1-0.075*(1-w))*(0.52+0.48*Math.min(1,w*3.5)); see.position.y=y; see.scale.set(r,1,r); }}; }

/* die erste freie Stelle aus der Liste (Koordinaten des Möbels l, vorne ist +z), Blick zum Ziel */
export function davor(z, l, ziel, liste, luft){ const c=Math.cos(l.w), n=Math.sin(l.w); for(const [x,b] of liste){ const p=z.punkt(l.x+x*c+b*n, l.z-x*n+b*c, luft); if(p) return {...p, w:Math.atan2(ziel.x-p.x,ziel.z-p.z)}; } return null; }
/* Wo sie zum Füllen steht und wohin sie danach zur Seite geht, damit er an den Napf kommt. In Koordinaten der Näpfe: vorne ist +z */
/* sw: Blickrichtung der Kamera. Zur Seite geht sie lieber so, dass sie ihn beim Fressen nicht verdeckt */
export function napfPlaetze(z, l, art, sw=0){ const a=art==='fressen'?-NAPF:NAPF, s=Math.sign(a), c=Math.cos(l.w), n=Math.sin(l.w), welt=(x,b)=>({x:l.x+x*c+b*n, z:l.z-x*n+b*c}), napf=welt(a,0);
  const such=(liste,luft)=>davor(z,l,napf,liste,luft);
  const er=welt(a,0.62), verdeckt=([x,b])=>{ const o=welt(x,b), dx=er.x-o.x, dz=er.z-o.z; return -(dx*Math.sin(sw)+dz*Math.cos(sw))/Math.hypot(dx,dz)>0.7?1:0; }, seiten=[[a+s*0.72,0.78],[a+s*0.80,1.05],[a-s*0.90,0.80],[a-s*0.90,1.10],[a+s*0.7,1.4],[a-s*0.7,1.45]].map(q=>[verdeckt(q),q]).sort((p,q)=>p[0]-q[0]).map(q=>q[1]);
  return {napf, steh:such([[a,0.56],[a-s*0.2,0.58],[a+s*0.25,0.58],[a,0.70]],0.09), weg:such(seiten,0.13)}; }

/* ---------- Füllen: Arm heben, kippen, einschütten, Arm senken. Der Griff liegt im Ursprung, ausgeschüttet wird nach +z. ti: Inhalt, ist nach dem Schütten weg ---------- */
const DING={
  basis:(t,ti)=>{ t(zyl(0.012,0.014,0.09,10), HOLZ_H, {p:[0,0,0.005], r:[Math.PI/2,0,0]}); for(let i=0;i<16;i++) ti(kugel(0.014,7,5), BUNT.basis[i%2], {p:[Math.cos(i*2.4)*0.040*Math.sqrt(i/16),0.020+0.012*(1-i/16),0.095+Math.sin(i*2.4)*0.040*Math.sqrt(i/16)]}); t(dreh([[0,0],[0.040,0.002],[0.052,0.020],[0.056,0.062],[0.050,0.060],[0.046,0.020],[0,0.012]],24), SALBEI, {p:[0,-0.030,0.095], m:'glanz'}); },
  dose:(t,ti)=>{ t(zyl(0.044,0.044,0.100,26), 0xd3d6d4, {p:[0,0,0.052], m:'glanz'}); t(zyl(0.0452,0.0452,0.066,26), PFIRSICH, {p:[0,0,0.052]}); t(ring(0.043,0.0035,26,6), 0xe6e8e6, {p:[0,0.050,0.052], r:[Math.PI/2,0,0], m:'glanz'}); t(zyl(0.040,0.040,0.002,22), 0x8f8c88, {p:[0,0.0502,0.052]}); ti(zyl(0.040,0.040,0.004,22), 0x7a3a28, {p:[0,0.0512,0.052]}); t(kugel(0.014,10,8), CREME, {p:[0,-0.004,0.097], s:[1.2,1,0.25]}); for(const [x,y] of [[-0.017,0.011],[-0.006,0.018],[0.006,0.018],[0.017,0.011]]) t(kugel(0.006,8,6), CREME, {p:[x,y,0.096], s:[1,1.2,0.4]}); },
  festmahl:(t,ti)=>{ t(dreh([[0,0],[0.052,0.002],[0.072,0.024],[0.078,0.060],[0.084,0.062],[0.080,0.068],[0.070,0.062],[0.062,0.026],[0,0.014]],30), CREME, {p:[0,-0.036,0.086], m:'glanz'}); t(ring(0.0785,0.004,30,6), PFIRSICH, {p:[0,0.012,0.086], r:[Math.PI/2,0,0], m:'glanz'}); ti(zyl(0.066,0.060,0.02,24), 0xb06a44, {p:[0,0.008,0.086]}); for(let i=0;i<12;i++) ti(kugel(0.013,8,6), BUNT.festmahl[1+i%3], {p:[Math.cos(i*2.4)*0.050*Math.sqrt(i/12),0.021,0.086+Math.sin(i*2.4)*0.050*Math.sqrt(i/12)]}); },
  wasser:t=>{ t(dreh([[0,0],[0.046,0.002],[0.062,0.030],[0.062,0.075],[0.046,0.112],[0.050,0.136],[0.044,0.134],[0.040,0.112],[0.054,0.072],[0.054,0.032],[0,0.012]],30), WEISS, {p:[0,-0.066,0.086], m:'glanz'}); t(ring(0.0622,0.0045,30,6), BLAU, {p:[0,-0.012,0.086], r:[Math.PI/2,0,0], m:'glanz'}); t(ring(0.036,0.0085,18,8,Math.PI), WEISS, {p:[0,-0.006,0.026], r:[0,-Math.PI/2,Math.PI/2], m:'glanz'}); t(zyl(0.010,0.020,0.034,12), WEISS, {p:[0,0.062,0.136], r:[0.95,0,0], m:'glanz'}); },
};
const LIPPE={basis:[0,0.030,0.140], dose:[0,0.050,0.094], festmahl:[0,0.030,0.166], wasser:[0,0.072,0.150]}, KIPPT={basis:1.35, dose:1.75, festmahl:1.05, wasser:0.92};      // wo es herausfällt, wie weit gekippt wird
const AUF=0.45, KIPP=0.30, GIESS=1.05, AB=0.40, G9=9.8;

export function schenker(){
  const dinge={}, ich=new THREE.Group(), kippe=new THREE.Group(); ich.add(kippe); let an=null;
  const koerner=new THREE.InstancedMesh(kugel(1,7,5), new THREE.MeshStandardMaterial({roughness:0.8}), 26), M=new THREE.Matrix4(), F=new THREE.Color(); koerner.frustumCulled=false; koerner.castShadow=true; koerner.userData.backen=false;
  const strahl=new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({color:0xc4e8f4,roughness:0.10,transparent:true,opacity:0.88})); strahl.frustumCulled=false; strahl.userData.backen=false;
  const hole=n=>dinge[n]??=(()=>{ const g=new THREE.Group(), drin=new THREE.Group(), in_=z=>(geo,f,o={})=>teil(z,geo,f,{...o,m:o.m??'matt'}); g.add(drin); g.userData.drin=drin; DING[n](in_(g),in_(drin)); fertig(); g.traverse(m=>{ m.userData.backen=false; if(m.isMesh){ m.castShadow=true; m.receiveShadow=false; } }); return g; })();
  const HANDZIEL=new THREE.Vector3(), HAND=new THREE.Vector3(), LIP=new THREE.Vector3(), FALL=new THREE.Vector3(), O=new THREE.Vector3();
  function ab(gestoert=true){ if(!an) return; const a=an; ich.removeFromParent(); koerner.removeFromParent(); strahl.removeFromParent(); strahl.geometry.dispose(); an=null; if(a.drin) a.dann?.(gestoert); }      // geht sie mittendrin weg, ist trotzdem im Napf, was schon gefallen ist
  /* was: Futtersorte oder 'wasser' · ziel: Mitte des Napfs · voll(): jetzt landet es im Napf, false bricht ab · dann(gestoert): fertig */
  function los(was, haus, ziel, {hand='R', voll, dann}){ ab(); kippe.clear(); kippe.add(hole(was)); haus.add(ich); an={was, haus, ziel, hand, voll, dann, t:0}; }
  function schritt(dt, figur, wer){ if(!an) return null; const a=an, t=a.t+=dt, T=AUF+KIPP+GIESS+AB, hoch=glatt(t/AUF)*(1-glatt((t-T+AB)/AB)), k=glatt((t-AUF)/KIPP)*(1-glatt((t-AUF-KIPP-GIESS)/0.24)), u=(t-AUF-KIPP*0.75)/GIESS, s=Math.sin(wer.w), c=Math.cos(wer.w), q=a.hand==='R'?-1:1;
    HANDZIEL.set(wer.x+s*0.235+c*q*0.115, 0.575, wer.z+c*0.235-s*q*0.115); figur.K['hand'+a.hand].localToWorld(HAND.set(a.hand==='R'?-8:8,-40,16)); ich.position.copy(HAND); ich.rotation.y=Math.atan2(a.ziel.x-HAND.x,a.ziel.z-HAND.z); ich.visible=t>AUF*0.35&&t<T-AB*0.3; kippe.rotation.x=k*KIPPT[a.was]; dinge[a.was].userData.drin.visible=u<0.7;
    if(u>0&&!a.fall){ ich.updateMatrixWorld(true); kippe.localToWorld(LIP.set(...LIPPE[a.was])); const tief=0.21, d=Math.sqrt(2*Math.max(0.05,LIP.y-tief)/G9); a.fall={o:LIP.clone(), v:new THREE.Vector3((a.ziel.x-LIP.x)/d,0,(a.ziel.z-LIP.z)/d), d};
      if(a.was==='wasser'){ const P=[]; for(let i=0;i<=10;i++){ const x=i/10*d; P.push(new THREE.Vector3(LIP.x+a.fall.v.x*x, LIP.y-G9/2*x*x, LIP.z+a.fall.v.z*x)); } strahl.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),24,0.0085,10); a.haus.add(strahl); } else a.haus.add(koerner); }
    if(a.fall){ const f=a.fall; if(!a.drin&&u*GIESS>f.d){ if(a.voll?.()===false){ ab(); return null; } a.drin=true; }
      if(a.was==='wasser'){ const kopf=klemm(u*GIESS/f.d), fuss=klemm((u-0.92)*GIESS/f.d), n=24*60; strahl.visible=kopf>fuss; strahl.geometry.setDrawRange(Math.floor(24*fuss)*60, Math.floor(24*(kopf-fuss))*60); }
      else { const l=BUNT[a.was], N=koerner.count; for(let i=0;i<N;i++){ const x=u*GIESS-i/N*GIESS*0.86, y=x/f.d, da=x>0&&y<1, g=da?(a.was==='basis'?0.017:0.019)*(0.8+0.4*W(i)):0.0001; FALL.copy(f.o).addScaledVector(f.v,Math.max(0,x)); FALL.y-=G9/2*x*x; const br=0.030*Math.min(1,y+0.35); FALL.x+=(W(i+20)-0.5)*2*br; FALL.z+=(W(i+60)-0.5)*2*br; M.makeScale(g,g*0.8,g); M.setPosition(FALL); koerner.setMatrixAt(i,M); koerner.setColorAt(i,F.set(l[i%l.length])); } koerner.instanceMatrix.needsUpdate=true; koerner.instanceColor.needsUpdate=true; } }
    O.set(a.ziel.x,0.2,a.ziel.z); const S={beugt:hoch, schau:O, greif:{[a.hand]:{ziel:HANDZIEL, dir:[0,-0.25,1], palm:[a.hand==='R'?1:-1,0,0], w:hoch}}}; if(t>=T) ab(false); return S; }
  return {los, schritt, ab, get an(){ return an; }};
}
