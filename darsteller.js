// Ein Hund auf der Bühne: läuft, springt die Stufe hoch und macht seine Tricks (kunst.js). Zu Hause steuert ihn aktion.js, hier gibt es keine Möbel und keinen eigenen Willen.
import {kunststuecke} from './kunst.js';
import {GR} from './aktion.js';
import {FELLE} from './felle.js';

const winkel=a=>Math.atan2(Math.sin(a),Math.cos(a)), klemm=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Draußen: Er läuft um Dinge herum statt hindurch. Sein Körper ist ein Stück von der Rute bis zur Nase, feste ist eine Liste {x,z,r}.
   Berührt er etwas, wird er sanft hinausgeschoben, rutscht seitlich daran entlang und dreht den Kopf davon weg */
export function drumrum(H,feste,dt){ for(const f of feste){ let x=f.x-H.x, z=f.z-H.z; const R=f.r+0.14; if(x*x+z*z>(R+0.31)*(R+0.31)) continue; const s=Math.sin(H.w), c=Math.cos(H.w), t=klemm(x*s+z*c,-0.24,0.30); x-=s*t; z-=c*t; const d=Math.hypot(x,z); if(d>=R||d<1e-4) continue;
    const m=Math.min(R-d,dt*3.6)/d; H.x-=x*m; H.z-=z*m; const vor=(x*s+z*c)/d, neben=x*c-z*s, q=neben>0?1:-1; if(H.v>0.15&&vor>0){ const l=Math.min(H.v,2.4)*dt*vor*0.85/d; H.x-=z*q*l; H.z+=x*q*l; } if(t>0.05&&H.v>0.15) H.w-=q*dt*2.6*Math.min(1,(R-d)*14); } }
