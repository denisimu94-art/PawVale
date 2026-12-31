// Der Blick nach draußen: kein Bild auf der Wand, sondern ein Garten mit Tiefe. Für jeden Bildpunkt wird der Sehstrahl
// durchs Fenster verfolgt: Blumenbeet, Zaun, Büsche, Bäume, Himmel liegen verschieden weit weg und verschieben sich beim Laufen.
import * as THREE from 'three';
import {bild, wuerfel, zeit} from './bau.js';

const W=1024, H=1024, R=256;
const atlas = bild(W,H,(c)=>{ c.clearRect(0,0,W,H);
  const kreis=(x,y,r,f)=>{ c.fillStyle=f; for(const o of [-W,0,W]){ if(x+o<-r||x+o>W+r) continue; c.beginPath(); c.arc(x+o,y,r,0,7); c.fill(); } };
  const blatt=(x,y,l,b,a,f)=>{ for(const o of [-W,0,W]){ if(x+o<-40||x+o>W+40) continue; c.save(); c.translate(x+o,y); c.rotate(a); c.fillStyle=f; c.beginPath(); c.ellipse(0,0,l,b,0,0,7); c.fill(); c.restore(); } };
  const busch=(x,y,r,h,farben,n,lg=5)=>{ for(let i=0;i<n;i++){ const t=i/n, a=wuerfel()*Math.PI, q=Math.sqrt(wuerfel()), px=x+Math.cos(a)*r*q*(wuerfel()<.5?1:-1), py=y-Math.sin(a)*h*q; blatt(px,py,lg*(.6+wuerfel()*.8),lg*(.35+wuerfel()*.3),wuerfel()*3.1,farben[Math.min(farben.length-1,(t*farben.length+(y-py)/h*0.9-0.35+wuerfel()*0.6)|0)]||farben[0]); } };
  const band=(k,mal)=>{ c.save(); c.beginPath(); c.rect(0,k*R+1,W,R-2); c.clip(); mal((k+1)*R); c.restore(); };
  // 0: Blumenbeet ganz vorn
  band(0,u=>{ for(let i=0;i<26;i++) busch(i*40+wuerfel()*24,u+6,30+wuerfel()*20,44+wuerfel()*50,['#4f7a3c','#64934a','#7dab58','#98c26c','#b5d684'],120,6);
    for(let i=0;i<150;i++){ const x=wuerfel()*W, y=u-18-wuerfel()*84, r=3.2+wuerfel()*3.6, f=['#f7a8bd','#ffffff','#fbd46d','#c9a4e6','#f58f7c','#ffffff'][i%6]; c.strokeStyle='#6a9a4c'; c.lineWidth=1.6; c.beginPath(); c.moveTo(x,y); c.lineTo(x+wuerfel()*6-3,y+26); c.stroke(); for(let k=0;k<5;k++) kreis(x+Math.cos(k*1.257)*r,y+Math.sin(k*1.257)*r*.9,r*.68,f); kreis(x,y,r*.5,f==='#fbd46d'?'#e08a3c':'#f7cf5a'); } });
  // 1: weißer Lattenzaun
  band(1,u=>{ const k=32; c.fillStyle='#d9d3c6'; for(const y of [150,66]) c.fillRect(0,u-y,W,15); c.fillStyle='#f3eee3'; for(const y of [150,66]) c.fillRect(0,u-y,W,10);
    for(let x=0;x<W;x+=k){ const g=c.createLinearGradient(x+4,0,x+27,0); g.addColorStop(0,'#fffdf6'); g.addColorStop(.7,'#f6f0e4'); g.addColorStop(1,'#d5cdbd'); c.fillStyle=g; c.beginPath(); c.moveTo(x+4,u); c.lineTo(x+4,u-186); c.quadraticCurveTo(x+15.5,u-214,x+27,u-186); c.lineTo(x+27,u); c.fill(); c.fillStyle='rgba(120,150,90,.22)'; c.fillRect(x+4,u-30,23,30); }
    for(let i=0;i<30;i++) busch(i*35+wuerfel()*20,u+4,20,20+wuerfel()*24,['#6f9e4e','#8bb962','#a5cc78'],36,5); });
  // 2: Büsche und kleine Bäume
  band(2,u=>{ for(let i=0;i<9;i++){ const x=i*114+wuerfel()*40, h=120+wuerfel()*110; c.fillStyle='#8a6846'; c.fillRect(x-5,u-h*.6,10,h*.6); busch(x,u-h*.42,54+wuerfel()*20,h*.56,['#5f8d47','#77a657','#90bd69','#abd180','#c3e098'],330,8); }
    for(let i=0;i<20;i++) busch(i*52+wuerfel()*30,u+6,46+wuerfel()*20,56+wuerfel()*40,['#5a8845','#70a053','#88b665','#a3ca7a','#badb90'],150,7);
    for(let i=0;i<120;i++) kreis(wuerfel()*W,u-20-wuerfel()*70,2.5+wuerfel()*2,['#f9c4d2','#fff4d6','#ffffff'][i%3]); });
  // 3: ferne Baumreihe, weich und bläulich
  band(3,u=>{ const g=c.createLinearGradient(0,u-120,0,u); g.addColorStop(0,'#b9d8ae'); g.addColorStop(1,'#a3cb8b'); c.fillStyle=g; c.beginPath(); c.moveTo(0,u); for(let x=0;x<=W;x+=8) c.lineTo(x,u-86-Math.sin(x/W*Math.PI*2)*22-Math.sin(x/W*Math.PI*6+1)*8); c.lineTo(W,u); c.fill();
    const haupt=c, q=document.createElement('canvas'); q.width=W+32; q.height=H; c=q.getContext('2d'); c.translate(16,0);      // erst alle Blätter auf ein eigenes Blatt, dann einmal weichzeichnen: jedes einzeln dauerte beim Start zwei Sekunden
    for(let i=0;i<26;i++) busch(i*40+wuerfel()*26,u-60,36+wuerfel()*20,60+wuerfel()*74,['#8fbb84','#9fc892','#b0d4a0','#c2dfb0'],70,13); c=haupt; c.filter='blur(2px)'; c.drawImage(q,-16,0); c.filter='none'; });
});
atlas.generateMipmaps=false; atlas.minFilter=THREE.LinearFilter; atlas.wrapS=THREE.RepeatWrapping;

