// Weiches Raumlicht: rechnet beim Laden aus, wo Ecken, Ritzen und der Platz unter Möbeln dunkler sind und wo Fensterlicht hinfällt.
// Ergebnis steckt in den Eckfarben, kostet beim Spielen also nichts. Neue Möbel bekommen ihr Licht automatisch.
// Nach dem Umstellen einfach noch einmal laufen lassen: gerechnet wird aus den ursprünglichen Farben (userData.roh), das alte Licht bleibt sichtbar, bis alles fertig ist.
import * as THREE from 'three';
const Z=0.075, s_=new THREE.Vector3();
const RICHT=(()=>{ const r=[], n=22; for(let i=0;i<n;i++){ const y=1-(i+0.5)/n, a=i*2.399963, w=Math.sqrt(1-y*y); r.push([Math.cos(a)*w,y,Math.sin(a)*w]); } return r; })();   // Halbkugel um +y

/* ohne: dieses Stück zählt nicht mit (wird gerade verschoben). Was weit weg vom Umgestellten liegt, wird aus z.gemerkt übernommen, darum geht es nach dem ersten Mal schnell */
export function* backe(z, ohne=null){ const {haus,B,T,HOCH=3.1,fensterLicht=[]}=z, L=z.gemerkt??={werte:new Map(), boxen:new Map(), offen:[]};
  haus.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(haus.matrixWorld).invert(), netze=[], neu=[]; (function sammle(o){ if(o===ohne) return; if(o.isMesh&&o.userData.backen) netze.push(o); o.children.forEach(sammle); })(haus);
  const X=Math.ceil((2*B+0.4)/Z), Y=Math.ceil((HOCH+0.1)/Z), Zz=Math.ceil((2*T+0.4)/Z), gitter=new Uint8Array(X*Y*Zz), ox=-B-0.2, oz=-T-0.2;
  const mark=(x,y,z)=>{ const i=(x-ox)/Z|0, j=y/Z|0, k=(z-oz)/Z|0; if(i>=0&&j>=0&&k>=0&&i<X&&j<Y&&k<Zz) gitter[i+X*(j+Y*k)]=1; };
  const M=new THREE.Matrix4(), a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(); let zaehl=0;
  for(const m of netze){ if(m.userData.flach) continue; M.multiplyMatrices(inv,m.matrixWorld); const P=m.geometry.attributes.position;
    for(let i=0;i<P.count;i+=3){ a.fromBufferAttribute(P,i).applyMatrix4(M); b.fromBufferAttribute(P,i+1).applyMatrix4(M); c.fromBufferAttribute(P,i+2).applyMatrix4(M);
      const n=Math.min(40,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/Z)); for(let u=0;u<=n;u++) for(let v=0;v<=n-u;v++){ const p=u/n||0,q=v/n||0,r=1-p-q; mark(a.x*r+b.x*p+c.x*q,a.y*r+b.y*p+c.y*q,a.z*r+b.z*p+c.z*q); } if((++zaehl&2047)===0) yield; } }
  const voll=(x,y,z)=>{ const i=(x-ox)/Z|0, j=y/Z|0, k=(z-oz)/Z|0; return i>=0&&j>=0&&k>=0&&i<X&&j<Y&&k<Zz&&gitter[i+X*(j+Y*k)]; };
  // Was steht anders als beim letzten Mal? Nur dort und auf dem Weg zu den Fenstern neu rechnen. offen sammelt weiter, falls zwischendurch abgebrochen wurde
  { const neu=new Map(); (function sammle(o){ if(o===ohne) return; if(o.userData.stueck&&o.children.length){ const x=new THREE.Box3(), h=new THREE.Box3(); for(const m of o.children) if(m.isMesh&&m.userData.backen&&!m.userData.flach){ m.geometry.boundingBox??m.geometry.computeBoundingBox(); x.union(h.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv,m.matrixWorld))); } if(!x.isEmpty()) neu.set(o.uuid,x); } o.children.forEach(sammle); })(haus);
    for(const [k,x] of L.boxen) if(!neu.get(k)?.equals(x)) L.offen.push(x); for(const [k,x] of neu) if(!L.boxen.get(k)?.equals(x)) L.offen.push(x); L.boxen=neu;
    if(L.werte.size>260000) L.werte.clear(); if(L.offen.length&&L.werte.size){ const p=new THREE.Vector3(), d=new THREE.Vector3(), r=new THREE.Ray(), weit=L.offen.map(x=>x.clone().expandByScalar(1.35)), schmal=L.offen.map(x=>x.clone().expandByScalar(0.30)); let i=0;
      for(const k of L.werte.keys()){ const q=Math.floor(k/128), y=(q%256-20)/50, w=Math.floor(q/256); p.set((Math.floor(w/1300)-650)/50,y,(w%1300-650)/50); let weg=weit.some(x=>x.containsPoint(p)); if(!weg) for(const f of fensterLicht){ d.set(f[0]-p.x,f[1]-p.y,f[2]-p.z); const l=d.length(); r.set(p,d.divideScalar(l||1)); if(schmal.some(x=>{ const h=r.intersectBox(x,s_); return h&&h.distanceTo(p)<l; })){ weg=true; break; } } if(weg) L.werte.delete(k); if((++i&2047)===0) yield; } } }
  const nah=2.0; const N=new THREE.Vector3(), NM=new THREE.Matrix3(), t=new THREE.Vector3(), s=new THREE.Vector3(), hoch=new THREE.Vector3();
  function hell(px,py,pz,nx,ny,nz,flach){
    // Achsen quer zur Fläche
    if(Math.abs(ny)<0.9) hoch.set(0,1,0); else hoch.set(1,0,0); N.set(nx,ny,nz); t.crossVectors(hoch,N).normalize(); s.crossVectors(N,t); const x0=px+nx*Z*1.35, y0=py+ny*Z*1.35, z0=pz+nz*Z*1.35; let o=0, ges=0;
    for(const [rx,ry,rz] of RICHT){ const dx=t.x*rx+N.x*ry+s.x*rz, dy=t.y*rx+N.y*ry+s.y*rz, dz=t.z*rx+N.z*ry+s.z*rz; ges+=ry; let h=0;
      for(let l=Z*0.4;l<nah;l+=l<0.5?Z:Z*1.8){ const x=x0+dx*l,y=y0+dy*l,z=z0+dz*l; if(y<0){ h=(1-l/nah)*0.62; break; } if(y>HOCH+0.4) break; if(x<-B||x>B||z<-T||z>T){ h=(1-l/nah)*0.50; break; } if(voll(x,y,z)){ h=1-l/nah*0.85; break; } }
      o+=h*ry; }
    let w=0; for(const f of fensterLicht){ const [fx,fy,fz,ex,ey,ez,br,ho]=f; let da=0; for(let i=0;i<4;i++){ const u=(i&1?0.28:-0.28)*br, v=(i&2?0.28:-0.28)*ho, X1=fx+(ez?u:0), Y1=fy+v, Z1=fz+(ex?u:0); let dx=X1-x0,dy=Y1-y0,dz=Z1-z0; const l=Math.hypot(dx,dy,dz); dx/=l;dy/=l;dz/=l; const c1=dx*nx+dy*ny+dz*nz, c2=-(dx*ex+dy*ey+dz*ez); if(c1<=0||c2<=0) continue; let frei=1; for(let q=Z;q<l-Z*2.5;q+=Z*1.6) if(voll(x0+dx*q,y0+dy*q,z0+dz*q)){ frei=0; break; } da+=frei*c1*c2/(l*l+0.35); } w+=da/4*br*ho; }
    return [1-o/ges, w]; }
  const merk=L.werte; let anz=0; netze.sort((a,b)=>(b.userData.flach?1:0)-(a.userData.flach?1:0));      // zuerst Boden und Teppiche, die sieht man sofort
  for(const m of netze){ M.multiplyMatrices(inv,m.matrixWorld); NM.getNormalMatrix(M); const g=m.geometry, P=g.attributes.position, No=g.attributes.normal, C=g.attributes.color, st=m.userData.staerke??1, roh=m.userData.roh??=Uint16Array.from(C.array,v=>Math.min(65535,v*65535+0.5)), f=new Float32Array(roh.length); let anders=0;
    for(let i=0;i<P.count;i++){ a.fromBufferAttribute(P,i).applyMatrix4(M); b.fromBufferAttribute(No,i).applyMatrix3(NM).normalize(); const k=(((Math.round(a.x*50)+650)*1300+Math.round(a.z*50)+650)*256+Math.round(a.y*50)+20)*128+(Math.round(b.x*2)+2)*25+(Math.round(b.y*2)+2)*5+(Math.round(b.z*2)+2);
      let e=merk.get(k); if(e===undefined){ const h=hell(a.x,a.y,a.z,b.x,b.y,b.z); e=Math.round(Math.max(0,Math.min(1,h[0]))*4095)*4096+Math.round(Math.min(1,h[1])*4095); merk.set(k,e); if((++anz&255)===0) yield; }
      const ao=1-(1-Math.pow(Math.floor(e/4096)/4095,0.85))*st, w=Math.min(1.1,e%4096/4095*1.5); // dunkle Stellen werden warm, nicht grau
      const j=i*3; f[j]=roh[j]/65535*((0.40+0.66*ao)+w*0.34); f[j+1]=roh[j+1]/65535*((0.31+0.74*ao)+w*0.30); f[j+2]=roh[j+2]/65535*((0.27+0.77*ao)+w*0.23); anders=Math.max(anders,Math.abs(f[j]-C.array[j])); }
    if(anders>0.002){ if(m.userData.flach){ C.array.set(f); C.needsUpdate=true; } else neu.push([C,f]); } yield; }
  L.offen=[];
  let viel=0; for(const [C,f] of neu){ C.array.set(f); C.needsUpdate=true; if((viel+=f.length)>400000){ viel=0; yield; } }
}
