// Alle Möbel, Teppiche, Wand-Sachen und Kleinigkeiten als einzelne Stücke: wo sie stehen, was im Weg ist, wo der Hund hin kann.
// Umgestellt wird im Pinsel-Modus (pinsel.js), die Stücke selbst stehen in raum.js, kueche.js, schlaf.js und bad.js.
//
// Ein Stück: name · start (wo es anfangs ist) · bau(t,G) baut um den Ursprung, vorne ist +z
//   koerper  [[x,z,breite,tiefe]] oder [[x,z,radius]]: da kommt man nicht durch · hoch: Höhe
//   teppich  {w,d,y,rundF}: liegt am Boden, darf unter Möbel · wandmass [links,unten,rechts,oben]: hängt an der Wand
//   ware     gibt es erst, wenn man es gekauft hat (waren.js), start ist dann das Lager
//   deko, statt  aus dem Katalog · statt: diese Stücke ersetzen sich beim Kaufen gegenseitig (sofa, sessel, tisch, lampe, teppich, koerbchen) · hoehe: so hoch hängt es an der Wand
//   L-Form (ein Sofa mit zwei koerper): lässt sich spiegeln, s.spiegel, siehe spiegle(). Das geht bei jedem neuen Ecksofa von selbst
//   klein    darf auch auf Möbel und Fensterbänke · ablage [[x,z,breite,tiefe,höhe]]: darauf dürfen kleine Sachen stehen
//   luftig   lockeres Geflecht: so stark (0 bis 1) verdunkelt das Raumlicht es, sonst gilt es als dichte Wand
//   plaetze  für den Hund · tipp: was beim Antippen passiert (sitze: wo sie davorsteht und wie sie sitzt; ziehen: Maße der Lehne, damit sie den Stuhl erst vom Tisch wegziehen kann; offen: halbe Breite eines Hockers ohne Lehne, da geht es auch von der Seite; kuschel: wo der Hund neben ihr liegt) · bleibt: Satz, warum es nicht ins Lager darf
// Wo ein Stück gerade ist (lage): {ort,x,z,w} am Boden · {ort,wand,u,y} an der Wand · {auf,x,y,z,w} auf einem Möbel · {ort,sims,x,y,z,w} auf der Fensterbank · {lager:true}
import * as THREE from 'three';
import {fertig} from './bau.js';
import {baueIn} from './werk.js';
import {stuhlMasse} from './stuhl.js';
import {STUECKE as WOHNEN} from './raum.js';
import {STUECKE as KUECHE} from './kueche.js';
import {STUECKE as SCHLAF} from './schlaf.js';
import {STUECKE as BAD} from './bad.js';
import {sorte} from './waren.js';

export const STUECKE = {};
for(const [ort,l] of Object.entries({wohnen:WOHNEN, kueche:KUECHE, schlaf:SCHLAF, bad:BAD})) for(const id in l){ const d=STUECKE[id]=l[id]; d.art = d.teppich?'teppich':d.wandmass?'wand':d.klein?'klein':'boden'; if(!d.start.auf&&!d.start.lager) d.start={ort, ...d.start}; }

const klemm=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v)), winkel=a=>Math.atan2(Math.sin(a),Math.cos(a)), rund=v=>Math.round(v*1000)/1000;
const RI=0.26, G=0.1;                 // so viel Platz brauchen Mädchen und Hund · Feinheit der Wegekarte