const VS=`varying vec3 vP; varying vec3 vC; varying vec2 vU; void main(){ vP=position; vU=uv; vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
/* lokal: x entlang der Wand, y hoch, -z nach draußen */
export function ausblick(w,h,versatz=0,yMitte=1.7){
  const m=new THREE.ShaderMaterial({uniforms:{uA:{value:atlas},uZeit:zeit,uO:{value:new THREE.Vector2(versatz,yMitte)}}, vertexShader:VS, fragmentShader:`uniform sampler2D uA; uniform float uZeit; uniform vec2 uO; varying vec3 vP; varying vec3 vC; varying vec2 vU;
    float hz(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ra(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); } float wo(vec2 p){ return ra(p)*.5+ra(p*2.1+7.)*.3+ra(p*4.3+3.)*.2; }
    const float G=-.35;
    vec4 lage(vec3 o,vec3 d,float s,float breit,float hoch,float band,float weh){ float t=(s-o.z)/d.z; vec2 q=o.xy+d.xy*t; float v=(q.y-G)/hoch; if(v<0.||v>.995||t<0.) return vec4(0.); q.x+=sin(uZeit*.9+q.x*1.7+s)*weh*v*v; vec4 c=texture2D(uA,vec2(q.x/breit,1.-(band+1.-v*.992-.004)/4.)); return c; }
    void main(){ vec3 o=vC+vec3(uO.x,uO.y,0.), p=vP+vec3(uO.x,uO.y,0.), d=normalize(p-o); 
      float hoehe=d.y; vec3 c=mix(vec3(.86,.94,.97),vec3(.50,.74,.92),smoothstep(-.02,.55,hoehe)); 
      vec2 w=d.xz/max(d.y+.22,.05); float wk=smoothstep(.50,.74,wo(w*.55+vec2(uZeit*.006,2.))); c=mix(c,vec3(1.,.995,.98),wk*.92*smoothstep(-.05,.10,hoehe));
      vec4 f=lage(o,d,-19.,15.,5.4,3.,.0); c=mix(c,mix(f.rgb,vec3(.86,.93,.90),.22),f.a);
      if(d.y<0.){ float t=(G-o.y)/d.y; vec3 q=o+d*t; if(q.z<0. && q.z>-19.){ float n=wo(q.xz*vec2(2.2,3.)), fe=hz(floor(q.xz*46.)); vec3 g=mix(vec3(.52,.70,.34),vec3(.70,.83,.46),n); g*=.93+.12*fe; float st_=ra(q.xz*9.); g=mix(g,vec3(1.,1.,.94),step(.955,hz(floor(q.xz*7.5)))*smoothstep(.25,.1,length(fract(q.xz*7.5)-.5))*.9); g=mix(g,vec3(.82,.90,.74),smoothstep(-4.,-19.,q.z)*.6); g*=mix(.72,1.,smoothstep(-.3,-1.6,q.z)); c=g; } }
      f=lage(o,d,-9.5,9.,3.3,2.,.05); c=mix(c,mix(f.rgb*1.04,vec3(.86,.93,.88),.07),f.a);
      f=lage(o,d,-5.6,5.4,1.25,1.,.0); c=mix(c,f.rgb,f.a);
      f=lage(o+vec3(1.3,0.,0.),d,-5.0,5.2,.92,0.,.03); c=mix(c,f.rgb,f.a);
      // Schmetterling
      for(int i=0;i<2;i++){ float k=float(i); vec2 z=vec2(sin(uZeit*.23+k*2.4)*2.6+sin(uZeit*.61+k)*.6+uO.x,.62+.35*sin(uZeit*.47+k*1.7)+.12*sin(uZeit*2.1+k)); float t=(-3.2-k*.9-o.z)/d.z; vec2 q=(o.xy+d.xy*t-z)/.095; float fl=.35+.65*abs(sin(uZeit*9.+k)); q.x/=fl; float a=smoothstep(1.,.8,length((vec2(abs(q.x),q.y)-vec2(.55,.25))/vec2(.55,.62)))+smoothstep(1.,.8,length((vec2(abs(q.x),q.y)-vec2(.42,-.45))/vec2(.40,.42))); c=mix(c,i==0?vec3(1.,.82,.45):vec3(.98,.97,1.),clamp(a,0.,1.)); }
      f=lage(o,d,-1.5,4.2,1.02,0.,.045); c=mix(c,f.rgb,f.a);
      // Glas: ein Hauch Spiegelung, oben etwas heller
      float sp=smoothstep(.0,.06,abs(fract((vU.x*1.1+vU.y*.7)*.8+.25+(vC.x)*.02)-.5)-.36); c+=vec3(1.,.98,.94)*(.035+.07*sp*smoothstep(.2,1.,vU.y)); c=mix(c,vec3(1.,.97,.90),.05);
      gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`});
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); }

/* Rund ums Haus: Wiese, Blumen, Zaun, Büsche, Bäume, Himmel. Ein einziges Bild, das nur dort gerechnet wird, wo kein Zimmer ist */
export function draussen(){
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0, 3,-1,0, -1,3,0]),3));
  const m=new THREE.ShaderMaterial({depthWrite:false, uniforms:{uA:{value:atlas},uZeit:zeit,uHaus:{value:new THREE.Vector2(4.8,4.1)}}, vertexShader:`varying vec3 vD; void main(){ vec4 v=inverse(projectionMatrix)*vec4(position.xy,1.,1.); vD=(inverse(viewMatrix)*vec4(v.xyz/v.w,0.)).xyz; gl_Position=vec4(position.xy,.99999,1.); }`,
    fragmentShader:`uniform sampler2D uA; uniform float uZeit; uniform vec2 uHaus; varying vec3 vD;
    float hz(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ra(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); } float wo(vec2 p){ return ra(p)*.5+ra(p*2.1+7.)*.3+ra(p*4.3+3.)*.2; }
    const float G=-.16;
    // Kulisse als Kasten ums Haus: hintere Wand, von innen gesehen
    vec4 ring(vec3 o,vec3 d,float s,float breit,float hoch,float band,float weh){ vec2 b=uHaus+s, t2=(sign(d.xz)*b-o.xz)/d.xz; float t=min(t2.x,t2.y); if(t<0.) return vec4(0.); vec3 q=o+d*t; if(abs(q.x)>b.x+.01||abs(q.z)>b.y+.01) return vec4(0.); float v=(q.y-G)/hoch; if(v<0.||v>.995) return vec4(0.);
      float u=t2.x<t2.y?q.z*sign(d.x)+40.:q.x*-sign(d.z); u+=s*.37+sin(uZeit*.9+u*1.7+s)*weh*v*v; vec4 c=texture2D(uA,vec2(u/breit,1.-(band+1.-v*.992-.004)/4.)); return c; }
    void main(){ vec3 o=cameraPosition, d=normalize(vD); vec3 c=mix(vec3(.90,.95,.95),vec3(.56,.78,.93),smoothstep(-.02,.50,d.y));
      vec2 w=d.xz/max(d.y+.22,.05); float wk=smoothstep(.50,.74,wo(w*.55+vec2(uZeit*.006,2.))); c=mix(c,vec3(1.,.995,.98),wk*.92*smoothstep(-.05,.10,d.y));
      vec4 f=ring(o,d,17.,15.,6.2,3.,.0); c=mix(c,mix(f.rgb,vec3(.88,.94,.90),.24),f.a);
      if(d.y<0.){ float t=(G-o.y)/d.y; vec3 q=o+d*t; vec2 a=abs(q.xz)-uHaus; float ab=length(max(a,0.))+min(max(a.x,a.y),0.); if(max(a.x,a.y)<17.){ float n=wo(q.xz*.8), k=wo(q.xz*vec2(3.1,2.7)+5.), naeh=smoothstep(26.,9.,t); vec3 g=mix(vec3(.50,.68,.33),vec3(.69,.82,.45),n*.65+k*.35);
          float halm=ra(q.xz*vec2(31.,23.))*.6+ra(q.xz*vec2(13.,17.)+3.)*.4; g*=mix(1.,.86+.26*halm,naeh);
          vec2 z=floor(q.xz*2.6), r=vec2(hz(z),hz(z+7.3)); float l=length(fract(q.xz*2.6)-.25-.5*r), gr=.10+.05*r.y; float da=step(.80,hz(z+3.1))*smoothstep(.35,.62,wo(q.xz*.35+9.)+.12); float bl=.72+.28*cos(atan(fract(q.x*2.6)-.25-.5*r.x,fract(q.z*2.6)-.25-.5*r.y)*5.); vec3 bf=r.x<.45?vec3(1.,.99,.94):r.x<.72?vec3(.98,.72,.78):vec3(.99,.84,.45); g=mix(g,g*.80,da*smoothstep(gr*1.9,gr,l)*.7); g=mix(g,bf,da*smoothstep(gr*bl+.02,gr*bl-.01,l)); g=mix(g,vec3(.96,.76,.30),da*smoothstep(gr*.36,gr*.26,l)*step(r.x,.72));
          // Trittsteine von der Haustür zum Zaun, Beet und Schatten am Haus
          vec2 st_=vec2(q.x+.10+.16*sin(q.z*1.3),q.z+uHaus.y); if(st_.y<-.35&&st_.y>-6.2){ float i=floor(st_.y/.78), e=length((vec2(st_.x+(hz(vec2(i,2.))-.5)*.22,(fract(st_.y/.78)-.5)*.78))/vec2(.46,.31))+.10*(ra(q.xz*4.)-.5); vec3 s=mix(vec3(.80,.76,.69),vec3(.90,.87,.80),k); g=mix(g,g*.70,smoothstep(1.22,1.0,e)); g=mix(g,s*(.92+.12*halm),smoothstep(1.02,.95,e)); }
          g*=mix(.50,1.,smoothstep(-.02,1.0,ab)); g*=mix(.82,1.,smoothstep(.0,2.6,length(max(vec2(q.x-uHaus.x*.2,q.z+uHaus.y*.1)*vec2(1.,1.)-uHaus,0.)))); g=mix(g,vec3(.84,.91,.76),smoothstep(7.,17.,max(a.x,a.y))*.55); c=g; } }
      f=ring(o,d,8.6,9.,3.5,2.,.05); c=mix(c,mix(f.rgb*1.03,vec3(.88,.94,.88),.08),f.a);
      f=ring(o,d,5.9,5.4,1.25,1.,.0); c=mix(c,f.rgb,f.a);
      f=ring(o,d,5.5,5.2,.86,0.,.03); c=mix(c,f.rgb,f.a);
      c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.10); c=mix(c,vec3(.95,.95,.86),.09);      // etwas zurückgenommen, damit das Zimmer im Mittelpunkt bleibt
      gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`});
  const n=new THREE.Mesh(g,m); n.frustumCulled=false; n.renderOrder=0.5; n.haus=(B,T)=>m.uniforms.uHaus.value.set(B+0.21,T+0.21); return n; }

/* Blick durch einen offenen Durchgang ins Nachbarzimmer: Boden, Wände und ein helles Fenster hinten, mit echter Tiefe */
export function durchblick(w,h,{wand='#f3e8d6',boden='#b98455',sockel='#a9bd9c',fliesen=0}={}){
  const f=x=>{ const c=new THREE.Color(x).convertLinearToSRGB(); return new THREE.Vector3(c.r,c.g,c.b); };
  const m=new THREE.ShaderMaterial({depthWrite:false, uniforms:{uW:{value:f(wand)},uB:{value:f(boden)},uS:{value:f(sockel)},uF:{value:fliesen}}, vertexShader:VS, fragmentShader:`uniform vec3 uW,uB,uS; uniform float uF; varying vec3 vP; varying vec3 vC; varying vec2 vU; const float H=${(h/2).toFixed(3)}; float ril(float x){ float w=fwidth(x*8.); return 1.-.16*smoothstep(.5-max(.06,w),.5,abs(fract(x*8.)-.5))*clamp(.22/max(w,.001),0.,1.); }
    void main(){ vec3 o=vC,p=vP,d=normalize(p-o); o.y+=H; float best=1e9; vec3 c=vec3(0.); vec3 q;
      float t=(-3.4-o.z)/d.z; if(t>0.){ best=t; q=o+d*t; float fen=step(abs(q.x-.5),.62)*step(abs(q.y-1.75),.62), spr=step(.05,abs(q.x-.5))*step(.05,abs(q.y-1.9)); c=q.y<.95?uS*ril(q.x):uW; c=mix(c,q.y<.12?vec3(.62,.42,.26):c,1.); float ra_=step(abs(q.x-.5),.72)*step(abs(q.y-1.75),.72); c=mix(c,vec3(.68,.45,.27),ra_); c=mix(c,vec3(.93,.98,.95),fen*spr); c*=mix(.82,1.,smoothstep(0.,1.4,q.y)); }
      for(int i=0;i<2;i++){ float s=i==0?-1.:1.; t=(s*2.0-o.x)/d.x; if(t>0.&&t<best){ q=o+d*t; if(q.z<0.){ best=t; c=(q.y<.95?uS*ril(q.z):uW)*(i==0?.86:.94); } } }
      t=-o.y/d.y; if(t>0.&&t<best){ q=o+d*t; best=t; vec2 k=uF>.5?abs(fract(q.xz*1.8)-.5):vec2(abs(fract(q.x*5.)-.5),abs(fract(q.z*.9+floor(q.x*5.)*.37)-.5)); float fu=smoothstep(.5,.46,max(k.x,k.y)); c=uB*(.80+.20*fu); c=mix(c,c*vec3(1.35,1.28,1.12),smoothstep(1.2,.2,length((q.xz-vec2(.4,-2.1))*vec2(1.,.7)))); }
      c*=mix(.74,1.,smoothstep(0.,1.6,-(o+d*best).z)); gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); p.renderOrder=1; return p; }   // danach erst der Hund: so sieht man ihn im Nachbarzimmer

