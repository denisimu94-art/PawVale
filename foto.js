// Kleines Bild von einem 3D-Ding für die Menüs (Spielzeugkiste, Lager), mit durchsichtigem Hintergrund
import * as THREE from 'three';
const GR=224; let rt=null, sc=null, cam=null;
/* o darf gerade irgendwo stehen, es kommt danach dorthin zurück; dreh: von welcher Seite man es sieht */
export function foto(rd, o, hoch=0.75, dreh=null){ const wo=o.parent, p0=o.position.clone(), r0=o.rotation.clone(), aus=[]; o.position.set(0,0,0); if(dreh) o.rotation.set(...dreh); o.traverse(m=>{ if(m.visible&&(m.userData.fleck||m.material?.visible===false)){ m.visible=false; aus.push(m); } });
  if(!rt){ rt=new THREE.WebGLRenderTarget(GR,GR,{samples:4,colorSpace:THREE.SRGBColorSpace}); sc=new THREE.Scene(); cam=new THREE.PerspectiveCamera(26,1,0.01,60); sc.add(new THREE.HemisphereLight(0xffffff,0xf0d8bc,2.6)); const l=new THREE.DirectionalLight(0xffe9c8,1.6); l.position.set(-1,2,1.5); sc.add(l); }
  const alt=rd.getClearAlpha(), auto=rd.shadowMap.autoUpdate, c=document.createElement('canvas'), x=c.getContext('2d'), I=x.createImageData(GR,GR), px=new Uint8Array(GR*GR*4); c.width=c.height=GR;
  rd.setClearColor(0xffffff,0); rd.shadowMap.autoUpdate=false; sc.add(o); const b=new THREE.Box3(); o.updateMatrixWorld(true); o.traverseVisible(m=>{ if(m.isMesh){ m.geometry.boundingBox??m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); const m=b.getCenter(new THREE.Vector3()), l=b.getSize(new THREE.Vector3()).length();
  cam.position.set(m.x,m.y+l*hoch,m.z+l*2.0); cam.lookAt(m); rd.setRenderTarget(rt); rd.clear(); rd.render(sc,cam); rd.readRenderTargetPixels(rt,0,0,GR,GR,px); sc.remove(o); wo?.add(o); o.position.copy(p0); o.rotation.copy(r0); for(const m of aus) m.visible=true; rd.setRenderTarget(null); rd.setClearColor(0xffffff,alt); rd.shadowMap.autoUpdate=auto;
  for(let j=0;j<GR;j++) for(let i=0;i<GR;i++){ const a=(GR-1-j)*GR+i, q=j*GR+i, al=px[a*4+3]; for(let k=0;k<3;k++){ const v=al?px[a*4+k]/al:0; I.data[q*4+k]=255*(v<=0.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-0.055); } I.data[q*4+3]=al; }
  x.putImageData(I,0,0); if(!dreh) return c.toDataURL();
  let li=GR, ob=GR, re=0, un=0; for(let j=0;j<GR;j++) for(let i=0;i<GR;i++) if(I.data[(j*GR+i)*4+3]>40){ li=Math.min(li,i); re=Math.max(re,i); ob=Math.min(ob,j); un=Math.max(un,j); }      // Möbel sind verschieden lang und hoch: auf das zuschneiden, was zu sehen ist
  const g=Math.max(re-li,un-ob,8)*1.08, k=document.createElement('canvas'); k.width=k.height=GR; k.getContext('2d').drawImage(c,(li+re-g)/2,(ob+un-g)/2,g,g,0,0,GR,GR); return k.toDataURL(); }
