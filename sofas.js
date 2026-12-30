// Die Sofas aus dem Katalog (Nisis Bilder vom 30.12.): Waldhütte, Landhaus, Botanisch, Skandi, Retro, Künstler. Preis und Name: DEKO in waren.js.
// Jedes baut sich um den Ursprung, vorne ist +z. Alle haben dieselbe Sitzhöhe und Sitztiefe wie das erste Sofa (0,505 hoch, Vorderkante z 0,47), sonst passen ihre Haltung und die vom Hund nicht.
import * as THREE from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {teil,roh,rbox,zyl,dreh,schlauch,keder,gitter,platte,bild,weben,relief,netz,stoffMat,MAT,DICHTE,HELL} from './bau.js';
import {fleck} from './werk.js';

const PI=Math.PI, Q=PI/2, EICHE=0xc99a5f, EICHE_D=0xb5834a, NUSS=0x7a4a2c;
/* eigener Zufall: der gemeinsame in bau.js darf sich nicht verschieben, nur weil ein Sofa dazukommt */
export const wurf=(s=7)=>()=>(s=s*16807%2147483647)/2147483647;

/* ---------- Stoffe malen ---------- */
const kreis=(c,x,y,r)=>{ c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }, oval=(c,x,y,a,b,w=0)=>{ c.beginPath(); c.ellipse(x,y,a,b,w,0,7); c.fill(); };
const blatt=(c,x,y,l,b,w)=>{ c.save(); c.translate(x,y); c.rotate(w); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(b,-l*0.5,0,-l); c.quadraticCurveTo(-b,-l*0.5,0,0); c.fill(); c.restore(); };
const blume=(c,x,y,r,f='#fffdf6',m='#f0b63c',n=8)=>{ c.fillStyle=f; for(let i=0;i<n;i++) oval(c,x+Math.cos(i/n*6.283)*r*0.62,y+Math.sin(i/n*6.283)*r*0.62,r*0.42,r*0.21,i/n*6.283); c.fillStyle=m; kreis(c,x,y,r*0.27); };
/* ein Flicken von q mal q an (x,y) */
const FLICKEN={
  karo:(c,q,z,f)=>{ c.fillStyle='#fbf6ea'; c.fillRect(0,0,q,q); c.fillStyle=f; c.globalAlpha=0.5; const n=4, b=q/n/2; for(let i=0;i<n;i++){ c.fillRect((i*2+0.5)*b,0,b,q); c.fillRect(0,(i*2+0.5)*b,q,b); } c.globalAlpha=1; },
  punkte:(c,q,z,f)=>{ c.fillStyle=f; c.fillRect(0,0,q,q); c.fillStyle='#fffdf4'; for(let i=0;i<6;i++) for(let j=0;j<6;j++) kreis(c,(i+0.25+(j%2)*0.5)*q/6,(j+0.5)*q/6,q*0.017); },
  uni:(c,q,z,f)=>{ c.fillStyle=f; c.fillRect(0,0,q,q); },
  margeriten:(c,q,z,f)=>{ c.fillStyle=f; c.fillRect(0,0,q,q); for(const [x,y,r] of [[0.24,0.22,0.15],[0.70,0.30,0.17],[0.30,0.66,0.17],[0.78,0.78,0.15],[0.52,0.98,0.11],[0.02,0.46,0.10],[0.98,0.04,0.10]]) blume(c,(x+z()*0.05)*q,(y+z()*0.05)*q,r*q); },
  ranken:(c,q,z)=>{ c.fillStyle='#fbf4e4'; c.fillRect(0,0,q,q); for(const [x,y,w] of [[0.22,0.95,0.15],[0.62,0.62,-0.25],[0.80,1.02,0.10],[0.40,0.40,0.3]]){ c.strokeStyle='#7fa06a'; c.lineWidth=q*0.014; c.beginPath(); c.moveTo(x*q,y*q); c.lineTo((x+w*0.4)*q,(y-0.42)*q); c.stroke(); c.fillStyle='#7fa06a'; for(let k=1;k<5;k++) for(const s of [-1,1]) blatt(c,(x+w*0.1*k)*q,(y-0.095*k)*q,q*0.10,q*0.035,s*0.95+w); blume(c,(x+w*0.42)*q,(y-0.45)*q,q*0.07,z()<0.5?'#f3c25a':'#f2a3a0','#fff6dc',6); } },
  erdbeeren:(c,q)=>{ c.fillStyle='#fbf1e4'; c.fillRect(0,0,q,q); for(const [x,y,r] of [[0.27,0.28,0.15],[0.73,0.24,0.14],[0.50,0.66,0.16],[0.10,0.78,0.12],[0.90,0.78,0.13]]){ c.fillStyle='#e8807f'; c.beginPath(); c.moveTo((x-r)*q,(y-r*0.35)*q); c.quadraticCurveTo((x-r*0.9)*q,(y+r*0.8)*q,x*q,(y+r*1.15)*q); c.quadraticCurveTo((x+r*0.9)*q,(y+r*0.8)*q,(x+r)*q,(y-r*0.35)*q); c.quadraticCurveTo(x*q,(y-r*0.95)*q,(x-r)*q,(y-r*0.35)*q); c.fill(); c.fillStyle='#ffe9c4'; for(let i=0;i<6;i++) oval(c,(x+((i%3)-1)*r*0.45)*q,(y+(i<3?-0.05:0.45)*r)*q,q*0.008,q*0.014); c.fillStyle='#7da262'; for(const w of [-0.9,-0.3,0.3,0.9]) blatt(c,x*q,(y-r*0.35)*q,r*0.62*q,r*0.22*q,w); } },
  zweige:(c,q,z,f)=>{ c.fillStyle=f; c.fillRect(0,0,q,q); c.fillStyle='#fbf6e6'; for(let i=0;i<9;i++){ const x=(0.12+z()*0.78)*q, y=(0.15+z()*0.78)*q, w=z()*6; for(let k=0;k<3;k++) blatt(c,x,y,q*0.075,q*0.028,w+k*0.9); } },
};
/* Zahl mal Zahl Flicken auf ein Bild, mit sichtbaren Stichen an den Nähten */
export function flickwerk(c,W,n,liste,saat,stich){ const z=wurf(saat), q=W/n; let letzt=-1; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ let k; do k=z()*liste.length|0; while(k===letzt); letzt=k; const [art,f]=liste[k]; c.save(); c.translate(i*q,j*q); c.beginPath(); c.rect(0,0,q,q); c.clip(); FLICKEN[art](c,q,z,f); c.restore(); }
  c.globalAlpha=0.24; c.fillStyle='#fffaf2'; c.fillRect(0,0,W,W); c.globalAlpha=1;      // wie oft gewaschen
  if(stich){ c.strokeStyle='rgba(120,92,74,.30)'; c.lineWidth=2.5; for(let i=0;i<=n;i++){ c.beginPath(); c.moveTo(i*q,0); c.lineTo(i*q,W); c.moveTo(0,i*q); c.lineTo(W,i*q); c.stroke(); } c.strokeStyle=stich; c.lineWidth=2.2; for(let i=0;i<=n;i++) for(let s=q*0.05;s<W;s+=q*0.10){ c.beginPath(); c.moveTo(i*q-q*0.032,s); c.lineTo(i*q+q*0.032,s); c.moveTo(s,i*q-q*0.032); c.lineTo(s,i*q+q*0.032); c.stroke(); } } }
