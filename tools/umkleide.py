# Der Kleiderschrank: Farben für das Mädchen (Nisi, 31.12.).  python3 tools/pruefen.py umkleide
import json
from browser import starte
from hunde import HILFE, ALT_HAUS, ALT_HUND, vor

async def umkleide(p):
    fehler=[]; info={}
    def ok(b,t):
        if not b: fehler.append('Kleiderschrank: '+t)
    haus=json.loads(json.dumps(ALT_HAUS)); haus['muenzen']=77; haus['zimmer']={'moebel':{}}      # ein alter Stand ohne Farben
    br,pg,f=await starte(p,vor=vor(haus,{"v":1,"aktiv":"hund1","liste":[ALT_HUND]})); js=pg.evaluate; await js(HILFE)
    ok(await js("JSON.stringify(__spiel.stand.haus.figur)")=='{"haut":"pfirsich","haar":"braun","auge":"lila"}','ein alter Stand hat nicht das Aussehen von Anfang an')
    AUF="""()=>{ const s=__spiel, z=s.zimmerAlle.schlaf; window.__ohneBild=1; s.nahAn(false); s.betrete('schlaf'); const q=s.moebel.alle.kleiderschrank, l=q.lage; Object.assign(s.ich,z.punkt(l.x-Math.cos(l.w)*.5+Math.sin(l.w)*2.6,l.z+Math.sin(l.w)*.5+Math.cos(l.w)*2.6,2)); s.ich.w=l.w+Math.PI; Object.assign(s.sicht,{w:l.w,h:.45,d:3.4}); lauf(90); const v=new __THREE.Vector3(l.x+Math.sin(l.w)*.3,1.5,l.z+Math.cos(l.w)*.3).project(__kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; }"""
    a=await js(AUF); await pg.wait_for_timeout(420); vorher=await js("()=>({...__spiel.sicht})"); await pg.touchscreen.tap(*a); await js("()=>bis(()=>__spiel.schrankWahl.offen,15)"); ok(await pg.is_visible('#umkleide'),'antippen öffnet ihn nicht'); await js("()=>lauf(120)")
    r=await js("()=>{ const s=__spiel, K=s.figur.K.kopf.getWorldPosition(new __THREE.Vector3()), v=K.project(__kam), c=document.querySelector('#umkleide .karte').getBoundingClientRect(); return [(v.x+1)/2*innerWidth/innerWidth,(1-v.y)/2*innerHeight,c.top,Math.cos(s.ich.w-s.sicht.w)]; }"); ok(.4<r[0]<.6 and 60<r[1]<r[2]-60 and r[3]>.95, f'man sieht sie nicht von vorn über der Karte: {r}')
    # jede Farbe: antippen, gemerkt, sichtbar anders, kostet nichts
    farbe="""()=>{ const s=__spiel; window.__ohneBild=0; s.bildschritt(.0001); const c=document.createElement('canvas'); c.width=c.height=96; const x=c.getContext('2d',{willReadFrequently:true}), q=s.rd.domElement; x.drawImage(q,q.width*.25,0,q.width*.5,q.height*.5,0,0,96,96); window.__ohneBild=1; const d=x.getImageData(0,0,96,96).data; let h=0; for(let i=0;i<d.length;i++) h=(h*31+(d[i]>>2))|0; return h; }"""
    bilder=set(); n=await js("document.querySelectorAll('#umkleide [data-id]').length"); ok(n==28, f'{n} Farben'); await pg.wait_for_timeout(400)
    for i in range(n):
        await js("()=>{ __spiel.figur.animiere(0,0); }"); await pg.locator('#umkleide [data-id]').nth(i).tap(); a_=await js("i=>{ const b=document.querySelectorAll('#umkleide [data-id]')[i]; return [__spiel.stand.haus.figur[b.dataset.art]===b.dataset.id,b.getAttribute('aria-pressed'),document.querySelectorAll('#umkleide [aria-pressed=true]').length,!!b.ariaLabel]; }",i); ok(a_==[True,'true',3,True], f'Farbe {i}: {a_}'); bilder.add(await js(farbe))
    info['verschiedene Bilder']=len(bilder); ok(len(bilder)>=26, f'manche Farben sieht man nicht: {len(bilder)} verschiedene Bilder'); ok(await js("__spiel.stand.haus.muenzen")==77,'es kostet etwas')
    # Hund davor: solange nicht zu sehen, danach wieder. Loslaufen und das Kreuz machen zu, die Kamera ist dann wie vorher
    r=await js("()=>{ const s=__spiel; s.hunde.mach('sitzen'); Object.assign(s.HUND,{ort:'schlaf',platz:null,y:.022,x:s.ich.x+Math.sin(s.ich.w)*1.0,z:s.ich.z+Math.cos(s.ich.w)*1.0}); lauf(5); return s.welpe.netz.layers.mask===1; }"); ok(not r,'der Hund steht im Bild'); await pg.tap('#umkleide [data-zu]'); await js("()=>lauf(120)"); r=await js("()=>[__spiel.schrankWahl.offen,__spiel.welpe.netz.layers.mask===1,__kam.view?.enabled??false,Math.abs(__spiel.sicht.d-%s)<.01]"%vorher['d']); ok(r==[False,True,False,True], f'nach dem Zumachen: {r}')
    a=await js(AUF); await pg.wait_for_timeout(420); await pg.touchscreen.tap(*a); await js("()=>bis(()=>__spiel.schrankWahl.offen,15)"); await js("()=>{ dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'})); lauf(60); dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'})); lauf(5); }"); ok(not await js('__spiel.schrankWahl.offen'),'bleibt offen, wenn sie losläuft')
    # nach dem Neuladen noch so, Unsinn im Stand wird das Aussehen von Anfang an
    await js("()=>{ Object.assign(__spiel.stand.haus.figur,{haut:'honig',haar:'rosa',auge:'gibtsnicht'}); __spiel.merke(); }"); await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit',timeout=240000); ok(await js("JSON.stringify(__spiel.stand.haus.figur)")=='{"haut":"honig","haar":"rosa","auge":"lila"}','Farben sind nach dem Neuladen weg'); fehler+=f; await br.close(); return info, fehler
