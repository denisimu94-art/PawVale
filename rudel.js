// Mehrere Hunde in einer Wohnung (Nisi, 30.12.): wie weit sie auseinander sind, wie sie einander ausweichen und wem ein Platz gerade gehört. Nur Rechnen, keine Bilder.
// aktion.js fragt hier nach. Gibt es nur einen Hund, ist `allein` wahr, und alles läuft genau wie vorher.
//
// Was ein Hund für sich beansprucht, steht an seinem HUND, damit die anderen es sehen:
//   platz, will  das Möbel, auf dem er liegt oder das er sich ausgesucht hat · stelle {ort,id}  dasselbe für Napf, Fenster und Schlafplätze in anderen Zimmern
//   spot  auf welcher Seite er bei ihr kuschelt · spielt  welches Spielzeug er gerade hat · tuer  durch welche Tür er gerade geht und wo er herauskommt (durch: er ist schon darin) · wartet  an welchem Napf er ansteht (stoert: da soll er weg)
export const NAHE=0.36, HALB=0.22;      // so nah dürfen sich zwei kommen, gemessen von Rückgrat zu Rückgrat (ausgemessen: stehend 0,15 breit, liegend 0,24) · halbe Länge vom Rückgrat
const klemm=(v,a,b)=>Math.max(a,Math.min(b,v)), winkel=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* kürzester Weg vom Rückgrat eines Hundes zu einem Punkt */
export function zumPunkt(h,x,z){ const s=Math.sin(h.w), c=Math.cos(h.w), t=klemm((x-h.x)*s+(z-h.z)*c,-HALB,HALB); return {x:x-h.x-s*t, z:z-h.z-c*t}; }
/* Abstand zweier Hunde, von Rückgrat zu Rückgrat. nx, nz: Richtung vom zweiten zum ersten */
export function zwischen(a,b){ let best=null, bd=1e9; const nimm=(x,z)=>{ const d=Math.hypot(x,z); if(d<bd){ bd=d; best=[x,z]; } };
  for(const e of [-HALB,HALB]){ const p=zumPunkt(b,a.x+Math.sin(a.w)*e,a.z+Math.cos(a.w)*e), q=zumPunkt(a,b.x+Math.sin(b.w)*e,b.z+Math.cos(b.w)*e); nimm(p.x,p.z); nimm(-q.x,-q.z); }
  const as=Math.sin(a.w), ac=Math.cos(a.w), bs=Math.sin(b.w), bc=Math.cos(b.w), n=as*bc-ac*bs, dx=b.x-a.x, dz=b.z-a.z;      // liegen sie über Kreuz, ist der Abstand null
  if(Math.abs(n)>1e-6){ const u=(dx*bc-dz*bs)/n, v=(dx*ac-dz*as)/n; if(Math.abs(u)<HALB&&Math.abs(v)<HALB) bd=0; }
  let [nx,nz]=bd>1e-4?best:[a.x-b.x,a.z-b.z]; let l=Math.hypot(nx,nz); if(l<1e-4){ nx=bc; nz=-bs; l=1; } return {d:bd, nx:nx/l, nz:nz/l}; }

