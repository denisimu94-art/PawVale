// Spaziergang (Paket 8): alle Regeln und Zahlen. Nur Rechnen, keine Bilder.
// Karte zum Einzeichnen: karte.js · der Weg draußen: landschaft.js · was dort passiert: spaziergang.js · die Spielwiese: spielwiese.js. Nach Änderungen an Zahlen `pruefen.py spaziergang` rechnen lassen.
import {keineLust, schmutzig, tag} from './stand.js';
import {NACHBARN} from './klassen.js';
import {LECKERLI, SPIELZEUG, TASCHE, dabei, vorrat} from './waren.js';

const klemm = (v,a=0,b=1) => Math.max(a, Math.min(b, v)), H = 3.6e6, MIN = 60000;
const zahl = (v,sonst=0) => Number.isFinite(v) ? v : sonst;
/* Zufall, der bei gleicher Saat immer gleich ist (Tages-Hunde, Bäume am Weg) */
export const wuerfelAus = saat => { let z=typeof saat==='string' ? [...saat].reduce((s,c)=>(s*31+c.charCodeAt(0))%2147483647,7) : Math.floor(saat); z=Math.abs(z)%2147483646+1; for(let i=0;i<3;i++) z=z*48271%2147483647; return () => (z=z*48271%2147483647)/2147483647; };

/* pause: Minuten nach jedem Spaziergang, je Hund, nach der Uhr · jeAusdauer: so viele Meter schafft er ausgeruht je Punkt Ausdauer (Labrador 7: 420) · rest: so viel Energie bleibt ihm immer · kraft: so viel kostet die längste Runde · kurz: kürzer lohnt sich nicht
   durst, hunger: kommt auf der längsten Runde zu dem dazu, was sowieso vergeht · laune: so viel steigt sie dabei. Danach ist er schmutzig, und davon sinkt sie zu Hause bald wieder, bis er gebadet ist */
export const GASSI = {pause:30, jeAusdauer:60, rest:0.15, kraft:0.75, kurz:80, durst:0.14, hunger:0.08, laune:0.18};
export const ganz = hund => GASSI.jeAusdauer*klemm(zahl(hund.werte?.ausdauer,5),1,10);
/* So weit kommt er gerade, in Metern: hängt an Ausdauer (Rasse) und Energie (ausgeruht oder müde) */
export const reichweite = hund => ganz(hund)*klemm((hund.zustand.energie-GASSI.rest)/GASSI.kraft);
export const pauseRest = (hund,jetzt=Date.now()) => Math.max(0, Math.ceil(((hund.gassi?.bis||0)-jetzt)/MIN));      // Minuten
/* Warum er gerade nicht mitkommt, '' = er kommt mit. Der Rest vom Satz, davor steht sein Name */
export const bleibtDa = (hund,jetzt=Date.now()) => { const r=pauseRest(hund,jetzt); return keineLust(hund) || (r ? `ruht sich noch ${r} Min. aus` : reichweite(hund)<GASSI.kurz ? 'ist zu müde für eine Runde' : ''); };
/* Bild für Bild, m Meter von `gesamt`: So stimmt alles, auch wenn die App mittendrin zugeht. Die Pause rückt dabei mit */
export function laeuftWeiter(hund, m, gesamt, jetzt=Date.now()){ const z=hund.zustand, u=m/ganz(hund); z.energie=klemm(z.energie-u*GASSI.kraft, Math.min(z.energie,0.05)); z.durst=klemm(z.durst+u*GASSI.durst); z.hunger=klemm(z.hunger+u*GASSI.hunger); z.laune=klemm(z.laune+u*GASSI.laune*Math.min(1,1.3-z.laune)); if(gesamt>0) schmutzig(hund,'spaziergang',m/gesamt); hund.gassi.bis=jetzt+GASSI.pause*MIN; }

