// Bausteine: weiche Formen mit Farbe, gesammelt und pro Material zu einem Netz verschmolzen
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const MAT = {
  matt:  new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.86, metalness:0}),
  wand:  new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.95, metalness:0, emissive:0x594a35}),
  glanz: new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.34, metalness:0.05}),
  doppelt: new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.86, metalness:0, side:THREE.DoubleSide}),
};
const topf = new Map();   // Gruppe -> Material -> Formen
const F = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();

export function teil(gruppe, geo, farbe, {p=[0,0,0], r=[0,0,0], s=[1,1,1], m='matt'}={}){
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute('uv');
  M.compose(V.fromArray(p), Q.setFromEuler(E.set(r[0],r[1],r[2])), S.fromArray(s));
  g.applyMatrix4(M);
  F.set(farbe);
  const n = g.attributes.position.count, C = new Float32Array(n*3);
  for(let i=0;i<n;i++){ C[i*3]=F.r; C[i*3+1]=F.g; C[i*3+2]=F.b; }
  g.setAttribute('color', new THREE.BufferAttribute(C,3));
  if(!topf.has(gruppe)) topf.set(gruppe,{});
  const t = topf.get(gruppe); (t[m]||(t[m]=[])).push(g);
}
export function fertig(){
  for(const [gruppe, t] of topf) for(const m in t){
    const mesh = new THREE.Mesh(mergeGeometries(t[m]), MAT[m]);
    mesh.castShadow = true; mesh.receiveShadow = true; gruppe.add(mesh);
  }
  topf.clear();
}

const kanten = {};
export const rbox = (w,h,d,r=0.04,seg=3) => { const k=[w,h,d,r,seg].join(); return kanten[k]||(kanten[k]=new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-0.001,h/2-0.001,d/2-0.001))); };
export const zyl = (ro,ru,h,n=20,offen=false) => new THREE.CylinderGeometry(ro,ru,h,n,1,offen);
export const kugel = (r,w=16,h=12) => new THREE.SphereGeometry(r,w,h);
export const ring = (R,r,n=32,k=8,bogen=Math.PI*2) => new THREE.TorusGeometry(R,r,k,n,bogen);
export const dreh = (punkte,n=28) => new THREE.LatheGeometry(punkte.map(a=>new THREE.Vector2(a[0],a[1])),n);
export const schlauch = (punkte,r,n=40,k=7,zu=false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map(a=>new THREE.Vector3(...a)),zu),n,r,k,zu);

// kleine Helfer: an einem Ort gedreht aufstellen (x,z = Standpunkt, w = Drehung um die Hochachse)
export function stelle(gruppe, x, y, z, w=0){
  const c=Math.cos(w), s=Math.sin(w);
  return (geo, farbe, o={}) => {
    const p=o.p||[0,0,0], r=o.r||[0,0,0];
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0,w,0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0],r[1],r[2])));
    const e = new THREE.Euler().setFromQuaternion(q);
    teil(gruppe, geo, farbe, {p:[x+p[0]*c+p[2]*s, y+p[1], z-p[0]*s+p[2]*c], r:[e.x,e.y,e.z], s:o.s, m:o.m});
  };
}

// Leinwand-Bilder
export function bild(w,h,mal,{wdh}={}){
  const c=document.createElement('canvas'); c.width=w; c.height=h; mal(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  if(wdh){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(wdh[0],wdh[1]); }
  return t;
}
let zuf=7; export const wuerfel = () => (zuf=(zuf*16807)%2147483647)/2147483647;
