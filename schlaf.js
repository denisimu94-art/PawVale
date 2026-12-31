// Das Schlafzimmer, mit Kleiderschrank und dem niedrigen Pokalregal (anfangs leer: Pokale muss man sich erst verdienen, pokale.js)
import * as THREE from 'three';
import {fertig,rbox,zyl,kugel,ring,dreh,schlauch,bild,netz,weben,stoffMat} from './bau.js';
import {werk,dielen,fleck,teppich,front,griff,kissen,muster,schirm,HOLZ,HOLZ_H,HOLZ_D,CREME,PFIRSICH,SALBEI,BLAU,GOLD,WEISS} from './werk.js';
import {regal} from './pokalbau.js';

const B=3.2, T=2.9;

export function baueSchlaf(scene){
  const W = werk(scene, B, T, 0xf8e8dc, {sockel:0xcdb9a9});
  const {fenster} = W;
  W.boden(dielen([198,144,96]), [0.31,0.62], 0.55, 1.10);
  fenster('links', -0.75, 1.78, 1.6, 1.4, {vorhang:true});
  fenster('hinten', -0.75, 2.02, 1.35, 0.95, {vorhang:true, bank:true});
  fenster('vorne', 0, 1.78, 1.6, 1.4, {vorhang:true});
  const tW=W.tuer('rechts', 1.35, 'wohnen', {wand:'#f3e8d6', boden:'#b98455', sockel:'#9db592'});
  W.schliessen(); W.sonnenfleck('links', -0.75, 1.78, 1.6, 1.4, {staerke:0.60});
  fertig();
  return {...W, fest:[{art:'sonne', x:-1.35, z:0.15, w:1.2, such:0.7}], spawn:{x:B-0.95, z:tW.z, w:-Math.PI/2, sw:-0.05}, tueren:[{...tW,nach:'wohnen'}]};
}

const Q=Math.PI/2;
function nachttisch(t){ for(const a of [-1,1]) for(const b of [-1,1]) t(zyl(0.02,0.014,0.16,10), HOLZ_D, {p:[a*0.17,0.08,b*0.14]}); t(rbox(0.46,0.38,0.40,0.014), HOLZ_H, {p:[0,0.33,0]}); t(rbox(0.50,0.035,0.44,0.012), HOLZ, {p:[0,0.535,0]}); front(t,0,0.40,0.205,0.40,0.16); griff(t,0,0.40,0.238); fleck(0,0,0.85,0.8); }
const kommode={koerper:[[0,0,0.50,0.46]], hoch:0.56, ablage:[[0,0,0.46,0.40,0.553]], bau:nachttisch};

