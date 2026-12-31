// Was aus dem Spezial-Spielzeug kommt (Paket 8): Seifenblasen und Glitzer. Beides je ein einziges Netz, und erst da, wenn man es braucht.
import * as THREE from 'three';
import {kugel,zeit} from './bau.js';

const zufall=(a,b)=>a+Math.random()*(b-a);

/* Seifenblasen: Sie steigen aus dem Ring, treiben ein paar Sekunden so hoch, dass ein Hund hinkommt, und platzen dann oder an seiner Nase.
   eltern: Gruppe im Raum · fest(x,z): dort steht etwas, da prallen sie ab (sind sie schon darüber, treiben sie weiter) */
export function seifenblasen(){
  const N=24, L=[]; let netz=null, neu=0, takt=0, quelle=null, t=0; const M=new THREE.Matrix4();
  function bau(){ const m=new THREE.ShaderMaterial({transparent:true, depthWrite:false, uniforms:{uZeit:zeit}, vertexShader:`varying vec3 vN,vV; varying float vS; void main(){ vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vN=normalize(normalMatrix*mat3(instanceMatrix)*normal); vV=normalize(-p.xyz); vS=fract(float(gl_InstanceID)*.381); gl_Position=projectionMatrix*p; }`,
      fragmentShader:`uniform float uZeit; varying vec3 vN,vV; varying float vS; void main(){ vec3 n=normalize(vN); float f=1.-abs(dot(n,normalize(vV))); vec3 c=.62+.38*cos(6.2832*(f*1.25+n.y*.30+vS+uZeit*.10+vec3(0.,.33,.67)));
        float l=smoothstep(.955,.985,dot(n,normalize(vec3(-.45,.60,.66))))+.55*smoothstep(.965,.99,dot(n,normalize(vec3(.50,-.55,.67)))); gl_FragColor=vec4(mix(c,vec3(1.),.18+l),clamp(.15+.85*f*f+l*.85,0.,1.)); }`});
    netz=new THREE.InstancedMesh(kugel(1,18,12),m,N); netz.frustumCulled=false; netz.renderOrder=4; netz.userData.bleibt=true; netz.name='seifenblasen'; netz.count=0; }
  const S={get da(){ return L.some(b=>!b.weg&&b.alt>0.35)||neu>0; }, liste:L,
    /* n Blasen aus dem Ring (von) in Richtung w */
    puste(eltern,von,w,n=7,fest=()=>false){ netz??(bau()); if(netz.parent!==eltern) eltern.add(netz); quelle={von,w,fest}; neu=Math.min(N-L.length,n); takt=0; },
    /* die nächste, an die er herankommt */
    naechste(p,geht=()=>true){ let best=null, bd=1e9; for(const b of L){ if(b.weg||b.alt<0.5) continue; const d=Math.hypot(b.x-p.x,b.z-p.z)+b.y*0.5; if(d<bd&&geht(b.x,b.z)){ bd=d; best=b; } } return best; },
    platzt(b){ if(b.weg) return; b.weg=1e-3; },
    leer(){ L.length=0; neu=0; if(netz) netz.count=0; },
    schritt(dt){ if(!netz||(!L.length&&!neu&&!netz.count)) return; t+=dt; if(neu>0&&(takt-=dt)<=0){ takt=zufall(0.09,0.20); neu--; const {von:v,w}=quelle, a=w+zufall(-0.35,0.35), q=zufall(0.8,1.7); L.push({x:v.x,y:v.y,z:v.z,vx:Math.sin(a)*q,vz:Math.cos(a)*q,ziel:zufall(0.50,0.92),r:zufall(0.036,0.088),alt:0,ende:zufall(6,10),p:Math.random()*6.28,weg:0,fest:quelle.fest}); }
      for(let i=L.length-1;i>=0;i--){ const b=L[i]; b.alt+=dt; if(b.alt>b.ende&&!b.weg) b.weg=1e-3; if(b.weg&&(b.weg+=dt/0.09)>1){ L.splice(i,1); continue; } const f=Math.exp(-dt*0.9); b.vx*=f; b.vz*=f; const x=b.x+(b.vx+Math.sin(t*0.9+b.p)*0.07)*dt, z=b.z+(b.vz+Math.cos(t*0.8+b.p)*0.07)*dt; if(b.fest(x,z)&&!b.fest(b.x,b.z)){ b.vx*=-0.4; b.vz*=-0.4; } else { b.x=x; b.z=z; } b.y+=((b.ziel-b.y)*0.55+Math.sin(t*1.7+b.p)*0.05)*dt; }
      netz.count=L.length; L.forEach((b,i)=>{ const k=b.r*Math.min(1,b.alt*5)*(b.weg?1+b.weg*0.5:1), q=0.05*Math.sin(t*5+b.p)*Math.exp(-b.alt*0.4); M.makeScale(k*(1+q),k*(1-q),k*(1+q)); M.setPosition(b.x,b.y,b.z); netz.setMatrixAt(i,M); }); netz.instanceMatrix.needsUpdate=true; netz.visible=L.length>0; }};
  return S; }