/* ---------- Die Karte: 340 × 300 Einheiten, MASS Meter je Einheit ---------- */
export const KARTE = {b:340, h:300, mass:0.8, heim:{x:172,y:258}, fang:22};      // fang: so nah muss die Linie an einem Ort vorbei
/* bald: steht auf der Karte, ist aber noch blass */
export const ORTE = {
  spielwiese:{name:'Spielwiese',   x:62,  y:186},
  boutique:  {name:'Boutique',     x:282, y:208, bald:true},
  tierheim:  {name:'Tierheim',     x:284, y:92,  bald:true},
  frisbee:   {name:'Frisbee-Wiese',x:62,  y:70,  bald:true},
  agility:   {name:'Agility-Park', x:174, y:48,  bald:true},
};
export const TEICH = {x:172, y:150, rx:36, ry:23};
/* Wie es dort aussieht, 0..1 je Gegend: im Dorf stehen Häuser, im Wald Bäume, am Teich gibt es mehr Pfützen */
const nah = (x,y,px,py,r) => klemm(1.25-Math.hypot(x-px,y-py)/r);
export const gegend = (x,y) => { const dorf=Math.max(nah(x,y,262,232,66),nah(x,y,172,268,40)), wald=Math.max(nah(x,y,100,30,64),nah(x,y,24,126,56),nah(x,y,246,142,44)), wasser=nah(x,y,TEICH.x,TEICH.y,62); return {dorf, wald:wald*(1-dorf), wasser:wasser*(1-dorf), wiese:klemm(1-Math.max(dorf,wald,wasser))}; };

const weit = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export const linie = P => P.reduce((s,p,i)=>i?s+weit(P[i-1],p):0,0);
/* Punkt auf der Karte halten und nicht durch den Teich */
export function aufKarte(p){ let x=klemm(p.x,14,KARTE.b-14), y=klemm(p.y,14,KARTE.h-14); const a=(x-TEICH.x)/(TEICH.rx+9), b=(y-TEICH.y)/(TEICH.ry+9), r=Math.hypot(a,b); if(r<1){ const k=1/Math.max(r,0.05); x=TEICH.x+(x-TEICH.x)*k; y=TEICH.y+(y-TEICH.y)*k; } return {x,y}; }
/* Der Rest nach Hause geht immer von selbst, um den Teich herum */
export function heimweg(p){ const H0=KARTE.heim, n=Math.max(1,Math.round(weit(p,H0)/8)); return Array.from({length:n},(_,i)=>{ const u=(i+1)/n; return i===n-1 ? {...H0} : aufKarte({x:p.x+(H0.x-p.x)*u, y:p.y+(H0.y-p.y)*u}); }); }
export const runde = P => P.length<2 ? [...P] : [...P, ...heimweg(P[P.length-1])];
export const meter = P => linie(P)*KARTE.mass;

/* Einzeichnen: hält die Linie fest und lässt sie nur so weit, dass er auch noch nach Hause kommt. zieh(p) gibt zurück, ob es weiterging */
export function zeichnung(hoechstens){ let P=[{...KARTE.heim}]; const max=hoechstens/KARTE.mass; let voll=false;
  const passt=l=>linie(l)+linie([l[l.length-1],...heimweg(l[l.length-1])])<=max;
  return {
    beginne(p){ if(P.length>1&&weit(P[P.length-1],p)<26) return; P=[{...KARTE.heim}]; voll=false; },      // am Ende der Linie geht es weiter, sonst fängt sie neu an
    zieh(roh){ const ziel=aufKarte(roh); let e=P[P.length-1], d=weit(e,ziel), ging=false; voll=false; while(d>=4){ const k=Math.min(1,6/d), p=aufKarte({x:e.x+(ziel.x-e.x)*k, y:e.y+(ziel.y-e.y)*k}); if(weit(p,e)<0.5) break; if(!passt([...P,p])){ voll=true; break; } P.push(p); e=p; ging=true; const n=weit(e,ziel); if(n>=d) break; d=n; } return ging; },
    leer(){ P=[{...KARTE.heim}]; voll=false; }, get punkte(){ return P; }, get voll(){ return voll; }, get da(){ return P.length>3; }, get ganz(){ return P.length>3?runde(P):[]; }, get meter(){ return P.length>3?meter(runde(P)):0; } }; }

