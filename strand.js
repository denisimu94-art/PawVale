// Strandhaus (Nisis Bild vom 30.12.): Leinen, Blau und Weiß, Treibholz, Körbe, Muscheln und ein Surfbrett. Preise: DEKO in waren.js
import {TUCH,uni,gewebt,kissen,strang,ueberwurf,lose,rechts,links,moebel,eckpolster,eckrahmen,ECKE,ECK} from './sofas.js';
import {rundkorb,ovalteppich,flecht} from './wald.js';
import {ablagetisch} from './botanisch.js';
import {haengesessel} from './retro.js';
import {areca,pampas} from './gruen.js';
import {THREE,PI,Q,H,S,K,L,LACK,lackieren,EICHE,RATTAN,RATTAN_D,EISEN,KERAMIK,oberflaechen,boden,klein,wand,matte,nest,sessel,stab,balken,stapel,buch,wulst,oval,sitzkissen,stoffkissen,glas,flammen,glatt,leise,schein,leuchtet,gemalt,teil,rbox,zyl,kugel,ring,dreh,schlauch,bild,weben,netz,stoffMat,fleck,wurf,einmal,gitter,HELL} from './dekobau.js';

const TREIB=0xbba88f, TREIB_H=0xcbbaa2, TREIB_D=0xa08c73, WEISS=0xf3eee4, WEISS_D=0xe2dacb, BLASS=0xd9b98c;

/* ---------- Stoffe ---------- */
const streif=(grund,F)=>(c,w)=>{ c.fillStyle=grund; c.fillRect(0,0,w,w); let x=0; const s=F.reduce((a,[b])=>a+b,0), n=Math.round(1/s*F.length)||1; while(x<1) for(const [b,f] of F){ if(f){ c.fillStyle=f; c.fillRect(x*w,0,b*w+0.5,w); } x+=b; } };
export const MEER={ breit:gewebt(0.5,'leinen',streif('#f1ebdf',[[0.085,'#54739f'],[0.030,0],[0.016,'#54739f'],[0.030,0],[0.085,'#54739f'],[0.040,0],[0.012,'#c9b48f'],[0.0353,0]])), fein:gewebt(0.5,'leinen',streif('#f1ebdf',[[0.024,'#6a88ad'],[0.0385,0]])), blau:uni('#4a6896',0.5), creme:uni('#ece4d6'), nebel:uni('#a9b6b8',0.5) };

/* ---------- Ecksofa: Leinenhusse bis zum Boden, links und vorn eine Lehne, Strickdecke darüber ---------- */
function sofaStrand(t,G){ oberflaechen(); const f=0xe2d8c8, h=0xe9e0d1, n=0xcfc3ae, W=ECK.W, T=ECK.T, leg=(g,o)=>t(g,h,{...o,...S}), naht=(g,o)=>t(g,n,{...o,...S});
  eckrahmen((g,o)=>t(g,f,{...o,...S}),{unten:0.015,sitz:0.345,hoch:0.85,rein:0.004});
  t(rbox(0.21,0.645,0.985,0.040,3),f,{p:[-W+0.102,0.3375,-0.005],...S}); t(rbox(0.985,0.645,0.20,0.040,3),f,{p:[W-0.488,0.3375,T-0.098],...S});
  /* Falten der Husse an den Ecken und eine Naht rundherum */
  const falte=(x,z,w)=>{ for(const s of [-1,1]) t(rbox(0.022,0.305,0.008,0.003,1),0xd8cdbb,{p:[x+Math.cos(w)*s*0.0125,0.170,z-Math.sin(w)*s*0.0125],r:[0,w+s*0.20,0],...S}); }; falte(-W+0.225,0.440,0); falte(0.385,0.440,0); falte(0.392,T-0.225,-Q);
  t(schlauch([[-W+0.215,0.352,0.437],[0.395,0.352,0.437]],0.0045,2,5),n,S); t(schlauch([[0.394,0.352,0.437],[0.394,0.352,T-0.20]],0.0045,2,5),n,S);
  eckpolster(leg,naht,{arm:0.205,ende:0.20,rund:0.075,rh:0.52,ry:0.755});
  kissen(G,MEER.breit,0.232,[-0.93,0.735,-0.020,0.34,-0.22,0.09]); kissen(G,MEER.creme,0.215,[-0.60,0.720,0.010,0.12,-0.26,-0.06]); kissen(G,MEER.fein,0.215,[0.83,0.720,-0.050,-0.66,-0.24,0.05]); kissen(G,MEER.blau,0.225,[0.47,0.730,-0.020,-0.16,-0.24,-0.08]);
  lose(G,[{tex:MEER.creme,g:0.215,da:[0.93,0.715,0.52,-1.36,-0.24,0.05],weg:[1.045,0.735,0.36,-1.50,-0.15],wann:rechts},{tex:MEER.blau,g:0.225,da:[0.94,0.730,0.92,-1.70,-0.22,-0.08],weg:[1.05,0.740,1.06,-1.62,-0.14],wann:rechts}]);
  ueberwurf(G,[[0.72,0.523,0.80],[0.72,0.527,0.94],[0.725,0.540,1.08],[0.73,0.590,1.175],[0.735,0.690,1.222],[0.74,0.712,1.31],[0.745,0.680,1.402],[0.75,0.560,1.432],[0.752,0.42,1.436],[0.755,0.28,1.436],[0.757,0.17,1.434]],[-1,0,0],[-1,0,0],{breit:0.44,f:0xe6dcc8,fr:0xeee5d3}); fleck(0.1,0.25,3.4,2.4); }

