// Bausteine: weiche Formen mit Farbe und Oberfläche, gesammelt und pro Material zu einem Netz verschmolzen
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const zeit = {value:0};                       // läuft in spiel.js, bewegt Blätter, Vorhänge und den Garten
let zuf=7; export const wuerfel = () => (zuf=(zuf*16807)%2147483647)/2147483647;

// Leinwand-Bilder
export function bild(w,h,mal,{wdh}={}){
  const c=document.createElement('canvas'); c.width=w; c.height=h; mal(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  if(wdh){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(wdh[0],wdh[1]); }
  return t;
}
/* ---------- Oberflächen: fast weiße Bilder, die mit der Farbe malgenommen werden ---------- */
const maserung = bild(512,256,(c,w,h)=>{ c.fillStyle='#f6f1ec'; c.fillRect(0,0,w,h);
  for(let i=0;i<150;i++){ const y=wuerfel()*h, a=2+wuerfel()*7, ph=wuerfel()*6, dunkel=wuerfel()<0.7; c.strokeStyle=dunkel?`rgba(120,74,44,${0.05+wuerfel()*0.13})`:`rgba(255,250,240,${0.10+wuerfel()*0.2})`; c.lineWidth=0.6+wuerfel()*2.4;
    for(const o of [-h,0,h]){ c.beginPath(); for(let x=0;x<=w;x+=16){ const yy=y+o+Math.sin(x/w*Math.PI*2+ph)*a+Math.sin(x/w*Math.PI*4+ph*2)*a*0.35; x?c.lineTo(x,yy):c.moveTo(x,yy); } c.stroke(); } }
  for(let i=0;i<5;i++){ const x=40+wuerfel()*(w-80), y=30+wuerfel()*(h-60); for(let k=6;k>0;k--){ c.strokeStyle=`rgba(110,66,38,${0.07})`; c.lineWidth=1.4; c.beginPath(); c.ellipse(x,y,k*4.2,k*1.7,0,0,7); c.stroke(); } } },{wdh:[1,1]});
const gewebe = bild(256,256,(c,w,h)=>{ c.fillStyle='#f3efea'; c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=4) for(let x=0;x<w;x+=4){ const s=((x+y)/4)%2; c.fillStyle=s?`rgba(120,96,74,${0.05+wuerfel()*0.09})`:`rgba(255,255,255,${0.12+wuerfel()*0.25})`; c.fillRect(x,y,4,4); }
  for(let i=0;i<260;i++){ c.strokeStyle=`rgba(130,104,80,${wuerfel()*0.08})`; const x=wuerfel()*w,y=wuerfel()*h; c.beginPath(); c.moveTo(x,y); c.lineTo(x+(i%2?14:0),y+(i%2?0:14)); c.stroke(); } },{wdh:[1,1]});
const flecht = bild(256,256,(c,w,h)=>{ c.fillStyle='#8d6843'; c.fillRect(0,0,w,h); const k=32;
  for(let y=0;y<h/k;y++) for(let x=0;x<w/k;x++){ const q=(x+y)%2, X=x*k, Y=y*k; for(let i=0;i<3;i++){ const g=q?c.createLinearGradient(X,Y,X+k,Y):c.createLinearGradient(X,Y,X,Y+k); g.addColorStop(0,'#b89067'); g.addColorStop(0.5,'#fff3de'); g.addColorStop(1,'#b89067'); c.fillStyle=g; c.beginPath(); if(q) c.roundRect(X-1,Y+1+i*10.5,k+2,9.5,4); else c.roundRect(X+1+i*10.5,Y-1,9.5,k+2,4); c.fill(); } } },{wdh:[1,1]});
