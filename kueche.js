// Die Küche, mit der Hunde-Fressecke an der linken Wand
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,ring,dreh,schlauch,stelle,bild,wuerfel} from './bau.js';
import {werk,HOLZ,HOLZ_H,HOLZ_D,CREME,PFIRSICH,ROSE,SALBEI,BLAU,GOLD,TON,GRUEN_H} from './werk.js';

const B=3.6, T=3.0;
const WEISS=0xfbf8f3, MINZE=0xa9cbb8, FRONT=0xaec3a3, DUNKEL=0x5a4a44;

export function baueKueche(scene){
  const W = werk(scene, B, T, 0xfcf2de);
  const {zimmer, block, rund, fleck, an, fenster, topfpflanze, farn, knochen, seiten} = W;
  const wand = W.wand;

  /* ---------- Fliesenboden und Fliesenspiegel ---------- */
  const fliesen=(a,b,fuge,n,wx,wy)=>{ const t=bild(512,512,(c,w)=>{ const k=w/n; c.fillStyle=fuge; c.fillRect(0,0,w,w);
      for(let i=0;i<n;i++) for(let j=0;j<n;j++){ c.fillStyle=(i+j)%2?a:b; c.beginPath(); c.roundRect(i*k+3,j*k+3,k-6,k-6,10); c.fill(); } });
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(wx,wy); return t; };
  const boden=new THREE.Mesh(new THREE.PlaneGeometry(B*2,T*2), new THREE.MeshStandardMaterial({map:fliesen('#e8c4a2','#f8ead2','#d3b393',4,3.6,3), roughness:0.55}));
  boden.rotation.x=-Math.PI/2; boden.receiveShadow=true; zimmer.add(boden);
  teil(zimmer, rbox(B*2+0.5,0.3,T*2+0.5,0.06), HOLZ_D, {p:[0,-0.17,0]});
  { const m=new THREE.Mesh(new THREE.PlaneGeometry(4.55,0.62), new THREE.MeshStandardMaterial({map:fliesen('#b9d0bd','#e9f0e0','#f6f4ea',4,9,1.2), roughness:0.4, emissive:0x1c241c}));
    m.position.set(0.2,1.22,-T+0.006); wand.hinten.add(m); }

  /* ---------- Küchenzeile ---------- */
  const zz=-T+0.32, vz=zz+0.31;   // Mitte und Vorderkante der Schränke
  function schrank(x0,x1,tueren){ const x=(x0+x1)/2, w=x1-x0;
    teil(zimmer, rbox(w-0.03,0.1,0.54,0.02), HOLZ_D, {p:[x,0.05,zz-0.03]});
    teil(zimmer, rbox(w,0.76,0.6,0.03), HOLZ_H, {p:[x,0.48,zz]});
    const dw=w/tueren;
    for(let i=0;i<tueren;i++){ const u=x0+dw*(i+0.5);
      teil(zimmer, rbox(dw-0.07,0.6,0.04,0.018), FRONT, {p:[u,0.45,vz]}); teil(zimmer, rbox(dw-0.2,0.44,0.02,0.01), 0xbdd0b2, {p:[u,0.45,vz+0.02]});
      teil(zimmer, kugel(0.028,10,8), GOLD, {p:[u+(i%2?-1:1)*(dw/2-0.11),0.66,vz+0.05], m:'glanz'}); } }
  const platte=(x0,x1)=>teil(zimmer, rbox(x1-x0,0.07,0.7,0.025), HOLZ, {p:[(x0+x1)/2,0.9,zz+0.02]});
  schrank(-2.05,-0.3,3); schrank(-0.3,0.7,2); schrank(0.7,1.15,1); schrank(2.07,2.45,1);
  platte(-2.09,1.16); platte(2.06,2.47);
  // Spülbecken unterm Fenster
  teil(zimmer, rbox(0.82,0.24,0.56,0.08), WEISS, {p:[0.2,0.85,zz+0.07], m:'glanz'});
  teil(zimmer, rbox(0.66,0.02,0.38,0.008), 0xbfe0ea, {p:[0.2,0.966,zz+0.09], m:'glanz'});
  teil(zimmer, schlauch([[0.2,0.93,zz-0.24],[0.2,1.2,zz-0.23],[0.2,1.24,zz-0.08],[0.2,1.13,zz+0.02]],0.026,20,8), GOLD, {m:'glanz'});
  for(const a of [-1,1]) teil(zimmer, kugel(0.035,10,8), GOLD, {p:[0.2+a*0.14,0.97,zz-0.22], m:'glanz'});
  // Herd mit Topf und Pfanne
  { const x=1.61, t=stelle(zimmer,x,0,zz);
    for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.04,0.03,0.08,8), HOLZ_D, {p:[a*0.36,0.04,b*0.22]});
    t(rbox(0.9,0.86,0.64,0.07), CREME, {p:[0,0.5,0], m:'glanz'}); t(rbox(0.92,0.05,0.66,0.02), DUNKEL, {p:[0,0.945,0]});
    t(rbox(0.72,0.46,0.03,0.014), 0xead7bb, {p:[0,0.42,0.33]}); t(rbox(0.54,0.26,0.02,0.01), 0x4a3428, {p:[0,0.42,0.345], m:'glanz'});
    t(zyl(0.022,0.022,0.6,10), GOLD, {p:[0,0.64,0.39], r:[0,0,Math.PI/2], m:'glanz'}); for(const a of [-1,1]) t(rbox(0.035,0.035,0.07,0.012), GOLD, {p:[a*0.28,0.64,0.355], m:'glanz'});
    for(const u of [-0.27,0,0.27]) t(zyl(0.04,0.04,0.05,14), GOLD, {p:[u,0.82,0.34], r:[Math.PI/2,0,0], m:'glanz'});
    for(const a of [-1,1]) for(const b of [-1,1]) t(ring(0.11,0.016,24,6), 0x3d302c, {p:[a*0.23,0.975,b*0.16], r:[Math.PI/2,0,0]});
    t(zyl(0.14,0.125,0.17,24), ROSE, {p:[-0.23,1.07,-0.14], m:'glanz'}); t(zyl(0.148,0.148,0.028,24), ROSE, {p:[-0.23,1.165,-0.14], m:'glanz'}); t(kugel(0.032,10,8), HOLZ_D, {p:[-0.23,1.2,-0.14]});
    for(const a of [-1,1]) t(ring(0.04,0.013,12,6), ROSE, {p:[-0.23+a*0.15,1.11,-0.14], r:[Math.PI/2,0,0], m:'glanz'});
    t(zyl(0.14,0.11,0.05,24), 0x4a3b36, {p:[0.22,1.01,0.14]}); t(rbox(0.26,0.028,0.045,0.012), HOLZ_D, {p:[0.45,1.025,0.2], r:[0,-0.35,0]});
    block(x,zz,0.92,0.66); }
  block(0.2,zz,4.55,0.68); fleck(0.2,zz+0.1,5,1.2);
  // Dunstabzug
  { const q=an('hinten');
    const haube=zyl(0.27,0.6,0.34,4).toNonIndexed(); haube.computeVertexNormals(); haube.rotateY(Math.PI/4); q(haube, CREME, {p:[1.61,2.02,0.14], s:[1,1,0.45]}); q(rbox(0.86,0.07,0.5,0.025), HOLZ, {p:[1.61,1.84,0.19]}); q(rbox(0.34,0.95,0.26,0.03), CREME, {p:[1.61,2.66,0.1]}); }
  // Fenster mit Kräutern
  fenster('hinten',0.2,1.95,1.25,0.95,false);
  topfpflanze(wand.hinten,-0.12,1.39,-T+0.16,0.55,'blatt'); topfpflanze(wand.hinten,0.52,1.39,-T+0.16,0.55,'blume',CREME);

  /* ---------- Offene Regale mit Gläsern, Tellern und Tassen ---------- */
  { const q=an('hinten');
    const brett=(u,y,w)=>{ q(rbox(w,0.07,0.3,0.025), HOLZ_H, {p:[u,y,0.15]}); for(const a of [-1,1]) q(rbox(0.05,0.13,0.18,0.018), HOLZ, {p:[u+a*(w/2-0.14),y-0.09,0.09]}); };
    brett(-1.45,1.72,1.45); brett(-1.45,2.3,1.45);
    for(const [u,f,h] of [[-2.0,PFIRSICH,0.24],[-1.76,CREME,0.3],[-1.52,SALBEI,0.2]]){ q(zyl(0.095,0.095,h,18), f, {p:[u,2.335+h/2,0.15], m:'glanz'}); q(zyl(0.1,0.1,0.045,18), HOLZ, {p:[u,2.36+h,0.15]}); }
    topfpflanze(wand.hinten,-0.98,2.335,-T+0.16,0.6,'blatt',CREME);
    for(let i=0;i<5;i++) q(zyl(0.17,0.13,0.028,28), i%2?CREME:WEISS, {p:[-1.86,1.772+i*0.03,0.16], m:'glanz'});
    for(const [u,f] of [[-1.46,BLAU],[-1.2,ROSE],[-0.94,CREME]]){ q(zyl(0.07,0.065,0.13,16), f, {p:[u,1.82,0.16], m:'glanz'}); q(ring(0.038,0.012,14,6), f, {p:[u+0.082,1.82,0.16], m:'glanz'}); }
    // Stange mit Löffel, Kelle und Schneebesen
    q(zyl(0.016,0.016,1.2,8), GOLD, {p:[-1.45,1.5,0.09], r:[0,0,Math.PI/2], m:'glanz'});
    for(const [u,art] of [[-1.85,0],[-1.55,1],[-1.25,2]]){ q(rbox(0.035,0.24,0.02,0.01), art===2?GOLD:HOLZ, {p:[u,1.37,0.1]});
      if(art===0) q(kugel(0.055,12,8), HOLZ, {p:[u,1.23,0.1], s:[0.8,1.2,0.35]}); else if(art===1) q(kugel(0.062,12,8), 0xc9ced2, {p:[u,1.22,0.11], s:[1,0.9,0.6], m:'glanz'});
      else for(let i=0;i<3;i++) q(ring(0.05,0.006,16,5), 0xc9ced2, {p:[u,1.21,0.1], r:[0,i*1.05,0], s:[1,1.5,1], m:'glanz'}); } }

  /* ---------- Kühlschrank ---------- */
  { const x=2.99,z=-T+0.38,t=stelle(zimmer,x,0,z);
    for(const a of [-1,1]) t(zyl(0.05,0.035,0.1,10), HOLZ_D, {p:[a*0.34,0.05,0.24]});
    t(rbox(0.96,1.86,0.7,0.16), MINZE, {p:[0,1.02,0], m:'glanz'}); t(rbox(0.965,0.018,0.705,0.006), 0x84a894, {p:[0,1.38,0]});
    for(const [y,h] of [[1.62,0.3],[0.98,0.5]]) t(rbox(0.045,h,0.05,0.02), GOLD, {p:[-0.33,y,0.385], m:'glanz'});
    for(const [dx,dy,f] of [[0.12,1.72,0xf2a2b8],[0.27,1.56,0xffd566],[0.1,1.5,BLAU]]) t(kugel(0.045,12,8), f, {p:[dx,dy,0.355], s:[1,1,0.3]});
    t(rbox(0.28,0.34,0.012,0.005), CREME, {p:[0.14,1.05,0.355], r:[0,0,-0.08]}); t(rbox(0.22,0.22,0.008,0.003), 0xc4dcb0, {p:[0.137,1.08,0.363], r:[0,0,-0.08]}); t(kugel(0.06,12,8), 0xe8b878, {p:[0.135,1.06,0.366], s:[1,1,0.2]});
    topfpflanze(zimmer,x,1.95,z,0.85,'blatt',CREME);
    block(x,z,0.98,0.74); fleck(x,z+0.1,1.5,1.3); }

  /* ---------- Hunde-Fressecke an der linken Wand ---------- */
  { // Schränkchen mit Leckerli-Glas und Futterdose
    const cx=-B+0.32, cz=-1.55, c=stelle(zimmer,cx,0,cz,Math.PI/2);   // lokal: x entlang der Wand, +z ins Zimmer
    for(const a of [-1,1]) for(const b of [-1,1]) c(rbox(0.09,0.1,0.09,0.02), HOLZ_D, {p:[a*0.46,0.05,b*0.19]});
    c(rbox(1.08,0.62,0.5,0.035), HOLZ_H, {p:[0,0.41,0]}); c(rbox(1.18,0.08,0.58,0.03), HOLZ, {p:[0,0.76,0]});
    for(const a of [-1,1]){ c(rbox(0.46,0.48,0.04,0.018), 0xd9ab78, {p:[a*0.25,0.41,0.255]}); c(kugel(0.03,10,8), GOLD, {p:[a*0.07,0.41,0.295], m:'glanz'}); knochen(zimmer,cx+0.285,0.42,cz-a*0.29,Math.PI/2,0.5,CREME); }
    for(let i=0;i<80;i++){ const a=i*2.4, r=Math.sqrt(wuerfel())*0.13; c(kugel(0.036,6,5), [0x9a5f36,0xb27545,0x84502c][i%3], {p:[0.26+Math.cos(a)*r,0.84+(i/80)*0.22,Math.sin(a)*r]}); }
    const glas=new THREE.Mesh(zyl(0.18,0.17,0.4,28,true), new THREE.MeshStandardMaterial({color:0xeaf6fa,transparent:true,opacity:0.22,roughness:0.05,side:THREE.DoubleSide,depthWrite:false})); glas.position.set(cx,1.0,cz-0.26); zimmer.add(glas);
    c(ring(0.18,0.013,28,6), 0xd5ecf2, {p:[0.26,1.2,0], r:[Math.PI/2,0,0], m:'glanz'}); c(zyl(0.17,0.17,0.065,24), HOLZ, {p:[0.26,1.23,0]}); c(kugel(0.05,14,10), HOLZ_H, {p:[0.26,1.3,0]});
    c(zyl(0.17,0.17,0.34,28), SALBEI, {p:[-0.25,0.97,0]}); c(zyl(0.18,0.18,0.06,28), HOLZ, {p:[-0.25,1.17,0]}); c(kugel(0.04,12,9), HOLZ_H, {p:[-0.25,1.23,0]});
    c(rbox(0.18,0.14,0.02,0.008), CREME, {p:[-0.25,0.97,0.165]}); knochen(zimmer,cx+0.185,0.97,cz+0.25,Math.PI/2,0.36,TON);
    block(cx,cz,0.6,1.2); fleck(cx+0.05,cz,1.1,1.7); }
  { // Matte, Tablett, zwei Näpfe
    const x=-B+0.38, z=-0.12;
    teil(zimmer, rbox(0.82,0.02,1.42,0.01), SALBEI, {p:[x,0.018,z]}); teil(zimmer, rbox(0.7,0.008,1.3,0.003), 0xb6ccb4, {p:[x,0.031,z]});
    const t=stelle(zimmer,x,0,z,Math.PI/2);
    t(rbox(1.2,0.08,0.56,0.036), HOLZ_H, {p:[0,0.08,0]});
    for(const a of [-1,1]){ const px=a*0.31;
      t(dreh([[0,0],[0.25,0],[0.26,0.03],[0.22,0.16],[0.19,0.17],[0.17,0.16],[0.145,0.065],[0,0.055]],32), a<0?PFIRSICH:BLAU, {p:[px,0.12,0], m:'glanz'});
      knochen(zimmer,x+0.245,0.19,z-px,Math.PI/2,0.45,CREME); }
    for(let i=0;i<60;i++){ const a=i*2.4, r=Math.sqrt(i/60)*0.145; t(kugel(0.034,7,5), i%3?0x9a5f36:0x84502c, {p:[-0.31+Math.cos(a)*r,0.215+(1-r/0.155)*0.055+wuerfel()*0.014,Math.sin(a)*r], s:[1,0.75,1]}); }
    t(zyl(0.172,0.158,0.02,28), 0xa9d8e8, {p:[0.31,0.255,0], m:'glanz'}); t(ring(0.065,0.004,24,5), 0xe8f6fb, {p:[0.29,0.267,-0.02], r:[Math.PI/2,0,0], m:'glanz'});
    block(x,z,0.6,1.26); fleck(x,z,1.15,1.8,0.011); }
  { // Futtersack
    const x=-B+0.32, z=1.02, t=stelle(zimmer,x,0,z,Math.PI/2);
    t(rbox(0.5,0.62,0.34,0.14), 0xd8b386, {p:[0,0.32,0]}); t(rbox(0.44,0.1,0.14,0.04), 0xc99f70, {p:[0,0.66,0]}); t(rbox(0.46,0.035,0.16,0.014), 0xb98d5e, {p:[0,0.72,0]});
    t(rbox(0.32,0.26,0.02,0.01), CREME, {p:[0,0.33,0.172]}); knochen(zimmer,x+0.19,0.33,z,Math.PI/2,0.66,TON);
    block(x,z,0.4,0.54); fleck(x,z,0.8,0.9); }
  { // Schild mit Pfote über den Näpfen
    const q=an('links'), u=0.12;   // links: u = -z
    q(rbox(0.86,0.42,0.05,0.022), HOLZ_H, {p:[u,1.5,0.04]}); q(rbox(0.74,0.3,0.02,0.01), CREME, {p:[u,1.5,0.068]});
    q(kugel(0.068,14,10), PFIRSICH, {p:[u,1.465,0.085], s:[1.15,0.95,0.35]});
    for(const [dx,dy] of [[-0.09,0.055],[-0.033,0.1],[0.033,0.1],[0.09,0.055]]) q(kugel(0.029,10,8), PFIRSICH, {p:[u+dx,1.465+dy,0.085], s:[1,1.15,0.45]});
    for(const a of [-1,1]){ q(zyl(0.018,0.018,0.09,8), TON, {p:[u+a*0.25,1.5,0.088], r:[0,0,a*0.5+Math.PI/2]}); for(const b of [-1,1]) for(const d of [-1,1]) q(kugel(0.024,8,6), TON, {p:[u+a*0.25+b*0.045*Math.cos(a*0.5),1.5+b*0.045*Math.sin(a*0.5)+d*0.015,0.088], s:[1,1,0.5]}); } }

  /* ---------- Esstisch mit Stühlen ---------- */
  { const x=-0.35,z=1.5,t=stelle(zimmer,x,0,z);
    t(zyl(0.62,0.62,0.08,40), HOLZ_H, {p:[0,0.72,0]}); t(zyl(0.07,0.1,0.66,16), HOLZ, {p:[0,0.37,0]}); t(zyl(0.34,0.38,0.07,24), HOLZ, {p:[0,0.04,0]});
    t(zyl(0.36,0.36,0.012,32), CREME, {p:[0,0.766,0]});
    t(dreh([[0,0],[0.09,0],[0.13,0.09],[0.15,0.1],[0.13,0.11],[0,0.08]],20), BLAU, {p:[0.05,0.77,0]});
    for(let i=0;i<4;i++) t(kugel(0.06,12,9), [0xd9685a,0xf0a03c,0x9cc25a,0xd9685a][i], {p:[0.05+Math.cos(i*1.7)*0.06,0.88+(i===3?0.04:0),Math.sin(i*1.7)*0.06]});
    t(zyl(0.05,0.045,0.11,16), PFIRSICH, {p:[-0.28,0.825,0.1], m:'glanz'}); t(ring(0.03,0.01,14,6), PFIRSICH, {p:[-0.34,0.825,0.1], m:'glanz'});
    for(const [sx,w] of [[-0.92,Math.PI/2],[0.92,-Math.PI/2]]){ const c=stelle(zimmer,x+sx,0,z,w);
      c(rbox(0.5,0.08,0.48,0.035), HOLZ_H, {p:[0,0.45,0]}); c(rbox(0.42,0.06,0.4,0.028), sx<0?PFIRSICH:SALBEI, {p:[0,0.505,0.01]});
      for(const a of [-1,1]){ c(rbox(0.07,0.45,0.07,0.02), HOLZ, {p:[a*0.19,0.22,0.18]}); c(rbox(0.07,1.0,0.07,0.02), HOLZ, {p:[a*0.19,0.5,-0.19]}); }
      c(rbox(0.46,0.14,0.055,0.022), HOLZ_H, {p:[0,0.94,-0.19]}); c(rbox(0.42,0.08,0.045,0.018), HOLZ_H, {p:[0,0.74,-0.19]});
      rund(x+sx,z,0.3); }
    rund(x,z,0.66); fleck(x,z,2.6,1.8); }

  /* ---------- Läufer vor der Zeile ---------- */
  teil(zimmer, rbox(2.5,0.026,0.66,0.012), PFIRSICH, {p:[0.25,0.016,-1.82]}); teil(zimmer, rbox(2.26,0.012,0.44,0.005), CREME, {p:[0.25,0.03,-1.82]});
  for(let i=0;i<9;i++) teil(zimmer, rbox(0.08,0.006,0.44,0.002), i%2?SALBEI:ROSE, {p:[-0.75+i*0.25,0.037,-1.82]});

  /* ---------- Deko: Uhr, Kochbücher, Schürze, Pflanze ---------- */
  { const q=an('rechts'), u=-1.1;
    q(zyl(0.24,0.24,0.05,32), HOLZ, {p:[u,2.05,0.03], r:[Math.PI/2,0,0]}); q(zyl(0.2,0.2,0.02,32), CREME, {p:[u,2.05,0.062], r:[Math.PI/2,0,0]});
    q(rbox(0.022,0.13,0.01,0.004), DUNKEL, {p:[u,2.105,0.078]}); q(rbox(0.1,0.022,0.01,0.004), DUNKEL, {p:[u+0.04,2.05,0.08]}); q(kugel(0.022,8,6), GOLD, {p:[u,2.05,0.085]});
    q(kugel(0.035,10,8), GOLD, {p:[-0.35,1.62,0.05], m:'glanz'}); q(ring(0.09,0.012,20,6), ROSE, {p:[-0.35,1.5,0.06], s:[1,1.3,1]});
    q(rbox(0.36,0.2,0.04,0.018), ROSE, {p:[-0.35,1.29,0.07]}); q(rbox(0.5,0.6,0.04,0.018), ROSE, {p:[-0.35,0.92,0.07]}); q(rbox(0.28,0.16,0.03,0.012), 0xf2c4ae, {p:[-0.35,0.86,0.095]});
    const v=an('vorne'), m=1.6;   // vorne: u = -x
    v(rbox(1.1,0.07,0.28,0.025), HOLZ_H, {p:[m,1.7,0.14]}); for(const a of [-1,1]) v(rbox(0.05,0.13,0.17,0.018), HOLZ, {p:[m+a*0.4,1.61,0.085]});
    let bx=m-0.45; for(const [bw,bh,f] of [[0.09,0.34,PFIRSICH],[0.07,0.3,SALBEI],[0.1,0.36,CREME],[0.08,0.31,BLAU],[0.06,0.28,ROSE]]){ v(rbox(bw,bh,0.2,0.012), f, {p:[bx+bw/2,1.735+bh/2,0.14]}); bx+=bw+0.008; }
    v(dreh([[0,0],[0.09,0],[0.14,0.1],[0.12,0.19],[0.08,0.2],[0,0.17]],20), TON, {p:[m+0.3,1.735,0.14]}); v(kugel(0.07,12,9), GRUEN_H, {p:[m+0.3,1.96,0.14]}); }
  farn(-B+0.45,T-0.5,0.9);

  W.tuer('rechts', 1.0, 'kueche');     // zurück ins Wohnzimmer
  teil(zimmer, rbox(0.6,0.03,1.15,0.012), PFIRSICH, {p:[B-0.45,0.025,1.0]});

  fertig();
  return {...W, spawn:{x:B-1.05, z:1.0, w:-Math.PI/2, sw:-0.3, sh:0.72, sd:7.4}, tueren:[{x:B, z:1.0, n:[1,0], nach:'wohnen'}], knoepfe:['sitz','fressen','trinken']};
}
