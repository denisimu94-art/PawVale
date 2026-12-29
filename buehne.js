// Die Holzbühne im Park für den Gehorsams-Wettkampf und das Siegerpodest, gebaut nach Nisis Bildern (29.12.).
// Eine eigene Szene mit eigenem Licht. Der Bühnenboden ist y=0, vorne ist +z, Maße in Metern. Was dort passiert, steht in wettkampf.js.
import * as THREE from 'three';
import {fertig,rbox,zyl,kugel,ring,dreh,schlauch,stelle as stelle_,bild,wuerfel,relief,zeit,MAT,DICHTE} from './bau.js';
import {park} from './garten.js';
import {CREME,GOLD,TON} from './werk.js';

const WAND_H=[0xb9885f,0xb28159,0xbf8e64,0xb6845c], UNTEN=[0x99683f,0x936239,0x9f6d44,0x96653d], BALKEN=0xb08057, PFOSTEN=0xac7a53, BODEN=[0xd0a882,0xc9a07a,0xd6ae88,0xcda47e], STUFE=0xd2aa84, TISCH=0x8f5f3c, PULT=0x7c4a2f, HELL_H=0xb07c50, DUNKEL=0x3a2c26, WIESE=-0.55;
/* Gehobeltes Holz: feiner gemasert als die Möbel zu Hause. Alle Holzfarben der Bühne bekommen es von selbst */
const HOLZ=new Set([...WAND_H,...UNTEN,STUFE,BALKEN,PFOSTEN,...BODEN,TISCH,PULT,HELL_H]); DICHTE.brett=[0.62,1.6];
const stelle=(...a)=>{ MAT.brett??=relief(new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.72,map:bild(1024,512,(c,h,w)=>{ c.fillStyle='#e9e6e3'; c.fillRect(0,0,h,w); c.transform(0,1,1,0,0,0); let z=5; const W=()=>(z=z*16807%2147483647)/2147483647;
    for(let i=0;i<420;i++){ const x=W()*w, a=0.05+W()*0.13, l=h*(0.25+W()*0.9), y=W()*h, s=W()*6; c.strokeStyle=W()<0.72?`rgba(84,52,34,${a})`:`rgba(255,250,240,${a*1.5})`; c.lineWidth=0.7+W()*2.2; for(const o of [-h,0]){ c.beginPath(); for(let k=0;k<=14;k++) c.lineTo(x+Math.sin(k*0.5+s)*4+Math.sin(k*0.17+s*2)*7,y+o+k/14*l); c.stroke(); } }
    for(let i=0;i<5;i++){ const x=40+W()*(w-80), y=60+W()*(h-120); for(let r=1;r<8;r++){ c.strokeStyle=`rgba(88,54,34,${0.20-r*0.02})`; c.lineWidth=1.6; c.beginPath(); c.ellipse(x,y,r*3.2,r*9,0,0,7); c.stroke(); } } },{wdh:[1,1]})}),0.0016); const f=stelle_(...a), g=(geo,farbe,o={})=>f(geo,farbe,{...o,m:o.m??(HOLZ.has(farbe)?'brett':undefined)}); g.ort=f.ort; return g; };
const ROT=0xc9484a, GRUEN=0x4f9560, GELB=0xe0b03e, BLAU=0x3f78ad, ORANGE=0xdd8437;
const glatt=t=>{ t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
const oben=x=>1.80+0.50*glatt((2.35-Math.abs(x))/2.35);      // die geschwungene Oberkante der Rückwand
export const PODEST={1:{x:0,y:0.52}, 2:{x:-0.92,y:0.36}, 3:{x:0.92,y:0.27}, z:-0.28};      // wo die drei sitzen

/* Gold: ein gemalter Glanzball statt echter Spiegelung, kostet fast nichts */
let goldMat=null; export const gold=()=>goldMat??=new THREE.MeshMatcapMaterial({matcap:bild(128,128,(c,w)=>{ c.fillStyle='#5c3a10'; c.fillRect(0,0,w,w); let g=c.createRadialGradient(52,46,4,64,64,64); g.addColorStop(0,'#fff6cf'); g.addColorStop(.22,'#f3cf72'); g.addColorStop(.55,'#c8932f'); g.addColorStop(.82,'#8a5a18'); g.addColorStop(1,'#c99a45'); c.fillStyle=g; c.beginPath(); c.arc(64,64,64,0,7); c.fill(); c.globalAlpha=.55; g=c.createLinearGradient(0,70,0,100); g.addColorStop(0,'rgba(255,226,150,0)'); g.addColorStop(.5,'#ffe9b0'); g.addColorStop(1,'rgba(255,226,150,0)'); c.fillStyle=g; c.fillRect(14,70,100,30); })});
const form=(punkte,tief,fase=0.006)=>{ const s=punkte instanceof THREE.Shape?punkte:new THREE.Shape(punkte.map(p=>new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s,{depth:tief,bevelEnabled:fase>0,bevelThickness:fase,bevelSize:fase,bevelOffset:-fase,bevelSegments:2,curveSegments:16}); };
/* ein Balken von a nach b */
const stab=(t,a,b,w,h,f,o={})=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), l=d.length(), e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(B,A,new THREE.Vector3(0,1,0)))); const m=A.add(B).multiplyScalar(0.5); t(rbox(w,h,l,Math.min(w,h)*0.16),f,{p:m.toArray(),r:[e.x,e.y,e.z],...o}); };
const pfote=(t,x,y,z,g,f,dick=0.35,o={})=>{ t(kugel(0.115*g,20,14),f,{p:[x,y-0.055*g,z],s:[1.12,0.92,dick],...o}); for(const [u,v,w,k] of [[-0.150,0.045,0.35,0.85],[-0.055,0.125,0.10,1],[0.055,0.125,-0.10,1],[0.150,0.045,-0.35,0.85]]) t(kugel(0.052*g*k,14,10),f,{p:[x+u*g,y+v*g,z],r:[0,0,w],s:[0.86,1.18,dick*1.5],...o}); };