/* HUND: wo er selbst ist · andere: die Einträge der anderen im Rudel (spiel.js) · zu: aus spiel.js */
export function miteinander({HUND, andere, zu}){
  const allein=!andere.length, da=h=>h.hunde&&h.HUND.ort===HUND.ort, unten=h=>!h.platz&&h.y<0.05;
  const hier=()=>andere.filter(da), nachbarn=()=>{ const l=[]; for(const {HUND:h,hunde} of andere) if(hunde){ if(h.ort===HUND.ort){ if(unten(h)) l.push(h); } else if(h.durch&&h.tuer?.ort===HUND.ort) l.push(h.tuer); } return l; };      // nachbarn: wer hier am Boden ist (auf Möbeln stört keiner) und wer gleich durch die Tür hereinkommt

  /* ---------- Plätze: hat ein anderer ihn schon? ---------- */
  const wie=P=>P.nah?P.art:P.id;      // die beiden Näpfe sind ein Möbel, aber zwei Plätze
  const vergeben=(P,ort=HUND.ort)=>!allein&&andere.some(({HUND:h})=>(h.stelle?.ort===ort&&h.stelle.id===wie(P))||(!!P.id&&h.ort===ort&&(h.platz?.id===P.id||h.will===P.id)));
  const nimm=(P,ort=HUND.ort)=>{ if(!allein) HUND.stelle={ort,id:wie(P)}; };
  const gibHer=()=>{ HUND.stelle=HUND.spot=HUND.spielt=HUND.tuer=HUND.wartet=HUND.stoert=null; HUND.durch=false; };
  /* ist hier Platz für ihn, ohne einem anderen auf die Pfoten zu treten? */
  const eng=(x,z,weit=0.62)=>!allein&&nachbarn().some(h=>{ const p=zumPunkt(h,x,z); return Math.hypot(p.x,p.z)<weit; });

  /* ---------- Laufen ---------- */
  let seite=0, seiteT=0;
  /* Will er nach w0 und ein anderer ist im Weg, sucht er die Richtung, in der er am wenigsten abbiegen muss. null: gerade geht es nirgends lang, lieber kurz warten */
  function ausweichen(w0,d,v,dt){ const l=nachbarn().filter(h=>Math.hypot(h.x-HUND.x,h.z-HUND.z)<1.7); seiteT-=dt; if(!l.length) return w0; const weit=Math.min(d,Math.max(0.5,v*0.35)), t=weit/Math.max(0.6,v); let best=null, bk=1e9;
    for(const a of [0,0.35,-0.35,0.7,-0.7,1.1,-1.1,1.5,-1.5,2.0,-2.0]){ const w=w0+a, s=Math.sin(w), c=Math.cos(w); let k=Math.abs(a)*0.8+(seiteT>0&&a*seite<0?0.6:0);
      for(const f of [0.5,1]){ const x=HUND.x+s*weit*f, z=HUND.z+c*weit*f; if(zu(HUND.ort,x,z,0.10)) k+=3; for(const h of l){ const g=(h.geh||0)*t*f*0.8, e=zwischen({x,z,w},{x:h.x+Math.sin(h.w)*g,z:h.z+Math.cos(h.w)*g,w:h.w}).d; if(e<NAHE+0.06) k+=1.2+(NAHE+0.06-e)*9; } }
      if(k<bk){ bk=k; best=a; } }
    if(bk>4.2) return null; if(best&&Math.sign(best)!==seite){ seite=Math.sign(best); seiteT=0.9; } else if(best) seiteT=0.9; return w0+best; }
  /* Ein Schritt ist getan (vorher stand er bei ax, az): In einen anderen hinein geht es nicht, er rutscht höchstens an ihm entlang */
  function haltAbstand(ax,az){ const l=nachbarn(); if(!l.length) return; const vor={x:ax,z:az,w:HUND.w}, dicht=h=>{ const n=zwischen(HUND,h); return n.d<NAHE&&n.d<zwischen(vor,h).d-1e-5?n:null; }; let stoss=false;
    for(const h of l){ const n=dicht(h); if(!n) continue; stoss=true; const m=(HUND.x-ax)*n.nx+(HUND.z-az)*n.nz; if(m<0){ HUND.x-=n.nx*m; HUND.z-=n.nz*m; } } if(stoss&&(l.some(dicht)||zu(HUND.ort,HUND.x,HUND.z,0))){ HUND.x=ax; HUND.z=az; } }
  /* Stehen zwei doch einmal zu dicht (nach einer Tür, nach dem Umstellen, beim Hinlegen), gehen sie sanft auseinander. Wer liegt, bleibt liegen */
  function trennen(dt, liegt){ if(liegt||HUND.platz||HUND.y>0.05||HUND.durch) return 0; let x=0, z=0; for(const h of nachbarn()){ if(h.durch) continue; const n=zwischen(HUND,h); if(n.d<NAHE-0.03){ x+=n.nx*(NAHE-n.d); z+=n.nz*(NAHE-n.d); } } const l=Math.hypot(x,z); if(l<1e-4) return 0; const m=Math.min(l*dt*7,dt*0.9), a=HUND.x+x/l*m, b=HUND.z+z/l*m;
    if(!zu(HUND.ort,a,b,0.14)){ HUND.x=a; HUND.z=b; return m; } const s=m*0.8; for(const e of [1,-1]) if(!zu(HUND.ort,HUND.x+z/l*s*e,HUND.z-x/l*s*e,0.14)){ HUND.x+=z/l*s*e; HUND.z-=x/l*s*e; return s; } return 0; }      // hinter ihm ein Möbel: seitlich weg
  return {allein, hier, nachbarn, vergeben, nimm, gibHer, eng, ausweichen, haltAbstand, trennen};
}
