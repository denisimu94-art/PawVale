// Musik ohne Naht (Nisi, 29.12.): zwei Abspieler im Wechsel. Kurz bevor ein Song ausklingt, setzt auf dem anderen schon der nächste ein (oder derselbe von vorn), und beide blenden ineinander.
// lied: {datei, raus, ab} · raus: Sekunde, ab der übergeblendet wird · ab: Sekunde, bei der er wieder anfängt, beide am besten auf einem Taktschlag. Ohne raus: 8 Sekunden vor Schluss
export const UEBER=4;      // so viele Sekunden überlappen sie sich
const bogen=f=>Float32Array.from({length:32},(_,i)=>f(i/31*Math.PI/2)), REIN=bogen(Math.sin), RAUS=bogen(Math.cos);      // so bleibt es über den ganzen Übergang gleich laut

/* naechstes(lied): was nach diesem kommt · pegel(lied): wie laut er gegen die anderen ist · gewechselt(lied): jetzt ist dieser dran */
export function nahtlos(ac, ziel, {naechstes, pegel=()=>1, gewechselt}){
  const D=[0,1].map(()=>{ const a=new Audio(), g=ac.createGain(); a.preload='none'; g.gain.value=0; ac.createMediaElementSource(a).connect(g).connect(ziel); return {a, g, lied:null, datei:'', frei:false}; });      // Umweg über den AudioContext, weil das iPhone die Lautstärke sonst nicht regeln lässt
  let i=0, uhr=0, bis=0;      // i: wer gerade dran ist · uhr: läuft die Musik? · bis: so lange wird noch übergeblendet
  const lege=(d,l)=>{ d.lied=l; if(d.datei!==l.datei){ d.datei=l.datei; d.a.src=`sounds/${l.datei}.mp3`; } };
  const stell=(d,wert)=>{ d.g.gain.cancelScheduledValues(0); d.g.gain.setValueAtTime(wert,ac.currentTime); };
  const spiele=d=>d.a.play().then(()=>{ if(!uhr||(d!==D[i]&&ac.currentTime>=bis)) d.a.pause(); }).catch(()=>{});
  function blende(){ const alt=D[i], neu=D[i^=1], l=naechstes(alt.lied), t=ac.currentTime; bis=t+UEBER; lege(neu,l); neu.a.currentTime=l.ab??0;
    for(const [d,form] of [[neu,REIN],[alt,RAUS]]){ const p=pegel(d.lied); d.g.gain.cancelScheduledValues(0); d.g.gain.setValueCurveAtTime(form.map(v=>v*p),t,UEBER); }
    spiele(neu); setTimeout(()=>{ if(D[i]!==alt&&ac.currentTime>=bis) alt.a.pause(); },UEBER*1000+200); gewechselt?.(l); }
  function pruefe(){ const d=D[i], ende=d.lied.raus??d.a.duration-2*UEBER, z=d.a.currentTime;
    if(d.a.ended||z>=ende) return blende();
    if(z>ende-12&&ac.currentTime>=bis){ const n=D[1^i], l=naechstes(d.lied); if(n.datei!==l.datei){ n.a.preload='auto'; lege(n,l); } } }      // den nächsten schon laden
  const takt=()=>{ uhr||=setInterval(pruefe,50); };
  return {
    /* beim Fingertipp aufrufen: das iPhone lässt einen Abspieler erst von selbst anfangen, wenn er einmal dabei angespielt wurde */
    oeffne(l){ D.forEach((d,k)=>{ if(d.frei) return; if(!uhr||k!==i){ lege(d,l); stell(d,0); } d.a.play().then(()=>{ d.frei=true; if(!uhr||d!==D[i]) d.a.pause(); }).catch(()=>{}); }); },
    starte(l){ const d=D[i], n=D[1^i]; bis=0; n.a.pause(); stell(n,0); lege(d,l); stell(d,pegel(l)); d.a.currentTime=0; takt(); spiele(d); },
    halt(){ clearInterval(uhr); uhr=0; for(const d of D) d.a.pause(); },
    weiter(){ takt(); if(D[i].a.paused) spiele(D[i]); const n=D[1^i]; if(ac.currentTime<bis&&n.a.paused&&!n.a.ended) spiele(n); },
    get a(){ return D[i].a; }, get beide(){ return D.map(d=>d.a); }};
}
