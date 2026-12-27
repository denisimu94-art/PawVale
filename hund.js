// Labrador-Welpe nach Nisis Vorlage. Maße aus dem Blatt (1 Einheit = 1000 Bildpunkte), Nase zeigt nach +z.
// Kopf, Ohren, Rumpf, Beine und Schwanz sind eigene Teile mit Drehpunkt - bereit für spätere Animationen.
import * as THREE from 'three';
import {kopfForm, ohrForm, naseForm, farbe, ohrFarbe, naseFarbe, mundNah, bartNah, naseNah, naseGrob, nasenNormale, baueGesicht} from './kopf.js';

/* ---------- Abstands-Formen ---------- */
const klemm=(v,a=0,b=1)=>v<a?a:v>b?b:v, glatt=(a,b,x)=>{const t=klemm((x-a)/(b-a));return t*t*(3-2*t)};
const smin=(a,b,k)=>{const h=klemm(0.5+0.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)};
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const px=x-cx,py=y-cy,pz=z-cz,qx=px/rx,qy=py/ry,qz=pz/rz,a=Math.sqrt(qx*qx+qy*qy+qz*qz),ux=qx/rx,uy=qy/ry,uz=qz/rz,b=Math.sqrt(ux*ux+uy*uy+uz*uz);return b>1e-9?a*(a-1)/b:-Math.min(rx,ry,rz)};
function kegel(x,y,z,a,b,r1,r2){ const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
  const t=klemm((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz)); const dx=px-bx*t,dy=py-by*t,dz=pz-bz*t; return Math.sqrt(dx*dx+dy*dy+dz*dz)-(r1+(r2-r1)*t); }

const rumpfF=(x,y,z)=>{
  let d=ell(x,y,z, 0,0.272,0.062, 0.132,0.122,0.138);
  d=smin(d, ell(x,y,z, 0,0.262,-0.035, 0.118,0.106,0.17), 0.05);
  d=smin(d, ell(x,y,z, 0,0.27,-0.128, 0.124,0.112,0.108), 0.045);
  d=smin(d, kegel(x,y,z,[0,0.29,0.085],[0,0.44,0.14],0.108,0.088), 0.05); // Hals
  d=smin(d, ell(x,y,z, 0,0.272,0.155, 0.082,0.098,0.066), 0.035);          // Brustfell
  return d; };
const zehen=(x,y,z,cx,cz,d)=>{ for(const o of [-0.031,-0.0105,0.0105,0.031]) d=smin(d, ell(x,y,z, cx+o,0.02,cz-Math.abs(o)*0.25, 0.0135,0.02,0.02), 0.006); return d; };
const vorderbein=s=>(x,y,z)=>{
  let d=kegel(x,y,z,[s*0.078,0.245,0.098],[s*0.089,0.105,0.126],0.062,0.043);
  d=smin(d, kegel(x,y,z,[s*0.089,0.11,0.126],[s*0.091,0.04,0.134],0.043,0.042), 0.02);
  d=smin(d, ell(x,y,z, s*0.092,0.032,0.152, 0.051,0.035,0.058), 0.025);
  return Math.max(zehen(x,y,z,s*0.092,0.194,d), -y); };
const hinterbein=s=>(x,y,z)=>{
  let d=ell(x,y,z, s*0.088,0.238,-0.135, 0.06,0.092,0.084);                // Keule
  d=smin(d, kegel(x,y,z,[s*0.097,0.2,-0.158],[s*0.099,0.105,-0.196],0.052,0.036), 0.035);
  d=smin(d, kegel(x,y,z,[s*0.099,0.105,-0.196],[s*0.101,0.04,-0.172],0.036,0.037), 0.015);
  d=smin(d, ell(x,y,z, s*0.102,0.03,-0.153, 0.048,0.033,0.057), 0.022);
  return Math.max(zehen(x,y,z,s*0.102,-0.11,d), -y); };
