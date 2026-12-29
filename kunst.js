// Wie er die Tricks macht: jeder ist ein kleiner Ablauf (function*) wie in aktion.js. Haltungen und Bewegung selbst stehen in hund.js, was er schon kann, in tricks.js.
// q: {w: dahin zeigt sein Körper, schau: so weit dreht er den Kopf zu dir, k: Können 0..1, halt: so viele Sekunden hält er, seite: 1|-1, dahin ist beim Wälzen Platz}
const PI2 = Math.PI*2, weich = u => u*u*(3-2*u);

/* HUND, warte, dreheZu, steh, raus kommen aus aktion.js · d(): Sekunden seit dem letzten Bild · setz(o): was hund.js zeigen soll · laut(name): Töne (kommen noch) */
export function kunststuecke({HUND, warte, dreheZu, steh, raus, d, setz, laut}){
  const zeig=(t,o)=>warte(t,(u,T)=>setz(typeof o==='function'?o(u,T):o)), wackelt=q=>0.10*(1-q.k);
  const B=(q,hoch=0.18,x=0)=>({blick:[(q.schau||0)+x,hoch]});      // er schaut dich an

  /* einmal (oder mehrmals) um sich selbst, mal: Runden, t: Sekunden · dabei: Haltung und Extras */
  function* kreisel(q,mal,t,dabei){ const w0=q.w, s=q.seite||1; for(let u=0;u<t;){ u=Math.min(t,u+d()); HUND.w=w0+s*PI2*mal*weich(u/t); steh(); const v=Math.sin(Math.PI*u/t); if(!dabei) HUND.geh=0.55+0.55*v; setz(dabei?dabei(u,t):{froh:1, zwang:s, blick:[s*0.7*v,0.1]}); yield; if(u>=t) break; } HUND.w=w0; }
  /* von der einen Seite über den Rücken auf die andere, dabei rutscht er ein Stück zur Seite */
  function* waelzen(q,t){ const s=q.seite||1, c=Math.cos(q.w), n=Math.sin(q.w); for(let u=0;u<t;){ const v=weich(u/t); u=Math.min(t,u+d()); const m=(weich(u/t)-v)*0.42*s; HUND.x+=c*m; HUND.z-=n*m; raus(); steh(); setz({haltung:'seite', seite:s, waelz:Math.min(0.999,weich(u/t)), froh:1, maul:0.4, schnell:1}); yield; } }
  const seite=q=>({haltung:'seite', seite:q.seite||1});

  const K={
    *sitz(q){ yield* zeig(0.55+q.halt,()=>({haltung:'sitzt', schnell:1, froh:0.8, ...B(q)})); },
    *pfote(q){ yield* zeig(0.55,{haltung:'sitzt', schnell:1, froh:0.8, ...B(q)}); yield* zeig(0.35+q.halt,u=>({haltung:'sitzt', froh:1, pfote:1.85+0.08*Math.sin(u*5), ...B(q,0.18), kipp:0.12})); yield* zeig(0.3,{haltung:'sitzt', froh:1, ...B(q)}); },
    *platz(q){ yield* zeig(0.25,{haltung:'bogen', schnell:1, froh:0.6}); yield* zeig(0.55+q.halt,{haltung:'liegt', schnell:1, froh:0.8, ...B(q,0.24)}); },
    *laut(q){ yield* zeig(0.55,{haltung:'sitzt', schnell:1, froh:0.8, ...B(q)}); for(let i=0;i<(q.mal??(q.k>0.5?3:2));i++){ laut('bellt',i); yield* zeig(0.12,{haltung:'sitzt', froh:1, bellt:1, ...B(q,0.26)}); yield* zeig(0.20+0.10*(i%2),{haltung:'sitzt', froh:1, ...B(q,0.26)}); } yield* zeig(0.4,{haltung:'sitzt', froh:1, ...B(q)}); },
    *drehen(q){ yield* zeig(0.12,{froh:1, blick:[(q.seite||1)*0.7,0.1]}); yield* kreisel(q,1,1.55-0.35*q.k); yield* zeig(0.4,{froh:1, ...B(q)}); },
    *verbeugung(q){ yield* zeig(0.45,{haltung:'bogen', schnell:1, froh:0.7, ...B(q,-0.45)}); yield* zeig(0.45+q.halt*0.6,{haltung:'bogen', froh:0.8, ...B(q,-0.45)}); yield* zeig(0.5,{haltung:'bogen', froh:1, ...B(q,0)}); },
    *tot(q){ yield* zeig(0.16,{haltung:'bogen', schnell:1, ...B(q,0.1)}); yield* zeig(0.5,{...seite(q), schnell:1, maul:0.5}); yield* zeig(0.35+q.halt,()=>({...seite(q), geniesst:1, froh:0, maul:0.32, schleck:0})); yield* zeig(0.6,{...seite(q), froh:0.8, ...B(q,0.12)}); },
    *maennchen(q){ yield* zeig(0.40,{haltung:'sitzt', schnell:1, froh:0.8, ...B(q)}); yield* zeig(0.45+q.halt,u=>({haltung:'maennchen', froh:1, ...B(q,0.16,Math.sin(u*3.1)*wackelt(q)), kipp:Math.sin(u*2.3)*wackelt(q)})); yield* zeig(0.45,{haltung:'sitzt', froh:1, ...B(q)}); },
    *rolle(q){ yield* zeig(0.42,{haltung:'liegt', schnell:1, froh:0.9, ...B(q,0.12)}); yield* zeig(0.42,{...seite(q), schnell:1, froh:1}); yield* waelzen(q,1.05-0.2*q.k); yield* zeig(0.45,{haltung:'liegt', schnell:1, froh:1, ...B(q,0.16)}); yield* zeig(0.35,{schnell:1, froh:1, ...B(q)}); },
    /* Kombos */
    *finale(q){ yield* kreisel(q,2,2.2-0.4*q.k); yield* K.verbeugung({...q, halt:q.halt*0.7}); },
    *tanzen(q){ yield* zeig(0.40,{haltung:'sitzt', schnell:1, froh:0.8, ...B(q)}); yield* zeig(0.45,{haltung:'maennchen', schnell:1, froh:1, ...B(q,0.16)}); yield* kreisel(q,1,3.0,u=>({haltung:'maennchen', froh:1, trippeln:1, paddeln:0.6, maul:0.4, kipp:Math.sin(u*5)*0.10, ...B(q,0.16)})); yield* zeig(0.6,{haltung:'maennchen', froh:1, ...B(q,0.16)}); yield* zeig(0.45,{haltung:'sitzt', froh:1, ...B(q)}); },
    *bitte(q){ yield* zeig(0.40,{haltung:'sitzt', schnell:1, froh:0.8, ...B(q)}); yield* zeig(0.40,{haltung:'maennchen', schnell:1, froh:1, ...B(q,0.16)}); yield* zeig(1.1+q.halt*0.7,u=>({haltung:'maennchen', froh:1, paddeln:1, ...B(q,0.18), kipp:Math.sin(u*2.4)*0.14})); yield* zeig(0.45,{haltung:'sitzt', froh:1, ...B(q)}); },
    *schauspieler(q){ yield* zeig(0.16,{haltung:'bogen', schnell:1, ...B(q,0.1)}); yield* zeig(0.5,{...seite(q), schnell:1, maul:0.5}); yield* zeig(0.7+q.halt*0.5,{...seite(q), geniesst:1, froh:0, maul:0.32}); yield* zeig(0.35,{...seite(q), froh:0.7, ...B(q,0.12)}); yield* waelzen(q,1.0-0.2*q.k); yield* zeig(0.35,{haltung:'liegt', schnell:1, froh:1}); yield* hopp(1); },
  };
  /* kleine Freudensprünge */
  function* hopp(mal=2,hoch=0.13){ const y0=0.022; for(let i=0;i<mal;i++){ yield* zeig(0.12,{haltung:'bogen', schnell:1, froh:1}); for(let t=0;t<1;){ t=Math.min(1,t+d()/0.36); const b=Math.sin(Math.PI*t); HUND.y=y0+hoch*b; steh(); setz({luft:b, steigt:t<0.5?1:-0.6, schnell:1, froh:1, maul:0.7}); yield; } HUND.y=y0; } }

  /* Danebengegangen. v: Versuch aus tricks.js */
  const P={
    *ratlos(q){ const s=Math.random()<0.5?1:-1; yield* zeig(0.95,{froh:0.25, ...B(q,0.24), kipp:0.42*s}); yield* zeig(0.85,{froh:0.25, ...B(q,0.24), kipp:-0.38*s}); },
    *halb(q,v){ const g=K[v.id](q); let t=0; const T=0.65+Math.random()*0.35; while(t<T&&!g.next().done){ t+=d(); yield; } HUND.y=0.022; const w=HUND.w; if(Math.abs(Math.sin((w-q.w)/2))>0.02) for(let i=0;i<60&&dreheZu(q.w,6)>0.05;i++){ steh(); setz({froh:0.3}); yield; } yield* zeig(0.7,{froh:0.3, anlegen:0.4, ...B(q,-0.1,0.4)}); },
    *anders(q,v){ yield* K[v.statt]({...q, halt:0.8}); yield* zeig(0.6,{froh:1, kipp:0.25, ...B(q)}); },
    *abgelenkt(q){ if(Math.random()<0.5){ yield* zeig(1.7,u=>({haltung:'schnueffelt', froh:0.4, blick:[Math.sin(u*2.4)*0.6,0]})); } else { const s=Math.random()<0.5?1:-1; yield* zeig(1.3,{froh:0.3, blick:[s*1.0,0.15]}); yield* zeig(0.5,(u,T)=>({schuetteln:Math.sin(Math.PI*u/T), froh:0.3})); } },
  };
  return {
    /* erst kurz überlegen, dann der Trick oder ein Fehler */
    *mach(q,v){ const t=0.12+0.75*(1-q.k)*(0.5+Math.random()*0.5); yield* zeig(t,{froh:0.7, ...B(q,0.42), kipp:t>0.45?0.22:0}); if(v.klappt) yield* K[v.id](q); else yield* P[v.art](q,v); HUND.y=0.022; },
    hopp, K, P};
}
