// Draußen beim Spaziergang (Paket 8): Gehweg, Wiese, Zaun, Bäume, Blumen, ab und zu ein Haus. Eine eigene Szene mit eigenem Licht.
// Schlank: Es gibt immer nur das Stück um die beiden herum. Jede Sorte (Baum, Zaunfeld, Blume …) ist ein einziges Netz mit vielen Kopien (InstancedMesh), die beim Laufen nach vorn umziehen.
// Der Boden senkt sich in der Ferne ein wenig (BIEGE), wie auf einer kleinen Kugel: So taucht alles sanft hinter dem Horizont auf, statt plötzlich da zu sein.
// Was wo steht, hängt nur am Meter und der Saat, darum sieht es beim Zurücklaufen genauso aus. Wo Wald und Dorf sind, sagt gegend() in gassi.js, so wie auf der Karte.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {teil, fertig, rbox, zyl, kugel, schlauch, bild, zeit, relief, MAT} from './bau.js';
import {himmel} from './garten.js';
import {stelle as aufWeg, wuerfelAus, gegend} from './gassi.js';

const PI=Math.PI, klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), F=x=>new THREE.Color(x);
const HINTEN=10, VORN=56, FELD=2;      // so viele Meter hinter und vor den beiden steht etwas · so lang ist ein Feld (ein Zaunstück)
export const RAND={links:-2.35, rechts:3.3}, WEG=1.25;      // so weit neben die Mitte darf sie · halbe Breite vom Gehweg

