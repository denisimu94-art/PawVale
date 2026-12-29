// Was man vom Hund hört. Jeder Hund hat eine Stimme, die nur zuschaut, was er gerade tut (`o`, dasselbe, was hund.js bekommt): Geht das Maul zum Bellen auf, bellt es, kaut er, knuspert es.
// Neuer Ton = Datei in sounds/ (geschnitten mit tools/laute.py), Zeile in LAUTE und die Stelle in hoer(), an der er dran ist.
import {tritt as klangTritt, schlag as klangSchlag} from './klang.js';
/* laut: gegen die Musik (0.42 bis 0.50) abgestimmt. art: '' einmal, 'schleife' solange er es tut. teile: Stücke in Sekunden, die in zufälliger Reihenfolge kommen, damit es sich nicht wiederholt. fuge: so lange blenden zwei Stücke ineinander */
export const LAUTE={
  bellen:     {dateien:['bellen1','bellen2','bellen3'], laut:0.85},
  heulen:     {dateien:['heulen'], laut:0.90},
  winseln1:   {dateien:['winseln1'], laut:0.36}, winseln2:{dateien:['winseln2'], laut:0.36}, winseln3:{dateien:['winseln3'], laut:0.42},      // kurz · bittend · dringend
  gaehnen:    {dateien:['gaehnen'], laut:0.40},
  hecheln:    {dateien:['hecheln'], laut:0.24, art:'schleife', fuge:0.10},
  fressen:    {dateien:['fressen'], laut:0.42, art:'schleife', fuge:0.02, teile:[[0,0.62],[0.62,1.08],[1.08,1.46],[1.46,2.05]]},
  trinken:    {dateien:['trinken'], laut:0.40, art:'schleife', fuge:0.05},
  schnueffeln:{dateien:['schnueffeln'], laut:0.36, art:'schleife', fuge:0.10},
  schnarchen: {dateien:['schnarchen'], laut:0.26, art:'schleife', fuge:0.05, pause:[15,45]},      // zwischendurch schläft er eine Weile ganz still
};
/* Aus klang.js, gerechnet statt aufgenommen: Pfoten (nur auf den Böden, die hier stehen, die anderen sind still, bis Nisi Aufnahmen hat) und das Fell beim Schütteln (so oft je Sekunde schlägt es, wie hund.js ihn hin und her dreht) */
export const KLANG={tritt:{weich:0.11}, schlag:0.30, takt:34/Math.PI};
/* Nebenan hört man ihn leise und dumpf. Hechelt er lange, wird es bald leiser. So lange muss er schlafen, bis er schnarcht */
const NEBENAN={laut:0.40, dumpf:900}, HECHELT=[5,0.35], SCHNARCHT=5;