const schwanz=(x,y,z)=>{ let d=kegel(x,y,z,[0,0.31,-0.19],[0,0.362,-0.262],0.046,0.038);
  d=smin(d, kegel(x,y,z,[0,0.362,-0.262],[0,0.42,-0.292],0.038,0.027), 0.02);
  return smin(d, kegel(x,y,z,[0,0.42,-0.292],[0,0.478,-0.296],0.027,0.008), 0.015); };
/* ---------- Netz aus einer Form (Surface Nets) ---------- */
function gradient(f,x,y,z,e=0.0015){ const nx=f(x+e,y,z)-f(x-e,y,z), ny=f(x,y+e,z)-f(x,y-e,z), nz=f(x,y,z+e)-f(x,y,z-e), l=Math.hypot(nx,ny,nz)||1; return [nx/l,ny/l,nz/l]; }
function netz(f,min,max,h){
  const n=[0,1,2].map(i=>Math.ceil((max[i]-min[i])/h)+1), [X,Y,Z]=n, V=new Float32Array(X*Y*Z);
  const B=4, weit=(B-1)*h*0.866*2.2;                                  // blockweise: weit weg von der Oberfläche reicht ein Wert
  for(let bk=0;bk<Z;bk+=B) for(let bj=0;bj<Y;bj+=B) for(let bl=0;bl<X;bl+=B){
    const m=f(min[0]+(bl+1.5)*h,min[1]+(bj+1.5)*h,min[2]+(bk+1.5)*h), fern=Math.abs(m)>weit;
    for(let k=bk;k<Math.min(Z,bk+B);k++) for(let j=bj;j<Math.min(Y,bj+B);j++) for(let l=bl;l<Math.min(X,bl+B);l++) V[l+X*(j+Y*k)]=fern?m:(f(min[0]+l*h,min[1]+j*h,min[2]+k*h)||1e-7); }
  const nr=new Int32Array(X*Y*Z).fill(-1), P=[], I=[], at=(l,j,k)=>l+X*(j+Y*k);
  const ecken=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]], kanten=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<Z-1;k++) for(let j=0;j<Y-1;j++) for(let l=0;l<X-1;l++){
    const w=ecken.map(e=>V[at(l+e[0],j+e[1],k+e[2])]); let m=0; for(const v of w) if(v<0) m++; if(m===0||m===8) continue;
    let sx=0,sy=0,sz=0,c=0; for(const [a,b] of kanten) if((w[a]<0)!==(w[b]<0)){ const t=w[a]/(w[a]-w[b]); sx+=ecken[a][0]+(ecken[b][0]-ecken[a][0])*t; sy+=ecken[a][1]+(ecken[b][1]-ecken[a][1])*t; sz+=ecken[a][2]+(ecken[b][2]-ecken[a][2])*t; c++; }
    let x=min[0]+(l+sx/c)*h, y=min[1]+(j+sy/c)*h, z=min[2]+(k+sz/c)*h; const g=gradient(f,x,y,z), d=f(x,y,z);
    nr[at(l,j,k)]=P.length/3; P.push(x-g[0]*d,y-g[1]*d,z-g[2]*d); }
  const quad=(a,b,c,d,um)=>{ if(a<0||b<0||c<0||d<0) return; um ? I.push(a,c,b,b,c,d) : I.push(a,b,c,b,d,c); };
  for(let k=1;k<Z-1;k++) for(let j=1;j<Y-1;j++) for(let l=1;l<X-1;l++){
    const v=V[at(l,j,k)]<0;
    if(v!==(V[at(l+1,j,k)]<0)) quad(nr[at(l,j-1,k-1)],nr[at(l,j,k-1)],nr[at(l,j-1,k)],nr[at(l,j,k)],!v);
    if(v!==(V[at(l,j+1,k)]<0)) quad(nr[at(l-1,j,k-1)],nr[at(l-1,j,k)],nr[at(l,j,k-1)],nr[at(l,j,k)],!v);
    if(v!==(V[at(l,j,k+1)]<0)) quad(nr[at(l-1,j-1,k)],nr[at(l,j-1,k)],nr[at(l-1,j,k)],nr[at(l,j,k)],!v);
  }
  return {P,I};
}