/* ---------- Tisch und Kommode ---------- */
function tisch(t,G){ ablagetisch(t,TREIB,TREIB_H,TREIB_D,y=>{ t(rbox(0.36,0.090,0.24,0.012),RATTAN_D,{p:[-0.30,y+0.046,0.05],...K}); t(rbox(0.31,0.012,0.19,0.004),0x7a5c3a,{p:[-0.30,y+0.088,0.05]}); for(const [x,z,r,f] of [[-0.38,0.03,0.040,0xe9ddcc],[-0.29,0.08,0.034,0xb9c6c6],[-0.21,0.03,0.038,0xe3cfb4]]) t(kugel(r,14,10),f,{p:[x,y+0.098,z],s:[1,0.75,1.1]}); stapel(t,0.22,y,0.02,[0x9fb8c4,0xe9e2d4,0x7d97a8,0xcfc3ae],0.34,0.24,21); }); }
/* weiße Kommode mit senkrechten Brettern */
function kommode(t){ lackieren(); const b=1.24, d=0.42, h=0.80, k=LACK; for(const x of [-1,1]) for(const z of [-1,1]) t(rbox(0.055,0.12,0.055,0.006),WEISS_D,{p:[x*(b/2-0.045),0.06,z*(d/2-0.045)],...k}); t(rbox(b,h-0.14,d,0.008),WEISS,{p:[0,0.10+(h-0.14)/2,0],...k}); t(rbox(b+0.06,0.034,d+0.045,0.007),WEISS,{p:[0,h-0.017,0.004],...k});
  for(const s of [-1,1]){ t(rbox(b/2-0.045,0.135,0.016,0.005),0xf8f4ec,{p:[s*(b/4-0.004),0.665,d/2+0.004],...k}); t(rbox(b/2-0.075,0.105,0.006,0.002,1),WEISS_D,{p:[s*(b/4-0.004),0.665,d/2+0.0115],...k}); t(kugel(0.015,12,9),0xb7966a,{p:[s*(b/4-0.004),0.665,d/2+0.027],...L}); }
  for(let i=0;i<4;i++){ const w=b/4-0.022, x=-b/2+b/4*(i+0.5); t(rbox(w,0.42,0.016,0.005),0xf8f4ec,{p:[x,0.365,d/2+0.004],...k}); for(let j=0;j<4;j++) t(rbox(w/4-0.007,0.36,0.006,0.002,1),j%2?0xf3ede1:0xefe8da,{p:[x-w/2+w/4*(j+0.5),0.365,d/2+0.0125],...k}); t(kugel(0.012,10,8),0xb7966a,{p:[x+(i%2?-1:1)*(w/2-0.028),0.42,d/2+0.026],...L}); } fleck(0,0,1.9,0.9); }

