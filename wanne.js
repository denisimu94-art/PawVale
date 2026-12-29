// Das Wasser in der Badewanne: läuft aus dem Hahn ein, steht mit Lichtnetz und Spiegelung da und muss wieder abgelassen werden.
// Schaum gibt es nur beim Baden (baden.js): fuelle() lässt ein, schaum(0..1) macht Blasen, ab() zieht den Stöpsel. Der Zustand z liegt im Spielstand (haus.wanne).
import * as THREE from 'three';
import {zeit, rbox, zyl, kugel, ring, fertig} from './bau.js';
import {baueIn, ente, GOLD} from './werk.js';

const SX=1.72, SZ=0.86, UNTEN=0.254, OBEN=0.575, EIN=9, AUS=8, BADEN=0.62;      // Maße der Wanne wie in bad.js · Wasserstand leer und voll · Sekunden zum Füllen und Leeren · so voll läuft sie zum Baden, dann steht er bis zum Bauch im Wasser
const INNEN=[[0,0.25],[0.28,0.255],[0.39,0.30],[0.455,0.45],[0.50,0.64]];      // Innenform: Radius (vor dem Strecken), Höhe
const radius=y=>{ for(let i=1;i<INNEN.length;i++){ const [r0,y0]=INNEN[i-1], [r1,y1]=INNEN[i]; if(y<=y1) return r0+(r1-r0)*Math.max(0,(y-y0)/(y1-y0)); } return 0.5; };
const HAHN=new THREE.Vector3(-0.862,0.905,-0.031), V0=new THREE.Vector3(0.94,-1.25,0.31).multiplyScalar(0.98), ABFLUSS=new THREE.Vector2(-0.20,0.02);
const flug=(t,v=new THREE.Vector3())=>v.set(HAHN.x+V0.x*t, HAHN.y+V0.y*t-4.9*t*t, HAHN.z+V0.z*t), dauer=y=>(V0.y+Math.sqrt(V0.y*V0.y+19.6*(HAHN.y-y)))/9.8;