/* ---------- Farben ---------- */
const F=c=>new THREE.Color(c);
const FELL=F(0xe9cb99), WARM=F(0xe2bd85), HELL=F(0xf2ddb6), CREME=F(0xf9ecd2);
const rauschen=(x,y,z)=>{ const h=(a,b,c)=>{ const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453; return s-Math.floor(s); };
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z), u=glatt(0,1,x-i), v=glatt(0,1,y-j), w=glatt(0,1,z-k), L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h(i,j,k),h(i+1,j,k),u),L(h(i,j+1,k),h(i+1,j+1,k),u),v), L(L(h(i,j,k+1),h(i+1,j,k+1),u),L(h(i,j+1,k+1),h(i+1,j+1,k+1),u),v), w); };
function fellFarbe(c,x,y,z,art){
  if(art==='ohr') return ohrFarbe(c,x,y,z,x<0?-1:1);
  if(art==='nase') return naseFarbe(c,x,y,z);
  if(art==='kopf') return farbe(c,x,y,z);
  c.copy(FELL).lerp(WARM, glatt(0.3,0.4,y)*glatt(0.14,-0.05,z)*0.6);
  // heller Latz, unten spitz zulaufend, mit fransigem Rand
  const zack=(rauschen(x*60,y*42,z*60)-0.5)*0.018, breit=0.092*glatt(0.165,0.3,y)*(1-glatt(0.36,0.41,y)*0.5);
  if(art==='rumpf') c.lerp(CREME, (1-glatt(breit-0.012,breit+0.022,Math.abs(x)+zack))*glatt(0.085,0.15,z)*glatt(0.165,0.2,y));
  if(art==='rumpf') c.lerp(CREME, (1-glatt(0.025,0.07,Math.abs(x)+zack*0.6))*glatt(-0.17,-0.215,z)*glatt(0.34,0.29,y));   // Popo
  if(art==='bein') c.lerp(HELL, glatt(0.085,0.035,y));
  if(art==='schwanz') c.lerp(CREME, glatt(0.372,0.33,y+(z+0.25)*0.4)*0.5);
  return c;
}

// feine Fellstriche am Kopf: laufen von der Nase weg nach hinten
function strahlen(x,y,z){ const dy=y-0.43, dz=z-0.43, w=Math.atan2(dy,x), r=Math.sqrt(x*x+dy*dy+dz*dz), q=Math.sqrt(x*x+dy*dy);
  const a=rauschen(Math.cos(w)*q*230, Math.sin(w)*q*230, r*34), b=rauschen(Math.cos(w)*q*105+7, Math.sin(w)*q*105, r*18);
  return 0.955+0.09*(a*0.6+b*0.4); }

const hundMat = () => { const m=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.82, metalness:0});
  m.onBeforeCompile=s=>{ s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*(0.07+0.24*pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.6));'); };
  m.customProgramCacheKey=()=>'hundfell'; return m; };

