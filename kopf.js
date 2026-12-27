// Kopf, Augen, Nase, Mund und Ohren nach Nisis Gesichtsblatt. Alle Punkte sind direkt aus den Ansichten abgelesen.
import * as THREE from 'three';
import {grundform, P, smin, smax, ell, kegel} from './kopfform.js';

const klemm=(v,a=0,b=1)=>v<a?a:v>b?b:v, glatt=(a,b,x)=>{const t=klemm((x-a)/(b-a));return t*t*(3-2*t)};
const gauss=d=>Math.exp(-d*d), V=(x,y,z)=>new THREE.Vector3(x,y,z), F=c=>new THREE.Color(c);
const grad=(f,x,y,z,e=0.0012)=>{ const a=f(x+e,y,z)-f(x-e,y,z), b=f(x,y+e,z)-f(x,y-e,z), c=f(x,y,z+e)-f(x,y,z-e), l=Math.hypot(a,b,c)||1; return V(a/l,b/l,c/l); };
const aufHaut=(p,f,hoch=0)=>{ for(let i=0;i<14;i++) p.addScaledVector(grad(f,p.x,p.y,p.z),-f(p.x,p.y,p.z)*0.8); return p.addScaledVector(grad(f,p.x,p.y,p.z),hoch); };

/* ---------- Ablesen aus dem Blatt ---------- */
// Vorderansicht (die Kamera schaut leicht von oben, deshalb hängt die Höhe etwas von der Tiefe ab)
const vx=u=>(u-726)/3000, vy=(v,z)=>0.503+(485-v)/3000+(z-0.255)*0.125;
const G=grundform(P);
// von vorn auf eine Form treffen
function vorne(f,x,y){ let z=0.55; for(let i=0;i<200;i++){ const d=f(x,y,z); if(d<0.0003) break; z-=Math.max(d*0.7,0.0006); if(z<0) break; } return z; }
function blatt(u,v,f=G){ const x=vx(u); let z=0.3, y=0; for(let i=0;i<3;i++){ y=vy(v,z); z=vorne(f,x,y); } return V(x,y,z); }

/* ---------- glatte Linienzüge ---------- */
const spline=(pts,zu,n)=>new THREE.CatmullRomCurve3(pts,zu,'centripetal').getSpacedPoints(n);
function vieleck(poly){ return (px,py)=>{ let d=1e9, drin=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const [ax,ay]=poly[i],[bx,by]=poly[j], ex=bx-ax,ey=by-ay, wx=px-ax,wy=py-ay, t=klemm((wx*ex+wy*ey)/(ex*ex+ey*ey||1)), qx=wx-ex*t,qy=wy-ey*t;
  d=Math.min(d,qx*qx+qy*qy); if((ay>py)!==(by>py) && px<ex*wy/ey+ax) drin=!drin; } return drin?-Math.sqrt(d):Math.sqrt(d); }; }
// Abstand zu einem Umriss einmal in ein Raster rechnen und dann nur noch ablesen (viel schneller beim Laden)
function raster(f,x0,x1,y0,y1,h=0.0016){ const nx=Math.ceil((x1-x0)/h)+1, ny=Math.ceil((y1-y0)/h)+1, V=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) V[j*nx+i]=f(x0+i*h,y0+j*h);
  return (x,y)=>{ let u=(x-x0)/h, v=(y-y0)/h, raus=0; const cu=u<0?0:u>nx-1.001?nx-1.001:u, cv=v<0?0:v>ny-1.001?ny-1.001:v;
    if(cu!==u||cv!==v){ const du=(u-cu)*h, dv=(v-cv)*h; raus=Math.sqrt(du*du+dv*dv); }
    const i=cu|0, j=cv|0, a=cu-i, b=cv-j, p=j*nx+i; return (V[p]*(1-a)+V[p+1]*a)*(1-b)+(V[p+nx]*(1-a)+V[p+nx+1]*a)*b+raus; }; }
const rund=(pts,n=56)=>spline(pts.map(([a,b])=>V(a,b,0)),true,n).map(p=>[p.x,p.y]);

