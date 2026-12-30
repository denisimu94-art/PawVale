// Werkzeug für die Zimmer aus dem Katalog (Nisis Zimmerbilder vom 30.12.): Einträge für STUECKE, Holz und Töpfe, Hundebetten, Feuer, gemalte Bilder. Die Möbel selbst: wald.js, botanisch.js, skandi.js, retro.js, kuenstler.js
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {teil,rbox,zyl,kugel,ring,dreh,schlauch,bild,weben,netz,stoffMat,stelle,zeit,relief,STOFFE,MAT,DICHTE,HELL,gitter} from './bau.js';
import {fleck} from './werk.js';
import {leinen,wurf,einmal} from './sofas.js';

export const PI=Math.PI, Q=PI/2, KIEFER=0xdcb27a, KIEFER_H=0xe6c490, EICHE=0xc99a5f, NUSS=0x8f5a34, NUSS_D=0x74472a, ALTHOLZ=0x9a6b42, RATTAN=0xd9ab72, RATTAN_D=0xc08f54, EISEN=0x3b3a3a, MESSING=0xc79a4c, KERAMIK=0xf4ede0, BETON=0xb9b2a6, TERRA=0xc47a52, SAND=0xd9cfc0;
export const H={m:'weich'}, S={m:'fein'}, K={m:'korb'}, L={m:'glanz'};

/* ---------- Einträge für STUECKE ---------- */
/* Helles, ruhiges Holz: wie MAT.holz, aber mit weniger Maserung. Und Leinen (sofas.js). Beides entsteht erst, wenn das erste Stück gebaut wird */
const holz=(n,alpha,hell,hoch)=>{ if(MAT[n]) return; DICHTE[n]=[0.75,1.7]; const map=bild(512,512,(c,w)=>{ c.fillStyle='#fff'; c.fillRect(0,0,w,w); c.globalAlpha=alpha; c.drawImage(STOFFE.holz,0,0,w,w); },{wdh:[1,1]}); MAT[n]=relief(new THREE.MeshStandardMaterial({map,vertexColors:true,metalness:0,roughness:0.62,color:new THREE.Color(...hell)}),hoch,0); };
export function oberflaechen(){ leinen(); holz('weich',0.64,[1.12,1.15,1.17],0.0018); }
/* gestrichenes Holz: die Maserung scheint nur leicht durch */
export const LACK={m:'lack'}, lackieren=()=>holz('lack',0.20,[1.04,1.05,1.06],0.0010);
const da=(name,bau,rest)=>({name, ware:true, deko:true, start:{lager:true}, ...rest, bau(t,G,l){ oberflaechen(); bau(t,G,l); }});
export const boden=(name,bau,koerper,hoch,mehr={})=>da(name,bau,{koerper:typeof koerper[0]==='number'?[koerper]:koerper, hoch, ...mehr});
export const klein=(name,bau,koerper,hoch,mehr={})=>da(name,bau,{klein:true, koerper:[koerper], hoch, ...mehr});
export const wand=(name,bau,wandmass,mehr={})=>da(name,bau,{wandmass, ...mehr});
export const matte=(name,bau,w,d,mehr={})=>da(name,bau,{statt:'teppich', teppich:{w,d,y:0.024,...mehr}, plaetze:[{art:'teppich', vor:[w*0.28,-d*0.22], w:0.55}]});
/* Hundebett: b mal d groß, er liegt y hoch. Er steigt von vorn ein */
export const nest=(name,bau,koerper,hoch,{y=0.148,x=0.03,z=0,vor=[0.10,1.0],w=1.30-Q,box}={})=>boden(name,bau,koerper,hoch,{plaetze:[{art:'koerbchen', vor, auf:[x,y,z], w, seite:1}], statt:'koerbchen', tipp:[{art:'koerbchen', box:box??[-0.7,0,-0.6,0.7,hoch,0.6]}]});
/* Sessel: Sitzhöhe 0,505 und Vorderkante z 0,47 wie beim Sofa */
/* tief: so weit rutscht sie nach hinten */
export const sessel=(name,bau,koerper,hoch,b=0.55,tief=0,mehr={})=>boden(name,bau,koerper,hoch,{...mehr, statt:'sessel', tipp:[{art:'sessel', box:[-b,0,-0.5,b,hoch,0.5], sitze:[[0,0.85],[-0.45,0.80],[0.45,0.80]].map(([x,z])=>({steh:[x,z-tief*0.7], pose:{x:0,z:0.33-tief,w:0,haltung:'sitzt',sitz:0.51,knie:1}}))}]});