/* ---------- Flausch: viele kleine weiche Büschel, wie das Gefieder beim Rosakakadu in DreamVale ---------- */
let saat=7; const zuf=()=>(saat=saat*16807%2147483647)/2147483647;
function sorte(art,x,y,z){                     // [Länge, halbe Breite, wie weit die Spitze absteht]
  const ax=Math.abs(x);
  if(art==='kopf'){
    if(z>0.22&&Math.hypot(ax-0.081,(y-0.503)*1.12)<0.047) return null;            // Augen frei
    if(z>0.3&&y<0.47){ if(naseNah(x,y,z)<0.008||mundNah(x,y,z)<0.012||bartNah(x,y,z)<0.008) return null; return [0.012,0.0017,0.006]; }   // Schnäuzchen ganz fein
    if(z>0.22){ if(mundNah(x,y,z)<0.01) return null; const na=naseNah(x,y,z); if(na<0.006) return null; if(na<0.022) return [0.012,0.0017,0.0015];
      return [0.024,0.0029,0.04]; }   // Gesicht: feine Strähnen
    return ax>0.095&&y<0.48&&ohrForm(x<0?-1:1)(x,y,z)>0.02 ? [0.032,0.004,0.095] : [0.029,0.0034,0.06]; }   // Backen buschiger            // Backenflausch
  if(art==='ohr'&&y>0.5&&z<0.105) return kopfForm(x,y,z)<0.014?null:[0.015,0.003,0.002];   // Rückkante glatt anliegend
  if(art==='ohr') return y>0.585 ? [0.026,0.0036,0.09] : [0.029,0.0034,y<0.43?0.022:0.008];
  if(art==='bein') return y<0.06 ? [0.01,0.004,0.05] : [0.019,0.0052,z<-0.13&&y>0.15?0.3:0.09];
  if(art==='schwanz') return [0.036,0.007,0.24];
  if(ax<0.085&&z>0.12&&y<0.4) return [0.032,0.0078,0.15];                      // Brustlatz
  if(z<-0.17) return [0.03,0.0075,0.17];                                     // Popo
  return [0.025,0.0068,0.1];
}
const STRICH={ kopf:(x,y,z)=>[x,y-0.43,z-0.4], ohr:()=>[0,-1,0.06], bein:()=>[0,-1,0],
  schwanz:()=>[0,0.8,-0.5], rumpf:(x,y,z)=> z>0.11 ? [x*0.8,-1,0] : [0,-0.35,-1] };
function flausch(P,N,C,I,art,drin){
  const tri=[]; let summe=0;
  for(let t=0;t<I.length;t+=3){ const a=I[t]*3,b=I[t+1]*3,d=I[t+2]*3, ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2], vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2];
    summe+=0.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx); tri.push([summe,a,b,d]); }
  const AB=art==='kopf'||art==='ohr'?0.0082:0.0095, zellen=new Map(), Q=[],QN=[],QC=[],QI=[];
  const q=new THREE.Vector3(), n=new THREE.Vector3(), r=new THREE.Vector3(), quer=new THREE.Vector3(), p=new THREE.Vector3();
  for(let v=Math.round(summe/(AB*AB)*2.6);v>0;v--){
    const w=zuf()*summe; let lo=0,hi=tri.length-1; while(lo<hi){ const m=(lo+hi)>>1; if(tri[m][0]<w) lo=m+1; else hi=m; }
    const [,a,b,d]=tri[lo]; let r1=zuf(),r2=zuf(); if(r1+r2>1){ r1=1-r1; r2=1-r2; } const r0=1-r1-r2, mix=(A,o)=>A[a+o]*r0+A[b+o]*r1+A[d+o]*r2;
    q.set(mix(P,0),mix(P,1),mix(P,2)); const so=sorte(art,q.x,q.y,q.z); if(!so||drin(q.x,q.y,q.z)) continue;
    const zx=Math.floor(q.x/AB),zy=Math.floor(q.y/AB),zz=Math.floor(q.z/AB); let frei=true;
    for(let i=-1;i<2&&frei;i++) for(let j=-1;j<2&&frei;j++) for(let k=-1;k<2&&frei;k++){ const l=zellen.get((zx+i)+'_'+(zy+j)+'_'+(zz+k)); if(l&&l.some(o=>o.distanceToSquared(q)<AB*AB*0.72)) frei=false; }
    if(!frei) continue; const key=zx+'_'+zy+'_'+zz; (zellen.get(key)||zellen.set(key,[]).get(key)).push(q.clone());
    n.set(mix(N,0),mix(N,1),mix(N,2)).normalize(); r.set(...STRICH[art](q.x,q.y,q.z)).addScaledVector(n,-r.dot(n));
    if(r.lengthSq()<1e-6) r.set(0,-1,0); r.normalize(); const wirr=art==='kopf'||art==='ohr'?0.24:0.45; r.x+=(zuf()-0.5)*wirr; r.y+=(zuf()-0.5)*wirr; r.z+=(zuf()-0.5)*wirr; r.normalize();
    quer.crossVectors(n,r).normalize(); const [L0,br,heb]=so, L=L0*(0.75+0.5*zuf()), hell=zuf(), glattes=art==='kopf'||art==='ohr', tip=glattes?(hell<0.35?0.935:1.02+0.07*hell):(hell<0.3?0.955:1.02+0.055*hell), i0=Q.length/3;
    const cr=mix(C,0),cg=mix(C,1),cb=mix(C,2);
    for(const [t,seit,f] of [[0,-0.75,glattes?0.965:0.99],[0,0.75,glattes?0.965:0.99],[0.55,-0.92,glattes?0.5+tip*0.5:1.0],[0.55,0.92,glattes?0.5+tip*0.5:1.0],[1,0,tip]]){
      p.copy(q).addScaledVector(r,L*(t-0.25)).addScaledVector(quer,seit*br).addScaledVector(n,(glattes?0.0007:0.0012)+heb*L*t*t);
      Q.push(p.x,p.y,p.z); const nn=p.copy(n).addScaledVector(quer,seit*(glattes?0.2:0.28)).addScaledVector(r,t*(glattes?0.09:0.12)).normalize(); QN.push(nn.x,nn.y,nn.z); QC.push(cr*f,cg*f,cb*f); }
    // Vorderseite zeigt nach außen
    const e=(x,o)=>Q[(i0+x)*3+o]-Q[i0*3+o], kx=e(1,1)*e(3,2)-e(1,2)*e(3,1), ky=e(1,2)*e(3,0)-e(1,0)*e(3,2), kz=e(1,0)*e(3,1)-e(1,1)*e(3,0), um=kx*n.x+ky*n.y+kz*n.z<0;
    for(const [x,y,z] of [[0,1,3],[0,3,2],[2,3,4]]) um ? QI.push(i0+x,i0+z,i0+y) : QI.push(i0+x,i0+y,i0+z);
  }
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(Q,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(QN,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(QC,3)); G.setIndex(QI);
  return G;
}