/* ---------- Teppich, Körbe, Hundekorb ---------- */
const RUND=einmal(()=>flecht(900,900,'#b8935f',['#dcb985','#cfa873','#c29a63','#e6c898']));
const BAUCH=[[0,0],[0.70,0],[0.86,0.03],[0.97,0.16],[1.0,0.32],[0.96,0.47],[0.86,0.56],[0.80,0.62],[0.83,0.78],[0.86,1.0]];
/* bauchiger Seegraskorb: unten rund, oben gerade, zwei Henkel. farbe(h): unten weiß, wenn gewünscht */
function bauchkorb(t,r,h,{f=0xd2a76c,d=0xb98a50,unten=0,rand=0.86}={}){ const P=BAUCH.map(([a,b])=>[a*r,b*h]), innen=[[0.82*r,h],[0.79*r,0.72*h],[0.70*r,0.30*h],[0,0.26*h]]; if(unten){ t(dreh(P.slice(0,6),36),unten,K); t(dreh(P.slice(5),36),f,K); } else t(dreh(P,36),f,K); t(dreh(innen,30),d,K); for(let i=1;i<9;i++){ const u=i/9, a=P[Math.min(P.length-1,1+(u*8|0))], q=P[Math.min(P.length-1,2+(u*8|0))], v=u*8%1; t(ring(a[0]+(q[0]-a[0])*v+0.001,0.0050,36,5),unten&&u<0.52?0xe6ddcc:d,{p:[0,a[1]+(q[1]-a[1])*v,0],r:[Q,0,0],...K}); } t(ring(rand*r,0.0125,38,7),d,{p:[0,h,0],r:[Q,0,0],...K}); for(const s of [-1,1]) t(schlauch([[s*rand*r,h-0.03,-0.055],[s*rand*r*1.10,h+0.075,-0.045],[s*rand*r*1.10,h+0.105,0],[s*rand*r*1.10,h+0.075,0.045],[s*rand*r,h-0.03,0.055]],0.0085,16,6),d,K); }
const knuddel=(t,L)=>{ for(const [x,y,z,r,f,w] of L) t(rbox(r*2,r*1.15,r*1.7,r*0.55,3),f,{p:[x,y,z],r:[0.25,w,0.18],...S}); };
function korbHoch(t){ rundkorb(t,0.215,0.42,0xc08f55,0xa67640); t(zyl(0.18,0.18,0.02,24),0x8b9ea6,{p:[0,0.355,0],...S}); knuddel(t,[[-0.07,0.41,0.03,0.085,0xa9bcc3,0.4],[0.08,0.415,-0.04,0.082,0x8fa6b0,-0.5],[0.03,0.425,0.09,0.070,0xc4d0d2,1.1]]); fleck(0,0,0.85,0.85); }
function korbBauch(t){ bauchkorb(t,0.245,0.36,{unten:0xf1ece0}); knuddel(t,[[-0.07,0.335,0.02,0.090,0x86a3b8,0.3],[0.085,0.330,0.03,0.080,0xb4c4c8,-0.6],[0.01,0.33,-0.09,0.080,0x9fb3bc,1.2]]); fleck(0,0,0.95,0.95); }
function palmkorb(t,G){ bauchkorb(t,0.225,0.32,{}); t(zyl(0.17,0.17,0.01,26),0x4f382a,{p:[0,0.262,0]}); areca(G,0,0.26,0,1.12,12,3); fleck(0,0,1.1,1.1); }
const WEIDE=einmal(()=>stoffMat(bild(512,512,(c,w)=>{ c.fillStyle='#b98654'; c.fillRect(0,0,w,w); weben(c,w,w,'korb',0.50); },{wdh:[1.5,1.5]}),{hoch:0.013,schimmer:0.05,hell:HELL.korb,rau:0.8}));
/* Hundekorb aus Weide, vorn ausgeschnitten, das Kissen ist gestreift */
function hundekorb(t,G){ const vorn=u=>{ const a=Math.abs(((u-0.25+0.5)%1+1)%1-0.5), v=Math.min(1,a/0.105); return 0.42+0.72*Math.pow(v,3)*(1-0.12*Math.cos(Math.max(0,a-0.105)*7)); }; wulst(G,oval(0.52,0.40),[[-0.02,0.03],[0.00,0.10],[0.040,0.29],[0.062,0.305],[0.092,0.29],[0.080,0.10],[0.05,0.02],[0.02,0.0]],vorn,null,{n:104,lang:4,mat:WEIDE()}); const P=[]; for(let i=0;i<64;i++){ const u=i/64, [x,z,nx,nz]=oval(0.52,0.40)(u); P.push([x+nx*0.064,0.10+0.205*vorn(u)+0.006,z+nz*0.064]); } t(schlauch(P,0.018,140,7,true),0x9c6d3e,K); t(schlauch(P.map((_,i)=>{ const [x,z,nx,nz]=oval(0.52,0.40)(i/64); return [x+nx*0.066,0.030,z+nz*0.066]; }),0.017,90,6,true),0x9c6d3e,K);
  sitzkissen(t,oval(0.510,0.390),[0,0],0.018,0.030,0xa97a48,{m:'korb'}); stoffkissen(G,MEER.fein(),oval(0.482,0.362),[0,0],0.046,0.092,{n:56,mass:0.62}); t(rbox(0.44,0.115,0.17,0.055,4),0xe3d8c5,{p:[0.02,0.195,-0.272],r:[-0.25,0,0],...S}); t(kugel(0.012,8,6),0xc9bba2,{p:[0.02,0.206,-0.190],s:[1,1,0.4]}); fleck(0,0,1.9,1.6); }