export const PASTELL=[['karo','#86a578'],['karo','#df9a98'],['karo','#86a5cf'],['karo','#e3bf6c'],['karo','#a896c4'],['margeriten','#e2a3a0'],['margeriten','#e2c079'],['margeriten','#a3b8d6'],['ranken'],['erdbeeren'],['punkte','#dfbf74'],['punkte','#b9a8d2'],['punkte','#e0a8a5'],['uni','#e6ddcf'],['uni','#9db18f'],['zweige','#93aa86']];
/* Künstler: übermalte Flicken. Jeder hat eine Grundfarbe, darauf abgeriebene Flecken und trockene Pinselstriche in anderen Farben. PLAN: wo welche liegt, links oben ist viel Petrol für die Lehnen */
const FARBEN={p:'#2b6375',P:'#234f66',s:'#c39a45',r:'#a03d52',l:'#5f4570',o:'#b8683a',c:'#bdb3a0',g:'#9da23e',b:'#4a6f96'}, PLAN=['psPlrp','PpsrpP','srplsc','lpscPr','bslPos','rPcsrl'], MISCH='pPsrlocgbps';
export function farbflicken(c,W,n,saat){ const z=wurf(saat), q=W/n, F=()=>FARBEN[MISCH[z()*MISCH.length|0]]; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ c.save(); c.translate(i*q,(n-1-j)*q); c.beginPath(); c.rect(0,0,q,q); c.clip(); c.fillStyle=FARBEN[PLAN[j][i]]; c.fillRect(0,0,q,q);
    for(let s=0;s<3;s++){ c.fillStyle=F(); const x=z()*q, y=z()*q, a=q*(0.10+z()*0.20); for(let k=0;k<150;k++){ const w=z()*6.283, r=Math.pow(z(),0.7)*a; c.globalAlpha=0.10+z()*0.30; c.fillRect(x+Math.cos(w)*r*1.5,y+Math.sin(w)*r,q*(0.02+z()*0.07),q*(0.012+z()*0.04)); } }
    for(let s=0;s<3;s++){ c.fillStyle=F(); const hoch=z()<0.55, a=z()*q, b=q*(0.10+z()*0.28), d=z()*q*0.6; for(let k=0;k<40;k++){ c.globalAlpha=0.12+z()*0.30; const u=a+(k/40-0.5)*b, l=q*(0.10+z()*0.50), v=d+z()*q*0.18; if(hoch) c.fillRect(u,v,q*0.011,l); else c.fillRect(v,u,l,q*0.011); } }
    c.globalAlpha=1; c.restore(); } c.globalAlpha=0.10; c.fillStyle='#f4e6cc'; c.fillRect(0,0,W,W); c.globalAlpha=1; c.strokeStyle='rgba(30,22,34,.30)'; c.lineWidth=2.5; for(let i=0;i<=n;i++){ c.beginPath(); c.moveTo(i*q,0); c.lineTo(i*q,W); c.moveTo(0,i*q); c.lineTo(W,i*q); c.stroke(); } }