/* ---------- Oberflächen ---------- */
const uM={value:new THREE.Vector2()}, abend={value:0};
const BIEGE='{ float dB=max(0.,distance(wP.xz,uM)-7.); wP.y-=dB*dB*.0021; }';
export const senke=d=>{ const e=Math.max(0,d-7); return e*e*0.0021; };      // dieselbe Senke für alles, was einzeln steht
const PROJ=`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
vec4 wP=modelMatrix*mvPosition; ${BIEGE} mvPosition=viewMatrix*wP; gl_Position=projectionMatrix*mvPosition;`;
const biegt=s=>{ s.uniforms.uM=uM; s.uniforms.uZeit=zeit; s.uniforms.uAbend=abend; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uM; uniform float uZeit;').replace('#include <project_vertex>',PROJ); };
/* Bäume, Büsche, Blumen und Gras: Kärtchen aus einem einzigen Bild, die Farbe steckt in den Ecken. Unten rechts im Bild ist es voll deckend, das nehmen Stamm und Kern */
const LAUB=()=>bild(512,512,c=>{ const w=wuerfelAus('laub'); c.clearRect(0,0,512,512); const blatt=(x,y,l,b,a,h)=>{ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=`rgb(${h},${h},${h})`; c.beginPath(); c.moveTo(-l,0); c.quadraticCurveTo(-l*0.1,-b,l,0); c.quadraticCurveTo(-l*0.1,b,-l,0); c.fill(); c.restore(); };
    for(const [ox,n,l,b] of [[0,64,34,20],[256,80,27,19]]){ c.save(); c.beginPath(); c.rect(ox+3,3,250,250); c.clip(); for(let i=0;i<n;i++){ const a=w()*6.28, r=Math.sqrt(w())*84; blatt(ox+128+Math.cos(a)*r,128+Math.sin(a)*r,l*(0.75+w()*0.5),b*(0.75+w()*0.5),a+(w()-0.5)*2.2,(196+i/n*52+w()*7)|0); } c.restore(); }
    for(let i=0;i<5;i++){ const a=i*1.2566-0.3; c.fillStyle=i%2?'#f4f4f4':'#ffffff'; c.beginPath(); c.ellipse(64+Math.cos(a)*30,320+Math.sin(a)*30,27,22,a,0,7); c.fill(); } c.fillStyle='#f7cf5a'; c.beginPath(); c.arc(64,320,16,0,7); c.fill(); c.fillStyle='#e0a63c'; c.beginPath(); c.arc(64,324,9,0,7); c.fill();      // Blüte
    for(let i=0;i<13;i++){ const x=150+i*7.6+w()*4, h=70+w()*78, n=(w()-0.5)*46, g=205+w()*50|0; c.fillStyle=`rgb(${g},${g},${g})`; c.beginPath(); c.moveTo(x-5,509); c.quadraticCurveTo(x+n*0.2-3,509-h*0.6,x+n,509-h); c.quadraticCurveTo(x+n*0.3+4,509-h*0.6,x+5,509); c.fill(); }      // Grasbüschel
    c.fillStyle='#fff'; c.fillRect(384,384,128,128); });
const UV={blattA:[0.01,0.505,0.49,0.99], blattB:[0.51,0.505,0.99,0.99], bluete:[0.01,0.26,0.24,0.49], gras:[0.27,0.005,0.51,0.30], voll:[0.85,0.10,0.90,0.15]};
const WIND={baum:'vec3 oP=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float wi=sin(uZeit*.9+oP.x+oP.z*.7)+.5*sin(uZeit*2.1+position.x*3.+position.y*2.); transformed.x+=wi*.014*max(0.,position.y-.6); transformed.z+=wi*.008*max(0.,position.y-.6);', klein:'vec3 oP=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float wi=sin(uZeit*1.3+oP.x*1.7+oP.z)+.4*sin(uZeit*3.1+oP.z*3.); transformed.x+=wi*.10*position.y; transformed.z+=wi*.05*position.y;'};
let stoffe=null;
function materialien(){ if(stoffe) return stoffe; const laub=LAUB(), M={}; laub.anisotropy=4;
  for(const k of ['baum','klein']){ const m=M[k]=new THREE.MeshBasicMaterial({map:laub, vertexColors:true, alphaTest:0.45, side:THREE.DoubleSide}); m.onBeforeCompile=s=>{ biegt(s); s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+WIND[k]); s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb/=clamp(diffuseColor.a,.35,1.); diffuseColor.a*=1.+.35*max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*512.));'); }; m.customProgramCacheKey=()=>'draussen'+k; }      // weit weg würden die Blätter sonst durchsichtig
  M.tiefe=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, map:laub, alphaTest:0.45, side:THREE.DoubleSide});
  const st=(o,key)=>{ const m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:0,...o}); m.onBeforeCompile=biegt; m.customProgramCacheKey=()=>key; return m; };
  M.matt=st({roughness:0.86},'drmatt'); function biegtHolz(s){ biegt(s); } M.holz=relief(new THREE.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:0.66,map:MAT.holz.map,color:MAT.holz.color.clone()}),0.0035,0,biegtHolz);
  /* Wiese: dieselben Farben wie im Garten, gerechnet nach dem Ort auf der Welt, darum wandert nichts mit */
  M.wiese=new THREE.MeshStandardMaterial({roughness:1,metalness:0}); M.wiese.onBeforeCompile=s=>{ biegt(s); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vW;').replace(PROJ,PROJ+'\nvW=(modelMatrix*vec4(transformed,1.)).xz;'); s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec2 vW; float hz(vec2 p){ p=mod(p,611.); return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ra(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); } float wo(vec2 p){ return ra(p)*.5+ra(p*2.1+7.)*.3+ra(p*4.3+3.)*.2; }`).replace('#include <map_fragment>',`{ float t=vFogDepth, n=wo(vW*.42), k=wo(vW*vec2(3.1,2.7)+5.), naeh=smoothstep(19.,6.,t); vec3 g=mix(vec3(.50,.68,.33),vec3(.70,.83,.46),n*.7+k*.3); float halm=ra(vW*vec2(31.,23.))*.6+ra(vW*vec2(13.,17.)+3.)*.4; g*=mix(1.,.84+.30*halm,naeh);
      vec2 z=floor(vW*2.3), r=vec2(hz(z),hz(z+7.3)), q=fract(vW*2.3)-.25-.5*r; float l=length(q), gr=.075+.035*r.y, da=step(.84,hz(z+3.1))*smoothstep(.40,.62,wo(vW*.30+9.)+.06)*smoothstep(30.,12.,t); float bl=.74+.26*cos(atan(q.x,q.y)*5.); vec3 bf=r.x<.5?vec3(1.,.99,.94):r.x<.76?vec3(.98,.74,.79):vec3(.99,.85,.47); g=mix(g,g*.80,da*smoothstep(gr*1.9,gr,l)*.6); g=mix(g,bf,da*smoothstep(gr*bl+.02,gr*bl-.01,l)); g=mix(g,vec3(.96,.76,.30),da*smoothstep(gr*.38,gr*.28,l));
      diffuseColor.rgb=pow(g,vec3(2.2)); }`); }; M.wiese.customProgramCacheKey=()=>'drwiese';
  M.weg=new THREE.MeshStandardMaterial({map:pflaster(), color:new THREE.Color(0.90,0.88,0.85), roughness:0.92, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1}); M.weg.onBeforeCompile=biegt; M.weg.customProgramCacheKey=()=>'drweg';
  return stoffe=M; }
/* Gehweg: warme, runde Steine, dazwischen ein bisschen Gras. Ein Stück ist 2,8 × 2,8 Meter und passt oben und unten aneinander */
function pflaster(){ const N=768, t=bild(N,N,c=>{ const w=wuerfelAus('weg'); c.clearRect(0,0,N,N); const oben=(y,f)=>{ for(const o of [-N,0,N]) f(y+o); }, rand=y=>10*Math.sin(y/N*PI*4)+7*Math.sin(y/N*PI*10+1);
    c.fillStyle='#cbbd98'; c.beginPath(); c.moveTo(62+rand(0),0); for(let y=0;y<=N;y+=8) c.lineTo(62+rand(y),y); for(let y=N;y>=0;y-=8) c.lineTo(N-62-rand(y+190),y); c.fill();
    for(let i=0;i<900;i++){ const x=70+w()*(N-140), y=w()*N; c.fillStyle=w()<0.5?'rgba(255,248,225,.35)':'rgba(130,108,74,.20)'; c.fillRect(x,y,2+w()*2,2+w()*2); }
    const R=10, hoch=N/R; for(let r=0;r<R;r++){ const n=6, b=(N-168)/n, v=(r%2)*b*0.5; for(let i=-1;i<=n;i++){ let x0=84+i*b+v+(w()-0.5)*16, x1=84+(i+1)*b+v+(w()-0.5)*16; x0=Math.max(78+w()*8,x0); x1=Math.min(N-78-w()*8,x1); if(x1-x0<34) continue; const y0=r*hoch+5+w()*3, h=hoch-10-w()*4, l=x1-x0-9, k=[['#ecdfc6'],['#e2d3b8'],['#f3e9d4'],['#dfccb0'],['#efd9c2'],['#dfd6c2']][w()*6|0][0], e=Math.min(h,l)*(0.30+w()*0.12); oben(y0,Y=>{ c.fillStyle='rgba(96,76,48,.30)'; c.beginPath(); c.roundRect(x0+2,Y+4,l,h,e); c.fill(); c.fillStyle=k; c.beginPath(); c.roundRect(x0,Y,l,h,e); c.fill(); const g=c.createLinearGradient(0,Y,0,Y+h); g.addColorStop(0,'rgba(255,252,240,.42)'); g.addColorStop(0.5,'rgba(255,252,240,0)'); g.addColorStop(1,'rgba(120,92,58,.13)'); c.fillStyle=g; c.beginPath(); c.roundRect(x0,Y,l,h,e); c.fill(); });
        for(let q=0;q<9;q++){ c.fillStyle=w()<0.5?'rgba(120,98,66,.14)':'rgba(255,250,236,.30)'; const x=x0+8+w()*(l-16), y=y0+8+w()*(h-16); c.beginPath(); c.arc(x,y,1.5+w()*3,0,7); c.fill(); } } }
    const halm=(x,y,h,n,f)=>{ c.strokeStyle=f; c.lineWidth=3.4; c.lineCap='round'; oben(y,Y=>{ c.beginPath(); c.moveTo(x,Y); c.quadraticCurveTo(x+n*0.4,Y-h*0.6,x+n,Y-h); c.stroke(); }); }, FG=['#6f9a48','#86ae57','#9dc169','#7aa550'];
    for(let i=0;i<330;i++){ const s=i%2, y=w()*N, x=s?N-60-rand(y+190)-w()*20+8:60+rand(y)+w()*20-8; halm(x,y,12+w()*18,(w()-0.5)*20,FG[w()*4|0]); } for(let i=0;i<46;i++){ const r=w()*R|0, y=r*hoch+w()*6, x=90+w()*(N-180); for(let k=0;k<4;k++) halm(x+(w()-0.5)*14,y,6+w()*10,(w()-0.5)*12,FG[w()*4|0]); } });
  t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t; }

/* ---------- Formen ---------- */
/* Eine Form aus bau.js-Teilen: {matt: Geometrie, holz: Geometrie} */
function form(mal){ const g=new THREE.Group(); mal((geo,f,o)=>teil(g,geo,f,o)); fertig(); const aus={}; for(const m of [...g.children]) aus[m.name==='holz'?'holz':'matt']=m.geometry; return aus; }
/* Kärtchen sammeln: Ecken, Farbe, Ausschnitt vom Bild */
function kaertchen(){ const p=[],n=[],u=[],c=[]; const A=new THREE.Vector3(), B=new THREE.Vector3(), N=new THREE.Vector3(), H=new THREE.Vector3(), C=new THREE.Color();
  return {karte([x,y,z],norm,dreh,b,h,uv,farbe,oben=farbe){ N.set(...norm).normalize(); H.set(Math.abs(N.y)>0.94?1:0,Math.abs(N.y)>0.94?0:1,0); A.crossVectors(H,N).normalize(); B.crossVectors(N,A); const s=Math.sin(dreh), k=Math.cos(dreh), a=[A.x*k+B.x*s,A.y*k+B.y*s,A.z*k+B.z*s], q=[B.x*k-A.x*s,B.y*k-A.y*s,B.z*k-A.z*s], E=[[-b/2,-h/2],[b/2,-h/2],[b/2,h/2],[-b/2,h/2]].map(([i,j])=>[x+a[0]*i+q[0]*j,y+a[1]*i+q[1]*j,z+a[2]*i+q[2]*j]), U=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]]; for(const i of [0,1,2,0,2,3]){ p.push(...E[i]); n.push(N.x,N.y,N.z); u.push(...U[i]); C.set(i<2?farbe:oben); c.push(C.r,C.g,C.b); } },
    koerper(geo,farbe,m){ const g=(geo.index?geo.toNonIndexed():geo.clone()); if(m) g.applyMatrix4(m); const P=g.attributes.position, Q=g.attributes.normal; for(let i=0;i<P.count;i++){ p.push(P.getX(i),P.getY(i),P.getZ(i)); n.push(Q.getX(i),Q.getY(i),Q.getZ(i)); u.push(0.875,0.125); C.set(typeof farbe==='function'?farbe(P.getX(i),P.getY(i),P.getZ(i),Q.getY(i)):farbe); c.push(C.r,C.g,C.b); } },
    fertig(){ const g=new THREE.BufferGeometry(); for(const [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]]) g.setAttribute(k,new THREE.Float32BufferAttribute(a,s)); return g; }}; }
const misch=(a,b,t)=>F(a).lerp(F(b),klemm(t));
/* Laubkugeln: aus der Nähe viele Blätter, von weitem eine weiche runde Krone. Oben hell, unten und innen dunkel */
function krone(K,w,kugeln,[tief,mitte,hell],{karten=34,gross=0.95,uv}={}){ const y0=Math.min(...kugeln.map(k=>k[1]-k[3])), y1=Math.max(...kugeln.map(k=>k[1]+k[3])); const ton=(y,ny)=>{ const t=klemm((y-y0)/(y1-y0))*0.62+(ny*0.5+0.5)*0.38; return t<0.5?misch(tief,mitte,t*2):misch(mitte,hell,t*2-1); };
  for(const [x,y,z,r] of kugeln){ K.koerper(new THREE.IcosahedronGeometry(r*0.84,1),(a,b,c,ny)=>ton(b-r*0.35,ny*0.6-0.3).multiplyScalar(0.86),new THREE.Matrix4().makeTranslation(x,y,z)); const n=Math.round(karten*r*r/0.5); for(let i=0;i<n;i++){ const v=1-2*(i+0.5)/n, a=i*2.39996+w(), q=Math.sqrt(1-v*v), d=[Math.cos(a)*q,v,Math.sin(a)*q]; if(v<-0.72) continue; const s=(0.52+w()*0.26)*gross*Math.sqrt(r/0.75), f=ton(y+v*r,v).multiplyScalar(0.93+w()*0.15); K.karte([x+d[0]*r*0.90,y+d[1]*r*0.90,z+d[2]*r*0.90],[d[0]+(w()-0.5)*0.9,d[1]*0.8+0.15+(w()-0.5)*0.6,d[2]+(w()-0.5)*0.9],w()*6.28,s,s,uv??(w()<0.5?UV.blattA:UV.blattB),f); } } }
const GRUEN=[['#55803f','#86b05e','#cfe6a2'],['#64903f','#9bbd5c','#e2eba0'],['#4a7747','#75a463','#b9dc9e']];
function formen(){ const w=wuerfelAus('formen'), A={}; const stamm=(K,h,r,neig=0)=>{ K.koerper(new THREE.CylinderGeometry(r*0.62,r*1.25,h,7,3,true),(x,y)=>misch('#7a5638','#a57a50',(y/h)+0.5+x*2),new THREE.Matrix4().makeRotationZ(neig).setPosition(-neig*h*0.4,h/2,0)); };
  { const K=kaertchen(); stamm(K,1.7,0.15); krone(K,w,[[0,2.55,0,0.95],[0.62,2.15,0.18,0.62],[-0.60,2.22,-0.12,0.66],[0.05,2.10,0.60,0.58],[-0.05,3.15,-0.05,0.62]],GRUEN[0]); A.baum1=K.fertig(); }
  { const K=kaertchen(); stamm(K,1.9,0.12,0.05); krone(K,w,[[0,2.30,0,0.70],[0.10,3.02,0,0.72],[-0.28,2.62,0.30,0.52],[0.36,2.58,-0.22,0.52],[0.04,3.62,0.02,0.44]],GRUEN[1],{karten:36}); A.baum2=K.fertig(); }
  { const K=kaertchen(); krone(K,w,[[0,0.42,0,0.50],[0.48,0.32,0.08,0.38],[-0.46,0.34,-0.06,0.40]],GRUEN[2],{karten:40,gross:0.74}); for(let i=0;i<16;i++){ const a=i*2.4, v=0.15+w()*0.75, q=Math.sqrt(1-v*v), k=[[0,0.42,0,0.50],[0.48,0.32,0.08,0.38],[-0.46,0.34,-0.06,0.40]][i%3], r=k[3]*1.06; K.karte([k[0]+Math.cos(a)*q*r,k[1]+v*r,k[2]+Math.sin(a)*q*r],[Math.cos(a)*q,v+0.3,Math.sin(a)*q],w()*6,0.105,0.105,UV.bluete,'#ffffff'); } A.busch=K.fertig(); }
  /* Blumen: Stiel und Blüte, die ein wenig nach oben und zur Seite schaut */
  for(const [name,FA] of [['blume1',['#f5a3b5','#fff7ee','#f7bcc6']],['blume2',['#f6cf62','#fffaf0','#cfa9de']]]){ const K=kaertchen(); for(let i=0;i<7;i++){ const a=i*2.4+w(), r=0.05+Math.sqrt(i/7)*0.24, x=Math.cos(a)*r, z=Math.sin(a)*r, h=0.15+w()*0.17, g=0.085+w()*0.035; K.karte([x,h/2,z],[Math.sin(i*1.3),0,Math.cos(i*1.3)],0,0.012,h,UV.voll,'#5f8a42','#83ab58'); K.karte([x,h,z],[Math.cos(a)*0.5,0.8,Math.sin(a)*0.5+0.25],w()*6,g,g,UV.bluete,FA[i%3]); } for(let i=0;i<3;i++) K.karte([0,0.075,0],[Math.sin(i*2.1),0.15,Math.cos(i*2.1)],0,0.30,0.16,UV.gras,'#7ba84d','#b6d67c'); A[name]=K.fertig(); }
  { const K=kaertchen(); for(let i=0;i<3;i++) K.karte([0,0.085,0],[Math.sin(i*1.05),0.10,Math.cos(i*1.05)],0,0.34,0.19,UV.gras,'#7fae50','#bfdd84'); A.gras=K.fertig(); }

  /* Zaun: weiße Latten im Dorf, Balken draußen. Ein Feld ist 1 lang (x von 0 bis 1) und wird auf die Länge gezogen */
  const latte=(()=>{ const s=new THREE.Shape(); s.moveTo(-0.045,0); s.lineTo(-0.045,0.70); s.quadraticCurveTo(-0.045,0.785,0,0.80); s.quadraticCurveTo(0.045,0.785,0.045,0.70); s.lineTo(0.045,0); s.closePath(); return new THREE.ExtrudeGeometry(s,{depth:0.024,bevelEnabled:false,curveSegments:3}); })();
  A.latten=form(t=>{ const W='#fbf5e8', S='#eee4d0'; for(let i=0;i<8;i++) t(latte,F(i%3===1?S:W),{p:[(i+0.5)/8,0.07,-0.012],s:[0.5,1,1],m:'matt'}); for(const y of [0.24,0.60]) t(new THREE.BoxGeometry(1,0.07,0.030),F(S),{p:[0.5,y,-0.030],m:'matt'}); t(new THREE.BoxGeometry(0.045,0.92,0.09),F(W),{p:[0,0.46,-0.035],m:'matt'}); t(new THREE.SphereGeometry(0.055,8,6),F(W),{p:[0,0.95,-0.035],s:[0.5,1,1],m:'matt'}); });
  A.koppel=form(t=>{ const H=['#b98a5e','#a97c52','#c0946a']; t(zyl(0.055,0.065,0.95,8),F(H[1]),{p:[0,0.475,0],s:[0.5,1,1],m:'holz'}); t(kugel(0.056,8,5),F(H[0]),{p:[0,0.95,0],s:[0.5,0.6,1],m:'holz'}); for(const [y,k] of [[0.36,0],[0.70,2]]) t(new THREE.CylinderGeometry(0.036,0.040,1.02,7),F(H[k]),{p:[0.5,y,0.045],r:[0,0,PI/2],m:'holz'}); });
  A.laterne=form(t=>{ const E='#5d6b5f', H='#4b574d'; t(zyl(0.028,0.036,1.95,8),F(E),{p:[0,0.975,0],m:'matt'}); t(zyl(0.075,0.10,0.14,10),F(H),{p:[0,0.07,0],m:'matt'}); t(kugel(0.045,8,6),F(E),{p:[0,1.93,0],m:'matt'}); t(zyl(0.105,0.075,0.05,6),F(H),{p:[0,1.98,0],m:'matt'}); t(zyl(0.105,0.080,0.20,6),F('#fff1c4'),{p:[0,2.10,0],m:'matt'}); t(new THREE.ConeGeometry(0.155,0.13,6),F(H),{p:[0,2.265,0],m:'matt'}); t(kugel(0.026,6,5),F(H),{p:[0,2.345,0],m:'matt'}); for(let i=0;i<6;i++){ const a=i/6*2*PI+PI/6; t(zyl(0.007,0.007,0.21,4),F(H),{p:[Math.sin(a)*0.098,2.10,Math.cos(a)*0.098],m:'matt'}); } });
  A.bank=form(t=>{ const H=['#c49465','#b98a5e','#cfa172']; for(let i=0;i<4;i++) t(rbox(1.42,0.034,0.098,0.012,1),F(H[i%3]),{p:[0,0.43,-0.17+i*0.112],m:'holz'}); for(let i=0;i<3;i++) t(rbox(1.42,0.095,0.030,0.012,1),F(H[(i+1)%3]),{p:[0,0.56+i*0.125,-0.255-i*0.028],r:[-0.20,0,0],m:'holz'}); for(const s of [-1,1]){ t(rbox(0.065,0.43,0.065,0.012,1),F('#8f6845'),{p:[s*0.60,0.215,0.14],m:'holz'}); t(rbox(0.065,0.90,0.065,0.012,1),F('#8f6845'),{p:[s*0.60,0.44,-0.27],r:[-0.12,0,0],m:'holz'}); t(rbox(0.075,0.040,0.46,0.014,1),F('#a97c52'),{p:[s*0.60,0.62,-0.03],m:'holz'}); } });
  A.haus1=haus('#f8ecd4','#c9785a','#b8694c','#8fa883'); A.haus2=haus('#f4dcc6','#92aa86','#7f9874','#c9785a'); return A; }
/* Ein kleines Haus, vorne ist +z: Putz, Holzbalken, zwei Fenster mit Läden und Blumenkasten, runde Tür, Ziegeldach */
function haus(wand,dach,dach2,laden){ return form(t=>{ const B=4.4, T=3.6, H=2.45, G=1.75, HO='#9c6f48', WE='#fffaf0'; const box=(b,h,d,f,p,o={})=>t(new THREE.BoxGeometry(b,h,d),F(f),{p,m:'matt',...o}), rund=(b,h,d,r,f,p,o={})=>t(rbox(b,h,d,r,1),F(f),{p,m:'matt',...o});
    box(B,H,T,wand,[0,H/2,0]); box(B+0.12,0.34,T+0.12,'#cbb999',[0,0.17,0]); { const s=new THREE.Shape(); s.moveTo(-B/2,0); s.lineTo(B/2,0); s.lineTo(0,G); s.closePath(); t(new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false}),F(wand),{p:[0,H,-T/2],m:'matt'}); }
    const n=Math.atan2(G,B/2), L=Math.hypot(G,B/2)+0.42; for(const s of [-1,1]){ const R=9; for(let i=0;i<R;i++){ const u=(i+0.5)/R*L-0.42*0, x=s*(Math.cos(n)*u), y=H+G+0.10-Math.sin(n)*u; t(rbox(L/R+0.07,0.075,T+0.70,0.03,1),F(i%2?dach:dach2),{p:[x,y+0.012*(i%2),0],r:[0,0,-s*(n-0.075)],m:'matt'}); } } t(new THREE.CylinderGeometry(0.095,0.095,T+0.74,8),F(dach2),{p:[0,H+G+0.13,0],r:[PI/2,0,0],m:'matt'});
    for(const s of [-1,1]) t(rbox(0.09,L+0.05,0.10,0.02,1),F(HO),{p:[s*Math.cos(n)*L/2,H+G-0.02-Math.sin(n)*L/2,T/2+0.32],r:[0,0,s*(PI/2-n)],m:'holz'});      // Ortgang
    for(const x of [-B/2,B/2]) box(0.15,H,0.15,HO,[x*0.985,H/2,T/2*0.985],{m:'holz'}); box(B+0.05,0.13,0.10,HO,[0,H,T/2+0.02],{m:'holz'});
    const Z=T/2, fenster=(x,y,b,h)=>{ rund(b+0.16,h+0.16,0.07,0.03,WE,[x,y,Z+0.02]); box(b,h,0.03,'#a9ccd6',[x,y,Z+0.05]); box(b*0.42,h*0.40,0.032,'#d6e8ea',[x-b*0.24,y+h*0.25,Z+0.051]); box(0.045,h,0.05,WE,[x,y,Z+0.055]); box(b,0.045,0.05,WE,[x,y,Z+0.055]); for(const s of [-1,1]) rund(b*0.46,h+0.12,0.045,0.02,laden,[x+s*(b*0.76+0.03),y,Z+0.035]); rund(b+0.30,0.16,0.20,0.03,HO,[x,y-h/2-0.13,Z+0.13],{m:'holz'}); for(let i=0;i<6;i++){ const X=x-b*0.55+i*b*0.22; t(new THREE.IcosahedronGeometry(0.095,1),F(['#7fa65a','#93b86a'][i%2]),{p:[X,y-h/2-0.02,Z+0.14],m:'matt'}); t(new THREE.IcosahedronGeometry(0.052,0),F(['#f08fa3','#fff4e6','#f3c04e'][i%3]),{p:[X+0.02,y-h/2+0.07,Z+0.20],m:'matt'}); } };
    for(const s of [-1,1]){ const X=s*B/2; for(const z of [-0.75,0.75]){ box(0.07,0.80,0.70,WE,[X+s*0.02,1.45,z]); box(0.03,0.66,0.56,'#a9ccd6',[X+s*0.05,1.45,z]); box(0.05,0.66,0.045,WE,[X+s*0.055,1.45,z]); box(0.05,0.045,0.56,WE,[X+s*0.055,1.45,z]); for(const k of [-1,1]) box(0.045,0.78,0.24,laden,[X+s*0.035,1.45,z+k*0.50]); } box(0.10,0.12,T,HO,[X,H-0.02,0],{m:'holz'}); }
    fenster(-1.28,1.42,0.62,0.72); fenster(1.28,1.42,0.62,0.72); t(new THREE.CylinderGeometry(0.27,0.27,0.07,20),F(WE),{p:[0,H+0.72,Z+0.02],r:[PI/2,0,0],m:'matt'}); t(new THREE.CylinderGeometry(0.20,0.20,0.08,20),F('#a9ccd6'),{p:[0,H+0.72,Z+0.03],r:[PI/2,0,0],m:'matt'}); box(0.04,0.40,0.09,WE,[0,H+0.72,Z+0.032]); box(0.40,0.04,0.09,WE,[0,H+0.72,Z+0.032]);
    { const tuer=(b,h)=>{ const s=new THREE.Shape(); s.moveTo(-b,0); s.lineTo(-b,h-b); s.absarc(0,h-b,b,PI,0,true); s.lineTo(b,0); s.closePath(); return s; }; t(new THREE.ExtrudeGeometry(tuer(0.52,1.86),{depth:0.08,bevelEnabled:false,curveSegments:10}),F(HO),{p:[0,0.12,Z-0.01],m:'holz'}); t(new THREE.ExtrudeGeometry(tuer(0.42,1.74),{depth:0.10,bevelEnabled:false,curveSegments:10}),F(dach2),{p:[0,0.14,Z-0.01],m:'matt'}); t(new THREE.CylinderGeometry(0.13,0.13,0.02,14),F('#f6e6b8'),{p:[0,1.42,Z+0.095],r:[PI/2,0,0],m:'matt'}); t(kugel(0.04,8,6),F('#e6bd5c'),{p:[0.28,0.92,Z+0.12],m:'matt'}); }
    rund(1.3,0.14,0.5,0.04,'#d8cbb0',[0,0.07,Z+0.25]); box(0.46,1.05,0.46,'#c08a6c',[1.25,H+G-0.10,-0.6]); rund(0.58,0.12,0.58,0.03,'#a9745a',[1.25,H+G+0.45,-0.6]); }); }

/* ---------- Szene ---------- */
export function baueLandschaft(){ const M=materialien(), G=formen(), szene=new THREE.Scene(); szene.background=F(0xcfe3ea); szene.fog=new THREE.Fog(0xd3e2bd,20,66); szene.add(himmel(abend));
  szene.add(new THREE.HemisphereLight(0xf8faff,0xe4d6b4,2.35)); const sonne=new THREE.DirectionalLight(0xffe9c4,1.75); sonne.castShadow=true; sonne.shadow.mapSize.set(2048,2048); sonne.shadow.bias=-0.0006; sonne.shadow.normalBias=0.03; sonne.shadow.radius=4; Object.assign(sonne.shadow.camera,{left:-8.5,right:8.5,top:8.5,bottom:-8.5,near:1,far:34}); szene.add(sonne,sonne.target);
  const boden=new THREE.Mesh(new THREE.PlaneGeometry(150,150,50,50).rotateX(-PI/2),M.wiese); boden.receiveShadow=true; boden.frustumCulled=false; szene.add(boden);

  /* Gehweg: ein Band, dessen Ecken beim Laufen neu gesetzt werden */
  const NS=HINTEN+VORN+8, NQ=6, bp=new Float32Array((NS+1)*(NQ+1)*3), bu=new Float32Array((NS+1)*(NQ+1)*2), bn=new Float32Array((NS+1)*(NQ+1)*3), bi=[]; for(let i=0;i<NS;i++) for(let j=0;j<NQ;j++){ const a=i*(NQ+1)+j; bi.push(a,a+1,a+NQ+1,a+1,a+NQ+2,a+NQ+1); } for(let i=0;i<bn.length;i+=3) bn[i+1]=1;
  const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.BufferAttribute(bp,3)); bg.setAttribute('uv',new THREE.BufferAttribute(bu,2)); bg.setAttribute('normal',new THREE.BufferAttribute(bn,3)); bg.setIndex(bi); const band=new THREE.Mesh(bg,M.weg); band.frustumCulled=false; band.receiveShadow=true; band.renderOrder=0; szene.add(band);
  function gehweg(W,s0){ for(let i=0;i<=NS;i++){ const s=s0-HINTEN-4+i; for(let j=0;j<=NQ;j++){ const q=(j/NQ-0.5)*2.8, p=aufWeg(W,s,q), k=i*(NQ+1)+j; bp[k*3]=p.x; bp[k*3+1]=0.006; bp[k*3+2]=p.z; bu[k*2]=j/NQ; bu[k*2+1]=s/2.8; } } bg.attributes.position.needsUpdate=bg.attributes.uv.needsUpdate=true; }

  /* Vorrat: von jeder Sorte höchstens `n` Kopien */
  const D=new THREE.Object3D(), alle=[], C1=new THREE.Color();
  function sorte(geo,n,mat,{schatten=true,tiefe=false}={}){ const teile=geo.isBufferGeometry?{[mat]:geo}:geo, N=Object.entries(teile).map(([k,g])=>{ const m=new THREE.InstancedMesh(g,M[k],n); m.frustumCulled=false; m.castShadow=schatten; m.receiveShadow=!tiefe&&k!=='klein'&&k!=='baum'; if(tiefe) m.customDepthMaterial=M.tiefe; m.count=0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); szene.add(m); return m; }); const S={n, N, i:0, leer(){ S.i=0; }, hin(x,y,z,w,sx=1,sy=sx,sz=sx,farbe){ if(S.i>=n) return; D.position.set(x,y,z); D.rotation.set(0,w,0); D.scale.set(sx,sy,sz); D.updateMatrix(); for(const m of N){ m.setMatrixAt(S.i,D.matrix); if(farbe!==undefined||m.instanceColor) m.setColorAt(S.i,C1.set(farbe??'#ffffff')); } S.i++; }, fertig(){ for(const m of N){ m.count=S.i; m.visible=S.i>0; m.instanceMatrix.needsUpdate=true; if(m.instanceColor) m.instanceColor.needsUpdate=true; } }}; alle.push(S); return S; }
  const V={baum1:sorte(G.baum1,46,'baum',{tiefe:true}), baum2:sorte(G.baum2,46,'baum',{tiefe:true}), busch:sorte(G.busch,54,'klein',{tiefe:true}), blume1:sorte(G.blume1,64,'klein',{schatten:false}), blume2:sorte(G.blume2,64,'klein',{schatten:false}), gras:sorte(G.gras,190,'klein',{schatten:false}), latten:sorte(G.latten,72), koppel:sorte(G.koppel,72), laterne:sorte(G.laterne,10), bank:sorte(G.bank,6), haus1:sorte(G.haus1,6), haus2:sorte(G.haus2,6)};
  const TON=['#ffffff','#f2f6d8','#e6f0dc','#fff3d6','#eef4e4'];

  /* ---------- Der Weg: Feld für Feld. Alles hängt an der Saat und der Nummer des Felds ---------- */
  let W=null, saat=1, feld=null;
  const dorfBei=s=>{ const p=W.karte[klemm(Math.round(s),0,W.n)]; return gegend(p.x,p.y); };
  /* steht im Feld i links ein Haus? Zu Hause (am Anfang und am Ende) immer */
  const hausIn=i=>{ const ende=Math.round((W.n+3)/FELD); if(i===1||i===ende) return true; if(i%6!==0||Math.abs(i-1)<5||Math.abs(i-ende)<5) return false; const w=wuerfelAus(saat*17+i*91+5); w(); return w()<0.07+0.80*dorfBei(i*FELD).dorf; };
  const frei=(s,r=3)=>Object.values(W.halt).every(h=>Math.abs(h-s)>r);
  const fest=[];      // {x,z,r}: Laternen und Bänke
  function baueFelder(i0){ fest.length=0; for(const S of alle) S.leer(); const a=i0-HINTEN/FELD, b=i0+VORN/FELD;
    for(let i=a;i<=b;i++){ const s=i*FELD, w=wuerfelAus(saat*131+i*7919+77), g=dorfBei(s), P=(ds,q)=>aufWeg(W,s+ds,q), hin=(S,ds,q,dw,gr,f)=>{ const p=P(ds,q); S.hin(p.x,0,p.z,p.w+dw,gr,gr,gr,f); };
      const z0=P(0,-2.85), z1=P(FELD,-2.85), dz=Math.hypot(z1.x-z0.x,z1.z-z0.z), latten=g.dorf>0.34; (latten?V.latten:V.koppel).hin(z0.x,0,z0.z,Math.atan2(-(z1.z-z0.z),z1.x-z0.x),dz,1,1);
      const hier=hausIn(i), nahHaus=[-2,-1,0,1,2].some(k=>hausIn(i+k)); if(hier){ const p=P(0,-8.6-w()*0.8); (w()<0.5?V.haus1:V.haus2).hin(p.x,0,p.z,p.w-PI/2,1); }
      for(const seite of [-1,1]){ let n=0.20+1.75*g.wald+0.25*g.wiese; n=Math.floor(n)+(w()<n%1?1:0); for(let k=0;k<n;k++){ const q=seite<0?-(4.6+w()*9.5):4.9+w()*9.5, gr=0.82+w()*0.5; const ds=w()*FELD, dreh=w()*6.28, f=TON[w()*5|0]; if(seite<0&&nahHaus&&q>-12.5) continue; hin(w()<0.58?V.baum1:V.baum2,ds,q,dreh,gr,f); } }
      if(w()<0.34+0.3*g.wald) hin(V.busch,w()*2,-(3.5+w()*0.9),w()*6.28,0.75+w()*0.45,TON[w()*5|0]); else if(w()<0.3&&!hier) hin(V.busch,w()*2,-(5+w()*3),w()*6.28,0.9+w()*0.6); if(w()<0.20+0.4*g.wald) hin(V.busch,w()*2,3.9+w()*3,w()*6.28,0.7+w()*0.5,TON[w()*5|0]);
      const bl=1+(w()*(1.2+2*g.wiese)|0); for(let k=0;k<bl;k++){ const q=w()<0.62?1.65+w()*2.6:-(1.55+w()*1.05); hin(w()<0.55?V.blume1:V.blume2,w()*2,q,w()*6.28,0.85+w()*0.5); } for(let k=0;k<5;k++){ const q=(w()<0.6?1:-1)*(1.42+w()*w()*4.5); if(q>-2.75||q<-3.1) hin(V.gras,w()*2,q,w()*6.28,0.75+w()*0.7,TON[w()*5|0]); }
      if(((i%8)+8)%8===3&&(g.dorf>0.3||((i%16)+16)%16===3)&&frei(s)){ hin(V.laterne,0,1.62,0,1); fest.push({...P(0,1.62),r:0.10}); } if(((i%19)+19)%19===9&&g.dorf<0.7&&frei(s,5)){ hin(V.bank,0,2.75,-PI/2,1); for(const d of [-0.45,0,0.45]) fest.push({...P(d,2.75),r:0.30}); } }
    for(const S of alle) S.fertig(); }

  const L=new THREE.Vector3();
  const S_={szene, sonne, V, abend, uM, fest, M, band, get weg(){ return W; },
    /* ein neuer Spaziergang */
    starte(weg,s){ W=weg; saat=s; feld=null; band.visible=true; },
    /* jedes Bild: wo die beiden sind (Weltpunkt), wie weit auf dem Weg, wohin der Weg zeigt */
    schritt(p,s,w){ uM.value.set(p.x,p.z); boden.position.set(p.x,0,p.z); const f=Math.floor(s/FELD); if(f!==feld){ feld=f; baueFelder(f); gehweg(W,f*FELD); } S_.licht(p,w); },
    /* Die Sonne steht immer schräg links hinter ihnen, darum sind beide immer schön hell */
    licht(p,w){ L.set(Math.sin(w+2.45)*6.4,8.6,Math.cos(w+2.45)*6.4); sonne.target.position.set(p.x+Math.sin(w)*2.2,0,p.z+Math.cos(w)*2.2); sonne.position.copy(sonne.target.position).addScaledVector(L,1.7); sonne.target.updateMatrixWorld(); },
    leer(){ for(const S of alle) S.leer(); }, voll(){ for(const S of alle) S.fertig(); }, mitte(p){ uM.value.set(p.x,p.z); boden.position.set(p.x,0,p.z); }};
  return S_; }
export {form, kaertchen, UV, mergeGeometries, schlauch};
