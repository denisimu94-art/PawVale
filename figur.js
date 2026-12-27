// Der Avatar aus DreamVale: Daten auspacken, zusammensetzen, laufen lassen
import * as THREE from 'three';
import {META, BIN} from './avatar-daten.js';

export async function ladeFigur(){
  const roh = Uint8Array.from(atob(BIN), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const geos = META.geos.map(g => {
    const G = new THREE.BufferGeometry(), n = g.n;
    const q = new Uint16Array(buf, g.p, n*3), P = new Float32Array(n*3);
    for(let i=0;i<n*3;i++){ const k=i%3; P[i] = g.mn[k] + q[i]/65535*(g.mx[k]-g.mn[k]); }
    G.setAttribute('position', new THREE.BufferAttribute(P,3));
    if(g.no!==undefined) G.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf,g.no,n*3),3,true));
    if(g.c!==undefined){ const c=new Uint8Array(buf,g.c,n*g.cs), C=new Uint16Array(n*g.cs);
      for(let i=0;i<c.length;i++){ const v=c[i]/255; C[i]=Math.round(v*v*65535); }
      G.setAttribute('color', new THREE.BufferAttribute(C,g.cs,true)); }
    if(g.u!==undefined) G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buf,g.u,n*2),2));
    for(const x of g.x||[]){ const a=new Uint16Array(buf,x.o,n*x.s), A=new Float32Array(n*x.s);
      for(let i=0;i<a.length;i++){ const k=i%x.s; A[i]=x.lo[k]+a[i]/65535*(x.hi[k]-x.lo[k]); }
      G.setAttribute(x.nm, new THREE.BufferAttribute(A,x.s)); }
    if(g.i!==undefined) G.setIndex(new THREE.BufferAttribute(g.i32 ? new Uint32Array(buf,g.i,g.ic) : new Uint16Array(buf,g.i,g.ic),1));
    if(g.dr) G.setDrawRange(g.dr[0], g.dr[1]);
    for(const r of g.gr||[]) G.addGroup(r.start,r.count,r.materialIndex);
    return G;
  });
  const mats = META.mats.map((m,i) => {
    const K = m.t==='MeshLambertMaterial' ? THREE.MeshLambertMaterial : m.t==='MeshBasicMaterial' ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
    const o = new K({color:m.color, vertexColors:m.vc, side:m.side, transparent:m.tr, opacity:m.op, depthWrite:m.dw, alphaTest:m.at||0, blending:m.bl});
    if(o.roughness!==undefined){ o.roughness=m.ro; o.metalness=m.me; }
    if(o.emissive){ o.emissive.setHex(m.em); o.emissiveIntensity=m.ei; }
    if(m.po){ o.polygonOffset=true; o.polygonOffsetFactor=m.po[0]; o.polygonOffsetUnits=m.po[1]; }
    if(m.map){ const t=new THREE.TextureLoader().load(m.map); if(m.srgb) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; o.map=t; if(m.emm) o.emissiveMap=t; }
    if(m.vs||m.fs2){ o.onBeforeCompile = s => { if(m.vs) s.vertexShader=m.vs; if(m.fs2) s.fragmentShader=m.fs2; }; o.customProgramCacheKey=()=>'dv'+i; }
    return o;
  });
  const objs = META.nodes.map(n => {
    const o = n.g!==undefined ? new THREE.Mesh(geos[n.g], Array.isArray(n.m)?n.m.map(i=>mats[i]):mats[n.m]) : new THREE.Group();
    o.position.fromArray(n.t); o.quaternion.fromArray(n.q); o.scale.fromArray(n.s);
    if(n.h) o.visible=false; if(n.ro) o.renderOrder=n.ro;
    if(o.isMesh){ o.castShadow=true; }
    return o;
  });
  META.nodes.forEach((n,i) => { if(n.p>=0) objs[n.p].add(objs[i]); });

  const wurzel = objs[0];
  wurzel.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wurzel);
  const hoehe = 1.62, s = hoehe/(box.max.y-box.min.y);
  const halter = new THREE.Group(), innen = new THREE.Group();
  innen.scale.setScalar(s); innen.position.y = -box.min.y*s; innen.add(wurzel); halter.add(innen);

  const piv = {}; for(const k in META.piv) piv[k]=objs[META.piv[k]];
  const augen = META.eyes.map(([a,z]) => [objs[a],objs[z]]);
  const {armL,armR,legL,legR,hals,wipp} = piv, P = META.pose;
  const knie = [legL,legR].map(chKnie), ellbogen = [chEllbogen(armL,-1), chEllbogen(armR,1)];

  let gang=0, walk=0, idle=0, blink=2, zeit=0, kurve=0, yawAlt=null, lk=0, blickT=2, blick=[0,0,0];
  const H=[0,0,0], weich=(v,z,r,dt)=>v+(z-v)*Math.min(1,dt*r);

  // tempo in Metern pro Sekunde, richtung = Blickwinkel
  function animiere(dt, tempo, richtung=0){
    zeit+=dt; const t=zeit, v=tempo/s, run=tempo>0.1;     // v = Tempo in Figur-Einheiten
    gang=weich(gang, run?1:0, 9, dt); const G=gang, R_=1-G;
    walk += run ? dt*Math.min(17,Math.max(9,2.1*v)) : 0;
    const w=walk, sw=Math.sin(w), cw=Math.cos(w);
    idle = run ? 0 : idle+dt;
    const wp=(idle-1.2)%7, winkt=idle>1.2&&wp>4&&wp<6.2, wink=winkt?Math.min(1,Math.max(0,Math.min((wp-4)*3,(6.2-wp)*3))):0;

    // Arme: hängen locker und schwingen leicht versetzt
    lk=weich(lk, winkt?0:P.ruhe[0], 10, dt);
    for(const [m,se] of [[armL,-1],[armR,1]]) m.children[0].rotation.z = se*(P.spreiz-lk+0.022*Math.sin(t*2.1+0.6)*R_);
    const av=Math.sin(w-0.45)*0.6*G;
    armL.rotation.set(-av,0,-0.05*G); armR.rotation.set(av,0,0.05*G);
    if(wink){ armR.rotation.x=-2.5*wink; armR.rotation.z=0.35*wink; }

    // Beine mit Knie: beim Vorschwingen knickt der Unterschenkel nach hinten, sie steht immer auf dem tieferen Fuß
    let hoeher=9;
    [[legL,-1],[legR,1]].forEach(([l,se],i)=>{
      const th=-se*sw*0.6*G, kn=G*(0.1+1.05*Math.max(0,se<0?-cw:cw));
      l.rotation.set(th, se*0.09*R_, 0); knie[i](kn);
      hoeher=Math.min(hoeher, 1.15-0.55*Math.cos(th)-0.6*Math.cos(th+kn));
    });

    // ganze Figur
    const dy=yawAlt===null?0:richtung-yawAlt; yawAlt=richtung;
    kurve=weich(kurve, Math.max(-0.13,Math.min(0.13,Math.atan2(Math.sin(dy),Math.cos(dy))/Math.max(dt,0.001)*0.028)), 7, dt);
    wipp.position.y = -hoeher*0.8;
    wipp.rotation.set(0.09*G, sw*0.1*G, cw*0.045*G-kurve*G+Math.sin(t*0.9)*0.025*R_);
    const hoch=1+0.013*Math.sin(t*2.1)*R_+0.022*Math.cos(2*w)*G; wipp.scale.set(1,hoch,1);

    // Kopf: federt nach, im Stehen schaut sie sich um
    const schauen=G<0.3;
    if(schauen){ blickT-=dt; if(blickT<0){ blickT=1.6+Math.random()*2; blick=Math.random()<0.35?[0,0,0]:[-0.06+Math.random()*0.13,-0.45+Math.random()*0.9,-0.15+Math.random()*0.3]; } }
    const Z=schauen?blick:[0,0,0]; for(let i=0;i<3;i++) H[i]=weich(H[i],Z[i],5,dt);
    hals.rotation.set(H[0]+(Math.cos(2*w-0.9)*0.045-0.07)*G, H[1]-sw*0.07*G, H[2]+(Math.cos(w-0.8)*0.075-cw*0.045)*G+0.14*wink);

    // Ellenbogen: im Stehen locker um den Körper, beim Gehen pendelt der Unterarm mit, beim Winken winkt er
    const sch=Math.sin(w-0.45)*G;
    [-1,1].forEach((se,i)=>{ const f=-se*sch, wk=se>0?wink:0;
      ellbogen[i]((0.1+0.08*G+0.22*Math.max(0,f))*(1-wk), P.ruhe[1]*(1-wk)+Math.sin(t*12)*0.6*wk); });

    blink-=dt; if(blink<-0.13) blink=2+Math.random()*3;
    for(const [auf,zu] of augen){ auf.visible=blink>=0; zu.visible=blink<0; }
  }
  animiere(0,0);
  return {objekt:halter, animiere, hand:armL.children[0].children[1]};
}