/* gemaltes Tuch und Bilder nur einmal machen. vergiss() lässt sie los, wenn der Katalog zugeht: Was in der Wohnung steht, behält sein Bild trotzdem */
const gemerkt=[]; export const vergiss=()=>gemerkt.forEach(f=>f());
export const einmal=f=>{ let v; gemerkt.push(()=>{ v=undefined; }); return ()=>v??=f(); }, gewebt=(gr,art,mal)=>einmal(()=>bild(512,512,(c,w)=>{ mal(c,w); weben(c,w,w,art,gr); }));
export const uni=(f,gr=0.55)=>gewebt(gr,'leinen',(c,w)=>{ c.fillStyle=f; c.fillRect(0,0,w,w); });
export const TUCH={      // Kissen
  karo:gewebt(0.5,'leinen',(c,w)=>{ c.fillStyle='#f3e8d6'; c.fillRect(0,0,w,w); const s=w/3.5; for(const h of [0,1]) for(let i=-1;i<4;i++){ const u=(i+0.38)*s; const r=(x,b,f)=>{ c.fillStyle=f; h?c.fillRect(0,x,w,b):c.fillRect(x,0,b,w); }; r(u,s*0.50,'rgba(158,36,42,.62)'); r(u+s*0.72,s*0.045,'rgba(158,36,42,.78)'); r(u+s*0.235,s*0.035,'rgba(255,246,232,.75)'); } }),
  pilze:gewebt(0.5,'leinen',(c,w)=>{ c.fillStyle='#f5eedf'; c.fillRect(0,0,w,w); const pilz=(x,y,g)=>{ c.fillStyle='#dfcfae'; c.beginPath(); c.moveTo(x-g*0.15,y-g*0.05); c.quadraticCurveTo(x-g*0.12,y+g*0.45,x-g*0.24,y+g*0.80); c.lineTo(x+g*0.24,y+g*0.80); c.quadraticCurveTo(x+g*0.12,y+g*0.45,x+g*0.15,y-g*0.05); c.fill(); c.fillStyle='#ead9ba'; oval(c,x,y,g*0.50,g*0.11); c.fillStyle='#c23a34'; c.beginPath(); c.moveTo(x-g*0.60,y+g*0.02); c.bezierCurveTo(x-g*0.55,y-g*0.62,x+g*0.55,y-g*0.62,x+g*0.60,y+g*0.02); c.quadraticCurveTo(x,y-g*0.20,x-g*0.60,y+g*0.02); c.fill(); c.fillStyle='#fbf3e4'; for(const [a,b,r] of [[-0.32,-0.18,0.075],[0,-0.34,0.09],[0.30,-0.20,0.08],[-0.12,-0.20,0.05],[0.14,-0.17,0.045],[-0.47,-0.07,0.04],[0.46,-0.07,0.04]]) oval(c,x+a*g,y+b*g,r*g,r*g*0.75); };
    c.strokeStyle='#7f9150'; c.lineWidth=5; for(let i=0;i<34;i++){ const x=110+i*8.8, h=26+(i*37%31); c.beginPath(); c.moveTo(x,408); c.quadraticCurveTo(x+(i%5-2)*3,408-h*0.6,x+(i%7-3)*5,408-h); c.stroke(); } pilz(w*0.5,w*0.38,w*0.47); pilz(w*0.25,w*0.60,w*0.26); pilz(w*0.76,w*0.61,w*0.25); c.lineWidth=5; c.strokeStyle='#8ea05c'; for(let i=0;i<22;i++){ const x=122+i*12.6, h=18+(i*29%25); c.beginPath(); c.moveTo(x,412); c.lineTo(x+(i%5-2)*5,412-h); c.stroke(); } }),
  flicken:gewebt(0.5,'leinen',(c,w)=>flickwerk(c,w,2,[['zweige','#93aa86'],['margeriten','#e2a3a0'],['karo','#86a578'],['ranken']],5,'#8a6f5c')),
  flicken2:gewebt(0.5,'leinen',(c,w)=>flickwerk(c,w,2,[['margeriten','#a3b8d6'],['margeriten','#e2a3a0'],['karo','#86a578'],['uni','#e6ddcf']],23,'#8a6f5c')),
  laub:gewebt(0.5,'leinen',(c,w)=>{ const z=wurf(31); c.fillStyle='#6f8f5f'; c.fillRect(0,0,w,w); for(let i=0;i<46;i++){ const x=z()*w, y=z()*w, l=w*(0.24+z()*0.20), a=z()*6.28; c.fillStyle=['#84a173','#5d7d50','#95ae83','#527247'][i%4]; blatt(c,x,y,l,l*0.42,a); c.strokeStyle='rgba(210,226,180,.45)'; c.lineWidth=3; c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.sin(a)*l*0.94,y-Math.cos(a)*l*0.94); c.stroke(); } }),
  palmen:gewebt(0.5,'leinen',(c,w)=>{ c.fillStyle='#f3f0e8'; c.fillRect(0,0,w,w); /* Fensterblatt: Herz mit Schlitzen */ const mon=(x,y,g,a,f)=>{ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=f; c.beginPath(); c.moveTo(0,g*0.30); c.bezierCurveTo(g*0.75,g*0.55,g*0.95,-g*0.45,0,-g*0.95); c.bezierCurveTo(-g*0.95,-g*0.45,-g*0.75,g*0.55,0,g*0.30); c.fill(); c.strokeStyle='#f3f0e8'; c.lineCap='round'; for(const s of [-1,1]) for(let k=0;k<5;k++){ const y0=g*(0.12-k*0.20); c.lineWidth=g*(0.085-k*0.009); c.beginPath(); c.moveTo(s*g*(0.26-k*0.030),y0-g*0.03); c.lineTo(s*g*0.95,y0-g*(0.10+k*0.09)); c.stroke(); } c.lineWidth=g*0.022; c.beginPath(); c.moveTo(0,g*0.30); c.lineTo(0,-g*0.80); c.stroke(); c.restore(); }, wedel=(x,y,g,a,f)=>{ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=f; for(const s of [-1,1]) for(let k=0;k<9;k++) blatt(c,0,-g*k*0.10,g*(0.62-k*0.045),g*0.045,s*(1.15-k*0.07)); blatt(c,0,-g*0.8,g*0.4,g*0.05,0); c.restore(); };
    wedel(w*0.52,w*0.34,w*0.36,0.05,'#8aa47a'); wedel(w*0.02,w*0.66,w*0.30,0.55,'#93a985'); wedel(w*0.99,w*0.60,w*0.32,-0.45,'#8aa47a'); mon(w*0.20,w*0.33,w*0.33,-0.60,'#5d8352'); mon(w*0.82,w*0.30,w*0.32,0.60,'#6f9264'); mon(w*0.27,w*0.86,w*0.35,-0.25,'#74966a'); mon(w*0.74,w*0.82,w*0.40,0.32,'#4f7547'); }),
  sand:uni('#b5a48f'), sand2:uni('#b09e88'), natur:uni('#ddd6ca'), oliv:uni('#5f5a2b',0.35), senf:uni('#bd8a30',0.45),
  tropfen:gewebt(0.4,'leinen',(c,w)=>{ c.fillStyle='#f1e2c0'; c.fillRect(0,0,w,w); const s=w/4; for(let j=-1;j<5;j++) for(let i=-1;i<5;i++){ const x=(i+0.5+(j%2?0.5:0))*s, y=(j+0.5)*s*0.98; for(const [g,f] of [[1,'#c9812c'],[0.66,'#f1e2c0'],[0.42,'#c9812c']]){ c.fillStyle=f; c.beginPath(); c.moveTo(x,y-s*0.62*g); c.bezierCurveTo(x+s*0.12*g,y-s*0.25*g,x+s*0.46*g,y-s*0.1*g,x+s*0.38*g,y+s*0.20*g); c.bezierCurveTo(x+s*0.30*g,y+s*0.50*g,x-s*0.30*g,y+s*0.50*g,x-s*0.38*g,y+s*0.20*g); c.bezierCurveTo(x-s*0.46*g,y-s*0.1*g,x-s*0.12*g,y-s*0.25*g,x,y-s*0.62*g); c.fill(); } } }),
  ringe:gewebt(0.4,'leinen',(c,w)=>{ c.fillStyle='#c77a2b'; c.fillRect(0,0,w,w); const s=w/3; for(let j=0;j<4;j++) for(let i=0;i<4;i++){ const x=(i+0.02)*s, y=(j+0.02)*s; for(const [r,f] of [[0.46,'#f3e4c4'],[0.37,'#c77a2b'],[0.30,'#f3e4c4'],[0.19,'#b5531f']]){ c.fillStyle=f; kreis(c,x,y,r*s); } c.fillStyle='#f3e4c4'; c.save(); c.translate(x+s/2,y+s/2); c.rotate(PI/4); c.fillRect(-s*0.10,-s*0.10,s*0.20,s*0.20); c.restore(); } }),
  wellen:gewebt(0.4,'leinen',(c,w)=>{ const F=['#c2521f','#e08a2a','#6d6334','#e8a43c','#a8431c','#8a7a3a']; c.fillStyle=F[0]; c.fillRect(0,0,w,w); const s=w/9; for(let j=-2;j<13;j++){ c.fillStyle=F[(j+12)%6]; c.beginPath(); c.moveTo(0,j*s); for(let x=0;x<=w;x+=8) c.lineTo(x,j*s+Math.abs(Math.sin(x/w*PI*4))*-s*1.35); c.lineTo(w,j*s+s*1.2); c.lineTo(0,j*s+s*1.2); c.fill(); } }),
  stickerei:gewebt(0.5,'leinen',(c,w)=>{ c.fillStyle='#f4ecdd'; c.fillRect(0,0,w,w); const z=wurf(17), F=['#4d74a8','#e2803c','#d4576a','#7a5a9a','#e9b03e']; c.strokeStyle='#5f8a50'; c.lineWidth=6; for(const [x,y] of [[0.52,0.88],[0.34,0.70],[0.68,0.72]]){ c.beginPath(); c.moveTo(w*0.51,w*0.86); c.quadraticCurveTo(w*x,w*y,w*(x+(x-0.5)*0.4),w*(y-0.42)); c.stroke(); }
    for(let i=0;i<26;i++){ const a=i*2.4, r=Math.sqrt(i/26)*w*0.36, x=w*0.5+Math.cos(a)*r*0.92, y=w*0.45+Math.sin(a)*r*0.95; c.fillStyle=['#6f9a58','#4f8a86','#8aa75a'][i%3]; blatt(c,x,y,w*0.13,w*0.048,z()*6.28); if(i%2===0){ const g=w*(0.034+z()*0.014); c.fillStyle=F[(i/2|0)%5]; for(let k=0;k<5;k++) oval(c,x+Math.cos(k*1.257)*g,y+Math.sin(k*1.257)*g,g*0.95,g*0.62,k*1.257); c.fillStyle='#fff0c8'; kreis(c,x,y,g*0.42); } } }),
  rosen:gewebt(0.5,'leinen',(c,w)=>{ const z=wurf(41); c.fillStyle='#b8485a'; c.fillRect(0,0,w,w); for(let i=0;i<26;i++){ const x=z()*w, y=z()*w, g=w*(0.05+z()*0.06), f=['#e08a3c','#d9a340','#e06a74','#8a4a7a'][i%4]; c.globalAlpha=0.85; c.fillStyle=f; for(let k=0;k<6;k++) oval(c,x+Math.cos(k*1.05)*g*0.6,y+Math.sin(k*1.05)*g*0.6,g*0.52,g*0.40,k*1.05); c.fillStyle='#5a2a44'; kreis(c,x,y,g*0.22); } c.globalAlpha=1; }),
};

/* Feines Leinen: wie MAT.stoff, nur dichter gewebt und ruhiger */
export function leinen(){ if(MAT.fein) return; DICHTE.fein=[3.4,3.4]; const map=bild(512,512,(c,w)=>{ c.fillStyle='#fff'; c.fillRect(0,0,w,w); c.globalAlpha=0.62; weben(c,w,w,'leinen',0.5); },{wdh:[1,1]}); MAT.fein=relief(new THREE.MeshStandardMaterial({map,vertexColors:true,metalness:0,roughness:0.97,color:new THREE.Color(1.20,1.22,1.23)}),0.0035,0.30); }