/* Aus der Linie wird ein Weg: Punkte im Abstand von einem Meter, weich, mit höchstens so engen Kurven, wie der Gehweg verträgt.
   {n: Meter, x[], z[], w[]: wo der Weg ist und wohin er zeigt (auch ein Stück davor und danach, `vor`), karte[]: wo man dabei auf der Karte ist, halt: {spielwiese: Meter}} */
export const VOR = 24, NACH = 72, KURVE = 1/15;
export function wegAus(P){
  const roh=[], L=linie(P)*KARTE.mass, n=Math.max(2,Math.round(L)); { let i=1, s=0, a=P[0]; const je=L/n/KARTE.mass; roh.push({...a}); for(let k=1;k<n;k++){ const ziel=k*je; while(i<P.length-1&&s+weit(P[i-1],P[i])<ziel){ s+=weit(P[i-1],P[i]); i++; } const u=klemm((ziel-s)/(weit(P[i-1],P[i])||1)); roh.push({x:P[i-1].x+(P[i].x-P[i-1].x)*u, y:P[i-1].y+(P[i].y-P[i-1].y)*u}); } roh.push({...P[P.length-1]}); }
  const g=[]; for(let i=0;i<=n;i++){ let sx=0, sy=0, sg=0; for(let k=-14;k<=14;k++){ const q=roh[klemm(i+k,0,n)], f=Math.exp(-k*k/70); sx+=q.x*f; sy+=q.y*f; sg+=f; } g.push({x:sx/sg,y:sy/sg}); }
  const richt=[]; for(let i=0;i<n;i++) richt.push(Math.atan2(g[i+1].x-g[i].x,g[i+1].y-g[i].y));
  const w=[]; let th=richt[Math.min(4,n-1)]; const dreh=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)); let v=0; for(let i=-VOR;i<=n+NACH;i++){ if(i>=0){ const soll=klemm(dreh(richt[klemm(i+3,0,n-1)],th)*0.30,-KURVE,KURVE); v+=klemm(soll-v,-0.012,0.012); if(i>n-4) v*=0.8; th+=v; } w.push(th); }      // v: die Kurve fängt sanft an und hört sanft auf
  const x=[0], z=[0]; for(let i=1;i<w.length;i++){ x.push(x[i-1]+Math.sin(w[i-1])); z.push(z[i-1]+Math.cos(w[i-1])); } const x0=x[VOR], z0=z[VOR]; for(let i=0;i<x.length;i++){ x[i]-=x0; z[i]-=z0; }
  const halt={}; for(const id in ORTE){ let best=1e9, bi=0; roh.forEach((q,i)=>{ const d=weit(q,ORTE[id]); if(d<best){ best=d; bi=i; } }); if(best<=KARTE.fang) halt[id]=bi; }
  return {n, x, z, w, karte:roh, halt}; }