/* ---------- Mund ---------- */
const weich=(x,y,z)=>smin(G(x,y,z), kegel(Math.abs(x),y,z, [0.04,0.385,0.334],[0.08,0.386,0.262], 0.025,0.013), 0.03);
const voll=(x,y,z)=>{ const d=weich(x,y,z); return (z<0.17||y>0.52||y<0.34)?d:smin(d, kegel(Math.abs(x),y,z, [0.034,0.427,0.322],[0.08,0.428,0.256], 0.043,0.027), 0.045); };
const MUND_U=[[726,902],[704,909],[680,918.5],[648,930],[616,941],[581,948.5],[552,947],[524,937.5],[500,920.5],[481,896],[469,874],[460,858]];
function vonVorn(u,v,f,hoch=0){ const x=vx(u), ys=0.503+(485-v)/3000; let z=0.55, y=ys;
  for(let i=0;i<500&&z>0.15;i++){ y=ys+(z-0.255)*0.125; const d=f(x,y,z); if(d<0.0002) break; z-=Math.max(d*0.65,0.0003); }
  const p=V(x,y,z); return hoch?p.addScaledVector(grad(f,x,y,z),hoch):p; }
const bahnUV=(pts,n)=>spline(pts.map(([u,v])=>V(u,v,0)),false,n).map(p=>[p.x,p.y]);
const MUND_UV=[-1,1].map(s=>MUND_U.map(([u,v])=>[s<0?u:1452-u,v])), PHIL_UV=[[726,808],[726,855],[726,902]];
const mundPunkte=uv=>uv.map(([u,v])=>vonVorn(u,v,voll));
export const MUND=MUND_UV.map(mundPunkte), PHIL=mundPunkte(PHIL_UV);
const ECKEN=MUND.map(l=>l[l.length-1]);
const strecke=(p,a,b)=>{ const bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,px=p[0]-a.x,py=p[1]-a.y,pz=p[2]-a.z, t=klemm((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz||1)); return Math.hypot(px-bx*t,py-by*t,pz-bz*t); };
const BART=[[516,793],[550,800],[590,803],[501,840],[538,848],[575,851],[611,848]];
let bartOrte=null;
export function bartNah(x,y,z){ if(y>0.43||y<0.36||z<0.3) return 1; bartOrte??=[-1,1].flatMap(s=>BART.map(([u,v])=>blatt(s<0?u:1452-u,v,kopfForm)));
  let d=1; for(const p of bartOrte) d=Math.min(d,Math.hypot(x-p.x,y-p.y,z-p.z)); return d; }
export function mundNah(x,y,z){ if(y>0.425||z<0.21) return 1; let d=1; const l=x<0?MUND[0]:MUND[1], p=[x,y,z];
  for(let i=1;i<l.length;i++) d=Math.min(d,strecke(p,l[i-1],l[i])); d=Math.min(d,strecke(p,PHIL[0],PHIL[1]),strecke(p,PHIL[1],PHIL[2])); return d; }

/* ---------- Augen: Umriss aus der Vorderansicht, Lidebene 40 Grad nach außen ---------- */
const AUGE_U=[[403,505],[412,470],[430,440],[455,421],[485,412],[515,419],[542,438],[559,468],[567,503],[553,535],[525,553],[490,560],[452,553],[420,532]];
const YAW=40*Math.PI/180;
function augenRahmen(s){
  const pts=AUGE_U.map(([u,v])=>blatt(s<0?u:1452-u,v));
  const C=pts.reduce((a,p)=>a.add(p),V(0,0,0)).multiplyScalar(1/pts.length);
  const n=V(s*Math.sin(YAW),0,Math.cos(YAW)), re=V(Math.cos(YAW),0,-s*Math.sin(YAW)), ob=V(0,1,0);
  let uv=pts.map(p=>{ const q=p.clone().sub(C); return [q.dot(re),q.dot(ob)]; });
  if(s>0) uv=uv.reverse();                                   // überall gegen den Uhrzeigersinn
  let fl=0; for(let i=0;i<uv.length;i++){ const [a,b]=uv[i],[c,d]=uv[(i+1)%uv.length]; fl+=a*d-c*b; } if(fl<0) uv.reverse();
  return {s,C,n,re,ob,rand:rund(uv,72).slice(0,72)};
}
const AUGEN=[augenRahmen(-1),augenRahmen(1)];
const BRAUE=[-1,1].map(s=>blatt(726+s*224,322));

