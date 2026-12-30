// Bausteine: weiche Formen mit Farbe und Oberfläche, gesammelt und pro Material zu einem Netz verschmolzen
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

export const zeit = {value:0};                       // läuft in spiel.js, bewegt Blätter, Vorhänge und den Garten
let zuf=7; export const wuerfel = () => (zuf=(zuf*16807)%2147483647)/2147483647;

// Leinwand-Bilder
export function bild(w,h,mal,{wdh}={}){
  const c=document.createElement('canvas'); c.width=w; c.height=h; mal(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  if(wdh){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(wdh[0],wdh[1]); }
  return t;
}
/* ---------- Oberflächen: gemalt in tools/stoffe.py, fast weiß, werden mit der Farbe malgenommen. Hell = hoch, daraus entsteht das Relief ---------- */
const lade = n => new Promise(ok => { const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>{ console.warn('Oberfläche fehlt: '+n); const c=document.createElement('canvas'); c.width=c.height=4; const x=c.getContext('2d'); x.fillStyle='#ddd'; x.fillRect(0,0,4,4); ok(c); }; i.src=new URL('./stoffe/'+n+'.webp',import.meta.url).href; });
const NAMEN=['holz','leinen','flor','korb','putz','paneel'];
export const STOFFE = Object.fromEntries((await Promise.all(NAMEN.map(lade))).map((b,i)=>[NAMEN[i],b]));
const HELL={holz:[1.30,1.38,1.44],leinen:[1.36,1.42,1.45],flor:[1.22,1.25,1.28],korb:[1.25,1.36,1.52],putz:[1.05,1.07,1.09],paneel:[1.24,1.23,1.26]};      // gleicht aus, dass die Bilder dunkler als Weiß sind
const flaeche = n => { const t=new THREE.Texture(STOFFE[n]); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; t.needsUpdate=true; return t; };
// Muster auf eine Leinwand weben: gr = Größe der Fäden oder Büschel
export function weben(c,w,h,art,gr=1){ const p=c.createPattern(STOFFE[art],'repeat'); c.save(); c.globalCompositeOperation='multiply'; c.scale(gr,gr); c.fillStyle=p; c.fillRect(0,0,w/gr,h/gr); c.restore(); }
/* Relief aus der Helligkeit (ein einziger Bildzugriff) und bei Stoff ein weicher Schimmer am Rand */
export function relief(m, hoch, schimmer=0, davor=null){
  m.onBeforeCompile = s => { davor?.(s); s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      { float hR=dot(sampledDiffuseColor.rgb,vec3(.3333)); vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), r1=cross(py,normal), r2=cross(normal,px); float dt=dot(px,r1); vec2 dH=vec2(dFdx(hR),dFdy(hR))*${hoch.toFixed(4)};
        vec3 gr=sign(dt)*(dH.x*r1+dH.y*r2); normal=normalize(abs(dt)*normal-clamp(gr,-abs(dt)*1.6,abs(dt)*1.6)); }`)
      .replace('#include <opaque_fragment>',(schimmer?`outgoingLight+=diffuseColor.rgb*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*${schimmer.toFixed(3)};\n`:'')+'#include <opaque_fragment>'); };
  m.customProgramCacheKey=()=>'relief'+hoch+'_'+schimmer+(davor?davor.name:''); return m; }
export {HELL};
export const stoffMat = (map,{hoch=0.006,schimmer=0.30,hell=HELL.leinen,rau=0.97}={}) => relief(new THREE.MeshStandardMaterial({map,roughness:rau,color:new THREE.Color(...hell)}),hoch,schimmer);

const std = (o) => new THREE.MeshStandardMaterial({vertexColors:true, metalness:0, ...o});
const mal = (n,o,hoch,schimmer,davor) => relief(std({map:flaeche(n), color:new THREE.Color(...HELL[n]), ...o}),hoch,schimmer,davor);
export const MAT = {
  matt: std({roughness:0.86}), glanz: std({roughness:0.32, metalness:0.04}), doppelt: std({roughness:0.86, side:THREE.DoubleSide}),
  holz: mal('holz',{roughness:0.56},0.0035), stoff: mal('leinen',{roughness:0.97},0.006,0.30), stoffD: mal('leinen',{roughness:0.97, side:THREE.DoubleSide},0.006,0.30), korb: mal('korb',{roughness:0.80},0.012),
  putz: mal('putz',{roughness:0.96},0.030), paneel: mal('paneel',{roughness:0.66},0.006), blatt: std({roughness:0.62, side:THREE.DoubleSide}),
  gummi: std({roughness:0.46}), pluesch: mal('flor',{roughness:0.98},0.006,0.30),       // fürs Spielzeug (spielbau.js)
  samt: mal('putz',{roughness:0.92},0.004,0.85),      // Retro-Sofa (sofas.js)
};
// Blätter und Vorhänge bewegen sich ganz leicht im Luftzug
const wind = (s, wo) => { s.uniforms.uZeit=zeit; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uZeit;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+wo); };
MAT.blatt.onBeforeCompile = s => wind(s,'float w=sin(uZeit*1.1+position.x*2.7+position.z*3.1)+.5*sin(uZeit*2.3+position.y*6.+position.x*5.); transformed.x+=w*.006*color.b*4.; transformed.z+=w*.005*color.b*4.; transformed.y+=w*.002;');
function vorhangWind(s){ wind(s,'float unten=uv.y*.32; float w=sin(uZeit*.8+position.x*3.+position.z*3.)*.5+sin(uZeit*1.7+position.y*2.)*.25; transformed+=normal*w*.022*unten;'); }
export const MAT_VORHANG = mal('leinen',{roughness:0.98, side:THREE.DoubleSide},0.005,0.22,vorhangWind);

MAT.vorhang = MAT_VORHANG;
const topf = new Map();   // Gruppe -> Material -> Formen
const F = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
const HOLZFARBEN = new Set(); export const istHolz = (...f) => { for(const x of f) HOLZFARBEN.add(x); };
export const DICHTE = {holz:[0.9,1.9], stoff:[2.0,2.0], stoffD:[2.0,2.0], korb:[2.0,2.0], pluesch:[4.6,4.6], fein:[3.6,3.6], samt:[1.6,1.6]};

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

/* Fläche aus einem Gitter: P(i,j) gibt den Punkt, farbe(i,j) die Farbe des Felds. zuU, zuV: läuft dort im Kreis. Die Normalen kommen aus den Nachbarn, darum sieht man keine Naht */
export function gitter(nu,nv,P,farbe,{zuU=false,zuV=false,innen=false,ton=null}={}){ const L=[], N=[], W=nv+1, a=new THREE.Vector3(), b=new THREE.Vector3(), id=(i,j)=>i*W+j; for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++) L.push(new THREE.Vector3(...P(i,j)));
  const nb=(k,n,zu)=>zu?[(k-1+n)%n,(k+1)%n]:[Math.max(0,k-1),Math.min(n,k+1)]; for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){ const [i0,i1]=nb(zuU?i%nu:i,nu,zuU), [j0,j1]=nb(zuV?j%nv:j,nv,zuV), jj=zuV?j%nv:j, ii=zuU?i%nu:i; a.subVectors(L[id(i1,jj)],L[id(i0,jj)]); b.subVectors(L[id(ii,j1)],L[id(ii,j0)]); a.cross(b).normalize(); if(innen) a.negate(); N.push(a.clone()); }
  const p=[], n=[], c=[], C=new THREE.Color(); for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ C.set(farbe(i,j)); const q=[id(i,j),id(i+1,j),id(i+1,j+1),id(i,j),id(i+1,j+1),id(i,j+1)]; if(innen) q.reverse(); for(const k of q){ p.push(L[k].x,L[k].y,L[k].z); n.push(N[k].x,N[k].y,N[k].z); const h=ton?ton(k/W|0,k%W):1; c.push(C.r*h,C.g*h,C.b*h); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); return g; }
/* Umriss mit weicher Kante, liegt flach (Oberseite +y). d: Dicke, b: Rundung */
export function platte(form,d,b,n=10,k=3){ const g=toCreasedNormals(new THREE.ExtrudeGeometry(form,{depth:Math.max(0.0005,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:k,curveSegments:n}),0.9); g.translate(0,0,-(d-2*b)/2); g.rotateX(-Math.PI/2); return g; }

const kanten = {};
export const rbox = (w,h,d,r=0.04,seg=2) => { const k=[w,h,d,r,seg].join(); return kanten[k]||(kanten[k]=new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-0.001,h/2-0.001,d/2-0.001))); };
export const zyl = (ro,ru,h,n=20,offen=false) => new THREE.CylinderGeometry(ro,ru,h,n,1,offen);
export const kugel = (r,w=16,h=12) => new THREE.SphereGeometry(r,w,h);
export const ring = (R,r,n=32,k=8,bogen=Math.PI*2) => new THREE.TorusGeometry(R,r,k,n,bogen);
export const dreh = (punkte,n=28) => new THREE.LatheGeometry(punkte.map(a=>new THREE.Vector2(a[0],a[1])),n);
export const schlauch = (punkte,r,n=40,k=7,zu=false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map(a=>new THREE.Vector3(...a)),zu),n,r,k,zu);

const keder_ = {};
export const keder = (b,t,r,dick=0.0085) => { const k=[b,t,r,dick].join(); if(keder_[k]) return keder_[k]; const P=[], w=b/2-r, d=t/2-r; for(const [sx,sz,a0] of [[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,Math.PI*1.5]]) for(let i=0;i<=3;i++){ const a=a0+i/3*Math.PI/2; P.push([sx*w+Math.cos(a)*r,0,sz*d+Math.sin(a)*r]); } return keder_[k]=schlauch(P,dick,64,5,true); };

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
