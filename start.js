// Der Ladebildschirm (Bild von Nisi, 29.12.). Läuft als Erstes, noch vor allen anderen Dateien, darum kein Modul und keine Importe.
// Der Balken zeigt nur, was wirklich fertig ist: die Dateien aus der Liste in index.html (`#ladeliste`, gebaut von tools/ladeliste.py, nach Größe gewichtet) und die Schritte, die spiel.js meldet. Dazwischen steht er still.
(() => {
  const $=id=>document.getElementById(id), box=$('start'), balken=$('startbalken'), satz=$('starttipp');
  /* Anteil am Balken: alles herunterladen, dann rechnen (gemessen, wie lange es ungefähr dauert) */
  const LADEN=0.55, SCHRITTE={code:0.06, raum:0.08, licht:0.12, figur:0.05, hund:0.05, bild:0.09};
  const kb=new Map(), da=new Set(), gemacht=new Set(); let stand=0, vorbei=false;
  const liste=JSON.parse($('ladeliste').textContent); for(const [n,k] of liste) kb.set(new URL(n,document.baseURI).href,k);
  const alles=[...kb.values()].reduce((a,b)=>a+b,0);
  function male(){ let g=0; for(const n of da) g+=kb.get(n); let p=LADEN*g/alles; for(const s of gemacht) p+=SCHRITTE[s]; stand=Math.max(stand,Math.min(1,p));      // rückwärts geht er nie
    balken.style.setProperty('--p',stand*100+'%'); balken.style.setProperty('--gold',Math.pow(stand,2.25)*100+'%'); balken.setAttribute('aria-valuenow',Math.round(stand*100)); }
  const geladen=n=>{ if(kb.has(n)&&!da.has(n)){ da.add(n); return true; } };
  /* Erst das Bild, dann alles andere gleichzeitig. Ohne die Liste holt der Browser eine Datei nach der anderen, weil er jede erst lesen muss. Die Art muss so sein, wie bau.js, figur.js und hund.js die Datei später holen, sonst lädt er sie doppelt */
  let geholt=false; function hole(){ if(geholt) return; geholt=true; for(const [n,,art] of liste){ const l=document.createElement('link'); if(art==='js') l.rel='modulepreload'; else { l.rel='preload'; l.as=art==='daten'?'fetch':'image'; if(art!=='bild') l.crossOrigin='anonymous'; } l.href=n; document.head.append(l); } }
  { const b=new Image(); b.onload=b.onerror=hole; b.src='start/bild.webp'; setTimeout(hole,1500); }
  let schau; try{ schau=new PerformanceObserver(l=>{ let neu=false; for(const e of l.getEntries()) neu=geladen(e.name)||neu; if(neu&&!vorbei) male(); }); schau.observe({type:'resource', buffered:true}); }catch{}      // kann ein alter Browser das nicht, bewegt sich der Balken eben nur bei den Schritten

  /* ---------- Tipps: jeder muss im Spiel wirklich stimmen, passt in drei Zeilen (höchstens 85 Zeichen), und was er beim Streicheln mag, wird nicht verraten. Bei jedem Start kommt der nächste, erst nach allen wieder derselbe ---------- */
  const TIPPS=[
    'Hunde lernen am schnellsten, wenn sie glücklich sind!',
    'Regelmäßiges Streicheln und Loben hilft beim Training.',
    'Das Buch auf dem Bücherregal ist der Katalog mit Futter, Leckerli und Pflege.',
    'Du weißt nicht weiter? Das Fragezeichen im Pfoten-Menü erklärt dir das ganze Spiel.',
    'Hat ein Trick geklappt, lob deinen Hund sofort. Kurz danach ist es schon zu spät.',
    'Setz dich aufs Sofa und ruf deinen Hund, dann kommt er zum Kuscheln.',
    'Zehn Leckerli verträgt dein Hund. Bekommt er schnell noch mehr, wird ihm schlecht.',
    'Wisch lang nach oben, dann fliegt das Spielzeug besonders weit.',
    'In der Kür zählt Abwechslung. Zeig möglichst viele verschiedene Tricks!',
    'Tipp nach dem Baden noch einmal auf die Wanne, dann läuft das Wasser ab.',
    'Fiept dein Hund, ist vielleicht sein Napf leer.',
    'Mit Leckerli lernt dein Hund schneller als nur mit Streicheln.',
    'Mit dem Pinsel stellst du alles um, übers Lager sogar in ein anderes Zimmer.',
    'Ein blasser Trick muss erst sacken. Nach ein paar Stunden geht es weiter.',
    'Ein schmutziger Hund hat schlechte Laune. Ein Bad wirkt Wunder!',
    'Trockenfutter, einfaches Shampoo und die einfache Bürste sind immer gratis.',
    'Je enger eure Bindung, desto ruhiger bleibt dein Hund im Wettkampf sitzen.',
    'Gutes Futter hält deinen Hund länger satt als Trockenfutter.',
    'Alle acht Stunden bekommt ihr einen neuen Start für den Wettkampf.',
    'An gebürstetem Fell bleibt weniger Staub hängen.',
    'Während du weg bist, wird dein Hund viel langsamer hungrig und durstig.',
    'Sicher deinen Spielstand ab und zu, dann geht er nicht verloren.',
    'Lass deinen Hund ausschlafen. Wecken drückt seine Laune.',
    'Mit zwei Fingern holst du das Bild näher heran.',
    'Tipp die Haustür an und zeichne eine Runde ein, dann geht ihr spazieren.',
    'Pack Spielzeug in die Tasche, bevor es zur Hundespielwiese geht.',
    'In Geschenkboxen steckt ganz selten etwas, das es im Katalog nicht gibt.',
    'Hundefreundschaften brauchen Zeit. Schaut oft auf der Spielwiese vorbei!',
    'Für euren ersten Sieg gibt es einen Pokal. Er kommt ins Regal im Schlafzimmer.',
  ];
  let nr=Math.random()*TIPPS.length|0; try{ const alt=parseInt(localStorage.getItem('pawvale_tipp')); if(alt>=0) nr=alt+1; }catch{}
  function tipp(){ nr%=TIPPS.length; satz.textContent=TIPPS[nr]; try{ localStorage.setItem('pawvale_tipp',nr); }catch{} nr++; }
  tipp(); const wechsel=setInterval(()=>{ satz.parentNode.classList.add('weg'); setTimeout(()=>{ if(vorbei) return; tipp(); satz.parentNode.classList.remove('weg'); },350); },9000);      // dauert es länger, kommt der nächste

  const leiste=document.querySelector('meta[name=theme-color]'), farbe=leiste.content; leiste.content='#88c0e7';      // die Leiste vom Handy ist so lange himmelblau
  function ende(){ vorbei=true; clearInterval(wechsel); schau?.disconnect(); }
  window.__start={
    /* spiel.js: dieser Schritt ist fertig. `code`: dann sind auch alle Dateien da, die es dafür brauchte */
    schritt(s){ if(vorbei) return; if(s==='code') for(const n of kb.keys()) if(/\.js$|\/stoffe\//.test(n)) da.add(n); if(s==='figur'||s==='hund') for(const n of kb.keys()) if(n.includes('/'+s+'/')) da.add(n); gemacht.add(s); male(); },
    /* das erste Bild vom Spiel ist gemalt: Balken voll, dann blendet alles weich aus */
    fertig(){ if(vorbei) return; for(const s in SCHRITTE) gemacht.add(s); for(const n of kb.keys()) da.add(n); male(); ende(); leiste.content=farbe; const weg=()=>box.remove(); if(window.__halt) return weg(); box.style.pointerEvents='none'; setTimeout(()=>box.classList.add('zu'),350); setTimeout(weg,900); },
    /* es geht nicht weiter: ehrlich sagen und neu laden lassen */
    fehler(text){ if(vorbei) return; ende(); $('starttext').hidden=balken.hidden=true; satz.parentNode.classList.remove('weg'); satz.parentNode.innerHTML='<b>'+text+'</b> Schau, ob du Internet hast, und versuch es noch einmal.'; const k=$('startneu'); k.hidden=false; k.onclick=()=>location.reload(); },
    get stand(){ return stand; }, get dateien(){ return [...kb.keys()]; }, get fehlen(){ return [...kb.keys()].filter(n=>!da.has(n)); }, TIPPS};
  addEventListener('error',e=>{ if(e.message) window.__start.fehler('Beim Laden ist etwas schiefgegangen.'); });      // ein Fehler im Spiel, bevor es losging
})();