/* ---------- ganze Kopfform ---------- */
export function kopfForm(x,y,z){
  let d=voll(x,y,z); const ax=Math.abs(x), s=x<0?0:1;
  const B=BRAUE[s]; if(z>B.z-0.06){ const u=(x-B.x)/0.027, v=(y-B.y+u*u*0.0035)/0.0125; if(u*u+v*v<9) d-=0.0026*Math.exp(-(u*u+v*v)); }   // Brauenbogen, liegt auf der Form
  const A=AUGEN[s]; const hx=A.C.x+A.n.x*0.022, hz=A.C.z+A.n.z*0.022;
  if(Math.abs(y-A.C.y)<0.07&&z>0.17) d=smax(d, -ell(x,y,z, hx,A.C.y,hz, 0.033,0.0275,0.03), 0.014);                                    // flache Augenhöhle
  if(y<0.45&&z>0.32) d=smin(d, ell(x,y,z, 0,0.398,0.3735, 0.021,0.023,0.0135), 0.012);                                // unter der Nase nach vorn
  if(z>0.34&&y>0.4&&y<0.47&&Math.abs(x)<0.05) d=smax(d, Math.min(0.0044-loch(x,y,z), -0.0025-nv2(x,y)), 0.0025);      // nichts darf durch die Nasenlöcher blitzen
  return d;
}
// Trefferpunkt von außen entlang einer Richtung
function treffer(q,n,f=kopfForm,weit=0.07){ const p=q.clone().addScaledVector(n,weit); for(let i=0;i<220;i++){ const d=f(p.x,p.y,p.z); if(d<0.0003) break; p.addScaledVector(n,-Math.max(d*0.7,0.0005)); if(p.distanceTo(q)>0.16) break; } return p; }

/* ---------- Fellfarben, nach dem Blatt ---------- */
export const FARBEN={ grund:'#eed0a0', oben:'#f4deb2', wange:'#e8c693', ruecken:'#f5dbae', augring:'#ebc995', braue:'#f7e2ba', brauenschatten:'#d8a96c',
  polster:'#e9d3b4', nasenumfeld:'#a17a63', lippe:'#b28b72', kinn:'#d5b994', ohr_oben:'#f2cd95', ohr_mitte:'#dfab6c', ohr_unten:'#d6995c', ohr_rand:'#ebc388', ohr_innen:'#d3a368' };
const C={}; const farbenNeu=()=>{ for(const k in FARBEN) C[k]=F(FARBEN[k]); }; farbenNeu();
export function farbe(c,x,y,z){
  farbenNeu(); const ax=Math.abs(x), s=x<0?0:1, A=AUGEN[s];
  c.copy(C.grund);
  c.lerp(C.oben, glatt(0.545,0.635,y));
  c.lerp(C.wange, glatt(0.075,0.125,ax)*glatt(0.515,0.45,y)*0.85);
  c.lerp(C.ruecken, gauss(x/0.027)*glatt(0.435,0.47,y)*glatt(0.27,0.32,z)*glatt(0.57,0.52,y));
  const dA=Math.hypot(x-A.C.x,(y-A.C.y)*1.15,(z-A.C.z)*0.8);
  c.lerp(C.augring, gauss(dA/0.047)*0.75*(1-gauss(x/0.02)));
  const B=BRAUE[s], bu=(x-B.x*0.99)/0.025, bo=y-B.y+bu*bu*0.0045;                  // zarter Bogen: hell oben, warmer Schatten darunter
  if(z>B.z-0.06&&Math.abs(bu)<2.2){ const e=Math.exp(-bu*bu*bu*bu*0.6);
    c.lerp(C.brauenschatten, gauss((bo+0.0125)/0.0075)*e*0.46);
    c.lerp(C.braue, gauss((bo-0.0015)/0.0085)*e*0.7); }
  // helle Schnauze mit weichem Rand
  const mq=Math.hypot(x/0.092,(y-0.392)/0.058,(z-0.375)/0.092);
  c.lerp(C.polster, 1-glatt(0.62,1.18,mq));
  c.lerp(C.lippe, (1-glatt(0.55,1.05,mq))*glatt(0.398,0.362,y)*0.3);
  c.lerp(C.kinn, glatt(0.378,0.345,y)*glatt(0.24,0.3,z)*0.85);
  if(z>0.32&&y>0.375&&y<0.497&&ax<0.085){ const d=naseNah(x,y,z), unten=glatt(0.46,0.428,y);   // weicher Schatten rund um die Nase
    c.lerp(C.nasenumfeld, gauss(d/(0.009+0.007*unten))*(0.42+0.43*unten)); }
  const m=mundNah(x,y,z); if(m<0.02) c.lerp(C.lippe, gauss(m/0.0085)*0.8);
  if(y<0.41&&z>0.2) c.lerp(C.lippe, gauss(Math.hypot(ax-Math.abs(ECKEN[s].x)-0.001,y-ECKEN[s].y,(z-ECKEN[s].z)*0.6)/0.0085)*0.75);   // Grübchen
  if(z>0.34&&y>0.39&&y<0.47&&ax<0.055) c.lerp(F(0x1d100f), (1-glatt(0.005,0.0068,loch(x,y,z)))*glatt(-0.0025,-0.0045,nv2(x,y)));
  return c;
}

