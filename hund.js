// Der Welpe: ein Netz mit Knochen. Form und Fell kommen aus hund/welpe.bin und hund/fell.webp (gebaut aus Nisis Zielbildern).
import * as THREE from 'three';
import {FELLE} from './felle.js';

const PAAR = new Set(['ohrA','ohrB','oberarm','unterarm','vpfote','schenkel','schienbein','mittelfuss','hpfote']);
const klemm = (x,a=0,b=1) => Math.max(a,Math.min(b,x)), misch = (a,b,t) => a+(b-a)*t, weichT = (a,b,x) => { x=klemm((x-a)/(b-a)); return x*x*(3-2*x); };

let daten=null;      // Netz und Fellbild lädt nur der erste, die Hunde auf dem Podest benutzen beides mit (spart 12 MB Bild je Hund)
export async function ladeHund(farbe='gelb'){
  const basis = new URL('./hund/', import.meta.url);
  const [buf, fell] = await (daten ??= Promise.all([
    fetch(new URL('welpe.bin', basis)).then(r => { if(!r.ok) throw new Error('welpe.bin fehlt'); return r.arrayBuffer(); }),
    new THREE.TextureLoader().loadAsync(new URL('fell.webp', basis).href)]).catch(e => { daten=null; throw e; }));
  fell.colorSpace = THREE.SRGBColorSpace; fell.anisotropy = 8; fell.flipY = false;
  const kl = new DataView(buf).getUint32(0,true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,kl))), n = M.n;
  let p = 4+kl; const nimm = (A,l) => { const a = new A(buf.slice(p, p+l*A.BYTES_PER_ELEMENT)); p += l*A.BYTES_PER_ELEMENT; return a; };
  const q=nimm(Uint16Array,n*3), uv=nimm(Uint16Array,n*2), ix=nimm(Uint16Array,M.t*3), no=nimm(Int8Array,n*3), fa=nimm(Uint8Array,n*4), si=nimm(Uint8Array,n*4), sw=nimm(Uint8Array,n*4);

  /* ---------- Knochen: Mittelknochen einmal, Beine und Ohren links (+x) und rechts ---------- */
  const knochen=[], K={}, nr={L:[],R:[]};
  M.knochen.forEach(([name,eltern,ort],i) => { for(const s of PAAR.has(name)?['L','R']:['']){
      const b=new THREE.Bone(), v=new THREE.Vector3(s==='R'?-ort[0]:ort[0],ort[1],ort[2]); b.name=name+s; b.userData.welt=v; 
      if(eltern>=0){ const e=M.knochen[eltern][0], E=K[e+(PAAR.has(e)?s:'')]; b.position.copy(v).sub(E.userData.welt); E.add(b); } else b.position.copy(v);
      b.userData.ruhe=b.position.clone(); K[b.name]=b; const k=knochen.push(b)-1; if(s!=='R') nr.L[i]=k; if(s!=='L') nr.R[i]=k; } });

  /* ---------- halbe Seite spiegeln ---------- */
  const N2=n*2, P=new Float32Array(N2*3), Nn=new Int8Array(N2*3), UV=new Uint16Array(N2*2), F=new Uint8Array(N2*4), I=new Uint8Array(N2*4), G=new Uint8Array(N2*4), X=new Uint16Array(M.t*6);
  for(let i=0;i<n;i++) for(const [s,o,z] of [[1,i,nr.L],[-1,i+n,nr.R]]){
    for(let k=0;k<3;k++){ P[o*3+k]=(M.mn[k]+q[i*3+k]/65535*(M.mx[k]-M.mn[k]))*(k?1:s); Nn[o*3+k]=no[i*3+k]*(k?1:s); }
    UV[o*2]=uv[i*2]; UV[o*2+1]=uv[i*2+1];
    for(let k=0;k<4;k++){ F[o*4+k]=fa[i*4+k]; I[o*4+k]=z[si[i*4+k]]; G[o*4+k]=sw[i*4+k]; } }
  for(let t=0;t<M.t;t++){ const a=ix[t*3],b=ix[t*3+1],c=ix[t*3+2], u=M.t*3+t*3; X[t*3]=a; X[t*3+1]=b; X[t*3+2]=c; X[u]=a+n; X[u+1]=c+n; X[u+2]=b+n; }
  const geo=new THREE.BufferGeometry(), at=(n_,A,k,no_)=>geo.setAttribute(n_,new THREE.BufferAttribute(A,k,no_));
  at('position',P,3); at('normal',Nn,3,true); at('uv',UV,2,true); at('farbe',F,4,true); at('pflege',new Uint8Array(N2*4),4,true); at('skinIndex',I,4); at('skinWeight',G,4,true); geo.setIndex(new THREE.BufferAttribute(X,1));

  /* ---------- Fell-Material: die gemalten Farben bleiben, Licht nur ganz weich obendrauf ---------- */
  const licht={value:new THREE.Vector3(-0.35,0.75,0.55).normalize()}, ton={value:new THREE.Color(1,1,1)};
  // Hinter einer Tür ist er nur durch die Öffnung zu sehen: uTorA = Türmitte + halbe Breite, uTorN = Richtung nach draußen + Höhe (0 = keine Tür)
  const offenU={value:0}, rolleU={value:0}, tor={uTorA:{value:new THREE.Vector4()}, uTorN:{value:new THREE.Vector4()}, uDa:{value:1}};
  // Fell (fell.js): uDreck 0 sauber … 1 sehr schmutzig, uNass 0..1 am ganzen Hund, uGlanz 0..1 gebürstet. Das Attribut `pflege` gilt je Ecke: x Schaum, y nass, z schon sauber, w gebürstet
  const fellU={uDreck:{value:0}, uNass:{value:0}, uGlanz:{value:0}, uLidNass:{value:0}};      // uLidNass: die Augenlider sind ein eigenes Netz
  const TV='varying vec3 vWe;', TF=`varying vec3 vWe; uniform vec4 uTorA,uTorN; uniform float uDa;
    void torblick(){ if(uDa<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>uDa) discard; if(uTorN.w<=0.) return; vec3 n=uTorN.xyz; float d=dot(vWe-uTorA.xyz,n); if(d<=0.) return; float c=dot(cameraPosition-uTorA.xyz,n); if(c>=0.) discard; vec3 p=cameraPosition+(vWe-cameraPosition)*(-c/(d-c))-uTorA.xyz; if(abs(p.x*n.z-p.z*n.x)>uTorA.w||p.y>uTorN.w) discard; }`;
  const RAU=`float hz(vec3 p){ return fract(sin(dot(p,vec3(41.3,289.1,113.7)))*43758.5); } float ra(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.); return mix(mix(mix(hz(i),hz(i+e.yxx),f.x),mix(hz(i+e.xyx),hz(i+e.yyx),f.x),f.y),mix(mix(hz(i+e.xxy),hz(i+e.yxy),f.x),mix(hz(i+e.xyy),hz(i+1.),f.x),f.y),f.z); }
    `;
  const mat=new THREE.MeshBasicMaterial({map:fell, side:THREE.DoubleSide}), lidW={value:0}, hautW={value:new THREE.Vector3()}, fellW={value:new THREE.Vector4(0,0,0,0)};
  mat.onBeforeCompile = s => { s.uniforms.uLicht=licht; s.uniforms.uTon=ton; s.uniforms.uLid=lidW; s.uniforms.uHaut=hautW; s.uniforms.uFell=fellW; Object.assign(s.uniforms,tor,fellU); s.uniforms.uOffen=offenU; s.uniforms.uRolle=rolleU;
    s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 farbe,pflege; varying vec4 vFa,vPf; varying vec3 vRu; varying vec3 vNo; varying vec3 vSi; varying float vMaul; varying float vHals; '+TV)
      .replace('#include <project_vertex>','#include <project_vertex>\nvFa=farbe; vPf=pflege; vRu=position; vMaul=position.z; vHals=smoothstep(.13,.18,position.y)*smoothstep(.37,.32,position.y)*smoothstep(-.07,-.03,position.z)*smoothstep(.15,.11,position.z); vNo=transformedNormal; vSi=-mvPosition.xyz; vWe=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vFa,vPf; varying vec3 vRu; uniform float uDreck,uNass,uGlanz; varying vec3 vNo; varying vec3 vSi; varying float vMaul; varying float vHals; uniform vec3 uLicht; uniform vec3 uTon; uniform float uLid,uOffen,uRolle; uniform vec3 uHaut; uniform vec4 uFell; '+RAU+TF)
      .replace('#include <map_fragment>',`torblick();
        #include <map_fragment>
        vec3 nn=normalize(vNo)*(gl_FrontFacing?1.:-1.), si=normalize(vSi); vec3 li=normalize((viewMatrix*vec4(uLicht,0.)).xyz);
        float l=dot(nn,li)*.5+.5, oben=(viewMatrix*vec4(0.,1.,0.,0.)).xyz==vec3(0.)?0.:dot(nn,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
        float eigen=step(.9,vFa.a), bueschel=step(.3,vFa.a)*(1.-eigen);
        if(vFa.a>.975&&uOffen<.015) discard;                 // Rachen und Zunge gibt es nur bei offenem Maul, sonst schauen sie in engen Haltungen am Hals raus
        diffuseColor.rgb=mix(diffuseColor.rgb*(1.+bueschel*(vFa.rgb-.5)*1.6), pow(mix(vFa.rgb,uHaut,step(vFa.a,.97)*step(.93,vFa.a)*smoothstep(.3,.95,uLid)),vec3(2.2)), eigen);
        if(uRolle>.01&&eigen<.5){ float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1)), schn=smoothstep(.14,.19,vMaul), fell_=smoothstep(.035+.03*schn,.075+.06*schn,lu)*smoothstep(.36,.17,lu)*smoothstep(.23,.20,vMaul); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*(.33/max(lu,.05)),vec3(.52,.315,.135)*(.88+lu*.8),.78),fell_*uRolle*.88); }
        float hell=dot(diffuseColor.rgb,vec3(.3,.6,.1)), haar_=(1.-eigen)*smoothstep(.02,.13,hell), nass=max(uNass,vPf.y)*max(haar_,step(vFa.a,.97)*step(.93,vFa.a)), dreck=uDreck*(1.-vPf.z)*haar_;      // Nase und Maul bleiben, wie sie sind
        float hf=hell, dunkel=0., tief=0.;      // hf: wie hell sein Fell wirklich ist · dunkel: 1 bei Schwarz, etwas bei Schoko, sonst 0 · tief: nur bei Schwarz. Bei Gelb ändert sich nichts
        if(uFell.a>.5){ float lt=dot(uFell.rgb,vec3(.3,.6,.1)); dunkel=smoothstep(.16,.03,lt); tief=smoothstep(.07,.035,lt); diffuseColor.rgb=mix(diffuseColor.rgb,uFell.rgb*(hell/lt)*mix(1.,.40,dunkel),(1.-eigen)*max(dunkel,.7*smoothstep(.02,.05,hell)));      // Linien an Maul und Nase im Ton des Fells, sonst sind sie bei Schwarz braun
          diffuseColor.rgb=mix(diffuseColor.rgb,uFell.rgb*(.25+.75*hell/.40),haar_); hf=dot(diffuseColor.rgb,vec3(.3,.6,.1))+.10*dunkel; }      // andere Fellfarbe, Strähnen und Schatten bleiben
        if(dreck>.01){ float n=.65*ra(vRu*26.)+.35*ra(vRu*70.), hoch=mix(-.03,.150,dreck);      // erst stumpf vom Staub, dann Matsch: von den Pfoten die Beine hinauf, am Bauch nur ein paar Spritzer. Der Kopf bleibt frei
          diffuseColor.rgb=mix(diffuseColor.rgb,hf*vec3(1.10,.86,.60),.34*dreck)*(1.-.10*dreck); float m=smoothstep(.055,-.045,vRu.y-hoch+(n-.5)*.13), sp=smoothstep(.70,.80,ra(vRu*52.+7.+n*2.6))*smoothstep(.45,.9,dreck)*smoothstep(.27,.16,vRu.y+(n-.5)*.1);
          float ma=max(m*mix(.55,.86,dreck),sp*.55); diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),vec3(.50,.36,.25)*(.80+.45*n),ma), mix(diffuseColor.rgb,vec3(.108,.066,.041)*(.80+.45*n),ma*.85), tief); }      // auf schwarzem Fell ist Matsch heller als das Fell
        float straehne=nass>.01?ra(vec3(vRu.xy*105.,vRu.z*24.)):.5; diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.58,.50)*(.84+.32*straehne),nass);
        vec3 schatt=mix(vec3(.80,.71,.64),vec3(1.05,1.04,1.02),smoothstep(.12,.82,l)); schatt*=mix(.90,1.03,smoothstep(-.9,.5,oben));
        diffuseColor.rgb*=mix(schatt,vec3(1.),eigen*.6)*uTon;
        float nase=(1.-eigen)*smoothstep(.07,.03,hell); diffuseColor.rgb+=nase*pow(max(dot(nn,normalize(li+si)),0.),22.)*vec3(.16,.15,.16);
        diffuseColor.rgb+=(1.-eigen)*(1.-nase)*pow(1.-abs(dot(nn,si)),3.)*smoothstep(-.2,.6,oben)*(1.-vHals)*smoothstep(.02,.13,hell)*vec3(.10,.085,.06);   // Randlicht, nicht in der Halsfalte: da sah es aus wie ein Kratzer
        float gl=max(uGlanz,vPf.w)*haar_*(1.-nass);      // gebürstet: etwas satter und ein seidiger Schein, der dem Licht folgt
        gl*=mix(1.,.55,dunkel); vec3 schein=mix(vec3(1.),vec3(.62,.78,1.18),dunkel);      // auf Schwarz glänzt es kühl, sonst sieht es golden aus
        if(gl>.01){ float st=.55*ra(vec3(vRu.xy*210.,vRu.z*34.))+.45*ra(vec3(vRu.xy*95.,vRu.z*14.)), s_=max(dot(nn,normalize(li+si)),0.); diffuseColor.rgb*=1.+gl*vec3(.09,.055,.0);
          diffuseColor.rgb+=gl*schein*(pow(s_,16.)*(.55+.9*st)*vec3(.23,.195,.135)+pow(s_,5.)*vec3(.06,.045,.02)+pow(1.-abs(dot(nn,si)),2.)*smoothstep(-.1,.7,oben)*(1.-vHals)*vec3(.075,.060,.035)); }
        if(nass>.01) diffuseColor.rgb+=nass*pow(max(dot(normalize(nn+(straehne-.5)*vec3(.5,.7,.3)),normalize(li+si)),0.),26.)*vec3(.24,.23,.215);      // nasses Fell glänzt in Strähnen
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.93,.96)*mix(.72,1.04,l),(1.-eigen)*smoothstep(.12,.60,vPf.x)*.92);      // Schaum, die Blasen darauf macht fell.js
        if(!gl_FrontFacing && bueschel<.5 && (vMaul>.17||vMaul>-.05&&uOffen>.015)) diffuseColor.rgb=vec3(.085,.018,.02)*uTon;`); };
  const netz=new THREE.SkinnedMesh(geo,mat); netz.castShadow=true; netz.frustumCulled=false; netz.name='fell';
  const hund=new THREE.Group(); hund.name='welpe'; hund.add(K.becken,netz); hund.updateMatrixWorld(true);
  netz.bind(new THREE.Skeleton(knochen));

  /* ---------- Augen: zwei Kugelkappen, alles im Shader (Iris, Pupille, Glanz, Lider) ---------- */
  const A=M.auge, eP=[],eN=[],eA=[],eS=[],eX=[], v3=a=>new THREE.Vector3(...a), z=v3(A.z), nn=v3(A.n), ax=v3(A.ax), ay=v3(A.ay), kopf=K.kopf.userData.welt;
  for(const s of [1,-1]){ const o=eP.length/3, R=14, S=30;
    for(let r=0;r<=R;r++) for(let k=0;k<S;k++){ const th=r/R*0.98, ph=k/S*Math.PI*2, d=nn.clone().multiplyScalar(Math.cos(th)).addScaledVector(ax,Math.sin(th)*Math.cos(ph)).addScaledVector(ay,Math.sin(th)*Math.sin(ph)), w=z.clone().addScaledVector(d,A.r).addScaledVector(nn,0.0034*Math.pow(Math.max(0,1-Math.pow(A.r*th/0.0195,2)),1.5));
      eP.push(w.x*s-kopf.x,w.y-kopf.y,w.z-kopf.z); eN.push(d.x*s,d.y,d.z); eA.push(A.r*th*Math.cos(ph)*1000,A.r*th*Math.sin(ph)*1000); eS.push(s); }
    for(let r=0;r<R;r++) for(let k=0;k<S;k++){ const a=o+r*S+k,b=o+r*S+(k+1)%S,c=a+S,d=b+S; s>0?eX.push(a,c,b,b,c,d):eX.push(a,b,c,b,d,c); } }
  const eg=new THREE.BufferGeometry(); eg.setAttribute('position',new THREE.Float32BufferAttribute(eP,3)); eg.setAttribute('normal',new THREE.Float32BufferAttribute(eN,3)); eg.setAttribute('aA',new THREE.Float32BufferAttribute(eA,2)); eg.setAttribute('aS',new THREE.Float32BufferAttribute(eS,1)); eg.setIndex(eX);
  const eu={uBlick:{value:new THREE.Vector2()}, uLid:lidW, uUnten:{value:0}, uHaut:{value:new THREE.Vector3()}, uTon:ton, uOffen:offenU, uRolle:rolleU, uLidNass:fellU.uLidNass, ...tor};
  const auge=new THREE.Mesh(eg,new THREE.ShaderMaterial({uniforms:eu, vertexShader:TV+`attribute vec2 aA; attribute float aS; varying vec2 vA; varying float vS; varying vec3 vN; varying vec3 vV;
      void main(){ vA=aA; vS=aS; vN=normalize(normalMatrix*normal); vec4 m=modelViewMatrix*vec4(position,1.); vV=-m.xyz; vWe=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader:TF+`varying vec2 vA; varying float vS; varying vec3 vN; varying vec3 vV; uniform vec2 uBlick; uniform float uLid,uUnten,uLidNass; uniform vec3 uHaut,uTon;
      float st(float a,float b,float x){return smoothstep(a,b,x);}
      void main(){ torblick(); float e=max(fwidth(vA.x)+fwidth(vA.y),.05)*.8; vec2 g=vec2(uBlick.x*vS,uBlick.y); vec2 q=vA-vec2(-1.3,-.5)-g; float r=length(q), w=atan(q.y,q.x);
        vec3 weiss=mix(vec3(.80,.73,.68),vec3(.95,.90,.86),st(13.,4.,length(vA-vec2(8.,-4.)))); 
        float strahl=.5+.5*sin(w*34.+sin(w*13.)*2.); strahl=mix(strahl,.5+.5*sin(w*71.+1.),.4); float unten=st(7.,-11.,q.y);
        vec3 iris=mix(vec3(.13,.062,.042),vec3(.50,.27,.145),unten*(.55+.45*st(10.,13.,r)*st(16.4,14.,r))*(.80+.2*strahl));
        iris=mix(iris,vec3(.055,.034,.028),st(14.6,16.2,r));
        vec3 c=mix(iris,weiss,st(16.4-e,16.4+e,r)); c=mix(vec3(.062,.043,.036),c,st(9.6-e*.6-.35,9.6+e*.6+.5,r));
        c*=mix(.42,1.,st(15.,7.,vA.y+uLid*20.*0.));                                  // Schatten vom Oberlid
        vec3 V=normalize(vV); vec2 hl=vec2(dot(vN-V,vec3(1.,0.,0.)),dot(vN-V,vec3(0.,1.,0.)));
        vec2 gp=vec2(q.x*vS,q.y); float gl=length((gp-vec2(-6.2,5.6)+vec2(V.x,V.y)*2.2)/vec2(1.,1.)); c=mix(c,vec3(.97,.94,.91),st(3.5+e,3.5-e,gl));
        c+=vec3(.30,.20,.13)*st(3.2,.0,length((gp-vec2(5.,-6.5))/vec2(1.9,1.)))*.22;
        // Lider: Oberlid kommt von oben, Unterlid schiebt beim Freuen etwas hoch
        float bogen=vA.x*vA.x*.012, kante=mix(19.5,-9.5,uLid)-bogen*mix(1.,-.9,uLid), dicht=st(.72,.98,uLid), ku=mix(mix(-19.,-8.,uUnten)+bogen*.6,kante,dicht);   // schläft er, treffen sich die Lider
        float woelb=st(17.,2.,length((vA-vec2(0.,kante+9.))/vec2(1.25,1.))), haar=.5+.5*sin(vA.x*2.3+sin(vA.y*.9+vA.x*.6)*1.4);
        vec3 haut=uHaut*mix(.98,1.17,woelb)*mix(1.,.93,st(9.,20.,vA.y-kante))*(.985+.03*haar); haut*=mix(1.,1.13,step(vA.y,kante))*mix(vec3(1.),vec3(.83,.78,.73),uLidNass); float zu=max(st(kante-e,kante+e,vA.y),st(ku+e,ku-e,vA.y));
        c=mix(c,haut,zu); float wimper=max(st(1.1+uLid*.6,.4,abs(vA.y-kante))*step(.02,uLid),st(.8,.2,abs(vA.y-ku))*step(.05,uUnten)); c=mix(c,vec3(.10,.055,.04),wimper*.95);
        gl_FragColor=vec4(pow(c,vec3(2.2))*uTon,1.); 
        #include <colorspace_fragment>
      }`})); auge.name='augen'; K.kopf.add(auge);

  // weicher Schatten direkt unter ihm, damit er überall fest aufsteht
  const c=document.createElement('canvas'); c.width=c.height=64; { const x=c.getContext('2d'), g=x.createRadialGradient(32,32,3,32,32,32); g.addColorStop(0,'rgba(84,48,24,.44)'); g.addColorStop(.6,'rgba(84,48,24,.24)'); g.addColorStop(1,'rgba(70,38,18,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); }
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(0.30,0.52),new THREE.MeshBasicMaterial({map:Object.assign(new THREE.CanvasTexture(c),{colorSpace:THREE.SRGBColorSpace}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})); fl.rotation.x=-Math.PI/2; fl.position.set(0,0.004,-0.015); fl.renderOrder=2; hund.add(fl);
  fl.material.onBeforeCompile = s => { Object.assign(s.uniforms,tor); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+TV).replace('#include <project_vertex>','#include <project_vertex>\nvWe=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+TF).replace('#include <map_fragment>','torblick();\n#include <map_fragment>\nif(uTorN.w>0.&&dot(vWe-uTorA.xyz,uTorN.xyz)>0.) diffuseColor.a=min(.8,diffuseColor.a*1.7);'); };
  netz.renderOrder=auge.renderOrder=2;                      // nach dem Blick durch die Tür malen
  const bw=bewegung(K,eu), bewege=(dt,o)=>{ bw(dt,o); bewege.tritte=bw.tritte; const l=o?.luft||0; fl.visible=l<0.05; const liegt=o?.haltung==='schlaeft'||o?.haltung==='liegt'; fl.position.y=(hund.position.y>0.05?0.016:0.0025)+(o?.bodenHoch||0)+(o?.sinkt||0)/1.5; fl.position.x+=((o?.haltung==='schlaeft'?-(o.seite||1)*0.065:0)-fl.position.x)*Math.min(1,dt*3); fl.material.opacity+=((liegt?1.55:1)-fl.material.opacity)*Math.min(1,dt*3); const seit=o?.haltung==='schlaeft', g=fl.scale.x+((seit?1.95:liegt?1.45:1)-fl.scale.x)*Math.min(1,dt*3); fl.scale.set(g,1+(g-1)*0.36,1); }; bewege.sofort=bw.sofort;
  let farbt=farbe; function faerbe(f){ farbt=f; const t=FELLE[f]?.ton, lid=t?.map(v=>Math.pow(v*0.9,1/2.2))??A.lid; hautW.value.set(...lid); eu.uHaut.value.set(...lid); fellW.value.set(...(t??[0,0,0]),t?1:0); }      // geht jederzeit, auch bei einem Hund, der schon da ist
  faerbe(farbe);
  return {objekt:hund, netz, K, faerbe, get farbe(){ return farbt; }, augen:eu, licht, ton, schatten:fl, tor, fell:fellU, bewege};
}

/* ====================== Bewegung ======================
   Der Körper bekommt eine Lage (Becken, Rücken, Hals), die Füße bekommen Punkte am Boden, die Beine rechnen sich daraus.
   So rutscht und schwebt nichts, egal in welcher Haltung. */
const STEHT={by:0,bz:0,bp:0,bx:0,br:0, rx:0,ry:0, cx:0,cy:0, nx:0,ny:0,nz:0, kx:0,ky:0,kz:0, vz:0,vy:0,vx:0, hz:0,hy:0,hx:0,hw:0, vw:0, sx:0,s2:0, nt:0, spreiz:0,weg:0.55,zeh:0.8, rolle:0, arm:0};   // rolle: auf die Seite gelegt (0..1) · arm: Vorderbeine frei in der Luft (0..1, Winkel in ARM)   // nt: Hals sinkt ab, s2: Schwanzspitze
// Seitenlage: Winkel der Beine in der Seitenebene (0 = nach unten vom Körper weg, + = nach vorn), vs/hs: zum Boden hin
/* Beim Wälzen: so weit hebt er sich dabei über Schulter und Ohren (ausgemessen in Zehnteln), so weit zieht er den Kopf zur Brust. Sonst steckt er im Boden */
const WAELZ={hoch:[0,0.045,0.050,0.032,0.014,0.012,0.014,0.036,0.055,0.050,0.006], hals:1.1, kopf:0.50}, waelzHoch=u=>{ const i=Math.min(9,u*10|0), l=WAELZ.hoch; return l[i]+(l[i+1]-l[i])*(u*10-i); };
export const SEIT={rolle:1.36,
  oben: {va:0.15,vb:0.75,vc:0.75,vs:-0.30, ha:0.75,hb:-0.55,hc:0.55,hd:0.45,hs:-0.28},
  unten:{va:1.20,vb:1.00,vc:0.40,vs:-0.38, ha:1.15,hb:0.00,hc:0.90,hd:0.30,hs:-0.36}};
// Männchen: Winkel der Vorderbeine (0 = hängt nach unten, + = nach vorn), pfote: so weit hängt sie herab, vs: zur Mitte hin
export const ARM={va:0.30,vb:1.75,pfote:1.05,vs:0.10};
export const HALTUNG={
  steht:STEHT,
  sitzt:{...STEHT, by:-0.130,bz:0.058,bp:-0.98, rx:0.24, cx:0.30, nx:0.42, kx:0.10, vz:-0.004, hz:0.128,hy:0.0,hw:-1.43, spreiz:0.52,weg:0.46,zeh:0.7, sx:0.40},
  maennchen:{...STEHT, arm:1, by:-0.142,bz:-0.020,bp:-1.32, rx:0.08, cx:0.10, nx:0.66, kx:0.42, hz:0.128,hy:0.0,hw:-1.43, spreiz:0.36,weg:0.46,zeh:0.9, sx:0.62},
  liegt:{...STEHT, by:-0.113,bz:0.0,bp:-0.05, rx:0.03, cx:0.00, nx:-0.10, kx:0.10, vz:0.096,vy:-0.002,vx:0.004,vw:-1.15, hz:0.128,hy:-0.004,hx:0.030,hw:-1.42, spreiz:0.50, sx:-0.55,s2:-0.10},
  schlaeft:{...STEHT, rolle:1, by:-0.110, rx:0.10,cx:0.12, nx:0.10,ny:0.27, kx:0.16,ky:0.17,kz:0.12, sx:-0.75,s2:-0.12},
  bogen:{...STEHT, by:-0.004,bz:-0.020,bp:0.50, rx:0.06, cx:0.02, nx:-0.52, kx:-0.34, vz:0.080,vy:-0.018,vx:0.008,vw:-1.12, hz:0.006, sx:-0.35},
  frisst:{...STEHT, by:0.000,bz:0.008,bp:0.128, cx:-0.083, nx:0.819,nt:-0.001, kx:-0.062, vz:-0.013,vx:0.006, sx:0.05},   // passt zu `nah` in kueche.js: Schnauze von oben in den Napf, nicht durch den Rand
  schnueffelt:{...STEHT, by:-0.016,bz:0.006,bp:0.24, cx:0.20, nx:0.95, kx:-0.12, sx:0.10},
  seite:{...STEHT, rolle:1, by:-0.110, rx:0.06,cx:0.06, nx:0.02,ny:0.10, kx:0.04,ky:0.06,kz:0.05, sx:-0.45,s2:-0.12},   // legt sich zum Bauchkraulen hin: wie schlafend, aber wach und der Kopf ist frei
  kuschelt:{...STEHT, by:-0.113,bz:0.0,bp:-0.05, rx:0.03, cx:0.06, nx:1.16, kx:-0.90, vz:0.096,vy:-0.002,vx:0.004,vw:-1.15, hz:0.128,hy:-0.004,hx:0.030,hw:-1.42, spreiz:0.50, sx:-0.55,s2:-0.10},   // liegt, Kinn auf ihrem Schoß
  kuschelbett:{...STEHT, by:-0.113,bz:0.0,bp:-0.05, rx:0.03, cx:0.00, nx:0.58, kx:-0.28, vz:0.096,vy:-0.002,vx:0.004,vw:-1.15, hz:0.128,hy:-0.004,hx:0.030,hw:-1.42, spreiz:0.50, sx:-0.55,s2:-0.10},   // im Bett: das Kinn etwas höher, auf ihrem Bauch
  uebel:{...STEHT, by:-0.030,bz:-0.012,bp:-0.10, rx:0.30, cx:0.26, nx:0.62, kx:0.10, vz:0.010, sx:-0.62,s2:-0.15},   // ihm ist schlecht: Rücken rund, Kopf tief, Rute eingeklemmt
  hockt:{...STEHT, by:-0.066,bz:0.012,bp:-0.52, rx:0.36, cx:0.30, nx:0.26, kx:0.02, vz:-0.010, hz:0.066,hy:0.0,hw:-0.98, spreiz:0.34,weg:0.46, sx:0.95,s2:0.25},   // macht sein Häufchen: Po tief, Rücken rund, Rute hoch
  streckt:{...STEHT, by:-0.006,bz:0.010,bp:0.40, rx:0.02, cx:-0.02, nx:-0.10, kx:-0.12, vz:0.100,vy:-0.006,vx:0.0,vw:-0.62, hz:-0.012, sx:-0.3},
};

function bewegung(K,eu){
  const Z={...STEHT}, gew={steht:1}; for(const h in HALTUNG) gew[h]??=0;
  const W=n=>K[n].userData.welt, R=n=>K[n].userData.ruhe;
  const bein={vorn:null,hinten:null};
  // Längen und Ruhewinkel in der Seitenebene (y,z)
  const L2=(a,b)=>{ const p=W(a),q=W(b); return {l:Math.hypot(q.y-p.y,q.z-p.z), w:Math.atan2(q.z-p.z,-(q.y-p.y))}; };   // w: 0 = zeigt nach unten, + = nach vorn
  bein.vorn={a:L2('oberarmL','unterarmL'), b:L2('unterarmL','vpfoteL'), fuss:W('vpfoteL')}; bein.hinten={a:L2('schenkelL','schienbeinL'), b:L2('schienbeinL','mittelfussL'), c:L2('mittelfussL','hpfoteL'), fuss:W('hpfoteL')};
  const zwei=(sy,sz,ty,tz,a,b,knick)=>{ // zwei Glieder: Winkel von oben nach unten; knick -1: Gelenk nach hinten
    const dy=sy-ty, dz=tz-sz, d=klemm(Math.hypot(dy,dz),Math.abs(a-b)+1e-4,(a+b)*0.9995), r=Math.atan2(dz,dy), c=Math.acos(klemm((a*a+d*d-b*b)/(2*a*d),-1,1)), e=Math.acos(klemm((a*a+b*b-d*d)/(2*a*b),-1,1)); const w1=r+knick*c; return [w1, w1-knick*(Math.PI-e)]; };

  let uhr=0, ph=0, geh=0, tempoW=0, froh=0, hech=0, wed=0, blinz=2, lid=0, offen=0, zeitS=0, schuettel=0, zunge=0, gaehn=0, pfo=0, luft=0, genuss=0, wuerg=0, anl=0, lehn=0, stramp=0, padd=0, tripp=0, wau=0, luftVor=0, tripVor=0; const auf_={VL:0,HR:0,VR:0,HL:0};
  const kopfZ={y:0,x:0,z:0}, ohr={a:0,va:0,x:0,vx:0}, letzte={y:0,p:0,yaw:0}, auge={x:0,y:0,tx:0,ty:0,t:1}, kur={w:0,alt:null};
  const ziel=(o,k,d=0)=>o[k]??d, zu=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
  /* o: tempo, haltung, froh 0..1, hecheln 0..1, blick [links/rechts, hoch], kipp, maul 0..1, schlaf, schuetteln 0..1, gaehnen 0..1, pfote 0..1, luft 0..1 (Sprung), kauen, trinken, schleck, drehung,
     wuergt 0..1: der Bauch zieht sich zusammen, der Kopf geht vor · beim Streicheln: geniesst 0..1 (Augen zu), anlegen 0..1 (Ohren nach hinten, Rute runter), lehnt -1..1 (schmiegt sich nach links/rechts), strampeln 0..1
     bei den Tricks: bellt 0..1 (ein Stoß), paddeln 0..1 (im Männchen: bitte, bitte), trippeln 0..1 (auf den Hinterpfoten), waelz 0..1 (in der Haltung seite: von der einen Seite über den Rücken auf die andere) */
  function bewege(dt,o={}){
    uhr+=dt; const h=o.haltung||'steht', schlaf=!!o.schlaf, tempo=o.tempo||0;
    const rate=o.schnell?9:schlaf?2.2:4.2; let s=0; for(const k in gew){ gew[k]=zu(gew[k],k===h?1:0,rate,dt); s+=gew[k]; }
    for(const k in Z){ let v=0; for(const q in gew) if(gew[q]>0.0005) v+=HALTUNG[q][k]*gew[q]; Z[k]=v/s; }
    const steh=gew.steht/s+gew.schnueffelt/s+gew.frisst/s;
    tempoW=zu(tempoW,tempo,8,dt); geh=zu(geh,tempo>0.06?1:0,9,dt); froh=zu(froh,o.froh||0,3,dt); hech=zu(hech,o.hecheln||0,3.2,dt); luft=zu(luft,o.luft||0,14,dt); pfo=zu(pfo,o.pfote||0,6,dt);
    schuettel=zu(schuettel,o.schuetteln||0,8,dt); gaehn=zu(gaehn,o.gaehnen||0,3,dt);
    genuss=zu(genuss,o.geniesst||0,9,dt); anl=zu(anl,o.anlegen||0,9,dt); lehn=zu(lehn,o.lehnt||0,3.5,dt); stramp=zu(stramp,o.strampeln||0,6,dt); padd=zu(padd,o.paddeln||0,6,dt); tripp=zu(tripp,o.trippeln||0,8,dt); wau=zu(wau,o.bellt||0,26,dt);

    /* Gang: Trab über Kreuz, schnell wird es ein Hoppelgalopp */
    const v=tempoW, gal=weichT(1.5,2.2,v), takt=misch(1.5+v*2.1,3.0+v*0.35,gal); if(geh>0.01) ph=(ph+dt*takt)%1;
    const stand=misch(0.58,0.36,gal), weit=klemm(v*stand/Math.max(takt,0.1),0,0.135)*geh, heb=misch(0.020+0.014*klemm(v),0.036,gal)*geh;
    const off={VL:misch(0,0,gal), HR:misch(0.03,0.58,gal), VR:misch(0.5,0.14,gal), HL:misch(0.53,0.46,gal)};
    const schritt=(k)=>{ const t=(ph+off[k])%1; if(t<stand){ const u=t/stand; return [weit*(0.5-u),0,0]; } const u=(t-stand)/(1-stand), g=u*u*(3-2*u); return [weit*(g-0.5), heb*Math.sin(Math.PI*u), Math.sin(Math.PI*u)]; };
    let tritte=0; for(const k in off){ const t=(ph+off[k])%1; if(t<auf_[k]-0.5&&geh>0.35&&luft<0.2) tritte++; auf_[k]=t; }      // so viele Pfoten setzen in diesem Bild auf (für die Schritte in laute.js)
    if(luftVor>0.25&&luft<=0.25) tritte+=3; luftVor=luft; const tv=Math.sin(uhr*11)>0; if(tripp>0.4&&tv!==tripVor) tritte++; tripVor=tv; bewege.tritte=tritte;
    const zwP=ph*Math.PI*2, hops=misch(Math.abs(Math.sin(zwP))*0.0055, Math.max(0,Math.sin(zwP+0.4))*0.026, gal)*geh, galN=Math.sin(zwP+1.9)*0.13*gal*geh;
    const atemT=schlaf?1.5:hech>0.3?4.6*Math.PI*2*0.5:2.4, atem=Math.sin(uhr*atemT)*(schlaf?1:0.55+hech*0.8);
    const wackel=Math.sin(zwP)*0.05*geh*(1-gal), schue=Math.sin(uhr*34)*schuettel;

    /* Körper */
    const drehung=o.drehung||0; kur.w=zu(kur.w,klemm(drehung+lehn*0.9,-1,1),7,dt);
    const B=K.becken; B.position.set(R('becken').x+Z.bx+wackel*0.05, R('becken').y+Z.by+hops-0.016*geh+0.010*wau+0.008*tripp*Math.abs(Math.sin(uhr*11)), R('becken').z+Z.bz-0.006*wau); B.rotation.set(Z.bp+galN-0.28*luft*(o.steigt??1), -wackel*0.35+kur.w*0.10, Z.br+wackel*0.55+schue*0.16-lehn*0.05,'YXZ');
    const wue=wuerg=zu(wuerg,o.wuergt||0,16,dt); K.ruecken.rotation.set(Z.rx-galN*0.7+0.004*atem+0.16*wue, Z.ry+kur.w*0.17+wackel*0.4, -wackel*0.4+schue*0.12); K.brust.rotation.set(Z.cx-galN*0.6, Z.cy+kur.w*0.17+wackel*0.4, -wackel*0.4+schue*0.10);
    const at=1+0.013*atem*(schlaf?1.5:1); K.ruecken.scale.set(at,1+(at-1)*0.8,1); K.brust.scale.set(1/at,1/(1+(at-1)*0.8),1);

    /* auf der Seite: der ganze Körper rollt ab, Bauch zeigt nach o.seite */
    if(wzAlt>0.99&&!(o.waelz>0.01)) seite=-seite; const wz=klemm(o.waelz||0); wzAlt=wz;      // ganz herumgewälzt: jetzt liegt er auf der anderen Seite
    const rl=Z.rolle, rs=rl*rl*(3-2*rl), se=rlAlt<0.02?(seite=o.seite||1):seite, sk_=se*(1-2*wz); rlAlt=rl;
    B.rotation.z+=-se*(SEIT.rolle*rs+(Math.PI*2-2*SEIT.rolle)*wz); B.position.y+=0.022*Math.sin(Math.PI*rs)+waelzHoch(wz);
    /* Beine */
    B.updateMatrix(); K.ruecken.updateMatrix(); K.brust.updateMatrix(); const mB=B.matrix, mR=M1.multiplyMatrices(mB,K.ruecken.matrix), mC=M2.multiplyMatrices(mR,K.brust.matrix);
    const pB=Z.bp+galN-0.28*luft*(o.steigt??1), pC=pB+Z.rx+Z.cx-galN*1.3;
    for(const s of ['L','R']){ const sx=s==='L'?1:-1;
      { const f=schritt('V'+s), p=s==='R'?pfo:0, S=V1.copy(R('oberarm'+s)).applyMatrix4(mC), F=bein.vorn; let ty=F.fuss.y+Z.vy+f[1]+0.075*p+luft*0.055+(o.boden?.[s==='L'?0:1]||0), tz=F.fuss.z+Z.vz+f[0]+0.075*p+luft*0.05; 
        const [a,b]=zwei(S.y,S.z,ty,tz,F.a.l,F.b.l,-1); const oa=K['oberarm'+s], ua=K['unterarm'+s], vp=K['vpfote'+s];
        oa.rotation.set(-(a-F.a.w)-pC, 0, sx*(Z.vx*3+0.0)-(B.rotation.z+K.ruecken.rotation.z+K.brust.rotation.z)*0.8); ua.rotation.x=-(b-F.b.w)+(a-F.a.w); vp.rotation.x=(b-F.b.w)+Z.vw*0+f[2]*0.75*geh+0.5*p+luft*0.7;
        if(Z.arm>0.001){ const u=Math.sin(uhr*8.5)*padd, va=ARM.va+0.22*u, vb=ARM.vb+0.42*u+0.04*Math.sin(uhr*2.1+sx); for(const [k,x,z] of [[oa,-(va-F.a.w)-pC,-sx*ARM.vs],[ua,-(vb-F.b.w)+(va-F.a.w),0],[vp,(vb-F.b.w)*0.35+ARM.pfote-0.30*u,0]]){ Q1.setFromEuler(E1.set(x,0,z,'XYZ')); k.quaternion.slerp(Q1,Z.arm); } } }
      { const f=schritt('H'+s), S=V1.copy(R('schenkel'+s)).applyMatrix4(mB), F=bein.hinten, mw=Z.hw-f[2]*0.55-luft*-0.9; let ty=F.fuss.y+Z.hy+f[1]+0.030*tripp*Math.max(0,Math.sin(uhr*11)*sx)+luft*0.03+(o.boden?.[s==='L'?2:3]||0), tz=F.fuss.z+Z.hz+f[0]-luft*0.06;
        // gespreizt (Sitzen, Liegen): die Beinebene dreht sich nach außen, das Ziel wird in diese Ebene umgerechnet
        const sp=Z.spreiz, be=sp, ga=sp*Z.weg; if(sp>0.001){ const py=(ty-S.y)/Math.cos(ga); tz=S.z+(tz-S.z-py*Math.sin(ga)*Math.sin(be))/Math.cos(be); ty=S.y+py; }
        const cw=F.c.w-mw, hy=ty+Math.cos(cw)*F.c.l, hz=tz-Math.sin(cw)*F.c.l; const [a,b]=zwei(S.y,S.z,hy,hz,F.a.l,F.b.l,1);
        const sk=K['schenkel'+s], sb=K['schienbein'+s], mf=K['mittelfuss'+s], hp=K['hpfote'+s];
        sk.rotation.set(-(a-F.a.w)-pB, sx*Z.spreiz, sx*Z.spreiz*0.55-B.rotation.z*0.8,'YZX'); sb.rotation.x=-(b-F.b.w)+(a-F.a.w); mf.rotation.x=mw+(b-F.b.w); hp.rotation.set(-mw+f[2]*0.5*geh+luft*0.6,0,0);
        if(sp>0.001){ Q2.setFromEuler(E1.set(-(a-F.a.w),sx*be,sx*ga,'YZX')); sk.quaternion.copy(B.quaternion).invert().multiply(Q2); Q2.multiply(Q1.setFromEuler(E1.set(sb.rotation.x+mf.rotation.x,0,0,'XYZ'))).invert(); hp.quaternion.copy(Q2.multiply(Q1.setFromEuler(E1.set(f[2]*0.5*geh+luft*0.6,sx*be*Z.zeh,0,'YXZ')))); } } }

    if(rs>0.001) for(const s of ['L','R']){ const sx=s==='L'?1:-1, S=seitlich(sx===se?wz:1-wz), F=bein.vorn, H=bein.hinten, zuck=schlaf?Math.max(0,Math.sin(uhr*0.31+sx))**24*Math.sin(uhr*15)*0.10:0;
      const dreh=(k,x,y,z,ord='XYZ')=>{ Q1.setFromEuler(E1.set(x,y,z,ord)); K[k+s].quaternion.slerp(Q1,rs); };
      dreh('oberarm',-(S.va-F.a.w),0,sx*S.vs); dreh('unterarm',-(S.vb-F.b.w)+(S.va-F.a.w)-zuck,0,0); dreh('vpfote',S.vc,0,0);
      dreh('schenkel',-(S.ha-H.a.w),0,sx*S.hs); dreh('schienbein',-(S.hb-H.b.w)+(S.ha-H.a.w),0,0); dreh('mittelfuss',-(S.hc-H.c.w)+(S.hb-H.b.w)+zuck,0,0); dreh('hpfote',S.hd,0,0);
      if(stramp>0.01&&sx!==se){ const k=stramp*rs; K['schenkel'+s].rotateX(k*0.20*Math.sin(uhr*24)); K['mittelfuss'+s].rotateX(k*0.34*Math.sin(uhr*24-0.8)); } }

    // beim Umlegen und Aufstehen: so weit anheben, dass keine Pfote in den Boden taucht
    let hebZ=0; if(rs>0.01){ const h=B.parent; if(h){ B.updateMatrixWorld(true); const y0=h.matrixWorld.elements[13], g=h.matrixWorld.elements[5]||1; for(const k of ['vpfoteL','vpfoteR','hpfoteL','hpfoteR','unterarmL','unterarmR']) hebZ=Math.max(hebZ,0.016+0.030*Math.sin(Math.PI*rs)-(K[k].matrixWorld.elements[13]-y0)/g); } } B.position.y+=hebZ;

    /* Kopf: schaut hin, nickt im Schritt */
    const bl=o.blick||[0,0], frei=1-(gew.frisst+gew.schlaeft)/s; kopfZ.y=zu(kopfZ.y,klemm(bl[0],-1.15,1.15)*frei,5.5,dt); kopfZ.x=zu(kopfZ.x,klemm(bl[1],-0.6,0.7-0.36*gew.sitzt/s)*frei,5.5,dt); kopfZ.z=zu(kopfZ.z,(o.kipp||0)*frei,4.5,dt);
    const nick=Math.sin(zwP*2+0.6)*0.045*geh*(1-gal), kau=(o.kauen||0)*Math.sin(uhr*13), tr=(o.trinken||0)*Math.sin(uhr*17), schn=gew.schnueffelt/s*Math.sin(uhr*9)*0.05;
    const gegen=-(galN*-0.3)-pC*0; 
    K.hals.position.set(R('hals').x,R('hals').y+Z.nt,R('hals').z);
    K.hals.rotation.set(Z.nx-(steh>0.5?0:0)-kopfZ.x*0.35+nick-galN*0.2+0.05*tr-0.22*gaehn+0.20*wue-0.20*wau+WAELZ.hals*Math.sin(Math.PI*wz), Z.ny*(1-rs+rs*sk_)+kopfZ.y*0.45+kur.w*0.16-wackel*0.4, Z.nz+kopfZ.z*0.35+schue*0.25,'YXZ');
    K.kopf.rotation.set(Z.kx-kopfZ.x*0.65-nick*0.8+schn+0.03*kau-0.24*gaehn+gegen+0.03*hech*Math.sin(uhr*14.5)+WAELZ.kopf*Math.sin(Math.PI*wz), Z.ky*(1-rs+rs*sk_)+kopfZ.y*0.55+kur.w*0.10+(o.zerren||0)*Math.sin(uhr*21)*0.55, Z.kz*(1-rs+rs*sk_)+kopfZ.z*0.65+schue*0.75+(o.zerren||0)*Math.sin(uhr*21+0.7)*0.2,'YXZ');

    /* Maul und Zunge */
    const auf=Math.max((o.maul||0)*0.42, wau*0.62, hech*(0.40+0.05*Math.sin(uhr*14.5)), gaehn*0.74, (o.kauen||0)*(0.13+0.12*Math.sin(uhr*13)), (o.trinken||0)*(0.17+0.10*Math.sin(uhr*17))); offen=zu(offen,auf,16,dt); eu.uOffen.value=offen; eu.uRolle.value=rs; K.kiefer.rotation.x=offen;
    zunge=zu(zunge,Math.max(hech,(o.trinken||0),(o.schleck||0)),6,dt); const ro=R('zunge'); const lapp=(o.trinken||0)*Math.sin(uhr*17)+(o.schleck||0)*Math.sin(uhr*11);
    K.zunge.position.set(ro.x+0.0015*Math.sin(uhr*7.2)*hech, ro.y+0.0115*Math.max(zunge*0.87,klemm(offen*3.2)*(o.traegt?0:1))-0.0015*(1-zunge), ro.z+0.030*zunge+0.0025*zunge*Math.sin(uhr*14.5)+0.012*lapp-0.012*(1-zunge)); K.zunge.rotation.x=-0.27*zunge+0.12*gaehn; K.zunge2.rotation.x=zunge*(1.12+0.10*Math.sin(uhr*14.5))+0.4*lapp-0.35*gaehn; K.zunge2.rotation.z=0.10*hech;

    /* Rute: wedelt je nach Laune, jedes Glied etwas später */
    wed+=dt*(5+froh*11); const wa=schlaf?0:(0.10+0.50*froh)*(1-0.35*geh)*(1-0.55*(gew.kuschelt+gew.kuschelbett)/s), kus=se*(gew.kuschelt+gew.kuschelbett)/s;      // beim Kuscheln liegt die Rute eingerollt nach vorn
    
    K.schwanz1.rotation.set(Z.sx-0.14*geh-Z.bp*0.4-0.1*froh+0.55*anl, Math.sin(wed)*wa+(schlaf||gew.schlaeft>0.3?gew.schlaeft/s*-0.55:0)-0.50*kus, 0); K.schwanz2.rotation.set(Z.s2-0.06*froh, Math.sin(wed-0.7)*wa*0.7+gew.schlaeft/s*-0.75-0.65*kus,0); K.schwanz3.rotation.set(Z.s2+0.05*Math.sin(uhr*1.7), Math.sin(wed-1.4)*wa*0.8+gew.schlaeft/s*-0.7-0.60*kus,0);

    /* Ohren: hängen immer nach unten und federn nach */
    const kp=pC+K.hals.rotation.x+K.kopf.rotation.x, kr=K.hals.rotation.z+K.kopf.rotation.z, hv=(hops-letzte.y)/Math.max(dt,1e-3); letzte.y=hops; const yv=(K.kopf.rotation.y+K.hals.rotation.y-letzte.yaw)/Math.max(dt,1e-3); letzte.yaw=K.kopf.rotation.y+K.hals.rotation.y;
    ohr.va+=((klemm(-hv*1.8+geh*0.05,-0.12,0.65)-ohr.a)*190-ohr.va*15)*dt; ohr.a+=ohr.va*dt; ohr.vx+=((klemm(-kp*0.62+0.26*anl,-0.75,0.5)-ohr.x)*120-ohr.vx*15)*dt; ohr.x+=ohr.vx*dt; if(!isFinite(ohr.a+ohr.x)){ ohr.a=ohr.va=ohr.x=ohr.vx=0; }
    for(const s of ['L','R']){ const sx=s==='L'?1:-1, aus=klemm(-0.25*anl+ohr.a-sx*kr*0.45*-1+Math.abs(schue)*0.7*0+schue*sx*0.6+luft*0.35-0.02+0.03*froh, -0.05, 0.85)-(sx===se?0.16*rs:0); K['ohrA'+s].rotation.set(ohr.x*0.75-0.10*hech, sx*(klemm(yv*0.02*sx,-0.15,0.15)+0.15*anl), sx*aus*0.75); K['ohrB'+s].rotation.set(ohr.x*0.40, 0, sx*klemm(aus*0.7-0.02,-0.06,0.6)); }

    /* Augen */
    blinz-=dt; if(blinz<-0.14) blinz=1.8+Math.random()*3.6; const zuA=schlaf?1:Math.max(blinz<0?1:0, gaehn*0.92, (o.muede||0)*0.45, schuettel*0.8, genuss*0.95); lid=zu(lid,zuA,schlaf?4:blinz<0?46:22,dt); eu.uLid.value=lid<0.015?0:lid; eu.uUnten.value=zu(eu.uUnten.value,schlaf?0:0.36*klemm(froh*0.6+hech*0.6-0.25)*(1-lid),5,dt);
    auge.t-=dt; if(auge.t<0){ auge.t=0.9+Math.random()*2.4; auge.tx=(Math.random()-0.5)*2.6; auge.ty=(Math.random()-0.5)*1.4; } const rest=klemm(bl[0],-1.6,1.6)-kopfZ.y; auge.x=zu(auge.x,klemm(rest*5+auge.tx*(o.blick?0.35:1),-3.4,3.4),16,dt); auge.y=zu(auge.y,klemm((bl[1]-kopfZ.x)*5+auge.ty*(o.blick?0.35:1),-2.4,2.4),16,dt); eu.uBlick.value.set(auge.x,auge.y);
  }
  const M1=new THREE.Matrix4(), M2=new THREE.Matrix4(), V1=new THREE.Vector3(), Q1=new THREE.Quaternion(), Q2=new THREE.Quaternion(), E1=new THREE.Euler(); let seite=1, rlAlt=0, wzAlt=0;
  const Sm={}, seitlich=u=>{ for(const k in SEIT.unten) Sm[k]=SEIT.unten[k]+(SEIT.oben[k]-SEIT.unten[k])*u; return Sm; };      // u: 0 = Beine der unteren Seite, 1 = der oberen, beim Wälzen dazwischen
  bewege.sofort=(o)=>{ for(let i=0;i<90;i++) bewege(1/30,o); };
  bewege(0.001,{}); return bewege;
}
