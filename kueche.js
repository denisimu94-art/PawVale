// Die Küche, mit der Hunde-Fressecke an der linken Wand
import * as THREE from 'three';
import {fertig,rbox,zyl,kugel,ring,dreh,schlauch,bild,wuerfel,weben} from './bau.js';
import {werk,fliesen,fleck,teppich,front,griff,knochen,topfpflanze,HOLZ,HOLZ_H,HOLZ_D,CREME,PFIRSICH,ROSE,SALBEI,BLAU,GOLD,TON,WEISS} from './werk.js';

const B=3.2, T=2.8, FRONT=0x9fb595, FUELL=0xb4c6a9, DUNKEL=0x4d413c, MINZE=0xa9cbb8;

export function baueKueche(scene){
  const W = werk(scene, B, T, 0xf8eedd, {sockel:0xf4ead9});
  const {fenster} = W;
  W.boden(fliesen('#e3bd98','#f5e6ce','#cfae8c',4), [0.62,0.62], 0.42);
  fenster('hinten', 0.0, 1.80, 1.35, 1.05, {vorhang:false, sprossen:[1,1]});
  fenster('rechts', 0.55, 1.75, 1.5, 1.35, {vorhang:true});
  const tW=W.tuer('links', -1.55, 'wohnen', {wand:'#f3e8d6', boden:'#b98455', sockel:'#9db592'});
  W.schliessen(); W.sonnenfleck('rechts', 0.55, 1.75, 1.5, 1.35, {staerke:0.5});
  fertig();
  return {...W, spawn:{x:-B+0.95, z:tW.z, w:Math.PI/2, sw:0.34}, tueren:[{...tW,nach:'wohnen'}]};
}

const Q=Math.PI/2, ZZ=-T+0.31;
/* ein Stück Küchenzeile mit eigener Arbeitsplatte: w breit, n Türen. Nebeneinander sehen sie aus wie aus einem Guss; links/rechts: Überstand der Platte */
function zeile(t,w,n,links=0,rechts=0){ t(rbox(w-0.02,0.10,0.50,0.012), HOLZ_D, {p:[0,0.05,-0.03]}); t(rbox(w,0.76,0.57,0.014), HOLZ_H, {p:[0,0.48,0]}); const dw=w/n;
    for(let i=0;i<n;i++){ const u=-w/2+dw*(i+0.5); front(t,u,0.42,0.30,dw-0.03,0.56,FRONT,FUELL); front(t,u,0.78,0.30,dw-0.03,0.13,FRONT,FUELL); griff(t,u,0.78,0.335); griff(t,u+(i%2?-1:1)*(dw/2-0.085),0.62,0.335); }
  t(rbox(w+links+rechts,0.055,0.64,0.006), HOLZ, {p:[(rechts-links)/2,0.888,0.02]}); fleck(0,0.12,w+0.35,1.1); }
// Ist vorne Platz, setzt sie sich einfach; steht er am Tisch, zieht sie ihn erst zurück (stuhl.js)
const sitzen=[{art:'stuhl', box:[-0.24,0,-0.27,0.24,0.98,0.24], sitze:[[0,0.60],[-0.40,0.48],[0.40,0.48]].map(steh=>({steh, pose:{x:0,z:0.07,w:0,haltung:'sitzt',sitz:0.49,knie:1}})), ziehen:{b:0.17,y:0.80,z:-0.235,vorn:0.20}}];
function stuhl(c,farbe){ c(rbox(0.42,0.045,0.40,0.02), HOLZ_H, {p:[0,0.43,0]}); c(rbox(0.36,0.045,0.34,0.02,3), farbe, {p:[0,0.468,0.005], m:'stoff'}); for(const a of [-1,1]){ c(zyl(0.021,0.016,0.43,10), HOLZ, {p:[a*0.165,0.215,0.155], r:[-0.06,0,a*0.05]}); c(zyl(0.018,0.021,0.95,10), HOLZ, {p:[a*0.170,0.47,-0.185], r:[-0.07,0,0]}); } for(const y of [0.66,0.80]) c(rbox(0.33,0.05,0.022,0.008), HOLZ_H, {p:[0,y,-0.19-(y-0.47)*0.07]}); c(rbox(0.38,0.09,0.028,0.012), HOLZ_H, {p:[0,0.925,-0.218]}); fleck(0,0,0.7,0.7); }
const platte=w=>[[0,0.02,w-0.04,0.56,0.916]];