/* ---------- Formen ---------- */
/* Rundstab von a nach b */
const _u=new THREE.Vector3(), _v=new THREE.Vector3(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), OBEN=new THREE.Vector3(0,1,0);
export function stab(t,a,b,r1,r2,f,o={},n=10){ _u.set(...a); _v.set(...b).sub(_u); const l=_v.length(); _e.setFromQuaternion(_q.setFromUnitVectors(OBEN,_v.normalize())); t(zyl(r2,r1,l,n),f,{p:_u.addScaledVector(_v,l/2).toArray(),r:[_e.x,_e.y,_e.z],...o}); }
/* Kantholz von a nach b, dick d */
export function balken(t,a,b,d,f,o={},d2=d){ _u.set(...a); _v.set(...b).sub(_u); const l=_v.length(); _e.setFromQuaternion(_q.setFromUnitVectors(OBEN,_v.normalize())); t(rbox(d,l,d2,Math.min(d,d2)*0.16),f,{p:_u.addScaledVector(_v,l/2).toArray(),r:[_e.x,_e.y,_e.z],...o}); }
/* gedrehtes Tischbein, h hoch */
export const bein=(h,r=0.026)=>dreh([[0,0],[r*0.75,0],[r*0.85,h*0.06],[r*0.62,h*0.12],[r*0.8,h*0.30],[r*1.05,h*0.48],[r*0.7,h*0.60],[r*1.0,h*0.66],[r*1.0,h*0.72],[r*0.75,h*0.75],[r*1.15,h*0.78],[r*1.15,h],[0,h]],16);
export const schale=(t,x,y,z,r,h,f,o=L)=>t(dreh([[0,0],[r*0.45,0],[r*0.5,h*0.10],[r*0.85,h*0.55],[r,h],[r*0.93,h],[r*0.76,h*0.55],[r*0.4,h*0.18],[0,h*0.16]],26),f,{p:[x,y,z],...o});
export function tasse(t,x,y,z,g=1,f=KERAMIK,w=0,innen=0x9a6b45,unter=true){ const p=(a,b,c)=>[x+a,y+b,z+c]; if(unter) t(dreh([[0,0],[0.040*g,0],[0.066*g,0.010*g],[0.063*g,0.014*g],[0,0.006*g]],24),f,{p:p(0,0,0),...L}); const u=unter?0.008*g:0; t(dreh([[0,0],[0.022*g,0],[0.034*g,0.018*g],[0.040*g,0.056*g],[0.036*g,0.056*g],[0,0.048*g]],22),f,{p:p(0,u,0),...L}); t(zyl(0.0345*g,0.0345*g,0.002*g,18),innen,{p:p(0,u+0.0530*g,0)}); t(ring(0.017*g,0.0045*g,14,6,PI),f,{p:p(Math.cos(w)*0.036*g,u+0.030*g,-Math.sin(w)*0.036*g),r:[0,w,-Q],...L}); }
/* Profil für dreh() mit weichen Rundungen: P sind ein paar Punkte, dazwischen wird gerundet */
export const glatt=(P,n=22,k=3)=>{ const c=new THREE.CatmullRomCurve3(P.map(([a,b])=>new THREE.Vector3(a,b,0)),false,'centripetal'), l=[]; for(let i=0;i<=(P.length-1)*k;i++){ const p=c.getPoint(i/((P.length-1)*k)); l.push([Math.max(0,p.x),p.y]); } return dreh(l,n); };
/* Weben, aber leise: für Bilder */
export const leise=(c,w,h,a=0.35,gr=0.35)=>{ c.save(); c.globalAlpha=a; weben(c,w,h,'leinen',gr); c.restore(); };
/* Bücher liegend übereinander */
export function buch(t,x,y,z,b,k,d,f,w=0,ruecken=1){ const c=Math.cos(w), q=Math.sin(w), r=[0,w,0], p=(a,h,e)=>[x+a*c+e*q,y+h,z-a*q+e*c]; for(const h of [0.0018,k-0.0018]) t(rbox(b,0.0036,d,0.0012,1),f,{p:p(0,h,0),r}); t(rbox(b,k,0.0050,0.0016,1),f,{p:p(0,k/2,ruecken*(d/2-0.0015)),r}); t(new THREE.BoxGeometry(b-0.012,k-0.006,d-0.008),0xf6eedd,{p:p(0,k/2,-ruecken*0.0015),r}); }
export function stapel(t,x,y,z,liste,b=0.20,d=0.15,saat=3){ const r=wurf(saat*7919+13); r(); let h=y,i=0; for(const f of liste){ const k=0.018+r()*0.018, s=1-r()*0.18, w=(r()-0.5)*0.35; buch(t,x,h,z,b*s,k,d*s,f,w,(i+++saat)%3?1:-1); h+=k; } return h; }
/* Bücher stehend von x0 bis x1, das letzte lehnt */
export function reihe(t,x0,x1,y,z,farben,h=0.21,tief=0.15,saat=5){ const r=wurf(saat*104729+7); r(); let u=x0,i=0; while(u<x1-0.03){ const b=0.020+r()*0.020, k=h*(0.80+r()*0.24), schief=u+b+0.05>x1; t(rbox(b,k,tief,0.004,1),farben[i++%farben.length],{p:[u+b/2+(schief?0.03:0),y+k/2-(schief?0.004:0),z],r:[0,0,schief?-0.20:0]}); if(i%3) t(rbox(b*1.03,0.006,tief*1.02,0.002,1),0xf0e2c4,{p:[u+b/2+(schief?0.045:0),y+k*0.80,z],r:[0,0,schief?-0.20:0]}); u+=b+0.002; } }
/* Pinsel in einem Gefäß. y: Höhe des Randes */
export function pinsel(t,x,y,z,n,r,l=0.20,saat=1){ const w=wurf(saat*6151+3), F=[0xb5753f,0xd9a868,0x8a4a2c,0x2f4a5c,0xa33a34]; w(); for(let i=0;i<n;i++){ const a=i/n*6.283+w(), k=r*(0.35+w()*0.55), s=0.9+w()*0.35, fuss=[x-Math.cos(a)*k*0.6,y-l*0.45,z-Math.sin(a)*k*0.6], o=[x+Math.cos(a)*k*1.5,y+l*0.62*s,z+Math.sin(a)*k*1.5]; stab(t,fuss,o,0.0042,0.0034,F[i%5],{},6); const d=[o[0]-fuss[0],o[1]-fuss[1],o[2]-fuss[2]], g=Math.hypot(...d), e=q=>o.map((v,j)=>v+d[j]/g*q); stab(t,o,e(0.018),0.0050,0.0050,0xd8d2c2,L,7); stab(t,e(0.018),e(0.046),0.0058,0.0012,i%3?0x4a3324:0xc9a36c,{},7); } }

