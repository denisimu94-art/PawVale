// Das Wohnzimmer. x: links/rechts (-6..6), z: hinten/vorne (-5..5), Meter.
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,ring,dreh,schlauch,stelle,bild,wuerfel} from './bau.js';
import {werk,HOCH,HOLZ,HOLZ_H,HOLZ_D,CREME,PFIRSICH,ROSE,SALBEI,BLAU,GRUEN,GRUEN_H,TON,GOLD} from './werk.js';

const B=6, T=5;          // halbe Breite, halbe Tiefe

export function baueRaum(scene){
  const W = werk(scene, B, T);
  const {zimmer, wand, block, rund, fleck, seiten, an, fenster, knochen, topfpflanze, farn, ente, gartenM} = W;

  /* ---------- Dielenboden ---------- */
  const dielen = bild(1024,1024,(c,w,h)=>{
    c.fillStyle='#b97d4e'; c.fillRect(0,0,w,h);
    const br=128;
    for(let i=0;i<8;i++){ let y=-wuerfel()*500;
      while(y<h){ const l=360+wuerfel()*380, hell=Math.floor(wuerfel()*22)-11;
        c.fillStyle=`rgb(${190+hell},${131+hell},${82+hell*0.8})`; c.fillRect(i*br,y,br,l);
        for(let k=0;k<16;k++){ c.strokeStyle=`rgba(110,66,32,${0.05+wuerfel()*0.11})`; c.lineWidth=1+wuerfel()*2.5; const x=i*br+8+wuerfel()*(br-16); c.beginPath(); c.moveTo(x,y); c.bezierCurveTo(x+wuerfel()*14-7,y+l*0.33,x+wuerfel()*14-7,y+l*0.66,x+wuerfel()*8-4,y+l); c.stroke(); }
        c.fillStyle='rgba(90,52,26,.55)'; c.fillRect(i*br,y,br,3); y+=l; }
      c.fillStyle='rgba(90,52,26,.5)'; c.fillRect(i*br,0,3,h); c.fillStyle='rgba(255,226,190,.25)'; c.fillRect(i*br+3,0,2,h); }
  },{wdh:[3,2.5]});
  const boden=new THREE.Mesh(new THREE.PlaneGeometry(B*2,T*2), new THREE.MeshStandardMaterial({map:dielen, roughness:0.62}));
  boden.rotation.x=-Math.PI/2; boden.receiveShadow=true; zimmer.add(boden);
  teil(zimmer, rbox(B*2+0.5,0.3,T*2+0.5,0.06), HOLZ_D, {p:[0,-0.17,0]});

  /* ---------- Teppich ---------- */
  const teppichT = bild(1024,760,(c,w,h)=>{
    c.fillStyle='#f1e3cc'; c.fillRect(0,0,w,h);
    const blume=(x,y,r,a,m='#f6d9a8')=>{ for(let i=0;i<6;i++){ const t=i/6*Math.PI*2; c.fillStyle=a; c.beginPath(); c.ellipse(x+Math.cos(t)*r*.62,y+Math.sin(t)*r*.62,r*.5,r*.32,t,0,7); c.fill(); } c.fillStyle=m; c.beginPath(); c.arc(x,y,r*.3,0,7); c.fill(); };
    const rahmen=(e,f,b)=>{ c.strokeStyle=f; c.lineWidth=b; c.strokeRect(e,e,w-2*e,h-2*e); };
    rahmen(22,'#dc9b7d',20); rahmen(70,'#e6b095',56); rahmen(112,'#dc9b7d',10);
    for(let x=80;x<w-60;x+=72){ blume(x,70,22,'#f4e6d2'); blume(x,h-70,22,'#f4e6d2'); }
    for(let y=146;y<h-120;y+=72){ blume(70,y,22,'#f4e6d2'); blume(w-70,y,22,'#f4e6d2'); }
    const mx=w/2,my=h/2;
    for(const [r,f] of [[250,'#e6b095'],[215,'#f1e3cc'],[170,'#a9bfb0'],[150,'#f6ecda'],[90,'#e6b095'],[70,'#f6ecda']]){ c.fillStyle=f; c.beginPath(); for(let i=0;i<=64;i++){ const t=i/64*Math.PI*2, z=r*(1+0.09*Math.cos(t*8)); c[i?'lineTo':'moveTo'](mx+Math.cos(t)*z*1.35,my+Math.sin(t)*z); } c.fill(); }
    blume(mx,my,56,'#dc8f70');
    for(let i=0;i<8;i++){ const t=i/8*Math.PI*2; blume(mx+Math.cos(t)*165,my+Math.sin(t)*122,24,'#dc9b7d'); }
    for(const [x,y] of [[200,200],[w-200,200],[200,h-200],[w-200,h-200]]){ blume(x,y,48,'#dc9b7d'); blume(x+58,y,20,'#9bb59a'); blume(x-58,y,20,'#9bb59a'); blume(x,y+54,20,'#e8b56f'); blume(x,y-54,20,'#e8b56f'); }
    for(let i=0;i<9000;i++){ c.fillStyle=wuerfel()<0.5?'rgba(255,255,255,.22)':'rgba(130,90,60,.08)'; c.fillRect(wuerfel()*w,wuerfel()*h,3,3); }
  });
  const teppich=new THREE.Mesh(new THREE.PlaneGeometry(6.2,4.5), new THREE.MeshStandardMaterial({map:teppichT, roughness:0.97}));
  teppich.rotation.x=-Math.PI/2; teppich.position.set(0.5,0.022,-0.2); teppich.receiveShadow=true; zimmer.add(teppich);

  /* ---------- Wände mit Holzleisten ---------- */
  fenster('links', -1.6, 1.75, 1.7, 1.5, false);   // über dem Hundebett (z=+1.6)
  fenster('hinten', 2.6, 1.8, 2.4, 1.6, true);     // hinter der Couch
  fenster('rechts', -2.4, 1.8, 1.5, 1.4, true);
  fenster('vorne', 1.2, 1.8, 2.0, 1.4, true);

  // Glastür
  { const q=an('hinten'), s=seiten.hinten, u=-0.9;
    const g=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.2),gartenM); g.position.set(...s.o(u,1.22,0.012)); s.w.add(g);
    for(const dx of [-0.62,0.62]) q(rbox(0.16,2.52,0.14,0.03), HOLZ, {p:[u+dx,1.26,0.04]});
    q(rbox(1.42,0.16,0.14,0.03), HOLZ, {p:[u,2.48,0.04]});
    for(const dx of [-0.5,0.5]) q(rbox(0.12,2.36,0.08,0.02), HOLZ_H, {p:[u+dx,1.2,0.05]});
    for(const y of [0.2,0.62,1.2,1.78,2.34]) q(rbox(1.1,y<0.7?0.14:0.07,0.07,0.02), HOLZ_H, {p:[u,y,0.05]});
    q(rbox(1.0,0.34,0.05,0.02), HOLZ_H, {p:[u,0.42,0.04]}); q(rbox(0.05,1.72,0.06,0.02), HOLZ_H, {p:[u,1.48,0.05]});
    q(kugel(0.045), 0xd9b25a, {p:[u+0.42,1.12,0.13], m:'glanz'}); q(rbox(0.17,0.035,0.035,0.015), 0xd9b25a, {p:[u+0.35,1.12,0.15], m:'glanz'});
    teil(zimmer, rbox(1.1,0.04,0.55,0.015), SALBEI, {p:[u,0.03,-T+0.42]}); }

  /* ---------- Couch mit Kissen ---------- */
  const muster=(grund,f,art)=>bild(256,256,(c,w)=>{ c.fillStyle=grund; c.fillRect(0,0,w,w); c.strokeStyle=f; c.fillStyle=f; c.lineWidth=5;
    if(art==='raute') for(let i=-8;i<9;i++){ c.beginPath(); c.moveTo(i*64,0); c.lineTo(i*64+w,w); c.stroke(); c.beginPath(); c.moveTo(i*64,w); c.lineTo(i*64+w,0); c.stroke(); }
    else for(let x=32;x<w;x+=64) for(let y=32;y<w;y+=64){ for(let k=0;k<4;k++){ const a=k*1.571; c.beginPath(); c.ellipse(x+Math.cos(a)*11,y+Math.sin(a)*11,10,6,a,0,7); c.fill(); } } });
  function kissen(x,y,z,w,kipp,tex){ const g=new THREE.SphereGeometry(0.33,24,18); const p=g.attributes.position;
    for(let i=0;i<p.count;i++){ const a=p.getX(i)/0.33,b=p.getY(i)/0.33,c=p.getZ(i)/0.33;
      const q=(v)=>Math.sign(v)*Math.pow(Math.abs(v),0.45); p.setXYZ(i,q(a)*0.29*(1-0.06*(1-b*b)),q(b)*0.29*(1-0.06*(1-a*a)),c*0.13*(1-0.55*Math.max(a*a,b*b))); }
    g.computeVertexNormals();
    const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)*1.7+0.5,p.getY(i)*1.7+0.5);
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:0.95})); m.position.set(x,y,z); m.rotation.order='YXZ'; m.rotation.set(kipp,w,0); m.castShadow=true; zimmer.add(m); }
  const kRaute=muster('#e59a6c','#f8dcc0','raute'), kBlume=muster('#f6e8d2','#dd9569','blume'), kGruen=muster('#a9c2a4','#f2ecd8','blume');
  function sofa(x,z,w,breite,sitze){ const t=stelle(zimmer,x,0,z,w), f=0xeadcc4, fh=0xf2e6d1;
    for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.06,0.04,0.14,10), HOLZ_D, {p:[a*(breite/2-0.14),0.07,b*0.36]});
    t(rbox(breite,0.3,0.98,0.1), f, {p:[0,0.28,0]});
    t(rbox(breite,0.78,0.3,0.14), f, {p:[0,0.66,-0.36]});
    for(const a of [-1,1]){ t(rbox(0.3,0.42,0.98,0.13), f, {p:[a*(breite/2-0.14),0.52,0]}); t(zyl(0.16,0.16,0.98,18), fh, {p:[a*(breite/2-0.14),0.7,0], r:[Math.PI/2,0,0]}); t(kugel(0.16,18,10), fh, {p:[a*(breite/2-0.14),0.7,0.49], s:[1,1,0.3]}); }
    const sw=(breite-0.58)/sitze;
    for(let i=0;i<sitze;i++){ const u=-(breite-0.58)/2+sw*(i+0.5);
      t(rbox(sw-0.015,0.2,0.7,0.09), fh, {p:[u,0.52,0.12]}); t(rbox(sw-0.02,0.5,0.22,0.1), fh, {p:[u,0.86,-0.19], r:[-0.14,0,0]}); }
  }
  sofa(2.6,-4.35,0,2.9,2); block(2.6,-4.35,2.9,1.05); fleck(2.6,-4.3,3.6,1.8);
  kissen(1.62,0.92,-4.3,0.25,-0.22,kRaute); kissen(2.15,0.87,-4.2,-0.1,-0.28,kBlume); kissen(3.62,0.91,-4.3,-0.25,-0.22,kRaute);
  // Sessel
  sofa(4.85,-2.0,-Math.PI/2,1.55,1); block(4.85,-2.0,1.05,1.55); fleck(4.85,-2.0,1.8,2.2);
  kissen(4.95,0.9,-2.0,-Math.PI/2,-0.25,kGruen);

  /* ---------- Couchtisch ---------- */
  { const x=2.5,z=-2.6,t=stelle(zimmer,x,0,z);
    t(rbox(1.7,0.09,0.85,0.035), HOLZ_H, {p:[0,0.5,0]}); t(rbox(1.5,0.05,0.68,0.02), HOLZ, {p:[0,0.17,0]});
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.1,0.48,0.1,0.025), HOLZ, {p:[a*0.73,0.24,b*0.32]});
    t(rbox(0.42,0.05,0.3,0.01), SALBEI, {p:[-0.35,0.22,0], r:[0,0.15,0]}); t(rbox(0.38,0.05,0.28,0.01), PFIRSICH, {p:[-0.34,0.27,0], r:[0,-0.08,0]});
    t(rbox(0.46,0.06,0.33,0.012), CREME, {p:[0.33,0.575,0.03], r:[0,-0.25,0]}); t(rbox(0.47,0.012,0.34,0.005), SALBEI, {p:[0.33,0.611,0.03], r:[0,-0.25,0]});
    for(let i=0;i<4;i++) t(kugel(0.022,8,6), [PFIRSICH,GRUEN_H,BLAU,TON][i], {p:[0.22+i*0.07,0.62,0.02+i*0.018], s:[1,0.2,1]});
    topfpflanze(zimmer,x-0.42,0.545,z,0.8,'blatt',CREME);
    block(x,z,1.7,0.85); fleck(x,z,2.2,1.35,0.03); }

  /* ---------- Hundebett (Karostoff) ---------- */
  { const karo=bild(256,256,(c,w)=>{ c.fillStyle='#f7e7d0'; c.fillRect(0,0,w,w); c.fillStyle='rgba(227,138,86,.5)'; for(let i=0;i<w;i+=64){ c.fillRect(i,0,32,w); c.fillRect(0,i,w,32); } },{wdh:[10,3]});
    const x=-4.75,z=1.6, m=new THREE.MeshStandardMaterial({map:karo,roughness:0.95});
    const wulst=new THREE.Mesh(dreh([[0.5,0.02],[0.68,0.03],[0.77,0.13],[0.76,0.27],[0.68,0.36],[0.57,0.36],[0.5,0.28],[0.47,0.14],[0.47,0.06]],48),m);
    const p=wulst.geometry.attributes.position; // vorne (zum Zimmer) ist der Rand tiefer
    for(let i=0;i<p.count;i++){ const px=p.getX(i),pz=p.getZ(i),r=Math.hypot(px,pz)||1, vorn=Math.max(0,px/r); if(p.getY(i)>0.12) p.setY(i,0.12+(p.getY(i)-0.12)*(1-0.6*Math.pow(vorn,6))); }
    wulst.geometry.computeVertexNormals(); wulst.position.set(x,0,z); wulst.castShadow=wulst.receiveShadow=true; zimmer.add(wulst);
    const t=stelle(zimmer,x,0,z);
    t(zyl(0.53,0.55,0.13,40), 0xf4dcc4, {p:[0,0.075,0]});
    t(kugel(0.45,28,14), 0xf0c4a2, {p:[0.05,0.12,0.02], s:[1,0.16,0.95]});
    knochen(zimmer,x-0.06,0.25,z-0.04,1.2,1.4);
    rund(x,z,0.72); fleck(x,z,2,2); }

  /* ---------- Pflegeschrank mit Bürste, Kamm, Shampoo, Handtüchern, Radio ---------- */
  { const x=-5.55,z=-1.7,t=stelle(zimmer,x,0,z,Math.PI/2);  // lokal: x entlang der Wand, +z ins Zimmer
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.11,0.14,0.11,0.025), HOLZ_D, {p:[a*1.0,0.07,b*0.26]});
    t(rbox(2.2,0.1,0.68,0.035), HOLZ_H, {p:[0,0.86,0]}); t(rbox(2.14,0.1,0.64,0.03), HOLZ, {p:[0,0.19,0]});
    t(rbox(2.1,0.6,0.05,0.015), HOLZ_D, {p:[0,0.52,-0.29]});
    for(const u of [-1.02,-0.34,0.34,1.02]) t(rbox(0.08,0.62,0.62,0.02), HOLZ, {p:[u,0.52,0]});
    t(rbox(0.6,0.05,0.6,0.015), HOLZ, {p:[0,0.52,0]});
    for(const u of [-0.68,0.68]){ t(rbox(0.56,0.42,0.5,0.06), 0xc8955f, {p:[u,0.46,0.07]});
      for(let i=0;i<5;i++) t(rbox(0.575,0.03,0.515,0.012), 0xdcae75, {p:[u,0.3+i*0.085,0.07]}); t(rbox(0.16,0.05,0.04,0.015), 0x6f4a2e, {p:[u,0.6,0.33]}); }
    for(let i=0;i<3;i++) t(rbox(0.46-i*0.01,0.08,0.42,0.035), [CREME,PFIRSICH,CREME][i], {p:[0,0.29+i*0.083,0.05]});
    t(zyl(0.13,0.13,0.17,20), BLAU, {p:[-0.1,0.63,0]}); t(zyl(0.14,0.14,0.04,20), 0x6d9aab, {p:[-0.1,0.73,0]}); t(zyl(0.09,0.09,0.13,16), TON, {p:[0.17,0.61,0.06]});
    // Bürste und Kamm
    t(rbox(0.3,0.06,0.17,0.028), BLAU, {p:[0.78,0.94,0.1], r:[0,0.2,0], m:'glanz'}); t(rbox(0.26,0.04,0.06,0.018), BLAU, {p:[0.52,0.935,0.15], r:[0,0.2,0], m:'glanz'});
    for(let i=0;i<6;i++) for(let k=0;k<4;k++) t(zyl(0.006,0.006,0.06,5), 0xb9c2c8, {p:[0.68+i*0.042+(k-1.5)*0.006,0.995,0.1-i*0.008+(k-1.5)*0.034], m:'glanz'});
    t(rbox(0.46,0.035,0.05,0.012), BLAU, {p:[0.36,0.93,-0.1], m:'glanz'});
    for(let i=0;i<13;i++) t(rbox(0.012,0.02,0.07,0.004), 0xb9c2c8, {p:[0.2+i*0.027,0.928,-0.045], m:'glanz'});
    // Shampoo mit Pumpe und Pfote
    t(rbox(0.2,0.34,0.16,0.07), 0xf2c890, {p:[0.02,1.08,-0.12], m:'glanz'}); t(zyl(0.045,0.05,0.07,12), CREME, {p:[0.02,1.28,-0.12]}); t(zyl(0.014,0.014,0.08,8), CREME, {p:[0.02,1.34,-0.12]}); t(rbox(0.1,0.028,0.035,0.012), CREME, {p:[0.05,1.385,-0.12]});
    t(rbox(0.14,0.14,0.01,0.004), CREME, {p:[0.02,1.07,-0.04]}); t(kugel(0.026,10,8), TON, {p:[0.02,1.05,-0.033], s:[1.2,1,0.3]});
    for(let i=0;i<3;i++) t(kugel(0.012,8,6), TON, {p:[-0.012+i*0.032,1.09+(i===1?0.012:0),-0.033], s:[1,1,0.4]});
    for(let i=0;i<2;i++) t(rbox(0.46,0.09,0.36,0.04), i?CREME:0xf0ddc0, {p:[-0.36,0.955+i*0.09,-0.02], r:[0,i*0.08,0]});
    // Radio
    t(rbox(0.56,0.36,0.22,0.06), HOLZ_H, {p:[-0.82,1.09,-0.05]}); t(rbox(0.5,0.27,0.02,0.008), CREME, {p:[-0.82,1.08,0.062]});
    for(const a of [-1,1]){ t(ring(0.088,0.014,24,8), 0xb9c2c8, {p:[-0.82+a*0.14,1.05,0.075], m:'glanz'}); t(zyl(0.08,0.08,0.012,20), 0x6d5c50, {p:[-0.82+a*0.14,1.05,0.07], r:[Math.PI/2,0,0]}); }
    t(rbox(0.3,0.05,0.012,0.004), BLAU, {p:[-0.82,1.19,0.076]}); t(schlauch([[-1.04,1.27,-0.05],[-1.02,1.37,-0.05],[-0.62,1.37,-0.05],[-0.6,1.27,-0.05]],0.016,20,8), 0xb9c2c8, {m:'glanz'});
    t(zyl(0.006,0.006,0.6,6), 0xb9c2c8, {p:[-0.82,1.5,-0.1], r:[0,0,0.9], m:'glanz'});
    block(x,z,0.72,2.22); fleck(x+0.05,z,1.3,2.8); }

  /* ---------- Leinen am Haken (linke Wand) ---------- */
  { const q=an('links'), u=0.2;  // z = -0.2
    q(rbox(1.0,0.2,0.07,0.025), HOLZ, {p:[u,2.2,0.035]});
    for(const [dx,f,l] of [[-0.3,0xc8674a,1.05],[0.28,0x8a5a3a,0.85]]){
      q(zyl(0.03,0.035,0.14,10), HOLZ_H, {p:[u+dx,2.19,0.13], r:[Math.PI/2,0,0]});
      q(schlauch([[u+dx,2.21,0.15],[u+dx-0.12,2.02,0.15],[u+dx-0.09,1.72,0.14],[u+dx+0.04,1.7,0.14],[u+dx+0.1,1.96,0.15],[u+dx+0.01,2.21,0.17]],0.022,40,7), f);
      q(schlauch([[u+dx,2.2,0.17],[u+dx+0.03,1.8,0.16],[u+dx+0.02,2.19-l,0.12]],0.022,30,7), f);
      q(rbox(0.06,0.09,0.035,0.012), 0xb9c2c8, {p:[u+dx+0.02,2.15-l,0.12], m:'glanz'}); q(ring(0.034,0.011,16,6), 0xb9c2c8, {p:[u+dx+0.02,2.07-l,0.12], m:'glanz'}); }
  }

  /* ---------- Regale mit Fotos ---------- */
  const foto=(fell,ohr)=>bild(160,200,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#dcecc8'); g.addColorStop(1,'#a8c886'); c.fillStyle=g; c.fillRect(0,0,w,h);
    const e=(x,y,rx,ry,f,a=0)=>{ c.fillStyle=f; c.beginPath(); c.ellipse(x,y,rx,ry,a,0,7); c.fill(); };
    e(80,190,52,48,fell); e(80,100,50,46,fell); e(34,100,17,36,ohr,0.3); e(126,100,17,36,ohr,-0.3); e(80,122,27,20,'#fbf2e2'); e(60,92,7,9,'#3a2418'); e(100,92,7,9,'#3a2418'); e(62,89,2.5,2.5,'#fff'); e(102,89,2.5,2.5,'#fff'); e(80,113,10,7,'#3a2418'); e(80,134,8,9,'#f08a92'); });
  const rahmen=(seite,u,y,w,h,tex)=>{ const q=an(seite), s=seiten[seite];
    q(rbox(w+0.08,h+0.08,0.05,0.018), HOLZ, {p:[u,y,0.09]});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:0.8})); m.position.set(...s.o(u,y,0.118)); m.rotation.y=s.a; s.w.add(m); };
  const brett=(seite,u,y,w)=>{ const q=an(seite); q(rbox(w,0.08,0.3,0.025), HOLZ_H, {p:[u,y,0.15]}); for(const a of [-1,1]) q(rbox(0.06,0.14,0.18,0.02), HOLZ, {p:[u+a*(w/2-0.15),y-0.09,0.09]}); };
  brett('hinten',-4.1,2.2,1.5); rahmen('hinten',-4.4,2.49,0.34,0.42,foto('#e8b878','#c98f52')); rahmen('hinten',-3.8,2.43,0.38,0.3,foto('#f4ead8','#c9935e'));
  brett('hinten',-4.1,1.45,1.5); rahmen('hinten',-4.45,1.71,0.34,0.36,foto('#d99a5c','#f4ead8'));
  topfpflanze(wand.hinten,-3.9,1.49,-T+0.16,0.6,'blatt',CREME); topfpflanze(wand.hinten,-3.6,1.49,-T+0.17,0.85,'blume');
  /* ---------- Hängepflanze ---------- */
  { const x=0.55,z=-4.55,t=stelle(zimmer,x,0,z);
    for(let i=0;i<3;i++){ const a=i*2.094; t(schlauch([[0,3.05,0],[Math.cos(a)*0.15,2.45,Math.sin(a)*0.15]],0.008,2,5), 0xcbb08a); }
    t(dreh([[0,2.24],[0.11,2.25],[0.18,2.43],[0.17,2.46],[0,2.42]],20), TON);
    for(let s=0;s<6;s++){ const a=s*1.1, l=0.45+wuerfel()*0.75, p=[[Math.cos(a)*0.1,2.45,Math.sin(a)*0.1],[Math.cos(a)*0.24,2.44,Math.sin(a)*0.24],[Math.cos(a)*0.27,2.45-l,Math.sin(a)*0.27]];
      const k=new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(...v))); t(schlauch(p,0.008,16,4), GRUEN);
      for(let i=1;i<11;i++){ const v=k.getPoint(i/11); t(kugel(0.055,8,6), i%2?GRUEN:GRUEN_H, {p:[v.x+(i%2?0.03:-0.03),v.y,v.z], r:[0.5,a+i,0.7], s:[1.1,0.3,0.85]}); } } }
  farn(-2.35,-4.45,0.95);
  farn(5.45,-4.45,0.9);
  topfpflanze(wand.links,-B+0.14,0.93,1.6+0.45,1.0,'blume');

  /* ---------- Spielzeug: Korb und Kiste ---------- */
  const ball=(x,y,z,r,f,naht=0xfff4e0)=>{ const t=stelle(zimmer,x,y,z,wuerfel()*6); t(kugel(r,22,16), f); t(ring(r*0.98,r*0.07,28,5), naht, {r:[0.7,0.3,0]}); };
  const tau=(x,y,z,w)=>{ const t=stelle(zimmer,x,y,z,w), f=[0xe99a62,0xf4ead2,0x8fb59c];
    for(let k=0;k<3;k++){ const p=[]; for(let i=0;i<=16;i++){ const u=i/16, a=u*14+k*2.094; p.push([-0.3+u*0.6,0.055+Math.sin(a)*0.028,Math.cos(a)*0.028]); } t(schlauch(p,0.028,48,6), f[k]); }
    for(const s of [-1,1]){ t(kugel(0.078,14,10), 0xe99a62, {p:[s*0.32,0.07,0]}); t(ring(0.062,0.022,18,6), 0x8fb59c, {p:[s*0.32,0.07,0], r:[0,Math.PI/2,0.4]}); for(let i=0;i<5;i++) t(zyl(0.008,0.014,0.14,5), f[i%3], {p:[s*0.43,0.05+(i%2)*0.02,(i-2)*0.022], r:[0,(i-2)*0.22*-s,Math.PI/2]}); } };
  { const x=5.35,z=0.9,t=stelle(zimmer,x,0,z,-Math.PI/2);  // Spielzeugkiste, offen
    t(rbox(1.2,0.08,0.62,0.02), HOLZ, {p:[0,0.08,0]});
    for(const b of [-1,1]) t(rbox(1.2,0.48,0.07,0.025), HOLZ_H, {p:[0,0.33,b*0.29]});
    for(const a of [-1,1]) t(rbox(0.08,0.52,0.66,0.025), HOLZ, {p:[a*0.6,0.33,0]});
    t(rbox(1.24,0.56,0.07,0.03), PFIRSICH, {p:[0,0.84,-0.4], r:[-0.22,0,0]}); t(rbox(1.1,0.42,0.02,0.008), CREME, {p:[0,0.84,-0.36], r:[-0.22,0,0]});
    for(let i=-2;i<=2;i++) t(kugel(0.05,10,8), [ROSE,SALBEI,0xf0c46a,SALBEI,ROSE][i+2], {p:[i*0.2,0.34,0.33], s:[1,1,0.3]});
    ball(x-0.04,0.55,z-0.3,0.18,0x86b4c4); ball(x,0.5,z+0.12,0.14,0xd9685a); ente(x-0.08,0.45,z+0.38,-1.9,0.9); knochen(zimmer,x-0.02,0.66,z-0.02,0.9,1.3,0xefe0c4,0.8);
    teil(zimmer, rbox(0.55,0.25,1.05,0.1), CREME, {p:[x,0.25,z]});
    block(x,z,0.7,1.24); fleck(x,z,1.3,1.9); }
  tau(0.9,0.02,2.35,0.6);
  ball(-2.9,0.17,1.9,0.14,0xd9685a);
  { const t=stelle(zimmer,3.3,0,2.3,-0.5); // Holzspielzeug
    t(zyl(0.1,0.1,0.55,14), 0x9a6a42, {p:[0,0.12,0], r:[0,0,Math.PI/2]}); for(const s of [-1,1]) t(zyl(0.082,0.082,0.012,14), 0xd8ae7c, {p:[s*0.28,0.12,0], r:[0,0,Math.PI/2]});
    t(zyl(0.045,0.05,0.22,9), 0x9a6a42, {p:[0.06,0.17,0.1], r:[1.15,0,0.3]}); t(zyl(0.04,0.045,0.18,9), 0x9a6a42, {p:[-0.1,0.19,-0.07], r:[-0.8,0,-0.2]}); }

  /* ---------- Parcours-Tunnel und Hürde zum Üben ---------- */
  { const x=2.55,z=0.9,w=-0.55,t=stelle(zimmer,x,0,z,w), y=0.45, r=0.37;
    t(zyl(r,r,1.4,32,true), 0xf0dcb8, {p:[0,y,0], r:[0,0,Math.PI/2], m:'doppelt'});
    for(const u of [-0.7,-0.25,0.25,0.7]) t(ring(r,Math.abs(u)>0.5?0.055:0.022,36,8), Math.abs(u)>0.5?PFIRSICH:HOLZ_H, {p:[u,y,0], r:[0,Math.PI/2,0]});
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; for(const u of [-0.7,0.7]) t(ring(r,0.06,8,6,0.3), SALBEI, {p:[u,y,0], r:[a,Math.PI/2,0]}); }
    for(const u of [-0.55,0.55]) for(const b of [-1,1]) t(rbox(0.08,0.3,0.08,0.025), HOLZ, {p:[u,0.13,b*0.29], r:[b*-0.3,0,0]});
    for(const u of [-0.45,0,0.45]) rund(x+u*Math.cos(w),z-u*Math.sin(w),0.42); fleck(x,z,2,1.6,0.032); }
  { const x=-2.3,z=-0.7,t=stelle(zimmer,x,0,z,0.5);
    for(const a of [-1,1]){ t(rbox(0.1,0.62,0.1,0.03), HOLZ_H, {p:[a*0.6,0.31,0]}); t(rbox(0.12,0.06,0.45,0.02), HOLZ, {p:[a*0.6,0.03,0]}); t(kugel(0.07,12,9), PFIRSICH, {p:[a*0.6,0.66,0]}); }
    for(let i=0;i<8;i++) t(zyl(0.035,0.035,0.15,10), i%2?CREME:ROSE, {p:[-0.525+i*0.15,0.34,0], r:[0,0,Math.PI/2]});
    for(const a of [-0.6,0,0.6]) rund(x+a*Math.cos(0.5),z-a*Math.sin(0.5),a?0.16:0.2); fleck(x,z,1.7,0.9,0.03); }

  /* ---------- Bücherregal ---------- */
  { const x=5.7,z=-0.55,t=stelle(zimmer,x,0,z,-Math.PI/2);
    for(const a of [-1,1]) t(rbox(0.09,2.0,0.44,0.025), HOLZ, {p:[a*0.62,1.0,0]});
    t(rbox(1.24,1.96,0.04,0.012), HOLZ_D, {p:[0,1.0,-0.19]});
    for(const y of [0.08,0.56,1.04,1.52,1.98]) t(rbox(1.34,0.07,0.46,0.022), HOLZ_H, {p:[0,y,0.005]});
    const bf=[PFIRSICH,SALBEI,BLAU,CREME,ROSE,0xe8c06a,0xa98bb0];
    for(const y of [0.595,1.075]){ let u=-0.55; while(u<0.3){ const bw=0.055+wuerfel()*0.05, bh=0.27+wuerfel()*0.12; t(rbox(bw,bh,0.28,0.012), bf[Math.floor(wuerfel()*7)], {p:[u+bw/2,y+bh/2,0]}); u+=bw+0.008; } }
    topfpflanze(zimmer,5.68,0.595,-0.1,0.7,'blume'); topfpflanze(zimmer,5.68,1.555,-0.95,0.75,'blatt',CREME);
    for(const u of [-0.3,0.25]){ t(rbox(0.46,0.3,0.34,0.05), 0xd6a86c, {p:[u,0.27,0.02]}); t(rbox(0.47,0.035,0.35,0.012), 0xb47f48, {p:[u,0.36,0.02]}); }
    t(rbox(0.34,0.09,0.26,0.02), BLAU, {p:[0.25,1.6,0]}); t(kugel(0.11,16,12), PFIRSICH, {p:[0.25,1.75,0]});
    block(x,z,0.46,1.34); fleck(x-0.05,z,1,1.9); }

  /* ---------- Kleiderschrank und Spiegel (für die Klamotten, die man sich verdient) ---------- */
  { const x=-5.5,z=-4.0,t=stelle(zimmer,x,0,z,Math.PI/2);
    for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.07,10,8), HOLZ_D, {p:[a*0.5,0.06,b*0.22]});
    t(rbox(1.2,1.95,0.6,0.05), HOLZ_H, {p:[0,1.08,0]}); t(rbox(1.32,0.12,0.7,0.04), HOLZ, {p:[0,2.1,0]}); t(ring(0.34,0.05,24,8,Math.PI), HOLZ, {p:[0,2.14,0.2], s:[1.4,0.55,1]});
    for(const a of [-1,1]){ t(rbox(0.52,1.55,0.05,0.022), 0xd9ab78, {p:[a*0.28,1.2,0.3]}); t(rbox(0.36,1.3,0.03,0.014), HOLZ_H, {p:[a*0.28,1.2,0.325]}); t(kugel(0.035,10,8), 0xd9b25a, {p:[a*0.07,1.15,0.36], m:'glanz'}); }
    t(rbox(1.04,0.24,0.05,0.022), 0xd9ab78, {p:[0,0.28,0.3]}); t(kugel(0.035,10,8), 0xd9b25a, {p:[0,0.28,0.345], m:'glanz'});
    block(x,z,0.66,1.3); fleck(x+0.05,z,1.3,1.9);
  }

  /* ---------- Stehlampe ---------- */
  { const x=0.75,z=-3.95,t=stelle(zimmer,x,0,z);
    t(zyl(0.2,0.23,0.06,24), HOLZ_D, {p:[0,0.03,0]}); t(zyl(0.025,0.025,1.45,10), HOLZ, {p:[0,0.78,0]});
    const schirm=new THREE.Mesh(zyl(0.2,0.33,0.36,28,true), new THREE.MeshStandardMaterial({color:0xfff0d4,emissive:0xffd79a,emissiveIntensity:0.45,roughness:0.9,side:THREE.DoubleSide})); schirm.position.set(x,1.62,z); zimmer.add(schirm);
    t(ring(0.33,0.014,32,6), PFIRSICH, {p:[0,1.44,0], r:[Math.PI/2,0,0]}); t(ring(0.2,0.012,24,6), PFIRSICH, {p:[0,1.8,0], r:[Math.PI/2,0,0]});
    rund(x,z,0.24); fleck(x,z,0.8,0.8); }

  /* ---------- Türen: Bad (rechts), Küche (links), Schlafzimmer (vorne) ---------- */
  W.tuer('rechts', 3.55);
  teil(zimmer, rbox(0.6,0.03,1.15,0.012), PFIRSICH, {p:[B-0.45,0.025,3.55]});
  W.tuer('links', -3.75, 'kueche');        // Welt: z = 3.75
  teil(zimmer, rbox(0.6,0.03,1.15,0.012), SALBEI, {p:[-B+0.45,0.025,3.75]});
  W.tuer('vorne', -2.9, 'schlaf');         // Welt: x = 2.9
  teil(zimmer, rbox(1.15,0.03,0.6,0.012), ROSE, {p:[2.9,0.025,T-0.45]});

  fertig();
  const spawns={                            // wo du stehst, je nachdem woher du kommst
    bad:   {x:B-1.05, z:3.55, w:-Math.PI/2, sw:-0.85, sh:0.55, sd:7},
    kueche:{x:-B+1.05, z:3.75, w:Math.PI/2, sw:0.85, sh:0.55, sd:7},
    schlaf:{x:2.9, z:T-1.05, w:Math.PI, sw:2.5, sh:0.55, sd:7}};
  return {...W, spawns, spawn:spawns.bad, knoepfe:['sitz','ball','koerbchen'],
    tueren:[{x:B, z:3.55, n:[1,0], nach:'bad'}, {x:-B, z:3.75, n:[-1,0], nach:'kueche'}, {x:2.9, z:T, n:[0,1], nach:'schlaf'}]};
}