export const STUECKE = {
  fliesenspiegel:{name:'Fliesenspiegel', start:{wand:'hinten',u:0.12,y:1.085}, wandmass:[-2.18,-0.20,2.18,0.17], flach:true, bau(t,G){ const m=new THREE.Mesh(new THREE.PlaneGeometry(4.35,0.42), new THREE.MeshStandardMaterial({map:(()=>{ const t=fliesen('#a9c3ad','#e6ecdc','#f4f2e8',4); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(7.25,0.7); return t; })(), roughness:0.35})); m.position.set(0,0,0.024); m.receiveShadow=true; G.add(m); t(rbox(4.37,0.025,0.03,0.008), CREME, {p:[0,0.22,0.022]}); }},

  /* ---------- Küchenzeile ---------- */
  kuechenschrank:{name:'Küchenschrank', start:{x:-1.22,z:ZZ,w:0}, koerper:[[0,0,1.60,0.64]], hoch:0.92, ablage:platte(1.60), bau(t){ zeile(t,1.60,3,0.03); }},
  spuele:{name:'Spüle', start:{x:0,z:ZZ,w:0}, koerper:[[0,0,0.84,0.64]], hoch:0.92, bau(t){ zeile(t,0.84,2); t(rbox(0.74,0.20,0.50,0.05), WEISS, {p:[0,0.835,0.075], m:'glanz'}); t(rbox(0.62,0.02,0.36,0.006), 0xd7e4e4, {p:[0,0.926,0.09], m:'glanz'}); t(schlauch([[0,0.91,-0.22],[0,1.14,-0.215],[0,1.19,-0.10],[0,1.09,0.0]],0.018,20,8), GOLD, {m:'glanz'}); for(const a of [-1,1]) t(kugel(0.026,12,8), GOLD, {p:[a*0.11,0.94,-0.21], m:'glanz'}); }},
  schmalschrank:{name:'Schmaler Schrank', start:{x:0.64,z:ZZ,w:0}, koerper:[[0,0,0.44,0.64]], hoch:0.92, ablage:platte(0.44), bau(t){ zeile(t,0.44,1,0,0.01); }},
  schmalschrank2:{name:'Schmaler Schrank', start:{x:2.02,z:ZZ,w:0}, koerper:[[0,0,0.54,0.64]], hoch:0.92, ablage:platte(0.52), bau(t){ zeile(t,0.52,1,0.015,0.02); }},
  fensterpflanze:{name:'Küchenpflanze', klein:true, start:{sims:'hinten',x:-0.38,y:1.275,z:-T+0.10,w:0}, koerper:[[0,0,0.08]], hoch:0.3, bau(t,G){ topfpflanze(G,0,0,0,0.46,'blatt',TON); }},
  fensterblume:{name:'Küchenblume', klein:true, start:{sims:'hinten',x:0.36,y:1.275,z:-T+0.10,w:0}, koerper:[[0,0,0.08]], hoch:0.3, bau(t,G){ topfpflanze(G,0,0,0,0.46,'blume',CREME); }},
  herd:{name:'Herd', start:{x:1.31,z:ZZ,w:0}, koerper:[[0,0,0.86,0.64]], hoch:1.2, bau(t){
    for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.035,0.025,0.08,10), HOLZ_D, {p:[a*0.34,0.04,b*0.2]});
    t(rbox(0.86,0.83,0.60,0.05,3), CREME, {p:[0,0.485,0], m:'glanz'}); t(rbox(0.87,0.035,0.62,0.012), DUNKEL, {p:[0,0.912,0]}); t(rbox(0.68,0.42,0.02,0.012), 0xeadbc3, {p:[0,0.40,0.305], m:'glanz'}); t(rbox(0.50,0.23,0.014,0.010), 0x3d2c23, {p:[0,0.40,0.316], m:'glanz'});
    t(zyl(0.016,0.016,0.56,10), GOLD, {p:[0,0.635,0.345], r:[0,0,Math.PI/2], m:'glanz'}); for(const a of [-1,1]) t(rbox(0.025,0.025,0.05,0.008), GOLD, {p:[a*0.25,0.635,0.325], m:'glanz'}); for(const u of [-0.27,-0.09,0.09,0.27]) t(zyl(0.030,0.034,0.035,16), GOLD, {p:[u,0.785,0.315], r:[Math.PI/2,0,0], m:'glanz'});
    for(const a of [-1,1]) for(const b of [-1,1]) t(ring(0.095,0.011,24,6), 0x2f2624, {p:[a*0.21,0.935,b*0.14], r:[Math.PI/2,0,0]});
    t(dreh([[0,0],[0.115,0],[0.135,0.03],[0.137,0.15],[0.146,0.155],[0.14,0.165],[0,0.165]],30), ROSE, {p:[-0.21,0.945,-0.14], m:'glanz'}); t(dreh([[0.142,0],[0.10,0.03],[0.02,0.045],[0.018,0.06],[0.028,0.075],[0,0.082]],30), ROSE, {p:[-0.21,1.11,-0.14], m:'glanz'}); for(const a of [-1,1]) t(ring(0.03,0.009,12,6), ROSE, {p:[-0.21+a*0.148,1.06,-0.14], r:[Math.PI/2,0,0], m:'glanz'});
    fleck(0,0.12,1.2,1.1); }},
  dunstabzug:{name:'Dunstabzug', start:{wand:'hinten',u:1.31,y:1.80}, wandmass:[-0.43,-0.03,0.43,1.17], festeHoehe:true, bau(q){ const h=zyl(0.24,0.56,0.32,4).toNonIndexed(); h.computeVertexNormals(); h.rotateY(Math.PI/4); q(h, CREME, {p:[0,0.18,0.16], s:[1,1,0.48]}); q(rbox(0.84,0.055,0.46,0.014), HOLZ, {p:[0,0,0.20]}); q(rbox(0.30,0.85,0.24,0.012), CREME, {p:[0,0.75,0.11]}); }},      // reicht bis zur Decke

  /* ---------- Offenes Regal mit Gläsern und Geschirr ---------- */
  wandregal:{name:'Wandregal', start:{wand:'hinten',u:-1.48,y:1.58}, wandmass:[-0.63,-0.15,0.63,0.92], bau(q,G){ const w=1.25; for(const y of [0,0.50]){ q(rbox(w,0.045,0.25,0.012), HOLZ_H, {p:[0,y,0.135]}); for(const a of [-1,1]){ q(rbox(0.035,0.12,0.03,0.008), HOLZ, {p:[a*(w/2-0.13),y-0.08,0.02]}); q(rbox(0.03,0.03,0.17,0.008), HOLZ, {p:[a*(w/2-0.13),y-0.045,0.10], r:[0.45,0,0]}); } }
    for(const [u,f,h] of [[-0.45,PFIRSICH,0.17],[-0.24,CREME,0.22],[-0.03,SALBEI,0.15]]){ q(zyl(0.075,0.072,h,20), f, {p:[u,0.525+h/2,0.14], m:'glanz'}); q(zyl(0.079,0.079,0.03,20), HOLZ, {p:[u,0.54+h,0.14]}); }
    topfpflanze(G,0.40,0.525,0.14,0.52,'blatt',CREME); for(let i=0;i<5;i++) q(zyl(0.125,0.10,0.018,28), i%2?CREME:WEISS, {p:[-0.40,0.035+i*0.021,0.14], m:'glanz'}); for(const [u,f] of [[-0.08,BLAU],[0.13,ROSE],[0.34,CREME]]){ q(zyl(0.05,0.045,0.095,18), f, {p:[u,0.072,0.14], m:'glanz'}); q(ring(0.027,0.008,14,6), f, {p:[u+0.058,0.072,0.14], m:'glanz'}); } }},

  kuehlschrank:{name:'Kühlschrank', start:{x:B-0.42,z:-T+0.38,w:0}, koerper:[[0,0,0.80,0.72]], hoch:1.8, bau(t){ for(const a of [-1,1]) t(zyl(0.04,0.03,0.08,10), HOLZ_D, {p:[a*0.28,0.04,0.22]}); t(rbox(0.76,1.72,0.66,0.12,4), MINZE, {p:[0,0.94,0], m:'glanz'}); t(rbox(0.765,0.012,0.665,0.004), 0x7fa38f, {p:[0,1.26,0]}); for(const [y,h] of [[1.46,0.22],[0.98,0.36]]) t(rbox(0.028,h,0.035,0.012), GOLD, {p:[-0.27,y,0.352], m:'glanz'});
    for(const [dx,dy,f] of [[0.10,1.54,0xf2a2b8],[0.21,1.43,0xffd566]]) t(kugel(0.032,12,8), f, {p:[dx,dy,0.335], s:[1,1,0.3]}); t(rbox(0.20,0.25,0.006,0.003), CREME, {p:[0.10,1.02,0.333], r:[0,0,-0.07]}); t(kugel(0.045,12,8), 0xe8b878, {p:[0.10,1.03,0.338], s:[1,1,0.15]}); fleck(0,0.1,1.2,1.1); }},

  /* ---------- Fressecke: Schränkchen, Näpfe, Pfotenschild ---------- */
  futterschrank:{name:'Futterschränkchen', start:{x:-B+0.27,z:-1.42,w:Q}, koerper:[[0,0,1.04,0.50]], hoch:1.1, bau(c,G){ for(const a of [-1,1]) for(const b of [-1,1]) c(rbox(0.07,0.09,0.07,0.014), HOLZ_D, {p:[a*0.39,0.045,b*0.16]}); c(rbox(0.94,0.58,0.42,0.014), HOLZ_H, {p:[0,0.38,0]}); c(rbox(1.02,0.05,0.48,0.014), HOLZ, {p:[0,0.695,0]}); for(const a of [-1,1]){ front(c,a*0.23,0.38,0.222,0.43,0.48); griff(c,a*0.055,0.38,0.255); }
    for(let i=0;i<70;i++){ const a=i*2.4, r=Math.sqrt(wuerfel())*0.10; c(kugel(0.028,6,5), [0x9a5f36,0xb27545,0x84502c][i%3], {p:[0.22+Math.cos(a)*r,0.75+(i/70)*0.17,Math.sin(a)*r]}); } const glas=new THREE.Mesh(zyl(0.14,0.135,0.30,28,true), new THREE.MeshStandardMaterial({color:0xeaf6fa,transparent:true,opacity:0.20,roughness:0.05,side:THREE.DoubleSide,depthWrite:false})); glas.position.set(0.22,0.87,0); G.add(glas);
    c(zyl(0.137,0.137,0.045,26), HOLZ_H, {p:[0.22,1.04,0]}); c(kugel(0.032,14,10), HOLZ, {p:[0.22,1.085,0]}); c(zyl(0.13,0.13,0.26,28), SALBEI, {p:[-0.22,0.85,0], m:'glanz'}); c(zyl(0.137,0.137,0.04,28), HOLZ_H, {p:[-0.22,0.995,0]}); c(kugel(0.028,12,9), HOLZ, {p:[-0.22,1.035,0]}); knochen(G,-0.22,0.85,0.138,0,0.34,CREME); fleck(0,0.05,1.4,0.95); }},
  naepfe:{name:'Näpfe', bleibt:'Die Näpfe braucht dein Welpe, die bleiben draußen 🐾', start:{x:-B+0.36,z:-0.22,w:Q}, koerper:[[0,0,1.06,0.50]], hoch:0.3,
    plaetze:[['fressen',-0.26],['trinken',0.26]].map(([art,x])=>({art, vor:[x,0.98], auch:[[x,0.86],[x,0.74]], nah:[x,0.405], w:Math.PI, muss:true})),
    tipp:[{art:'fressen', box:[-0.54,0,-0.26,0,0.36,0.26]}, {art:'trinken', box:[0,0,-0.26,0.54,0.36,0.26]}], bau(t,G){
    t(rbox(1.22,0.012,0.66,0.005), SALBEI, {p:[0,0.012,0.02], m:'stoff'}); t(rbox(1.02,0.07,0.44,0.018), HOLZ_H, {p:[0,0.055,0]});
    for(const a of [-1,1]){ t(dreh([[0,0],[0.20,0],[0.207,0.02],[0.178,0.125],[0.160,0.135],[0.142,0.125],[0.125,0.055],[0,0.045]],36), WEISS, {p:[a*0.26,0.09,0], m:'glanz'}); knochen(G,a*0.26,0.145,0.200,0,0.34,a<0?PFIRSICH:BLAU); }
    for(let i=0;i<54;i++){ const a=i*2.4, r=Math.sqrt(i/54)*0.120; t(kugel(0.026,7,5), i%3?0x9a5f36:0x84502c, {p:[-0.26+Math.cos(a)*r,0.155+(1-r/0.13)*0.045+wuerfel()*0.010,Math.sin(a)*r], s:[1,0.75,1]}); } t(zyl(0.144,0.132,0.014,30), 0xa9d8e8, {p:[0.26,0.192,0], m:'glanz'}); fleck(0,0,1.5,0.95); }},
  pfotenschild:{name:'Pfotenschild', start:{wand:'links',u:0.22,y:1.48}, wandmass:[-0.32,-0.17,0.32,0.17], bau(q){ q(rbox(0.62,0.32,0.03,0.014), HOLZ_H, {p:[0,0,0.02]}); q(rbox(0.54,0.24,0.012,0.006), CREME, {p:[0,0,0.036]}); q(kugel(0.046,14,10), PFIRSICH, {p:[0,-0.022,0.046], s:[1.15,0.95,0.3]}); for(const [dx,dy] of [[-0.062,0.038],[-0.023,0.068],[0.023,0.068],[0.062,0.038]]) q(kugel(0.020,10,8), PFIRSICH, {p:[dx,-0.022+dy,0.046], s:[1,1.15,0.4]}); }},

  /* ---------- Esstisch mit zwei Stühlen ---------- */
  esstisch:{name:'Esstisch', start:{x:1.05,z:1.05,w:0}, koerper:[[0,0,0.52]], hoch:0.75, ablage:[[0,0,0.72,0.72,0.725]], bau(t){ t(zyl(0.52,0.52,0.05,48), HOLZ_H, {p:[0,0.70,0]}); t(dreh([[0,0],[0.30,0],[0.30,0.03],[0.10,0.08],[0.055,0.16],[0.05,0.45],[0.075,0.60],[0.18,0.675],[0,0.675]],28), HOLZ); fleck(0,0,1.4,1.4); }},
  obstschale:{name:'Obstschale', klein:true, start:{auf:'esstisch',x:0.02,y:0.725,z:0,w:0}, koerper:[[0,0,0.13]], hoch:0.16, bau(t){ t(dreh([[0,0],[0.07,0],[0.115,0.055],[0.13,0.085],[0.118,0.088],[0.06,0.03],[0,0.025]],30), WEISS, {m:'glanz'}); for(let i=0;i<4;i++) t(kugel(0.045,14,10), [0xd9685a,0xf0a03c,0x9cc25a,0xe07a5c][i], {p:[Math.cos(i*1.7)*0.048,0.075+(i===3?0.035:0),Math.sin(i*1.7)*0.048]}); }},
  stuhl:{name:'Stuhl (Pfirsich)', start:{x:0.27,z:1.05,w:Q+0.1}, koerper:[[0,0,0.24]], hoch:0.97, tipp:sitzen, bau(c){ stuhl(c,PFIRSICH); }},
  stuhl2:{name:'Stuhl (Salbei)', start:{x:1.83,z:1.05,w:-Q-0.15}, koerper:[[0,0,0.24]], hoch:0.97, tipp:sitzen, bau(c){ stuhl(c,SALBEI); }},
  laeufer:{name:'Küchenläufer', start:{x:0.05,z:-1.62,w:0}, teppich:{w:2.1,d:0.66,y:0.014}, plaetze:[{art:'teppich', vor:[-0.45,0], w:0.5}], bau(){
    const tex=bild(1024,320,(c)=>{ const w=512,h=160; c.scale(2,2); c.fillStyle='#e6a98a'; c.fillRect(0,0,w,h); c.fillStyle='#f6ead6'; c.fillRect(14,14,w-28,h-28); for(let i=0;i<13;i++){ c.fillStyle=['#dd8d70','#8fb3a4','#eeb765'][i%3]; const x=34+i*37; c.beginPath(); c.moveTo(x,h/2-30); c.lineTo(x+16,h/2); c.lineTo(x,h/2+30); c.lineTo(x-16,h/2); c.fill(); } weben(c,w,h,'flor',0.43); });
    teppich(2.1,0.66,tex,0.014,0xe0a184); }},
};
