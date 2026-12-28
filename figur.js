// Das Mädchen: ein Netz mit Knochen, gebaut aus Nisis Zielbildern (tools/maedchen/). Kopf, Haare, Hoodie, Hose und Schuhe sind eigene Gruppen mit eigenem Bild, damit man sie später tauschen kann.
import * as THREE from 'three';
export const HOEHE = 1.46;      // Größe im Spiel in Metern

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
  const L1=Math.abs(ruhe.wadeL.y), L2=Math.abs(ruhe.fussL.y), H0=ruhe.becken.y+ruhe.beinL.y-M.boden, FUSS=H0-L1-L2;
  let zeit=0, gang=0, walk=0, kurve=0, yawAlt=null, blickT=2, blick=[0,0,0], blink=2, lid=0, tr=0, sitz=0, lieg=0, hz=0, hx=0, hzv=0, hxv=0, kAlt=[0,0], ax=0, ay=0, atx=0, aty=0, atT=1; const H=[0,0,0], weich=(v,z,r,dt)=>v+(z-v)*(1-Math.exp(-r*dt));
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
    zeit+=dt; const t=zeit, run=tempo>0.1, v=tempo/s/1000;
    gang=weich(gang,run?1:0,9,dt); tr=weich(tr,o.haelt?1:0,8,dt); sitz=weich(sitz,o.haltung==='sitzt'?1:0,6,dt); lieg=weich(lieg,o.haltung==='liegt'?1:0,5,dt);
    const kn_=o.knie??1, Si=weichT(sitz), Li=weichT(lieg), G=gang*(1-Si)*(1-Li), R=1-gang, frei=(1-Si)*(1-Li); walk+=run?dt*klemm(v*5.0,6.5,14):0; const w=walk, sw=Math.sin(w), cw=Math.cos(w);
    const atem=Math.sin(t*(o.schlaf?1.25:2.1));

    // Beine: das Knie knickt beim Vorschwingen, sie steht immer auf dem tieferen Fuß
    let tief=0;
    for(const [S,se] of [['L',1],['R',-1]]){ const ph=se*sw, th=-ph*(0.46+0.14*klemm(v/2.2))*G, kn=G*(0.10+0.95*Math.max(0,se*cw)); const baumel=kn_*Si*0.075*Math.sin(t*1.7+(se>0?0:2.3)), los=se<0?1:0; const bx=th-(1.50-(0.32+0.05*los)*kn_)*Si-(LX[los][0])*Li, kx=kn+(0.10+(0.98+0.24*los)*kn_)*Si+baumel+LX[los][1]*Li;
      K['bein'+S].rotation.set(bx, se*(0.05*R*frei+(0.16-(0.02+0.05*los)*kn_)*Si+LX[los][2]*Li), se*((0.05+0.03*kn_)*Si+LX[los][3]*Li)); K['wade'+S].rotation.x=kx; K['fuss'+S].rotation.set(-(th+kn)*0.72+(0.22-0.02*(1-kn_))*Si-baumel*0.5+0.06*Li, 0, 0); const t2=th+0.05*G, fu=(th+kn)*0.28+0.05*G; tief=Math.max(tief, L1*Math.cos(t2)+L2*Math.cos(t2+kn)+FUSS*Math.cos(fu)+Math.max(122*Math.sin(fu),-46*Math.sin(fu))); }      // tiefster Punkt: Ballen oder Ferse
    // Rumpf
    const dy=yawAlt===null?0:Math.atan2(Math.sin(richtung-yawAlt),Math.cos(richtung-yawAlt)); yawAlt=richtung; kurve=weich(kurve,klemm(dy/Math.max(dt,0.001)*0.028,-0.12,0.12),7,dt);
    const steht=ruhe.becken.y-(L1+L2+FUSS-tief)*frei, flaeche=(o.sitz??0)/s+M.boden, sitzY=flaeche+86-ruhe.beinL.y, liegY=flaeche+118;
    K.becken.position.set(ruhe.becken.x+cw*4*G, steht*(1-Si)*(1-Li)+sitzY*Si*(1-Li)+liegY*Li, ruhe.becken.z);
    K.becken.rotation.set(0.05*G-(0.10+0.24*kn_)*Si-1.53*Li, sw*0.10*G, -cw*0.035*G-kurve*0.5*G+Math.sin(t*0.9)*0.014*R*frei+0.025*kn_*Si);
    K.bauch.rotation.set(0.03*G+(0.05+0.06*kn_)*Si+0.05*Li, -sw*0.08*G, cw*0.02*G-kurve*0.3*G); K.brust.rotation.set(0.02*G+(0.03+0.10*kn_)*Si+0.10*Li+0.006*atem*R, -sw*0.10*G, cw*0.02*G-kurve*0.2*G+Math.sin(t*0.9+0.5)*0.010*R*frei+(-0.045+0.012*Math.sin(t*0.7))*kn_*Si);
    const tief2=o.schlaf?Li:0, at=1+(0.010+0.004*tief2)*atem*R, az=1+(0.016+0.022*tief2)*atem*R; K.brust.scale.set(at,1,az); for(const k of ['hals','armL','armR']) K[k].scale.set(1/at,1,1/az);      // nur die Brust atmet, Kopf und Arme bleiben gleich groß
    // Arme: hängen locker, schwingen gegen die Beine; mit Spielzeug hält sie die rechte Hand vor sich
    const av=Math.sin(w-0.35)*0.52*G, sp=M.spreiz;
    for(const [S,se] of [['L',1],['R',-1]]){ const halt=S==='R'?tr*(1-Li):0, h1=1-halt, f=se*av, l=S==='L'?1:0;      // im Sitzen hängen sie genauso locker, die Ellbogen ein wenig verschieden
      K['arm'+S].rotation.set(f*h1-0.62*halt+(0.10+0.06*l)*Si*h1, 0, -se*(sp-0.035-0.018*atem*R-0.05*G)*(1-halt*0.7));
      K['unterarm'+S].rotation.set((-0.10-0.16*G-0.42*Math.max(0,-f)-(0.24-0.10*l)*Si)*h1-0.88*halt, -se*0.25*halt, -se*0.02); K['hand'+S].rotation.set(-0.06*G-0.08*Si,0,-se*0.04); }
    if(Li>0.001) ablegen(Li,atem);
    // Kopf: federt nach, im Stehen schaut sie sich um
    if(gang<0.3&&!o.schlaf){ blickT-=dt; if(blickT<0){ blickT=1.6+Math.random()*2.4; blick=Math.random()<0.35?[0,0,0]:[-0.05+Math.random()*0.13,-0.42+Math.random()*0.84,-0.10+Math.random()*0.20]; } } else blick=[0,0,0];
    for(let i=0;i<3;i++) H[i]=weich(H[i],blick[i],4.5,dt);
    const kx=H[0]+(Math.cos(2*w-0.9)*0.035-0.04)*G+0.47*Li+0.14*Si+0.05*tr*frei, ky=H[1]+sw*0.05*G+0.16*Li, kz=H[2]-0.05*Li+0.05*Si+(Math.cos(w-0.8)*0.03)*G;
    K.hals.rotation.set(kx*0.35,ky*0.35,kz*0.35); K.kopf.rotation.set(kx*0.65,ky*0.65,kz*0.65);
    // Haare schwingen etwas nach
    if(dt>0){ const zv=(-kz-(kz-kAlt[1])/dt*0.10-kurve*0.9*G+cw*0.03*G)*1, xv=-kx*0.6+Math.cos(2*w)*0.035*G+0.05*G*0-(kx-kAlt[0])/dt*0.08; kAlt=[kx,kz]; hzv+=((klemm(zv,-0.10,0.10)-hz)*90-hzv*9)*Math.min(dt,0.03); hz+=hzv*Math.min(dt,0.03); hxv+=((klemm(xv,-0.05,0.07)-hx)*90-hxv*9)*Math.min(dt,0.03); hx+=hxv*Math.min(dt,0.03); if(!isFinite(hz+hx)) hz=hx=hzv=hxv=0; }
    K.haar.rotation.set(hx*(1-Li),0,hz*(1-Li));
    // Augen
    blink-=dt; if(blink<-0.12) blink=2+Math.random()*3.4; const zu=o.schlaf?1:blink<0?1:0; lid=weich(lid,zu,o.schlaf?4:blink<0?48:26,dt); au.uLid.value=lid<0.02?0:lid;
    atT-=dt; if(atT<0){ atT=0.8+Math.random()*2.2; atx=(Math.random()-0.5)*0.05; aty=(Math.random()-0.5)*0.03; } const gx=klemm(atx+(blick[1]-H[1])*0.09,-0.045,0.045); ax=weich(ax,gx,14,dt); ay=weich(ay,klemm(aty,-0.02,0.02),14,dt); au.uBlick.value.set(ax,ay);
  }
  animiere(0,0); animiere(0.001,0);
  return {objekt:halter, animiere, hand, K, netz, licht};
}