export const besucht = P => { const l=runde(P), aus=[]; for(const id in ORTE) if(l.some((q,i)=>{ if(weit(q,ORTE[id])<=KARTE.fang) return true; const p=l[i-1]; if(!p) return false; const m={x:(p.x+q.x)/2,y:(p.y+q.y)/2}; return weit(m,ORTE[id])<=KARTE.fang; })) aus.push(id); return aus; };
/* Ort auf dem Weg: s Meter weit, q Meter rechts von der Mitte */
export function stelle(W,s,q=0){ const i=klemm(s+VOR,0,W.x.length-1.001), k=Math.floor(i), u=i-k, w=W.w[k]+(W.w[Math.min(k+1,W.w.length-1)]-W.w[k])*u; return {x:W.x[k]+(W.x[k+1]-W.x[k])*u-Math.cos(w)*q, z:W.z[k]+(W.z[k+1]-W.z[k])*u+Math.sin(w)*q, w}; }
/* umgekehrt: wie weit auf dem Weg und wie weit daneben ist der Punkt? ungefaehr: wo er im letzten Bild war */
export function woAuf(W,p,ungefaehr){ let best=1e9, bi=0; const a=klemm(Math.floor(ungefaehr)+VOR-7,0,W.x.length-2), b=Math.min(W.x.length-2,a+15); for(let i=a;i<=b;i++){ const d=(p.x-W.x[i])**2+(p.z-W.z[i])**2; if(d<best){ best=d; bi=i; } } const w=W.w[bi], dx=p.x-W.x[bi], dz=p.z-W.z[bi], q=-dx*Math.cos(w)+dz*Math.sin(w), kurve=(W.w[Math.min(bi+1,W.w.length-1)]-W.w[Math.max(0,bi-1)])/2; return {s:bi-VOR+(dx*Math.sin(w)+dz*Math.cos(w))/(1+kurve*q), q, w}; }      // innen in der Kurve ist ein Meter Weg kürzer

/* ---------- Geschenkboxen: Sie liegen nicht einfach immer da. Auf Vorrat drei, alle fünf Stunden kommt eine dazu, für alle Hunde zusammen. Mehr Runden bringen also nicht mehr Münzen ---------- */
export const KISTEN = {vorrat:3, stunden:5, abstand:95, muenzen:[3,9], leckerli:0.40, glueck:0.0009, geschenk:{keks:[0.55,2], kaese:[0.30,1], lachs:[0.15,1]}};      // abstand: höchstens eine je so viele Meter · muenzen: von bis · leckerli: so oft sind Leckerli darin statt Münzen · glueck: siehe spezialChance
export const kisten = (haus,jetzt=Date.now()) => Math.min(KISTEN.vorrat, haus.kisten.n+Math.floor(Math.max(0,jetzt-haus.kisten.am)/H/KISTEN.stunden));
export function nimmKiste(haus,jetzt=Date.now()){ const k=haus.kisten, n=kisten(haus,jetzt); if(n<1) return false; k.am = n>=KISTEN.vorrat ? jetzt : k.am+Math.floor(Math.max(0,jetzt-k.am)/H/KISTEN.stunden)*KISTEN.stunden*H; k.n=n-1; return true; }
/* Spezial-Spielzeug (Nisi, 30.12.) gibt es nur hier. Die Chance wächst mit jeder Box ohne Fund, darum dauert es nie ewig */
export const SPEZIAL = Object.keys(SPIELZEUG).filter(id=>SPIELZEUG[id].fund);
export const fehltNoch = haus => SPEZIAL.filter(id=>!vorrat(haus,'spielzeug',id));
export const spezialChance = haus => fehltNoch(haus).length ? klemm(KISTEN.glueck*(haus.fund.seit+1)) : 0;
/* macht eine Box auf und trägt alles ein. {art:'spielzeug', id} · {art:'leckerli', id, zahl, glas: wie viele davon ins Glas gingen} · {art:'muenzen', zahl} */
export function machAuf(haus,w=Math.random){ if(w()<spezialChance(haus)){ const l=fehltNoch(haus), id=l[w()*l.length|0]; haus.inventar.spielzeug.push(id); haus.fund.seit=0; return {art:'spielzeug', id}; } haus.fund.seit++;
  if(w()<KISTEN.leckerli){ let r=w(), id='keks'; for(const k in KISTEN.geschenk){ r-=KISTEN.geschenk[k][0]; if(r<0){ id=k; break; } } const n=KISTEN.geschenk[id][1], platz=Math.min(n,TASCHE-dabei(haus)); if(platz>0) haus.tasche[id]=(haus.tasche[id]||0)+platz; if(n>platz) haus.inventar.leckerli[id]=vorrat(haus,'leckerli',id)+n-Math.max(0,platz); return {art:'leckerli', id, zahl:n, glas:n-Math.max(0,platz)}; }
  const [a,b]=KISTEN.muenzen, n=a+Math.floor(w()*(b-a+1)); haus.muenzen+=n; return {art:'muenzen', zahl:n}; }