/* ---------- Formen am Boden: Kreis {x,z,r} oder gedrehter Kasten {x,z,hx,hz,c,s} ---------- */
const dreh=(l,a,b)=>{ if(l.m) a*=l.m; const c=Math.cos(l.w), s=Math.sin(l.w); return {x:l.x+a*c+b*s, z:l.z-a*s+b*c}; };
const form=(l,k)=>k.length===3 ? {...dreh(l,k[0],k[1]), r:k[2]} : {...dreh(l,k[0],k[1]), hx:k[2]/2, hz:k[3]/2, c:Math.cos(l.w), s:Math.sin(l.w)};
const weite=f=>f.r!==undefined ? [f.r,f.r] : [Math.abs(f.c)*f.hx+Math.abs(f.s)*f.hz, Math.abs(f.s)*f.hx+Math.abs(f.c)*f.hz];
export const abstand=(f,x,z)=>{ const dx=x-f.x, dz=z-f.z; if(f.r!==undefined) return Math.hypot(dx,dz)-f.r; const a=Math.abs(dx*f.c-dz*f.s)-f.hx, b=Math.abs(dx*f.s+dz*f.c)-f.hz; return a>0||b>0 ? Math.hypot(Math.max(a,0),Math.max(b,0)) : Math.max(a,b); };
export function trifft(a,b,luft=0.015){       // überschneiden sich zwei Formen? Bis zu `luft` dürfen sie sich berühren
  if(a.r!==undefined) return abstand(b,a.x,a.z)<a.r-luft; if(b.r!==undefined) return abstand(a,b.x,b.z)<b.r-luft;
  const dx=b.x-a.x, dz=b.z-a.z; for(const [x,z] of [[a.c,-a.s],[a.s,a.c],[b.c,-b.s],[b.s,b.c]]){ const r=q=>q.hx*Math.abs(q.c*x-q.s*z)+q.hz*Math.abs(q.s*x+q.c*z); if(Math.abs(dx*x+dz*z)>r(a)+r(b)-luft) return false; } return true; }

/* ---------- Laufen und Anstoßen ---------- */
export function frei(z,p,R){           // schiebt Figur, Hund oder Spielzeug aus Möbeln und Wänden
  const X=z.B-R-0.06, Zz=z.T-R-0.06, rand=()=>{ p.x=klemm(p.x,-X,X); p.z=klemm(p.z,-Zz,Zz); }; rand();
  for(let runde=0;runde<3;runde++){ let ruhig=true; for(const h of z.hindernisse){ const dx=p.x-h.x, dz=p.z-h.z;
      if(h.r!==undefined){ const d=Math.hypot(dx,dz), m=h.r+R; if(d>=m||d<1e-4) continue; p.x=h.x+dx/d*m; p.z=h.z+dz/d*m; }
      else { let a=dx*h.c-dz*h.s, b=dx*h.s+dz*h.c; const na=klemm(a,-h.hx,h.hx), nb=klemm(b,-h.hz,h.hz), ea=a-na, eb=b-nb, d=Math.hypot(ea,eb); if(d>=R&&d>1e-6) continue;      // d = 0: mittendrin, das zählt auch bei R = 0
        if(d>1e-4){ a=na+ea/d*R; b=nb+eb/d*R; }
        else { const raus=[[h.hx-a,h.hx+R,b],[h.hx+a,-h.hx-R,b],[h.hz-b,a,h.hz+R],[h.hz+b,a,-h.hz-R]].sort((p,q)=>p[0]-q[0]);      // mittendrin: der kürzeste Ausgang, der nicht in der Wand liegt
          [,a,b]=raus.find(([,i,j])=>Math.abs(h.x+i*h.c+j*h.s)<=X+0.001&&Math.abs(h.z-i*h.s+j*h.c)<=Zz+0.001)??raus[0]; }
        p.x=h.x+a*h.c+b*h.s; p.z=h.z-a*h.s+b*h.c; }
      ruhig=false; rand(); } if(ruhig) break; } }
export function zu(z,x,zz,r){ if(Math.abs(x)>z.B-r-0.06||Math.abs(zz)>z.T-r-0.06) return true; for(const h of z.hindernisse) if(abstand(h,x,zz)<r-0.01) return true; return false; }

/* ---------- Wegekarte: welche Stellen sind frei, und welche davon erreicht man von den Türen aus? ---------- */
const zelle=(z,x,zz)=>klemm((x+z.B)/G|0,0,z.karte.X-1)+z.karte.X*klemm((zz+z.T)/G|0,0,z.karte.Z-1);
function wege(z,hindernisse){ const X=Math.ceil(2*z.B/G), Z=Math.ceil(2*z.T/G), voll=new Uint8Array(X*Z), da=new Uint8Array(X*Z), q={B:z.B,T:z.T,hindernisse,karte:{X,Z,G,voll,da}};
  for(let k=0;k<X*Z;k++) voll[k]=zu(q,-z.B+(k%X+0.5)*G,-z.T+((k/X|0)+0.5)*G,RI)?1:0;
  const vor=[...z.tueren,...(z.haustuer?[z.haustuer]:[])].map(t=>zelle(q,t.x-t.n[0]*0.55,t.z-t.n[1]*0.55)), reihe=[vor[0]]; da[vor[0]]=voll[vor[0]]?0:1;
  for(const k of reihe){ const x=k%X; for(const n of [x>0?k-1:-1, x<X-1?k+1:-1, k-X, k+X]) if(n>=0&&n<X*Z&&!voll[n]&&!da[n]){ da[n]=1; reihe.push(n); } }
  q.offen=vor.every(k=>da[k]); return q; }