/* ---------- Bezüge: das Muster liegt gerade auf jeder Seite, die Flicken hören an den Kanten auf ---------- */
export const BEZUG={landhaus:[8,(c,w)=>flickwerk(c,w,8,PASTELL,12,'#8d7462'),0.26], kuenstler:[6,(c,w)=>farbflicken(c,w,6,8),0.33]};
function bezug(m){ if(!MAT[m]){ const t=bild(1024,1024,(c,w)=>{ BEZUG[m][1](c,w); weben(c,w,w,'leinen',0.5); },{wdh:[1,1]}); MAT[m]=relief(new THREE.MeshStandardMaterial({map:t,vertexColors:true,metalness:0,roughness:0.97,color:new THREE.Color(...HELL.leinen)}),0.006,0.30); } return m; }
const _M=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler();
export function tuch(G,m,z,geo,{p=[0,0,0],r=[0,0,0]}={},ab={}){ const [n,,fl]=BEZUG[m], g=geo.index?geo.toNonIndexed():geo.clone(); bezug(m); for(const k in g.attributes) if(!['position','normal'].includes(k)) g.deleteAttribute(k); const a=g.attributes.position.array, N=a.length/3, uv=new Float32Array(N*2), weiss=new Float32Array(N*3).fill(1); g.computeBoundingBox(); const b=g.boundingBox, mi=b.min.toArray(), l=b.getSize(new THREE.Vector3()).toArray(), anz=l.map(v=>Math.max(1,Math.round(v/fl))), i0=[0,1,2].map(k=>ab[k]?.[0]??(z()*n|0)), j0=[0,1,2].map(k=>ab[k]?.[1]??(z()*n|0));
  for(let i=0;i<N;i+=3){ const o=i*3, u=[0,1,2].map(k=>a[o+3+k]-a[o+k]), v=[0,1,2].map(k=>a[o+6+k]-a[o+k]), f=[Math.abs(u[1]*v[2]-u[2]*v[1]),Math.abs(u[2]*v[0]-u[0]*v[2]),Math.abs(u[0]*v[1]-u[1]*v[0])], k=f[1]>=f[0]&&f[1]>=f[2]?1:f[0]>=f[2]?0:2, [A,B]=[[2,1],[0,2],[0,1]][k]; for(let j=0;j<3;j++){ const s=o+j*3; uv[(i+j)*2]=((a[s+A]-mi[A])/(l[A]||1)*anz[A]+i0[k])/n; uv[(i+j)*2+1]=((a[s+B]-mi[B])/(l[B]||1)*anz[B]+j0[k])/n; } }
  g.setAttribute('color',new THREE.BufferAttribute(weiss,3)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); g.applyMatrix4(_M.compose(new THREE.Vector3(...p),_q.setFromEuler(_e.set(...r)),new THREE.Vector3(1,1,1))); roh(G,g,m); }

/* ---------- Bausteine ---------- */
/* Umriss (x,y) nach vorn gezogen, mit weicher Kante, um die Mitte */
export const strang=(form,d,b=0.02,n=12)=>{ const g=toCreasedNormals(new THREE.ExtrudeGeometry(form,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:n}),0.9); g.translate(0,0,-(d-2*b)/2); return g; };
/* Armlehne von vorn: unten ein Brett (b breit), oben eine Rolle (r), die nach außen s übersteht. y0: Unterkante, y: Mitte der Rolle. a: Seite */
export function lehne(b,r,s,y0,y,a){ const f=new THREE.Shape(), cx=s*a, w=x=>Math.asin(Math.max(-1,Math.min(1,(x-cx)/r))); f.moveTo(-b/2,y0); f.lineTo(b/2,y0); const w1=-Q+w(b/2), w0=-Q+w(-b/2); f.lineTo(cx+Math.cos(w1)*r,y+Math.sin(w1)*r); f.absarc(cx,y,r,w1,w0+2*PI,false); f.lineTo(-b/2,y0); return f; }
export const saum=(form,z,dick,rein=0.010)=>{ const P=form.getSpacedPoints(70).slice(0,-1), m=P.reduce((s,p)=>[s[0]+p.x/P.length,s[1]+p.y/P.length],[0,0]); return schlauch(P.map(p=>{ const dx=p.x-m[0], dy=p.y-m[1], l=Math.hypot(dx,dy)||1; return [p.x-dx/l*rein,p.y-dy/l*rein,z]; }),dick,90,5,true); };
export const FUSS=dreh([[0,0],[0.021,0],[0.027,0.012],[0.023,0.030],[0.034,0.052],[0.042,0.074],[0.036,0.094],[0.028,0.102],[0.040,0.116],[0.040,0.150],[0,0.150]],16);
export const KUGELFUSS=dreh([[0,0],[0.030,0],[0.032,0.018],[0.046,0.040],[0.054,0.066],[0.046,0.092],[0.034,0.102],[0.050,0.114],[0.054,0.128],[0.046,0.150],[0,0.150]],16);
export const keil=(oben,unten,h)=>{ const g=new THREE.CylinderGeometry(oben*0.7071,unten*0.7071,h,4,1); g.rotateY(PI/4); return toCreasedNormals(g,0.3); };
/* Sitzkissen und Rückenkissen nebeneinander, mit Keder. leg(geo,o) legt ein Stück hin, naht(geo,o) den Keder */
export function polster(leg,naht,innen,n,{hoch=0.17,tief=0.78,rh=0.50,ry=0.745,rz=-0.215,rd=0.21,kipp=-0.17,rund=0.07,oben=0.510,luft=0.012,dick=0.0065}={}){ const b=innen/n, rb=(innen+0.10)/n; for(let i=0;i<n;i++){ const u=b*(i+0.5)-innen/2, v=u*rb/b; leg(rbox(b-luft,hoch,tief,rund,3),{p:[u,oben-hoch/2,0.475-tief/2]}); leg(rbox(rb-luft,rh,rd,0.060,3),{p:[v,ry,rz],r:[kipp,0,0]});
    for(const y of [oben-0.036,oben-hoch+0.036]) naht(keder(b-luft-0.012,tief-0.012,rund,dick),{p:[u,y,0.475-tief/2]}); naht(keder(rb-luft-0.032,rh-0.032,0.048,dick),{p:[v,ry+Math.sin(-kipp)*-rd*0.42,rz+rd*0.42],r:[kipp+Q,0,0]}); } }
/* Kissen mit Zipfeln: zwei gewölbte Seiten, die am Rand flach aufeinander liegen, die Kanten leicht nach innen gezogen. ort: [x,y,z,Drehung,Kippung,Rolle], g: halbe Kantenlänge */
const zipfel_={}; export function kissenform(g){ if(zipfel_[g]) return zipfel_[g]; const n=12, p=[], uv=[], ix=[]; for(const s of [1,-1]){ const o=p.length/3; for(let j=0;j<=n;j++) for(let i=0;i<=n;i++){ const u=Math.sin((i/n-0.5)*PI), v=Math.sin((j/n-0.5)*PI), a=1-u*u, b=1-v*v; p.push(u*g*(1-0.115*b),v*g*(1-0.115*a),s*g*0.50*Math.pow(a*b,0.42)*(1-0.05*Math.sin(u*7+v*3))); uv.push(0.5+u*0.49*s,0.5+v*0.49); }
    for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const k=o+j*(n+1)+i, q=[k,k+1,k+n+2,k,k+n+2,k+n+1]; ix.push(...(s>0?q:q.reverse())); } } const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); G.setIndex(ix); G.computeVertexNormals(); return zipfel_[g]=G; }