/* Sitzkissen, das in einer runden Form liegt. kontur(u,h) → [x,z]: der Rand in Höhe h (0 unten, 1 oben) · y Unterseite, d Dicke · keder: Farbe der Naht ringsum */
const PROFIL=[[0.002,0],[0.60,0],[0.92,0.03],[0.985,0.17],[1.008,0.50],[0.985,0.83],[0.92,0.97],[0.74,1.03],[0.40,1.07],[0.002,1.08]];
export function sitzkissen(t,kontur,[cx,cz],y,d,f,{keder=0,n=48,m='fein'}={}){ const p=(u,s,h)=>{ const [x,z]=kontur(u,Math.min(1,h)); return [cx+(x-cx)*s,y+h*d,cz+(z-cz)*s]; }; /* läuft die Kontur andersherum, läge es auf links */ let fl=0; for(let i=0;i<12;i++){ const [x,z]=kontur(i/12,1), [X,Z]=kontur((i+1)%12/12,1); fl+=x*Z-X*z; } t(gitter(n,PROFIL.length-1,(i,j)=>p((i%n)/n,...PROFIL[j]),()=>f,{zuU:true,innen:fl>0}),f,{m}); if(keder) for(const h of [0.17,0.83]){ const L=[]; for(let i=0;i<24;i++) L.push(p(i/24,0.992,h)); t(schlauch(L,0.0052,n*1.5|0,5,true),keder,{m}); } }
/* dasselbe mit gemaltem Stoff: das Muster liegt gerade von oben darauf. mass: so viele Meter deckt das Bild */
export function stoffkissen(G,tex,kontur,[cx,cz],y,d,{n=48,mass=0.55,...o}={}){ const nur=[]; if(tex.wrapS!==THREE.RepeatWrapping){ tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.needsUpdate=true; } sitzkissen((g,f,e)=>nur.push(g),kontur,[cx,cz],y,d,0xffffff,{n}); const g=nur[0], p=g.attributes.position, N=g.attributes.normal, u=new Float32Array(p.count*2); for(let i=0;i<p.count;i++){ const s=Math.abs(N.getY(i))<0.35?(p.getY(i)-y)*0.8:0; u[i*2]=(p.getX(i)+s*Math.sign(p.getX(i)))/mass+0.5; u[i*2+1]=(p.getZ(i)+s*Math.sign(p.getZ(i)))/mass+0.5; } g.deleteAttribute('color'); g.setAttribute('uv',new THREE.BufferAttribute(u,2)); return netz(G,g,stoffMat(tex,o)); }
/* durchsichtiges Glas: alle Formen eines Stücks in einem Netz */
export function glas(G,L,farbe=0x9fd3cd,op=0.40){ const g=mergeGeometries(L.map(([q,p=[0,0,0]])=>{ q=q.index?q.toNonIndexed():q.clone(); for(const k in q.attributes) if(!['position','normal'].includes(k)) q.deleteAttribute(k); return q.translate(...p); })), m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:farbe,transparent:true,opacity:op,roughness:0.10,metalness:0,depthWrite:false,side:THREE.DoubleSide})); m.renderOrder=1; m.castShadow=false; G.add(m); return m; }
/* Kerze mit Flamme, die schwankt. Flammen sammeln, dann flammen(G,L) */
export const flammen=(G,L,g=1)=>{ const k=L.map(([x,y,z])=>{ const q=kugel(0.0125*g,9,7).toNonIndexed(); q.scale(0.8,1.7,0.8); q.translate(0,0,0); return [q,x,y,z]; }); for(const [q,x,y,z] of k){ const m=new THREE.Mesh(q,kerzenM()); m.position.set(x,y+0.020*g,z); G.add(m); } };
/* Rückenkissen, leicht gebogen wie die Lehne dahinter: b, h, d Maße, bogen: so weit kommen die Seiten nach vorn */
export function lehnkissen(t,b,h,d,bogen,f,o,m='fein'){ const e=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k); t(gitter(18,22,(i,j)=>{ const X=-1+2*i/18, q=Math.pow(Math.max(0,1-Math.pow(Math.abs(X),5)),0.5), w=(j%22)/22*2*PI; return [X*b/2,e(Math.cos(w),0.68)*h/2*(0.88+0.12*q),bogen*X*X+e(Math.sin(w),0.75)*d/2*Math.max(0.03,q)]; },()=>f,{zuV:true,innen:true}),f,{...o,m}); }

