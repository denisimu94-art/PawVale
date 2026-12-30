// Das Wohnzimmer. x: links/rechts, z: hinten/vorne, Meter. Links geht es ins Schlafzimmer, rechts in Küche und Bad.
// Oben die Hülle (Wände, Fenster, Türen), darunter die Möbel. Wie ein Stück aufgebaut ist, steht in moebel.js.
import * as THREE from 'three';
import {fertig,teil,rbox,zyl,kugel,ring,dreh,schlauch,bild,netz,weben,stoffMat,HELL} from './bau.js';
import {werk,dielen,fleck,teppich,sofa,kissen,muster,stehlampe,palme,haengepflanze,topfpflanze,buecher,korb,HOLZ,HOLZ_H,HOLZ_D,HOLZ_T,CREME,PFIRSICH,SALBEI,TON,GOLD} from './werk.js';
import {MATTE,ROEHRE,baueMatte,baueRoehre} from './spielbau.js';
import {SOFAS} from './sofas.js';
import {WALD} from './wald.js';
import {BOTANISCH} from './botanisch.js';
import {SKANDI} from './skandi.js';
import {RETRO} from './retro.js';
import {KUENSTLER} from './kuenstler.js';
import {STRAND} from './strand.js';
import {GAMER} from './gamer.js';
import {BOHO} from './boho.js';
import {anders} from './look.js';

const B=4.6, T=3.9;          // halbe Breite, halbe Tiefe

export function baueRaum(scene){
  const W = werk(scene, B, T);
  const {fenster} = W;
  W.boden(dielen(), [0.31,0.62], 0.55, 1.10);

  /* ---------- Fenster und Durchgänge ---------- */
  fenster('hinten', -2.63, 1.78, 1.6, 1.45, {vorhang:true, sprossen:[1,1]});
  fenster('hinten',  2.63, 1.78, 1.6, 1.45, {vorhang:true, sprossen:[1,1]});
  fenster('links',  -1.95, 1.82, 2.0, 1.40, {vorhang:true, sprossen:[1,1]});   // über dem Sofa
  fenster('vorne',   1.55, 1.78, 1.5, 1.45, {vorhang:true, sprossen:[1,1]});   // hinter dem Sessel
  fenster('vorne',  -2.30, 1.78, 1.5, 1.45, {vorhang:true, sprossen:[1,1]});
  const haustuer=W.setzeHaustuer('hinten', 0);
  const tS=W.tuer('links', 1.95, 'schlaf', {wand:'#f6e5d8', boden:'#c08d5c', sockel:'#c9b3a4'});
  const tK=W.tuer('rechts', -1.72, 'kueche', {wand:'#f7ecd9', boden:'#e9cda9', sockel:'#aebfa4', fliesen:1});
  const tB=W.tuer('rechts', 2.42, 'bad', {wand:'#f7f0e2', boden:'#efdcc3', sockel:'#b7cdbb', fliesen:1});
  W.schliessen();
  W.sonnenfleck('links', -1.95, 1.82, 2.0, 1.40, {staerke:0.55});
  W.sonnenfleck('vorne', -2.30, 1.78, 1.5, 1.45, {staerke:0.62});
  fertig();
  const spawns={
    kueche:{x:B-0.95, z:tK.z, w:-Math.PI/2, sw:0.18},
    bad:   {x:B-0.95, z:tB.z, w:-Math.PI/2, sw:0.10},
    schlaf:{x:-B+0.95, z:tS.z, w:Math.PI/2, sw:0.62}};
  // Plätze, die zum Zimmer gehören. Steht dort ein Möbel, sucht moebel.js die nächste freie Stelle.
  const fest=[{art:'fenster', x:2.63, z:-2.35, w:Math.PI*0.97, such:0.5}, {art:'sonne', x:2.45, z:1.95, w:0.5, such:0.7}];
  return {...W, fest, spawns, spawn:spawns.schlaf, start:{x:0.15,z:0.55,w:0.55}, haustuer, tueren:[{...tS,nach:'schlaf'},{...tK,nach:'kueche'},{...tB,nach:'bad'}]};
}

const kR=()=>muster('#e2936c','#f6d5b8','raute'), kP=()=>muster('#f5ead8','#dd8f69','plus'), kG=()=>muster('#93b18c','#eef0dc','plus'), Q=Math.PI/2;

