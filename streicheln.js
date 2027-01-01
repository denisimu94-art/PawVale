// Streicheln: nah vor dem Hund, der Finger ist die Hand. Er mag fast alle Stellen, ein paar wenige nicht. Das steht nirgends, man sieht es nur an ihm (Nisi, 28.12.).
// Hier stehen Zonen, Finger, Fortschritt und Herzen. Was der Hund dabei macht, liest T.streicheln in aktion.js aus haltung().
import * as THREE from 'three';

const HEIKEL = {head:0.5, ears:1.5, chin:0.7, chest:0.4, back:0.4, belly:2, hind:1.5, paws:3, tail:3};      // alle Zonen, und wie leicht sie zur Abneigung werden
const klemm = (v,a=0,b=1) => Math.max(a,Math.min(b,v)), winkel = a => Math.atan2(Math.sin(a),Math.cos(a));

/* 1 bis 3 Stellen, die er nicht mag. Bleibt beim Hund gespeichert. */
export function abneigungen(){ const l=[], n=1+(Math.random()*3|0);
  while(l.length<n){ const w=Object.entries(HEIKEL).filter(([z])=>!l.includes(z)); let r=Math.random()*w.reduce((s,[,g])=>s+g,0); l.push(w.find(([,g])=>(r-=g)<0)?.[0]??'paws'); } return l; }

/* Tastpunkte: gleichmäßig verteilte Punkte des Fells. Sie hängen an den Knochen, darum stimmen die Zonen in jeder Haltung. */
function tastpunkte(netz){ const g=netz.geometry, p=g.attributes.position, no=g.attributes.normal, fa=g.attributes.farbe, si=g.attributes.skinIndex, sw=g.attributes.skinWeight, b=netz.skeleton.bones, da=new Set(), l=[];
  for(let i=0;i<p.count;i++){ if(fa.getW(i)>0.89) continue;      // Maul, Zunge, Ballen
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i), k=[x,y,z].map(v=>Math.round(v/0.021)).join(); if(da.has(k)) continue; da.add(k);
    let m=0; for(let j=1;j<4;j++) if(sw.getComponent(i,j)>sw.getComponent(i,m)) m=j; const n=b[si.getComponent(i,m)].name.replace(/[LR]$/,''), ny=no.getY(i); let zone;
    if(n.startsWith('ohr')) zone='ears'; else if(n.startsWith('schwanz')) zone='tail';
    else if(n==='kiefer'||n==='hals'||(n==='kopf'&&y<0.322&&z<0.17)) zone='chin'; else if(n==='kopf') zone='head';
    else if(/pfote|unterarm|mittelfuss/.test(n)||(n==='schienbein'&&y<0.095)) zone='paws';
    else if(n==='becken'&&z<-0.175&&y>0.235) zone='tail';
    else if(n==='oberarm'||(n==='brust'&&(z>0.09||ny<0.45&&y>0.15))) zone='chest';
    else if(/ruecken|becken|brust/.test(n)&&ny>0.45) zone='back';
    else if(/ruecken|becken|brust/.test(n)&&(ny<-0.35||y<0.14)&&z>-0.16) zone='belly'; else zone='hind';
    l.push({i, zone, mitte:n==='ruecken'&&zone!=='back', seite:x<0?-1:1, w:new THREE.Vector3()}); } return l; }