/* ---------- Töpfe: (0,0,0) ist unten in der Mitte, zurück kommt die Höhe der Erde ---------- */
const TOPF={ton:[[0,0],[0.62,0],[0.80,0.78],[0.94,0.78],[1,0.80],[1,1],[0.90,1],[0.84,0.86],[0,0.86]], rund:[[0,0],[0.60,0],[0.88,0.22],[1,0.55],[0.94,0.92],[0.96,1],[0.86,1],[0.84,0.88],[0,0.88]], gerade:[[0,0],[0.84,0],[0.90,0.06],[1,0.94],[1,1],[0.90,1],[0.89,0.88],[0,0.88]], wanne:[[0,0],[0.74,0],[0.80,0.05],[0.98,0.92],[1,1],[0.92,1],[0.90,0.90],[0,0.90]]};
export function topf(t,art,x,y,z,r,h,f,{n=r<0.1?16:28,band=0,untersetzer=false,m}={}){ const P=TOPF[art].map(([a,b])=>[a*r,b*h]); if(untersetzer){ t(dreh([[0,0],[r*0.80,0],[r*0.92,h*0.07],[r*0.86,h*0.08],[0,h*0.03]],24),f,{p:[x,y,z]}); y+=h*0.03; } t(dreh(P,n),f,{p:[x,y,z],...(m&&{m})}); if(band) t(dreh([[r*0.845,h*0.02],[r*0.925,h*0.30],[r*0.905,h*0.30],[r*0.83,h*0.02]],28),band,{p:[x,y,z]}); t(zyl(r*0.85,r*0.85,0.01,n*0.7|0),0x4f382a,{p:[x,y+h*0.87,z]}); return y+h*0.88; }