/* ---------- Ohren: Umriss aus der Seitenansicht, leicht gewölbte Fläche ---------- */
const OHR_X=[[0.168,0.598,0.102],[0.156,0.565,0.12],[0.16,0.5,0.138],[0.158,0.41,0.148],[0.12,0.372,0.17],[0.12,0.612,0.1],[0.05,0.597,0.126],[-0.012,0.5,0.162],[0.002,0.45,0.178],[0.062,0.42,0.21],[0.065,0.5,0.198],[0.07,0.555,0.165]];
function ausgleich(zeilen){                                   // glatte Fläche x(z,y) durch die Stützpunkte
  const basis=(z,y)=>{ const a=(z-0.08)*10, b=(y-0.5)*10; return [1,a,b,a*a,a*b,b*b]; };
  const n=6, M=Array.from({length:n},()=>new Array(n+1).fill(0));
  for(const [z,y,x] of zeilen){ const q=basis(z,y); for(let i=0;i<n;i++){ for(let j=0;j<n;j++) M[i][j]+=q[i]*q[j]; M[i][n]+=q[i]*x; } }
  for(let c=0;c<n;c++) for(let r=0;r<n;r++){ if(r===c) continue; const f=M[r][c]/M[c][c]; for(let k=c;k<=n;k++) M[r][k]-=f*M[c][k]; }
  const k=M.map((z,i)=>z[n]/z[i]);
  return (z,y)=>{ const q=basis(z,y); let s=0; for(let i=0;i<n;i++) s+=q[i]*k[i]; return s; };
}
const ohrX=ausgleich(OHR_X);
const OHR_S=[[772,214],[802,250],[810,310],[806,420],[795,520],[786,620],[791,700],[810,778],[840,848],[880,898],[922,916],[962,908],[1012,878],[1070,820],[1130,750],[1200,680],[1270,592],[1320,540],[1325,480],[1308,438],[1258,378],[1190,312],[1112,240],[1030,180],[950,150],[862,148],[800,178]];
const OHR_UMRISS=rund(OHR_S.map(([s,t])=>{ const z=0.41-(s-45)/3000; let y=0.503+(496-t)/3000, x=0.16; for(let i=0;i<3;i++){ x=ohrX(z,y); y=0.503+(496-t)/3000+(x-0.081)*0.125; } return [z,y]; }),110);
const ohr2=raster(vieleck(OHR_UMRISS),-0.05,0.2,0.33,0.66);
const WULST=[[0.166,0.598],[0.158,0.56],[0.157,0.5],[0.157,0.44],[0.148,0.395],[0.128,0.372]].map(([z,y])=>V(ohrX(z,y)+0.001,y,z));
export const ohrForm=s=>(x,y,z)=>{
  const xs=x*s, f=ohr2(z,y), w=Math.abs(xs-ohrX(z,y)), dick=0.0088+0.0022*glatt(0.56,0.45,y), r=dick, a=f+r, b=w-(dick-r);
  let d=(Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-r)*0.85;
  let k=1; for(let i=1;i<WULST.length;i++) k=Math.min(k,strecke([xs,y,z],WULST[i-1],WULST[i])); d=smin(d,k-0.0098,0.009);       // umgeschlagene Vorderkante
  return d;
};
export function ohrFarbe(c,x,y,z,s){
  farbenNeu(); c.copy(C.ohr_mitte).lerp(C.ohr_oben, glatt(0.525,0.605,y)).lerp(C.ohr_unten, glatt(0.47,0.385,y));
  const f=ohr2(z,y); c.lerp(C.ohr_rand, glatt(-0.02,-0.002,f)*0.6*(1-glatt(0.45,0.38,y)*0.6));
  const innen=glatt(0.001,-0.008,x*s-ohrX(z,y)); c.lerp(C.ohr_innen, innen*0.4);
  c.lerp(C.ohr_innen, gauss((z-0.146+(0.5-y)*0.02)/0.006)*glatt(0.6,0.57,y)*glatt(0.44,0.48,y)*(1-innen)*0.45);        // Falte hinter der Vorderkante
  return c;
}