export const stellt=(m,v)=>{ m.position.set(v[0],v[1],v[2]); m.rotation.order='YXZ'; m.rotation.set(v[4],v[3],v[5]??0); return m; };
export const kissen=(G,tex,g,ort)=>stellt(netz(G,kissenform(g),stoffMat(tex())),ort);
/* Loses Kissen: rutscht weg, wenn dort ein Hund liegt, und danach zurück. da, weg: [x,y,z,Drehung,Kippung] · wann(l): l sind die Stellen, an denen gerade Hunde liegen */
export function lose(G,liste){ const K=liste.map(q=>({...q,m:kissen(G,q.tex,q.g,q.da),u:0})); G.userData.kissen=(dt,l)=>{ for(const k of K){ const z=k.wann(l)?1:0; if(Math.abs(k.u-z)<0.001) continue; k.u+=(z-k.u)*Math.min(1,dt*7); stellt(k.m,k.da.map((a,i)=>a+((k.weg[i]??0)-a)*k.u)); } }; }
export const links=l=>l.some(x=>x<-0.2), rechts=l=>l.some(x=>x>0.2);

/* ---------- Waldhütte: Leinen, Eiche, Karokissen, Pilzkissen und eine Strickdecke über der Lehne ---------- */
function waldhuette(t,G){ const W=2.10; gestell(t,W,2); kissen(G,TUCH.karo,0.232,[0.56,0.735,0.030,-0.28,-0.24,-0.10]); kissen(G,TUCH.karo,0.232,[-0.585,0.735,0.020,0.26,-0.22,0.09]);
  decke(G,W); lose(G,[{tex:TUCH.pilze,g:0.208,da:[-0.265,0.705,0.150,0.08,-0.30,-0.03],weg:[-0.03,0.715,0.000,0,-0.16],wann:l=>l.length>0}]); fleck(0,0.1,2.7,1.6); }
/* W breit mit n Sitzen, der Sessel (wald.js) ist dasselbe mit einem */
export function gestell(t,W,n_){ const f=0xd9d0c3, h=0xddd5c9, n=0xc9bdab, S={m:'fein'}, ih=W/2-0.265;
  for(const a of [-1,1]) for(const b of [-1,1]) t(keil(0.092,0.062,0.17),EICHE,{p:[a*(W/2-0.12),0.085,b*0.38],m:'holz'}); for(const b of [-1,1]) t(rbox(W-0.16,0.055,0.035,0.008),EICHE,{p:[0,0.190,b*0.415],m:'holz'}); for(const a of [-1,1]) t(rbox(0.035,0.055,0.80,0.008),EICHE,{p:[a*(W/2-0.095),0.190,0],m:'holz'});
  t(rbox(W-0.12,0.20,0.90,0.035,2),f,{p:[0,0.315,0],...S}); t(rbox(W-0.16,0.64,0.16,0.045,2),f,{p:[0,0.55,-0.41],...S});
  for(const a of [-1,1]){ const L=lehne(0.18,0.132,0.030,0.215,0.600,a), u=a*(W/2-0.155); t(strang(L,0.90,0.018),f,{p:[u,0,0],...S}); t(saum(L,0.446,0.0055),n,{p:[u,0,0],...S}); }
  polster((g,o)=>t(g,h,{...o,...S}),(g,o)=>t(g,n,{...o,...S}),2*ih,n_,{ry:0.770,rh:0.54}); }
/* Strickdecke: ein Gitter entlang der Linie B, quer dazu erst w0, dann w1, dazu Fransen an beiden Enden */
export function ueberwurf(G,B,w0,w1,{breit=0.50,f=0xddd0bb,fr=0xe3d7c3,ab=0.34,um=0.40,sinkt=0.74}={}){ const c=new THREE.CatmullRomCurve3(B.map(p=>new THREE.Vector3(...p))), nu=48, nv=16;
  const P=(i,j)=>{ const u=i/nu, v=j/nv-0.5, p=c.getPoint(u), q=c.getTangent(u), k=Math.max(0,Math.min(1,(u-ab)/um)), s=k*k*(3-2*k), d=new THREE.Vector3(...w0).lerp(new THREE.Vector3(w1[0],w1[1]*Math.max(0,Math.min(1,(u-sinkt)/0.14)),w1[2]),s).normalize(), br=breit+0.10*s+0.04*Math.sin(u*9), nn=new THREE.Vector3().crossVectors(d,q).normalize(); const falte=0.011*Math.sin(v*21+u*5)+0.008*Math.sin(v*37-u*9)+0.013; return [p.x+d.x*v*br+nn.x*falte,p.y+d.y*v*br+nn.y*falte,p.z+d.z*v*br+nn.z*falte]; };
  const bunt=typeof f==='function'; teil(G,gitter(nu,nv,P,bunt?f:()=>f,{innen:true}),bunt?0:f,{m:'stoffD'}); for(const i of [0,nu]) for(let j=0;j<=nv*2;j++){ const a=P(i,Math.min(nv,j/2)), z=(j*7%5-2)*0.004; teil(G,schlauch([a,[a[0]+z,a[1]-0.028,a[2]+z],[a[0]+z*1.6,a[1]-0.078,a[2]+z*0.5]],0.0062,4,4),fr,{m:'stoffD'}); } }
/* über die linke Lehne, schräg über den Sitz und vorn herunter */
function decke(G,W){ const x=-W/2; ueberwurf(G,[[x-0.030,0.25,0.12],[x-0.022,0.42,0.12],[x-0.034,0.62,0.12],[x+0.045,0.738,0.12],[x+0.155,0.758,0.12],[x+0.262,0.690,0.13],[x+0.310,0.565,0.15],[x+0.390,0.530,0.21],[x+0.49,0.528,0.29],[x+0.58,0.525,0.38],[x+0.63,0.515,0.460],[x+0.65,0.470,0.499],[x+0.665,0.36,0.506],[x+0.68,0.26,0.500],[x+0.69,0.17,0.496]],[0,0,1],[-0.97,-0.20,0.10]); }

/* ---------- Landhaus: Flicken in Pastell mit sichtbaren Stichen ---------- */
function landhaus(t,G){ const W=2.10, n=0xe3c3b4, z=wurf(19), leg=(g,o)=>tuch(G,'landhaus',z,g,o), S={m:'fein'}, ih=W/2-0.265;
  for(const a of [-1,1]){ t(FUSS,EICHE,{p:[a*(W/2-0.13),0,0.37],m:'holz'}); t(keil(0.080,0.050,0.16),EICHE,{p:[a*(W/2-0.13),0.080,-0.38],r:[0.08,0,0],m:'holz'}); }
  /* vorn schwingt die Lehne nach unten aus */
  const schwung=y=>{ const u=Math.max(0,Math.min(1,(0.52-y)/0.24)); return 0.055*u*u*(3-2*u); }, biege=g=>{ const p=g.attributes.position; for(let i=0;i<p.count;i++) if(p.getZ(i)>0) p.setZ(i,p.getZ(i)+schwung(p.getY(i))); g.computeVertexNormals(); return toCreasedNormals(g,0.9); };
  leg(rbox(W-0.40,0.28,0.90,0.035,2),{p:[0,0.285,0]}); leg(rbox(W-0.16,0.74,0.16,0.045,2),{p:[0,0.53,-0.41]});
  for(const a of [-1,1]){ const L=lehne(0.19,0.135,0.028,0.150,0.600,a), u=a*(W/2-0.155), P=L.getSpacedPoints(70).slice(0,-1).map(p=>[p.x*0.93,(p.y-0.45)*0.965+0.45]); leg(biege(strang(L,0.90,0.018)),{p:[u,0,0]}); t(schlauch(P.map(([x,y])=>[x,y,0.447+schwung(y)]),0.0055,90,5,true),n,{p:[u,0,0],...S}); }
  polster(leg,(g,o)=>t(g,n,{...o,...S}),2*ih,2,{hoch:0.19,ry:0.775,rh:0.55,rund:0.085}); kissen(G,TUCH.flicken2,0.222,[0.56,0.725,0.040,-0.26,-0.24,-0.07]); lose(G,[{tex:TUCH.flicken,g:0.222,da:[-0.50,0.725,0.060,0.28,-0.26,0.10],weg:[-0.60,0.730,0.000,0.10,-0.12],wann:l=>l.length>0}]); fleck(0,0.1,2.7,1.6); }