/* Regenbogen-Prisma: ein kleiner Münz-Bonus, wenn er sie draußen fängt */
export const PRISMA = {chance:0.35, amTag:6};
export function prismaFang(haus,w=Math.random){ const f=haus.fund; if(f.tag!==tag()){ f.tag=tag(); f.prisma=0; } if(f.prisma>=PRISMA.amTag||w()>=PRISMA.chance) return 0; f.prisma++; haus.muenzen++; return 1; }
/* Bleibt ein Häufchen liegen, kostet das ein kleines Ordnungsgeld. Halterpunkte kommen erst mit Paket 9 */
export const ORDNUNG = 5;
export function strafe(haus,n=1){ const g=Math.min(haus.muenzen,ORDNUNG*n); haus.muenzen-=g; return g; }

/* ---------- Was unterwegs passiert: einmal vor dem Losgehen ausgewürfelt. s: bei Meter, q: so weit rechts (+) oder links (−) vom Weg ---------- */
export function plane(W, haus, hund, w=Math.random, jetzt=Date.now()){ const L=W.n, aus=[], frei=(s,a=13)=>s>16&&s<L-14&&aus.every(e=>Math.abs(e.s-s)>a)&&Object.values(W.halt).every(h=>Math.abs(h-s)>12), ort=(von,bis,a)=>{ for(let i=0;i<40;i++){ const s=von+w()*(bis-von); if(frei(s,i<25?a:7)) return s; } return null; }, dazu=(art,s,q,mehr)=>{ if(s!==null) aus.push({art,s,q,...mehr}); };
  const nK=Math.min(kisten(haus,jetzt), Math.max(L>=GASSI.kurz?1:0,Math.floor(L/KISTEN.abstand))); for(let i=0;i<nK;i++) dazu('kiste',ort(L*i/nK,L*(i+1)/nK),w()<0.7?1.45+w()*0.45:-(1.55+w()*0.4));
  const G=s=>{ const p=W.karte[klemm(Math.round(s),0,W.n)]; return gegend(p.x,p.y); };
  if(L>=120){ dazu('haufen',ort(L*0.3,L*0.72,10),1.55); }
  const viele=(je,f)=>{ let n=L/je; n=Math.floor(n)+(w()<n%1?1:0); return Array.from({length:n},(_,i)=>f(L*i/n,L*(i+1)/n)); };
  viele(150,(a,b)=>dazu('nachbar',ort(a,b),1.70,{wer:nachbar(haus,hund,aus.filter(e=>e.wer).map(e=>e.wer.name),w)}));
  viele(85,(a,b)=>{ const s=ort(a,b,9); if(s===null) return; if(w()<0.45+0.55*G(s).wasser) dazu('pfuetze',s,-0.5+w()*1.3,{r:0.50+w()*0.22}); });
  viele(150,(a,b)=>dazu('muell',ort(a,b,10),0.7+w()*1.0,{sorte:w()*3|0}));
  return aus.sort((a,b)=>a.s-b.s); }
const passtZu = (hund,n) => n.name.toLowerCase()!==String(hund.name).toLowerCase();
/* Wen trifft man? Wen er schon kennt, etwas öfter. Wer heute auf der Spielwiese ist, sitzt nicht am Weg */
export function nachbar(haus,hund,schon=[],w=Math.random){ const l=NACHBARN.filter(n=>passtZu(hund,n)&&!schon.includes(n.name)&&!(haus.wiese.tag===tag()&&haus.wiese.wer.includes(n.name))), g=l.map(n=>1+4*freund(hund,n.name)), s=g.reduce((a,b)=>a+b,0); let r=w()*s; for(let i=0;i<l.length;i++){ r-=g[i]; if(r<=0) return l[i]; } return l[0]; }

