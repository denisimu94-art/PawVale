// Finger in der Ego-Ansicht (Baden, Bürsten): auf dem Hund arbeitet der Finger, daneben dreht er, zwei Finger zoomen. Streicheln hat seine eigene Fassung in streicheln.js.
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
