// Das Schlafzimmer, mit dem Pokalregal (noch leer: Pokale muss man sich erst verdienen)
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,ring,dreh,schlauch,stelle,bild,wuerfel} from './bau.js';
import {werk,HOLZ,HOLZ_H,HOLZ_D,CREME,PFIRSICH,ROSE,SALBEI,BLAU,GOLD} from './werk.js';

const B=3.6, T=3.0;
const WEISS=0xfbf8f3;

export function baueSchlaf(scene){
  const W = werk(scene, B, T, 0xfbeadd);
  const {zimmer, block, rund, fleck, an, fenster, topfpflanze, farn} = W;
  const wand = W.wand;

  /* ---------- Dielenboden und weicher Teppich ---------- */
  const dielen=bild(512,512,(c,w,h)=>{ const br=64;
    for(let i=0;i<8;i++){ let y=-wuerfel()*250;
      while(y<h){ const l=180+wuerfel()*190, hell=Math.floor(wuerfel()*20)-10;
        c.fillStyle=`rgb(${201+hell},${145+hell},${96+hell*0.8})`; c.fillRect(i*br,y,br,l);
        c.fillStyle='rgba(90,52,26,.45)'; c.fillRect(i*br,y,br,2); y+=l; }
      c.fillStyle='rgba(90,52,26,.4)'; c.fillRect(i*br,0,2,h); } },{wdh:[1.8,1.5]});
  const boden=new THREE.Mesh(new THREE.PlaneGeometry(B*2,T*2), new THREE.MeshStandardMaterial({map:dielen, roughness:0.64}));
  boden.rotation.x=-Math.PI/2; boden.receiveShadow=true; zimmer.add(boden);
  teil(zimmer, rbox(B*2+0.5,0.3,T*2+0.5,0.06), HOLZ_D, {p:[0,-0.17,0]});
  { const t=stelle(zimmer,-0.4,0,0.5);
    for(const [r,h,f] of [[1.4,0.016,SALBEI],[1.22,0.02,CREME],[0.95,0.023,0xbfd1b6],[0.75,0.026,CREME]]) t(zyl(r,r,h,56), f, {p:[0,h/2+0.004,0]});
    for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; t(kugel(0.085,12,8), i%2?PFIRSICH:ROSE, {p:[Math.cos(a)*1.08,0.026,Math.sin(a)*1.08], s:[1,0.12,1]}); }
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; t(kugel(0.16,14,8), PFIRSICH, {p:[Math.cos(a)*0.24,0.032,Math.sin(a)*0.24], s:[1,0.08,1]}); } t(kugel(0.13,14,8), 0xf6d9a8, {p:[0,0.04,0], s:[1,0.12,1]}); }

  /* ---------- Bett ---------- */
  const muster=(grund,f)=>bild(256,256,(c,w)=>{ c.fillStyle=grund; c.fillRect(0,0,w,w); c.fillStyle=f;
    for(let x=32;x<w;x+=64) for(let y=32;y<w;y+=64){ for(let k=0;k<4;k++){ const a=k*1.571; c.beginPath(); c.ellipse(x+Math.cos(a)*11,y+Math.sin(a)*11,10,6,a,0,7); c.fill(); } } },{wdh:[2,2.4]});
  { const x=2.3, z=-T+1.24, t=stelle(zimmer,x,0,z);
    for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.07,0.05,0.16,10), HOLZ_D, {p:[a*0.8,0.08,b*1.1]});
    t(rbox(1.76,0.26,2.34,0.07), HOLZ_H, {p:[0,0.28,0]});
    t(rbox(1.86,0.92,0.12,0.05), HOLZ, {p:[0,0.72,-1.16]}); t(zyl(0.56,0.56,0.11,40), HOLZ, {p:[0,1.18,-1.16], r:[Math.PI/2,0,0], s:[1.5,1,0.6]});
    t(zyl(0.4,0.4,0.02,36), HOLZ_H, {p:[0,1.17,-1.095], r:[Math.PI/2,0,0], s:[1.5,1,0.6]});
    for(const a of [-1,1]) t(kugel(0.08,14,10), HOLZ_D, {p:[a*0.89,1.22,-1.16]});
    t(rbox(1.86,0.5,0.1,0.04), HOLZ, {p:[0,0.42,1.18]});
    t(rbox(1.64,0.22,2.22,0.09), WEISS, {p:[0,0.49,0]});
    const decke=new THREE.Mesh(rbox(1.72,0.2,1.52,0.09,4), new THREE.MeshStandardMaterial({map:muster('#eaa57f','#f8dcc4'),roughness:0.95})); decke.position.set(x,0.58,z+0.36); decke.castShadow=decke.receiveShadow=true; zimmer.add(decke);
    t(rbox(1.74,0.08,0.3,0.035), CREME, {p:[0,0.68,-0.36]});
    t(rbox(1.76,0.07,0.46,0.03), SALBEI, {p:[0,0.69,0.76]}); for(let i=0;i<14;i++) t(zyl(0.012,0.016,0.1,6), SALBEI, {p:[-0.81+i*0.125,0.63,1.0], r:[0.9,0,0]});
    for(const [dx,f] of [[-0.4,WEISS],[0.4,0xf6d3c2]]) t(kugel(0.36,24,16), f, {p:[dx,0.68,-0.78], s:[1.02,0.34,0.66]});
    // Kuschelhase auf dem Kissen
    const h=stelle(zimmer,x+0.08,0.7,z-0.55,-0.15), f=0xf1e3cf;
    h(kugel(0.14,16,12), f, {p:[0,0.1,0], s:[1,1.1,0.9]}); h(kugel(0.11,16,12), f, {p:[0,0.3,0.01]});
    for(const a of [-1,1]){ h(kugel(0.04,10,8), f, {p:[a*0.05,0.46,-0.01], s:[0.85,2.4,0.55], r:[0,0,a*-0.22]}); h(kugel(0.026,8,6), 0xf2a9bd, {p:[a*0.05,0.46,0.014], s:[0.7,2.2,0.3], r:[0,0,a*-0.22]});
      h(kugel(0.016,8,6), 0x3a2418, {p:[a*0.042,0.32,0.11], m:'glanz'}); h(kugel(0.05,10,8), f, {p:[a*0.13,0.12,0.06], s:[0.8,1.2,0.8], r:[0,0,a*0.5]}); h(kugel(0.06,10,8), f, {p:[a*0.08,0.03,0.11], s:[0.9,0.7,1.3]}); }
    h(kugel(0.016,8,6), 0xe88a92, {p:[0,0.29,0.12]});
    block(x,z,1.86,2.4); fleck(x,z,2.6,3.1); }
  // Pantoffeln vor dem Bett
  for(const [dx,w] of [[-0.14,0.15],[0.14,-0.08]]){ const t=stelle(zimmer,1.12+dx*0.3,0,-0.5+dx*1.3,w-Math.PI/2); t(kugel(0.11,14,10), ROSE, {p:[0,0.05,0], s:[0.78,0.5,1.25]}); t(kugel(0.075,12,8), CREME, {p:[0,0.085,0.05], s:[1,0.6,0.8]}); }

  /* ---------- Nachttisch mit Lampe ---------- */
  { const x=0.98,z=-T+0.34,t=stelle(zimmer,x,0,z);
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.06,0.14,0.06,0.015), HOLZ_D, {p:[a*0.21,0.07,b*0.18]});
    t(rbox(0.56,0.46,0.48,0.04), HOLZ_H, {p:[0,0.36,0]}); t(rbox(0.62,0.05,0.54,0.02), HOLZ, {p:[0,0.615,0]});
    t(rbox(0.46,0.17,0.03,0.014), 0xd9ab78, {p:[0,0.44,0.245]}); t(kugel(0.028,10,8), GOLD, {p:[0,0.44,0.275], m:'glanz'});
    t(rbox(0.28,0.05,0.2,0.012), BLAU, {p:[0.05,0.665,0.08], r:[0,0.25,0]}); t(rbox(0.26,0.045,0.19,0.01), CREME, {p:[0.04,0.713,0.08], r:[0,0.1,0]});
    t(kugel(0.1,16,12), PFIRSICH, {p:[-0.08,0.73,-0.08], s:[1,0.95,1], m:'glanz'}); t(zyl(0.014,0.014,0.14,8), GOLD, {p:[-0.08,0.87,-0.08], m:'glanz'});
    const schirm=new THREE.Mesh(zyl(0.11,0.19,0.2,28,true), new THREE.MeshStandardMaterial({color:0xfff0d4,emissive:0xffd79a,emissiveIntensity:0.55,roughness:0.9,side:THREE.DoubleSide})); schirm.position.set(x-0.08,1.0,z-0.08); zimmer.add(schirm);
    block(x,z,0.62,0.56); fleck(x,z,1.0,0.9); }

  /* ---------- Pokalregal (leer) ---------- */
  { const x=-0.45, z=-T+0.21, t=stelle(zimmer,x,0,z);
    for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.065,10,8), HOLZ_D, {p:[a*0.76,0.055,b*0.13]});
    t(rbox(1.72,0.62,0.4,0.035), HOLZ_H, {p:[0,0.43,0]}); t(rbox(1.82,0.07,0.46,0.025), HOLZ, {p:[0,0.775,0]});
    for(const a of [-1,1]){ t(rbox(0.77,0.46,0.035,0.016), 0xd9ab78, {p:[a*0.41,0.42,0.205]}); t(rbox(0.63,0.32,0.02,0.01), HOLZ_H, {p:[a*0.41,0.42,0.222]}); t(kugel(0.03,10,8), GOLD, {p:[a*0.08,0.42,0.25], m:'glanz'}); }
    t(rbox(1.66,1.62,0.05,0.015), 0xbfd1b6, {p:[0,1.6,-0.17]});                       // Rückwand
    for(const a of [-1,1]) t(rbox(0.08,1.66,0.36,0.025), HOLZ, {p:[a*0.85,1.62,-0.02]});
    for(const y of [1.34,1.88]) t(rbox(1.66,0.055,0.33,0.018), HOLZ_H, {p:[0,y,-0.02]});
    t(rbox(1.86,0.09,0.44,0.03), HOLZ, {p:[0,2.46,-0.01]});
    // Samtdeckchen: hier kommen die Pokale hin
    for(const y of [0.813,1.37,1.91]) for(const u of [-0.52,0,0.52]){ t(zyl(0.135,0.14,0.012,28), CREME, {p:[u,y,0.02]}); t(zyl(0.085,0.085,0.008,24), 0xe7b49c, {p:[u,y+0.007,0.02]}); }
    // Stern obendrauf
    t(ring(0.2,0.04,24,8,Math.PI), HOLZ, {p:[0,2.49,0.02], s:[1.5,0.95,1]}); t(new THREE.CylinderGeometry(0.19,0.19,0.05,28,1,false,Math.PI/2,Math.PI), HOLZ_H, {p:[0,2.5,0.02], r:[Math.PI/2,0,0], s:[1.4,1,0.85]});   // nur die obere Hälfte
    for(let i=0;i<5;i++){ const a=i*Math.PI*2/5; t(zyl(0.001,0.032,0.08,8), 0xf2c14e, {p:[-Math.sin(a)*0.05,2.57+Math.cos(a)*0.05,0.06], r:[0,0,a], s:[1,1,0.4], m:'glanz'}); }
    t(kugel(0.038,10,8), 0xf2c14e, {p:[0,2.57,0.06], s:[1,1,0.4], m:'glanz'});
    block(x,z,1.82,0.44); fleck(x,z+0.1,2.3,0.9); }

  /* ---------- Lichterkette ---------- */
  { const q=an('hinten'), y=2.95, orte=[];
    for(let i=0;i<7;i++){ const u0=-3.5+i;
      q(schlauch([[u0,y,0.05],[u0+0.5,y-0.13,0.06],[u0+1,y,0.05]],0.006,12,4), HOLZ_D);
      for(const k of [0.25,0.5,0.75]) orte.push([u0+k, y-0.13*(1-Math.pow(2*k-1,2))-0.03, -T+0.065]); }
    const lampen=new THREE.InstancedMesh(kugel(0.03,8,6), new THREE.MeshBasicMaterial({color:0xffdf96}), orte.length), m=new THREE.Matrix4();
    orte.forEach((p,i)=>lampen.setMatrixAt(i,m.makeTranslation(...p))); wand.hinten.add(lampen); }

  /* ---------- Kommode mit Spiegel und Bildern ---------- */
  { const x=-B+0.33,z=-0.5,t=stelle(zimmer,x,0,z,Math.PI/2);   // lokal: x entlang der Wand, +z ins Zimmer
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.08,0.12,0.08,0.02), HOLZ_D, {p:[a*0.6,0.06,b*0.2]});
    t(rbox(1.36,0.72,0.54,0.04), HOLZ_H, {p:[0,0.48,0]}); t(rbox(1.46,0.07,0.6,0.025), HOLZ, {p:[0,0.875,0]});
    for(const y of [0.3,0.66]) for(const a of [-1,1]){ t(rbox(0.6,0.3,0.035,0.015), 0xd9ab78, {p:[a*0.32,y,0.275]}); t(kugel(0.03,10,8), GOLD, {p:[a*0.32,y,0.31], m:'glanz'}); }
    topfpflanze(zimmer,x,0.91,z-0.45,0.85,'blume');
    t(rbox(0.3,0.1,0.22,0.04), 0xf2a9bd, {p:[0.35,0.96,0]}); t(rbox(0.31,0.025,0.23,0.01), GOLD, {p:[0.35,0.985,0], m:'glanz'});
    block(x,z,0.62,1.46); fleck(x+0.05,z,1.15,2.0);
    const q=an('links'), u=0.5;   // links: u = -z
    q(ring(0.36,0.045,48,10), HOLZ, {p:[u,1.66,0.06], s:[1,1.2,1]}); q(zyl(0.35,0.35,0.02,48), 0xcfe6ee, {p:[u,1.66,0.04], r:[Math.PI/2,0,0], s:[1,1,1.2], m:'glanz'});
    q(rbox(0.032,0.4,0.006,0.002), 0xffffff, {p:[u-0.12,1.74,0.055], r:[0,0,-0.6]});
    for(const [du,y,f] of [[-0.75,1.85,SALBEI],[-0.75,1.42,PFIRSICH],[0.75,1.64,BLAU]]){ q(rbox(0.36,0.32,0.04,0.015), HOLZ, {p:[u+du,y,0.03]}); q(rbox(0.28,0.24,0.02,0.008), CREME, {p:[u+du,y,0.052]}); q(kugel(0.07,14,10), f, {p:[u+du,y-0.015,0.062], s:[1,0.9,0.2]});
      for(const k of [-1,1]) q(kugel(0.03,8,6), f, {p:[u+du+k*0.055,y+0.045,0.064], s:[1,1.2,0.3]}); } }

  /* ---------- Fenster, Sitzkissen, Pflanze ---------- */
  fenster('rechts',0.7,1.8,1.6,1.3,true);
  fenster('vorne',0,1.8,1.8,1.3,true);
  { const x=-2.5,z=1.9,t=stelle(zimmer,x,0,z);
    t(dreh([[0,0],[0.4,0.01],[0.48,0.12],[0.45,0.25],[0.3,0.31],[0,0.29]],36), 0xbfd1b6); t(kugel(0.05,10,8), PFIRSICH, {p:[0,0.3,0], s:[1,0.6,1]});
    t(rbox(0.34,0.06,0.26,0.015), ROSE, {p:[0.62,0.04,0.2], r:[0,0.4,0]}); t(rbox(0.32,0.05,0.24,0.012), CREME, {p:[0.63,0.095,0.2], r:[0,0.15,0]});
    rund(x,z,0.48); fleck(x,z,1.3,1.3); }
  farn(B-0.45,T-0.5,0.95);

  W.tuer('hinten', -2.35, 'schlaf');     // zurück ins Wohnzimmer
  teil(zimmer, rbox(1.15,0.03,0.6,0.012), PFIRSICH, {p:[-2.35,0.025,-T+0.45]});

  fertig();
  return {...W, spawn:{x:-2.35, z:-T+1.05, w:0, sw:0.3, sh:0.68, sd:7.4}, tueren:[{x:-2.35, z:-T, n:[0,-1], nach:'wohnen'}], knoepfe:['sitz']};
}