const RAUSCH=`float hz(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ra(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); }`;
const VS=`varying vec3 vP,vC,vW; varying vec2 vU; uniform float uY; uniform vec2 uR;
  void main(){ vU=position.xz; vP=vec3(position.x*uR.x,uY,position.z*uR.y); vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; vec4 w=modelMatrix*vec4(vP,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS=`varying vec3 vP,vC,vW; varying vec2 vU; uniform mat4 modelMatrix; uniform float uZeit,uY,uEin,uSog; uniform vec2 uEinP,uEnteP,uAb; uniform vec3 uWelle; uniform vec4 uFa[6],uFb[6]; ${RAUSCH}
  const vec2 S=vec2(${SX.toFixed(2)},${SZ.toFixed(2)});
  float boden(vec2 p){ float q=length(p/S); return q<.28?mix(.25,.255,q/.28):q<.39?mix(.255,.30,(q-.28)/.11):q<.455?mix(.30,.45,(q-.39)/.065):mix(.45,.64,(q-.455)/.045); }
  float hoehe(vec2 p){ float t=uZeit, h=sin(p.x*7.+p.y*3.+t*.9)*.34+sin(p.x*-4.+p.y*11.+t*1.2)*.28+sin(p.x*13.-p.y*9.-t*1.6)*.15+sin(p.x*23.+p.y*19.+t*2.2)*.05; h*=1.+uEin*.7+uSog*.5;
    float d=length(p-uEinP); h+=uEin*(sin(d*44.-t*12.)*exp(-d*3.6)*.42+sin(d*73.-t*18.+p.y*11.)*exp(-d*6.)*.26);
    d=length(p-uEnteP); h+=sin(d*56.-t*3.4)*exp(-d*10.)*.16*smoothstep(.06,.12,d);
    d=max(0.,length(p-uWelle.xy)-.10); h+=uWelle.z*(sin(d*40.-t*9.)*exp(-d*3.2)*.55+sin(d*67.-t*13.+p.x*9.)*exp(-d*5.)*.25);
    d=length(p-uAb); h+=uSog*(sin(atan(p.y-uAb.y,p.x-uAb.x)*2.+log(d+.01)*7.+t*8.)*exp(-d*6.)*.9-3.*exp(-d*d*520.)); return h*.0062; }
  // Lichtnetz: helle Linien zwischen wandernden Zellen, zwei Lagen übereinander
  float zellen(vec2 p){ vec2 i=floor(p), f=fract(p); float a=9., b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o=vec2(hz(i+g),hz(i+g+17.3)); o=.5+.42*sin(uZeit*.75+6.283*o); float d=length(g+o-f); if(d<a){ b=a; a=d; } else b=min(b,d); } return b-a; }
  float netz(vec2 p){ p+=vec2(ra(p*2.+uZeit*.2),ra(p*2.+7.-uZeit*.17))*.35; float a=1.-smoothstep(0.,.30,zellen(p)), b=1.-smoothstep(0.,.40,zellen(p.yx*1.31+3.7)); return a*a*a*.50+b*b*.22+a*b*.55; }
  // was sich spiegelt: helle Decke, warme Wände, darunter die Holzleiste, dazu die echten Fenster des Zimmers
  vec3 umgebung(vec3 o,vec3 d){ vec3 c=mix(vec3(.93,.86,.75),vec3(.99,.97,.93),smoothstep(.15,.8,d.y)); c=mix(vec3(.70,.79,.72),c,smoothstep(.02,.16,d.y));
    for(int i=0;i<6;i++){ if(uFb[i].z<=0.) continue; vec3 m=uFa[i].xyz, n=vec3(uFb[i].x,0.,uFb[i].y); float k=dot(d,n); if(k>=0.) continue; float t=dot(m-o,n)/k; if(t<0.) continue; vec3 q=o+d*t-m; float u=abs(dot(q,vec3(n.z,0.,-n.x)))/(uFb[i].z*.5), v=abs(q.y)/(uFb[i].w*.5); float r=smoothstep(1.06,.94,u)*smoothstep(1.06,.94,v), sp=smoothstep(.03,.07,u)*smoothstep(.04,.09,v); c=mix(c,mix(vec3(.62,.45,.30),vec3(1.12,1.18,1.2),sp),r); }
    return c; }
  void main(){ vec2 p=vP.xz; float e=.004, h=hoehe(p); vec3 N=normalize(vec3(h-hoehe(p+vec2(e,0.)),e,h-hoehe(p+vec2(0.,e)))), V=normalize(vC-vP);
    // Sehstrahl gebrochen bis auf den Wannenboden verfolgen: so tief ist das Wasser hier
    vec3 R=refract(-V,N,.752); float s=0.; for(int i=0;i<7;i++){ vec3 q=vP+R*s; s+=max(0.,(q.y-boden(q.xz))/-R.y*.8); } vec3 g=vP+R*s; float steil=smoothstep(.36,.47,length(g.xz/S));
    float a=1.-exp(-s*1.75); vec3 c=mix(vec3(.62,.84,.86),vec3(.36,.69,.76),smoothstep(.05,.62,s)); c*=1.+(h-hoehe(p+vec2(.02,.03)))*18.;
    float li=netz(g.xz*4.3+N.xz*3.)*mix(1.,.35,steil)*smoothstep(.0,.10,s)*exp(-s*.6); vec3 plus=vec3(.19,.20,.16)*li; c+=vec3(.05,.06,.05)*li;
    float F=.02+.98*pow(1.-clamp(dot(N,V),0.,1.),5.); mat3 D=mat3(modelMatrix); vec3 rw=normalize(D*reflect(-V,N)); rw.y=abs(rw.y); vec3 sp=umgebung(vW,rw); float hell=dot(sp,vec3(.333)); F=clamp(F*1.25+.05*smoothstep(1.,1.1,hell)*3.,0.,.92);
    plus+=vec3(1.,.95,.84)*(pow(max(0.,dot(rw,normalize(vec3(-6.2,8.2,3.6)))),260.)*.9+pow(max(0.,dot(rw,normalize(vec3(-6.2,8.2,3.6)))),40.)*.10);
    // Gischt am Strahl, Rand am Email, Strudel überm Abfluss
    float d=length(p-uEinP), gi=uEin*smoothstep(.17,.02,d+.10*ra(p*38.+vec2(0.,uZeit*3.))-.03)*(.45+.55*ra(p*70.-uZeit*4.)); d=length(p-uAb); float so=uSog*exp(-d*d*900.);
    float rand=smoothstep(.955,.995,length(vU)); c=mix(c,vec3(.95,.99,.99),rand*.55); a=max(a,rand*.35);
    c=mix(c,sp,F); a=a+(1.-a)*F; c=mix(c,vec3(.97,.995,1.),gi); a=max(a,gi*.92); c*=1.-so*.55; a=max(a,so*.7);
    gl_FragColor=vec4(c*a+plus*(1.-F),a); }`;
const STRAHL_F=`varying vec3 vN,vV; varying vec2 vU; varying float vY; uniform float uZeit,uY,uKopf,uFuss; ${RAUSCH}
  void main(){ if(vY<uY-.004||vU.x>uKopf||vU.x<uFuss) discard; float k=abs(dot(normalize(vN),normalize(vV))), f=ra(vec2(vU.y*9.,vU.x*13.-uZeit*15.)), w=ra(vec2(vU.y*5.+3.,vU.x*5.-uZeit*9.)); float a=.26+.55*pow(1.-k,1.6)+.38*smoothstep(.55,.85,f)+.18*w; vec3 c=mix(vec3(.62,.84,.88),vec3(1.),clamp(pow(1.-k,2.)*.6+smoothstep(.5,.9,f)*.8+.15,0.,1.)); gl_FragColor=vec4(c*a,a); }`;
const TROPFEN_V=`attribute vec4 s; uniform float uZeit,uEin,uY; uniform vec2 uEinP; varying float a; void main(){ float t=fract(uZeit*(1.5+s.w)+s.x), z=t*.30, w=s.y*6.283; vec3 p=vec3(uEinP.x+cos(w)*(.02+s.z*.42*z),uY+(.55+s.w*.9)*z-4.9*z*z,uEinP.y+sin(w)*(.02+s.z*.42*z)); a=uEin*step(uY,p.y)*smoothstep(1.,.7,t); vec4 m=modelViewMatrix*vec4(p,1.); gl_PointSize=clamp((9.+9.*s.z)/-m.z,1.5,9.); gl_Position=projectionMatrix*m; }`;
const misch={transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor};

export function wanneEinbauen(G){
  const u={uZeit:zeit, uY:{value:UNTEN}, uR:{value:new THREE.Vector2()}, uEin:{value:0}, uSog:{value:0}, uEinP:{value:new THREE.Vector2()}, uEnteP:{value:new THREE.Vector2(9,9)}, uWelle:{value:new THREE.Vector3(0,0,0)}, uAb:{value:ABFLUSS}, uKopf:{value:0}, uFuss:{value:0},
    uFa:{value:Array.from({length:6},()=>new THREE.Vector4())}, uFb:{value:Array.from({length:6},()=>new THREE.Vector4())}};
  const alles=new THREE.Group(), entchen=new THREE.Group(), stoepsel=new THREE.Group(); G.add(alles,entchen,stoepsel);
  baueIn(entchen,()=>ente(0,0,0,0,0.62)); baueIn(stoepsel,t=>{ t(zyl(0.038,0.034,0.008,24),GOLD,{p:[0,0.006,0],m:'glanz'}); t(kugel(0.010,10,8),GOLD,{p:[0,0.013,0],s:[1,0.6,1],m:'glanz'}); t(zyl(0.007,0.007,0.03,8),GOLD,{p:[0,-0.012,0],m:'glanz'}); }); fertig();
  for(const g of [entchen,stoepsel]) g.traverse(m=>{ m.userData.backen=false; });                       // beides bewegt sich
  const flaeche=new THREE.RingGeometry(0.0001,1,72,6); flaeche.rotateX(-Math.PI/2);
  const wasser=new THREE.Mesh(flaeche,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,...misch})); wasser.renderOrder=1.5;
  const bahn=new THREE.CatmullRomCurve3(Array.from({length:14},(_,i)=>flug(dauer(0.24)*i/13).clone())), rohr=new THREE.TubeGeometry(bahn,40,0.0135,12);
  const strahl=new THREE.Mesh(rohr,new THREE.ShaderMaterial({uniforms:u,...misch,fragmentShader:STRAHL_F,vertexShader:'varying vec3 vN,vV; varying vec2 vU; varying float vY; uniform float uZeit; void main(){ vU=uv; vec3 p=position+normal*(-.0035*uv.x+.0022*sin(uv.x*38.-uZeit*24.)*uv.x); vY=p.y; vec4 m=modelViewMatrix*vec4(p,1.); vN=normalMatrix*normal; vV=-m.xyz; gl_Position=projectionMatrix*m; }'})); strahl.renderOrder=1.6;
  const n=34, S=new Float32Array(n*4); for(let i=0;i<S.length;i++) S[i]=(Math.sin(i*91.7+3)*43758.5)%1; for(let i=0;i<S.length;i++) S[i]=Math.abs(S[i]); const tg=new THREE.BufferGeometry(); tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)); tg.setAttribute('s',new THREE.BufferAttribute(S,4));
  const tropfen=new THREE.Points(tg,new THREE.ShaderMaterial({uniforms:u,...misch,vertexShader:TROPFEN_V,fragmentShader:'varying float a; void main(){ float d=length(gl_PointCoord-.5); float k=a*smoothstep(.5,.32,d); gl_FragColor=vec4(vec3(.93,.98,1.)*k*.9,k*.8); }'})); tropfen.renderOrder=1.7;
  // Schaum: weiße Blasen, die nacheinander wachsen und mit dem Wasser steigen und sinken
  const zahl=260, blasen=Array.from({length:zahl},(_,i)=>{ const w=k=>Math.abs((Math.sin(i*k+1.3)*43758.5)%1), H=15, c=i%H, ca=c*2.39996+0.6, cr=Math.sqrt((c+0.4)/H)*0.86, d=Math.sqrt(w(12.9))*0.25, a=w(37.7)*6.283, nah=1-d/0.25;      // in Haufen, innen groß und hoch, außen klein
    let x=Math.cos(ca)*cr+Math.cos(a)*d*0.62, z=Math.sin(ca)*cr+Math.sin(a)*d*1.15; const l=Math.hypot(x,z); if(l>0.93){ x*=0.93/l; z*=0.93/l; } return {x, z, g:0.013+0.034*nah*(0.45+0.55*w(51.3))+0.012*w(23.1), h:nah*w(78.2), ab:(0.12+0.88*w(63.7))*(0.4+0.6*cr), p:a}; });
  const schaum=new THREE.InstancedMesh(kugel(1,14,10),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.42,emissive:0xdfeef2,emissiveIntensity:0.10}),zahl), M=new THREE.Matrix4(); schaum.receiveShadow=true;
  for(const m of [wasser,strahl,tropfen,schaum]){ m.frustumCulled=false; m.visible=false; m.userData.fleck=true; alles.add(m); }       // fleck: zählt beim Antippen und im Lagerbild nicht mit

  let z={wasser:0, schaum:0, laeuft:0, benutzt:0}, fliesst=0, sog=0, blase=0, t=0;
  const w={get z(){ return z; }, set z(v){ z=v; blase=z.schaum; }, fuelle(){ if(z.wasser<BADEN) z.laeuft=1; }, get voll(){ return z.wasser>=BADEN&&z.laeuft===0; }, get hoehe(){ return u.uY.value; },
    /* x,z in der Welt: hier bewegt sich etwas im Wasser (der Hund), die Wellen werden von selbst ruhiger */
    welle(x,z_,stark){ const p=G.worldToLocal(new THREE.Vector3(x,0,z_)); u.uWelle.value.set(p.x,p.z,Math.max(u.uWelle.value.z,stark*1.7)); }, ab(){ if(z.wasser>0) z.laeuft=-1; }, schaum(v){ z.schaum=v; }, get leer(){ return z.wasser<=0; },
    /* fenster: fensterLicht des Zimmers, für die Spiegelung */
    schritt(dt, fenster=[]){ t+=dt; u.uWelle.value.z*=Math.exp(-dt*0.9);
      if(z.laeuft>0){ z.wasser=Math.min(BADEN,z.wasser+dt/EIN*(fliesst>0.9?1:0)); if(z.wasser>=BADEN) z.laeuft=0; } else if(z.laeuft<0){ z.wasser=Math.max(0,z.wasser-dt/AUS); if(z.wasser<0.12) z.schaum=Math.max(0,z.schaum-dt*0.6); if(z.wasser<=0){ z.laeuft=0; z.schaum=0; z.benutzt=0; } }
      fliesst = z.laeuft>0 ? Math.min(1,fliesst+dt/0.35) : fliesst>=1||u.uFuss.value>0 ? fliesst : 0;      // der Strahl fällt erst herunter und reißt am Ende oben ab
      if(z.laeuft>0){ u.uFuss.value=0; u.uKopf.value=fliesst; } else if(fliesst>0){ u.uFuss.value+=dt/0.35; if(u.uFuss.value>1){ fliesst=0; u.uFuss.value=0; u.uKopf.value=0; } }
      sog+=((z.laeuft<0?Math.min(1,(1-z.wasser)*2.2+0.15)*Math.min(1,z.wasser*8):0)-sog)*Math.min(1,dt*4); blase+=(z.schaum-blase)*Math.min(1,dt*1.6);
      const y=UNTEN+(OBEN-UNTEN)*z.wasser, r=radius(y)+0.004, nass=z.wasser>0; u.uY.value=nass?y:0.25; u.uR.value.set(r*SX,r*SZ); wasser.visible=nass; const an=fliesst>0; strahl.visible=an; const auf=flug(dauer(Math.max(y,0.27)));
      const trifft=an&&u.uKopf.value>0.9&&u.uFuss.value<0.6?1:0; u.uEin.value+=(trifft-u.uEin.value)*Math.min(1,dt*7); u.uEinP.value.set(auf.x,auf.z); u.uSog.value=sog; tropfen.visible=u.uEin.value>0.02;
      const tief=y-0.030, schwimmt=Math.min(1,Math.max(0,(tief-0.262)/0.02)), k=schwimmt*(1+u.uEin.value); entchen.position.set(0.40-0.07*schwimmt+Math.sin(t*0.31)*0.035*schwimmt, Math.max(0.262,tief)+Math.sin(t*1.7)*0.003*k, 0.04+Math.cos(t*0.23)*0.03*schwimmt); entchen.rotation.set(Math.sin(t*1.3)*0.035*k,-0.7+Math.sin(t*0.17)*0.5*schwimmt,Math.sin(t*1.05+1)*0.045*k);
      if(schwimmt>0) u.uEnteP.value.set(entchen.position.x,entchen.position.z); else u.uEnteP.value.set(9,9);
      const offen=z.laeuft<0||!nass&&z.laeuft===0?0.016:0; stoepsel.position.set(ABFLUSS.x,0.2525+offen,ABFLUSS.y);
      schaum.visible=blase>0.01&&nass; if(schaum.visible){ blasen.forEach((b,i)=>{ const g=b.g*Math.max(0.0001,Math.min(1,(blase*1.15-b.ab)*4))*(1+0.05*Math.sin(t*1.1+b.p)); M.makeScale(g,g*0.82,g); M.setPosition(b.x*r*SX,y+g*0.35+b.h*0.055*blase+Math.sin(t*1.2+b.p)*0.002,b.z*r*SZ); schaum.setMatrixAt(i,M); }); schaum.instanceMatrix.needsUpdate=true; }
      if(nass) for(let i=0;i<6;i++){ const f=fenster[i]; if(f){ u.uFa.value[i].set(f[0],f[1],f[2],0); u.uFb.value[i].set(f[3],f[5],f[6],f[7]); } else u.uFb.value[i].z=0; } }};
  w.schritt(0); G.userData.wanne=w; return w; }
/* feste Teile: goldener Abfluss am Boden, Überlauf unter dem Hahn */
export function abfluss(t){ t(ring(0.043,0.007,28,8),GOLD,{p:[ABFLUSS.x,0.2525,ABFLUSS.y],r:[Math.PI/2,0,0],m:'glanz'}); t(zyl(0.040,0.040,0.004,24),0x4a3a30,{p:[ABFLUSS.x,0.2515,ABFLUSS.y]});
  t(zyl(0.036,0.036,0.012,24),GOLD,{p:[-0.838,0.608,0],r:[0,0,Math.PI/2+0.42],m:'glanz'}); for(const a of [-0.013,0,0.013]) t(rbox(0.004,0.036,0.005,0.001),0x6b5526,{p:[-0.830,0.606,a],r:[0,0,0.42]}); }