/* Kleine Herzen und Glanzpunkte, alle zusammen ein einziger Draw Call */
export function funkeln(szene){ const N=26, pos=new Float32Array(N*3), wie=new Float32Array(N*3), l=Array.from({length:N},()=>({t:1,T:1})), geo=new THREE.BufferGeometry(); let naechst=0;
  const c=document.createElement('canvas'); c.width=128; c.height=64; const g=c.getContext('2d'); g.lineJoin='round';
  g.beginPath(); g.moveTo(32,54); g.bezierCurveTo(4,34,6,10,20,10); g.bezierCurveTo(27,10,31,15,32,20); g.bezierCurveTo(33,15,37,10,44,10); g.bezierCurveTo(58,10,60,34,32,54); g.closePath(); g.lineWidth=7; g.strokeStyle='#fffaf0'; g.stroke(); g.fillStyle='#e8867c'; g.fill();
  g.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, r=i%2?7:25; g.lineTo(96+Math.sin(a)*r,32-Math.cos(a)*r); } g.closePath(); g.fillStyle='#fff4d2'; g.shadowColor='#ffdf9a'; g.shadowBlur=6; g.fill();
  const bild=new THREE.CanvasTexture(c); bild.colorSpace=THREE.SRGBColorSpace; geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('wie',new THREE.BufferAttribute(wie,3));
  const mat=new THREE.ShaderMaterial({uniforms:{uBild:{value:bild}, uHoch:{value:800}}, transparent:true, depthWrite:false,
    vertexShader:'attribute vec3 wie; varying vec3 vW; uniform float uHoch; void main(){ vW=wie; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; vec4 v=projectionMatrix*vec4(m.xy,m.z+.22,1.); gl_Position.z=v.z/v.w*gl_Position.w; gl_PointSize=wie.x*uHoch*projectionMatrix[1][1]*.5/max(.1,-m.z); }',
    fragmentShader:`uniform sampler2D uBild; varying vec3 vW; void main(){ vec4 c=texture2D(uBild,vec2((gl_PointCoord.x+vW.z)*.5,1.-gl_PointCoord.y)); c.a*=vW.y; if(c.a<.01) discard; gl_FragColor=c;
      #include <colorspace_fragment>
    }`});
  const punkte=new THREE.Points(geo,mat); punkte.frustumCulled=false; punkte.renderOrder=3; punkte.visible=false; szene.add(punkte);
  return {neu(p,herz=true,streu=0.04){ const q=l[naechst]; naechst=(naechst+1)%N; Object.assign(q,{t:0, T:herz?1.3+Math.random()*0.4:0.7, x:p.x+(Math.random()-0.5)*streu*2, y:p.y+0.03+(Math.random()-0.5)*streu, z:p.z+(Math.random()-0.5)*streu*2, herz, g:herz?0.055+Math.random()*0.025:0.035+Math.random()*0.02, s:Math.random()*6}); },
    schritt(dt,hoch){ let an=false; l.forEach((q,i)=>{ if(q.t<1) q.t+=dt/q.T; const u=Math.min(1,q.t), da=u<1; an||=da; if(da){ pos[i*3]=q.x+Math.sin(u*5+q.s)*0.02; pos[i*3+1]=q.y+(q.herz?0.30*u:0.05*u); pos[i*3+2]=q.z; } wie[i*3]=da?q.g*Math.min(1,u*7)*(q.herz?1:Math.sin(Math.PI*u)):0; wie[i*3+1]=da?Math.min(1,(1-u)*2.2):0; wie[i*3+2]=q.herz?0:1; });
      punkte.visible=an; if(an){ mat.uniforms.uHoch.value=hoch; geo.attributes.position.needsUpdate=geo.attributes.wie.needsUpdate=true; } }}; }