/* ---------- Wulst: ein Profil [nach außen, hoch] läuft um eine geschlossene Linie. Für Hundebetten. weg(u): [x,z,nx,nz], u 0..1 · hoch(u): wie hoch der Rand dort ist, 1 = ganz ---------- */
export function wulst(G,weg,profil,hoch,tex,{n=72,lang=5,dreh:uvd=1,beule=0,mat}={}){ const m=profil.length, P=[], U=[], I=[]; const ab=[0]; for(let j=1;j<m;j++) ab.push(ab[j-1]+Math.hypot(profil[j][0]-profil[j-1][0],profil[j][1]-profil[j-1][1]));
  for(let i=0;i<=n;i++){ const u=i/n, [x,z,nx,nz]=weg(u%1), h=hoch(u%1), b=1+beule*Math.sin(u*PI*2*18); for(let j=0;j<m;j++){ const [a,y]=profil[j], yy=y<=0.10?y:0.10+(y-0.10)*h; P.push(x+nx*a*b,yy,z+nz*a*b); U.push(u*lang*uvd,ab[j]*uvd*1.0); } }
  for(let i=0;i<n;i++) for(let j=0;j<m-1;j++){ const a=i*m+j, b=a+m; I.push(a,b,a+1,a+1,b,b+1); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); { const N=g.attributes.normal; for(let j=0;j<m;j++){ const a=j, b=n*m+j, x=N.getX(a)+N.getX(b), y=N.getY(a)+N.getY(b), z=N.getZ(a)+N.getZ(b), l=Math.hypot(x,y,z)||1; N.setXYZ(a,x/l,y/l,z/l); N.setXYZ(b,x/l,y/l,z/l); } } return netz(G,g,mat??stoffMat(tex)); }
/* Rechteck mit runden Ecken als Linie für wulst, vorne (+z) ist u 0.25 */
export const eckig=(b,d,r)=>{ const p=[], w=b/2-r, t=d/2-r, stuecke=[[2*t,s=>[w+r,-t+s,1,0]],[r*Q,s=>{ const a=s/r; return [w+Math.cos(a)*r,t+Math.sin(a)*r,Math.cos(a),Math.sin(a)]; }],[2*w,s=>[w-s,t+r,0,1]],[r*Q,s=>{ const a=Q+s/r; return [-w+Math.cos(a)*r,t+Math.sin(a)*r,Math.cos(a),Math.sin(a)]; }],[2*t,s=>[-w-r,t-s,-1,0]],[r*Q,s=>{ const a=PI+s/r; return [-w+Math.cos(a)*r,-t+Math.sin(a)*r,Math.cos(a),Math.sin(a)]; }],[2*w,s=>[-w+s,-t-r,0,-1]],[r*Q,s=>{ const a=PI*1.5+s/r; return [w+Math.cos(a)*r,-t+Math.sin(a)*r,Math.cos(a),Math.sin(a)]; }]], ges=stuecke.reduce((s,q)=>s+q[0],0); return u=>{ let s=u*ges; for(const [l,f] of stuecke){ if(s<=l) return f(s); s-=l; } return stuecke[0][1](0); }; };
export const oval=(a,b)=>u=>{ const w=(u-0.0)*2*PI, x=Math.cos(w)*a, z=Math.sin(w)*b, nx=Math.cos(w)/a, nz=Math.sin(w)/b, l=Math.hypot(nx,nz); return [x,z,nx/l,nz/l]; };

