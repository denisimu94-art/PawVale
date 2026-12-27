// Kopfform des Welpen nach Nisis Gesichtsblatt. Reine Rechnung (ohne three.js), damit die Maße sich daran anpassen lassen.
// Koordinaten wie beim Körper: y nach oben, z zur Nase, 1500 Blatt-Pixel = 1 Einheit.
const klemm=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const smin=(a,b,k)=>{const h=klemm(0.5+0.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{const px=x-cx,py=y-cy,pz=z-cz,u=px/rx,v=py/ry,w=pz/rz,a=Math.sqrt(u*u+v*v+w*w),U=u/rx,V=v/ry,W=w/rz,b=Math.sqrt(U*U+V*V+W*W);return b>1e-9?a*(a-1)/b:-Math.min(rx,ry,rz)};
export function kegel(x,y,z,a,b,r1,r2){ const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
  const t=klemm((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz)), qx=px-bx*t,qy=py-by*t,qz=pz-bz*t; return Math.sqrt(qx*qx+qy*qy+qz*qz)-(r1+(r2-r1)*t); }

export const P0={
  sk:[0.515,0.165,0.14,0.135,0.135],            // Schädel: y,z, rx,ry,rz
  st:[0.55,0.215,0.095,0.085,0.085],            // Stirn
  ba:[0.06,0.45,0.2,0.08,0.072,0.078],          // Backen: x,y,z, rx,ry,rz
  mu:[0.468,0.265,0.046,0.447,0.362,0.028,1.35],// Nasenrücken: y,z,r hinten, y,z,r vorn, Breite
  pa:[0.035,0.406,0.344,0.05,0.04,0.048],       // Schnauzenpolster
  ki:[0.372,0.3,0.05,0.028,0.05],               // Kinn
  ju:[0.4,0.235,0.085,0.052,0.068],             // Unterkiefer
};

export function grundform(P){
  const {sk,st,ba,mu,pa,ki,ju}=P, kx=mu[6];
  return (x,y,z)=>{ const ax=Math.abs(x);
    let d=ell(x,y,z, 0,sk[0],sk[1], sk[2],sk[3],sk[4]);
    d=smin(d, ell(x,y,z, 0,st[0],st[1], st[2],st[3],st[4]), 0.04);
    d=smin(d, ell(ax,y,z, ba[0],ba[1],ba[2], ba[3],ba[4],ba[5]), 0.05);
    d=smin(d, ell(x,y,z, 0,ju[0],ju[1], ju[2],ju[3],ju[4]), 0.035);
    d=smin(d, kegel(x/kx,y,z,[0,mu[0],mu[1]],[0,mu[3],mu[4]],mu[2],mu[5]), 0.04);
    d=smin(d, ell(ax,y,z, pa[0],pa[1],pa[2], pa[3],pa[4],pa[5]), 0.018);
    d=smin(d, ell(x,y,z, 0,ki[0],ki[1], ki[2],ki[3],ki[4]), 0.014);
    return d; };
}

// an das Blatt angepasst (kopf2/fit.mjs)
export const P={"sk":[0.5133,0.1483,0.1351,0.125,0.1321],"st":[0.5362,0.2052,0.0849,0.0849,0.1001],"ba":[0.0604,0.4221,0.1875,0.0794,0.0843,0.0724],"mu":[0.476,0.2648,0.0398,0.4434,0.3642,0.0257,1.3488],"pa":[0.0245,0.407,0.3389,0.049,0.0545,0.0493],"ki":[0.36,0.3019,0.0745,0.0269,0.0507],"ju":[0.3919,0.2388,0.0904,0.0579,0.0688]};