/* modell: von ladeHund() · hoehe(x,z): wie hoch ist der Boden · stimme: aus laute.js */
export function darsteller(modell,{hoehe,stimme}){
  const H={x:0,z:0,y:0.022,w:0,v:0,geh:0}, boden=[0,0,0,0]; let dt=0, uhr=0, o={}, ablauf=null, luftY=null, drehV=0, wLetzt=0, neu=true;
  const steh=()=>{ H.v=0; }, dreheZu=(w,tempo=6)=>{ const d=winkel(w-H.w); H.w+=klemm(d*tempo,-4.6,4.6)*dt; return Math.abs(d); };
  function* warte(t,wie){ for(let u=0;u<t;u+=dt){ steh(); if(wie) wie(u,t); yield; } }
  function* laufe(z,v=2.2,nah=0.05,wie=()=>({froh:1})){ for(let i=0;i<900;i++){ const dx=z.x-H.x, dz=z.z-H.z, d=Math.hypot(dx,dz); if(d<nah) break; const p=S.lenk?S.lenk(H,z):z, px=p.x-H.x, pz=p.z-H.z, e=Math.hypot(px,pz)||1, ab=dreheZu(Math.atan2(px,pz),9), soll=Math.min(v,0.5+d*3.2)*Math.max(0.15,1-ab*0.75); H.v+=(soll-H.v)*Math.min(1,dt*7); const s=Math.min(d,H.v*dt); H.x+=px/e*s; H.z+=pz/e*s; H.geh=s/Math.max(dt,1e-3); o=wie(); yield; } }
  /* ein Satz auf eine andere Höhe, aus dem Lauf heraus */
  function* satz(z,hoch=0.20,T=0.40){ const a={x:H.x,z:H.z,y:hoehe(H.x,H.z)}, y1=hoehe(z.x,z.z), w=Math.atan2(z.x-a.x,z.z-a.z); for(let t=0;t<1;){ t=Math.min(1,t+dt/T); H.x=a.x+(z.x-a.x)*t; H.z=a.z+(z.z-a.z)*t; luftY=a.y+(y1-a.y)*t+Math.sin(Math.PI*t)*hoch; dreheZu(w,9); o={luft:Math.sin(Math.PI*t),steigt:t<0.55?1:-0.6,schnell:1,froh:1}; yield; } luftY=null; neu=true; }
  const kunst=kunststuecke({HUND:H, warte, dreheZu, steh, raus:()=>{}, d:()=>dt, setz:v=>{ o=v; }});
  const S={traegt:0, lobt:0, zuIhr:null, lenk:null, H,      // lenk(H,ziel): wohin er gerade laufen muss, um außen herum zu kommen (Spielwiese)
    kunst, warte, laufe, satz, dreheZu, setz(v){ o=v; }, get uhr(){ return uhr; }, get dt(){ return dt; }, objekt:modell.objekt, K:modell.K,
    stelle(x,z,w){ Object.assign(H,{x,z,w,y:0.022,v:0,geh:0}); wLetzt=w; luftY=null; neu=true; },
    /* gen: was er tun soll. Ist es vorbei, bleibt er fröhlich stehen */
    tu(gen){ ablauf=gen; H.y=0.022; luftY=null; }, get fertig(){ return !ablauf; }, wird(fell){ modell.faerbe(fell); if(stimme) stimme.hoehe=FELLE[fell].hoehe; }, still(){ stimme?.still(); }, get ton(){ return modell.ton.value; }, get bellt(){ return !!o.bellt; },
    schritt(d){ dt=Math.max(1e-4,d); uhr+=dt; H.geh=0; o={}; if(ablauf&&ablauf.next().done) ablauf=null; if(!ablauf&&!Object.keys(o).length) o={froh:0.8};
      if(S.lobt>0){ S.lobt-=dt; o={...o, froh:1, anlegen:Math.max(o.anlegen||0,0.5), geniesst:S.lobt>0.5?1:o.geniesst||0}; if(S.zuIhr&&H.geh<0.1&&!o.trinken) o.blick=S.zuIhr(); }      // kurz drübergewischt: wie lob() in aktion.js
      if(S.traegt){ o.maul=S.traegt; o.traegt=1; }      // die Zähne liegen am Spielzeug an (Spielwiese)
      stimme?.hoer(o,dt); const c=Math.cos(H.w), s=Math.sin(H.w), lg=o.haltung==='liegt', si=lg||o.haltung==='sitzt'||o.haltung==='maennchen', r=neu?1:1-Math.exp(-30*dt); neu=false;
      [[1,lg?0.25:0.13],[-1,lg?0.25:0.13],[1,si?-0.015:-0.20],[-1,si?-0.015:-0.20]].forEach(([q,z],i)=>{ const x=q*0.10; let h=-9; for(const v of [-0.06,0.01,0.08]) h=Math.max(h,hoehe(H.x+x*c+(z+v)*s,H.z-x*s+(z+v)*c)); boden[i]+=(h-boden[i])*r; });
      const mitte=(boden[0]+boden[1]+boden[2]+boden[3])/4, fest=luftY===null, f=fest?1-Math.min(1,Math.max(0,(H.y-0.022)/0.08)):0; modell.objekt.position.set(H.x, fest?mitte+H.y-0.022:luftY, H.z); modell.objekt.rotation.y=H.w;
      const wd=winkel(H.w-wLetzt)/dt; wLetzt=H.w; drehV+=(klemm(wd*0.45,-1,1)-drehV)*Math.min(1,dt*8); if(o.zwang===undefined&&H.geh<0.2&&Math.abs(wd)>0.6&&(!o.haltung||o.haltung==='steht')) H.geh=Math.max(H.geh,0.32);
      modell.bewege(dt,{...o, boden:boden.map(h=>(h-mitte)*f/GR), bodenHoch:(Math.max(...boden)-mitte)*f/GR, tempo:H.geh/GR, drehung:H.geh>0.1||o.zwang?drehV:0}); const y=hoehe(H.x,H.z); stimme?.tritt(modell.bewege.tritte,H.geh,y<-0.4?'gras':y>0.005&&y<0.1?'weich':'holz'); }};
  return S; }
