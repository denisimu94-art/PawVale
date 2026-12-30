// Zimmer „Botanisch“ (Nisis Bild vom 30.12.): dunkles Holz, schwarzes Eisen, Rattan, Jute und viel Grün. Die großen Pflanzen stehen auch im Retro-Zimmer
import {TUCH,kissen} from './sofas.js';
import {farn,monstera,strelitzie,drachenbaum,geigenfeige,ranke,haengt,aloe,rosette,busch} from './gruen.js';
import {rundkorb} from './wald.js';
import {THREE,PI,Q,H,S,K,L,NUSS,NUSS_D,ALTHOLZ,RATTAN,RATTAN_D,EISEN,KERAMIK,BETON,TERRA,boden,klein,wand,matte,nest,stab,balken,reihe,stapel,topf,wulst,oval,sitzkissen,glatt,teil,rbox,zyl,kugel,ring,dreh,schlauch,bild,weben,netz,stoffMat,fleck,wurf,einmal,HELL} from './dekobau.js';

/* Couchtisch mit Ablage unten; auch der vom Künstler ist so gebaut */
export function ablagetisch(t,f,h,d,unten){ for(let i=0;i<5;i++) t(rbox(1.36,0.036,0.138,0.008),i%2?f:h,{p:[0,0.427,-0.282+i*0.141],...H}); t(rbox(1.24,0.075,0.58,0.008),d,{p:[0,0.370,0],...H}); for(const a of [-1,1]) for(const b of [-1,1]) t(rbox(0.085,0.41,0.085,0.010),d,{p:[a*0.595,0.205,b*0.280],...H}); for(let i=0;i<4;i++) t(rbox(1.16,0.024,0.128,0.006),i%2?f:h,{p:[0,0.120,-0.197+i*0.131],...H}); for(const b of [-1,1]) t(rbox(1.12,0.045,0.030,0.006),d,{p:[0,0.105,b*0.272],...H}); unten(0.132); fleck(0,0,2.0,1.2); }
const kiste=(t,x,y,z,b,h,d,f=0xb98a58,k=0x9a7044)=>{ t(rbox(b,h,d,0.016),f,{p:[x,y+h/2,z],...K}); t(rbox(b+0.012,0.022,d+0.012,0.008),k,{p:[x,y+h-0.010,z],...K}); t(rbox(b*0.26,0.030,0.006,0.010),0x3a2a1e,{p:[x,y+h*0.66,z+d/2+0.002]}); };
const botTisch=t=>ablagetisch(t,0x8a5c3a,0x966642,0x7a4f32,y=>{ stapel(t,-0.30,y,0.02,[0x3f5a50,0x5d7a6b,0xcfd6c6],0.34,0.25,5); kiste(t,0.22,y,0.02,0.34,0.155,0.27); });

