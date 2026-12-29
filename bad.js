// Das Badezimmer, mit dem Pflegeschrank für den Hund (Bürste, Kamm, Shampoo)
import {fertig,rbox,zyl,kugel,ring,dreh,schlauch,bild,wuerfel,weben} from './bau.js';
import {wanneEinbauen,abfluss} from './wanne.js';
import {werk,fliesen,fleck,teppich,front,griff,korb,topfpflanze,HOLZ,HOLZ_H,HOLZ_D,CREME,PFIRSICH,ROSE,SALBEI,BLAU,GOLD,TON,WEISS} from './werk.js';

const B=2.6, T=2.4, METALL=0xc6ced2;

export function baueBad(scene){
  const W = werk(scene, B, T, 0xf8f0e2, {sockel:0xb3cab8, sockelH:1.12});
  const {fenster} = W;
  W.boden(fliesen('#ecd3b8','#fbf0df','#d8c0a4',4), [0.72,0.72], 0.32);
  fenster('hinten', 0.15, 1.92, 1.6, 1.0, {vorhang:true, sprossen:[1,0]});
  fenster('rechts', 1.30, 1.90, 0.9, 1.0, {vorhang:false, sprossen:[0,1]});
  const tW=W.tuer('links', -1.12, 'wohnen', {wand:'#f3e8d6', boden:'#b98455', sockel:'#9db592'});
  W.schliessen(); W.sonnenfleck('hinten', 0.15, 1.92, 1.6, 1.0, {staerke:0.34, sprossen:[1,0], lang:0.85});
  fertig();
  return {...W, spawn:{x:-B+0.95, z:tW.z, w:Math.PI/2, sw:0.32}, tueren:[{...tW,nach:'wohnen'}]};
}

const Q=Math.PI/2;