/* ---------- Wand ---------- */
const rahmen=(q,b,h,f=0xc9a470)=>{ q(rbox(b,h,0.028,0.006),f,{p:[0,0,0.017],...H}); q(rbox(b-0.052,h-0.052,0.012,0.003),0xfaf7ef,{p:[0,0,0.0275]}); };
const himmel=(c,w,h,bis)=>{ const g=c.createLinearGradient(0,0,0,bis); g.addColorStop(0,'#a9cbe2'); g.addColorStop(1,'#e8eff0'); c.fillStyle=g; c.fillRect(0,0,w,h); const z=wurf(83); for(let i=0;i<70;i++){ c.globalAlpha=0.10+z()*0.16; c.fillStyle='#ffffff'; c.beginPath(); c.ellipse(z()*w,bis*(0.10+z()*0.75),w*(0.04+z()*0.12),h*(0.012+z()*0.035),0,0,7); c.fill(); } for(let i=0;i<26;i++){ c.globalAlpha=0.05+z()*0.07; c.fillStyle='#7fa9cc'; c.beginPath(); c.ellipse(z()*w,bis*z()*0.8,w*(0.05+z()*0.10),h*(0.02+z()*0.03),z(),0,7); c.fill(); } c.globalAlpha=1; };
const see=(c,w,y0,y1,F=['#3f78a8','#5f9cc0','#86bccf','#2f5f92'])=>{ const z=wurf(59), g=c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,'#5f93b8'); g.addColorStop(1,'#8fc3cf'); c.fillStyle=g; c.fillRect(0,y0,w,y1-y0); for(let i=0;i<120;i++){ const u=z(), y=y0+(y1-y0)*u; c.globalAlpha=0.16+z()*0.26; c.fillStyle=i%5?F[z()*4|0]:'#f4fbfb'; c.beginPath(); c.ellipse(z()*w,y,w*(0.03+z()*0.09)*(0.4+u),2+5*u*z(),0,0,7); c.fill(); } c.globalAlpha=1; };
const SEGEL=einmal(()=>bild(360,540,(c,w,h)=>{ himmel(c,w,h,h*0.62); c.fillStyle='rgba(98,128,120,.55)'; c.fillRect(0,h*0.605,w,h*0.012); see(c,w,h*0.62,h); const boot=(x,y,g)=>{ c.strokeStyle='#5a4a3e'; c.lineWidth=g*0.022; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-g*1.25); c.stroke(); c.fillStyle='#fbf8f0'; c.beginPath(); c.moveTo(x+g*0.03,y-g*1.20); c.quadraticCurveTo(x+g*0.42,y-g*0.55,x+g*0.50,y-g*0.13); c.lineTo(x+g*0.03,y-g*0.13); c.fill(); c.fillStyle='#e6edf0'; c.beginPath(); c.moveTo(x-g*0.03,y-g*1.12); c.quadraticCurveTo(x-g*0.26,y-g*0.55,x-g*0.40,y-g*0.13); c.lineTo(x-g*0.03,y-g*0.13); c.fill(); c.fillStyle='#fdfbf6'; c.beginPath(); c.moveTo(x-g*0.52,y-g*0.08); c.quadraticCurveTo(x-g*0.36,y+g*0.17,x-g*0.10,y+g*0.17); c.lineTo(x+g*0.30,y+g*0.17); c.quadraticCurveTo(x+g*0.54,y+g*0.10,x+g*0.62,y-g*0.10); c.quadraticCurveTo(x,y-g*0.02,x-g*0.52,y-g*0.08); c.fill(); c.strokeStyle='#4a6c9c'; c.lineWidth=g*0.045; c.beginPath(); c.moveTo(x-g*0.42,y+g*0.06); c.quadraticCurveTo(x,y+g*0.12,x+g*0.52,y+g*0.02); c.stroke(); c.globalAlpha=0.35; c.fillStyle='#fbfaf4'; for(let i=0;i<6;i++){ c.beginPath(); c.ellipse(x+g*(i%2?0.08:-0.06),y+g*(0.28+i*0.09),g*(0.34-i*0.035),g*0.018,0,0,7); c.fill(); } c.globalAlpha=1; }; boot(w*0.33,h*0.715,w*0.33); boot(w*0.74,h*0.680,w*0.25); leise(c,w,h,0.35); }));
const DUENE=einmal(()=>bild(400,460,(c,w,h)=>{ himmel(c,w,h,h*0.46); see(c,w,h*0.46,h*0.76); c.globalAlpha=0.9; c.fillStyle='#fbfaf3'; for(const [y,a] of [[0.60,6],[0.68,8],[0.745,11]]){ c.beginPath(); c.moveTo(0,h*y); for(let x=0;x<=w;x+=8) c.lineTo(x,h*y+Math.sin(x*0.035+y*20)*a); for(let x=w;x>=0;x-=8) c.lineTo(x,h*y+a*0.9+Math.sin(x*0.05+y*9)*a*0.7); c.fill(); } c.globalAlpha=1; const g=c.createLinearGradient(0,h*0.74,0,h); g.addColorStop(0,'#eeddbb'); g.addColorStop(1,'#dcc08e'); c.fillStyle=g; c.beginPath(); c.moveTo(0,h*0.80); c.quadraticCurveTo(w*0.4,h*0.74,w,h*0.79); c.lineTo(w,h); c.lineTo(0,h); c.fill(); const z=wurf(37); for(let i=0;i<120;i++){ const x=w*(0.52+z()*0.5)*(i%3?1:0.4), y=h*(0.88+z()*0.12), l=h*(0.10+z()*0.16); c.strokeStyle=['#9aa45c','#b8b06a','#cdbb7c','#7f9150'][z()*4|0]; c.lineWidth=1.5+z()*1.8; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+l*0.10,y-l*0.6,x+l*(0.2+z()*0.35),y-l); c.stroke(); } leise(c,w,h,0.35); }));
function segelbild(q,G){ rahmen(q,0.60,0.84); gemalt(G,SEGEL(),0.42,0.63,[0,0,0.0345]); }
function meerbild(q,G){ rahmen(q,0.50,0.58); gemalt(G,DUENE(),0.36,0.42,[0,0,0.0345]); }
function bord(q){ lackieren(); q(rbox(1.10,0.046,0.23,0.007),WEISS,{p:[0,0,0.116],...LACK}); q(rbox(1.09,0.006,0.222,0.002,1),WEISS_D,{p:[0,-0.025,0.115],...LACK}); }
/* Rattanlampe: eine Kuppel aus schrägen Streben an einem Holzarm */
function rattanlampe(q,G){ const z=0.38, f=0xd9a868, d=0xbd8a4c, R=u=>0.045+0.262*Math.sin(Math.pow(u,0.62)*Q*1.12), y=u=>0.225-0.395*Math.pow(u,1.35), an=(a,u)=>[Math.sin(a)*R(u),y(u),z+Math.cos(a)*R(u)];
  q(rbox(0.050,0.34,0.022,0.007),BLASS,{p:[0,0.45,0.012],...H}); balken(q,[0,0.565,0.02],[0,0.565,z+0.04],0.026,BLASS,H); balken(q,[0,0.36,0.03],[0,0.555,0.20],0.018,BLASS,H); q(zyl(0.0032,0.0032,0.34,6),0x4a3b30,{p:[0,0.390,z]}); q(zyl(0.050,0.052,0.020,24),d,{p:[0,0.232,z],...K});
  for(const s of [-1,1]) for(let i=0;i<24;i++){ const a=i/24*2*PI, P=[]; for(let k=0;k<=7;k++) P.push(an(a+s*k/7*1.05,k/7)); q(schlauch(P,0.0040,9,4),i%2?f:0xe3b87c,K); } for(const u of [0.10,0.34,0.62,0.86,0.97,1]) q(ring(R(u)+0.002,u>0.95?0.0075:0.0050,48,6),d,{p:[0,y(u),z],r:[Q,0,0],...K});
  leuchtet(G,kugel(0.042,14,10),0xfff1cf,1.4,[0,0.055,z],0xffc879,{ohne:1}); q(zyl(0.018,0.020,0.060,12),0x6b4a2e,{p:[0,0.120,z]}); schein(G,0,0.02,z,1.05); }

