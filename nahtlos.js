// Musik ohne Naht (Nisi, 29.12.): Kurz bevor ein Song ausklingt, setzt schon der nächste ein (oder derselbe von vorn), und beide blenden ineinander.
// lied: {datei, raus, ab} · raus: Sekunde, ab der übergeblendet wird · ab: Sekunde, bei der er wieder anfängt, beide am besten auf einem Taktschlag. Ohne raus: 8 Sekunden vor Schluss
// Gespielt wird nur über Web Audio, nie mit <audio>: Dafür legt Chrome auf Android eine „Medienwiedergabe“-Benachrichtigung an, und Nisis Handy gab beim Öffnen ständig Töne von sich (29.12.).
export const UEBER=4;      // so viele Sekunden überlappen sie sich
const WEICH=0.4, RATE=32000;      // so schnell kommt ein frisch gewählter Song · so fein liegt er im Speicher, drei Minuten sind gut 40 MB
const bogen=f=>Float32Array.from({length:32},(_,i)=>f(i/31*Math.PI/2)), REIN=bogen(Math.sin), RAUS=bogen(Math.cos);      // so bleibt es über den ganzen Übergang gleich laut

/* naechstes(lied): was nach diesem kommt · pegel(lied): wie laut er gegen die anderen ist · gewechselt(lied): jetzt ist dieser dran */
export function nahtlos(ac, ziel, {naechstes, pegel=()=>1, gewechselt}){
  const lager=new Map(), klingt=new Set();      // lager: datei → der entpackte Song (als Versprechen)
  let dran=null, will=null, uhr=0, lauf=0;      // dran: die Stimme, die führt · will: wird gerade geholt · lauf: zählt mit, damit nach halt() nichts Nachgeladenes mehr losgeht
  function lade(l){ let p=lager.get(l.datei); if(!p){ p=fetch(`sounds/${l.datei}.mp3`).then(r=>{ if(!r.ok) throw new Error(l.datei+': '+r.status); return r.arrayBuffer(); })
      .then(b=>new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,RATE).decodeAudioData(b)); lager.set(l.datei,p); p.catch(()=>lager.delete(l.datei)); } return p; }
  const zeit=s=>s.ab+ac.currentTime-s.t0;
  function stimme(l, puffer, ab, rein){ const q=ac.createBufferSource(), g=ac.createGain(), s={l, q, g, ab, t0:ac.currentTime, dauer:puffer.duration, naht:false};
    q.buffer=puffer; q.connect(g).connect(ziel); if(rein){ g.gain.value=0; g.gain.setValueCurveAtTime(REIN.map(v=>v*pegel(l)), ac.currentTime, rein); } else g.gain.value=pegel(l);
    q.onended=()=>{ klingt.delete(s); g.disconnect(); }; q.start(0, ab); klingt.add(s); return s; }
  function geh(s, dauer){ const t=ac.currentTime; s.g.gain.cancelScheduledValues(0); s.g.gain.setValueCurveAtTime(RAUS.map(v=>v*pegel(s.l)), t, dauer); s.q.stop(t+dauer+0.05); }
  /* was nicht mehr klingt, darf wieder aus dem Speicher */
  const raeume=()=>{ for(const k of lager.keys()) if(![...klingt].some(s=>s.l.datei===k)) lager.delete(k); };
  function blende(alt){ const l=naechstes(alt.l), nr=lauf; alt.naht=true;
    lade(l).then(p=>{ if(nr!==lauf) return; geh(alt,UEBER); dran=stimme(l,p,l.ab??0,UEBER); raeume(); gewechselt?.(l); }).catch(()=>setTimeout(()=>{ alt.naht=false; },5000)); }
  function pruefe(){ const s=dran; if(!s||will||s.naht) return; const ende=s.l.raus??s.dauer-2*UEBER, z=zeit(s);
    if(z>=ende) blende(s); else if(z>ende-12) lade(naechstes(s.l)).catch(()=>{}); }      // den nächsten schon holen
  return {
    lade,
    /* von vorn. Was bis dahin klingt, läuft weiter, bis der neue da ist */
    starte(l){ const nr=++lauf; will=l; uhr||=setInterval(pruefe,50);
      return lade(l).then(p=>{ if(nr!==lauf) return; will=null; for(const s of klingt) geh(s,WEICH); dran=stimme(l,p,0,WEICH); raeume(); }).catch(()=>{ if(nr===lauf) will=null; }); },
    halt(){ clearInterval(uhr); uhr=0; lauf++; will=null; dran=null; for(const s of klingt) s.q.stop(); klingt.clear(); lager.clear(); },
    get laeuft(){ return !!dran; }, get zeit(){ return dran?zeit(dran):0; }, get datei(){ const l=will??dran?.l; return l?`sounds/${l.datei}.mp3`:''; },
    /* zum Prüfen: was gerade klingt, und an eine Stelle springen */
    get laufend(){ return [...klingt].map(s=>[`${s.l.datei}.mp3`, zeit(s)]); },
    springe(sek){ const s=dran; if(!s) return; return lade(s.l).then(p=>{ s.q.stop(); klingt.delete(s); dran=stimme(s.l,p,sek); }); }};
}