/* ---------- Botanisch: Rattan mit Rautengeflecht, helle Polster, Blätterkissen ---------- */
function botanisch(t,G){ const W=2.42, f=0xecc48e, d=0xcf9f66, g0=0xd4a56b, c=0xe6dfd3, n=0xd0c6b6, K={m:'korb'}, X=W/2-0.06, rohr=(P,r=0.021,k=26)=>t(schlauch(P,r,k,7),f,K), fein=(a,b,r=0.0062)=>{ const u=new THREE.Vector3(...a), v=new THREE.Vector3(...b), q=v.clone().sub(u), e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),q.clone().normalize())); t(zyl(r,r,q.length(),5,true),d,{p:u.add(v).multiplyScalar(0.5).toArray(),r:[e.x,e.y,e.z],...K}); };
  const rauten=(E,n)=>{ for(let i=0;i<n;i++){ fein(E(i/n,0),E((i+1)/n,1)); fein(E((i+1)/n,0),E(i/n,1)); } };      // E(u,v): Punkt im Feld, u quer, v hoch
  /* Rücken: geflochtene Fläche, leicht nach hinten geneigt, hinten zwei Stäbe */
  const oben=x=>{ const a=Math.abs(x)/X; return 1.045-0.020*a*a-(a>0.66?0.215*Math.pow((a-0.66)/0.34,2.1):0); }, tief=y=>-0.385-(y-0.45)*0.19, feld=s=>(i,j)=>{ const x=-X+2*X*i/28, y=0.34+(oben(x)-0.34)*j/6; return [x,y,tief(y)+s*0.006]; };
  t(gitter(28,6,feld(1),()=>g0),0,K); t(gitter(28,6,feld(-1),()=>g0,{innen:true}),0,K); for(const x of [-X/3,X/3]) rohr([[x,0.33,tief(0.33)-0.026],[x,0.65,tief(0.65)-0.026],[x,oben(x),tief(oben(x))-0.020]],0.021,8);
  /* ein dickes Rohr: vom linken Vorderfuß über die Lehne, oben um den Rücken und rechts wieder hinunter */
  const A=[[0.018,0,0.490],[0.010,0.150,0.472],[0.008,0.330,0.462],[0.012,0.520,0.462],[0.020,0.640,0.415],[0.030,0.700,0.280],[0.034,0.722,0.040],[0.028,0.750,-0.200],[0.012,0.790,-0.380]], M=[]; for(let i=1;i<28;i++){ const x=-X+2*X*i/28, y=oben(x); M.push([x,y,tief(y)-0.004]); } rohr([...A.map(([x,y,z])=>[-X-x,y,z]),...M,...A.slice().reverse().map(([x,y,z])=>[X+x,y,z])],0.034,120);
  for(const a of [-1,1]){ const o=u=>0.765-0.060*Math.min(1,u/0.45)-(u>0.80?(u-0.80)*0.55:0); rauten((u,v)=>[a*(X+0.012+0.012*v),0.350+(o(u)-0.350)*v,-0.42+0.86*u],9);
    rauten((u,v)=>[a*(X+0.010),0.175+0.155*v+(1-v)*0.055*Math.sin(PI*u),-0.42+0.86*u],8); rohr([[a*(X+0.008),0.340,-0.44],[a*(X+0.008),0.340,0.46]],0.020,4); const B=[]; for(let i=0;i<=8;i++) B.push([a*(X+0.010),0.168+0.055*Math.sin(PI*i/8),-0.43+0.88*i/8]); rohr(B,0.016,14); rohr([[a*(X-0.01),0.80,-0.462],[a*X,0.46,-0.405],[a*(X+0.006),0.20,-0.430],[a*(X+0.030),0,-0.490]],0.030,12); }
  for(const [z,s] of [[0.465,1],[-0.430,-1]]){ rohr([[-X,0.340,z],[X,0.340,z]],0.024,6); for(let k=0;k<3;k++){ const x0=-X+2*X/3*k, x1=x0+2*X/3; rauten((u,v)=>[x0+(x1-x0)*u,0.175+0.150*v+(1-v)*0.060*Math.sin(PI*u),z],8); const B=[]; for(let i=0;i<=8;i++) B.push([x0+(x1-x0)*i/8,0.166+0.060*Math.sin(PI*i/8),z]); rohr(B,0.016,14); } for(const x of [-X/3,X/3]) rohr([[x,0.345,z],[x,0.15,z+s*0.004],[x,0,z+s*0.018]],0.028,5); }
  t(rbox(2*X-0.04,0.030,0.86,0.008),d,{p:[0,0.330,0.02],...K}); const b=(2*X-0.07)/3; for(let i=0;i<3;i++){ const u=(i-1)*b; t(rbox(b-0.010,0.155,0.84,0.055,3),c,{p:[u,0.4325,0.052],m:'fein'}); for(const y of [0.476,0.389]) t(keder(b-0.012,0.838,0.055,0.0065),n,{p:[u,y,0.052],m:'fein'}); }
  kissen(G,TUCH.laub,0.248,[-0.84,0.750,-0.125,0.26,-0.24,0.09]); kissen(G,TUCH.laub,0.248,[0.84,0.750,-0.125,-0.26,-0.24,-0.09]); lose(G,[{tex:TUCH.palmen,g:0.215,da:[-0.52,0.715,0.000,0.14,-0.30,-0.06],weg:[-0.23,0.725,-0.150,0.05,-0.20],wann:links},{tex:TUCH.palmen,g:0.215,da:[0.52,0.715,0.000,-0.14,-0.30,0.06],weg:[0.23,0.725,-0.150,-0.05,-0.20],wann:rechts}]); fleck(0,0.1,3.0,1.6); }

/* ---------- Skandi: gerade Lehnen auf einer Eichenplatte ---------- */
function skandi(t,G){ const W=2.42, f=0xc3bbae, h=0xc9c1b5, n=0xb5ab9d, S={m:'fein'}, ih=W/2-0.215;
  t(rbox(W,0.050,0.98,0.010),EICHE,{p:[0,0.157,0],m:'holz'}); for(const a of [-1,1]) t(rbox(0.075,0.134,0.80,0.008),EICHE_D,{p:[a*(W/2-0.25),0.067,0],m:'holz'});
  t(rbox(W-0.30,0.18,0.90,0.030,2),f,{p:[0,0.270,0.010],...S}); t(rbox(W-0.40,0.68,0.15,0.035,2),f,{p:[0,0.52,-0.41],...S}); for(const a of [-1,1]) t(rbox(0.215,0.520,0.95,0.045,3),f,{p:[a*(W/2-0.115),0.440,0],...S});
  polster((g,o)=>t(g,h,{...o,...S}),(g,o)=>t(g,n,{...o,...S}),2*ih,2,{hoch:0.185,ry:0.760,rh:0.52,rund:0.075,dick:0.0045});
  kissen(G,TUCH.sand,0.232,[-0.75,0.735,-0.010,0.30,-0.20,0.10]); kissen(G,TUCH.sand,0.232,[0.75,0.735,-0.010,-0.30,-0.20,-0.10]); lose(G,[{tex:TUCH.sand2,g:0.200,da:[-0.45,0.700,0.110,0.14,-0.32,-0.07],weg:[-0.20,0.710,0.000,0.05,-0.18],wann:links},{tex:TUCH.natur,g:0.212,da:[0.44,0.710,0.100,-0.12,-0.30,0.05],weg:[0.22,0.720,0.000,-0.05,-0.18],wann:rechts}]); fleck(0,0.1,3.0,1.6); }