/* ---------- Nase: Umriss vorn mal Umriss Seite, dazu die Nasenlöcher ---------- */
const NASE_V=[[726,625],[800,635],[841,665],[853,702],[840,740],[802,779],[761,810],[726,819],[691,810],[650,779],[612,740],[599,702],[611,665],[652,635]];
const NASE_S=[[0.35,0.451],[0.362,0.4645],[0.375,0.4692],[0.386,0.4692],[0.395,0.4665],[0.403,0.4608],[0.4088,0.454],[0.4115,0.446],[0.4118,0.44],[0.411,0.4345],[0.4085,0.427],[0.404,0.42],[0.3985,0.4138],[0.392,0.4092],[0.384,0.4068],[0.374,0.4065],[0.36,0.412],[0.35,0.43]];   // Seite (z, y)
const nv2=raster(vieleck(rund(NASE_V.map(([u,v])=>[vx(726+(u-726)*1.05),vy(718+(v-718)*1.16,0.395)]),80)),-0.065,0.065,0.365,0.495,0.001);
const ns2=raster(vieleck(rund(NASE_S,80)),0.31,0.44,0.365,0.495,0.001);
// Rückkante des Nasenleders im Profil (y, z): davor ist auch die Haut der Schnauze Nase
const KANTE=[[0.398,0.3985],[0.405,0.3925],[0.41,0.388],[0.418,0.382],[0.4255,0.3755],[0.432,0.3715],[0.441,0.3698],[0.45,0.371],[0.458,0.3742],[0.466,0.3795],[0.48,0.386]];
const kante=y=>{ if(y<=KANTE[0][0]) return KANTE[0][1]; for(let i=1;i<KANTE.length;i++){ const [b,zb]=KANTE[i]; if(y<=b){ const [a,za]=KANTE[i-1]; return za+(zb-za)*(y-a)/(b-a); } } return KANTE[KANTE.length-1][1]; };
const lochY=vy(737,0.395);
function loch(x,y,z){ const ax=Math.abs(x), dx=ax-0.0205, dy=y-lochY, c=Math.cos(0.5), s=Math.sin(0.5);
  let d=ell(dx*c+dy*s, -dx*s+dy*c, z, 0,0,0.401, 0.0098,0.0073,0.016);
  d=Math.min(d, kegel(ax,y,z,[0.024,lochY-0.001,0.398],[0.033,lochY-0.0085,0.394],0.0052,0.0034));
  return Math.min(d, kegel(ax,y,z,[0.033,lochY-0.0085,0.394],[0.0445,lochY-0.006,0.3835],0.0036,0.0014)); }   // Komma läuft seitlich herum
// billige Helfer für Schatten und Fell, damit das Laden nicht länger dauert
const volumen=(x,y,z)=>smax(nv2(x,y), ns2(z,y)+x*x*3.2, 0.028);
const umriss=(x,y,z)=>nv2(x/(1+0.055*glatt(0.392,0.374,z)*glatt(0.457,0.44,y)),y);
export const naseGrob=(x,y,z)=>(z<0.33||y<0.38||y>0.5)?0.03:volumen(x,y,z);
export const naseNah=(x,y,z)=>(z<0.33||y<0.375||y>0.497||Math.abs(x)>0.085)?0.05:Math.hypot(Math.max(0,umriss(x,y,z)), Math.max(0,kante(y)-z));   // Abstand auf der Haut
export const naseForm=(x,y,z)=>{ const ax=Math.abs(x);
  if(z<0.345||ax>0.072||y<0.385||y>0.497) return Math.max(0.37-z, ax-0.047, 0.402-y, y-0.468, 0.012);
  let d=volumen(x,y,z);
  // das Leder schmiegt sich um die Schnauzenspitze, hinten etwas breiter als vorn
  const um=umriss(x,y,z), dick=(0.0014+0.0019*glatt(0,0.008,-um))*(1-0.55*glatt(0.445,0.464,y));
  if(Math.max(um,kante(y)-z)<d+0.008) d=smin(d, smax(smax(kopfForm(x,y,z)-dick, um, 0.006), kante(y)-z, 0.005), 0.004);   // Kopfform nur rechnen, wo sie zählt
  d=smax(d, -loch(x,y,z), 0.0028);
  if(y<lochY-0.004) d=smax(d, -(kegel(x,y,z,[0,lochY-0.008,0.413],[0,lochY-0.06,0.405],0.0016,0.0016)), 0.003);       // feine Rille in der Mitte
  return d; };
