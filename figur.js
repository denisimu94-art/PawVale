// Das Mädchen: ein Netz mit Knochen, gebaut aus Nisis Zielbildern (tools/maedchen/). Kopf, Haare, Hoodie, Hose und Schuhe sind eigene Gruppen mit eigenem Bild, damit man sie später tauschen kann.
import * as THREE from 'three';
import {FARBEN, farbeVon} from './kleiderschrank.js';
export const HOEHE = 1.505;      // Größe im Spiel in Metern

const klemm = (x,a=0,b=1) => Math.max(a,Math.min(b,x)), weichT = x => { x=klemm(x); return x*x*(3-2*x); };

export async function ladeFigur(){
  const basis = new URL('./figur/', import.meta.url), lader = new THREE.TextureLoader();
  const bild = async n => { const t=await lader.loadAsync(new URL(n+'.webp',basis).href); t.colorSpace=THREE.SRGBColorSpace; t.flipY=false; t.anisotropy=8; return t; };
  const [buf, ...bilder] = await Promise.all([
    fetch(new URL('maedchen.bin',basis)).then(r => { if(!r.ok) throw new Error('maedchen.bin fehlt'); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }),
    ...['oben','hose','schuh','haut','haar','augen'].map(bild)]);
  const kl=new DataView(buf).getUint32(0,true), M=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,kl))), n=M.n; let p=4+kl;
  const nimm=(A,l)=>{ const a=new A(buf.slice(p,p+l*A.BYTES_PER_ELEMENT)); p+=l*A.BYTES_PER_ELEMENT; return a; };
  const q=nimm(Uint16Array,n*3), uv=nimm(Uint16Array,n*2), ix=nimm(Uint16Array,M.t*3), no=nimm(Int8Array,n*3), du=nimm(Uint8Array,n), si=nimm(Uint8Array,n*4), sw=nimm(Uint8Array,n*4);
  const P=new Float32Array(n*3); for(let i=0;i<n*3;i++){ const k=i%3; P[i]=M.mn[k]+q[i]/65535*(M.mx[k]-M.mn[k]); }

  const geo=new THREE.BufferGeometry(), at=(nm,A,k,norm)=>geo.setAttribute(nm,new THREE.BufferAttribute(A,k,norm));
  at('position',P,3); at('normal',no,3,true); at('uv',uv,2,true); at('dunkel',du,1,true); at('skinIndex',si,4); at('skinWeight',sw,4,true); geo.setIndex(new THREE.BufferAttribute(ix,1));
  M.gruppen.forEach(([,s,c],i)=>geo.addGroup(s,c,i));

  /* ---------- Knochen ---------- */
  const K={}, ruhe={}, knochen=M.knochen.map(([name,e,o])=>{ const b=new THREE.Bone(); b.name=name; b.position.fromArray(o); if(e>=0) b.position.sub(new THREE.Vector3(...M.knochen[e][2])); K[name]=b; ruhe[name]=b.position.clone(); return b; });
  M.knochen.forEach(([,e],i)=>{ if(e>=0) knochen[e].add(knochen[i]); });

  /* ---------- Oberfläche: die gemalten Bilder, Licht nur weich obendrauf (wie beim Hund) ---------- */
  const licht={value:new THREE.Vector3(-0.35,0.75,0.55).normalize()};
  /* Farben aus dem Kleiderschrank: uHaar.a und uAuge.a = 0 heißt, das gemalte Bild bleibt, wie es ist. Die Augenbrauen sind auf das Hautbild gemalt (BRAUEN: wo) und bekommen die Haarfarbe */
  const bunt={uHaar:{value:new THREE.Vector4()}, uHaut:{value:new THREE.Vector3(1,1,1)}, uAuge:{value:new THREE.Vector4()}}, BRAUEN='((vMapUv.x>.29&&vMapUv.x<.47&&vMapUv.y>.255&&vMapUv.y<.365)||(vMapUv.x>.29&&vMapUv.x<.385&&vMapUv.y>.61&&vMapUv.y<.775))';
  const stoff=(map,art=0)=>{ const haar=art===1, m=new THREE.MeshBasicMaterial({map}); m.onBeforeCompile=s=>{ s.uniforms.uLicht=licht; s.uniforms.uHaar=bunt.uHaar; s.uniforms.uHaut=bunt.uHaut;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float dunkel; varying float vDu; varying vec3 vNo; varying vec3 vSi;').replace('#include <project_vertex>','#include <project_vertex>\nvDu=dunkel; vNo=transformedNormal; vSi=-mvPosition.xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vDu; varying vec3 vNo; varying vec3 vSi; uniform vec3 uLicht; uniform vec4 uHaar; uniform vec3 uHaut;').replace('#include <map_fragment>',`#include <map_fragment>
        vec3 nn=normalize(vNo), si=normalize(vSi), li=normalize((viewMatrix*vec4(uLicht,0.)).xyz), ob=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float l=dot(nn,li)*.5+.5, oben=dot(nn,ob);
        ${art?'float hell=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));':''}
        ${haar?'if(uHaar.a>.5) diffuseColor.rgb=uHaar.rgb*min(1.5,hell/.112); diffuseColor.rgb=mix(diffuseColor.rgb,uHaar.a>.5?uHaar.rgb*.30:vec3(.085,.026,.012),vDu*.9);':''}
        ${art===2?`diffuseColor.rgb*=uHaut; if(uHaar.a>.5&&${BRAUEN}) diffuseColor.rgb=mix(diffuseColor.rgb,uHaar.rgb*.55,1.-smoothstep(.13,.24,hell));`:''}
        vec3 sch=mix(vec3(.84,.77,.71),${haar?'vec3(1.05,1.04,1.03)':'vec3(1.13,1.115,1.09)'},smoothstep(.10,.80,l)); sch*=mix(.86,1.03,smoothstep(-.9,.5,oben)); diffuseColor.rgb*=sch;
        diffuseColor.rgb+=pow(1.-abs(dot(nn,si)),3.)*smoothstep(-.2,.6,oben)*(1.-vDu)*${haar?'vec3(.022,.015,.010)':'vec3(.05,.042,.03)'};`); }; m.customProgramCacheKey=()=>'maedchen'+art; return m; };
  const au={uBild:{value:bilder[5]}, uLid:{value:0}, uBlick:{value:new THREE.Vector2()}, uAuge:bunt.uAuge};
  const auge=new THREE.ShaderMaterial({uniforms:au, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2,
    vertexShader:`#include <common>
      #include <skinning_pars_vertex>
      attribute float dunkel; varying vec2 vU; varying float vS; void main(){ vU=uv; vS=dunkel;
      #include <skinbase_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      #include <project_vertex>
      }`,
    fragmentShader:`uniform sampler2D uBild; uniform float uLid; uniform vec2 uBlick; uniform vec4 uAuge; varying vec2 vU; varying float vS;
      vec4 k(vec2 u,vec2 o){ vec2 d=clamp(u,.004,.996); vec4 c=texture2D(uBild,(d+o)*.5); return any(greaterThan(abs(u-.5),vec2(.5)))?vec4(c.rgb,0.):c; }
      void main(){ vec2 u=vU; float y0=.86, eng=max(.06,1.-uLid*.94); u.y=y0+(u.y-y0)/eng; vec2 s=vec2(mix(u.x,1.-u.x,vS),u.y);      // vS=1: ihr linkes Auge, gespiegelt; der Glanzpunkt bleibt auf derselben Seite
        vec4 w=k(s,vec2(0.,0.)), l=k(s,vec2(0.,1.)); vec2 iu=u-uBlick; iu.x-=vS*(.374-.624); vec4 i=k(iu,vec2(1.,0.)); if(uAuge.a>.5){ float ma=max(i.r,max(i.g,i.b)), mi=min(i.r,min(i.g,i.b)); i.rgb=mix(vec3(ma),uAuge.rgb*(ma/.56),smoothstep(.05,.35,(ma-mi)/max(ma,.001))); }      // der Glanzpunkt bleibt weiß
        vec3 c=mix(w.rgb,i.rgb,i.a); float a=w.a; c=mix(c,l.rgb,l.a); a=l.a+a*(1.-l.a); vec2 v=vec2(mix(vU.x,1.-vU.x,vS),vU.y); vec4 z=k(v,vec2(1.,1.)); float zu=smoothstep(.80,.95,uLid); c=mix(c,z.rgb,zu); a=mix(a,z.a,zu); if(a<.01) discard;
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`});
  const netz=new THREE.SkinnedMesh(geo,[stoff(bilder[0]),stoff(bilder[1]),stoff(bilder[2]),stoff(bilder[3],2),stoff(bilder[4],1),auge]); netz.castShadow=true; netz.frustumCulled=false; netz.name='maedchen';
  const zv3=new THREE.Vector3(), augeKopf=new THREE.Vector3(), augeBrust=new THREE.Vector3();      // Mitte zwischen den Augen, vom Kopf- und vom Brustknochen aus
  { const g=geo.groups.find(g=>g.materialIndex===5), ix=geo.index, p=geo.attributes.position, ort=n=>M.knochen.find(k=>k[0]===n)[2];
    for(let i=g.start;i<g.start+g.count;i++) augeKopf.add(zv3.fromBufferAttribute(p, ix?ix.getX(i):i)); augeKopf.divideScalar(g.count);
    augeBrust.copy(augeKopf).sub(zv3.fromArray(ort('brust'))); augeKopf.sub(zv3.fromArray(ort('kopf'))); }
  const s=HOEHE/(M.mx[1]-M.boden), innen=new THREE.Group(), halter=new THREE.Group(); innen.scale.setScalar(s); innen.position.y=-M.boden*s; innen.add(K.becken,netz); halter.add(innen); halter.updateMatrixWorld(true); netz.bind(new THREE.Skeleton(knochen));
  // hier liegt das Spielzeug in der Hand
  const hand=new THREE.Object3D(); hand.position.set(-8,-46,14); K.handR.add(hand);

  /* ====================== Bewegung ====================== */
  // Beine im Liegen (gestreckt, angewinkelt): Hüfte, Knie, nach außen gedreht, gespreizt. Die Fersen liegen auf der Decke, die Füße bleiben gerade am Bein.
  const LX=[[0.045,0.10,0.24,0.05],[0.22,0.41,0.34,0.08]];
  // Beinlängen, Winkel im Stand und Höhe des Knöchels
  const L1=Math.hypot(ruhe.wadeL.y,ruhe.wadeL.z), L2=Math.hypot(ruhe.fussL.y,ruhe.fussL.z), D1=Math.atan2(-ruhe.wadeL.z,-ruhe.wadeL.y), D2=Math.atan2(-ruhe.fussL.z,-ruhe.fussL.y), HUEFT=ruhe.becken.y+ruhe.beinL.y, KNOE=HUEFT+ruhe.wadeL.y+ruhe.fussL.y-M.boden, KZ=ruhe.wadeL.z+ruhe.fussL.z;
  const FERSE=52, BALLEN=ruhe.zeheL.z, BH=KNOE+ruhe.zeheL.y, SPITZE=158, LW=(L1+L2)*0.9972, LR=(L1+L2)*0.0022, misch=(a,b,t)=>a+(b-a)*t, grad=Math.PI/180, sehne=th=>Math.sqrt(L1*L1+L2*L2+2*L1*L2*Math.cos(th*grad));      // sehne: Abstand Hüfte–Knöchel, wenn das Knie th Grad gebeugt ist
  /* Ein Schritt. p = Lage im Zyklus eines Beins (0 = Ferse setzt auf), g = Werte aus gangart(). Liefert den Knöchel vor/hinter der Hüfte (z), seine Höhe über dem Boden (y),
     die Neigung des Fußes (a, + = Spitze nach unten) und die Biegung der Zehen. Solange der Fuß steht, steht er wirklich: er wandert genau so schnell nach hinten, wie sie nach vorne läuft. */
  function stand(q,g){ let a; if(q<g.platt) a=g.auf*(1-weichT(q/g.platt)); else a=q>g.heb?g.ab*Math.pow((q-g.heb)/(1-g.heb),g.he):0; const zf=g.vor-g.D*q, c=Math.cos(a), n=Math.sin(a);
    if(a<0) return {z:zf+FERSE*c+KNOE*n-FERSE, y:KNOE*c-FERSE*n, a, zeh:0};       // rollt über die Ferse
    const h=KNOE-BH; return {z:zf-BALLEN*c+h*n+BALLEN, y:BH+h*c+BALLEN*n, a, zeh:-a}; }      // rollt über den Ballen, die Zehen bleiben liegen
  function schritt(p,g){ if(p<g.beta) return stand(p/g.beta,g); const q=(p-g.beta)/(1-g.beta), A=stand(1,g), B=stand(0,g), A2=stand(0.985,g), e=0.015*g.beta/(1-g.beta), q2=q*q, q3=q2*q;
    const m0z=(A.z-A2.z)/e, m1z=-g.D/g.beta*(1-g.beta)*g.zur, m0y=(A.y-A2.y)/e*0.9, m1y=-g.hub*0.9; const H=(a,b,m,k)=>(2*q3-3*q2+1)*a+(q3-2*q2+q)*m+(3*q2-2*q3)*b+(q3-q2)*k;
    const z=H(A.z,B.z,m0z,m1z), k=[[0,A.a],[0.16,g.kick],[0.42,g.kick*misch(0.40,0.52,g.r)],[0.70,-0.02],[0.88,g.auf*1.1],[1,g.auf]]; let i=0; while(i<4&&q>k[i+1][0]) i++; const u=(q-k[i][0])/(k[i+1][0]-k[i][0]), sl=j=>j<=0?(A.a-A2.a)/e*0.9:j>=5?0:(k[j+1][1]-k[j-1][1])/(k[j+1][0]-k[j-1][0]), w=k[i+1][0]-k[i][0];
    const a=(2*u*u*u-3*u*u+1)*k[i][1]+(u*u*u-2*u*u+u)*w*sl(i)+(3*u*u-2*u*u*u)*k[i+1][1]+(u*u*u-u*u)*w*sl(i+1), zeh=-A.a*(1-weichT(q/misch(0.55,0.36,g.r)));
    const n=Math.sin(a), c=Math.cos(a), tiefe=Math.max(KNOE*c-FERSE*n, KNOE*c+BALLEN*n, (KNOE-BH)*c+BALLEN*n+BH*0.8*Math.cos(a+zeh)+(SPITZE-BALLEN)*Math.sin(a+zeh));      // tiefster Punkt der Sohle: Ferse, Ballen oder Zehe
    let y=H(A.y,B.y,m0y,m1y)+g.hub*28.9*q2*Math.pow(1-q,3); const min=tiefe+(9+9*g.k)*Math.sin(Math.PI*q); y=y+0.5*(min-y+Math.sqrt((min-y)*(min-y)+16))*weichT(q*4)*klemm((1-q)*8); return {z,y,a,zeh}; }
  // Gehen (r=0) und Laufen (r=1) gehen weich ineinander über; v in Metern pro Sekunde
  const GA={}, HN=64;
  function gangart(v){ const nr=Math.round(v*40); if(GA[nr]) return GA[nr]; v=nr/40; const r=weichT((v-1.35)/0.4), gw=klemm((v-0.2)/1.0), rn=klemm((v-1.75)/1.75), k=misch(misch(0.75,1,gw),1,r), D=misch(misch(230,400,gw),misch(285,300,rn),r), beta=misch(0.61,misch(0.33,0.20,rn),r);
    const g={r, k, D, beta, f:v/s*beta/D, vor:misch(D*0.40+8*k,D*0.32,r), platt:misch(0.28,0.45,r), heb:misch(0.55,0.45,r), he:misch(1.35,1.6,r), auf:-misch(19*k,15,r)*grad, ab:misch(misch(24,44,gw),45,r)*grad, kick:misch(misch(34,47,gw),57,r)*grad, hub:misch(misch(10,20,gw),28,r), zur:misch(0.55,0.25,r), dreh:misch(0.11*k,0.13,r), kippe:misch(0.040,0.024,r)};
    /* Hüfthöhe über den ganzen Schritt: Das Standbein ist in der Mitte fast gestreckt (4° beim Gehen, 9° beim Laufen). Tiefer geht es nur, soweit es die Schrittlänge braucht (wippt, wächst mit gw).
       lim = so hoch kommen beide Beine mit; g.H bleibt darunter und ist geglättet. */
    const wippt=misch(misch(-2,-10,gw),14,r), mitte=misch(0.40,0.45,r)*beta, oben=KNOE+sehne(misch(4,9,r))-60*g.kippe, lim=[], glocke=(p,m,b)=>{ let d=Math.abs(p-m); d=Math.min(d,1-d)/b; return Math.exp(-d*d); };
    for(let i=0;i<HN;i++){ const p=i/HN; let m=oben+wippt*(1-Math.cos(4*Math.PI*(p-mitte)))/2; for(const [q,se] of [[p,1],[(p+0.5)%1,-1]]){ const c=schritt(q,g), z=c.z-75*Math.sin(g.dreh)*Math.cos(q*2*Math.PI), C=sehne(4+6*glocke(q,0,0.06)+4*glocke(q,beta,0.1)); m=Math.min(m,c.y+Math.sqrt(Math.max(0,C*C-z*z-80))-75*g.kippe*se*Math.cos(2*Math.PI*p-Math.PI*beta)); } lim.push(m); }
    g.H=lim.map((_,i)=>{ let m=1e9; for(let j=-HN/2;j<HN/2;j++) m=Math.min(m,lim[(i+j+HN)%HN]+900*(j/HN)*(j/HN)); return m; }); return GA[nr]=g; }
  const huefte=(g,p)=>{ const x=p*HN, i=Math.floor(x); return misch(g.H[i%HN],g.H[(i+1)%HN],x-i); };
  const BI=new THREE.Matrix4(), Z=new THREE.Vector3(), VX=new THREE.Vector3(), VY=new THREE.Vector3(), VZ=new THREE.Vector3(), QB=new THREE.Quaternion(), QW=new THREE.Quaternion(), QF=new THREE.Quaternion(), QE=new THREE.Quaternion(), BL=new THREE.Matrix4(), EU=new THREE.Euler(), EINS=new THREE.Quaternion(), dreher=(x,y,z,o='XYZ')=>QE.setFromEuler(EU.set(x,y,z,o));
  let zeit=0, gang=0, walk=0.64, vs=0, kurve=0, yawAlt=null, blickT=2, blick=[0,0,0], blink=2, lid=0, tr=0, sitz=0, lieg=0, hz=0, hx=0, hzv=0, hxv=0, kAlt=[0,0], ax=0, ay=0, atx=0, aty=0, atT=1; const H=[0,0,0], weich=(v,z,r,dt)=>v+(z-v)*(1-Math.exp(-r*dt));
  /* ---------- Hand gezielt ablegen (liegen): Schulter und Ellbogen so drehen, dass das Handgelenk am Ziel liegt ---------- */
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z), Q4=()=>new THREE.Quaternion(), M4=()=>new THREE.Matrix4(), bas=(dir,palm,se)=>{ const y=dir.clone().normalize().negate(), x=palm.clone().addScaledVector(y,-palm.dot(y)).normalize().multiplyScalar(-se); return Q4().setFromRotationMatrix(M4().makeBasis(x,y,x.clone().cross(y))); };
  const ARM={}; for(const [S,se] of [['L',1],['R',-1]]){ const a=ruhe['unterarm'+S].clone(), b=ruhe['hand'+S].clone(), d=b.clone().normalize(); ARM[S]={se, a:a.length(), b:b.length(), da:a.normalize(), db:b.normalize(), ruhe:bas(d,V3(-se,0,0),se).invert()}; }
  function greif(S, ziel, pol, dir, palm, w){      // alles in der Lage der Brust; w = wie stark (0..1)
    const A=ARM[S], arm=K['arm'+S], u=K['unterarm'+S], h=K['hand'+S], s0=arm.position, d=ziel.clone().sub(s0), l=klemm(d.length(),30,(A.a+A.b)*0.995); d.normalize(); const c=(A.a*A.a+l*l-A.b*A.b)/(2*l), e=Math.sqrt(Math.max(0,A.a*A.a-c*c)), q=pol.clone().addScaledVector(d,-pol.dot(d)).normalize();
    const el=d.clone().multiplyScalar(c).addScaledVector(q,e), q1=Q4().setFromUnitVectors(A.da,el.clone().normalize()), un=d.multiplyScalar(l).sub(el).normalize(), q2=Q4().setFromUnitVectors(A.db,un.applyQuaternion(q1.clone().invert())), q3=q1.clone().multiply(q2).invert().multiply(bas(dir,palm,A.se).multiply(A.ruhe));
    arm.quaternion.slerp(q1,w); u.quaternion.slerp(q2,w); h.quaternion.slerp(q3,w*0.8); }
  /* tempo in Metern pro Sekunde, richtung = Blickwinkel, o: {haelt: Spielzeug in der Hand, haltung:'sitzt'|'liegt', sitz: Höhe der Sitz- oder Liegefläche in Metern, knie: 1 = Beine hängen über die Kante (Sofa, Stuhl), 0 = ausgestreckt, schlaf, rueck: geht rückwärts, greif:{L|R:{ziel,dir,palm,w,pol}} Handgelenk an einen Weltpunkt, dir = Finger, palm = Handfläche, pol = wohin der Ellbogen zeigt (Lage der Brust)}, beugt 0..1: Oberkörper nach vorn (Napf füllen), dreht: Oberkörper zur Seite (wischen)}. Liegen: Rücken auf der Fläche, der Kopf ist angehoben und gehört aufs Kissen. */
  function ablegen(Li,atem){      // im Liegen: eine Hand auf dem Bauch, die andere locker neben dem Körper
    greif('L',V3(74,-52,146+5*atem),V3(0.9,-0.35,-0.45),V3(-0.86,-0.42,0.02),V3(0,0.05,-1),Li); greif('R',V3(-214,-88,-4),V3(-0.9,-0.1,-0.15),V3(0.10,-1,0.10),V3(0.55,0,-0.8),Li); }
  function animiere(dt, tempo, richtung=0, o={}){
    zeit+=dt; const t=zeit, run=tempo>0.1; vs=run?weich(vs,tempo,vs<0.1?60:9,dt):vs;
    const neu=gang<0.02; gang=weich(gang,run?1:0,9,dt); tr=weich(tr,o.haelt?1:0,8,dt); sitz=o.setzen??weich(sitz,o.haltung?1:0,6,dt); lieg=o.legen??weich(lieg,o.haltung==='liegt'?1:0,5,dt);
    const kn_=o.knie??1, Sg=weichT(sitz), Li=weichT(lieg), Si=Sg*(1-Li), G=weichT(gang)*(1-Sg)*(1-Li), R=1-gang, frei=(1-Sg)*(1-Li);      /* Sg: unten (sitzt oder liegt), Li: davon zurückgelehnt, Si: sitzt */ const g=gangart(Math.max(0.25,vs)); if(neu) walk=g.beta+0.02;      // sie geht immer mit einem Schritt los, nicht mitten in der Bewegung
    walk=((walk+(o.rueck?-dt:dt)*(run?Math.max(0.25,tempo)/s*g.beta/g.D:g.f*gang))%1+1)%1; const w=walk*2*Math.PI, cw=Math.cos(w), mitte=Math.cos(w-Math.PI*g.beta), dopp=Math.cos(2*w-2*Math.PI*g.beta);      // mitte: Gewicht auf dem linken (+1) oder rechten Fuß; dopp: +1 mitten im Stand
    const atem=Math.sin(t*(o.schlaf?1.25:2.1));

    // Rumpf
    const dy=yawAlt===null?0:Math.atan2(Math.sin(richtung-yawAlt),Math.cos(richtung-yawAlt)); yawAlt=richtung; kurve=weich(kurve,klemm(dy/Math.max(dt,0.001)*0.028,-0.12,0.12),7,dt);
    const steht=ruhe.becken.y+(huefte(g,walk)-(HUEFT-M.boden))*G, flaeche=(o.sitz??0)/s+M.boden, sitzY=flaeche+86-ruhe.beinL.y, liegY=flaeche+118;
    K.becken.position.set(ruhe.becken.x+(mitte*misch(11,6,g.r)+kurve*70)*G, steht*frei+sitzY*Si+liegY*Li, ruhe.becken.z);
    const dreh=-cw*g.dreh*G, kippe=mitte*g.kippe*G; K.becken.rotation.set(misch(0.01,0.05,g.r)*G-(0.10+0.24*kn_)*Si-1.53*Li, dreh, kippe+Math.sin(t*0.9)*0.014*R*frei+0.025*kn_*Si);
    K.bauch.rotation.set(misch(0.01,0.05,g.r)*G+(0.05+0.06*kn_)*Si+0.05*Li+0.27*(o.beugt||0), -dreh*0.85+(o.dreht||0), -kippe*0.75-kurve*0.45*G); K.brust.rotation.set((misch(0.0,0.03,g.r)-0.012*dopp)*G+(0.03+0.10*kn_)*Si+0.10*Li+0.006*atem*R, -dreh*0.95, -kippe*0.55-kurve*0.35*G+Math.sin(t*0.9+0.5)*0.010*R*frei+(-0.045+0.012*Math.sin(t*0.7))*kn_*Si);
    // Beine: der Fuß gibt den Weg vor, Hüfte und Knie richten sich danach. Die Knie zeigen immer nach vorne, auch wenn sich das Becken dreht. In Kurven bleibt das Becken gerade, sonst knickt ein Bein ein.
    K.becken.updateMatrix(); BI.copy(K.becken.matrix).invert();
    for(const [S,se] of [['L',1],['R',-1]]){ const q=schritt((walk+(se>0?0:0.5))%1,g), e=1-Math.abs(1-2*klemm(((walk+(se>0?0:0.5))%1-g.beta)/(1-g.beta)));      // e: mitten im Schwung etwas nach außen, am Standbein vorbei; beim Durchstrecken bremst das Knie weich ab
      Z.set(se*(79-3*G+3*e*G), M.boden+misch(KNOE,q.y,G), ruhe.becken.z+ruhe.beinL.z+misch(KZ,q.z,G)); if(frei<1) Z.y+=K.becken.position.y-ruhe.becken.y; const a=q.a*G; Z.applyMatrix4(BI).sub(K['bein'+S].position);
      const l0=Math.max(60,Z.length()), l=l0<LW?l0:misch(Math.min(l0,(L1+L2)*0.9985),LW+LR*(1-Math.exp((LW-l0)/LR)),G), c1=Math.acos(klemm((L1*L1+l*l-L2*L2)/(2*L1*l),-1,1)), c2=Math.acos(klemm((L2*L2+l*l-L1*L1)/(2*L2*l),-1,1)), kn=c1+c2+D1-D2;
      VY.copy(Z).divideScalar(-l0); VZ.set(se*0.05,0,1).applyQuaternion(QB.copy(K.becken.quaternion).invert()); VX.crossVectors(VY,VZ).normalize(); VZ.crossVectors(VX,VY); QB.setFromRotationMatrix(BL.makeBasis(VX,VY,VZ)).multiply(dreher(-c1-D1,0,0));
      const baumel=kn_*Si*0.075*Math.sin(t*1.7+(se>0?0:2.3)), los=se<0?1:0, F=frei;
      QW.copy(K.becken.quaternion).multiply(QB).multiply(dreher(kn,0,0)).invert(); QF.copy(QW).multiply(dreher(a,se*0.05,0,'YXZ'));
      K['bein'+S].quaternion.copy(EINS).slerp(QB,F).multiply(dreher(-(1.50-(0.32+0.05*los)*kn_)*Si-LX[los][0]*Li, se*((0.16-(0.02+0.05*los)*kn_)*Si+LX[los][2]*Li), se*((0.05+0.03*kn_)*Si+LX[los][3]*Li)));
      K['wade'+S].rotation.x=kn*F+(0.10+(0.98+0.24*los)*kn_)*Si+baumel+LX[los][1]*Li; K['fuss'+S].quaternion.copy(EINS).slerp(QF,F).multiply(dreher((0.22-0.02*(1-kn_))*Si-baumel*0.5+0.06*Li,0,0)); K['zehe'+S].rotation.x=q.zeh*G*F; }
    const tief2=o.schlaf?Li:0, at=1+(0.010+0.004*tief2)*atem*R, az=1+(0.016+0.022*tief2)*atem*R; K.brust.scale.set(at,1,az); for(const k of ['hals','armL','armR']) K[k].scale.set(1/at,1,1/az);      // nur die Brust atmet, Kopf und Arme bleiben gleich groß
    // Arme: hängen locker, schwingen gegen die Beine; mit Spielzeug hält sie die rechte Hand vor sich
    const sp=M.spreiz;
    for(const [S,se] of [['L',1],['R',-1]]){ const halt=S==='R'?tr*(1-Li):0, h1=1-halt, l=S==='L'?1:0, c=se*Math.cos(w-0.22), vorn=klemm(0.5-0.5*se*Math.cos(w-0.62)), A=misch(0.38*g.k,0.50,g.r);      // Arm schwingt gegen das Bein, der Ellbogen kommt etwas später; im Sitzen hängen sie genauso locker
      K['arm'+S].rotation.set((c*A+misch(0.03,0.06,g.r))*G*h1-0.62*halt+(0.10+0.06*l)*Si*h1, -se*0.10*g.r*G*h1, -se*(sp-0.035-0.018*atem*R+misch(0.035,0.0,g.r)*G+0.08*vorn*G)*(1-halt*0.7));
      K['unterarm'+S].rotation.set((-0.10-(misch(0.10,0.28,g.r)+misch(0.18*g.k,0.24,g.r)*vorn)*G-(0.24-0.10*l)*Si)*h1-0.88*halt, -se*0.25*halt+se*0.12*g.r*G*h1, -se*0.02); K['hand'+S].rotation.set((-0.06+0.16*se*Math.cos(w-1.1))*G*h1-0.08*Si,0,-se*0.04); }
    if(Li>0.001) ablegen(Li,atem);
    if(o.greif){ K.brust.updateWorldMatrix(true,false); for(const S in o.greif){ const q=ARM[S].se, h=o.greif[S]; greif(S,K.brust.worldToLocal(zv3.copy(h.ziel)).clone(),V3(...(h.pol??[q*0.7,-0.8,-0.5])),V3(...h.dir),V3(...h.palm),h.w); } }      // Hände an einen Weltpunkt, z. B. an die Stuhllehne
    // Kopf: federt nach, im Stehen schaut sie sich um
    if(gang<0.3&&!o.schlaf){ blickT-=dt; if(blickT<0){ blickT=1.6+Math.random()*2.4; blick=Math.random()<0.35?[0,0,0]:[-0.05+Math.random()*0.13,-0.42+Math.random()*0.84,-0.10+Math.random()*0.20]; } } else blick=[0,0,0];
    const zum=gang<0.3&&!o.schlaf?o.schau:null;      // der Hund ist bei ihr (Weltpunkt seiner Augen): Kopf dreht den größten Teil, die Augen zielen den Rest
    if(zum){ K.brust.updateWorldMatrix(true,false); const v=K.brust.worldToLocal(zv3.copy(zum)).sub(augeBrust); blick=[klemm(Math.atan2(-v.y,Math.hypot(v.x,v.z))*0.7-0.47*Li-0.14*Si,-0.35,0.42), klemm(Math.atan2(v.x,v.z)*0.8,-0.95,0.95)-0.16*Li, 0]; blickT=0.3; }
    for(let i=0;i<3;i++) H[i]=weich(H[i],blick[i],4.5,dt);
    const brustY=dreh*(1-0.85-0.95), kx=H[0]+(misch(-0.02,-0.13,g.r)+misch(0.018,0.030,g.r)*Math.cos(2*w-2*Math.PI*g.beta-0.9))*G+0.47*Li+0.14*Si+0.05*tr*frei, ky=H[1]-brustY*0.85+0.16*Li, kz=H[2]-0.05*Li+0.05*Si+(mitte*0.022)*G;
    K.hals.rotation.set(kx*0.35,ky*0.35,kz*0.35); K.kopf.rotation.set(kx*0.65,ky*0.65,kz*0.65);
    // Haare schwingen etwas nach
    if(dt>0){ const zv=(-kz-(kz-kAlt[1])/dt*0.10-kurve*0.9*G+mitte*0.035*G), xv=-kx*0.6+dopp*misch(0.02,0.045,g.r)*G-(kx-kAlt[0])/dt*0.08; kAlt=[kx,kz]; hzv+=((klemm(zv,-0.10,0.10)-hz)*90-hzv*9)*Math.min(dt,0.03); hz+=hzv*Math.min(dt,0.03); hxv+=((klemm(xv,-0.05,0.07)-hx)*90-hxv*9)*Math.min(dt,0.03); hx+=hxv*Math.min(dt,0.03); if(!isFinite(hz+hx)) hz=hx=hzv=hxv=0; }
    K.haar.rotation.set(hx*(1-Li),0,hz*(1-Li));
    // Augen
    blink-=dt; if(blink<-0.12) blink=2+Math.random()*3.4; const zu=o.schlaf?1:blink<0?1:0; lid=weich(lid,zu,o.schlaf?4:blink<0?48:26,dt); au.uLid.value=lid<0.02?0:lid;
    atT-=dt; if(atT<0){ atT=0.8+Math.random()*2.2; atx=(Math.random()-0.5)*0.05; aty=(Math.random()-0.5)*0.03; } let gx=klemm(atx+(blick[1]-H[1])*0.09,-0.045,0.045), gy=klemm(aty,-0.02,0.02); if(zum){ K.kopf.updateWorldMatrix(true,false); const v=K.kopf.worldToLocal(zv3.copy(zum)).sub(augeKopf); gx=klemm(Math.atan2(v.x,v.z)*0.17,-0.095,0.095); gy=klemm(Math.atan2(-v.y,Math.hypot(v.x,v.z))*0.22,-0.05,0.13); } ax=weich(ax,gx,14,dt); ay=weich(ay,gy,14,dt); au.uBlick.value.set(ax,ay);
  }
  animiere(0,0); animiere(0.001,0);
  /* f: {haut,haar,auge} wie in kleiderschrank.js */
  function farbe(f){ const l=a=>{ const q=farbeVon(a,f?.[a]); return [new THREE.Color(q[2]), q===FARBEN[a].liste[0]?0:1]; }, [h,an]=l('haut'), b=new THREE.Color(FARBEN.haut.liste[0][2]); if(an) bunt.uHaut.value.set(h.r/b.r,h.g/b.g,h.b/b.b); else bunt.uHaut.value.set(1,1,1); for(const [a,u] of [['haar',bunt.uHaar],['auge',bunt.uAuge]]){ const [c,n]=l(a); u.value.set(c.r,c.g,c.b,n); } }
  return {objekt:halter, farbe, animiere, zyklus:v=>1/gangart(v).f, hand, K, netz, licht};
}
