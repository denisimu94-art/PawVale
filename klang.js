// Selbst gerechnete Geräusche (Nisi, 29.12.: Pfoten auf dem Teppich und Schütteln). Jede Funktion gibt die Töne als Zahlenreihe zurück, laute.js macht daraus Tonspeicher.
// Von jedem Geräusch gibt es mehrere Fassungen, damit nicht jeder Schritt gleich klingt.
const W=Math.random, zw=(a,b)=>a+W()*(b-a);
/* Bandpass: lässt nur die Töne um f herum durch, g: je größer, desto schmaler */
function band(x,f,g,R){ const w=2*Math.PI*f/R, a=Math.sin(w)/(2*g), b0=a/(1+a), a1=-2*Math.cos(w)/(1+a), a2=(1-a)/(1+a), y=new Float32Array(x.length); let x1=0,x2=0,y1=0,y2=0; for(let i=0;i<x.length;i++){ const v=b0*(x[i]-x2)-a1*y1-a2*y2; x2=x1; x1=x[i]; y2=y1; y1=v; y[i]=v; } return y; }
const leer=(s,R)=>new Float32Array(s*R|0), rausch=(s,R)=>leer(s,R).map(()=>W()*2-1);
function misch(z,x,laut,ab=0){ for(let i=0;i<x.length&&i+ab<z.length;i++) z[i+ab]+=x[i]*laut; return z; }
/* abklingender Ton: f von..bis, tau: so schnell wird er leise */
function ton(s,R,f0,f1,tau,an=0.0006){ const y=leer(s,R); let p=W()*6; for(let i=0;i<y.length;i++){ const t=i/R; p+=2*Math.PI*(f1+(f0-f1)*Math.exp(-t/tau/0.8))/R; y[i]=Math.sin(p)*Math.exp(-t/tau)*Math.min(1,t/an); } return y; }
const huelle=(x,R,an,tau)=>x.map((v,i)=>v*Math.min(1,i/R/an)*Math.exp(-Math.max(0,i/R-an)/tau));
function gleich(x,spitze){ let m=0; for(const v of x) m=Math.max(m,Math.abs(v)); const n=Math.min(200,x.length); return x.map((v,i)=>v/m*spitze*Math.min(1,(x.length-i)/n)); }

/* Handylautsprecher geben unter etwa 400 Hz kaum etwas wieder: Was man dort hören soll, muss höher liegen.
   Eine Pfote auf dem Teppich: der Ballen dumpf, dazu der Stoff. Holz, Fliesen und Wassertropfen klangen gerechnet nicht echt genug (Nisi, 29.12.), dafür sucht sie Aufnahmen */
export function tritt(R){ const z=leer(0.12,R); misch(z,ton(0.10,R,150*zw(0.92,1.1),85,0.017),1); misch(z,huelle(band(rausch(0.06,R),zw(480,700),0.9,R),R,0.001,0.009),1.1); misch(z,huelle(band(rausch(0.10,R),720*zw(0.85,1.15),0.8,R),R,0.006,0.022),1.3); return gleich(z,0.8*zw(0.8,1)); }

/* Einmal Schütteln: das Fell wischt durch die Luft, die Ohren schlagen an den Kopf. nass: schwerer, es klatscht und zischt */
export function schlag(nass,R){ const z=leer(0.13,R); misch(z,huelle(band(rausch(0.13,R),zw(520,760),0.7,R),R,0.014,0.026),1.5); misch(z,huelle(band(rausch(0.13,R),zw(1500,2100),0.8,R),R,0.010,0.018),nass?1.0:0.7);
  for(const ab of [0.012,zw(0.020,0.030)]){ const i=ab*R|0; misch(z,ton(0.06,R,zw(180,230),130,0.013),nass?0.75:0.55,i); misch(z,huelle(band(rausch(0.03,R),zw(900,1300),1.2,R),R,0.0006,0.006),nass?1.3:0.9,i); }
  if(nass) misch(z,huelle(band(rausch(0.13,R),zw(4200,6200),0.9,R).map(v=>v*(W()<0.25?2.2:0.5)),R,0.008,0.030),0.9); return gleich(z,0.8); }