const erreicht=(q,x,z)=>q.karte.da[zelle(q,x,z)]===1&&!zu(q,x,z,RI);
function punkt(q,x,z,such=1.2,gut){       // die nächste freie Stelle, die man auch erreicht
  if((!gut||gut(x,z))&&erreicht(q,x,z)) return {x,z};
  for(let d=0.08;d<=such;d+=0.08) for(let i=0,n=Math.max(8,d*40|0);i<n;i++){ const a=i/n*Math.PI*2, X=x+Math.sin(a)*d, Z=z+Math.cos(a)*d; if((!gut||gut(X,Z))&&erreicht(q,X,Z)) return {x:X,z:Z}; } return null; }

/* hat(id): gehört ihr das? Stücke mit `ware` muss man erst kaufen (waren.js), vorher gibt es sie nicht, auch nicht im Lager: s.fehlt
   kopien: ids mit Nummer ('sofa_boho~2'), jede ist ein eigenes Stück mit demselben Bauplan. dazu(id): noch eins, gleich nach dem Kauf. beiNeu: wer eine eigene Liste führt, erfährt davon */
export function einrichtung({raeume, gemerkt, hat=()=>true, kopien=[], spiegel=[]}){
  const alle={}, beiNeu=[], neu=id=>{ const d=STUECKE[sorte(id)]; return alle[id]={id, d, name:d.name, g:null, lage:null, get fehlt(){ return !!this.d.ware&&!hat(sorte(id)); }}; }; for(const id in STUECKE) neu(id); for(const id of kopien) if(STUECKE[sorte(id)]?.deko&&!alle[id]) neu(id);
  const zahlen=(...l)=>l.every(Number.isFinite), ORTE=['wohnen','kueche','schlaf','bad'];
  const gueltig=(s,l)=>!!l && (l.lager ? !s.d.bleibt : l.auf ? s.d.klein&&!!alle[l.auf]?.d.ablage&&zahlen(l.x,l.y,l.z,l.w) : ORTE.includes(l.ort)&&(s.d.art==='wand' ? ['hinten','vorne','links','rechts'].includes(l.wand)&&zahlen(l.u,l.y) : !l.wand&&(!l.sims||s.d.klein)&&zahlen(l.x,l.z,l.w)));
  for(const id in alle){ const s=alle[id]; s.lage={...(!s.fehlt&&gueltig(s,gemerkt[id]) ? gemerkt[id] : s.d.start)}; }
  const liste=Object.values(alle);
  function dazu(id){ if(alle[id]) return alle[id]; const s=neu(id); s.lage={...s.d.start}; liste.push(s); for(const f of beiNeu) f(s); return s; }
  /* eine Liste, die mitwächst */ const sammle=f=>{ const l=liste.filter(f); beiNeu.push(s=>f(s)&&l.push(s)); return l; };
  const ortVon=s=>s.lage.lager ? null : s.lage.auf ? ortVon(alle[s.lage.auf]) : s.lage.ort;
  const inhalt=s=>liste.filter(q=>q.lage.auf===s.id);                                    // was darauf steht
  const amBoden=(s,l=s.lage)=>!l.lager&&!l.auf&&!l.sims&&!l.wand&&s.d.art!=='teppich';
  /* ---------- Ecksofas: Sie sucht aus, auf welcher Seite die lange Seite ist (Nisi, 31.12.). Gebaut wird immer mit der langen Seite rechts, gespiegelt wird die ganze Gruppe (scale.x), und mit() dreht alle Maße um: Körper, Sitze, Hundeplatz ---------- */
  const eckig=s=>s.d.statt==='sofa'&&s.d.koerper.length>1, mit=(s,l=s.lage)=>s.spiegel?{...l,m:-1}:l; for(const s of liste) if(spiegel.includes(s.id)&&eckig(s)) s.spiegel=true;
  function spiegle(s,an=!s.spiegel){ if(!eckig(s)||!!s.spiegel===an) return; s.spiegel=an; umbauen(s); s.kasten=s.bild=null; if(s.g) s.g.scale.x=an?-1:1; }
  const formen=(s,l=s.lage)=>s.d.koerper.map(k=>form(mit(s,l),k));
  const teppichForm=(s,l=s.lage)=>form(l, s.d.teppich.rundF ? [0,0,s.d.teppich.w/2] : [0,0,s.d.teppich.w,s.d.teppich.d]);
  const wandBreite=z=>({hinten:2*z.B,vorne:2*z.B,links:2*z.T,rechts:2*z.T});

  /* ---------- bauen und aufstellen ---------- */
  function hol(s,l){ if(s.g&&(!s.d.ganzeWand||!l||s.breit===l)) return s.g; const g=s.g??=new THREE.Group(); g.name=s.id; g.userData.stueck=s.id; g.userData.spiegel=!!s.spiegel; g.scale.x=s.spiegel?-1:1; g.clear(); s.breit=l;
    baueIn(g,(t,G)=>s.d.bau(t,G,l??6.4)); fertig(); if(s.d.art==='wand') g.traverse(m=>{ m.castShadow=false; }); if(s.d.luftig) g.traverse(m=>{ m.userData.staerke=s.d.luftig; }); return g; }      // Wand-Sachen werfen keine Schatten, wie die Wand selbst
  /* baut ein Stück neu, wenn es ein anderes Aussehen bekommt (look.js). Was userData.bleibt hat, gehört dem Spiel und bleibt dran (Deckel, Spielzeug) */
  function umbauen(s){ const g=s.g; if(!g) return; const bleibt=g.children.filter(c=>c.userData.bleibt); g.userData.spiegel=!!s.spiegel; delete g.userData.fuellung; delete g.userData.napf; s.g=null; const alt=[...g.children]; g.clear(); for(const c of alt) if(!bleibt.includes(c)) c.traverse(m=>m.geometry?.dispose()); s.g=g; baueIn(g,(t,G)=>s.d.bau(t,G,6.4)); fertig(); if(bleibt.length) g.add(...bleibt); s.kasten=null; s.bild=null; }
  /* was gerade nur im Lager oder im Katalog liegt, muss nicht im Speicher bleiben: beim Aufstellen entsteht es neu */
  function vergiss(s){ if(!s.g||!s.d.deko||ortVon(s)!==null||inhalt(s).length) return; s.g.removeFromParent(); s.g.traverse(m=>{ if(!m.isMesh||m.userData.fleck) return; m.geometry.dispose(); if(!m.name) m.material.map?.dispose(); }); s.g=null; s.kasten=null; }
  function setze(s){ const l=s.lage, z=raeume()[ortVon(s)];
    if(l.lager){ s.g?.removeFromParent(); return; }
    if(l.auf){ if(!s.g&&!z) return; hol(alle[l.auf]).add(hol(s)); s.g.position.set(l.x,l.y,l.z); s.g.rotation.y=l.w; return; }
    if(!z){ s.g?.removeFromParent(); return; }
    if(l.wand){ const q=z.seiten[l.wand]; hol(s,wandBreite(z)[l.wand]); z.wand[l.wand].add(s.g); s.g.position.set(...q.o(l.u,l.y,0)); s.g.rotation.y=q.a; return; }
    (l.sims?z.wand[l.sims]:z.zimmer).add(hol(s)); s.g.position.set(l.x,l.sims?l.y:0,l.z); s.g.rotation.y=l.w; const q=s.g.userData.wandschein; if(q){ const o=dreh(l,0,-q.tief-0.12); q.netz.visible=Math.abs(o.x)>z.B||Math.abs(o.z)>z.T; } }      // wandschein: Licht auf der Wand dahinter, nur wenn da eine ist
  const stehend=(ort,ohne)=>liste.filter(s=>s!==ohne&&s.lage.ort===ort&&amBoden(s));

  /* ---------- nach jedem Umstellen: Hindernisse, Teppichhöhen, Hundeplätze, Antippen ---------- */
  function mussPlaetze(q,paare){ for(const [s,l] of paare) for(const p of s.d.plaetze??[]) if(p.muss&&![p.vor,...(p.auch??[])].some(v=>{ const o=dreh(l,...v); return erreicht(q,o.x,o.z); })) return false; return true; }
  function ordne(z){ const da=stehend(z.name), matten=liste.filter(s=>s.lage.ort===z.name&&s.d.teppich).sort((a,b)=>b.d.teppich.w*b.d.teppich.d-a.d.teppich.w*a.d.teppich.d);
    z.teppiche=[]; for(const s of matten){ const f=teppichForm(s); f.y=s.d.teppich.y; for(const u of z.teppiche) if(trifft(f,u)) f.y=Math.max(f.y,u.y+0.004); z.teppiche.push(f); s.g.position.y=f.y-s.d.teppich.y; }      // kleine liegen auf großen
    z.hoeheBei=(x,zz,rand=0)=>{ let y=0; for(const f of z.teppiche) if(f.y>y&&abstand(f,x,zz)<rand) y=f.y; return y&&y-0.002; };
    for(const s of da){ const y=z.hoeheBei(s.lage.x,s.lage.z); if(s.d.klein) s.g.position.y=y; for(const m of s.g.children) if(m.userData.fleck) m.position.y=y?y+0.012:0.012; }
    const q=wege(z,da.flatMap(s=>formen(s))); z.hindernisse=q.hindernisse; z.karte=q.karte;
    z.punkt=(x,zz,such,gut)=>punkt(z,x,zz,such,gut);
    z.plaetze=[]; for(const p of z.fest??[]){ const v=punkt(z,p.x,p.z,p.such); if(v) z.plaetze.push({art:p.art, id:p.art, vor:v, w:p.w}); }
    z.tipp=[]; for(const s of [...da,...matten]) { const l=mit(s), sp=l.m??1;
      for(const p of s.d.plaetze??[]){ const vor=p.muss ? [p.vor,...(p.auch??[])].map(v=>dreh(l,...v)).find(o=>erreicht(z,o.x,o.z)) : punkt(z,...Object.values(dreh(l,...p.vor)),1.3,s.d.teppich&&((f)=>(x,zz)=>abstand(f,x,zz)<-0.1)(teppichForm(s)));
        if(!vor) continue; const P={art:p.art, id:s.id, wo:p.wo, vor, w:winkel(l.w+sp*p.w), seite:p.seite&&sp*p.seite}; if(p.auf) P.auf={...dreh(l,p.auf[0],p.auf[2]), y:p.auf[1]}; if(p.nah) P.nah=dreh(l,...p.nah); z.plaetze.push(P); } }
    for(const s of liste) if(s.d.tipp&&ortVon(s)===z.name) for(const t of s.d.tipp){ const q={art:t.art, id:s.id, s, box:t.box}, l=mit(s), sp=l.m??1;
        if(t.sitze){ q.sitz=true; const welt=p=>({...p, ...dreh(l,p.x,p.z), w:winkel(l.w+sp*p.w)}), nimm=k=>{ const o=dreh(l,...k.steh), v=punkt(z,o.x,o.z,0.25); if(!v) return false; q.steh=v; q.pose=welt(k.pose); if(k.kante) q.kante=welt(k.kante); return true; };
          // Stuhl am Tisch: zurückziehen, wenn dahinter und auf einer Seite Platz ist
          const zieh=()=>{ const k=stuhlMasse(t), d={B:z.B,T:z.T,hindernisse:stehend(z.name,s).flatMap(o=>formen(o))}, offen=(a,b,r)=>{ const o=dreh(l,a,b); return !zu(d,o.x,o.z,r); }, o=dreh(l,0,k.dahinter-0.04), v=punkt(z,o.x,o.z,0.14), seite=[1,-1].find(e=>[k.dahinter,k.dahinter/2,0.02].every(b=>offen(e*(k.neben-0.02),b,0.18))); if(!v||!seite||!offen(0,k.dahinter-k.weit,0.2)) return false; q.masse=k; q.steh=v; q.seite=seite; q.ziehen=true; q.pose=welt(t.sitze[0].pose); return true; };
          const [erst,...rest]=t.sitze; nimm(erst)||(t.ziehen&&zieh())||rest.some(nimm)||(t.offen&&[1,-1].some(e=>t.sitze.some(k=>nimm({...k,steh:[k.pose.x+e*(t.offen+0.29),k.pose.z]})))); }      // offen: Hocker, da rutscht sie von der Seite drauf
        if(t.kuschel&&q.pose){ const l=s.lage, k=t.kuschel, p=dreh({x:0,z:0,w:-l.w},q.pose.x-l.x,q.pose.z-l.z); q.kuschel=[1,-1].map(e=>({e, x:p.x+e*k.weit})).filter(o=>Math.abs(o.x)<=k.breit).sort((a,b)=>Math.abs(a.x)-Math.abs(b.x)).map(({e,x})=>{ const v=dreh(l,x,k.vor), u=k.seite&&dreh(l,e*k.seite,k.tief+0.15), vor=(u&&punkt(z,u.x,u.z,0.25))||punkt(z,v.x,v.z,0.5); return vor&&{art:t.art, id:s.id, haltung:k.haltung, vor, auf:{...dreh(l,x,k.tief), y:k.hoch}, w:winkel(l.w-e*(Math.PI/2-k.dreh)), seite:e}; }).filter(Boolean); }      // neben ihr ist Platz: er liegt etwas schräg, der Kopf zeigt zu ihr. Hoch springt er von vorn, beim Bett (`seite`) lieber von seiner Seite aus
        z.tipp.push(q); } }
  function richteEin(z){ z.name??=''; for(const s of liste) if(ortVon(s)===z.name) setze(s); ordne(z); }
  /* wo man sich hinstellt, um etwas zu benutzen, und wohin man dabei schaut */
  function bei(z,s,weit=0.65){ s.g.updateWorldMatrix(true,false); const o=new THREE.Vector3().setFromMatrixPosition(s.g.matrixWorld), v=new THREE.Vector3(0,0,1).transformDirection(s.g.matrixWorld), p=punkt(z,o.x+v.x*weit,o.z+v.z*weit,1.2)??punkt(z,o.x-v.x*weit,o.z-v.z*weit,1.2); return p&&{...p, w:Math.atan2(o.x-p.x,o.z-p.z)}; }

  /* ---------- passt es da hin? '' = ja, sonst der Grund ---------- */
  const tuerZonen=z=>[...z.tueren,...(z.haustuer?[z.haustuer]:[])].map(({x,z:zz,n})=>({x:x-n[0]*0.42, z:zz-n[1]*0.42, hx:n[0]?0.42:0.62, hz:n[0]?0.62:0.42, c:1, s:0}));
  const wandRecht=(s,l)=>{ const [a,b,c,d]=s.d.wandmass; return [l.u+a,l.y+b,l.u+c,l.y+d]; }, kreuzt=(a,b)=>a[0]<b[2]-0.01&&b[0]<a[2]-0.01&&a[1]<b[3]-0.01&&b[1]<a[3]-0.01;
  function passt(s,l,schnell=false){
    if(s.d.art==='teppich') return '';
    if(l.auf||l.sims){ const f=formen(s,l); return liste.some(o=>o!==s&&(l.auf?o.lage.auf===l.auf:o.lage.sims===l.sims&&o.lage.ort===l.ort)&&formen(o).some(b=>f.some(a=>trifft(a,b)))) ? 'Da steht schon etwas' : ''; }
    const z=raeume()[l.ort];
    if(l.wand){ if(s.d.ganzeWand) return ''; const r=wandRecht(s,l);
      if(s.d.flach!==true) for(const f of z.fensterOrte) if(f.seite===l.wand&&kreuzt(r,[f.u-f.b,f.y0,f.u+f.b,f.y1])) return 'Da ist ein Fenster';
      for(const o of z.loch[l.wand]) if(kreuzt(r,o.y0<0?[o.u0-0.16,0,o.u1+0.16,o.y1+(z.haustuer&&z.haustuer.seite===l.wand?0.22:0.52)]:[o.u0,o.y0,o.u1,o.y1])) return o.y0<0?'Da ist eine Tür':'Da ist ein Fenster';
      return liste.some(o=>o!==s&&o.lage.wand===l.wand&&o.lage.ort===l.ort&&!o.d.ganzeWand&&kreuzt(r,wandRecht(o,o.lage))) ? 'Da hängt schon etwas' : ''; }
    const f=formen(s,l), andere=stehend(l.ort,s);
    if(andere.some(o=>formen(o).some(b=>f.some(a=>trifft(a,b))))) return 'Da steht schon etwas';
    if(tuerZonen(z).some(b=>f.some(a=>trifft(a,b)))) return 'Die Tür muss frei bleiben 🚪';
    if(schnell) return '';
    const q=wege(z,[...andere.flatMap(o=>formen(o)),...f]); if(!q.offen) return 'So kommt keiner mehr durch 🐾';
    return mussPlaetze(q,[...andere.map(o=>[o,o.lage]),[s,l]]) ? '' : 'Dein Welpe muss an die Näpfe kommen 🐾'; }

  /* ---------- in die Grenzen schieben: Zimmer, Wand, Tischplatte ---------- */
  function klemme(s,l){ const z=raeume()[ortVon({lage:l})]; l={...l};
    if(l.wand){ const L=wandBreite(z)[l.wand]/2-0.09, [a,b,c,d]=s.d.wandmass; if(s.d.ganzeWand) l.u=0; else l.u=klemm(l.u,-L-a,L-c); l.y = s.d.festeHoehe ? s.d.start.y??s.d.hoehe : klemm(l.y,0.2-b,z.HOCH-0.12-d); return l; }
    if(l.auf){ const [x,zz,w,d,y]=alle[l.auf].d.ablage[0], k=weite(form({x:0,z:0,w:l.w},s.d.koerper[0])); l.x=klemm(l.x,x-w/2+k[0]*0.8,x+w/2-k[0]*0.8); l.z=klemm(l.z,zz-d/2+k[1]*0.8,zz+d/2-k[1]*0.8); l.y=y; return l; }
    if(l.sims) return l;
    const fs=s.d.teppich?[teppichForm(s,l)]:formen(s,l), hoch=s.d.hoch??0; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const f of fs){ const [a,b]=weite(f); x0=Math.min(x0,f.x-a); x1=Math.max(x1,f.x+a); z0=Math.min(z0,f.z-b); z1=Math.max(z1,f.z+b); }
    const M={links:0.01,rechts:0.01,hinten:0.01,vorne:0.01};
    for(let i=0;i<2;i++){ const X0=-z.B+M.links, X1=z.B-M.rechts, Z0=-z.T+M.hinten, Z1=z.T-M.vorne, dx=x1-x0>X1-X0?(X0+X1-x0-x1)/2:Math.max(X0-x0,Math.min(0,X1-x1)), dz=z1-z0>Z1-Z0?(Z0+Z1-z0-z1)/2:Math.max(Z0-z0,Math.min(0,Z1-z1)); l.x+=dx; x0+=dx; x1+=dx; l.z+=dz; z0+=dz; z1+=dz;
      for(const f of z.fensterOrte){ const [a,b]={hinten:[x0,x1],vorne:[-x1,-x0],links:[-z1,-z0],rechts:[z0,z1]}[f.seite]; if(hoch>f.y0&&a<f.u+f.b&&b>f.u-f.b) M[f.seite]=0.24; } }      // Hohes steht vor dem Vorhang, nicht darin
    return l; }
  /* der nächste Fleck, an den es passt, oder null */
  function naechste(s,l,weit=0.9){ l=klemme(s,l); if(!passt(s,l)) return l; let voll=0; const wand=!!l.wand;
    for(let d=0.06;d<=weit;d+=0.06) for(let i=0,n=Math.max(8,d*36|0);i<n;i++){ const a=i/n*Math.PI*2, p=klemme(s, wand ? {...l,u:l.u+Math.sin(a)*d,y:l.y+Math.cos(a)*d} : {...l,x:l.x+Math.sin(a)*d,z:l.z+Math.cos(a)*d}); if(l.sims&&d>0.5) return null; if(passt(s,p,true)) continue; if(!passt(s,p)) return p; if(++voll>40) return null; } return null; }

  /* gespeichert wird nur, was nicht mehr am Anfangsplatz steht */
  function merke(){ spiegel.length=0; for(const s of liste) if(s.spiegel) spiegel.push(s.id); for(const s of liste){ const l=s.lage, a=s.d.start; if(['ort','x','z','w','auf','y','wand','u','sims','lager'].every(k=>typeof l[k]==='number'&&typeof a[k]==='number' ? Math.abs(l[k]-a[k])<0.002 : l[k]===a[k])) { delete gemerkt[s.id]; continue; }
      for(const k in l) if(typeof l[k]==='number') l[k]=rund(l[k]); gemerkt[s.id]={...l}; } }
  return {alle, liste, dazu, sammle, eckig, spiegle, hol, umbauen, vergiss, setze, ordne, richteEin, bei, ortVon, inhalt, amBoden, formen, teppichForm, passt, klemme, naechste, merke, abstand};
}