/* Rosette mit Bändern: zeigt nach +z. liegt: flach auf dem Tisch */
function rosette(t,x,y,z,g,f,mitte,b1,b2,kipp=0){ const n=22, q=stelle(new THREE.Group(),0,0,0); void q; const c=Math.cos(kipp), s=Math.sin(kipp), P=(a,b,d)=>[x+a,y+b*c-d*s,z+b*s+d*c];
  for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; t(rbox(0.030*g,0.075*g,0.010*g,0.004*g),f,{p:P(Math.sin(a)*0.085*g,Math.cos(a)*0.085*g,(i%2)*0.006*g),r:[kipp,0,-a]}); }
  t(zyl(0.072*g,0.078*g,0.020*g,26),f,{p:P(0,0,0.004*g),r:[Math.PI/2+kipp,0,0]}); t(zyl(0.050*g,0.054*g,0.018*g,26),mitte,{p:P(0,0,0.018*g),r:[Math.PI/2+kipp,0,0],m:'glanz'});
  for(const [k,b] of [[-1,b1],[1,b2]]) t(form([[-0.030*g,0],[0.030*g,0],[0.034*g,-0.24*g],[0.004*g,-0.205*g],[-0.026*g,-0.24*g]],0.005*g,0),b,{p:P(k*0.020*g,-0.045*g,-0.006*g-k*0.003*g),r:[kipp,0,k*0.17],m:'stoff'}); }