/* phase: '' aus · 'ruf' er bleibt stehen · 'hin' sie geht zu ihm · 'da' streicheln · 'jubel' der Fortschritt ist voll, er springt */
export function streichelModus({kamera, rd, szene, sicht, welpe, HUND, tier, zeig}){
  if(!Array.isArray(tier.petDislikeZones)||!tier.petDislikeZones.length) tier.petDislikeZones=abneigungen();
  tier.petDislikeZones=tier.petDislikeZones.filter(z=>HEIKEL[z]);
  const P=tastpunkte(welpe.netz), herzen=funkeln(szene), finger=new Map(), strahl=new THREE.Raycaster(), V=new THREE.Vector3(), D=new THREE.Vector3(), maus=new THREE.Vector2();
  let phase='', fort=0, freude=0, wohl=0, zone='', stoert=0, aerger=0, ruhig=9, seite=1, nein=null, satt={}, seitHerz=0, abstand=0, lage=null, bauch=0;
  const lieb=z=>!tier.petDislikeZones.includes(z);

  /* ---------- welche Stelle liegt unter dem Finger? ---------- */
  function tast(x,y){ strahl.setFromCamera(maus.set(x/innerWidth*2-1,1-y/innerHeight*2),kamera); const {origin:o,direction:r}=strahl.ray; welpe.objekt.updateMatrixWorld(true); let best=null, bd=1e9;
    for(const q of P){ welpe.netz.applyBoneTransform(q.i,q.w.fromBufferAttribute(welpe.netz.geometry.attributes.position,q.i)); q.w.applyMatrix4(welpe.netz.matrixWorld); D.copy(q.w).sub(o); const t=D.dot(r), a=Math.sqrt(Math.max(0,D.lengthSq()-t*t)); if(t<0.05||a>0.034) continue; if(t+a*1.5<bd){ bd=t+a*1.5; best=q; } } return best; }
  const meterJePixel=()=>2*sicht.d*Math.tan(kamera.fov*Math.PI/360)/innerHeight;

  /* ---------- Finger: auf dem Hund streicheln, daneben drehen, zwei Finger zoomen ---------- */
  function runter(e){ const f={x:e.clientX,y:e.clientY,weg:0,rolle:'dreh'}, a=[...finger.values()];
    if(a.length>1) f.rolle='tot'; else if(a.length){ a[0].rolle=f.rolle='zoom'; abstand=0; } else if(phase==='da'&&(f.zuerst=tast(f.x,f.y))){ f.rolle='hand'; zone=''; f.zuerst=stelle(f.zuerst); } finger.set(e.pointerId,f); }
  function zieh(e){ const f=finger.get(e.pointerId); if(!f) return; const dx=e.clientX-f.x, dy=e.clientY-f.y; f.x=e.clientX; f.y=e.clientY;
    if(f.rolle==='hand') f.weg+=Math.hypot(dx,dy); else if(f.rolle==='dreh'){ sicht.w-=dx*0.0065; sicht.h=klemm(sicht.h+dy*0.005,0.02,1.2); }
    else if(f.rolle==='zoom'){ const [p,q]=[...finger.values()].filter(g=>g.rolle==='zoom'); if(q){ const d=Math.hypot(p.x-q.x,p.y-q.y); if(abstand) zoom(abstand/d); abstand=d; } } }
  function hoch(e){ const f=finger.get(e.pointerId); if(!f) return; finger.delete(e.pointerId); if(f.rolle==='zoom') for(const g of finger.values()) g.rolle='tot'; }
  const zoom=k=>{ sicht.d=klemm(sicht.d*k,0.95,2.3); };

  /* Vibration (Nisi, 1.1.): alle paar Zentimeter Fell ein ganz kurzes Tippen, überall gleich, damit es nicht verrät, was er mag. Herz voll: ein kleiner Freudentanz. Handys ohne Vibration merken nichts davon */
  const brumm=m=>{ try{ navigator.vibrate?.(m); }catch{} }; let strich=0, still=0;
  function fuehl(weg,dt){ still-=dt; strich+=weg; if(strich>0.035&&still<=0){ strich=0; still=0.07; brumm(7);      // Stärke kann der Browser nicht, nur Länge: 12 war Nisi zu stark
    } }

  const stelle=q=>lage==='seite'&&q.mitte?'belly':q.zone;      // liegt er auf der Seite, ist die ganze Mitte Bauch
  function streiche(q,weg,dt,wo){ zone=wo; if(Math.abs(V.copy(q.w).sub(welpe.objekt.position).dot(D.set(Math.cos(HUND.w),0,-Math.sin(HUND.w))))>0.03) seite=q.seite;
    if(lieb(zone)){ if(nein){ nein.t-=dt; return; }
      wohl=0.55; freude=klemm(freude+weg*1.5); satt[zone]=(satt[zone]||0)+weg; if(lage==='seite'&&zone==='belly') bauch=0.4;
      fort=Math.min(1,fort+weg*0.18*(0.35+0.65/(1+satt[zone]/0.9)));      // immer dieselbe Stelle bringt mit der Zeit weniger
      if((seitHerz+=weg)>0.16){ seitHerz=0; herzen.neu(q.w,freude>0.3&&Math.random()<0.6); }
      if(fort>=1){ phase='jubel'; brumm([14,60,14,60,28]); S.kamera=sicht.w; S.schwenk?.({w:sicht.w, h:0.30, d:Math.max(sicht.d,1.75)}); for(const f of finger.values()) f.rolle='tot'; } }
    else if((stoert+=weg+dt*0.3)>0.035&&!nein){ nein={t:2.4, seite, zone}; aerger++; stoert=ruhig=0; freude=wohl=0; if(lage){ lage=null; S.kamera=sicht.w; S.vorn=undefined; }      // lag er gemütlich, setzt er sich wieder auf
      fort=Math.max(0,fort-0.03); } }

  function schritt(dt){ herzen.schritt(dt,rd.domElement.height); if(phase!=='da') return;
    wohl=Math.max(0,wohl-dt); bauch=Math.max(0,bauch-dt); freude=Math.max(0,freude-dt/7); ruhig+=dt; stoert=Math.max(0,stoert-dt*0.02); if(nein&&(nein.t-=dt)<=0){ nein=null; stoert=0; if(aerger>=3){ S.reichts=true; S.genug?.(); return; } }      // dreimal nicht aufgepasst: jetzt reicht es ihm
    for(const f of finger.values()) if(f.rolle==='hand'){ const q=tast(f.x,f.y); f.seit=(f.seit||0)+dt; if(q) fuehl(Math.min(f.weg*meterJePixel(),dt*1.3),dt); if(q) streiche(q,Math.min(f.weg*meterJePixel()+dt*0.04,dt*1.3+0.004),dt,f.seit<0.25?f.zuerst:stelle(q)); f.weg=0; }      // am Anfang zählt die Stelle, die sie angetippt hat, auch wenn er sich darunter bewegt
    if(!lage&&fort>0.5&&!nein&&ruhig>5&&lieb('belly')) { lage='seite'; S.kamera=sicht.w; S.vorn=undefined; S.schwenk?.({w:sicht.w, h:Math.max(sicht.h,0.58), d:Math.max(sicht.d,1.78)}); }      // jetzt wird es richtig gemütlich: er legt sich hin und zeigt den Bauch
    zeig(fort); }

  /* ---------- wie er dabei aussieht: o für hund.js. liegt = er liegt auf einem Möbel, dabei schaut er dich an ---------- */
  function haltung(liegt){ const kamW=sicht.w-HUND.w; const halt=liegt?'liegt':lage==='seite'?'seite':'sitzt', b=[klemm(winkel(kamW),-1.1,1.1),0.42], froh=0.55+0.45*freude;
    if(halt==='seite') return {haltung:'seite', froh:1, hecheln:freude>0.3?1:0, geniesst:wohl>0?1:0, blick:wohl>0?[0,0.15]:[b[0]*0.5,0.35], strampeln:bauch>0?1:0};
    if(nein) return nein.t<0.8 ? {haltung:halt, schuetteln:Math.sin(Math.PI*nein.t/0.8), anlegen:0.6} : {haltung:halt, anlegen:1, muede:0.55, lehnt:-nein.seite*0.45, blick:[klemm(b[0]*0.4-nein.seite*0.62,-0.9,0.9),-0.05]};
    const o={haltung:halt, froh, blick:b, hecheln:freude>0.3?1:0}; if(wohl<=0) return o;      // hechelt, sobald er sich freut
    const s=seite; Object.assign(o,{froh:1, geniesst:1, lehnt:s*0.6}, {
      head:{blick:[b[0]*0.5+s*0.12,0.42], kipp:s*0.10}, ears:{blick:[b[0]*0.4+s*0.25,0.15], kipp:s*0.30}, chin:{blick:[b[0]*0.5,0.68], lehnt:0}, chest:{blick:[b[0]*0.6,0.5], lehnt:0},
      back:{blick:[b[0]*0.4,0.55]}, belly:{blick:[b[0]*0.4,0.3]}, hind:{blick:[s*0.75,0.15], geniesst:0}, paws:{blick:[s*0.25,-0.35], geniesst:0, lehnt:0}, tail:{blick:[s*0.9,0.2], geniesst:0}}[zone]); return o; }

  const S={fuehl, runter, zieh, hoch, zoom, schritt, haltung, tast, herzen, kamera:0,      // kamera: von wo aus du zuerst schaust
    ruf(){ phase='ruf'; S.bereit=S.reichts=false; S.vorn=undefined; lage=null; }, hin(){ phase='hin'; }, los(){ phase='da'; fort=freude=wohl=stoert=aerger=0; ruhig=9; satt={}; nein=lage=null; zone=''; finger.clear(); zeig(0); }, stelle,
    ab(){ phase=''; nein=null; finger.clear(); },
    get an(){ return phase==='da'||phase==='jubel'; }, get phase(){ return phase; }, get fort(){ return fort; }, set fort(v){ fort=v; }, get freude(){ return freude; }, get liegt(){ return lage==='seite'; }, get nein(){ return nein; }, get zone(){ return zone; }, punkte:P};
  return S;
}