/* Pflanzenregal: Eisenrahmen, Böden aus Holz, unten Körbe */
const TOEPFE=[[TERRA,'ton'],[0xcfc8bc,'rund'],[0xe9e4da,'gerade'],[0xb98e5c,'rund'],[0xbdb5a8,'gerade'],[0xc88560,'ton']];
function pflanzenregal(t,G){ const w=1.06, d=0.36, h=1.72, f=EISEN; for(const a of [-1,1]){ for(const b of [-1,1]) t(rbox(0.030,h,0.030,0.004),f,{p:[a*(w/2-0.015),h/2,b*(d/2-0.015)],...L}); t(rbox(0.030,0.030,d,0.004),f,{p:[a*(w/2-0.015),h-0.015,0],...L}); t(rbox(0.026,0.026,d,0.004),f,{p:[a*(w/2-0.015),0.10,0],...L}); }
  const Y=[0.13,0.50,0.87,1.24,1.58]; for(const y of Y) t(rbox(w-0.034,0.028,d-0.010,0.005),y===Y[0]?0x8f6240:0xa87448,{p:[0,y,0],...H}); const o=i=>Y[i]+0.014; kiste(t,-0.25,o(0),0,0.42,0.26,0.29); kiste(t,0.24,o(0),0,0.42,0.26,0.29);
  const p=(i,x,z,k,r,art,g=1)=>{ const [c,form]=TOEPFE[k%6], y=topf(t,form,x,o(i),z,r,r*1.55,c); art(G,x,y,z,g); }, A=(G,x,y,z,g)=>aloe(G,x,y,z,g), F=(n,s)=>(G,x,y,z,g)=>farn(G,x,y,z,g,n,s,6), B=(n,s)=>(G,x,y,z,g)=>busch(G,x,y,z,g,n,s), R=(G,x,y,z,g)=>rosette(G,x,y,z,g);
  p(1,-0.39,0,0,0.070,A,0.75); p(1,-0.21,0.02,1,0.066,B(16,2),0.72); p(1,-0.05,0.01,3,0.050,R,0.70); reihe(t,0.05,0.24,o(1),0,[0xa9c0c4,0xe0d8c8,0xcbbfa8,0xefe9dc],0.21,0.15,4); p(1,0.38,0,5,0.076,A,0.95);
  p(2,-0.39,0.01,5,0.062,F(9,3),0.42); p(2,-0.22,0,0,0.055,B(15,5),0.66); p(2,-0.06,0.02,3,0.055,F(9,6),0.38); p(2,0.12,0,2,0.066,B(16,7),0.76); p(2,0.34,0,4,0.070,F(10,9),0.50);
  p(3,-0.37,0,1,0.072,B(17,8),0.86); p(3,-0.17,0.01,0,0.058,F(9,2),0.42); { const y=topf(t,'gerade',0.09,o(3),0.02,0.074,0.115,0xd8d2c6); haengt(G,0.09,y,0.02,0.070,0.38,6,0.95,4); busch(G,0.09,y,0.02,0.75,14,3); } p(3,0.36,0,3,0.066,B(16,9),0.80);
  p(4,-0.34,0,3,0.092,F(15,5),0.82); p(4,-0.04,0.01,2,0.066,A,1.0); p(4,0.31,0,0,0.090,B(20,4),1.20); fleck(0,0,1.7,0.9); }

/* Jute: gewebt, an den schmalen Seiten Fransen */
const jute=(farben,fuge)=>einmal(()=>bild(512,512,(c,w)=>{ c.fillStyle=fuge; c.fillRect(0,0,w,w); const z=wurf(17), n=26, k=w/n; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ c.fillStyle=farben[(z()*farben.length)|0]; const x=(i+(j%2)*0.5)*k; for(const o of [0,-w]){ c.beginPath(); c.ellipse(x+o+k*0.5,(j+0.5)*k,k*0.54,k*0.37,0.10,0,7); c.fill(); } } weben(c,w,w,'leinen',0.55); },{wdh:[3.2,2.2]}));
export function juteteppich(tex,rand,w,d,fransen){ return (t,G)=>{ const g=new THREE.PlaneGeometry(w,d,20,14); g.rotateX(-Q); const m=netz(G,g,stoffMat(tex(),{hoch:0.018,schimmer:0.15,hell:HELL.flor}),0,0.024,0); m.castShadow=false; m.userData.flach=true; t(rbox(w+0.025,0.022,d+0.025,0.009),rand,{p:[0,0.011,0],m:'stoff'}); if(fransen){ const z=wurf(27); for(const s of [-1,1]) for(let i=0;i<d/0.040|0;i++){ const u=-d/2+0.02+i*0.040, l=0.075+z()*0.03; t(zyl(0.0045,0.010,l,5),rand,{p:[s*(w/2+l/2),0.011,u],r:[(z()-0.5)*0.4,0,s*Q],m:'stoff'}); } } }; }
export const JUTE_H=jute(['#e3c796','#d8b983','#cfae78','#eed5a8'],'#a98654'), JUTE_D=jute(['#b98a58','#a97b4c','#c4966a','#9c6f43'],'#6f4a2a');