/* ---------- Retro: Samt in Rost und Senf, runder Rücken, dazu die Insel ---------- */
/* Verlauf der Lehne (Mitte) von links vorn hinten herum nach rechts. ENG: in der Breite gestaucht, sonst passt es nicht zwischen Stehlampe und Körbchen */
const ENG=0.9, RETRO=(()=>{ const P=[]; for(const z of [0.44,0.28,0.08]) P.push([-1.37,z]); for(let i=1;i<=6;i++){ const a=PI+i/6*Q; P.push([-0.97+Math.cos(a)*0.40,0+Math.sin(a)*0.40]); } for(const x of [-0.66,-0.33,0,0.30]) P.push([x,-0.40]); for(let i=1;i<=9;i++){ const a=-Q+i/9*Q; P.push([0.60+Math.cos(a)*0.80,0.42+Math.sin(a)*0.82]); } return new THREE.CatmullRomCurve3(P.map(([x,z])=>new THREE.Vector3(x*ENG,0,z))); })();
function retro(t,G){ const o=0xa84a22, s=0xa9762a, m={m:'samt'}, L=RETRO.getLength(), D=0.135, NASE=0.085;
  /* drei Module, jedes mit eigenen Bahnen. grenzen: wo auf dem Verlauf sie zusammenstoßen */
  const bei=x=>{ for(let i=0;i<=400;i++){ const p=RETRO.getPointAt(i/400); if(p.x>=x) return i/400; } }, G4=[0,bei(-0.62*ENG),bei(0.31*ENG),1], T=[]; for(let k=0;k<3;k++){ const l=(G4[k+1]-G4[k])*L, b=Math.round(l/0.215), n=b*7; for(let i=0;i<n;i++) T.push({u:G4[k]+(G4[k+1]-G4[k])*i/n, w:i/7, rand:Math.min(i,n-i)/n*l, k}); } T.push({u:1,w:0,rand:0,k:2});
  const vor=[0,1,2,3,4,5].map(i=>NASE*(1-Math.cos(i/5*Q))/L);      // die Enden laufen rund zu 
  T.splice(0,1,...vor.map(u=>({u,w:0.5,rand:1,k:0}))); T.splice(-1,1,...vor.map(u=>({u:1-u,w:0.5,rand:1,k:2}))); T.sort((a,b)=>a.u-b.u);
  /* Querschnitt: außen glatt hoch, oben rund, innen gepolstert mit Bahnen, einer Quernaht und Knöpfen. d nach innen, y hoch */
  const quer=[]; for(const y of [0.055,0.075,0.30,0.55,0.765]) quer.push([y<0.06?-D+0.018:-D,y,0]); for(let j=1;j<8;j++){ const a=PI-j/8*PI; quer.push([Math.cos(a)*D,0.765+Math.sin(a)*0.120,j/8]); } for(const y of [0.765,0.715,0.685,0.665,0.645,0.615,0.560,0.48,0.33,0.075]) quer.push([D,y,1]); quer.push([D-0.018,0.055,1]);
  const nu=T.length-1, nv=quer.length-1, an=(i,j)=>{ const {u,w,rand}=T[i], [d,y,innen]=quer[j], ende=Math.min(u,1-u)*L, zu=ende<NASE?Math.max(0.004,Math.sqrt(1-((NASE-ende)/NASE)**2)):1, b=Math.abs(Math.sin(w*PI)), rille=1-Math.pow(b,0.5), quernaht=innen===1?Math.exp(-(((y-0.665)/0.020)**2)):0, knopf=quernaht*Math.exp(-((b/0.35)**2)), stoss=rand<0.012?1:0; return {u,d,y,innen,zu,rille,quernaht,knopf,stoss}; };
  t(gitter(nu,nv,(i,j)=>{ const {u,d,y,innen,zu,rille,quernaht,knopf,stoss}=an(i,j), p=RETRO.getPointAt(u), q=RETRO.getTangentAt(u);
    let e=d*zu; e-=innen*(0.024*rille+0.014*quernaht+0.020*knopf)*zu; if(stoss) e-=0.012*Math.sign(d); const hoehe=y-(1-zu)*0.05*(y>0.7?1:0)-(innen>0&&innen<1?0.010*rille+0.010*stoss:0); return [p.x-q.z*e,hoehe,p.z+q.x*e]; },i=>T[i].k<2?o:s,{innen:true, ton:(i,j)=>{ const a=an(i,j); return 1-0.30*Math.max(a.stoss,a.innen*Math.max(a.rille**2,a.quernaht*0.6,a.knopf)); }}),0,m);      // in den Nähten ist es dunkler
  /* Sitze: links Rost, in der Mitte und rechts Senf, von oben gesehen (x, z) */
  const sitz=(f,P,h0=0.055,h=0.505)=>{ const F=new THREE.Shape(); F.moveTo(P[0][0]*ENG,-P[0][1]); for(const p of P.slice(1)) p.length===2?F.lineTo(p[0]*ENG,-p[1]):F.quadraticCurveTo(p[0]*ENG,-p[1],p[2]*ENG,-p[3]); t(platte(F,h-h0,0.050,10,4),f,{p:[0,(h+h0)/2,0],...m}); };
  sitz(o,[[-1.28,0.47],[-0.625,0.47],[-0.625,-0.30],[-1.00,-0.30],[-1.28,-0.28,-1.28,0.02]]); sitz(s,[[-0.615,0.47],[0.305,0.47],[0.305,-0.30],[-0.615,-0.30]]); sitz(s,[[0.315,0.47],[0.80,0.70],[1.28,0.52],[1.30,0.38],[1.24,-0.28,0.62,-0.30],[0.315,-0.30]]);
  sitz(s,[[0.68,0.60],[1.05,0.42,1.42,0.52],[1.74,0.62,1.63,0.98],[1.50,1.33,1.08,1.31],[0.62,1.29,0.56,0.98],[0.53,0.72,0.68,0.60]],0.050,0.490);
  for(const [x,z] of [[-1.33,0.36],[-1.18,-0.24],[-0.62,-0.38],[-0.62,0.38],[0.31,-0.38],[0.31,0.38],[1.28,0.20],[0.78,0.98],[1.42,0.98]]) t(zyl(0.026,0.022,0.06,10),0x2c211c,{p:[x*ENG,0.03,z]});
  kissen(G,TUCH.oliv,0.222,[-0.90,0.725,-0.080,0.42,-0.22,0.12]); kissen(G,TUCH.ringe,0.222,[0.68,0.725,-0.115,-0.26,-0.22,-0.06]); kissen(G,TUCH.wellen,0.195,[0.93,0.695,0.065,-0.72,-0.28,-0.10]); lose(G,[{tex:TUCH.tropfen,g:0.200,da:[-0.62,0.700,0.030,0.18,-0.30,-0.04],weg:[-0.52,0.715,-0.140,0.10,-0.18],wann:links}]); fleck(0,0.05,3.4,1.5); }

