// Ansehen: Läuft er an einem Möbel vorbei, soll die Kamera nicht hindurchrutschen (Nisi, 29.12.). Sie rückt an solchen Stellen sanft näher an ihn heran. Reicht das nicht, verschwindet das Möbel kurz, so wie die Wände, sobald die Kamera dahinter steht.
import {MathUtils} from 'three';
const NAH=1.15, LUFT=0.15, RAND=0.55, STRAHLEN=8, DAVOR=0.45, DAHINTER=1.2, TEMPO=5;      // NAH: näher kommt sie von selbst nicht · LUFT: Abstand vom Bildrand zum Möbel · RAND: so weit seitlich (Bogenmaß) merkt sie schon, dass etwas kommt · DAVOR..DAHINTER: So weit hinter einem Möbel stört es noch ganz bis gar nicht mehr · TEMPO: schneller rückt sie nie heran (m/s)

/* Wo der Strahl von p in Richtung (rx,ry,rz) im Möbel steckt: [von,bis] oder null */
function drin(q,p,rx,ry,rz){ let a=-1e9, b=1e9; const f=q.f, dx=p.x-f.x, dz=p.z-f.z, L=LUFT, oben=q.hoch+L; if(ry>1e-4) b=(oben-p.y)/ry; else if(ry<-1e-4) a=(oben-p.y)/ry; else if(p.y>oben) return null;
  if(f.r!==undefined){ const A=rx*rx+rz*rz, B=dx*rx+dz*rz, C=dx*dx+dz*dz-(f.r+L)**2, D=B*B-A*C; if(D<=0||A<1e-6) return null; const w=Math.sqrt(D); a=Math.max(a,(-B-w)/A); b=Math.min(b,(-B+w)/A); }
  else for(const [o,r,h] of [[dx*f.c-dz*f.s, rx*f.c-rz*f.s, f.hx+L],[dx*f.s+dz*f.c, rx*f.s+rz*f.c, f.hz+L]]){ if(Math.abs(r)<1e-6){ if(Math.abs(o)>h) return null; continue; } const u=(-h-o)/r, v=(h-o)/r; a=Math.max(a,Math.min(u,v)); b=Math.min(b,Math.max(u,v)); }
  return b>a&&b>0 ? [a,b] : null; }

export function freierBlick(moebel){ const weg=new Set(); let k=1, neu=true, z_=null, liste=[], stand=null;
  const zeig=s=>{ s.g.visible=true; weg.delete(s); };
  function sammle(z){ z_=z; stand=z.hindernisse; liste=[]; for(const s of moebel.liste) if(s.g&&moebel.ortVon(s)===z.name&&moebel.amBoden(s)&&s.d.hoch) for(const f of moebel.formen(s)) liste.push({s,f,hoch:s.d.hoch}); }
  function ende(){ for(const s of [...weg]) zeig(s); k=1; neu=true; z_=null; }
  /* gibt den Abstand zurück, in dem die Kamera wirklich steht: höchstens d */
  function schritt(z,p,w,h,d,dt){ if(z!==z_||stand!==z.hindernisse) sammle(z); const c=Math.cos(h), ry=Math.sin(h); let will=d, hart=d;
    const da=liste.filter(q=>moebel.abstand(q.f,p.x,p.z)>0.02);      // liegt er selbst auf dem Möbel, stört es nicht
    for(let i=-STRAHLEN;i<=STRAHLEN;i++){ const e=Math.abs(i)/STRAHLEN, a=w+i/STRAHLEN*RAND, rx=Math.sin(a)*c, rz=Math.cos(a)*c;
      for(const q of da){ const t=drin(q,p,rx,ry,rz); if(!t||t[0]>=d) continue; const von=Math.max(t[0],0), hinter=MathUtils.smoothstep(d-t[1],DAVOR,DAHINTER), frei=von+(d-von)*Math.max(e,hinter); if(frei<will) will=frei; if(!i&&!hinter&&von<hart) hart=von; } }
    will=Math.max(Math.min(NAH,d),will)/d; const k0=k, schnell=TEMPO*dt/d; k = neu ? will : k+(will-k)*(1-Math.exp(-dt*(will<k?9:2.2))); k=Math.min(k,Math.max(hart,Math.min(NAH,d))/d); if(!neu) k=Math.max(k,k0-schnell); neu=false;
    const D=d*k, sx=Math.sin(w)*c, sz=Math.cos(w)*c, zu=new Set(); for(const q of da){ const t=drin(q,p,sx,ry,sz); if(t&&t[0]<D-0.01&&t[1]>D-(weg.has(q.s)?0.40:0.30)) zu.add(q.s); }      // sie steckt darin oder steht direkt dahinter
    for(const s of [...weg]) if(!zu.has(s)) zeig(s); for(const s of zu) if(s.g&&!weg.has(s)){ s.g.visible=false; weg.add(s); }
    return D; }
  return {schritt, ende, get an(){ return !neu; }, get weg(){ return weg.size; }}; }