const putz = bild(512,512,(c,w,h)=>{ c.fillStyle='#fbf8f4'; c.fillRect(0,0,w,h);
  for(let i=0;i<520;i++){ const x=wuerfel()*w,y=wuerfel()*h,r=10+wuerfel()*46,hell=wuerfel()<0.5; for(const ox of [-w,0,w]) for(const oy of [-h,0,h]){ if(x+ox<-r||x+ox>w+r||y+oy<-r||y+oy>h+r) continue; const g=c.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r); g.addColorStop(0,hell?'rgba(255,255,255,.14)':'rgba(150,120,92,.022)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; c.fillRect(x+ox-r,y+oy-r,r*2,r*2); } }
  c.lineCap='round'; for(let i=0;i<170;i++){ const x=wuerfel()*w,y=wuerfel()*h,a=wuerfel()*6.3,l=8+wuerfel()*30; c.strokeStyle=wuerfel()<0.5?'rgba(140,108,80,.07)':'rgba(255,255,255,.35)'; c.lineWidth=1+wuerfel()*2; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+Math.cos(a)*l*.5+4,y+Math.sin(a)*l*.5-4,x+Math.cos(a)*l,y+Math.sin(a)*l); c.stroke(); } },{wdh:[1,1]});
const paneel = bild(256,256,(c,w,h)=>{ c.fillStyle='#f7f7f2'; c.fillRect(0,0,w,h); const n=4,k=w/n;
  for(let i=0;i<n;i++){ const x=i*k; const g=c.createLinearGradient(x,0,x+k,0); g.addColorStop(0,'rgba(52,70,48,.62)'); g.addColorStop(0.05,'rgba(52,70,48,.30)'); g.addColorStop(0.11,'rgba(255,255,255,.35)'); g.addColorStop(0.2,'rgba(255,255,255,0)'); g.addColorStop(0.9,'rgba(60,80,56,.0)'); g.addColorStop(0.97,'rgba(60,80,56,.20)'); g.addColorStop(1,'rgba(52,70,48,.55)'); c.fillStyle=g; c.fillRect(x,0,k,h); }
  for(let i=0;i<70;i++){ c.strokeStyle=`rgba(60,80,56,${wuerfel()*0.06})`; const x=wuerfel()*w; c.beginPath(); c.moveTo(x,0); c.lineTo(x+wuerfel()*4-2,h); c.stroke(); } },{wdh:[1,1]});
export const OBERFLAECHE = {maserung, gewebe, flecht, putz, paneel};

const std = (o) => new THREE.MeshStandardMaterial({vertexColors:true, metalness:0, ...o});
export const MAT = {
  matt: std({roughness:0.86}), glanz: std({roughness:0.32, metalness:0.04}), doppelt: std({roughness:0.86, side:THREE.DoubleSide}),
  holz: std({map:maserung, roughness:0.60}), stoff: std({map:gewebe, roughness:0.97}), stoffD: std({map:gewebe, roughness:0.97, side:THREE.DoubleSide}), korb: std({map:flecht, roughness:0.85}),
  putz: std({map:putz, roughness:0.96}), paneel: std({map:paneel, roughness:0.72}), blatt: std({roughness:0.62, side:THREE.DoubleSide}),
};
// Blätter und Vorhänge bewegen sich ganz leicht im Luftzug
const wind = (m, wo) => { m.onBeforeCompile = s => { s.uniforms.uZeit=zeit; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uZeit;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+wo); }; };
wind(MAT.blatt, 'float w=sin(uZeit*1.1+position.x*2.7+position.z*3.1)+.5*sin(uZeit*2.3+position.y*6.+position.x*5.); transformed.x+=w*.006*color.b*4.; transformed.z+=w*.005*color.b*4.; transformed.y+=w*.002;');
export const MAT_VORHANG = std({map:gewebe, roughness:0.98, side:THREE.DoubleSide}); wind(MAT_VORHANG, 'float unten=uv.y; float w=sin(uZeit*.8+position.x*3.+position.z*3.)*.5+sin(uZeit*1.7+position.y*2.)*.25; transformed+=normal*w*.022*unten;');

MAT.vorhang = MAT_VORHANG;
const topf = new Map();   // Gruppe -> Material -> Formen
const F = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
const HOLZFARBEN = new Set(); export const istHolz = (...f) => { for(const x of f) HOLZFARBEN.add(x); };
const DICHTE = {holz:[0.9,1.9], stoff:[2.6,2.6], stoffD:[2.6,2.6], korb:[2.2,2.2]};