/* ---------- Freundschaften: je Hund, mit den 42 Nachbarn (klassen.js). p 0..1 ----------
   Am Tag zählt jeder nur bis `amTag`: Es braucht viele Treffen, nicht viel Zeit auf einmal. Auf der Wiese bringt gemeinsames Spielen am meisten, unterwegs am Weg ein bisschen */
export const FREUND = {amTag:0.17, hallo:0.05, spiel:0.06, weg:0.05, stufen:[0.001,0.30,0.65,1], worte:['Fremde','Bekannte','Kumpel','Freunde','beste Freunde']};
export const freund = (hund,name) => klemm(zahl(hund.freunde?.[name]?.p));
export const freundStufe = p => FREUND.stufen.filter(g=>p>=g-1e-9).length;      // 0 fremd, 1 bekannt, 2 mag er, 3 Freunde, 4 beste Freunde
/* was: hallo, spiel oder weg. Gibt {p, war, stufe, neu: gerade eine Stufe höher} zurück */
export function befreundet(hund,name,was){ const l=hund.freunde??={}, f=l[name]??={p:0,tag:'',heute:0}, war=f.p; if(f.tag!==tag()){ f.tag=tag(); f.heute=0; } const plus=Math.max(0,Math.min(FREUND[was]||0, FREUND.amTag-f.heute)); f.heute+=plus; f.p=klemm(f.p+plus); if(f.p>0.995) f.p=1; const a=freundStufe(war), b=freundStufe(f.p); return {p:f.p, war, stufe:b, neu:b>a}; }
export const freundeVon = hund => Object.entries(hund.freunde??{}).filter(([,f])=>f.p>0).map(([name,f])=>({...NACHBARN.find(n=>n.name===name), p:f.p, stufe:freundStufe(f.p)})).filter(f=>f.fell).sort((a,b)=>b.p-a.p);

/* ---------- Hundespielwiese: jeden Tag drei andere Hunde. Einmal am Tag ausgesucht und gespeichert, neu laden würfelt nicht neu ----------
   Einer davon ist nach Möglichkeit ein Bekannter, sonst träfe man bei 42 Hunden keinen oft genug wieder. Wer gestern da war, macht heute Pause */
export const WIESE = {hunde:3, bekannt:0.75};
export function wieseHeute(haus,hunde,heute=tag()){ const W=haus.wiese; if(W.tag===heute&&W.wer.length===WIESE.hunde) return W.wer.map(n=>NACHBARN.find(q=>q.name===n)); const w=wuerfelAus('wiese'+heute), gestern=W.wer, aus=[], da=n=>hunde.every(h=>passtZu(h,n))&&!aus.includes(n)&&!aus.some(q=>q.fell===n.fell), p=n=>Math.max(...hunde.map(h=>freund(h,n.name)));
  const zieh=(l,g)=>{ const G=l.map(g), s=G.reduce((a,b)=>a+b,0); let r=w()*s; for(let i=0;i<l.length;i++){ r-=G[i]; if(r<=0){ aus.push(l[i]); return; } } if(l.length) aus.push(l[0]); };
  const eigene=new Set(hunde.map(h=>h.farbe)), alle=NACHBARN.filter(n=>!gestern.includes(n.name)&&!eigene.has(n.fell)), kennt=alle.filter(n=>da(n)&&p(n)>0&&p(n)<1); if(kennt.length&&w()<WIESE.bekannt) zieh(kennt,n=>0.25+p(n)); while(aus.length<WIESE.hunde){ const l=alle.filter(da); zieh(l.length?l:NACHBARN.filter(n=>!aus.includes(n)),()=>1); }
  W.tag=heute; W.wer=aus.map(n=>n.name); return aus; }