// [Höhe, Tiefe, Weichheit] der unteren Gelenke; hinten hat die Pfote ein eigenes, damit sie beim Sitzen flach bleibt
const GELENK={vorn:[[0.148,0.11,0.03],[0.07,0.13,0.022]], hinten:[[0.17,-0.155,0.03],[0.1,-0.192,0.022],[0.05,-0.173,0.012]]};
function knochen(g,wo,x,pivot){
  const G=GELENK[wo], B=[new THREE.Bone()]; let vy=pivot[1], vz=pivot[2], vx=pivot[0];
  for(const [y,z] of G){ const b=new THREE.Bone(); b.position.set(x-vx,y-vy,z-vz); B[B.length-1].add(b); B.push(b); vx=x; vy=y; vz=z; }
  g.add(B[0]); g.updateMatrixWorld(true);
  const skelett=new THREE.Skeleton(B), mat=hundMat();
  for(const m of g.children.filter(o=>o.isMesh)){
    const P=m.geometry.attributes.position, I=new Uint16Array(P.count*4), W=new Float32Array(P.count*4);
    for(let i=0;i<P.count;i++){ const y=P.getY(i)+pivot[1]; let rest=1;
      for(let k=0;k<B.length;k++){ const weiter = k<G.length ? 1-glatt(G[k][0]-G[k][2],G[k][0]+G[k][2],y) : 0;
        I[i*4+k]=k; W[i*4+k]=rest*(1-weiter); rest*=weiter; } }
    m.geometry.setAttribute('skinIndex',new THREE.BufferAttribute(I,4)); m.geometry.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));
    const sm=new THREE.SkinnedMesh(m.geometry,mat); sm.castShadow=m.castShadow; sm.frustumCulled=false;
    g.remove(m); g.add(sm); sm.updateMatrixWorld(true); sm.bind(skelett,sm.matrixWorld);
  }
  g.userData.knochen=B;
}

