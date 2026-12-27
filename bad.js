// Das kleine Badezimmer
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,ring,dreh,schlauch,stelle,bild,wuerfel} from './bau.js';
import {werk,HOLZ,HOLZ_H,HOLZ_D,CREME,PFIRSICH,ROSE,SALBEI,BLAU,GOLD} from './werk.js';

const B=3.2, T=2.8;
const WEISS=0xfbf8f3, WEISS_T=0xeee8df;

export function baueBad(scene){
  const W = werk(scene, B, T, 0xfcf2de);
  const {zimmer, block, rund, fleck, seiten, an, fenster, topfpflanze, farn, ente} = W;
  const wand = W.wand;

  /* ---------- Fliesenboden ---------- */
  const fliesen=(a,b,fuge,n)=>bild(512,512,(c,w)=>{ const k=w/n; c.fillStyle=fuge; c.fillRect(0,0,w,w);
    for(let i=0;i<n;i++) for(let j=0;j<n;j++){ c.fillStyle=(i+j)%2?a:b; c.beginPath(); c.roundRect(i*k+3,j*k+3,k-6,k-6,12); c.fill();
      const g=c.createLinearGradient(i*k,j*k,i*k+k,j*k+k); g.addColorStop(0,'rgba(255,255,255,.22)'); g.addColorStop(1,'rgba(150,100,60,.09)'); c.fillStyle=g; c.fill(); } });
  const bt=fliesen('#f3dcc4','#fbeedb','#d8bd9f',4); bt.wrapS=bt.wrapT=THREE.RepeatWrapping; bt.repeat.set(3.2,2.8);
  const boden=new THREE.Mesh(new THREE.PlaneGeometry(B*2,T*2), new THREE.MeshStandardMaterial({map:bt, roughness:0.45}));
  boden.rotation.x=-Math.PI/2; boden.receiveShadow=true; zimmer.add(boden);
  teil(zimmer, rbox(B*2+0.5,0.3,T*2+0.5,0.06), HOLZ_D, {p:[0,-0.17,0]});

  /* ---------- Wandfliesen unten mit Holzleiste ---------- */
  for(const n in seiten){ const s=seiten[n], l=s.l;
    const t=fliesen('#b9d0bd','#c6dbc9','#eef1e4',4); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(l/1.2,1.2/1.2);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(l,1.2), new THREE.MeshStandardMaterial({map:t, roughness:0.4, emissive:0x1c241c}));
    m.position.set(...s.o(0,0.6,0.004)); m.rotation.y=s.a; m.receiveShadow=true; s.w.add(m);
    an(n)(rbox(l,0.07,0.05,0.018), HOLZ_H, {p:[0,1.23,0.02]});
  }

  fenster('hinten', 0.25, 2.05, 1.7, 1.0, true);
  W.tuer('links', -0.95);        // zurück ins Wohnzimmer (Welt: z = 0.95)

  /* ---------- Badewanne ---------- */
  { const x=0.25, z=-2.12, t=stelle(zimmer,x,0,z), sx=1.85, sz=0.95;
    t(dreh([[0,0.19],[0.36,0.2],[0.48,0.3],[0.55,0.56],[0.575,0.73],[0.55,0.76],[0.5,0.74],[0.47,0.6],[0.41,0.38],[0.3,0.31],[0,0.3]],48), WEISS, {s:[sx,1,sz], m:'glanz'});
    t(ring(0.562,0.04,56,10), WEISS, {p:[0,0.745,0], r:[Math.PI/2,0,0], s:[sx,sz,0.85], m:'glanz'});
    for(const a of [-1,1]) for(const b of [-1,1]){ const px=a*0.68, pz=b*0.27;
      t(schlauch([[px*0.93,0.33,pz*0.93],[px*1.03,0.22,pz*1.08],[px,0.1,pz],[px*1.04,0.045,pz*1.06]],0.05,14,8), GOLD, {m:'glanz'});
      t(kugel(0.07,12,9), GOLD, {p:[px*1.04,0.05,pz*1.06], s:[1,0.65,1], m:'glanz'}); }
    t(zyl(0.515,0.5,0.02,48), 0xa9dbe6, {p:[0,0.65,0], s:[sx,1,sz], m:'glanz'});
    // Schaum als flache Häubchen
    for(let i=0;i<70;i++){ const a=i*2.4, r=Math.sqrt(wuerfel()); const px=-0.38+Math.cos(a)*r*0.48, pz=Math.sin(a)*r*0.37;
      t(kugel(0.06+wuerfel()*0.05,10,8), 0xffffff, {p:[px,0.665,pz], s:[1,0.55+(1-r)*0.3,1]}); }
    for(let i=0;i<14;i++) t(kugel(0.03+wuerfel()*0.035,8,6), 0xffffff, {p:[0.05+wuerfel()*0.75,0.662,(wuerfel()-0.5)*0.6], s:[1,0.45,1]});
    ente(x+0.42,0.62,z+0.05,-0.7,0.85);
    // Brett quer über die Wanne: Kerze und Seife
    t(rbox(0.26,0.045,1.12,0.018), HOLZ_H, {p:[0.66,0.805,0]});
    t(zyl(0.055,0.055,0.12,16), CREME, {p:[0.66,0.888,-0.2]}); t(kugel(0.022,8,8), 0xffc46a, {p:[0.66,0.975,-0.2], s:[0.8,1.5,0.8], m:'glanz'});
    t(rbox(0.16,0.025,0.11,0.01), WEISS_T, {p:[0.66,0.84,0.16]}); t(rbox(0.11,0.05,0.075,0.025), 0xf2a9bd, {p:[0.66,0.875,0.16], m:'glanz'});
    // stehende Armatur
    t(zyl(0.03,0.04,0.95,10), GOLD, {p:[-1.22,0.48,-0.12], m:'glanz'}); t(zyl(0.09,0.1,0.04,20), GOLD, {p:[-1.22,0.02,-0.12], m:'glanz'});
    t(schlauch([[-1.22,0.93,-0.12],[-1.2,1.1,-0.11],[-1.04,1.13,-0.08],[-0.93,1.0,-0.05]],0.03,18,8), GOLD, {m:'glanz'});
    for(const a of [-1,1]) t(kugel(0.045,12,9), WEISS, {p:[-1.22+a*0.09,0.9,-0.12], m:'glanz'}); t(zyl(0.014,0.014,0.2,8), GOLD, {p:[-1.22,0.9,-0.12], r:[0,0,Math.PI/2], m:'glanz'});
    block(x,z,2.2,1.15); block(x-1.22,z-0.12,0.24,0.24); fleck(x,z,2.7,1.7); }

  /* ---------- Badematte ---------- */
  teil(zimmer, rbox(1.35,0.035,0.72,0.016), PFIRSICH, {p:[-0.05,0.022,-1.12]}); teil(zimmer, rbox(1.13,0.012,0.52,0.005), CREME, {p:[-0.05,0.043,-1.12]});
  for(let i=0;i<5;i++) teil(zimmer, kugel(0.05,10,8), i%2?SALBEI:ROSE, {p:[-0.45+i*0.2,0.05,-1.12], s:[1,0.14,1]});

  /* ---------- runder Teppich in der Mitte ---------- */
  { const t=stelle(zimmer,-0.15,0,0.55);
    for(const [r,h,f] of [[1.02,0.016,SALBEI],[0.86,0.02,CREME],[0.5,0.024,0xf3cdb0],[0.34,0.028,CREME]]) t(zyl(r,r,h,48), f, {p:[0,h/2+0.004,0]});
    for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; t(kugel(0.075,12,8), i%2?PFIRSICH:ROSE, {p:[Math.cos(a)*0.68,0.028,Math.sin(a)*0.68], s:[1,0.12,1]}); }
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; t(kugel(0.085,12,8), PFIRSICH, {p:[Math.cos(a)*0.13,0.034,Math.sin(a)*0.13], s:[1,0.1,1]}); } t(kugel(0.07,12,8), 0xf6d9a8, {p:[0,0.04,0], s:[1,0.14,1]}); }

  /* ---------- Hocker neben der Wanne ---------- */
  { const x=2.0,z=-2.3,t=stelle(zimmer,x,0,z);
    t(zyl(0.24,0.24,0.06,24), HOLZ_H, {p:[0,0.5,0]}); for(let i=0;i<3;i++){ const a=i*2.094; t(zyl(0.032,0.028,0.5,8), HOLZ, {p:[Math.cos(a)*0.14,0.24,Math.sin(a)*0.14]}); }
    for(const [dx,h,f] of [[-0.07,0.24,SALBEI],[0.07,0.17,ROSE]]){ t(zyl(0.05,0.058,h,14), f, {p:[dx,0.53+h/2,0], m:'glanz'}); t(zyl(0.022,0.022,0.045,10), CREME, {p:[dx,0.55+h,0]}); }
    rund(x,z,0.26); fleck(x,z,0.7,0.7); }

  /* ---------- Waschtisch mit Spiegel ---------- */
  { const x=2.86,z=0.95,t=stelle(zimmer,x,0,z,-Math.PI/2);   // lokal: +z ins Zimmer
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.08,0.14,0.08,0.02), HOLZ_D, {p:[a*0.56,0.07,b*0.2]});
    t(rbox(1.3,0.6,0.54,0.04), HOLZ_H, {p:[0,0.43,0]}); t(rbox(1.42,0.08,0.62,0.03), WEISS, {p:[0,0.77,0], m:'glanz'});
    for(const a of [-1,1]){ t(rbox(0.56,0.46,0.04,0.018), 0xd9ab78, {p:[a*0.31,0.43,0.275]}); t(rbox(0.42,0.32,0.02,0.01), HOLZ_H, {p:[a*0.31,0.43,0.29]}); t(kugel(0.03,10,8), GOLD, {p:[a*0.08,0.43,0.32], m:'glanz'}); }
    t(dreh([[0,0],[0.17,0],[0.29,0.12],[0.3,0.15],[0.27,0.16],[0.24,0.13],[0.14,0.05],[0,0.045]],36), WEISS, {p:[0,0.81,0.04], s:[1.15,1,0.85], m:'glanz'});
    t(schlauch([[0,0.81,-0.23],[0,1.04,-0.23],[0,1.09,-0.14],[0,1.02,-0.07]],0.025,18,8), GOLD, {m:'glanz'});
    for(const a of [-1,1]) t(kugel(0.035,10,8), GOLD, {p:[a*0.12,0.85,-0.23], m:'glanz'});
    // Zahnbürsten und Seifenspender
    t(zyl(0.055,0.048,0.13,18), BLAU, {p:[-0.46,0.875,-0.08], m:'glanz'});
    for(const [dx,f,k] of [[-0.02,ROSE,0.2],[0.022,SALBEI,-0.22]]){ t(zyl(0.01,0.01,0.2,6), f, {p:[-0.46+dx,0.98,-0.08], r:[0,0,k]}); t(rbox(0.022,0.05,0.03,0.008), WEISS, {p:[-0.46+dx-Math.sin(k)*0.11,1.09,-0.08], r:[0,0,k]}); }
    t(zyl(0.06,0.065,0.16,18), PFIRSICH, {p:[0.46,0.89,-0.08], m:'glanz'}); t(zyl(0.014,0.014,0.07,8), GOLD, {p:[0.46,1.0,-0.08], m:'glanz'}); t(rbox(0.035,0.025,0.09,0.01), GOLD, {p:[0.46,1.035,-0.05], m:'glanz'});
    const q=an('rechts');
    q(ring(0.4,0.05,48,10), HOLZ, {p:[z,1.85,0.07], s:[0.92,1.18,1]}); q(zyl(0.39,0.39,0.02,48), 0xcfe6ee, {p:[z,1.85,0.05], r:[Math.PI/2,0,0], s:[0.92,1,1.18], m:'glanz'});
    q(rbox(0.035,0.45,0.006,0.002), 0xffffff, {p:[z-0.13,1.94,0.064], r:[0,0,-0.6]});
    for(const a of [-1,1]){ q(rbox(0.05,0.12,0.09,0.02), GOLD, {p:[z+a*0.62,1.85,0.05], m:'glanz'}); q(zyl(0.06,0.085,0.13,18), 0xfff0cc, {p:[z+a*0.62,1.95,0.13]}); }
    block(x,z,0.66,1.44); fleck(x-0.05,z,1.15,2.0); }

  /* ---------- Toilette ---------- */
  { const x=2.78,z=-0.85,t=stelle(zimmer,x,0,z,-Math.PI/2);
    t(rbox(0.58,0.5,0.22,0.06), WEISS, {p:[0,0.74,-0.24], m:'glanz'}); t(rbox(0.63,0.07,0.27,0.03), WEISS, {p:[0,1.02,-0.24], m:'glanz'});
    t(kugel(0.035,10,8), GOLD, {p:[0,1.07,-0.24], s:[1,0.6,1], m:'glanz'});
    t(dreh([[0,0],[0.17,0],[0.19,0.05],[0.13,0.14],[0.16,0.24],[0.26,0.38],[0.27,0.44],[0.23,0.45],[0,0.42]],36), WEISS, {p:[0,0,0.07], s:[0.95,1,1.15], m:'glanz'});
    t(rbox(0.3,0.42,0.16,0.06), WEISS, {p:[0,0.28,-0.17], m:'glanz'});
    t(zyl(0.27,0.27,0.035,40), HOLZ_H, {p:[0,0.47,0.07], s:[0.95,1,1.15]}); t(zyl(0.23,0.23,0.03,40), 0xd9ab78, {p:[0,0.498,0.07], s:[0.95,1,1.15]});
    block(x,z,0.8,0.66); fleck(x-0.1,z,1.2,1.0);
    const q=an('rechts'), u=-0.22; // Klopapier
    q(rbox(0.06,0.06,0.14,0.02), GOLD, {p:[u,0.86,0.06], m:'glanz'}); q(zyl(0.085,0.085,0.15,24), WEISS, {p:[u,0.86,0.15], r:[0,0,Math.PI/2]});
    q(zyl(0.03,0.03,0.17,12), HOLZ_H, {p:[u,0.86,0.15], r:[0,0,Math.PI/2]}); q(rbox(0.145,0.17,0.012,0.004), WEISS, {p:[u,0.775,0.232]}); }

  /* ---------- Wäschetruhe ---------- */
  { const x=2.78,z=2.25,t=stelle(zimmer,x,0,z,-Math.PI/2);
    t(rbox(0.7,0.66,0.5,0.08), 0xd6a86c, {p:[0,0.34,0]}); for(let i=0;i<6;i++) t(rbox(0.72,0.035,0.52,0.015), 0xbd8a52, {p:[0,0.12+i*0.095,0]});
    t(rbox(0.76,0.09,0.56,0.04), HOLZ_H, {p:[0,0.72,0]}); t(rbox(0.34,0.1,0.26,0.045), CREME, {p:[-0.08,0.8,0]}); t(rbox(0.3,0.07,0.22,0.03), BLAU, {p:[-0.06,0.875,0.01], r:[0,0.2,0]});
    block(x,z,0.56,0.76); fleck(x,z,0.95,1.2); }

  /* ---------- Handtuchstange und Bademantel ---------- */
  { const q=an('links'), u=1.0;   // links: u = -z
    q(zyl(0.022,0.022,1.0,8), GOLD, {p:[u,1.5,0.14], r:[0,0,Math.PI/2], m:'glanz'}); for(const a of [-1,1]) q(rbox(0.05,0.05,0.14,0.015), GOLD, {p:[u+a*0.46,1.5,0.07], m:'glanz'});
    for(const [dx,f] of [[-0.23,BLAU],[0.23,CREME]]){ q(rbox(0.34,0.64,0.055,0.025), f, {p:[u+dx,1.22,0.165]}); q(rbox(0.345,0.05,0.062,0.012), PFIRSICH, {p:[u+dx,1.02,0.165]}); }
    const v=an('vorne'), m=1.55;  // vorne: u = -x
    v(rbox(0.6,0.12,0.06,0.025), HOLZ, {p:[m,1.95,0.04]}); v(zyl(0.025,0.03,0.12,10), GOLD, {p:[m,1.93,0.11], r:[Math.PI/2,0,0], m:'glanz'});
    v(rbox(0.54,0.9,0.14,0.07), ROSE, {p:[m,1.38,0.13]}); v(ring(0.13,0.055,20,8,Math.PI), 0xe7a48c, {p:[m,1.78,0.16]});
    for(const a of [-1,1]){ v(rbox(0.15,0.66,0.13,0.06), ROSE, {p:[m+a*0.32,1.4,0.13], r:[0,0,a*0.13]}); v(rbox(0.07,0.44,0.04,0.018), 0xf2c4ae, {p:[m+a*0.06,1.57,0.205], r:[0,0,a*-0.28]}); }
    v(rbox(0.57,0.08,0.17,0.035), 0xf2c4ae, {p:[m,1.27,0.13]});
    // Regal mit gerollten Tüchern und Fläschchen
    for(const y of [1.55,2.1]){ v(rbox(1.3,0.07,0.28,0.025), HOLZ_H, {p:[-0.9,y,0.14]}); for(const a of [-1,1]) v(rbox(0.05,0.13,0.17,0.018), HOLZ, {p:[-0.9+a*0.5,y-0.09,0.085]}); }
    for(const [du,dy,f] of [[-0.4,0.135,CREME],[-0.12,0.135,SALBEI],[-0.26,0.33,PFIRSICH]]){ v(zyl(0.1,0.1,0.22,20), f, {p:[-0.9+du,1.55+dy,0.15], r:[Math.PI/2,0,0]}); v(ring(0.05,0.012,18,6), HOLZ_H, {p:[-0.9+du,1.55+dy,0.262]}); }
    for(const [du,h,f] of [[0.2,0.24,BLAU],[0.34,0.18,ROSE],[0.47,0.28,WEISS]]){ v(rbox(0.11,h,0.1,0.04), f, {p:[-0.9+du,1.585+h/2,0.15], m:'glanz'}); v(zyl(0.028,0.028,0.05,10), GOLD, {p:[-0.9+du,1.605+h,0.15], m:'glanz'}); } }
  topfpflanze(W.wand.vorne,0.65,2.135,T-0.15,0.8,'blatt',CREME);

  /* ---------- Standspiegel und Pflanzen ---------- */
  { const x=-2.5,z=-2.15,s=stelle(zimmer,x,0,z,0.65);
    s(ring(0.34,0.05,40,10), HOLZ, {p:[0,1.05,0], s:[1,2,1]}); s(zyl(0.33,0.33,0.02,40), 0xcfe6ee, {p:[0,1.05,0], r:[Math.PI/2,0,0], s:[1,1,2], m:'glanz'});
    s(rbox(0.035,0.9,0.006,0.002), 0xffffff, {p:[-0.1,1.2,0.016], r:[0,0,-0.5]});
    for(const a of [-1,1]){ s(zyl(0.028,0.028,1.1,8), HOLZ, {p:[a*0.41,0.55,0]}); s(rbox(0.08,0.06,0.45,0.02), HOLZ_D, {p:[a*0.41,0.03,0]}); }
    rund(x,z,0.45); fleck(x,z,1.1,0.8); }
  farn(-2.65,2.25,0.9);

  fertig();
  return {...W, spawn:{x:-B+1.05, z:0.95, w:Math.PI/2, sw:0.5, sh:0.72, sd:7}, tueren:[{x:-B, z:0.95, n:[-1,0], nach:'wohnen'}]};
}
