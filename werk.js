// Gemeinsames Werkzeug für alle Zimmer: Wände, Fenster, Schatten, Pflanzen
import * as THREE from 'three';
import {teil,rbox,zyl,kugel,ring,dreh,schlauch,stelle,bild,wuerfel} from './bau.js';

export const HOCH=3.1;
export const HOLZ=0xb9804f, HOLZ_H=0xcf9a66, HOLZ_D=0x96613a, CREME=0xf3e7d4, WAND=0xfcf2de, PFIRSICH=0xe8a57c, ROSE=0xd98a6c, SALBEI=0x9bb59a, BLAU=0x86b4c4, GRUEN=0x6f9e54, GRUEN_H=0x8dbb65, TON=0xc97b52, GOLD=0xd9b25a;

export function werk(scene, B, T, wandFarbe=WAND){
  const haus = new THREE.Group(); scene.add(haus);
  const zimmer = new THREE.Group(); haus.add(zimmer);
  const hindernisse = [];
  const block = (x,z,w,d) => hindernisse.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
  const rund = (x,z,r) => hindernisse.push({x,z,r});

  // Wände: jede eine eigene Gruppe, damit sie verschwinden kann, wenn die Kamera dahinter ist
  const wand = {hinten:new THREE.Group(), vorne:new THREE.Group(), links:new THREE.Group(), rechts:new THREE.Group()};
  Object.values(wand).forEach(g=>haus.add(g));

  /* ---------- weiche Bodenschatten ---------- */
  const fleckT = bild(128,128,(c)=>{ const g=c.createRadialGradient(64,64,8,64,64,63); g.addColorStop(0,'rgba(90,50,25,.42)'); g.addColorStop(.65,'rgba(90,50,25,.22)'); g.addColorStop(1,'rgba(90,50,25,0)'); c.fillStyle=g; c.fillRect(0,0,128,128); });
  const fleckM = new THREE.MeshBasicMaterial({map:fleckT, transparent:true, depthWrite:false});
  const fleck = (x,z,w,d,y=0.012) => { const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),fleckM); m.rotation.x=-Math.PI/2; m.position.set(x,y,z); m.renderOrder=1; zimmer.add(m); };

  const gartenT = bild(512,512,(c,w,h)=>{
    let g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#cfeaf7'); g.addColorStop(.55,'#f4f7e4'); g.addColorStop(1,'#b8d68c'); c.fillStyle=g; c.fillRect(0,0,w,h);
    const busch=(x,y,r,f)=>{ c.fillStyle=f; for(let i=0;i<14;i++){ c.beginPath(); c.arc(x+(wuerfel()-.5)*r*1.7,y+(wuerfel()-.5)*r,r*(.35+wuerfel()*.3),0,7); c.fill(); } };
    busch(90,200,90,'#b5d68e'); busch(400,170,110,'#c4e09c'); busch(250,260,80,'#a6cc84');
    c.fillStyle='#ead3ae'; for(let x=0;x<w;x+=36){ c.beginPath(); c.roundRect(x+3,290,29,130,[14,14,2,2]); c.fill(); }
    c.fillStyle='#d9bd93'; c.fillRect(0,330,w,9); c.fillRect(0,385,w,9);
    busch(60,440,70,'#8dbb65'); busch(230,465,75,'#9cc670'); busch(430,440,80,'#86b45e');
    for(let i=0;i<60;i++){ c.fillStyle=['#f2a9bd','#fff2b0','#ffffff','#cfa8e6'][i%4]; c.beginPath(); c.arc(wuerfel()*w,405+wuerfel()*95,3+wuerfel()*4,0,7); c.fill(); }
  });
  const gartenM=new THREE.MeshBasicMaterial({map:gartenT});

  // Wand bauen: u läuft die Wand entlang, y hoch, t ragt ins Zimmer
  const seiten = {
    hinten:{w:wand.hinten, o:(u,y,t)=>[u,y,-T+t], a:0,          l:B*2},
    vorne: {w:wand.vorne,  o:(u,y,t)=>[-u,y,T-t], a:Math.PI,    l:B*2},
    links: {w:wand.links,  o:(u,y,t)=>[-B+t,y,-u], a:Math.PI/2, l:T*2},
    rechts:{w:wand.rechts, o:(u,y,t)=>[B-t,y,u],   a:-Math.PI/2,l:T*2},
  };
  const an = (name) => { const s=seiten[name]; return (geo,farbe,o={}) => { const p=o.p||[0,0,0]; const f=stelle(s.w,...s.o(p[0],p[1],p[2]),s.a); f(geo,farbe,{...o,p:[0,0,0]}); }; };
  for(const n in seiten){
    const q=an(n), l=seiten[n].l;
    q(rbox(l+0.36,HOCH,0.18,0.03), wandFarbe, {p:[0,HOCH/2,-0.09], m:'wand'});
    q(rbox(l+0.36,0.16,0.3,0.04), HOLZ, {p:[0,HOCH+0.04,-0.08]});
    q(rbox(l,0.16,0.07,0.02), HOLZ_H, {p:[0,0.08,0.02]});
  }
  for(const [x,z] of [[-B,-T],[B,-T],[-B,T],[B,T]]) teil(zimmer, rbox(0.16,HOCH+0.1,0.16,0.04), HOLZ, {p:[x,HOCH/2,z]});

  function fenster(seite,u,y,w,h,vorhang){
    const q=an(seite), s=seiten[seite];
    const g=new THREE.Mesh(new THREE.PlaneGeometry(w,h),gartenM); g.position.set(...s.o(u,y,0.012)); g.rotation.y=s.a; s.w.add(g);
    for(const [dx,dy,bw,bh] of [[0,h/2+0.05,w+0.2,0.13],[0,-h/2-0.05,w+0.2,0.13],[-w/2-0.04,0,0.13,h+0.2],[w/2+0.04,0,0.13,h+0.2]]) q(rbox(bw,bh,0.13,0.03), HOLZ, {p:[u+dx,y+dy,0.04]});
    q(rbox(0.06,h,0.06,0.02), HOLZ_H, {p:[u,y,0.04]}); q(rbox(w,0.06,0.06,0.02), HOLZ_H, {p:[u,y+h*0.12,0.04]});
    q(rbox(w+0.36,0.09,0.3,0.03), HOLZ_H, {p:[u,y-h/2-0.13,0.13]});
    if(vorhang){
      q(zyl(0.025,0.025,w+0.9,10), HOLZ_D, {p:[u,y+h/2+0.2,0.16], r:[0,0,Math.PI/2]});
      for(const k of [-1,1]){ q(kugel(0.05), HOLZ_D, {p:[u+k*(w/2+0.47),y+h/2+0.2,0.16]});
        for(let i=0;i<4;i++){ const x=u+k*(w/2+0.06+i*0.085); q(schlauch([[x,y+h/2+0.19,0.16],[x+k*0.03,y,0.17],[u+k*(w/2+0.24+(i-1.5)*0.02),y-h*0.22,0.18],[x+k*0.02,y-h/2-0.25,0.17]],0.06,24,8), CREME); }
        q(ring(0.1,0.022,20,6), PFIRSICH, {p:[u+k*(w/2+0.22),y-h*0.22,0.18], r:[Math.PI/2,0,0], s:[1.6,1,1]}); }
    }
  }
  /* ---------- kleine Dinge ---------- */
  const knochen=(f,x,y,z,w,gr=1,farbe=0xefe0c4,kipp=0)=>{ const t=stelle(f,x,y,z,w);
    t(zyl(0.045*gr,0.045*gr,0.22*gr,12), farbe, {r:[0,0,Math.PI/2+kipp]});
    for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.062*gr,12,9), farbe, {p:[a*0.12*gr*Math.cos(kipp),a*0.12*gr*Math.sin(kipp),b*0.04*gr]}); };
  function topfpflanze(f,x,y,z,gr,art='blatt',topff=TON){ const t=stelle(f,x,y,z);
    t(dreh([[0,0],[0.11,0],[0.15,0.22],[0.165,0.23],[0.165,0.27],[0.13,0.27],[0,0.25]],18), topff, {s:[gr,gr,gr]});
    t(zyl(0.128,0.128,0.02,16), 0x6b4a34, {p:[0,0.255*gr,0], s:[gr,gr,gr]});
    for(let i=0;i<(art==='blume'?9:16);i++){ const a=i*2.4, h=0.3+wuerfel()*0.2, r=0.04+wuerfel()*0.13;
      const px=Math.cos(a)*r*gr, pz=Math.sin(a)*r*gr, py=(0.22+h*0.6)*gr;
      t(schlauch([[0,0.25*gr,0],[px*0.5,py*0.9,pz*0.5],[px,py,pz]],0.007*gr,8,4), GRUEN);
      t(kugel(0.075*gr,10,7), i%3?GRUEN:GRUEN_H, {p:[px,py,pz], r:[Math.cos(a)*0.5,-a,0.35], s:[1.25,0.28,0.7]});
      if(art==='blume'&&i%2===0){ for(let k=0;k<5;k++){ const b=k/5*Math.PI*2; t(kugel(0.032*gr,8,6), 0xf2a2b8, {p:[px+Math.cos(b)*0.038*gr,py+0.05*gr,pz+Math.sin(b)*0.038*gr], s:[1,0.45,1]}); } t(kugel(0.022*gr,8,6), 0xffd566, {p:[px,py+0.06*gr,pz]}); } }
  }
  function farn(x,z,gr){ const t=stelle(zimmer,x,0,z);
    for(let i=0;i<4;i++){ const a=i*Math.PI/2+0.7; t(zyl(0.02,0.015,0.3,8), HOLZ, {p:[Math.cos(a)*0.17*gr,0.14,Math.sin(a)*0.17*gr]}); }
    t(dreh([[0,0.22],[0.2,0.22],[0.25,0.58],[0.22,0.6],[0,0.56]],22), CREME, {s:[gr,1,gr]});
    for(let i=0;i<11;i++){ const a=i*2.4, l=(0.45+wuerfel()*0.35)*gr, h=0.85+wuerfel()*0.7;
      const p0=[0,0.55,0], p1=[Math.cos(a)*l*0.35,h,Math.sin(a)*l*0.35], p2=[Math.cos(a)*l,h-0.1,Math.sin(a)*l];
      const kurve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(...p0),new THREE.Vector3(...p1),new THREE.Vector3(...p2));
      t(schlauch([p0,kurve.getPoint(0.5).toArray(),p2],0.01,10,4), GRUEN);
      for(let k=2;k<10;k++){ const u=k/10, p=kurve.getPoint(u), gk=0.1*(1-u*0.55)*gr;
        for(const s of [-1,1]) t(kugel(gk,8,6), k%2?GRUEN:GRUEN_H, {p:[p.x+Math.cos(a+s*1.57)*gk*0.8,p.y,p.z+Math.sin(a+s*1.57)*gk*0.8], r:[0,-(a+s*0.95),0], s:[1.15,0.14,0.42]}); } }
    rund(x,z,0.3*gr); fleck(x,z,0.95*gr,0.95*gr); }

  const ente=(x,y,z,w,gr=1)=>{ const t=stelle(zimmer,x,y,z,w), g=0xffd23e;
    t(kugel(0.16*gr,20,14), g, {p:[0,0.13*gr,0], s:[1,0.82,1.15], m:'glanz'}); t(kugel(0.11*gr,18,14), g, {p:[0,0.31*gr,0.08*gr], m:'glanz'}); t(kugel(0.07*gr,12,8), g, {p:[0,0.18*gr,-0.17*gr], r:[0.7,0,0], s:[0.8,0.6,1.2], m:'glanz'});
    t(kugel(0.05*gr,12,8), 0xf28a32, {p:[0,0.29*gr,0.19*gr], s:[1.2,0.55,1], m:'glanz'});
    for(const a of [-1,1]){ t(kugel(0.018*gr,8,6), 0x2c1c12, {p:[a*0.055*gr,0.34*gr,0.172*gr], m:'glanz'}); t(kugel(0.08*gr,12,8), 0xf7c22c, {p:[a*0.145*gr,0.14*gr,-0.02*gr], s:[0.35,0.65,1], m:'glanz'}); } };
  // Zimmertür; das Schild zeigt, um welches Zimmer es geht
  function tuer(seite,u,zeichen='bad'){
    const q=an(seite);
    for(const dx of [-0.66,0.66]) q(rbox(0.17,2.5,0.14,0.035), HOLZ, {p:[u+dx,1.25,0.06]});
    q(rbox(1.5,0.18,0.15,0.035), HOLZ, {p:[u,2.53,0.06]});
    q(rbox(1.16,2.42,0.08,0.02), HOLZ_H, {p:[u,1.22,0.07]});
    for(const [y,h] of [[0.6,0.8],[1.72,1.0]]){ q(rbox(0.84,h,0.04,0.018), 0xbd8456, {p:[u,y,0.115]}); q(rbox(0.7,h-0.14,0.04,0.018), 0xd9ab78, {p:[u,y,0.128]}); }
    q(kugel(0.055,14,10), GOLD, {p:[u+0.43,1.14,0.17], m:'glanz'});
    q(zyl(0.17,0.17,0.035,28), CREME, {p:[u,1.82,0.16], r:[Math.PI/2,0,0]}); q(ring(0.17,0.02,32,8), GOLD, {p:[u,1.82,0.18], m:'glanz'});
    if(zeichen==='bad'){ q(rbox(0.19,0.075,0.02,0.03), BLAU, {p:[u,1.79,0.185]}); for(const [dx,dy,r] of [[-0.05,0.85,0.024],[0.01,0.868,0.03],[0.06,0.845,0.02]]) q(kugel(r,10,8), 0xffffff, {p:[u+dx,1.0+dy,0.19], s:[1,1,0.4]}); }
    else if(zeichen==='kueche'){ q(rbox(0.17,0.09,0.024,0.025), ROSE, {p:[u,1.79,0.188]}); q(rbox(0.2,0.022,0.028,0.009), HOLZ_D, {p:[u,1.848,0.19]}); q(kugel(0.019,10,8), HOLZ_D, {p:[u,1.874,0.19], s:[1,1,0.6]});
      for(const a of [-1,1]) q(rbox(0.04,0.022,0.02,0.008), ROSE, {p:[u+a*0.102,1.808,0.185]}); }
    else { q(zyl(0.088,0.088,0.008,28), 0xf2b84a, {p:[u-0.012,1.815,0.183], r:[Math.PI/2,0,0]}); q(zyl(0.072,0.072,0.008,28), CREME, {p:[u+0.028,1.842,0.19], r:[Math.PI/2,0,0]});   // Mondsichel
      for(const [dx,dy,r] of [[0.075,-0.035,0.019],[0.05,-0.085,0.011]]) q(kugel(r,8,6), 0xf2b84a, {p:[u+dx,1.82+dy,0.19], s:[1,1,0.4]}); }
  }
  return {tuer, gartenM, haus, zimmer, wand, hindernisse, B, T, block, rund, fleck, seiten, an, fenster, knochen, topfpflanze, farn, ente};
}
