// Finger in der Ego-Ansicht (Baden, Bürsten): auf dem Hund arbeitet der Finger, daneben dreht er, zwei Finger zoomen. Streicheln hat seine eigene Fassung in streicheln.js.
// Dazu, wie er dabei dreinschaut.
const klemm=(v,a,b)=>Math.max(a,Math.min(b,v));
/* auf(x,y): liegt da der Hund? · hoehe, weite: Grenzen für Neigung und Abstand der Kamera */
export function egoFinger({sicht, auf, hoehe=[0.3,1.25], weite=[0.95,2.3]}){ const l=new Map(); let abstand=0;
  const zoom=k=>{ sicht.d=klemm(sicht.d*k,...weite); };
  return {zoom, leer(){ l.clear(); }, tot(){ for(const f of l.values()) f.rolle='tot'; }, get hand(){ for(const f of l.values()) if(f.rolle==='hand') return f; return null; },
    runter(e){ const f={x:e.clientX, y:e.clientY, weg:0, rolle:'dreh'}, a=[...l.values()]; if(a.length>1) f.rolle='tot'; else if(a.length){ a[0].rolle=f.rolle='zoom'; abstand=0; } else if(auf(f.x,f.y)) f.rolle='hand'; l.set(e.pointerId,f); },
    zieh(e){ const f=l.get(e.pointerId); if(!f) return; const dx=e.clientX-f.x, dy=e.clientY-f.y; f.x=e.clientX; f.y=e.clientY;
      if(f.rolle==='hand') f.weg+=Math.hypot(dx,dy); else if(f.rolle==='dreh'){ sicht.w-=dx*0.0065; sicht.h=klemm(sicht.h+dy*0.005,...hoehe); }
      else if(f.rolle==='zoom'){ const [p,q]=[...l.values()].filter(g=>g.rolle==='zoom'); if(q){ const d=Math.hypot(p.x-q.x,p.y-q.y); if(abstand) zoom(abstand/d); abstand=d; } } },
    hoch(e){ const f=l.get(e.pointerId); if(!f) return; l.delete(e.pointerId); if(f.rolle==='zoom') for(const g of l.values()) g.rolle='tot'; }}; }
/* o: seine Haltung mit `blick` · zone, s: wo gerade gearbeitet wird und auf welcher Seite (1|-1) · doof: da mag er es nicht (petDislikeZones) */
export function wieErSchaut(o, zone, s, doof){ const b=o.blick; if(zone==='gesicht') return {...o, geniesst:1, anlegen:0.7, froh:0.2, blick:[b[0]*0.7,0.10]};      // im Gesicht: Augen zu
  if(doof) return {...o, anlegen:0.9, froh:0.1, muede:0.3};
  return {...o, froh:1, lehnt:s*0.35, ...({head:{geniesst:1, blick:[b[0]*0.8,0.30], lehnt:0}, ears:{kipp:s*0.24, geniesst:1}, chest:{blick:[b[0]*0.9,0.55], lehnt:0}, chin:{blick:[b[0]*0.9,0.6], lehnt:0}, back:{geniesst:1}, tail:{blick:[b[0]*0.8,0.2]}}[zone])}; }