const LOSE={da:[-0.58,0.73,0.16], innen:[-0.12,0.735,0.03,0.15], aussen:[-0.60,0.73,0.06,0]};      // das lose Sofakissen: sonst, wenn der Hund links von ihr liegt, wenn sie links sitzt
export const STUECKE = {
  /* ---------- Teppich mit Gänseblümchen-Rand und Wellen ---------- */
  teppich_wohnen:{name:'Blumenteppich', statt:'teppich', start:{x:-2.14,z:1.86,w:0}, teppich:{w:2.95,d:3.75,y:0.024}, plaetze:[{art:'teppich', vor:[0.96,-0.84], w:0.55}], bau(){
    const tex = bild(1536,1088,(c,w,h)=>{
      const creme='#f3e7d0', terra='#dd8d70', rosa='#ecae93', petrol='#8fb3a4', gelb='#eeb765';
      c.fillStyle=creme; c.fillRect(0,0,w,h);
      const blume=(x,y,r,a,m='#f7d58a',n=6)=>{ const d=Math.random; for(let i=0;i<n;i++){ const t=i/n*Math.PI*2; c.fillStyle=a; c.beginPath(); c.ellipse(x+Math.cos(t)*r*.60,y+Math.sin(t)*r*.60,r*.50,r*.34,t,0,7); c.fill(); } c.fillStyle=m; c.beginPath(); c.arc(x,y,r*.30,0,7); c.fill(); };
      const rahmen=(e,f,b)=>{ c.strokeStyle=f; c.lineWidth=b; c.strokeRect(e,e,w-2*e,h-2*e); };
      rahmen(30,terra,18); rahmen(94,rosa,76); rahmen(156,terra,14); rahmen(176,terra,5);
      const nx=16, ny=11; for(let i=0;i<=nx;i++){ const x=94+(w-188)*i/nx; blume(x,94,27,'#fbf1de','#f2c561',7); blume(x,h-94,27,'#fbf1de','#f2c561',7); } for(let j=1;j<ny;j++){ const y=94+(h-188)*j/ny; blume(94,y,27,'#fbf1de','#f2c561',7); blume(w-94,y,27,'#fbf1de','#f2c561',7); }
      const mx=w/2,my=h/2, welle=(r,b,f,n,a,ph=0)=>{ c.strokeStyle=f; c.lineWidth=b; c.lineJoin='round'; c.beginPath(); for(let i=0;i<=160;i++){ const t=i/160*Math.PI*2, z=r*(1+a*Math.cos(t*n+ph)); c[i?'lineTo':'moveTo'](mx+Math.cos(t)*z*1.42,my+Math.sin(t)*z); } c.closePath(); c.stroke(); };
      welle(318,36,rosa,8,.085); welle(228,26,petrol,8,.09,Math.PI); welle(150,24,rosa,8,.09);
      blume(mx,my,74,terra,'#f4cd7c'); for(let i=0;i<6;i++){ const t=i/6*Math.PI*2+0.5; blume(mx+Math.cos(t)*268,my+Math.sin(t)*188,34,terra,'#f4cd7c'); }
      for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const x=mx+sx*470,y=my+sy*268; blume(x,y,64,terra,'#f4cd7c'); for(const [dx,dy,f] of [[-72,-14,gelb],[66,-30,petrol],[-22,-74,petrol],[30,70,gelb],[-60,52,petrol]]) blume(x+dx*sx*-1,y+dy,28,f,'#fbeac4'); }
      weben(c,w,h,'flor',0.72); });
    tex.center.set(0.5,0.5); tex.rotation=Q; teppich(2.95,3.75,tex,0.024,0xe4b79c,false,'z'); }},
  fussmatte:{name:'Fußmatte', start:{x:0,z:-T+0.42,w:0}, teppich:{w:1.03,d:0.63,y:0.026}, bau(t,G){
    const tex=bild(512,320,(c,W,H)=>{ c.fillStyle='#b98f5f'; c.fillRect(0,0,W,H); c.strokeStyle='#7f9a74'; c.lineWidth=26; c.strokeRect(24,24,W-48,H-48); c.fillStyle='#6e4a2c'; const f=(x,y,a,b)=>{ c.beginPath(); c.ellipse(x,y,a,b,0,0,7); c.fill(); }; f(W/2,H/2+26,46,36); f(W/2-54,H/2-18,17,23); f(W/2-20,H/2-46,17,24); f(W/2+20,H/2-46,17,24); f(W/2+54,H/2-18,17,23); weben(c,W,H,'flor',0.62); });
    const g=new THREE.PlaneGeometry(1.0,0.60,8,5); g.rotateX(-Q); const m=netz(G,g,stoffMat(tex,{hoch:0.014,schimmer:0.1,hell:HELL.flor}),0,0.026,0); m.castShadow=false; m.userData.flach=true; teil(G, rbox(1.03,0.024,0.63,0.008), 0x8f6c45, {p:[0,0.011,0], m:'stoff'}); }},

  /* ---------- Sofa, Sessel, Tisch, Lampe ---------- */
  sofa:{name:'Sofa', statt:'sofa', start:{x:-4.02,z:1.95,w:Q}, koerper:[[0,0,2.62,1.0]], hoch:0.95,
    plaetze:[{art:'sofa', vor:[0.73,0.90], auf:[0.16,0.505,0.12], w:0.10-Q, seite:-1}],
    tipp:[{art:'sofa', box:[-1.31,0,-0.52,1.31,1.0,0.52], kuschel:{weit:0.51,breit:0.62,tief:0.25,dreh:0.66,hoch:0.505,vor:0.90}, sitze:[0,-0.69,0.69].map(x=>({steh:[x,0.85], pose:{x,z:0.33,w:0,haltung:'sitzt',sitz:0.51,knie:1}}))}], bau(t,G){
    sofa(2.62,3); fleck(0,0.1,3.2,1.6); const r=kR(); kissen(-0.96,0.76,0.06,0.28,-0.24,r); const K=new THREE.Group(); K.position.set(...LOSE.da); G.add(K); kissen(0,0,0,-0.12,-0.30,kP(),0.94,1,1,K); kissen(0.98,0.76,0.06,-0.28,-0.24,r);
    /* Das Kissen mit den Kreuzen liegt lose. l: wo auf dem Sofa Hunde neben ihr liegen, von links nach rechts. Würde er im Kissen stecken, rutscht es beiseite und danach zurück */
    let u=[0,0]; G.userData.kissen=(dt,l)=>{ const x=l[0], z=x===undefined?[0,0]:x<-0.35?[1,0]:x<0?[0,1]:[0,0]; u=u.map((v,i)=>v+(z[i]-v)*Math.min(1,dt*7)); const m=i=>LOSE.da[i]+(LOSE.innen[i]-LOSE.da[i])*u[0]+(LOSE.aussen[i]-LOSE.da[i])*u[1]; K.position.set(m(0),m(1),m(2)); K.rotation.y=LOSE.innen[3]*u[0]+LOSE.aussen[3]*u[1]; }; }},
  sessel:{name:'Sessel', statt:'sessel', start:{x:-1.56,z:3.10,w:Math.PI+0.42}, koerper:[[0,0,1.18,0.98]], hoch:0.95, tipp:[{art:'sessel', box:[-0.59,0,-0.5,0.59,0.95,0.5], sitze:[[0,0.85],[-0.45,0.80],[0.45,0.80]].map(steh=>({steh, pose:{x:0,z:0.33,w:0,haltung:'sitzt',sitz:0.51,knie:1}}))}],
    bau(){ sofa(1.18,1); fleck(0,0,1.7,1.6); kissen(0.039,0.76,-0.037,0,-0.24,kG()); }},
  couchtisch:{name:'Couchtisch', statt:'tisch', start:{x:-2.34,z:1.72,w:Q}, koerper:[[0,0,1.35,0.66]], hoch:0.45, ablage:[[0,0,1.30,0.60,0.443]], bau(t){
    t(rbox(1.35,0.055,0.66,0.018), HOLZ_H, {p:[0,0.415,0]}); t(rbox(1.18,0.035,0.52,0.012), HOLZ_H, {p:[0,0.15,0]}); t(rbox(1.18,0.07,0.50,0.01), HOLZ, {p:[0,0.355,0]});
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.07,0.40,0.07,0.014), HOLZ_H, {p:[a*0.58,0.20,b*0.25]});
    t(rbox(0.30,0.04,0.22,0.005), 0xd98a6c, {p:[-0.28,0.19,0], r:[0,0.12,0]}); t(rbox(0.28,0.035,0.21,0.005), CREME, {p:[-0.27,0.228,0], r:[0,-0.06,0]});
    fleck(0,0,1.8,1.05); }},
  kaktee:{name:'Kaktus', klein:true, start:{auf:'couchtisch',x:-0.36,y:0.443,z:0,w:-Q}, koerper:[[0,0,0.10]], hoch:0.3, bau(t,G){ topfpflanze(G,0,0,0,0.62,'kaktee',CREME); }},
  /* ---------- Radio (Ton und Noten in radio.js) ---------- */
  radio:{name:'Radio', klein:true, start:{auf:'couchtisch',x:0.06,y:0.443,z:0,w:1.05-Q}, koerper:[[0,0,0.50,0.22]], hoch:0.5, tipp:[{art:'radio', box:[-0.30,-0.03,-0.22,0.30,0.46,0.22]}], bau(t){ const vorn=[Q,0,0];
    for(const a of [-1,1]) t(zyl(0.024,0.017,0.032,12), HOLZ_D, {p:[a*0.17,0.014,0]});
    t(rbox(0.48,0.29,0.18,0.08,5), HOLZ_H, {p:[0,0.172,0]}); t(rbox(0.425,0.235,0.018,0.008,3), CREME, {p:[0,0.172,0.087]});
    // Lautsprecher: Stoff im Goldring, davor drei Holzleisten
    t(zyl(0.089,0.089,0.012,36), SALBEI, {p:[-0.10,0.172,0.097], r:vorn, m:'stoff'}); t(ring(0.091,0.008,40,8), GOLD, {p:[-0.10,0.172,0.102], m:'glanz'});
    for(const [y,b] of [[-0.042,0.138],[0,0.170],[0.042,0.138]]) t(rbox(b,0.011,0.008,0.003), HOLZ_H, {p:[-0.10,0.172+y,0.107]});
    // Senderskala mit rotem Zeiger, darunter zwei Knöpfe
    t(rbox(0.168,0.082,0.008,0.004), GOLD, {p:[0.102,0.218,0.097], m:'glanz'}); t(rbox(0.152,0.066,0.008,0.003), 0xfff5dc, {p:[0.102,0.218,0.100]});
    for(let i=0;i<7;i++) t(rbox(0.004,i%3?0.012:0.020,0.003,0.001), HOLZ_D, {p:[0.045+i*0.019,0.232,0.105]}); t(rbox(0.006,0.048,0.004,0.002), 0xd4553f, {p:[0.122,0.212,0.107]});
    for(const a of [0.062,0.142]){ t(zyl(0.028,0.030,0.022,22), GOLD, {p:[a,0.110,0.104], r:vorn, m:'glanz'}); t(zyl(0.017,0.017,0.010,18), CREME, {p:[a,0.110,0.118], r:vorn}); }
    // Tragegriff und Antenne
    t(ring(0.115,0.014,32,10,Math.PI), PFIRSICH, {p:[0,0.312,0], s:[1,0.55,1], m:'stoff'}); for(const a of [-1,1]) t(kugel(0.020,12,10), GOLD, {p:[a*0.115,0.314,0], m:'glanz'});
    t(zyl(0.005,0.005,0.24,8), GOLD, {p:[0.215,0.405,-0.05], r:[0,0,-0.55], m:'glanz'}); t(kugel(0.014,10,8), GOLD, {p:[0.278,0.508,-0.05], m:'glanz'}); }},
  stehlampe:{name:'Stehlampe', statt:'lampe', start:{x:-4.10,z:3.52,w:0}, koerper:[[0,0,0.22]], hoch:1.65, bau(){ stehlampe(1.62); }},
  palme:{name:'Palme', start:{x:-4.02,z:-3.36,w:0}, koerper:[[0,0,0.36]], hoch:1.1, bau(){ palme(1.02); }},
  haengepflanze:{name:'Hängepflanze', start:{wand:'links',u:0.36,y:2.05}, wandmass:[-0.25,-0.75,0.25,0.56], bau(){ haengepflanze(); }},

  /* ---------- niedriges Bücherregal, von beiden Seiten offen ---------- */
  buecherregal:{name:'Bücherregal', start:{x:0.45,z:T-0.21,w:0}, koerper:[[0,0,1.36,0.42]], hoch:0.76, ablage:[[0.19,0,0.90,0.36,0.745]], bau(t){ const b=1.30, h=0.72;
    for(const a of [-1,0,1]) t(rbox(0.045,h-0.04,0.36,0.01), HOLZ, {p:[a*(b/2-0.022),h/2+0.015,0]});
    for(const a of [-1,1]) for(const c of [-1,1]) t(rbox(0.07,0.05,0.07,0.014), HOLZ_D, {p:[a*(b/2-0.05),0.025,c*0.13]});
    for(const y of [0.07,0.39]) t(rbox(b-0.04,0.035,0.34,0.01), HOLZ_H, {p:[0,y,0]}); t(rbox(b+0.06,0.05,0.40,0.014), HOLZ, {p:[0,h,0]});
    buecher(t,-0.57,-0.13,0.41,0); buecher(t,0.08,0.38,0.41,0); buecher(t,0.10,0.56,0.09,0); korb(t,-0.31,0.09,0,0.44,0.22,0.28);
    // oben drauf: ein paar Bücher (Katalog und Blümchen sind eigene Stücke)
    buecher(t,-0.56,-0.30,h+0.025,0,0.18);
    fleck(0,-0.05,1.7,0.9); }},
  // der Katalog fürs Einkaufen (laden.js), Pfote vorn und hinten
  katalog:{name:'Katalog', klein:true, start:{auf:'buecherregal',x:-0.04,y:0.745,z:0,w:0.12}, koerper:[[0,0,0.27,0.09]], hoch:0.34, tipp:[{art:'katalog', box:[-0.20,-0.02,-0.12,0.20,0.40,0.12]}], bau(k){
    k(rbox(0.26,0.33,0.020,0.008), 0x6fa8a0, {p:[0,0.167,-0.024]}); k(rbox(0.26,0.33,0.020,0.008), 0x6fa8a0, {p:[0,0.167,0.024]}); k(rbox(0.245,0.315,0.034,0.004), 0xfaf3e2, {p:[0.006,0.167,0]}); k(rbox(0.022,0.33,0.068,0.008), 0x5c938c, {p:[-0.124,0.167,0]});
      for(const s of [-1,1]){ const f=(px,py,r,sy=1)=>k(zyl(r,r,0.006,18), 0xfdf0d8, {p:[px,py,s*0.036], r:[Math.PI/2,0,0], s:[1,1,sy]}); f(0.008,0.140,0.046,0.85); for(const [dx,dy] of [[-0.058,0.052],[-0.022,0.084],[0.022,0.084],[0.058,0.052]]) f(0.008+dx,0.140+dy,0.019,1.2); k(rbox(0.15,0.024,0.005,0.002), 0xd98a6c, {p:[0.008,0.050,s*0.036]}); } }},
  bluemchen:{name:'Blümchen', klein:true, start:{auf:'buecherregal',x:0.38,y:0.745,z:0,w:0}, koerper:[[0,0,0.14]], hoch:0.5, bau(t,G){ topfpflanze(G,0,0,0,0.80,'blume',TON); }},

  /* ---------- Hundekörbchen (Karostoff) ---------- */
  koerbchen:{name:'Hundekörbchen', statt:'koerbchen', start:{x:-3.62,z:-0.36,w:0}, koerper:[[0,0,0.76]], hoch:0.36,
    plaetze:[{art:'koerbchen', vor:[1.10,0.22], auf:[0.03,0.148,-0.10], w:1.30, seite:1}], tipp:[{art:'koerbchen', box:[-0.85,0,-0.85,0.85,0.36,0.85]}], bau(t,G){
    const karo=bild(512,512,(c,w)=>{ c.fillStyle='#f8ead6'; c.fillRect(0,0,w,w); c.fillStyle='rgba(222,132,88,.52)'; for(let i=0;i<w;i+=64){ c.fillRect(i,0,32,w); c.fillRect(0,i,w,32); } weben(c,w,w,'leinen',0.72); },{wdh:[6.5,2]});
    const g=dreh([[0.57,0.02],[0.76,0.03],[0.86,0.12],[0.865,0.23],[0.80,0.33],[0.70,0.35],[0.61,0.30],[0.565,0.18],[0.56,0.08]],64), p=g.attributes.position;
    for(let i=0;i<p.count;i++){ const px=p.getX(i),pz=p.getZ(i),r=Math.hypot(px,pz)||1, a=Math.atan2(pz,px), vorn=Math.max(0,Math.cos(a-0.25)); let y=p.getY(i); if(y>0.10) y=0.10+(y-0.10)*(1-0.62*Math.pow(vorn,5)); const beule=1+0.012*Math.sin(a*11); p.setXYZ(i,px*beule,y+0.006*Math.sin(a*11),pz*beule); }
    g.computeVertexNormals(); netz(G,g,stoffMat(karo));
    t(zyl(0.62,0.64,0.10,44), 0xf2d9bf, {p:[0,0.055,0], m:'stoff'}); t(kugel(0.56,36,14), 0xf6e3cc, {p:[0,0.095,0], s:[1,0.10,1], m:'stoff'});
    fleck(0,0,2.2,2.2); }},

  /* ---------- aus dem Katalog: Aussehen in spielbau.js ---------- */
  ...SOFAS, ...WALD, ...BOTANISCH, ...SKANDI, ...RETRO, ...KUENSTLER, ...STRAND, ...GAMER, ...BOHO,
  schnueffelmatte:{name:'Schnüffelmatte', ware:true, start:{lager:true}, teppich:{w:2*MATTE.r,d:2*MATTE.r,y:MATTE.hoch,rundF:true}, tipp:[{art:'matte', box:[-MATTE.r,0,-MATTE.r,MATTE.r,0.12,MATTE.r]}], bau:baueMatte},
  roehre:{name:'Stoffröhre', ware:true, start:{lager:true}, koerper:[[0,0,ROEHRE.lang+0.03,2*ROEHRE.r+0.02]], hoch:0.71, tipp:[{art:'roehre', box:[-ROEHRE.lang/2,0,-ROEHRE.r,ROEHRE.lang/2,0.71,ROEHRE.r]}], bau(t,G){ baueRoehre(t,G); fleck(0,0,2.0,1.15); }},

  /* ---------- Spielzeugkiste: Deckel und Inhalt liegen in spielzeug.js, hier nur der Kasten ---------- */
  kiste:{name:'Spielzeugkiste', start:{x:4.16,z:0.36,w:-Q}, koerper:[[0,0,1.14,0.62]], hoch:0.55, bau(t,G){ if(anders('kiste',t,G)) return;
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.09,0.07,0.09,0.02), HOLZ_D, {p:[a*0.47,0.035,b*0.22]});
    t(rbox(1.08,0.035,0.56,0.01), HOLZ_D, {p:[0,0.085,0]}); for(const b of [-1,1]) for(let i=0;i<3;i++) t(rbox(1.08,0.125,0.035,0.010), i%2?HOLZ_H:HOLZ_T, {p:[0,0.145+i*0.13,b*0.262]});
    for(const a of [-1,1]) for(let i=0;i<3;i++) t(rbox(0.035,0.125,0.53,0.010), i%2?HOLZ_T:HOLZ_H, {p:[a*0.522,0.145+i*0.13,0]});
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.055,0.42,0.055,0.012), HOLZ, {p:[a*0.515,0.275,b*0.255]});
    t(rbox(0.36,0.20,0.012,0.004), CREME, {p:[0,0.275,0.284]}); t(kugel(0.036,14,10), PFIRSICH, {p:[0,0.258,0.292], s:[1.15,0.95,0.3]}); for(const [dx,dy] of [[-0.048,0.03],[-0.018,0.054],[0.018,0.054],[0.048,0.03]]) t(kugel(0.016,10,8), PFIRSICH, {p:[dx,0.258+dy,0.292], s:[1,1.15,0.4]});
    for(const a of [-1,1]) t(ring(0.045,0.010,16,6,Math.PI), GOLD, {p:[a*0.545,0.33,0], r:[Math.PI,Math.PI/2,0], m:'glanz'});
    fleck(0,0,1.6,1.1); }},

  /* ---------- Leine am Haken ---------- */
  leine:{name:'Leine am Haken', start:{wand:'hinten',u:-1.0,y:1.72}, wandmass:[-0.17,-0.70,0.16,0.08], bau(q){
    q(rbox(0.30,0.13,0.035,0.014), HOLZ_H, {p:[0,0,0.018]}); for(const a of [-0.07,0.07]) { q(zyl(0.012,0.015,0.07,10), HOLZ, {p:[a,-0.005,0.06], r:[Math.PI/2,0,0]}); q(kugel(0.018,10,8), HOLZ, {p:[a,-0.002,0.096]}); }
    q(schlauch([[-0.07,0.02,0.085],[-0.13,-0.16,0.075],[-0.12,-0.42,0.07],[-0.06,-0.48,0.07],[-0.015,-0.38,0.075],[-0.06,0.015,0.10]],0.011,40,6), 0xc8674a); q(schlauch([[-0.07,0.015,0.092],[-0.05,-0.32,0.085],[-0.06,-0.62,0.07]],0.011,30,6), 0xc8674a); q(rbox(0.03,0.05,0.02,0.006), 0xb9c2c8, {p:[-0.06,-0.65,0.07], m:'glanz'}); }},
};