// eigene, veränderbare Kopie einer Form (Normalen als Kommazahlen)
function eigen(m){
  const g=m.geometry=m.geometry.clone(), N=g.attributes.normal, f=new Float32Array(N.count*3);
  for(let i=0;i<N.count;i++){ f[i*3]=N.getX(i); f[i*3+1]=N.getY(i); f[i*3+2]=N.getZ(i); }
  g.setAttribute('normal', new THREE.BufferAttribute(f,3));
  return g;
}

/* Knie (aus DreamVale, chKnie): der Unterschenkel samt Schuh knickt nach hinten */
function chKnie(bein){
  const schuh=bein.children[1], K_=-0.55; let alt=0;
  const teile=[bein.children[0],...bein.children.slice(2)].map(m=>{ const g=eigen(m), P=g.attributes.position, N=g.attributes.normal; return {P,N,p0:P.array.slice(),n0:N.array.slice()}; });
  return w=>{
    if(Math.abs(w-alt)<0.004 && !(w===0&&alt!==0)) return; alt=w;
    for(const {P,N,p0,n0} of teile){
      for(let i=0;i<P.count;i++){ const j=i*3, y=p0[j+1]-K_, z=p0[j+2], t=Math.max(0,Math.min(1,(0.16-y)/0.32)), a=w*t*t*(3-2*t), c=Math.cos(a), n=Math.sin(a);
        P.array[j+1]=y*c-z*n+K_; P.array[j+2]=y*n+z*c; N.array[j+1]=n0[j+1]*c-n0[j+2]*n; N.array[j+2]=n0[j+1]*n+n0[j+2]*c; }
      P.needsUpdate=N.needsUpdate=true;
    }
    const c=Math.cos(w), n=Math.sin(w); schuh.position.set(0,-0.6*c-0.02*n+K_,-0.6*n+0.02*c); schuh.rotation.x=w*0.75;
  };
}