// in den Nasenlöchern zeigt die Fläche nach unten, damit dort nichts glänzt
export function nasenNormale(x,y,z,g){ const a=1-glatt(-0.001,0.0042,loch(x,y,z)); if(a<=0) return g;
  const v=[g[0]*(1-a), g[1]*(1-a)-0.82*a, g[2]*(1-a)+0.5*a], l=Math.hypot(...v)||1; return v.map(c=>c/l); }
export function naseFarbe(c,x,y,z){
  c.set(0x2b1b1b).lerp(F(0x49383a), glatt(0.432,0.466,y)).lerp(F(0x1d100f), glatt(0.432,0.405,y));
  c.lerp(F(0x0e0708), 1-glatt(-0.001,0.0036,loch(x,y,z))); return c; }

/* ---------- Teile, die auf der Form liegen ---------- */
// Schlauch mit wechselnder Dicke entlang einer Linie
function schlauch(pts,radius,farbeF,mat,zu=false,seiten=6){
  const n=pts.length, Q=[],N=[],Co=[],I=[]; let auf=V(0,1,0);
  for(let i=0;i<n;i++){ const t=(zu?pts[(i+1)%n].clone().sub(pts[(i-1+n)%n]):pts[Math.min(n-1,i+1)].clone().sub(pts[Math.max(0,i-1)])).normalize();
    let a=V(0,0,1).cross(t); if(a.lengthSq()<0.05) a=V(1,0,0).cross(t); a.normalize(); const b=t.clone().cross(a);
    const r=radius(i/(zu?n:n-1),pts[i]), f=farbeF(i/(zu?n:n-1),pts[i]);
    for(let k=0;k<seiten;k++){ const w=k/seiten*Math.PI*2, d=a.clone().multiplyScalar(Math.cos(w)).addScaledVector(b,Math.sin(w)); Q.push(pts[i].x+d.x*r,pts[i].y+d.y*r,pts[i].z+d.z*r); N.push(d.x,d.y,d.z); Co.push(f.r,f.g,f.b); } }
  for(let i=0;i<(zu?n:n-1);i++) for(let k=0;k<seiten;k++){ const a=i*seiten+k, b=i*seiten+(k+1)%seiten, c=((i+1)%n)*seiten+k, d=((i+1)%n)*seiten+(k+1)%seiten; I.push(a,b,c,b,d,c); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(Co,3)); g.setIndex(I);
  return new THREE.Mesh(g,mat);
}

// Augenbild: liegt flach vor der Blickrichtung, damit die Iris von vorn rund bleibt
const BILD=0.1, PX=512;
function augenBild(A,lage){
  const c=document.createElement('canvas'); c.width=c.height=PX; const g=c.getContext('2d'), m=PX/BILD;
  const X=u=>PX/2+u*m, Y=v=>PX/2-v*m, kreis=(u,v,r,f)=>{ g.fillStyle=f; g.beginPath(); g.arc(X(u),Y(v),r*m,0,7); g.fill(); };
  const weiss=g.createLinearGradient(0,Y(0.028),0,Y(-0.028)); weiss.addColorStop(0,'#9c8478'); weiss.addColorStop(.35,'#e9dfd8'); weiss.addColorStop(1,'#fbf6f1'); g.fillStyle=weiss; g.fillRect(0,0,PX,PX);
  const [iu,iv]=lage.iris, R=0.0252;
  const ir=g.createLinearGradient(0,Y(iv+R),0,Y(iv-R)); ir.addColorStop(0,'#150703'); ir.addColorStop(.45,'#2c1208'); ir.addColorStop(.75,'#552910'); ir.addColorStop(1,'#83491f');
  kreis(iu,iv,R+0.0012,'#180904'); kreis(iu,iv,R-0.0008,ir);
  g.lineCap='round'; for(let i=0;i<70;i++){ const w=Math.PI*(1.04+0.92*((i*0.618)%1)), a=0.55+0.1*((i*0.37)%1), b=0.8+0.16*((i*0.71)%1);
    g.strokeStyle=`rgba(196,122,60,${0.1+0.18*((i*0.43)%1)})`; g.lineWidth=2.6; g.beginPath(); g.moveTo(X(iu+Math.cos(w)*R*a),Y(iv+Math.sin(w)*R*a)); g.lineTo(X(iu+Math.cos(w)*R*b),Y(iv+Math.sin(w)*R*b)); g.stroke(); }
  g.filter='blur(2px)'; kreis(iu,iv,0.0142,'#0b0302'); g.filter='none';
  kreis(lage.licht[0],lage.licht[1],0.0056,'#ffffff'); kreis(iu+0.0095,iv-0.0105,0.0017,'rgba(255,240,225,.75)');
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t;
}

