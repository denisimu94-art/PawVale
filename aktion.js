// Was der Welpe tut: dir folgen, Sitz und Pfötchen, fressen, trinken, im Körbchen schlafen, Ball holen
import * as THREE from 'three';

const winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const R = 0.22;                                   // Platzbedarf des Welpen
// feste Plätze: Näpfe in der Küche (kueche.js), Körbchen im Wohnzimmer (raum.js)
const PLATZ = {
  fressen: {vor:{x:-2.6, z:0.19}, nah:{x:-2.77, z:0.19}, w:-Math.PI/2},
  trinken: {vor:{x:-2.6, z:-0.43}, nah:{x:-2.77, z:-0.43}, w:-Math.PI/2},
  koerbchen: {vor:{x:-3.7, z:1.6}, nah:{x:-4.78, z:1.58}, w:1.45},
};

export function hundAktion({hund, wau, HUND, ich, zimmer, frei, nah, wohnen}){
  let spur = [], auftrag = null, pfoteBis = 0, uhr = 0;

  /* ---------- Weg um die Möbel herum ---------- */
  const zu = (x,z,r=R) => { const h = zimmer(); if(Math.abs(x)>h.B-r-0.06 || Math.abs(z)>h.T-r-0.06) return true;
    return h.hindernisse.some(o => o.r!==undefined ? Math.hypot(x-o.x,z-o.z)<o.r+r-0.01 : Math.hypot(x-Math.max(o.x0,Math.min(o.x1,x)), z-Math.max(o.z0,Math.min(o.z1,z)))<r-0.01); };
  const sicht = (a,b) => { const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/0.08); for(let i=1;i<=n;i++) if(zu(a.x+(b.x-a.x)*i/n, a.z+(b.z-a.z)*i/n)) return false; return true; };
  function weg(a,b){
    const h=zimmer(), G=0.2, X=Math.ceil(2*h.B/G), Z=Math.ceil(2*h.T/G), mitte=k=>({x:-h.B+(k%X+0.5)*G, z:-h.T+((k/X|0)+0.5)*G});
    const zelle=p=>Math.max(0,Math.min(X-1,(p.x+h.B)/G|0))+X*Math.max(0,Math.min(Z-1,(p.z+h.T)/G|0));
    const s=zelle(a), e=zelle(b), von=new Int32Array(X*Z).fill(-1); von[s]=s; const reihe=[s]; let best=s, bd=1e9;
    for(let i=0;i<reihe.length;i++){ const k=reihe[i], p=mitte(k), d=Math.hypot(p.x-b.x,p.z-b.z); if(d<bd){ bd=d; best=k; } if(k===e) break;
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const x=k%X+dx, z=(k/X|0)+dz, n=x+X*z;
        if(x<0||z<0||x>=X||z>=Z||von[n]>=0) continue; const q=mitte(n); if(zu(q.x,q.z)) continue; von[n]=k; reihe.push(n); } }
    const roh=[]; for(let k=best;k!==s;k=von[k]) roh.unshift(mitte(k));
    if(!zu(b.x,b.z)) roh.push(b);
    const kurz=[]; let jetzt=a;                        // Ecken abkürzen
    for(let i=0;i<roh.length;){ let j=roh.length-1; while(j>i && !sicht(jetzt,roh[j])) j--; kurz.push(roh[j]); jetzt=roh[j]; i=j+1; }
    return kurz;
  }

  /* ---------- Ball ---------- */
  const ball = new THREE.Group(), BR = 0.1;
  { const m=(g,f)=>{ const k=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:f,roughness:0.6})); k.castShadow=true; ball.add(k); return k; };
    m(new THREE.SphereGeometry(BR,20,14),0xf0c46a); m(new THREE.TorusGeometry(BR*0.98,BR*0.08,6,26),0x8fb59c).rotation.set(0.7,0.3,0); }
  ball.position.set(1.5,BR,0.3); wohnen.haus.add(ball);
  const kopf = hund.getObjectByName('kopf');
  const ballHin = () => { if(ball.parent!==wohnen.haus){ wohnen.haus.add(ball); ball.scale.setScalar(1); ball.position.set(HUND.x+Math.sin(HUND.w)*0.5, BR, HUND.z+Math.cos(HUND.w)*0.5); } };
  function wurfZiel(){
    for(const d of [2.6,2,1.5,1,3.2]) for(const a of [0,0.5,-0.5,1.1,-1.1,1.9,-1.9,3.14]){ const x=ich.x+Math.sin(ich.w+a)*d, z=ich.z+Math.cos(ich.w+a)*d; if(!zu(x,z,0.34)) return {x,z}; }
    return {x:HUND.x, z:HUND.z};
  }

  /* ---------- Knöpfe ---------- */
  const leiste = document.getElementById('tun'), knopf = n => leiste.querySelector(`[data-tun="${n}"]`);
  const setz = (n,zeichen,wort) => { const k=knopf(n); if(k.dataset.w!==wort){ k.dataset.w=wort; k.innerHTML=`<b>${zeichen}</b>${wort}`; } };
  function beginne(art){
    ballHin(); HUND.folgt=false; spur=[];
    const raus = auftrag && auftrag.drin ? auftrag : null;           // erst aus dem Körbchen klettern
    auftrag = {art, phase:'weg', t:0};
    if(art==='sitz') auftrag.phase='tut';
    else if(art==='ball'){ const z=wurfZiel(), von={x:ich.x+Math.sin(ich.w)*0.25, y:0.95, z:ich.z+Math.cos(ich.w)*0.25};
      auftrag.wurf={von, z, t:0}; ball.position.set(von.x,von.y,von.z); }
    else auftrag.weg = weg(raus?PLATZ.koerbchen.vor:HUND, PLATZ[art].vor);
    if(raus){ auftrag.raus = true; }
  }
  function ende(){ ballHin(); if(auftrag&&auftrag.drin){ auftrag={art:'raus', phase:'weg', t:0, raus:true, drin:true, weg:[]}; } else auftrag=null; }
  function druck(n){
    if(n!=='pfote' && !zimmer().knoepfe?.includes(n)) return;          // gibt's in diesem Zimmer nicht
    if(n==='pfote'){ if(auftrag?.art==='sitz') pfoteBis=uhr+2.6; return; }
    if(auftrag?.art===n){ ende(); return; }                          // nochmal drücken = aufhören
    beginne(n);
  }
  leiste.addEventListener('click', e => { const k=e.target.closest('button'); if(k) druck(k.dataset.tun); });

  /* ---------- ein Zeitschritt ---------- */
  function laufe(p, soll, dt, fest=true){              // Richtung Punkt p; fest: an Möbeln anstoßen
    const dx=p.x-HUND.x, dz=p.z-HUND.z, d=Math.hypot(dx,dz);
    HUND.v += (soll-HUND.v)*Math.min(1,dt*(soll?6:10));
    if(d<1e-3 || dt<=0) return d;
    HUND.w += winkel(Math.atan2(dx,dz)-HUND.w)*Math.min(1,dt*11);
    const s=Math.min(d, HUND.v*dt); HUND.x+=dx/d*s; HUND.z+=dz/d*s; if(fest) frei(HUND,R);
    HUND.gelaufen = s/dt; return d-s;
  }
  function entlang(liste, soll, dt){                   // eine Punktliste ablaufen; true = angekommen
    while(liste.length && Math.hypot(liste[0].x-HUND.x, liste[0].z-HUND.z)<0.1) liste.shift();
    if(!liste.length){ HUND.v=0; return true; }
    laufe(liste[0], soll, dt); return false;
  }
  const drehe = (w,dt) => HUND.w += winkel(w-HUND.w)*Math.min(1,dt*6);

  function schritt(dt){
    uhr+=dt; HUND.gelaufen=0;
    let d = Math.hypot(ich.x-HUND.x, ich.z-HUND.z), hoehe=0.022, o={froh:0.25, blick:0, hoch:0};
    const zuDir = Math.atan2(ich.x-HUND.x, ich.z-HUND.z), blickZu = () => THREE.MathUtils.clamp(winkel(zuDir-HUND.w),-0.6,0.6);
    const A = auftrag;
    if(A?.wurf){ const w=A.wurf; w.t+=dt/0.7; const t=Math.min(1,w.t);
      ball.position.set(w.von.x+(w.z.x-w.von.x)*t, w.von.y+(BR-w.von.y)*t+Math.sin(Math.PI*t)*0.9, w.von.z+(w.z.z-w.von.z)*t); ball.rotation.x+=dt*9;
      if(t>=1 && !A.raus){ A.wurf=null; A.weg=weg(HUND,w.z); } }
    if(!A){                                            // folgen: deine Spur nachlaufen
      const letzte=spur[spur.length-1];
      if(!letzte || Math.hypot(ich.x-letzte.x, ich.z-letzte.z)>0.2) spur.push({x:ich.x, z:ich.z});
      if(d<0.85){ spur=[]; HUND.folgt=false; } else if(d>1.15) HUND.folgt=true;
      for(let i=spur.length-1;i>0;i--) if(Math.hypot(spur[i].x-HUND.x, spur[i].z-HUND.z)<0.22){ spur.splice(0,i+1); break; }
      while(spur.length && Math.hypot(spur[0].x-HUND.x, spur[0].z-HUND.z)<0.14) spur.shift();
      if(HUND.folgt && !nah()) laufe(spur[0]||ich, d>2?2.8:d>1.4?2.2:1.3, dt);
      else { HUND.v=0;
        if(d<0.45 && d>1e-4 && !nah()){ const m=(0.45-d)*Math.min(1,dt*10); HUND.x+=(HUND.x-ich.x)/d*m; HUND.z+=(HUND.z-ich.z)/d*m; frei(HUND,R); HUND.gelaufen=dt>0?m/dt:0; }
        if(Math.abs(winkel(zuDir-HUND.w))>0.7) drehe(zuDir,dt*0.4);
        if(d<1.4 && !nah()) o={froh:1, blick:blickZu(), hoch:0.22}; else if(nah()) o.froh=0.7; }
    } else if(A.raus){                                 // aus dem Körbchen
      if(uhr && A.t<0.6){ A.t+=dt; hoehe=0.14; }
      else { const rest=laufe(PLATZ.koerbchen.vor, 0.9, dt, false); hoehe=0.022+0.12*Math.min(1,Math.max(0,(PLATZ.koerbchen.vor.x-HUND.x)/0.9)); 
        if(rest<0.06){ A.raus=false; A.drin=false; A.t=0; if(A.art==='raus') auftrag=null; } }
    } else if(A.art==='sitz'){
      HUND.v=0; A.t+=dt; drehe(zuDir,dt*0.7);
      o={sitz:1, pfote:uhr<pfoteBis?1:0, froh:uhr<pfoteBis?1:0.6, blick:blickZu(), hoch:0.15};
      if(d>3.2) auftrag=null;                          // läufst du weg, steht er auf und kommt mit
    } else if(A.art==='ball'){
      if(A.wurf){ HUND.v=0; drehe(Math.atan2(A.wurf.z.x-HUND.x, A.wurf.z.z-HUND.z),dt); o={froh:1, hoch:0.3}; }
      else if(A.phase==='weg'){ o={froh:1};
        if(Math.hypot(ball.position.x-HUND.x, ball.position.z-HUND.z)<0.5 || entlang(A.weg,2.6,dt)){ A.phase='nimmt'; A.t=0; } }
      else if(A.phase==='nimmt'){ HUND.v=0; A.t+=dt; drehe(Math.atan2(ball.position.x-HUND.x, ball.position.z-HUND.z),dt*2); o={fress:1, froh:1};
        if(A.t>0.45){ kopf.add(ball); ball.scale.setScalar(1/1.2); ball.position.set(0,-0.045,0.29); ball.rotation.set(0,0,0); A.phase='bringt'; A.weg=weg(HUND,ich); A.t=0; } }
      else { A.t+=dt; if(A.t>0.6){ A.t=0; A.weg=weg(HUND,ich); } o={froh:1, hoch:0.1};
        if(d<0.75 || entlang(A.weg,2.2,dt)){ auftrag=null; ballHin(); spur=[]; HUND.v=0; } }
    } else if(A.art==='zurueck'){                      // vom Napf ein Stück zurücktreten
      if(laufe(A.weg[0],0.9,dt,false)<0.06){ auftrag=null; HUND.v=0; spur=[]; }
    } else {                                           // Napf oder Körbchen
      const P=PLATZ[A.art];
      if(A.phase==='weg'){ if(entlang(A.weg,1.8,dt)){ A.phase='ran'; A.t=0; } }
      else if(A.phase==='ran'){ const rest=laufe(P.nah, 0.9, dt, false);
        if(A.art==='koerbchen'){ A.drin=true; hoehe=0.022+0.12*Math.min(1,Math.max(0,(P.vor.x-HUND.x)/0.9)); }
        if(rest<0.03){ A.phase='tut'; A.t=0; HUND.v=0; } }
      else { A.t+=dt; drehe(P.w,dt);
        if(A.art==='koerbchen'){ hoehe=0.14; o={platz:1, schlaf:A.t>2.2, froh:A.t>2.2?0:0.5}; }
        else { o={fress:1, trink:A.art==='trinken', froh:1}; if(A.t>4.5){ auftrag={art:'zurueck', phase:'weg', t:0, weg:[P.vor]}; } } }
    }
    hund.position.set(HUND.x,hoehe,HUND.z); hund.rotation.y=HUND.w;
    wau(dt, HUND.gelaufen, o);
    // Knöpfe beschriften
    const art=auftrag?.art;
    setz('sitz','🐾', art==='sitz'?'Auf':'Sitz');
    setz('koerbchen','🛏️', art==='koerbchen'?'Wecken':'Körbchen');
    knopf('pfote').hidden = art!=='sitz';
  }

  function neuerRaum(h){ if(ball.parent===kopf){ wohnen.haus.add(ball); ball.scale.setScalar(1); ball.position.set(1.5,BR,0.3); }
    auftrag=null; spur=[]; HUND.v=0;
    leiste.style.display = h.knoepfe ? '' : 'none';                    // jedes Zimmer hat seine Knöpfe
    for(const k of leiste.querySelectorAll('button')) k.hidden = !h.knoepfe?.includes(k.dataset.tun); }
  return {schritt, neuerRaum, druck, ball, get auftrag(){ return auftrag; }};
}