/* ---------- Künstler: übermalte Flicken in Petrol, Senf und Rot ---------- */
function kuenstler(t,G){ const W=2.60, n=0x264a58, z=wurf(29), leg=(g,o,ab)=>tuch(G,'kuenstler',z,g,o,ab), S={m:'fein'}, ih=W/2-0.28;
  for(const a of [-1,1]) for(const b of [-1,1]) t(KUGELFUSS,NUSS,{p:[a*(W/2-0.14),0,b*0.36],m:'holz'}); leg(rbox(W-0.12,0.28,0.90,0.035,2),{p:[0,0.285,0]}); leg(rbox(W-0.16,0.72,0.16,0.045,2),{p:[0,0.52,-0.41]});
  for(const a of [-1,1]){ const L=lehne(0.19,0.142,0.034,0.150,0.598,a), u=a*(W/2-0.165); leg(strang(L,0.90,0.018),{p:[u,0,0]},{2:[a<0?0:5,0]}); t(saum(L,0.446,0.0060),n,{p:[u,0,0],...S}); const cx=u+0.034*a; for(let i=0;i<18;i++){ const w=i/18*2*PI; t(schlauch([[cx+Math.cos(w)*0.050,0.598+Math.sin(w)*0.050,0.4505],[cx+Math.cos(w)*0.124,0.598+Math.sin(w)*0.124,0.4520]],0.0024,1,4),n,S); } }
  polster(leg,(g,o)=>t(g,n,{...o,...S}),2*ih,3,{hoch:0.19,ry:0.765,rh:0.53,rund:0.080,dick:0.0060});
  kissen(G,TUCH.senf,0.236,[-0.83,0.735,-0.005,0.32,-0.20,0.10]); kissen(G,TUCH.rosen,0.232,[0.83,0.735,-0.005,-0.32,-0.20,-0.10]); lose(G,[{tex:TUCH.stickerei,g:0.208,da:[-0.52,0.710,0.110,0.14,-0.30,-0.07],weg:[-0.22,0.715,0.000,0.05,-0.18],wann:links},{tex:TUCH.stickerei,g:0.208,da:[0.52,0.710,0.110,-0.14,-0.30,0.07],weg:[0.22,0.715,0.000,-0.05,-0.18],wann:rechts}]); fleck(0,0.1,3.2,1.6); }

export const sitzt=(x,z=0.85)=>({steh:[x,z], pose:{x,z:0.33,w:0,haltung:'sitzt',sitz:0.51,knie:1}});

/* ---------- Ecksofas (Strandhaus, Gamer, Boho): hinten entlang und rechts (+x) nach vorn. RE dreht ein Stück auf die rechte Seite: Dort ist quer (x) nach vorn und vorn (z) nach links ---------- */
export const ECK={W:1.37, T:1.40, x:0.87};      // halbe Breite, so weit geht es rechts nach vorn, Versatz beim Drehen
export const RE=(g,p=[0,0,0],kipp=0)=>{ const q=g.clone(); if(kipp) q.rotateX(kipp); q.translate(...p); q.rotateY(-Q); q.translate(ECK.x,0,0); return q; };
/* leg(geo,o,k), naht(geo,o) wie bei polster(). k: 0, 1 Sitze hinten, 2 Ecke, 3 nach vorn, 4 bis 6 Rücken hinten, 7 und 8 Rücken rechts. arm: Breite der linken Lehne, ende: so viel bleibt rechts vorn frei */
export function eckpolster(leg,naht,{arm=0.20,ende=0.02,hoch=0.18,tief=0.79,rund=0.07,oben=0.510,rh=0.50,ry=0.745,rz=-0.215,rd=0.21,kipp=-0.17,luft=0.012,dick=0.006}={}){ const xi=ECK.x-0.475, l0=-ECK.W+arm, b=(xi-l0)/2, vorn=ECK.T-ende, geh=(g,p,k,re,w=0,f=leg)=>re?f(RE(g,p,w),{},k):f(g,{p,r:[w,0,0]},k);
  const sitz=(l,x,k,re)=>{ geh(rbox(l-luft,hoch,tief,rund,3),[x,oben-hoch/2,0.475-tief/2],k,re); if(dick) geh(keder(l-luft-0.012,tief-0.012,rund,dick),[x,oben-0.036,0.475-tief/2],k,re,0,naht); };
  sitz(b,l0+b/2,0); sitz(b,l0+b*1.5,1); sitz(tief,xi+tief/2,2); sitz(vorn-0.475,(vorn+0.475)/2,3,true);
  const lehn=(l,x,k,re)=>{ geh(rbox(l-luft,rh,rd,0.060,2),[x,ry,rz],k,re,kipp); if(dick) geh(keder(l-luft-0.032,rh-0.032,0.048,dick),[x,ry+Math.sin(-kipp)*-rd*0.42,rz+rd*0.42],k,re,kipp+Q,naht); }, a=l0-0.05, c=(0.985-a)/3, d=(vorn+0.10)/2; for(let i=0;i<3;i++) lehn(c,a+c*(i+0.5),4+i); for(let i=0;i<2;i++) lehn(d,-0.10+d*(i+0.5),7+i,true); }
/* Kasten darunter und Rückwände, unten bis oben */
export function eckrahmen(leg,{unten=0.08,sitz=0.340,hoch=0.86,rund=0.035,rein=0.02}={}){ const h=sitz-unten, r=hoch-unten, W=ECK.W, T=ECK.T; leg(rbox(2*W-2*rein,h,0.92,rund,2),{p:[0,unten+h/2,-0.03]},0); leg(rbox(0.975-2*rein,h,T-0.36,rund,2),{p:[W-0.4875,unten+h/2,(T+0.36)/2-rein]},3); leg(rbox(2*W-0.02,r,0.16,0.045,2),{p:[0,unten+r/2,-0.415]},4); leg(rbox(0.16,r,T+0.47,0.045,2),{p:[W-0.09,unten+r/2,(T-0.49)/2]},8); }
/* so steht es im Zimmer: rechts geht es nach vorn, dort liegt auch der Hund */
export const ECKE={sitze:[-0.15,-0.72,0.15].map(x=>sitzt(x)), kuschel:0.70, liegt:[0.80,0.505,0.90], vor:[0.10,1.05], koerper:[[0,0,2.74,1.0],[0.8825,0.95,0.975,0.90]], hoch:1.0};

/* ---------- als Möbel (moebel.js). liegt, vor: wo der Hund allein liegt und von wo er hochspringt, beim Retro auf der Insel. breit: ganze Breite. Auf einem Zweisitzer passt ein Hund neben sie, auf den anderen liegt auch auf jeder Seite einer, wenn sie in der Mitte sitzt ---------- */
export const moebel=(name,bau,breit,{sitze,kuschel=0.62,liegt=[0.16,0.505,0.12],vor=[0.73,0.90],koerper=[[0,0,breit,1.0]],hoch=1.0})=>({name:'Sofa '+name, ware:true, deko:true, statt:'sofa', start:{lager:true}, koerper, hoch, plaetze:[{art:'sofa', vor, auf:liegt, w:0.10-Q, seite:-1}],
  tipp:[{art:'sofa', box:[-breit/2,0,-0.52,breit/2,hoch,0.52], kuschel:{weit:0.51,breit:kuschel,tief:0.25,dreh:0.66,hoch:0.505,vor:0.90}, sitze}], bau(t,G){ leinen(); bau(t,G); }});
const ZWEI={sitze:[0.38,-0.38].map(x=>sitzt(x)), kuschel:0.32, liegt:[0.02,0.505,0.25], vor:[0.60,0.90]}, DREI=x=>({liegt:[0.12,0.505,0.17], sitze:[0,-x,x].map(x=>sitzt(x))});
export const SOFAS={
  sofa_waldhuette:moebel('Waldhütte',waldhuette,2.14,ZWEI),
  sofa_landhaus:  moebel('Landhaus',landhaus,2.14,ZWEI),
  sofa_botanisch: moebel('Botanisch',botanisch,2.46,DREI(0.69)),
  sofa_skandi:    moebel('Skandi',skandi,2.42,DREI(0.55)),
  sofa_retro:     moebel('Retro',retro,2.74,{sitze:[-0.15,-0.72,0.15].map(x=>sitzt(x)),kuschel:0.70,liegt:[1.00,0.487,0.88],vor:[1.00,1.68],koerper:[[0.01,0,2.76,1.02],[0.995,0.88,1.00,0.92]],hoch:0.92}),
  sofa_kuenstler: moebel('Künstler',kuenstler,2.64,DREI(0.69)),
};
