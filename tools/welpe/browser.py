import asyncio, base64, cv2, numpy as np, pathlib, mimetypes
from playwright.async_api import async_playwright
WB=pathlib.Path(__file__).resolve().parent; SP=WB.parents[1]; TH=SP/'tools/node_modules/three'
async def start(p,seite='/hundtest.html'):
    br=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await br.new_page(viewport={'width':800,'height':800}); fehler=[]
    pg.on('pageerror',lambda e:fehler.append(str(e))); pg.on('console',lambda m:fehler.append(m.text) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
    async def route(r):
        u=r.request.url.split('?')[0].replace('http://t.test','')
        f=TH/u[7:] if u.startswith('/three/') else SP/u[7:] if u.startswith('/spiel/') else WB/u[1:]
        if not f.is_file(): fehler.append('fehlt '+u); return await r.fulfill(status=404,body='')
        t={'.js':'application/javascript','.html':'text/html','.webp':'image/webp'}.get(f.suffix,'application/octet-stream'); await r.fulfill(body=f.read_bytes(),content_type=t)
    await pg.route('**/*',route); await pg.goto('http://t.test'+seite)
    try: await pg.wait_for_function('window.fertig',timeout=90000)
    except Exception as e: print('STARTFEHLER',fehler[:5]); raise
    return br,pg,fehler
def bild(u): return cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]),np.uint8),cv2.IMREAD_UNCHANGED)
