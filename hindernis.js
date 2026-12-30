// Üben an Hindernissen: im Moment nur die Stoffröhre im Wohnzimmer (Nisi, 30.12.). Nur Rechnen, wie tricks.js. Der Agility-Park (Paket 11) soll dieselben Zahlen weiterbenutzen: hund.agility = {roehre:{k: Können 0..1, f: Frische, am, bis, n, gut}}
const klemm = v => Math.max(0, Math.min(1, v)), H = 3.6e6;
export const HINDERNISSE = {roehre:{name:'Stoffröhre'}};
/* je: so viel bringt ein frischer, gelungener Lauf · daneben: Anteil, wenn er sich nicht traut · kostet, sackt, matt: wie bei den Tricks, nach fünf Läufen muss es vier Stunden sacken. Laufen darf er trotzdem, es zählt dann nur nicht
   drinnen: Weiter kommt er zu Hause nicht (Nisi: ein bisschen üben), den Rest lernt er im Agility-Park. Bei zweimal am Tag dauert es bis dahin gut drei Tage */
export const UEBEN = {je:0.032, daneben:0.4, kostet:0.17, matt:0.2, sackt:4, drinnen:0.5, kraft:0.012};
const leer = () => ({k:0, f:1, am:0, bis:0, n:0, gut:0});
export const kann = (hund,id) => hund.agility[id]?.k||0;
export const mussSacken = (hund,id,jetzt=Date.now()) => (hund.agility[id]?.bis||0)>jetzt;
export const traut = (hund,id) => Math.max(0.1, Math.min(0.97, 0.34+1.05*kann(hund,id)+0.10*hund.zustand.bindung));      // so wahrscheinlich läuft er wirklich durch
export const stand_ = (hund,id) => { const k=kann(hund,id); return k<0.12?'ganz neu':k<0.30?'übt noch':k<UEBEN.drinnen-0.001?'klappt oft':'klappt gut'; };
/* nach einem Lauf. Gibt zurück, was dazukam und ob es drinnen jetzt nicht mehr besser wird */
export function lief(hund,id,klappt,jetzt=Date.now()){ const t=hund.agility[id]??=leer(), war=t.k, zaehlt=!mussSacken(hund,id,jetzt), f=klemm(t.f+Math.max(0,jetzt-t.am)/H/UEBEN.sackt);
  if(zaehlt){ t.k=Math.max(war, Math.min(UEBEN.drinnen, war+UEBEN.je*f*(0.75+0.05*hund.werte.lernfreude)*(klappt?1:UEBEN.daneben))); t.f=Math.max(0,f-UEBEN.kostet); t.am=jetzt; if(t.f<UEBEN.matt) t.bis=jetzt+(1-t.f)*UEBEN.sackt*H; }
  t.n++; if(klappt) t.gut++; hund.zustand.energie=klemm(hund.zustand.energie-UEBEN.kraft); return {plus:t.k-war, voll:war<UEBEN.drinnen-0.001&&t.k>=UEBEN.drinnen-0.001, sackt:zaehlt&&t.bis>jetzt, zaehlt}; }
export function agilityAus(roh){ const r={}, jetzt=Date.now(), z=(v,s)=>Number.isFinite(v)?v:s; for(const id in HINDERNISSE){ const t=roh?.[id]; if(!t||typeof t!=='object') continue; r[id]={k:klemm(z(t.k,0)), f:klemm(z(t.f,1)), am:Math.min(jetzt,z(t.am,0)), bis:Math.max(0,Math.min(jetzt+UEBEN.sackt*H,z(t.bis,0))), n:Math.max(0,z(t.n,0)|0), gut:Math.max(0,z(t.gut,0)|0)}; } return r; }
