# Prüft PawVale im Browser.  python3 tools/pruefen.py [bilder]
import asyncio, base64, json, pathlib, sys
from playwright.async_api import async_playwright
W = pathlib.Path(__file__).resolve().parent.parent
THREE = W/'tools'/'node_modules'/'three'
TYP = {'.html':'text/html; charset=utf-8', '.js':'application/javascript', '.png':'image/png', '.webmanifest':'application/manifest+json'}

PRUEF = '''()=>{const s=window.__spiel; window.__ohneBild=1; const aus={tueren:[],knoepfe:{},fehler:[]}; let z=11;
 const zuf=()=>(z=z*16807%2147483647)/2147483647, k=(c,t)=>dispatchEvent(new KeyboardEvent(t,{code:c}));
 const innen=p=>s.hindernisse.some(h=>h.r!==undefined?Math.hypot(p.x-h.x,p.z-h.z)<h.r:p.x>h.x0&&p.x<h.x1&&p.z>h.z0&&p.z<h.z1);
 const lauf=n=>{for(let i=0;i<n;i++){s.bildschritt(1/60); if(!isFinite(s.HUND.x+s.HUND.z+s.ich.x+s.ich.z)) aus.fehler.push('NaN in '+s.ort); if(innen(s.ich)) aus.fehler.push('Figur in Möbeln: '+s.ort);}};
 const raeume=['wohnen']; 
 for(let i=0;i<raeume.length;i++){ const r=raeume[i]; s.betrete(r); const tueren=window.__hier().tueren;
   for(const t of tueren){ if(!raeume.includes(t.nach)) raeume.push(t.nach);
     s.betrete(r); const [nx,nz]=t.n; s.ich.x=t.x-nx*1.4; s.ich.z=t.z-nz*1.4; s.sicht.w=Math.atan2(-nx,-nz);
     k('KeyW','keydown'); let j=0; while(s.ort===r && j<200){lauf(1);j++} lauf(60); k('KeyW','keyup'); lauf(5);
     aus.tueren.push(r+'->'+s.ort); if(s.ort!==t.nach) aus.fehler.push('Tür '+r+'->'+t.nach+' geht nicht'); } }
 for(const r of raeume){ s.betrete(r); lauf(5); const knoepfe=window.__hier().knoepfe||[]; aus.knoepfe[r]=knoepfe.join(' ');
   for(const n of knoepfe){ s.hunde.druck(n); let da=false; for(let i=0;i<900;i++){lauf(1); if(s.hunde.auftrag?.phase==='tut') da=true}
     if(['fressen','trinken','koerbchen','sitz'].includes(n) && !da) aus.fehler.push(n+' klappt nicht in '+r);
     if(n==='sitz'){ s.hunde.druck('pfote'); lauf(200) } if(s.hunde.auftrag){ s.hunde.druck(s.hunde.auftrag.art); lauf(300) } }
   for(let i=0;i<40;i++){ if(s.ort!==r) s.betrete(r); if(knoepfe.length&&zuf()<0.35) s.hunde.druck(knoepfe[zuf()*knoepfe.length|0]);
     s.sicht.w=zuf()*6.28; const t=['KeyW','KeyA','KeyS','KeyD'][zuf()*4|0]; k(t,'keydown'); lauf(20+zuf()*120|0); k(t,'keyup'); lauf(5+zuf()*60|0) } }
 window.__ohneBild=0; aus.fehler=[...new Set(aus.fehler)]; aus.raeume=raeume; return aus}'''

BILD = '''r=>{const s=window.__spiel,k=window.__kam; s.betrete(r); window.__ohneBild=1; const {B,T,wand,spawn}=window.__hier();
 Object.assign(s.ich,{x:spawn.x*0.3,z:spawn.z*0.3,w:spawn.w}); Object.assign(s.HUND,{x:spawn.x*0.3+0.6,z:spawn.z*0.3+0.3,w:spawn.w}); for(let i=0;i<2;i++) s.bildschritt(0);
 s.rd.setPixelRatio(1); s.rd.setSize(1000,850); k.aspect=1000/850; k.fov=38; k.updateProjectionMatrix();
 const d=B*2.6; k.position.set(d*0.45, d*0.72, d*0.78); k.lookAt(0,0.3,-0.4);
 wand.links.visible=true; wand.rechts.visible=false; wand.hinten.visible=true; wand.vorne.visible=false;
 s.rd.render(s.szene,k); return s.rd.domElement.toDataURL('image/png')}'''

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await br.new_page(viewport={'width':390,'height':780})
        fehler = []
        pg.on('pageerror', lambda e: fehler.append(str(e)))
        async def route(r):
            u = r.request.url.split('?')[0]
            if 'three@0.160.0/' in u:
                await r.fulfill(body=(THREE/u.split('three@0.160.0/')[1]).read_bytes(), content_type=TYP['.js'], headers={'access-control-allow-origin':'*'})
            elif u.startswith('http://page.test/'):
                f = W/(u.split('page.test/')[1] or 'index.html')
                if not f.is_file(): fehler.append('fehlt: '+f.name); return await r.fulfill(status=404, body='')
                body = f.read_bytes()
                if f.name == 'spiel.js': body = body.replace(b'window.__spiel = {', b'window.__kam=kamera; window.__hier=()=>hier; window.__spiel = {')
                await r.fulfill(body=body, content_type=TYP.get(f.suffix, 'application/octet-stream'))
            else: await r.abort()
        await pg.route('**/*', route)
        await pg.goto('http://page.test/')
        await pg.wait_for_function('window.__spiel&&window.__spiel.figur', timeout=200000)
        await pg.evaluate('window.__halt=true')
        for i in json.loads((W/'manifest.webmanifest').read_text())['icons']:
            if not (W/i['src']).is_file(): fehler.append('Icon fehlt: '+i['src'])
        if 'bilder' in sys.argv:
            (W/'tools'/'bilder').mkdir(exist_ok=True)
            await pg.evaluate('document.querySelectorAll("#tipp,#tun,#hundknopf,#stick").forEach(e=>e.style.display="none")')
            for r in ['wohnen','bad','kueche','schlaf']:
                url = await pg.evaluate(BILD, r)
                (W/'tools'/'bilder'/f'{r}.png').write_bytes(base64.b64decode(url.split(',')[1]))
            aus = {'bilder':'tools/bilder/', 'fehler':fehler}
        else:
            aus = await pg.evaluate(PRUEF); aus['fehler'] += fehler
        print(aus)
        await br.close()
asyncio.run(main())