/* ---------- Surfbrett: lehnt an der Wand ---------- */
const BRETT=(k=1)=>{ const s=new THREE.Shape(), P=[]; for(let i=0;i<=22;i++){ const u=i/22; P.push([0.232*k*Math.pow(Math.sin(PI*Math.min(1,Math.pow(u*0.945+0.055,0.86))),0.62),1.84*u*k+(1-k)*0.92]); } s.moveTo(-P[0][0],P[0][1]); s.lineTo(P[0][0],P[0][1]); for(const [x,y] of P.slice(1)) s.lineTo(x,y); for(const [x,y] of P.reverse().slice(1)) s.lineTo(-x,y); return s; };
const SURF=einmal(()=>bild(256,1024,(c,w,h)=>{ c.fillStyle='#f0e4cd'; c.fillRect(0,0,w,h); for(const s of [-1,1]){ c.fillStyle='#7fb9b8'; c.beginPath(); c.moveTo(w/2+s*w*0.16,h); c.quadraticCurveTo(w/2+s*w*0.20,h*0.5,w/2+s*w*0.10,h*0.08); c.lineTo(w/2+s*w*0.34,h*0.02); c.quadraticCurveTo(w/2+s*w*0.52,h*0.5,w/2+s*w*0.42,h); c.fill(); c.strokeStyle='#fbf6ea'; c.lineWidth=7; c.beginPath(); c.moveTo(w/2+s*w*0.16,h); c.quadraticCurveTo(w/2+s*w*0.20,h*0.5,w/2+s*w*0.10,h*0.08); c.stroke(); } c.fillStyle='#a87848'; c.fillRect(w/2-3,0,6,h); const z=wurf(23); c.globalAlpha=0.05; c.fillStyle='#8a6a42'; for(let i=0;i<60;i++) c.fillRect(z()*w,0,1+z()*2,h); c.globalAlpha=1; }));
function surfbrett(t,G){ const k=-0.115, y0=0.015, z0=0.10; const g=strang(BRETT(),0.052,0.022,8); t(g,0xf3ead8,{p:[0,y0,z0],r:[k,0,0],...L}); const v=new THREE.ShapeGeometry(BRETT(0.965),6), p=v.attributes.position, u=v.attributes.uv; for(let i=0;i<p.count;i++) u.setXY(i,p.getX(i)/0.464+0.5,p.getY(i)/1.84); const m=netz(G,v,new THREE.MeshStandardMaterial({map:SURF(),roughness:0.30}),0,y0+0.0268*Math.sin(-k),z0+0.0268*Math.cos(k)); m.rotation.x=k; m.castShadow=false; fleck(0,0.05,0.8,0.5); }