/* ---------- Feuer: die Grafikkarte rechnet die Flammen. Züngeln, die an immer anderen Stellen aufsteigen, sich ablösen, dazu Funken. b breit, h hoch, steht auf y=0 ---------- */
const RAUSCH='uniform float uZeit; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }',
  FLACH='varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const flammenM=einmal(()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uZeit:zeit},vertexShader:FLACH,
  fragmentShader:RAUSCH+` void main(){ float v=step(1.5,vU.x), t=mod(uZeit,600.)+v*37.; vec2 p=vec2((vU.x-2.*v-.5)*2.,vU.y*1.12), q=p; float y=p.y;
    p.x+=(n(vec2(p.x*1.4+v*5.,y*1.6-t*1.25))-.5)*.80*y+(n(vec2(p.x*4.2,y*3.8-t*2.7))-.5)*.30*y;
    float a=n(vec2(p.x*2.5+9.,t*.80)), b=n(vec2(p.x*5.2+31.,t*1.45)), spitz=(1.-abs(2.*a-1.))*.68+(1.-abs(2.*b-1.))*.32, rund=1.-pow(min(1.,abs(p.x)/.93),2.4);
    float hoch=rund*(.26+.78*spitz)*mix(1.,.70,v), f=hoch-y+(n(vec2(p.x*3.4,y*3.6-t*2.5))-.5)*.36*smoothstep(.06,.55,y), k=f/(.30+hoch*.55);
    vec3 c=mix(vec3(.84,.20,.05),vec3(.98,.44,.07),smoothstep(.0,.34,k)); c=mix(c,vec3(1.,.70,.17),smoothstep(.26,.62,k)); c=mix(c,vec3(1.,.93,.62),smoothstep(.62,1.05,k)); float al=smoothstep(.0,mix(.055,.16,v),f);
    float gl=0.; for(int i=0;i<3;i++){ float e=float(i)+v*3.+1., u=t*(.24+.05*e)+h(vec2(e,3.)), w=fract(u); vec2 o=vec2((h(vec2(e,floor(u)))-.5)*1.1+sin(t*2.6+e*2.)*.07,.20+w*.92); gl=max(gl,smoothstep(.030,.012,length((q-o)*vec2(1.,.92)))*(1.-w)); }
    c=mix(c,vec3(1.,.72,.26),gl*(1.-al)); al=max(al,gl); if(al<.01) discard; gl_FragColor=vec4(c,al); }`}));
/* Schein, der mit dem Feuer flackert: am Boden davor und auf den Steinen dahinter */
const glutM=einmal(()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uZeit:zeit},vertexShader:FLACH,
  fragmentShader:RAUSCH+` void main(){ float t=mod(uZeit,600.), r=min(1.,length(vU-.5)*2.); float s=.72+.42*n(vec2(t*2.3,1.))+.22*(n(vec2(t*6.5,7.))-.5); float a=pow(1.-r,1.7)*.40*s; gl_FragColor=vec4(1.,.60,.24,a); }`}));
const glutT=einmal(()=>bild(128,128,c=>{ const g=c.createRadialGradient(64,64,4,64,64,63); g.addColorStop(0,'rgba(255,176,84,.40)'); g.addColorStop(.5,'rgba(255,140,56,.15)'); g.addColorStop(1,'rgba(255,120,40,0)'); c.fillStyle=g; c.fillRect(0,0,128,128); }));      // für schein()
/* Kerzenflamme: ein Tropfen, der leicht schwankt */
export const kerzenM=einmal(()=>{ const m=new THREE.MeshBasicMaterial({color:0xffe9a8,toneMapped:false}); m.onBeforeCompile=s=>{ s.uniforms.uZeit=zeit; s.vertexShader='uniform float uZeit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{ float o=max(0.,position.y+.02)*26.; transformed.x+=(sin(uZeit*3.1)+sin(uZeit*7.7+1.)*.5)*.0022*o; transformed.z+=sin(uZeit*4.3+2.)*.0016*o; transformed.y*=1.+.10*sin(uZeit*9.1)+.07*sin(uZeit*5.3); }'); }; return m; });
const lose_=(G,g,m,p,r)=>{ const q=new THREE.Mesh(g,m); q.position.set(...p); if(r) q.rotation.set(...r); q.renderOrder=1; q.userData.schein=true; G.add(q); return q; };
/* Zwei Flammen hintereinander in einem Netz (die vordere erkennt man an uv.x ab 2). boden: [x,z,breit,tief] vor dem Kamin · wand: [y,z,breit,hoch] dahinter */
const flaechen=(G,m,L)=>{ const g=new THREE.BufferGeometry(), P=[], U=[], I=[]; for(const [e,du=0] of L){ const o=P.length/3; P.push(...e.attributes.position.array); for(let i=0;i<4;i++) U.push(e.attributes.uv.getX(i)+du,e.attributes.uv.getY(i)); I.push(o,o+2,o+1,o+2,o+3,o+1); } g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); return lose_(G,g,m,[0,0,0]); };
export function feuer(G,x,y,z,b,h,{boden:bo=null,wand:wa=null}={}){ const f=(b,h,...p)=>new THREE.PlaneGeometry(b,h).translate(...p); flaechen(G,flammenM(),[[f(b,h,x,y+h/2,z-0.035)],[f(b*0.84,h*0.92,x+b*0.02,y+h*0.46,z+0.035),2]]);
  const L=[]; if(bo) L.push([new THREE.PlaneGeometry(bo[2],bo[3]).rotateX(-Q).translate(bo[0],0.034,bo[1])]); if(wa) L.push([f(wa[2],wa[3],x,wa[0],wa[1])]); if(L.length) flaechen(G,glutM(),L); }
