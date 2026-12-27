// Gemeinsames Werkzeug für alle Zimmer: Wände mit echten Öffnungen, Fenster, Durchgänge, Boden, Pflanzen, Möbel
import * as THREE from 'three';
import {teil,roh,rbox,zyl,kugel,ring,dreh,schlauch,stelle,bild,wuerfel,istHolz,netz,zeit,keder,weben,stoffMat,relief,STOFFE,HELL} from './bau.js';
import {ausblick,durchblick} from './garten.js';

export const HOCH=3.0;
export const HOLZ=0xa8713f, HOLZ_H=0xbf8650, HOLZ_D=0x86552e, HOLZ_T=0xd2a06a, CREME=0xf3e7d4, LEINEN=0xeee2cd, WAND=0xf7ecd9, PFIRSICH=0xe39b72, ROSE=0xd98a6c, SALBEI=0x9db592, SALBEI_D=0x86a07c, BLAU=0x86b4c4, GRUEN=0x5f9145, GRUEN_H=0x86b45c, GRUEN_D=0x3f7038, TON=0xc47a52, GOLD=0xd9b25a, WEISS=0xfbf8f3;
istHolz(HOLZ,HOLZ_H,HOLZ_D,HOLZ_T);
const F=new THREE.Color();

/* ---------- Formen für Pflanzen ---------- */
function blattForm(l,b,biege,f1,f2,falte=0.22,n=5){       // ein Blatt entlang +z, Spitze hinten, leicht gefaltet und gebogen
  const P=[],C=[],a=new THREE.Color(f1),e=new THREE.Color(f2), r=i=>{ const t=i/n, w=b*Math.pow(Math.sin(Math.PI*Math.pow(t,0.72)),0.9)*(i===n?0:1), y=-biege*t*t*l; return [[-w,y+w*falte*2,t*l],[0,y,t*l],[w,y+w*falte*2,t*l]]; };
  for(let i=0;i<n;i++){ const A=r(i),B=r(i+1); for(const s of [0,1]){ const q=[A[s],B[s],A[s+1],A[s+1],B[s],B[s+1]]; q.forEach((p,k)=>{ P.push(...p); const m=(s===0?p[0]<0:p[0]>0)?1:0; F.copy(a).lerp(e,m*0.75+0.25*(i/n)); C.push(F.r,F.g,F.b); }); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.computeVertexNormals(); return g; }
const BL={}; const blatt=(k,...a)=>BL[k]||(BL[k]=blattForm(...a));
const lege=(gruppe,g,p,richtung,oben=[0,1,0],s=1)=>{ const z=new THREE.Vector3(...richtung).normalize(), x=new THREE.Vector3(...oben).cross(z); if(x.lengthSq()<1e-6) x.set(1,0,0); x.normalize(); const y=z.clone().cross(x); const h=g.clone(); h.applyMatrix4(new THREE.Matrix4().makeBasis(x,y,z).scale(new THREE.Vector3(s,s,s)).setPosition(...p)); roh(gruppe,h,'blatt'); };
const topfFarbe=(f,x,y,z,gr,farbe,gesprenkelt)=>{ const t=stelle(f,x,y,z); t(dreh([[0,0],[0.105,0],[0.135,0.05],[0.150,0.16],[0.147,0.235],[0.158,0.24],[0.158,0.262],[0.132,0.262],[0.126,0.235],[0,0.232]],24), farbe, {s:[gr,gr,gr]});
  if(gesprenkelt) for(let i=0;i<34;i++){ const a=wuerfel()*6.3, h=0.05+wuerfel()*0.17; t(kugel(0.0042+wuerfel()*0.004,5,4), i%3?0x9a7a5c:0x6d5642, {p:[Math.cos(a)*0.147*gr,h*gr,Math.sin(a)*0.147*gr], s:[1,1.4,1]}); }
  t(zyl(0.127,0.127,0.012,18), 0x5d4030, {p:[0,0.238*gr,0], s:[gr,1,gr]}); };

export function werk(scene, B, T, wandFarbe=WAND, {sockel=SALBEI, sockelH=0.98, sockelM='paneel'}={}){
  const haus = new THREE.Group(); scene.add(haus);
  const zimmer = new THREE.Group(); haus.add(zimmer);
  const hindernisse = [], fensterLicht = [], loch = {hinten:[],vorne:[],links:[],rechts:[]};
  const block = (x,z,w,d,o) => hindernisse.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,...o});
  const rund = (x,z,r) => hindernisse.push({x,z,r});

  // Wände: jede eine eigene Gruppe, damit sie verschwinden kann, wenn die Kamera dahinter ist
  const wand = {hinten:new THREE.Group(), vorne:new THREE.Group(), links:new THREE.Group(), rechts:new THREE.Group()};
  Object.values(wand).forEach(g=>haus.add(g));

  /* ---------- weiche Bodenschatten für alles, was sich bewegt oder auf dem Teppich steht ---------- */
  const fleckT = bild(128,128,(c)=>{ const g=c.createRadialGradient(64,64,8,64,64,63); g.addColorStop(0,'rgba(80,44,22,.40)'); g.addColorStop(.6,'rgba(80,44,22,.18)'); g.addColorStop(1,'rgba(80,44,22,0)'); c.fillStyle=g; c.fillRect(0,0,128,128); });
  const fleckM = new THREE.MeshBasicMaterial({map:fleckT, transparent:true, depthWrite:false});
  const fleck = (x,z,w,d,y=0.012) => { const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),fleckM); m.rotation.x=-Math.PI/2; m.position.set(x,y,z); m.renderOrder=1; zimmer.add(m); return m; };

  const seiten = {     // u läuft die Wand entlang, y hoch, t ragt ins Zimmer
    hinten:{w:wand.hinten, o:(u,y,t)=>[u,y,-T+t], a:0,          l:B*2, n:[0,0,1]},
    vorne: {w:wand.vorne,  o:(u,y,t)=>[-u,y,T-t], a:Math.PI,    l:B*2, n:[0,0,-1]},
    links: {w:wand.links,  o:(u,y,t)=>[-B+t,y,-u], a:Math.PI/2, l:T*2, n:[1,0,0]},
    rechts:{w:wand.rechts, o:(u,y,t)=>[B-t,y,u],   a:-Math.PI/2,l:T*2, n:[-1,0,0]},
  };
  const an = (name) => { const s=seiten[name]; return (geo,farbe,o={}) => { const p=o.p||[0,0,0]; const f=stelle(s.w,...s.o(p[0],p[1],p[2]),s.a); f(geo,farbe,{...o,p:[0,0,0]}); }; };

  // fein geteilte Fläche mit Löchern, damit das weiche Licht darauf schöne Verläufe bekommt
  function flaeche(name,y0,y1,t,farbe,m,d,feld=0.17){ const s=seiten[name], l=s.l/2, us=new Set([-l,l]), ys=new Set([y0,y1]);
    for(let u=-l+feld;u<l;u+=feld) us.add(u); for(let y=y0+feld;y<y1;y+=feld) ys.add(y); for(const h of loch[name]){ us.add(h.u0); us.add(h.u1); for(const y of [h.y0,h.y1]) if(y>y0&&y<y1) ys.add(y); }
    const U=[...us].filter(u=>u>=-l&&u<=l).sort((a,b)=>a-b), Y=[...ys].sort((a,b)=>a-b), P=[],N=[],C=[],V=[]; F.set(farbe);
    for(let i=0;i<U.length-1;i++) for(let j=0;j<Y.length-1;j++){ const mu=(U[i]+U[i+1])/2,my=(Y[j]+Y[j+1])/2; if(U[i+1]-U[i]<1e-5||Y[j+1]-Y[j]<1e-5||loch[name].some(h=>mu>h.u0&&mu<h.u1&&my>h.y0&&my<h.y1)) continue;
      for(const [a,b] of [[i,j],[i+1,j],[i,j+1],[i,j+1],[i+1,j],[i+1,j+1]]){ P.push(...s.o(U[a],Y[b],t)); N.push(...s.n); C.push(F.r,F.g,F.b); V.push(U[a]*d[0]+l,Y[b]*d[1]); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2)); roh(s.w,g,m); }
  // Stücke einer Leiste zwischen den Öffnungen
  function leiste(name,y,h,tief,farbe,t=0){ const q=an(name), l=seiten[name].l/2; let u=-l; const H=loch[name].filter(o=>o.y0<y+h/2&&o.y1>y-h/2).sort((a,b)=>a.u0-b.u0); for(const o of [...H,{u0:l,u1:l}]){ const b=o.u0-(H.includes(o)?(o.rahmen||0):0)-u; if(b>0.03) q(rbox(b,h,tief,0.012), farbe, {p:[u+b/2,y,t+tief/2]}); u=o.u1+(o.rahmen||0); } }
  function schliessen(){                                // Wände zumauern, wenn alle Fenster und Türen feststehen
    for(const n in seiten){ const q=an(n), l=seiten[n].l;
      flaeche(n,sockelH-0.02,HOCH,0,wandFarbe,'putz',[0.55,0.55]);
      flaeche(n,0,sockelH,0.018,sockel,sockelM,sockelM==='paneel'?[2.6,0.9]:[1/0.9,1/0.9]);
      leiste(n,sockelH+0.012,0.055,0.055,sockelM==='paneel'?sockel:HOLZ_H,0.004); leiste(n,0.075,0.15,0.045,HOLZ,0.004); leiste(n,HOCH-0.06,0.11,0.06,HOLZ_H,0);
      q(rbox(l+0.36,0.15,0.30,0.035), HOLZ, {p:[0,HOCH+0.05,-0.09]});
      const a=new THREE.Mesh(new THREE.PlaneGeometry(l+0.3,HOCH),new THREE.MeshBasicMaterial({color:0xe9d9c1})); a.position.set(...seiten[n].o(0,HOCH/2,-0.17)); a.rotation.y=seiten[n].a+Math.PI; seiten[n].w.add(a); }
    for(const [x,z] of [[-B,-T],[B,-T],[-B,T],[B,T]]) teil(z<0?wand.hinten:wand.vorne, rbox(0.15,HOCH+0.06,0.15,0.03), HOLZ, {p:[x,HOCH/2,z]});
  }

  /* ---------- Fenster: Loch in der Wand, tiefe Laibung, Sprossen, dahinter der Garten ---------- */
  function fenster(seite,u,y,w,h,{vorhang=true,sprossen=[1,1],blick=0,bank=true,stange=true}={}){
    const q=an(seite), s=seiten[seite], r=0.09, tief=0.15;
    loch[seite].push({u0:u-w/2,u1:u+w/2,y0:y-h/2,y1:y+h/2,rahmen:0});
    fensterLicht.push([...s.o(u,y,0.02),...s.n,w,h]);
    const g=ausblick(w+0.02,h+0.02,u+({hinten:0,links:9,rechts:18,vorne:27})[seite]+blick,y); g.position.set(...s.o(u,y,-tief)); g.rotation.y=s.a; s.w.add(g);
    for(const k of [-1,1]){ q(rbox(0.03,h,tief+0.01,0.004), HOLZ_H, {p:[u+k*(w/2-0.012),y,-tief/2]}); q(rbox(w,0.03,tief+0.01,0.004), HOLZ_H, {p:[u,y+k*(h/2-0.012),-tief/2]}); }   // Laibung
    for(const k of [-1,1]){ q(rbox(r,h-0.02,0.05,0.012), HOLZ_H, {p:[u+k*(w/2-r/2-0.02),y,-tief+0.045]}); q(rbox(w-0.04,r,0.05,0.012), HOLZ_H, {p:[u,y+k*(h/2-r/2-0.02),-tief+0.045]}); }        // Flügelrahmen
    for(let i=1;i<=sprossen[0];i++) q(rbox(0.045,h-0.1,0.035,0.01), HOLZ_H, {p:[u-w/2+w*i/(sprossen[0]+1),y,-tief+0.05]});
    for(let i=1;i<=sprossen[1];i++) q(rbox(w-0.1,0.045,0.035,0.01), HOLZ_H, {p:[u,y-h/2+h*(i/(sprossen[1]+1)+(sprossen[1]===1?0.10:0)),-tief+0.05]});
    for(const k of [-1,1]) q(rbox(0.105,h+0.20,0.05,0.014), HOLZ, {p:[u+k*(w/2+0.045),y,0.024]});                                                                                                // Zarge
    q(rbox(w+0.24,0.12,0.06,0.014), HOLZ, {p:[u,y+h/2+0.055,0.028]});
    if(bank){ q(rbox(w+0.32,0.055,0.27,0.02), HOLZ_H, {p:[u,y-h/2-0.02,0.075]}); q(rbox(w+0.16,0.09,0.05,0.014), HOLZ, {p:[u,y-h/2-0.085,0.024]}); }
    if(vorhang){ const yo=y+h/2+0.24, yu=vorhang==='lang'?0.10:y-h/2-0.24, l=yo-yu;
      q(zyl(0.021,0.021,w+1.0,10), HOLZ, {p:[u,yo,0.135], r:[0,0,Math.PI/2]}); for(const k of [-1,1]){ q(kugel(0.045,14,10), HOLZ, {p:[u+k*(w/2+0.52),yo,0.135]}); q(rbox(0.03,0.05,0.13,0.01), HOLZ, {p:[u+k*(w/2+0.40),yo,0.065]}); }
      for(const k of [-1,1]){ const aussen=u+k*(w/2+0.42), n=30, m=18, P=[],C=[],V=[], N=[]; const pkt=(i,j)=>{ const a=i/n, t=j/m, tb=0.60, eng=t<tb?1-0.60*Math.pow(t/tb,1.6):0.40+0.30*Math.pow((t-tb)/(1-tb),0.7), br=0.52*eng, x=aussen-k*(a*br+0.02*(1-eng)), f=Math.sin(a*Math.PI*2*5.5+0.6)*(0.036*eng+0.006)*(0.65+0.35*Math.min(1,t*6)); return [x,yo-0.012-t*l,0.135+f]; };
        for(let i=0;i<n;i++) for(let j=0;j<m;j++) for(const [a,b] of (k<0?[[i,j],[i,j+1],[i+1,j],[i+1,j],[i,j+1],[i+1,j+1]]:[[i,j],[i+1,j],[i,j+1],[i,j+1],[i+1,j],[i+1,j+1]])){ const p=pkt(a,b); P.push(...s.o(...p)); F.set(LEINEN); C.push(F.r,F.g,F.b); V.push(a/n*1.7,b/m*3.1);
          const e=0.01, p1=pkt(a+e,b), p2=pkt(a,b+e), ax=(p1[0]-p[0]),az=p1[2]-p[2], nx=-az*k*-1, nz=Math.abs(ax), L=Math.hypot(nx,nz)||1, wn=s.n, tu=s.o(1,0,0).map((v,q_)=>v-s.o(0,0,0)[q_]); N.push((tu[0]*nx+wn[0]*nz)/L,0,(tu[2]*nx+wn[2]*nz)/L); }
        const g2=new THREE.BufferGeometry(); g2.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g2.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g2.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g2.setAttribute('uv',new THREE.Float32BufferAttribute(V,2)); roh(s.w,g2,'vorhang');
        for(let i=0;i<6;i++) q(ring(0.034,0.007,14,5), HOLZ_D, {p:[aussen-k*(0.03+i*0.092),yo,0.135], r:[0,Math.PI/2,0]});
        q(ring(0.105,0.024,24,8), PFIRSICH, {p:[aussen-k*0.105,yo-0.60*l,0.135], r:[Math.PI/2,0,0], s:[1.15,0.55,1.3], m:'stoff'}); } }
  }
  /* ---------- offener Durchgang: der Hund kann jederzeit durch ---------- */
  function tuer(seite,u,zeichen,sicht){
    const q=an(seite), s=seiten[seite], w=1.12, h=2.2, tief=0.16;
    loch[seite].push({u0:u-w/2,u1:u+w/2,y0:-0.01,y1:h,rahmen:0.13});
    const g=durchblick(w,h,sicht); g.position.set(...s.o(u,h/2,-tief+0.004)); g.rotation.y=s.a; s.w.add(g);
    for(const k of [-1,1]){ q(rbox(0.03,h,tief,0.004), HOLZ_H, {p:[u+k*(w/2-0.012),h/2,-tief/2]}); q(rbox(0.14,h+0.06,0.06,0.016), HOLZ, {p:[u+k*(w/2+0.055),h/2+0.02,0.028]}); q(rbox(0.17,0.20,0.075,0.016), HOLZ, {p:[u+k*(w/2+0.055),0.10,0.03]}); }
    q(rbox(w,0.03,tief,0.004), HOLZ_H, {p:[u,h-0.012,-tief/2]}); q(rbox(w+0.34,0.15,0.07,0.018), HOLZ, {p:[u,h+0.075,0.032]}); q(rbox(w+0.44,0.045,0.11,0.014), HOLZ_H, {p:[u,h+0.165,0.05]});
    teil(zimmer, rbox(w,0.02,0.2,0.006), HOLZ_D, {p:[...s.o(u,0.008,-0.06)], r:[0,s.a,0]});
    // Schild überm Rahmen
    q(zyl(0.13,0.13,0.03,28), CREME, {p:[u,h+0.36,0.035], r:[Math.PI/2,0,0]}); q(ring(0.13,0.014,32,8), HOLZ_H, {p:[u,h+0.36,0.05]}); const y=h+0.36, z=0.056;
    if(zeichen==='bad'){ q(rbox(0.14,0.055,0.018,0.022), BLAU, {p:[u,y-0.02,z]}); for(const [dx,dy,r] of [[-0.035,0.03,0.017],[0.008,0.042,0.022],[0.042,0.026,0.014]]) q(kugel(r,10,8), WEISS, {p:[u+dx,y+dy,z], s:[1,1,0.4]}); }
    else if(zeichen==='kueche'){ q(rbox(0.125,0.068,0.02,0.018), ROSE, {p:[u,y-0.018,z]}); q(rbox(0.15,0.016,0.024,0.006), HOLZ_D, {p:[u,y+0.026,z]}); q(kugel(0.014,10,8), HOLZ_D, {p:[u,y+0.045,z]}); }
    else if(zeichen==='schlaf'){ q(zyl(0.066,0.066,0.006,28), 0xf2b84a, {p:[u-0.008,y,z-0.004], r:[Math.PI/2,0,0]}); q(zyl(0.054,0.054,0.006,28), CREME, {p:[u+0.022,y+0.018,z+0.001], r:[Math.PI/2,0,0]}); }
    else { q(rbox(0.12,0.05,0.02,0.016), PFIRSICH, {p:[u,y-0.022,z]}); q(rbox(0.12,0.05,0.016,0.018), PFIRSICH, {p:[u,y+0.012,z-0.004]}); for(const k of [-1,1]) q(rbox(0.03,0.06,0.024,0.012), ROSE, {p:[u+k*0.066,y-0.015,z]}); }
    const [x,,zz]=s.o(u,0,0); return {x,z:zz,n:[-s.n[0],-s.n[2]]};
  }

  /* ---------- Haustür: schweres Holz, Glas mit Blick in den Garten, Fußmatte ---------- */
  function haustuer(seite,u){ const q=an(seite), s=seiten[seite], w=1.04, h=2.2, tief=0.16, t=-0.075;
    loch[seite].push({u0:u-w/2,u1:u+w/2,y0:-0.01,y1:h,rahmen:0.13}); fensterLicht.push([...s.o(u,1.55,0.02),...s.n,0.8,0.9]);
    const g=ausblick(0.80,1.24,u+({hinten:0,links:9,rechts:18,vorne:27})[seite],1.44); g.position.set(...s.o(u,1.44,-tief+0.02)); g.rotation.y=s.a; s.w.add(g);
    for(const k of [-1,1]){ q(rbox(0.03,h,tief,0.004), HOLZ_D, {p:[u+k*(w/2-0.012),h/2,-tief/2]}); q(rbox(0.15,h+0.06,0.065,0.016), HOLZ, {p:[u+k*(w/2+0.06),h/2+0.02,0.030]}); q(rbox(0.18,0.20,0.08,0.016), HOLZ, {p:[u+k*(w/2+0.06),0.10,0.032]}); }
    q(rbox(w,0.03,tief,0.004), HOLZ_D, {p:[u,h-0.012,-tief/2]}); q(rbox(w+0.36,0.16,0.075,0.018), HOLZ, {p:[u,h+0.08,0.034]}); q(rbox(w+0.46,0.045,0.12,0.014), HOLZ_H, {p:[u,h+0.175,0.052]}); teil(zimmer, rbox(w,0.035,0.24,0.008), HOLZ_D, {p:[...s.o(u,0.012,-0.05)], r:[0,s.a,0]});
    // Türblatt: Rahmen, sechs Scheiben, zwei Füllungen
    for(const k of [-1,1]) q(rbox(0.135,h-0.05,0.055,0.012), HOLZ_H, {p:[u+k*(w/2-0.092),h/2,t]}); for(const [y,b] of [[2.115,0.13],[0.80,0.13],[0.115,0.20]]) q(rbox(w-0.28,b,0.055,0.012), HOLZ_H, {p:[u,y,t]});
    q(rbox(0.036,1.24,0.04,0.010), HOLZ_H, {p:[u,1.455,t]}); for(const y of [1.28,1.67]) q(rbox(0.78,0.036,0.04,0.010), HOLZ_H, {p:[u,y,t]});
    q(rbox(0.09,0.54,0.05,0.010), HOLZ_H, {p:[u,0.475,t]}); for(const k of [-1,1]){ q(rbox(0.36,0.54,0.022,0.004), HOLZ, {p:[u+k*0.20,0.475,t-0.008]}); q(rbox(0.25,0.43,0.036,0.016), HOLZ_T, {p:[u+k*0.20,0.475,t]}); }
    // Klinke, Schloss, Bänder
    const kx=u+w/2-0.092; q(rbox(0.045,0.19,0.012,0.006), GOLD, {p:[kx,1.02,t+0.033], m:'glanz'}); q(zyl(0.011,0.011,0.05,10), GOLD, {p:[kx,1.055,t+0.06], r:[Math.PI/2,0,0], m:'glanz'}); q(rbox(0.12,0.020,0.018,0.008), GOLD, {p:[kx-0.045,1.055,t+0.085], m:'glanz'}); q(zyl(0.010,0.010,0.012,10), 0x5a3d22, {p:[kx,0.975,t+0.038], r:[Math.PI/2,0,0]}); for(const y of [0.32,1.10,1.90]) q(zyl(0.014,0.014,0.10,8), GOLD, {p:[u-w/2+0.03,y,t+0.03], m:'glanz'});
    // Fußmatte mit Pfote
    const tex=bild(512,320,(c,W,H)=>{ c.fillStyle='#b98f5f'; c.fillRect(0,0,W,H); c.strokeStyle='#7f9a74'; c.lineWidth=26; c.strokeRect(24,24,W-48,H-48); c.fillStyle='#6e4a2c'; const f=(x,y,a,b)=>{ c.beginPath(); c.ellipse(x,y,a,b,0,0,7); c.fill(); }; f(W/2,H/2+26,46,36); f(W/2-54,H/2-18,17,23); f(W/2-20,H/2-46,17,24); f(W/2+20,H/2-46,17,24); f(W/2+54,H/2-18,17,23); weben(c,W,H,'flor',0.62); });
    const [mx,,mz]=s.o(u,0,0.42), g2=new THREE.PlaneGeometry(1.0,0.60,8,5); g2.rotateX(-Math.PI/2); g2.rotateY(s.a); const m=netz(zimmer,g2,stoffMat(tex,{hoch:0.014,schimmer:0.1,hell:HELL.flor}),mx,0.026,mz); m.castShadow=false; m.userData.flach=true; teil(zimmer, rbox(1.03,0.024,0.63,0.008), 0x8f6c45, {p:[mx,0.011,mz], r:[0,s.a,0], m:'stoff'});
    const [x,,z]=s.o(u,0,0); return {x,z,n:[-s.n[0],-s.n[2]]};
  }

  /* ---------- Boden: fein geteilt, damit das weiche Licht darauf liegt ---------- */
  function boden(tex, d, rau=0.6, hell=1){ tex.wrapS=tex.wrapT=THREE.RepeatWrapping; const f=0.15, nx=Math.ceil(2*B/f), nz=Math.ceil(2*T/f), g=new THREE.PlaneGeometry(2*B,2*T,nx,nz); g.rotateX(-Math.PI/2); const P=g.attributes.position, V=g.attributes.uv; for(let i=0;i<P.count;i++) V.setXY(i,P.getX(i)*d[0],P.getZ(i)*d[1]);
    const m=netz(zimmer,g,relief(new THREE.MeshStandardMaterial({map:tex, roughness:rau, color:new THREE.Color(hell,hell,hell)}),0.004)); m.castShadow=false; m.userData.flach=true; teil(zimmer, rbox(B*2+0.42,0.28,T*2+0.42,0.05), HOLZ_D, {p:[0,-0.155,0]}); return m; }
  const teppiche=[];         // damit der Hund weiß, wo der Boden höher ist
  function teppich(x,z,w,d,tex,y=0.022,rand=0xe8d9bf,rundF=false,fransen=''){ teppiche.push({x,z,w,d,y,rundF}); const f=0.14, g=rundF?new THREE.CircleGeometry(w/2,56,0):new THREE.PlaneGeometry(w,d,Math.ceil(w/f),Math.ceil(d/f)); g.rotateX(-Math.PI/2);
    if(rundF){ const r=new THREE.RingGeometry(0.001,w/2,64,9); r.rotateX(-Math.PI/2); const m=netz(zimmer,r,stoffMat(tex,{hoch:0.016,schimmer:0.22,hell:HELL.flor}),x,y,z); m.castShadow=false; m.userData.flach=true; teil(zimmer, zyl(w/2+0.012,w/2+0.02,y-0.002,64), rand, {p:[x,y/2-0.001,z], m:'stoff'}); return m; }
    const m=netz(zimmer,g,stoffMat(tex,{hoch:0.016,schimmer:0.22,hell:HELL.flor}),x,y,z); m.castShadow=false; m.userData.flach=true; teil(zimmer, rbox(w+0.035,y,d+0.035,0.008), rand, {p:[x,y/2-0.002,z], m:'stoff'});
    if(fransen) for(const k of [-1,1]) for(let i=0;i<Math.floor((fransen==='x'?d:w)/0.045);i++){ const u=-(fransen==='x'?d:w)/2+0.024+i*0.045, l=0.085+wuerfel()*0.02, q=(wuerfel()-0.5)*0.35; teil(zimmer, zyl(0.0045,0.011,l,5), 0xf1e2c8, fransen==='x'?{p:[x+k*(w/2+l/2),0.012,z+u], r:[q,0,k*Math.PI/2], m:'stoff'}:{p:[x+u,0.012,z+k*(d/2+l/2)], r:[-k*Math.PI/2,0,q], m:'stoff'}); }
    return m; }

  /* ---------- Sonnenlicht, das durchs Fenster auf den Boden fällt (mit Sprossen und wackelnden Blätterschatten) ---------- */
  const sonnen=[];
  function sonnenfleck(seite,u,y,w,h,{staerke=0.5,sprossen=[1,1],lang=1.0}={}){ const s=seiten[seite], n=s.n, sl=0.78*lang, quer=0.30; const eck=(a,b)=>{ const [x,Y,z]=s.o(u+a*w/2,y+b*h/2,0), k=Y*sl; return [x+n[0]*k+(n[2]?Y*quer:0), 0.036, z+n[2]*k+(n[0]?-Y*quer:0)]; };
    const e=[eck(-1,-1),eck(1,-1),eck(1,1),eck(-1,1)], N=14, P=[],V=[],I=[]; for(let j=0;j<=N;j++) for(let i=0;i<=N;i++){ const a=i/N,b=j/N, l=e[0].map((v,k)=>v+(e[3][k]-v)*b), r=e[1].map((v,k)=>v+(e[2][k]-v)*b); P.push(...l.map((v,k)=>v+(r[k]-v)*a)); V.push(a,b); }
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const a=j*(N+1)+i; I.push(a,a+1,a+N+1,a+N+1,a+1,a+N+2); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2)); g.setIndex(I);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uZeit:zeit,uS:{value:staerke},uN:{value:new THREE.Vector2(sprossen[0]+1,sprossen[1]+1)}},vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:`varying vec2 v; uniform float uZeit,uS; uniform vec2 uN; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){ float w=.02+.035*v.y; vec2 q=smoothstep(vec2(0.),vec2(w*2.2),v)*smoothstep(vec2(0.),vec2(w*2.2),1.-v); vec2 g=fract(v*uN), e=min(g,1.-g)/uN; vec2 innen=step(vec2(.5)/uN,v)*step(vec2(.5)/uN,1.-v); float sp=mix(1.,smoothstep(.006,.006+w,e.x),innen.x)*mix(1.,smoothstep(.006,.006+w,e.y),innen.y);
        vec2 b=v*vec2(3.2,4.2)+vec2(sin(uZeit*.5)*.16,cos(uZeit*.37)*.12); float bl=smoothstep(.34,.62,r(b*1.3+3.)*.6+r(b*3.1+sin(uZeit*.8+b.y)*.10)*.4+.16*v.x); float a=q.x*q.y*sp*mix(.42,1.,bl)*uS*mix(1.,.72,v.y); gl_FragColor=vec4(vec3(1.,.80,.50)*a*.42,1.); }`})); m.renderOrder=2; zimmer.add(m); sonnen.push(m);
    // Staub, der im Licht tanzt
    const n2=26, S=new Float32Array(n2*3); for(let i=0;i<n2;i++){ const a=wuerfel(),b=wuerfel(),t=wuerfel(); const o=s.o(u+(a-.5)*w,y+(b-.5)*h,0), l=e[0].map((v,k)=>{ const q=v+(e[1][k]-v)*a, q2=e[3][k]+(e[2][k]-e[3][k])*a; return q+(q2-q)*b; }); for(let k=0;k<3;k++) S[i*3+k]=o[k]+(l[k]-o[k])*t; }
    const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(S,3)); const p=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uZeit:zeit},vertexShader:'uniform float uZeit; varying float a; void main(){ vec3 p=position; float i=p.x*7.+p.z*13.; p.x+=sin(uZeit*.21+i)*.16; p.y+=sin(uZeit*.17+i*1.7)*.20; p.z+=cos(uZeit*.19+i*.7)*.16; a=.5+.5*sin(uZeit*.9+i*3.); vec4 m=modelViewMatrix*vec4(p,1.); gl_PointSize=clamp(26./-m.z,1.,7.); gl_Position=projectionMatrix*m; }',fragmentShader:'varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.88,.66)*smoothstep(.5,.05,d)*a*.34,1.); }'})); p.renderOrder=3; zimmer.add(p); }

  /* ---------- kleine Dinge ---------- */
  const knochen=(f,x,y,z,w,gr=1,farbe=0xefe0c4,kipp=0)=>{ const t=stelle(f,x,y,z,w);
    t(zyl(0.045*gr,0.045*gr,0.22*gr,12), farbe, {r:[0,0,Math.PI/2+kipp]});
    for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.062*gr,12,9), farbe, {p:[a*0.12*gr*Math.cos(kipp),a*0.12*gr*Math.sin(kipp),b*0.04*gr]}); };
  // Topfpflanze: 'blatt' (rundlich), 'blume' (rosa Blüten), 'kaktee' (Sukkulente)
  function topfpflanze(f,x,y,z,gr,art='blatt',topff=TON){ topfFarbe(f,x,y,z,gr,topff,topff===CREME||topff===WEISS); const t=stelle(f,x,y,z), y0=y+0.24*gr;
    if(art==='kaktee'){ const b=blatt('suk',0.12,0.034,-0.5,0x6fa65a,0x9fcb7c,0.35,4); for(let k=0;k<4;k++) for(let i=0;i<9-k;i++){ const a=i/(9-k)*Math.PI*2+k*0.5, hoch=0.25+k*0.42; lege(f,b,[x,y0+k*0.012*gr,z],[Math.cos(a),hoch,Math.sin(a)],[0,1,0],gr*(1.15-k*0.16)); } return; }
    const b=art==='blume'?blatt('b2',0.15,0.042,0.55,0x4f8238,0x7fae55):blatt('b1',0.17,0.050,0.55,0x3f7c39,0x7db45c), n=art==='blume'?16:20;
    for(let i=0;i<n;i++){ const a=i*2.4+wuerfel()*0.4, u=i/n, h=(0.05+u*0.26)*gr, r=(0.02+0.05*Math.sin(u*2.6))*gr; const p=[x+Math.cos(a)*r,y0+h,z+Math.sin(a)*r]; lege(f,b,p,[Math.cos(a),0.75-u*0.2+wuerfel()*0.4,Math.sin(a)],[0,1,0],gr*(1.05-u*0.35)); if(i%3===0) teil(f,schlauch([[x,y0,z],[x+Math.cos(a)*r*0.4,y0+h*0.6,z+Math.sin(a)*r*0.4],p],0.0055*gr,6,4),GRUEN); }
    if(art==='blume') for(let i=0;i<6;i++){ const a=i*2.4+0.7, r=(0.05+wuerfel()*0.07)*gr, h=(0.30+wuerfel()*0.12)*gr, X=x+Math.cos(a)*r, Zz=z+Math.sin(a)*r, Y=y0+h; teil(f,schlauch([[x,y0+0.05*gr,z],[X,Y-0.05*gr,Zz],[X,Y,Zz]],0.0045*gr,6,4),GRUEN_H); for(let k=0;k<5;k++){ const c=k/5*6.283; teil(f,kugel(0.026*gr,8,6),i%2?0xf2a2b8:0xf7c0cd,{p:[X+Math.cos(c)*0.028*gr,Y+0.004,Zz+Math.sin(c)*0.028*gr],s:[1,0.42,1]}); } teil(f,kugel(0.015*gr,8,6),0xffd566,{p:[X,Y+0.012*gr,Zz]}); } }
  // Zimmerpalme im gesprenkelten Topf auf Holzbeinen
  function palme(x,z,gr=1){ const t=stelle(zimmer,x,0,z); for(let i=0;i<4;i++){ const a=i*Math.PI/2+0.7; t(zyl(0.022,0.016,0.24,10), HOLZ_H, {p:[Math.cos(a)*0.16*gr,0.12,Math.sin(a)*0.16*gr], r:[Math.sin(a)*0.12,0,-Math.cos(a)*0.12]}); }
    topfFarbe(zimmer,x,0.17,z,1.5*gr,0xe9e0d2,true); const y0=0.17+0.36*gr, fi=blatt('palm',0.26,0.020,0.35,0x2f6a35,0x64a552,0.3,4);
    for(let i=0;i<15;i++){ const a=i*2.4+wuerfel()*0.3, u=i/15, steil=1.5-u*1.05, l=(0.62+wuerfel()*0.22)*gr, k=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x,y0,z),new THREE.Vector3(x+Math.cos(a)*l*0.28,y0+l*steil*0.75,z+Math.sin(a)*l*0.28),new THREE.Vector3(x+Math.cos(a)*l*(0.75+u*0.35),y0+l*(steil*0.72-u*0.15),z+Math.sin(a)*l*(0.75+u*0.35)));
      const pp=[0,0.33,0.66,1].map(q=>k.getPoint(q).toArray()); teil(zimmer,schlauch(pp,0.0085*gr,10,4),GRUEN); for(let q=0;q<=9;q++){ const v=0.32+q/9*0.68, p=k.getPoint(v), d=k.getTangent(v); const s=new THREE.Vector3(0,1,0).cross(d).normalize(); for(const e of [-1,1]) lege(zimmer,fi,p.toArray(),[d.x*0.75+s.x*e,d.y*0.75+0.05,d.z*0.75+s.z*e],[0,1,0],gr*(1.05-Math.abs(v-0.6)*0.75)); if(q===9) lege(zimmer,fi,p.toArray(),d.toArray(),[0,1,0],gr*0.75); } }
    rund(x+Math.sign(x)*0.12,z+Math.sign(z)*0.12,0.40*gr); }
  // Hängepflanze am Holzarm an der Wand
  function haengepflanze(seite,u,y=2.15,gr=1){ const q=an(seite), s=seiten[seite], [x,,z]=s.o(u,0,0.26), g=s.w; q(rbox(0.045,0.26,0.035,0.012), HOLZ, {p:[u,y+0.42,0.02]}); q(rbox(0.035,0.035,0.30,0.012), HOLZ, {p:[u,y+0.50,0.15]}); q(rbox(0.03,0.03,0.22,0.01), HOLZ, {p:[u,y+0.42,0.10], r:[-0.75,0,0]});
    const t=stelle(g,x,y,z); for(let i=0;i<3;i++){ const a=i*2.094; t(schlauch([[0,0.49,0],[Math.cos(a)*0.09,0.2,Math.sin(a)*0.09],[Math.cos(a)*0.12*gr,0.02,Math.sin(a)*0.12*gr]],0.005,8,4), 0xc9a878); } t(dreh([[0,-0.13],[0.06,-0.125],[0.115,-0.05],[0.125,0.03],[0.112,0.035],[0,0.02]],22), TON, {s:[gr,gr,gr]});
    const b=blatt('efeu',0.085,0.036,0.35,0x3f7c39,0x84ba62); for(let r=0;r<11;r++){ const a=r*2.4, l=0.18+wuerfel()*0.55, p=[[Math.cos(a)*0.06,0.03,Math.sin(a)*0.06],[Math.cos(a)*0.17,0.05,Math.sin(a)*0.17],[Math.cos(a)*0.19,-l*0.5,Math.sin(a)*0.19],[Math.cos(a)*0.17,-l,Math.sin(a)*0.17]], k=new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(...v))); t(schlauch(p,0.0042,14,4), GRUEN); const n=5+l*12|0; for(let i=0;i<=n;i++){ const v=k.getPoint(i/n), e=i%2?1:-1; lege(g,b,[x+v.x,y+v.y,z+v.z],[Math.cos(a+e*1.1),-0.45,Math.sin(a+e*1.1)],[0,1,0],gr*(0.8+wuerfel()*0.5)); } }
  }
  const farn=(x,z,gr=1)=>palme(x,z,gr*0.9);
  const ente=(x,y,z,w,gr=1)=>{ const t=stelle(zimmer,x,y,z,w), g=0xffd23e;
    t(kugel(0.16*gr,20,14), g, {p:[0,0.13*gr,0], s:[1,0.82,1.15], m:'glanz'}); t(kugel(0.11*gr,18,14), g, {p:[0,0.31*gr,0.08*gr], m:'glanz'}); t(kugel(0.07*gr,12,8), g, {p:[0,0.18*gr,-0.17*gr], r:[0.7,0,0], s:[0.8,0.6,1.2], m:'glanz'});
    t(kugel(0.05*gr,12,8), 0xf28a32, {p:[0,0.29*gr,0.19*gr], s:[1.2,0.55,1], m:'glanz'});
    for(const a of [-1,1]){ t(kugel(0.018*gr,8,6), 0x2c1c12, {p:[a*0.055*gr,0.34*gr,0.172*gr], m:'glanz'}); t(kugel(0.08*gr,12,8), 0xf7c22c, {p:[a*0.145*gr,0.14*gr,-0.02*gr], s:[0.35,0.65,1], m:'glanz'}); } };

  /* ---------- Möbel, die mehrere Zimmer brauchen ---------- */
  const muster=(grund,f,art,wdh)=>bild(512,512,(c,w)=>{ c.fillStyle=grund; c.fillRect(0,0,w,w); c.strokeStyle=f; c.fillStyle=f; c.lineWidth=11; const k=w/6;
    if(art==='raute') for(let i=-8;i<9;i++){ c.beginPath(); c.moveTo(i*k,0); c.lineTo(i*k+w,w); c.stroke(); c.beginPath(); c.moveTo(i*k,w); c.lineTo(i*k+w,0); c.stroke(); }
    else if(art==='plus') for(let x=k/2;x<w;x+=k) for(let y=k/2;y<w;y+=k){ c.fillRect(x-18,y-5,36,10); c.fillRect(x-5,y-18,10,36); }
    else for(let x=64;x<w;x+=128) for(let y=64;y<w;y+=128) for(let q=0;q<4;q++){ const a=q*1.571; c.beginPath(); c.ellipse(x+Math.cos(a)*18,y+Math.sin(a)*18,18,10,a,0,7); c.fill(); }
    weben(c,w,w,'leinen',0.86); },{wdh});
  function kissen(x,y,z,w,kipp,tex,gr=1,sx=1,sy=1){ const g=new THREE.SphereGeometry(0.33,24,18), p=g.attributes.position;
    for(let i=0;i<p.count;i++){ const a=p.getX(i)/0.33,b=p.getY(i)/0.33,c=p.getZ(i)/0.33, q=(v)=>Math.sign(v)*Math.pow(Math.abs(v),0.42); p.setXYZ(i,q(a)*0.27*gr*(1-0.07*(1-b*b)),q(b)*0.27*gr*(1-0.07*(1-a*a)),c*0.125*gr*(1-0.6*Math.max(a*a,b*b))); }
    g.computeVertexNormals(); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)*1.7+0.5,p.getY(i)*1.7+0.5);
    const m=netz(zimmer,g,stoffMat(tex),x,y,z); m.rotation.order='YXZ'; m.rotation.set(kipp,w,0); m.scale.set(sx,sy,1);
    // Naht rundum und eine Falte in der Mitte: Kissen sind weich
    const P=[]; for(let i=0;i<40;i++){ const a=i/40*Math.PI*2, q=v=>Math.sign(v)*Math.pow(Math.abs(v),0.42), X=q(Math.cos(a)),Y=q(Math.sin(a)); P.push([X*0.27*gr*(1-0.07*(1-Y*Y)),Y*0.27*gr*(1-0.07*(1-X*X)),0]); }
    const n=new THREE.Euler(kipp,w,0,'YXZ'), e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(n)); teil(zimmer, schlauch(P,0.0075*gr,72,5,true), 0xf0dfc4, {p:[x,y,z], r:[e.x,e.y,e.z], s:[sx,sy,1], m:'stoff'}); return m; }
  // Sofa oder Sessel mit runden Armlehnen; Sitzhöhe 0.50
  function sofa(x,z,w,breite,sitze,f=0xeee4d3){ const t=stelle(zimmer,x,0,z,w), fh=0xf4ecdf, naht=0xd8c9b2;
    for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.045,0.03,0.13,12), HOLZ_D, {p:[a*(breite/2-0.13),0.065,b*0.35]});
    t(rbox(breite-0.06,0.24,0.92,0.06), f, {p:[0,0.25,0], m:'stoff'}); t(rbox(breite-0.10,0.66,0.24,0.10,3), f, {p:[0,0.60,-0.36], r:[-0.07,0,0], m:'stoff'});
    for(const a of [-1,1]){ const u=a*(breite/2-0.135); t(rbox(0.24,0.44,0.94,0.07,3), f, {p:[u,0.38,0], m:'stoff'}); t(zyl(0.142,0.142,0.90,22), f, {p:[u+a*0.012,0.60,0], r:[Math.PI/2,0,0], m:'stoff'}); t(kugel(0.142,22,10), f, {p:[u+a*0.012,0.60,0.45], s:[1,1,0.24], m:'stoff'}); t(ring(0.128,0.006,28,5), naht, {p:[u+a*0.012,0.60,0.468]}); t(kugel(0.142,22,10), f, {p:[u+a*0.012,0.60,-0.45], s:[1,1,0.24], m:'stoff'}); }
    const sw=(breite-0.56)/sitze; for(let i=0;i<sitze;i++){ const u=-(breite-0.56)/2+sw*(i+0.5); t(rbox(sw-0.012,0.19,0.76,0.075,3), fh, {p:[u,0.415,0.085], m:'stoff'}); t(rbox(sw-0.03,0.46,0.20,0.09,3), fh, {p:[u,0.73,-0.215], r:[-0.17,0,0], m:'stoff'}); for(const y of [-0.052,0.058]) t(keder(sw-0.014,0.758,0.075), naht, {p:[u,0.415+y,0.085], m:'stoff'}); t(keder(sw-0.036,0.454,0.09), naht, {p:[u,0.73,-0.125], r:[-0.17+Math.PI/2,0,0], m:'stoff'}); } }
  function stehlampe(x,z,h=1.5){ const t=stelle(zimmer,x,0,z); t(dreh([[0,0],[0.19,0],[0.195,0.02],[0.15,0.045],[0.05,0.06],[0.03,0.10],[0,0.10]],28), HOLZ_H); t(dreh([[0.018,0.06],[0.03,0.12],[0.018,0.2],[0.017,h*0.45],[0.03,h*0.48],[0.03,h*0.52],[0.017,h*0.55],[0.016,h-0.18],[0,h-0.18]],14), HOLZ_H); schirm(x,h,z,0.17,0.29,0.32,0.55); rund(x,z,0.22); }
  function schirm(x,y,z,ro,ru,h,hell=0.5){ const n=44,P=[],V=[],I=[],C=[]; for(let j=0;j<=1;j++) for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2, r=(j?ro:ru)*(1+0.022*(i%2)); P.push(Math.cos(a)*r,j?h/2:-h/2,Math.sin(a)*r); V.push(i/n,j); } for(let i=0;i<n;i++) I.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2)); g.setIndex(I); const g2=g.toNonIndexed(); g2.computeVertexNormals();
    const m=new THREE.Mesh(g2,new THREE.MeshStandardMaterial({color:0xfff1d8,emissive:0xffcf8a,emissiveIntensity:hell,roughness:0.95,side:THREE.DoubleSide})); m.position.set(x,y-h/2+0.02,z); m.castShadow=true; zimmer.add(m); const t=stelle(zimmer,x,y,z); t(ring(ru,0.008,40,6), 0xe9cfa4, {p:[0,-h+0.02,0], r:[Math.PI/2,0,0]}); t(ring(ro,0.008,32,6), 0xe9cfa4, {p:[0,0.02,0], r:[Math.PI/2,0,0]}); }
  function korb(t,x,y,z,b,h,d){ t(rbox(b,h,d,0.03), 0xd9ae78, {p:[x,y+h/2,z], m:'korb'}); t(rbox(b+0.02,0.03,d+0.02,0.013), 0xb98a55, {p:[x,y+h-0.01,z], m:'korb'}); for(const a of [-1,1]) t(ring(0.045,0.011,14,6,Math.PI), 0xb98a55, {p:[x,y+h*0.58,z+d/2+0.008]}); }
  function buecher(t,x0,x1,y,z,tief=0.2,farben=[0xd98a6c,0x9db592,0x7ea9bb,0xf0e4cf,0xe0b45f,0xa58bb0,0xc9705a]){ let u=x0; while(u<x1-0.03){ const b=0.028+wuerfel()*0.03, h=0.19+wuerfel()*0.09, kipp=wuerfel()<0.08?0.16:0, f=farben[wuerfel()*farben.length|0]; t(rbox(b,h,tief-wuerfel()*0.03,0.006,1), f, {p:[u+b/2+(kipp?0.02:0),y+h/2,z], r:[0,0,-kipp]}); if(wuerfel()<0.6) t(rbox(b*1.01,0.012,tief*0.6,0.002,1), 0xf6e7c8, {p:[u+b/2,y+h*0.8,z+tief*0.21]}); u+=b+0.003+(kipp?0.05:0); } }
  const griff=(t,x,y,z)=>t(kugel(0.022,12,9), GOLD, {p:[x,y,z], m:'glanz'});
  // Schranktür mit Rahmen und Füllung
  const front=(t,x,y,z,b,h,f=HOLZ_H,fi=HOLZ_T)=>{ t(rbox(b,h,0.035,0.012), f, {p:[x,y,z]}); t(rbox(b-0.11,h-0.11,0.018,0.006), fi, {p:[x,y,z+0.012]}); };
  return {tuer, haustuer, haus, zimmer, wand, hindernisse, fensterLicht, B, T, HOCH, block, rund, fleck, seiten, an, fenster, schliessen, boden, teppich, teppiche, sonnenfleck, knochen, topfpflanze, palme, haengepflanze, farn, ente, muster, kissen, sofa, stehlampe, schirm, korb, buecher, griff, front, plaetze:[]};
}

