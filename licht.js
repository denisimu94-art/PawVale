// Weiches Raumlicht: rechnet beim Laden aus, wo Ecken, Ritzen und der Platz unter Möbeln dunkler sind und wo Fensterlicht hinfällt.
// Ergebnis steckt in den Eckfarben, kostet beim Spielen also nichts. Neue Möbel bekommen ihr Licht automatisch.
import * as THREE from 'three';
const Z=0.075;
const RICHT=(()=>{ const r=[], n=22; for(let i=0;i<n;i++){ const y=1-(i+0.5)/n, a=i*2.399963, w=Math.sqrt(1-y*y); r.push([Math.cos(a)*w,y,Math.sin(a)*w]); } return r; })();   // Halbkugel um +y

export function* backe({haus,B,T,HOCH=3.1,fensterLicht=[]}){
  haus.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(haus.matrixWorld).invert(), netze=[]; haus.traverse(m=>{ if(m.isMesh&&m.userData.backen&&!m.userData.gebacken) netze.push(m); });
  const X=Math.ceil((2*B+0.4)/Z), Y=Math.ceil((HOCH+0.1)/Z), Zz=Math.ceil((2*T+0.4)/Z), gitter=new Uint8Array(X*Y*Zz), ox=-B-0.2, oz=-T-0.2;
  const mark=(x,y,z)=>{ const i=(x-ox)/Z|0, j=y/Z|0, k=(z-oz)/Z|0; if(i>=0&&j>=0&&k>=0&&i<X&&j<Y&&k<Zz) gitter[i+X*(j+Y*k)]=1; };
  const M=new THREE.Matrix4(), a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(); let zaehl=0;
  for(const m of netze){ if(m.userData.flach) continue; M.multiplyMatrices(inv,m.matrixWorld); const P=m.geometry.attributes.position;
    for(let i=0;i<P.count;i+=3){ a.fromBufferAttribute(P,i).applyMatrix4(M); b.fromBufferAttribute(P,i+1).applyMatrix4(M); c.fromBufferAttribute(P,i+2).applyMatrix4(M);
      const n=Math.min(40,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/Z)); for(let u=0;u<=n;u++) for(let v=0;v<=n-u;v++){ const p=u/n||0,q=v/n||0,r=1-p-q; mark(a.x*r+b.x*p+c.x*q,a.y*r+b.y*p+c.y*q,a.z*r+b.z*p+c.z*q); } if((++zaehl&2047)===0) yield; } }
  const voll=(x,y,z)=>{ const i=(x-ox)/Z|0, j=y/Z|0, k=(z-oz)/Z|0; return i>=0&&j>=0&&k>=0&&i<X&&j<Y&&k<Zz&&gitter[i+X*(j+Y*k)]; };
  const nah=2.0; const N=new THREE.Vector3(), NM=new THREE.Matrix3(), t=new THREE.Vector3(), s=new THREE.Vector3(), hoch=new THREE.Vector3();
  function hell(px,py,pz,nx,ny,nz,flach){
    // Achsen quer zur Fläche
    if(Math.abs(ny)<0.9) hoch.set(0,1,0); else hoch.set(1,0,0); N.set(nx,ny,nz); t.crossVectors(hoch,N).normalize(); s.crossVectors(N,t); const x0=px+nx*Z*1.35, y0=py+ny*Z*1.35, z0=pz+nz*Z*1.35; let o=0, ges=0;
    for(const [rx,ry,rz] of RICHT){ const dx=t.x*rx+N.x*ry+s.x*rz, dy=t.y*rx+N.y*ry+s.y*rz, dz=t.z*rx+N.z*ry+s.z*rz; ges+=ry; let h=0;
      for(let l=Z*0.4;l<nah;l+=l<0.5?Z:Z*1.8){ const x=x0+dx*l,y=y0+dy*l,z=z0+dz*l; if(y<0){ h=(1-l/nah)*0.62; break; } if(y>HOCH+0.4) break; if(x<-B||x>B||z<-T||z>T){ h=(1-l/nah)*0.50; break; } if(voll(x,y,z)){ h=1-l/nah*0.85; break; } }
      o+=h*ry; }
    let w=0; for(const f of fensterLicht){ const [fx,fy,fz,ex,ey,ez,br,ho]=f; let da=0; for(let i=0;i<4;i++){ const u=(i&1?0.28:-0.28)*br, v=(i&2?0.28:-0.28)*ho, X1=fx+(ez?u:0), Y1=fy+v, Z1=fz+(ex?u:0); let dx=X1-x0,dy=Y1-y0,dz=Z1-z0; const l=Math.hypot(dx,dy,dz); dx/=l;dy/=l;dz/=l; const c1=dx*nx+dy*ny+dz*nz, c2=-(dx*ex+dy*ey+dz*ez); if(c1<=0||c2<=0) continue; let frei=1; for(let q=Z;q<l-Z*2.5;q+=Z*1.6) if(voll(x0+dx*q,y0+dy*q,z0+dz*q)){ frei=0; break; } da+=frei*c1*c2/(l*l+0.35); } w+=da/4*br*ho; }
    return [1-o/ges, w]; }
  const merk=new Map(); let anz=0;
  for(const m of netze){ M.multiplyMatrices(inv,m.matrixWorld); NM.getNormalMatrix(M); const g=m.geometry, P=g.attributes.position, No=g.attributes.normal, C=g.attributes.color, st=m.userData.staerke??1;
    for(let i=0;i<P.count;i++){ a.fromBufferAttribute(P,i).applyMatrix4(M); b.fromBufferAttribute(No,i).applyMatrix3(NM).normalize(); const k=(((Math.round(a.x*50)+650)*1300+Math.round(a.z*50)+650)*256+Math.round(a.y*50)+20)*128+(Math.round(b.x*2)+2)*25+(Math.round(b.y*2)+2)*5+(Math.round(b.z*2)+2);
      let e=merk.get(k); if(!e){ e=hell(a.x,a.y,a.z,b.x,b.y,b.z); merk.set(k,e); if((++anz&255)===0) yield; }
      const ao=1-(1-Math.pow(Math.max(0,e[0]),0.85))*st, w=Math.min(1.1,e[1]*1.5); // dunkle Stellen werden warm, nicht grau
      C.setXYZ(i, C.getX(i)*((0.40+0.66*ao)+w*0.34), C.getY(i)*((0.31+0.74*ao)+w*0.30), C.getZ(i)*((0.27+0.77*ao)+w*0.23)); }
    C.needsUpdate=true; m.userData.gebacken=true; yield; }
}
