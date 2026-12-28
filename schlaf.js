// Das Schlafzimmer, mit Kleiderschrank und dem niedrigen Pokalregal unterm linken Fenster (noch leer: Pokale muss man sich erst verdienen)
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,ring,dreh,schlauch,stelle,bild,wuerfel,netz,weben,stoffMat} from './bau.js';
import {werk,dielen,HOLZ,HOLZ_H,HOLZ_D,HOLZ_T,CREME,PFIRSICH,ROSE,SALBEI,BLAU,GOLD,WEISS} from './werk.js';

const B=3.2, T=2.9;

export function baueSchlaf(scene){
  const W = werk(scene, B, T, 0xf8e8dc, {sockel:0xcdb9a9});
  const {zimmer, block, rund, fleck, an, fenster, topfpflanze, plaetze} = W;
  W.boden(dielen([198,144,96]), [0.31,0.62], 0.55, 1.10);
  fenster('links', -0.75, 1.78, 1.6, 1.4, {vorhang:true});
  fenster('hinten', -0.75, 2.02, 1.35, 0.95, {vorhang:true, bank:true});
  fenster('vorne', 0, 1.78, 1.6, 1.4, {vorhang:true});
  const tW=W.tuer('rechts', 1.35, 'wohnen', {wand:'#f3e8d6', boden:'#b98455', sockel:'#9db592'});
  W.schliessen(); W.sonnenfleck('links', -0.75, 1.78, 1.6, 1.4, {staerke:0.60});

  /* ---------- runder, weicher Teppich ---------- */
  { const tex=bild(1024,1024,(c,w)=>{ const m=w/2, k=(r,f)=>{ c.fillStyle=f; c.beginPath(); c.arc(m,m,r,0,7); c.fill(); }, bl=(x,y,r,f,g='#f7d58a',n=6)=>{ for(let i=0;i<n;i++){ const t=i/n*6.283; c.fillStyle=f; c.beginPath(); c.ellipse(x+Math.cos(t)*r*.6,y+Math.sin(t)*r*.6,r*.5,r*.34,t,0,7); c.fill(); } c.fillStyle=g; c.beginPath(); c.arc(x,y,r*.3,0,7); c.fill(); }; c.fillStyle='#d9a48c'; c.fillRect(0,0,w,w); k(512,'#dfa88f'); k(470,'#f6ead6'); k(330,'#a9bf9f'); k(300,'#f6ead6'); for(let i=0;i<16;i++){ const a=i/16*6.283; bl(m+Math.cos(a)*400,m+Math.sin(a)*400,40,i%2?'#e39b72':'#d98a6c'); } bl(m,m,150,'#dd8d70','#f4cd7c',8); for(let i=0;i<8;i++){ const a=i/8*6.283+.39; bl(m+Math.cos(a)*222,m+Math.sin(a)*222,30,'#8fb3a4','#fbeac4'); } weben(c,w,w,'flor',0.72); });
    W.teppich(0.55,0.72,2.5,2.5,tex,0.022,0xd59a80,true); }

  /* ---------- Bett ---------- */
  { const x=-0.75, z=-T+1.13, t=stelle(zimmer,x,0,z), b=1.62, l=2.08;
    for(const a of [-1,1]) for(const c of [-1,1]) t(zyl(0.05,0.035,0.16,12), HOLZ_D, {p:[a*(b/2-0.09),0.08,c*(l/2-0.1)]}); t(rbox(b,0.17,l,0.03), HOLZ_H, {p:[0,0.245,0]});
    t(rbox(b+0.08,0.78,0.06,0.02), HOLZ, {p:[0,0.62,-l/2]}); for(let i=0;i<7;i++) t(rbox(0.19,0.52,0.02,0.006), HOLZ_H, {p:[(i-3)*0.222,0.66,-l/2+0.036]}); t(rbox(b+0.16,0.08,0.11,0.028), HOLZ, {p:[0,1.03,-l/2]}); for(const a of [-1,1]) t(kugel(0.05,16,12), HOLZ, {p:[a*(b/2+0.03),1.10,-l/2]});
    t(rbox(b+0.06,0.30,0.06,0.02), HOLZ, {p:[0,0.35,l/2]}); t(rbox(b-0.08,0.20,l-0.08,0.07,3), WEISS, {p:[0,0.42,0], m:'stoff'});
    const g=rbox(b+0.05,0.19,1.40,0.085,5).clone(), p=g.attributes.position; for(let i=0;i<p.count;i++){ const X=p.getX(i),Z=p.getZ(i); p.setY(i,p.getY(i)+Math.sin(X*7+Z*3)*0.007+Math.sin(Z*9-X*2)*0.006); } g.computeVertexNormals(); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)*1.3+0.5,p.getZ(i)*1.3+0.5+p.getY(i)); const tex=W.muster('#eab193','#fbe9d3','blume'); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; netz(zimmer,g,stoffMat(tex),x,0.505,z+0.31);
    t(rbox(b+0.055,0.055,0.24,0.022,3), CREME, {p:[0,0.590,-0.35], m:'stoff'}); t(rbox(b+0.075,0.045,0.42,0.018,3), SALBEI, {p:[0,0.598,0.72], m:'stoff'});
    const kP=W.muster('#f8efe0','#e0b9a2','plus'), kR=W.muster('#d98a6c','#f6dcc4','raute'); for(const a of [-1,1]){ W.kissen(x+a*0.37,0.66,z-0.72,0,-0.95,kP,1.15,1.15,0.85); } W.kissen(x,0.76,z-0.56,0.08,-0.62,kR,0.82);
    block(x,z,b+0.08,l+0.08); fleck(x,z,2.3,2.7); plaetze.push({art:'bett', vor:{x:x+0.45,z:z+l/2+0.52}, auf:{x:x+0.18,y:0.615,z:z+0.42}, w:0.9, seite:1, drauf:true}); }

  /* ---------- Nachttisch mit Lampe ---------- */
  { const x=0.52,z=-T+0.28,t=stelle(zimmer,x,0,z); for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.02,0.014,0.16,10), HOLZ_D, {p:[a*0.17,0.08,b*0.14]}); t(rbox(0.46,0.38,0.40,0.014), HOLZ_H, {p:[0,0.33,0]}); t(rbox(0.50,0.035,0.44,0.012), HOLZ, {p:[0,0.535,0]}); W.front(t,0,0.40,0.205,0.40,0.16); W.griff(t,0,0.40,0.238); t(rbox(0.21,0.03,0.15,0.005), BLAU, {p:[0.09,0.568,0.09], r:[0,0.25,0]});
    t(dreh([[0,0],[0.055,0],[0.075,0.04],[0.068,0.10],[0.025,0.135],[0.012,0.15],[0.012,0.21],[0,0.21]],24), PFIRSICH, {p:[-0.07,0.553,-0.05], m:'glanz'}); W.schirm(x-0.07,0.90,z-0.05,0.085,0.145,0.17,0.65); block(x,z,0.50,0.46); fleck(x,z,0.85,0.8); }

  /* ---------- zweiter Nachttisch auf der anderen Seite: Wecker, Bild, Tasse ---------- */
  { const x=-2.02,z=-T+0.28,t=stelle(zimmer,x,0,z); for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.02,0.014,0.16,10), HOLZ_D, {p:[a*0.17,0.08,b*0.14]}); t(rbox(0.46,0.38,0.40,0.014), HOLZ_H, {p:[0,0.33,0]}); t(rbox(0.50,0.035,0.44,0.012), HOLZ, {p:[0,0.535,0]}); W.front(t,0,0.40,0.205,0.40,0.16); W.griff(t,0,0.40,0.238);
    // Wecker mit zwei Glocken
    t(zyl(0.072,0.072,0.05,28), SALBEI, {p:[-0.10,0.644,0.02], r:[Math.PI/2,0,0], m:'glanz'}); t(zyl(0.056,0.056,0.008,28), WEISS, {p:[-0.10,0.644,0.047], r:[Math.PI/2,0,0]}); t(rbox(0.007,0.038,0.004,0.002), HOLZ_D, {p:[-0.10,0.660,0.053]}); t(rbox(0.030,0.007,0.004,0.002), HOLZ_D, {p:[-0.088,0.644,0.053]});
    for(const a of [-1,1]){ t(kugel(0.027,14,10), GOLD, {p:[-0.10+a*0.046,0.714,0.02], s:[1,0.75,1], m:'glanz'}); t(zyl(0.010,0.007,0.03,8), HOLZ_D, {p:[-0.10+a*0.040,0.570,0.02], r:[0,0,a*0.4]}); }
    // Bilderrahmen mit Pfote
    t(rbox(0.15,0.18,0.022,0.008), PFIRSICH, {p:[0.11,0.645,-0.07], r:[-0.12,-0.2,0]}); t(rbox(0.115,0.145,0.006,0.002), CREME, {p:[0.107,0.646,-0.056], r:[-0.12,-0.2,0]});
    t(kugel(0.022,12,9), 0xb98a55, {p:[0.105,0.630,-0.050], s:[1.1,0.9,0.3]}); for(const [u,v] of [[-0.028,0.028],[-0.010,0.042],[0.011,0.042],[0.029,0.028]]) t(kugel(0.009,9,7), 0xb98a55, {p:[0.105+u,0.630+v,-0.052+u*0.2], s:[1,1.2,0.3]});
    // Tasse
    t(zyl(0.040,0.034,0.075,20), BLAU, {p:[0.08,0.590,0.10], m:'glanz'}); t(ring(0.022,0.007,14,6,Math.PI), BLAU, {p:[0.120,0.590,0.10], r:[0,0,-Math.PI/2], m:'glanz'}); t(zyl(0.032,0.032,0.004,18), 0x9a6a48, {p:[0.08,0.627,0.10]});
    block(x,z,0.50,0.46); fleck(x,z,0.85,0.8); }

  /* ---------- niedriges Pokalregal unter dem linken Fenster (noch leer) ---------- */
  { const x=-B+0.21, z=0.75, b=1.50, h=0.72, t=stelle(zimmer,x,0,z,Math.PI/2);
    for(const a of [-1,0,1]) t(rbox(0.045,h-0.04,0.36,0.01), HOLZ, {p:[a*(b/2-0.022),h/2+0.015,0]});
    for(const a of [-1,1]) for(const c of [-1,1]) t(rbox(0.07,0.05,0.07,0.014), HOLZ_D, {p:[a*(b/2-0.05),0.025,c*0.13]});
    for(const y of [0.07,0.39]) t(rbox(b-0.04,0.035,0.34,0.01), HOLZ_H, {p:[0,y,0]}); t(rbox(b+0.06,0.05,0.40,0.014), HOLZ, {p:[0,h,0]});
    t(rbox(b-0.06,h-0.08,0.02,0.006), 0xdde8d2, {p:[0,h/2+0.01,-0.165]});
    const platz=(u,y,r)=>{ t(zyl(r,r+0.003,0.008,30), CREME, {p:[u,y,0.02], m:'stoff'}); t(ring(r-0.001,0.006,30,5), 0xe7b49c, {p:[u,y+0.003,0.02], r:[Math.PI/2,0,0]}); };      // Plätze für die Pokale
    for(const u of [-0.48,0,0.48]) platz(u,h+0.029,0.105); for(const y of [0.092,0.412]) for(const u of [-0.53,-0.22,0.22,0.53]) platz(u,y,0.085);
    for(let i=0;i<5;i++){ const a=i*Math.PI*2/5; t(zyl(0.001,0.022,0.056,8), 0xf2c14e, {p:[-Math.sin(a)*0.032,0.56+Math.cos(a)*0.032,0.19], r:[0,0,a], s:[1,1,0.4], m:'glanz'}); } t(kugel(0.027,12,9), 0xf2c14e, {p:[0,0.56,0.19], s:[1,1,0.4], m:'glanz'});
    block(x,z,0.42,b+0.06); fleck(x+0.05,z,0.9,1.8); }

  /* ---------- Kleiderschrank (für die Klamotten, die man sich verdient) ---------- */
  { const x=2.15,z=-T+0.32,t=stelle(zimmer,x,0,z); for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.055,12,9), HOLZ_D, {p:[a*0.60,0.05,b*0.21]}); t(rbox(1.40,2.02,0.58,0.018), HOLZ_H, {p:[0,1.12,0]}); t(rbox(1.52,0.085,0.66,0.022), HOLZ, {p:[0,2.16,0]}); t(rbox(1.45,0.075,0.62,0.016), HOLZ, {p:[0,0.125,0]}); for(const a of [-1,1]){ W.front(t,a*0.345,1.27,0.292,0.65,1.62); W.griff(t,a*0.05,1.22,0.328); } W.front(t,0,0.30,0.292,1.34,0.25); W.griff(t,-0.33,0.30,0.328); W.griff(t,0.33,0.30,0.328); block(x,z,1.44,0.62); fleck(x,z+0.05,1.9,1.05); }

  /* ---------- Lichterkette ---------- */
  { const q=an('hinten'), y=2.86, orte=[], L=B-0.08, n=6, s=2*L/n; for(let i=0;i<n;i++){ const u0=-L+i*s; q(schlauch([[u0,y,0.05],[u0+s/2,y-0.12,0.06],[u0+s,y,0.05]],0.0045,12,4), HOLZ_D); for(const k of [0.2,0.5,0.8]) orte.push([u0+k*s, y-0.12*(1-Math.pow(2*k-1,2))-0.026, -T+0.06]); }
    const lampen=new THREE.InstancedMesh(kugel(0.022,10,8), new THREE.MeshBasicMaterial({color:0xffe3a6}), orte.length), m=new THREE.Matrix4(); orte.forEach((p,i)=>lampen.setMatrixAt(i,m.makeTranslation(...p))); W.wand.hinten.add(lampen); }

  /* ---------- zweites Hundebett: ein kleines Holzbett wie ihres, in der Ecke ---------- */
  { const x=-2.50, z=2.30, t=stelle(zimmer,x,0,z,Math.PI/2);      // lokal: x quer, z vom Kopfteil (an der linken Wand) zum Fußende
    for(const a of [-1,1]){ t(rbox(0.11,0.50,0.11,0.03), HOLZ, {p:[a*0.52,0.25,-0.62]}); t(kugel(0.062,16,12), HOLZ, {p:[a*0.52,0.535,-0.62]});
      t(rbox(0.11,0.23,0.11,0.03), HOLZ, {p:[a*0.52,0.115,0.62]}); t(kugel(0.062,16,12), HOLZ, {p:[a*0.52,0.265,0.62]}); t(rbox(0.055,0.12,1.16,0.02), HOLZ, {p:[a*0.52,0.11,0]}); }
    t(rbox(0.96,0.36,0.055,0.02), HOLZ_H, {p:[0,0.25,-0.63]}); t(rbox(0.98,0.065,0.085,0.028), HOLZ, {p:[0,0.45,-0.625]}); t(rbox(0.96,0.11,0.055,0.02), HOLZ_H, {p:[0,0.11,0.63]}); t(rbox(1.00,0.05,1.22,0.012), HOLZ_D, {p:[0,0.040,0]});
    // Pfote auf dem Kopfteil
    t(kugel(0.058,18,12), CREME, {p:[0,0.285,-0.600], s:[1.15,0.9,0.2]}); for(const [u,v] of [[-0.075,0.058],[-0.028,0.092],[0.028,0.092],[0.075,0.058]]) t(kugel(0.024,12,9), CREME, {p:[u,0.285+v,-0.600], s:[1,1.2,0.4]});
    // Matratze, Kissen, umgeschlagene Decke
    t(rbox(0.98,0.095,1.20,0.04,3), 0xb4c8a8, {p:[0,0.102,0], m:'stoff'}); t(rbox(0.58,0.085,0.27,0.042,4), CREME, {p:[0,0.168,-0.43], r:[0.12,0,0], m:'stoff'});
    t(rbox(1.00,0.04,0.36,0.018,3), PFIRSICH, {p:[0,0.145,0.41], m:'stoff'}); t(rbox(1.005,0.028,0.07,0.012,3), CREME, {p:[0,0.160,0.25], m:'stoff'});
    block(x,z+0.01,1.42,1.18); fleck(x,z,1.9,1.6);
    plaetze.push({art:'koerbchen', wo:'in seinem Bett', vor:{x:x+1.15,z:z-0.10}, auf:{x:x+0.02,y:0.15,z}, w:1.25, seite:1, drauf:true}); }

  fertig();
  const tipp=[{art:'bett', box:[-1.62,0,-2.9,0.08,0.85,-0.7], steh:{x:-1.87,z:-1.46}, kante:{x:-1.50,z:-1.46,w:-Math.PI/2}, pose:{x:-1.15,z:-1.52,w:0,haltung:'liegt',sitz:0.60,knie:0}}, {art:'koerbchen', box:[-3.2,0,1.72,-1.8,0.5,2.9]}];
  plaetze.push({art:'teppich', vor:{x:0.55,z:0.75}, w:0.6}, {art:'sonne', vor:{x:-1.35,z:0.15}, w:1.2});
  return {...W, tipp, spawn:{x:B-0.95, z:tW.z, w:-Math.PI/2, sw:-0.05, sh:0.55, sd:6.2}, tueren:[{...tW,nach:'wohnen'}]};
}
