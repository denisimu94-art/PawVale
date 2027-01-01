# Prüft PawVale ohne Bildschirm.  python3 tools/pruefen.py          Türen, Knöpfe, Spielzeug, Eigenleben, Zufallslauf
#                                 python3 tools/pruefen.py start    nur der Ladebildschirm
#                                 python3 tools/pruefen.py pokale   nur die Pokale und wie viele Tage sie dauern
#                                 python3 tools/pruefen.py passt    ob in allen Menüs jeder Text in sein Kästchen passt
#                                 python3 tools/pruefen.py warten   nur die Wartezeiten bei geschlossener App und zwei offene Fenster
#                                 python3 tools/pruefen.py streicheln   nur Streicheln und Kuscheln
#                                 python3 tools/pruefen.py leckerli nur Leckerli, Übelkeit, Wegwischen und Schlafen
#                                 python3 tools/pruefen.py baden    nur Fell, Baden und die Rechnung, wie oft Baden nötig ist
#                                 python3 tools/pruefen.py buersten nur Bürsten, Fach Pflege und die Rechnung, wie oft es nötig ist und wie lange die Münzen reichen
#                                 python3 tools/pruefen.py tricks   nur Trainieren, alle Tricks und die Rechnung, wie viele Tage sie dauern
#                                 python3 tools/pruefen.py laden    nur Katalog, Näpfe und die Rechnung, wie lange Münzen und Futter reichen
#                                 python3 tools/pruefen.py hunde    nur drei Hunde zusammen: alter Stand, Ausweichen, Näpfe, Schlafplätze, Menüs, Speichern (hunde.py)
#                                 python3 tools/pruefen.py spielzeug  gekauftes Spielzeug, Schnüffelmatte, Kong, Stoffröhre, wie lange er dafür übt (in tools/spielsachen.py)
#                                 python3 tools/pruefen.py spaziergang  Karte, Spaziergang, Spielwiese, Freundschaften, Funde, die Rechnung dazu (in tools/spaziergang.py)
#                                 python3 tools/pruefen.py bilder   Übersichtsbild je Zimmer nach tools/bilder/
import asyncio, json, pathlib, sys
import subprocess
from playwright.async_api import async_playwright
from browser import starte, png, W
from hunde import hunde
from spielsachen import spielsachen
from sofas import sofas
from umkleide import umkleide
from deko import deko
from spaziergang import spaziergang

PRUEF = '''async()=>{const s=__spiel; window.__ohneBild=1; const aus={tueren:[],verhalten:{},spielzeug:[],leben:{},fehler:[]}, f=x=>{ if(aus.fehler.length<40) aus.fehler.push(x) }; let z=11;
 const zuf=()=>(z=z*16807%2147483647)/2147483647, k=(c,t)=>dispatchEvent(new KeyboardEvent(t,{code:c})), V=new __THREE.Vector3(), H=s.HUND, wach=()=>{ Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; };      // ausgeschlafen: sonst legt er sich irgendwann richtig hin und macht nichts anderes mehr
 for(const r of ['wohnen','kueche','schlaf','bad']) { s.baue(r); s.lichtFertig(s.zimmerAlle[r]); }
 const innen=(r,p,m=0)=>s.zimmerAlle[r].hindernisse.some(h=>{ const x=p.x-h.x, z=p.z-h.z; return h.r!==undefined?Math.hypot(x,z)<h.r+m:Math.abs(x*h.c-z*h.s)<h.hx+m&&Math.abs(x*h.s+z*h.c)<h.hz+m; });
 let wo='', lx=H.x, lz=H.z, lo=H.ort;
 const lauf=n=>{for(let i=0;i<n;i++){ s.bildschritt(1/60); if(!isFinite(H.x+H.y+H.z+H.w+s.ich.x+s.ich.z)) { f('NaN bei '+s.hunde.name); return; }
   if(innen(s.ort,s.ich)) f('Figur in Möbeln: '+s.ort+' '+s.ich.x.toFixed(2)+' '+s.ich.z.toFixed(2)+' '+wo); if(!H.platz&&H.y<0.03&&innen(H.ort,H,-0.02)) f('Hund in Möbeln: '+H.ort+' bei '+s.hunde.name);
   const d=Math.hypot(H.x-lx,H.z-lz); if(H.ort===lo&&d>0.12) f('Hund springt '+d.toFixed(2)+' bei '+s.hunde.name); lx=H.x; lz=H.z; lo=H.ort;
   if(i%6===0){ s.welpe.objekt.updateMatrixWorld(true); for(const b of ['vpfoteL','vpfoteR','hpfoteL','hpfoteR']){ const y=s.welpe.K[b].getWorldPosition(V).y-H.y; if(y<-0.03) f('Pfote unter dem Boden '+y.toFixed(3)+' bei '+s.hunde.name); } for(const b in s.welpe.K){ const q=s.welpe.K[b].rotation; if(!isFinite(q.x+q.y+q.z)) { f('Knochen NaN '+b+' bei '+s.hunde.name); return; } } } }};
 wo='Türen';
 for(const r of Object.keys(s.zimmerAlle)) for(const t of s.zimmerAlle[r].tueren){ s.betrete(r); const [nx,nz]=t.n; s.ich.x=t.x-nx*1.4; s.ich.z=t.z-nz*1.4; s.sicht.w=Math.atan2(-nx,-nz); k('KeyW','keydown'); let j=0; while(s.ort===r&&j<240){lauf(1);j++} lauf(60); k('KeyW','keyup'); lauf(8); aus.tueren.push(r+'->'+s.ort); if(s.ort!==t.nach) f('Tür '+r+'->'+t.nach+' geht nicht'); }
 wo='Verhalten'; // jedes Verhalten in jedem Zimmer
 for(const r of Object.keys(s.zimmerAlle)){ s.betrete(r); const sp=s.zimmerAlle[r].spawns?.kueche||s.zimmerAlle[r].spawn; s.ich.x=sp.x; s.ich.z=sp.z; lauf(5);
   for(const v of ['umschauen','sitzen','schnueffeln','schuetteln','strecken','schwanzjagen','flitzen','ausruhen','schlafen','trinken','fressen','zuDir','folgen','fenster']){ if(['trinken','fressen'].includes(v)&&r!=='wohnen'&&r!=='bad') continue; wach(); s.hunde.mach(v); let n=0; lauf(1); while(s.hunde.name===v&&n<60*110){ lauf(20); n+=20; } (aus.verhalten[v]??=[]).push(Math.round(n/60)); if(n>=60*110) f(v+' hört nicht auf in '+r); } }
 wo='Knöpfe'; // keine Knopfspalte mehr: Rufen liegt im Pfoten-Menü, Sitz und Pfote im Hund-Menü
 if(document.getElementById('stick')) f('Joystick ist noch da'); if(document.getElementById('tun')) f('Knopfspalte ist noch da');
 for(const r of Object.keys(s.zimmerAlle)){ wach(); s.betrete(r); lauf(5); document.getElementById('pfotenknopf').click(); document.getElementById('rufen').click(); if(!document.getElementById('pfoten').hidden) f('Pfoten-Menü bleibt nach Rufen offen');
   for(let n=0;n<900&&!(s.hunde.da&&Math.hypot(s.ich.x-H.x,s.ich.z-H.z)<1.6);n+=20) lauf(20);      // nach ein paar Sekunden bei dir darf er wieder losziehen
   if(!s.hunde.da){ f('Rufen klappt nicht in '+r+' '+[s.hunde.name,H.ort,H.x.toFixed(2),H.z.toFixed(2),H.y.toFixed(2),!!H.platz,s.ich.x.toFixed(2),s.ich.z.toFixed(2)].join(' ')); continue }
   Object.assign(s.stand.hund.zustand,{hunger:0.1,durst:0.1,laune:0.7}); s.trainieren(); for(let n=0;n<900&&s.training.phase!=='da';n+=20) lauf(20); if(s.training.phase!=='da'){ f('Trainieren geht nicht in '+r+': '+document.getElementById('meldung').textContent); continue } s.training.sag('sitz'); lauf(400); s.nahAn(false); lauf(100); if(s.training.phase||s.nah) f('Trainieren hört nicht auf in '+r); }
 wo='Spielzeug'; // herausholen, werfen, bringen, liegen lassen, aufheben, wegräumen
 for(const id in s.spielzeug.D){ const t=s.spielzeug.D[id]; wach(); s.betrete('wohnen'); s.ich.x=1.6; s.ich.z=1.3; s.ich.w=-1.2; s.hunde.mach('folgen'); let n=0; while((H.ort!=='wohnen'||Math.hypot(H.x-s.ich.x,H.z-s.ich.z)>1.6)&&n<60*40){ lauf(20); n+=20; }
   s.spielzeug.tippKiste(); document.querySelector(`#kiste [data-nimm=${id}]`).click(); if(t.wo!=='hand') f(id+' nicht in der Hand'); lauf(150); if(s.hunde.name!=='erwartung') f(id+': Hund freut sich nicht ('+s.hunde.name+')');
   { const w=s.spielzeug.wurf(); if(w) s.spielzeug.beimWurf?.(w); } lauf(30); let maul=false; n=0; while(n<60*40&&(s.hunde.name==='bringen'||n<60)){ lauf(5); n+=5; if(t.wo==='maul') maul=true; } lauf(60); if(!maul) f(id+' wurde nicht geholt'); if(t.wo!=='raum'&&s.hunde.name!=='spielen') f(id+' liegt nicht im Zimmer: '+t.wo); if(innen(t.ort,t,-0.02)) f(id+' liegt in Möbeln');
   aus.spielzeug.push(id+' '+Math.round(n/60)+'s, liegt '+Math.hypot(t.x-s.ich.x,t.z-s.ich.z).toFixed(1)+' m von dir'); s.hunde.mach('spielen'); lauf(60*25); s.hunde.mach('sitzen'); lauf(60); if(t.wo==='raum'){ s.betrete(t.ort); s.ich.x=t.x; s.ich.z=t.z; s.spielzeug.tippSpielzeug(id); if(t.wo!=='hand') f(id+' lässt sich nicht aufheben'); s.betrete('wohnen'); s.ich.x=2.9; s.ich.z=0.4; lauf(5); s.spielzeug.tippKiste(); lauf(90); if(t.wo!=='kiste') f(id+' nicht weggeräumt: '+t.wo); } }
 wo='Leben'; // zwanzig Minuten Eigenleben, dabei läufst du zufällig herum und Spielzeug liegt da
 s.spielzeug.nimm(s.spielzeug.D.ball); s.spielzeug.leg(); s.betrete('kueche'); s.spielzeug.nimm(s.spielzeug.D.tau); s.spielzeug.leg(); let alt='';
 for(let i=0;i<900;i++){ if(zuf()<0.12){ const r=Object.keys(s.zimmerAlle)[zuf()*4|0]; s.betrete(r); const q=s.zimmerAlle[r].spawns?.bad||s.zimmerAlle[r].spawn; s.ich.x=q.x; s.ich.z=q.z; } if(zuf()<0.5){ s.sicht.w=zuf()*6.28; const t=['KeyW','KeyA','KeyS','KeyD'][zuf()*4|0]; k(t,'keydown'); lauf(40); k(t,'keyup'); } lauf(40); const n=s.hunde.name; if(n&&n!==alt){ aus.leben[n]=(aus.leben[n]||0)+1; aus.orte??={}; aus.orte[H.ort]=(aus.orte[H.ort]||0)+1; } alt=n; if(i%200===0) await new Promise(r=>setTimeout(r)); }
 window.__ohneBild=0; aus.fehler=[...new Set(aus.fehler)]; return aus}'''

BILD = '''r=>{const s=__spiel,k=__kam; s.betrete(r); window.__ohneBild=1; const {B,T,wand,spawn}=__hier(); s.ich.x=spawn.x*0.35; s.ich.z=0.9; s.ich.w=0.4; s.bildschritt(0.001); s.rd.setPixelRatio(1); s.rd.setSize(1100,940); k.aspect=1100/940; k.fov=38; k.updateProjectionMatrix();
 const d=B*2.35, l=r==='schlaf'?-1:1; k.position.set(d*0.36*l,d*0.62,d*0.88); k.lookAt(0,0.55,-0.35); wand.links.visible=k.position.x>-B; wand.rechts.visible=k.position.x<B; wand.hinten.visible=true; wand.vorne.visible=false; s.rd.render(s.szene,k); return s.rd.domElement.toDataURL('image/png')}'''

async def beruehrung(pg):
    cdp = await pg.context.new_cdp_session(pg); fehler=[]; info={}
    async def finger(art, *pkt): await cdp.send('Input.dispatchTouchEvent', {'type':art, 'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pkt]}); await pg.wait_for_timeout(60)      # Bewegungen kommen erst mit dem nächsten Bild an
    js = pg.evaluate
    async def lauf(n): await js('n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60)}', n)
    def ok(b, t):
        if not b: fehler.append(t)
    await js('()=>{for(const r of ["wohnen","kueche","schlaf","bad"]){ __spiel.baue(r); __spiel.lichtFertig(__spiel.zimmerAlle[r]); }}')
    stand = lambda: js('()=>{const s=__spiel; return {x:s.ich.x,z:s.ich.z,w:s.sicht.w,d:s.sicht.d}}')
    weg = lambda a,b: ((a['x']-b['x'])**2+(a['z']-b['z'])**2)**0.5
    async def stell(ort, x, z, w=0.3, h=0.6, d=6.9):
        await js('([o,x,z,w,h,d])=>{const s=__spiel; s.betrete(o); s.ich.x=x; s.ich.z=z; s.sicht.w=w; s.sicht.h=h; s.sicht.d=d; s.ziel.set(x,0.8,z)}', [ort,x,z,w,h,d]); await lauf(60)
    async def hund(ort, x, z):
        await js('([o,x,z])=>{const s=__spiel,H=s.HUND; Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; H.ort=o; H.x=x; H.z=z; H.y=0.022; H.platz=null; s.hunde.mach("sitzen")}', [ort,x,z]); await lauf(90)
    async def tippe(x, y, z):
        u,v = await js('([x,y,z])=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=new __THREE.Vector3(x,y,z).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}', [x,y,z])
        ok(0<u<390 and 0<v<780, f'Ziel nicht im Bild: {x} {y} {z} -> {u:.0f} {v:.0f}'); await pg.wait_for_timeout(380); await pg.touchscreen.tap(u, v); await lauf(2)
    async def knopf(n):
        await pg.wait_for_timeout(420); await pg.tap(f'#hundmenu [data-tun={n}]'); await lauf(120)

    # laufen: wenig Weg = gehen, viel Weg = 3,5 m/s
    await stell('wohnen', 1.2, 2.4, 0.0); await hund('wohnen', -0.5, -2.0)
    await finger('touchStart', (0,90,600)); await finger('touchMove', (0,90,586)); await lauf(60); a=await stand(); await lauf(30); b=await stand(); info['gehen m/s']=round(weg(a,b)*2,2)
    await finger('touchMove', (0,90,530)); await lauf(30); a=await stand(); await lauf(15); b=await stand(); info['laufen m/s']=round(weg(a,b)*4,2); await finger('touchEnd'); await lauf(5)
    ok(0.7<info['gehen m/s']<1.1, 'Gehtempo falsch'); ok(3.4<info['laufen m/s']<3.6, 'Lauftempo falsch')
    # rechts drehen, ohne zu laufen
    await stell('wohnen', 1.0, 1.0); a=await stand(); await finger('touchStart', (0,300,400)); await finger('touchMove', (0,340,400)); await lauf(30); await finger('touchEnd'); b=await stand()
    ok(abs(a['w']-b['w'])>0.2 and weg(a,b)<0.01, 'rechts drehen geht nicht')
    # beides gleichzeitig
    await stell('wohnen', 1.0, 1.6); a=await stand(); await finger('touchStart', (0,90,600)); await finger('touchMove', (0,90,570)); await finger('touchStart', (0,90,570),(1,300,600)); await finger('touchMove', (0,90,570),(1,340,600)); await lauf(30); b=await stand(); await finger('touchEnd')
    info['beides']=(round(weg(a,b),2), round(a['w']-b['w'],2), round(a['d']-b['d'],3)); ok(weg(a,b)>0.3 and abs(a['w']-b['w'])>0.2 and abs(a['d']-b['d'])<0.01, 'laufen und drehen gleichzeitig geht nicht')
    # zwei Finger zoomen, auch über die Mitte hinweg
    for paar in [((140,300),(260,300)), ((230,300),(330,300))]:
        await stell('wohnen', 1.0, 1.0); a=await stand(); (p,q)=paar
        await finger('touchStart', (0,*p)); await finger('touchStart', (0,*p),(1,*q)); await finger('touchMove', (0,p[0]-20,p[1]),(1,q[0]+20,q[1])); await finger('touchMove', (0,p[0]-40,p[1]),(1,q[0]+40,q[1])); await lauf(30); await finger('touchEnd'); b=await stand()
        ok(b['d']<a['d']-0.3 and weg(a,b)<0.01 and abs(a['w']-b['w'])<0.01, f'Zoom geht nicht bei {paar}')
    # mit einer Hand schräg zwicken, rein und raus
    for A,E in [(((170,440),(215,370)),((110,520),(280,280))), (((110,520),(280,280)),((165,450),(220,365)))]:
        await stell('wohnen', 1.0, 1.0); a=await stand(); mitte=lambda k: [(i,A[i][0]+(E[i][0]-A[i][0])*k,A[i][1]+(E[i][1]-A[i][1])*k) for i in (0,1)]
        await finger('touchStart', (0,*A[0])); await finger('touchStart', (0,*A[0]),(1,*A[1]))
        for k in (0.2,0.5,1): await finger('touchMove', *mitte(k))
        await lauf(30); await finger('touchEnd'); b=await stand(); ok(abs(b['d']-a['d'])>0.5 and weg(a,b)<0.01, f'Zwicken geht nicht: {a} {b}')
    # auch schlampig (Nisi, 29.12.: nicht zu schwer): ein Finger ruht, der zweite kommt spät, beide Daumen, gleich nochmal
    for was,A,E,warte in [('ein Finger ruht',((150,520),(210,440)),((151,520),(310,300)),0),('zweiter spät',((120,560),(270,400)),((170,500),(220,450)),230),('beide Daumen',((60,620),(320,600)),((140,615),(240,605)),40)]:
        await stell('wohnen', 1.0, 1.0); a=await stand(); mitte=lambda k: [(i,A[i][0]+(E[i][0]-A[i][0])*k,A[i][1]+(E[i][1]-A[i][1])*k) for i in (0,1)]
        await finger('touchStart', (0,*A[0])); await pg.wait_for_timeout(warte); await finger('touchStart', (0,*A[0]),(1,*A[1]))
        for k in (0.1,0.25,0.45,0.7,1): await finger('touchMove', *mitte(k))
        await lauf(30); await finger('touchEnd'); b=await stand(); ok(abs(b['d']-a['d'])>0.5 and weg(a,b)<0.05, f'Zwicken zu schwer, {was}: {a} {b}')
    # zwei Daumen beim Spielen zoomen nicht (Nisi, 29.12.): gleichzeitig aufgesetzt, der rechte links von der Mitte, einer ruht
    for was,L,R,dl,dr,geht in [('gleichzeitig',(80,620),(310,600),(0,-50),(60,0),True), ('beide links der Mitte',(80,640),(185,560),(0,-50),(70,0),True), ('schräg',(80,620),(310,600),(-25,-45),(-60,10),True)]:
        await stell('wohnen', 1.0, 1.0); a=await stand(); await finger('touchStart', (0,*L)); await finger('touchStart', (0,*L),(1,*R))
        for k in (0.25,0.6,1): await finger('touchMove', (0,L[0]+dl[0]*k,L[1]+dl[1]*k),(1,R[0]+dr[0]*k,R[1]+dr[1]*k))
        await lauf(30); await finger('touchEnd'); b=await stand(); ok(abs(b['d']-a['d'])<0.001, f'zoomt aus Versehen: {was}'); ok(not geht or weg(a,b)>0.2, f'läuft nicht mit zwei Daumen: {was}')
    # Spielzeug: nach oben wischen wirft (länger = weiter), auf den Boden tippen legt hin, laufen und drehen gehen weiter
    nimm = lambda: js('()=>{const s=__spiel; s.spielzeug.nimm(s.spielzeug.D.tau)}')
    wo = lambda: js('()=>{const s=__spiel,t=s.spielzeug.D.tau; return {wo:t.wo, x:t.x, z:t.z, weit:Math.hypot(t.x-s.ich.x,t.z-s.ich.z), dx:t.x-s.ich.x, dz:t.z-s.ich.z}}')
    weiten=[]
    for x0,hoehe in ((300,70),(300,260),(90,260)):
        await stell('wohnen', 1.2, 2.4, 0.0); await hund('wohnen', -2.5, -2.0); await nimm(); await lauf(30); a=await stand()
        await finger('touchStart', (0,x0,600)); await finger('touchMove', (0,x0,600-hoehe)); await finger('touchEnd'); b=await stand(); await lauf(150); t=await wo()
        weiten.append(round(t['weit'],2)); ok(t['wo']!='hand' and t['dz']<0, f'Wischen wirft nicht nach vorn (x={x0}, {hoehe} px): {t}')
        ok(abs(a['w']-b['w'])<0.01 and weg(a,b)<0.15, f'beim Werfen läuft oder dreht sie (x={x0}): {weg(a,b):.2f}')
    info['Wurfweiten']=weiten; ok(weiten[1]>weiten[0]+1.0, f'länger wischen wirft nicht weiter: {weiten}')
    await stell('wohnen', 1.2, 2.4, 0.0); await nimm(); await lauf(30); a=await stand()
    await finger('touchStart', (0,90,600)); await finger('touchMove', (0,90,540)); await pg.wait_for_timeout(400); await lauf(30); b=await stand(); await finger('touchEnd'); t=await wo()
    ok(weg(a,b)>0.8 and t['wo']=='hand', f'mit Spielzeug in der Hand kann sie nicht vorwärts laufen: {weg(a,b):.2f} {t["wo"]}')
    await stell('wohnen', 1.2, 2.0, 0.0); await nimm(); await lauf(30); a=await stand()
    await finger('touchStart', (0,300,400)); await finger('touchMove', (0,360,400)); await finger('touchEnd'); b=await stand(); t=await wo()
    ok(abs(a['w']-b['w'])>0.2 and t['wo']=='hand', 'mit Spielzeug seitlich wischen dreht die Kamera nicht')
    # auf den Boden tippen wirft genau dahin, jedes Spielzeug, direkt vor ihre Füße legt es hin, zu weit weg fliegt es so weit, wie sie kommt
    daneben={}
    for id in ('tau','ball','knochen'):
        for x,z in ((2.0,0.9),(0.6,-0.6),(1.6,-1.4)):
            await stell('wohnen', 1.2, 2.2, 0.0); await hund('wohnen', -2.5, -2.0); await js('id=>{const s=__spiel; s.spielzeug.beimWurf_??=s.spielzeug.beimWurf; s.spielzeug.beimWurf=null; for(const o in s.spielzeug.D) if(o!==id&&s.spielzeug.D[o].wo==="raum") s.spielzeug.inRaum(s.spielzeug.D[o],"bad",0,.2,0); const t=s.spielzeug.D[id]; s.spielzeug.nimm(t)}', id); await lauf(30); a=await stand(); await tippe(x,0.0,z); await lauf(5); fliegt=await js('id=>__spiel.spielzeug.D[id].wo==="raum"&&__spiel.spielzeug.D[id].y>0.3', id); await lauf(235); b=await stand(); q=await js('id=>{const t=__spiel.spielzeug.D[id]; return [t.wo,t.x,t.z,t.liegt]}', id)
            d=((q[1]-x)**2+(q[2]-z)**2)**0.5; daneben[id]=max(daneben.get(id,0),round(d,2)); ok(fliegt and q[0]=='raum' and q[3] and d<0.35, f'{id} landet nicht, wo man hintippt ({x},{z}): {q}'); ok(weg(a,b)<0.15, 'beim Werfen läuft sie los')
            await js('()=>{const s=__spiel.spielzeug; s.beimWurf=s.beimWurf_; delete s.beimWurf_}')
    info['so weit landet es höchstens daneben (m)']=daneben
    await stell('wohnen', 1.2, 2.2, 0.0); await hund('wohnen', -2.5, -2.0); await nimm(); await lauf(30); await tippe(1.5,0.0,1.5); await lauf(5); y=await js('()=>__spiel.spielzeug.D.tau.sanft'); await lauf(195); t=await wo(); ok(y and t['wo']!='hand' and ((t['x']-1.5)**2+(t['z']-1.5)**2)**0.5<0.35, f'vor ihre Füße tippen legt es nicht hin: {t}')
    r=await js('()=>{const s=__spiel, z=s.zimmerAlle.wohnen; Object.assign(s.ich,z.punkt(3.8,3.0,2)); s.spielzeug.nimm(s.spielzeug.D.tau); const v={x:s.ich.x,z:s.ich.z}, q=s.spielzeug.wurfNach({x:-4.2,z:-3.4}); return [Math.hypot(q.ziel.x-v.x,q.ziel.z-v.z), z.hindernisse.every(h=>s.moebel.abstand(h,q.ziel.x,q.ziel.z)>0)]}'); ok(4.5<r[0]<6.3 and r[1], f'zu weit getippt: {r}')
    await stell('wohnen', 1.2, 2.2, 0.0); await hund('wohnen', 0.4, 1.4); await js('()=>{Object.assign(__spiel.stand.hund.zustand,{energie:.9,laune:.9,magen:0}); __spiel.hunde.mach("umschauen")}'); await nimm(); await lauf(30); await tippe(0.6,0.0,-0.6); geholt=False
    for _ in range(40):
        await lauf(15); geholt=geholt or await js('()=>__spiel.spielzeug.D.tau.wo==="maul"')
        if geholt: break
    ok(geholt, 'er holt es nicht, wenn man auf den Boden tippt'); await js('()=>__spiel.hunde.mach("umschauen")'); await lauf(60)
    ok(not await pg.is_visible('#kiste') and await js('()=>!document.getElementById("hand")'), 'da ist noch ein Menü fürs Spielzeug')
    # Hund antippen: Menü, Ansehen, Zurück (Trainieren hat seinen eigenen Test)
    await stell('wohnen', 0.2, 1.4); await hund('wohnen', 1.2, 0.2); await js('()=>__spiel.hunde.mach("umschauen")'); await lauf(30)
    H = await js('()=>[__spiel.HUND.x,__spiel.HUND.z]'); await tippe(H[0],0.25,H[1]); ok(await pg.is_visible('#hundmenu'), 'Hund-Menü geht nicht auf')
    ok(await js('[...document.querySelectorAll("#hundmenu button")].map(b=>b.hidden?"":b.dataset.tun).filter(Boolean).join()')=='streicheln,trainieren,ansehen', 'falsche Knöpfe im Hund-Menü')
    await knopf('ansehen'); ok(await js('__spiel.nah') and await pg.is_visible('#hundknopf'), 'Ansehen geht nicht')
    # Ansehen hört nur mit „Zurück“ auf (Nisi, 29.12.): kein Wischen, Antippen, Zwicken, keine Taste und auch er selbst beendet es nicht
    vor=await js('()=>[__spiel.ich.x,__spiel.ich.z,__spiel.ort]'); schaut=lambda: js('__spiel.nah&&!document.getElementById("hundknopf").hidden')
    for was,p,q in [('links oben',(60,300),(60,200)),('links seitlich',(60,600),(150,600)),('rechts',(330,600),(250,560)),('quer',(40,500),(350,420))]:
        a=await js('[__spiel.sicht.w,__spiel.sicht.h]'); await finger('touchStart',(0,*p)); await finger('touchMove',(0,(p[0]+q[0])/2,(p[1]+q[1])/2)); await lauf(20); await finger('touchMove',(0,*q)); await lauf(20); await finger('touchEnd'); await lauf(20); b=await js('[__spiel.sicht.w,__spiel.sicht.h]')
        ok(await schaut(), f'Wischen beendet das Ansehen: {was}'); ok(abs(a[0]-b[0])+abs(a[1]-b[1])>0.05, f'Wischen dreht beim Ansehen nicht: {was} {a} {b}')
    d=await js('__spiel.sicht.d'); await finger('touchStart',(0,110,400)); await finger('touchStart',(0,110,400),(1,280,400))
    for k in (0.3,0.6,1): await finger('touchMove',(0,110-60*k,400),(1,280+60*k,400))
    await finger('touchEnd'); await lauf(10); ok(await schaut() and await js('__spiel.sicht.d')<d-0.2, 'Zwicken zoomt beim Ansehen nicht')
    for x,y in [(40,120),(350,300),(40,420),(350,640),(195,740),(120,250)]: await pg.wait_for_timeout(60); await pg.touchscreen.tap(x,y); await lauf(20); ok(await schaut(), f'Antippen beendet das Ansehen: {x} {y}')
    await js('()=>{document.getElementById("hundmenu").hidden=true; __spiel.tasten.KeyW=true}'); await lauf(60); await js('()=>{__spiel.tasten.KeyW=false}'); ok(await schaut() and await js('()=>[__spiel.ich.x,__spiel.ich.z,__spiel.ort]')==vor and not await js('!!__spiel.gang'), 'sie läuft beim Ansehen los')
    # Spielzeug vor ihm stört das Antippen nicht. Er geht aus dem Zimmer: sie geht mit
    await js('()=>{const s=__spiel,t=s.spielzeug.D.tau; s.sicht.d=2.2; s.spielzeug.nimm(t); s.spielzeug.leg({x:s.HUND.x+Math.sin(s.sicht.w)*0.3,z:s.HUND.z+Math.cos(s.sicht.w)*0.3}); s.hunde.mach("sitz")}'); await lauf(60)
    H = await js('()=>[__spiel.HUND.x,__spiel.HUND.z]'); await tippe(H[0],0.25,H[1]); ok(await pg.is_visible('#hundmenu') and await js('__spiel.spielzeug.D.tau.wo==="raum"') and await schaut(), 'beim Ansehen trifft der Finger das Spielzeug statt ihn')
    await js('()=>{document.getElementById("hundmenu").hidden=true}')
    for ziel in ('kueche','schlaf','bad','wohnen'):
        da=await js("""z=>{const s=__spiel,H=s.HUND,k=__kam.position.clone(); let weit=0, vorher=s.ort; window.__ohneBild=1; s.hunde.gen=(function*(){ yield* s.hunde.inZimmer(z,1.2); s.hunde.mach('sitz'); yield; })(); for(let i=0;i<60*60&&(s.ort!==z||H.ort!==z);i++){ s.bildschritt(1/60); if(!s.nah) return 'aus'; if(s.ort===vorher) weit=Math.max(weit,k.distanceTo(__kam.position)*60); vorher=s.ort; k.copy(__kam.position); } for(let i=0;i<60;i++) s.bildschritt(1/60); const p=s.welpe.objekt.position; return [s.ort===z&&H.ort===z&&s.nah, Math.round(weit*10)/10, Math.round(Math.hypot(s.ziel.x-p.x,s.ziel.z-p.z)*100)/100, Math.abs(s.ich.x)<s.zimmerAlle[z].B&&Math.abs(s.ich.z)<s.zimmerAlle[z].T]}""", ziel)
        ok(da!='aus' and da[0] and da[1]<12 and da[2]<0.2 and da[3], f'geht er nach {ziel}, bleibt die Ansicht nicht bei ihm: {da}')
    await pg.tap('#hundknopf'); await lauf(30); ok(not await js('__spiel.nah') and not await pg.is_visible('#hundknopf') and await js('__spiel.sicht.d')>=2.6, 'Zurück geht nicht')
    a=await stand(); await finger('touchStart',(0,90,600)); await finger('touchMove',(0,90,540)); await lauf(30); await finger('touchEnd'); ok(weg(a,await stand())>0.2, 'nach dem Ansehen läuft sie nicht')
    # lange zusehen: Durst, Hunger und Schlaf gehen vor, die Ansicht bleibt trotzdem
    zus=await js("""()=>{const s=__spiel,H=s.HUND,z=s.stand.hund.zustand,orte=new Set(), tat=new Set(); window.__ohneBild=1; const alt={...z}; s.hunde.mach('umschauen'); s.nahAn(true); for(let i=0;i<60*600;i++){ if(i===60*200) z.durst=0.95; if(i===60*300) z.hunger=0.95; s.bildschritt(1/60); orte.add(s.ort); tat.add(s.hunde.name); if(!s.nah) return 'aus nach '+Math.round(i/60)+' s, '+s.hunde.name; } const e={zimmer:orte.size,durst:z.durst,hunger:z.hunger,tat:[...tat].join()}; s.nahAn(false); Object.assign(z,alt); return e}"""); info['zugesehen']=zus
    # die Kamera steckt dabei nie in einem Möbel, springt nicht, und danach ist wieder alles da (blick.js)
    moe=await js("""()=>{const s=__spiel,H=s.HUND,m=s.moebel,K=__kam; window.__ohneBild=1; let n=0,drin=0,naeher=0,sprung=0; for(const ort of ['wohnen','kueche','schlaf','bad']){ s.nahAn(false); s.betrete(ort); const p=s.zimmerAlle[ort].punkt(0.3,0.3,4), e=s.zimmerAlle[ort].punkt(1.2,1.0,4); Object.assign(s.ich,e); Object.assign(H,{ort,x:p.x,z:p.z,y:0.022,platz:null}); s.hunde.mach('umschauen'); s.nahAn(true); let D0=0, v=0; for(let i=0;i<60*60;i++){ if(i%240===0) v=(Math.random()-0.5)*0.03; s.sicht.w+=v; const o=s.ort; s.bildschritt(1/60); n++; const k=K.position; if(m.liste.some(q=>q.g?.visible&&m.ortVon(q)===s.ort&&m.amBoden(q)&&k.y<q.d.hoch&&m.formen(q).some(f=>m.abstand(f,k.x,k.z)<0))) drin++; const D=k.distanceTo(s.ziel); if(D<s.sicht.d*0.97) naeher++; if(D0&&o===s.ort) sprung=Math.max(sprung,Math.abs(D-D0)); D0=D; } } s.nahAn(false); s.bildschritt(1/60); return {drin, naeher:Math.round(naeher/n*100), sprung:Math.round(sprung*100)/100, weg:m.liste.filter(q=>q.g&&!q.g.visible).map(q=>q.id)}}"""); info['Kamera beim Ansehen']=moe
    ok(moe['drin']==0 and moe['naeher']>3 and moe['sprung']<0.1 and not moe['weg'], f'Kamera beim Ansehen: {moe}')
    ok(isinstance(zus,dict) and zus['zimmer']>1 and zus['durst']<0.7 and zus['hunger']<0.8, f'zehn Minuten zusehen klappt nicht: {zus}')
    # Radio: antippen öffnet das Menü, Song aussuchen, sie geht hin und schaltet ein; wechseln und ausschalten
    async def radio(): await tippe(-2.34,0.56,1.76)
    async def song(id): await pg.wait_for_timeout(420); await pg.tap(f'#radiomenu [data-song={id}]')
    ok(await js('__spiel.radio.an&&__spiel.radio.wahl==="wobbly"&&__spiel.radio.laeuft&&__spiel.radio.datei.includes("wobbly_paws")'), 'die Musik läuft nicht von allein'); await js('()=>__spiel.radio.aus()'); await pg.wait_for_timeout(600)
    await stell('wohnen', -0.5, 1.9); await hund('wohnen', 2.5, -1.5); await radio(); ok(await pg.is_visible('#radiomenu') and not await js('__spiel.radio.an||!!__spiel.gang'), 'Radio antippen öffnet kein Menü')
    ok(await js('[...document.querySelectorAll("#radiomenu span")].map(b=>b.textContent).join()')=='Sunlight and Wobbly Paws,Sunlight on the Rug,Sunlight on the Hearth,The View from the Window,Alle nacheinander', 'falsche Songs im Radio'); b=await pg.locator('#radiomenu').bounding_box(); ok(b['x']>=0 and b['x']+b['width']<=390 and b['y']>=0 and b['y']+b['height']<=780, f'Radio-Menü ragt aus dem Bild: {b}')
    await radio(); ok(not await pg.is_visible('#radiomenu'), 'nochmal antippen schließt das Radio-Menü nicht'); await radio(); await finger('touchStart', (0,300,700)); await finger('touchEnd'); ok(not await pg.is_visible('#radiomenu'), 'danebentippen schließt das Radio-Menü nicht')
    zeiten={}
    for id,datei in (('hearth','sunlight_on_the_hearth'),('window','the_view_from_the_window'),('rug','sunlight_on_the_rug')):
        await radio(); await song(id); await lauf(400); ok(await js('__spiel.radio.an&&__spiel.radio.lied')==id and datei in await js('__spiel.radio.datei'), f'{id} wird nicht gespielt'); await pg.wait_for_timeout(1500); zeiten[id]=await js('__spiel.radio.laeuft&&__spiel.radio.zeit'); ok(zeiten[id]>0.5, f'{id} läuft nicht: {zeiten[id]}')
    info['ton']=await js('__spiel.radio.ton'); ok(info['ton']=='running', 'kein Ton'); await radio(); ok(await js('[...document.querySelectorAll("#radiomenu [aria-pressed=true]")].map(b=>b.dataset.song).join()')=='rug', 'der laufende Song ist nicht markiert')
    # ohne Naht (nahtlos.js): kurz vor dem Ausklingen setzt der Anfang ein, beide überlappen, dann läuft nur noch der neue. „Alle“ geht zum nächsten Song weiter
    PAAR='__spiel.radio.laufend'
    ok(not await js('performance.getEntriesByType("resource").some(e=>e.name.endsWith(".mp3")&&e.initiatorType==="audio")||!!document.querySelector("audio,video")'), 'Musik über <audio>: Android meldet sie als Medienwiedergabe')
    async def ende(): await js('async()=>{const {SONGS}=await import("./radio.js"), r=__spiel.radio; await r.springe(SONGS.find(l=>l.id===r.lied).raus-0.5)}'); await pg.wait_for_timeout(2000); beide=await js(PAAR); await pg.wait_for_timeout(3500); return beide, await js(PAAR)
    await radio(); beide,danach=await ende(); info['Übergang Schleife']=[beide,danach]; ok(len(beide)==2 and len(danach)==1 and 'sunlight_on_the_rug' in danach[0][0] and danach[0][1]<14, f'die Schleife hat eine Naht: {beide} {danach}')
    await radio(); await song('alle'); await lauf(400); await pg.wait_for_timeout(500); ok(await js('__spiel.radio.wahl==="alle"&&__spiel.radio.lied==="rug"&&__spiel.radio.zeit>3'), 'Alle fängt den laufenden Song von vorn an')
    for nach in ('hearth','window','wobbly'):
        beide,danach=await ende(); ok(len(beide)==2 and len(danach)==1 and await js('__spiel.radio.lied')==nach, f'Alle: {nach} kommt nicht dran: {beide} {danach}')
    await radio(); ok(await js('[...document.querySelectorAll("#radiomenu [aria-pressed=true], #radiomenu .jetzt")].map(b=>b.dataset.song).sort().join()')=='alle,wobbly', 'Alle ist nicht markiert')
    await song('alle'); await lauf(400); await pg.wait_for_timeout(700); ok(not await js('__spiel.radio.an||__spiel.radio.laeuft'), 'Radio geht nicht aus'); ok(await js('localStorage.getItem("pawvale_radio")')=='aus', 'aus wird nicht gemerkt')
    # Sofa: Hund liegt drauf, sie setzt sich, er springt runter und bleibt unten
    await stell('wohnen', -1.4, 1.6, 1.4); await hund('wohnen', -2.6, -1.0); await js('()=>__spiel.hunde.mach("schlafen","sofa")'); await lauf(600)
    await js('()=>{const S=__spiel.spielzeug; for(const k in S.D) if(S.D[k].wo==="raum"){ S.inRaum(S.D[k],"bad",0,S.D[k].r+0.024,0); S.D[k].liegt=true; }}')      # sonst trifft der Finger das Tau, das davor liegt
    await tippe(-3.9,0.6,2.7); await lauf(660); z=await js('()=>({l:__spiel.lage?.art, p:__spiel.HUND.platz?.art||null, f:[__spiel.figur.objekt.position.x,__spiel.figur.objekt.position.z]})')
    ok(z['l']=='sofa' and abs(z['f'][0]+3.69)<0.03 and abs(z['f'][1]-1.95)<0.03, f'sitzt nicht auf dem Sofa: {z}'); ok(z['p']!='sofa', 'Hund noch auf dem Sofa')
    for i in range(12):
        await js('()=>__spiel.hunde.mach(Math.random()<0.5?"schlafen":"ausruhen")'); await lauf(300); ok(await js('__spiel.HUND.platz?.art')!='sofa', 'Hund springt zu ihr aufs Sofa')
    await finger('touchStart', (0,90,600)); await finger('touchMove', (0,140,600)); await lauf(90); await finger('touchEnd'); await lauf(5)
    ok(await js('!__spiel.lage && Math.hypot(__spiel.figur.objekt.position.x-__spiel.ich.x, __spiel.figur.objekt.position.z-__spiel.ich.z)<0.01'), 'steht beim Loslaufen nicht auf')
    # Bett
    await stell('schlaf', 1.6, 1.2, 0.2, 0.8); await hund('wohnen', 1.0, 0.0); await tippe(-0.4,0.6,-1.2); fig='__spiel.figur.objekt.position.x'
    for i in range(60):
        await lauf(6)
        if await js('!!__spiel.lage'): break
    await lauf(45); x=await js(fig); ok(abs(x+1.50)<0.05, f'setzt sich nicht erst auf die Bettkante: {x}')
    await lauf(240); z=await js('()=>({l:__spiel.lage?.art, f:[__spiel.figur.objekt.position.x,__spiel.figur.objekt.position.z]})'); ok(z['l']=='bett' and abs(z['f'][0]+1.15)<0.03, f'liegt nicht im Bett: {z}')
    await finger('touchStart', (0,90,600)); await finger('touchMove', (0,140,600)); await lauf(150); await finger('touchEnd'); await lauf(5)
    ok(await js('!__spiel.lage && Math.hypot(__spiel.figur.objekt.position.x-__spiel.ich.x, __spiel.figur.objekt.position.z-__spiel.ich.z)<0.01'), 'kommt nicht aus dem Bett')
    # Näpfe und Körbchen
    for name,dz,soll in [('fressen',0.26,'fressen'),('trinken',-0.26,'trinken')]:
        q = await js('n=>{const p=__spiel.zimmerAlle.kueche.plaetze.find(p=>p.art===n); return [p.nah.x-0.405,p.nah.z]}', name)
        await stell('kueche', q[0]+2.0, q[1]+0.6, 0.9, 0.8, 5.5); await hund('kueche', q[0]+1.9, q[1]-0.8); await js('()=>{const n=__spiel.stand.haus.napf; n.menge=n.wasser=0}'); await tippe(q[0],0.12,q[1]); ok(await pg.is_visible('#napfmenu') if soll=='fressen' else await js('!!__spiel.gang'), f'{name} antippen geht nicht')
    await stell('wohnen', -0.8, 0.6, 0.5, 0.9); await hund('wohnen', 0.5, -1.5); await tippe(-3.62,0.15,-0.36); await lauf(60); ok(await js('__spiel.hunde.name')=='schlafen' and await js('__spiel.HUND.will')=='koerbchen', 'Körbchen antippen geht nicht')
    # durch jede Tür: Zoom und Neigung bleiben, wie man sie eingestellt hat
    for von,nach in [('wohnen','schlaf'),('schlaf','wohnen'),('wohnen','kueche'),('kueche','wohnen'),('wohnen','bad'),('bad','wohnen')]:
        await stell(von, 0, 1, 0.3, 0.9, 3.8)
        await js('n=>{const s=__spiel; s.betrete(s.ort); const t=s.zimmerAlle[s.ort].tueren.find(t=>t.nach===n), [nx,nz]=t.n, c=Math.cos(s.sicht.w), si=Math.sin(s.sicht.w); s.ich.x=t.x-nx*0.8; s.ich.z=t.z-nz*0.8; s.joy.x=nx*c-nz*si; s.joy.y=nx*si+nz*c}', nach)
        for i in range(30):
            await lauf(6)
            if await js('__spiel.ort') == nach: break
        await js('()=>{__spiel.joy.x=__spiel.joy.y=0}'); await lauf(60)
        o,d,h = await js('()=>[__spiel.ort,__spiel.sicht.d,__spiel.sicht.h]')
        ok(o==nach and abs(d-3.8)<0.001 and abs(h-0.9)<0.001, f'Zoom beim Türwechsel {von}->{nach}: {o} {d} {h}')
    return info, fehler

ZIMMER = '()=>{for(const r of ["wohnen","kueche","schlaf","bad"]) __spiel.lichtFertig(__spiel.baue(r))}'
UMSTELLEN = '''async()=>{const s=__spiel, m=s.moebel, H=s.HUND, Z=s.zimmerAlle, ORTE=Object.keys(Z), aus={}, fehler=[], f=x=>{ if(fehler.length<30) fehler.push(x) }; window.__ohneBild=1; let zz=1+(Math.random()*1e6|0); aus.saat=zz; const zuf=()=>(zz=zz*16807%2147483647)/2147483647;
 const lauf=n=>{ for(let i=0;i<n;i++) s.bildschritt(1/60); }, setz=(id,l)=>{ const q=m.alle[id], alt=m.ortVon(q); q.lage=l; m.setze(q); for(const o of new Set([alt,m.ortVon(q)])) if(o) m.ordne(Z[o]); };
 for(const q of m.liste) if(!q.lage.lager){ const w=m.passt(q,q.lage); if(w) f('Anfangsplatz passt nicht: '+q.id+' '+w); }
 let gesessen=0, gezogen=0; const setzen=(o,q,abbruch=0)=>{ Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; const n=q.id+' in '+o, z=Z[o], im=()=>z.hindernisse.some(h=>m.abstand(h,s.ich.x,s.ich.z)<0.2), F=()=>s.figur.objekt.position; s.betrete(o); H.ort=ORTE.find(k=>k!==o); H.platz=null; H.y=0.022; s.hunde.mach('sitzen'); s.HUND.w=0; const sp=z.punkt(z.spawn.x,z.spawn.z,2); s.ich.x=sp.x; s.ich.z=sp.z; s.setzHin(q);
   let i=0; while(!s.lage&&i++<60*25) lauf(1); if(!s.lage){ f('kommt nicht hin: '+n); return; } let lx=F().x, lz=F().z, sprung=0; const schau=k=>{ for(let j=0;j<k;j++){ lauf(1); sprung=Math.max(sprung,Math.hypot(F().x-lx,F().z-lz)); lx=F().x; lz=F().z; } };
   schau(abbruch?abbruch*60|0:60*7); if(!abbruch){ gesessen++; if(q.ziehen) gezogen++; if(Math.hypot(F().x-q.pose.x,F().z-q.pose.z)>0.03) f('sitzt daneben: '+n+' '+Math.hypot(F().x-q.pose.x,F().z-q.pose.z).toFixed(2)); }
   s.joy.y=-0.6; schau(3); s.joy.y=0; schau(60*3); if(s.stuhl||s.lage) f('steht nicht auf: '+n); if(im()) f('steht danach im Möbel: '+n); if(sprung>0.09) f('springt beim Setzen: '+n+' '+sprung.toFixed(2)); const g=q.s.g.position; if(Math.hypot(g.x-q.s.lage.x,g.z-q.s.lage.z)>0.001) f('Stuhl steht woanders: '+n); };
 for(const o of ORTE) for(const q of Z[o].tipp) if(q.sitz){ if(!q.pose){ f('kein Sitzplatz: '+q.id); continue; } setzen(o,q); if(q.ziehen) for(const t of [0.15,0.6,1.1,1.5,2.1,2.8,3.3,3.9,4.6]) setzen(o,q,t); } { const alle=m.liste.filter(s=>!s.fehlt&&s.d.tipp?.some(t=>t.sitze)).length; if(gesessen!==alle) f('sitzt nur auf '+gesessen+' von '+alle+' Sitzmöbeln'); if(!gezogen) f('kein Stuhl wird gezogen'); }
 // Sofa mitten im Zimmer und schräg: sie setzt sich, der Hund springt drauf
 const start=Object.fromEntries(m.liste.map(q=>[q.id,{...q.lage}]));
 for(const w of [0,0.6,Math.PI,-2.2]){ const l=m.naechste(m.alle.sofa,{ort:'wohnen',x:1.6,z:0.2,w},1.5); if(!l){ f('Sofa passt nicht bei '+w); continue; } setz('sofa',l); s.betrete('wohnen'); s.ich.x=-1; s.ich.z=-1.2; const q=Z.wohnen.tipp.find(t=>t.id==='sofa'); if(!q.pose){ f('Sofa ohne Sitzplatz bei '+w); continue; }
   const dx=q.pose.x-l.x, dz=q.pose.z-l.z, a=dx*Math.cos(l.w)-dz*Math.sin(l.w), b=dx*Math.sin(l.w)+dz*Math.cos(l.w); if(Math.abs(b-0.33)>0.01||Math.abs(a)>0.7) f('Sitzstelle falsch '+a+' '+b);
   H.ort='wohnen'; H.x=-0.5; H.z=-2; H.y=0.022; H.platz=null; Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; s.hunde.mach('schlafen','sofa'); lauf(60*14); if(H.platz?.id!=='sofa'||m.abstand(m.formen(m.alle.sofa)[0],H.x,H.z)>-0.1) f('Hund kommt nicht aufs Sofa bei '+w+' '+s.hunde.name+' '+H.x.toFixed(2)+' '+H.z.toFixed(2)); }
 // Bett mit der linken Seite an der Wand: sie steigt rechts ein
 setz('nachttisch2',{lager:true}); setz('hundebett',{lager:true}); setz('pokalregal',{lager:true}); setz('bett',m.klemme(m.alle.bett,{ort:'schlaf',x:-3,z:-1.77,w:0})); { const q=Z.schlaf.tipp.find(t=>t.id==='bett'); if(!q.kante||q.kante.x<m.alle.bett.lage.x) f('Bett: nimmt nicht die freie Seite '+JSON.stringify(q.kante)); }
 // Näpfe ins Wohnzimmer: er findet sie, und sie dürfen nicht ins Lager
 const n=m.naechste(m.alle.naepfe,{ort:'wohnen',x:3.9,z:-3.2,w:-Math.PI/2},2); setz('naepfe',n); H.ort='schlaf'; H.x=1; H.z=0.5; H.platz=null; H.y=0.022; s.stand.hund.zustand.durst=0.9; Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; s.hunde.mach('trinken'); lauf(1); let am=9; for(let i=0;i<60*40&&s.hunde.name==='trinken';i++){ lauf(1); if(H.ort==='wohnen') am=Math.min(am,Math.hypot(H.x-n.x,H.z-n.z)); } if(s.stand.hund.zustand.durst>0.3||am>0.6) f('findet die Näpfe im Wohnzimmer nicht '+am.toFixed(2)); if(!m.alle.naepfe.d.bleibt) f('Näpfe dürfen ins Lager');
 // Türen und Wege bleiben frei
 for(const [o,x,z] of [['wohnen',4.2,-1.72],['wohnen',0,-3.5],['kueche',-2.8,1.55],['schlaf',2.8,1.35]]) if(!m.passt(m.alle.kleiderschrank,{ort:o,x,z,w:0})) f('Schrank darf vor die Tür in '+o);
 for(const id in start) m.alle[id].lage={...start[id]}; m.liste.forEach(m.setze); ORTE.forEach(o=>m.ordne(Z[o]));
 // Zufall: alles kreuz und quer, dann lebt der Hund darin. Die gekauften Möbel (Röhre, Matte, Deko) sind dabei
 const spielsachen=s.stand.haus.inventar.spielzeug; s.stand.haus.inventar.spielzeug=[...new Set([...spielsachen,'roehre','schnueffelmatte'])]; const deko_=s.stand.haus.deko; s.stand.haus.deko=m.liste.filter(q=>q.d.deko).map(q=>q.id);
 let zahl=0, abgelehnt=0, laengste=0; for(let runde=0;runde<3;runde++){ for(let i=0;i<160;i++){ const q=m.liste[zuf()*m.liste.length|0], o=ORTE[zuf()*4|0], z=Z[o]; let l;
     if(q.d.art==='wand') l={ort:o,wand:['hinten','vorne','links','rechts'][zuf()*4|0],u:(zuf()-0.5)*2*z.T,y:1+zuf()*1.5}; else if(q.d.klein&&zuf()<0.6){ const h=m.liste.filter(h=>h.d.ablage&&m.ortVon(h)), a=h[zuf()*h.length|0]; l={auf:a.id,x:(zuf()-0.5),y:0,z:(zuf()-0.5)*0.5,w:zuf()*6}; } else l={ort:o,x:(zuf()-0.5)*2*z.B,z:(zuf()-0.5)*2*z.T,w:zuf()*6.28};
     const t=performance.now(), p=m.naechste(q,l); laengste=Math.max(laengste,performance.now()-t); if(p){ zahl++; setz(q.id,p); } else abgelehnt++; }
   for(const q of m.liste) if(!q.lage.lager){ const w=m.passt(q,q.lage); if(w) f('nach dem Umstellen passt nicht: '+q.id+' '+w); if(!q.g.parent) f('hängt nirgends: '+q.id); }
   for(const o of ORTE){ const z=Z[o]; s.lichtFertig(z); if(!z.tipp.length&&o==='nie') f(o); for(const p of z.plaetze) if(p.vor&&z.hindernisse.some(h=>m.abstand(h,p.vor.x,p.vor.z)<0.2)) f('Platz '+p.id+' liegt im Möbel'); }
   // auf alles setzen, was zum Sitzen da ist, und wieder aufstehen, auch mittendrin
   for(const o of ORTE) for(const q of Z[o].tipp) if(q.sitz&&q.pose) setzen(o,q,runde<2?0:zuf()*5);
   for(const o of [s.ort,H.ort]) for(const p of [s.ich,H]) if(1){ const r=p===H?H.ort:s.ort, q=Z[r].punkt(p.x,p.z,9); Object.assign(p,q); } H.platz=null; H.y=0.022; s.hunde.mach('umschauen');
   let lx=H.x,lz=H.z,lo=H.ort, still=0; const namen={}; for(let i=0;i<60*240;i++){ if(i%900===0){ const r=ORTE[zuf()*4|0]; s.betrete(r); const sp=Z[r].spawn, q=Z[r].punkt(sp.x,sp.z,2); s.ich.x=q.x; s.ich.z=q.z; } s.bildschritt(1/60); namen[s.hunde.name]=1;
     if(!H.platz&&!H.innen&&H.y<0.03&&Z[H.ort].hindernisse.some(h=>m.abstand(h,H.x,H.z)<-0.02)) f('Hund in Möbeln: '+H.ort+' bei '+s.hunde.name); const d=Math.hypot(H.x-lx,H.z-lz); if(H.ort===lo&&d>0.12) f('Hund springt '+d.toFixed(2)+' bei '+s.hunde.name); lx=H.x; lz=H.z; lo=H.ort; }
   aus['Runde '+(runde+1)]=Object.keys(namen).filter(Boolean).length+' Verhalten'; await new Promise(r=>setTimeout(r)); }
 s.hunde.pause(); s.stand.haus.inventar.spielzeug=spielsachen; s.stand.haus.deko=deko_; aus.gesessen=gesessen; aus['Stühle gezogen']=gezogen; aus.umgestellt=zahl; aus.abgelehnt=abgelehnt; aus['längste Suche ms']=Math.round(laengste);
 for(const id in start) m.alle[id].lage={...start[id]}; m.liste.forEach(m.setze); ORTE.forEach(o=>{ m.ordne(Z[o]); s.neuesLicht(Z[o]); s.lichtFertig(Z[o]); }); m.merke(); if(Object.keys(s.stand.haus.zimmer.moebel).length) f('Ausgangslage wird gespeichert: '+Object.keys(s.stand.haus.zimmer.moebel)); s.betrete('wohnen'); s.ich.x=0.2; s.ich.z=0.5;
 return [aus,[...new Set(fehler)]]}'''

async def pinseln(pg):      # der Pinsel-Modus mit echten Fingern
    cdp = await pg.context.new_cdp_session(pg); fehler=[]; js=pg.evaluate
    async def finger(art, *pkt): await cdp.send('Input.dispatchTouchEvent', {'type':art, 'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pkt)]}); await pg.wait_for_timeout(40)
    async def lauf(n): await js('n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60)}', n)
    def ok(b, t):
        if not b: fehler.append('Pinsel: '+t)
    lage = lambda id: js('id=>({...__spiel.moebel.alle[id].lage})', id)
    schirm = lambda x,y,z: js('([x,y,z])=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const v=new __THREE.Vector3(x,y,z).project(__kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}', [x,y,z])
    ort_ = lambda id: js('id=>{const q=__spiel.moebel.alle[id]; __spiel.szene.updateMatrixWorld(); const v=q.g.getWorldPosition(new __THREE.Vector3()); if(!q.d.wandmass) v.y+=Math.min(0.3,(q.d.hoch??0)/2); return v.toArray()}', id)
    async def sicht(x, z, d=11, w=0.4, h=1.0): await js('([x,z,d,w,h])=>{const s=__spiel; s.pinsel.soll.set(x,0.6,z); Object.assign(s.sicht,{d,w,h})}', [x,z,d,w,h]); await lauf(80)
    async def tippe(id):
        await pg.wait_for_timeout(60); a=await schirm(*await ort_(id)); await pg.touchscreen.tap(*a); await lauf(3); g=await js('__spiel.pinsel.wahl?.id'); ok(g==id, f'{id} antippen wählt {g}')
    async def ziehe(id, x, y, z, tiefer=0):      # tiefer: kleine Sachen schweben beim Ziehen 46 px über dem Finger
        a=await schirm(*await ort_(id)); b=await schirm(x,y,z); b[1]+=tiefer; await finger('touchStart', a)
        for i in range(1,9): await finger('touchMove', (a[0]+(b[0]-a[0])*i/8, a[1]+(b[1]-a[1])*i/8)); await lauf(2)
        await lauf(10); await finger('touchEnd'); await lauf(20); return await lage(id)
    await js('()=>{const s=__spiel; s.betrete("wohnen"); s.ich.x=0.2; s.ich.z=0.5; s.HUND.ort="wohnen"; s.hunde.mach("sitzen")}'); await lauf(20); vor=await js('({...__spiel.sicht})')
    await js('()=>__spiel.tuerMenue.zu()')      # beim Umstellen ist sie vielleicht gerade gegen die Haustür gelaufen
    await pg.tap('#pinselknopf'); await lauf(5); ok(await js('__spiel.pinsel.an && !__spiel.figur.objekt.visible && !__spiel.welpe.objekt.visible') and not await pg.is_visible('#muenzen'), 'geht nicht an')
    await sicht(-1.5,1.5); await tippe('couchtisch') if False else await js('()=>__spiel.pinsel.waehle(__spiel.moebel.alle.couchtisch)'); l=await ziehe('couchtisch', 1.0, 0.22, 0.6); ok(abs(l['x']-1.0)<0.5 and abs(l['z']-0.6)<0.5, f'Tisch landet falsch: {l}'); ok(await js('__spiel.moebel.ortVon(__spiel.moebel.alle.radio)')=='wohnen' and (await lage('radio')).get('auf')=='couchtisch', 'Radio bleibt nicht auf dem Tisch')
    await pg.tap('#auswahl [data-dreh="1"]'); await lauf(20); w=(await lage('couchtisch'))['w']; ok(min(abs(w-3.1416*k/4) for k in range(-4,5))<0.01 and abs(w-1.5708)>0.5, f'45 Grad drehen: {w}')
    b=await (await pg.query_selector('#auswahl [data-dreh="-1"]')).bounding_box(); await finger('touchStart', (b['x']+20,b['y']+20)); await lauf(40); await finger('touchEnd'); await lauf(20); w2=(await lage('couchtisch'))['w']; ok(abs(w2-w)>0.2 and min(abs(w2-3.1416*k/4) for k in range(-4,5))>0.01, f'halten dreht nicht frei: {w} {w2}')
    await pg.tap('#auswahl [data-ok]'); await lauf(3); ok(await js('!__spiel.pinsel.wahl'), 'Passt wählt nicht ab'); await tippe('sessel')
    d=(await js('__spiel.sicht.d')); await finger('touchStart', (300,300)); await finger('touchStart', (300,300),(340,420)); await finger('touchMove', (300,260),(340,460)); await finger('touchEnd'); ok(await js('__spiel.sicht.d')<d-0.5, 'Zoom geht nicht'); await js('()=>__spiel.pinsel.waehle(null)')
    w=await js('__spiel.sicht.w'); await finger('touchStart', (90,500)); await finger('touchMove', (150,500)); await finger('touchEnd'); ok(abs(await js('__spiel.sicht.w')-w)>0.2, 'Kamera drehen geht nicht')
    await sicht(0.4,2.6,8); await js('()=>{const s=__spiel; s.pinsel.waehle(s.moebel.alle.bluemchen)}'); t=await lage('couchtisch'); l=await ziehe('bluemchen', t['x'], 0.443, t['z'], 46); ok(l.get('auf')=='couchtisch', f'Blümchen landet nicht auf dem Tisch: {l}')
    await sicht(0,-2,11); await js('()=>{const s=__spiel; s.pinsel.waehle(s.moebel.alle.leine)}'); l=await ziehe('leine', 1.0, 1.9, -3.9); ok(l.get('wand')=='hinten' and abs(l['u']-1.0)<0.25, f'Leine hängt falsch: {l}')
    # Lager, anderes Zimmer, rückgängig
    await js('()=>{const s=__spiel; s.pinsel.waehle(s.moebel.alle.couchtisch)}'); await pg.tap('#auswahl [data-lager]'); await lauf(5); ok(await pg.inner_text('#lagerknopf i')=='4', 'Lager zählt falsch (Tisch, Radio, Kaktus, Blümchen): '+await pg.inner_text('#lagerknopf i'))
    await pg.tap('#zimmerwahl [data-zimmer=kueche]'); await lauf(30); await js('()=>__spiel.pinsel.waehle(__spiel.moebel.alle.naepfe)'); await pg.tap('#auswahl [data-lager]'); await lauf(3); ok((await lage('naepfe')).get('ort')=='kueche' and 'Näpfe' in await pg.inner_text('#meldung'), 'Näpfe lassen sich wegräumen'); await pg.tap('#auswahl [data-ok]')
    await pg.tap('#lagerknopf'); await pg.wait_for_timeout(400); ok(await js('[...document.querySelectorAll("#lager .liste img")].every(i=>i.src.length>3000)'), 'Bilder im Lager fehlen'); await pg.tap('#lager .liste button:has-text("Couchtisch") >> nth=0'); await lauf(30); l=await lage('couchtisch'); ok(l.get('ort')=='kueche' and not await pg.is_visible('#lager'), f'Tisch kommt nicht in die Küche: {l}'); ok(await js('__spiel.moebel.ortVon(__spiel.moebel.alle.radio)')=='kueche', 'Radio kommt nicht mit')
    a=await js('JSON.stringify(__spiel.moebel.liste.map(s=>s.lage))'); await pg.tap('#auswahl [data-ok]'); await pg.tap('#rueckgaengig'); await lauf(3); ok(await js('!!__spiel.moebel.alle.couchtisch.lage.lager'), 'Rückgängig geht nicht')
    await pg.tap('#lagerknopf'); await pg.wait_for_timeout(300); await pg.tap('#lager .liste button:has-text("Couchtisch") >> nth=0'); await lauf(30); await pg.tap('#pinselfertig'); await lauf(30)
    ok(await js('!__spiel.pinsel.an && __spiel.figur.objekt.visible && __spiel.ort')=='kueche' and await pg.is_visible('#pinselknopf') and not await pg.is_visible('#leiste'), 'geht nicht aus'); n=await js('({...__spiel.sicht})'); ok(all(abs(n[k]-vor[k])<1e-6 for k in 'whd'), 'Kamera steht danach anders')
    ok(await js('()=>{const s=__spiel,z=s.zimmerAlle[s.ort]; return !z.hindernisse.some(h=>s.moebel.abstand(h,s.ich.x,s.ich.z)<0.2)}'), 'sie steht danach im Möbel')
    # Badewanne: leer, bis gebadet wird; läuft ein, behält ihr Wasser und wird von ihr abgelassen
    await js('()=>{const s=__spiel; s.betrete("bad"); s.ich.x=-0.6; s.ich.z=0.9; Object.assign(s.sicht,{w:0.2,h:0.75,d:5}); s.ziel.set(-0.3,0.8,0.3); s.HUND.ort="wohnen"}'); await lauf(40); W=lambda: js('({...__spiel.stand.haus.wanne})')
    ok((await W())['wasser']==0 and await js('__spiel.moebel.alle.badewanne.g.children.filter(g=>!g.isMesh&&g.children.some(m=>m.material?.uniforms)).every(g=>g.children.every(m=>!m.visible))'), 'Wanne ist am Anfang nicht leer')
    a=await schirm(0.15,0.4,-1.3); await pg.touchscreen.tap(*a); await lauf(3); ok(await js('!!__spiel.gang') and (await W())['laeuft']==0, 'leere Wanne antippen'); await js('()=>{const s=__spiel; s.joy.y=0.6; s.bildschritt(1/60); s.joy.y=0; s.wanne().fuelle(); s.stand.haus.wanne.benutzt=1}'); await lauf(60*11); w=await W(); voll=w['wasser']; ok(0.5<voll<=1 and w['laeuft']==0, f'Wanne läuft nicht voll: {w}')      # gebadet wird in baden()
    await js('()=>__spiel.wanne().schaum(0.7)'); await lauf(60*20); ok((await W())['wasser']==voll, 'Wasser verschwindet von selbst'); a=await schirm(0.15,0.4,-1.3); await pg.touchscreen.tap(*a); await lauf(60*14); w=await W(); ok(w=={'wasser':0,'schaum':0,'laeuft':0,'benutzt':0}, f'Wasser läuft nicht ab: {w}')
    await js('()=>{const s=__spiel; s.wanne().fuelle(); s.betrete("kueche"); s.ich.x=s.zimmerAlle.kueche.spawn.x; s.ich.z=s.zimmerAlle.kueche.spawn.z}'); await lauf(60*3)
    # sie sitzt am Tisch, wenn die App zugeht
    await js('()=>{const s=__spiel; s.betrete("kueche"); s.setzHin(s.zimmerAlle.kueche.tipp.find(q=>q.id==="stuhl2"))}'); await lauf(60*14); ok(await js('__spiel.lage?.id')=='stuhl2', 'sitzt nicht auf dem Stuhl'); sitzt=await js('__spiel.figur.objekt.position.toArray()')
    # Neustart: alles steht noch da, das Radio spielt in der Küche
    await js('()=>__spiel.merke()'); a=await js('JSON.stringify(__spiel.moebel.liste.map(s=>s.lage))'); await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await js('()=>{for(const r of ["wohnen","kueche","schlaf","bad"]) __spiel.lichtFertig(__spiel.baue(r))}')
    ok(a==await js('JSON.stringify(__spiel.moebel.liste.map(s=>s.lage))'), 'nach dem Neustart steht etwas anders'); ok(await js('__spiel.moebel.alle.radio.g.parent===__spiel.moebel.alle.couchtisch.g && __spiel.moebel.liste.every(s=>s.fehlt||s.g&&(s.lage.lager||s.g.parent))'), 'nach dem Neustart fehlt etwas')
    await lauf(30); n=await js('[__spiel.lage?.id, ...__spiel.figur.objekt.position.toArray()]'); ok(n[0]=='stuhl2' and abs(n[1]-sitzt[0])+abs(n[3]-sitzt[2])<0.02, f'sitzt nach dem Neustart nicht mehr am Tisch: {n} {sitzt}'); await js('()=>{const s=__spiel; s.joy.y=-0.6; for(let i=0;i<150;i++){ s.bildschritt(1/60); if(i>3) s.joy.y=0; }}'); ok(await js('!__spiel.lage&&!__spiel.stuhl'), 'steht nach dem Neustart nicht vom Stuhl auf')
    ok(0.2<(await W())['wasser']<=1, f'Wasserstand nach dem Neustart: {await W()}'); await js('()=>Object.assign(__spiel.stand.haus.wanne,{wasser:0,schaum:0,laeuft:0,benutzt:0})')
    await js('()=>{const s=__spiel; s.stand.haus.zimmer.moebel={}; for(const q of s.moebel.liste){ q.lage={...q.d.start}; s.moebel.setze(q); } for(const n in s.zimmerAlle) s.moebel.ordne(s.zimmerAlle[n]); s.betrete("wohnen"); s.ich.x=0.2; s.ich.z=0.5; s.merke()}')
    return fehler

async def gegenlaufen(pg):      # der Hund lässt sich nicht schieben: sie läuft um ihn herum, und wenn das nicht geht, macht er Platz
    js=pg.evaluate; info, fehler = await js('''()=>{ window.__ohneBild=1; const s=__spiel, H=s.HUND, m=s.moebel, fehler=[], info={}, f=x=>{ if(fehler.length<12) fehler.push('Gegenlaufen: '+x) }; for(const r of ["wohnen","kueche","schlaf","bad"]){ s.baue(r); s.lichtFertig(s.zimmerAlle[r]); }
      const nah=()=>{ const S=Math.sin(H.w), C=Math.cos(H.w), t=Math.max(-0.24,Math.min(0.24,(s.ich.x-H.x)*S+(s.ich.z-H.z)*C)); return Math.hypot(s.ich.x-H.x-S*t,s.ich.z-H.z-C*t); }, still=()=>{ Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; s.hunde.mach('sitzen'); s.bildschritt(0.001); s.hunde.gen=(function*(){ while(true) yield; })(); };
      const z=s.zimmerAlle.wohnen, luft=(x,y,r)=>!z.hindernisse.some(h=>m.abstand(h,x,y)<r)&&Math.abs(x)<z.B-r&&Math.abs(y)<z.T-r; let platz=null; for(let x=-2;x<=2.5&&!platz;x+=0.25) for(let y=-2;y<=2;y+=0.25) if(luft(x,y,1.25)){ platz=[x,y]; break; } if(!platz){ f('kein freier Platz im Wohnzimmer'); return [info,fehler]; }
      let zahl=0, vorbei=0; s.betrete('wohnen'); for(const w of [0,0.8,2.1,-1.3]) for(let i=0;i<8;i++) for(const druck of [0.35,1]) for(const quer of [0,0.12]){ const a=i/8*Math.PI*2, dx=Math.sin(a), dy=Math.cos(a); if(![-1.5,-1,1,1.5].every(k=>luft(platz[0]+dx*k,platz[1]+dy*k,0.32))) continue; zahl++;
        Object.assign(H,{ort:'wohnen',x:platz[0],z:platz[1],y:0.022,w,platz:null}); s.ich.x=platz[0]-dx*1.5+dy*quer; s.ich.z=platz[1]-dy*1.5-dx*quer; s.ich.w=a; still(); const x0=H.x, z0=H.z; s.sicht.w=a+Math.PI; s.joy.x=0; s.joy.y=-druck; let eng=9, sprung=0, weit=0, lx=s.ich.x, lz=s.ich.z;
        for(let n=0;n<60*(druck<1?6:3);n++){ s.bildschritt(1/60); eng=Math.min(eng,nah()); sprung=Math.max(sprung,Math.hypot(s.ich.x-lx,s.ich.z-lz)); lx=s.ich.x; lz=s.ich.z; weit=(s.ich.x-x0)*dx+(s.ich.z-z0)*dy; if(weit>0.9) break; } s.joy.y=0; for(let n=0;n<20;n++) s.bildschritt(1/60);
        const weg=Math.hypot(H.x-x0,H.z-z0); if(weg>0.001) f('schiebt den Hund '+weg.toFixed(2)+' m, Richtung '+i+' Druck '+druck); if(eng<0.35) f('läuft in den Hund hinein: '+eng.toFixed(2)); if(sprung>0.075) f('springt am Hund: '+sprung.toFixed(3)); if(weit>0.9) vorbei++; else f('kommt nicht um ihn herum: Richtung '+i+' Hund '+w+' Druck '+druck+' '+weit.toFixed(2)); }
      info['Anläufe']=zahl; info['außen herum']=vorbei; if(zahl<40) f('zu wenige Anläufe: '+zahl);
      let durch=0; for(const r of Object.keys(s.zimmerAlle)) for(const t of s.zimmerAlle[r].tueren) for(const w of [0,1.2]){ s.betrete(r); const [nx,nz]=t.n; Object.assign(H,{ort:r,x:t.x-nx*0.62,z:t.z-nz*0.62,y:0.022,w,platz:null}); s.ich.x=t.x-nx*1.5; s.ich.z=t.z-nz*1.5; still(); s.sicht.w=Math.atan2(-nx,-nz); s.joy.x=0; s.joy.y=-1; let n=0; while(s.ort===r&&n++<60*8){ s.sicht.w=Math.atan2(s.ich.x-t.x-nx*0.3,s.ich.z-t.z-nz*0.3); s.bildschritt(1/60); } s.joy.y=0; for(n=0;n<50;n++) s.bildschritt(1/60); if(s.ort===t.nach) durch++; else f('Hund vor der Tür '+r+'->'+t.nach+': kommt nicht durch'); }
      info['Hund vor der Tür']=durch; s.betrete('wohnen'); s.ich.x=0.2; s.ich.z=0.5; Object.assign(H,{ort:'wohnen',x:1,z:-1,platz:null,y:0.022}); s.hunde.mach('umschauen'); for(let n=0;n<30;n++) s.bildschritt(1/60); return [info,fehler]; }''')
    # Kommt er nicht zu ihr (sie steht hinter der Wand), darf nichts einfrieren: folgen() drehte sich früher ewig im selben Bild (gefunden am 29.12.)
    try: r=await asyncio.wait_for(js("""()=>{const s=__spiel,H=s.HUND; window.__ohneBild=1; const war={x:s.ich.x,z:s.ich.z}, aus=[]; for(const [o,x,z] of [['bad',-3.65,-1.95],['bad',3.65,2.42],['wohnen',9,0]]){ s.betrete(o); const p=s.zimmerAlle[o].punkt(0,0,3); Object.assign(H,{ort:o,x:p.x,z:p.z,y:0.022,platz:null}); s.zimmerAlle[o].haus.add(s.welpe.objekt); Object.assign(s.stand.hund.zustand,{energie:0.9,hunger:0.1,durst:0.1,magen:0}); s.hunde.mach('folgen'); let n=0; for(;n<60*60&&(n<2||s.hunde.name==='folgen');n++){ s.ich.x=x; s.ich.z=z; s.bildschritt(1/60); } aus.push(Math.round(n/60)); } Object.assign(s.ich,s.zimmerAlle.wohnen.punkt(0.5,0.5,3)); return aus}"""),60); info['folgt ohne Weg, Sekunden']=r
    except asyncio.TimeoutError: r=[99]
    if max(r)>=45: fehler.append(f'Folgen ohne Weg hört nicht auf oder friert ein: {r}')
    # Er schläft auf dem Sofa, sie will sich setzen: Er springt ihr genau in den Weg. Sie muss trotzdem jedes Mal ankommen (am 29.12. klappte es nur in jedem dritten Fall)
    r=await js("""()=>{const s=__spiel; window.__ohneBild=1; const z=s.zimmerAlle.wohnen, nein=[]; for(const k in s.spielzeug.D){ const D=s.spielzeug.D[k]; if(D.wo==='raum') s.spielzeug.inRaum(D,'bad',0,.2,0); } for(let i=0;i<30;i++){ s.nahAn(false); Object.assign(s.stand.hund.zustand,{energie:.9,laune:.8,magen:0,hunger:.2,durst:.2}); s.stand.hund.schlaf.bis=0; s.betrete('wohnen'); Object.assign(s.ich,{x:-1.4,z:1.6,w:1.4}); const q=z.punkt(-2.6,-1.0,3); Object.assign(s.HUND,{ort:'wohnen',x:q.x,z:q.z,platz:null,y:.022}); z.haus.add(s.welpe.objekt); s.hunde.mach('schlafen','sofa'); for(let k=0;k<600+i*7%60;k++) s.bildschritt(1/60); s.setzHin(z.tipp.find(t=>t.id==='sofa')); for(let k=0;k<660&&!s.lage;k++) s.bildschritt(1/60); if(s.lage?.id!=='sofa') nein.push([s.ich.x,s.ich.z,s.HUND.x,s.HUND.z].map(v=>+v.toFixed(2))); s.joy.y=.6; for(let k=0;k<70;k++) s.bildschritt(1/60); s.joy.y=0; } return nein}""")
    if r: fehler.append(f'sie kommt nicht aufs Sofa, wenn er ihr in den Weg springt: {len(r)} von 30, {r[:3]}')
    # Spielzeug an zufälligen Stellen: Er rannte manchmal ewig gegen eine Möbelecke und kam nicht einmal mehr zum Napf (3 von 100, gefunden am 29.12.)
    r=await js("""()=>{const s=__spiel, D=s.spielzeug.D, wo=Object.fromEntries(Object.entries(D).map(([k,q])=>[k,[q.ort??'wohnen',q.x,q.z]])), ewig=[]; window.__ohneBild=1; for(let i=0;i<72;i++){ const o=['schlaf','bad','kueche','wohnen'][i%4], z=s.zimmerAlle[o], d=['ball','tau','knochen'][i%3], w=k=>(Math.random()*2-1)*k; s.betrete(o); Object.assign(s.stand.hund.zustand,{energie:.9,laune:.8,magen:0,hunger:.1,durst:.1}); Object.assign(s.ich,z.punkt(-1,-1,3)); const h=z.punkt(w(z.B*.8),w(z.T*.8),3), b={x:w(z.B-.1),z:w(z.T-.1)}; Object.assign(s.HUND,{ort:o,x:h.x,z:h.z,platz:null,y:.022}); z.haus.add(s.welpe.objekt); for(const k in D) if(k!==d) s.spielzeug.inRaum(D[k],o==='bad'?'wohnen':'bad',0,.2,0); z.frei(b,D[d].r); s.spielzeug.inRaum(D[d],o,b.x,D[d].r+.024,b.z); D[d].liegt=true; s.hunde.mach('spielen'); let n=0; for(;n<5400&&(n<3||s.hunde.name==='spielen');n++) s.bildschritt(1/60); if(n>=5400) ewig.push([o,d,b,s.HUND.x,s.HUND.z]); }
      for(const k in D){ s.spielzeug.inRaum(D[k],wo[k][0],wo[k][1],D[k].r+.024,wo[k][2]); D[k].liegt=true; } s.betrete('wohnen'); Object.assign(s.ich,s.zimmerAlle.wohnen.punkt(0.5,0.5,3)); Object.assign(s.HUND,{ort:'wohnen',...s.zimmerAlle.wohnen.punkt(1,-1,3),platz:null,y:.022}); s.zimmerAlle.wohnen.haus.add(s.welpe.objekt); s.hunde.mach('umschauen'); return ewig}""")
    if r: fehler.append(f'spielt ohne Ende, hängt wohl an einem Möbel: {r}')
    return info, fehler

async def streicheln(pg):      # Streicheln und Kuscheln mit echten Fingern
    cdp = await pg.context.new_cdp_session(pg); fehler=[]; info={}; js=pg.evaluate; ALLE=['head','ears','chin','chest','back','belly','hind','paws','tail']
    async def finger(art, *pkt): await cdp.send('Input.dispatchTouchEvent', {'type':art, 'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pkt)]}); await pg.wait_for_timeout(22)
    async def lauf(n): await js('n=>{window.__ohneBild=1; const s=__spiel,H=s.HUND; for(let i=0;i<n;i++){ s.bildschritt(1/60); if(!isFinite(H.x+H.y+H.z+H.w+s.sicht.w+s.sicht.d+s.welpe.K.kopf.rotation.x)) throw Error("NaN beim Streicheln") }}', n)
    def ok(b, t):
        if not b: fehler.append('Streicheln: '+t)
    await js('()=>{window.__summ=[]; navigator.vibrate=m=>{ __summ.push(m); return true; }}')      # Vibration mitschreiben
    S = lambda f: js('()=>__spiel.streichel.'+f)
    o = lambda: js('()=>{const s=__spiel,e=s.welpe.augen; return {lid:e.uLid.value, maul:e.uOffen.value, zunge:s.welpe.K.zunge.position.z, ohr:s.welpe.K.ohrAL.rotation.x}}')
    ort_ = lambda z: js('''z=>{const S=__spiel.streichel; let b=null,m=-1; const da=(x,y)=>{const q=S.tast(x,y); return !!q&&S.stelle(q)===z}; for(let y=80;y<innerHeight-40;y+=12) for(let x=16;x<innerWidth-16;x+=12) if(da(x,y)){ let n=0; for(const [a,c] of [[12,0],[-12,0],[0,12],[0,-12],[24,0],[-24,0]]) if(da(x+a,y+c)) n++; if(n>m){ m=n; b=[x,y]; } } return b}''', z)
    async def streich(z, sek):
        p=await ort_(z)
        if not p: return False
        await finger('touchStart', p)
        for i in range(int(sek*20)): await finger('touchMove', (p[0]+(9 if i%2 else -9), p[1]+(4 if i%4<2 else -4))); await lauf(3)
        await finger('touchEnd'); return True
    async def stell(ort, ich, hund, was='sitzen'): await js('([o,[x,z],[a,b],w])=>{const s=__spiel,H=s.HUND; s.nahAn(false); s.betrete(o); s.ich.x=x; s.ich.z=z; s.ziel.set(x,0.8,z); Object.assign(s.sicht,{w:0.3,h:0.6,d:6}); Object.assign(H,{ort:o,x:a,z:b,y:0.022,platz:null}); Object.assign(s.stand.hund.zustand,{durst:0.1,hunger:0.1}); Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; s.stand.hund.schmuse.satt=0; s.hunde.mach(w)}', [ort,ich,hund,was]); await lauf(30)
    async def beginne(wo, viaMenue=False):
        if viaMenue:
            u=await js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=new __THREE.Vector3(s.HUND.x,0.3,s.HUND.z).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}'); await pg.touchscreen.tap(*u); await lauf(2); await pg.wait_for_timeout(420); await pg.tap('#hundmenu [data-tun=streicheln]')
        else: await js('()=>__spiel.streicheln()')
        for i in range(120):
            await lauf(10)
            if await S('phase')=='da': break
        await lauf(80); ok(await S('phase')=='da' and await js('__spiel.nah && !__spiel.figur.objekt.visible'), f'fängt nicht an {wo}: {await S("phase")}')
    zonen = lambda l: js('l=>{const h=__spiel.stand.hund; h.petDislikeZones.splice(0,9,...l)}', l)
    await js('()=>{for(const r of ["wohnen","kueche","schlaf","bad"]){ __spiel.baue(r); __spiel.lichtFertig(__spiel.zimmerAlle[r]); }}')
    erste = await js('__spiel.stand.hund.petDislikeZones'); ok(1<=len(erste)<=3 and set(erste)<=set(ALLE) and len(set(erste))==len(erste), f'Abneigungen falsch: {erste}')
    verteilt = await js('async()=>{const m=await import("./streicheln.js"), n={}; for(let i=0;i<4000;i++) for(const z of m.abneigungen()) n[z]=(n[z]||0)+1; return n}'); ok(set(verteilt)==set(ALLE), f'nicht jede Zone kann eine Abneigung sein: {verteilt}')

    # über das Hund-Menü, sie steht weiter weg: hingehen, Ego, HUD weg
    await zonen(['ears','paws']); await stell('wohnen', (2.0,1.6), (0.3,-0.4)); vor=await js('({...__spiel.sicht})'); await beginne('über das Menü', True)
    d=await js('Math.hypot(__spiel.ich.x-__spiel.HUND.x,__spiel.ich.z-__spiel.HUND.z)'); ok(0.55<d<1.25, f'sie steht nicht bei ihm: {d:.2f}')
    ok(await pg.is_visible('#hundknopf') and await pg.is_visible('#herz') and not await pg.is_visible('#muenzen') and not await pg.is_visible('#pfotenknopf'), 'Knöpfe stimmen nicht')
    a=await o(); ok(a['maul']<0.1, 'hechelt schon vor dem Streicheln')
    # gemocht: Fortschritt, Augen zu, Hecheln
    ok(await streich('head',1.5), 'Kopf nicht zu treffen'); f1=await S('fort'); b=await o(); ok(f1>0.04, f'Fortschritt steigt nicht: {f1}'); ok(b['lid']>0.8, 'genießt nicht mit geschlossenen Augen'); await lauf(25); b=await o(); ok(b['maul']>0.25 and b['zunge']>a['zunge']+0.01, f'hechelt nicht, obwohl er sich freut: {a} {b}')
    # nicht gemocht: kein Fortschritt, Hecheln hört auf, gemerkt
    await streich('ears',0.6); await lauf(20); f2=await S('fort'); c=await o(); ok(f2<=f1, f'Fortschritt steigt bei einer Abneigung: {f1} {f2}'); ok(await js('__spiel.welpe.K.hals.rotation.y*__spiel.welpe.K.hals.rotation.y>0.005'), 'dreht sich nicht weg'); ok(c['maul']<0.12, f'hechelt, obwohl er es nicht mag: {c}'); ok(not await js('+document.getElementById("meldung").style.opacity'), 'da steht ein Text, wenn er etwas nicht mag'); await lauf(130)
    # daneben ziehen dreht, zwei Finger zoomen, streicheln dreht nicht
    w=await js('__spiel.sicht.w'); await finger('touchStart',(30,700)); await finger('touchMove',(120,700)); await finger('touchEnd'); ok(abs(await js('__spiel.sicht.w')-w)>0.3, 'daneben wischen dreht nicht')
    await finger('touchStart',(200,700)); await finger('touchStart',(200,700),(300,700)); await finger('touchMove',(200,700),(320,700)); d0=await js('__spiel.sicht.d'); await finger('touchMove',(150,700),(350,700)); await finger('touchEnd'); ok(await js('__spiel.sicht.d')<d0-0.05, 'Zoom geht nicht')
    w=await js('__spiel.sicht.w'); await streich('chest',0.8); ok(abs(await js('__spiel.sicht.w')-w)<0.001, 'Streicheln dreht die Kamera')
    # jede Zone ist irgendwo zu treffen
    da=set()
    for i in range(8):
        for h in (0.1,0.6): await js('h=>{__spiel.sicht.h=h; __spiel.sicht.d=1.5}', h); await lauf(2); da|=set([z for z in ALLE if await ort_(z)])
        await js('()=>{__spiel.sicht.w+=Math.PI/4}')
    ok(da==set(ALLE), f'nicht zu treffen: {set(ALLE)-da}'); await js('()=>{const s=__spiel; s.sicht.w=s.streichel.kamera; s.sicht.h=0.34}'); await lauf(30)
    # bis zum Freudensprung, nur mit Fingern
    zeit=0; lag=False; bind=await js('({...__spiel.stand.hund.zustand})')
    while await S('phase')=='da' and zeit<60:
        for z in (['belly','chest'] if await S('liegt') else ['chin','chest','head','hind']): await streich(z,1.0); zeit+=1; lag=lag or await S('liegt')
    info['Sekunden bis voll']=zeit; ok(await js('()=>__summ.some(m=>Array.isArray(m))'), 'volles Herz: das Handy vibriert nicht'); ok(await S('phase')=='jubel', f'wird nicht voll: {await S("fort")}'); ok(lag, 'legt sich nicht hin'); hoch=0
    for i in range(60):
        await lauf(5); hoch=max(hoch, await js('__spiel.HUND.y'))
        if not await S('phase'): break
    ok(hoch>0.12, f'springt nicht auf: {hoch}'); await lauf(80); z=await js('({...__spiel.stand.hund.zustand})'); n=await js('({...__spiel.sicht})'); info['Bindung']=(round(bind['bindung'],3),round(z['bindung'],3)); ok(0.008<z['bindung']-bind['bindung']<0.011 and z['laune']>bind['laune']+0.03, f'Belohnung stimmt nicht: {bind} {z}')
    ok(all(abs(vor[k]-n[k])<1e-6 for k in 'whd') and not await js('__spiel.nah') and await js('__spiel.figur.objekt.visible') and await pg.is_visible('#muenzen') and not await pg.is_visible('#herz'), f'zurück in die alte Ansicht klappt nicht: {vor} {n}')
    await js('()=>document.getElementById("pfotenknopf").click()'); await pg.wait_for_timeout(450); t=await pg.inner_text('#pfoten'); ok(not any(x in t for x in ('mag','Ohren','Bauch','Rute','Flanken')), f'Pfoten-Menü verrät, was er nicht mag: {t}'); await pg.tap('#pfoten [data-zu]')
    # auch im Liegen eindeutig: er setzt sich auf, und wenn es wieder schön ist, legt er sich zurück; am Rand der Stelle zählt es auch
    await zonen(['paws']); await stell('wohnen', (2.0,1.6), (0.3,-0.4)); await beginne('zum zweiten Mal'); await js('()=>{__spiel.streichel.fort=0.6}'); await lauf(120); ok(await S('liegt'), 'legt sich nicht hin (2)'); await streich('paws',0.6); await lauf(10); ok(not await S('liegt') and await S('nein'), 'bleibt liegen, obwohl er es an den Pfoten nicht mag'); await lauf(60*3); ok(not await S('nein'), 'beruhigt sich nicht'); await streich('chest',1.0); await lauf(60*3); ok(await S('liegt'), 'legt sich danach nicht wieder hin'); await js('()=>__spiel.nahAn(false)'); await lauf(30)
    # auch eine kurze, ruhige Berührung reicht, an jeder Stelle
    for z in ALLE:
        await zonen([z]); await js('()=>{const s=__spiel; s.nahAn(false)}'); await stell('wohnen', (2.0,1.6), (0.3,-0.4)); await beginne('Berührung '+z); p=None
        for i in range(8):
            p=await ort_(z)
            if p: break
            await js('()=>{__spiel.sicht.w+=Math.PI/4; __spiel.sicht.h=0.5}'); await lauf(3)
        if not p: continue      # der Bauch ist im Sitzen verdeckt
        await finger('touchStart', p); hat=False
        for i in range(12): await lauf(3); hat=hat or bool(await S('nein'))
        await finger('touchEnd'); ok(hat, f'reagiert nicht auf eine ruhige Berührung: {z}')
    await js('()=>__spiel.nahAn(false)'); await lauf(30)
    # Bauch nicht gemocht: er legt sich nicht hin
    # Vibration: nur beim Streichen über Fell, nicht beim Liegenlassen und nicht daneben, höchstens 15 in der Sekunde, und wo er es nicht mag, genau gleich
    tipps={}
    for nein in ([],['chest']):
        await zonen(nein); await js('()=>{const s=__spiel; s.nahAn(false)}'); await stell('wohnen', (2.0,1.6), (0.3,-0.4)); await beginne('Vibration'); q=await ort_('chest'); await js('()=>{__summ.length=0}'); await finger('touchStart', q); await lauf(40); ruhig=await js('__summ.length'); await finger('touchEnd')
        await js('()=>{__summ.length=0}'); gut=await streich('chest',1.0); tipps[str(nein)]=await js('__summ.length'); ok(gut, f'findet die Brust nicht {await S("phase")} {await S("liegt")} {await S("zone")}'); ok(ruhig==0, f'vibriert, obwohl der Finger ruht: {ruhig}'); ok(await js('__summ.every(m=>m===7)'), 'das Tippen beim Streicheln ist nicht gleichmäßig')
        await js('()=>{__summ.length=0}'); await finger('touchStart',(20,200))
        for i in range(10): await finger('touchMove',(20+i*4,200)); await lauf(3)
        await finger('touchEnd'); ok(await js('__summ.length')==0, 'vibriert neben dem Hund')
    info['Vibration je Sekunde']=tipps; ok(all(3<=n<=16 for n in tipps.values()), f'Vibration zu oft oder zu selten: {tipps}')
    await zonen(['belly']); await stell('kueche', *(await js('()=>{const z=__spiel.zimmerAlle.kueche, a=z.punkt(0,0,3), b=z.punkt(a.x+1.2,a.z+0.4,3); return [[a.x,a.z],[b.x,b.z]]}'))); await beginne('in der Küche'); await js('()=>{__spiel.streichel.fort=0.6}'); await streich('head',0.5); ok(not await S('liegt'), 'legt sich hin, obwohl er am Bauch nicht mag')
    await pg.tap('#hundknopf'); await lauf(80); ok(not await js('__spiel.nah') and await S('phase')=='', 'Zurück geht nicht')
    # in jedem Zimmer, von überall; unterwegs loslaufen bricht ab
    for r in ['wohnen','kueche','schlaf','bad']:
        for k in range(4): await stell(r, *(await js('([r,k])=>{const z=__spiel.zimmerAlle[r], P=(u,v)=>z.punkt(u*z.B*0.8,v*z.T*0.8,4), a=P([-1,1,1,-1][k],[1,1,-1,-1][k]), b=P([1,-1,-1,0.2][k],[-1,-1,1,0.1][k]); return [[a.x,a.z],[b.x,b.z]]}', [r,k]))); await beginne(f'in {r} {k}'); ok(await js('()=>{const s=__spiel; return !s.zimmerAlle[s.ort].hindernisse.some(h=>s.moebel.abstand(h,s.ich.x,s.ich.z)<0.2)}'), 'sie steht im Möbel'); await js('()=>__spiel.nahAn(false)'); await lauf(30)
    await stell('wohnen', (2.4,2.4), (-0.5,-2.0)); await js('()=>__spiel.streicheln()'); await lauf(40); await js('()=>{__spiel.joy.y=-0.6}'); await lauf(20); await js('()=>{__spiel.joy.y=0}'); await lauf(200); ok(await S('phase')=='' and not await js('__spiel.nah'), 'Loslaufen bricht nicht ab')
    # liegt er auf dem Bett, wird er dort gestreichelt
    await stell('schlaf', (1.8,1.4), (1.0,0.9)); await js('()=>__spiel.hunde.mach("schlafen","bett")'); await lauf(60*10); ok(await js('__spiel.HUND.platz?.id')=='bett', 'liegt nicht auf dem Bett'); await beginne('auf dem Bett'); ok(await js('__spiel.HUND.platz?.id')=='bett' and await ort_('head'), 'springt zum Streicheln vom Bett oder ist nicht zu sehen'); await js('()=>{__spiel.streichel.fort=0.99}'); await zonen(['tail']); await streich('head',0.6); await lauf(60*5); ok(await S('phase')=='', 'Freudensprung auf dem Bett endet nicht')

    # nicht zu oft: beim zweiten Mal zählt es halb, beim dritten hat er genug und geht weg, nach drei Stunden geht es wieder
    await zonen(['tail']); await stell('wohnen', (1.6,1.2), (0.3,-0.4)); await js('()=>{const h=__spiel.stand.hund; h.heute.tag=""; h.zustand.bindung=0.1}'); plus=[]
    for i in range(2):
        v=await js('__spiel.stand.hund.zustand.bindung'); await beginne(f'Mal {i+1}'); await js('()=>{__spiel.streichel.fort=0.99}'); await streich('head',0.6); await lauf(60*6); plus.append(round(await js('__spiel.stand.hund.zustand.bindung')-v,4))
    info['Bindung pro Mal']=plus; ok(0.45<plus[1]/plus[0]<0.55, f'zweites Mal zählt nicht halb: {plus}')
    h=await js('[__spiel.HUND.x,__spiel.HUND.z]'); await js('()=>__spiel.hunde.mach("sitz")'); await lauf(60); h=await js('[__spiel.HUND.x,__spiel.HUND.z]'); u=await js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=new __THREE.Vector3(s.HUND.x,0.3,s.HUND.z).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}'); await pg.wait_for_timeout(400); await pg.touchscreen.tap(*u); await lauf(2)
    ok(await js('document.querySelector("#hundmenu [data-tun=streicheln]").classList.contains("bald")'), 'Hand ist nicht blass, obwohl er genug hat'); await pg.wait_for_timeout(420); await pg.tap('#hundmenu [data-tun=streicheln]'); await lauf(5); ok(await js('__spiel.hunde.name')=='genug' and await S('phase')=='' and not await js('__spiel.nah'), 'lässt sich ein drittes Mal streicheln'); await lauf(60*7); g=await js('[__spiel.HUND.x,__spiel.HUND.z]'); ok(((g[0]-h[0])**2+(g[1]-h[1])**2)**0.5>0.4, 'geht nicht weg, wenn er genug hat')
    await js('()=>{__spiel.stand.hund.schmuse.am-=3*3.6e6+1000}'); await js('()=>__spiel.hunde.mach("sitz")'); await lauf(30); await beginne('nach drei Stunden'); await js('()=>__spiel.nahAn(false)'); await lauf(60)
    # dreimal an einer Stelle, die er nicht mag: ihm reicht es, keine Belohnung
    await zonen(['chest']); await stell('wohnen', (1.6,1.2), (0.3,-0.4)); v=await js('({...__spiel.stand.hund.zustand})'); await beginne('Geduld')
    for i in range(3): ok(await S('phase')=='da', f'hat schon nach {i} Mal genug'); await streich('chest',0.4); await lauf(60*3)
    z=await js('({...__spiel.stand.hund.zustand})'); ok(await S('phase')=='' and await js('__spiel.hunde.name')=='genug' and not await js('__spiel.nah'), 'lässt sich alles gefallen'); ok(z['bindung']==v['bindung'], 'Bindung steigt, obwohl es ihm reicht'); await lauf(60*8)
    # Bindung wächst langsam: ein Tag bringt höchstens 5 Punkte, auch wenn man alles tausendmal macht; am nächsten Tag geht es weiter
    r=await js('''async()=>{const m=await import('./stand.js'), h=JSON.parse(JSON.stringify(__spiel.stand.hund)); h.zustand.bindung=0.1; const tage=[]; for(let t=1;t<=80&&h.zustand.bindung<0.995;t++){ h.heute.tag=''; for(let i=0;i<300;i++) for(const [w,x] of [['streicheln',0.01],['kuscheln',0.002],['spielen',0.002],['tricks',0.001]]) m.binde(h,w,x); tage.push(h.zustand.bindung); } return tage}'''); info['Bindung nach 1, 7, 14 Tagen']=[round(r[i],2) for i in (0,6,13)]; info['Tage bis 100 %']=len(r); ok(r[0]<0.151 and 25<len(r)<45, f'Bindung wächst falsch: {r}')

    async def runter(n): return await js('n=>{window.__ohneBild=1; let ja=false; for(let i=0;i<n;i++){ __spiel.bildschritt(1/60); ja||=!__spiel.HUND.platz; } return ja}', n)      # danach darf er sich von selbst wieder hinlegen, wo er mag
    # Kuscheln: hinsetzen, Sofa nochmal antippen, er kommt aus der Küche dazu
    async def sofa():
        q=await js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const g=s.moebel.alle.sofa.g, p=g.localToWorld(new __THREE.Vector3(0.75,0.75,-0.1)).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}'); await pg.wait_for_timeout(380); await pg.touchscreen.tap(*q); await lauf(2)
    async def setz():
        await js('()=>__spiel.setzHin(__spiel.zimmerAlle.wohnen.tipp.find(t=>t.id==="sofa"))')
        for i in range(100):
            await lauf(10)
            if await js('__spiel.lage?.id')=='sofa': break
        await lauf(60)
    await stell('wohnen', (-1.0,0.6), (1,1)); await js('()=>{const s=__spiel,q=s.zimmerAlle.kueche.punkt(0,0,3); Object.assign(s.HUND,{ort:"kueche",x:q.x,z:q.z}); s.hunde.mach("sitzen"); Object.assign(s.sicht,{w:1.57,h:0.6,d:4})}'); await setz(); v=await js('({...__spiel.stand.hund.zustand})'); await sofa(); ok(await js('__spiel.hunde.name')=='kuscheln', 'Sofa nochmal antippen ruft ihn nicht')
    for i in range(200):
        await lauf(10)
        if await js('__spiel.HUND.platz?.id==="sofa" && __spiel.hunde.text==="kuschelt mit dir"'): break
    await lauf(60*20); z=await js('()=>{const s=__spiel,H=s.HUND,F=s.figur.objekt.position; s.welpe.objekt.updateMatrixWorld(true); const p=new __THREE.Vector3(), k=s.welpe.K.kopf.getWorldPosition(p).clone(), h=s.figur.K.handL.getWorldPosition(new __THREE.Vector3()), r=s.welpe.K.ruecken.getWorldPosition(new __THREE.Vector3()); return {n:s.hunde.name, y:H.y, d:Math.hypot(H.x-F.x,H.z-F.z), kopf:Math.hypot(k.x-F.x,k.z-F.z), hand:h.distanceTo(r), z:{...s.stand.hund.zustand}}}'); info['Kuscheln']={k:round(z[k],2) for k in ('d','kopf','hand')}
    ok(z['n']=='kuscheln' and abs(z['y']-0.505)<0.01 and z['kopf']<z['d']<0.7, f'liegt nicht bei ihr: {z}'); ok(z['hand']<0.42, f'ihre Hand krault ihn nicht: {z["hand"]:.2f}'); ok(z['z']['bindung']>v['bindung'] and z['z']['laune']>v['laune'], 'Kuscheln hebt Laune und Bindung nicht')
    # beim Kuscheln streicheln: sie bleibt sitzen, danach kuschelt er weiter
    await js('()=>{__spiel.stand.hund.schmuse.satt=0}'); await beginne('beim Kuscheln'); ok(await js('__spiel.lage?.id')=='sofa' and await js('__spiel.HUND.platz?.id')=='sofa', 'steht zum Streicheln vom Sofa auf'); await js('()=>{__spiel.streichel.fort=0.99}'); await zonen(['tail']); await streich('head',0.6); await lauf(60*6); ok(await js('__spiel.hunde.name')=='kuscheln' and await js('__spiel.lage?.id')=='sofa', f'kuschelt danach nicht weiter: {await js("__spiel.hunde.name")}')
    # sie steht auf: er geht auch runter; beim nächsten Hinsetzen ruft ihn das Antippen des Hundes
    await js('()=>{__spiel.joy.y=-0.6}'); await lauf(30); await js('()=>{__spiel.joy.y=0}'); ok(await runter(60*4), 'bleibt allein auf dem Sofa')
    await stell('wohnen', (-1.0,0.6), (-1.6,-0.8)); await js('()=>{Object.assign(__spiel.sicht,{w:1.57,h:0.6,d:10})}'); await setz(); await js('()=>{const s=__spiel; Object.assign(s.HUND,{x:-1.6,z:0.6,platz:null,y:0.022}); s.hunde.mach("sitzen")}'); await lauf(60)
    u=await js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=new __THREE.Vector3(s.HUND.x,0.3,s.HUND.z).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}'); await pg.wait_for_timeout(380); await pg.touchscreen.tap(*u); await lauf(2); ok(await js('__spiel.hunde.name')=='kuscheln', 'Hund antippen ruft ihn nicht aufs Sofa')
    # Rufen im Pfoten-Menü: sitzt sie auf dem Sofa oder liegt sie im Bett, springt er zu ihr hoch, egal wo er gerade ist; sonst kommt er wie immer zu ihr
    async def ruf(): await js('()=>document.getElementById("pfotenknopf").click()'); await pg.wait_for_timeout(300); await pg.tap('#rufen'); await lauf(2)
    async def liegt_bei(id):
        for i in range(260):
            await lauf(10)
            if await js('__spiel.hunde.text')=='kuschelt mit dir': break
        await lauf(200); return await js('id=>{const s=__spiel,H=s.HUND,F=s.figur.objekt.position,k=s.welpe.K.kopf.getWorldPosition(new __THREE.Vector3()), r=s.moebel.formen(s.moebel.alle[id])[0]; return {n:s.hunde.name, platz:H.platz?.id, lage:s.lage?.id, y:H.y, kopf:Math.hypot(k.x-F.x,k.z-F.z), d:Math.hypot(H.x-F.x,H.z-F.z), drauf:s.moebel.abstand(r,H.x,H.z), hand:Math.min(...["L","R"].map(q=>s.figur.K["hand"+q].getWorldPosition(new __THREE.Vector3()).distanceTo(k)))}}', id)
    for id,zi,hu in (('sofa','wohnen','wohnen'),('sofa','wohnen','bad'),('bett','schlaf','schlaf'),('bett','schlaf','kueche')):
        await js('()=>__spiel.nahAn(false)'); await js('([id,zi,hu])=>{const s=__spiel,H=s.HUND,p=s.zimmerAlle[zi].punkt(0.6,1.2,3),q=s.zimmerAlle[hu].punkt(1.5,1.0,4); s.betrete(zi); s.ich.x=p.x; s.ich.z=p.z; Object.assign(H,{ort:hu,x:q.x,z:q.z,platz:null,y:0.022}); Object.assign(s.stand.hund.zustand,{durst:0.1,hunger:0.1}); Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; s.hunde.mach("sitzen"); s.setzHin(s.zimmerAlle[zi].tipp.find(t=>t.id===id))}', [id,zi,hu])
        for i in range(150):
            await lauf(10)
            if await js('__spiel.lage?.id')==id: break
        await ruf(); ok(await js('__spiel.hunde.name')=='kuscheln', f'Rufen aufs {id} klappt nicht: {await js("__spiel.hunde.name")}'); z=await liegt_bei(id)
        ok(z['n']=='kuscheln' and z['platz']==id and z['lage']==id and z['drauf']<-0.1 and z['kopf']<z['d']+0.02, f'liegt nicht bei ihr ({id}, kam aus {hu}): {z}'); ok(z['hand']<0.45, f'krault ihn nicht ({id}): {z}'); await ruf(); await lauf(30); ok(await js('__spiel.HUND.platz?.id')==id, 'springt beim zweiten Rufen wieder runter')
    info['Bett']={k:round(z[k],2) for k in ('d','kopf','hand')}
    # im Bett nochmal antippen geht auch; sie steht auf, er kommt mit runter
    await js('()=>{__spiel.joy.y=-0.6}'); await lauf(30); await js('()=>{__spiel.joy.y=0}'); ok(await runter(60*6) and not await js('__spiel.lage'), 'bleibt allein im Bett')
    # von allein aufs Sofa (Nisi, 30.12.): mit wenig Bindung ist er schüchtern, mit viel kommt er; Rufen geht immer
    async def hinsetzen(b):
        await js('b=>{const s=__spiel,H=s.HUND; s.nahAn(false); s.betrete("wohnen"); const q=s.zimmerAlle.wohnen.punkt(1.5,1.0,4); s.ich.x=-1.0; s.ich.z=0.6; Object.assign(H,{ort:"wohnen",x:q.x,z:q.z,platz:null,y:0.022}); Object.assign(s.stand.hund.zustand,{durst:0.1,hunger:0.1,energie:0.9,magen:0,bindung:b}); s.stand.hund.schlaf.bis=0; s.hunde.mach("sitzen"); s.setzHin(s.zimmerAlle.wohnen.tipp.find(t=>t.id==="sofa"&&t.pose))}', b)
        for i in range(150):
            await lauf(10)
            if await js('__spiel.lage?.id')=='sofa': break
    bisher=await js('__spiel.stand.hund.zustand.bindung')
    await hinsetzen(0.15); kam=False
    for i in range(60):
        await lauf(60); await js('()=>{__spiel.stand.hund.zustand.bindung=0.15}'); kam=kam or await js('__spiel.hunde.name')=='kuscheln'
    ok(not kam, 'schüchtern, kommt aber von allein aufs Sofa')
    await ruf()
    for i in range(20):      # liegt er im Körbchen, steht er erst auf
        if await js('__spiel.hunde.name')=='kuscheln': break
        await lauf(30)
    ok(await js('__spiel.hunde.name')=='kuscheln', f'schüchtern kommt er nicht mal, wenn man ihn ruft: {await js("__spiel.hunde.text")}')
    await js('()=>{__spiel.joy.y=-0.6}'); await lauf(30); await js('()=>{__spiel.joy.y=0}'); await runter(60*4)
    await hinsetzen(0.95)
    for i in range(240):
        await lauf(60)
        if await js('__spiel.hunde.text')=='kuschelt mit dir': break
    ok(await js('__spiel.HUND.platz?.id')=='sofa', f'kommt trotz Bindung nicht von allein: {await js("__spiel.hunde.name")}'); info['von allein nach Sekunden']=i+1
    await js('()=>{__spiel.joy.y=-0.6}'); await lauf(30); await js('()=>{__spiel.joy.y=0}'); await runter(60*4); await js('b=>{__spiel.stand.hund.zustand.bindung=b}', bisher)
    # Bett an der Wand: sie liegt auf der freien Seite, er auf der anderen
    r=await js('()=>{const s=__spiel,m=s.moebel,z=s.zimmerAlle.schlaf, alt={}; for(const id of ["nachttisch2","hundebett","pokalregal","bett"]) alt[id]={...m.alle[id].lage}; for(const id of ["nachttisch2","hundebett","pokalregal"]){ m.alle[id].lage={lager:true}; m.setze(m.alle[id]); } const b=m.alle.bett; b.lage=m.klemme(b,{ort:"schlaf",x:-3,z:-1.77,w:0}); m.setze(b); m.ordne(z); const t=z.tipp.find(t=>t.id==="bett"), k=t.kuschel?.[0]; const o=[!!k, k&&k.auf.x<t.pose.x, k&&m.abstand(m.formen(b)[0],k.auf.x,k.auf.z), k&&!z.hindernisse.some(h=>m.abstand(h,k.vor.x,k.vor.z)<0.2)]; for(const id in alt){ m.alle[id].lage=alt[id]; m.setze(m.alle[id]); } m.ordne(z); return o}'); ok(r[0] and r[1] and r[2]<-0.2 and r[3], f'Bett an der Wand: kein Platz für ihn {r}')
    await js('()=>{const s=__spiel; s.betrete("wohnen"); const p=s.zimmerAlle.wohnen.punkt(1.2,1.2,3); s.ich.x=p.x; s.ich.z=p.z; Object.assign(s.HUND,{ort:"wohnen",x:0.3,z:-1.5,platz:null,y:0.022}); s.hunde.mach("sitzen")}'); await lauf(20); await ruf(); ok(await js('__spiel.hunde.name')=='folgen', 'Rufen im Stehen geht nicht mehr')
    # Sofa woanders und schräg: der Platz wandert mit
    for w in (0, 0.6, 3.14, -2.2):
        r=await js('w=>{const s=__spiel,m=s.moebel,q=m.alle.sofa,l=m.naechste(q,{ort:"wohnen",x:1.6,z:0.2,w},1.5); q.lage=l; m.setze(q); m.ordne(s.zimmerAlle.wohnen); const t=s.zimmerAlle.wohnen.tipp.find(t=>t.id==="sofa"); return [!!t.pose, t.kuschel?.length||0, t.kuschel?.every(k=>m.abstand(m.formen(q)[0],k.auf.x,k.auf.z)<-0.15&&!s.zimmerAlle.wohnen.hindernisse.some(h=>m.abstand(h,k.vor.x,k.vor.z)<0.2))]}', w); ok(r[0] and r[1]>=1 and r[2], f'kein Kuschelplatz, wenn das Sofa bei {w} steht: {r}')
    await js('()=>{const s=__spiel,m=s.moebel,q=m.alle.sofa; q.lage={...q.d.start}; m.setze(q); m.ordne(s.zimmerAlle.wohnen); s.betrete("wohnen"); s.ich.x=0.2; s.ich.z=0.5; Object.assign(s.HUND,{x:1,z:-1,platz:null,y:0.022}); s.hunde.mach("umschauen")}'); await lauf(30)
    # Abneigungen überstehen den Neustart
    await zonen(['tail','belly']); await js('()=>__spiel.merke()'); ok(await js('JSON.parse(localStorage.pawvale_hunde).liste[0].petDislikeZones.join()')=='tail,belly', 'Abneigungen werden nicht gespeichert')
    # kurz drüberwischen, ohne Ego-Ansicht (Nisi, 30.12.): er freut sich, sie läuft und dreht dabei nicht, und es zählt nur ganz wenig
    am_hund=lambda: js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=new __THREE.Vector3(s.HUND.x,0.3,s.HUND.z).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}')
    stand=lambda: js('()=>{const s=__spiel; return [s.ich.x,s.ich.z,s.sicht.w,s.stand.hund.heute.bindung.lob||0,s.sicht.h]}')
    async def drueber():
        x,y=await am_hund(); await finger('touchStart',(x-28,y))
        for d in (-10,10,28): await finger('touchMove',(x+d,y))
        await finger('touchEnd'); await lauf(6)
    async def neben_ihr(): await js('()=>__spiel.nahAn(false)'); await stell('wohnen',(-0.4,0.9),(0.5,0.7)); await lauf(60)
    await js('()=>{__spiel.stand.hund.heute={tag:"",bindung:{}}}'); await neben_ihr(); a=await stand(); await js('()=>{window.__summ=[]; navigator.vibrate=m=>{ __summ.push(m); return true; }}'); await drueber(); b=await stand(); ok(await js('__summ.length===0'), 'beim Drüberwischen vibriert es, das will Nisi erstmal nicht')
    ok(abs(b[3]-0.0005)<1e-9, f'Wischen über ihn zählt nicht: {a} {b}'); ok(abs(b[0]-a[0])+abs(b[1]-a[1])<1e-6 and abs(b[2]-a[2])<1e-6 and not await pg.is_visible('#hundmenu'), f'beim Loben läuft oder dreht sie: {a} {b}')
    await drueber(); ok((await stand())[3]==b[3], 'Loben zählt sofort noch einmal')
    for i in range(5):
        await lauf(60*62); await neben_ihr(); await drueber()
    ok(abs((await stand())[3]-0.002)<1e-9, f'Loben hat keine Tagesgrenze: {(await stand())[3]}')
    # weit weg zählt es nicht; wer auf ihm ansetzt und weiterzieht, läuft oder dreht ganz normal
    await js('()=>{__spiel.stand.hund.heute={tag:"",bindung:{}}}'); await lauf(60*62); await stell('wohnen',(-1.4,1.4),(1.6,-1.0)); await lauf(30); await drueber(); ok((await stand())[3]==0, 'Loben geht quer durchs Zimmer')
    await neben_ihr(); a=await stand(); x,y=await am_hund(); await finger('touchStart',(x,y)); await pg.wait_for_timeout(350)
    for d in (60,120,180,240): await finger('touchMove',(x,y+d))
    await lauf(40); await finger('touchEnd'); b=await stand(); ok(b[3]==0 and abs(b[0]-a[0])+abs(b[1]-a[1])+abs(b[4]-a[4])>0.05, f'Ziehen über ihn hinaus steuert nicht: {a} {b}')
    # mit Spielzeug in der Hand bleibt der Wisch nach oben ein Wurf
    await neben_ihr(); await js('()=>{const S=__spiel.spielzeug; S.nimm(S.D.ball)}'); await lauf(20); x,y=await am_hund(); await finger('touchStart',(x,y))
    for d in (-30,-70,-120): await finger('touchMove',(x,y+d))
    await finger('touchEnd'); await lauf(10); ok(not await js('!!__spiel.spielzeug.hand') and (await stand())[3]==0, 'Werfen über ihn weg geht nicht mehr')
    await js('()=>{const S=__spiel.spielzeug; for(const t of Object.values(S.D)) if(t.wo==="raum"){ S.nimm(t); S.leg(__spiel.zimmerAlle.wohnen.punkt(-1.5,2.2,4)); }}')
    return info, fehler

# So viel frisst er an einem normalen Tag: dreimal 20 Minuten spielen (8, 14, 20 Uhr), sonst ist die App zu. Gefüttert wird, sobald er ungefähr hungrig ist.
RECHNUNG = """async()=>{const m=await import('./stand.js'), w=await import('./waren.js'), aus={}, TAGE=60; const lauf=(waehle)=>{ const h=JSON.parse(JSON.stringify(__spiel.stand.hund)); h.zustand.hunger=0; h.mahl='basis'; let geld=100, mahle=0, leer=null, hungrig=0, wasser=1, fuell=0, tage=TAGE;
   for(let t=0;t<TAGE;t++){ let heute=0; for(const pause of [11.67,5.67,5.67]){ m.vergeht(h,pause*3600); for(let i=0;i<20;i++){ m.zehrt(h,60); if(h.zustand.hunger>0.5){ let id=waehle(heute); if(w.FUTTER[id].preis>geld){ leer??=t; id='basis'; } geld-=w.FUTTER[id].preis; h.zustand.hunger=0; h.mahl=id; mahle++; heute++; } if(h.zustand.durst>0.45){ wasser-=h.zustand.durst/m.WASSER; h.zustand.durst=0; if(wasser<0.1){ wasser=1; fuell++; } } } } }
   return {'Mahlzeiten am Tag':+(mahle/TAGE).toFixed(1), 'Münzen reichen Tage':leer??'immer', 'Wasser auffüllen am Tag':+(fuell/TAGE).toFixed(1)}; };
 aus['nur Trockenfutter']=lauf(()=>'basis'); aus['eine Dose am Tag']=lauf(n=>n===0?'dose':'basis'); aus['nur Dosen']=lauf(()=>'dose'); aus['ein Festmahl am Tag']=lauf(n=>n===0?'festmahl':'basis'); aus['nur Festmahl']=lauf(()=>'festmahl');
 const stunden=id=>{ const h=JSON.parse(JSON.stringify(__spiel.stand.hund)); h.zustand.hunger=0; h.mahl=id; let t=0; while(h.zustand.hunger<0.55){ m.zehrt(h,60,'weg'); t++; } return +(t/60).toFixed(1); }; aus['Stunden bis hungrig (App zu)']=Object.fromEntries(Object.keys(w.FUTTER).map(id=>[id,stunden(id)])); return aus}"""

async def laden(pg):      # Katalog und Näpfe mit echten Fingern
    fehler=[]; js=pg.evaluate
    async def lauf(n): await js('n=>{window.__ohneBild=1; const s=__spiel,H=s.HUND; for(let i=0;i<n;i++){ s.bildschritt(1/60); const z=s.stand.hund.zustand; if(!isFinite(H.x+H.y+H.z+z.hunger+z.durst+z.laune+s.stand.haus.napf.menge+s.stand.haus.napf.wasser)) throw Error("NaN am Napf") }}', n)
    def ok(b, t):
        if not b: fehler.append('Laden: '+t)
    async def tipp(id, x, y, z=0):      # Stelle auf einem Möbel, in dessen Koordinaten
        q=await js('([id,x,y,z])=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=s.moebel.alle[id].g.localToWorld(new __THREE.Vector3(x,y,z)).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}', [id,x,y,z]); ok(0<q[0]<390 and 0<q[1]<780, f'{id} nicht im Bild'); await pg.wait_for_timeout(380); await pg.touchscreen.tap(*q); await lauf(2)
    async def stell(ort, ich, sicht, hort, hund, was='sitzen'): await js('([o,i,v,h,p,w])=>{const s=__spiel,H=s.HUND; s.nahAn(false); s.betrete(o); const a=s.zimmerAlle[o].punkt(...i,3), b=s.zimmerAlle[h].punkt(...p,3); s.ich.x=a.x; s.ich.z=a.z; s.ziel.set(a.x,0.8,a.z); Object.assign(s.sicht,v); Object.assign(H,{ort:h,x:b.x,z:b.z,y:0.022,platz:null}); Object.assign(s.stand.hund.zustand,{energie:0.9,magen:0}); s.stand.hund.schlaf.bis=0; s.hunde.mach(w)}', [ort,ich,sicht,hort,hund,was]); await lauf(20)
    async def bis(f, sek):
        for i in range(int(sek*6)):
            if await js(f): return True
            await lauf(10)
        return await js(f)
    napf=lambda: js('({...__spiel.stand.haus.napf})'); zust=lambda: js('({...__spiel.stand.hund.zustand})'); setz=lambda d: js('d=>{const s=__spiel.stand; Object.assign(s.hund.zustand,d.z||{}); Object.assign(s.haus.napf,d.n||{}); if(d.mahl) s.hund.mahl=d.mahl}', d); hat=lambda id: js('id=>__spiel.stand.haus.inventar.futter[id]||0', id)
    KUECHE={'w':0.95,'h':0.8,'d':5.5}; geld=lambda: js('__spiel.stand.haus.muenzen')
    await js(ZIMMER); alt=await js('JSON.stringify([__spiel.stand.haus.muenzen,__spiel.stand.haus.inventar])'); await js('()=>{const h=__spiel.stand.haus; h.muenzen=100; h.inventar.futter={basis:"immer"}; h.inventar.leckerli={}}')

    # Katalog antippen: sie geht hin, der Shop geht auf
    await stell('wohnen', (1.4,0.4), {'w':3.14,'h':0.5,'d':4.5}, 'wohnen', (-1.5,-1.5)); await tipp('katalog',0,0.17); ok(not await pg.is_visible('#laden'), 'Shop geht auf, bevor sie da ist'); ok(await bis('__spiel.laden.offen',12), 'Katalog antippen öffnet den Shop nicht'); ok(await js('()=>{const s=__spiel,p=s.moebel.alle.katalog.g.getWorldPosition(new __THREE.Vector3()); return Math.hypot(p.x-s.ich.x,p.z-s.ich.z)<1.3}'), 'sie steht nicht beim Katalog')
    await pg.wait_for_timeout(400); ok(await js('[...document.querySelectorAll("#faecher button")].map(b=>b.textContent+(b.classList.contains("bald")?"-":"+")).join()')=='Futter+,Leckerli+,Spielzeug+,Pflege+,Deko+', 'Fächer falsch oder nicht blass')
    ok(await js('[...document.querySelectorAll("#laden .liste button")].map(b=>b.dataset.ware+":"+b.querySelector("em").textContent).join()')=='basis:gratis,dose:4,festmahl:10', 'Futter oder Preise falsch'); ok(await pg.is_disabled('[data-ware=basis]'), 'Trockenfutter lässt sich kaufen')
    # zwei Dosen; ein nervöser zweiter Tipp kauft nicht noch einmal
    await pg.tap('#kasse [data-mal="1"]'); await pg.tap('#kaufen'); await js('()=>document.getElementById("kaufen").click()'); ok(await geld()==92 and await hat('dose')==2, f'Kaufen rechnet falsch: {await geld()} {await hat("dose")}'); ok(await pg.inner_text('#muenzen span')=='92' and await pg.inner_text('#ladengeld b')=='92' and 'Vorrat: 2' in await pg.inner_text('[data-ware=dose]'), 'Anzeige nach dem Kaufen falsch'); await pg.wait_for_timeout(1000)
    await pg.tap('[data-ware=festmahl]'); await pg.tap('#kaufen'); ok(await geld()==82 and await hat('festmahl')==1, 'Festmahl kaufen geht nicht'); await pg.wait_for_timeout(1000)
    await pg.tap('[data-fach=leckerli]'); ok(await js('[...document.querySelectorAll("#laden .liste button")].map(b=>b.dataset.ware+":"+b.querySelector("em").textContent).join()')=='keks:2,kaese:4,lachs:6', 'Leckerli oder Preise falsch'); await pg.tap('#kaufen'); ok(await geld()==80 and await js('__spiel.stand.haus.tasche.keks')==1, 'Leckerli kaufen geht nicht'); await pg.wait_for_timeout(1000)
    # nie ins Minus
    await js('()=>{__spiel.stand.haus.muenzen=9}'); await pg.tap('[data-fach=futter]'); [await js('()=>document.querySelector(\'#kasse [data-mal="1"]\').click()') for _ in range(5)]; ok(await pg.inner_text('#kasse output')=='2', 'mehr auswählbar, als die Münzen reichen'); await pg.tap('[data-ware=festmahl]'); ok(await pg.is_disabled('#kaufen') and 'Zu wenig' in await pg.inner_text('#kaufen'), 'kaufen ohne Geld')
    ok(await js('async()=>{const w=await import("./waren.js"), h=JSON.parse(JSON.stringify(__spiel.stand.haus)); return [["futter","dose",3],["futter","dose",-1],["futter","dose",0.5],["futter","basis",1],["deko","x",1],["futter","weg",1]].every(a=>!w.kaufe(h,...a))&&h.muenzen===9}'), 'der Shop verkauft Unsinn')
    text=await js('document.getElementById("laden").textContent+document.getElementById("napfmenu").textContent'); ok(not any(ord(c)>0x2BFF or 0x2600<=ord(c)<0x2700 for c in text), 'Emojis im Shop'); await pg.tap('#laden [data-zu]'); ok(not await pg.is_visible('#laden'), 'Shop geht nicht zu')

    # Futternapf: Kreise für das, was da ist, dann füttern. Der Hund kommt aus einem anderen Zimmer
    await setz({'z':{'hunger':0.6,'durst':0.1,'laune':0.5,'energie':0.9},'n':{'futter':'basis','menge':0,'wasser':1}}); await stell('kueche', (-1.0,0.9), KUECHE, 'schlaf', (1,1)); await tipp('naepfe',-0.26,0.15); ok(await js('[...document.querySelectorAll("#napfmenu button")].map(b=>b.getAttribute("aria-label")+(b.querySelector("b")?.textContent||"")).join()')=='Trockenfutter,Dosenfutter2,Festmahl1,Nachkaufen', 'falsche Auswahl am Napf: '+await js('document.getElementById("napfmenu").innerHTML.length+""')); b=await pg.locator('#napfmenu').bounding_box(); ok(b['x']>=0 and b['x']+b['width']<=390, 'Napf-Menü ragt aus dem Bild')
    await tipp('naepfe',-0.26,0.15); ok(not await pg.is_visible('#napfmenu'), 'nochmal antippen schließt das Napf-Menü nicht'); await tipp('naepfe',-0.26,0.15); await pg.wait_for_timeout(420); v=await zust(); await pg.tap('#napfmenu [data-sorte=dose]')
    ok(await bis('!!__spiel.schenk.an',12), 'sie geht nicht zum Napf'); ok(await bis('__spiel.stand.haus.napf.menge===1',4) and (await napf())['futter']=='dose' and await hat('dose')==1, f'Napf wird nicht voll: {await napf()}'); ok(await bis('__spiel.hunde.name==="fressen"',4), 'er kommt nicht zum Fressen'); await lauf(60)
    ok(await bis('__spiel.hunde.text==="frisst"',40), 'er findet den Napf nicht'); d=await js('()=>{const s=__spiel,q=s.moebel.alle.naepfe.g.localToWorld(new __THREE.Vector3(-0.26,0,0)); return [Math.hypot(s.HUND.x-q.x,s.HUND.z-q.z), s.HUND.ort]}'); ok(d[1]=='kueche' and d[0]<0.7, f'frisst nicht am Napf: {d}')
    v2=await js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=s.moebel.alle.naepfe.g.localToWorld(new __THREE.Vector3(-0.26,0.15,0)).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}'); ok(0<v2[0]<390 and 0<v2[1]<780, f'der Napf ist nicht im Bild, während er frisst: {v2}')
    await lauf(150); m=await napf(); ok(0.1<m['menge']<0.95, f'Napf wird beim Fressen nicht leerer: {m}'); ok(await js('__spiel.moebel.alle.naepfe.g.userData.napf.fuell')<0.97, 'man sieht nicht, dass es weniger wird')
    ok(await bis('__spiel.stand.haus.napf.menge===0',12), 'frisst nicht auf'); z=await zust(); ok(z['hunger']<0.02 and v['laune']+0.02<z['laune']<v['laune']+0.1 and await js('__spiel.stand.hund.mahl')=='dose', f'Dosenfutter wirkt falsch: {v} {z}')
    # gestört beim Fressen: der Rest bleibt, er holt ihn sich später
    await bis('__spiel.hunde.text!=="frisst"',5); await setz({'z':{'hunger':0.7},'n':{'futter':'basis','menge':0}}); await lauf(60*5); await js('()=>__spiel.fuelle("fressen","basis")'); ok(await bis('__spiel.hunde.text==="frisst"&&__spiel.stand.haus.napf.menge<0.8',30), 'zweites Füttern geht nicht'); await js('()=>__spiel.hunde.mach("umschauen")'); await lauf(30); m=await napf(); z=await zust(); ok(m['menge']>0.3 and z['hunger']>0.2, f'gestört, aber trotzdem satt: {m} {z}'); ok(await bis('__spiel.stand.haus.napf.menge===0',60) and (await zust())['hunger']<0.03, 'holt sich den Rest nicht')
    # satt: er lässt es stehen und frisst später von selbst
    await setz({'z':{'hunger':0.05}}); await lauf(60*4); await js('()=>__spiel.fuelle("fressen","festmahl")'); ok(await bis('__spiel.stand.haus.napf.menge===1',12), 'Napf füllen, wenn er satt ist, geht nicht'); await lauf(90); ok('satt' in await pg.inner_text('#meldung') and await js('__spiel.hunde.name')!='fressen', 'frisst, obwohl er satt ist'); await lauf(60*20); ok((await napf())['menge']==1, 'frisst satt weiter')
    await js('()=>__spiel.fuelle("fressen","dose")'); ok(await bis('__spiel.stand.haus.napf.futter==="dose"',14) and await hat('festmahl')==1 and await hat('dose')==0, 'unberührtes Futter kommt nicht zurück in den Vorrat'); await lauf(120); await setz({'z':{'hunger':0.35}}); ok(await bis('__spiel.stand.haus.napf.menge===0',150), 'frisst später nicht von selbst')
    # weggehen, bevor etwas fällt: nichts ist verbraucht
    await setz({'z':{'hunger':0.1},'n':{'menge':0}}); await js('()=>__spiel.fuelle("fressen","festmahl")'); await bis('!!__spiel.schenk.an',12); await lauf(15); await js('()=>{__spiel.joy.y=-0.6}'); await lauf(20); await js('()=>{__spiel.joy.y=0}'); await lauf(200); ok(await hat('festmahl')==1 and (await napf())['menge']==0 and not await js('!!__spiel.schenk.an'), 'Weggehen verbraucht Futter'); 
    # Festmahl: mehr Laune, etwas Bindung, hält länger satt; aber nicht unbegrenzt
    await js('()=>{__spiel.stand.hund.heute.tag=""}'); await setz({'z':{'hunger':0.6,'laune':0.5,'bindung':0.3}}); await js('()=>__spiel.fuelle("fressen","festmahl")'); ok(await bis('__spiel.stand.hund.mahl==="festmahl"&&__spiel.stand.haus.napf.menge===0',50), 'Festmahl wird nicht gefressen'); z=await zust(); ok(0.56<z['laune']<0.66 and 0.301<z['bindung']<0.303, f'Festmahl wirkt falsch: {z}')
    ok(await js('async()=>{const m=await import("./stand.js"), h=JSON.parse(JSON.stringify(__spiel.stand.hund)), d=JSON.parse(JSON.stringify(__spiel.stand.haus)); h.heute.tag=""; h.zustand.bindung=0.3; h.zustand.laune=0.6; for(let i=0;i<40;i++){ h.zustand.hunger=0.03; d.napf={futter:"festmahl",menge:1,wasser:1}; m.frisst(d,h,(l,w,b)=>{ h.zustand.laune+=l; m.binde(h,w,b); })(1); } return h.zustand.bindung<0.305&&h.zustand.laune<0.9}'), 'pausenlos Füttern treibt Laune oder Bindung hoch')

    # Wassernapf: auffüllen; voll ruft er ihn zum Trinken
    await setz({'z':{'durst':0.5,'hunger':0.1},'n':{'wasser':0.1}}); await stell('kueche', (-1.0,0.9), KUECHE, 'wohnen', (1,1)); await tipp('naepfe',0.26,0.15); ok(await bis('__spiel.stand.haus.napf.wasser===1',14), 'Wasser auffüllen geht nicht'); ok(await bis('__spiel.hunde.name==="trinken"',4) and await bis('__spiel.stand.hund.zustand.durst<0.02',50), 'trinkt nicht, obwohl er durstig ist'); w=(await napf())['wasser']; ok(0.7<w<0.8, f'Wasser wird falsch weniger: {w}')
    await setz({'n':{'wasser':1}}); await js('()=>{const s=__spiel,q=s.zimmerAlle.kueche.punkt(1.2,-1.2,3); s.HUND.x=q.x; s.HUND.z=q.z; s.hunde.mach("sitzen")}'); await js('k=>{const s=__spiel; s.ich.x=-1; s.ich.z=0.9; s.ziel.set(-1,0.8,0.9); Object.assign(s.sicht,k)}', KUECHE); await lauf(20); await tipp('naepfe',0.26,0.15); ok('keinen Durst' in await pg.inner_text('#meldung') and not await js('!!__spiel.gang') and await js('__spiel.hunde.name')!='trinken', 'voller Wassernapf, kein Durst')

    # voller Napf angetippt: sie füllt nichts, er kommt gleich (Nisi, 30.12.). Unter 0.45 Durst und 0.6 Hunger ginge er nicht von selbst
    for art,feld,mg,dx,wert in (('trinken','durst','wasser',0.26,0.35),('fressen','hunger','menge',-0.26,0.4)):
        await setz({'z':{'hunger':0.05,'durst':0.05,feld:wert},'n':{'futter':'basis','menge':1,'wasser':1}}); await stell('kueche', (-1.0,0.9), KUECHE, 'wohnen', (1,1)); await tipp('naepfe',dx,0.15)
        ok(not await js('!!__spiel.gang') and not await pg.is_visible('#napfmenu'), f'voller Napf, {art}: sie füllt oder das Menü geht auf'); ok(await bis(f'__spiel.hunde.name==="{art}"',4), f'voller Napf: er kommt nicht zum {art}')
        ok(await bis(f'__spiel.hunde.text==="{"trinkt" if art=="trinken" else "frisst"}"',40), f'voller Napf: kommt nicht an ({art})'); await lauf(30); await tipp('naepfe',dx,0.15); ok('gerade' in await pg.inner_text('#meldung') and not await js('!!__spiel.gang') and not await pg.is_visible('#napfmenu'), f'Antippen stört ihn beim {art}')
        ok(await bis(f'__spiel.stand.hund.zustand.{feld}<0.02',20), f'voller Napf: {feld} geht nicht weg'); await bis(f'__spiel.hunde.name!=="{art}"',12)
    # satt am vollen Futternapf: wie bisher die Sorten
    await setz({'z':{'hunger':0.05},'n':{'futter':'basis','menge':1}}); await stell('kueche', (-1.0,0.9), KUECHE, 'wohnen', (1,1)); await tipp('naepfe',-0.26,0.15); ok(await pg.is_visible('#napfmenu') and await js('__spiel.hunde.name')!='fressen', 'satt am vollen Napf: keine Sorten'); await pg.wait_for_timeout(420); await tipp('naepfe',-0.26,0.15)

    # Notfall: auch bei leeren Näpfen geht er selbst hin und wird das Schlimmste los, richtig satt wird er davon nicht
    for feld,was,mg in (('hunger','fressen','menge'),('durst','trinken','wasser')):
        await setz({'z':{'hunger':0.1,'durst':0.1,'energie':0.9,feld:0.95},'n':{'menge':0,'wasser':0}}); await stell('wohnen', (0.2,0.5), {'w':0.6,'h':0.5,'d':6}, 'wohnen', (1,-1), 'umschauen'); ok(await bis(f'__spiel.hunde.name==="{was}"',15), f'Notfall: kein {was} bei leerem Napf'); ok(await bis(f'__spiel.stand.hund.zustand.{feld}<0.55',50), f'Notfall: {feld} wird bei leerem Napf nicht besser'); await lauf(120); z=await zust(); ok(0.45<z[feld]<0.55, f'Notfall: {feld} danach {z[feld]:.2f}')
    # auch wenn sie die ganze Zeit Spielzeug in der Hand hält
    await setz({'z':{'hunger':0.1,'durst':0.85}}); await stell('kueche', (0,0.5), KUECHE, 'kueche', (1,-0.8)); await js('()=>__spiel.spielzeug.nimm(__spiel.spielzeug.D.ball)'); await lauf(60*3); ok(await js('__spiel.hunde.name')=='erwartung', 'freut sich nicht aufs Spielen'); await setz({'z':{'durst':0.92}}); ok(await bis('__spiel.stand.hund.zustand.durst<0.55',40), 'verdurstet, solange sie Spielzeug in der Hand hält'); await js('()=>__spiel.spielzeug.leg()')
    # voller Napf: bei großem Hunger frisst er sich ganz satt, ohne dass sie etwas tut
    await setz({'z':{'hunger':0.95,'durst':0.1},'n':{'futter':'basis','menge':1,'wasser':1}}); await js('()=>__spiel.hunde.mach("umschauen")'); ok(await bis('__spiel.stand.haus.napf.menge===0&&__spiel.stand.hund.zustand.hunger<0.03',60), 'geht bei großem Hunger nicht selbst zum vollen Napf')

    # Näpfe woanders, auch in der Ecke und mit Spielzeug in der Hand: füttern geht überall
    for ort,x,z,w in (('wohnen',3.9,-3.2,-1.5708),('schlaf',0.5,2.0,3.14),('kueche',-0.6,2.1,3.14)):
        r=await js('([o,x,z,w])=>{const s=__spiel,m=s.moebel,q=m.alle.naepfe,l=m.naechste(q,{ort:o,x,z,w},2.5); if(!l) return null; const a=m.ortVon(q); q.lage=l; m.setze(q); for(const n of new Set([a,o])) m.ordne(s.zimmerAlle[n]); s.spielzeug.nimm(s.spielzeug.D.tau); return 1}', [ort,x,z,w]); ok(r, f'Näpfe passen nicht nach {ort}')
        for art,feld in (('fressen','hunger'),('trinken','durst')):
            await setz({'z':{'hunger':0.1,'durst':0.1,feld:0.6},'n':{'menge':0,'wasser':0}}); await stell(ort, (0,0.5), KUECHE, ort, (1.5,0.8)); await js('a=>__spiel.fuelle(a,"basis")', art); ok(await bis('__spiel.stand.haus.napf[%s]===1' % ('"menge"' if art=='fressen' else '"wasser"'),16), f'{art}: füllen geht nicht in {ort}'); ok(await bis(f'__spiel.stand.hund.zustand.{feld}<0.03',40), f'{art}: Hund kommt nicht an den Napf in {ort}')
        await js('()=>__spiel.spielzeug.leg()')
    await js('()=>{const s=__spiel,m=s.moebel,q=m.alle.naepfe,a=m.ortVon(q); q.lage={...q.d.start}; m.setze(q); for(const n of new Set([a,"kueche"])) m.ordne(s.zimmerAlle[n])}')
    # „+“ am Napf führt in den Shop
    await stell('kueche', (-1.0,0.9), KUECHE, 'wohnen', (1,1)); await tipp('naepfe',-0.26,0.15); await pg.wait_for_timeout(420); await pg.tap('#napfmenu [data-mehr]'); ok(await pg.is_visible('#laden') and await js('document.querySelector("#faecher [aria-pressed=true]").dataset.fach')=='futter', 'Nachkaufen öffnet den Shop nicht'); await pg.wait_for_timeout(400); await pg.tap('#laden [data-zu]')
    # Neustart: Vorrat, Münzen und Näpfe sind noch da; ein alter Stand ohne Näpfe bekommt volle
    await setz({'n':{'futter':'dose','menge':0.4,'wasser':0.6}}); await js('()=>{const s=__spiel; s.stand.haus.muenzen=57; s.stand.haus.inventar.futter.dose=3; s.merke()}'); r=await js('()=>{const h=JSON.parse(localStorage.pawvale_haushalt); return [h.muenzen,h.inventar.futter.dose,h.napf.futter,+h.napf.menge.toFixed(2),+h.napf.wasser.toFixed(2),JSON.parse(localStorage.pawvale_hunde).liste[0].mahl]}'); ok(r[:5]==[57,3,'dose',0.4,0.6] and r[5], f'nicht gespeichert: {r}')
    r=await js('async()=>{const m=await import("./stand.js"), s=__spiel.stand, h=JSON.parse(JSON.stringify(s.haus)), d=JSON.parse(JSON.stringify(s.hunde)); delete h.napf; delete d.liste[0].mahl; h.inventar.futter={basis:"immer",dose:-4.5}; const o=m.pruefe(JSON.stringify({spiel:"PawVale",v:1,haushalt:h,hunde:d})); return [o.haushalt.napf.futter,o.haushalt.napf.menge,o.haushalt.napf.wasser,o.haushalt.inventar.futter.dose,o.hunde.liste[0].mahl]}'); ok(r==['basis',1,1,0,'basis'], f'alter Stand wird falsch ergänzt: {r}')
    r=await js(RECHNUNG); ok(1.8<r['nur Trockenfutter']['Mahlzeiten am Tag']<3.2 and r['nur Trockenfutter']['Münzen reichen Tage']=='immer' and 8<=r['nur Dosen']['Münzen reichen Tage']<=16 and 4<=r['nur Festmahl']['Münzen reichen Tage']<=8 and 20<=r['eine Dose am Tag']['Münzen reichen Tage']<=30, f'Rechnung passt nicht mehr: {r}')
    await js('a=>{const h=__spiel.stand.haus,[m,i]=JSON.parse(a); h.muenzen=m; h.inventar=i; Object.assign(h.napf,{futter:"basis",menge:1,wasser:1}); Object.assign(__spiel.stand.hund.zustand,{hunger:0.1,durst:0.1,bindung:0.1,laune:0.6}); __spiel.stand.hund.heute.tag=""; __spiel.stand.hund.mahl="basis"; __spiel.betrete("wohnen"); __spiel.ich.x=0.2; __spiel.ich.z=0.5; __spiel.merke()}', alt)
    return r, fehler

async def leckerli(pg):      # Leckerli geben, Übelkeit, Wegwischen, Nickerchen und Tiefschlaf
    fehler=[]; info={}; js=pg.evaluate; ZI=['wohnen','kueche','schlaf','bad']
    async def lauf(n): await js('n=>{window.__ohneBild=1; const s=__spiel,H=s.HUND,m=s.moebel; for(let i=0;i<n;i++){ s.bildschritt(1/60); const z=s.stand.hund.zustand; if(!isFinite(H.x+H.y+H.z+H.w+z.magen+z.energie+z.laune+s.welpe.K.hals.rotation.x)) throw Error("NaN bei "+s.hunde.name); }}', n)
    def ok(b, t):
        if not b: fehler.append('Leckerli: '+t)
    async def bis(f, sek):
        for i in range(int(sek*6)):
            if await js(f): return True
            await lauf(10)
        return await js(f)
    async def tipp(x, y, z):
        q=await js('([x,y,z])=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); const p=new __THREE.Vector3(x,y,z).project(__kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}', [x,y,z]); ok(0<q[0]<390 and 0<q[1]<780, f'Ziel nicht im Bild {x} {y} {z}'); await pg.wait_for_timeout(380); await pg.touchscreen.tap(*q); await lauf(2)
    async def glas(): await tipp(*await js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); return s.moebel.alle.futterschrank.g.localToWorld(new __THREE.Vector3(0.22,0.9,0)).toArray()}'))
    async def hundTipp(): await tipp(*await js('()=>{const p=__spiel.welpe.objekt.position; return [p.x,p.y+0.2,p.z]}'))
    async def stell(ort, ich, hort, hund, was='sitzen', sicht={'w':0.75,'h':0.5,'d':5}): await js('([o,i,h,p,w,v])=>{const s=__spiel,H=s.HUND; s.nahAn(false); s.betrete(o); const a=s.zimmerAlle[o].punkt(...i,3), b=s.zimmerAlle[h].punkt(...p,3); s.ich.x=a.x; s.ich.z=a.z; s.ziel.set(a.x,0.8,a.z); Object.assign(s.sicht,v); Object.assign(H,{ort:h,x:b.x,z:b.z,y:0.022,platz:null}); s.hunde.mach(w)}', [ort,ich,hort,hund,was,sicht]); await lauf(20)
    zust=lambda: js('({...__spiel.stand.hund.zustand})'); setz=lambda d: js('d=>Object.assign(__spiel.stand.hund.zustand,d)', d); vorrat=lambda: js('({...__spiel.stand.haus.inventar.leckerli})'); fleck=lambda: js('__spiel.stand.haus.fleck'); text=lambda: pg.inner_text('#meldung')
    async def uhr(min): await js('m=>{window.__plus=(window.__plus||0)+m*60000}', min)
    UHR='()=>{ if(!window.__uhrAlt){ window.__uhrAlt=Date.now.bind(Date); window.__plus=window.__plus||0; Date.now=()=>__uhrAlt()+__plus; } }'
    async def frisch(): await js(ZIMMER); await js(UHR)
    await frisch(); alt=await js('JSON.stringify([__spiel.stand.haus.inventar,__spiel.stand.hund.zustand])'); await js('()=>{const h=__spiel.stand.haus; h.inventar.leckerli={}; h.tasche={}; h.fleck=null; __spiel.stand.hund.schlaf.bis=0}'); GUT={'hunger':0.1,'durst':0.1,'energie':0.9,'laune':0.5,'magen':0}; await setz(GUT)

    # Glas antippen: leer geht es gleich in den Katalog, sonst Kreise wie am Napf
    await stell('kueche', (-1.4,0.3), 'kueche', (0.6,0.4)); await glas(); ok(await js('__spiel.laden.offen&&document.querySelector("#faecher [aria-pressed=true]").dataset.fach==="leckerli"'), 'leeres Glas öffnet nicht die Leckerli im Katalog'); await js('()=>__spiel.laden.zu()')
    await js('()=>{__spiel.stand.haus.inventar.leckerli={keks:30,kaese:9,lachs:9}; __spiel.stand.hund.heute.tag=""}'); await glas(); ok(await js('[...document.querySelectorAll("#napfmenu button")].map(b=>b.getAttribute("aria-label")+(b.querySelector("b")?.textContent||"")).join()')=='Hundekeks30,Käsewürfel9,Lachshappen9,Nachkaufen', 'falsche Auswahl am Glas'); v=await zust()
    # mehr als zehn: sie sucht aus, was zuerst hineinsoll. Der Rest füllt auf, die Sorten gemischt
    tasche=lambda: js('({...__spiel.stand.haus.tasche})'); knopf=lambda: js('()=>{const b=document.querySelector("#hundmenu [data-tun=leckerli]"); return !document.getElementById("hundmenu").hidden&&!b.hidden?b.textContent.trim():null}'); lager=lambda g,t={}: js('([g,t])=>{const h=__spiel.stand.haus; h.inventar.leckerli=g; h.tasche=t}', [g,t])
    await pg.wait_for_timeout(420); await pg.tap('#napfmenu [data-sorte=lachs]'); ok(await bis('__spiel.gebe.steckt',10), 'sie geht nicht zum Glas'); ok(await tasche()=={'lachs':9,'keks':1} and (await vorrat())=={'keks':29,'kaese':9,'lachs':0} and '10 Leckerli' in await text(), f'steckt nicht zehn ein: {await tasche()} {await vorrat()} {await text()}'); await lauf(150); ok(await js('__spiel.hunde.name')!='nascht' and (await zust())['magen']==0 and not await js('__spiel.gebe.an'), 'Einstecken gibt ihm schon eins')
    await js('()=>__spiel.einstecken()'); ok('Mehr als 10' in await text() and not await js('!!__spiel.gang'), 'mehr als zehn gehen in die Tasche'); await js('()=>__spiel.einstecken("keks")'); await bis('__spiel.gebe.steckt',12); ok(await tasche()=={'keks':10} and (await vorrat())=={'keks':20,'kaese':9,'lachs':9}, f'andere Sorte zuerst: {await tasche()} {await vorrat()}'); await lauf(120)
    # passt alles: ein Tipp aufs Glas, kein Menü. Läuft sie gleich weiter, ist trotzdem alles in der Tasche (Nisi, 29.12.)
    await lager({'keks':3,'kaese':2,'lachs':1},{'keks':1}); await stell('kueche', (-1.4,0.3), 'kueche', (0.6,0.4)); await glas(); ok(not await pg.is_visible('#napfmenu'), 'fragt nach der Sorte, obwohl alles passt'); await bis('__spiel.gebe.steckt',10); await js('()=>{__spiel.joy.y=0.8}'); await lauf(20); await js('()=>{__spiel.joy.y=0}'); await lauf(30); ok(await tasche()=={'keks':4,'kaese':2,'lachs':1} and sum((await vorrat()).values())==0, f'nicht alles eingesteckt: {await tasche()} {await vorrat()}')
    # mehrere Sorten: das Menü fragt, welche
    await setz(GUT); await stell('wohnen',(0.4,1.2),'wohnen',(1.0,1.5)); await hundTipp(); ok(await knopf()=='7', f'Zahl am Knopf: {await knopf()}'); ok(await js('[...document.querySelectorAll("#hundmenu button")].filter(b=>!b.hidden).map(b=>b.dataset.tun).join()')=='streicheln,trainieren,leckerli,ansehen', 'Leckerli steht nicht hinter Trainieren'); await pg.wait_for_timeout(420); await pg.tap('#hundmenu [data-tun=leckerli]'); await lauf(2); ok(await js('[...document.querySelectorAll("#hundmenu button")].filter(b=>!b.hidden).map(b=>b.getAttribute("aria-label")+b.textContent.trim()).join()')=='Hundekeks4,Käsewürfel2,Lachshappen1', 'falsche Sorten im Hund-Menü'); await pg.wait_for_timeout(420); await pg.tap('#hundmenu [data-sorte=kaese]'); ok(await bis('__spiel.gebe.gegessen',20) and await tasche()=={'keks':4,'kaese':1,'lachs':1}, f'Käse geben klappt nicht: {await tasche()}'); await lauf(200); await hundTipp(); ok(await js('document.querySelectorAll("#hundmenu [data-sorte]").length')==0 and await pg.is_visible('#hundmenu [data-tun=streicheln]'), 'Sorten bleiben im Hund-Menü stehen'); await js('()=>{document.getElementById("hundmenu").hidden=true}')
    # Gekauftes geht direkt in die Tasche, nur der Rest ins Glas · alter Spielstand
    r=await js('async()=>{const w=await import("./waren.js"), h={muenzen:100,inventar:{leckerli:{}},tasche:{keks:6}}; w.kaufe(h,"leckerli","kaese",3); w.kaufe(h,"leckerli","keks",4); return [h.tasche,h.inventar.leckerli,h.muenzen]}'); ok(r==[{'keks':7,'kaese':3},{'kaese':0,'keks':3},80], f'Kaufen steckt nicht ein: {r}'); r=await js('async()=>{const m=await import("./stand.js"), s=JSON.parse(JSON.stringify(__spiel.stand.haus)); return typeof m.haushaltAus==="function" ? [m.haushaltAus({...s,tasche:{sorte:"lachs",zahl:7}}).tasche, m.haushaltAus({...s,tasche:{sorte:"keks",zahl:0}}).tasche, m.haushaltAus({...s,tasche:{keks:9,kaese:9}}).tasche] : null}'); ok(r==[{'lachs':7},{},{'keks':9,'kaese':1}], f'alte Tasche wird nicht übernommen: {r}')
    await lager({'keks':20},{'keks':10})
    # geben geht überall: Hund antippen, Leckerli antippen
    for k,(o,i,h) in enumerate([('wohnen',(0.4,1.2),(1.3,0.4)),('schlaf',(0.6,1.2),(1.4,0.9)),('bad',(0.2,0.8),(0.9,1.0)),('kueche',(0.2,0.6),(0.6,0.3))]):
        await setz(GUT); v=await zust(); await stell(o,i,o,h); await hundTipp(); ok(await knopf()==str(10-k), f'Leckerli-Knopf fehlt in {o}: {await knopf()}'); b=await pg.locator('#hundmenu').bounding_box(); ok(b['x']>=0 and b['x']+b['width']<=390, f'Hund-Menü ragt aus dem Bild: {b}'); await pg.wait_for_timeout(420); await pg.tap('#hundmenu [data-tun=leckerli]'); ok(await bis('__spiel.gebe.gegessen',20), f'er bekommt das Leckerli nicht in {o}'); z=await zust(); ok(await tasche()=={'keks':9-k} and await js('__spiel.ort')==o and abs(z['magen']-0.09)<0.01 and z['laune']>v['laune']+0.02 and z['bindung']-v['bindung']<0.0011, f'Hundekeks wirkt falsch in {o}: {await tasche()} {v} {z}'); await lauf(200)
    # vom Sofa aus: sie steht auf · mit Spielzeug in der Hand, aus einem anderen Zimmer
    await setz(GUT); await stell('wohnen',(1.0,1.0),'wohnen',(0.4,1.6)); await js('()=>__spiel.setzHin(__spiel.zimmerAlle.wohnen.tipp.find(t=>t.id==="sofa"))'); await bis('!!__spiel.lage',15); await lauf(90); await js('()=>__spiel.leckerli()'); ok(await bis('__spiel.gebe.gegessen',25) and not await js('!!__spiel.lage'), 'vom Sofa aus klappt es nicht'); await lauf(200)
    await setz(GUT); await stell('kueche', (-1.4,0.3), 'schlaf', (1,1)); await js('()=>{__spiel.spielzeug.nimm(__spiel.spielzeug.D.ball); __spiel.leckerli()}'); ok(await bis('__spiel.gebe.gegessen',35), 'kommt aus dem Schlafzimmer nicht zum Leckerli'); await lauf(30); await js('()=>__spiel.spielzeug.leg()'); await lauf(200)
    # weggehen: es ist wieder in der Tasche. Das letzte: der Knopf verschwindet (Spielzeug vorher weg, sonst trifft der Finger das statt ihn)
    n=await tasche(); await js('()=>__spiel.leckerli()'); await bis('__spiel.gebe.an&&!__spiel.gebe.holt',10); await js('()=>{__spiel.joy.y=-0.6}'); await lauf(20); await js('()=>{__spiel.joy.y=0}'); await lauf(60); ok(await tasche()==n and not await js('__spiel.gebe.an'), f'Weggehen kostet ein Leckerli: {n} {await tasche()}')
    await setz(GUT); await js('()=>{__spiel.stand.haus.tasche={keks:1}}'); await stell('wohnen',(0.4,1.2),'wohnen',(1.3,0.4)); await js('()=>__spiel.leckerli()'); await bis('__spiel.gebe.gegessen',20); ok('letzte' in await text(), 'keine Meldung beim letzten'); await lauf(200); await js('()=>{const s=__spiel; for(const t of Object.values(s.spielzeug.D)) if(t.wo==="raum"&&t.ort==="wohnen"){ s.spielzeug.nimm(t); s.spielzeug.leg({x:-1.5,z:2.2}); } s.hunde.mach("sitz")}'); await lauf(40); await hundTipp(); ok(await knopf() is None and await pg.is_visible('#hundmenu'), 'leere Tasche, aber der Knopf ist da'); await js('()=>{document.getElementById("hundmenu").hidden=true; __spiel.stand.haus.tasche={keks:10}}')
    r=await js('async()=>{const w=await import("./waren.js"); const h={muenzen:9999,inventar:{leckerli:{keks:89}},tasche:{keks:10}}; return [w.kaufbar(h,"leckerli","keks"),w.packe(h,"keks"),h.inventar.leckerli.keks+h.tasche.keks]}'); ok(r==[0,10,99], f'Vorrat und Tasche zusammen: {r}')
    # Grenzen: auch mit fünfzig Stück am Tag kaum Bindung, und die Laune wird immer zäher
    r=await js('async()=>{const m=await import("./stand.js"), h=JSON.parse(JSON.stringify(__spiel.stand.hund)); h.heute={tag:"",bindung:{}}; h.zustand.bindung=0.3; h.zustand.laune=0.6; const f=(l,w,b)=>{ h.zustand.laune=Math.min(1,h.zustand.laune+l*Math.min(1,1.3-h.zustand.laune)); m.binde(h,w,b); }; for(let i=0;i<50;i++){ h.zustand.magen=0; m.nascht(h,"lachs",f); } return h.zustand.bindung-0.3}'); ok(0.002<r<0.0041, f'Leckerli bringen zu viel Bindung: {r}')
    r=await js('async()=>{const m=await import("./stand.js"), w=await import("./waren.js"), aus={}; for(const id in w.LECKERLI){ const h=JSON.parse(JSON.stringify(__spiel.stand.hund)); h.zustand.magen=0; let n=0; while(h.zustand.magen<1&&n<20){ m.nascht(h,id,()=>{}); m.zehrt(h,15); n++; } aus[w.LECKERLI[id].name]=n; } return aus}'); info['übel nach']=r; ok(r=={'Hundekeks':12,'Käsewürfel':12,'Lachshappen':16}, f'übel nach falscher Anzahl: {r}')
    # flau ist ihm höchstens etwa zehn Minuten, und übel nie länger als zehn, auch wenn niemand wischt (Nisi, 29.12.)
    r=await js('async()=>{const m=await import("./stand.js"), h=JSON.parse(JSON.stringify(__spiel.stand.hund)), z=h.zustand, a=[]; h.uebelBis=0; z.magen=0; for(let i=0;i<10;i++) m.nascht(h,"keks",()=>{}); a.push(z.magen); let n=0; while(z.magen>=m.MAGEN.flau&&n<99){ m.zehrt(h,60); n++; } a.push(n); z.magen=0; for(let i=0;i<11;i++) m.nascht(h,"kaese",()=>{}); m.zehrt(h,60); a.push(z.magen,Math.round((h.uebelBis-Date.now())/6e4)); h.uebelBis=Date.now()-1; m.zehrt(h,1); a.push(z.magen,h.uebelBis); return a}'); info['flau, Minuten nach zehn Keksen']=r[1]; ok(0.8<r[0]<0.95 and 8<=r[1]<=11 and r[2]==1 and r[3]==10 and r[4]<=0.5 and r[5]==0, f'Übelkeit dauert falsch: {r}')

    # Tasche neben dem Pinsel: Zahl am Knopf, jedes Leckerli in seinem Fach, geht mit dem Kreuz und daneben wieder zu
    await js('()=>{__spiel.stand.haus.tasche={keks:3,lachs:2}; __spiel.tasche.male(); __spiel.nahAn(false)}'); await pg.tap('#taschenknopf'); await pg.wait_for_timeout(420); q=await js('()=>({zahl:document.querySelector("#taschenknopf b").textContent, da:document.querySelectorAll("#taschenfaecher i:not(.leer)").length, leer:document.querySelectorAll("#taschenfaecher .leer").length, text:document.getElementById("tasche").innerText, breit:[...document.querySelectorAll("#taschenknopf,#pinselknopf,#pfotenknopf,#muenzen")].map(b=>b.getBoundingClientRect()).every((r,i,l)=>l.every((k,j)=>i===j||r.right<=k.left||k.right<=r.left))})')
    ok(q['zahl']=='5' and q['da']==5 and q['leer']==5 and '5 von 10' in q['text'] and '3 × Hundekeks · 2 × Lachshappen' in q['text'] and 'Spielzeug für unterwegs' in q['text'] and q['breit'], f'Tasche stimmt nicht: {q}'); await pg.tap('#tasche [data-zu]'); ok(not await js('__spiel.tasche.offen'), 'Tasche geht nicht zu'); await js('()=>{__spiel.stand.haus.tasche={}; __spiel.tasche.male()}'); await pg.tap('#taschenknopf'); await pg.wait_for_timeout(420); ok('Noch nichts dabei' in await pg.inner_text('#tasche') and not await pg.is_visible('#taschenknopf b'), 'leere Tasche'); await pg.touchscreen.tap(195,60); ok(not await js('__spiel.tasche.offen'), 'daneben tippen schließt die Tasche nicht'); await js('()=>{__spiel.stand.haus.tasche={keks:10}}')

    # zu viele: erst flau, dann übel. Der Fleck bleibt, bis er weggewischt ist
    await setz({**GUT,'magen':0.54}); await stell('kueche', (-1.4,0.3), 'kueche', (0.4,0.4)); await js('()=>{__spiel.stand.hund.zustand.magen=0.54}'); flau=False      # sechs hatte er schon
    for i in range(5):
        ok(await fleck() is None and (await zust())['magen']<1, f'ihm ist schon nach {i} schlecht'); await bis('!__spiel.gebe.an',5); await js('()=>__spiel.leckerli()'); ok(await bis('__spiel.gebe.gegessen',25), f'Keks {i+1} kommt nicht an'); await lauf(120); flau=flau or 'flaues' in await js('__spiel.hunde.text')
        if i<4: await lauf(150)
    ok(flau, 'keine Warnung vor der Übelkeit'); v=await zust(); ok(await bis('!!__spiel.stand.haus.fleck',15), 'er übergibt sich nicht'); z=await zust(); ok(z['magen']==1 and z['laune']<v['laune']-0.15, f'Übelkeit kostet keine Laune: {v} {z}'); ok('schlecht' in await text(), 'keine Meldung')
    await lauf(60*12); await js('()=>__spiel.leckerli()'); await lauf(5); ok('schlecht' in await text() and not await js('!!__spiel.gang||__spiel.gebe.an'), 'gibt ihm trotz Bauchweh noch eins')
    await setz({'hunger':0.5}); await js('()=>{__spiel.stand.haus.napf.menge=0; __spiel.fuelle("fressen","basis")}'); await bis('__spiel.stand.haus.napf.menge===1',12); await lauf(150); ok(await js('__spiel.hunde.name')!='fressen', 'frisst mit Bauchweh'); await js('()=>{const s=__spiel; s.spielzeug.nimm(s.spielzeug.D.ball); s.spielzeug.beimWurf(s.spielzeug.wurf())}'); await lauf(30); ok(await js('__spiel.hunde.name')!='bringen', 'spielt mit Bauchweh')
    # Neustart: Fleck und Bauchweh sind noch da, auch nach einem Tag
    await js('()=>{const s=__spiel; s.merke(); const h=JSON.parse(localStorage.pawvale_haushalt); h.stand-=864e5; localStorage.pawvale_haushalt=JSON.stringify(h); s.stand.speichere=()=>true}'); await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await frisch(); await lauf(30); f=await fleck(); ok(f and (await zust())['magen']==1 and await js('!!__spiel.szene.getObjectByName("fleck")'), f'Fleck ist nach dem Neustart weg: {f}'); ok(await tasche()=={'keks':5}, f'Tasche nach dem Neustart: {await tasche()}')
    await js('f=>{const s=__spiel; s.betrete(f.ort); const p=s.zimmerAlle[f.ort].punkt(f.x+1.3,f.z+0.9,2); s.ich.x=p.x; s.ich.z=p.z; const b=s.zimmerAlle.wohnen.punkt(1,1,3); Object.assign(s.HUND,{ort:"wohnen",x:b.x,z:b.z,platz:null,y:0.022}); s.hunde.mach("sitzen"); Object.assign(s.sicht,{w:Math.atan2(p.x-f.x,p.z-f.z),h:0.9,d:4}); s.ziel.set(p.x,0.8,p.z)}', f); await lauf(20); q=await js('f=>[f.x+0.1,0.01,f.z]', f); await tipp(*q); ok(await bis('__spiel.wisch.an',12), 'Fleck antippen: sie kommt nicht'); ok(await bis('!__spiel.stand.haus.fleck',6), 'der Fleck geht nicht weg'); z=await zust(); ok(0.45<z['magen']<=0.5, f'Magen beruhigt sich nicht: {z["magen"]}'); await lauf(20); ok(not await js('!!__spiel.szene.getObjectByName("fleck")'), 'Fleck ist noch zu sehen')
    # App ging zu, bevor es passiert ist: dann eben danach
    await setz({**GUT,'magen':1}); await js('()=>__spiel.hunde.mach("umschauen")'); ok(await bis('!!__spiel.stand.haus.fleck',30), 'Übelkeit geht verloren')
    # in jedem Zimmer, überall: der Fleck liegt frei und sie kommt zum Wischen hin; mittendrin weggehen wischt nichts weg
    wo=0
    for r in ZI:
        for (a,b) in ((-0.7,-0.6),(0.7,-0.5),(0.6,0.7),(-0.6,0.6),(0,0)):
            await setz({**GUT,'magen':1}); await js('([r,a,b])=>{const s=__spiel,z=s.zimmerAlle[r]; s.stand.haus.fleck=null; s.betrete(r); const p=z.punkt(a*z.B,b*z.T,4), q=z.punkt(z.spawn.x,z.spawn.z,2); s.ich.x=q.x; s.ich.z=q.z; Object.assign(s.HUND,{ort:r,x:p.x,z:p.z,w:a*9+b*4,platz:null,y:0.022}); s.hunde.mach("uebel")}', [r,a,b]); ok(await bis('!!__spiel.stand.haus.fleck',14), f'kein Fleck in {r}')
            ok(await js('()=>{const s=__spiel,f=s.stand.haus.fleck,z=s.zimmerAlle[f.ort]; return !z.hindernisse.some(h=>s.moebel.abstand(h,f.x,f.z)<0.12)&&Math.abs(f.x)<z.B-0.15&&Math.abs(f.z)<z.T-0.15}'), f'Fleck liegt unter Möbeln oder in der Wand: {await fleck()}'); await lauf(60)
            if not wo: await js('()=>__spiel.putzen()'); await bis('__spiel.wisch.an',14); await lauf(60); await js('()=>{__spiel.joy.y=-0.6}'); await lauf(20); await js('()=>{__spiel.joy.y=0}'); await lauf(240); ok(await fleck(), 'Weggehen beim Wischen putzt trotzdem')
            await js('()=>__spiel.putzen()'); da=await bis('!__spiel.stand.haus.fleck',22)
            if not da: await js('()=>__spiel.putzen()'); da=await bis('!__spiel.stand.haus.fleck',22)      # manchmal liegt er genau im Weg, dann tippt man eben noch einmal
            ok(da, f'kommt nicht zum Wischen: {await fleck()}'); wo+=da
    info['Flecken gewischt']=wo
    # beim Wischen stecken ihre Ärmel nicht im Hoodie, und beide Hände sind am Stiel
    r=await js("""()=>{const s=__spiel,T=__THREE,F=s.figur,n=F.netz,g=n.geometry,p=g.attributes.position,no=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=n.skeleton.bones,V=()=>new T.Vector3(), R=[],A=[],da=new Set(), h=g.groups.find(q=>q.materialIndex===0);
      for(let i=h.start;i<h.start+h.count;i++){ const v=g.index?g.index.getX(i):i; if(da.has(v)) continue; da.add(v); let m=0; for(let j=1;j<4;j++) if(sw.getComponent(v,j)>sw.getComponent(v,m)) m=j; const b=B[si.getComponent(v,m)].name; if(/^(brust|bauch|becken)$/.test(b)){ if(v%4===0) R.push({v,p:V(),n:V()}); } else if(/^unterarm/.test(b)) A.push({v,p:V()}); }
      const hole=q=>{ n.applyBoneTransform(q.v,q.p.fromBufferAttribute(p,q.v)); q.p.applyMatrix4(n.matrixWorld); if(q.n){ const e=V().fromBufferAttribute(p,q.v).addScaledVector(V().fromBufferAttribute(no,q.v),5); n.applyBoneTransform(q.v,e); q.n.copy(e.applyMatrix4(n.matrixWorld).sub(q.p)).normalize(); } };
      s.betrete('wohnen'); s.ich.x=1.2; s.ich.z=0.2; s.stand.haus.fleck={ort:'wohnen',x:1.2,z:1.1}; s.putzen(); let i=0; while(!s.wisch.an&&i++<900) s.bildschritt(1/60); let tief=0, weg=0, mopp=null; s.szene.traverse(o=>{ if(o.name==='mopp') mopp=o; });
      for(let k=0;k<12;k++){ for(let j=0;j<(k?11:40);j++) s.bildschritt(1/60); s.szene.updateMatrixWorld(true); n.skeleton.update(); R.forEach(hole); A.forEach(hole); let z=0; for(const a of A){ let bd=1e9,b=null; for(const r of R){ const d=a.p.distanceToSquared(r.p); if(d<bd){ bd=d; b=r; } } if(V().subVectors(b.p,a.p).dot(b.n)>0.006&&bd<0.02) z++; } tief=Math.max(tief,z/A.length);
        const L=new T.Line3(V().set(0,0,0).applyMatrix4(mopp.matrixWorld),V().set(0,1,0).applyMatrix4(mopp.matrixWorld)); for(const S of ['L','R']){ const q=F.K['hand'+S].localToWorld(V().set(S==='R'?-8:8,-52,0)); weg=Math.max(weg,q.distanceTo(L.closestPointToPoint(q,true,V()))); } }
      s.wisch.ab(); s.stand.haus.fleck=null; return [tief,weg,R.length,A.length]}"""); info['Ärmel im Hoodie']=f'{r[0]*100:.1f} %'; ok(r[0]<0.02 and r[1]<0.02 and r[2]>200 and r[3]>100, f'Arme stecken beim Wischen im Körper oder Hände neben dem Stiel: {r}')

    # Nickerchen: Energie steigt, je bequemer er liegt, desto schneller (Körbchen > Sofa, Bett > Teppich, Sonne), auch über die Hälfte
    tempo={}
    for raum,platz,art,hund in (('wohnen','koerbchen','koerbchen',(-0.5,-0.5)),('wohnen','sofa','sofa',(0.0,-1.0)),('schlaf','bett','bett',(1.0,0.9)),('wohnen','teppich','teppich',(-0.5,-0.5))):
        await setz({**GUT,'energie':0.6}); await stell(raum, (1.8,1.4) if raum=='schlaf' else (0.5,1.2), raum, hund); await js('p=>__spiel.hunde.mach("schlafen",p)', platz)
        ok(await bis('__spiel.hunde.text.startsWith("schläft")',30), f'schläft nicht ein: {platz}'); ok(await js('__spiel.HUND.platz?.art??(__spiel.hunde.text.includes("Teppich")?"teppich":"")')==art, f'liegt falsch: {platz} {await js("__spiel.hunde.text")}'); ok(not await js('__spiel.traum.an'), 'Nickerchen zählt als Tiefschlaf')
        a=(await zust())['energie']; await lauf(60*20); b=(await zust())['energie']; tempo[art]=20/60/(b-a) if b>a else 1e9; await js('()=>__spiel.hunde.mach("umschauen")'); await lauf(60)
    info['Nickerchen: Minuten von leer bis voll']={k:round(v,1) for k,v in tempo.items()}
    for art,soll in (('koerbchen',18),('sofa',27),('bett',27),('teppich',40)): ok(abs(tempo.get(art,0)-soll)<soll*0.08, f'Nickerchen {art}: {tempo.get(art,0):.1f} Minuten statt {soll}')
    # wer müde ist, schläft länger; danach steht er wieder auf
    await setz({**GUT,'energie':0.2}); await stell('wohnen', (0.5,1.2), 'wohnen', (-0.5,-0.5)); await js('()=>__spiel.hunde.mach("schlafen","teppich")'); await bis('__spiel.hunde.text.startsWith("schläft")',30); await lauf(60*75); ok(await js('__spiel.hunde.text.startsWith("schläft")'), 'müde schläft er nur kurz'); ok(await bis('__spiel.hunde.name!=="schlafen"',150), 'Nickerchen hört nicht auf'); b=(await zust())['energie']; ok(0.23<b<0.32, f'müdes Nickerchen auf dem Teppich: 0.20 -> {b:.3f}')
    # Körbchen antippen: nur wenn er müde ist, schläft er richtig
    for e,soll in ((0.7,'schlafen'),(0.3,'tief')):
        await setz({**GUT,'energie':e}); await stell('wohnen', (-1.7,0.4), 'wohnen', (1.6,-1.5), sicht={'w':0.8,'h':0.9,'d':6.5}); await tipp(-3.62,0.15,-0.36); await lauf(30); ok(await js('__spiel.hunde.name')==soll, f'Körbchen antippen bei Energie {e}: {await js("__spiel.hunde.name")}')
    ok(await bis('__spiel.traum.an',30), 'schläft im Körbchen nicht ein'); d=await js('(__spiel.stand.hund.schlaf.bis-__spiel.stand.hund.schlaf.seit)/60000'); ok(11<d<12.5, f'müde schläft er {d:.1f} Minuten'); await js('()=>{__spiel.stand.hund.schlaf.bis=0}')

    # erschöpft: aus jedem Zimmer ins nächste Hundebett, auch wenn sie Spielzeug in der Hand hat
    for r in ZI:
        await setz({**GUT,'energie':0.04}); await js('()=>{__spiel.stand.hund.schlaf={seit:0,bis:0,von:0,wach:0}}'); await stell(r, (0.3,0.6), r, (0.9,-0.4), 'umschauen'); await js('()=>__spiel.spielzeug.nimm(__spiel.spielzeug.D.ball)'); ok(await bis('__spiel.traum.an',75), f'erschöpft, geht aber nicht schlafen in {r}: {await js("__spiel.hunde.name")}'); w=await js('[__spiel.HUND.platz?.art,(__spiel.stand.hund.schlaf.bis-__spiel.stand.hund.schlaf.seit)/60000]'); ok(w[0]=='koerbchen' and 14<w[1]<=15.01, f'schläft falsch: {w}'); await js('()=>__spiel.spielzeug.leg()'); await lauf(30)
    # beim Schlafen: kein Rufen, Streicheln, Werfen, Füttern, Leckerli; Antippen zeigt nur Wecken und Ansehen
    h=await js('__spiel.HUND.ort'); await js('h=>{const s=__spiel; s.betrete(h); const v=s.HUND.platz.vor, p=s.zimmerAlle[h].punkt(v.x+1.6,v.z+0.4,3); s.ich.x=p.x; s.ich.z=p.z; s.ziel.set(p.x,0.8,p.z); Object.assign(s.sicht,{w:Math.atan2(p.x-s.HUND.x,p.z-s.HUND.z),h:0.75,d:4.5})}', h); await lauf(30)
    for t in ('s.hunde.mach("folgen")','s.hunde.druck("rufen")','s.hunde.mach("streicheln",s.streichel)','s.leckerli()','s.hunde.napfVoll("fressen")','s.spielzeug.nimm(s.spielzeug.D.ball); s.spielzeug.beimWurf(s.spielzeug.wurf())'): await js('()=>{const s=__spiel; '+t+'}'); await lauf(20); ok(await js('__spiel.traum.an&&__spiel.hunde.name==="tief"'), 'wacht auf bei '+t)
    await js('()=>document.getElementById("pfotenknopf").click()'); await pg.wait_for_timeout(450); ok('Schläft' in await pg.inner_text('#zustaende') and 'Magen' in await pg.inner_text('#zustaende'), 'Pfoten-Menü zeigt Schlaf oder Magen nicht'); await pg.tap('#rufen'); await lauf(5); ok('schläft' in await text() and await js('__spiel.traum.an'), 'Rufen weckt ihn')
    ok('noch 15 Min' in await js('__spiel.hunde.text'), 'Restzeit fehlt: '+await js('__spiel.hunde.text')); await uhr(5); await lauf(20); e=(await zust())['energie']; ok(0.33<e<0.40, f'Energie nach 5 von 15 Minuten: {e:.2f}'); ok(await js('()=>{let n=0; __spiel.szene.traverse(o=>{ if(o.isSprite&&o.visible&&o.parent===__spiel.szene) n++; }); return n}')==3, 'keine Zzz')
    await hundTipp(); ok(await js('[...document.querySelectorAll("#hundmenu button")].filter(b=>!b.hidden).map(b=>b.dataset.tun).join()')=='wecken,ansehen' and await pg.is_visible('#hundmenu'), 'falsche Knöpfe beim Schlafen')
    # wecken: Energie nur anteilig, Laune sinkt, danach bleibt er ein paar Minuten auf und legt sich dann wieder hin
    v=await zust(); await pg.wait_for_timeout(420); await pg.tap('#hundmenu [data-tun=wecken]'); ok(await bis('!__spiel.traum.an',12), 'lässt sich nicht wecken'); z=await zust(); ok(abs(z['energie']-e)<0.02 and 0.10<v['laune']-z['laune']<0.18, f'Wecken falsch: {v} {z}'); await lauf(60*9); ok(await js('!__spiel.HUND.platz&&!__spiel.traum.an'), 'steht nach dem Wecken nicht auf')
    await setz({'energie':0.05}); await lauf(60*25); ok(not await js('__spiel.traum.an'), 'legt sich sofort wieder hin'); await uhr(5); await js('()=>{ const s=__spiel; if(s.hunde.name==="schlafen") s.hunde.mach("umschauen"); s.stand.hund.zustand.energie=0.05; }'); ok(await bis('__spiel.traum.an',130), 'legt sich später nicht wieder hin')      # erst macht er fertig, was er gerade tut. Ein Nickerchen dauert bis zu 160 s und macht ihn etwas wacher, das darf er, hier stört es
    # ausschlafen: von selbst wach und fit
    v=await zust(); await uhr(16); await lauf(10); ok(await bis('!__spiel.traum.an',3) and (await zust())['energie']>0.99, f'nicht ausgeschlafen: {await zust()}'); await lauf(60*12); z=await zust(); ok(await js('!__spiel.HUND.platz||__spiel.hunde.name!=="tief"') and z['energie']>0.95 and z['laune']>=v['laune'], 'steht nicht auf')
    # App zu: der Schlaf läuft weiter. Mittendrin wieder auf: er liegt sofort da. Danach auf: er ist wach und fit
    for weg,wach in ((6,False),(40,True)):
        await setz({**GUT,'energie':0.03}); await js('()=>{__spiel.stand.hund.schlaf={seit:0,bis:0,von:0,wach:0}}'); await stell('wohnen', (0.5,1.2), 'wohnen', (-1.5,0.2), 'umschauen'); ok(await bis('__spiel.traum.an',60), 'schläft vor dem Neustart nicht'); await lauf(120)
        await js('m=>{const s=__spiel; s.merke(); const p=__plus+m*60000, h=JSON.parse(localStorage.pawvale_haushalt), d=JSON.parse(localStorage.pawvale_hunde), S=d.liste[0].schlaf; h.stand-=p; S.seit-=p; S.bis-=p; localStorage.pawvale_haushalt=JSON.stringify(h); localStorage.pawvale_hunde=JSON.stringify(d); s.stand.speichere=()=>true}', weg)
        await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await js('()=>{window.__plus=0}'); await frisch(); await lauf(3); z=await js('()=>({an:__spiel.traum.an, n:__spiel.hunde.name, y:__spiel.HUND.y, p:__spiel.HUND.platz?.art, e:__spiel.stand.hund.zustand.energie})')
        ok((not z['an'] and z['e']>0.99) if wach else (z['an'] and z['n']=='tief' and z['p']=='koerbchen' and z['y']>0.08 and 0.38<z['e']<0.48), f'nach {weg} Minuten App zu: {z}')
    # großer Hunger weckt ihn auch aus dem Tiefschlaf
    await setz({**GUT,'energie':0.04}); await stell('wohnen', (0.5,1.2), 'wohnen', (-1.5,0.2), 'umschauen'); await js('()=>{__spiel.stand.haus.napf.menge=1; __spiel.stand.hund.schlaf.wach=0}'); await bis('__spiel.traum.an',60); await uhr(3); await lauf(20); await setz({'hunger':0.93}); ok(await bis('__spiel.hunde.name==="fressen"',20), 'verschläft den Notfall'); ok(await bis('__spiel.stand.hund.zustand.hunger<0.1',50), 'frisst nach dem Aufwachen nicht')
    # kein Hundebett mehr da: Sofa oder Bett; Möbel wegräumen, während er schläft; Uhr zurückgestellt
    await js('()=>{const s=__spiel,m=s.moebel; s.stand.hund.schlaf.bis=0; for(const id of ["koerbchen","hundebett"]){ m.alle[id].lage={lager:true}; m.setze(m.alle[id]); } for(const n in s.zimmerAlle) m.ordne(s.zimmerAlle[n])}'); await setz({**GUT,'energie':0.04}); await stell('wohnen', (0.5,1.2), 'wohnen', (-0.5,0.2), 'umschauen'); ok(await bis('__spiel.traum.an',60) and await js('__spiel.HUND.platz?.id')=='sofa', 'ohne Hundebett schläft er nicht auf dem Sofa')
    await js('()=>{const s=__spiel; s.hunde.pause(); s.moebel.alle.sofa.lage={lager:true}; s.moebel.setze(s.moebel.alle.sofa); s.moebel.ordne(s.zimmerAlle.wohnen)}'); ok(await bis('__spiel.HUND.platz?.id==="bett"&&__spiel.hunde.text.startsWith("schläft tief")',60) and await js('__spiel.traum.an'), f'schläft nach dem Umstellen nicht weiter: {await js("[__spiel.hunde.name,__spiel.HUND.platz?.id]")}')
    await uhr(-600); await lauf(10); r=await js('__spiel.traum.rest'); ok(1<=r<=15 and await js('__spiel.traum.an'), f'Uhr zurückgestellt: noch {r} Minuten'); await uhr(600)
    await js('()=>{const s=__spiel,m=s.moebel; for(const id of ["koerbchen","hundebett","sofa"]){ m.alle[id].lage={...m.alle[id].d.start}; m.setze(m.alle[id]); } for(const n in s.zimmerAlle) m.ordne(s.zimmerAlle[n]); s.stand.hund.schlaf={seit:0,bis:0,von:0,wach:0}}')
    # alte oder kaputte Stände
    r=await js('async()=>{const m=await import("./stand.js"), s=__spiel.stand, h=JSON.parse(JSON.stringify(s.haus)), d=JSON.parse(JSON.stringify(s.hunde)), lies=()=>{ const o=m.pruefe(JSON.stringify({spiel:"PawVale",v:1,haushalt:h,hunde:d})); return [o.haushalt.fleck,o.hunde.liste[0].schlaf.bis]; }; delete h.fleck; delete d.liste[0].schlaf; const a=lies(); h.fleck={ort:"mond",x:1,z:1}; d.liste[0].schlaf={seit:5,bis:9e15,von:0,wach:0}; return [...a,...lies()]}'); ok(r==[None,0,None,0], f'alter Stand: {r}')
    await js('a=>{const s=__spiel,[i,z]=JSON.parse(a); s.stand.haus.inventar=i; s.stand.haus.tasche={}; Object.assign(s.stand.hund.zustand,z); s.stand.hund.heute.tag=""; s.betrete("wohnen"); s.ich.x=0.2; s.ich.z=0.5; Object.assign(s.HUND,{ort:"wohnen",x:1,z:-1,platz:null,y:0.022}); s.hunde.mach("umschauen"); if(window.__uhrAlt){ Date.now=__uhrAlt; delete window.__uhrAlt; } s.merke()}', alt); await lauf(20)
    return info, fehler

# wischt wie ein Mensch: dorthin, wo noch etwas fehlt und was man auch sieht. Gibt die Sekunden zurück
WISCHER = """([sek,dt,tempo])=>{ const s=__spiel,F=s.fell,b=s.buerste.an?s.buerste:s.bade,T=__THREE,V=new T.Vector3(),K=__kam,W=innerWidth,H=innerHeight,c=s.rd.domElement; c.setPointerCapture=()=>{}; const pe=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true})); window.__ohneBild=1; let t=0,unten=false,x=W/2,y=H/2,n=0; const zug=b.zug, w0=b.w;
  const ziel=()=>{ let best=null,bw=1e9; for(const [i] of b.zaehlt()){ const a=i*3,v=b===s.buerste?F.glatt[i]/0.6:b.zug==='schwamm'?F.schaum[i]/0.55:F.rein[i]/0.85; if(v>0.8) continue; V.set(F.p[a],F.p[a+1],F.p[a+2]); const d=(K.position.x-V.x)*F.n[a]+(K.position.y-V.y)*F.n[a+1]+(K.position.z-V.z)*F.n[a+2]; if(d<0.2) continue; V.project(K); const X=(V.x+1)/2*W,Y=(1-V.y)/2*H; if(X<8||X>W-8||Y<8||Y>H-8) continue; const h=b.treff(X,Y); if(h<0||Math.hypot(F.p[h*3]-F.p[a],F.p[h*3+1]-F.p[a+1],F.p[h*3+2]-F.p[a+2])>0.05) continue; const e=Math.hypot(X-x,Y-y)+Math.random()*60; if(e<bw){ bw=e; best=[X,Y]; } } return best; };
  while(t<sek&&b.phase==='da'&&b.zug===zug&&b.w===w0&&++n<400){ const z=ziel()??[W/2+(Math.random()-0.5)*180,H*0.48+(Math.random()-0.5)*200]; if(!unten||Math.hypot(z[0]-x,z[1]-y)>140){ if(unten) pe('pointerup',0,0); [x,y]=z; pe('pointerdown',x,y); unten=true; }
    for(let k=0;k<3&&b.phase==='da';k++){ const u=(k%2?1:-1)*34, a=Math.random()*3, X=z[0]+Math.cos(a)*u, Y=z[1]+Math.sin(a)*u, m=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/tempo/dt)); for(let i=1;i<=m;i++){ pe('pointermove',x+(X-x)*i/m,y+(Y-y)*i/m); s.bildschritt(dt); t+=dt; } x=X; y=Y; } }
  if(unten) pe('pointerup',0,0); return t; }"""
BADRECHNUNG = """async()=>{const m=await import('./stand.js'), aus={}, neu=(o={})=>{ const h=JSON.parse(JSON.stringify(__spiel.stand.hund)); h.schlaf.bis=0; Object.assign(h.zustand,{fell:0,hunger:0,durst:0,energie:0.9,laune:0.7,magen:0},o); return h; }, wort=z=>z.fell<m.FELL.sauber?'Sauber':z.fell<m.FELL.schmutzig?'Normal':z.fell<m.FELL.juckt?'Schmutzig':'Sehr schmutzig', f=h=>(l,w,b)=>{ h.zustand.laune=m.klemm(h.zustand.laune+l*m.zaeh(h.zustand)); m.binde(h,w,b); };
 const bis=wann=>{ const h=neu(); let t=0; while(h.zustand.fell<m.FELL.schmutzig&&t<9999){ m.zehrt(h,60,wann); t++; } return +(t/60).toFixed(1); }; aus['zu Hause schmutzig nach Stunden']={'App offen':bis('spiel'), 'App zu':bis('weg')};
 { const h=neu(); let bad=0; for(let t=0;t<60;t++) for(let i=0;i<2;i++){ m.vergeht(h,11.5*3600); m.zehrt(h,1800); if(h.zustand.fell>=m.FELL.schmutzig){ bad++; m.gebadet(h,1,true,f(h)); } } aus['nur zu Hause, zweimal am Tag eine halbe Stunde: baden alle … Tage']=+(60/bad).toFixed(1); }
 const raus=(pf,vorher=0)=>{ const h=neu({fell:vorher}), l0=h.zustand.laune; m.schmutzig(h,'spaziergang'); m.schmutzig(h,'pfuetze',pf); const w=wort(h.zustand); m.vergeht(h,1800); const l1=h.zustand.laune, nein=m.keineLust(h); for(let i=0;i<20;i++) f(h)(0.15); const trotz=m.keineLust(h); m.gebadet(h,1,true,f(h)); return {'Fell danach':w, 'Laune vorher':l0, 'nach der halben Stunde Pause':+l1.toFixed(2), 'geht wieder raus':nein||'ja', 'nach viel Streicheln':trotz||'ja', 'Laune nach dem Baden':+h.zustand.laune.toFixed(2), 'gebadet geht er':m.keineLust(h)||'ja'}; };
 aus['Spaziergang']=raus(0); aus['mit zwei Pfützen']=raus(2); { const h=neu(); m.schmutzig(h,'spaziergang'); m.gebadet(h,1,true,f(h)); m.vergeht(h,1800); aus['gleich danach gebadet: geht nach der Pause wieder raus']=m.keineLust(h)||'ja'; }
 const h=neu(); m.vergeht(h,86400*365); aus['ein Jahr nur zu Hause']=+h.zustand.fell.toFixed(2); return aus}"""
async def baden(pg):      # Fell und Baden mit echten Fingern
    fehler=[]; info={}; js=pg.evaluate; ZI=['wohnen','kueche','schlaf','bad']
    async def lauf(n): await js('n=>{window.__ohneBild=1; const s=__spiel,H=s.HUND; for(let i=0;i<n;i++){ s.bildschritt(1/60); const z=s.stand.hund.zustand; if(!isFinite(H.x+H.y+H.z+H.w+z.fell+z.laune+s.stand.haus.wanne.wasser+s.welpe.fell.uDreck.value+s.welpe.fell.uNass.value+s.sicht.w)) throw Error("NaN beim Baden: "+s.hunde.text); }}', n)
    def ok(b, t):
        if not b: fehler.append('Baden: '+t)
    async def bis(f, sek):
        for i in range(int(sek*6)):
            if await js(f): return True
            await lauf(10)
        return await js(f)
    async def wanneTipp():
        q=await js('()=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); for(const p of [[0.35,0.5,0.42],[-0.4,0.5,0.42],[0.1,0.6,0],[0.6,0.3,0.4],[-0.7,0.6,0.1]]){ const v=s.moebel.alle.badewanne.g.localToWorld(new __THREE.Vector3(...p)).project(__kam), X=(v.x+1)/2*innerWidth, Y=(1-v.y)/2*innerHeight; if(X>5&&X<385&&Y>5&&Y<775&&s.treffer(X,Y)?.art==="wanne") return [X,Y]; } return null}'); ok(q, 'Wanne nicht zu sehen'); await pg.wait_for_timeout(380)
        if q: await pg.touchscreen.tap(*q)
        await lauf(2)
    zust=lambda: js('({...__spiel.stand.hund.zustand})'); setz=lambda d: js('d=>Object.assign(__spiel.stand.hund.zustand,d)', d); text=lambda: pg.inner_text('#meldung'); W=lambda: js('({...__spiel.stand.haus.wanne})'); GUT={'hunger':0.1,'durst':0.1,'energie':0.9,'laune':0.5,'magen':0,'fell':0.6,'bindung':0.3}
    LEER='()=>{const s=__spiel; s.nahAn(false); s.bade.weg(); Object.assign(s.stand.haus.wanne,{wasser:0,schaum:0,laeuft:0,benutzt:0}); s.stand.hund.heute.tag=""; s.stand.hund.schlaf.bis=0; s.stand.haus.fleck=null}'
    async def stell(hort='bad', hund=(0.7,0.9), ich=(-0.8,0.8), sicht={'w':0.3,'h':0.6,'d':5}, ort='bad'): await js(LEER); await js('([o,i,h,p,v])=>{const s=__spiel,H=s.HUND; s.betrete(o); const a=s.zimmerAlle[o].punkt(...i,3), b=s.zimmerAlle[h].punkt(...p,3); s.ich.x=a.x; s.ich.z=a.z; s.ziel.set(a.x,0.8,a.z); Object.assign(s.sicht,v); Object.assign(H,{ort:h,x:b.x,z:b.z,y:0.022,platz:null}); s.hunde.mach("sitzen")}', [ort,ich,hort,hund,sicht]); await lauf(20)
    async def waschen(sek=90):      # einseifen und abspülen, bis er hinausspringt
        t={'schwamm':0,'brause':0}
        for i in range(24):
            z=await js('[__spiel.bade.phase,__spiel.bade.zug]')
            if z[0]!='da' or sum(t.values())>sek: break
            if z[1] in t: t[z[1]]+=await js(WISCHER, [30,1/30,420])
            await lauf(45)
        return t
    await js(ZIMMER); alt=await js('JSON.stringify([__spiel.stand.hund.zustand,__spiel.stand.haus.wanne])')

    # Rechnung: wie oft muss er in die Wanne?
    r=info['Rechnung']=await js(BADRECHNUNG); t=r['zu Hause schmutzig nach Stunden']; ok(3<=t['App offen']<=8 and 18<=t['App zu']<=36 and 0.5<=r['nur zu Hause, zweimal am Tag eine halbe Stunde: baden alle … Tage']<=2, f'zu Hause wird er zu schnell oder zu langsam schmutzig: {r}'); ok(r['ein Jahr nur zu Hause']==0.6, 'zu Hause wird er von allein sehr schmutzig')
    # nach jedem Spaziergang schmutzig, davon schlechte Laune, damit geht er nicht wieder raus. Streicheln hilft nicht, nur Baden
    for k,wort in (('Spaziergang','Schmutzig'),('mit zwei Pfützen','Sehr schmutzig')): q=r[k]; ok(q['Fell danach']==wort and q['nach der halben Stunde Pause']<0.4 and 'schmutzig' in q['geht wieder raus'] and 'schmutzig' in q['nach viel Streicheln'] and q['gebadet geht er']=='ja' and 0.4<q['Laune nach dem Baden']<0.7, f'{k}: {q}')
    ok(r['gleich danach gebadet: geht nach der Pause wieder raus']=='ja', 'geht auch gebadet nicht raus')
    r=await js('async()=>{const m=await import("./stand.js"), h=JSON.parse(JSON.stringify(__spiel.stand.hund)), z=h.zustand, l=[]; h.schlaf.bis=0; Object.assign(z,{hunger:0.1,durst:0.1,energie:0.9,magen:0,laune:0.6,fell:0}); const g=o=>{ const w={...z}; Object.assign(z,o); const r=m.keineLust(h); Object.assign(z,w); return r; }; l.push(g({})==="", /Hunger/.test(g({hunger:0.9})), /Durst/.test(g({durst:0.9})), /müde/.test(g({energie:0.1})), /schlecht/.test(g({magen:1})), g({laune:0.3})==="hat gerade keine Lust"); for(const k in m.SCHMUTZ){ z.fell=0; m.schmutzig(h,k); l.push(z.fell>0.1); } for(let i=0;i<50;i++) m.schmutzig(h,"pfuetze"); l.push(z.fell===1); m.schmutzig(h,"gibtsnicht"); m.vergeht(h,86400); l.push(z.fell===1, z.laune<0.3); return l}'); ok(all(r) and len(r)==14, f'draußen schmutzig werden oder keine Lust stimmt nicht: {r}')
    # im Spiel selbst: schmutzig sinkt die Laune in ein paar Minuten, sauber nicht
    for v,runter in ((0.65,True),(0.3,False)): await stell(); await setz({**GUT,'fell':v,'laune':0.7}); await lauf(60*60*6); z=await zust(); ok((z['laune']<0.55)==runter, f'Laune nach sechs Minuten mit Fell {v}: {z["laune"]:.2f}')
    # im Pfoten-Menü steht der Zustand, am Hund sieht man ihn
    await stell(); woerter=[]
    for v in (0.1,0.4,0.6,0.9):
        await setz({**GUT,'fell':v}); await lauf(150); await js('()=>document.getElementById("pfotenknopf").click()'); woerter.append(await js('()=>{const d=[...document.querySelectorAll("#zustaende dt")].find(d=>d.textContent==="Fell"); return d?.nextSibling.querySelector("span").textContent}')); await js('()=>document.querySelector("#pfoten [data-zu]").click()'); ok(abs(await js('__spiel.welpe.fell.uDreck.value')-v)<0.03, f'Fell am Hund passt nicht zum Zustand {v}')
    ok(woerter==['Sauber','Normal','Schmutzig','Sehr schmutzig'], f'Fell im Menü falsch: {woerter}')

    # leere Wanne antippen: sie geht hin, Wasser läuft ein, er kommt aus jedem Zimmer, wartet, bis es voll ist, und springt hinein
    for r in ZI:
        await stell(r, (0.5,0.6)); await setz({**GUT,'fell':0.9}); await wanneTipp(); ok((await W())['laeuft']==0, 'Wasser läuft, bevor sie da ist'); ok(await bis('__spiel.stand.haus.wanne.laeuft===1&&__spiel.bade.phase==="ein"',12), f'{r}: Wasser läuft nicht ein'); await lauf(6); ok(not await js('__spiel.nah') and await js('__spiel.figur.objekt.visible'), 'Kamera ist zu früh nah oder das Mädchen fehlt')
        ok(await bis('__spiel.HUND.y>0.15',60), f'{r}: springt nicht in die Wanne ({await js("__spiel.hunde.text")})'); ok(await js('__spiel.wanne().voll'), f'{r}: springt in die leere Wanne'); ok(await bis('__spiel.bade.phase==="da"',4), f'{r}: kommt nicht in der Wanne an'); await lauf(90)
        s=await js('()=>{const s=__spiel; return {nah:s.nah,figur:s.figur.objekt.visible,y:s.HUND.y,w:s.stand.haus.wanne,d:Math.hypot(s.HUND.x-0.07,s.HUND.z+1.72)}}'); ok(s['nah'] and not s['figur'] and 0.25<s['y']<0.30 and s['w']['benutzt']==1 and s['d']<0.05, f'{r}: Ego-Ansicht in der Wanne stimmt nicht: {s}'); ok(await pg.is_visible('#bad') and await pg.is_visible('#hundknopf') and not await pg.is_visible('#pfotenknopf'), 'Knöpfe beim Baden falsch')
        if r!='bad': await js('()=>document.getElementById("hundknopf").click()'); ok(await bis('__spiel.bade.phase===""&&__spiel.HUND.y<0.03',10), f'{r}: kommt nach „Zurück“ nicht aus der Wanne'); ok(await js('__spiel.figur.objekt.visible||true') and not await js('__spiel.nah') and (await zust())['laune']<0.52, '„Zurück“ gibt trotzdem Belohnung'); ok((await zust())['fell']>0.8 and (await W())['wasser']>0.5, f'„Zurück“ macht ihn sauber oder lässt das Wasser weg: {await zust()}')
    # Schaum entsteht nur da, wo sie schrubbt, nie im Gesicht und nie unter Wasser
    PE='([t,x,y])=>{const c=__spiel.rd.domElement; c.setPointerCapture=()=>{}; c.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true}))}'
    wo=await js('()=>{const s=__spiel,F=s.fell,V=new __THREE.Vector3(); for(const [i] of s.bade.zaehlt()){ if(F.punkte[i].zone!=="hind") continue; V.set(F.p[i*3],F.p[i*3+1],F.p[i*3+2]).project(__kam); const X=(V.x+1)/2*innerWidth,Y=(1-V.y)/2*innerHeight; if(s.bade.treff(X,Y)===i&&X>30&&X<360) return [X,Y,i]; } return null}'); ok(wo, 'keine Stelle am Po zu sehen')
    if wo:
        await js(PE,['pointerdown',wo[0],wo[1]])
        for i in range(24): await js(PE,['pointermove',wo[0]+(18 if i%2 else -18),wo[1]]); await lauf(3)
        await js(PE,['pointerup',wo[0],wo[1]]); r=await js('i=>{const F=__spiel.fell,o={nah:0,weit:0,gesicht:0,wasser:0}; for(let k=0;k<F.N;k++){ const d=Math.hypot(F.p[k*3]-F.p[i*3],F.p[k*3+1]-F.p[i*3+1],F.p[k*3+2]-F.p[i*3+2]); if(d<0.05) o.nah=Math.max(o.nah,F.schaum[k]); if(d>0.24) o.weit=Math.max(o.weit,F.schaum[k]); if(F.gesicht(k)) o.gesicht=Math.max(o.gesicht,F.schaum[k]); if(F.p[k*3+1]<__spiel.bade.wasser) o.wasser=Math.max(o.wasser,F.schaum[k]); } return o}', wo[2]); ok(r['nah']>0.6 and r['weit']==0 and r['gesicht']==0 and r['wasser']==0, f'Schaum an der falschen Stelle: {r}'); ok(await js('__spiel.fell.blasen.some(m=>m.visible)'), 'keine Schaumblasen'); ok(await js('__spiel.bade.zug')=='schwamm', 'Brause kommt zu früh')
    # daneben wischen dreht nur
    a=await js('[__spiel.sicht.w,__spiel.bade.fort]'); await js(PE,['pointerdown',20,740]); await js(PE,['pointermove',90,740]); await js(PE,['pointerup',90,740]); b=await js('[__spiel.sicht.w,__spiel.bade.fort]'); ok(abs(b[0]-a[0])>0.3 and a[1]==b[1], 'daneben wischen dreht nicht'); await js('w=>{__spiel.sicht.w=w}', a[0])
    # ganz einseifen, dann abspülen, dann springt er hinaus und schüttelt sich
    v=await zust(); t=await waschen(); info['Sekunden mit Schwamm und Brause']=[round(t['schwamm']),round(t['brause'])]; ok(t['schwamm']>6 and t['brause']>5 and sum(t.values())<80, f'Baden dauert zu kurz oder zu lang: {t}'); ok(await js('__spiel.bade.phase')=='raus', f'Baden wird nicht fertig: {await js("[__spiel.bade.zug,__spiel.bade.fort]")}')
    z=await zust(); ok(z['fell']<0.001 and 0.08<z['laune']-v['laune']<=0.201 and 0.004<z['bindung']-v['bindung']<=0.0081, f'Belohnung nach dem Baden falsch: {v} {z}'); ok(await bis('__spiel.hunde.text==="schüttelt sich"&&__spiel.HUND.y<0.03',5), 'schüttelt sich nicht'); ok(await bis('__spiel.bade.phase===""',8), 'Baden hört nicht auf'); ok('sauber' in await text() and not await js('__spiel.nah||__spiel.fell.badet||__spiel.fell.blasen.some(m=>m.visible)'), 'nach dem Baden ist noch etwas offen')
    n=await js('__spiel.welpe.fell.uNass.value'); ok(n>0.7 and await js('__spiel.welpe.fell.uDreck.value')<0.01, 'ist nach dem Baden nicht nass und sauber'); await lauf(60*60); ok(0.2<await js('__spiel.welpe.fell.uNass.value')<n-0.2, 'trocknet nicht langsam'); await lauf(60*140); ok(await js('__spiel.welpe.fell.uNass.value')==0, 'wird nicht trocken')
    # das Wasser bleibt, bis sie es ablässt; vorher kein zweites Bad
    w=await W(); ok(w['wasser']>0.6 and w['schaum']>0.5, f'Wasser ist von allein weg: {w}'); await js('()=>{const s=__spiel; s.nahAn(false); Object.assign(s.sicht,{w:0.3,h:0.6,d:5})}'); await lauf(30); await wanneTipp(); ok(await bis('__spiel.stand.haus.wanne.laeuft<0',12), 'Antippen lässt das Wasser nicht ab'); ok(not await js('__spiel.bade.phase'), 'badet im alten Wasser'); ok(await bis('__spiel.stand.haus.wanne.wasser===0',12) and (await W())['benutzt']==0, 'Wasser läuft nicht ab')
    # gleich noch einmal, er ist noch sauber: geht, bringt aber nichts
    v=await zust(); await stell(); await js('()=>__spiel.baden()'); await bis('__spiel.bade.phase==="da"',40); await lauf(60); await waschen(); await bis('__spiel.bade.phase===""',10); z=await zust(); ok(z['bindung']-v['bindung']<0.0005 and z['laune']<v['laune']+0.07, f'zweites Bad bringt noch einmal etwas: {v} {z}')      # das erste bringt 0.2. Ein bisschen darf es sein, falls er dazwischen seinen Schwanz jagt
    # zehnmal am Tag schmutzig machen und baden: Bindung höchstens bis zur Tagesgrenze, Laune wird immer zäher
    r=await js('async()=>{const m=await import("./stand.js"), h=JSON.parse(JSON.stringify(__spiel.stand.hund)), z=h.zustand; h.heute={tag:"",bindung:{}}; z.bindung=0; z.laune=0.6; const f=(l,w,b)=>{ z.laune=Math.min(1,z.laune+l*Math.min(1,1.3-z.laune)); m.binde(h,w,b); }; for(let i=0;i<10;i++){ z.fell=1; m.gebadet(h,1,true,f); } return [z.bindung,m.BINDUNG.baden,m.BINDUNG.ganz]}'); ok(abs(r[0]-r[1])<1e-6 and r[1]<r[2]/4, f'Bindung vom Baden ohne Grenze: {r}')
    # mittendrin aufhören: nur ein Stück sauberer, keine Belohnung, der Schaum fliegt beim Schütteln weg
    await stell(); await setz({**GUT,'fell':0.9}); await js('()=>__spiel.baden()'); await bis('__spiel.bade.phase==="da"',40); await lauf(60)
    for i in range(8):
        if await js('__spiel.bade.zug')=='schwamm': await js(WISCHER,[30,1/30,420]); await lauf(45)
    await lauf(80); await js(WISCHER,[4,1/30,420]); v=await zust(); await js('()=>document.getElementById("hundknopf").click()'); await bis('__spiel.bade.phase===""',10); z=await zust(); ok(0.1<z['fell']<0.85 and z['laune']<=v['laune']+0.001 and z['bindung']==v['bindung'], f'Aufhören mitten im Spülen: {z}'); ok(await js('__spiel.fell.schaum.every(v=>v===0)&&!__spiel.fell.badet'), 'Schaum bleibt am Hund')
    # weggehen, während das Wasser läuft: es läuft weiter, das Bad fällt aus. Noch einmal antippen: er springt in dieselbe Füllung
    await stell('wohnen',(0,0)); await js('()=>__spiel.baden()'); await bis('__spiel.stand.haus.wanne.laeuft===1',12); await js('()=>{__spiel.joy.x=-0.6; __spiel.joy.y=0.6}'); await lauf(30); await js('()=>{__spiel.joy.x=__spiel.joy.y=0}'); await lauf(60*9); w=await W(); ok(not await js('__spiel.bade.phase||__spiel.nah') and w['wasser']>0.6 and w['benutzt']==0, f'Weggehen beim Einlassen: {w}'); await js('()=>Object.assign(__spiel.sicht,{w:0.3,h:0.6,d:5})'); await lauf(30); await wanneTipp(); ok(await bis('__spiel.bade.phase==="da"',50), 'zweiter Versuch mit vollem Wasser klappt nicht'); await js('()=>__spiel.nahAn(false)'); await bis('__spiel.bade.phase===""',10)
    # er wird umgelenkt (Rufen): dann eben nicht
    await stell('wohnen',(0,0)); await js('()=>__spiel.baden()'); await bis('__spiel.bade.phase==="ein"',12); await js('()=>__spiel.hunde.druck("rufen")'); await lauf(60); ok(not await js('__spiel.bade.phase'), 'Rufen bricht das Bad nicht ab')
    # schläft tief, ihm ist schlecht oder er hat großen Hunger: kein Bad und kein Wasser
    for d,wort in (({'magen':1},'schlecht'),({'hunger':0.95},'Hunger'),({'durst':0.95},'Durst')):
        await stell(); await setz({**GUT,**d}); await js('()=>__spiel.baden()'); ok(wort in await text() and not await js('!!__spiel.gang') and (await W())['wasser']==0, f'badet trotz {d}'); await setz(GUT)
    await stell(); await js('()=>{__spiel.stand.hund.schlaf={seit:Date.now(),bis:Date.now()+6e5,von:0.1,wach:0}; __spiel.baden()}'); ok('schläft' in await text() and not await js('!!__spiel.gang'), 'badet, obwohl er tief schläft')
    # mit Spielzeug in der Hand, und die Wanne darf stehen, wo sie will
    plaetze=0
    for ort,lage in (('bad',None),('bad',{'x':0.5,'z':0.6,'w':0.6}),('bad',{'x':1.2,'z':0.1,'w':-1.5708}),('kueche',{'x':0.2,'z':0.3,'w':2.2}),('wohnen',{'x':0.6,'z':2.4,'w':3.1416}),('schlaf',{'x':0.2,'z':0.6,'w':0.9})):
        await stell(); da=await js('([o,l])=>{const s=__spiel,m=s.moebel,W=m.alle.badewanne; W.lage={...W.d.start}; if(l){ const p=m.naechste(W,{ort:o,...l},2.5); if(!p) return false; W.lage=p; } m.setze(W); for(const n in s.zimmerAlle) m.ordne(s.zimmerAlle[n]); s.betrete(o); const z=s.zimmerAlle[o], q=z.punkt(z.spawn.x,z.spawn.z,3), h=z.punkt(-z.spawn.x*0.4,0.5,4); s.ich.x=q.x; s.ich.z=q.z; Object.assign(s.HUND,{ort:o,x:h.x,z:h.z,y:0.022,platz:null}); s.hunde.mach("sitzen"); return true}', [ort,lage])
        if not da: continue
        await setz({**GUT,'fell':0.7}); await js('()=>{const s=__spiel; s.spielzeug.nimm(s.spielzeug.D.ball); s.baden()}'); d=await bis('__spiel.bade.phase==="da"',45); ok(d, f'Baden klappt nicht mit der Wanne in {ort} {lage}: {await js("[__spiel.hunde.text,__spiel.bade.phase,__spiel.stand.haus.wanne.wasser]")} {await text()}')
        if d: plaetze+=1; await lauf(70); t=await waschen(); ok(await js('__spiel.bade.phase')=='raus', f'wird mit der Wanne in {ort} {lage} nicht fertig'); await bis('__spiel.bade.phase===""',12); ok(await js('()=>{const s=__spiel,H=s.HUND; return H.y<0.03&&!s.zimmerAlle[H.ort].hindernisse.some(h=>s.moebel.abstand(h,H.x,H.z)<0.05)}'), f'steht nach dem Bad in Möbeln ({ort})')
        await js('()=>{const s=__spiel; for(const t of Object.values(s.spielzeug.D)) if(t.wo==="hand") s.spielzeug.leg()}')
    info['Wanne an Plätzen geprüft']=plaetze; ok(plaetze>=4, f'nur {plaetze} Plätze für die Wanne geprüft'); await js('()=>{const s=__spiel,m=s.moebel,W=m.alle.badewanne; W.lage={...W.d.start}; m.setze(W); for(const n in s.zimmerAlle) m.ordne(s.zimmerAlle[n])}')
    # Pinsel mitten beim Hinausspringen; App geht zu, während er in der Wanne steht
    await stell(); await setz({**GUT,'fell':0.7}); await js('()=>__spiel.baden()'); await bis('__spiel.bade.phase==="da"',40); await lauf(60); await js(WISCHER,[3,1/30,420]); await js('()=>__spiel.nahAn(false)'); await lauf(12); await pg.tap('#pinselknopf'); await lauf(10); ok(await js('!__spiel.bade.phase&&!__spiel.fell.blasen.some(m=>m.visible)'), 'Schaum steht im Pinsel-Modus herum'); await pg.tap('#pinselfertig'); await lauf(120)
    await stell(); await setz({**GUT,'fell':0.7}); await js('()=>__spiel.baden()'); await bis('__spiel.bade.phase==="da"',40); await lauf(60); await js('()=>{const s=__spiel; s.merke(); s.stand.speichere=()=>true}'); await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await js(ZIMMER); await lauf(60); w=await W(); ok(w['wasser']>0.6 and w['benutzt']==1 and (await zust())['fell']>0.69 and await js('__spiel.HUND.y<0.03&&__spiel.ort==="bad"'), f'nach dem Neustart: {w} {await zust()}')
    await js('a=>{const s=__spiel,[z,w]=JSON.parse(a); Object.assign(s.stand.hund.zustand,z); Object.assign(s.stand.haus.wanne,w); s.betrete("wohnen"); s.ich.x=0.2; s.ich.z=0.5; s.hunde.mach("umschauen"); s.merke()}', alt); await lauf(120)
    return info, fehler

PFLEGERECHNUNG = """async()=>{const m=await import('./stand.js'), w=await import('./waren.js'), aus={}; const lauf=(gassi,shampoo,buerste,tage=120)=>{ const h=JSON.parse(JSON.stringify(__spiel.stand.hund)), z=h.zustand; h.schlaf.bis=0; h.pflege={staub:1,matt:1}; Object.assign(z,{fell:0,glanz:0,hunger:0,durst:0,energie:0.9,laune:0.6,magen:0,bindung:0.1}); const f=(l,was,b)=>{ z.laune=m.klemm(z.laune+l*m.zaeh(z)); m.binde(h,was,b); }; let bad=0, strich=0, glanz=0, n=0;
   for(let t=0;t<tage*2;t++){ for(let i=0;i<23;i++){ m.vergeht(h,1800); n++; if(m.glaenzt(z)) glanz++; } if(gassi&&t%2) m.schmutzig(h,'spaziergang'); if(z.fell>=m.FELL.schmutzig){ m.gebadet(h,1,true,f,shampoo); bad++; } if(buerste&&(!m.glaenzt(z)||z.glanz<0.6)){ m.gebuerstet(h,1,true,f,buerste); strich++; } m.zehrt(h,1800); }
   const P=w.PFLEGE[shampoo].preis, da=100-(w.PFLEGE[buerste]?.preis||0); return {'Baden am Tag':+(bad/tage).toFixed(1), 'Bürsten am Tag':+(strich/tage).toFixed(1), 'glänzt':Math.round(glanz/n*100)+' %', '100 Münzen reichen Tage':P?Math.floor(Math.floor(da/P)/(bad/tage)):'immer'}; };
 for(const [k,g] of [['nur zu Hause',0],['täglich ein Spaziergang',1]]) aus[k]={'nur baden':lauf(g,'seife',null), 'baden und bürsten':lauf(g,'seife','buerste'), 'Hafershampoo':lauf(g,'hafer',null), 'Glanzshampoo':lauf(g,'glanz',null), 'Profi-Bürste':lauf(g,'seife','profi')};
 return aus}"""
async def buersten(pg):      # Bürsten und das Fach Pflege mit echten Fingern
    fehler=[]; info={}; js=pg.evaluate; ZI=['wohnen','kueche','schlaf','bad']
    async def lauf(n): await js('n=>{window.__ohneBild=1; const s=__spiel,H=s.HUND; for(let i=0;i<n;i++){ s.bildschritt(1/60); const z=s.stand.hund.zustand; if(!isFinite(H.x+H.y+H.z+H.w+z.fell+z.glanz+z.laune+s.welpe.fell.uGlanz.value+s.sicht.w)) throw Error("NaN beim Bürsten: "+s.hunde.text); }}', n)
    def ok(b, t):
        if not b: fehler.append('Bürsten: '+t)
    async def bis(f, sek):
        for i in range(int(sek*6)):
            if await js(f): return True
            await lauf(10)
        return await js(f)
    async def tippAuf(id, art):
        q=await js('([id,art])=>{const s=__spiel; s.szene.updateMatrixWorld(); __kam.updateMatrixWorld(); for(const p of [[0.35,0.75,0.1],[0,0.6,0.2],[-0.3,0.5,0.2],[0.35,0.5,0.42],[0.1,0.6,0]]){ const v=s.moebel.alle[id].g.localToWorld(new __THREE.Vector3(...p)).project(__kam), X=(v.x+1)/2*innerWidth, Y=(1-v.y)/2*innerHeight; if(X>5&&X<385&&Y>5&&Y<775&&s.treffer(X,Y)?.art===art) return [X,Y]; } return null}', [id,art]); ok(q, f'{id} nicht zu sehen'); await pg.wait_for_timeout(380)
        if q: await pg.touchscreen.tap(*q)
        await lauf(2)
    zust=lambda: js('({...__spiel.stand.hund.zustand})'); setz=lambda d: js('d=>Object.assign(__spiel.stand.hund.zustand,d)', d); text=lambda: pg.inner_text('#meldung'); lager=lambda d: js('d=>{__spiel.stand.haus.inventar.pflege=d}', d); da=lambda: js('({...__spiel.stand.haus.inventar.pflege})'); GUT={'hunger':0.1,'durst':0.1,'energie':0.9,'laune':0.5,'magen':0,'fell':0.4,'glanz':0,'bindung':0.3}
    async def stell(hort='bad', hund=(0.7,0.9), ich=(-0.7,0.9), sicht={'w':0.45,'h':0.6,'d':5}): await js('([i,h,p,v])=>{const s=__spiel,H=s.HUND; s.nahAn(false); s.bade.weg(); s.buerste.weg(); s.napfWahl.zu(); Object.assign(s.stand.haus.wanne,{wasser:0,schaum:0,laeuft:0,benutzt:0}); s.stand.hund.heute.tag=""; s.stand.hund.schlaf.bis=0; s.stand.haus.fleck=null; s.betrete("bad"); const a=s.zimmerAlle.bad.punkt(...i,3), b=s.zimmerAlle[h].punkt(...p,3); s.ich.x=a.x; s.ich.z=a.z; s.ziel.set(a.x,0.8,a.z); Object.assign(s.sicht,v); Object.assign(H,{ort:h,x:b.x,z:b.z,y:0.022,platz:null}); s.hunde.mach("sitzen")}', [ich,hort,hund,sicht]); await lauf(20)
    async def wischen(m='buerste'):
        t=0
        for i in range(24):
            if await js(f'__spiel.{m}.phase')!='da' or t>90: break
            t+=await js(WISCHER, [30,1/30,420]); await lauf(45)
        return t
    await js(ZIMMER); alt=await js('JSON.stringify([__spiel.stand.hund.zustand,__spiel.stand.hund.pflege,__spiel.stand.haus.wanne,__spiel.stand.haus.inventar.pflege,__spiel.stand.haus.muenzen])')
    r=info['Rechnung']=await js(PFLEGERECHNUNG); h=r['nur zu Hause']; g=r['täglich ein Spaziergang']; B=lambda k: h[k]['Baden am Tag']; ok(0.7<=B('nur baden')<=1.1 and B('baden und bürsten')<=B('nur baden')*0.7 and B('Hafershampoo')<=B('nur baden')*0.7 and g['Profi-Bürste']['Bürsten am Tag']<=g['baden und bürsten']['Bürsten am Tag']*0.7 and g['nur baden']['Baden am Tag']>=1 and h['Glanzshampoo']['glänzt']!='0 %', f'Pflege lohnt sich nicht oder ist zu oft nötig: {r}'); ok(8<=g['Glanzshampoo']['100 Münzen reichen Tage']<=30, f'Glanzshampoo zu billig oder zu teuer: {g}')

    # Fach Pflege: sechs Teile, zwei davon gratis; Shampoo als Vorrat, Bürsten nur einmal
    await js('()=>{const h=__spiel.stand.haus; h.muenzen=100; h.inventar.pflege={}; __spiel.laden.oeffne("pflege")}'); await pg.wait_for_timeout(400); ok(await js('[...document.querySelectorAll("#laden .liste button")].map(b=>b.dataset.ware+":"+b.querySelector("em").textContent).join()')=='seife:gratis,hafer:5,glanz:8,buerste:gratis,weich:25,profi:60', 'Pflege oder Preise falsch'); ok(await pg.is_disabled('[data-ware=seife]') and await pg.is_disabled('[data-ware=buerste]'), 'Gratis-Sachen lassen sich kaufen')
    await pg.tap('[data-ware=glanz]'); await pg.tap('#kasse [data-mal="1"]'); await pg.tap('#kaufen'); ok(await da()=={'glanz':2} and await js('__spiel.stand.haus.muenzen')==84 and '2 Bäder' in await pg.inner_text('[data-ware=glanz]'), f'Shampoo kaufen: {await da()}'); await pg.wait_for_timeout(1000)
    await pg.locator('[data-ware=weich]').scroll_into_view_if_needed(); await pg.tap('[data-ware=weich]'); ok(await pg.is_disabled('#kasse [data-mal="1"]'), 'zwei gleiche Bürsten'); await pg.tap('#kaufen'); await pg.wait_for_timeout(1000); ok((await da()).get('weich')==1 and await js('__spiel.stand.haus.muenzen')==59 and await pg.is_disabled('#kaufen') and 'Hast du schon' in await pg.inner_text('#kaufen') and 'Gehört dir' in await pg.inner_text('[data-ware=weich]'), f'Bürste kaufen: {await da()}'); await pg.locator('[data-ware=profi]').scroll_into_view_if_needed(); await pg.tap('[data-ware=profi]'); ok('Zu wenig' in await pg.inner_text('#kaufen'), 'Profi-Bürste geht mit 59 Münzen'); await pg.tap('#laden [data-zu]')
    r=await js('async()=>{const w=await import("./waren.js"), m=await import("./stand.js"), h={muenzen:1000,inventar:{futter:{basis:"immer"},leckerli:{},pflege:{}}}; const l=[w.kaufbar(h,"pflege","weich")===1,w.kaufbar(h,"pflege","seife")===0,w.kaufe(h,"pflege","weich"),!w.kaufe(h,"pflege","weich"),w.vorrat(h,"pflege","seife")===Infinity,w.vorrat(h,"futter","basis")===Infinity,!w.auswahl(h,"shampoo"),w.auswahl(h,"buerste")]; const s=m.pruefe(JSON.stringify({spiel:"PawVale",v:1,haushalt:{inventar:{pflege:{weich:7,glanz:-3,hafer:500}}},hunde:{liste:[{id:"hund1"}]}})); l.push(s.haushalt.inventar.pflege.weich===1,s.haushalt.inventar.pflege.glanz===0,s.haushalt.inventar.pflege.hafer===99,s.hunde.liste[0].zustand.glanz===0,s.hunde.liste[0].pflege.staub===1); return l}'); ok(all(r) and len(r)==13, f'Waren und alte Stände: {r}')

    # nur die einfache Bürste: Schrank antippen, sie geht hin, er kommt aus jedem Zimmer, dann die Ego-Ansicht
    await lager({})
    for z in ZI:
        await stell(z,(0.5,0.6)); await setz(GUT); await tippAuf('pflegeschrank','buerste'); ok(not await pg.is_visible('#napfmenu'), 'Auswahl, obwohl es nur eine Bürste gibt'); ok(await bis('__spiel.buerste.phase==="ruf"',12), f'{z}: sie holt die Bürste nicht'); ok(await bis('__spiel.buerste.phase==="da"',45), f'{z}: Bürsten fängt nicht an ({await js("[__spiel.buerste.phase,__spiel.hunde.text]")}) {await text()}'); await lauf(80)
        s=await js('()=>{const s=__spiel; return [s.nah,!s.figur.objekt.visible,s.HUND.y<0.03,s.buerste.id,!s.zimmerAlle.bad.hindernisse.some(h=>s.moebel.abstand(h,s.HUND.x,s.HUND.z)<0.1)]}'); ok(s==[True,True,True,'buerste',True] and await pg.is_visible('#bad'), f'{z}: Ego-Ansicht beim Bürsten stimmt nicht: {s}')
        if z!='bad': v=await zust(); await js('()=>document.getElementById("hundknopf").click()'); ok(await bis('__spiel.buerste.phase===""',8) and not await js('__spiel.nah||__spiel.fell.badet'), f'{z}: „Zurück“ beim Bürsten'); w=await zust(); ok(w['laune']<=v['laune']+0.002 and w['bindung']==v['bindung'] and w['glanz']<0.05, f'„Zurück“ gibt trotzdem Belohnung: {w}')
    # nur wo sie wischt, wird es glatt; ganz gebürstet glänzt er, der Staub ist weniger
    v=await zust(); t=await js(WISCHER,[1.5,1/30,420]); r=await js('()=>{const F=__spiel.fell; let a=0,b=0,g=0; for(let i=0;i<F.N;i++){ if(F.glatt[i]>0.5) a++; if(F.glatt[i]<0.01) b++; if(F.gesicht(i)) g=Math.max(g,F.glatt[i]); } return [a/F.N,b/F.N,g]}'); ok(0.01<r[0]<0.4 and r[1]>0.4 and r[2]==0, f'Bürsten wirkt an der falschen Stelle: {r}')
    t+=await wischen(); info['Sekunden mit der einfachen Bürste']=round(t); ok(8<t<60 and await js('__spiel.buerste.phase')=='fertig', f'Bürsten dauert zu kurz oder zu lang: {t}'); z=await zust(); ok(z['glanz']>0.999 and abs(z['fell']-(v['fell']-0.1))<0.01 and 0.03<z['laune']-v['laune']<=0.081 and 0.002<z['bindung']-v['bindung']<=0.0061, f'Belohnung nach dem Bürsten: {v} {z}')
    ok(await bis('__spiel.buerste.phase===""',8) and 'glänzt' in await text() and not await js('__spiel.nah||__spiel.fell.badet'), 'nach dem Bürsten ist noch etwas offen'); await lauf(150); ok(await js('__spiel.welpe.fell.uGlanz.value')>0.7, 'glänzt nicht'); await js('()=>document.getElementById("pfotenknopf").click()'); ok('Glänzend' in await pg.inner_text('#zustaende'), 'Glänzend steht nicht im Menü'); await js('()=>document.querySelector("#pfoten [data-zu]").click()')
    # gleich noch einmal bringt nichts; am Tag höchstens bis zur Grenze
    v=await zust(); await stell(); await js('()=>__spiel.buersten()'); await bis('__spiel.buerste.phase==="da"',30); await lauf(60); await wischen(); await bis('__spiel.buerste.phase===""',8); z=await zust(); ok(z['bindung']-v['bindung']<0.0003 and z['laune']<v['laune']+0.02, f'zweites Bürsten bringt noch einmal etwas: {v} {z}')
    r=await js('async()=>{const m=await import("./stand.js"), h=JSON.parse(JSON.stringify(__spiel.stand.hund)), z=h.zustand; h.heute={tag:"",bindung:{}}; z.bindung=0; z.laune=0.6; z.fell=0.1; const f=(l,w,b)=>{ z.laune=Math.min(1,z.laune+l*m.zaeh(z)); m.binde(h,w,b); }; for(let i=0;i<20;i++){ z.glanz=0; m.gebuerstet(h,1,true,f,"weich"); } const a=[z.bindung,m.BINDUNG.buersten]; z.glanz=1; h.pflege.matt=1; m.vergeht(h,36000); a.push(z.glanz); z.glanz=1; h.pflege.matt=0.5; m.vergeht(h,36000); a.push(z.glanz); m.schmutzig(h,"spaziergang"); a.push(z.glanz); return a}'); ok(abs(r[0]-r[1])<1e-6 and abs(r[2]-0.6)<0.01 and abs(r[3]-0.8)<0.01 and r[4]==0, f'Grenzen beim Bürsten: {r}')
    # schmutzig: erst baden; krank, müde oder hungrig: jetzt nicht
    for d,wort in (({'fell':0.7},'schmutzig'),({'magen':1},'schlecht'),({'hunger':0.95},'Hunger')): await stell(); await setz({**GUT,**d}); await js('()=>__spiel.buersten()'); ok(wort in await text() and not await js('!!__spiel.gang'), f'bürstet trotz {d}')
    # weggehen und umlenken, bevor es losgeht
    await stell('wohnen',(0,0)); await setz(GUT); await js('()=>__spiel.buersten()'); await bis('__spiel.buerste.phase==="ruf"',12); await js('()=>{__spiel.joy.x=0.6}'); await lauf(30); await js('()=>{__spiel.joy.x=0}'); await lauf(120); ok(not await js('__spiel.buerste.phase||__spiel.nah'), 'Weggehen bricht das Bürsten nicht ab')
    await stell('wohnen',(0,0)); await js('()=>__spiel.buersten()'); await bis('__spiel.buerste.phase==="ruf"',12); await js('()=>__spiel.hunde.druck("rufen")'); await lauf(60); ok(not await js('__spiel.buerste.phase'), 'Rufen bricht das Bürsten nicht ab')
    # mehrere Bürsten: Auswahl überm Schrank, jede wirkt anders
    await lager({'weich':1,'profi':1}); await stell(); await setz(GUT); await tippAuf('pflegeschrank','buerste'); ok(await js('[...document.querySelectorAll("#napfmenu button")].map(b=>b.getAttribute("aria-label")+(b.querySelector("b")?.textContent||"")).join()')=='Einfache Bürste,Weiche Bürste,Profi-Bürste,Nachkaufen' and await pg.is_visible('#napfmenu'), 'falsche Auswahl am Pflegeschrank'); await pg.wait_for_timeout(420); await pg.tap('#napfmenu [data-sorte=weich]'); ok(await bis('__spiel.buerste.phase==="da"',30) and await js('__spiel.buerste.id')=='weich', 'weiche Bürste kommt nicht'); await lauf(60); v=await zust(); await wischen(); z=await zust(); ok(0.06<z['laune']-v['laune']<=0.121, f'weiche Bürste macht nicht mehr Laune: {z["laune"]-v["laune"]:.3f}'); await bis('__spiel.buerste.phase===""',8)
    await stell(); await setz(GUT); await js('()=>__spiel.buersten("profi")'); await bis('__spiel.buerste.phase==="da"',30); await lauf(60); t=await wischen(); info['Sekunden mit der Profi-Bürste']=round(t); ok(await js('__spiel.stand.hund.pflege.matt')==0.5, 'Profi-Bürste glänzt nicht länger'); await bis('__spiel.buerste.phase===""',8)
    await stell(); await tippAuf('pflegeschrank','buerste'); await pg.wait_for_timeout(420); await pg.tap('#napfmenu [data-mehr]'); ok(await js('__spiel.laden.offen&&document.querySelector("#faecher [aria-pressed=true]").dataset.fach==="pflege"'), '„+“ am Pflegeschrank öffnet nicht das Fach Pflege'); await js('()=>__spiel.laden.zu()')
    # gutes Shampoo: Auswahl an der Wanne, ein Stück je Bad; hört sie vor dem Abspülen auf, ist es noch da
    await lager({'hafer':1,'glanz':2}); await stell(); await setz({**GUT,'fell':0.7}); await tippAuf('badewanne','wanne'); ok(await js('[...document.querySelectorAll("#napfmenu button")].map(b=>b.getAttribute("aria-label")+(b.querySelector("b")?.textContent||"")).join()')=='Einfaches Shampoo,Hafershampoo1,Glanzshampoo2,Nachkaufen', 'falsche Auswahl an der Wanne'); await pg.wait_for_timeout(420); await pg.tap('#napfmenu [data-sorte=glanz]'); ok(await bis('__spiel.bade.phase==="da"',45), 'Baden mit Glanzshampoo fängt nicht an'); ok((await da())['glanz']==1, 'Shampoo wird nicht verbraucht'); await lauf(60); await js('()=>__spiel.nahAn(false)'); await bis('__spiel.bade.phase===""',10); ok((await da())['glanz']==2, 'Shampoo weg, obwohl sie gleich aufgehört hat')
    for sorte,glanz,staub in (('glanz',0.9,1),('hafer',0,0.5)):
        await stell(); await setz({**GUT,'fell':0.7}); await js('i=>__spiel.baden(i)',sorte); await bis('__spiel.bade.phase==="da"',45); await lauf(60); await wischen('bade'); await bis('__spiel.bade.phase===""',10); z=await zust(); ok(abs(z['glanz']-glanz)<0.01 and await js('__spiel.stand.hund.pflege.staub')==staub and z['fell']<0.01, f'{sorte} wirkt falsch: {z}')
    ok(await da()=={'hafer':0,'glanz':1}, f'Vorrat nach zwei Bädern: {await da()}')
    await js('a=>{const s=__spiel,[z,p,w,i,m]=JSON.parse(a); Object.assign(s.stand.hund.zustand,z); s.stand.hund.pflege=p; Object.assign(s.stand.haus.wanne,w); s.stand.haus.inventar.pflege=i; s.stand.haus.muenzen=m; s.betrete("wohnen"); s.ich.x=0.2; s.ich.z=0.5; s.hunde.mach("umschauen"); s.merke()}', alt); await lauf(120)
    return info, fehler

TRICKRECHNUNG = '''async()=>{ const T=await import("./tricks.js"), STD=3.6e6, alle=Object.keys(T.TRICKS);
 const lauf=({runden,gibt,sorte,saat,lob=true})=>{ let z=saat*7919+1; const w=()=>(z=z*48271%2147483647)/2147483647, h={werte:{lernfreude:5,gelassenheit:6},zustand:{bindung:0.1,laune:0.7,energie:1},training:{}}, da={}, sitzt={}, perfekt={}; let erste=0;
  for(let d=0;d<60;d++){ h.zustand.bindung=Math.min(1,h.zustand.bindung+0.035*(1-0.6*h.zustand.bindung)); for(const r of runden){ let t=(d*24+r)*STD, gab=0, l; h.zustand.energie=1; const tag=d+(r-runden[0])/24;
   while(h.zustand.energie>0.3&&(l=T.offene(h).filter(q=>T.koennen(h,q)<0.999&&!T.matt(h,q,t))).length){ const oben=Math.max(...l.map(q=>T.TRICKS[q].stufe)), id=l[0], v=T.versuch(h,id,w), u=T.uebt(h,id,v.klappt,t); t+=7000; if(d===0&&r===runden[0]) erste++; if(v.klappt&&lob) T.belohnt(h,id,'lob',0,u.f); if(v.klappt&&gab<gibt&&u.f>0.6&&T.TRICKS[id].stufe===oben){ T.belohnt(h,id,sorte,1,u.f); gab++; } }
   for(const q of T.offene(h)) da[q]??=tag; for(const q of alle){ if(T.koennen(h,q)>=0.9) sitzt[q]??=tag; if(T.koennen(h,q)>=0.995) perfekt[q]??=tag; } } } return {da,sitzt,perfekt,erste}; };
 const mitte=l=>{ l=l.map(x=>x??99).sort((a,b)=>a-b); return Math.round(l[l.length>>1]*10)/10; }, aus={};
 for(const [n,o] of Object.entries({'zweimal am Tag, 4 Kekse':{runden:[8,19],gibt:4,sorte:'keks'},'zweimal am Tag, nur streicheln':{runden:[8,19],gibt:0},'zweimal am Tag, ganz ohne Lob':{runden:[8,19],gibt:0,lob:false},'viermal am Tag, 4 Kekse':{runden:[8,12,16,20],gibt:4,sorte:'keks'},'einmal am Tag, 4 Kekse':{runden:[18],gibt:4,sorte:'keks'}})){ const R=Array.from({length:41},(_,i)=>lauf({...o,saat:i+1})), stufe=k=>alle.filter(q=>T.TRICKS[q].stufe===k), dauer=k=>mitte(R.flatMap(r=>stufe(k).map(q=>r.sitzt[q]-r.da[q])));
  aus[n]={'leichter Trick sitzt nach Tagen':dauer(1),'mittlerer':dauer(2),'schwerer':dauer(3),'Kombo':dauer(4),'alles sitzt an Tag':mitte(R.map(r=>Math.max(...alle.map(q=>r.sitzt[q]??99)))),'alles perfekt an Tag':mitte(R.map(r=>Math.max(...alle.map(q=>r.perfekt[q]??99)))),'Übungen in der ersten Runde':mitte(R.map(r=>r.erste))}; } return aus; }'''
TIEFE = '''()=>{ const s=__spiel, n=s.welpe.netz, p=n.geometry.attributes.position, v=new __THREE.Vector3(); s.welpe.objekt.updateMatrixWorld(true); let m=9; for(let i=0;i<p.count;i+=5){ n.getVertexPosition(i,v); n.localToWorld(v); if(v.y<m) m=v.y; } return m-s.zimmerAlle[s.ort].hoeheBei(s.HUND.x,s.HUND.z); }'''
BLEIB = '()=>{ __spiel.hunde.T.sitz={text:"bleibt, wo er ist", *f(){ while(true) yield; }}; }'      # nur für die Tests: er rührt sich nicht vom Fleck. Nach pg.reload() noch einmal nötig
async def tricks(pg):      # Trainieren mit echten Fingern
    fehler=[]; info={}; js=pg.evaluate; ZI=['wohnen','kueche','schlaf','bad']; ALLE=['sitz','pfote','platz','laut','drehen','verbeugung','tot','maennchen','rolle','finale','tanzen','bitte','schauspieler']
    async def lauf(n): await js('n=>{window.__ohneBild=1; const s=__spiel,H=s.HUND; for(let i=0;i<n;i++){ s.bildschritt(1/60); const z=s.stand.hund.zustand; if(!isFinite(H.x+H.y+H.z+H.w+z.energie+z.laune+z.magen+s.sicht.w)) throw Error("NaN beim Trainieren: "+s.training.zeigt); }}', n)
    def ok(b, t):
        if not b: fehler.append('Tricks: '+t)
    async def bis(f, sek):
        for i in range(int(sek*6)):
            if await js(f): return True
            await lauf(10)
        return await js(f)
    text=lambda: pg.inner_text('#meldung'); setz=lambda d: js('d=>Object.assign(__spiel.stand.hund.zustand,d)', d); GUT={'hunger':0.1,'durst':0.1,'energie':0.95,'laune':0.7,'magen':0,'fell':0.1,'bindung':0.3}
    kann=lambda d: js('d=>{ const t=__spiel.stand.hund.training; for(const k in t) delete t[k]; for(const k in d) t[k]={k:d[k],f:1,am:0,n:5,gut:3}; }', d); k=lambda i: js('i=>__spiel.stand.hund.training[i]?.k||0', i)
    klappt=lambda b: js('b=>{ Math.random_??=Math.random; Math.random=b===null?Math.random_:()=>b?0.001:0.999; }', b)
    async def stell(ort='wohnen', hund=(1.2,0.2), ich=(0.2,1.4)): await js('([o,h,i])=>{const s=__spiel,H=s.HUND; s.nahAn(false); s.bade.weg(); s.buerste.weg(); s.stand.hund.schlaf.bis=0; s.stand.haus.fleck=null; s.betrete(o); const a=s.zimmerAlle[o].punkt(...i,3), b=s.zimmerAlle[o].punkt(...h,3); s.ich.x=a.x; s.ich.z=a.z; s.ziel.set(a.x,0.8,a.z); Object.assign(s.sicht,{w:Math.atan2(a.x-b.x,a.z-b.z)+0.3,h:0.6,d:5}); Object.assign(H,{ort:o,x:b.x,z:b.z,y:0.022,platz:null}); s.hunde.mach("sitz"); for(const t of Object.values(s.spielzeug.D)) if(t.wo==="hand"||t.wo==="raum"&&t.ort===o){ s.spielzeug.nimm(t); s.spielzeug.leg(s.zimmerAlle[o].punkt(-1.5,2.2,4)); }}', [ort,hund,ich]); await setz(GUT); await lauf(10)
    async def los(ort='wohnen'): await stell(ort); await js('()=>__spiel.trainieren()'); da=await bis('__spiel.training.phase==="da"',20); await lauf(70); return da
    tipp=lambda i: pg.tap(f'[data-trick={i}]', force=True); fertig=lambda: bis('!__spiel.training.zeigt&&!__spiel.training.wartet',14)
    alt=await js('JSON.stringify([__spiel.stand.hund.zustand,__spiel.stand.hund.training,__spiel.stand.haus.tasche])'); await js(ZIMMER); await js(BLEIB); await kann({}); await js('()=>{__spiel.stand.haus.tasche={keks:5,lachs:2}}')

    r=info['Rechnung']=await js(TRICKRECHNUNG); n=r['zweimal am Tag, 4 Kekse']; ok(1<=n['leichter Trick sitzt nach Tagen']<=2.2 and 3.5<=n['schwerer']<=6.5 and 10<=n['alles sitzt an Tag']<=15 and r['zweimal am Tag, nur streicheln']['alles sitzt an Tag']>=n['alles sitzt an Tag']+3, f'Lernen zu schnell oder zu langsam: {n}'); ok(r['viermal am Tag, 4 Kekse']['alles sitzt an Tag']>=5 and n['alles sitzt an Tag']+1<=r['zweimal am Tag, nur streicheln']['alles sitzt an Tag']<=r['zweimal am Tag, ganz ohne Lob']['alles sitzt an Tag'], f'Dauerüben zu stark oder ohne Leckerli zu schwer: {r}')

    # über das Hund-Menü mit echten Fingern, in jedem Zimmer
    await stell(); await lauf(60); H=await js('()=>{const s=__spiel,v=new __THREE.Vector3(s.HUND.x,0.3,s.HUND.z); __kam.updateMatrixWorld(); v.project(__kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}'); await pg.touchscreen.tap(*H); await lauf(5); await pg.wait_for_timeout(420); ok(await pg.is_visible('#hundmenu [data-tun=trainieren]') and not await js('document.querySelector("[data-tun=trainieren]").classList.contains("bald")'), 'Trainieren fehlt im Hund-Menü'); await pg.tap('#hundmenu [data-tun=trainieren]'); ok(await bis('__spiel.training.phase==="da"',20), 'Trainieren fängt nicht an: '+await text()); await lauf(80)
    s=await js('()=>{const s=__spiel; return [s.nah,!s.figur.objekt.visible,[...document.querySelectorAll("#trickreihe button")].map(b=>b.dataset.trick).join(),[...document.querySelectorAll("#trickhappen button")].map(b=>b.dataset.happen+b.querySelector("b").textContent).join(),document.getElementById("trickname").textContent]}'); ok(s==[True,True,'sitz,pfote,platz,laut','keks5,lachs2',''], f'Ansicht am Anfang: {s}'); ok(not await pg.is_visible('#muenzen') and await pg.is_visible('#hundknopf'), 'Knöpfe beim Trainieren')
    g=await js('()=>[...document.querySelectorAll("#training button")].map(b=>{const r=b.getBoundingClientRect(); return [r.width,r.height,r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight]})'); ok(all(a>=44 and b>=44 and c for a,b,c in g), f'Knöpfe zu klein oder außerhalb: {g}')
    await js('()=>document.getElementById("hundknopf").click()'); await lauf(80); ok(not await js('__spiel.training.phase||__spiel.nah') and not await pg.is_visible('#training') and await js('__spiel.sicht.d')>=2.6, 'Zurück beendet das Trainieren nicht')
    for z in ZI:
        ok(await los(z), f'{z}: Trainieren fängt nicht an ({await text()})'); q=await js('()=>{const s=__spiel,P=s.training.platz; return [Math.hypot(P.x-s.HUND.x,P.z-s.HUND.z),!s.zimmerAlle[s.ort].hindernisse.some(h=>s.moebel.abstand(h,s.HUND.x,s.HUND.z)<0.1)]}'); ok(q[0]<0.15 and q[1], f'{z}: er steht falsch {q}')

    # blass, solange gerade gar kein Trick geht (Nisi, 30.12.); antippen sagt, warum
    async def blass(z={}):
        await stell(); await lauf(60); await setz(z); P=await js('()=>{const s=__spiel,v=new __THREE.Vector3(s.HUND.x,0.3,s.HUND.z); __kam.updateMatrixWorld(); v.project(__kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}'); await pg.touchscreen.tap(*P); await lauf(5); await pg.wait_for_timeout(420)
        return await js('document.querySelector("#hundmenu [data-tun=trainieren]").classList.contains("bald")')
    await kann({}); await setz(GUT); ok(not await blass(), 'Trainieren ist blass, obwohl es geht')
    ok(await blass({'energie':0.15}), 'zu müde, aber Trainieren nicht blass'); ok(await blass({'laune':0.2}), 'keine Lust, aber Trainieren nicht blass')
    await js('()=>{const t=__spiel.stand.hund.training, j=Date.now(); for(const id of ["sitz","pfote","platz"]) t[id]={k:0.3,f:0,am:j,bis:j+3*36e5,n:7,gut:5}; }'); ok(not await blass(), 'Trainieren blass, obwohl Gib Laut noch geht')
    await js('()=>{const j=Date.now(); __spiel.stand.hund.training.laut={k:0.3,f:0,am:j,bis:j+2*36e5,n:7,gut:5}}'); ok(await blass(), 'alle müssen sacken, aber Trainieren nicht blass')
    await pg.tap('#hundmenu [data-tun=trainieren]'); await lauf(10); ok('sacken lassen, noch 2 Std.' in await text() and not await js('__spiel.training.phase'), f'blass angetippt: {await text()}')
    await js('()=>{__spiel.stand.hund.training.laut.bis=Date.now()-1}'); ok(not await blass(), 'bleibt blass, obwohl ein Trick wieder geht')
    await kann({})
    # alle Tricks: nichts steckt im Boden, er steht danach wieder an seinem Platz und schaut zu dir
    await los(); await kann({i:1 for i in ALLE}); await klappt(True); await js('()=>__spiel.training.male()'); ok(await js('document.querySelectorAll("#trickreihe button").length')==13 and await js('document.getElementById("training").offsetHeight')<200, 'nicht alle Knöpfe da oder zu hoch'); tief={}; dauer={}
    for i in ALLE:
        await setz(GUT); await tipp(i); ok(await bis('__spiel.training.zeigt===%s'%json.dumps(i),3), f'{i} fängt nicht an'); t=0; m=9
        while await js('__spiel.training.zeigt') and t<14: await lauf(4); t+=4/60; m=min(m,await js(TIEFE))
        tief[i]=round(m*100,1); dauer[i]=round(t,1); ok(await js('__spiel.training.letzter?.klappt'), f'{i} klappt nicht'); await lauf(110); q=await js('()=>{const s=__spiel,P=s.training.platz,H=s.HUND; return [Math.hypot(P.x-H.x,P.z-H.z),Math.abs(Math.sin((H.w-P.w)/2)),H.y]}'); ok(q[0]<0.09 and q[1]<0.08 and q[2]==0.022, f'nach {i} steht er falsch: {q}')
    info['tiefster Punkt in cm']=tief; info['Sekunden je Trick']=dauer; ok(min(tief.values())>-4.5, f'steckt im Boden: {tief}'); ok(max(dauer.values())<8, f'dauert zu lange: {dauer}')
    # jeder Fehler in jeder Haltung geht gut aus
    for art in ('ratlos','halb','anders','abgelenkt'):
        for i in ('sitz','rolle','tanzen','drehen'):
            await setz(GUT); await js('([i,art])=>{ const t=__spiel.training, a=t.auftrag; t.sag(i); t.auftrag=()=>{ const v=a(); if(v){ t.auftrag=a; Object.assign(v,{klappt:false,art,statt:i==="sitz"?"tot":"pfote"}); } return v; }; }', [i,art]); await lauf(12); await fertig(); await lauf(120); q=await js('()=>{const s=__spiel,P=s.training.platz,H=s.HUND; return [Math.hypot(P.x-H.x,P.z-H.z),Math.abs(Math.sin((H.w-P.w)/2)),H.y,s.training.letzter?.klappt]}'); ok(q[0]<0.09 and q[1]<0.08 and q[2]==0.022 and q[3] is False, f'nach Fehler {art} bei {i}: {q}')
    await js('()=>__spiel.nahAn(false)')

    # Lernen: anfangs klappt wenig, nach sieben Mal muss es sacken, nach vier Stunden geht es weiter
    r=await js('''async()=>{ const T=await import("./tricks.js"), h={werte:{lernfreude:5,gelassenheit:6},zustand:{bindung:.1,laune:.7,energie:1},training:{}}, a=[T.chance(h,"sitz")], t0=Date.now(); let n=0; for(;!T.matt(h,"sitz",t0)&&n<30;n++) T.uebt(h,"sitz",true,t0); a.push(n,T.koennen(h,"sitz")); const k=T.koennen(h,"sitz"); for(let i=0;i<50;i++) T.uebt(h,"sitz",true,t0); a.push(T.koennen(h,"sitz")-k, T.frisch(h,"sitz",t0+2*3.6e6), T.frisch(h,"sitz",t0+4*3.6e6));
      h.training={sitz:{k:1,f:1,am:0,n:9,gut:9}}; h.zustand.bindung=.7; a.push(T.chance(h,"sitz")); h.training={}; const zu=T.offene(h).join(); h.training={sitz:{k:.6},pfote:{k:.6}}; const mittel=T.offene(h).join(); h.training={drehen:{k:.6},tot:{k:.6}}; const schwer=T.offene(h).join(); h.training={drehen:{k:.95},verbeugung:{k:.89}}; const f1=T.offene(h).includes("finale"); h.training.verbeugung.k=.9; a.push(zu,mittel,schwer,f1,T.offene(h).includes("finale")); return a }'''); ok(0.15<r[0]<0.32 and r[1]==7 and 0.15<r[2]<0.3 and r[3]==0 and 0.3<r[4]<0.8 and r[5]==1 and r[6]>0.95, f'Lernregeln: {r}'); ok(r[7]=='sitz,pfote,platz,laut' and r[8]=='sitz,pfote,platz,laut,drehen,verbeugung,tot' and 'maennchen' in r[9] and 'rolle' in r[9] and r[10] is False and r[11] is True, f'Freischalten: {r[7:]}'); info['klappt anfangs']=f'{round(r[0]*100)} %'
    r=await js('async()=>{const m=await import("./stand.js"), s=m.pruefe(JSON.stringify({spiel:"PawVale",v:1,haushalt:{},hunde:{liste:[{id:"hund1",tricks:[],training:{sitz:{k:7,f:"x",am:9e15,n:-3},quatsch:{k:1},platz:null,rolle:{k:0.4,f:0.5,am:5,n:3,gut:1}}}]}})).hunde.liste[0].training; const alt=m.pruefe(JSON.stringify({spiel:"PawVale",v:1,haushalt:{},hunde:{liste:[{id:"hund1"}]}})).hunde.liste[0].training; return [s.sitz.k,s.sitz.f,s.sitz.am<=Date.now(),s.sitz.n,Object.keys(s).join(),s.rolle.k,Object.keys(alt).length]}'); ok(r==[1,1,True,0,'sitz,rolle',0.4,0], f'alte oder kaputte Stände: {r}')

    # Leckerli: gleich danach hilft es, nach einem Fehler nicht, zu spät nicht, jedes zählt einmal
    async def ueben(gut,warte=0,gib=True):
        await kann({'sitz':0.3}); await setz(GUT); await js('()=>{__spiel.stand.haus.tasche={keks:5}; __spiel.training.male()}'); await klappt(gut); await tipp('sitz'); await lauf(8); await fertig(); a=await k('sitz')
        if warte: await lauf(warte)
        h=await js('__spiel.training.hofft')
        if gib: await pg.tap('[data-happen=keks]', force=True); ok(await bis('!__spiel.training.wurf&&__spiel.stand.hund.zustand.magen>0.05',5), 'er fängt das Leckerli nicht')
        return round(a-0.3,4), round(await k('sitz')-a,4), h
    ok(await los(), 'fängt nicht an'); a=await ueben(True); b=await ueben(False); c=await ueben(True,300); d=await ueben(True,170); ok(a[0]>0.04 and abs(a[1]-a[0]*2.2)<0.002 and a[2], f'Leckerli nach dem Trick: {a}'); ok(0<b[0]<a[0]*0.4 and b[1]==0 and not b[2], f'Leckerli nach einem Fehler: {b}'); ok(c[1]==0 and not c[2], f'Leckerli zu spät: {c}'); ok(0<d[1]<a[1]*0.8, f'langsames Leckerli: {d}'); info['Übung ohne und mit Leckerli']=[a[0],round(a[0]+a[1],3)]
    # Lob mit dem Finger: Streicheln gleich danach hilft auch, aber viel weniger. Wo er es nicht mag, zählt es nicht, und zu spät auch nicht
    async def loben(warte=0, mag=True):
        await kann({'sitz':0.3}); await setz(GUT); await klappt(True); await js('m=>{ const s=__spiel; s.vorher_??=s.stand.hund.petDislikeZones; s.stand.hund.petDislikeZones=m?["tail"]:["head","ears","chin"]; }', mag); await tipp('sitz'); await lauf(8); await fertig(); await lauf(20+warte); a=await k('sitz')
        q=await js('()=>{const s=__spiel; s.welpe.objekt.updateMatrixWorld(true); __kam.updateMatrixWorld(); const v=s.welpe.K.kopf.getWorldPosition(new __THREE.Vector3()); v.y+=0.10; v.project(__kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}'); c=await pg.context.new_cdp_session(pg); P=lambda x: [{'x':q[0]+x,'y':q[1]}]; await js('()=>{window.__summ=[]; navigator.vibrate=m=>{ __summ.push(m); return true; }}')
        await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(0)})
        for i in range(14): await c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P(26*(1 if i%2 else -1))}); await lauf(4)
        ok(await js('__summ.length>2&&__summ.every(m=>m===7)'), f'beim Streicheln im Training vibriert es nicht: {await js("__summ")} mag={mag} warte={warte}'); o=await js('__spiel.training.miene({blick:[0,0]})'); await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await lauf(4); return round(a-0.3,4), round(await k('sitz')-a,4), o.get('anlegen',0)
    a=await loben(); b=await loben(mag=False); c=await loben(300); info['Streicheln als Lob']=a[:2]; ok(abs(a[1]-a[0]*0.25)<0.002 and a[2]==0, f'Streicheln als Lob: {a}'); ok(b[1]==0 and b[2]>0.5, f'Streicheln, wo er es nicht mag: {b}'); ok(c[1]==0, f'Streicheln zu spät: {c}'); w=await js('__spiel.sicht.w'); await js('()=>{__spiel.stand.hund.petDislikeZones=__spiel.vorher_}')
    await ueben(True); v=await k('sitz'); await lauf(120); await pg.tap('[data-happen=keks]', force=True); await lauf(90); ok(await k('sitz')==v and await js('__spiel.stand.haus.tasche.keks')==3, 'zweites Leckerli zählt noch einmal oder kostet nichts')
    await setz({'magen':0.9}); await lauf(150); await pg.tap('[data-happen=keks]', force=True); ok(await bis('!__spiel.training.phase',12) and await bis('!!__spiel.stand.haus.fleck',25), f'zu viele Leckerli: {await js("[__spiel.hunde.name,__spiel.stand.hund.zustand.magen]")}'); await js('()=>{__spiel.stand.haus.fleck=null}')
    # schnell hintereinander tippen: nur das letzte zählt, und nach sieben Mal ist der Knopf blass
    await los(); await kann({'sitz':0.5,'pfote':0.5}); await klappt(True); await tipp('sitz'); await lauf(20); await tipp('platz'); await tipp('pfote'); await fertig(); await lauf(30); await fertig(); t=await js('__spiel.stand.hund.training'); ok(t['sitz']['n']==6 and t['pfote']['n']==6 and 'platz' not in t, f'schnelles Tippen: {t}')
    for i in range(8): await tipp('sitz'); await lauf(8); await fertig()
    s=await js('()=>{const b=document.querySelector("[data-trick=sitz]"); return [b.classList.contains("matt"),document.getElementById("trickname").textContent,b.getAttribute("aria-label")]}'); ok(s[0] and 'muss sacken, noch 3 Std.' in s[1] and 'sacken' in s[2], f'Sacken sieht man nicht: {s}'); n=await js('__spiel.stand.hund.training.sitz.n'); await tipp('sitz'); await lauf(120); q=await js('[__spiel.stand.hund.training.sitz.n,__spiel.training.zeigt,__spiel.training.wartet]'); ok(q==[n,'',''], f'er übt trotz Pause: {n} {q}')
    await kann({'sitz':0.88,'pfote':0.6}); await tipp('sitz'); await lauf(8); await fertig(); ok('Sitz sitzt' in await text() , f'„sitzt“ wird nicht gemeldet: {await text()}'); await kann({'sitz':0.6,'pfote':0.53}); await tipp('pfote'); await lauf(8); await fertig(); ok('Neu zum Üben: Drehen, Verbeugung, Toter Hund' in await text() and await js('document.querySelectorAll("#trickreihe button").length')==7, f'Freischalten wird nicht gemeldet: {await text()}')

    # Notfälle: großer Durst oder Hunger geht immer vor, auch mitten im Sitz, dazu Müdigkeit
    await js('()=>{Object.assign(__spiel.stand.haus.napf,{futter:"basis",menge:1,wasser:1})}')
    for d,name,wort in (({'durst':0.95},'trinken','Durst'),({'hunger':0.95},'fressen','Hunger')):
        for mitten in (True,False):
            await js('()=>{Object.assign(__spiel.stand.haus.napf,{futter:"basis",menge:1,wasser:1})}')
            await los(); await kann({'sitz':1}); await klappt(True)
            if mitten: await tipp('sitz'); await lauf(45); ok(await js('__spiel.training.zeigt')=='sitz', 'sitzt nicht')
            await setz(d); await lauf(12); ok(await js('__spiel.hunde.name')==name and wort in await text() and not await js('__spiel.training.phase||__spiel.nah'), f'{name}: geht {"im Sitz" if mitten else "im Stehen"} nicht zum Napf ({await js("__spiel.hunde.name")})')
        ok(await bis(f'__spiel.stand.hund.zustand.{list(d)[0]}<0.5',45), f'{name}: kommt nicht am Napf an')
    await los(); await kann({'sitz':0.5}); await setz({'energie':0.152}); await tipp('sitz'); await lauf(8); ok(await bis('!__spiel.training.phase',8) and 'müde' in await text(), 'zu müde hört nicht auf'); await stell(); await setz({'energie':0.1}); await js('()=>__spiel.trainieren()'); ok('müde' in await text() and not await js('__spiel.training.phase'), 'zu müde fängt trotzdem an')
    for d,wort in (({'magen':1},'schlecht'),({'hunger':0.95},'Hunger'),({'laune':0.2},'keine Lust')): await stell(); await setz(d); await js('()=>__spiel.trainieren()'); ok(wort in await text() and not await js('__spiel.training.phase||!!__spiel.gang'), f'trainiert trotz {d}')
    # weggehen und Rufen brechen ab, ein fliegendes Leckerli geht nicht verloren, aus dem Sofa heraus geht es auch
    await stell(hund=(-1.5,-1.5),ich=(2.2,1.6)); await js('()=>__spiel.trainieren()'); await lauf(10); await js('()=>{__spiel.joy.x=0.6}'); await lauf(30); await js('()=>{__spiel.joy.x=0}'); await lauf(60); ok(not await js('__spiel.training.phase||__spiel.nah'), 'Weggehen bricht das Trainieren nicht ab')
    await los(); await js('()=>{__spiel.stand.haus.tasche={keks:2}; __spiel.training.male()}'); await pg.tap('[data-happen=keks]', force=True); await lauf(5); await js('()=>__spiel.nahAn(false)'); await lauf(20); ok(await js('__spiel.stand.haus.tasche.keks')==2 and not await js('!!__spiel.training.wurf'), 'fliegendes Leckerli ist weg')
    await stell(); await js('()=>{const s=__spiel; s.setzHin(s.zimmerAlle.wohnen.tipp.find(t=>t.id==="sofa"&&t.pose))}'); await bis('!!__spiel.lage',15); await lauf(60); await js('()=>__spiel.trainieren()'); ok(await bis('__spiel.training.phase==="da"',25), 'vom Sofa aus geht es nicht: '+await text())
    r=await js('''()=>{ const s=__spiel,H=s.HUND,O=Object.keys(s.zimmerAlle),schief=[]; for(let i=0;i<48;i++){ s.nahAn(false); const o=O[i%4], von=O[(i%4+1+(i>>2)%3)%4], z=s.zimmerAlle[o], q=s.zimmerAlle[von], r=(m,k)=>(((i*37+k*53)%100)/50-1)*m, a=z.punkt(r(z.B,1),r(z.T,2),3), b=q.punkt(r(q.B,3),r(q.T,4),3); s.betrete(o); s.ich.x=a.x; s.ich.z=a.z; Object.assign(H,{ort:von,x:b.x,z:b.z,y:0.022,platz:null}); Object.assign(s.stand.hund.zustand,{energie:1,laune:.8,magen:0,hunger:.1,durst:.1}); s.hunde.druck("rufen"); for(let n=0;n<2400&&!(s.hunde.da&&Math.hypot(s.ich.x-H.x,s.ich.z-H.z)<1.6);n++) s.bildschritt(1/60); s.trainieren(); for(let n=0;n<1200&&s.training.phase==="ruf";n++) s.bildschritt(1/60); if(s.training.phase!=="da") schief.push(von+"->"+o+" "+s.hunde.will); } s.nahAn(false); return schief }'''); ok(not r, f'Trainieren gleich nach dem Rufen bricht ab: {r}')
    # im Pfoten-Menü steht, was sitzt, und nach dem Speichern ist alles noch da
    await kann({'sitz':0.95,'platz':0.92,'drehen':0.5}); await js('()=>{__spiel.nahAn(false); document.getElementById("pfotenknopf").click()}'); ok(await pg.inner_text('#kann')=='Das sitzt schon: Sitz, Platz', f'Pfoten-Menü: {await pg.inner_text("#kann")}'); await js('()=>document.querySelector("#pfoten [data-zu]").click()'); await js('()=>__spiel.merke()'); ok(abs(await js('JSON.parse(localStorage.pawvale_hunde).liste[0].training.platz.k')-0.92)<1e-9, 'Tricks werden nicht gespeichert')
    await klappt(None); await js('a=>{const s=__spiel,[z,t,h]=JSON.parse(a); s.nahAn(false); Object.assign(s.stand.hund.zustand,z); const T=s.stand.hund.training; for(const k in T) delete T[k]; Object.assign(T,t); s.stand.haus.tasche=h; s.betrete("wohnen"); s.ich.x=0.2; s.ich.z=0.5; s.hunde.mach("umschauen"); s.merke()}', alt); await lauf(120)
    return info, fehler

# Rechnet Übung und Wettkämpfe über Wochen durch: wann der erste Sieg, der Aufstieg, der Titel kommt und wie viele Münzen es gibt
WETTRECHNUNG = '''async()=>{ const T=await import("./tricks.js"), K=await import("./klassen.js"), STD=3.6e6, D={sitz:3.2,pfote:3.8,platz:3.5,laut:2.7,drehen:2.3,verbeugung:3.3,tot:4.3,maennchen:3.9,rolle:3.4,finale:4.7,tanzen:5.6,bitte:4.4,schauspieler:5};
  function lauf(runden,gibt,saat){ let z=saat*7919+1; const w=()=>(z=z*48271%2147483647)/2147483647, haus={muenzen:0}, h={name:"x",werte:{lernfreude:5,gelassenheit:6},klassen:{},wettkampf:{starts:3,am:0},zustand:{bindung:.1,laune:.7,energie:1,fell:.1,glanz:w()<.5?1:0,hunger:0,durst:0,magen:0},schlaf:{bis:0},training:{}}, r={auf:[]};
    for(let d=0;d<70&&r.champion===undefined;d++){ h.zustand.bindung=Math.min(1,h.zustand.bindung+.035*(1-.6*h.zustand.bindung)); for(const u of runden){ let t=(d*24+u)*STD, gab=0, l; const tag=d+(u-runden[0])/24; h.zustand.energie=1;
      while(h.zustand.energie>.3&&(l=T.offene(h).filter(q=>T.koennen(h,q)<.999&&!T.matt(h,q,t))).length){ const oben=Math.max(...l.map(q=>T.TRICKS[q].stufe)), id=l[0], v=T.versuch(h,id,w), q=T.uebt(h,id,v.klappt,t); t+=7000; if(v.klappt) T.belohnt(h,id,"lob",0,q.f); if(v.klappt&&gab<gibt&&q.f>.6&&T.TRICKS[id].stufe===oben){ T.belohnt(h,id,"keks",1,q.f); gab++; } }
      h.zustand.energie=1; while(K.starts(h,t)>=1&&r.champion===undefined){ const k=K.klasse(h); if(K.fehlt(h,k).length||K.vorrat(k).some(q=>T.koennen(h,q)<.5)) break; h.zustand.energie=1; K.starte(h,t); const pf=K.pflicht(k,w).map(id=>K.noteTrick(T.versuch(h,id,w),1.5+w()*2,w()<.03,w)), kuer=[], mal={}; let zeit=30;
        while(zeit>0){ const b=T.offene(h).filter(q=>T.koennen(h,q)>.3).map(q=>[q,[1,.35,.1,0][mal[q]||0]*[0,1,1.7,2.4,3.1][T.TRICKS[q].stufe]*T.chance(h,q)/D[q]]).sort((a,b)=>b[1]-a[1])[0]; if(!b||(zeit-=D[b[0]])<-1.5) break; const v=T.versuch(h,b[0],w); if(v.klappt) mal[v.id]=(mal[v.id]||0)+1; kuer.push(v); }
        const x=K.abrechnen(haus,h,k,K.werten(h,{pflicht:pf,halten:w()<.12?.6:1,kuer},w).summe,K.konkurrenz(k,h,w)); if(x.platz===1) r.erster??=tag; if(x.auf) r.auf[x.neu]=tag; if(x.champion){ r.champion=tag; r.muenzen=haus.muenzen; r.starts=h.klassen.gehorsam.starts; } } } } return r; }
  const mitte=l=>{ l=l.map(x=>x??99).sort((a,b)=>a-b); return Math.round(l[l.length>>1]*10)/10; }, aus={};
  for(const [n,r,g] of [["zweimal am Tag, 4 Kekse",[8,19],4],["zweimal am Tag, nur streicheln",[8,19],0],["viermal am Tag, 4 Kekse",[8,12,16,20],4],["einmal am Tag, 4 Kekse",[18],4]]){ const R=Array.from({length:80},(_,i)=>lauf(r,g,i+1)); aus[n]={erster:mitte(R.map(q=>q.erster)), aufstiege:[1,2,3,4].map(k=>mitte(R.map(q=>q.auf[k]))), champion:mitte(R.map(q=>q.champion)), muenzen:mitte(R.map(q=>q.muenzen)), starts:mitte(R.map(q=>q.starts))}; } return aus; }'''
# lässt den Wettkampf laufen, ohne zu zeichnen. wie: drückt es die richtigen Knöpfe? falsch: den verkehrten, faul: gar keinen
WETTLAUF = '''([sek,wie])=>{ const s=__spiel, W=s.wett, S=window.__wl??={}, q=x=>document.querySelector(x); window.__ohneBild=1; for(let i=0;i<sek*60;i++){ s.bildschritt(1/60); const st=W.stand+(W.stand==="kommando"?q("#wettoben small")?.textContent:""); if(st!==S.st){ S.st=st; S.z=0; } S.z+=1/60; const H=W.ich?.H; if(W.an&&!isFinite(H.x+H.y+H.z+H.w+W.kam.position.x+W.kam.position.y+W.kam.position.z)) throw Error("NaN im Wettkampf: "+W.stand);
    if(W.stand==="kommando"&&S.z>1&&wie!=="faul") (wie==="falsch"?[...document.querySelectorAll("#wettunten [data-trick]")].find(b=>b.dataset.trick!==W.soll):q(`#wettunten [data-trick=${W.soll}]`))?.click(); if(W.stand==="bleib"&&W.unruhig&&wie==="gut"&&(S.u=(S.u||0)+1/60)>.5){ S.u=0; q("#wettunten [data-tun]").click(); }
    if(W.stand==="kuer"&&wie!=="faul"&&!q("#wettunten .dran")){ const l=[...document.querySelectorAll("#wettunten [data-trick]")]; S.k=((S.k??99)+1)%l.length; l[l.length-1-S.k].click(); } if(!W.laeuft) break; } return W.stand; }'''
async def wettkampf(pg):      # der Gehorsams-Wettkampf: Haustür, Bühne, Siegerehrung, mit echten Fingern
    fehler=[]; info={}; js=pg.evaluate; ALLE=['sitz','pfote','platz','laut','drehen','verbeugung','tot','maennchen','rolle','finale','tanzen','bitte','schauspieler']; GUT={'hunger':0.1,'durst':0.1,'energie':0.95,'laune':0.7,'magen':0,'fell':0.1,'bindung':0.5}
    def ok(b, t):
        if not b: fehler.append('Wettkampf: '+t)
    lauf=lambda n: js('n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60);}', n); setz=lambda d: js('d=>Object.assign(__spiel.stand.hund.zustand,d)', d); wl=lambda s,w='gut': js(WETTLAUF,[s,w])
    async def bis(f, sek):
        for i in range(int(sek*6)):
            if await js(f): return True
            await lauf(10)
        return await js(f)
    async def bisStand(st, wie='gut', sek=120):
        for i in range(int(sek*2)):
            if await wl(0.5,wie)==st: return True
            if not await js('__spiel.wett.laeuft'): return st==''
        return False
    async def bereit(k=0, s=0, kann=0.95, starts=2): await setz(GUT); await js('([k,s,kann,starts,A])=>{ const h=__spiel.stand.hund; h.klassen.gehorsam={k,s,champion:false,siege:0,starts:0}; h.wettkampf={starts,am:Date.now()}; h.schlaf.bis=0; for(const q in h.training) delete h.training[q]; for(const q of A) h.training[q]={k:kann,f:1,am:0,n:5,gut:5}; }', [k,s,kann,starts,ALLE])
    alt=await js('JSON.stringify([__spiel.stand.hund.zustand,__spiel.stand.hund.training,__spiel.stand.hund.klassen,__spiel.stand.hund.wettkampf,__spiel.stand.haus.muenzen])'); await js(ZIMMER); await js(BLEIB)

    r=info['Rechnung']=await js(WETTRECHNUNG); n=r['zweimal am Tag, 4 Kekse']; v=r['viermal am Tag, 4 Kekse']; ok(1<=n['erster']<=4 and 17<=n['champion']<=26 and n['aufstiege']==sorted(n['aufstiege']) and 2000<=n['muenzen']<=5000, f'zu leicht oder zu schwer: {n}'); ok(v['champion']>=14 and r['einmal am Tag, 4 Kekse']['champion']<=35, f'Dauerspielen zu stark oder einmal am Tag zu schwer: {r}')

    # Regeln: Starts nach der Uhr, Prüfliste, Aufstieg, Preisgeld, Noten
    r=await js('''async()=>{ const K=await import("./klassen.js"), H=3.6e6, z={hunger:.1,durst:.1,energie:1,laune:.7,magen:0,fell:.1,glanz:0,bindung:.3}, h={name:"Bobby",werte:{lernfreude:5,gelassenheit:6},klassen:{},wettkampf:{starts:2,am:0},zustand:z,schlaf:{bis:0},training:{}}, t=100*H, a=[K.starts(h,t)];
      a.push(K.starte(h,t),K.starte(h,t),K.starte(h,t),K.starte(h,t),K.starts(h,t),K.naechsterStart(h,t),K.starts(h,t+7.9*H),K.starts(h,t+8*H),K.starts(h,t+15.9*H),K.starts(h,t+16*H),K.starts(h,t+99*H),K.starts(h,t-50*H)); const h2={wettkampf:{starts:3,am:0},zustand:{energie:1}}, rest=[K.starte(h2,t),K.starte(h2,t+5*H),K.naechsterStart(h2,t+5*H),K.starts(h2,t+8*H)]; z.energie=1; const gut=K.pruefliste(h).every(q=>q[1]), nein={}; for(const [f,w] of [["hunger",.7],["durst",.7],["energie",.2],["laune",.3],["magen",.8],["fell",.9]]){ const vor=z[f]; z[f]=w; nein[f]=K.pruefliste(h).filter(q=>!q[1]).length; z[f]=vor; }
      const haus={muenzen:0}, G=s=>[{name:"A",summe:s},{name:"B",summe:s-1},{name:"C",summe:s-2}], p=[]; for(const [k,s,g] of [[0,9,5],[0,5,6],[0,9,5],[0,9,5],[0,9,5],[1,9,5]]){ const e=K.abrechnen(haus,h,k,s,G(g)); p.push([e.platz,e.geld,e.neu,e.siege,e.auf,haus.muenzen]); } h.klassen.gehorsam.k=4; const c1=K.abrechnen(haus,h,4,9,G(5)), c2=K.abrechnen(haus,h,4,9,G(5));
      const V=(id,k=1,klappt=true)=>({id,klappt,k,art:klappt?"klappt":"halb"}); return {a,rest,gut,nein,p,c:[c1.champion,c1.geld,c1.auf,c2.champion,c2.geld], kuer:[["tanzen","rolle","finale"],["tanzen","tanzen","tanzen"],["sitz","sitz","sitz","sitz","sitz","sitz"]].map(l=>K.noteKuer(K.kuerPunkte(l.map(q=>V(q))))), note:[K.noteTrick(V("sitz"),1,false,()=>.5),K.noteTrick(V("sitz"),6,false,()=>.5),K.noteTrick(V("sitz"),1,true,()=>.5),K.noteTrick(null)], fell:[...Array(40)].every(()=>new Set(K.konkurrenz(2,{name:"Mokka"}).map(q=>q.fell)).size===5&&!K.konkurrenz(2,{name:"Mokka"}).some(q=>q.name==="Mokka")), pf:K.KLASSEN.map((_,k)=>{ const l=K.pflicht(k); return l.length===new Set(l).size&&l.every(q=>K.vorrat(k).includes(q)); })}; }''')
    ok(r['a']==[3,True,True,True,False,0,480,0,2,2,3,3,0] and r['rest']==[True,True,180,3], f'Starts laufen falsch: {r["a"]} {r["rest"]}'); ok(r['gut'] and all(x==1 for x in r['nein'].values()), f'Prüfliste stimmt nicht: {r["nein"]}'); ok(r['p']==[[1,30,0,1,False,30],[2,15,0,1,False,45],[1,30,0,2,False,75],[1,30,1,3,True,105],[1,6,1,0,False,111],[1,60,1,1,False,171]], f'Preisgeld oder Aufstieg falsch (erst nach drei Siegen): {r["p"]}'); ok(r['c']==[True,350,False,False,70], f'Champion falsch: {r["c"]}')
    ok(r['kuer'][0]>r['kuer'][1]*1.4 and r['kuer'][0]>r['kuer'][2]*2, f'Kür: Abwechslung zählt zu wenig {r["kuer"]}'); ok(r['note'][0]>=8.5 and r['note'][1]<r['note'][0]-0.5 and r['note'][2]<2.1 and r['note'][3]==0, f'Noten der Pflicht: {r["note"]}'); ok(r['fell'] and all(r['pf']), 'Gegner sehen gleich aus oder Pflicht falsch gezogen')

    # Gegner: genug Hunde, und wer da war, kommt frühestens nach vier Wettkämpfen wieder. Quatsch im Spielstand macht nichts
    r=await js('''async()=>{ const K=await import("./klassen.js"), F=(await import("./felle.js")).FELLE, h={name:"Nebel",farbe:"schwarz",klassen:{}}, haus={muenzen:0}, wann={}; let eng=99; for(let i=0;i<300;i++){ const g=K.konkurrenz(i%5,h); if(g.length!==5||new Set(g.map(q=>q.fell)).size!==5||g.some(q=>!q.name||!q.mensch||!F[q.fell]?.ton||q.name==="Nebel"||q.fell===h.farbe)) return "falscher Hund"; for(const q of g){ if(q.name in wann) eng=Math.min(eng,i-wann[q.name]); wann[q.name]=i; } if(K.abrechnen(haus,h,0,1,g).liste.find(q=>q.eigen).fell!=="schwarz") return "falsche eigene Farbe"; }
      const Q=K.klassenAus({gehorsam:{k:1,zuletzt:["Mokka",5,null,"Gibtsnicht",...Array(99).fill("Luna")]}}).gehorsam.zuletzt; return {eng, viele:Object.keys(wann).length, alle:new Set(K.NACHBARN.map(q=>q.name.toLowerCase())).size, Q:[Q.length,Q[0],Q[1]], leer:K.klassenAus({gehorsam:{k:1,zuletzt:"x"}}).gehorsam.zuletzt.length, voll:K.konkurrenz(0,{name:"x",klassen:{gehorsam:{zuletzt:K.NACHBARN.map(q=>q.name)}}}).length}; }'''); info['Gegner']=r
    ok(r=={'eng':5,'viele':35,'alle':42,'Q':[20,'Mokka','Luna'],'leer':0,'voll':5}, f'Gegner: {r}')

    # Haustür: antippen (sie geht hin) und dagegenlaufen, das Menü geht dabei nicht gleich wieder auf
    await bereit(); await js('()=>{const s=__spiel; s.nahAn(false); s.betrete("wohnen"); s.hunde.mach("sitz"); Object.assign(s.HUND,{ort:"wohnen",...s.zimmerAlle.wohnen.punkt(2.2,1.6,3)}); s.zimmerAlle.wohnen.haus.add(s.welpe.objekt); const p=s.zimmerAlle.wohnen.punkt(0.2,0.6,2); Object.assign(s.ich,p); s.sicht.w=0; s.sicht.h=0.4; s.sicht.d=5; s.tuerMenue.oeffne("wett"); s.tuerMenue.zu()}'); await lauf(60)      # die Karte merkt sich, was zuletzt offen war
    P=await js('()=>{const t=__hier().haustuer, v=new __THREE.Vector3(t.x+0.2,1.5,t.z); __kam.updateMatrixWorld(); v.project(__kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}'); await pg.touchscreen.tap(*P); ok(await bis('__spiel.tuerMenue.offen',10), f'Antippen der Haustür öffnet nichts {P}'); ok(await js('()=>{const t=__hier().haustuer; return Math.hypot(t.x-__spiel.ich.x,t.z-__spiel.ich.z)<0.95}'), 'sie steht nicht an der Tür'); await pg.wait_for_timeout(420)
    g=await js('()=>[...document.querySelectorAll("#tuerkarte button")].map(b=>{const r=b.getBoundingClientRect(); return [r.width>=36&&r.height>=34,r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight+1]})'); ok(all(a and b for a,b in g) and len(g)==12, f'Knöpfe im Menü: {g}')
    q=await js('()=>({an:[...document.querySelectorAll(".klassen button")].map(b=>!b.disabled), bald:[...document.querySelectorAll("#tuerkarte nav .bald")].every(b=>b.disabled), los:!document.querySelector("[data-los]").disabled, text:document.getElementById("tuerkarte").innerText})'); ok(q['an']==[True]+[False]*4 and q['bald'] and q['los'] and '2 Starts übrig' in q['text'] and '0 von 3 Siegen' in q['text'], f'Menü falsch: {q}')
    await pg.tap('#tuer [data-zu]'); ok(not await js('__spiel.tuerMenue.offen'), 'Menü geht nicht zu'); await js('()=>{const t=__hier().haustuer; Object.assign(__spiel.ich,{x:t.x-t.n[0]*0.6,z:t.z-t.n[1]*0.6}); __spiel.joy.y=-1}'); await lauf(40); ok(not await js('__spiel.tuerMenue.offen'), 'Menü geht nach dem Schließen gleich wieder auf'); await js('()=>{__spiel.joy.y=1}'); await lauf(70); await js('()=>{__spiel.joy.y=-1}'); offen=await bis('__spiel.tuerMenue.offen',5); await js('()=>{__spiel.joy.y=0}'); ok(offen, 'gegen die Haustür laufen öffnet nichts'); await js('__spiel.tuerMenue.zu()')
    for d,w in ((dict(durst=0.8),'richtig gut geht'),(dict(),'Pause'),(dict(),'Übt vorher noch: Sitz')):
        await bereit(starts=0 if w=='Pause' else 2); await setz(d)
        if 'Sitz' in w: await js('()=>{delete __spiel.stand.hund.training.sitz}')
        await js('__spiel.tuerMenue.oeffne("wett")'); q=await js('()=>[document.querySelector("[data-los]").disabled,document.getElementById("tuerkarte").innerText]'); ok(q[0] and w in q[1], f'startet, obwohl nicht erlaubt ({w}): {q}'); await js('__spiel.tuerMenue.zu()')

    # Ein ganzer Wettkampf. Zu Hause steht so lange alles still, das Radio schweigt
    await bereit(0,2); await js('()=>{const s=__spiel; s.stand.hund.name="Bob<b>by"; s.stand.haus.muenzen=100; s.radio.wecke("rug"); s.radio.spiel("rug"); s.hunde.mach("umschauen"); s.tuerMenue.oeffne("wett")}'); await pg.wait_for_timeout(420); await pg.tap('[data-los]'); ok(await js('__spiel.wett.laeuft&&__spiel.stand.hund.wettkampf.starts===1'), 'Start zählt nicht oder es geht nicht los'); ok(await bis('__spiel.wett.an',3), 'die Bühne kommt nicht'); await bis('document.getElementById("wettoben").innerText',2)
    q=await js('()=>{const s=__spiel; return {koerper:document.body.classList.contains("wettet"), szene:s.welpe.objekt.parent===s.wett.buehne.szene, lied:s.wett.musik.jetzt, datei:s.wett.musik.datei, radio:s.radio.an, podest:s.wett.buehne.podest.visible, name:document.getElementById("wettoben").innerText, unten:s.wett.ich.H.z>4}}'); ok(q['koerper'] and q['szene'] and q['lied']=='buehne' and 'a_ribbon_in_the_grass' in q['datei'] and not q['radio'] and not q['podest'] and q['unten'] and 'Bob<b>by tritt an' in q['name'], f'Auftritt falsch: {q}')
    zuhause=await js('JSON.stringify([__spiel.HUND.x,__spiel.HUND.z,__spiel.ich.x,__spiel.ich.z])'); hoch=[]
    for i in range(24): await lauf(10); hoch.append(await js('()=>{const w=__spiel.wett,o=w.ich.objekt; return [o.position.y-w.buehne.hoehe(o.position.x,o.position.z),w.kam.position.distanceTo(o.position)]}'))
    ok(min(h for h,_ in hoch)>-0.12 and max(h for h,_ in hoch)<0.75, f'er läuft durch die Stufe oder schwebt: {min(hoch)} {max(hoch)}'); ok(await bis('__spiel.wett.stand==="kommando"',12), 'die Pflicht fängt nicht an'); q=info['erstes Kommando nach s, Musik setzt ein bei']=await js('async()=>[Math.round(__spiel.wett.zeit*10)/10,(await import("./musik.js")).LIEDER.buehne.ab]'); ok(abs(q[0]-q[1])<0.6, f'die Musik setzt nicht zum ersten Kommando ein: {q}'); d=await js('()=>{const w=__spiel.wett; return [w.kam.position.distanceTo(w.ich.objekt.position),Math.hypot(w.ich.H.x,w.ich.H.z-0.05)]}'); ok(d[0]<2.6<hoch[0][1] and d[1]<0.1, f'die Kamera geht nicht nah heran oder er steht nicht auf der Matte: {d}')
    g=await js('()=>[...document.querySelectorAll("#wettunten button,#wettraus")].map(b=>{const r=b.getBoundingClientRect(); return r.width>=42&&r.height>=42&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})'); ok(len(g)==14 and all(g), f'Knöpfe auf der Bühne: {g}')
    soll=await js('__spiel.wett.soll'); await pg.tap(f'#wettunten [data-trick={soll}]'); await lauf(4); ok(await js('__spiel.wett.stand')=='zeigt', 'der Tipp auf einen Trick zählt nicht'); await wl(4)
    ok(await bisStand('bleib'), 'es kommt kein Bleib'); ok(await bisStand('kuer'), 'es kommt keine Kür'); ok(await js('document.getElementById("wettlob").textContent') !='Er ist aufgestanden', 'er steht auf, obwohl man ihn ruft'); ok(await bisStand('noten'), 'es kommen keine Noten')
    q=await js('()=>{const s=__spiel,e=s.wett.ergebnis,l=JSON.parse(localStorage.pawvale_haushalt); return {platz:e.platz,geld:e.geld,m:s.stand.haus.muenzen,fest:l.muenzen,noten:e.noten,summe:e.liste.find(x=>x.eigen).summe,auf:e.auf,k:s.stand.hund.klassen.gehorsam.k,teile:e.teile}}'); info['ein guter Lauf']=q; ok(q['m']==100+q['geld']==q['fest'], f'Preisgeld kommt nicht an oder wird nicht gleich gespeichert: {q}'); ok(abs(sum(q['noten'])/3-q['summe'])<0.02 and q['platz']==1 and q['auf'] and q['k']==1, f'guter Lauf gewinnt nicht: {q}')
    await wl(6); await pg.tap('#wettunten [data-tun=ehrung]'); ok(await bisStand('ehrung',sek=3), 'keine Siegerehrung')
    for i in range(80):
        if await js('__spiel.wett.buehne.podest.visible'): break
        await wl(0.25); await pg.wait_for_timeout(200)
    await wl(1.5); q=await js('()=>{const s=__spiel,w=s.wett,L=w.ergebnis.liste.slice(0,3); return {lied:w.musik.jetzt, datei:w.musik.datei, orte:L.map(x=>x.wer.objekt.position.toArray().map(v=>Math.round(v*100)/100)), drei:L.every(x=>x.wer.objekt.parent===w.buehne.szene), weit:w.kam.position.distanceTo(L[0].wer.objekt.position)}}')
    ok(q['lied']=='ehrung' and 'confetti_on_the_podium' in q['datei'] and q['drei'], f'Siegerehrung: {q}'); o=q['orte']; ok(abs(o[0][0])<0.05 and o[1][0]<-0.7 and o[2][0]>0.7 and o[0][1]>=o[1][1]>o[2][1]>0.2, f'sie sitzen nicht auf ihren Plätzen: {o}')
    await js('()=>{const m=__spiel.wett.musik,f=m.leiser; window.__leise=0; m.leiser=k=>{ if(k<1) __leise++; f(k); }; __spiel.laute.log.length=0}')
    await wl(6); auf=0
    for i in range(24): await wl(0.25); auf=max(auf,await js('()=>{const w=__spiel.wett,k=w.ergebnis.liste[0].wer.K.brust,v=new __THREE.Vector3(); k.updateWorldMatrix(true,false); return v.setFromMatrixPosition(k.matrixWorld).y-w.ergebnis.liste[0].wer.objekt.position.y}'))
    ok(await js('__spiel.laute.log.some(l=>l[1]==="bellen")') and await js('window.__leise||0')>=1, 'der Sieger bellt nicht oder die Musik geht dabei nicht zurück')
    info['Brust beim Männchen in m']=round(auf,2); ok(await bisStand('karte',sek=12), 'keine Zusammenfassung'); await wl(2); await pg.wait_for_timeout(700); q=await js('()=>{const k=document.getElementById("wettkarte"),r=k.getBoundingClientRect(),b=k.querySelector("[data-tun=heim]").getBoundingClientRect(),L=__spiel.wett.ergebnis.liste; return {text:k.innerText,namen:L.slice(0,3).map(x=>x.name),drin:r.top>=0&&r.bottom<=innerHeight&&b.bottom<=r.bottom&&b.height>=44}}')
    ok(all(x in q['text'] for x in q['namen']+['+30','Gewonnen!','Aufgestiegen!','130 Münzen','Offen']) and 'Bob<b>by' in q['text'] and q['drin'], f'Zusammenfassung unvollständig: {q}')
    await pg.tap('#wettkarte [data-tun=heim]'); await wl(2); q=await js('()=>{const s=__spiel,H=s.HUND; return {laeuft:s.wett.laeuft, koerper:document.body.classList.contains("wettet"), da:H.ort===s.ort&&s.welpe.objekt.parent===s.zimmerAlle[s.ort].haus, frei:!s.zimmerAlle[s.ort].hindernisse.some(h=>s.moebel.abstand(h,H.x,H.z)<0.08), nah:Math.hypot(H.x-s.ich.x,H.z-s.ich.z), lied:s.wett.musik.jetzt, zu:document.getElementById("wett").hidden, dunkel:+document.getElementById("dunkel").style.opacity}}'); ok(not q['laeuft'] and not q['koerper'] and q['da'] and q['frei'] and q['nah']<2.2 and q['lied']=='' and q['zu'] and q['dunkel']==0, f'daheim stimmt etwas nicht: {q}')
    await pg.wait_for_timeout(1100); ok(await js('__spiel.radio.an&&__spiel.radio.lied==="rug"'), 'das Radio spielt danach nicht weiter'); await js('__spiel.radio.aus()'); ok(await js('__spiel.stand.hund.zustand.energie')<0.85, 'der Wettkampf macht nicht müde')

    # Schlecht gespielt: falsche Knöpfe, keine Hand, nichts getan. Wenig Punkte, kein Geld, er sitzt neben dem Podest
    for wie in ('falsch','faul'):
        await bereit(3,2); await js('()=>{const s=__spiel; s.stand.hund.name="Testwelpe"; s.stand.haus.muenzen=50; s.wett.los(3)}'); await wl(1); ok(await bisStand('noten',wie,200), f'{wie}: bleibt hängen bei {await js("__spiel.wett.stand")}'); q=await js('()=>{const e=__spiel.wett.ergebnis; return [e.platz,e.geld,e.liste.find(x=>x.eigen).summe,e.teile,__spiel.stand.haus.muenzen,e.siege]}'); info[wie]=q; ok(q[0]==6 and q[1]==0 and q[2]<5 and q[4]==50 and q[5]==2, f'{wie}: wird trotzdem belohnt {q}')
        if wie=='falsch':
            await wl(6); await js('()=>document.querySelector("#wettunten [data-tun]").click()')
            for i in range(80):
                if await js('__spiel.wett.buehne.podest.visible'): break
                await wl(0.25); await pg.wait_for_timeout(200)
            await wl(1); q=await js('()=>{const w=__spiel.wett,o=w.ich.objekt; const v=o.position.clone(); v.y+=0.3; v.project(w.kam); return [o.parent===w.buehne.szene,Math.abs(v.x)<0.95&&Math.abs(v.y)<0.95,w.truppe.length]}'); ok(q==[True,True,4], f'er schaut bei der Siegerehrung nicht zu: {q}'); ok(await bisStand('karte',sek=20), 'keine Karte'); ok('wird 6.' in await js('document.getElementById("wettkarte").innerText'), 'der eigene Platz fehlt')
        await js('()=>{document.getElementById("wettraus").click(); document.querySelector("#wettfrage [data-tun=raus]").click()}'); await wl(0.3); ok(not await js('__spiel.wett.laeuft'), 'Aufhören geht nicht')

    # Abbrechen: fragt nach, hält solange an, der Start ist weg, sonst bleibt alles gleich
    await bereit(1,2); await js('()=>{const s=__spiel; s.stand.haus.muenzen=70; s.wett.los(1)}'); await bisStand('kommando'); await pg.tap('#wettraus'); ok(await pg.is_visible('#wettfrage'), 'Aufhören fragt nicht nach'); a=await js('JSON.stringify(__spiel.wett.ich.H)'); await lauf(900); ok(a==await js('JSON.stringify(__spiel.wett.ich.H)') and await js('__spiel.wett.stand')=='kommando', 'es läuft weiter, während gefragt wird'); await pg.tap('#wettfrage [data-tun=bleib]'); await lauf(5); ok(await js('__spiel.wett.an'), 'Weitermachen bricht ab'); await pg.tap('#wettraus'); await pg.tap('#wettfrage [data-tun=raus]'); await lauf(30)
    q=await js('()=>{const s=__spiel,h=s.stand.hund; return [s.wett.laeuft,s.wett.musik.jetzt,s.stand.haus.muenzen,h.wettkampf.starts,h.klassen.gehorsam.s,s.welpe.objekt.parent===s.zimmerAlle[s.HUND.ort].haus,document.body.className]}'); ok(q==[False,'',70,1,2,True,''], f'nach dem Abbrechen: {q}')

    # quer: alles passt ins Bild
    await pg.set_viewport_size({'width':844,'height':390}); await bereit(3,2); await js('()=>{const s=__spiel; s.wett.los(3)}'); await bisStand('kommando'); drin='()=>[...document.querySelectorAll("#wettunten button,#wettoben>*,#wettkarte:not([hidden]),#wettkarte:not([hidden]) button")].every(b=>{const r=b.getBoundingClientRect(); return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1})'; await pg.wait_for_timeout(500); ok(await js(drin), 'quer: Knöpfe außerhalb'); await bisStand('noten',sek=200); await wl(6); await pg.wait_for_timeout(500); ok(await js(drin), 'quer: Noten außerhalb'); await js('()=>document.querySelector("#wettunten [data-tun]").click()')
    for i in range(120):
        if await wl(0.5)=='karte': break
        await pg.wait_for_timeout(60)
    await wl(2); await pg.wait_for_timeout(700); ok(await js(drin), 'quer: die Karte passt nicht'); await js('()=>document.querySelector("#wettkarte [data-tun]").click()'); await wl(2); await pg.set_viewport_size({'width':390,'height':780})

    # Speichern: unsinnige Werte werden abgefangen, alte Stände haben gleich drei Starts
    r=await js('async()=>{const m=await import("./stand.js"), p=h=>{ const s=m.pruefe(JSON.stringify({spiel:"PawVale",v:1,haushalt:{},hunde:{liste:[{id:"hund1",...h}]}})).hunde.liste[0]; return [s.wettkampf,s.klassen.gehorsam??null]; }; return [p({}),p({wettkampf:{starts:99,am:9e15},klassen:{gehorsam:{k:77,p:-3,champion:1,siege:"x"}}}),p({wettkampf:{tag:"2026-12-29",zahl:2},klassen:{gehorsam:{k:2,p:5,champion:false,siege:3,starts:9}}}),p({klassen:{gehorsam:{k:3,p:27,siege:8}}}),p({klassen:{gehorsam:{k:1,p:6,siege:0}}}),p({klassen:{gehorsam:{k:1,s:7,siege:9}}})]}'); jetzt=await js('Date.now()')
    ok(r[0]==[{'starts':3,'am':0},None] and r[1][0]['starts']==3 and r[1][0]['am']<=jetzt and r[1][1]['k']==4 and r[1][1]['s']==0 and 'p' not in r[1][1] and [x[1]['s'] for x in r[3:]]==[2,0,2] and r[2][0]['starts']==3 and r[2][1]=={'k':2,'s':1,'champion':False,'siege':3,'starts':9,'verteidigt':0,'zuletzt':[]}, f'Laden: {r}')
    await js('''a=>{ const s=__spiel,[z,t,k,w,m]=JSON.parse(a); Object.assign(s.stand.hund.zustand,z); for(const q in s.stand.hund.training) delete s.stand.hund.training[q]; Object.assign(s.stand.hund.training,t); s.stand.hund.klassen=k; s.stand.hund.wettkampf=w; s.stand.haus.muenzen=m; window.__ohneBild=0; }''', alt)
    return info, fehler

async def toene(pg):      # Hundelaute: sind alle da, kommen sie zur richtigen Zeit, hören sie wieder auf
    fehler=[]; info={}; js=pg.evaluate; GUT={'hunger':0.1,'durst':0.1,'energie':0.95,'laune':0.7,'magen':0,'fell':0.1,'bindung':0.3}
    def ok(b, t):
        if not b: fehler.append('Töne: '+t)
    lauf=lambda n: js('n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60);}', n); setz=lambda d: js('d=>Object.assign(__spiel.stand.hund.zustand,d)', d); log=lambda: js('__spiel.laute.log.map(l=>l[1])'); leer=lambda: js('()=>{__spiel.laute.log.length=0}'); lage=lambda: js('()=>{const s=__spiel,z=s.stand.hund.zustand; return JSON.stringify([s.hunde.name,s.hunde.text,s.hunde.will,s.ort,s.HUND.ort,!!s.HUND.platz,s.stimme.tut,s.traum.an,s.stand.hund.schlaf,z.energie,z.laune,z.magen,z.hunger,z.durst,s.wett.laeuft,s.nah,!!s.spielzeug.hand])}')
    alt=await js('JSON.stringify([__spiel.stand.hund.zustand,__spiel.stand.haus.napf,__spiel.stand.hund.training])'); await js(ZIMMER); await js(BLEIB)
    await pg.touchscreen.tap(200,250)
    for i in range(40):
        if await js('__spiel.laute.geladen')==13: break
        await pg.wait_for_timeout(100)
    r=await js('()=>[__spiel.laute.geladen,__spiel.laute.ton,Object.entries(__spiel.laute.puffer).filter(([n,b])=>b.duration<0.3||b.duration>12).map(x=>x[0])]'); ok(r==[13,'running',[]], f'nicht alles geladen: {r}')

    # die Stimme allein, ohne Spiel in einen eigenen Tonspeicher gerechnet: kommt der Beller mit dem Maul, hat das Hecheln Löcher, ist es danach still, ist es nebenan leiser und dumpfer?
    r=await js("""async()=>{ const {hundeLaute}=await import("./laute.js"), aus={}, R=44100; const rechne=async(sek,wie,hier=true,mal={})=>{ const c=new OfflineAudioContext(1,R*sek,R), L=hundeLaute(); let t=0; await L.nimm(c,()=>t); const s=L.stimme(mal); for(;t<sek-0.3;t+=1/60) s.hoer(wie(t),1/60,hier); const d=(await c.startRendering()).getChannelData(0), w=R/50, e=[]; for(let i=0;i+w<=d.length;i+=w){ let q=0; for(let k=i;k<i+w;k++) q+=d[k]*d[k]; e.push(Math.sqrt(q/w)); } let hoch=0, alles=0; for(let i=1;i<d.length;i++){ hoch+=(d[i]-d[i-1])**2; alles+=d[i]*d[i]; } return {e, spitze:d.reduce((m,v)=>Math.max(m,Math.abs(v)),0), hell:hoch/alles}; };
      const b=await rechne(2,t=>({bellt:t>1&&t<1.12?1:0})); aus.bellen=[b.e.findIndex(v=>v>0.03)/50,b.e.filter(v=>v>0.03).length/50,b.spitze];
      for(const [n,o] of [["hecheln",{hecheln:1}],["fressen",{kauen:1}],["trinken",{trinken:1}],["schnueffeln",{haltung:"schnueffelt"}]]){ const q=await rechne(12,t=>t<9?o:{}); let loch=0, l=0; for(let i=10;i<440;i++){ l=q.e[i]<0.0012?l+1:0; loch=Math.max(loch,l); } aus[n]={loch:loch/50, danach:Math.max(...q.e.slice(480)), laut:Math.sqrt(q.e.slice(10,240).reduce((s,v)=>s+v*v,0)/230), spitze:q.spitze}; }
      const h=await rechne(12,()=>({hecheln:1})), m=a=>a.reduce((s,v)=>s+v,0)/a.length; aus.spaeter=m(h.e.slice(400,560))/m(h.e.slice(20,200)); const n=await rechne(2,t=>({bellt:t>1&&t<1.12?1:0}),false); aus.nebenan=[Math.max(...n.e)/Math.max(...b.e),n.hell/b.hell]; const s=await rechne(20,()=>({schlaf:true,haltung:"schlaeft"})); aus.schnarchen=s.e.findIndex(v=>v>0.004)/50; const f=await rechne(2,()=>({})); aus.nichts=f.spitze; return aus; }""")
    info['gerechnet']={k:(v if not isinstance(v,dict) else {a:round(b,3) for a,b in v.items()}) for k,v in r.items()}; ok(1<=r['bellen'][0]<=1.06 and r['bellen'][1]<0.3 and 0.1<r['bellen'][2]<0.9, f'der Beller kommt nicht mit dem Maul: {r["bellen"]}'); ok(r['nichts']==0, 'man hört etwas, obwohl er nichts tut')
    for k in ('hecheln','fressen','trinken','schnueffeln'): ok(r[k]['loch']<0.5 and r[k]['danach']<0.002 and 0.005<r[k]['laut']<0.12 and r[k]['spitze']<0.6, f'{k}: Loch, zu laut, zu leise oder hört nicht auf {r[k]}')
    ok(r['spaeter']<0.6, f'langes Hecheln wird nicht leiser: {r["spaeter"]}'); ok(r['nebenan'][0]<0.5 and r['nebenan'][1]<0.6, f'nebenan nicht leiser und dumpfer: {r["nebenan"]}'); ok(5<=r['schnarchen']<=6.5, f'schnarcht nicht nach fünf Sekunden: {r["schnarchen"]}')

    # im Spiel: jedes Verhalten hat seinen Ton
    await setz(GUT); await js('()=>{const s=__spiel; s.nahAn(false); s.stand.hund.schlaf.bis=0; s.betrete("kueche"); const n=s.stand.haus.napf; n.menge=1; n.futter=n.futter||"trocken"; n.wasser=1; Object.assign(s.HUND,{ort:"kueche",...s.zimmerAlle.kueche.punkt(0,0.4,3)}); s.zimmerAlle.kueche.haus.add(s.welpe.objekt)}')
    for tat,z,ton,sek in (('fressen',{'hunger':0.8},'fressen',16),('trinken',{'durst':0.8},'trinken',16),('schnueffeln',{},'schnueffeln',8),('strecken',{},'gaehnen',3)):
        await setz({**GUT,**z}); await js('t=>{__spiel.hunde.mach(t); __spiel.stimme.still()}',tat); await leer(); await lauf(int(sek*60)); l=await log(); ok(ton in l, f'{tat}: kein {ton} zu hören, nur {l}, {await lage()}')
    await setz(GUT); await js('()=>{__spiel.hunde.mach("nagen"); __spiel.stimme.still()}'); await leer(); await lauf(16*60); l=await log(); ok('fressen' not in l, f'am Spielzeug knuspert es wie Trockenfutter: {l}')
    await setz(GUT); await js('()=>{const s=__spiel,t=s.stand.hund.training; for(const q in t) delete t[q]; t.laut={k:1,f:1,am:0,n:9,gut:9}; s.hunde.mach("umschauen")}'); await lauf(200); await leer()
    n=await js('()=>{const s=__spiel; window.__g=s.hunde.kunst.mach({w:s.HUND.w,schau:0,k:1,halt:0.5,seite:1},{id:"laut",klappt:true,k:1,art:"klappt"}); s.hunde.gen=(function*(){ yield* __g; while(true) yield; })(); }'); await lauf(300); l=await log(); ok(l.count('bellen')==3, f'Gib Laut bellt nicht dreimal: {l}')
    # Schritte sind auf jedem Boden still (Nisi, 29.12.: auch das Trappeln auf dem Teppich weg). Beim Schütteln schlägt das Fell
    r=await js("""()=>{const s=__spiel, Z=s.stimme.zahl, aus={}; window.__ohneBild=1; const alt=s.stimme.tritt, B={}; s.stimme.tritt=(n,t,b)=>{ if(n) B[b]=(B[b]||0)+n; alt(n,t,b); }; const lauf=(o,sek,f)=>{ s.betrete(o); const q=s.zimmerAlle[o].punkt(-1,0.4,3); Object.assign(s.HUND,{ort:o,x:q.x,z:q.z,platz:null,y:.022}); s.zimmerAlle[o].haus.add(s.welpe.objekt); f(); const summe=()=>Object.values(B).reduce((x,y)=>x+y,0), a=summe(); for(let i=0;i<sek*60;i++) s.bildschritt(1/60); return (summe()-a)/sek; };
      aus.steht=lauf('kueche',4,()=>s.hunde.mach('sitz')); for(const k in B) delete B[k]; aus.laeuft=lauf('kueche',1.5,()=>{ const p=s.zimmerAlle.kueche.punkt(2.2,1.8,3); Object.assign(s.ich,p); s.hunde.mach('folgen'); }); aus.kueche=Object.keys(B).join(); s.stimme.tritt=alt; s.hunde.mach('umschauen'); { const st=s.laute.stimme(); for(const b of ['holz','fliese','gras','weich']) st.tritt(2,1,b); aus.still=st.zahl.tritt; }
      for(const [n,v] of [['trocken',0],['nass',1]]){ const st=s.laute.stimme({nass:()=>v}); for(let i=0;i<60;i++) st.hoer({schuetteln:1},1/60); for(let i=0;i<30;i++) st.hoer({},1/60); aus[n]=st.zahl.schlag; } return aus; }"""); info['Schritte je Sekunde, Schütteln']=r
    ok(r['steht']<0.3 and 5<=r['laeuft']<=20 and r['kueche'] in ('fliese','fliese,weich','weich,fliese'), f'Schritte: {r}'); ok(r['still']==0, f'man hört Schritte: {r}'); ok(9<=r['trocken']<=13 and 9<=r['nass']<=13, f'Schütteln: {r}')
    k=await js("""async()=>{const K=await import('./klang.js'), R=44100, l=[K.schlag(true,R),K.schlag(false,R)]; return l.every(x=>x.every(Number.isFinite)&&Math.max(...x.map(Math.abs))<=0.81&&Math.max(...x.map(Math.abs))>0.2&&Math.abs(x[x.length-1])<0.01)}"""); ok(k, 'ein gerechneter Ton ist kaputt, zu laut oder knackt am Ende')
    # Napf, Baden, Bürsten, Rufen: er kommt gerannt (Nisi, 29.12.)
    r=await js("""()=>{const s=__spiel; window.__ohneBild=1; const m=[]; for(let i=0;i<3;i++){ Object.assign(s.stand.hund.zustand,{energie:.9,laune:.8,magen:0,hunger:.7,durst:.2}); s.stand.haus.napf.menge=1; s.betrete('kueche'); Object.assign(s.ich,s.zimmerAlle.kueche.punkt(0.4,0.8,3)); const q=s.zimmerAlle.schlaf.punkt(0.3,0.3,3); Object.assign(s.HUND,{ort:'schlaf',x:q.x,z:q.z,platz:null,y:.022}); s.zimmerAlle.schlaf.haus.add(s.welpe.objekt); s.hunde.mach('umschauen'); s.bildschritt(1/60); s.hunde.napfVoll('fressen'); let n=0; for(;n<2400&&s.hunde.text!=='frisst';n++) s.bildschritt(1/60); m.push(Math.round(n/6)/10); } return m.sort((a,b)=>a-b)}"""); info['Sekunden vom Schlafzimmer zum Napf']=r; ok(r[1]<=10, f'kommt zu langsam zum Napf: {r}')
    # leere Näpfe: er fiept alle halbe bis ganze Minute, volle: nie
    for wasser,soll in ((0,True),(1,False)):
        await leer(); await js('w=>{const s=__spiel; s.stand.haus.napf.wasser=w; s.hunde.mach("sitz")}',wasser)
        for i in range(12): await setz({**GUT,'durst':0.7}); await lauf(900)
        l=[x for x in await log() if x.startswith('winseln')]; info['Fiepen in drei Minuten, Napf '+('leer' if soll else 'voll')]=len(l); ok(2<=len(l)<=7 if soll else not l, f'Napf {wasser}: fiept {len(l)}-mal')
    # Spielzeug lange in der Hand: er bellt immer seltener
    await setz(GUT); await js('()=>{const s=__spiel; s.stand.haus.napf.wasser=1; Object.assign(s.ich,s.zimmerAlle.kueche.punkt(0.6,1,3)); s.spielzeug.nimm(s.spielzeug.D.ball)}'); await leer(); await lauf(3600); a=(await log()).count('bellen'); await leer()
    for i in range(3): await setz(GUT); await lauf(3600)
    b=(await log()).count('bellen')/3; info['Beller je Minute mit Spielzeug, erst und später']=[a,round(b,1)]; ok(2<=a<=8 and b<=2.5, f'bellt zu oft oder zu selten: {a}, später {b}'); await js('()=>{__spiel.spielzeug.leg(); __spiel.hunde.mach("umschauen")}')
    # Pinsel und Wettkampf: zu Hause ist es still
    await js('()=>{__spiel.hunde.mach("schnueffeln")}'); await lauf(120); await js('()=>{const s=__spiel; s.wett.los(0)||(s.stand.hund.wettkampf={starts:2,am:0},s.wett.los(0))}'); await lauf(60); ok(await js('__spiel.stimme.tut')=='' and await js('__spiel.wett.an'), 'im Wettkampf hört man ihn noch zu Hause'); await js('()=>{document.getElementById("wettraus").click(); document.querySelector("#wettfrage [data-tun=raus]").click()}'); await lauf(30)
    # ein gewöhnlicher Nachmittag: nicht zu viel und nicht nichts
    await leer(); zahl={}
    for i in range(20):
        await setz(GUT); await js('()=>{__spiel.stand.haus.napf.wasser=1}'); await lauf(3600)
        for x in await log(): zahl[x]=zahl.get(x,0)+1
        await leer()
    info['in 20 Minuten']=zahl; ok(zahl.get('bellen',0)<=22 and zahl.get('heulen',0)<=4 and not zahl.get('winseln3'), f'zu laut oder zu still: {zahl}, {await lage()}')
    await js('a=>{ const s=__spiel,[z,n,t]=JSON.parse(a); Object.assign(s.stand.hund.zustand,z); Object.assign(s.stand.haus.napf,n); for(const q in s.stand.hund.training) delete s.stand.hund.training[q]; Object.assign(s.stand.hund.training,t); window.__ohneBild=0; }',alt)
    # Der Schalter für alles (stumm.js): jeder Ton hängt daran, er bleibt beim Neuladen, und ein Song am Radio macht ihn wieder an
    for d in sorted(pathlib.Path(__file__).resolve().parent.parent.glob('*.js')):
        if d.name!='stumm.js' and '.destination' in d.read_text(encoding='utf8'): fehler.append(f'Töne: {d.name} geht am Ton-Schalter vorbei, ausgang(ac) aus stumm.js nehmen')
    await js("""async()=>{ const m=await import('./stumm.js'); window.__mess=[]; for(const [ac,g] of m.alleRegler()){ await ac.resume(); const c=ac.createConstantSource(), a=ac.createAnalyser(); c.offset.value=.001; c.connect(g); g.connect(a); c.start(); __mess.push([c,a,g]); } }"""); await pg.wait_for_timeout(300)      # ein unhörbarer Messton durch jeden Regler
    M="async()=>{const m=await import('./stumm.js'), b=new Float32Array(2048); return [m.istStumm(),...__mess.map(([c,a])=>{ a.getFloatTimeDomainData(b); return Math.max(...b.map(Math.abs)); })]}"; await js("()=>{for(const m of document.querySelectorAll('#radiomenu,#pfoten,#tuer')) m.hidden=true}"); a=await js(M)
    await pg.tap('#tonknopf'); await pg.wait_for_timeout(450); b=await js(M); ok(len(a)>1 and not a[0] and b[0] and max(b[1:])<1e-5 and await js("localStorage.pawvale_ton")=='aus', f'der Ton geht nicht überall aus: {a} {b}')
    await js("()=>{const b=document.createElement('button'); b.dataset.song='rug'; b.setAttribute('aria-pressed','false'); document.getElementById('radiomenu').append(b); b.click(); b.remove()}"); await pg.wait_for_timeout(450); c=await js(M); ok(not c[0] and min(c[1:])>5e-4 and min(a[1:])>5e-4, f'ein Song am Radio macht den Ton nicht wieder an: {c}'); info['Ton aus, an']=[b,c]; await js("()=>{ for(const [c,a,g] of __mess){ c.stop(); c.disconnect(); g.disconnect(a); } delete window.__mess; }")
    return info, fehler

async def taufen(pg, name):      # beim ersten Start wird nach dem Namen gefragt
    await pg.wait_for_selector('#taufe', state='visible', timeout=5000); await pg.fill('#taufname', name); await pg.tap('#taufe button'); await pg.wait_for_selector('#taufe', state='hidden', timeout=5000)

async def speichern(pg):
    fehler=[]; js=pg.evaluate
    def ok(b, t):
        if not b: fehler.append(t)
    async def lauf(n): await js('n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60)}', n)
    async def neu():
        await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await zimmer()
    async def zimmer():      # im Spiel lädt das im Hintergrund, der steht im Test still
        await js('()=>{for(const r of ["wohnen","kueche","schlaf","bad"]){ __spiel.baue(r); __spiel.lichtFertig(__spiel.zimmerAlle[r]); }}')
    lies = lambda: js('()=>{const s=__spiel,t=s.spielzeug.D.tau,h=s.stand.hund; return {ort:s.ort, ich:[+s.ich.x.toFixed(1),+s.ich.z.toFixed(1)], muenzen:s.stand.haus.muenzen, name:h.name, bindung:+h.zustand.bindung.toFixed(2), tau:[t.wo,t.ort], hund:s.HUND.ort}}')
    await pg.add_init_script('if(sessionStorage.frisch){ localStorage.clear(); delete sessionStorage.frisch }'); await js('sessionStorage.frisch=1'); await neu()     # nur hier im Test: frisch anfangen
    ok(await pg.is_visible('#taufe') and await pg.is_disabled('#taufe button'), 'keine Namensfrage beim ersten Start'); await taufen(pg, 'Erstname')
    ok(await pg.inner_text('#muenzen span')=='100', 'Startgeld ist nicht 100')
    ok(await js('[...document.querySelectorAll("button")].filter(b=>b.checkVisibility()).map(b=>b.id).join()')=='tonknopf,taschenknopf,pinselknopf,pfotenknopf', 'auf dem Bildschirm liegen andere Knöpfe als Ton, Tasche, Pinsel und Pfote')

    # Zustände folgen dem Verhalten
    z = await js('()=>{const s=__spiel; s.stand.hund.zustand.durst=0.9; s.hunde.mach("trinken"); return 1}'); await lauf(60*30)
    ok(await js('__spiel.stand.hund.zustand.durst')<0.3, 'Trinken löscht den Durst nicht')
    for feld,was in (('durst','trinken'),('hunger','fressen')):
        await js('f=>{const z=__spiel.stand.hund.zustand; z.durst=0; z.hunger=0; z.energie=1; z[f]=0.96; __spiel.hunde.mach("umschauen")}', feld); await lauf(60*12)
        ok(await js('__spiel.hunde.name')==was, f'kurz vorm Verhungern/Verdursten: kein {was}')
        await lauf(60*40); ok(await js('f=>__spiel.stand.hund.zustand[f]', feld)<0.5, f'nach {was} immer noch {feld}')
    await js('()=>{const z=__spiel.stand.hund.zustand; z.energie=0.05; __spiel.hunde.mach("umschauen")}'); await lauf(60*14); ok(await js('__spiel.hunde.name')=='tief', 'völlig erschöpft legt er sich nicht hin: '+await js('__spiel.hunde.name'))
    await js('()=>{const s=__spiel; s.stand.hund.schlaf.bis=0; Object.assign(s.stand.hund.zustand,{energie:0.8}); s.hunde.mach("umschauen")}'); await lauf(60*8)

    # App zu und wieder auf
    await js('()=>{const s=__spiel; s.stand.haus.muenzen=137; s.stand.hund.zustand.bindung=0.42; s.betrete("kueche"); s.ich.x=0.4; s.ich.z=0.6; s.spielzeug.nimm(s.spielzeug.D.tau); s.spielzeug.leg()}'); await lauf(120)
    await pg.tap('#pfotenknopf'); ok(await pg.inner_text('#hundname')=='Erstname' and not await pg.is_visible('#sichern'), 'Name fehlt oder Spielstand ist nicht eingeklappt')
    await pg.tap('#stift'); await pg.fill('#namefeld', 'Testhund'); await pg.press('#namefeld', 'Enter'); ok(await pg.inner_text('#hundname')=='Testhund', 'Name ändern geht nicht'); await pg.tap('#pfoten [data-zu]')
    await js('()=>{window.__ohneBild=1; __spiel.merke()}'); a=await lies()
    keys=await js('()=>{const h=JSON.parse(localStorage.pawvale_haushalt), d=JSON.parse(localStorage.pawvale_hunde); return [Object.keys(localStorage).sort().join(), "muenzen" in h && !("zustand" in h), !!d.liste[0].zustand && !("muenzen" in d.liste[0])]}')
    ok(keys==['pawvale_haushalt,pawvale_hunde,pawvale_offen,pawvale_tipp',True,True], f'Haushalt und Hund nicht getrennt: {keys}')
    await neu(); b=await lies(); ok(a==b, f'nach dem Neustart anders: {a} / {b}'); ok(not await pg.is_visible('#taufe'), 'fragt nochmal nach dem Namen')

    # auch Sofa, Schläfchen, Spielzeug in der Hand und in einem anderen Zimmer überstehen den Neustart
    await js('()=>{const s=__spiel,H=s.HUND,D=s.spielzeug.D; s.betrete("bad"); s.ich.x=0; s.ich.z=0.8; s.spielzeug.nimm(D.knochen); s.spielzeug.leg()}'); await lauf(120)
    await js('()=>{const s=__spiel,H=s.HUND; s.betrete("wohnen"); s.ich.x=-3.1; s.ich.z=1.95; s.spielzeug.nimm(s.spielzeug.D.ball); H.ort="wohnen"; H.x=-2.0; H.z=-0.5; H.platz=null; H.y=0.022; s.hunde.mach("schlafen","koerbchen")}'); await lauf(60*14)
    await js('()=>__spiel.merke()'); await neu(); await lauf(60*12)
    n=await js('()=>{const s=__spiel,D=s.spielzeug.D; return [D.ball.wo, D.knochen.wo, D.knochen.ort]}'); ok(n==['hand','raum','bad'], f'Spielzeug nach Neustart: {n}')
    await js('()=>{__spiel.spielzeug.leg(); const s=__spiel; s.HUND.x=1; s.HUND.z=-1; s.HUND.platz=null; s.HUND.y=0.022; s.hunde.mach("schlafen","koerbchen")}'); await lauf(60*14)
    await js('()=>__spiel.merke()'); await neu(); await lauf(60*14); n=await js('[__spiel.hunde.name, __spiel.HUND.will]'); ok(n==['schlafen','koerbchen'], f'er schläft nach dem Neustart nicht weiter: {n}')
    await js('()=>{const s=__spiel; s.betrete("wohnen"); s.ich.x=-2.9; s.ich.z=2.2; s.szene.updateMatrixWorld()}'); await lauf(60)
    await js('()=>{const s=__spiel,q=s.zimmerAlle.wohnen.tipp.find(t=>t.art==="sofa"); const w=s.stand.haus.wo; s.merke(); s.stand.haus.wo.lage="sofa"; s.stand.haus.wo.ich={x:q.steh.x,z:q.steh.z,w:q.pose.w}; s.stand.speichere(); s.stand.ersetze({haushalt:s.stand.haus, hunde:s.stand.hunde})}'); await neu(); await lauf(120)
    n=await js('()=>[__spiel.lage?.art, +__spiel.figur.objekt.position.x.toFixed(2), +__spiel.figur.objekt.position.z.toFixed(2)]'); ok(n==['sofa',-3.69,1.95], f'sie sitzt nach dem Neustart nicht auf dem Sofa: {n}')

    # die Fellfarbe steht im Spielstand (fürs Tierheim), eine unbekannte wird zu Gelb
    for f,soll,wort in (('schwarz','schwarz','Schwarz'),('glitzer','gelb','Gelb')):
        await js('f=>{const s=__spiel; s.stand.hund.farbe=f; s.merke()}',f); await neu(); q=await js('()=>[__spiel.stand.hund.farbe,__spiel.welpe.farbe,document.getElementById("hundart").textContent]'); ok(q==[soll,soll,'Labrador · '+wort], f'Fellfarbe {f}: {q}')

    # das Fragezeichen erklärt das ganze Spiel und klappt dabei den Spielstand nicht auf. Es ist immer nur ein Thema offen, und erklärt wird nur dort
    await pg.tap('#pfotenknopf'); await pg.tap('#hilfeknopf'); await pg.wait_for_timeout(450); q=await js('()=>({zu:!document.getElementById("spielstand").open, da:!document.getElementById("hilfe").hidden, n:document.querySelectorAll("#hilfeliste details").length, bilder:[...document.querySelectorAll("#hilfeliste i svg")].filter(b=>b.childElementCount).length, text:document.getElementById("hilfeliste").textContent, breit:document.querySelector("#hilfe .karte").scrollWidth<=innerWidth})')
    ok(q['zu'] and q['da'] and q['n']>=12 and q['bilder']==q['n'] and q['breit'] and 'undefined' not in q['text'] and all(w in q['text'] for w in ('Buch auf dem Bücherregal','Haustür','Badewanne','Pflegeschrank','Glas auf dem','Spielzeugkiste','Radio','Kür','Einspielen','Home-Bildschirm')), f'die Erklärung stimmt nicht: {q}')
    for i in (0,1,q['n']-1):
        await js('i=>document.querySelectorAll("#hilfeliste summary")[i].scrollIntoView({block:"center"})',i); await pg.locator('#hilfeliste summary').nth(i).tap(); await pg.wait_for_timeout(120); o=await js('i=>{const l=[...document.querySelectorAll("#hilfeliste details")], b=l[i].querySelector("summary").getBoundingClientRect(); return [l.map(d=>+d.open).join(""),b.top>=60&&b.bottom<=innerHeight]}',i); ok(o==['0'*i+'1'+'0'*(q['n']-1-i),True], f'Thema {i} in der Erklärung: {o}')
    await pg.tap('#hilfe [data-zu]'); ok(not await pg.is_visible('#hilfe') and await pg.is_visible('#pfoten') and await js('!document.getElementById("tipp")'), 'die Erklärung geht nicht wieder zu'); await pg.tap('#pfoten [data-zu]')
    # sichern, verändern, wieder einspielen
    await js('()=>__spiel.merke()'); a=await lies(); await pg.tap('#pfotenknopf'); await pg.tap('#spielstand summary')
    async with pg.expect_download() as dl: await js('()=>{navigator.canShare=()=>false; document.getElementById("sichern").click()}')
    datei = await (await dl.value).path(); inhalt = pathlib.Path(datei).read_bytes()
    await js('()=>{const s=__spiel; s.stand.haus.muenzen=5; s.stand.hund.name="Anders"; s.betrete("wohnen"); s.merke()}')
    await pg.set_input_files('#datei', files=[{'name':'kaputt.json','mimeType':'application/json','buffer':b'{"spiel":"x"}'}]); await pg.wait_for_timeout(300)
    ok('keine PawVale-Sicherung' in await pg.inner_text('#sichertext') and await js('__spiel.stand.haus.muenzen')==5, 'kaputte Datei wird nicht abgelehnt')
    await pg.set_input_files('#datei', files=[{'name':'s.json','mimeType':'application/json','buffer':inhalt}]); await pg.wait_for_selector('#frage', state='visible')
    async with pg.expect_navigation(): await pg.tap('#frage [data-ja]')
    await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await zimmer(); c=await lies(); ok(a==c, f'nach dem Einspielen anders: {a} / {c}')

    # Unlesbares wird beiseitegelegt statt überschrieben (der Hund bleibt dabei erhalten)
    await pg.add_init_script('if(sessionStorage.kaputt){ localStorage.pawvale_haushalt="{kaputt"; delete sessionStorage.kaputt }'); await js('sessionStorage.kaputt=1'); await neu()
    ok(await js('localStorage.pawvale_haushalt_kaputt')=='{kaputt' and (await lies())['name']=='Testhund', 'kaputter Stand geht verloren')
    return fehler

# Der Ladebildschirm: Balken geht nur vorwärts und zählt jede Datei, danach ist er weg, Tipps wechseln, und wenn etwas fehlt, sagt er es
async def ladebild(p):
    fehler=[]; info={}
    def ok(b, t):
        if not b: fehler.append('Laden: '+t)
    ok(subprocess.run([sys.executable, str(W/'tools'/'ladeliste.py'), '--pruefen'], capture_output=True).returncode==0, 'die Dateiliste ist veraltet: python3 tools/ladeliste.py')
    br, pg, f = await starte(p, halt=False, vor='''window.__v=[]; window.__t=[]; const t=setInterval(()=>{ const s=window.__start; if(!s) return; const b=document.getElementById("startbalken"); if(b){ const p=+s.stand.toFixed(3), a=+b.getAttribute("aria-valuenow"); if(__v.at(-1)?.[0]!==p) __v.push([p,a,s.fehlen.length]); } },10);'''); js=pg.evaluate
    try: await pg.wait_for_function('!document.getElementById("start")', timeout=60000)
    except Exception: ok(False, 'geht nicht weg')
    v=await js('__v'); info['Schritte']=len(v); info['Verlauf']=[x[0] for x in v][::max(1,len(v)//10)]
    ok(len(v)>=8 and all(a[0]<b[0] for a,b in zip(v,v[1:])) and v[-1][0]==1 and v[-1][1:]==[100,0] and v[0][0]<0.3, f'Balken: {v[:3]} … {v[-3:]}'); ok(all(x[0]<1 or x[2]==0 for x in v), 'voll, obwohl noch etwas fehlt')
    q=await js('()=>({bereit:__spiel.bereit, farbe:document.querySelector("meta[name=theme-color]").content, taufe:!document.getElementById("taufe").hidden, doppelt:(()=>{const z={}; for(const e of performance.getEntriesByType("resource")) if(e.transferSize>0) z[e.name]=(z[e.name]||0)+1; return Object.keys(z).filter(k=>z[k]>1);})()})'); ok(q=={'bereit':True,'farbe':'#f6ecdc','taufe':True,'doppelt':[]}, f'danach: {q}'); ok(not f, f'{f[:3]}')
    n=await js('__start.TIPPS.length'); l=await js('__start.TIPPS'); ok(n>=20 and len(set(l))==n and max(map(len,l))<=85, 'Tipps doppelt oder zu lang')
    t=[int(await js('localStorage.pawvale_tipp'))]
    for i in range(2): await pg.reload(wait_until='commit'); await pg.wait_for_function('window.__start'); t.append(int(await js('localStorage.pawvale_tipp')))
    ok([(x-t[0])%n for x in t]==[0,1,2], f'Tipps wechseln nicht: {t}'); await br.close()
    for datei,wort in (('welpe.bin','Dein Welpe'),('aktion.js','Das Spiel')):
        br, pg, f = await starte(p, ohne=datei)
        try: await pg.wait_for_selector('#startneu', state='visible', timeout=60000); q=await pg.inner_text('#startkarte'); ok(q.startswith(wort+' konnte nicht geladen werden'), f'{datei} fehlt: {q!r}')
        except Exception: ok(False, f'{datei} fehlt, und niemand sagt es')
        await br.close()
    return info, fehler

# Alle Wartezeiten laufen nach der Uhr und gelten auch, wenn die App zu ist (Nisi, 29.12.): kurz vorher noch gesperrt, kurz danach frei. Neue Wartezeit = neue Zeile in SPERREN
UHR="(()=>{ const D=Date, jetzt=D.now.bind(D), v=()=>Number(sessionStorage.uhr||0); window.Date=class extends D{ constructor(...a){ if(a.length) super(...a); else super(jetzt()+v()); } static now(){ return jetzt()+v(); } }; })();"
SPERREN={'Trick sackt':('T.matt(h,"laut")',210), 'Streicheln':('m.hatGenug(h)',180), 'Wettkampf-Start':('K.starts(h)<1',480), 'Tiefschlaf':('h.schlaf.bis>Date.now()',12), 'nach dem Wecken wach':('Date.now()<h.schlaf.wach',4), 'Übelkeit':('Date.now()<h.uebelBis&&h.zustand.magen>=1',10), 'Röhre sackt':('R.mussSacken(h,"roehre")',204), 'Pause nach dem Spaziergang':('h.gassi.bis>Date.now()',30), 'Spielzeug wieder ganz spannend':('m.reiz(h,"fuchs")<0.9999',360)}
async def warten(p):
    fehler=[]; info={}
    def ok(b, t):
        if not b: fehler.append('Warten: '+t)
    br, pg, f = await starte(p, vor=UHR); js=pg.evaluate
    async def neu(seite=pg): await seite.reload(); await seite.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000)
    stelle='async()=>{ const T=await import("./tricks.js"), m=await import("./stand.js"), K=await import("./klassen.js"), R=await import("./hindernis.js"), s=__spiel, h=s.stand.hund; return {T,m,K,R,h}; }'
    for name,(wahr,minuten) in SPERREN.items():
        for ab,soll in ((0,True),(minuten-1.5,True),(minuten+1.5,False)):
            await js("sessionStorage.uhr=0"); await js(f"""async()=>{{ const {{T,m,K,R,h}}=await ({stelle})(), s=__spiel; h.name='Testwelpe'; h.agility={{}}; h.gespielt={{}}; document.getElementById('taufe').hidden=true; h.training={{}}; h.schmuse={{satt:0,am:0}}; h.uebelBis=0; h.schlaf={{seit:0,bis:0,von:0,wach:0}}; Object.assign(h.zustand,{{energie:0.9,magen:0,laune:0.8,hunger:0.1,durst:0.1}}); h.wettkampf={{starts:3,am:Date.now()}}; s.hunde.mach('umschauen');
              const n={name!r}; if(n==='Trick sackt') while(!T.matt(h,'laut')) T.uebt(h,'laut',true); if(n==='Streicheln'){{ m.geschmust(h); m.geschmust(h); }} if(n==='Wettkampf-Start'){{ while(K.starte(h)); }} if(n==='Pause nach dem Spaziergang') h.gassi={{bis:Date.now()+30*6e4,mal:1}}; if(n==='Tiefschlaf') h.schlaf={{seit:Date.now(),bis:Date.now()+12*6e4,von:0.2,wach:0}}; if(n==='nach dem Wecken wach') h.schlaf={{seit:0,bis:0,von:0,wach:Date.now()+4*6e4}}; if(n==='Röhre sackt') while(!R.mussSacken(h,'roehre')) R.lief(h,'roehre',true); if(n.startsWith('Spielzeug')) h.gespielt.fuchs=Date.now(); if(n==='Übelkeit'){{ h.zustand.magen=1; h.uebelBis=Date.now()+10*6e4; }} s.merke(); }}""")
            await js('ab=>{ __spiel.stand.speichere=()=>true; sessionStorage.uhr=ab*60000; }', ab); await neu(); ist=await js(f'async()=>{{ const {{T,m,K,R,h}}=await ({stelle})(); return !!({wahr}); }}'); ok(ist==soll, f'{name}: nach {ab} Minuten mit geschlossener App {"gesperrt" if ist else "frei"}')
        info[name]=f'{minuten} Min.'
    # ein alter Stand ohne Uhrzeit für die Pause (vor dem 29.12. abends) bekommt sie nachgetragen, Quatsch hält ihn nicht ewig auf
    r=await js("""async()=>{ const T=await import('./tricks.js'), j=Date.now(), f=t=>{ const h={training:T.trainingAus({laut:t})}; return [T.matt(h,'laut'),T.pause(h,'laut')]; }; return [f({k:.2,f:.125,am:j-30*6e4,n:7,gut:5}), f({k:.2,f:.5,am:j,n:4,gut:3}), f({k:.2,f:.1,am:j,bis:j+9e12,n:7,gut:5}), f({k:.2,f:.1,am:j-9*36e5,n:7,gut:5})]; }"""); ok(r==[[True,180],[False,0],[True,240],[False,0]], f'alte Stände: {r}')
    # zweimal offen: Das alte Fenster darf den neueren Stand nicht überschreiben und holt ihn sich, bevor es weitergeht
    await js('()=>{sessionStorage.uhr=0; __spiel.stand.haus.muenzen=100}'); await neu(); b=await pg.context.new_page(); await b.add_init_script('window.__halt=true'); await b.goto('http://page.test/'); await b.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await b.evaluate('()=>{const s=__spiel; s.stand.haus.muenzen=777; s.merke()}')
    q=[await js('()=>{const s=__spiel; s.stand.haus.muenzen=5; return s.merke()}'), await js('JSON.parse(localStorage.pawvale_haushalt).muenzen')]; ok(q==[False,777], f'altes Fenster überschreibt: {q}'); await b.close()
    async with pg.expect_navigation(): await js('()=>document.body.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))')
    await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); q=await js('[__spiel.stand.haus.muenzen,__spiel.merke()]'); ok(q==[777,True], f'altes Fenster holt den neuen Stand nicht: {q}'); ok(not f, f'{f[:3]}'); await br.close()
    return info, fehler

# Die Pokale: wann es sie gibt, dass sie bleiben, wie sie im Regal stehen und was beim Antippen kommt. Dazu die Rechnung, wie viele Tage jeder dauert
POKALRECHNUNG="""async()=>{ const T=await import('./tricks.js'), K=await import('./klassen.js'), P=await import('./pokale.js'), STD=3.6e6, D={sitz:3.2,pfote:3.8,platz:3.5,laut:2.7,drehen:2.3,verbeugung:3.3,tot:4.3,maennchen:3.9,rolle:3.4,finale:4.7,tanzen:5.6,bitte:4.4,schauspieler:5};
  function lauf(runden,gibt,saat){ let z=saat*7919+1; const w=()=>(z=z*48271%2147483647)/2147483647, haus={muenzen:0,pokale:{}}, h={name:'x',farbe:'gelb',werte:{lernfreude:5,gelassenheit:6},klassen:{},wettkampf:{starts:K.WETTKAMPF.vorrat,am:0},zustand:{bindung:.1,laune:.7,energie:1,fell:.1,glanz:0,hunger:0,durst:0,magen:0},schlaf:{bis:0},training:{}}, r={};
    for(let d=0;d<90;d++){ h.zustand.bindung=Math.min(1,h.zustand.bindung+.035*(1-.6*h.zustand.bindung)); for(const u of runden){ let t=(d*24+u)*STD, gab=0, l; const tag=d+1+(u-runden[0])/24, merk=n=>{ for(const id of n) r[id]??=tag; }; h.zustand.energie=1;
      while(h.zustand.energie>.3&&(l=T.offene(h).filter(q=>T.koennen(h,q)<.999&&!T.matt(h,q,t))).length){ const oben=Math.max(...l.map(q=>T.TRICKS[q].stufe)), id=l[0], v=T.versuch(h,id,w), q=T.uebt(h,id,v.klappt,t); t+=7000; if(v.klappt) T.belohnt(h,id,'lob',0,q.f); if(v.klappt&&gab<gibt&&q.f>.6&&T.TRICKS[id].stufe===oben){ T.belohnt(h,id,'keks',1,q.f); gab++; } }
      merk(P.zuHause(haus,h)); h.zustand.glanz=w()<.5?1:0; h.zustand.laune=.65+.25*w(); h.zustand.energie=1;
      while(K.starts(h,t)>=1){ const k=K.klasse(h); if(K.fehlt(h,k).length||K.vorrat(k).some(q=>T.koennen(h,q)<.5)) break; h.zustand.energie=1; K.starte(h,t); const pf=K.pflicht(k,w).map(id=>K.noteTrick(T.versuch(h,id,w),1.4+w()*1.7,w()<.03,w)), kuer=[], mal={}; let zeit=30;
        while(zeit>0){ const b=T.offene(h).filter(q=>T.koennen(h,q)>.3).map(q=>[q,[1,.35,.1,0][mal[q]||0]*[0,1,1.7,2.4,3.1][T.TRICKS[q].stufe]*T.chance(h,q)/D[q]]).sort((a,b)=>b[1]-a[1])[0]; if(!b||(zeit-=D[b[0]])<-1.5) break; const v=T.versuch(h,b[0],w); if(v.klappt) mal[v.id]=(mal[v.id]||0)+1; kuer.push(v); }
        const s=K.werten(h,{pflicht:pf,halten:w()<.12?.6:1,kuer},w).summe, e=K.abrechnen(haus,h,k,s,K.konkurrenz(k,h,w)); merk(P.nachWettkampf(haus,h,e,s)); } } } return r; }
  const aus={}; for(const [n,ru,g] of [['zweimal am Tag',[8,19],4],['einmal am Tag',[18],4]]){ const R=Array.from({length:40},(_,i)=>lauf(ru,g,i+1)); aus[n]=Object.fromEntries(Object.keys(P.POKALE).map(id=>{ const l=R.map(q=>q[id]??99).sort((a,b)=>a-b); return [id,Math.round(l[20]*10)/10]; })); } return aus; }"""
async def pokale(pg):
    fehler=[]; info={}; js=pg.evaluate
    def ok(b, t):
        if not b: fehler.append('Pokale: '+t)
    lauf=lambda n: js('n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60);}', n); merk=await js('JSON.stringify([__spiel.stand.haus.pokale,__spiel.stand.hund.training,__spiel.stand.hund.klassen,__spiel.stand.hund.zustand])')
    r=info['Tage']=await js(POKALRECHNUNG); a=r['zweimal am Tag']; ok(a['anfaenger']<=5 and [a[k] for k in ('anfaenger','offen','profi','meister','champion')]==sorted(a[k] for k in ('anfaenger','offen','profi','meister','champion')) and 15<=a['champion']<=27 and a['perfekt']>=9 and 28<=a['traum']<=60 and 20<=a['krone']<=45 and 28<=a['freunde']<=60, f'zu leicht oder zu schwer: {a}')
    # Regeln: nur Platz 1, jeder nur einmal, Traumnote und Krone nur bei den Champions. Alte Stände bekommen nach, was sie schon geschafft haben, Quatsch fliegt raus
    r=await js("""async()=>{ const P=await import('./pokale.js'), K=await import('./klassen.js'), h={name:'Bobby',klassen:{gehorsam:{k:4,champion:true,verteidigt:9}},zustand:{bindung:.99},training:{}}, u={pokale:{}}, w=(k,platz,s)=>P.nachWettkampf(u,h,{k,platz},s), a=[w(0,2,9.9),w(0,1,9.9),w(0,1,9.9),w(4,1,9.1),w(4,1,9.3)]; h.klassen.gehorsam.verteidigt=10; a.push(w(4,1,8.9)); a.push(P.zuHause(u,h)); h.zustand.bindung=1; a.push(P.zuHause(u,h),P.zuHause(u,h));
      const g=[], hh={name:'x',farbe:'gelb',klassen:{gehorsam:{k:4,s:0,champion:true,siege:3,starts:9}}}; for(let i=0;i<3;i++) K.abrechnen({muenzen:0},hh,4,i===1?1:9.9,[{name:'A',summe:5},{name:'B',summe:4},{name:'C',summe:3},{name:'D',summe:3}]); g.push(hh.klassen.gehorsam.verteidigt);
      const alt=k=>{ const q={pokale:null}; P.nachtragen(q,{name:'Bobby',klassen:{gehorsam:k}}); return Object.keys(q.pokale).join(); }; return {a, g, alt:[alt(undefined),alt({k:2}),alt({k:4}),alt({k:4,champion:true})], roh:[P.pokaleAus('x'),P.pokaleAus({profi:{am:9e15,hund:5},quatsch:{am:1}})].map(q=>q&&[Object.keys(q).join(),q.profi.am<=Date.now(),q.profi.hund])}; }""")
    ok(r=={'a':[[],['anfaenger'],[],['champion'],['traum'],['krone'],[],['freunde'],[]],'g':[2],'alt':['','anfaenger,offen','anfaenger,offen,profi,meister','anfaenger,offen,profi,meister,champion'],'roh':[None,['profi',True,'Welpe']]}, f'Regeln: {r}')
    # im Regal: leer, dann alle neun (tuerMenue.zu: beim Ton-Test rennt sie manchmal gegen die Haustür), jeder auf seinem Platz und in seinem Fach. Antippen zeigt das Schild, das nächste Tippen schließt es
    await js("()=>{const s=__spiel; s.tuerMenue.zu(); s.stand.haus.pokale={}; s.stand.hund.klassen={}; s.betrete('schlaf'); const p=s.zimmerAlle.schlaf.punkt(-1.0,-.3,2); Object.assign(s.ich,p); Object.assign(s.HUND,{ort:'wohnen',...s.zimmerAlle.wohnen.punkt(1,1,3),platz:null,y:.022}); s.hunde.mach('umschauen'); s.sicht.w=1.95; s.sicht.h=.34; s.sicht.d=3.2; s.ziel.set(s.ich.x,.8,s.ich.z)}"); await lauf(150)
    G='__spiel.moebel.alle.pokalregal.g'; wo="""id=>{const T=__THREE,g=__spiel.moebel.alle.pokalregal.g, q=g.children.find(c=>c.name==='pokal_'+id), v=(q??g).localToWorld(new T.Vector3(q?0:-.4,q?(id==='champion'?.2:.1):.45,0)).project(__kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}"""
    ok(await js(G+'.userData.pokale.da.length')==0, 'das Regal ist am Anfang nicht leer'); await pg.touchscreen.tap(*await js(wo,'nix')); ok(await js('document.getElementById("meldung").textContent')=='Noch keine Pokale' and not await pg.is_visible('#pokalschild'), 'leeres Regal antippen')
    await js("async()=>{const P=await import('./pokale.js'), h=__spiel.stand.haus.pokale; Object.keys(P.POKALE).forEach((id,i)=>h[id]={am:i?Date.now():0,hund:'Bobby'})}"); await lauf(5); await pg.wait_for_timeout(1500); await lauf(5)
    q=await js("""()=>{const T=__THREE,g=__spiel.moebel.alle.pokalregal.g, alt=g.matrixWorld.clone(), aus={}; const inv=g.matrixWorld.clone().invert(); for(const c of g.children) if(c.name.startsWith('pokal_')){ const b=new T.Box3().setFromObject(c), e=new T.Box3(); for(const x of [b.min.x,b.max.x]) for(const y of [b.min.y,b.max.y]) for(const z of [b.min.z,b.max.z]) e.expandByPoint(new T.Vector3(x,y,z).applyMatrix4(inv)); aus[c.name.slice(6)]=[e.min.x,e.max.x,e.min.y,e.max.y,e.min.z,e.max.z].map(v=>+v.toFixed(3)).concat(c.children.length); } return aus; }"""); info['Netze']=sum(v[6] for v in q.values()); ok(len(q)==9, f'nicht alle Pokale da: {list(q)}')
    l=sorted(q.items()); [ok(min(x[1],y[1])<=max(x[0],y[0]) or min(x[3],y[3])<=max(x[2],y[2]), f'{a} steckt in {b}') for i,(a,x) in enumerate(l) for b,y in l[i+1:]]
    for id,b in q.items(): ok(id=='champion' and b[2]>=0.744 or b[2]>=0.08 and b[3]<=0.375 or b[2]>=0.40 and b[3]<=0.698, f'{id} passt nicht in sein Fach: {b}'); ok(-0.73<b[0] and b[1]<0.73 and -0.17<b[4] and b[5]<0.21, f'{id} steht über: {b}')
    for id,t in (('perfekt','Goldener Welpe'),('champion','Champion-Pokal'),('anfaenger','Holzpokal')):
        p=await js(wo,id); await pg.touchscreen.tap(*p); await lauf(2); x=await pg.inner_text('#pokalschild'); ok(x.startswith(t) and 'mit Bobby' in x and ('202' in x)==(id!='anfaenger'), f'{id} antippen zeigt: {x!r}'); b=await js('()=>{const r=document.getElementById("pokalschild").getBoundingClientRect(); return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}'); ok(b, f'Schild von {id} ragt hinaus')
        await pg.wait_for_timeout(450)
    await pg.touchscreen.tap(330,700); ok(not await pg.is_visible('#pokalschild'), 'das Schild geht nicht weg')
    # zu Hause verdient: Meldung, gespeichert, nur einmal. Regal im Lager stört nicht
    await js("()=>{const s=__spiel; delete s.stand.haus.pokale.freunde; s.stand.hund.zustand.bindung=1; s.pokaleSchauen()}"); await lauf(3); ok('Beste Freunde' in await js('document.getElementById("meldung").textContent') and await js("!!__spiel.stand.haus.pokale.freunde&&__spiel.moebel.alle.pokalregal.g.userData.pokale.da.includes('freunde')"), 'Pokal zu Hause fehlt')
    await js("()=>{const s=__spiel,m=s.moebel,r=m.alle.pokalregal; window.__lg={...r.lage}; r.lage={lager:true}; m.setze(r); m.ordne(s.zimmerAlle.schlaf); delete s.stand.haus.pokale.freunde; s.pokaleSchauen()}"); await lauf(5); ok('im Schlafzimmer' not in await js('document.getElementById("meldung").textContent'), 'Meldung nennt das Schlafzimmer, obwohl das Regal im Lager ist'); await js("()=>{const s=__spiel,m=s.moebel,r=m.alle.pokalregal; r.lage=__lg; m.setze(r); m.ordne(s.zimmerAlle.schlaf)}"); await lauf(5)
    # nach dem Wettkampf steht er auf der Karte, und die passt auch auf ein kleines Handy
    await js("""()=>{const s=__spiel,h=s.stand.hund; s.stand.haus.pokale={}; for(const id of ['sitz','pfote','platz','laut','drehen','verbeugung','tot','maennchen','rolle','finale','tanzen','bitte','schauspieler']) h.training[id]={k:1,f:1,am:0,bis:0,n:9,gut:9}; h.klassen={gehorsam:{k:0,p:0,champion:false,siege:0,starts:0}}; h.wettkampf={starts:3,am:0}; Object.assign(h.zustand,{energie:.95,laune:.8,hunger:.1,durst:.1,magen:0,fell:.1,bindung:.6}); s.betrete('wohnen'); s.hunde.mach('umschauen'); s.wett.los(0)}""")
    for i in range(400):
        st=await js(WETTLAUF,[1,'gut'])
        if st=='noten': break
    await js(WETTLAUF,[6,'gut']); await js('()=>document.querySelector("#wettunten [data-tun]")?.click()')
    for i in range(200):
        st=await js(WETTLAUF,[0.5,'gut'])
        if st=='karte': break
        await pg.wait_for_timeout(60)
    await js(WETTLAUF,[1,'gut']); await pg.wait_for_timeout(300); q=await js("()=>{const k=document.getElementById('wettkarte'), p=k.querySelector('.aufstieg.pokal'); return [__spiel.wett.ergebnis.platz,p?.innerText,p?.querySelector('img').src.length>4000,Object.keys(__spiel.stand.haus.pokale).join()]}"); info['Platz']=q[0]; ok(q[0]!=1 or q[1] and 'Holzpokal' in q[1] and q[2] and 'anfaenger' in q[3], f'Karte nach dem Sieg: {q}')
    for g in ((390,780),(360,600),(844,390)): await pg.set_viewport_size({'width':g[0],'height':g[1]}); await pg.wait_for_timeout(120); b=await js("()=>{const k=document.getElementById('wettkarte').getBoundingClientRect(); return k.left>=0&&k.top>=0&&k.right<=innerWidth&&k.bottom<=innerHeight}"); ok(b, f'Karte passt nicht auf {g}')
    await pg.set_viewport_size({'width':390,'height':780}); await js('()=>document.querySelector("#wettkarte [data-tun]").click()'); await js(WETTLAUF,[2,'gut'])
    await js("a=>{const s=__spiel,[p,t,k,z]=JSON.parse(a), h=s.stand.hund; s.stand.haus.pokale=p??{}; for(const q in h.training) delete h.training[q]; Object.assign(h.training,t); h.klassen=k; Object.assign(h.zustand,z); h.wettkampf={starts:3,am:0}; s.merke()}",merk); await lauf(5)
    return info, fehler

# Passt jeder Text in sein Kästchen? Jede Zeile muss in jeder sichtbaren Fläche um sie herum liegen und auf dem Bildschirm, zwei Zeilen dürfen nicht aufeinander liegen. Was man scrollen kann, darf hinausragen
TEXTPASST="""()=>{ const aus=[], zeilen=[], st=document.head.appendChild(document.createElement('style')), sicht=e=>{ for(let x=e;x;x=x.parentElement){ const c=getComputedStyle(x); if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05) return false; } return true; }, g=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT), oben=(x,y)=>document.elementFromPoint(x,y), kurz=t=>t.trim().replace(/\\s+/g,' ').slice(0,34);
  st.textContent='*{pointer-events:auto!important}'; const name=e=>{ let t=''; for(let x=e;x&&x!==document.body;x=x.parentElement) if(x.id){ t='#'+x.id; break; } return t+' '+e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''); };
  for(let n;n=g.nextNode();){ const e=n.parentElement; if(!n.data.trim()||e.closest('script,style,svg,#start')||e.closest('details:not([open])')&&!e.closest('summary')||!sicht(e)) continue; const R=document.createRange(); R.selectNodeContents(n); const z=[...R.getClientRects()].filter(q=>q.width>1&&q.height>1); if(!z.length) continue;
    let bx=true, by=true, raus=false, feld={l:-1e9,r:1e9,t:-1e9,b:1e9}; const hoch=parseFloat(getComputedStyle(e).fontSize);      // Schriftkästen sind höher als die Buchstaben: oben und unten ein Stück abziehen
    const t={l:Math.min(...z.map(q=>q.left)), r:Math.max(...z.map(q=>q.right)), t:Math.min(...z.map(q=>(q.top+q.bottom)/2-hoch*.42)), b:Math.max(...z.map(q=>(q.top+q.bottom)/2+hoch*.42))};
    for(let x=e;x&&x!==document.documentElement;x=x.parentElement){ const c=getComputedStyle(x), q=x.getBoundingClientRect(), flaeche=c.backgroundImage!=='none'||!/, 0\\)$|transparent/.test(c.backgroundColor)||parseFloat(c.borderTopWidth)>0&&c.borderTopStyle!=='none', rx=/auto|scroll/.test(c.overflowX)&&x.scrollWidth>x.clientWidth+1, ry=/auto|scroll/.test(c.overflowY)&&x.scrollHeight>x.clientHeight+1, zu=c.overflowX==='hidden'||c.overflowY==='hidden';
      if(x===e&&c.textOverflow==='ellipsis'&&x.scrollWidth>x.clientWidth+1) { aus.push(`${name(e)}: „${kurz(n.data)}“ ist abgeschnitten`); raus=true; break; }
      if((flaeche||zu)&&q.width&&c.display!=='inline'){ const w=[]; if(bx&&t.l<q.left-1) w.push('links '+Math.round(q.left-t.l)); if(bx&&t.r>q.right+1) w.push('rechts '+Math.round(t.r-q.right)); if(by&&t.t<q.top-1) w.push('oben '+Math.round(q.top-t.t)); if(by&&t.b>q.bottom+1) w.push('unten '+Math.round(t.b-q.bottom)); if(w.length&&!rx&&!ry){ aus.push(`${name(x)}: „${kurz(n.data)}“ ragt hinaus (${w.join(', ')} px)`); raus=true; break; } }
      if(rx){ bx=false; feld.l=Math.max(feld.l,q.left); feld.r=Math.min(feld.r,q.right); } if(ry){ by=false; feld.t=Math.max(feld.t,q.top); feld.b=Math.min(feld.b,q.bottom); } if(c.position==='fixed') break; }
    if(raus) continue; if(bx&&(t.l<-1||t.r>innerWidth+1)||by&&(t.t<-1||t.b>innerHeight+1)) aus.push(`${name(e)}: „${kurz(n.data)}“ ragt aus dem Bild`);
    for(const q of z){ const m=(q.top+q.bottom)/2, k={l:Math.max(q.left,feld.l),r:Math.min(q.right,feld.r),t:Math.max(m-hoch*.36,feld.t),b:Math.min(m+hoch*.36,feld.b),e,n}; if(k.r-k.l>2&&k.b-k.t>2){ const da=o=>o&&(o===e||o.contains(e)||e.contains(o)), o=oben((k.l+k.r)/2,(k.t+k.b)/2), R_=[k.l+2,(k.l+k.r)/2,k.r-2].map(x=>oben(x,(k.t+k.b)/2)), zu=R_.find(o=>o&&!da(o)&&sicht(o)), M='#kiste,#laden,#pfoten,#lager,#tasche,#hilfe,#tuer,#taufe,#wettkarte,#wettfrage', m2=zu?.closest(M);
      if(zu&&R_.some(da)&&!(m2&&!m2.contains(e))) aus.push(`${name(e)}: „${kurz(n.data)}“ ist halb verdeckt von ${name(zu)}`); if(da(o)) zeilen.push(k); } } }      // eine offene Karte darf verdecken, was hinter ihr liegt
  for(let i=0;i<zeilen.length;i++) for(let j=i+1;j<zeilen.length;j++){ const a=zeilen[i], b=zeilen[j]; if(a.n===b.n) continue; const x=Math.min(a.r,b.r)-Math.max(a.l,b.l), y=Math.min(a.b,b.b)-Math.max(a.t,b.t); if(x>2&&y>2) aus.push(`${name(a.e)}: „${kurz(a.n.data)}“ liegt auf „${kurz(b.n.data)}“`); }
  const S=['#wo','#meldung','#pokalschild','#muenzen','#taschenknopf','#pinselknopf','#pfotenknopf','#hundmenu','#napfmenu','#radiomenu','#wettraus','#trickname','#trickhappen','#trickreihe','#wettoben>*','#wettlob','#wettunten>*','#herz'].flatMap(q=>[...document.querySelectorAll(q)]).filter(sicht).map(e=>[e,e.getBoundingClientRect()]).filter(([,q])=>q.width>4&&q.height>4);      // was frei im Bild schwebt, liegt nicht aufeinander
  for(let i=0;i<S.length;i++) for(let j=i+1;j<S.length;j++){ const [e,a]=S[i],[f,b]=S[j], l=Math.max(a.left,b.left), r=Math.min(a.right,b.right), t=Math.max(a.top,b.top), u=Math.min(a.bottom,b.bottom); if(r-l<4||u-t<4||e.contains(f)||f.contains(e)) continue; const o=oben((l+r)/2,(t+u)/2); if(o&&(e.contains(o)||f.contains(o))) aus.push(`${name(e)} liegt auf ${name(f)}`); }
  st.remove(); return [...new Set(aus)]; }"""
GROESSEN=[(320,568),(360,640),(393,852),(640,360),(852,393)]
async def passt(pg):      # alle Menüs auf fünf Bildschirmgrößen, mit langem Hundenamen und vielen Münzen
    fehler=[]; info={'geprüft':0}; js=pg.evaluate; alt=pg.viewport_size; merk=await js('JSON.stringify([__spiel.stand.haus,__spiel.stand.hund])'); wo={}
    lauf=lambda n: js('n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60);}', n)
    async def schau(was,vor=None):
        for g in GROESSEN:
            await pg.set_viewport_size({'width':g[0],'height':g[1]}); await pg.wait_for_timeout(60)
            if vor: await js(vor)
            await pg.wait_for_timeout(380); info['geprüft']+=1
            for t in await js(TEXTPASST): wo.setdefault(was+' '+t.split(' (')[0],[]).append(f'{g[0]}x{g[1]}'+(' ('+t.split(' (')[1] if ' (' in t else ''))
    ZU="""()=>{ const s=__spiel; s.tuerMenue.zu(); s.laden.zu?.(); s.radioWahl.zu(); s.napfWahl.zu(); s.spielzeug.schliesse(); for(const i of ['kiste','laden','pfoten','lager','tasche','hilfe','tuer','taufe','hundmenu','napfmenu','radiomenu','pokalschild','umkleide']) document.getElementById(i).hidden=true; if(s.pinsel.an) document.getElementById('pinselfertig').click(); }"""
    await js("""async()=>{ const s=__spiel, h=s.stand.hund, H=s.stand.haus, W=await import('./waren.js'), T=await import('./tricks.js'), P=await import('./pokale.js'); h.name='Prinzessin Wilma'; H.muenzen=128450; for(const f in H.inventar) for(const id in W.FAECHER?.[f]?.waren??{}) if(!W.FAECHER[f].waren[id].bald) { const l=H.inventar[f]; if(Array.isArray(l)){ if(!l.includes(id)) l.push(id); s.spielzeug.dazu(id); } else l[id]=W.FAECHER[f].waren[id].einmal?1:99; } H.tasche={keks:4,lachs:2}; for(const id in T.TRICKS) h.training[id]={k:1,f:1,am:0,bis:0,n:9,gut:9}; h.klassen={gehorsam:{k:4,p:0,champion:true,siege:3,starts:9,verteidigt:1,zuletzt:[]}}; h.wettkampf={starts:1,am:Date.now()-36e5}; Object.assign(h.zustand,{energie:.9,laune:.8,hunger:.1,durst:.1,magen:0,fell:.1,bindung:.6}); H.pokale=Object.fromEntries(Object.keys(P.POKALE).map(id=>[id,{am:Date.UTC(2026,8,28),hund:h.name}])); s.betrete('wohnen'); Object.assign(s.HUND,{ort:'wohnen',...s.zimmerAlle.wohnen.punkt(0,0,3),platz:null,y:.022}); s.zimmerAlle.wohnen.haus.add(s.welpe.objekt); s.hunde.mach('umschauen'); }"""); await lauf(30); await js(ZU)
    # oben im Bild: die längsten Meldungen
    for t in ['Hier ist kein Platz dafür. Räum erst etwas weg 🐾','Dein Welpe ist gerade im Schlafzimmer 🐾','Prinzessin Wilma ist zu müde zum Trainieren']: await js('t=>{const w=document.getElementById("wo"), m=document.getElementById("meldung"); w.hidden=false; w.textContent="🐾 wartet am Futternapf im Schlafzimmer"; window.__mt??=setInterval(()=>{ if(window.__mtext){ m.textContent=__mtext; m.style.opacity=1; } },40); window.__mtext=t}',t); await schau('Meldung')
    await js('()=>{window.__mtext=""; clearInterval(__mt); delete window.__mt; document.getElementById("meldung").style.opacity=0}')
    for f in ('futter','leckerli','spielzeug','pflege','deko'): await js(ZU); await js('f=>__spiel.laden.oeffne(f)',f); await schau('Katalog')
    await js(ZU); await js('()=>__spiel.spielzeug.oeffne()'); await schau('Kiste'); await js("()=>{const s=__spiel.spielzeug; s.schliesse(); for(const [id,w] of [['ball','raum'],['tau','maul']]) Object.assign(s.D[id],{wo:w,ort:'schlaf'}); s.oeffne()}"); await schau('Kiste'); await js("()=>{const s=__spiel.spielzeug; s.schliesse(); for(const id of ['ball','tau']) s.D[id].wo='kiste'}")
    await js(ZU); await js('()=>__spiel.schrankWahl.oeffne()'); await schau('Kleiderschrank')
    await js(ZU); await js("()=>{__spiel.radioWahl.oeffne()}"); await schau('Radio','()=>{window.__ohneBild=1; __spiel.bildschritt(1/60)}')
    await js(ZU); await js("()=>document.getElementById('pfotenknopf').click()"); await schau('Pfoten'); await js("()=>{document.getElementById('spielstand').open=true; const f=document.getElementById('frage'); f.hidden=false; f.querySelector('p').textContent='Stand von Prinzessin Wilma vom 28. September 2026, 22:45 Uhr, einspielen? Dein jetziger Stand ist dann weg.'}"); await schau('Pfoten, Spielstand'); await js("()=>{document.getElementById('frage').hidden=true; document.getElementById('stift').click()}"); await schau('Pfoten, Name'); await js("()=>{const f=document.getElementById('namefeld'); f.blur()}")
    await js(ZU); await js("()=>document.getElementById('taschenknopf').click()"); await schau('Tasche')
    await js(ZU); await js("()=>{document.getElementById('hilfeknopf').click(); }"); await schau('Hilfe'); n=await js("document.querySelectorAll('#hilfeliste details').length")
    for i in range(n): await js("i=>{document.querySelectorAll('#hilfeliste details').forEach((d,j)=>d.open=i===j)}",i); await schau('Hilfe')
    await js(ZU); await js("()=>{document.getElementById('taufe').hidden=false}"); await schau('Taufe'); await js(ZU)
    await js("()=>{ __spiel.tuerMenue.oeffne('gassi'); const Z=__spiel.plan.zeichnung; for(const [x,y] of [[126,206],[64,186],[56,130]]) Z.zieh({x,y}); __spiel.plan.male(); }"); await schau('Haustür, Spaziergang'); await js("()=>{const h=__spiel.stand.hund; h.gassi.bis=Date.now()+27*6e4; __spiel.plan.male()}"); await schau('Haustür, Spaziergang, Pause'); await js("()=>{__spiel.stand.hund.gassi.bis=0}")
    for i in range(5): await js('()=>__spiel.tuerMenue.oeffne("wett")'); await js('i=>document.querySelector(`#tuerkarte [data-klasse="${i}"]`)?.click()',i); await schau('Haustür')
    await js("()=>{const h=__spiel.stand.hund; h.klassen={}; for(const q in h.training) delete h.training[q]; h.wettkampf={starts:0,am:Date.now()-1e6}; __spiel.tuerMenue.zu(); __spiel.tuerMenue.oeffne('wett')}"); await schau('Haustür, keine Starts'); await js("()=>{const h=__spiel.stand.hund; h.wettkampf={starts:3,am:0}; __spiel.tuerMenue.zu(); __spiel.tuerMenue.oeffne('wett')}"); await schau('Haustür, noch üben')
    # draußen: Karte oben, Name eines Nachbarn, Aufhören-Frage, Spielwiese mit drei Spielsachen, die Karte am Ende, Freunde-Liste
    BILD1='()=>{window.__ohneBild=1; __spiel.bildschritt(1/60)}'
    await js(ZU); n=await js("async P=>{const s=__spiel,h=s.stand.hund,G=await import('./gassi.js'); Object.assign(h.zustand,{energie:1,laune:.8,hunger:.1,durst:.1,magen:0,fell:.1}); h.schlaf.bis=0; h.gassi.bis=0; s.stand.haus.beutel=['schallplatte','leuchtscheibe','prisma']; s.stand.haus.wiese={tag:'',wer:[]}; const Z=G.zeichnung(G.reichweite(h)); for(const [x,y] of P) Z.zieh({x,y}); window.__ohneBild=1; s.gassi.los(Z.ganz); for(let i=0;i<80;i++) s.bildschritt(1/60); s.gassi.liste.length=0; return s.gassi.laeuft}",[[126,206],[92,194],[62,186]])
    if n:
        await schau('Spaziergang',BILD1); await js("()=>document.getElementById('gassiraus').click()"); await schau('Spaziergang, aufhören?',BILD1); await js("()=>document.getElementById('gassifrage').hidden=true")
        for i in range(120):
            if await js("__spiel.gassi.stand==='wiese'"): break
            await js("()=>{const s=__spiel; window.__ohneBild=1; if(!s.gassi.gaeste.length) return; s.joy.y=-1; for(let i=0;i<60;i++) s.bildschritt(1/60); s.joy.y=0}"); await pg.wait_for_timeout(30)
        else: fehler.append('Passt: kommt nicht auf die Spielwiese')
        await lauf(200); await js("async()=>{const K=await import('./klassen.js'), n=K.NACHBARN.map(n=>n.name).sort((a,b)=>b.length-a.length); [...document.querySelectorAll('#wiesenhunde small')].forEach((e,i)=>e.textContent=n[i])}"); await schau('Spielwiese',BILD1); await lauf(700); await schau('Spielwiese',BILD1)
        await js("()=>{const f=__spiel.stand.hund.freunde; let i=0; for(const n in f) f[n].p=[1,.7,.35][i++%3]; __spiel.gassi.wiese.hinaus()}"); await lauf(600); await js("async()=>{const G=await import('./gassi.js'),g=__spiel.gassi; Object.assign(g.sie,G.stelle(g.weg,g.weg.n-3,0),{s:g.weg.n-3})}")
        for i in range(20):
            await js("()=>{const s=__spiel; s.joy.y=-1; for(let i=0;i<30;i++) s.bildschritt(1/60); s.joy.y=0}")
            if await js("!document.getElementById('gassiende').hidden"): await schau('Spaziergang, Karte am Ende',BILD1); break
        else: fehler.append('Passt: die Karte am Ende kommt nicht')
        await js("()=>document.querySelector('#gassiende .weiter')?.click()"); await lauf(120)
        await js(ZU); await js("async()=>{const K=await import('./klassen.js'), f=__spiel.stand.hund.freunde; K.NACHBARN.slice(0,14).forEach((n,i)=>f[n.name]={p:[1,.7,.35,.1][i%4],tag:'',heute:0}); document.getElementById('pfotenknopf').click()}"); await schau('Pfoten mit Freunden'); await js("()=>{const d=document.getElementById('freunde'); if('open' in d) d.open=true; else d.querySelector('details,summary')?.click?.()}"); await schau('Pfoten mit Freunden')
    else: fehler.append('Passt: der Spaziergang geht nicht los')
    # Pinsel: Lager mit allem, was hineinpasst, und das ausgewählte Stück mit dem längsten Namen
    await js(ZU); await js("()=>{const s=__spiel,m=s.moebel; window.__lagen=JSON.stringify(Object.fromEntries(Object.entries(m.alle).map(([k,q])=>[k,q.lage]))); for(const id in m.alle){ const q=m.alle[id]; if(!q.lage.auf&&!q.lage.lager&&q.d.koerper){ q.lage={lager:true}; m.setze(q); } } s.betrete('wohnen'); document.getElementById('pinselknopf').click()}"); await lauf(20); await schau('Pinsel'); await js("()=>document.getElementById('lagerknopf').click()"); await schau('Lager'); await js("()=>{document.querySelector('#lager [data-zu]').click(); const a=document.getElementById('auswahl'); document.getElementById('leer').hidden=true; a.hidden=false; a.querySelector('b').textContent=Object.values(__spiel.moebel.alle).map(q=>q.name).sort((a,b)=>b.length-a.length)[0]}"); await schau('Pinsel, Auswahl')
    await js("()=>{document.getElementById('auswahl').hidden=true; document.getElementById('leer').hidden=false; document.getElementById('pinselfertig').click(); const s=__spiel,m=s.moebel,l=JSON.parse(__lagen); for(const k in l){ m.alle[k].lage=l[k]; m.setze(m.alle[k]); } for(const z of Object.values(s.zimmerAlle)) m.ordne(z)}"); await lauf(20)
    await js("()=>{const s=__spiel; s.betrete('schlaf'); Object.assign(s.ich,s.zimmerAlle.schlaf.punkt(-1.0,-.3,2)); s.sicht.w=1.95; s.sicht.h=.34; s.sicht.d=3.2; s.ziel.set(s.ich.x,.8,s.ich.z)}"); await lauf(100)
    for id in ('anfaenger','champion','traum','krone','freunde'): await js('id=>__spiel.zeigPokal(id)',id); await schau('Pokalschild','()=>{window.__ohneBild=1; __spiel.bildschritt(1/60)}')
    # Trainieren, dann ein ganzer Wettkampf mit Sieg, Pokal und Aufstieg
    await js(ZU); await js("async()=>{ const s=__spiel,h=s.stand.hund,T=await import('./tricks.js'); s.betrete('wohnen'); Object.assign(s.ich,s.zimmerAlle.wohnen.punkt(.6,.8,3)); Object.assign(s.HUND,{ort:'wohnen',...s.zimmerAlle.wohnen.punkt(0,0,3),platz:null,y:.022}); s.hunde.mach('umschauen'); for(const id in T.TRICKS) h.training[id]={k:1,f:1,am:Date.now(),bis:id==='sitz'?0:Date.now()+2.8*36e5,n:9,gut:9}; s.trainieren(); }"); await lauf(600)
    if await js('!!__spiel.training?.phase'): await js("()=>document.querySelector('#trickreihe [data-trick=schauspieler]')?.click()"); await schau('Trainieren','()=>{window.__ohneBild=1; __spiel.bildschritt(1/60)}')
    else: fehler.append('Passt: Trainieren ging nicht auf')
    await js("()=>{const s=__spiel,h=s.stand.hund; s.betrete('wohnen'); s.stand.haus.pokale={}; for(const id in h.training) Object.assign(h.training[id],{bis:0,am:0}); h.klassen={gehorsam:{k:3,p:26,champion:false,siege:0,starts:3,zuletzt:[]}}; h.wettkampf={starts:3,am:0}; Object.assign(h.zustand,{energie:.95,laune:.9}); s.hunde.mach('umschauen'); s.wett.los(3)}"); war=set()
    for i in range(900):
        st=await js(WETTLAUF,[0.4,'gut']); q=await js("()=>__spiel.wett.stand+(document.querySelector('#wettoben')?.innerText.replace(/[0-9]/g,'').slice(0,12)??'')")
        if q not in war and len(war)<40: war.add(q); await schau('Wettkampf '+st)
        if st=='noten' and 'Gesamt' in await js("document.querySelector('#wettoben').innerText"): await js('()=>document.querySelector("#wettunten [data-tun]")?.click()')
        if st=='karte': break
    else: fehler.append('Passt: der Wettkampf kommt nicht zur Karte')
    info['Wettkampf-Bilder']=len(war); await js("()=>{for(const b of document.querySelectorAll('#wettkarte h2,#wettkarte li b')) b.textContent='Prinzessin Wilma'}"); await schau('Karte'); await js("()=>{document.getElementById('wettfrage').hidden=false}"); await schau('Aufhören?'); await js("()=>{document.getElementById('wettfrage').hidden=true; document.querySelector('#wettkarte [data-tun]').click()}"); await js(WETTLAUF,[2,'gut'])
    await pg.set_viewport_size(alt); await js("a=>{const s=__spiel,[H,h]=JSON.parse(a), voll=(z,q)=>{ for(const k in z) if(!(k in q)) delete z[k]; for(const k in q) if(z[k]&&q[k]&&typeof q[k]==='object'&&!Array.isArray(q[k])) voll(z[k],q[k]); else z[k]=q[k]; }; voll(s.stand.haus,H); voll(s.stand.hund,h); s.merke()}",merk); await lauf(5)
    for k,v in wo.items(): fehler.append(f'Passt nicht: {k}: {", ".join(dict.fromkeys(v))}')
    return info, fehler

async def main():
    async with async_playwright() as p:
        br, pg, fehler = await starte(p)
        if 'bilder' not in sys.argv: await taufen(pg, 'Testwelpe')
        await pg.evaluate(BLEIB)
        for i in json.loads((W/'manifest.webmanifest').read_text())['icons']:
            if not (W/i['src']).is_file(): fehler.append('Icon fehlt: '+i['src'])
        if 'bilder' in sys.argv:
            (W/'tools'/'bilder').mkdir(exist_ok=True)
            for r in ['wohnen','kueche','bad','schlaf']: (W/'tools'/'bilder'/f'{r}.png').write_bytes(png(await pg.evaluate(BILD, r)))
            aus = {'bilder':'tools/bilder/', 'fehler':fehler}
        elif 'hunde' in sys.argv: info, f2 = await hunde(p, TEXTPASST, GROESSEN); aus = {'hunde':info, 'fehler':f2+fehler}
        elif 'spielzeug' in sys.argv: info, f2 = await spielsachen(p); aus = {'spielzeug':info, 'fehler':f2+fehler}
        elif 'spaziergang' in sys.argv: info, f2 = await spaziergang(p, TEXTPASST, GROESSEN); aus = {'spaziergang':info, 'fehler':f2+fehler}
        elif 'deko' in sys.argv: info, f2 = await deko(p); aus = {'deko':info, 'fehler':f2+fehler}
        elif 'umkleide' in sys.argv: info, f2 = await umkleide(p); aus = {'umkleide':info, 'fehler':f2+fehler}
        elif 'sofas' in sys.argv: info, f2 = await sofas(p); aus = {'sofas':info, 'fehler':f2+fehler}
        elif 'pokale' in sys.argv: info, f2 = await pokale(pg); aus = {'pokale':info, 'fehler':f2+fehler}
        elif 'passt' in sys.argv: info, f2 = await passt(pg); aus = {'passt':info, 'fehler':f2+fehler}
        elif 'warten' in sys.argv: info, f2 = await warten(p); aus = {'warten':info, 'fehler':f2+fehler}
        elif 'start' in sys.argv: info, f2 = await ladebild(p); aus = {'start':info, 'fehler':f2+fehler}
        elif 'umstellen' in sys.argv: await pg.evaluate(ZIMMER); info, f2 = await pg.evaluate(UMSTELLEN); aus = {'umstellen':info, 'fehler':f2+await pinseln(pg)+fehler}
        elif 'streicheln' in sys.argv: info, f2 = await streicheln(pg); aus = {'streicheln':info, 'fehler':f2+fehler}
        elif 'leckerli' in sys.argv: info, f2 = await leckerli(pg); aus = {'leckerli':info, 'fehler':f2+fehler}
        elif 'buersten' in sys.argv: info, f2 = await buersten(pg); aus = {'buersten':info, 'fehler':f2+fehler}
        elif 'tricks' in sys.argv: info, f2 = await tricks(pg); aus = {'tricks':info, 'fehler':f2+fehler}
        elif 'wettkampf' in sys.argv: info, f2 = await wettkampf(pg); aus = {'wettkampf':info, 'fehler':f2+fehler}
        elif 'toene' in sys.argv: info, f2 = await toene(pg); aus = {'toene':info, 'fehler':f2+fehler}
        elif 'baden' in sys.argv: info, f2 = await baden(pg); aus = {'baden':info, 'fehler':f2+fehler}
        elif 'laden' in sys.argv: info, f2 = await laden(pg); aus = {**info, 'fehler':f2+fehler}
        elif 'finger' in sys.argv: info, f2 = await beruehrung(pg); i2, f3 = await gegenlaufen(pg); aus = {'finger':info, 'gegen den Hund':i2, 'fehler':f2+f3+fehler}
        else:
            aus = await pg.evaluate(PRUEF); aus['finger'], f2 = await beruehrung(pg); aus['gegen den Hund'], f6 = await gegenlaufen(pg); aus['streicheln'], f5 = await streicheln(pg); aus['laden'], f7 = await laden(pg); aus['leckerli'], f8 = await leckerli(pg); aus['baden'], f9 = await baden(pg); aus['buersten'], f10 = await buersten(pg); aus['tricks'], f11 = await tricks(pg); aus['wettkampf'], f12 = await wettkampf(pg); aus['toene'], f13 = await toene(pg); aus['pokale'], f16 = await pokale(pg); aus['passt'], f17 = await passt(pg); aus['umstellen'], f4 = await pg.evaluate(UMSTELLEN); f4 += await pinseln(pg); f3 = await speichern(pg); aus['start'], f14 = await ladebild(p); aus['warten'], f15 = await warten(p); aus['hunde'], f18 = await hunde(p, TEXTPASST, GROESSEN); aus['spielzeug'], f19 = await spielsachen(p); aus['sofas'], f20 = await sofas(p); aus['deko'], f21 = await deko(p); aus['umkleide'], f22 = await umkleide(p); aus['spaziergang'], f23 = await spaziergang(p, TEXTPASST, GROESSEN); aus['fehler'] = aus.pop('fehler') + f23 + f18 + f19 + f20 + f21 + f22 + f14 + f15 + f16 + f17 + f2 + f6 + f5 + f7 + f8 + f9 + f10 + f11 + f12 + f13 + f4 + f3 + fehler
        for k,v in aus.items(): print(k+':', v)
        await br.close()
if __name__=="__main__": asyncio.run(main())