/* ---------- Kleinigkeiten ---------- */
const einmach=(L_,x,z,r,h)=>L_.push([glatt([[0,0],[r*0.92,0],[r,r*0.14],[r,h*0.70],[r*0.86,h*0.82],[r*0.72,h*0.87],[r*0.72,h]],24,2),[x,0,z]]);
function glaeser(t,G){ const g=[]; einmach(g,-0.095,0,0.062,0.185); einmach(g,0.045,0.015,0.048,0.135); einmach(g,0.135,-0.015,0.036,0.095); glas(G,g,0x8fcfc8,0.38); for(const [x,z,r,h,f] of [[-0.095,0,0.047,0.185,0xb88a58],[0.045,0.015,0.037,0.135,0xb88a58],[0.135,-0.015,0.028,0.095,0xc79a68]]) t(zyl(r*1.02,r*0.94,0.022,18),f,{p:[x,h+0.006,z]}); const z=wurf(67), F=[0xe9d9bf,0xc9a98a,0x9a7f68,0xf3ece0,0xb7c4c2]; for(const [x,u,r,h,n] of [[-0.095,0,0.050,0.075,34],[0.045,0.015,0.037,0.070,24],[0.135,-0.015,0.027,0.045,14]]) for(let i=0;i<n;i++){ const a=i*2.4, k=r*0.82*Math.sqrt(z()); t(kugel(0.0095+z()*0.004,6,5),F[z()*5|0],{p:[x+Math.cos(a)*k,0.012+h*i/n,u+Math.sin(a)*k],s:[1.2,0.7,1]}); } }
/* Koralle: Äste, die sich teilen */
function ast(t,p,d,l,r,n,z,f){ const e=p.map((v,i)=>v+d[i]*l); stab(t,p,e,r,r*0.80,f,{},6); if(n===0){ t(kugel(r*0.92,7,5),f,{p:e}); return; } for(let i=0,m=2+(z()<0.35?1:0);i<m;i++){ const q=d.map((v,k)=>v+(z()-0.5)*(k===1?0.45:1.35)); q[1]=Math.max(0.12,q[1]); const g=Math.hypot(...q); ast(t,e,q.map(v=>v/g),l*(0.70+z()*0.16),r*0.78,n-1,z,f); } }
const koralle=(t,x,y,z0,g,f,saat)=>{ const z=wurf(saat*521+3); z(); t(kugel(0.030*g,10,7),f,{p:[x,y+0.008*g,z0],s:[1.5,0.6,1.3]}); for(let i=0;i<6;i++){ const a=i/6*6.283+z()*0.5, d=[Math.cos(a)*0.62,0.85,Math.sin(a)*0.50], l=Math.hypot(...d); ast(t,[x+Math.cos(a)*0.018*g,y+0.012*g,z0+Math.sin(a)*0.014*g],d.map(v=>v/l),0.044*g,0.0095*g,2,z,f); } };
function korallen(t){ const h=stapel(t,0,0,0,[0xcdbb9d,0x8fb0bd],0.24,0.17,9); koralle(t,0,h,0,1.15,0xf1e2d0,5); }
/* Seeigel mit Rippen, Jakobsmuschel und eine stachelige Schnecke */
const seeigel=(t,x,y,z,r,f)=>t(gitter(36,9,(i,j)=>{ const a=i/36*2*PI, b=j/9*PI, k=r*(1+0.055*Math.cos(a*9))*Math.max(0.02,Math.sin(b)); return [x+Math.cos(a)*k,y+r*0.62-Math.cos(b)*r*0.62,z+Math.sin(a)*k]; },(i,j)=>i%4<2?f:0xf6eadb,{zuU:true,innen:true}),0);
const jakob=(t,x,y,z,r,f,w=0,kipp=-1.0)=>t(gitter(26,6,(i,j)=>{ const a=-1.25+2.5*i/26, u=j/6, k=r*(0.10+0.90*u)*(1+0.02*Math.cos(i*1.45)); return [Math.sin(a)*k,Math.cos(a)*k,r*0.30*Math.sin(u*2.5)*Math.cos(a*0.9)+r*0.035*Math.cos(i*PI/1.62)*u]; },(i,j)=>i%4<2?f:0xf8eee0,{}),0,{p:[x,y,z],r:[kipp,w,0],m:'doppelt'});
function schnecke(t,x,y,z0,g,f,d){ const N=22; let l=null; for(let i=0;i<N;i++){ const u=i/N, a=u*11, r=0.062*g*Math.pow(1-u,1.15)+0.004*g, k=0.050*g*Math.pow(1-u,1.4), p=[x-0.075*g+u*0.17*g,y+0.050*g*(1-u*0.35)+Math.cos(a)*k*0.35,z0+Math.sin(a)*k*0.35]; t(kugel(r,12,9),i%3?f:d,{p,s:[0.75,1,1]}); if(i<13&&i%2===0) for(const w of [0.2,1.5,2.8]) { const c=Math.cos(w+a*0.2), s=Math.sin(w+a*0.2); stab(t,[p[0],p[1]+c*r*0.8,p[2]+s*r*0.8],[p[0]-0.012*g,Math.max(y+0.002,p[1]+c*r*1.65),p[2]+s*r*1.65],r*0.24,r*0.05,f,{},6); } } t(kugel(0.026*g,12,8),0xe8bda4,{p:[x-0.108*g,y+0.036*g,z0+0.020*g],s:[0.6,0.95,0.8]}); }
function muscheln(t){ const h=stapel(t,-0.02,0,-0.01,[0x9db7bf,0xe5dccb],0.28,0.19,15); schnecke(t,-0.02,h,-0.02,0.95,0xf3e6d6,0xe6d0ba); jakob(t,0.155,0.012,0.065,0.052,0xe0b59b,0.3,-1.25); seeigel(t,-0.175,0,0.075,0.034,0xd9b7a2); }
function pampasvase(t,G){ glas(G,[[glatt([[0,0],[0.050,0],[0.060,0.012],[0.062,0.080],[0.056,0.115],[0.030,0.142],[0.029,0.165],[0.034,0.172]],26,3)]],0x8ecbc6,0.42); pampas(G,0,0.165,0,1,[[0.2,0.16,0.36],[1.5,0.10,0.42],[2.7,0.17,0.34],[3.9,0.12,0.40],[5.2,0.15,0.35],[0.9,0.05,0.45]]); }
function tablett(t,G){ t(dreh([[0,0],[0.135,0],[0.185,0.028],[0.190,0.036],[0.180,0.036],[0.130,0.012],[0,0.010]],44),0xf0e9dc,L); const y=0.011; for(const [x,z,r,h] of [[-0.030,-0.045,0.038,0.100],[0.055,-0.010,0.033,0.068]]){ t(glatt([[0,0],[r,0],[r,h*0.95],[r*0.94,h],[r*0.80,h-0.006],[0,h-0.010]],20,2),0xf7f0e0,{p:[x,y,z]}); t(zyl(0.0016,0.0016,0.016,5),0x3a2c22,{p:[x,y+h,z]}); } flammen(G,[[-0.030,y+0.104,-0.045],[0.055,y+0.072,-0.010]],0.9); schein(G,0.01,0.13,-0.03,0.42);
  seeigel(t,-0.100,y,0.040,0.038,0xd3a58c); seeigel(t,0.105,y,0.060,0.030,0xe0b9a0); jakob(t,0.015,y+0.012,0.095,0.042,0xdba98d,-0.2,-1.15); jakob(t,-0.045,y+0.010,0.100,0.034,0xe8c9b0,0.5,-1.2); t(kugel(0.018,12,9),0xf0e2d2,{p:[0.062,y+0.013,0.098],s:[1.3,0.7,1]}); t(kugel(0.015,12,9),0xe3cdb8,{p:[-0.125,y+0.011,-0.025],s:[1.2,0.7,1]}); }