/* Blätterwerk: viele kleine Büschel auf einmal gezeichnet, immer zur Kamera gedreht */
function laub(szene,orte){ const tex=bild(256,256,(c,w)=>{ const F=['#28401a','#365522','#4c6f2f','#698f42','#8fb05a']; for(let i=0;i<70;i++){ const a=Math.random()*6.28, r=Math.sqrt(Math.random())*92, x=128+Math.cos(a)*r, y=128+Math.sin(a)*r*0.9; c.save(); c.translate(x,y); c.rotate(Math.random()*6.28); c.fillStyle=F[Math.min(4,Math.max(0,(i/70*3.4+(128-y)/64+Math.random()-0.5)|0))]; c.beginPath(); c.moveTo(-26,0); c.quadraticCurveTo(-4,-18,26,0); c.quadraticCurveTo(-4,18,-26,0); c.fill(); c.strokeStyle='rgba(30,54,20,.35)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-21,0); c.lineTo(21,0); c.stroke(); c.restore(); } });
  const n=orte.length, g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2)); g.setIndex([0,1,2,0,2,3]);
  g.setAttribute('ort',new THREE.InstancedBufferAttribute(new Float32Array(orte.flatMap(o=>[o[0],o[1],o[2],o[3]])),4)); g.setAttribute('ton',new THREE.InstancedBufferAttribute(new Float32Array(orte.flatMap(o=>[o[4],o[5]??Math.random()*6.28])),2)); g.instanceCount=n;
  const m=new THREE.ShaderMaterial({uniforms:{uB:{value:tex},uZeit:zeit}, side:THREE.DoubleSide, vertexShader:'attribute vec4 ort; attribute vec2 ton; uniform float uZeit; varying vec2 vU; varying float vT,vO; void main(){ vU=uv; vT=ton.x; vO=position.y; float s=sin(ton.y+sin(uZeit*.8+ort.x*2.)*.06), c=cos(ton.y+sin(uZeit*.8+ort.x*2.)*.06); vec4 p=modelViewMatrix*vec4(ort.xyz+vec3(sin(uZeit*.7+ort.y*3.+ort.x)*.012,0.,0.),1.); p.xy+=mat2(c,s,-s,c)*position.xy*ort.w; gl_Position=projectionMatrix*p; }',
    fragmentShader:'uniform sampler2D uB; varying vec2 vU; varying float vT,vO; void main(){ vec4 c=texture2D(uB,vU); if(c.a<.5) discard; gl_FragColor=vec4(c.rgb*vT*vec3(1.05,1.,.92),1.);\n#include <colorspace_fragment>\n}'});
  const k=new THREE.Mesh(g,m); k.frustumCulled=false; szene.add(k); return k; }

export function baueBuehne(){
  const szene=new THREE.Scene(); szene.background=new THREE.Color(0xcfe3ea); szene.add(park(WIESE));
  szene.add(new THREE.HemisphereLight(0xf6f8ff,0xe0c8a8,2.45)); const sonne=new THREE.DirectionalLight(0xffeacb,1.70); sonne.position.set(3.6,6.4,5.2); sonne.castShadow=true; sonne.shadow.mapSize.set(2048,2048); sonne.shadow.bias=-0.0005; sonne.shadow.normalBias=0.02; sonne.shadow.radius=4; Object.assign(sonne.shadow.camera,{left:-4,right:4,top:3.4,bottom:-3.4,near:1,far:16}); szene.add(sonne);
  const G=new THREE.Group(); szene.add(G); const t=stelle(G,0,0,0), Au=new THREE.Group(); G.add(Au); const golden=[];      // golden: alles, was den Goldglanz bekommt
  const au=(geo,o={})=>{ const m=new THREE.Mesh(geo,gold()); m.position.set(...(o.p||[0,0,0])); m.rotation.set(...(o.r||[0,0,0])); m.scale.set(...(o.s||[1,1,1])); m.castShadow=true; m.updateMatrix(); golden.push(m); };

  /* ---------- Boden: Dielen von hinten nach vorn, vorne ein Balken, darunter Bretter und eine Stufe ---------- */
  for(let i=0;i<30;i++) t(rbox(0.216,0.05,3.66,0.007),BODEN[(i*7+(i>>2))%4],{p:[-3.19+i*0.22,-0.025,-0.07]});
  t(rbox(6.72,0.15,0.17,0.022),BALKEN,{p:[0,-0.068,1.80]}); for(const a of [-1,1]) t(rbox(0.12,0.14,3.7,0.018),BALKEN,{p:[a*3.33,-0.072,-0.05]});
  for(let i=0;i<30;i++) t(rbox(0.212,0.42,0.03,0.006),UNTEN[(i*5+1)%4],{p:[-3.19+i*0.22,-0.35,1.77]}); t(rbox(6.6,0.07,0.05,0.012),PFOSTEN,{p:[0,-0.52,1.80]});
  t(rbox(2.72,0.075,0.50,0.02),STUFE,{p:[0,-0.262,2.09]}); t(rbox(2.62,0.26,0.44,0.012),UNTEN[2],{p:[0,-0.42,2.07]});

  t(rbox(6.6,0.02,3.6,0.005),0x4a3020,{p:[0,-0.065,-0.05]}); t(rbox(5.5,1.70,0.02,0.005),0x4a3020,{p:[0,0.86,-1.955]}); t(rbox(6.5,0.40,0.02,0.005),0x3f291b,{p:[0,-0.34,1.745]});      // dunkel hinter den Fugen

  /* ---------- Rückwand mit geschwungenem Balken ---------- */
  for(let i=0;i<25;i++){ const b=5.5/25, x=-2.75+b/2+i*b, h=k=>oben(x+k)-0.06; t(form([[-b/2+0.002,0],[b/2-0.002,0],[b/2-0.002,h(b/2)],[-b/2+0.002,h(-b/2)]],0.03,0.007),WAND_H[(i*3+(i>>1))%4],{p:[x,0,-1.93]}); }
  { const O=[],U=[]; for(let i=0;i<=56;i++){ const x=-2.75+i/56*5.5; O.push([x,oben(x)+0.02]); U.unshift([x,oben(x)-0.13]); } t(form([...O,...U],0.15,0.016),BALKEN,{p:[0,0,-1.96]}); }
  for(const a of [-1,1]){ t(rbox(0.21,2.04,0.21,0.022),PFOSTEN,{p:[a*2.82,1.02,-1.86]}); t(rbox(0.25,0.05,0.25,0.014),BALKEN,{p:[a*2.82,2.05,-1.86]}); t(rbox(0.15,oben(1.17)-0.10,0.055,0.012),BALKEN,{p:[a*1.17,(oben(1.17)-0.10)/2,-1.875]}); }
  for(const [x,b] of [[-1.98,1.46],[0,2.19],[1.98,1.46]]) t(rbox(b,0.15,0.05,0.012),PFOSTEN,{p:[x,0.075,-1.875]});

  /* ---------- Schild mit Pfote ---------- */
  const schild=(g,b=0)=>{ const w=0.50*g-b,h=0.245*g-b,r=0.085*g, s=new THREE.Shape(); s.moveTo(-w+r,h); s.lineTo(-0.30*g,h); s.quadraticCurveTo(-0.24*g,h,-0.21*g,h+0.045*g); s.quadraticCurveTo(0,h+0.17*g,0.21*g,h+0.045*g); s.quadraticCurveTo(0.24*g,h,0.30*g,h); s.lineTo(w-r,h); s.absarc(w,h,r,Math.PI,Math.PI*1.5,false); s.lineTo(w,-h+r); s.absarc(w,-h,r,Math.PI/2,Math.PI,false); s.lineTo(0.30*g,-h); s.quadraticCurveTo(0.24*g,-h,0.21*g,-h-0.045*g); s.quadraticCurveTo(0,-h-0.17*g,-0.21*g,-h-0.045*g); s.quadraticCurveTo(-0.24*g,-h,-0.30*g,-h); s.lineTo(-w+r,-h); s.absarc(-w,-h,r,0,Math.PI/2,false); s.lineTo(-w,h-r); s.absarc(-w,h,r,Math.PI*1.5,Math.PI*2,false); return s; };
  t(form(schild(1),0.045,0.014),STUFE,{p:[0,1.30,-1.90]}); t(form(schild(1,0.045),0.010,0.005),TISCH,{p:[0,1.30,-1.848]}); t(form(schild(1,0.058),0.012,0.005),WAND_H[0],{p:[0,1.30,-1.842]}); pfote(t,0,1.285,-1.822,1.22,BODEN[2],0.34); for(const a of [-1,1]) t(kugel(0.014,10,8),TISCH,{p:[a*0.40,1.30,-1.824],s:[1,1,0.6]});

  /* ---------- Wimpel und Lichterketten ---------- */
  const wimpel=[ROT,BLAU,GELB,ROT,GRUEN], wimpelR=[ROT,GELB,GRUEN,ORANGE,ROT]; for(const [a,F] of [[-1,wimpel],[1,wimpelR]]){ const L=u=>{ const x=0.02+u*1.13; return [a*x, 2.17-0.24*Math.pow(u,0.62)-0.05*Math.sin(Math.PI*u), -1.78]; }; t(schlauch(Array.from({length:12},(_,i)=>L(i/11)),0.0045,30,5),0x6d5a4a); F.forEach((f,i)=>{ const p=L((i+0.5)/5), q=L((i+0.9)/5), w=Math.atan2(q[1]-p[1],q[0]-p[0])*(a<0?1:1); t(form([[-0.085,0],[0.085,0],[0,-0.215]],0.004,0),f,{p:[p[0],p[1]+0.002,p[2]],r:[-0.06,0.05*(i%2?1:-1),a<0?w+Math.PI:w],m:'stoffD'}); }); }
  const birnen=[]; for(const a of [-1,1]){ const L=u=>[a*(1.17+u*1.56), 1.93-0.20*u-0.32*4*u*(1-u)*0.82, -1.77]; t(schlauch(Array.from({length:14},(_,i)=>L(i/13)),0.006,40,5),DUNKEL); for(let i=0;i<6;i++){ const p=L(0.03+i*0.185); t(zyl(0.015,0.018,0.045,10),DUNKEL,{p:[p[0],p[1]-0.022,p[2]]}); birnen.push([p[0],p[1]-0.072,p[2]]); } }
  const lampen=new THREE.InstancedMesh(new THREE.SphereGeometry(0.030,14,10),new THREE.MeshBasicMaterial({color:0xffe3a0}),birnen.length), M=new THREE.Matrix4(); birnen.forEach((p,i)=>lampen.setMatrixAt(i,M.makeScale(1,1.25,1).setPosition(...p))); G.add(lampen);
  { const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(birnen.flatMap(p=>[p[0],p[1],p[2]+0.03]),3)); const s=new THREE.Points(g,new THREE.PointsMaterial({size:0.42,map:bild(64,64,(c)=>{ const r=c.createRadialGradient(32,32,2,32,32,32); r.addColorStop(0,'rgba(255,226,150,.85)'); r.addColorStop(.3,'rgba(255,205,120,.32)'); r.addColorStop(1,'rgba(255,190,100,0)'); c.fillStyle=r; c.fillRect(0,0,64,64); }),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); G.add(s); }

  /* ---------- Geländer ---------- */
  for(const a of [-1,1]){ const v=[a*3.12,0,0.42]; t(rbox(0.17,1.02,0.17,0.02),PFOSTEN,{p:[v[0],0.51,v[2]]}); t(rbox(0.21,0.045,0.21,0.014),BALKEN,{p:[v[0],1.03,v[2]]}); stab(t,[a*2.88,0.92,-1.78],[a*3.12,0.90,0.36],0.10,0.085,BALKEN); stab(t,[a*2.88,0.17,-1.78],[a*3.12,0.17,0.36],0.075,0.075,PFOSTEN); for(let i=0;i<9;i++){ const u=(i+0.9)/10; t(rbox(0.045,0.74,0.060,0.008),PFOSTEN,{p:[a*(2.88+0.24*u),0.53,-1.78+2.14*u]}); } }

  /* ---------- Tisch mit Pokal, Rosetten und Keksglas ---------- */
  { const q=stelle(G,-1.98,0,-1.36), h=0.62; q(rbox(1.16,0.055,0.52,0.014),BALKEN,{p:[0,h-0.027,0]}); q(rbox(1.04,0.09,0.42,0.01),TISCH,{p:[0,h-0.095,0]}); for(const a of [-1,1]) for(const b of [-1,1]) q(rbox(0.075,h-0.05,0.075,0.012),TISCH,{p:[a*0.50,(h-0.05)/2,b*0.19]});
    pokal(q,au,-0.24,h,-0.06,1,[-1.98,-1.36]);
    const R=(...a)=>{ rosette((g,f,o)=>q(g,f,o),...a); }; R(0.075,h+0.155,-0.06,0.95,ORANGE,0xe9b54c,0x9b6cc0,CREME); R(-0.29,h+0.008,0.20,0.85,ROT,0xf1ead9,ROT,CREME,-1.25); R(-0.08,h+0.008,0.20,0.85,BLAU,0xf1ead9,BLAU,CREME,-1.25); for(const [x,f] of [[-0.29,ROT],[-0.08,BLAU]]) for(const [k,b] of [[-1,f],[1,CREME]]) q(form([[-0.026,0],[0.026,0],[0.030,-0.24],[0.003,-0.205],[-0.023,-0.24]],0.004,0),b,{p:[x+k*0.021,h+0.004,0.268+k*0.002],r:[0,0,k*0.10],m:'stoff'});
    q(zyl(0.082,0.082,0.20,24),0xd8c3a0,{p:[0.335,h+0.10,-0.07],s:[0.97,0.86,0.97],m:'matt'}); for(let i=0;i<26;i++){ const a=i*2.4, y=0.03+(i%7)*0.024; q(kugel(0.026,9,7),i%2?0xb98148:0xa9713c,{p:[0.335+Math.cos(a)*0.066,h+y,-0.07+Math.sin(a)*0.066],s:[1,0.75,1]}); } q(zyl(0.090,0.090,0.030,24),HELL_H,{p:[0.335,h+0.218,-0.07]}); q(kugel(0.045,16,10),CREME,{p:[0.335,h+0.105,0.012],s:[1,1.1,0.18]}); pfote((g,f,o)=>q(g,f,o),0.335,h+0.105,0.021,0.18,0xc27a4a,0.4);
    for(let i=0;i<9;i++) q(kugel(0.024,9,7),i%2?0xc08a50:0xb47a42,{p:[0.16+((i*37)%30)/100,h+0.010,0.075+((i*53)%14)/100],s:[1.15,0.42,0.95],r:[0,i,0]});
    const glas=new THREE.Mesh(new THREE.CylinderGeometry(0.093,0.093,0.205,28,1,true),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:0.20,roughness:0.08,side:THREE.DoubleSide,depthWrite:false})); glas.position.set(-1.98+0.335,h+0.103,-1.43); G.add(glas); }

  /* ---------- Rednerpult und Mikrofon ---------- */
  { const q=stelle(G,2.02,0,-0.72,-0.10); q(rbox(0.56,0.045,0.46,0.012),PULT,{p:[0,0.022,0]}); q(rbox(0.46,0.045,0.36,0.012),PULT,{p:[0,0.067,0]}); q(rbox(0.32,0.06,0.27,0.02),PULT,{p:[0,0.115,0]}); q(rbox(0.22,0.80,0.19,0.012),PULT,{p:[0,0.52,0]}); q(rbox(0.15,0.62,0.012,0.004),TISCH,{p:[0,0.52,0.098]}); q(rbox(0.32,0.05,0.27,0.012),PULT,{p:[0,0.925,0]}); q(rbox(0.60,0.16,0.40,0.016),PULT,{p:[0,1.02,0]}); q(rbox(0.50,0.10,0.012,0.004),TISCH,{p:[0,1.02,0.202]}); q(rbox(0.68,0.035,0.48,0.010),PULT,{p:[0,1.125,0.015],r:[0.16,0,0]}); q(rbox(0.68,0.05,0.035,0.010),PULT,{p:[0,1.10,0.245]});
    const mx=1.93, mz=-0.30; t(zyl(0.135,0.150,0.028,28),DUNKEL,{p:[mx,0.014,mz],m:'glanz'}); t(kugel(0.06,16,10),DUNKEL,{p:[mx,0.030,mz],s:[1.4,0.35,1.4],m:'glanz'}); au(zyl(0.012,0.012,1.24,12),{p:[mx,0.64,mz]}); t(zyl(0.019,0.019,0.11,12),DUNKEL,{p:[mx,0.86,mz],m:'glanz'}); au(zyl(0.026,0.018,0.07,14),{p:[mx,1.275,mz]}); t(kugel(0.060,18,14),0x4c4037,{p:[mx,1.41,mz],s:[1,1.42,0.92],m:'glanz'}); for(let i=0;i<7;i++){ const u=-0.066+i*0.022, r=0.062*Math.sqrt(Math.max(0.05,1-Math.pow(u/0.088,2))); au(ring(r,0.0052,26,6),{p:[mx,1.41+u,mz],r:[Math.PI/2,0,0],s:[1,0.94,1]}); } for(const a of [-1,0,1]) au(rbox(0.010,0.165,0.012,0.004),{p:[mx+a*0.034,1.41,mz+0.053-Math.abs(a)*0.010]}); }

  /* ---------- goldene Muschellampen am Rand ---------- */
  for(const x of [-2.62,-1.62,1.62,2.62]){ const z=1.58; au(zyl(0.080,0.090,0.022,24),{p:[x,0.011,z]}); au(zyl(0.028,0.045,0.04,16),{p:[x,0.040,z]}); for(let i=0;i<7;i++){ const w=(i-3)*0.27, l=1-Math.abs(i-3)*0.055; au(new THREE.SphereGeometry(0.058,12,12),{p:[x-Math.sin(w)*0.072,0.145+Math.cos(w)*0.030,z+0.012],r:[0,0,w],s:[0.56,1.62*l,0.92]}); } }

  /* ---------- geflochtene Matte mit Pfote ---------- */
  { const tex=bild(1024,1024,(c,w)=>{ const m=w/2; c.fillStyle='#c79d6c'; c.fillRect(0,0,w,w); for(const [r,f] of [[512,'#bd9060'],[408,'#ecdcbb'],[372,'#c39866'],[330,'#ecdcbb'],[308,'#c79d6c'],[292,'#efe1c4']]){ c.fillStyle=f; c.beginPath(); c.arc(m,m,r,0,7); c.fill(); }
      c.fillStyle='#bf9260'; const E=(x,y,a,b,k)=>{ c.beginPath(); c.ellipse(m+x,m+y,a,b,k,0,7); c.fill(); }; E(0,70,112,86,0); for(const [x,y,k] of [[-162,-8,-0.4],[-62,-100,-0.12],[62,-100,0.12],[162,-8,0.4]]) E(x,y,44,58,k);
      for(let r=12;r<512;r+=13){ const n=Math.max(8,Math.round(r*0.42)); for(let i=0;i<n;i++){ const a=i/n*6.2832+(r%26?0.05:0); c.save(); c.translate(m+Math.cos(a)*r,m+Math.sin(a)*r); c.rotate(a+Math.PI/2+0.5); c.fillStyle='rgba(255,246,222,.20)'; c.beginPath(); c.ellipse(0,-1,7.5,3.4,0,0,7); c.fill(); c.strokeStyle='rgba(92,58,26,.28)'; c.lineWidth=1.5; c.stroke(); c.restore(); } c.strokeStyle='rgba(84,52,24,.30)'; c.lineWidth=2; c.beginPath(); c.arc(m,m,r+6.5,0,7); c.stroke(); } });
    tex.anisotropy=8; const g=new THREE.CircleGeometry(1.12,72); g.rotateX(-Math.PI/2); const k=new THREE.Mesh(g,relief(new THREE.MeshStandardMaterial({map:tex,roughness:0.95}),0.004,0.12)); k.position.set(0,0.019,MATTE.z); k.receiveShadow=true; G.add(k); t(ring(1.115,0.011,90,8),0xb38654,{p:[0,0.010,MATTE.z],r:[Math.PI/2,0,0]}); }

  /* ---------- Blumen vorne, Zaun, Bäume und Büsche ---------- */
  const L=[]; for(const [a,F] of [[-1,[0xa588d6,0xb79be2,0xd3c0f0]],[1,[0xf0c35a,0xf5d47c,0xe9a94a]]]){ const q=stelle(G,a*3.05,WIESE,2.20); q(dreh([[0,0],[0.19,0],[0.23,0.04],[0.27,0.26],[0.285,0.27],[0.285,0.31],[0.24,0.31],[0.23,0.28],[0,0.27]],28),TON); for(let i=0;i<30;i++){ const w=i*2.4, r=Math.sqrt(i/30)*0.30, y=0.40+0.16*(1-r/0.3)+((i*7)%5)*0.014, X=Math.cos(w)*r, Z=Math.sin(w)*r; for(let k=0;k<6;k++){ const b=k/6*6.283; q(kugel(0.019,7,5),F[i%3],{p:[X+Math.cos(b)*0.026,y,Z+Math.sin(b)*0.026],s:[1,0.5,1]}); } q(kugel(0.014,7,5),0xf2c14e,{p:[X,y+0.008,Z]}); } for(let i=0;i<20;i++){ const w=i*2.4, r=0.08+0.26*((i*3)%7)/7; L.push([a*3.05+Math.cos(w)*r,WIESE+0.34+0.05*(i%3),2.20+Math.sin(w)*r,0.11,0.85+0.1*(i%3)]); } }
  for(const a of [-1,1]){ for(let i=0;i<5;i++) t(rbox(0.13,0.95,0.13,0.02),PFOSTEN,{p:[a*(3.7+i*1.5),WIESE+0.47,-2.5-i*0.12]}); for(const y of [0.40,0.74]) stab(t,[a*3.6,WIESE+y,-2.5],[a*9.8,WIESE+y,-3.0],0.05,0.11,BALKEN); }
  const baum=(x,z,h,r,n)=>{ t(schlauch([[x,WIESE-0.1,z],[x+0.04,WIESE+h*0.4,z],[x-0.05,WIESE+h*0.75,z+0.05],[x,WIESE+h,z]],0.17*r/1.5,16,10),0x7d5a40); for(const [u,v,w] of [[0.8,0.55,0.1],[-0.7,0.6,0.25],[0.2,0.7,-0.5]]) t(schlauch([[x,WIESE+h*0.68,z],[x+u*r*0.45,WIESE+h*0.68+v*0.55,z+w*0.5],[x+u*r*0.8,WIESE+h*0.68+v*1.2,z+w]],0.055,12,7),0x7d5a40);
    for(let i=0;i<n;i++){ const a=wuerfel()*6.283, b=Math.acos(wuerfel()*2-1), q=Math.pow(wuerfel(),0.35)*r, X=Math.sin(b)*Math.cos(a)*q*1.12, Y=Math.cos(b)*q*0.80, Z=Math.sin(b)*Math.sin(a)*q; L.push([x+X,WIESE+h+r*0.45+Y,z+Z,0.27+wuerfel()*0.17,0.50+0.34*(Y/r+0.8)+0.20*(Z/r)+wuerfel()*0.16]); } };
  baum(-4.45,-2.9,2.5,1.65,340); baum(4.55,-3.0,2.6,1.7,340); baum(-8.2,-6.5,2.7,1.8,170); baum(8.4,-7.2,2.9,1.9,170); baum(-2.6,-8.6,2.9,1.9,150); baum(3.1,-9.6,3.0,2.0,150);
  const busch=(x,z,r,n)=>{ for(let i=0;i<n;i++){ const a=wuerfel()*6.283, q=Math.sqrt(wuerfel())*r, y=wuerfel()*r*0.9*(1-q/r*0.6); L.push([x+Math.cos(a)*q,WIESE+0.10+y,z+Math.sin(a)*q*0.7,0.17+wuerfel()*0.09,0.55+0.50*y/r+wuerfel()*0.14]); } }; for(const [x,z,r] of [[-3.75,-2.0,0.55],[3.8,-1.9,0.6],[-5.6,-3.4,0.7],[5.7,-3.6,0.7],[-3.6,1.0,0.32],[3.65,0.9,0.34],[-7,-4.2,0.8],[7.2,-4.4,0.8]]) busch(x,z,r,64);
  L.sort((p,q)=>p[2]-q[2]); laub(szene,L); fertig();
  const eins=(liste,ziel)=>{ const pos=[],nor=[]; for(const m of liste){ const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); const k=new THREE.Mesh(g,gold()); k.castShadow=true; ziel.add(k); return k; };      // alles Goldene in einem Zug zeichnen
  eins(golden,Au);

  /* ---------- Siegerpodest: steht nur bei der Siegerehrung auf der Matte ---------- */
  const podest=new THREE.Group(); podest.visible=false; szene.add(podest); golden.length=0;
  { const q=stelle(podest,0,0,PODEST.z), T=0.80, kiste=(x,b,h)=>{ q(rbox(b,h-0.05,T-0.06,0.010),UNTEN[2],{p:[x,(h-0.05)/2,0]}); q(rbox(b+0.05,0.055,T+0.04,0.014),STUFE,{p:[x,h-0.027,0]}); q(rbox(b+0.05,0.07,T+0.02,0.014),PFOSTEN,{p:[x,0.035,0]}); }, z=(T-0.06)/2, Z=PODEST.z+z;
    kiste(-0.92,0.88,PODEST[2].y); kiste(0.92,0.88,PODEST[3].y); kiste(0,0.94,PODEST[1].y);
    const ziffer=(P,x,y,g)=>au(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0]*g,p[1]*g,0)),false,'catmullrom',0.4),40,0.020*g/0.2*1.0,10),{p:[x,y,Z+0.010],s:[1,1,0.8]});
    ziffer([[-0.30,0.26],[-0.16,0.46],[0.10,0.48],[0.27,0.28],[0.16,0.02],[-0.12,-0.28],[-0.31,-0.46],[0,-0.46],[0.32,-0.46]],-1.02,0.192,0.195); ziffer([[-0.27,0.36],[-0.05,0.49],[0.20,0.40],[0.22,0.16],[0.0,0.03],[0.02,0.03],[0.26,-0.12],[0.24,-0.38],[-0.02,-0.49],[-0.30,-0.36]],0.80,0.146,0.118);
    const gp=(g,f,o)=>au(g,{p:[o.p[0],o.p[1],o.p[2]],r:o.r,s:o.s}); q(form(new THREE.Shape(Array.from({length:60},(_,i)=>{ const a=i/60*6.283, r=0.150+0.011*Math.cos(a*7); return new THREE.Vector2(Math.cos(a)*r*1.04,Math.sin(a)*r); })),0.008,0.005),TISCH,{p:[0,0.245,z-0.002]}); pfote(gp,0,0.250,Z+0.014,0.66,0,0.26); t2ziffer(podest,Z);
    const R=(...a)=>rosette((g,f,o)=>q(g,f,o),...a); R(0.33,0.375,z+0.008,0.62,BLAU,0xe9b54c,BLAU,0xe9b54c); R(-0.60,0.225,z+0.008,0.56,ROT,0xe4e6e8,ROT,0xe9ecee); R(1.20,0.172,z+0.008,0.44,GRUEN,0xc9854f,GRUEN,0xb97a48); fertig(); eins(golden,podest); }

  const hoehe=(x,z)=>podest.visible&&Math.abs(z-PODEST.z)<0.42&&Math.abs(x)<1.38 ? (Math.abs(x)<0.48?PODEST[1].y:x<0?PODEST[2].y:PODEST[3].y) : Math.hypot(x,z-MATTE.z)<1.1 ? 0.019 : z>2.36||Math.abs(x)>3.35 ? WIESE : z>1.88 ? (Math.abs(x)<1.36?-0.225:WIESE) : 0;
  return {szene, sonne, podest, hoehe, schritt(dt){ void dt; }};
}
export const MATTE={x:0,z:0.05};
/* die 1 in der goldenen Pfote */
function t2ziffer(gruppe,Z){ const t=stelle(gruppe,0,0,0); t(rbox(0.020,0.088,0.012,0.005),PULT,{p:[0.004,0.212,Z+0.040]}); t(rbox(0.034,0.016,0.012,0.005),PULT,{p:[-0.010,0.246,Z+0.040],r:[0,0,0.65]}); t(rbox(0.052,0.016,0.012,0.005),PULT,{p:[0.004,0.172,Z+0.040]}); }
/* Pokal: Schale mit zwei Henkeln auf dunklem Sockel. q: stelle(), au: Goldteile, ab: wo q steht */
export function pokal(q,au,x,y,z,g,[X,Z]){ q(rbox(0.21*g,0.085*g,0.15*g,0.010),0x3d2820,{p:[x,y+0.042*g,z],m:'glanz'}); q(rbox(0.16*g,0.02*g,0.11*g,0.006),0x3d2820,{p:[x,y+0.094*g,z],m:'glanz'}); au(rbox(0.095*g,0.036*g,0.006,0.002),{p:[X+x,y+0.045*g,Z+z+0.077*g]});
  au(dreh([[0,0],[0.062,0],[0.064,0.014],[0.030,0.030],[0.017,0.060],[0.026,0.080],[0.017,0.098],[0.030,0.118],[0.075,0.150],[0.108,0.210],[0.118,0.285],[0.121,0.292],[0.112,0.292],[0.100,0.215],[0,0.150]].map(p=>[p[0]*g,p[1]*g]),36),{p:[X+x,y+0.104*g,Z+z]}); for(const a of [-1,1]) au(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.105,0.262],[0.150,0.290],[0.182,0.262],[0.172,0.205],[0.128,0.182],[0.092,0.176]].map(p=>new THREE.Vector3(a*p[0]*g,p[1]*g,0))),24,0.0085*g,8),{p:[X+x,y+0.104*g,Z+z]}); }