/* warmer Schein um eine Lampe: steht immer zur Kamera */
const scheinM=einmal(()=>new THREE.SpriteMaterial({map:glutT(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.55,toneMapped:false}));
export function schein(G,x,y,z,g=0.6){ const s=new THREE.Sprite(scheinM()); s.scale.setScalar(g); s.position.set(x,y,z); s.renderOrder=1; s.userData.schein=true; s.raycast=()=>{}; G.add(s); }
/* Leuchtendes: Papier, Glas, Glühbirnen. Ein Material je Farbe und Stärke */
const LEUCHT={}; export const leuchtet=(G,g,farbe,staerke,p=[0,0,0],glueht=farbe,o={})=>{ const k=[farbe,staerke,glueht,!!o.map].join(), m=staerke>=1?LEUCHT[k]??=new THREE.MeshBasicMaterial({color:farbe,toneMapped:false}):o.map?new THREE.MeshStandardMaterial({color:farbe,emissive:glueht,emissiveIntensity:staerke,roughness:0.9,emissiveMap:o.map,map:o.map}):LEUCHT[k]??=new THREE.MeshStandardMaterial({color:farbe,emissive:glueht,emissiveIntensity:staerke,roughness:0.85}); const q=new THREE.Mesh(g,m); q.position.set(...p); q.castShadow=!o.ohne; G.add(q); return q; };

/* ---------- Gemaltes als Fläche: Bild im Rahmen, auf Leinwand, an der Wand ---------- */
export function gemalt(G,tex,b,h,p,r=[0,0,0],{rau=0.9,durch=false}={}){ const g=new THREE.PlaneGeometry(b,h), m=netz(G,g,new THREE.MeshStandardMaterial({map:tex,roughness:rau,transparent:durch,...(durch&&{alphaTest:0.02,depthWrite:false})}),...p); m.rotation.set(...r); m.castShadow=false; return m; }
/* Pinselstriche: n Stück kreuz und quer, für Leinwände */
export function striche(c,w,h,farben,n,saat=1,dick=0.09){ const z=wurf(saat*3571+11); z(); for(let i=0;i<n;i++){ c.fillStyle=farben[i%farben.length]; const x=(0.12+z()*0.76)*w, y=(0.14+z()*0.72)*h, a=z()*6.283, l=w*(0.14+z()*0.26), b=w*dick*(0.6+z()*0.9), k=(z()-0.5)*1.6; c.save(); c.translate(x,y); c.rotate(a); for(let q=0;q<26;q++){ const o=(q/25-0.5)*b, s=1-Math.pow(Math.abs(q/25-0.5)*2,3)*0.5; c.globalAlpha=0.50+z()*0.5; c.beginPath(); c.moveTo(-l*s*(0.86+z()*0.14),o); c.quadraticCurveTo(0,o+k*b,l*s*(0.86+z()*0.14),o+z()*3); c.lineTo(l*s,o+b/22+1); c.quadraticCurveTo(0,o+k*b+b/22+1,-l*s,o+b/22+1); c.fill(); } c.restore(); } c.globalAlpha=1; }
/* gemalte Blumen: Strauß um (x,y), g groß */
export function strauss(c,x,y,g,farben,n=15,saat=2){ const z=wurf(saat*911+5); z(); for(let i=0;i<n*2;i++){ const a=i*2.4, r=g*(0.30+0.75*Math.sqrt(i/n/2)); c.fillStyle=['#7f9a66','#94a878','#6b8656'][i%3]; c.save(); c.translate(x+Math.cos(a)*r,y+Math.sin(a)*r*0.95); c.rotate(a+Q); c.beginPath(); c.ellipse(0,0,g*0.10,g*0.26,0,0,7); c.fill(); c.restore(); }
  for(let i=0;i<n;i++){ const a=i*2.4+0.5, r=g*0.86*Math.sqrt(i/n), u=x+Math.cos(a)*r, v=y+Math.sin(a)*r*0.9, k=g*(0.17+z()*0.09), f=farben[i%farben.length]; c.fillStyle=f; for(let q=0;q<7;q++){ c.beginPath(); c.ellipse(u+Math.cos(q*0.9)*k*0.55,v+Math.sin(q*0.9)*k*0.55,k*0.52,k*0.42,q*0.9,0,7); c.fill(); } c.fillStyle='rgba(120,50,40,.28)'; c.beginPath(); c.arc(u,v,k*0.52,0,7); c.fill(); c.fillStyle='#f3cf78'; c.beginPath(); c.arc(u,v,k*0.24,0,7); c.fill(); } }

/* ---------- Stoffe, die mehrere brauchen ---------- */
export const KARO=einmal(()=>bild(512,512,(c,w)=>{ c.fillStyle='#fbf3e6'; c.fillRect(0,0,w,w); c.fillStyle='rgba(186,44,48,.56)'; for(let i=0;i<w;i+=64){ c.fillRect(i,0,32,w); c.fillRect(0,i,w,32); } weben(c,w,w,'leinen',0.6); },{wdh:[1,1]}));
export const FELL=einmal(()=>bild(256,256,(c,w)=>{ c.fillStyle='#f3e8d8'; c.fillRect(0,0,w,w); weben(c,w,w,'flor',0.55); },{wdh:[1,1]}));
export {teil,rbox,zyl,kugel,ring,dreh,schlauch,bild,weben,netz,stoffMat,stelle,fleck,wurf,einmal,gitter,HELL,THREE};

/* ---------- LED und Neon: Pastellfarben, die ganz langsam wandern ---------- */
const FARBLAUF='uniform float uZeit; vec3 lauf(float x){ return .70+.30*cos(6.2832*(x*.30-mod(uZeit,800.)*.030+vec3(.02,.36,.70))); }';
/* die Leiste selbst: hell */
export const ledM=einmal(()=>new THREE.ShaderMaterial({uniforms:{uZeit:zeit},vertexShader:'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',fragmentShader:FARBLAUF+' varying vec3 vP; void main(){ gl_FragColor=vec4(mix(lauf(vP.x+vP.z+vP.y*.6),vec3(1.),.22),1.); }'}));
/* ihr Schein auf der Wand: am stärksten bei uv.y=1. Er färbt, statt nur aufzuhellen, sonst sieht man ihn auf der hellen Wand nicht */
export const ledScheinM=einmal(()=>new THREE.ShaderMaterial({uniforms:{uZeit:zeit},transparent:true,depthWrite:false,vertexShader:'varying vec3 vP; varying vec2 vU; void main(){ vP=position; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',fragmentShader:FARBLAUF+' varying vec3 vP; varying vec2 vU; void main(){ float r=smoothstep(0.,.16,min(vU.x,1.-vU.x)); gl_FragColor=vec4(lauf(vP.x+vP.z)*1.06,(.62*pow(vU.y,3.)+.22*vU.y)*r); }'}));
const nackt=L=>mergeGeometries(L.map(g=>{ g=g.index?g.toNonIndexed():g.clone(); for(const k in g.attributes) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k); return g; }));
/* L: Formen der Leiste, S: Flächen für den Schein */
export function led(G,L,S=[]){ const l=new THREE.Mesh(nackt(L),ledM()); l.castShadow=false; G.add(l); if(S.length){ const s=new THREE.Mesh(nackt(S),ledScheinM()); s.renderOrder=1; s.castShadow=false; s.userData.schein=true; s.raycast=()=>{}; G.add(s); } return l; }
/* Neonröhren in einem Netz. L: [Form, Farbe] · tex: gemalter Schein dahinter, b mal h groß */
export function neon(G,L,tex,b,h,p=[0,0,0.006]){ const F=new THREE.Color(), g=mergeGeometries(L.map(([q,f])=>{ q=q.index?q.toNonIndexed():q.clone(); for(const k in q.attributes) if(k!=='position'&&k!=='normal') q.deleteAttribute(k); const a=q.attributes.position, c=new Float32Array(a.count*3); for(let i=0;i<a.count;i++){ F.set(typeof f==='function'?f(a.getX(i),a.getY(i)):f); c.set([F.r,F.g,F.b],i*3); } q.setAttribute('color',new THREE.BufferAttribute(c,3)); return q; })); const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})); m.castShadow=false; G.add(m);
  if(tex){ const s=new THREE.Mesh(new THREE.PlaneGeometry(b,h),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})); s.position.set(...p); s.renderOrder=1; s.castShadow=false; s.userData.schein=true; s.raycast=()=>{}; G.add(s); } return m; }