/* ---------- Bodenbilder ---------- */
// Dielen: jedes Brett ist ein eigener Ausschnitt aus dem gemalten Holz, mal heller, mal rötlicher
export const dielen=(t=[186,130,84])=>bild(2048,1024,(c,w,h)=>{ const n=8, k=h/n, bw=960, bh=350, stueck=(X,y,l,d)=>{ c.save(); c.beginPath(); c.rect(X,y,l,k); c.clip(); c.fillStyle=`rgb(${t[0]*d[0]+18|0},${t[1]*d[1]+14|0},${t[2]*d[2]+10|0})`; c.fillRect(X,y,l,k); c.globalCompositeOperation='multiply'; for(let a=X-d[3]*bw;a<X+l;a+=bw) for(let b=y-d[4]*bh;b<y+k;b+=bh) c.drawImage(STOFFE.holz,a,b,bw+1,bh+1); c.globalCompositeOperation='source-over';
      const g=c.createLinearGradient(0,y,0,y+k); g.addColorStop(0,'rgba(60,30,12,.46)'); g.addColorStop(.035,'rgba(60,30,12,.10)'); g.addColorStop(.07,'rgba(255,232,196,.22)'); g.addColorStop(.14,'rgba(255,232,196,0)'); g.addColorStop(.93,'rgba(60,30,12,0)'); g.addColorStop(1,'rgba(60,30,12,.34)'); c.fillStyle=g; c.fillRect(X,y,l,k);
      const e=c.createLinearGradient(X,0,X+16,0); e.addColorStop(0,'rgba(50,24,10,.80)'); e.addColorStop(.28,'rgba(50,24,10,.22)'); e.addColorStop(.5,'rgba(255,232,196,.26)'); e.addColorStop(1,'rgba(255,232,196,0)'); c.fillStyle=e; c.fillRect(X,y,16,k); for(const q of [0.24,0.76]) for(const a of [26,l-22]){ c.fillStyle='rgba(56,28,12,.62)'; c.beginPath(); c.arc(X+a,y+k*q,3.4,0,7); c.fill(); c.fillStyle='rgba(255,230,194,.30)'; c.beginPath(); c.arc(X+a+1,y+k*q+1.6,2,0,7); c.fill(); } c.restore(); };
  for(let j=0;j<n;j++){ const start=wuerfel()*500, laengen=[]; let r=w; while(r>0){ let l=560+wuerfel()*460; if(r-l<420) l=r; laengen.push(l); r-=l; } let x=start; for(const l of laengen){ const hell=1+(wuerfel()-0.5)*0.17, rot=(wuerfel()-0.5)*0.05, d=[hell+rot,hell,hell-rot,wuerfel(),wuerfel()]; stueck(x,j*k,l,d); if(x+l>w) stueck(x-w,j*k,l,d); x+=l; } } });
export const fliesen=(a,b,fuge,n,muster=true)=>bild(512,512,(c,w)=>{ const k=w/n; c.fillStyle=fuge; c.fillRect(0,0,w,w);
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){ c.fillStyle=muster&&(i+j)%2?a:b; c.beginPath(); c.roundRect(i*k+2.5,j*k+2.5,k-5,k-5,7); c.fill(); const g=c.createLinearGradient(i*k,j*k,i*k+k,j*k+k), h=wuerfel()*0.12; g.addColorStop(0,`rgba(255,255,255,${0.16+h})`); g.addColorStop(1,`rgba(120,80,50,${0.05+h*0.7})`); c.fillStyle=g; c.fill(); c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=1.5; c.beginPath(); c.moveTo(i*k+7,j*k+4); c.lineTo(i*k+k-7,j*k+4); c.stroke(); } });