/* Draußen wird es Abend wie in echt: 0 Tag bis 1 Abend, nach der Uhr und der Jahreszeit (ungefähr wie in der Mitte von Deutschland). Richtig dunkel wird es nie */
export function abendlicht(d=new Date()){ const tag_=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,1))/864e5, c=Math.cos(2*Math.PI*(tag_+10)/365), unter=18.9-2.65*c, auf=6.9+1.4*c, h=d.getHours()+d.getMinutes()/60, sanft=v=>{ v=klemm(v); return v*v*(3-2*v); }; return h>12 ? sanft((h-unter+0.8)/1.4) : 1-sanft((h-auf+0.7)/1.2); }

/* ---------- Spielzeug für unterwegs: was sie in der Tasche mitnimmt (`haus.beutel`), höchstens BEUTEL Stück. Es bleibt ihres und liegt zu Hause weiter in der Kiste ---------- */
export const BEUTEL = 3;
export const mitnehmbar = haus => Object.keys(SPIELZEUG).filter(id=>!SPIELZEUG[id].moebel&&id!=='kong'&&vorrat(haus,'spielzeug',id)>0);
export const beutel = haus => haus.beutel.filter(id=>mitnehmbar(haus).includes(id)).slice(0,BEUTEL);

/* ---------- Aus einem gespeicherten Stand: Quatsch fliegt raus, zu lange Sperren werden begrenzt ---------- */
export const gassiAus = (roh,jetzt=Date.now()) => ({...(roh&&typeof roh==='object'&&!Array.isArray(roh)?roh:{}), bis:Math.max(0,Math.min(zahl(roh?.bis),jetzt+GASSI.pause*MIN)), mal:Math.max(0,Math.floor(zahl(roh?.mal)))});
export function freundeAus(roh){ const aus={}; if(roh&&typeof roh==='object'&&!Array.isArray(roh)) for(const n of NACHBARN) if(Object.hasOwn(roh,n.name)&&Number.isFinite(roh[n.name]?.p)){ const f=roh[n.name]; aus[n.name]={p:klemm(f.p), tag:String(f.tag??''), heute:Math.max(0,zahl(f.heute))}; } return aus; }
export function draussenAus(h,jetzt=Date.now()){ h.kisten={n:klemm(Math.floor(zahl(h.kisten?.n,KISTEN.vorrat)),0,KISTEN.vorrat), am:Math.max(0,Math.min(zahl(h.kisten?.am),jetzt))}; h.fund={seit:Math.max(0,Math.floor(zahl(h.fund?.seit))), tag:String(h.fund?.tag??''), prisma:Math.max(0,Math.floor(zahl(h.fund?.prisma)))};
  const wer=Array.isArray(h.wiese?.wer)?h.wiese.wer.filter(n=>NACHBARN.some(q=>q.name===n)).slice(0,WIESE.hunde):[]; h.wiese={tag:String(h.wiese?.tag??''), wer}; h.beutel=[...new Set((Array.isArray(h.beutel)?h.beutel:['ball']).filter(id=>typeof id==='string'))].slice(0,BEUTEL); }
export {LECKERLI, NACHBARN};
/* ein Herz, das sich mit der Freundschaft füllt */
let herzNr=0;
export const herzBild = p => { const y=(27.5-24*klemm(p)).toFixed(1), d='M16 27.500C3 18.500 3 5.500 10 5.500c3 0 5 2 6 4.200 1-2.200 3-4.200 6-4.200 7 0 7 13-6 22z', id='hb'+(herzNr++); return `<svg class="herzchen" viewBox="0 0 32 32" aria-hidden="true"><clipPath id="${id}"><path d="M0 ${y}H32V32H0z"/></clipPath><path d="${d}" fill="#f1dfcb"/><path d="${d}" fill="#e8867c" clip-path="url(#${id})"/></svg>`; };
