# Prüft PawVale ohne Bildschirm.  python3 tools/pruefen.py          Türen, Knöpfe, Spielzeug, Eigenleben, Zufallslauf
#                                 python3 tools/pruefen.py bilder   Übersichtsbild je Zimmer nach tools/bilder/
import asyncio, json, sys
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
 wo='Knöpfe';
 for(const r of Object.keys(s.zimmerAlle)){ s.betrete(r); lauf(5); for(const b of document.querySelectorAll('#tun button:not([hidden])')){ b.click(); lauf(400); if(b.dataset.tun==='sitz'){ s.hunde.druck('pfote'); lauf(200); if(s.hunde.name!=='sitz'&&Math.hypot(s.ich.x-H.x,s.ich.z-H.z)<3.3&&H.ort===s.ort) f('Sitz klappt nicht in '+r); } } }
 wo='Spielzeug'; // herausholen, werfen, bringen, liegen lassen, aufheben, wegräumen
 for(const id in s.spielzeug.D){ const t=s.spielzeug.D[id]; s.betrete('wohnen'); s.ich.x=1.6; s.ich.z=1.3; s.ich.w=-1.2; s.hunde.mach('folgen'); let n=0; while((H.ort!=='wohnen'||Math.hypot(H.x-s.ich.x,H.z-s.ich.z)>1.6)&&n<60*40){ lauf(20); n+=20; }
   s.spielzeug.tippKiste(); document.querySelector(`#kiste [data-nimm=${id}]`).click(); if(t.wo!=='hand') f(id+' nicht in der Hand'); lauf(150); if(s.hunde.name!=='erwartung') f(id+': Hund freut sich nicht ('+s.hunde.name+')');
   document.querySelector('#hand [data-hand=wirf]').click(); lauf(30); let maul=false; n=0; while(n<60*40&&(s.hunde.name==='bringen'||n<60)){ lauf(5); n+=5; if(t.wo==='maul') maul=true; } lauf(60); if(!maul) f(id+' wurde nicht geholt'); if(t.wo!=='raum'&&s.hunde.name!=='spielen') f(id+' liegt nicht im Zimmer: '+t.wo); if(innen(t.ort,t,-0.02)) f(id+' liegt in Möbeln');
   aus.spielzeug.push(id+' '+Math.round(n/60)+'s, liegt '+Math.hypot(t.x-s.ich.x,t.z-s.ich.z).toFixed(1)+' m von dir'); s.hunde.mach('spielen'); lauf(60*25); s.hunde.mach('sitzen'); lauf(60); if(t.wo==='raum'){ s.betrete(t.ort); s.ich.x=t.x; s.ich.z=t.z; s.spielzeug.tippSpielzeug(id); if(t.wo!=='hand') f(id+' lässt sich nicht aufheben'); s.betrete('wohnen'); s.ich.x=2.9; s.ich.z=0.4; lauf(5); s.spielzeug.tippKiste(); lauf(90); if(t.wo!=='kiste') f(id+' nicht weggeräumt: '+t.wo); } }
 wo='Leben'; // zwanzig Minuten Eigenleben, dabei läufst du zufällig herum und Spielzeug liegt da
 s.spielzeug.nimm(s.spielzeug.D.ball); s.spielzeug.leg(); s.betrete('kueche'); s.spielzeug.nimm(s.spielzeug.D.tau); s.spielzeug.leg(); let alt='';
 for(let i=0;i<900;i++){ if(zuf()<0.12){ const r=Object.keys(s.zimmerAlle)[zuf()*4|0]; s.betrete(r); const q=s.zimmerAlle[r].spawns?.bad||s.zimmerAlle[r].spawn; s.ich.x=q.x; s.ich.z=q.z; } if(zuf()<0.5){ s.sicht.w=zuf()*6.28; const t=['KeyW','KeyA','KeyS','KeyD'][zuf()*4|0]; k(t,'keydown'); lauf(40); k(t,'keyup'); } lauf(40); const n=s.hunde.name; if(n&&n!==alt){ aus.leben[n]=(aus.leben[n]||0)+1; aus.orte??={}; aus.orte[H.ort]=(aus.orte[H.ort]||0)+1; } alt=n; if(i%200===0) await new Promise(r=>setTimeout(r)); }
 window.__ohneBild=0; aus.fehler=[...new Set(aus.fehler)]; return aus}'''

BILD = '''r=>{const s=__spiel,k=__kam; s.betrete(r); window.__ohneBild=1; const {B,T,wand,spawn}=__hier(); s.ich.x=spawn.x*0.35; s.ich.z=0.9; s.ich.w=0.4; s.bildschritt(0.001); s.rd.setPixelRatio(1); s.rd.setSize(1100,940); k.aspect=1100/940; k.fov=38; k.updateProjectionMatrix();
 const d=B*2.35, l=r==='schlaf'?-1:1; k.position.set(d*0.36*l,d*0.62,d*0.88); k.lookAt(0,0.55,-0.35); wand.links.visible=k.position.x>-B; wand.rechts.visible=k.position.x<B; wand.hinten.visible=true; wand.vorne.visible=false; s.rd.render(s.szene,k); return s.rd.domElement.toDataURL('image/png')}'''

async def main():
    async with async_playwright() as p:
        br, pg, fehler = await starte(p)
        for i in json.loads((W/'manifest.webmanifest').read_text())['icons']:
            if not (W/i['src']).is_file(): fehler.append('Icon fehlt: '+i['src'])
        if 'bilder' in sys.argv:
            (W/'tools'/'bilder').mkdir(exist_ok=True)
            for r in ['wohnen','kueche','bad','schlaf']: (W/'tools'/'bilder'/f'{r}.png').write_bytes(png(await pg.evaluate(BILD, r)))
            aus = {'bilder':'tools/bilder/', 'fehler':fehler}
        else: aus = await pg.evaluate(PRUEF); aus['fehler'] += fehler
        for k,v in aus.items(): print(k+':', v)
        await br.close()
asyncio.run(main())