/* Körbchen aus Rattan, hinten höher, mit zwei Blätterkissen */
function rattanbett(t,G){ const hoch=u=>{ const a=((u-0.25)%1+1)%1, v=Math.min(a,1-a)*2; return 0.52+0.72*Math.pow(v,1.3); }; wulst(G,oval(0.52,0.40),[[-0.02,0.03],[0.00,0.10],[0.045,0.30],[0.070,0.315],[0.105,0.30],[0.085,0.10],[0.05,0.02],[0.02,0.0]],hoch,null,{n:88,lang:4,mat:geflecht()});
  const P=[]; for(let i=0;i<48;i++){ const u=i/48, [x,z,nx,nz]=oval(0.52,0.40)(u); P.push([x+nx*0.075,0.10+0.215*hoch(u)+0.006,z+nz*0.075]); } t(schlauch(P,0.019,110,7,true),RATTAN_D,K); sitzkissen(t,oval(0.510,0.390),[0,0],0.018,0.030,RATTAN_D,{m:'korb'}); sitzkissen(t,oval(0.482,0.362),[0,0],0.046,0.092,0xf0ebdd,{keder:0xd9d0ba,n:56}); kissen(G,TUCH.palmen,0.170,[-0.200,0.300,-0.265,0.16,-0.24,0.08]); kissen(G,TUCH.laub,0.170,[0.205,0.300,-0.255,-0.20,-0.24,-0.10]); fleck(0,0,1.9,1.6); }
const geflecht=einmal(()=>{ const m=stoffMat(bild(512,512,(c,w)=>{ c.fillStyle='#d2a468'; c.fillRect(0,0,w,w); weben(c,w,w,'korb',0.55); },{wdh:[1.5,1.5]}),{hoch:0.012,schimmer:0.05,hell:HELL.korb,rau:0.8}); return m; });

/* ---------- Pflanzen im Topf ---------- */
const beton=(t,r,h,f=0xc4bcb0)=>topf(t,'rund',0,0,0,r,h,f,{band:0xb08a62});
const gross={
  bo_strelitzie:boden('Strelitzie',(t,G)=>{ strelitzie(G,0,beton(t,0.205,0.34),0,1.0); fleck(0,0,1.1,1.1); },[0,0,0.22],1.75),
  bo_monstera:  boden('Monstera',(t,G)=>{ monstera(G,0,topf(t,'rund',0,0,0,0.200,0.32,0xb9b4aa),0,1.12); fleck(0,0,1.1,1.1); },[0,0,0.22],1.35),
  bo_drachenbaum:boden('Drachenbaum',(t,G)=>{ drachenbaum(G,0,topf(t,'gerade',0,0,0,0.165,0.34,0xe6e1d7),0,1.12); fleck(0,0,1.0,1.0); },[0,0,0.19],1.65),
  bo_feige:     boden('Geigenfeige',(t,G)=>{ geigenfeige(G,0,topf(t,'gerade',0,0,0,0.180,0.33,BETON),0,1.10); fleck(0,0,1.0,1.0); },[0,0,0.20],1.45),
  bo_farn:      boden('Großer Farn',(t,G)=>{ farn(G,0,topf(t,'rund',0,0,0,0.190,0.27,0xcdc6b9),0,1.60,22,4); fleck(0,0,1.2,1.2); },[0,0,0.30],0.80),
};
/* Makramee-Ampel an einem Eisenarm (eine Decke zum Aufhängen gibt es nicht). Der Ursprung liegt an der Wand */
function ampel(q,G){ const z=0.27, f=0xd6b98c; q(rbox(0.030,0.20,0.012,0.004),0x9a6a3e,{p:[0,0.62,0.008],...L}); q(schlauch([[0,0.55,0.012],[0,0.66,0.10],[0,0.705,0.20],[0,0.69,z],[0,0.665,z+0.012]],0.0075,14,7),0x9a6a3e,L); q(ring(0.017,0.0045,16,6),f,{p:[0,0.645,z]}); for(let i=0;i<4;i++){ const a=i*Q+0.6, c=Math.cos(a), s=Math.sin(a); q(schlauch([[0,0.635,z],[c*0.045,0.40,z+s*0.045],[c*0.128,0.115,z+s*0.128]],0.0040,10,5),f); q(kugel(0.0085,7,5),f,{p:[c*0.128,0.115,z+s*0.128]}); for(const e of [-1,1]) q(schlauch([[c*0.128,0.112,z+s*0.128],[Math.cos(a+e*0.39)*0.137,0.040,z+Math.sin(a+e*0.39)*0.137],[Math.cos(a+e*0.72)*0.105,-0.050,z+Math.sin(a+e*0.72)*0.105],[0,-0.085,z]],0.0036,10,5),f); } q(kugel(0.016,9,7),f,{p:[0,-0.090,z],s:[1,1.4,1]}); for(let i=0;i<9;i++){ const a=i*0.7; q(schlauch([[Math.cos(a)*0.006,-0.10,z+Math.sin(a)*0.006],[Math.cos(a)*0.015,-0.16,z+Math.sin(a)*0.015],[Math.cos(a)*0.013,-0.235-(i%3)*0.012,z+Math.sin(a)*0.013]],0.0028,5,4),f); }
  q(glatt([[0,-0.070],[0.055,-0.068],[0.105,-0.020],[0.128,0.050],[0.124,0.115],[0.112,0.115],[0.108,0.090],[0,0.090]],26,2),0xc9c1b4,{p:[0,0,z]}); haengt(G,0,0.10,z,0.115,0.44,15,0.95,2); busch(G,0,0.10,z,0.85,18,6); }