function baueAuge(A,setz,hundMat){
  const {s,C:M,n,re,ob,rand:voll}=A, rand=voll.filter((_,i)=>i%3!==2), NR=8, NA=rand.length;
  const punkt=(u,v,hoch)=>treffer(M.clone().addScaledVector(re,u).addScaledVector(ob,v),n).addScaledVector(n,hoch);
  const P=[V(0,0,0)], uvw=[[0,0]]; P[0]=punkt(0,0,0.0092);
  for(let j=1;j<=NR;j++) for(let i=0;i<NA;i++){ const q=j/NR, u=rand[i][0]*q, v=rand[i][1]*q; P.push(punkt(u,v,0.0022+0.007*(1-q*q))); uvw.push([u,v]); }
  const I=[]; for(let i=0;i<NA;i++) I.push(0,1+i,1+(i+1)%NA);
  for(let j=1;j<NR;j++) for(let i=0;i<NA;i++){ const a=1+(j-1)*NA+i, b=1+(j-1)*NA+(i+1)%NA, c=a+NA, d=b+NA; I.push(a,c,b,b,c,d); }
  // wohin schaut das Auge: nur 12 Grad nach außen
  const gw=12*Math.PI/180, gr=V(Math.cos(gw),0,-s*Math.sin(gw));
  const auf=(x,y)=>{ const p=V(x,y,vorne(kopfForm,x,y)+0.008).sub(M); return [p.dot(gr), p.y]; };
  const lage={iris:auf(s*0.0765,M.y+0.0004), licht:auf(s*0.0765-0.0085,M.y+0.0098)};
  const U=[]; for(const p of P){ const q=p.clone().sub(M); U.push(q.dot(gr)/BILD+0.5, q.y/BILD+0.5); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(p=>[p.x,p.y,p.z]),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals();
  const tex=augenBild(A,lage);
  const offen=new THREE.Group(), zu=new THREE.Group(); zu.visible=false;
  offen.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:0.55,metalness:0,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.08})));
  const lid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.6});
  // Lidrand: oben kräftig, unten fein
  const R=rand.map(([u,v])=>punkt(u,v,0.0026)), oben=i=>glatt(-0.006,0.012,rand[Math.round(i*NA)%NA][1]);
  const d1=F(0x1d0d08), d2=F(0x5c3522);
  offen.add(schlauch(R, i=>0.00125+0.00175*oben(i), i=>d2.clone().lerp(d1,oben(i)), lid, true));
  // geschlossen: Lid in Fellfarbe mit Wimpernbogen
  const g2=g.clone(); const col=[], c=new THREE.Color(); for(const p of P){ farbe(c,p.x,p.y,p.z); col.push(c.r,c.g,c.b); } g2.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g2.deleteAttribute('uv');
  g2.setAttribute('normal',new THREE.Float32BufferAttribute(P.flatMap(p=>{ const q=grad(kopfForm,p.x,p.y,p.z,0.006).addScaledVector(p.clone().sub(M),7).normalize(); return [q.x,q.y,q.z]; }),3));
  zu.add(new THREE.Mesh(g2,hundMat()));
  const um=Math.max(...rand.map(r=>Math.abs(r[0]))), bogen=[]; for(let i=0;i<=30;i++){ const t=i/30*2-1; bogen.push(punkt(t*um*0.86, -0.003-0.008*(1-t*t), 0.0024+0.007*(1-t*t*0.75))); }
  zu.add(schlauch(bogen, i=>0.0008+0.0019*Math.sin(Math.PI*i)**0.6, ()=>d1, lid));
  // Lidfalte darüber
  const falte=[]; for(let i=0;i<NA;i++){ const [u,v]=rand[i]; if(v>0.004){ const l=Math.hypot(u,v); falte.push({w:Math.atan2(v,u),p:treffer(M.clone().addScaledVector(re,u+u/l*0.0078).addScaledVector(ob,v+v/l*0.0082),n).addScaledVector(n,-0.0017)}); } }
  falte.sort((a,b)=>a.w-b.w);
  const fm=hundMat(), fc=p=>farbe(new THREE.Color(),p.x,p.y,p.z).lerp(C.braue,0.25);
  setz(schlauch(falte.map(f=>f.p), i=>0.0005+0.0025*Math.sin(Math.PI*i)**0.7, (i,p)=>fc(p), fm));
  setz(offen); setz(zu);
  return {auf:offen,zu};
}