/* Der Park hinter der Bühne (buehne.js): weite Wiese, Büsche und Bäume, Himmel. Ein Bild über den ganzen Schirm, gerechnet wie draussen() */
export function park(boden=-0.55){
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0, 3,-1,0, -1,3,0]),3));
  const m=new THREE.ShaderMaterial({depthWrite:false, uniforms:{uA:{value:atlas},uZeit:zeit}, vertexShader:`varying vec3 vD; void main(){ vec4 v=inverse(projectionMatrix)*vec4(position.xy,1.,1.); vD=(inverse(viewMatrix)*vec4(v.xyz/v.w,0.)).xyz; gl_Position=vec4(position.xy,.99999,1.); }`,
    fragmentShader:`uniform sampler2D uA; uniform float uZeit; varying vec3 vD; const float G=${boden.toFixed(3)};
    float hz(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ra(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); } float wo(vec2 p){ return ra(p)*.5+ra(p*2.1+7.)*.3+ra(p*4.3+3.)*.2; }
    vec4 ring(vec3 o,vec3 d,float r,float breit,float hoch,float band,float weh){ float a=dot(d.xz,d.xz), b=dot(o.xz,d.xz), t=(-b+sqrt(max(0.,b*b-a*(dot(o.xz,o.xz)-r*r))))/a; vec3 q=o+d*t; float v=(q.y-G)/hoch; if(v<0.||v>.995) return vec4(0.); float u=atan(q.x,-q.z)*r+sin(uZeit*.9+q.x*1.7)*weh*v*v; vec2 p=vec2(u/breit,1.-(band+1.-clamp(v,.02,.98)*.992-.004)/4.); vec4 s=vec4(0.); for(int i=0;i<6;i++){ float w=float(i)*1.047+.3; s+=texture2D(uA,p+vec2(cos(w),sin(w))*vec2(.0052,.0040)*(i%2==0?1.:.55)); } return s/6.; }
    void main(){ vec3 o=cameraPosition, d=normalize(vD); vec3 c=mix(vec3(.88,.94,.96),vec3(.55,.77,.93),smoothstep(-.02,.50,d.y));
      vec2 w=d.xz/max(d.y+.22,.05); float wk=smoothstep(.50,.74,wo(w*.55+vec2(uZeit*.006,2.))); c=mix(c,vec3(1.,.995,.98),wk*.92*smoothstep(-.05,.10,d.y));
      vec4 f=ring(o,d,30.,26.,12.5,3.,.0); c=mix(c,mix(f.rgb*vec3(.70,.78,.66)/max(f.a,.2)*max(f.a,.2),vec3(.80,.88,.84),.30),f.a);
      if(d.y<0.){ float t=(G-o.y)/d.y; vec3 q=o+d*t; float ab=length(q.xz); if(ab<30.){ float n=wo(q.xz*.5), k=wo(q.xz*vec2(3.1,2.7)+5.), naeh=smoothstep(22.,6.,t); vec3 g=mix(vec3(.36,.50,.22),vec3(.56,.68,.34),n*.7+k*.3); float halm=ra(q.xz*vec2(37.,21.))*.6+ra(q.xz*vec2(15.,19.)+3.)*.4; g*=mix(1.,.80+.36*halm,naeh);
          vec2 z=floor(q.xz*2.2), r=vec2(hz(z),hz(z+7.3)); float l=length(fract(q.xz*2.2)-.25-.5*r), da=step(.86,hz(z+3.1))*smoothstep(3.4,4.4,ab); g=mix(g,r.x<.5?vec3(1.,.99,.94):r.x<.78?vec3(.99,.86,.47):vec3(.95,.72,.80),da*smoothstep(.10,.07,l));
          g*=mix(1.,.74,smoothstep(.42,.60,wo(q.xz*.33+vec2(3.,1.)))*.5); vec2 h=abs(q.xz-vec2(0.,-.1))-vec2(3.35,1.95); g*=mix(.52,1.,smoothstep(-.05,.9,length(max(h,0.)))); g=mix(g,vec3(.80,.89,.72),smoothstep(9.,30.,ab)*.55); c=g; } }
      f=ring(o,d,17.,17.,6.4,2.,.05); c=mix(c,mix(f.rgb*vec3(.66,.70,.52),vec3(.78,.85,.74),.16),f.a);
      f=ring(o+vec3(2.3,0.,0.),d,12.5,12.,2.5,2.,.03); c=mix(c,f.rgb*vec3(.55,.60,.42),f.a);
      c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.10);
      gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`});
  const n=new THREE.Mesh(g,m); n.frustumCulled=false; n.renderOrder=-1; return n; }