/* Ellenbogen (aus DreamVale, chEllbogenGelenk) */
function chEllbogen(arm,s){
  const q=arm.children[0], hand=q.children[1], Y=-0.36, v=new THREE.Vector3(), teile=[], h0=hand.position.clone(), hq=hand.quaternion.clone(); let av=0, as=0;
  const wie=y=>{ const t=Math.max(0,Math.min(1,(Y+0.11-y)/0.23)); return t*t*(3-2*t); };
  const biege=(a,o,y0,vor,seit)=>{ const w=-vor, b=s*seit, y=a[o+1]-y0, z=a[o+2], y1=y*Math.cos(w)-z*Math.sin(w), z1=y*Math.sin(w)+z*Math.cos(w); return v.set(a[o]*Math.cos(b)-y1*Math.sin(b), a[o]*Math.sin(b)+y1*Math.cos(b)+y0, z1); };
  q.traverse(m=>{
    if(!m.isMesh||m===hand) return;
    const M=new THREE.Matrix4(); for(let o=m;o!==q;o=o.parent){ o.updateMatrix(); M.premultiply(o.matrix); }
    const A=m.geometry.attributes.position; let tief=false; for(let i=0;i<A.count&&!tief;i++) tief=v.fromBufferAttribute(A,i).applyMatrix4(M).y<Y+0.11; if(!tief) return;
    const g=eigen(m), P=g.attributes.position, N=g.attributes.normal, n=P.count, p=new Float32Array(n*3), nq=new Float32Array(n*3), w=new Float32Array(n), K=new THREE.Matrix3().getNormalMatrix(M);
    for(let i=0;i<n;i++){ v.fromBufferAttribute(P,i).applyMatrix4(M); w[i]=wie(v.y); v.toArray(p,i*3); v.fromBufferAttribute(N,i).applyMatrix3(K).normalize().toArray(nq,i*3); }
    teile.push({g,P,N,p,nq,w,zur:M.clone().invert(),nzur:K.clone().invert()});
  });
  return (vor,seit)=>{
    if(Math.abs(vor-av)<0.004&&Math.abs(seit-as)<0.004) return; av=vor; as=seit;
    for(const {g,P,N,p,nq,w,zur,nzur} of teile){
      for(let i=0;i<w.length;i++){ const t=w[i]; if(!t) continue;
        biege(p,i*3,Y,vor*t,seit*t).applyMatrix4(zur); P.setXYZ(i,v.x,v.y,v.z);
        biege(nq,i*3,0,vor*t,seit*t).applyMatrix3(nzur).normalize(); N.setXYZ(i,v.x,v.y,v.z); }
      P.needsUpdate=N.needsUpdate=true; g.computeBoundingSphere();
    }
    biege([h0.x,h0.y,h0.z],0,Y,vor,seit); hand.position.copy(v);
    hand.quaternion.setFromEuler(new THREE.Euler(-vor,0,s*seit,'ZYX')).multiply(hq);
  };
}
