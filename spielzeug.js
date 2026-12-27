// Spielzeug und die Kiste: herausholen, werfen, liegen lassen, wieder wegräumen
import * as THREE from 'three';
import {teil,fertig,rbox,zyl,kugel,ring,schlauch,stelle,MAT} from './bau.js';
import {HOLZ,HOLZ_H,HOLZ_D,HOLZ_T,CREME,PFIRSICH,GOLD} from './werk.js';
import {KISTE} from './raum.js';

/* ---------- Formen ---------- */
function gruppe(mal){ const g=new THREE.Group(); mal(g,(geo,f,o)=>teil(g,geo,f,o)); fertig(); g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=false; } }); return g; }
const BAU={
  ball:()=>gruppe((g,t)=>{ t(kugel(0.075,28,20),0xd8e24a,{m:'stoff'}); const P=[]; for(let i=0;i<=60;i++){ const a=i/60*Math.PI*2; P.push([Math.cos(a)*0.0745*Math.cos(0.45*Math.sin(2*a)),0.0745*Math.sin(0.62*Math.sin(2*a)),Math.sin(a)*0.0745*Math.cos(0.45*Math.sin(2*a))]); } const n=P.map(p=>{ const l=Math.hypot(...p)/0.0748; return p.map(v=>v/l); }); t(schlauch(n,0.0042,90,5,true),0xfdfbef); }),
  tau:()=>gruppe((g,t)=>{ const f=[0xe58f5c,0xf6ecd4,0x86b0a2]; for(let k=0;k<3;k++){ const p=[]; for(let i=0;i<=16;i++){ const u=i/16, a=u*14+k*2.094; p.push([-0.17+u*0.34,Math.sin(a)*0.017,Math.cos(a)*0.017]); } t(schlauch(p,0.0165,52,7),f[k],{m:'stoff'}); }
    for(const s of [-1,1]){ t(kugel(0.046,16,12),0xe58f5c,{p:[s*0.185,0,0],m:'stoff'}); t(ring(0.036,0.012,18,6),0x86b0a2,{p:[s*0.185,0,0],r:[0,Math.PI/2,0.4],m:'stoff'}); for(let i=0;i<9;i++){ const a=i*2.4; t(zyl(0.004,0.010,0.085,5),f[i%3],{p:[s*0.245,Math.sin(a)*0.014,Math.cos(a)*0.014],r:[Math.sin(a)*0.25,Math.cos(a)*-0.25*s,s*Math.PI/2],m:'stoff'}); } } }),
  knochen:()=>gruppe((g,t)=>{ const f=0xf0dfc0; t(zyl(0.024,0.024,0.17,14),f,{r:[0,0,Math.PI/2]}); for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.036,14,10),f,{p:[a*0.095,0,b*0.024]}); for(let i=0;i<5;i++) t(ring(0.0243,0.0012,16,4),0xd9bf95,{p:[-0.05+i*0.025,0,0],r:[0,Math.PI/2,0]}); }),
};
export const SPIELZEUG=[
  {id:'ball', name:'Tennisball', text:'Zum Werfen und Jagen', r:0.075, rollt:1, maul:[0,-0.010,0.012]},
  {id:'tau', name:'Knotentau', text:'Zum Schütteln und Zerren', r:0.045, rollt:0, maul:[0,-0.004,0.0]},
  {id:'knochen', name:'Kauknochen', text:'Zum gemütlichen Nagen', r:0.034, rollt:0, maul:[0,-0.004,0.0]},
];