export const STUECKE = {
  /* ---------- Badewanne auf goldenen Füßen ---------- */
  badewanne:{name:'Badewanne', start:{x:0.15,z:-1.72,w:0}, koerper:[[-0.07,0,2.10,1.0]], hoch:1.05, tipp:[{art:'wanne', box:[-1.0,0,-0.5,1.0,0.72,0.5]}], bau(t,G){ const sx=1.72, sz=0.86;
    t(dreh([[0,0.17],[0.33,0.18],[0.45,0.27],[0.52,0.50],[0.55,0.635],[0.565,0.66],[0.555,0.678],[0.525,0.672],[0.50,0.64],[0.455,0.45],[0.39,0.30],[0.28,0.255],[0,0.25]],56), WEISS, {s:[sx,1,sz], m:'glanz'});
    for(const a of [-1,1]) for(const b of [-1,1]){ const px=a*0.62, pz=b*0.23; t(schlauch([[px*0.90,0.29,pz*0.9],[px*1.02,0.20,pz*1.1],[px*0.99,0.09,pz],[px*1.05,0.03,pz*1.08]],0.032,14,8), GOLD, {m:'glanz'}); t(kugel(0.046,12,9), GOLD, {p:[px*1.05,0.035,pz*1.08], s:[1,0.75,1], m:'glanz'}); }
    t(rbox(0.20,0.026,0.98,0.010), HOLZ_H, {p:[0.62,0.700,0]}); t(zyl(0.036,0.036,0.085,18), CREME, {p:[0.62,0.755,-0.16]}); t(kugel(0.013,8,8), 0xffc46a, {p:[0.62,0.815,-0.16], s:[0.8,1.6,0.8], m:'glanz'}); t(rbox(0.085,0.034,0.055,0.016), 0xf2a9bd, {p:[0.62,0.73,0.15], m:'glanz'});
    t(zyl(0.018,0.022,0.86,12), GOLD, {p:[-1.08,0.43,-0.10], m:'glanz'}); t(zyl(0.06,0.07,0.025,22), GOLD, {p:[-1.08,0.012,-0.10], m:'glanz'}); t(schlauch([[-1.08,0.85,-0.10],[-1.07,0.99,-0.09],[-0.95,1.02,-0.06],[-0.86,0.90,-0.03]],0.019,20,8), GOLD, {m:'glanz'}); for(const a of [-1,1]) t(kugel(0.027,12,9), WEISS, {p:[-1.08+a*0.065,0.82,-0.10], m:'glanz'}); t(zyl(0.009,0.009,0.14,8), GOLD, {p:[-1.08,0.82,-0.10], r:[0,0,Math.PI/2], m:'glanz'});
    abfluss(t); wanneEinbauen(G); fleck(0,0,2.4,1.5); }},      // Wasser, Schaum, Ente und Stöpsel: wanne.js
  teppich_bad:{name:'Badteppich', start:{x:-0.10,z:0.35,w:0}, teppich:{w:1.75,d:1.75,y:0.018,rundF:true}, plaetze:[{art:'teppich', vor:[-0.05,0.20], w:-0.4}], bau(){
    const tex=bild(1024,1024,(c)=>{ const w=512, m=w/2; c.scale(2,2); const k=(r,f)=>{ c.fillStyle=f; c.beginPath(); c.arc(m,m,r,0,7); c.fill(); }; c.fillStyle='#9db592'; c.fillRect(0,0,w,w); k(256,'#9db592'); k(226,'#f6ecd8'); k(150,'#ecb497'); k(134,'#f6ecd8'); for(let i=0;i<12;i++){ const a=i/12*6.283; c.fillStyle=i%2?'#e39b72':'#d98a6c'; for(let q=0;q<5;q++){ const b=q*1.257; c.beginPath(); c.arc(m+Math.cos(a)*188+Math.cos(b)*11,m+Math.sin(a)*188+Math.sin(b)*11,8.5,0,7); c.fill(); } c.fillStyle='#f7d58a'; c.beginPath(); c.arc(m+Math.cos(a)*188,m+Math.sin(a)*188,6,0,7); c.fill(); } for(let i=0;i<6;i++){ const a=i/6*6.283; c.fillStyle='#dd8d70'; c.beginPath(); c.ellipse(m+Math.cos(a)*52,m+Math.sin(a)*52,42,28,a,0,7); c.fill(); } k(24,'#f4cd7c'); weben(c,w,w,'flor',0.52); });
    teppich(1.75,1.75,tex,0.018,0x8ba381,true); }},

  /* ---------- Waschtisch und Spiegel ---------- */
  waschtisch:{name:'Waschtisch', start:{x:B-0.29,z:0.30,w:-Q}, koerper:[[0,0,1.14,0.56]], hoch:0.97, bau(t){
    for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.06,0.13,0.06,0.012), HOLZ_D, {p:[a*0.44,0.065,b*0.18]}); t(rbox(1.04,0.56,0.48,0.014), HOLZ_H, {p:[0,0.41,0]}); t(rbox(1.12,0.05,0.54,0.016), WEISS, {p:[0,0.715,0], m:'glanz'}); for(const a of [-1,1]){ front(t,a*0.255,0.41,0.252,0.47,0.46); griff(t,a*0.06,0.41,0.285); }
    t(dreh([[0,0],[0.13,0],[0.225,0.085],[0.24,0.115],[0.225,0.12],[0.20,0.095],[0.11,0.03],[0,0.025]],40), WEISS, {p:[0,0.74,0.03], s:[1.15,1,0.85], m:'glanz'}); t(schlauch([[0,0.74,-0.20],[0,0.92,-0.20],[0,0.965,-0.13],[0,0.90,-0.06]],0.016,18,8), GOLD, {m:'glanz'}); for(const a of [-1,1]) t(kugel(0.023,10,8), GOLD, {p:[a*0.09,0.768,-0.20], m:'glanz'});
    t(zyl(0.038,0.034,0.09,18), BLAU, {p:[-0.40,0.785,-0.08], m:'glanz'}); for(const [dx,f,k] of [[-0.012,ROSE,0.2],[0.014,SALBEI,-0.22]]){ t(zyl(0.006,0.006,0.15,6), f, {p:[-0.40+dx,0.85,-0.08], r:[0,0,k]}); } t(zyl(0.042,0.045,0.12,18), PFIRSICH, {p:[0.40,0.80,-0.08], m:'glanz'}); t(rbox(0.02,0.015,0.06,0.005), GOLD, {p:[0.40,0.895,-0.06], m:'glanz'}); t(zyl(0.008,0.008,0.04,8), GOLD, {p:[0.40,0.875,-0.08], m:'glanz'});
    fleck(0,0.05,1.6,1.0); }},
  spiegel:{name:'Spiegel', start:{wand:'rechts',u:0.30,y:1.62}, wandmass:[-0.32,-0.41,0.32,0.41], bau(q){ q(ring(0.31,0.032,56,10), HOLZ_H, {p:[0,0,0.045], s:[0.92,1.18,1]}); q(zyl(0.305,0.305,0.012,56), 0xd3e6ea, {p:[0,0,0.032], r:[Math.PI/2,0,0], s:[0.92,1,1.18], m:'glanz'}); for(const [a,l] of [[-0.10,0.30],[-0.03,0.20]]) q(rbox(0.022,l,0.004,0.001), WEISS, {p:[a,0.08,0.041], r:[0,0,-0.6]}); }},

  toilette:{name:'Toilette', start:{x:B-0.40,z:-1.02,w:-Q}, koerper:[[0,0,0.52,0.74]], hoch:0.87, tipp:[{art:'toilette', box:[-0.26,0,-0.37,0.26,0.87,0.33], sitze:[[0,0.74],[-0.35,0.68],[0.35,0.68]].map(steh=>({steh, pose:{x:0,z:0.12,w:0,haltung:'sitzt',sitz:0.396,knie:1}}))}], bau(t){ t(rbox(0.44,0.40,0.17,0.04,3), WEISS, {p:[0,0.62,-0.27], m:'glanz'}); t(rbox(0.47,0.045,0.20,0.018), WEISS, {p:[0,0.835,-0.27], m:'glanz'}); t(dreh([[0,0],[0.13,0],[0.145,0.03],[0.105,0.10],[0.13,0.20],[0.205,0.31],[0.215,0.355],[0.18,0.365],[0,0.34]],40), WEISS, {p:[0,0,0.05], s:[0.95,1,1.2], m:'glanz'}); t(rbox(0.23,0.34,0.20,0.04), WEISS, {p:[0,0.21,-0.16], m:'glanz'}); t(zyl(0.212,0.212,0.026,44), HOLZ_H, {p:[0,0.383,0.05], s:[0.95,1,1.2]}); fleck(0,0.08,0.85,1.05); }},

  /* ---------- Pflegeschrank für den Hund ---------- */
  pflegeschrank:{name:'Pflegeschrank', start:{x:-B+0.26,z:-0.42,w:Q}, koerper:[[0,0,1.34,0.50]], hoch:1.05, tipp:[{art:'buerste', box:[-0.66,0,-0.25,0.66,1.05,0.25]}], bau(t){ for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.07,0.10,0.07,0.014), HOLZ_D, {p:[a*0.56,0.05,b*0.16]}); t(rbox(1.32,0.05,0.46,0.014), HOLZ, {p:[0,0.71,0]}); t(rbox(1.26,0.04,0.42,0.01), HOLZ_H, {p:[0,0.12,0]}); t(rbox(1.24,0.55,0.02,0.006), HOLZ_D, {p:[0,0.41,-0.195]}); for(const u of [-0.61,-0.2,0.2,0.61]) t(rbox(0.035,0.56,0.42,0.008), HOLZ_H, {p:[u,0.41,0]});
    for(const u of [-0.405,0.405]) korb(t,u,0.145,0.01,0.355,0.36,0.35); for(let i=0;i<3;i++) t(rbox(0.33-i*0.01,0.07,0.32,0.026,3), [CREME,PFIRSICH,SALBEI][i], {p:[0,0.18+i*0.072,0.01], m:'stoff'});
    t(rbox(0.22,0.035,0.11,0.017,3), BLAU, {p:[0.40,0.785,0.05], r:[0,0.3,0], m:'glanz'}); t(rbox(0.16,0.024,0.034,0.011), BLAU, {p:[0.22,0.78,0.105], r:[0,0.3,0], m:'glanz'}); for(let i=0;i<6;i++) for(let k=0;k<3;k++) t(zyl(0.0035,0.0035,0.03,5), METALL, {p:[0.325+i*0.030+k*0.01,0.754,0.075-i*0.009+(k-1)*0.028], m:'glanz'});
    t(rbox(0.115,0.21,0.085,0.030,3), 0xf0c48b, {p:[-0.06,0.84,-0.04], m:'glanz'}); t(zyl(0.022,0.026,0.035,12), CREME, {p:[-0.06,0.96,-0.04]}); t(zyl(0.007,0.007,0.04,8), CREME, {p:[-0.06,0.99,-0.04]}); t(rbox(0.055,0.014,0.02,0.006), CREME, {p:[-0.045,1.012,-0.04]}); t(kugel(0.017,10,8), TON, {p:[-0.06,0.835,0.003], s:[1.2,1,0.25]}); for(let i=0;i<3;i++) t(kugel(0.0075,8,6), TON, {p:[-0.08+i*0.02,0.86+(i===1?0.007:0),0.003], s:[1,1,0.35]});
    for(let i=0;i<2;i++) t(rbox(0.32,0.065,0.25,0.026,3), i?CREME:0xf0d9bd, {p:[-0.40,0.768+i*0.062,-0.02], r:[0,i*0.08,0], m:'stoff'}); fleck(0,0.05,1.7,0.95); }},
  badpflanze:{name:'Topfpflanze', start:{x:-B+0.28,z:T-0.30,w:0}, koerper:[[0,0,0.26]], hoch:0.75, bau(t,G){ topfpflanze(G,0,0,0,1.15,'blatt',CREME); }},
  handtuecher:{name:'Handtuchhalter', start:{wand:'vorne',u:-0.5,y:1.35}, wandmass:[-0.43,-0.53,0.43,0.03], bau(v){ v(zyl(0.014,0.014,0.85,10), GOLD, {p:[0,0,0.09], r:[0,0,Math.PI/2], m:'glanz'}); for(const a of [-1,1]) v(rbox(0.03,0.03,0.09,0.008), GOLD, {p:[a*0.40,0,0.045], m:'glanz'}); for(const [dx,f] of [[-0.19,BLAU],[0.19,CREME]]) v(rbox(0.29,0.54,0.035,0.012), f, {p:[dx,-0.25,0.10], m:'stoff'}); }},
};