export function hundeLaute(){ let ac=null, uhr=null, geladen=null; const P={}, zufall=(a,b)=>a+Math.random()*(b-a), log=[];
  const speicher=x=>{ const b=ac.createBuffer(1,x.length,ac.sampleRate); b.copyToChannel(x,0); return b; }, mehrere=(n,f)=>Array.from({length:n},()=>speicher(f(ac.sampleRate))), G={};
  function rechne(){ G.weich=mehrere(6,klangTritt); G.nass=mehrere(5,R=>klangSchlag(true,R)); G.trocken=mehrere(4,R=>klangSchlag(false,R)); }
  const lade=()=>geladen??=(rechne(),Promise.all(Object.values(LAUTE).flatMap(l=>l.dateien).map(async d=>{ try{ P[d]=await ac.decodeAudioData(await (await fetch(`sounds/hund_${d}.mp3`)).arrayBuffer()); }catch(e){ console.warn('Ton fehlt: '+d); } })));      // fehlt einer, bleibt nur der stumm
  /* Browser erlauben Ton erst nach dem ersten Fingertipp. Bis dahin tut er alles stumm */
  function wecke(){ if(uhr) return; const A=window.AudioContext||window.webkitAudioContext; if(!A) return; ac??=new A(); if(ac.state!=='running'&&!document.hidden) ac.resume(); lade(); }
  for(const n of ['pointerup','click','keydown']) addEventListener(n,wecke,{passive:true, capture:true});
  document.addEventListener('visibilitychange',()=>{ if(!ac||uhr) return; if(document.hidden) ac.suspend(); else ac.resume(); });
  let an=()=>true; const jetzt=()=>uhr?uhr():ac.currentTime, bereit=()=>ac&&(uhr?an():ac.state==='running');

  function stimme({hoehe=1, laut=1, nass=()=>0}={}){ let aus=null, dumpf=null, wo=-1, t=0, S=null, will='', seit=0, puste=0, gaehnt=-9, letzter=-1, schlagT=0; const vor={}, zahl={tritt:0,schlag:0};
    function kette(){ if(aus?.context===ac) return aus; dumpf=ac.createBiquadFilter(); dumpf.type='lowpass'; aus=ac.createGain(); aus.gain.value=0; dumpf.connect(aus).connect(ac.destination); wo=-1; return aus; }
    function quelle(datei,wann,von,lang,g,tempo){ const b=P[datei]; if(!b) return null; const q=ac.createBufferSource(); q.buffer=b; q.playbackRate.value=tempo; q.connect(g); q.start(wann,von,lang); return q; }
    function einmal(n){ const L=LAUTE[n]; log.push([Math.round(t*100)/100,n,wo]); if(log.length>400) log.shift(); if(!bereit()) return; kette(); let i=Math.random()*L.dateien.length|0; if(i===letzter) i=(i+1)%L.dateien.length; letzter=i; const g=ac.createGain(), j=jetzt(); g.gain.value=L.laut*laut; g.connect(dumpf); quelle(L.dateien[i],j,0,9,g,hoehe*(n==='bellen'?zufall(0.97,1.05):zufall(0.98,1.02))); if(S?.g) { S.g.gain.setTargetAtTime(S.laut*0.25,j,0.02); S.g.gain.setTargetAtTime(S.laut,j+0.35,0.15); } }
    /* ein gerechnetes Geräusch, in `spaeter` Sekunden */
    function kurz(art,wie,tempo=1,spaeter=0){ if(!bereit()||!G[art]) return; kette(); const l=G[art], q=ac.createBufferSource(), g=ac.createGain(); q.buffer=l[Math.random()*l.length|0]; q.playbackRate.value=tempo; g.gain.value=wie*laut; q.connect(g).connect(dumpf); q.start(jetzt()+spaeter); }
    function schuettle(k,dt){ if(k<=0.2||(schlagT-=dt)>=0) return; schlagT+=1/KLANG.takt; zahl.schlag++; kurz(nass()>0.2?'nass':'trocken',KLANG.schlag*(0.35+0.65*Math.min(1,k))*zufall(0.8,1.1),zufall(0.93,1.08)); }
    function anfang(n,mal=1){ log.push([Math.round(t*100)/100,n,wo]); if(log.length>400) log.shift(); S={n, t:0, laut:LAUTE[n].laut*laut*mal, q:[], naechst:0, teil:-1, g:null}; }
    function ende(){ if(S?.g){ const j=jetzt(); S.g.gain.cancelScheduledValues(j); S.g.gain.setTargetAtTime(0,j,0.05); for(const q of S.q) try{ q.stop(j+0.4); }catch{} } S=null; }
    /* legt immer das nächste Stück bereit, kurz bevor das alte zu Ende ist */
    function weiter(){ const L=LAUTE[S.n], b=P[L.dateien[0]]; if(!bereit()||!b) return; kette(); const j=jetzt(); if(!S.g){ S.g=ac.createGain(); S.g.gain.value=0; S.g.gain.setTargetAtTime(S.laut,j,0.04); S.g.connect(dumpf); S.naechst=j; }
      if(S.naechst<j-0.3) S.naechst=j;      // das Bild stand kurz still
      while(S.naechst<j+0.25){ let a=0, e=b.duration; if(L.teile){ let i=Math.random()*L.teile.length|0; if(i===S.teil) i=(i+1)%L.teile.length; S.teil=i; [a,e]=L.teile[i]; } else if(S.teil<0){ S.teil=0; if(S.n==='hecheln') a=zufall(0,1.2); }
        const lang=(Math.min(e+L.fuge,b.duration)-a)/hoehe, h=ac.createGain(), w=S.naechst, f=Math.min(L.fuge,lang/3); h.gain.setValueAtTime(w>j+0.01?0:1,w); h.gain.linearRampToValueAtTime(1,w+f); h.gain.setValueAtTime(1,w+lang-f); h.gain.linearRampToValueAtTime(0,w+lang); h.connect(S.g); const q=quelle(L.dateien[0],w,a,lang*hoehe,h,hoehe); if(!q) return; S.q=[...S.q.slice(-2),q]; S.naechst=w+lang-f+(L.pause?zufall(...L.pause):0); } }
    return { /* jedes Bild einmal: o ist, was er gerade tut, hier: ist er im selben Zimmer? */
      hoer(o,dt,hier=true){ t+=dt; const neu=k=>{ const v=(o[k]||0)>0.5, n=v&&!vor[k]; vor[k]=v; return n; };
        if(bereit()&&(kette(),wo!==+hier)){ const j=jetzt(), sofort=wo<0; wo=+hier; aus.gain.setTargetAtTime(hier?1:NEBENAN.laut,j,sofort?0.001:0.15); dumpf.frequency.setTargetAtTime(hier?20000:NEBENAN.dumpf,j,sofort?0.001:0.15); } else if(!ac) wo=+hier;
        if(neu('bellt')) einmal('bellen'); if(neu('heult')) einmal('heulen'); if(neu('winselt')) einmal('winseln'+Math.min(3,o.winselt|0)); if(neu('gaehnen')&&t-gaehnt>4){ gaehnt=t; einmal('gaehnen'); }
        schuettle(o.schuetteln||0,dt);
        const w=o.schlaf?'schnarchen':o.trinken>0.5?'trinken':o.kauen>0.5?'fressen':o.haltung==='schnueffelt'?'schnueffeln':o.hecheln>0.45&&!o.maul&&!o.gaehnen?'hecheln':'';
        if(w!==will){ will=w; seit=0; } else seit+=dt;
        if(S&&S.n!==w&&(w||seit>0.12)) ende(); if(!S&&w&&seit>=(w==='schnarchen'?SCHNARCHT:0.06)) anfang(w,w==='fressen'&&o.haltung==='liegt'?0.5:1);      // am Knochen nagt er leiser, als er Futter knuspert
        puste=Math.max(0,Math.min(HECHELT[0]*2,puste+(w==='hecheln'?dt:-dt*0.25)));
        if(S&&S.n===w){ if(w==='hecheln'&&!S.leise&&puste>=HECHELT[0]){ S.leise=true; S.laut*=HECHELT[1]; if(S.g&&bereit()) S.g.gain.setTargetAtTime(S.laut,jetzt(),0.8); } weiter(); } },
      /* n Pfoten setzen gerade auf */
      tritt(n,tempo,boden){ if(!n||!KLANG.tritt[boden]) return; zahl.tritt+=n; for(let i=0;i<n;i++) kurz(boden,KLANG.tritt[boden]*(0.55+0.20*Math.min(3,tempo))*zufall(0.65,1.1),hoehe*zufall(0.92,1.1),i*zufall(0.012,0.03)); },
      set hoehe(v){ hoehe=v; }, zahl, still(){ ende(); will=''; seit=0; }, get tut(){ return S?.n??''; }}; }
  return {stimme, wecke, log, get geladen(){ return Object.keys(P).length; }, get ton(){ return ac?.state; }, get puffer(){ return P; },
    /* für Tests und Film: rechnet in einen fremden AudioContext mit eigener Uhr */
    async nimm(kontext,zeit,wann=()=>true){ ac=kontext; geladen=null; uhr=zeit; an=wann; await lade(); }}; }
