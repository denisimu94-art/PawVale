// Das Fell als Fläche: wo ist es eingeseift, wo nass, wo schon sauber gespült? Dazu die Schaumblasen auf dem Hund und die Tropfen.
// Gerechnet wird an den Tastpunkten aus streicheln.js, sie hängen an den Knochen. Die Ecken des Netzes bekommen davon ihren Wert (Attribut `pflege`, gemalt wird in hund.js).
import * as THREE from 'three';
import {kugel} from './bau.js';

const klemm=v=>Math.max(0,Math.min(1,v)), W=k=>Math.abs((Math.sin(k*91.7+3)*43758.5)%1);      // W: Zufall, der immer gleich ausfällt
const TROCKNET=170;      // Sekunden, bis er nach dem Bad wieder trocken ist

export function fellPflege(welpe, punkte, szene){
  const netz=welpe.netz, g=netz.geometry, N=punkte.length, pos=g.attributes.position, nor=g.attributes.normal, si=g.attributes.skinIndex, sw=g.attributes.skinWeight, zeigt=g.attributes.pflege, U=welpe.fell;
  const p0=new Float32Array(N*3), n0=new Float32Array(N*3), p=new Float32Array(N*3), n=new Float32Array(N*3), kn=new Uint8Array(N*4), kw=new Float32Array(N*4), schaum=new Float32Array(N), nass=new Float32Array(N), rein=new Float32Array(N);
  punkte.forEach((q,i)=>{ for(let k=0;k<3;k++){ p0[i*3+k]=pos.getComponent(q.i,k); n0[i*3+k]=nor.getComponent(q.i,k); } let s=0; for(let k=0;k<4;k++){ kn[i*4+k]=si.getComponent(q.i,k); s+=kw[i*4+k]=sw.getComponent(q.i,k); } for(let k=0;k<4;k++) kw[i*4+k]/=s||1; });
  const gesicht=i=>/head|chin/.test(punkte[i].zone)&&p0[i*3+2]>0.13&&p0[i*3+1]<0.435;      // Augen, Nase, Maul: da kommt kein Schaum hin

  /* ---------- wo die Punkte gerade sind (p) und wohin das Fell dort zeigt (n), beides in der Welt ---------- */
  function lage(){ welpe.objekt.updateMatrixWorld(true); netz.skeleton.update(); const B=netz.skeleton.boneMatrices;
    for(let i=0;i<N;i++){ const a=i*3, x=p0[a], y=p0[a+1], z=p0[a+2], u=n0[a], v=n0[a+1], w=n0[a+2]; let X=0,Y=0,Z=0,Q=0,R=0,S=0;
      for(let k=0;k<4;k++){ const g_=kw[i*4+k]; if(g_<0.004) continue; const m=kn[i*4+k]*16; X+=g_*(B[m]*x+B[m+4]*y+B[m+8]*z+B[m+12]); Y+=g_*(B[m+1]*x+B[m+5]*y+B[m+9]*z+B[m+13]); Z+=g_*(B[m+2]*x+B[m+6]*y+B[m+10]*z+B[m+14]); Q+=g_*(B[m]*u+B[m+4]*v+B[m+8]*w); R+=g_*(B[m+1]*u+B[m+5]*v+B[m+9]*w); S+=g_*(B[m+2]*u+B[m+6]*v+B[m+10]*w); }
      const l=Math.hypot(Q,R,S)||1; p[a]=X; p[a+1]=Y; p[a+2]=Z; n[a]=Q/l; n[a+1]=R/l; n[a+2]=S/l; } }
  /* der Punkt unter dem Finger, -1 = daneben */
  function trifft({origin:o,direction:r}, weit=0.036){ let best=-1, bd=1e9; for(let i=0;i<N;i++){ const a=i*3, x=p[a]-o.x, y=p[a+1]-o.y, z=p[a+2]-o.z, t=x*r.x+y*r.y+z*r.z; if(t<0.05) continue; const q=x*x+y*y+z*z-t*t; if(q>weit*weit) continue; const d=t+Math.sqrt(Math.max(0,q))*1.5; if(d<bd){ bd=d; best=i; } } return best; }
  /* alle Punkte rund um Punkt k: f(i, Nähe 0..1), nur auf derselben Seite des Körpers */
  function rundum(k, R, f){ const a=k*3; for(let i=0;i<N;i++){ const b=i*3, d=Math.hypot(p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]); if(d<R&&n[b]*n[a]+n[b+1]*n[a+1]+n[b+2]*n[a+2]>-0.2) f(i,1-d/R,p[a+1]-p[b+1]); } }

  /* ---------- Ecken des Netzes: jede mischt die nächsten Tastpunkte. Wird erst beim ersten Baden ausgerechnet ---------- */
  let nk=null, nw=null, frisch=false;
  function nachbarn(){ const G=0.021, R=0.034, key=(x,y,z)=>((x+40)*128+(y+8))*128+z+40, topf=new Map(), c=v=>Math.round(v/G), V=pos.count, fa=g.attributes.farbe; nk=new Uint16Array(V*4); nw=new Float32Array(V*4);
    for(let i=0;i<N;i++){ const k=key(c(p0[i*3]),c(p0[i*3+1]),c(p0[i*3+2])); topf.get(k)?.push(i)??topf.set(k,[i]); }
    for(let e=0;e<V;e++){ if(fa.getW(e)>0.89) continue; const x=pos.getX(e), y=pos.getY(e), z=pos.getZ(e), a=c(x), b=c(y), d=c(z), l=[];
      for(let i=-2;i<3;i++) for(let j=-2;j<3;j++) for(let k=-2;k<3;k++) for(const q of topf.get(key(a+i,b+j,d+k))??[]){ const r=Math.hypot(p0[q*3]-x,p0[q*3+1]-y,p0[q*3+2]-z); if(r<R){ const w=(1-r/R)**2*Math.max(0.02,n0[q*3]*nor.getX(e)+n0[q*3+1]*nor.getY(e)+n0[q*3+2]*nor.getZ(e)); l.push([w,q]); } }
      l.sort((s,t)=>t[0]-s[0]); let s=0; for(let k=0;k<4&&k<l.length;k++) s+=l[k][0]; for(let k=0;k<4&&k<l.length;k++){ nk[e*4+k]=l[k][1]; nw[e*4+k]=l[k][0]/s; } } }
  function male(){ if(!frisch) return; frisch=false; if(!nk) nachbarn(); const A=zeigt.array; for(let e=0,j=0;j<nk.length;e++,j+=4){ let s=0,w=0,r=0; for(let k=j;k<j+4;k++){ const g_=nw[k]; if(!g_) break; const i=nk[k]; s+=g_*schaum[i]; w+=g_*nass[i]; r+=g_*rein[i]; } A[j]=klemm(s)*255; A[j+1]=klemm(w)*255; A[j+2]=klemm(r)*255; } zeigt.needsUpdate=true; }

  /* ---------- Schaumblasen auf dem Fell: die großen rund, die kleinen einfacher, also zwei Draw Calls. Gleicher Schaum wie in der Wanne ---------- */
  const da=[...Array(N).keys()].filter(i=>!gesicht(i)), M=new THREE.Matrix4(), weiss=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.42,emissive:0xdfeef2,emissiveIntensity:0.12});
  const gross=da.map(i=>W(i)<0.34?0.021+0.012*W(i+900):0.010+0.008*W(i+900)), fluse=da.map(i=>[W(i+31)-0.5,W(i+67)-0.5,W(i+113)-0.5]);
  const reihe=new Array(da.length), blasen=[[14,10,true],[7,5,false]].map(([a,b,g])=>{ const l=da.map((_,j)=>j).filter(j=>gross[j]>0.0205===g); l.forEach((j,k)=>{ reihe[j]=[g?0:1,k]; }); const m=new THREE.InstancedMesh(kugel(1,a,b),weiss,l.length); m.frustumCulled=false; m.visible=false; szene.add(m); return m; });
  function blasenZeigen(t){ let an=false; da.forEach((i,j)=>{ const f=schaum[i], a=i*3, k=f>0.03?gross[j]*Math.min(1,f*1.25)*(1+0.05*Math.sin(t*1.4+i)):0.0001, h=k*0.55-0.004; an||=f>0.03; const [x,y,z]=fluse[j]; M.makeScale(k,k*0.86,k); M.setPosition(p[a]+n[a]*h+x*0.016,p[a+1]+n[a+1]*h+y*0.016,p[a+2]+n[a+2]*h+z*0.016); const [m,q]=reihe[j]; blasen[m].setMatrixAt(q,M); }); for(const m of blasen){ m.visible=an; m.instanceMatrix.needsUpdate=true; } }

  /* ---------- Tropfen und Schaumflocken, die fliegen: ein Draw Call ---------- */
  const T=260, tp=new Float32Array(T*3), ta=new Float32Array(T*3), fl=Array.from({length:T},()=>({t:9,T:1,v:new THREE.Vector3(),o:new THREE.Vector3()})), tg=new THREE.BufferGeometry(); let naechst=0; tg.setAttribute('position',new THREE.BufferAttribute(tp,3)); tg.setAttribute('a',new THREE.BufferAttribute(ta,3));
  const tropfen=new THREE.Points(tg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uHoch:{value:800}},
    vertexShader:'attribute vec3 a; varying vec2 v; uniform float uHoch; void main(){ v=a.yz; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=a.x*uHoch*projectionMatrix[1][1]*.5/max(.1,-m.z); }',
    fragmentShader:'varying vec2 v; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q); if(d>.5) discard; float rand=smoothstep(.20,.46,d), k=smoothstep(.5,.43,d), licht=smoothstep(.17,.03,length(q-vec2(-.13,-.15))); vec3 w=mix(vec3(.82,.94,.98),vec3(.60,.80,.87),rand)+licht*.5, s=mix(vec3(1.),vec3(.82,.88,.92),smoothstep(.1,.5,d+q.y*.4)); float al=k*v.x*mix(mix(.38,.70,rand)+licht*.5,1.,v.y); gl_FragColor=vec4(mix(w,s,v.y)*min(al,1.),min(al,1.)); }'})); tropfen.frustumCulled=false; tropfen.renderOrder=3; tropfen.visible=false; szene.add(tropfen);
  /* art 0 Wasser, 1 Schaum · unten: da ist der Boden oder das Wasser, dort verschwindet es */
  function wirf(x,y,z,vx,vy,vz,{art=0,g=0.014,unten=0,T:lang=1.4}={}){ const q=fl[naechst]; naechst=(naechst+1)%T; q.o.set(x,y,z); q.v.set(vx,vy,vz); Object.assign(q,{t:0,T:lang,art,g,unten}); }
  function fliegen(dt,hoch){ let an=false; fl.forEach((q,i)=>{ if(q.t<q.T){ q.t+=dt; q.v.y-=(q.art?5.5:9.8)*dt; if(q.art) q.v.multiplyScalar(1-dt*1.5); q.o.addScaledVector(q.v,dt); if(q.o.y<q.unten) q.t=q.T; } const da_=q.t<q.T; an||=da_; tp[i*3]=q.o.x; tp[i*3+1]=q.o.y; tp[i*3+2]=q.o.z; ta[i*3]=da_?q.g:0; ta[i*3+1]=da_?Math.min(1,(q.T-q.t)*6):0; ta[i*3+2]=q.art||0; }); tropfen.visible=an; if(an){ tropfen.material.uniforms.uHoch.value=hoch; tg.attributes.position.needsUpdate=tg.attributes.a.needsUpdate=true; } }

  let t=0, dreck=null, blasenAn=false; const blasenWeg=()=>{ for(const m of blasen) m.visible=false; }, augen=[...Array(N).keys()].filter(i=>gesicht(i)&&p0[i*3+1]>0.36);
  const S={N, punkte, p, n, p0, n0, schaum, nass, rein, gesicht, lage, trifft, rundum, wirf, blasen, get nassGanz(){ return U.uNass.value; }, set nassGanz(v){ U.uNass.value=v; },
    neu(){ frisch=true; }, badet:false,      // solange er gebadet wird, zählt das Fell Stelle für Stelle
    leer(fell){ schaum.fill(0); nass.fill(0); rein.fill(0); frisch=true; S.badet=false; blasenWeg(); if(fell!==undefined) U.uDreck.value=dreck=fell; },
    /* er schüttelt sich: Tropfen fliegen von Rücken, Kopf und Flanken zur Seite weg. stark 0..1 */
    spritz(stark, unten=0){ for(let k=0;k<7*stark;k++){ const i=Math.random()*N|0, a=i*3; if(n[a+1]<-0.2) continue; const v=0.9+Math.random()*1.3; wirf(p[a],p[a+1],p[a+2],n[a]*v+(Math.random()-0.5)*0.6,n[a+1]*v*0.6+0.7+Math.random()*0.8,n[a+2]*v+(Math.random()-0.5)*0.6,{g:0.010+Math.random()*0.014,unten}); } },
    /* fell: Zustand aus dem Spielstand */
    schritt(dt, fell, hoch){ t+=dt; dreck=dreck===null?fell:dreck+(fell-dreck)*Math.min(1,dt*3); if(!S.badet) U.uDreck.value=dreck; else dreck=U.uDreck.value; if(!S.badet&&U.uNass.value>0) U.uNass.value=Math.max(0,U.uNass.value-dt/TROCKNET); if(!S.badet) U.uLidNass.value=U.uNass.value;
      if(S.badet){ lage(); blasenZeigen(t); blasenAn=true; U.uLidNass.value=Math.max(U.uNass.value,augen.reduce((s,i)=>s+nass[i],0)/augen.length); } else if(blasenAn){ blasenAn=false; blasenWeg(); } male(); fliegen(dt,hoch); }};
  return S; }
