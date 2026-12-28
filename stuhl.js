// Auf einen Stuhl setzen, der am Tisch steht: hinter den Stuhl gehen, an der Lehne zurückziehen, herumgehen, hinsetzen, heranrutschen.
// Aufstehen geht aus jeder Lage und schneller; dabei schiebt sie ihn wieder an seinen Platz. Alles in Stuhl-Koordinaten: vorne (zum Tisch) ist +z.
import * as THREE from 'three';

/* Maße aus dem Eintrag des Stuhls: ziehen {b: halber Abstand der Lehnenholme, y: Griffhöhe, z: wo die Lehne dort ist, vorn: Vorderkante der Sitzfläche}, dazu sitze[0].pose (z, sitz).
   dahinter: da steht sie zum Ziehen · weit: so weit zieht sie ihn zurück · neben: so weit geht sie seitlich daran vorbei */
export const stuhlMasse=t=>({...t.ziehen, sitzZ:t.sitze[0].pose.z, hoch:t.sitze[0].pose.sitz, dahinter:t.ziehen.z-0.265, weit:t.ziehen.vorn+0.16, neben:t.ziehen.b+0.33});
const winkel=a=>Math.atan2(Math.sin(a),Math.cos(a)), glatt=u=>{ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); };

/* q: Eintrag aus z.tipp (q.s das Stück, q.seite die freie Seite) · sofort: sie sitzt schon (Neustart) */
export function stuhlAblauf(q, ich, {einhaendig=()=>false, sofort=false}={}){
  const m=q.masse, DAHINTER=m.dahinter, ZIEH=m.weit, N=m.neben, g=q.s.g, l=q.s.lage, c=Math.cos(l.w), s=Math.sin(l.w), se=q.seite, x0=l.x, z0=l.z, welt=(a,b)=>({x:x0+a*c+b*s, z:z0-a*s+b*c});
  let dt=0, x=(ich.x-x0)*c-(ich.z-z0)*s, z=(ich.x-x0)*s+(ich.z-z0)*c, w=winkel(ich.w-l.w), aus=0, sitz=0, griff=0, hand='LR', tempo=0, rueck=false, hinten=true, auf=false, fertig=false;
  const dreheZu=(t,v=9)=>{ w+=winkel(t-w)*Math.min(1,dt*v); };
  function* warte(t,tu){ for(let u=0;u<t;){ u+=dt; tu(Math.min(1,u/t)); yield; } }
  /* einen Bogen entlanggehen; ende: Blick am Schluss */
  function* bogen(punkte,v,ende){ const k=new THREE.CatmullRomCurve3(punkte.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'), L=k.getLength(); for(let d=0;d<L;){ d=Math.min(L,d+v*dt); const p=k.getPointAt(d/L), t=k.getTangentAt(d/L), b=glatt((d-L+0.34)/0.34); x=p.x; z=p.z; tempo=v; const r=Math.atan2(t.x,t.z); dreheZu(ende===undefined?r:r+winkel(ende-r)*b,12); yield; } tempo=0; }
  function* hin(){
    if(Math.hypot(x,z-DAHINTER)>0.02) yield* bogen([[x,z],[0,DAHINTER]],0.8,0); yield* warte(0.30,u=>{ dreheZu(0,14); griff=glatt(u); });
    let alt=0; yield* warte(0.85,u=>{ aus=-ZIEH*glatt(u); z=DAHINTER+aus; tempo=dt>0?(alt-aus)/dt:0; alt=aus; rueck=true; w*=0.8; }); rueck=false; tempo=0; yield* warte(0.16,u=>{ griff=1-u; }); griff=0;
    hinten=false; const h=DAHINTER-ZIEH; yield* bogen([[0,h],[se*N*0.6,h+0.03],[se*N,DAHINTER-0.06],[se*(N-0.01),-0.16],[se*N*0.54,0.045],[0,0.05]],1.25,0); yield* warte(0.14,()=>dreheZu(0,16));
    yield* warte(0.60,u=>{ dreheZu(0,16); sitz=u; z=0.05+(m.sitzZ-ZIEH-0.05)*glatt(u); x*=0.8; }); sitz=1; w=0; x=0;
    yield* warte(0.25,()=>{}); yield* warte(0.75,u=>{ aus=-ZIEH*(1-(u<0.5?glatt(u*2)*0.55:0.55+glatt(u*2-1)*0.45)); z=m.sitzZ+aus; });      // zweimal kurz heranrutschen
    while(true) yield; }
  function* hoch(){ griff=0; tempo=0; rueck=false;
    if(hinten){ const a0=aus; if(a0<-0.01){ let alt=aus; griff=1; yield* warte(0.30,u=>{ aus=a0*(1-glatt(u)); z=DAHINTER+aus; tempo=dt>0?(aus-alt)/dt:0; alt=aus; }); } griff=0; tempo=0; fertig=true; return; }      // noch beim Ziehen: zurückschieben und fertig
    if(sitz>0){ const a0=aus, s0=sitz, zs=z; yield* warte(0.18+0.24*Math.abs(a0+ZIEH)/ZIEH,u=>{ aus=a0+(-ZIEH-a0)*glatt(u); z=zs+(aus-a0); }); const z1=z; yield* warte(0.36*s0,u=>{ sitz=s0*(1-u); z=z1+(0.05-z1)*glatt(u); }); sitz=0; }
    aus=-ZIEH; if(z>DAHINTER+0.10) yield* bogen([[x,z],[se*N*0.8,Math.min(z,0)-0.02],[se*N,DAHINTER+0.06]],1.7); hand=se>0?'R':'L'; yield* warte(0.10,u=>{ griff=u; dreheZu(0,22); });
    const zs=z; let alt=aus; yield* warte(0.36,u=>{ aus=-ZIEH*(1-glatt(u)); z=zs+(aus+ZIEH); tempo=dt>0?(aus-alt)/dt:0; alt=aus; dreheZu(0,16); }); griff=0; tempo=0; aus=0; fertig=true; }      // im Gehen wieder heranschieben, eine Hand an der Lehne
  let ablauf=hin(); if(sofort){ x=0; z=m.sitzZ; w=0; sitz=1; hinten=false; ablauf=(function*(){ while(true) yield; })(); }
  const V=new THREE.Vector3(), lehne=(a,b,tief)=>{ const p=welt(a,tief+aus); return V.clone().set(p.x,b,p.z); };
  return {q, get sitzt(){ return sitz>=1&&aus>-0.01; },
    schritt(d, bleibt){ dt=d; if(!bleibt&&!auf){ auf=true; ablauf=hoch(); } if(dt>0) ablauf.next(); const p=welt(x,z), k=welt(0,aus); g.position.x=k.x; g.position.z=k.z;
      const greif=griff>0.001?{}:null; if(greif) for(const S of einhaendig()?hand.replace('R',''):hand) { const q=S==='L'?1:-1; greif[S]=hand.length>1 ? {ziel:lehne(q*(m.b+0.052),m.y,m.z-0.05), dir:[0,0.1,1], palm:[-q,0,0], w:griff} : {ziel:lehne(se*m.b*0.7,m.y-0.06,m.z-0.04), dir:[0,1,0.15], palm:[0,0,1], w:griff}; }      // ziehen: links und rechts an den Holmen · schieben: flache Hand von hinten
      return {...p, w:l.w+w, tempo, fertig, o:{haltung:'sitzt', sitz:m.hoch, knie:1, setzen:sitz, rueck, greif}}; }};
}