export const STUECKE = {
  /* ---------- runder, weicher Teppich ---------- */
  teppich_schlaf:{name:'Runder Blumenteppich', start:{x:0.55,z:0.72,w:0}, teppich:{w:2.5,d:2.5,y:0.022,rundF:true}, plaetze:[{art:'teppich', vor:[0,0.03], w:0.6}], bau(){
    const tex=bild(1024,1024,(c,w)=>{ const m=w/2, k=(r,f)=>{ c.fillStyle=f; c.beginPath(); c.arc(m,m,r,0,7); c.fill(); }, bl=(x,y,r,f,g='#f7d58a',n=6)=>{ for(let i=0;i<n;i++){ const t=i/n*6.283; c.fillStyle=f; c.beginPath(); c.ellipse(x+Math.cos(t)*r*.6,y+Math.sin(t)*r*.6,r*.5,r*.34,t,0,7); c.fill(); } c.fillStyle=g; c.beginPath(); c.arc(x,y,r*.3,0,7); c.fill(); }; c.fillStyle='#d9a48c'; c.fillRect(0,0,w,w); k(512,'#dfa88f'); k(470,'#f6ead6'); k(330,'#a9bf9f'); k(300,'#f6ead6'); for(let i=0;i<16;i++){ const a=i/16*6.283; bl(m+Math.cos(a)*400,m+Math.sin(a)*400,40,i%2?'#e39b72':'#d98a6c'); } bl(m,m,150,'#dd8d70','#f4cd7c',8); for(let i=0;i<8;i++){ const a=i/8*6.283+.39; bl(m+Math.cos(a)*222,m+Math.sin(a)*222,30,'#8fb3a4','#fbeac4'); } weben(c,w,w,'flor',0.72); });
    teppich(2.5,2.5,tex,0.022,0xd59a80,true); }},

  /* ---------- Bett: sie steigt auf der Seite ein, die frei ist ---------- */
  bett:{name:'Bett', start:{x:-0.75,z:-T+1.13,w:0}, koerper:[[0,0,1.76,2.18]], hoch:1.12,
    plaetze:[{art:'bett', vor:[0.45,1.56], auf:[0.18,0.615,0.42], w:0.9, seite:1}],
    tipp:[{art:'bett', box:[-0.87,0,-1.13,0.83,0.85,1.07], kuschel:{weit:0.53,breit:0.5,tief:0.35,dreh:-0.32,hoch:0.615,vor:1.52,seite:1.18,haltung:'kuschelbett'}, sitze:[-1,1].map(s=>({steh:[s*1.12,0.31], kante:{x:s*0.75,z:0.31,w:s*Q}, pose:{x:s*0.40,z:0.25,w:0,haltung:'liegt',sitz:0.60,knie:0}}))}], bau(t,G){ const b=1.62, l=2.08;
    for(const a of [-1,1]) for(const c of [-1,1]) t(zyl(0.05,0.035,0.16,12), HOLZ_D, {p:[a*(b/2-0.09),0.08,c*(l/2-0.1)]}); t(rbox(b,0.17,l,0.03), HOLZ_H, {p:[0,0.245,0]});
    t(rbox(b+0.08,0.78,0.06,0.02), HOLZ, {p:[0,0.62,-l/2]}); for(let i=0;i<7;i++) t(rbox(0.19,0.52,0.02,0.006), HOLZ_H, {p:[(i-3)*0.222,0.66,-l/2+0.036]}); t(rbox(b+0.16,0.08,0.11,0.028), HOLZ, {p:[0,1.03,-l/2]}); for(const a of [-1,1]) t(kugel(0.05,16,12), HOLZ, {p:[a*(b/2+0.03),1.10,-l/2]});
    t(rbox(b+0.06,0.30,0.06,0.02), HOLZ, {p:[0,0.35,l/2]}); t(rbox(b-0.08,0.20,l-0.08,0.07,3), WEISS, {p:[0,0.42,0], m:'stoff'});
    const g=rbox(b+0.05,0.19,1.40,0.085,5).clone(), p=g.attributes.position; for(let i=0;i<p.count;i++){ const X=p.getX(i),Z=p.getZ(i); p.setY(i,p.getY(i)+Math.sin(X*7+Z*3)*0.007+Math.sin(Z*9-X*2)*0.006); } g.computeVertexNormals(); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)*1.3+0.5,p.getZ(i)*1.3+0.5+p.getY(i)); const tex=muster('#eab193','#fbe9d3','blume'); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; netz(G,g,stoffMat(tex),0,0.505,0.31);
    t(rbox(b+0.055,0.055,0.24,0.022,3), CREME, {p:[0,0.590,-0.35], m:'stoff'}); t(rbox(b+0.075,0.045,0.42,0.018,3), SALBEI, {p:[0,0.598,0.72], m:'stoff'});
    const kP=muster('#f8efe0','#e0b9a2','plus'), kR=muster('#d98a6c','#f6dcc4','raute'); for(const a of [-1,1]){ kissen(a*0.37,0.66,-0.72,0,-0.95,kP,1.15,1.15,0.85); } kissen(0,0.76,-0.56,0.08,-0.62,kR,0.82); fleck(0,0,2.3,2.7); }},

  /* ---------- Nachttische und was darauf steht ---------- */
  nachttisch:{name:'Nachttisch', start:{x:0.52,z:-T+0.28,w:0}, ...kommode},
  buch:{name:'Buch', klein:true, start:{auf:'nachttisch',x:0.09,y:0.553,z:0.09,w:0.25}, koerper:[[0,0,0.21,0.15]], hoch:0.03, bau(t){ t(rbox(0.21,0.03,0.15,0.005), BLAU, {p:[0,0.015,0]}); }},
  nachtlampe:{name:'Nachttischlampe', klein:true, start:{auf:'nachttisch',x:-0.07,y:0.553,z:-0.05,w:0}, koerper:[[0,0,0.10]], hoch:0.4, bau(t){ t(dreh([[0,0],[0.055,0],[0.075,0.04],[0.068,0.10],[0.025,0.135],[0.012,0.15],[0.012,0.21],[0,0.21]],24), PFIRSICH, {m:'glanz'}); schirm(0,0.347,0,0.085,0.145,0.17,0.65); }},
  nachttisch2:{name:'Nachttisch', start:{x:-2.02,z:-T+0.28,w:0}, ...kommode},
  wecker:{name:'Wecker', klein:true, start:{auf:'nachttisch2',x:-0.10,y:0.553,z:0.02,w:0}, koerper:[[0,0,0.075]], hoch:0.2, bau(t){
    t(zyl(0.072,0.072,0.05,28), SALBEI, {p:[0,0.091,0], r:[Math.PI/2,0,0], m:'glanz'}); t(zyl(0.056,0.056,0.008,28), WEISS, {p:[0,0.091,0.027], r:[Math.PI/2,0,0]}); t(rbox(0.007,0.038,0.004,0.002), HOLZ_D, {p:[0,0.107,0.033]}); t(rbox(0.030,0.007,0.004,0.002), HOLZ_D, {p:[0.012,0.091,0.033]});
    for(const a of [-1,1]){ t(kugel(0.027,14,10), GOLD, {p:[a*0.046,0.161,0], s:[1,0.75,1], m:'glanz'}); t(zyl(0.010,0.007,0.03,8), HOLZ_D, {p:[a*0.040,0.017,0], r:[0,0,a*0.4]}); } }},
  bilderrahmen:{name:'Bild mit Pfote', klein:true, start:{auf:'nachttisch2',x:0.11,y:0.553,z:-0.06,w:0}, koerper:[[0,0,0.15,0.05]], hoch:0.2, bau(t){
    t(rbox(0.15,0.18,0.022,0.008), PFIRSICH, {p:[0,0.092,-0.01], r:[-0.12,-0.2,0]}); t(rbox(0.115,0.145,0.006,0.002), CREME, {p:[-0.003,0.093,0.004], r:[-0.12,-0.2,0]});
    t(kugel(0.022,12,9), 0xb98a55, {p:[-0.005,0.077,0.01], s:[1.1,0.9,0.3]}); for(const [u,v] of [[-0.028,0.028],[-0.010,0.042],[0.011,0.042],[0.029,0.028]]) t(kugel(0.009,9,7), 0xb98a55, {p:[-0.005+u,0.077+v,0.008+u*0.2], s:[1,1.2,0.3]}); }},
  tasse:{name:'Tasse', klein:true, start:{auf:'nachttisch2',x:0.08,y:0.553,z:0.10,w:0}, koerper:[[0,0,0.05]], hoch:0.1, bau(t){ t(zyl(0.040,0.034,0.075,20), BLAU, {p:[0,0.037,0], m:'glanz'}); t(ring(0.022,0.007,14,6,Math.PI), BLAU, {p:[0.04,0.037,0], r:[0,0,-Math.PI/2], m:'glanz'}); t(zyl(0.032,0.032,0.004,18), 0x9a6a48, {p:[0,0.074,0]}); }},

  /* ---------- niedriges Pokalregal, die Pokale stellt regal() darauf (pokalbau.js) ---------- */
  pokalregal:{name:'Pokalregal', start:{x:-B+0.21,z:0.75,w:Q}, koerper:[[0,0,1.56,0.42]], hoch:0.78, tipp:[{art:'pokale', box:[-0.80,0,-0.22,0.80,1.26,0.24]}], bau(t,G){ const b=1.50, h=0.72; regal(G);
    for(const a of [-1,0,1]) t(rbox(0.045,h-0.04,0.36,0.01), HOLZ, {p:[a*(b/2-0.022),h/2+0.015,0]});
    for(const a of [-1,1]) for(const c of [-1,1]) t(rbox(0.07,0.05,0.07,0.014), HOLZ_D, {p:[a*(b/2-0.05),0.025,c*0.13]});
    for(const y of [0.07,0.39]) t(rbox(b-0.04,0.035,0.34,0.01), HOLZ_H, {p:[0,y,0]}); t(rbox(b+0.06,0.05,0.40,0.014), HOLZ, {p:[0,h,0]});
    t(rbox(b-0.06,h-0.08,0.02,0.006), 0xdde8d2, {p:[0,h/2+0.01,-0.165]});
    const platz=(u,y,r)=>{ t(zyl(r,r+0.003,0.008,30), CREME, {p:[u,y,0.02], m:'stoff'}); t(ring(r-0.001,0.006,30,5), 0xe7b49c, {p:[u,y+0.003,0.02], r:[Math.PI/2,0,0]}); };      // Plätze für die Pokale
    for(const u of [-0.48,0,0.48]) platz(u,h+0.029,0.105); for(const y of [0.092,0.412]) for(const u of [-0.53,-0.22,0.22,0.53]) platz(u,y,0.085);
    for(let i=0;i<5;i++){ const a=i*Math.PI*2/5; t(zyl(0.001,0.022,0.056,8), 0xf2c14e, {p:[-Math.sin(a)*0.032,0.56+Math.cos(a)*0.032,0.19], r:[0,0,a], s:[1,1,0.4], m:'glanz'}); } t(kugel(0.027,12,9), 0xf2c14e, {p:[0,0.56,0.19], s:[1,1,0.4], m:'glanz'});
    fleck(0,0.05,1.8,0.9); }},

  /* ---------- Kleiderschrank (für die Klamotten, die man sich verdient) ---------- */
  kleiderschrank:{name:'Kleiderschrank', start:{x:2.15,z:-T+0.32,w:0}, koerper:[[0,0,1.52,0.64]], hoch:2.2, tipp:[{art:'umkleide', box:[-0.76,0,-0.33,0.76,2.2,0.36]}], bau(t){ for(const a of [-1,1]) for(const b of [-1,1]) t(kugel(0.055,12,9), HOLZ_D, {p:[a*0.60,0.05,b*0.21]}); t(rbox(1.40,2.02,0.58,0.018), HOLZ_H, {p:[0,1.12,0]}); t(rbox(1.52,0.085,0.66,0.022), HOLZ, {p:[0,2.16,0]}); t(rbox(1.45,0.075,0.62,0.016), HOLZ, {p:[0,0.125,0]}); for(const a of [-1,1]){ front(t,a*0.345,1.27,0.292,0.65,1.62); griff(t,a*0.05,1.22,0.328); } front(t,0,0.30,0.292,1.34,0.25); griff(t,-0.33,0.30,0.328); griff(t,0.33,0.30,0.328); fleck(0,0.05,1.9,1.05); }},

  /* ---------- Lichterkette: hängt immer über die ganze Wand, l = Länge der Wand ---------- */
  lichterkette:{name:'Lichterkette', start:{wand:'hinten',u:0,y:2.86}, wandmass:[-0.1,-0.16,0.1,0.03], ganzeWand:true, festeHoehe:true, bau(q,G,l){ const orte=[], L=l/2-0.08, n=Math.round(l/1.07), s=2*L/n; for(let i=0;i<n;i++){ const u0=-L+i*s; q(schlauch([[u0,0,0.05],[u0+s/2,-0.12,0.06],[u0+s,0,0.05]],0.0045,12,4), HOLZ_D); for(const k of [0.2,0.5,0.8]) orte.push([u0+k*s, -0.12*(1-Math.pow(2*k-1,2))-0.026, 0.06]); }
    const lampen=new THREE.InstancedMesh(kugel(0.022,10,8), new THREE.MeshBasicMaterial({color:0xffe3a6}), orte.length), m=new THREE.Matrix4(); orte.forEach((p,i)=>lampen.setMatrixAt(i,m.makeTranslation(...p))); G.add(lampen); }},

  /* ---------- zweites Hundebett: ein kleines Holzbett wie ihres ---------- */
  hundebett:{name:'Hundebett', start:{x:-2.50,z:2.30,w:Q}, koerper:[[0,0,1.18,1.42]], hoch:0.6,
    plaetze:[{art:'koerbchen', wo:'in seinem Bett', vor:[0.10,1.15], auf:[0,0.15,0.02], w:1.25-Q, seite:1}], tipp:[{art:'koerbchen', box:[-0.6,0,-0.7,0.6,0.5,0.7]}], bau(t){      // lokal: x quer, z vom Kopfteil zum Fußende
    for(const a of [-1,1]){ t(rbox(0.11,0.50,0.11,0.03), HOLZ, {p:[a*0.52,0.25,-0.62]}); t(kugel(0.062,16,12), HOLZ, {p:[a*0.52,0.535,-0.62]});
      t(rbox(0.11,0.23,0.11,0.03), HOLZ, {p:[a*0.52,0.115,0.62]}); t(kugel(0.062,16,12), HOLZ, {p:[a*0.52,0.265,0.62]}); t(rbox(0.055,0.12,1.16,0.02), HOLZ, {p:[a*0.52,0.11,0]}); }
    t(rbox(0.96,0.36,0.055,0.02), HOLZ_H, {p:[0,0.25,-0.63]}); t(rbox(0.98,0.065,0.085,0.028), HOLZ, {p:[0,0.45,-0.625]}); t(rbox(0.96,0.11,0.055,0.02), HOLZ_H, {p:[0,0.11,0.63]}); t(rbox(1.00,0.05,1.22,0.012), HOLZ_D, {p:[0,0.040,0]});
    // Pfote auf dem Kopfteil
    t(kugel(0.058,18,12), CREME, {p:[0,0.285,-0.600], s:[1.15,0.9,0.2]}); for(const [u,v] of [[-0.075,0.058],[-0.028,0.092],[0.028,0.092],[0.075,0.058]]) t(kugel(0.024,12,9), CREME, {p:[u,0.285+v,-0.600], s:[1,1.2,0.4]});
    // Matratze, Kissen, umgeschlagene Decke
    t(rbox(0.98,0.095,1.20,0.04,3), 0xb4c8a8, {p:[0,0.102,0], m:'stoff'}); t(rbox(0.58,0.085,0.27,0.042,4), CREME, {p:[0,0.168,-0.43], r:[0.12,0,0], m:'stoff'});
    t(rbox(1.00,0.04,0.36,0.018,3), PFIRSICH, {p:[0,0.145,0.41], m:'stoff'}); t(rbox(1.005,0.028,0.07,0.012,3), CREME, {p:[0,0.160,0.25], m:'stoff'});
    fleck(0,0,1.6,1.9); }},
};