/* Der Himmel überm Spaziergang (landschaft.js): Wolken, dahinter Bäume am Horizont. Ein Bild über den ganzen Schirm, das nur von der Blickrichtung abhängt, darum passt es überall auf dem Weg */
export function himmel(abend={value:0}){
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0, 3,-1,0, -1,3,0]),3));
  const m=new THREE.ShaderMaterial({depthWrite:false, uniforms:{uA:{value:atlas},uZeit:zeit,uAbend:abend}, vertexShader:`varying vec3 vD; void main(){ vec4 v=inverse(projectionMatrix)*vec4(position.xy,1.,1.); vD=(inverse(viewMatrix)*vec4(v.xyz/v.w,0.)).xyz; gl_Position=vec4(position.xy,.99999,1.); }`,
    fragmentShader:`uniform sampler2D uA; uniform float uZeit,uAbend; varying vec3 vD;
    float hz(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ra(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); } float wo(vec2 p){ return ra(p)*.5+ra(p*2.1+7.)*.3+ra(p*4.3+3.)*.2; }
    vec4 ring(float a,float e,float unten,float hoch,float mal,float band){ float v=(e-unten)/hoch; if(v<0.) return vec4(0.); if(v>.995) return vec4(0.); return texture2D(uA,vec2(a*mal,1.-(band+1.-v*.992-.004)/4.)); }
    void main(){ vec3 d=normalize(vD); float a=atan(d.x,-d.z)/6.2831853, e=d.y/max(.05,length(d.xz)); vec3 c=mix(vec3(.90,.95,.95),vec3(.56,.78,.93),smoothstep(-.05,.50,d.y));
      vec2 w=d.xz/max(d.y+.22,.05); float wk=smoothstep(.50,.74,wo(w*.55+vec2(uZeit*.006,2.))); c=mix(c,vec3(1.,.995,.98),wk*.92*smoothstep(-.05,.10,d.y));
      c=mix(c,mix(vec3(.99,.82,.66),vec3(.62,.60,.80),smoothstep(-.02,.55,d.y))*(1.+.10*wk),uAbend*.85);
      vec4 f=ring(a,e,-.13,.27,9.,3.); c=mix(c,mix(f.rgb,vec3(.86,.93,.88),.30)*mix(vec3(1.),vec3(.78,.63,.80),uAbend),f.a);
      f=ring(a+.013,e,-.17,.19,14.,2.); c=mix(c,mix(f.rgb,vec3(.84,.91,.80),.26)*mix(vec3(1.),vec3(.78,.63,.80),uAbend),f.a);
      if(e<-.10) c=mix(c,vec3(.74,.84,.62),smoothstep(-.10,-.16,e));
      c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.08);
      gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`});
  const n=new THREE.Mesh(g,m); n.frustumCulled=false; n.renderOrder=-1; return n; }