export function teil(gruppe, geo, farbe, {p=[0,0,0], r=[0,0,0], s=[1,1,1], m}={}){
  m ??= HOLZFARBEN.has(farbe) ? 'holz' : 'matt';
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute('uv');
  const P=g.attributes.position, n=P.count, d=DICHTE[m];
  if(d){                                             // Oberfläche von allen sechs Seiten auflegen, Maserung längs
    const uv=new Float32Array(n*2), a=P.array; geo.boundingBox||geo.computeBoundingBox(); const b=geo.boundingBox, l=[(b.max.x-b.min.x)*s[0],(b.max.y-b.min.y)*s[1],(b.max.z-b.min.z)*s[2]], lang=l.indexOf(Math.max(...l)), ou=wuerfel()*3, ov=wuerfel()*3;
    for(let i=0;i<n;i+=3){ const o=i*3, ux=(a[o+3]-a[o])*s[0],uy=(a[o+4]-a[o+1])*s[1],uz=(a[o+5]-a[o+2])*s[2],vx=(a[o+6]-a[o])*s[0],vy=(a[o+7]-a[o+1])*s[1],vz=(a[o+8]-a[o+2])*s[2], N=[Math.abs(uy*vz-uz*vy),Math.abs(uz*vx-ux*vz),Math.abs(ux*vy-uy*vx)];
      const k=N[0]>=N[1]&&N[0]>=N[2]?0:N[1]>=N[2]?1:2; let A=(k+1)%3, B=(k+2)%3; if(B===lang){ const t=A; A=B; B=t; }
      for(let j=0;j<3;j++){ uv[(i+j)*2]=a[o+j*3+A]*s[A]*d[0]+ou; uv[(i+j)*2+1]=a[o+j*3+B]*s[B]*d[1]+ov+k*0.37; } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv,2)); }
  M.compose(V.fromArray(p), Q.setFromEuler(E.set(r[0],r[1],r[2])), S.fromArray(s)); g.applyMatrix4(M);
  if(!g.attributes.color){ F.set(farbe); const C=new Float32Array(n*3); for(let i=0;i<n;i++){ C[i*3]=F.r; C[i*3+1]=F.g; C[i*3+2]=F.b; } g.setAttribute('color', new THREE.BufferAttribute(C,3)); }
  if(!topf.has(gruppe)) topf.set(gruppe,{});
  const t = topf.get(gruppe); (t[m]||(t[m]=[])).push(g);
}
export function roh(gruppe, g, m){ if(g.index) g=g.toNonIndexed(); if(!topf.has(gruppe)) topf.set(gruppe,{}); const t=topf.get(gruppe); (t[m]||(t[m]=[])).push(g); }   // Form mit eigenen Farben und uv
export function fertig(){
  for(const [gruppe, t] of topf) for(const m in t){
    const mesh = new THREE.Mesh(mergeGeometries(t[m]), MAT[m]); mesh.userData.backen=true; mesh.name=m;
    mesh.castShadow = true; mesh.receiveShadow = true; gruppe.add(mesh);
  }
  topf.clear();
}

const kanten = {};
export const rbox = (w,h,d,r=0.04,seg=2) => { const k=[w,h,d,r,seg].join(); return kanten[k]||(kanten[k]=new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-0.001,h/2-0.001,d/2-0.001))); };
export const zyl = (ro,ru,h,n=20,offen=false) => new THREE.CylinderGeometry(ro,ru,h,n,1,offen);
export const kugel = (r,w=16,h=12) => new THREE.SphereGeometry(r,w,h);
export const ring = (R,r,n=32,k=8,bogen=Math.PI*2) => new THREE.TorusGeometry(R,r,k,n,bogen);
export const dreh = (punkte,n=28) => new THREE.LatheGeometry(punkte.map(a=>new THREE.Vector2(a[0],a[1])),n);
export const schlauch = (punkte,r,n=40,k=7,zu=false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map(a=>new THREE.Vector3(...a)),zu),n,r,k,zu);

// kleine Helfer: an einem Ort gedreht aufstellen (x,z = Standpunkt, w = Drehung um die Hochachse)
export function stelle(gruppe, x, y, z, w=0){
  const c=Math.cos(w), s=Math.sin(w), h=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,w,0));
  const f = (geo, farbe, o={}) => {
    const p=o.p||[0,0,0], r=o.r||[0,0,0];
    const e = new THREE.Euler().setFromQuaternion(h.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0],r[1],r[2]))));
    teil(gruppe, geo, farbe, {p:[x+p[0]*c+p[2]*s, y+p[1], z-p[0]*s+p[2]*c], r:[e.x,e.y,e.z], s:o.s, m:o.m});
  };
  f.ort = (a,b,d) => [x+a*c+d*s, y+b, z-a*s+d*c]; return f;
}
// ein Netz mit eigenem Bild (Kissen, Decken): wird beim Licht-Backen mitgenommen
export function netz(gruppe, geo, mat, x=0,y=0,z=0){ const g=geo.index?geo.toNonIndexed():geo.clone(); if(!g.attributes.color) g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3)); mat.vertexColors=true;
  const m=new THREE.Mesh(g,mat); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; m.userData.backen=true; gruppe.add(m); return m; }
