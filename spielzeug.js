// Spielzeug und die Kiste: herausholen, werfen, liegen lassen, wieder wegräumen. Was es gibt: SPIELZEUG (waren.js), wie es aussieht: FORM (spielbau.js)
import * as THREE from 'three';
import {teil,fertig,rbox,stelle} from './bau.js';
import {HOLZ,HOLZ_H,HOLZ_T,GOLD} from './werk.js';
import {foto} from './foto.js';
import {FORM,kongFutter,ohneLicht} from './spielbau.js';
import {SPIELZEUG} from './waren.js';
import {seifenblasen,glitzer} from './zauber.js';

/* weitWurf(): so weit wirft sie höchstens, zu Hause 5,5 Meter, auf der Spielwiese weiter */
/* stueck: die Kiste aus moebel.js · kistenOrt: in welchem Zimmer sie steht, null = im Lager · besitzt(id): gehört ihr das schon? · mehr(): den Katalog öffnen · D enthält nur, was ihr gehört */
export function kistendeckel(t){ for(let i=0;i<4;i++) t(rbox(1.12,0.035,0.146,0.010), i%2?HOLZ_H:HOLZ_T, {p:[0,0.018,0.073+i*0.146]}); for(const a of [-1,1]) t(rbox(0.06,0.018,0.54,0.006), HOLZ, {p:[a*0.38,-0.006,0.29]}); t(rbox(0.12,0.018,0.05,0.008), GOLD, {p:[0,0.012,0.592], m:'glanz'}); }
export function spielzeugKiste({raeume, stueck, kistenOrt, ich, ichOrt, zu, meldung, rd, haelt, werHat=()=>'dein Welpe', besitzt=()=>true, mehr, weitWurf}){
  const alle=Object.keys(SPIELZEUG).filter(id=>FORM[id]), D={};
  function neu(id){ const o=FORM[id].bau(); o.name='spielzeug_'+id; o.userData.spielzeug=id; return D[id]={id, name:SPIELZEUG[id].name, text:SPIELZEUG[id].text, weit:FORM[id].r, ...FORM[id], i:Object.keys(D).length, obj:o, wo:'kiste', ort:'wohnen', x:0,y:0,z:0, vx:0,vy:0,vz:0, liegt:true, voll:null}; }
  for(const id of ['ball','tau','knochen',...alle.filter(id=>!['ball','tau','knochen'].includes(id)&&besitzt(id))]) neu(id);

  /* ---------- Deckel ---------- */
  const kiste=stueck.g, haus=()=>raeume()[kistenOrt()].haus, deckel=new THREE.Group(), innen=new THREE.Group(); let auf=0, sollAuf=0, zuT=0;
  kistendeckel((g,f,o)=>teil(deckel,g,f,o)); fertig();
  deckel.position.set(0,0.475,-0.285); kiste.add(deckel,innen); deckel.userData.bleibt=innen.userData.bleibt=true; ohneLicht(deckel);
  const griff=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.75,0.75),new THREE.MeshBasicMaterial({visible:false})); griff.position.set(0,0.36,0.04); griff.userData.kiste=griff.userData.bleibt=true; kiste.add(griff);
  const PLATZ={ball:[-0.28,0.30,0.05,1], tau:[0.05,0.30,-0.02,1], knochen:[0.33,0.29,0.06,1.1]};
  /* Neues liegt um die drei vom Anfang herum und dann in einer zweiten Schicht darüber, Flaches steht hinten an der Wand */
  alle.filter(id=>!PLATZ[id]).forEach((id,i)=>{ const f=FORM[id], flach=f.weit>2.5*f.r; PLATZ[id]=flach?[-0.40+(i*0.37)%0.80,0.36,-0.17+(i%3)*0.045,0]:[-0.40+(i*0.29)%0.80,0.32+(i%2)*0.075,[-0.09,0.13,0.02][i%3],0]; });
  function hinein(s){ s.wo='kiste'; const p=PLATZ[s.id]; innen.add(s.obj); s.obj.scale.setScalar(1); s.obj.position.set(p[0],p[1],p[2]); if(s.weit>2.5*s.r&&s.id!=='tau') s.obj.rotation.set(1.25,s.i*0.8,0); else s.obj.rotation.set(0.3,s.i*1.1+0.4,0.2); }
  for(const k in D) hinein(D[k]);
  /* zurück in die Kiste, egal wo es gerade ist (nach der Spielwiese) */
  const heim=id=>{ const s=D[id]; if(hand===s) hand=null; Object.assign(s,{liegt:true,vx:0,vy:0,vz:0,ort:'wohnen',wer:null,bahn:null}); s.obj.traverse(q=>{ q.renderOrder=0; }); hinein(s); };
  const dazu=id=>{ if(FORM[id]&&!D[id]) hinein(neu(id)); };      // frisch gekauft: liegt gleich in der Kiste
  // weiches Kissen in der Kiste, damit das Spielzeug nicht im Dunkeln liegt
  { const t=stelle(innen,0,0,0); t(rbox(0.98,0.10,0.46,0.045,3), 0xf4e3cc, {p:[0,0.185,0], m:'stoff'}); fertig(); ohneLicht(innen); }

  /* ---------- fliegen und rollen ---------- */
  const ALT=new Set(['ball','tau','knochen']);      // die drei vom Anfang bewegen sich genau wie immer
  const inRaum=(s,ort,x,y,z)=>{ s.wo='raum'; s.obj.traverse(q=>{ q.renderOrder=0; }); s.ort=ort; raeume()[ort].haus.add(s.obj); s.obj.scale.setScalar(1); Object.assign(s,{x,y,z}); s.obj.position.set(x,y,z); };
  /* Scheiben segeln: weniger Schwerkraft, dafür länger unterwegs */
  function wirf(s,x0,y0,z0,x1,z1,ort,T=0.72){ inRaum(s,ort,x0,y0,z0); s.g=9; s.bahn=null; const W=Math.hypot(x1-x0,z1-z0); if(s.art==='scheibe'&&W>1){ s.g=s.flug?.g??3.2; T*=s.flug?.T??1.35; if(s.flug?.bogen&&W>1.6){ bogen(s,x1,z1,W); return; } } s.vx=(x1-x0)/T; s.vz=(z1-z0)/T; s.vy=(s.r-y0)/T+0.5*s.g*T; s.liegt=false; s.dreh=6; s.sanft=s.genau=false; }
  /* Bumerang: hinaus zum Ziel, in einer Schleife zurück und sanft vor ihr herunter. Danach fällt er wie alles andere */
  function bogen(s,x1,z1,W){ const x0=s.x, z0=s.z, fx=(x1-x0)/W, fz=(z1-z0)/W; s.bahn={t:0,T:1.0+0.20*W,x0,y0:s.y,z0,W,fx,fz,breit:Math.min(1.7,W*0.30),heim:Math.min(1.25,W*0.35)}; s.liegt=false; s.sanft=s.genau=false; s.vx=s.vy=s.vz=0; }
  function schleife(s,dt){ const b=s.bahn, R=raeume()[s.ort]; b.t=Math.min(1,b.t+dt/b.T); const u=b.t, e=u<0.5?0:b.heim, v=e+(b.W-e)*Math.sin(Math.PI*u), q=Math.sin(2*Math.PI*u)*b.breit, ab=klemm01((u-0.72)/0.28), nx=b.x0+b.fx*v+b.fz*q, nz=b.z0+b.fz*v-b.fx*q; const x=Math.max(-R.B+0.25,Math.min(R.B-0.25,nx)), z=Math.max(-R.T+0.25,Math.min(R.T-0.25,nz)); s.vx=(x-s.x)/dt; s.vz=(z-s.z)/dt; s.x=x; s.z=z; s.y=b.y0+0.45*Math.sin(Math.PI*Math.min(1,u*1.1))-(b.y0-0.42)*ab*ab*(3-2*ab);
    s.wy=(s.wy??0)-dt*17*(1-0.5*ab); s.obj.position.set(s.x,s.y,s.z); s.obj.rotation.set(0.10,s.wy,-0.38*Math.sin(Math.PI*u)); if(b.t>=1){ s.bahn=null; s.g=2.6; s.vx*=0.12; s.vz*=0.12; s.vy=-0.1; s.sanft=true; } }
  function stups(s,w,v){ s.vx=Math.sin(w)*v; s.vz=Math.cos(w)*v; s.vy=v*0.35; s.liegt=false; }
  function physik(s,dt){ if(s.liegt) return; if(s.bahn) return schleife(s,Math.max(1e-4,dt)); if(s.id==='prisma'&&s.y>0.12&&Math.hypot(s.vx,s.vz)>0.5&&(s.funkelt=(s.funkelt||0)+dt*46)>=1){ funkeln.neu(raeume()[s.ort].haus,s.x,s.y,s.z,s.funkelt|0); s.funkelt%=1; } const R=raeume()[s.ort]; s.vy-=(s.g??9)*dt; let nx=s.x+s.vx*dt, nz=s.z+s.vz*dt; s.y+=s.vy*dt;
    if(s.y<0.45){ if(zu(s.ort,nx,s.z,s.weit+0.02)){ s.vx*=-0.45; nx=s.x; } if(zu(s.ort,nx,nz,s.weit+0.02)){ s.vz*=-0.45; nz=s.z; } } else { nx=Math.max(-R.B+0.2,Math.min(R.B-0.2,nx)); nz=Math.max(-R.T+0.2,Math.min(R.T-0.2,nz)); }
    s.x=nx; s.z=nz; const boden=s.r+0.024; if(s.y<boden){ s.y=boden; if(s.sanft) s.vx=s.vz=0; if(s.genau){ s.vx*=0.045; s.vz*=0.045; s.genau=false; } if(s.vy<-0.7) s.vy*=-(s.huepf??(s.rollt?0.52:0.18)); else s.vy=0; const b=Math.exp(-dt*(s.rollt===1?1.5:s.rollt?4:s.art==='scheibe'?5:9)); s.vx*=b; s.vz*=b; }
    if(s.y<0.6&&zu(s.ort,s.x,s.z,s.weit)){ const p={x:s.x,z:s.z}; R.frei(p,s.weit+0.03); s.x+=(p.x-s.x)*Math.min(1,dt*10); s.z+=(p.z-s.z)*Math.min(1,dt*10); }
    const v=Math.hypot(s.vx,s.vz); if(v<0.05&&s.y<=boden+0.002&&Math.abs(s.vy)<0.05&&!zu(s.ort,s.x,s.z,s.weit-0.01)){ s.liegt=true; s.vx=s.vz=s.vy=0; }
    s.obj.position.set(s.x,s.y,s.z); if(s.rollt===1&&v>0.01){ const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(s.vz/v,0,-s.vx/v),v*dt/s.r); s.obj.quaternion.premultiply(q); } else if(!s.liegt){ const h=s.y-boden, w=s.obj.rotation; if(!ALT.has(s.id)){ s.wy=(s.wy??w.y)+dt*(h>0.03?(s.art==='scheibe'?15:3):v*2); const k=Math.min(1,Math.max(0,h)/0.35); w.set(s.art==='scheibe'?(s.flug?.ruhig?0.05:0.16)*k:Math.sin(s.wy*2.1)*0.9*k,s.wy,s.art==='scheibe'?0:Math.cos(s.wy*1.7)*0.6*k); }      // Neues taumelt nur in der Luft und kommt richtig herum auf
      else if(h>0.03) w.set(w.x+dt*5,w.y+dt*3,0); else w.set(0,w.y+v*dt*2,0); } }

  /* ---------- in deiner Hand ---------- */
  let hand=null;
  function nimm(s){ if(hand&&hand!==s) leg(); s.bahn=null; hand=s; s.wo='hand'; self.beimNimm?.(s); }
  function leg(ziel){ if(!hand) return; const s=hand, p=ziel?{x:ziel.x,z:ziel.z}:{x:ich.x+Math.sin(ich.w)*0.5,z:ich.z+Math.cos(ich.w)*0.5}, o=s.obj.position; raeume()[ichOrt()].frei(p,s.weit+0.05); hand=null; wirf(s,o.x,o.y,o.z,p.x,p.z,ichOrt(),0.4); s.sanft=true; }      // sanft: bleibt liegen, wo er aufkommt
  /* Seifenblasen-Stab: statt zu werfen, pustet sie Blasen in die Richtung. beimPusten sagt den Hunden Bescheid */
  const blasen=seifenblasen(), funkeln=glitzer(), klemm01=v=>Math.max(0,Math.min(1,v)), RING=new THREE.Vector3(); let pustet=0;
  function puste(w){ if(pustet>0) return; pustet=2.2; const s=hand, ort=ichOrt(); s.obj.updateWorldMatrix(true,false); RING.set(0.064,0,0).applyMatrix4(s.obj.matrixWorld); blasen.puste(raeume()[ort].haus,{x:RING.x,y:RING.y,z:RING.z},w,7+(Math.random()*3|0),(x,z)=>zu(ort,x,z,0.05)); self.beimPusten?.(ort); }
  function wurf(richtung=ich.w, weite=2.7){ if(!hand) return null; if(hand.art==='blasen'){ puste(richtung); return null; } weite*=hand.reicht??1; const s=hand, ort=ichOrt(), o=s.obj.position; let ziel=null;
    for(const a of [0,0.25,-0.25,0.55,-0.55,1.1,-1.1,3.14]){ for(let d=weite; d>=0.55&&!ziel; d*=0.85){ const x=ich.x+Math.sin(richtung+a)*d, z=ich.z+Math.cos(richtung+a)*d; if(!zu(ort,x,z,0.2)) ziel={x,z,d}; } if(ziel) break; }
    ziel??={x:ich.x,z:ich.z,d:0.55}; hand=null; wirf(s,o.x,o.y,o.z,ziel.x,ziel.z,ort,0.4+0.09*ziel.d); return s; }
  /* genau dahin (angetippt, Nisi, 31.12.): in hohem Bogen, und wo es aufkommt, rollt es kaum noch weiter. Zu weit weg: so weit, wie sie kommt */
  const WEIT=()=>weitWurf?.()??5.5; function wurfNach(p){ if(!hand) return null; const s=hand, ort=ichOrt(), o=s.obj.position, dx=p.x-ich.x, dz=p.z-ich.z, k=Math.min(1,WEIT()*(s.reicht??1)/Math.hypot(dx,dz)), q={x:ich.x+dx*k,z:ich.z+dz*k}; if(s.art==='blasen'){ puste(Math.atan2(dx,dz)); return null; } raeume()[ort].frei(q,s.weit+0.05); hand=null; wirf(s,o.x,o.y,o.z,q.x,q.z,ort,0.5+0.10*Math.hypot(q.x-ich.x,q.z-ich.z)); s.genau=!s.bahn; return {s,ziel:q}; }
  function raeumWeg(){ if(!hand||kistenOrt()!==ichOrt()) return false; const s=hand; hand=null; oeffne(true); s.wo='flug'; haus().attach(s.obj); s.flug={t:0,von:s.obj.position.clone()}; meldung(s.name+' ist aufgeräumt 🧺'); return true; }

  /* ---------- Menü ---------- */
  const menue=document.getElementById('kiste'), liste=menue.querySelector('.liste'); const bilder={};
  /* Bild für Kiste und Katalog, einmal gemacht */
  function bildVon(id){ if(!bilder[id]){ const o=FORM[id].bau(); o.getObjectByName('schein')?.removeFromParent(); bilder[id]=foto(rd,o,0.75,FORM[id].ansicht??[0.25,0.55,0.18]); o.traverse(m=>m.geometry?.dispose()); } return bilder[id]; }
  const ORTNAME={wohnen:'im Wohnzimmer',kueche:'in der Küche',bad:'im Bad',schlaf:'im Schlafzimmer'};
  function male(){ const da=alle.filter(id=>D[id]); liste.classList.toggle('viele',da.length>5); liste.innerHTML=da.map(id=>{ const s=D[id], q=s.wo==='kiste', wo=q?(s.voll?'Ist gefüllt':s.text):s.wo==='hand'?'Hast du in der Hand':s.wo==='maul'?'Hat gerade '+werHat(s):'Liegt '+ORTNAME[s.ort]; return `<button type="button" data-nimm="${id}" ${q||s.wo==='hand'?'':'disabled'}><img src="${bildVon(id)}" alt=""><b>${s.name}</b><small>${wo}</small></button>`; }).join('')+(alle.some(id=>!D[id]&&!SPIELZEUG[id].fund)?'<button type="button" class="bald" data-mehr><i>+</i><small>Mehr gibt es im Katalog</small></button>':''); }
  let seit=0;                                          // derselbe Fingertipp, der die Kiste öffnet, soll sie nicht gleich wieder schließen
  function oeffne(kurz){ sollAuf=1; zuT=kurz?1.1:1e9; if(!kurz){ male(); menue.hidden=false; seit=performance.now(); } }
  function schliesse(){ menue.hidden=true; sollAuf=0; }
  liste.addEventListener('click',e=>{ if(performance.now()-seit<350&&e.isTrusted) return; if(e.target.closest('[data-mehr]')){ schliesse(); return mehr?.(); } const b=e.target.closest('[data-nimm]'); if(!b||b.disabled) return; const s=D[b.dataset.nimm]; if(s.wo==='kiste') nimm(s); menue.hidden=true; zuT=0.7; });
  menue.addEventListener('click',e=>{ if(performance.now()-seit<350) return; if(e.target===menue||e.target.closest('[data-zu]')) schliesse(); });
  function tippKiste(){ if(hand) raeumWeg(); else if(menue.hidden) oeffne(false); else schliesse(); }
  function tippSpielzeug(id){ const s=D[id]; if(s.wo!=='raum') return; if(Math.hypot(s.x-ich.x,s.z-ich.z)>2.6) return meldung('Geh etwas näher ran 🐾'); nimm(s); }

  function schritt(dt){ pustet-=dt; blasen.schritt(dt); funkeln.schritt(dt);
    if(zuT<1e8){ zuT-=dt; if(zuT<=0&&menue.hidden) sollAuf=0; } auf+=(sollAuf-auf)*Math.min(1,dt*7); deckel.rotation.x=-1.72*auf; innen.visible=auf>0.01; { const F=kiste.userData.fuellung; deckel.visible=!F; if(F) F.visible=!innen.visible; }
    for(const k in D){ const s=D[k]; if(s.wo==='raum') physik(s,dt);
      else if(s.wo==='hand'){ const h=raeume()[ichOrt()].haus; if(s.obj.parent!==h) h.add(s.obj); s.ort=ichOrt(); const m=haelt?.(); if(m){ m.getWorldPosition(s.obj.position); } else s.obj.position.set(ich.x,0.7,ich.z); s.obj.position.x+=Math.sin(ich.w)*(s.r*0.7+0.02); s.obj.position.z+=Math.cos(ich.w)*(s.r*0.7+0.02); s.obj.position.y-=s.r*0.5; s.x=s.obj.position.x; s.z=s.obj.position.z; s.obj.rotation.set(0,ich.w+0.4,0); if(s.hand){ const [r,h]=s.hand; s.obj.position.x+=Math.sin(ich.w)*(r-s.r*0.7); s.obj.position.z+=Math.cos(ich.w)*(r-s.r*0.7); s.obj.position.y+=h; if(s.handDreh) s.obj.rotation.set(s.handDreh[0],ich.w+s.handDreh[1],s.handDreh[2],'YXZ'); } s.wy=ich.w; }
      else if(s.wo==='flug'){ s.flug.t+=dt/0.6; const t=Math.min(1,s.flug.t), a=s.flug.von, K=kiste.position; s.obj.position.set(a.x+(K.x-a.x)*t,a.y+(0.35-a.y)*t+Math.sin(Math.PI*t)*0.55,a.z+(K.z-a.z)*t); if(t>=1) hinein(s); } } }
  /* Leckerli im Kong: man sieht es vorn herausschauen */
  function fuelle(s,id,farbe){ s.voll=id; const alt=s.obj.getObjectByName('futter'); alt?.removeFromParent(); if(id){ const o=kongFutter(farbe); o.name='futter'; s.obj.add(o); s.obj.traverse(q=>{ q.renderOrder=s.wo==='maul'?2:0; }); } }
  const self={D, blasen, funkeln, dazu, heim, bildVon, fuelle, schritt, tippKiste, tippSpielzeug, wirf, stups, inRaum, nimm, wurf, wurfNach, leg, raeumWeg, oeffne, schliesse, get hand(){ return hand; }, griff, kiste, beimPusten:null, beimWurf:null, beimLeg:null, beimNimm:null};
  return self;
}