/* Efeu über die ganze Wand */
function efeu(q,G,l){ const B=l/2-0.10, n=Math.max(4,Math.round(l/0.55)), P=[]; for(let i=0;i<=n;i++) P.push([-B+2*B*i/n,(i%2?-0.09:0.02),0.05]); ranke(G,P,1.15,30,2,0.0055); ranke(G,P.map(([x,y,z],i)=>[x,y+(i%2?0.09:-0.05),z+0.02]),1.0,26,5); const w=wurf(61); for(let i=1;i<n;i+=1){ if(i%2&&w()<0.35) continue; const x=-B+2*B*i/n+(w()-0.5)*0.15, h=0.18+w()*0.42; ranke(G,[[x,-0.05,0.055],[x+(w()-0.5)*0.10,-0.05-h*0.5,0.060],[x+(w()-0.5)*0.12,-0.05-h,0.055]],0.95,24,i+7,0.0036); } }

export const BOTANISCH={
  bo_tisch:      boden('Couchtisch mit Ablage',botTisch,[0,0,1.38,0.74],0.45,{statt:'tisch', ablage:[[0,0,1.30,0.66,0.445]]}),
  bo_regal:      boden('Pflanzenregal',pflanzenregal,[0,0,1.10,0.40],2.0),
  bo_juteteppich:matte('Juteteppich',juteteppich(JUTE_H,0xd2b27c,2.7,1.9,true),2.7,1.9),
  bo_rattanbett: nest('Rattankörbchen',rattanbett,[0,0,1.24,1.02],0.42,{x:0.02,z:0.06,y:0.140,vor:[0.10,0.95],box:[-0.62,0,-0.52,0.62,0.42,0.52]}),
  ...gross,
  bo_ampel:      wand('Makramee-Ampel',ampel,[-0.20,-0.36,0.20,0.72],{hoehe:1.85}),
  bo_efeu:       wand('Efeuranke',efeu,[-0.1,-0.30,0.1,0.10],{ganzeWand:true, festeHoehe:true, hoehe:2.62}),
  bo_kleinfarn:  klein('Farn im Tontopf',(t,G)=>{ farn(G,0,topf(t,'ton',0,0,0,0.085,0.125,TERRA,{untersetzer:true}),0,0.78,15,7); },[0,0,0.10],0.38),
  bo_aloe:       klein('Aloe',(t,G)=>{ aloe(G,0,topf(t,'gerade',0,0,0,0.062,0.105,BETON),0,0.92); },[0,0,0.08],0.30),
  bo_sukkulente: klein('Sukkulente',(t,G)=>{ rosette(G,0,topf(t,'wanne',0,0.008,0,0.072,0.070,0xa9a59c),0,0.92); t(dreh([[0,0],[0.095,0],[0.102,0.010],[0,0.007]],26),0xe6e0d4,L); },[0,0,0.10],0.18),
};