export function spielzeugKiste({raeume, ich, ichOrt, zu, meldung, rd, haelt}){
  const D=Object.fromEntries(SPIELZEUG.map((s,i)=>[s.id,{...s, i, obj:BAU[s.id](), wo:'kiste', ort:'wohnen', x:0,y:0,z:0, vx:0,vy:0,vz:0, w:i, liegt:true}]));
  for(const k in D){ D[k].obj.name='spielzeug_'+k; D[k].obj.userData.spielzeug=k; }

  /* ---------- Deckel ---------- */
  const haus=()=>raeume().wohnen.haus, deckel=new THREE.Group(), innen=new THREE.Group(); let auf=0, sollAuf=0, zuT=0;
  { const t=(g,f,o)=>teil(deckel,g,f,o); for(let i=0;i<4;i++) t(rbox(1.12,0.035,0.146,0.010), i%2?HOLZ_H:HOLZ_T, {p:[0,0.018,0.073+i*0.146]}); for(const a of [-1,1]) t(rbox(0.06,0.018,0.54,0.006), HOLZ, {p:[a*0.38,-0.006,0.29]}); t(rbox(0.12,0.018,0.05,0.008), GOLD, {p:[0,0.012,0.592], m:'glanz'}); fertig(); }
  const kiste=new THREE.Group(); kiste.position.set(KISTE.x,0,KISTE.z); kiste.rotation.y=-Math.PI/2; deckel.position.set(0,0.475,-0.285); kiste.add(deckel,innen); kiste.userData.kiste=true;
  const griff=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.75,0.75),new THREE.MeshBasicMaterial({visible:false})); griff.position.set(0,0.36,0.04); griff.userData.kiste=true; kiste.add(griff);
  haus().add(kiste);
  const PLATZ={ball:[-0.28,0.30,0.05,1], tau:[0.05,0.30,-0.02,1], knochen:[0.33,0.29,0.06,1.1]};
  function hinein(s){ s.wo='kiste'; const p=PLATZ[s.id]; innen.add(s.obj); s.obj.scale.setScalar(1); s.obj.position.set(p[0],p[1],p[2]); s.obj.rotation.set(0.3,s.i*1.1+0.4,0.2); }
  for(const k in D) hinein(D[k]);
  // weiches Kissen in der Kiste, damit das Spielzeug nicht im Dunkeln liegt
  { const t=stelle(innen,0,0,0); t(rbox(0.98,0.10,0.46,0.045,3), 0xf4e3cc, {p:[0,0.185,0], m:'stoff'}); fertig(); }

  /* ---------- fliegen und rollen ---------- */
  const inRaum=(s,ort,x,y,z)=>{ s.wo='raum'; s.obj.traverse(q=>{ q.renderOrder=0; }); s.ort=ort; raeume()[ort].haus.add(s.obj); s.obj.scale.setScalar(1); Object.assign(s,{x,y,z}); s.obj.position.set(x,y,z); };
  function wirf(s,x0,y0,z0,x1,z1,ort,T=0.72){ inRaum(s,ort,x0,y0,z0); s.vx=(x1-x0)/T; s.vz=(z1-z0)/T; s.vy=(s.r-y0)/T+0.5*9*T; s.liegt=false; s.dreh=6; }
  function stups(s,w,v){ s.vx=Math.sin(w)*v; s.vz=Math.cos(w)*v; s.vy=v*0.35; s.liegt=false; }
  function physik(s,dt){ if(s.liegt) return; const R=raeume()[s.ort]; s.vy-=9*dt; let nx=s.x+s.vx*dt, nz=s.z+s.vz*dt; s.y+=s.vy*dt;
    if(s.y<0.45){ if(zu(s.ort,nx,s.z,s.r+0.02)){ s.vx*=-0.45; nx=s.x; } if(zu(s.ort,nx,nz,s.r+0.02)){ s.vz*=-0.45; nz=s.z; } } else { nx=Math.max(-R.B+0.2,Math.min(R.B-0.2,nx)); nz=Math.max(-R.T+0.2,Math.min(R.T-0.2,nz)); }
    s.x=nx; s.z=nz; const boden=s.r+0.024; if(s.y<boden){ s.y=boden; if(s.vy<-0.7) s.vy*=s.rollt?-0.52:-0.18; else s.vy=0; const b=Math.exp(-dt*(s.rollt?1.5:9)); s.vx*=b; s.vz*=b; }
    if(zu(s.ort,s.x,s.z,s.r)){ const p={x:s.x,z:s.z}; R.frei(p,s.r+0.03); s.x+=(p.x-s.x)*Math.min(1,dt*10); s.z+=(p.z-s.z)*Math.min(1,dt*10); }
    const v=Math.hypot(s.vx,s.vz); if(v<0.05&&s.y<=boden+0.002&&Math.abs(s.vy)<0.05&&!zu(s.ort,s.x,s.z,s.r-0.01)){ s.liegt=true; s.vx=s.vz=s.vy=0; }
    s.obj.position.set(s.x,s.y,s.z); if(s.rollt&&v>0.01){ const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(s.vz/v,0,-s.vx/v),v*dt/s.r); s.obj.quaternion.premultiply(q); } else if(!s.liegt){ if(s.y>boden+0.03) s.obj.rotation.set(s.obj.rotation.x+dt*5,s.obj.rotation.y+dt*3,0); else s.obj.rotation.set(0,s.obj.rotation.y+v*dt*2,0); } }

  /* ---------- in deiner Hand ---------- */
  let hand=null; const chip=document.getElementById('hand'), anzeige=()=>{ chip.hidden=!hand; if(hand) chip.querySelector('span').textContent=hand.name; };
  function nimm(s){ if(hand&&hand!==s) leg(); hand=s; s.wo='hand'; anzeige(); }
  function leg(){ if(!hand) return; const s=hand, p={x:ich.x+Math.sin(ich.w)*0.5,z:ich.z+Math.cos(ich.w)*0.5}; raeume()[ichOrt()].frei(p,s.r+0.05); hand=null; wirf(s,ich.x+Math.sin(ich.w)*0.3,0.7,ich.z+Math.cos(ich.w)*0.3,p.x,p.z,ichOrt(),0.4); anzeige(); }
  function wurf(){ if(!hand) return null; const s=hand, ort=ichOrt(); let ziel=null; for(const d of [2.7,2.1,1.6,1.1,3.3]){ for(const a of [0,0.5,-0.5,1.1,-1.1,1.9,-1.9,3.14]){ const x=ich.x+Math.sin(ich.w+a)*d, z=ich.z+Math.cos(ich.w+a)*d; if(!zu(ort,x,z,0.34)){ ziel={x,z}; break; } } if(ziel) break; } ziel??={x:ich.x,z:ich.z}; hand=null; wirf(s,ich.x+Math.sin(ich.w)*0.25,1.0,ich.z+Math.cos(ich.w)*0.25,ziel.x,ziel.z,ort); anzeige(); return s; }
  function raeumWeg(){ if(!hand) return false; const s=hand; hand=null; anzeige(); oeffne(true); s.wo='flug'; haus().attach(s.obj); s.flug={t:0,von:s.obj.position.clone()}; meldung(s.name+' ist aufgeräumt 🧺'); return true; }

  /* ---------- Menü ---------- */
  const menue=document.getElementById('kiste'), liste=menue.querySelector('.liste'); let bilder=null;
  function fotos(){ if(bilder) return; bilder={}; const G=176, rt=new THREE.WebGLRenderTarget(G,G,{samples:4,colorSpace:THREE.SRGBColorSpace}), sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(26,1,0.01,5); sc.add(new THREE.HemisphereLight(0xffffff,0xf0d8bc,2.6)); const l=new THREE.DirectionalLight(0xffe9c8,1.6); l.position.set(-1,2,1.5); sc.add(l); const alt=rd.getClearAlpha(), sch=rd.shadowMap.enabled; rd.setClearColor(0xffffff,0); rd.shadowMap.autoUpdate=false;
    for(const s of SPIELZEUG){ const o=BAU[s.id](); o.rotation.set(0.25,0.55,0.18); sc.add(o); const b=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).length(); cam.position.set(0,b*0.75,b*2.0); cam.lookAt(0,0,0); rd.setRenderTarget(rt); rd.clear(); rd.render(sc,cam); const px=new Uint8Array(G*G*4); rd.readRenderTargetPixels(rt,0,0,G,G,px); sc.remove(o); const c=document.createElement('canvas'); c.width=c.height=G; const x=c.getContext('2d'), I=x.createImageData(G,G); for(let j=0;j<G;j++) for(let i=0;i<G;i++){ const a=(G-1-j)*G+i, q=j*G+i, al=px[a*4+3]; for(let k=0;k<3;k++){ const v=al?px[a*4+k]/al:0; I.data[q*4+k]=255*(v<=0.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-0.055); } I.data[q*4+3]=al; } x.putImageData(I,0,0); bilder[s.id]=c.toDataURL(); }
    rd.setRenderTarget(null); rd.setClearColor(0xffffff,alt); rd.shadowMap.autoUpdate=true; rt.dispose(); }
  const ORTNAME={wohnen:'im Wohnzimmer',kueche:'in der Küche',bad:'im Bad',schlaf:'im Schlafzimmer'};
  function male(){ fotos(); liste.innerHTML=SPIELZEUG.map(q=>{ const s=D[q.id], da=s.wo==='kiste', wo=da?q.text:s.wo==='hand'?'Hast du in der Hand':s.wo==='maul'?'Hat gerade dein Welpe':'Liegt '+ORTNAME[s.ort]; return `<button type="button" data-nimm="${q.id}" ${da||s.wo==='hand'?'':'disabled'}><img src="${bilder[q.id]}" alt=""><b>${q.name}</b><small>${wo}</small></button>`; }).join('')+'<div class="bald"><i>?</i><small>Mehr gibt es später im Laden</small></div>'; }
  let seit=0;                                          // derselbe Fingertipp, der die Kiste öffnet, soll sie nicht gleich wieder schließen
  function oeffne(kurz){ sollAuf=1; zuT=kurz?1.1:1e9; if(!kurz){ male(); menue.hidden=false; seit=performance.now(); } }
  function schliesse(){ menue.hidden=true; sollAuf=0; }
  liste.addEventListener('click',e=>{ if(performance.now()-seit<350&&e.isTrusted) return; const b=e.target.closest('[data-nimm]'); if(!b||b.disabled) return; const s=D[b.dataset.nimm]; if(s.wo==='kiste') nimm(s); menue.hidden=true; zuT=0.7; });
  menue.addEventListener('click',e=>{ if(performance.now()-seit<350) return; if(e.target===menue||e.target.closest('[data-zu]')) schliesse(); });
  function tippKiste(){ if(hand) raeumWeg(); else if(menue.hidden) oeffne(false); else schliesse(); }
  function tippSpielzeug(id){ const s=D[id]; if(s.wo!=='raum') return; if(Math.hypot(s.x-ich.x,s.z-ich.z)>2.6) return meldung('Geh etwas näher ran 🐾'); nimm(s); }

  function schritt(dt){
    if(zuT<1e8){ zuT-=dt; if(zuT<=0&&menue.hidden) sollAuf=0; } auf+=(sollAuf-auf)*Math.min(1,dt*7); deckel.rotation.x=-1.72*auf; innen.visible=auf>0.01;
    for(const k in D){ const s=D[k]; if(s.wo==='raum') physik(s,dt);
      else if(s.wo==='hand'){ const h=raeume()[ichOrt()].haus; if(s.obj.parent!==h) h.add(s.obj); s.ort=ichOrt(); const m=haelt?.(); if(m){ const g=m.geometry; if(!g.boundingBox) g.computeBoundingBox(); m.updateWorldMatrix(true,false); g.boundingBox.getCenter(s.obj.position).applyMatrix4(m.matrixWorld); } else s.obj.position.set(ich.x,0.7,ich.z); s.obj.position.x+=Math.sin(ich.w)*(s.r*0.7+0.02); s.obj.position.z+=Math.cos(ich.w)*(s.r*0.7+0.02); s.obj.position.y-=s.r*0.5; s.x=s.obj.position.x; s.z=s.obj.position.z; s.obj.rotation.set(0,ich.w+0.4,0); }
      else if(s.wo==='flug'){ s.flug.t+=dt/0.6; const t=Math.min(1,s.flug.t), a=s.flug.von; s.obj.position.set(a.x+(KISTE.x-a.x)*t,a.y+(0.35-a.y)*t+Math.sin(Math.PI*t)*0.55,a.z+(KISTE.z-a.z)*t); if(t>=1) hinein(s); } } }
  chip.addEventListener('click',e=>{ const b=e.target.closest('[data-hand]'); if(!b) return; if(b.dataset.hand==='wirf'){ const s=wurf(); if(s) self.beimWurf?.(s); } else { leg(); self.beimLeg?.(); } });
  const self={D, schritt, tippKiste, tippSpielzeug, wirf, stups, inRaum, nimm, wurf, leg, raeumWeg, oeffne, schliesse, get hand(){ return hand; }, griff, kiste, beimWurf:null, beimLeg:null};
  return self;
}