function kerzenglas(t,G){ const h=stapel(t,0,0,0,[0xe6dfd2,0x7fa3b5],0.25,0.18,33); t(zyl(0.036,0.036,0.048,22),0xf8f1e2,{p:[0,h+0.030,0]}); t(zyl(0.0015,0.0015,0.014,5),0x3a2c22,{p:[0,h+0.060,0]}); flammen(G,[[0,h+0.062,0]],0.85); glas(G,[[dreh([[0,0],[0.041,0],[0.043,0.004],[0.043,0.092],[0.040,0.092],[0.039,0.006],[0,0.005]],26),[0,h,0]]],0xe6efec,0.30); schein(G,0,h+0.08,0,0.34); }

export const STRAND={
  sofa_strand:   moebel('Strandhaus',sofaStrand,2.74,ECKE),
  st_haengesessel:sessel('Hängesessel am Seil',(t,G)=>haengesessel(t,G,{f:0xe0b57e,d:0xc99a60,sitz:0xf0e9dc,lehn:0xb4c0c2,knopf:0x93a3a6,staender:0xe9e2d4,seil:0xcfa872}),[0,-0.12,1.06,1.16],2.02,0.55,0.095,{luftig:0.35}),
  st_tisch:      boden('Treibholz-Tisch',tisch,[0,0,1.38,0.74],0.45,{statt:'tisch', ablage:[[0,0,1.30,0.66,0.445]]}),
  st_kommode:    boden('Weiße Kommode',kommode,[0,0,1.30,0.47],0.80,{ablage:[[0,0,1.22,0.38,0.80]]}),
  st_teppich:    matte('Runder Juteteppich',ovalteppich(RUND,2.4,2.4,0xb08a55),2.4,2.4,{rundF:true}),
  st_hundekorb:  nest('Weiden-Hundekorb',hundekorb,[0,0,1.24,1.02],0.42,{x:0.02,z:0.06,y:0.140,vor:[0.10,0.95],box:[-0.62,0,-0.52,0.62,0.42,0.52]}),
  st_palme:      boden('Palme im Seegraskorb',palmkorb,[0,0,0.25],1.50),
  st_korb:       boden('Hoher Korb',korbHoch,[0,0,0.25],0.50),
  st_bauchkorb:  boden('Bauchiger Korb',korbBauch,[0,0,0.26],0.48),
  st_surfbrett:  boden('Surfbrett',surfbrett,[0,0.02,0.50,0.30],1.86),
  st_rattanlampe:wand('Rattanlampe',rattanlampe,[-0.31,-0.19,0.31,0.63],{hoehe:1.95}),
  st_segelbild:  wand('Segelboote',segelbild,[-0.31,-0.43,0.31,0.43],{hoehe:1.68}),
  st_meerbild:   wand('Dünen und Meer',meerbild,[-0.26,-0.30,0.26,0.30],{hoehe:1.70}),
  st_bord:       wand('Weißes Wandbord',bord,[-0.56,-0.04,0.56,0.34],{hoehe:1.45, ablage:[[0,0.120,1.04,0.19,0.024]]}),
  st_glaeser:    klein('Gläser vom Strand',glaeser,[0.015,0,0.38,0.14],0.22),
  st_koralle:    klein('Koralle auf Büchern',korallen,[0,0,0.26,0.20],0.24),
  st_muscheln:   klein('Muscheln',muscheln,[-0.01,0.01,0.42,0.24],0.16),
  st_pampas:     klein('Pampasgras',pampasvase,[0,0,0.095],0.62),
  st_tablett:    klein('Schale mit Kerzen',tablett,[0,0,0.19],0.16,{luftig:0.45}),
  st_kerze:      klein('Kerze im Glas',kerzenglas,[0,0,0.26,0.20],0.18),
};