// viele kleine Teile zu einem Netz: sieht gleich aus, kostet viel weniger Zeichenaufrufe
function zusammen(liste,mat){ const P=[],N=[],Co=[],I=[]; let n0=0;
  for(const m of liste){ m.updateMatrix(); const g=m.geometry.clone().applyMatrix4(m.matrix), p=g.attributes.position, no=g.attributes.normal, c=g.attributes.color, f=m.material.color;
    for(let i=0;i<p.count;i++){ P.push(p.getX(i),p.getY(i),p.getZ(i)); N.push(no.getX(i),no.getY(i),no.getZ(i)); c?Co.push(c.getX(i),c.getY(i),c.getZ(i)):Co.push(f.r,f.g,f.b); }
    if(g.index) for(let i=0;i<g.index.count;i++) I.push(n0+g.index.getX(i)); else for(let i=0;i<p.count;i++) I.push(n0+i);
    n0+=p.count; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(Co,3)); g.setIndex(I);
  return new THREE.Mesh(g,mat); }
export function baueGesicht(setz,hundMat){
  const augen=AUGEN.map(A=>baueAuge(A,setz,hundMat));
  // Mund und Rille unter der Nase
  const lm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.6}), dunkel=F(0x3a2019);
  const aufFell=(uv,n)=>bahnUV(uv,n).map(([u,v])=>vonVorn(u,v,kopfForm,0.0006));
  // Stärke wie im Blatt: an der Mitte kräftig, unten fein, im Winkel wieder ein Grübchen
  const dick=t=>0.0022-0.0007*glatt(0,0.4,t)+0.0004*glatt(0.66,0.88,t)-0.0012*glatt(0.9,1,t);
  const mund=[], nase=[], bart=[];
  for(const l of MUND_UV) mund.push(schlauch(aufFell(l,40), dick, ()=>dunkel, lm));
  mund.push(schlauch(aufFell(PHIL_UV,14), t=>0.0017+0.0006*glatt(0.6,1,t), ()=>dunkel, lm));
  const mitte=vonVorn(726,902,kopfForm,0.0006), mk=new THREE.Mesh(new THREE.SphereGeometry(0.0025,8,6), new THREE.MeshStandardMaterial({color:dunkel,roughness:0.6})); mk.position.copy(mitte); mund.push(mk); setz(zusammen(mund,lm));
  // der helle Wulst unter den Nasenlöchern und die feine Mittellinie (wie im Blatt)
  const nm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.55,metalness:0.02}), wf=F(0x37282b), wd=F(0x1f1315);
  for(const s of [-1,1]){ const roh=[[0.0138,-0.0056,0.409],[0.0172,-0.0098,0.409],[0.0232,-0.0122,0.408],[0.0296,-0.012,0.404],[0.0362,-0.0088,0.396]].map(([x,y,z])=>aufHaut(V(s*x,lochY+y,z),naseForm,-0.0002));
    nase.push(schlauch(spline(roh,false,18), t=>0.0003+0.0009*Math.sin(Math.PI*klemm(t*0.92+0.04)), t=>wf.clone().lerp(wd,Math.abs(t-0.45)*1.7), nm, false, 5)); }
  const mitte2=spline([0.44,0.43,0.42,0.4115].map(y=>aufHaut(V(0,y,0.416),naseForm,-0.00025)),false,14), mf=F(0x0d0708);
  nase.push(schlauch(mitte2, t=>0.0004+0.0006*glatt(0,0.6,t), ()=>mf, nm, false, 5)); setz(zusammen(nase,nm));
  // Barthaar-Punkte
  const pm=new THREE.MeshStandardMaterial({color:0x8f6e58,roughness:0.8,transparent:true,opacity:0.75}), pg=new THREE.SphereGeometry(0.0021,7,4);
  for(const s of [-1,1]){
    for(const [u,v] of BART){ const p=blatt(s<0?u:1452-u,v,kopfForm), g=grad(kopfForm,p.x,p.y,p.z); const m=new THREE.Mesh(pg,pm); m.position.copy(p); m.lookAt(p.clone().add(g)); m.scale.z=0.35; bart.push(m); }
  }
  setz(zusammen(bart,pm));
  return augen;
}