/* Glitzer hinter dem Regenbogen-Prisma her */
export function glitzer(){
  const N=90, p=new Float32Array(N*3), a=new Float32Array(N*3), L=Array.from({length:N},()=>({t:9})); let netz=null, i=0, an=0;
  function bau(){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('aT',new THREE.BufferAttribute(a,3)); netz=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true, depthWrite:false, uniforms:{uZeit:zeit}, vertexShader:`attribute vec3 aT; uniform float uZeit; varying vec3 vC; varying float vA; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); float f=.55+.45*sin(uZeit*14.+aT.y*40.); vA=(1.-aT.x)*step(aT.x,1.); vC=mix(vec3(1.),.65+.35*cos(6.2832*(aT.y+vec3(0.,.33,.67))),.75); gl_PointSize=vA*f*aT.z*projectionMatrix[1][1]*620./-q.z; gl_Position=vA>0.?projectionMatrix*q:vec4(2.,2.,2.,1.); }`,
      fragmentShader:`varying vec3 vC; varying float vA; void main(){ vec2 u=abs(gl_PointCoord-.5)*2.; float s=1.-smoothstep(0.,.34,u.x*u.y*9.+max(u.x,u.y)*.34); if(s<.02) discard; gl_FragColor=vec4(vC,s*min(1.,vA*2.)); }`})); netz.frustumCulled=false; netz.renderOrder=4; netz.userData.bleibt=true; netz.name='glitzer'; }
  return {neu(eltern,x,y,z,n=1,weit=0.05){ netz??(bau()); if(netz.parent!==eltern) eltern.add(netz); for(let k=0;k<n;k++){ const q=L[i=(i+1)%N]; Object.assign(q,{t:0,T:zufall(0.7,1.5),x:x+zufall(-weit,weit),y:y+zufall(-weit,weit)*0.4,z:z+zufall(-weit,weit),vx:zufall(-0.2,0.2)*(1+weit*4),vy:zufall(-0.05,0.25)*(1+weit*4),vz:zufall(-0.2,0.2)*(1+weit*4)}); a[i*3+1]=Math.random(); a[i*3+2]=zufall(0.030,0.065); } an=1.6; netz.visible=true; },
    schritt(dt){ if(!netz||an<=0) return; an-=dt; L.forEach((q,k)=>{ if(q.t<1){ q.t+=dt/q.T; q.vy-=0.45*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; p[k*3]=q.x; p[k*3+1]=q.y; p[k*3+2]=q.z; } a[k*3]=q.t; }); netz.geometry.attributes.position.needsUpdate=netz.geometry.attributes.aT.needsUpdate=true; if(an<=0) netz.visible=false; }}; }
