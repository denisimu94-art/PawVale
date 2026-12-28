# Prüft PawVale ohne Bildschirm.  python3 tools/pruefen.py          Türen, Knöpfe, Spielzeug, Eigenleben, Zufallslauf
#                                 python3 tools/pruefen.py bilder   Übersichtsbild je Zimmer nach tools/bilder/
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
from browser import starte, png, W

PRUEF = '''async()=>{const s=__spiel; window.__ohneBild=1; const aus={tueren:[],verhalten:{},spielzeug:[],leben:{},fehler:[]}, f=x=>{ if(aus.fehler.length<40) aus.fehler.push(x) }; let z=11;
 const zuf=()=>(z=z*16807%2147483647)/2147483647, k=(c,t)=>dispatchEvent(new KeyboardEvent(t,{code:c})), V=new __THREE.Vector3(), H=s.HUND;
 for(const r of ['wohnen','kueche','schlaf','bad']) { s.baue(r); s.lichtFertig(s.zimmerAlle[r]); }
 const innen=(r,p,m=0)=>s.zimmerAlle[r].hindernisse.some(h=>h.r!==undefined?Math.hypot(p.x-h.x,p.z-h.z)<h.r+m:p.x>h.x0-m&&p.x<h.x1+m&&p.z>h.z0-m&&p.z<h.z1+m);
 let wo='', lx=H.x, lz=H.z, lo=H.ort;
 const lauf=n=>{for(let i=0;i<n;i++){ s.bildschritt(1/60); if(!isFinite(H.x+H.y+H.z+H.w+s.ich.x+s.ich.z)) { f('NaN bei '+s.hunde.name); return; }
   if(innen(s.ort,s.ich)) f('Figur in Möbeln: '+s.ort+' '+s.ich.x.toFixed(2)+' '+s.ich.z.toFixed(2)+' '+wo); if(!H.platz&&H.y<0.03&&innen(H.ort,H,-0.02)) f('Hund in Möbeln: '+H.ort+' bei '+s.hunde.name);
   const d=Math.hypot(H.x-lx,H.z-lz); if(H.ort===lo&&d>0.12) f('Hund springt '+d.toFixed(2)+' bei '+s.hunde.name); lx=H.x; lz=H.z; lo=H.ort;
   if(i%6===0){ s.welpe.objekt.updateMatrixWorld(true); for(const b of ['vpfoteL','vpfoteR','hpfoteL','hpfoteR']){ const y=s.welpe.K[b].getWorldPosition(V).y-H.y; if(y<-0.03) f('Pfote unter dem Boden '+y.toFixed(3)+' bei '+s.hunde.name); } for(const b in s.welpe.K){ const q=s.welpe.K[b].rotation; if(!isFinite(q.x+q.y+q.z)) { f('Knochen NaN '+b+' bei '+s.hunde.name); return; } } } }};
 wo='Türen';
 for(const r of Object.keys(s.zimmerAlle)) for(const t of s.zimmerAlle[r].tueren){ s.betrete(r); const [nx,nz]=t.n; s.ich.x=t.x-nx*1.4; s.ich.z=t.z-nz*1.4; s.sicht.w=Math.atan2(-nx,-nz); k('KeyW','keydown'); let j=0; while(s.ort===r&&j<240){lauf(1);j++} lauf(60); k('KeyW','keyup'); lauf(8); aus.tueren.push(r+'->'+s.ort); if(s.ort!==t.nach) f('Tür '+r+'->'+t.nach+' geht nicht'); }
 wo='Verhalten'; // jedes Verhalten in jedem Zimmer
 for(const r of Object.keys(s.zimmerAlle)){ s.betrete(r); const sp=s.zimmerAlle[r].spawns?.kueche||s.zimmerAlle[r].spawn; s.ich.x=sp.x; s.ich.z=sp.z; lauf(5);
   for(const v of ['umschauen','sitzen','schnueffeln','schuetteln','strecken','schwanzjagen','flitzen','ausruhen','schlafen','trinken','fressen','zuDir','folgen','fenster']){ if(['trinken','fressen'].includes(v)&&r!=='wohnen'&&r!=='bad') continue; s.hunde.mach(v); let n=0; lauf(1); while(s.hunde.name===v&&n<60*110){ lauf(20); n+=20; } (aus.verhalten[v]??=[]).push(Math.round(n/60)); if(n>=60*110) f(v+' hört nicht auf in '+r); } }
 wo='Knöpfe'; // keine Knopfspalte mehr: Rufen liegt im Pfoten-Menü, Sitz und Pfote im Hund-Menü
 if(document.getElementById('stick')) f('Joystick ist noch da'); if(document.getElementById('tun')) f('Knopfspalte ist noch da');
 for(const r of Object.keys(s.zimmerAlle)){ s.betrete(r); lauf(5); document.getElementById('pfotenknopf').click(); document.getElementById('rufen').click(); if(!document.getElementById('pfoten').hidden) f('Pfoten-Menü bleibt nach Rufen offen');
   for(let n=0;n<900&&!(s.hunde.da&&Math.hypot(s.ich.x-H.x,s.ich.z-H.z)<1.6);n+=20) lauf(20);      // nach ein paar Sekunden bei dir darf er wieder losziehen
   if(!s.hunde.da){ f('Rufen klappt nicht in '+r+' '+[s.hunde.name,H.ort,H.x.toFixed(2),H.z.toFixed(2),H.y.toFixed(2),!!H.platz,s.ich.x.toFixed(2),s.ich.z.toFixed(2)].join(' ')); continue }
   if(s.hunde.name!=='sitz') s.hunde.druck('sitz'); lauf(400); s.hunde.druck('pfote'); lauf(200); if(s.hunde.name!=='sitz'&&Math.hypot(s.ich.x-H.x,s.ich.z-H.z)<3.3) f('Sitz klappt nicht in '+r); }
 wo='Spielzeug'; // herausholen, werfen, bringen, liegen lassen, aufheben, wegräumen
 for(const id in s.spielzeug.D){ const t=s.spielzeug.D[id]; s.betrete('wohnen'); s.ich.x=1.6; s.ich.z=1.3; s.ich.w=-1.2; s.hunde.mach('folgen'); let n=0; while((H.ort!=='wohnen'||Math.hypot(H.x-s.ich.x,H.z-s.ich.z)>1.6)&&n<60*40){ lauf(20); n+=20; }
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
        await js('([o,x,z])=>{const s=__spiel,H=s.HUND; H.ort=o; H.x=x; H.z=z; H.y=0.022; H.platz=null; s.hunde.mach("sitzen")}', [ort,x,z]); await lauf(90)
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
    await stell('wohnen', 1.2, 2.2, 0.0); await hund('wohnen', -2.5, -2.0); await nimm(); await lauf(30); await tippe(2.0,0.0,0.9); await lauf(200); t=await wo()
    ok(t['wo']!='hand' and ((t['x']-2.0)**2+(t['z']-0.9)**2)**0.5<0.35, f'auf den Boden tippen legt es nicht dorthin: {t}')
    ok(not await pg.is_visible('#kiste') and await js('()=>!document.getElementById("hand")'), 'da ist noch ein Menü fürs Spielzeug')
    # Hund antippen: Menü, noch nicht Gebautes, Sitz und Pfote (ohne Knopf), Ansehen, Zurück
    await stell('wohnen', 0.2, 1.4); await hund('wohnen', 1.2, 0.2); await js('()=>__spiel.hunde.mach("umschauen")'); await lauf(30)
    H = await js('()=>[__spiel.HUND.x,__spiel.HUND.z]'); await tippe(H[0],0.25,H[1]); ok(await pg.is_visible('#hundmenu'), 'Hund-Menü geht nicht auf')
    ok(await js('[...document.querySelectorAll("#hundmenu button")].map(b=>b.dataset.tun).join()')=='streicheln,trainieren,ansehen', 'falsche Knöpfe im Hund-Menü')
    for n in ['streicheln','trainieren']:
        await knopf(n); ok(not await pg.is_visible('#hundmenu') and 'kommt bald' in await pg.inner_text('#meldung'), n+' sagt nicht „kommt bald“')
        H = await js('()=>[__spiel.HUND.x,__spiel.HUND.z]'); await tippe(H[0],0.25,H[1])
    await js('()=>__spiel.hunde.druck("sitz")'); await lauf(90); ok(await js('__spiel.hunde.name')=='sitz', 'Sitz klappt nicht mehr'); await js('()=>__spiel.hunde.druck("pfote")'); await lauf(60)
    await knopf('ansehen'); ok(await js('__spiel.nah') and await pg.is_visible('#hundknopf'), 'Ansehen geht nicht')
    await pg.tap('#hundknopf'); await lauf(30); ok(not await js('__spiel.nah'), 'Zurück geht nicht')
    # Radio an und aus
    await stell('wohnen', -0.5, 1.9); await hund('wohnen', 2.5, -1.5); await tippe(-2.34,0.56,1.76); await lauf(400); ok(await js('__spiel.radio.an'), 'Radio geht nicht an'); info['ton']=await js('__spiel.radio.ton'); ok(info['ton']=='running', 'kein Ton'); await pg.wait_for_timeout(1500); ok(await js('__spiel.radio.laeuft && __spiel.radio.zeit>0.5'), 'der Song läuft nicht')
    await tippe(-2.34,0.56,1.76); await lauf(60); await pg.wait_for_timeout(700); ok(not await js('__spiel.radio.an||__spiel.radio.laeuft'), 'Radio geht nicht aus')
    # Sofa: Hund liegt drauf, sie setzt sich, er springt runter und bleibt unten
    await stell('wohnen', -1.4, 1.6, 1.4); await hund('wohnen', -2.6, -1.0); await js('()=>__spiel.hunde.mach("schlafen","sofa")'); await lauf(600)
    await tippe(-3.9,0.6,2.7); await lauf(480); z=await js('()=>({l:__spiel.lage?.art, p:__spiel.HUND.platz?.art||null, f:[__spiel.figur.objekt.position.x,__spiel.figur.objekt.position.z]})')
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
        await stell('kueche', q[0]+2.0, q[1]+0.6, 0.9, 0.8, 5.5); await hund('kueche', q[0]+1.9, q[1]-0.8); await tippe(q[0],0.12,q[1]); ok(await js('__spiel.hunde.name')==soll, f'{name} antippen geht nicht')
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
    ok(await js('[...document.querySelectorAll("button")].filter(b=>b.checkVisibility()).map(b=>b.id).join()')=='pfotenknopf', 'auf dem Bildschirm liegen andere Knöpfe als die Pfote')

    # Zustände folgen dem Verhalten
    z = await js('()=>{const s=__spiel; s.stand.hund.zustand.durst=0.9; s.hunde.mach("trinken"); return 1}'); await lauf(60*30)
    ok(await js('__spiel.stand.hund.zustand.durst')<0.3, 'Trinken löscht den Durst nicht')
    for feld,was in (('durst','trinken'),('hunger','fressen')):
        await js('f=>{const z=__spiel.stand.hund.zustand; z.durst=0; z.hunger=0; z.energie=1; z[f]=0.96; __spiel.hunde.mach("umschauen")}', feld); await lauf(60*12)
        ok(await js('__spiel.hunde.name')==was, f'kurz vorm Verhungern/Verdursten: kein {was}')
        await lauf(60*40); ok(await js('f=>__spiel.stand.hund.zustand[f]', feld)<0.5, f'nach {was} immer noch {feld}')
    await js('()=>{const z=__spiel.stand.hund.zustand; z.energie=0.05; __spiel.hunde.mach("umschauen")}'); await lauf(60*14); ok(await js('__spiel.hunde.name')=='schlafen', 'völlig erschöpft legt er sich nicht hin: '+await js('__spiel.hunde.name'))
    await lauf(60*75); ok(await js('__spiel.stand.hund.zustand.energie')>0.6, 'Schlafen gibt keine Energie')

    # App zu und wieder auf
    await js('()=>{const s=__spiel; s.stand.haus.muenzen=137; s.stand.hund.zustand.bindung=0.42; s.betrete("kueche"); s.ich.x=0.4; s.ich.z=0.6; s.spielzeug.nimm(s.spielzeug.D.tau); s.spielzeug.leg()}'); await lauf(120)
    await pg.tap('#pfotenknopf'); ok(await pg.inner_text('#hundname')=='Erstname' and not await pg.is_visible('#sichern'), 'Name fehlt oder Spielstand ist nicht eingeklappt')
    await pg.tap('#stift'); await pg.fill('#namefeld', 'Testhund'); await pg.press('#namefeld', 'Enter'); ok(await pg.inner_text('#hundname')=='Testhund', 'Name ändern geht nicht'); await pg.tap('#pfoten [data-zu]')
    await js('()=>{window.__ohneBild=1; __spiel.merke()}'); a=await lies()
    keys=await js('()=>{const h=JSON.parse(localStorage.pawvale_haushalt), d=JSON.parse(localStorage.pawvale_hunde); return [Object.keys(localStorage).sort().join(), "muenzen" in h && !("zustand" in h), !!d.liste[0].zustand && !("muenzen" in d.liste[0])]}')
    ok(keys==['pawvale_haushalt,pawvale_hunde',True,True], f'Haushalt und Hund nicht getrennt: {keys}')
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

async def main():
    async with async_playwright() as p:
        br, pg, fehler = await starte(p)
        if 'bilder' not in sys.argv: await taufen(pg, 'Testwelpe')
        for i in json.loads((W/'manifest.webmanifest').read_text())['icons']:
            if not (W/i['src']).is_file(): fehler.append('Icon fehlt: '+i['src'])
        if 'bilder' in sys.argv:
            (W/'tools'/'bilder').mkdir(exist_ok=True)
            for r in ['wohnen','kueche','bad','schlaf']: (W/'tools'/'bilder'/f'{r}.png').write_bytes(png(await pg.evaluate(BILD, r)))
            aus = {'bilder':'tools/bilder/', 'fehler':fehler}
        elif 'finger' in sys.argv: info, f2 = await beruehrung(pg); aus = {'finger':info, 'fehler':f2+fehler}
        else:
            aus = await pg.evaluate(PRUEF); aus['finger'], f2 = await beruehrung(pg); f3 = await speichern(pg); aus['fehler'] = aus.pop('fehler') + f2 + f3 + fehler
        for k,v in aus.items(): print(k+':', v)
        await br.close()
if __name__=="__main__": asyncio.run(main())
