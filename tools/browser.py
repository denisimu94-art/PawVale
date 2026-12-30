# Startet PawVale in einem Browser ohne Bildschirm. Wird von pruefen.py und bilder.py benutzt.
import base64, pathlib
W = pathlib.Path(__file__).resolve().parent.parent
THREE = W/'tools'/'node_modules'/'three'
TYP = {'.html':'text/html; charset=utf-8', '.js':'application/javascript', '.png':'image/png', '.webp':'image/webp', '.mp3':'audio/mpeg', '.webmanifest':'application/manifest+json'}
async def starte(p, breite=390, hoehe=780, dpr=1, halt=True, vor='', ohne=''):      # vor: Skript, das vor allem anderen läuft · ohne: diese Datei fehlt
    br = await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = await (await br.new_context(viewport={'width':breite,'height':hoehe}, device_scale_factor=dpr, has_touch=True)).new_page(); fehler = []
    pg.on('pageerror', lambda e: fehler.append(str(e))); pg.on('console', lambda m: fehler.append(m.text) if m.type=='error' else None)
    async def route(r):
        u = r.request.url.split('?')[0]
        if 'three@0.160.0/' in u: return await r.fulfill(body=(THREE/u.split('three@0.160.0/')[1]).read_bytes(), content_type=TYP['.js'], headers={'access-control-allow-origin':'*'})
        if u.startswith('http://page.test/'):
            f = W/(u.split('page.test/')[1] or 'index.html')
            if ohne and u.endswith(ohne): return await r.fulfill(status=404, body='')
            if not f.is_file(): fehler.append('fehlt: '+f.name); return await r.fulfill(status=404, body='')
            body = f.read_bytes()
            if f.name == 'spiel.js': body = body.replace(b'window.__spiel = {', b'window.__kam=kamera; window.__hier=()=>hier; window.__THREE=THREE; window.__spiel = {')
            ab = r.request.headers.get('range','')
            if f.suffix == '.mp3' and ab.startswith('bytes='):      # ohne Teilstücke lässt sich in einem Song nicht springen
                von, bis = ab[6:].split('-'); von = int(von or 0); bis = int(bis) if bis else len(body)-1
                return await r.fulfill(status=206, body=body[von:bis+1], content_type=TYP['.mp3'], headers={'accept-ranges':'bytes', 'content-range':f'bytes {von}-{bis}/{len(body)}'})
            return await r.fulfill(body=body, content_type=TYP.get(f.suffix, 'application/octet-stream'))
        await r.abort()
    if halt: await pg.add_init_script('window.__halt=true')
    if vor: await pg.add_init_script(vor)
    await pg.context.route('**/*', route); await pg.goto('http://page.test/')
    if ohne: return br, pg, fehler
    try: await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000)
    except Exception: print('STARTFEHLER', fehler[:6]); raise
    return br, pg, fehler
def png(u): return base64.b64decode(u.split(',')[1])

async def alle_fotos(pg):
    """Katalog: Fotos entstehen erst, wenn man hinscrollt. Scrollt einmal ganz durch."""
    ok=await pg.evaluate("async()=>{ for(let k=0;k<1500;k++){ const i=document.querySelector('#laden i[data-foto]'); if(!i) break; i.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,40)); } document.querySelector('#laden .liste').scrollTop=0; return !document.querySelector('#laden i[data-foto]'); }")
    if not ok: raise RuntimeError('Katalog: nicht alle Fotos kommen')
