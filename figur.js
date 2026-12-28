// Das Mädchen: ein Netz mit Knochen, gebaut aus Nisis Zielbildern (tools/maedchen/). Kopf, Haare, Hoodie, Hose und Schuhe sind eigene Gruppen mit eigenem Bild, damit man sie später tauschen kann.
import * as THREE from 'three';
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
  const stoff=(map,haar)=>{ const m=new THREE.MeshBasicMaterial({map}); m.onBeforeCompile=s=>{ s.uniforms.uLicht=licht;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float dunkel; varying float vDu; varying vec3 vNo; varying vec3 vSi;').replace('#include <project_vertex>','#include <project_vertex>\nvDu=dunkel; vNo=transformedNormal; vSi=-mvPosition.xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vDu; varying vec3 vNo; varying vec3 vSi; uniform vec3 uLicht;').replace('#include <map_fragment>',`#include <map_fragment>
        vec3 nn=normalize(vNo), si=normalize(vSi), li=normalize((viewMatrix*vec4(uLicht,0.)).xyz), ob=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float l=dot(nn,li)*.5+.5, oben=dot(nn,ob);
        ${haar?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.026,.012),vDu*.9);':''}
        vec3 sch=mix(vec3(.84,.77,.71),${haar?'vec3(1.05,1.04,1.03)':'vec3(1.13,1.115,1.09)'},smoothstep(.10,.80,l)); sch*=mix(.86,1.03,smoothstep(-.9,.5,oben)); diffuseColor.rgb*=sch;
        diffuseColor.rgb+=pow(1.-abs(dot(nn,si)),3.)*smoothstep(-.2,.6,oben)*(1.-vDu)*${haar?'vec3(.022,.015,.010)':'vec3(.05,.042,.03)'};`); }; m.customProgramCacheKey=()=>'maedchen'+(haar?1:0); return m; };
  const au={uBild:{value:bilder[5]}, uLid:{value:0}, uBlick:{value:new THREE.Vector2()}};
  const auge=new THREE.ShaderMaterial({uniforms:au, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2,
    vertexShader:`#include <common>
      #include <skinning_pars_vertex>
      attribute float dunkel; varying vec2 vU; varying float vS; void main(){ vU=uv; vS=dunkel;
      #include <skinbase_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      #include <project_vertex>
      }`,
    fragmentShader:`uniform sampler2D uBild; uniform float uLid; uniform vec2 uBlick; varying vec2 vU; varying float vS;
      vec4 k(vec2 u,vec2 o){ vec2 d=clamp(u,.004,.996); vec4 c=texture2D(uBild,(d+o)*.5); return any(greaterThan(abs(u-.5),vec2(.5)))?vec4(c.rgb,0.):c; }
      void main(){ vec2 u=vU; float y0=.86, eng=max(.06,1.-uLid*.94); u.y=y0+(u.y-y0)/eng; vec2 s=vec2(mix(u.x,1.-u.x,vS),u.y);      // vS=1: ihr linkes Auge, gespiegelt; der Glanzpunkt bleibt auf derselben Seite
        vec4 w=k(s,vec2(0.,0.)), l=k(s,vec2(0.,1.)); vec2 iu=u-uBlick; iu.x-=vS*(.374-.624); vec4 i=k(iu,vec2(1.,0.));
        vec3 c=mix(w.rgb,i.rgb,i.a); float a=w.a; c=mix(c,l.rgb,l.a); a=l.a+a*(1.-l.a); vec2 v=vec2(mix(vU.x,1.-vU.x,vS),vU.y); vec4 z=k(v,vec2(1.,1.)); float zu=smoothstep(.80,.95,uLid); c=mix(c,z.rgb,zu); a=mix(a,z.a,zu); if(a<.01) discard;
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`});
  const netz=new THREE.SkinnedMesh(geo,[stoff(bilder[0]),stoff(bilder[1]),stoff(bilder[2]),stoff(bilder[3]),stoff(bilder[4],1),auge]); netz.castShadow=true; netz.frustumCulled=false; netz.name='maedchen';
  const s=HOEHE/(M.mx[1]-M.boden), innen=new THREE.Group(), halter=new THREE.Group(); innen.scale.setScalar(s); innen.position.y=-M.boden*s; innen.add(K.becken,netz); halter.add(innen); halter.updateMatrixWorld(true); netz.bind(new THREE.Skeleton(knochen));
  // hier liegt das Spielzeug in der Hand
  const hand=new THREE.Object3D(); hand.position.set(-8,-46,14); K.handR.add(hand);

  /* ====================== Bewegung ====================== */
  // Beine im Liegen (gestreckt, angewinkelt): Hüfte, Knie, nach außen gedreht, gespreizt. Die Fersen liegen auf der Decke, die Füße bleiben gerade am Bein.
  const LX=[[0.045,0.10,0.24,0.05],[0.22,0.41,0.34,0.08]];
  // Beinlängen, Winkel im Stand und Höhe des Knöchels
  const L1=Math.hypot(ruhe.wadeL.y,ruhe.wadeL.z), L2=Math.hypot(ruhe.fussL.y,ruhe.fussL.z), D1=Math.atan2(-ruhe.wadeL.z,-ruhe.wadeL.y), D2=Math.atan2(-ruhe.fussL.z,-ruhe.fussL.y), HUEFT=ruhe.becken.y+ruhe.beinL.y, KNOE=HUEFT+ruhe.wadeL.y+ruhe.fussL.y-M.boden, KZ=ruhe.wadeL.z+ruhe.fussL.z;
  const FERSE=52, BALLEN=ruhe.zeheL.z, BH=KNOE+ruhe.zeheL.y, SPITZE=158, LW=(L1+L2)*0.982, LR=(L1+L2)*0.016, LG=(L1+L2)*0.994, misch=(a,b,t)=>a+(b-a)*t, grad=Math.PI/180;
  /* Ein Schritt. p = Lage im Zyklus eines Beins (0 = Ferse setzt auf), g = Werte aus gangart(). Liefert den Knöchel vor/hinter der Hüfte (z), seine Höhe über dem Boden (y),
     die Neigung des Fußes (a, + = Spitze nach unten) und die Biegung der Zehen. Solange der Fuß steht, steht er wirklich: er wandert genau so schnell nach hinten, wie sie nach vorne läuft. */
  function stand(q,g){ let a; if(q<g.platt) a=g.auf*(1-weichT(q/g.platt)); else a=q>g.heb?g.ab*Math.pow((q-g.heb)/(1-g.heb),1.7):0; const zf=g.vor-g.D*q, c=Math.cos(a), n=Math.sin(a);
    if(a<0) return {z:zf+FERSE*c+KNOE*n-FERSE, y:KNOE*c-FERSE*n, a, zeh:0};       // rollt über die Ferse
    const h=KNOE-BH; return {z:zf-BALLEN*c+h*n+BALLEN, y:BH+h*c+BALLEN*n, a, zeh:-a}; }      // rollt über den Ballen, die Zehen bleiben liegen
  function schritt(p,g){ if(p<g.beta) return stand(p/g.beta,g); const q=(p-g.beta)/(1-g.beta), A=stand(1,g), B=stand(0,g), A2=stand(0.985,g), e=0.015*g.beta/(1-g.beta), q2=q*q, q3=q2*q;
    const m0z=(A.z-A2.z)/e, m1z=-g.D/g.beta*(1-g.beta)*0.55, m0y=(A.y-A2.y)/e*0.9, m1y=-g.hub*0.9; const H=(a,b,m,k)=>(2*q3-3*q2+1)*a+(q3-2*q2+q)*m+(3*q2-2*q3)*b+(q3-q2)*k;
    const z=H(A.z,B.z,m0z,m1z), k=[[0,A.a],[0.16,g.kick],[0.42,g.kick*misch(0.40,0.52,g.r)],[0.70,-0.02],[0.88,g.auf*1.15],[1,g.auf]]; let i=0; while(i<4&&q>k[i+1][0]) i++; const u=(q-k[i][0])/(k[i+1][0]-k[i][0]), sl=j=>j<=0?(A.a-A2.a)/e*0.9:j>=5?0:(k[j+1][1]-k[j-1][1])/(k[j+1][0]-k[j-1][0]), w=k[i+1][0]-k[i][0];
    const a=(2*u*u*u-3*u*u+1)*k[i][1]+(u*u*u-2*u*u+u)*w*sl(i)+(3*u*u-2*u*u*u)*k[i+1][1]+(u*u*u-u*u)*w*sl(i+1), zeh=-A.a*(1-weichT(q/misch(0.55,0.36,g.r)));
    const n=Math.sin(a), c=Math.cos(a), tiefe=Math.max(KNOE*c-FERSE*n, KNOE*c+BALLEN*n, (KNOE-BH)*c+BALLEN*n+BH*0.8*Math.cos(a+zeh)+(SPITZE-BALLEN)*Math.sin(a+zeh));      // tiefster Punkt der Sohle: Ferse, Ballen oder Zehe
    let y=H(A.y,B.y,m0y,m1y)+g.hub*28.9*q2*Math.pow(1-q,3); const min=tiefe+(9+9*g.k)*Math.sin(Math.PI*q); y=y+0.5*(min-y+Math.sqrt((min-y)*(min-y)+16))*weichT(q*4)*klemm((1-q)*8); return {z,y,a,zeh}; }
  // Gehen (0) und lockeres Traben (1) gehen weich ineinander über; v in Metern pro Sekunde
  const GA={};
  function gangart(v){ const nr=Math.round(v*40); if(GA[nr]) return GA[nr]; v=nr/40; const r=weichT((v-1.35)/0.4), gw=klemm((v-0.25)/0.95), rn=klemm((v-1.7)/0.6), D=misch(misch(195,408,gw),misch(318,345,rn),r), beta=misch(0.61,0.31,r), k=misch(misch(0.55,1,gw),1,r);
    const g={r, k, D, beta, f:v/s*beta/D, vor:misch(D*0.375+18*k,D*0.34,r), platt:misch(0.24,0.18,r), heb:misch(0.52,0.42,r), auf:-misch(16*k,12,r)*grad, ab:misch(41*k,50,r)*grad, kick:misch(45*k,64,r)*grad, hub:misch(24*k,40,r), dreh:misch(0.11*k,0.13,r), kippe:0.040};
    // Hüfthöhe: so hoch, dass das Standbein fast gestreckt ist. Gesucht ist die höchste Welle, die beide Beine noch erreichen.
    const lim=[], n=32; for(let i=0;i<n;i++){ const p=i/n; let m=1e9; for(const [q,se] of [[p,1],[(p+0.5)%1,-1]]){ const c=schritt(q,g), z=c.z-75*Math.sin(g.dreh)*Math.cos(q*2*Math.PI); m=Math.min(m,c.y+Math.sqrt(Math.max(0,LG*LG-z*z))-75*g.kippe*se*Math.cos(2*Math.PI*p-Math.PI*beta)); } lim.push(m); }
    const mx=Math.max(...lim.map(q=>Math.min(q,KNOE+LG))), mn=Math.min(...lim); g.A=misch((mx-mn)*0.40,-11,r); g.ph=2*Math.PI*beta+misch(0.30,0,r); g.m=Math.min(...lim.map((q,i)=>q-g.A*Math.cos(4*Math.PI*i/n-g.ph)))-misch(0,2,r); return GA[nr]=g; }
  const BI=new THREE.Matrix4(), Z=new THREE.Vector3();
  let zeit=0, gang=0, walk=0.64, vs=0, kurve=0, yawAlt=null, blickT=2, blick=[0,0,0], blink=2, lid=0, tr=0, sitz=0, lieg=0, hz=0, hx=0, hzv=0, hxv=0, kAlt=[0,0], ax=0, ay=0, atx=0, aty=0, atT=1; const H=[0,0,0], weich=(v,z,r,dt)=>v+(z-v)*(1-Math.exp(-r*dt));
  /* ---------- Hand gezielt ablegen (liegen): Schulter und Ellbogen so drehen, dass das Handgelenk am Ziel liegt ---------- */
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z), Q4=()=>new THREE.Quaternion(), M4=()=>new THREE.Matrix4(), bas=(dir,palm,se)=>{ const y=dir.clone().normalize().negate(), x=palm.clone().addScaledVector(y,-palm.dot(y)).normalize().multiplyScalar(-se); return Q4().setFromRotationMatrix(M4().makeBasis(x,y,x.clone().cross(y))); };
  const ARM={}; for(const [S,se] of [['L',1],['R',-1]]){ const a=ruhe['unterarm'+S].clone(), b=ruhe['hand'+S].clone(), d=b.clone().normalize(); ARM[S]={se, a:a.length(), b:b.length(), da:a.normalize(), db:b.normalize(), ruhe:bas(d,V3(-se,0,0),se).invert()}; }
  function greif(S, ziel, pol, dir, palm, w){      // alles in der Lage der Brust; w = wie stark (0..1)
    const A=ARM[S], arm=K['arm'+S], u=K['unterarm'+S], h=K['hand'+S], s0=arm.position, d=ziel.clone().sub(s0), l=klemm(d.length(),30,(A.a+A.b)*0.995); d.normalize(); const c=(A.a*A.a+l*l-A.b*A.b)/(2*l), e=Math.sqrt(Math.max(0,A.a*A.a-c*c)), q=pol.clone().addScaledVector(d,-pol.dot(d)).normalize();
    const el=d.clone().multiplyScalar(c).addScaledVector(q,e), q1=Q4().setFromUnitVectors(A.da,el.clone().normalize()), un=d.multiplyScalar(l).sub(el).normalize(), q2=Q4().setFromUnitVectors(A.db,un.applyQuaternion(q1.clone().invert())), q3=q1.clone().multiply(q2).invert().multiply(bas(dir,palm,A.se).multiply(A.ruhe));
    arm.quaternion.slerp(q1,w); u.quaternion.slerp(q2,w); h.quaternion.slerp(q3,w*0.8); }
  /* tempo in Metern pro Sekunde, richtung = Blickwinkel, o: {haelt: Spielzeug in der Hand, haltung:'sitzt'|'liegt', sitz: Höhe der Sitz- oder Liegefläche in Metern, knie: 1 = Beine hängen über die Kante (Sofa, Stuhl), 0 = ausgestreckt, schlaf}. Liegen: Rücken auf der Fläche, der Kopf ist angehoben und gehört aufs Kissen. */
  function ablegen(Li,atem){      // im Liegen: eine Hand auf dem Bauch, die andere locker neben dem Körper
    greif('L',V3(74,-52,146+5*atem),V3(0.9,-0.35,-0.45),V3(-0.86,-0.42,0.02),V3(0,0.05,-1),Li); greif('R',V3(-214,-88,-4),V3(-0.9,-0.1,-0.15),V3(0.10,-1,0.10),V3(0.55,0,-0.8),Li); }
  function animiere(dt, tempo, richtung=0, o={}){
    zeit+=dt; const t=zeit, run=tempo>0.1; vs=run?weich(vs,tempo,vs<0.1?60:9,dt):vs;
    const neu=gang<0.02; gang=weich(gang,run?1:0,9,dt); tr=weich(tr,o.haelt?1:0,8,dt); sitz=weich(sitz,o.haltung==='sitzt'?1:0,6,dt); lieg=weich(lieg,o.haltung==='liegt'?1:0,5,dt);
    const kn_=o.knie??1, Si=weichT(sitz), Li=weichT(lieg), G=weichT(gang)*(1-Si)*(1-Li), R=1-gang, frei=(1-Si)*(1-Li); const g=gangart(Math.max(0.25,vs)); if(neu) walk=g.beta+0.02;      // sie geht immer mit einem Schritt los, nicht mitten in der Bewegung
    walk=(walk+dt*(run?Math.max(0.25,tempo)/s*g.beta/g.D:g.f*gang))%1; const w=walk*2*Math.PI, cw=Math.cos(w), mitte=Math.cos(w-Math.PI*g.beta), dopp=Math.cos(2*w-2*Math.PI*g.beta);      // mitte: Gewicht auf dem linken (+1) oder rechten Fuß; dopp: +1 mitten im Stand
    const atem=Math.sin(t*(o.schlaf?1.25:2.1));

    // Rumpf
    const dy=yawAlt===null?0:Math.atan2(Math.sin(richtung-yawAlt),Math.cos(richtung-yawAlt)); yawAlt=richtung; kurve=weich(kurve,klemm(dy/Math.max(dt,0.001)*0.028,-0.12,0.12),7,dt);
    const steht=ruhe.becken.y+(g.m+g.A*Math.cos(2*w-g.ph)-(HUEFT-M.boden))*G, flaeche=(o.sitz??0)/s+M.boden, sitzY=flaeche+86-ruhe.beinL.y, liegY=flaeche+118;
    K.becken.position.set(ruhe.becken.x+mitte*misch(11,6,g.r)*G, steht*(1-Si)*(1-Li)+sitzY*Si*(1-Li)+liegY*Li, ruhe.becken.z);
    const dreh=-cw*g.dreh*G, kippe=mitte*g.kippe*G; K.becken.rotation.set(misch(0.01,0.05,g.r)*G-(0.10+0.24*kn_)*Si-1.53*Li, dreh, kippe-kurve*0.5*G+Math.sin(t*0.9)*0.014*R*frei+0.025*kn_*Si);
    K.bauch.rotation.set(misch(0.01,0.05,g.r)*G+(0.05+0.06*kn_)*Si+0.05*Li, -dreh*0.85, -kippe*0.75-kurve*0.3*G); K.brust.rotation.set((misch(0.0,0.03,g.r)-0.012*dopp)*G+(0.03+0.10*kn_)*Si+0.10*Li+0.006*atem*R, -dreh*0.95, -kippe*0.55-kurve*0.2*G+Math.sin(t*0.9+0.5)*0.010*R*frei+(-0.045+0.012*Math.sin(t*0.7))*kn_*Si);
    // Beine: der Fuß gibt den Weg vor, Hüfte und Knie richten sich danach
    K.becken.updateMatrix(); BI.copy(K.becken.matrix).invert(); const kipp=K.becken.rotation.x;
    for(const [S,se] of [['L',1],['R',-1]]){ const q=schritt((walk+(se>0?0:0.5))%1,g), e=1-Math.abs(1-2*klemm(((walk+(se>0?0:0.5))%1-g.beta)/(1-g.beta)));      // e: mitten im Schwung etwas nach außen, am Standbein vorbei; beim Durchstrecken bremst das Knie weich ab
      Z.set(se*(79-misch(3,5,g.r)*G+3*e*G), M.boden+misch(KNOE,q.y,G), ruhe.becken.z+ruhe.beinL.z+misch(KZ,q.z,G)); if(frei<1) Z.y+=K.becken.position.y-ruhe.becken.y; const a=q.a*G; Z.applyMatrix4(BI).sub(K['bein'+S].position);
      const l0=Math.max(60,Z.length()), l=l0<LW?l0:misch(Math.min(l0,(L1+L2)*0.9985),LW+LR*(1-Math.exp((LW-l0)/LR)),G), rz=Math.asin(klemm(Z.x/l0,-0.5,0.5)), linie=Math.atan2(-Z.z,-Z.y), c1=Math.acos(klemm((L1*L1+l*l-L2*L2)/(2*L1*l),-1,1)), c2=Math.acos(klemm((L2*L2+l*l-L1*L1)/(2*L2*l),-1,1)), hx1=linie-c1-D1, kn=linie+c2-D2-hx1, fx=a-kipp-hx1-kn;
      const baumel=kn_*Si*0.075*Math.sin(t*1.7+(se>0?0:2.3)), los=se<0?1:0, F=frei;
      K['bein'+S].rotation.set(hx1*F-(1.50-(0.32+0.05*los)*kn_)*Si-LX[los][0]*Li, se*(0.05*R*frei+(0.16-(0.02+0.05*los)*kn_)*Si+LX[los][2]*Li), rz*F+se*((0.05+0.03*kn_)*Si+LX[los][3]*Li));
      K['wade'+S].rotation.x=kn*F+(0.10+(0.98+0.24*los)*kn_)*Si+baumel+LX[los][1]*Li; K['fuss'+S].rotation.set(fx*F+(0.22-0.02*(1-kn_))*Si-baumel*0.5+0.06*Li, (se*0.05*G-dreh)*F, -(rz+kippe)*F*G); K['zehe'+S].rotation.x=q.zeh*G*F; }
    const tief2=o.schlaf?Li:0, at=1+(0.010+0.004*tief2)*atem*R, az=1+(0.016+0.022*tief2)*atem*R; K.brust.scale.set(at,1,az); for(const k of ['hals','armL','armR']) K[k].scale.set(1/at,1,1/az);      // nur die Brust atmet, Kopf und Arme bleiben gleich groß
    // Arme: hängen locker, schwingen gegen die Beine; mit Spielzeug hält sie die rechte Hand vor sich
    const sp=M.spreiz;
    for(const [S,se] of [['L',1],['R',-1]]){ const halt=S==='R'?tr*(1-Li):0, h1=1-halt, l=S==='L'?1:0, c=se*Math.cos(w-0.22), vorn=klemm(0.5-0.5*se*Math.cos(w-0.62)), A=misch(0.40*g.k,0.46,g.r);      // Arm schwingt gegen das Bein, der Ellbogen kommt etwas später; im Sitzen hängen sie genauso locker
      K['arm'+S].rotation.set((c*A+misch(0.03,0.06,g.r))*G*h1-0.62*halt+(0.10+0.06*l)*Si*h1, -se*0.10*g.r*G*h1, -se*(sp-0.035-0.018*atem*R-misch(0.0,0.07,g.r)*G+0.09*vorn*G)*(1-halt*0.7));
      K['unterarm'+S].rotation.set((-0.10-(misch(0.10,0.24,g.r)+misch(0.20*g.k,0.26,g.r)*vorn)*G-(0.24-0.10*l)*Si)*h1-0.88*halt, -se*0.25*halt+se*0.12*g.r*G*h1, -se*0.02); K['hand'+S].rotation.set((-0.06+0.16*se*Math.cos(w-1.1))*G*h1-0.08*Si,0,-se*0.04); }
    if(Li>0.001) ablegen(Li,atem);
    // Kopf: federt nach, im Stehen schaut sie sich um
    if(gang<0.3&&!o.schlaf){ blickT-=dt; if(blickT<0){ blickT=1.6+Math.random()*2.4; blick=Math.random()<0.35?[0,0,0]:[-0.05+Math.random()*0.13,-0.42+Math.random()*0.84,-0.10+Math.random()*0.20]; } } else blick=[0,0,0];
    for(let i=0;i<3;i++) H[i]=weich(H[i],blick[i],4.5,dt);
    const brustY=dreh*(1-0.85-0.95), kx=H[0]+(misch(-0.02,-0.13,g.r)+misch(0.018,0.030,g.r)*Math.cos(2*w-2*Math.PI*g.beta-0.9))*G+0.47*Li+0.14*Si+0.05*tr*frei, ky=H[1]-brustY*0.85+0.16*Li, kz=H[2]-0.05*Li+0.05*Si+(mitte*0.022)*G;
    K.hals.rotation.set(kx*0.35,ky*0.35,kz*0.35); K.kopf.rotation.set(kx*0.65,ky*0.65,kz*0.65);
    // Haare schwingen etwas nach
    if(dt>0){ const zv=(-kz-(kz-kAlt[1])/dt*0.10-kurve*0.9*G+mitte*0.035*G), xv=-kx*0.6+dopp*misch(0.02,0.045,g.r)*G-(kx-kAlt[0])/dt*0.08; kAlt=[kx,kz]; hzv+=((klemm(zv,-0.10,0.10)-hz)*90-hzv*9)*Math.min(dt,0.03); hz+=hzv*Math.min(dt,0.03); hxv+=((klemm(xv,-0.05,0.07)-hx)*90-hxv*9)*Math.min(dt,0.03); hx+=hxv*Math.min(dt,0.03); if(!isFinite(hz+hx)) hz=hx=hzv=hxv=0; }
    K.haar.rotation.set(hx*(1-Li),0,hz*(1-Li));
    // Augen
    blink-=dt; if(blink<-0.12) blink=2+Math.random()*3.4; const zu=o.schlaf?1:blink<0?1:0; lid=weich(lid,zu,o.schlaf?4:blink<0?48:26,dt); au.uLid.value=lid<0.02?0:lid;
    atT-=dt; if(atT<0){ atT=0.8+Math.random()*2.2; atx=(Math.random()-0.5)*0.05; aty=(Math.random()-0.5)*0.03; } const gx=klemm(atx+(blick[1]-H[1])*0.09,-0.045,0.045); ax=weich(ax,gx,14,dt); ay=weich(ay,klemm(aty,-0.02,0.02),14,dt); au.uBlick.value.set(ax,ay);
  }
  animiere(0,0); animiere(0.001,0);
  return {objekt:halter, animiere, zyklus:v=>1/gangart(v).f, hand, K, netz, licht};
}