export function baueHund(){
  saat=7;
  const hund=new THREE.Group(), fell=hundMat();
  const VB=[vorderbein(-1),vorderbein(1)], HB=[hinterbein(-1),hinterbein(1)], OR=[ohrForm(-1),ohrForm(1)];
  const alles=(x,y,z)=>{ let d=Math.min(rumpfF(x,y,z),VB[0](x,y,z),VB[1](x,y,z),HB[0](x,y,z),HB[1](x,y,z),schwanz(x,y,z));
    if(y>0.29&&z>-0.08){ d=Math.min(d,kopfForm(x,y,z)); if(Math.abs(x)>0.04) d=Math.min(d,OR[x<0?0:1](x,y,z)); if(z>0.31) d=Math.min(d,naseGrob(x,y,z)); }
    return d; };
  const teil=(name,f,min,max,h,art,dreh,{weich,weichArt='rumpf',maske,mat=fell,streck=[60,60,18]}={})=>{
    const {P,I}=netz(f,min,max,h*1.2), n=P.length/3, N=new Float32Array(n*3), C=new Float32Array(n*3), c=new THREE.Color();
    for(let i=0;i<n;i++){ const x=P[i*3],y=P[i*3+1],z=P[i*3+2]; let g=gradient(f,x,y,z), ans=0;
      if(weich){ const d=weich(x,y,z); ans=1-glatt(-0.004,0.034,d); if(maske) ans*=maske(x,y,z); if(ans>0){ const r=gradient(weich,x,y,z); g=g.map((v,k)=>v+(r[k]-v)*ans*0.85); const l=Math.hypot(...g)||1; g=g.map(v=>v/l); } }
      if(art==='nase') g=nasenNormale(x,y,z,g);
      N.set(g,i*3);
      fellFarbe(c,x,y,z,art);
      if(weich&&ans>0){ const r=fellFarbe(new THREE.Color(),x,y,z,weichArt); c.lerp(r,ans); }
      // weiche Schatten in den Falten und feine Fellstriche
      const frei=klemm(alles(x+g[0]*0.026,y+g[1]*0.026,z+g[2]*0.026)/0.026), ao=art==='nase'?1:1-(1-frei)*0.3*(1-ans);
      const korn=art==='nase'?0.9+0.2*(rauschen(x*520,y*520,z*520)*0.6+rauschen(x*230,y*230,z*230)*0.4):art==='kopf'?strahlen(x,y,z):art==='ohr'?0.962+0.076*(rauschen(x*260,y*38,z*260)*0.6+rauschen(x*120,y*20,z*120)*0.4)
        :0.955+0.09*(rauschen(x*streck[0]*2.2,y*streck[1]*2.2,z*streck[2]*2.2)*0.55+rauschen(x*streck[0],y*streck[1],z*streck[2])*0.45);
      C[i*3]=c.r*ao*korn; C[i*3+1]=c.g*Math.pow(ao,1.2)*korn; C[i*3+2]=c.b*Math.pow(ao,1.45)*korn; }
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.BufferAttribute(N,3)); G.setAttribute('color',new THREE.BufferAttribute(C,3)); G.setIndex(I);
    G.translate(-dreh[0],-dreh[1],-dreh[2]);
    const m=new THREE.Mesh(G,mat); m.castShadow=true; m.receiveShadow=false;
    const g=new THREE.Group(); g.name=name; g.position.set(...dreh); g.add(m); hund.add(g);
    if(art!=='nase'){                                              // Büschel drauf, aber nicht dort, wo ein anderes Teil darüberliegt
      const drin = art==='rumpf' ? (x,y,z)=>kopfForm(x,y,z)<-0.002||VB[0](x,y,z)<-0.002||VB[1](x,y,z)<-0.002||HB[0](x,y,z)<-0.002||HB[1](x,y,z)<-0.002
        : art==='kopf' ? (x,y,z)=>rumpfF(x,y,z)<-0.004||OR[0](x,y,z)<0.001||OR[1](x,y,z)<0.001
        : art==='ohr' ? (x,y,z)=>kopfForm(x,y,z)<-0.001 : (x,y,z)=>rumpfF(x,y,z)<-0.003;
      const FG=flausch(P,N,C,I,art,drin); FG.translate(-dreh[0],-dreh[1],-dreh[2]); g.add(new THREE.Mesh(FG,mat)); }
    return g;
  };
  teil('rumpf', rumpfF, [-0.16,0.12,-0.26],[0.16,0.53,0.25], 0.0075,'rumpf',[0,0.26,0]);
  const K=teil('kopf', kopfForm, [-0.175,0.3,-0.01],[0.175,0.67,0.42], 0.0055,'kopf',[0,0.43,0.13],{weich:rumpfF,maske:(x,y,z)=>glatt(0.19,0.11,z),streck:[55,55,30]});
  for(const [i,s] of [[0,-1],[1,1]]){
    teil('vorderbein'+i, VB[i], [s*0.089-0.08,-0.01,0.02],[s*0.089+0.08,0.31,0.24], 0.0055,'bein',[s*0.082,0.23,0.1],{weich:rumpfF,streck:[60,18,60]});
    teil('hinterbein'+i, HB[i], [s*0.097-0.08,-0.01,-0.25],[s*0.097+0.08,0.345,-0.035], 0.0055,'bein',[s*0.09,0.24,-0.135],{weich:rumpfF,streck:[60,18,60]});
    knochen(hund.getObjectByName('vorderbein'+i),'vorn',s*0.089,[s*0.082,0.23,0.1]);
    knochen(hund.getObjectByName('hinterbein'+i),'hinten',s*0.099,[s*0.09,0.24,-0.135]);
    const o=teil('ohr'+i, OR[i], [s>0?0.075:-0.255,0.33,-0.055],[s>0?0.255:-0.075,0.66,0.2], 0.0047,'ohr',[s*0.115,0.595,0.12],{weich:kopfForm,weichArt:'kopf',maske:(x,y,z)=>glatt(0.55,0.6,y),streck:[55,18,55]});
    hund.remove(o); o.position.sub(K.position); K.add(o);
  }
  teil('schwanz', schwanz, [-0.06,0.25,-0.35],[0.06,0.5,-0.13], 0.0048,'schwanz',[0,0.32,-0.2],{weich:rumpfF,streck:[55,22,40]});
  const nz=teil('nase', naseForm, [-0.056,0.37,0.32],[0.056,0.485,0.43], 0.0022,'nase',[0,0.43,0.39],{mat:new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.54,metalness:0.02})});
  hund.remove(nz); nz.position.sub(K.position); K.add(nz);
  K.userData.augen=baueGesicht(m=>{ m.position.sub(K.position); K.add(m); }, hundMat);
  return hund;
}

/* ---------- Bewegung: Tapsen mit weichen Gelenken, Sitz, Platz, Fressen, Blinzeln, Schwanz, Ohren, Kopf, Pfötchen ---------- */
export function hundBewegung(hund){
  const t={}; hund.traverse(o=>{ if(o.name) t[o.name]=o; });
  // über Kreuz: vorne links mit hinten rechts
  const beine=[['vorderbein0',0,1],['hinterbein1',0,0],['vorderbein1',Math.PI,1],['hinterbein0',Math.PI,0]].map(([n,p,vorn])=>({g:t[n],k:t[n].userData.knochen,p,vorn,name:n}));
  const teile=[t.rumpf,t.kopf,t.schwanz,...beine.map(b=>b.g)]; for(const g of teile) g.userData.ruhe=g.position.clone();
  const augen=t.kopf.userData.augen;
  let ph=0, geh=0, uhr=0, gib=0, ohr=0, ohrV=0, blinz=2.5, S=0, L=0, F=0;
  const misch=(a,b,w)=>a+(b-a)*w;
  return (dt,tempo,{froh=0,blick=0,hoch=0,pfote=0,sitz=0,platz=0,fress=0,trink=false,schlaf=false}={})=>{
    const zu=Math.min(1,dt*7); uhr+=dt;
    geh+=(Math.min(1,tempo/0.6)-geh)*zu; if(tempo>0.05) ph+=dt*Math.PI*2*Math.max(1.5,tempo/0.58);
    gib+=(pfote-gib)*Math.min(1,dt*5); S+=(sitz-S)*Math.min(1,dt*5); L+=(platz-L)*Math.min(1,dt*4); F+=(fress-F)*Math.min(1,dt*5);
    const weit=0.34+0.15*Math.min(1,tempo/2.4);
    const wipp=Math.abs(Math.cos(ph))*0.009*geh+Math.sin(uhr*(schlaf?1.7:2.6))*(schlaf?0.004:0.0018)*(1-geh);   // Hopsen beim Laufen, Atmen im Stehen
    // beim Sitzen kippt alles um die Schultern, beim Platz sinkt alles
    const kipp=-0.6*S, c=Math.cos(kipp), s=Math.sin(kipp);
    const lage=(g,mit)=>{ const r=g.userData.ruhe, y=r.y-0.23, z=r.z-0.1;
      if(mit) g.position.set(r.x, 0.23+y*c-z*s-0.16*L+wipp, 0.1+y*s+z*c); else g.position.set(r.x, r.y-0.16*L, r.z); };
    lage(t.rumpf,true); lage(t.kopf,true); lage(t.schwanz,true); t.rumpf.rotation.x=kipp;
    for(const b of beine){
      lage(b.g,!b.vorn);
      const w=ph+b.p, schwung=Math.max(0,Math.cos(w)), beug=schwung*schwung*geh;      // beugt nur, während das Bein nach vorn schwingt
      let a=-Math.sin(w)*weit*geh, m, f;
      if(b.vorn){ m=beug*0.35; f=beug*0.95; a=misch(a,-1.42,L); m=misch(m,-0.1,L); f=misch(f,0.05,L); }
      else { m=-beug*0.45; f=beug*1.0; const u=Math.max(S,L); a=misch(a,-1.5,u); m=misch(m,1.98,u); f=misch(f,-1.93,u); b.k[3].rotation.x=1.45*u; b.g.rotation.y=(b.name==='hinterbein1'?0.24:-0.24)*u; }
      if(b.name==='vorderbein1'){ const wink=Math.sin(uhr*5)*0.07*gib; a=misch(a,-0.62+wink,gib); m=misch(m,-0.75,gib); f=misch(f,0.85+wink*2,gib); }
      b.k[0].rotation.x=a; b.k[1].rotation.x=m; b.k[2].rotation.x=f;
    }
    const sch=schlaf?1:0;
    t.schwanz.rotation.y=Math.sin(uhr*(8+6*froh))*(0.12+0.36*froh)*(1-sch); t.schwanz.rotation.x=-0.18*geh+kipp-0.5*L;
    // Ohren federn nach
    ohrV+=((Math.abs(Math.sin(ph))*0.24*geh-ohr)*170-ohrV*13)*dt; ohr+=ohrV*dt;
    t.ohr0.rotation.z=-ohr; t.ohr1.rotation.z=ohr;
    blinz-=dt; if(blinz<-0.13) blinz=2+Math.random()*3.5;
    for(const a of augen){ const zu=blinz<0||schlaf; a.auf.visible=!zu; a.zu.visible=zu; }
    // Kopf: schaut dich an, senkt sich zum Napf, legt sich zum Schlafen ab
    const schmatz=Math.sin(uhr*(trink?15:10))*(trink?0.05:0.09)*F;
    t.kopf.position.y-=0.045*F+0.035*L*sch; t.kopf.position.z+=0.015*F;
    const k=t.kopf.rotation, weich=Math.min(1,dt*5);
    k.y+=(blick*(1-F)*(1-sch)-k.y)*weich; k.x+=(misch(misch(-hoch,0.34,sch),0.86,fress)-k.x)*weich; k.z+=((froh*(1-geh)*(1-fress)*0.2*Math.max(0,Math.sin(uhr*0.8))+0.16*gib+0.22*sch)-k.z)*weich;
    t.kopf.rotation.x=k.x; if(F>0.5) t.kopf.position.y+=schmatz*0.08;
  };
}
