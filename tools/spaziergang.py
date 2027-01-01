# Tests für den Spaziergang (Paket 8), aufgerufen von pruefen.py: Karte, Weg, was unterwegs passiert, Spielwiese, Freundschaften, Funde, Rechnung, Spielstand.
import json
from browser import starte, png, W

# Rechnen ohne Bild: Reichweite, Zeichnen, Pause, Boxen, Funde, Freundschaften
REGELN='''async()=>{ const G=await import("./gassi.js"), S=await import("./stand.js"), f=[], ok=(b,t)=>{ if(!b) f.push(t); };
  const neu=()=>{ const d=S.pruefe(JSON.stringify({spiel:"PawVale",v:2,haushalt:{muenzen:50},hunde:{liste:[{id:"hund1",name:"Bobby"}]}})); return [d.haushalt,d.hunde.liste[0]]; };
  // Reichweite: Ausdauer und Energie
  { const [,h]=neu(), r=(e,a=7)=>{ h.zustand.energie=e; h.werte.ausdauer=a; return Math.round(G.reichweite(h)); }; const l=[r(1),r(.9),r(.5),r(.25),r(.1),r(1,3),r(1,10)]; ok(l[0]===420&&l[1]===420&&l[2]===196&&l[3]===56&&l[4]===0&&l[5]===180&&l[6]===600,"Reichweite: "+l);
    h.werte.ausdauer=7; const w=(z,g)=>{ Object.assign(h.zustand,{hunger:.1,durst:.1,energie:.9,laune:.7,magen:0,fell:.1},z); h.gassi={bis:g??0}; h.schlaf.bis=0; return G.bleibtDa(h); }; ok(w({})==="","kommt nicht mit: "+w({})); ok(w({},Date.now()+12*6e4).includes("12 Min"),"Pause: "+w({},Date.now()+12*6e4)); ok(w({energie:.25}).includes("müde"),"müde"); ok(w({laune:.3,fell:.7}).includes("schmutzig"),"schmutzig"); ok(w({hunger:.9}).includes("Hunger"),"Hunger"); ok(w({magen:1}).includes("schlecht"),"übel"); }
  // Zeichnen: nie weiter, als er kommt, immer auf der Karte, nie durch den Teich, der Weg ist weich
  { const w=G.wuerfelAus(5); let laengste=0; for(let i=0;i<120;i++){ const max=80+w()*340, Z=G.zeichnung(max); Z.beginne({x:w()*340,y:w()*300}); for(let k=0;k<30;k++) Z.zieh({x:-30+w()*400,y:-30+w()*360}); if(!Z.da) continue; const R=Z.ganz, m=Z.meter; if(m>max+0.5){ ok(false,"zu lang "+m+" statt "+max); break; } laengste=Math.max(laengste,m/max); if(R.some(p=>!(p.x>=13&&p.x<=327&&p.y>=13&&p.y<=287))) ok(false,"neben der Karte"); if(R.slice(1,-1).some(p=>((p.x-G.TEICH.x)/G.TEICH.rx)**2+((p.y-G.TEICH.y)/G.TEICH.ry)**2<0.98)) ok(false,"durch den Teich"); const e=R[R.length-1]; if(Math.hypot(e.x-G.KARTE.heim.x,e.y-G.KARTE.heim.y)>1) ok(false,"kommt nicht nach Hause");
      const W=G.wegAus(R); if(Math.abs(W.n-m)>3||W.x.some(v=>!isFinite(v))) ok(false,"Weg falsch lang "+W.n+" "+m); let k=0; for(let q=1;q<W.w.length;q++) k=Math.max(k,Math.abs(W.w[q]-W.w[q-1])); if(k>1/14.9) ok(false,"Kurve zu eng "+k); for(let q=0;q<W.n;q+=17){ const p=G.stelle(W,q+.4,1.1), a=G.woAuf(W,p,q); if(Math.abs(a.s-q-.4)>0.25||Math.abs(a.q-1.1)>0.1){ ok(false,"Ort auf dem Weg: "+JSON.stringify(a)+" "+q); break; } } } ok(laengste>0.95,"die Ausdauer lässt sich nicht ausnutzen "+laengste);
    const Z=G.zeichnung(420); for(const [x,y] of [[126,206],[64,188],[56,120],[126,150]]) Z.zieh({x,y}); ok(G.besucht(Z.punkte).join()==="spielwiese"&&G.wegAus(Z.ganz).halt.spielwiese>90,"Spielwiese nicht erkannt"); }
  // unterwegs: Energie, Durst, Schmutz und die Pause laufen Meter für Meter mit
  { const [,h]=neu(); Object.assign(h.zustand,{energie:.95,durst:.2,hunger:.2,fell:.1}); const t=Date.now(); for(let i=0;i<420;i++) G.laeuftWeiter(h,1,420,t); const z=h.zustand; ok(Math.abs(z.energie-.2)<.01&&Math.abs(z.fell-.75)<.01&&Math.abs(z.durst-.34)<.01&&z.hunger>.27&&h.gassi.bis===t+30*6e4,"nach der längsten Runde: "+JSON.stringify([z.energie,z.fell,z.durst,z.hunger])); }
  // Quatsch im Spielstand
  { const j=Date.now(), h=S.pruefe(JSON.stringify({spiel:"PawVale",v:2,haushalt:{kisten:{n:99,am:9e15},fund:{seit:-3},wiese:{tag:5,wer:["Mokka","Quatsch",7]},beutel:["ball","ball",3,"tau","knochen","ente"]},hunde:{liste:[{id:"hund1",gassi:{bis:9e15},freunde:{Mokka:{p:7},Quatsch:{p:1},Luna:"x"}}]}})), H=h.haushalt, d=h.hunde.liste[0]; ok(H.kisten.n===3&&H.kisten.am<=Date.now()&&H.fund.seit===0&&H.wiese.wer.join()==="Mokka"&&H.beutel.join()==="ball,tau,knochen"&&d.gassi.bis<=Date.now()+30*6e4&&Object.keys(d.freunde).join()==="Mokka"&&d.freunde.Mokka.p===1,"Quatsch im Stand: "+JSON.stringify([H.kisten,H.fund,H.wiese,H.beutel,d.gassi,d.freunde])); }
  return f; }'''

async def karte(pg, ok):
    """Haustür, Karte, mit dem Finger zeichnen"""
    js=pg.evaluate; cdp=await pg.context.new_cdp_session(pg)
    await js("()=>{const s=__spiel,h=s.stand.hund; Object.assign(h.zustand,{hunger:.1,durst:.1,energie:.95,laune:.8,magen:0,fell:.1}); h.schlaf.bis=0; h.gassi={bis:0,mal:0}; s.betrete('wohnen'); s.tuerMenue.oeffne()}"); await pg.wait_for_timeout(420)
    async def finger(P, frei=True):
        r=await js("()=>{const r=document.querySelector('.landkarte').getBoundingClientRect(); return [r.left,r.top,r.width/340]}"); X=lambda q:{'x':r[0]+q[0]*r[2],'y':r[1]+q[1]*r[2],'id':1}
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[X(P[0])]})
        for a,b in zip(P,P[1:]):
            for i in range(1,5): await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[X((a[0]+(b[0]-a[0])*i/4,a[1]+(b[1]-a[1])*i/4))]})
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(80)
    lies=lambda: js("()=>({m:__spiel.plan.meter, los:!document.querySelector('[data-gassi]').disabled, text:document.querySelector('#tuerkarte footer .fein').textContent, da:[...document.querySelectorAll('.ort.da')].map(o=>o.dataset.ort).join(), bald:document.querySelectorAll('.ort.bald').length, paws:document.querySelectorAll('.pfoten g').length, nochmal:!document.querySelector('.nochmal').hidden, scroll:document.getElementById('tuerkarte').scrollTop})")
    q=await lies(); ok(q['m']==0 and not q['los'] and q['bald']==4 and not q['nochmal'], f'leere Karte: {q}')
    await finger([(172,258),(150,232),(126,206)]); a=await lies(); ok(60<a['m']<150 and a['paws']>4 and a['nochmal'], f'der Finger zeichnet nicht: {a}')
    await finger([(126,206),(92,194),(64,186)]); b=await lies(); ok(b['m']>a['m']*1.5 and b['los'] and b['da']=='spielwiese', f'weiterzeichnen geht nicht oder die Spielwiese zählt nicht: {b}')
    await finger([(64,186),(56,130),(62,72),(120,50),(174,48),(250,60),(284,92),(290,200)]); c=await lies(); ok(330<c['m']<=420.5, f'länger als seine Ausdauer: {c}'); await pg.tap('.nochmal'); await pg.wait_for_timeout(120); q=await lies(); ok(q['m']==0 and not q['los'], f'neu zeichnen: {q}')
    await finger([(172,258),(160,240)]); q=await lies(); ok(not q['los'] and 'kurz' in q['text'], f'zu kurz: {q}')
    for z,wort in (("gassi:{bis:Date.now()+20*6e4,mal:1}",'20 Min'),("schlaf:{seit:Date.now(),bis:Date.now()+6e5,von:.2,wach:0}",'schläft tief')):
        await js("()=>{const s=__spiel,h=s.stand.hund; window.__alt={gassi:h.gassi,schlaf:h.schlaf}; Object.assign(h,{%s}); s.tuerMenue.oeffne()}"%z); await finger([(172,258),(120,206),(64,186)]); q=await lies(); ok(not q['los'] and wort in q['text'], f'geht trotzdem los ({wort}): {q}'); await js("()=>Object.assign(__spiel.stand.hund,__alt)")
    await js("()=>__spiel.tuerMenue.oeffne('wett')"); ok('Anfänger' in await pg.inner_text('#tuerkarte'), 'die Wettkämpfe fehlen'); await pg.wait_for_timeout(400); await pg.tap('[data-seite=gassi]'); ok(await pg.is_visible('.landkarte'), 'zurück zur Karte geht nicht'); await js("()=>__spiel.tuerMenue.zu()")

# läuft n Bilder mit dem Stick (x,y) und passt auf: niemand springt, steckt ineinander, verlässt den Weg oder reißt sich los
LAUF='''([n,x,y])=>{ window.__ohneBild=1; const s=__spiel,g=s.gassi,f=new Set(); s.joy.x=x; s.joy.y=y; const G=g.sie,H=g.ich.H; let gx=G.x,gz=G.z,hx=H.x,hz=H.z,eng=0; for(let i=0;i<n&&g.an&&g.stand==="weg";i++){ s.bildschritt(1/60); if(!isFinite(G.x+G.z+G.w+H.x+H.z+H.w+g.kam.position.x+g.kam.position.y)){ f.add("NaN"); break; } const a=Math.hypot(G.x-gx,G.z-gz), b=Math.hypot(H.x-hx,H.z-hz), d=Math.hypot(H.x-G.x,H.z-G.z); if(a>0.085) f.add("sie springt "+a.toFixed(2)); if(b>0.16) f.add("er springt "+b.toFixed(2)+" "+(g.lockt?.art??"")); if(d>2.75) f.add("die Leine ist zu lang "+d.toFixed(2)); eng=d<0.30?eng+1:0; if(eng>40) f.add("sie steht in ihm "+d.toFixed(2)); if(G.q<-2.45||G.q>3.4) f.add("neben dem Weg "+G.q.toFixed(2)); if(g.kam.position.y<0.3) f.add("Kamera im Boden"); gx=G.x; gz=G.z; hx=H.x; hz=H.z; } s.joy.x=s.joy.y=0; return {f:[...f],s:G.s,q:G.q,stand:g.stand,laeuft:g.laeuft}; }'''
START='''async([P,mehr])=>{ const s=__spiel,h=s.stand.hund,G=await import("./gassi.js"); window.__ohneBild=1; if(s.gassi.laeuft) return "läuft noch"; Object.assign(h.zustand,{hunger:.1,durst:.1,energie:1,laune:.7,magen:0,fell:.1,...mehr}); h.schlaf.bis=0; h.gassi.bis=0; const Z=G.zeichnung(G.reichweite(h)); for(const [x,y] of P) Z.zieh({x,y}); s.gassi.los(Z.ganz); for(let i=0;i<80;i++) s.bildschritt(1/60); if(!mehr.mit) s.gassi.liste.length=0; return s.gassi.weg.n; }'''      # ohne `mit` liegt nichts am Weg
DORF=[[200,235],[240,230],[282,205],[292,150],[284,92],[250,70],[230,120]]; WIESE=[[126,206],[92,194],[62,186]]; WALD=[[126,206],[60,150],[30,120],[60,70],[110,60],[130,120]]

async def weg(pg, ok, info):
    js=pg.evaluate; lauf=lambda n,x=0,y=0: js(LAUF,[n,x,y])
    vor=await js("()=>{const s=__spiel; s.betrete('wohnen'); Object.assign(s.ich,s.zimmerAlle.wohnen.punkt(1,.8,2)); s.sicht.w=.66; s.sicht.h=.5; s.sicht.d=6.4; for(let i=0;i<30;i++) s.bildschritt(1/60); return [s.sicht.w,s.sicht.h,s.sicht.d]}"); n=await js(START,[DORF,{}]); ok(isinstance(n,(int,float)) and n>330, f'geht nicht los: {n}'); ok(await js("document.body.classList.contains('spaziert')&&__spiel.figur.objekt.parent===__spiel.gassi.landschaft.szene&&__spiel.welpe.objekt.parent===__spiel.gassi.landschaft.szene"), 'sie sind nicht draußen')
    alle=[]; z=await lauf(240,0,-1); alle+=z['f']; ok(11<z['s']<16.5, f'sie läuft nicht gleich schnell wie zu Hause: {z}'); a=z['s']; z=await lauf(240,0,-.42); alle+=z['f']; ok(2.5<z['s']-a<6.5, f'leicht gedrückt geht sie nicht: {z["s"]-a}')
    q=await js("()=>{const s=__spiel; s.merke(); const w=JSON.parse(localStorage.pawvale_haushalt).wo; return [w.sicht.d,w.ort]}"); ok(abs(q[0]-vor[2])<.01 and q[1]=='wohnen', f'unterwegs wird der Platz zu Hause falsch gespeichert: {q}')
    # quer und rückwärts, stehen bleiben: nichts klemmt, nichts springt
    import random; w=random.Random(4)
    for i in range(26): z=await lauf(70,w.uniform(-1,1),w.uniform(-1,1) if i%3 else 0); alle+=z['f']
    z=await lauf(420); alle+=z['f']; ok(await js("!!__spiel.gassi.ich&&Math.hypot(__spiel.gassi.ich.H.x-__spiel.gassi.sie.x,__spiel.gassi.ich.H.z-__spiel.gassi.sie.z)<1.6"), 'steht sie, kommt er nicht zu ihr')
    for x in (-.35,.3,0):      # am Rand entlang und geradeaus: nirgends hängen bleiben
        a=(await lauf(1))['s']; z=await lauf(900,x,-.95); alle+=z['f']; ok(z['stand']!='weg' or z['s']-a>32, f'bleibt hängen bei {a:.0f} m mit {x}: {z}')
    f=await js("()=>__spiel.sicht.w"); await js("()=>{__spiel.sicht.w+=2.2}"); z=await lauf(300,0,-1); alle+=z['f']; await js("w=>{__spiel.sicht.w=__spiel.gassi.weg?__spiel.sicht.w-2.2:w}",f)
    for i in range(40):
        z=await lauf(300,0,-1); alle+=z['f']
        if z['stand']!='weg': break
    ok(z['stand'] in ('da','karte'), f'kommt nicht an: {z}'); await js(LAUF.replace('g.an&&g.stand==="weg"','g.an'),[90,0,0]); ok(await pg.is_visible('#gassiende'), 'keine Karte am Ende'); z=await js("()=>({...__spiel.stand.hund.zustand,pause:(__spiel.stand.hund.gassi.bis-Date.now())/6e4})"); info['nach der langen Runde']={k:round(z[k],2) for k in ('energie','durst','hunger','fell','laune','pause')}; ok(z['energie']<.45 and .7<z['fell']<=1 and 29<z['pause']<=30, f'nach der Runde: {z}')
    await pg.wait_for_timeout(500); await pg.tap('#gassiende .weiter'); await js("()=>{for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}"); q=await js("()=>{const s=__spiel,t=s.zimmerAlle.wohnen.haustuer; return {an:s.gassi.laeuft,szene:s.figur.objekt.parent===s.szene,hund:s.welpe.objekt.parent===s.zimmerAlle.wohnen.haus,tuer:Math.hypot(t.x-s.ich.x,t.z-s.ich.z),nah:Math.hypot(s.HUND.x-s.ich.x,s.HUND.z-s.ich.z),d:s.sicht.d,klasse:document.body.className,frei:!s.zimmerAlle.wohnen.hindernisse.some(h=>s.moebel.abstand(h,s.HUND.x,s.HUND.z)<.08),schlaufe:!!s.welpe.K.brust.children.find(c=>c.geometry?.type==='TubeGeometry')}}")
    ok(not q['an'] and q['szene'] and q['hund'] and q['tuer']<1.6 and q['nah']<2.4 and abs(q['d']-vor[2])<.01 and q['klasse']=='' and q['frei'] and not q['schlaufe'], f'wieder zu Hause stimmt etwas nicht: {q}'); ok('ruht' in await js("()=>{__spiel.tuerMenue.oeffne('gassi'); return document.querySelector('#tuerkarte footer .fein').textContent}"), 'die Pause gilt nicht'); await js("()=>__spiel.tuerMenue.zu()")
    # mittendrin aufhören: fragt nach, hält so lange an
    await js(START,[WALD,{}]); await lauf(900,0,-1); await pg.wait_for_timeout(100); await pg.tap('#gassiraus'); a=await js("__spiel.gassi.sie.s"); await js("()=>{__spiel.joy.y=-1; for(let i=0;i<60;i++) __spiel.bildschritt(1/60); __spiel.joy.y=0}"); ok(await js("__spiel.gassi.sie.s")==a and await pg.is_visible('#gassifrage'), 'läuft weiter, während gefragt wird'); await pg.tap('#gassifrage [data-tun=bleib]'); z=await lauf(60,0,-1); ok(z['s']>a, 'Weiterlaufen geht nicht'); await pg.tap('#gassiraus'); await pg.tap('#gassifrage [data-tun=raus]'); await js("()=>{for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}"); q=await js("()=>[__spiel.gassi.laeuft,__spiel.stand.hund.gassi.bis>Date.now()+28*6e4,__spiel.stand.hund.zustand.fell]"); ok(q[0]==False and q[1] and .15<q[2]<.6, f'nach dem Aufhören: {q}')
    for t in sorted(set(alle)): ok(False, 'unterwegs: '+t)

async def unterwegs(pg, ok, info):
    """Geschenkbox, Pfütze, Müll, Häufchen, Nachbarshund: jedes mit richtigen Fingern oder an der Leine"""
    js=pg.evaluate; lauf=lambda n,x=0,y=0: js(LAUF,[n,x,y]); G='__spiel.gassi'; alle=[]
    async def bis(f,sek=20,y=-.45,x=0):
        for i in range(int(sek*6)):
            if await js(f): return True
            alle.extend((await lauf(10,x,y))['f'])
        return bool(await js(f))
    async def tippe(art): await pg.touchscreen.tap(*await js("a=>{ __spiel.bildschritt(1/600); const g=__spiel.gassi,T=__THREE,e=a==='hund'?null:g.liste.find(e=>e.art===a&&!e.fertig&&e.ding); const p=a==='hund'?g.ich.objekt.position.clone().add(new T.Vector3(0,.25,0)):new T.Vector3(e.x,.1,e.z); g.kam.updateMatrixWorld(); p.project(g.kam); return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]; }",art)); await pg.wait_for_timeout(60)
    async def neu(L,mehr={}):
        n=await js(START,[DORF,{'mit':1,**mehr}]); ok(isinstance(n,(int,float)), f'geht nicht los: {n}'); await js("async L=>{ const K=await import('./klassen.js'),g=__spiel.gassi; g.liste.length=0; if(g.gast) g.gast.e=null; for(const e of L) g.liste.push(e.art==='nachbar'?{...e,wer:K.NACHBARN[2]}:e); }",L)
        for i in range(60):
            if await js(G+'.gast'): break
            await pg.wait_for_timeout(100)
    async def raus(): await js("()=>{document.getElementById('gassiraus').click(); document.querySelector('#gassifrage [data-tun=raus]').click(); for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}")
    reiz=lambda i: js("i=>{__spiel.gassi.liste[i].reizt=true}",i)
    # Box: antippen, sie geht hin und macht auf. Der Inhalt ist sofort gespeichert, der Vorrat sinkt
    await js("()=>{const h=__spiel.stand.haus; h.kisten={n:3,am:Date.now()}; h.fund.seit=0; h.muenzen=100; h.tasche={}; h.inventar.leckerli={}; __spiel.stand.hund.freunde={}}"); await neu([{'art':'kiste','s':13,'q':1.6},{'art':'kiste','s':24,'q':-1.7}]); await bis(G+'.sie.s>8.5'); await tippe('kiste'); ok(await bis(G+'.liste[0].fund',9,0), 'die Box geht beim Antippen nicht auf'); q=await js("()=>{const h=JSON.parse(localStorage.pawvale_haushalt); return [h.kisten.n,h.fund.seit,h.muenzen+Object.values(h.tasche).reduce((a,b)=>a+b,0),__spiel.gassi.liste[0].fund.zahl,document.getElementById('gassioben').innerText]}"); ok(q[0]==2 and q[1]==1 and q[2]==100+q[3] and str(q[3]) in q[4], f'Inhalt der Box: {q}'); await lauf(90)
    await js("()=>{__spiel.stand.haus.kisten={n:0,am:Date.now()}}"); await bis(G+'.sie.s>20'); await bis(G+'.liste[1].fertig',14,-.45,-.42); ok(await js(G+'.liste[1].fertig&&!'+G+'.liste[1].fund'), 'eine Box ohne Vorrat gibt trotzdem etwas oder geht nicht auf: '+str(await js('()=>{const g=__spiel.gassi,e=g.liste[1]; return [!!e.fertig,!!e.fund,g.sie.s,e.s]}'))); await raus()
    # Pfütze: er springt hinein und wird schmutziger, aber nur einmal je Pfütze. Zieht sie ihn weiter, bleibt er draußen
    await neu([{'art':'pfuetze','s':12,'q':.4,'r':.6}]); await bis(G+'.liste[0].ding'); await reiz(0); a=await js('__spiel.stand.hund.zustand.fell'); s=await js(G+'.sie.s'); ok(await bis(G+'.liste[0].nass',14), 'er springt nicht in die Pfütze'); await lauf(200); b=await js('__spiel.stand.hund.zustand.fell'); ds=await js(G+'.sie.s'); n=await js(G+'.weg.n'); ok(abs(b-a-.12-.65*(ds-s)/n)<.012, f'Pfütze macht falsch schmutzig: {b-a:.3f}')
    await raus(); trocken=False
    for i in range(3):
        await neu([{'art':'pfuetze','s':18,'q':1.4,'r':.5}]); await bis(G+'.sie.s>11',20,-.8,-.7); await reiz(0); await bis(G+'.sie.s>24',14,-1,-.7); trocken=trocken or not await js(G+'.liste[0].nass'); await raus()
    ok(trocken, 'er lässt sich nicht an der Pfütze vorbeiziehen')
    # Müll: rufen hilft, ziehen hilft, sonst wird ihm flau. Aufheben geht auch
    for wie in ('rufen','ziehen','nichts','aufheben'):
        await neu([{'art':'muell','s':14,'q':1.0,'sorte':1}]); await bis(G+'.liste[0].ding'); await js("w=>{__spiel.gassi.liste[0].reizt=w!=='aufheben'}",wie)
        if wie=='aufheben': await bis(G+'.sie.s>10.5'); await tippe('muell'); ok(await bis(G+'.liste[0].weg',9,0), 'Müll aufheben geht nicht')
        else:
            ok(await bis(G+".lockt?.art==='muell'",14), 'er will nicht zum Müll'); await lauf(50)
            if wie=='rufen': await tippe('hund'); await lauf(120)
            elif wie=='ziehen': await lauf(200,-.5,1)
            else: await lauf(420)
        z=await js("()=>[__spiel.stand.hund.zustand.magen,__spiel.gassi.liste[0].fertig,__spiel.gassi.beute.muell]"); ok(z[1] and (.7<=z[0]<.95 and z[2]==1 if wie=='nichts' else z[0]<.1 and z[2]==0), f'Müll, {wie}: {z}'); await raus()
    # Häufchen: sie muss warten, dann antippen. Bleibt es liegen, kostet es am Ende fünf Münzen
    for putzt in (True,False):
        await js('()=>{__spiel.stand.haus.muenzen=60}'); await neu([{'art':'haufen','s':10,'q':1.55}]); ok(await bis(G+".lockt?.art==='haufen'",14), 'er macht kein Häufchen'); a=await js(G+'.sie.s'); z=await lauf(150,0,-1); alle.extend(z['f']); ok(z['s']-a<3.6, f'sie zieht ihn dabei weiter: {z["s"]-a}'); ok(await bis(G+'.liste[0].ding',10,0), 'kein Häufchen da')
        if putzt: await lauf(60); await tippe('haufen'); ok(await bis(G+'.liste[0].fertig',9,0), 'wegräumen geht nicht')
        await lauf(400,0,-1); await raus(); m=await js('__spiel.stand.haus.muenzen'); ok(m==(60 if putzt else 55), f'Häufchen {"weggeräumt" if putzt else "liegen gelassen"}: {m} Münzen')
    # Nachbarshund: stehen bleiben, dann kennen sie sich. Weiterziehen zählt nicht
    for bleibt in (False,True):
        await js('()=>{__spiel.stand.hund.freunde={}}'); await neu([{'art':'nachbar','s':18,'q':1.7}]); ok(await bis(G+".lockt?.art==='nachbar'",20), 'er begrüßt den Nachbarn nicht'); ok('Brownie' in await js("document.getElementById('gassioben').innerText"), 'der Name fehlt')
        if bleibt: await lauf(330)
        else: await lauf(260,-.4,-1)
        q=await js("()=>__spiel.stand.hund.freunde.Brownie?.p??0"); ok((q>.04) if bleibt else q==0, f'Nachbar, {"bleibt" if bleibt else "zieht weiter"}: {q}'); await raus()
    # ganze Runden mit allem, was der Zufall bringt, und wilden Fingern: Man kommt immer an
    import random; w=random.Random(9); zeiten=[]
    for k,R in enumerate((DORF,WALD,WIESE,DORF,WALD)):
        await js("()=>{__spiel.stand.haus.kisten={n:3,am:Date.now()}}"); n=await js(START,[R,{'mit':1}]); m=0
        while m<60*60*8:
            wild=w.random()<.35; z=await lauf(60 if wild else 150, w.uniform(-1,1) if wild else w.uniform(-.25,.25), w.uniform(-1,.4) if wild else -w.uniform(.5,1)); alle.extend(z['f']); m+=60 if wild else 150
            if z['stand'] in ('tor','wiese'):      # die Runde führt durch die Spielwiese: gleich wieder hinaus
                for i in range(40):
                    await js("()=>{const g=__spiel.gassi; if(g.stand==='wiese'&&!g.wiese.fertig) document.querySelector('#gassiunten [data-weiter]')?.click(); for(let i=0;i<30;i++) __spiel.bildschritt(1/60)}")
                    if await js(G+".stand==='weg'"): break
                continue
            if z['stand']!='weg': break
        ok(z['stand']!='weg', f'Runde {k} kommt nicht an, hängt bei {z["s"]:.0f} von {n}'); zeiten.append(round(m/60)); await js(LAUF.replace('g.an&&g.stand==="weg"','g.an'),[60,0,0]); await js("()=>{document.querySelector('#gassiende .weiter')?.click(); for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}"); ok(not await js(G+'.laeuft'), f'Runde {k} hört nicht auf')
    info['Sekunden je Runde']=zeiten
    for t in sorted(set(alle)): ok(False, 'mit Ereignissen: '+t)

# Rechnen: Münzen, seltene Funde, Freundschaften, Bindung. Je 60 Läufe, der mittlere zählt
RECHNUNG='''async()=>{ const G=await import("./gassi.js"), S=await import("./stand.js"), STD=3.6e6, mitte=l=>[...l].sort((a,b)=>a-b)[l.length>>1], neu=n=>{ const d=S.pruefe(JSON.stringify({spiel:"PawVale",v:2,haushalt:{muenzen:0},hunde:{liste:[{id:"hund1",name:"Bobby"+n}]}})); return [d.haushalt,d.hunde.liste[0]]; }, tag=t=>S.tag(new Date(2027,0,1+t)); const aus={};
  for(const [name,uhr] of [["einmal am Tag",[18]],["zweimal am Tag",[8,19]],["alle halbe Stunde",Array.from({length:30},(_,i)=>8+i/2)]]){ const M=[],E=[],A=[]; for(let r=0;r<60;r++){ const [h]=neu(r), w=G.wuerfelAus(r*7919+5); let funde=[], noch=G.SPEZIAL.length||5; const viel=G.SPEZIAL.length>0; for(let t=0;t<120;t++) for(const u of uhr){ const j=(t*24+u+90)*STD; for(let k=G.kisten(h,j);k>0;k--){ G.nimmKiste(h,j); h.tasche={}; const f=G.machAuf(h,w); if(f.art==="spielzeug") funde.push(t+1); } } M.push(h.muenzen/120); E.push(funde[0]??999); A.push(viel?funde[noch-1]??999:0); } aus[name]={"Münzen am Tag":+mitte(M).toFixed(1),"erster seltener Fund (Tag)":mitte(E),"alle fünf (Tag)":mitte(A)}; }
  for(const [name,je] of [["jeden Tag auf der Wiese",1],["jeden zweiten Tag",.5]]){ const R=[[],[],[],[]]; for(let r=0;r<60;r++){ const [h,d]=neu(r), w=G.wuerfelAus(r*31+7), z=[0,0,0,0]; for(let t=0;t<150;t++){ if(w()>=je) continue; const T=tag(t+r*200); for(const n of [...G.wieseHeute(h,[d],T).map(n=>[n.name,G.FREUND.amTag]),[G.nachbar(h,d,[],w).name,G.FREUND.weg]]){ const f=d.freunde[n[0]]??={p:0,tag:"",heute:0}; f.p=Math.min(1,f.p+n[1]); } const st=Object.values(d.freunde).map(f=>G.freundStufe(f.p)); [[2,1],[3,1],[4,1],[4,3]].forEach(([s,n],i)=>{ if(!z[i]&&st.filter(q=>q>=s).length>=n) z[i]=t+1; }); } z.forEach((v,i)=>R[i].push(v||999)); } aus[name]=Object.fromEntries(["Kumpel","Freund","bester Freund","drei beste Freunde"].map((n,i)=>[n,mitte(R[i])])); }
  { const tage=(plus)=>{ let b=.1; for(let t=1;t<200;t++){ b+=Math.min(S.BINDUNG.ganz,.035+plus)*(1-.6*b); if(b>=1) return t; } return 200; }; aus["100 % Bindung (Tag)"]={vorher:tage(0),"mit Spaziergang und Wiese":tage(S.BINDUNG.spaziergang+S.BINDUNG.wiese),"überhaupt möglich":tage(9)}; }
  return aus; }'''
WIESENLAUF='''([n,wurf])=>{ window.__ohneBild=1; const s=__spiel,g=s.gassi,f=new Set(), D=()=>[g.ich,...g.wiese.hunde.map(o=>o.D_)]; let vor=D().map(d=>[d.H.x,d.H.z]), geholt=0, war=''; for(let i=0;i<n&&g.stand==="wiese";i++){ const T=s.spielzeug,b=T.D.ball; if(wurf&&i%420===150&&!T.hand&&b.wo!=="maul") T.nimm(b); if(wurf&&i%420===240&&T.hand){ const a=Math.random()*6.28; g.wiese.wirfNach({x:g.sie.x+Math.cos(a)*5,z:g.sie.z+Math.sin(a)*4}); } s.bildschritt(1/60); if(b.wo!==war){ war=b.wo; if(war==="maul"&&b.wer===g.ich.H) geholt++; }
    D().forEach((d,k)=>{ const H=d.H; if(!isFinite(H.x+H.z+H.w)) f.add("NaN bei Hund "+k); const q=Math.hypot(H.x-vor[k][0],H.z-vor[k][1]); if(q>.16) f.add("Hund "+k+" springt "+q.toFixed(2)); vor[k]=[H.x,H.z]; if(Math.abs(H.x)>9.9||Math.abs(H.z)>8.5) f.add("Hund "+k+" ist durch den Zaun"); }); if(b.wo==="raum"&&(Math.abs(b.x)>9.8||Math.abs(b.z)>8.4||!isFinite(b.x))) f.add("der Ball ist draußen"); } return {f:[...f],geholt,stand:g.stand,freunde:Object.fromEntries(Object.entries(s.stand.hund.freunde).map(([a,b])=>[a,b.p])),z:{...s.stand.hund.zustand},heute:s.stand.hund.heute.bindung}; }'''

async def wiese(pg, ok, info):
    js=pg.evaluate; G='__spiel.gassi'
    # wer ist da: drei verschiedene, gespeichert, morgen andere, neu laden ändert nichts
    r=await js('''async()=>{ const G=await import("./gassi.js"), h=JSON.parse(JSON.stringify(__spiel.stand.haus)), d={name:"Mokka",farbe:"gelb",freunde:{}}; h.wiese={tag:"",wer:[]}; const a=G.wieseHeute(h,[d],"2027-01-01").map(n=>n.name), b=G.wieseHeute(h,[d],"2027-01-01").map(n=>n.name), k=JSON.parse(JSON.stringify(h)); k.wiese={tag:"",wer:[]}; const c=G.wieseHeute(k,[d],"2027-01-01").map(n=>n.name); let ueber=0, gleich=0, eigene=0; const alle=new Set(a); for(let t=2;t<120;t++){ const vor=[...h.wiese.wer], l=G.wieseHeute(h,[d],"2027-"+t); if(new Set(l.map(n=>n.fell)).size<3) gleich++; if(l.some(n=>vor.includes(n.name))) ueber++; if(l.some(n=>n.name==="Mokka"||n.fell==="gelb")) eigene++; l.forEach(n=>alle.add(n.name)); } return {a,b,c,ueber,gleich,eigene,viele:alle.size}; }'''); ok(r['a']==r['b']==r['c'] and len(r['a'])==3 and r['ueber']==r['gleich']==r['eigene']==0 and r['viele']>30, f'wer auf der Wiese ist: {r}')
    async def hin(mehr={}):
        n=await js(START,[WIESE,mehr]); ok(isinstance(n,(int,float)), f'geht nicht los: {n}')
        for i in range(150):
            if await js(G+'.gaeste.length'): break
            await pg.wait_for_timeout(100)
        for i in range(60):
            if await js(G+".stand==='wiese'"): break
            await js("()=>{const s=__spiel; s.joy.y=-1; for(let i=0;i<60;i++) s.bildschritt(1/60); s.joy.y=0}")
        ok(await js(G+".stand==='wiese'"), 'kommt nicht auf die Spielwiese')
    bilder=lambda n: js("n=>{for(let i=0;i<n;i++) __spiel.bildschritt(1/60)}",n)
    await js("async()=>{const s=__spiel,h=s.stand.haus; for(const id of ['ball','tau']){ if(!h.inventar.spielzeug.includes(id)) h.inventar.spielzeug.push(id); s.spielzeug.dazu(id); } h.beutel=['ball','tau']; s.stand.hund.freunde={}; s.stand.hund.heute={tag:'',bindung:{}}; h.wiese={tag:'',wer:[]}}"); await hin({'durst':.45}); q=await js("()=>({hunde:"+G+".wiese.hunde.map(o=>o.wer.name), gespeichert:JSON.parse(localStorage.pawvale_haushalt).wiese.wer, knoepfe:[...document.querySelectorAll('#gassiunten [data-ball]')].map(b=>b.dataset.ball).join(), reihe:document.getElementById('wiesenhunde').innerText, leine:"+G+".leine.netz.visible, karte:document.getElementById('gassikarte').hidden})"); ok(q['hunde']==q['gespeichert'] and len(set(q['hunde']))==3 and q['knoepfe']=='ball,tau' and all(n in q['reihe'] for n in q['hunde']) and not q['leine'] and q['karte'], f'auf der Wiese stimmt etwas nicht: {q}')
    # mit dem Finger: Ball nehmen, auf den Boden tippen, er bringt ihn zurück
    await bilder(20); await pg.wait_for_timeout(100); await pg.tap('#gassiunten [data-ball=ball]'); ok(await js("__spiel.spielzeug.hand?.id")=='ball', 'der Ball kommt nicht in die Hand'); await bilder(60);
    for i in range(6):
        p=await js("i=>{const g=__spiel.gassi,v=new __THREE.Vector3(g.sie.x+[.3,-1.2,1.4,-.4,.9,-2][i],0,g.sie.z-[3.4,3,2.8,4,3.6,3.2][i]); g.kam.updateMatrixWorld(); v.project(g.kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}",i); await pg.touchscreen.tap(*p); await pg.wait_for_timeout(60)
        if not await js("!!__spiel.spielzeug.hand"): break
        await bilder(60)      # da stand gerade ein Hund
    ok(await js("!__spiel.spielzeug.hand&&__spiel.spielzeug.D.ball.ort==='wiese'"), 'auf den Boden tippen wirft nicht'); da=False
    for i in range(120):
        await bilder(15)
        if await js("__spiel.spielzeug.D.ball.wo==='maul'"): da=True
        elif da: break
    q=await js("()=>{const g=__spiel.gassi,b=__spiel.spielzeug.D.ball; return Math.hypot(b.x-g.sie.x,b.z-g.sie.z)}"); ok(da and q<6, f'keiner holt den Ball: {da} {q}')
    # mitten auf der Wiese gespeichert und neu geladen: zu Hause, das Spielzeug in der Kiste
    q=await js("()=>{const s=__spiel; s.merke(); const h=JSON.parse(localStorage.pawvale_haushalt); return [h.wo.ort,h.wo.spielzeug.ball?.ort??'']}"); ok(q==['wohnen',''], f'auf der Wiese falsch gespeichert: {q}')
    # vier Minuten spielen: alles bleibt im Zaun, niemand springt, Freundschaft nur bis zur Tagesgrenze
    alle=set(); g=0
    for i in range(16): z=await js(WIESENLAUF,[900,i%2==0]); alle|=set(z['f']); g+=z['geholt']
    f=z['freunde']; info['nach vier Minuten Wiese']={'geholt':g,'Freunde':{k:round(v,2) for k,v in f.items()},'Energie':round(z['z']['energie'],2),'Bindung heute':{k:round(v,4) for k,v in z['heute'].items()}}; ok(g>=3, f'er holt fast nie: {g}'); ok(len(f)==3 and all(.04<v<=.1701 for v in f.values()), f'Freundschaft wächst falsch: {f}'); ok(z['z']['durst']<.35, 'er trinkt nicht aus dem Napf'); ok(z['heute'].get('wiese',0)<=.0051 and z['heute'].get('spielen',0)<=.0101, f'Bindung über der Tagesgrenze: {z["heute"]}'); [ok(False,'Wiese: '+t) for t in sorted(alle)]
    # einen Hund oben antippen: Er läuft hin
    await js("()=>{const s=__spiel; if(s.spielzeug.hand) s.spielzeug.leg(); Object.assign(s.stand.hund.zustand,{energie:.9})}"); await bilder(120); await pg.tap('#wiesenhunde [data-gast="2"]'); nah=9
    for i in range(80): await bilder(12); nah=min(nah,await js("()=>{const g=__spiel.gassi,a=g.ich.H,b=g.wiese.hunde[2].H; return Math.hypot(a.x-b.x,a.z-b.z)}"))
    ok(nah<1.2, f'antippen schickt ihn nicht zu dem Hund: {nah}')
    # müde: er holt nichts mehr, der Heimweg reicht trotzdem
    await js("()=>{__spiel.stand.hund.zustand.energie=.2}"); await bilder(1500); q=await js("()=>{const g=__spiel.gassi; return [g.wiese.matt(),Math.hypot(g.ich.H.x-g.sie.x,g.ich.H.z-g.sie.z)]}"); ok(q[0] and q[1]<2.6, f'müde legt er sich nicht zu ihr: {q}')
    # hinaus durchs Tor: laufen und Knopf
    await js("()=>{const s=__spiel; s.spielzeug.nimm(s.spielzeug.D.tau)}"); await pg.tap('#gassiunten [data-weiter]')
    for i in range(60):
        await bilder(20)
        if await js(G+".stand==='weg'"): break
    q=await js("()=>{const g=__spiel.gassi; return {stand:g.stand,s:g.sie.s-g.weg.halt.spielwiese,leine:g.leine.netz.visible,zeug:['ball','tau'].map(i=>__spiel.spielzeug.D[i].wo).join(),hand:!!__spiel.spielzeug.hand,reihe:document.getElementById('wiesenhunde').hidden,laeuftmit:Math.hypot(g.ich.H.x-g.sie.x,g.ich.H.z-g.sie.z)<2.5}}"); ok(q['stand']=='weg' and 3<q['s']<8 and q['leine'] and q['zeug']=='kiste,kiste' and not q['hand'] and q['reihe'] and q['laeuftmit'], f'nach der Wiese: {q}')
    for i in range(40):
        z=await js(LAUF,[300,0,-1])
        if z['stand']!='weg': break
    ok(z['stand']!='weg', f'nach der Wiese kommt man nicht nach Hause: {z}'); await js(LAUF.replace('g.an&&g.stand==="weg"','g.an'),[60,0,0]); ende=await pg.inner_text('#gassiende'); ok(all(n in ende for n in f), 'die Freunde fehlen auf der Karte am Ende'); await js("()=>{document.querySelector('#gassiende .weiter').click(); for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}")
    # am selben Tag noch einmal: dieselben Hunde, die Freundschaft wächst nicht weiter. Selbst durchs Tor hinaus
    await hin(); ok(await js(G+".wiese.hunde.map(o=>o.wer.name).sort().join()")==','.join(sorted(f)), 'am selben Tag sind andere Hunde da'); vor=await js("()=>JSON.stringify(Object.values(__spiel.stand.hund.freunde).map(f=>f.p))"); await js("()=>{for(const f of Object.values(__spiel.stand.hund.freunde)) f.heute=.17}"); await js(WIESENLAUF,[3000,False]); ok(vor==await js("()=>JSON.stringify(Object.values(__spiel.stand.hund.freunde).map(f=>f.p))"), 'Freundschaft wächst über die Tagesgrenze'); await js("()=>{const s=__spiel; s.sicht.w=Math.PI}")
    for i in range(80):
        x=await js(G+'.sie.x'); await js("x=>{const s=__spiel; s.joy.y=-1; s.joy.x=Math.max(-.6,Math.min(.6,x*.8)); for(let i=0;i<20;i++) s.bildschritt(1/60); s.joy.x=s.joy.y=0}",x)
        if await js(G+".stand!=='wiese'"): break
    await bilder(60); ok(await js(G+".stand==='weg'"), 'durchs Tor laufen geht nicht'); await js("()=>{document.getElementById('gassiraus').click(); document.querySelector('#gassifrage [data-tun=raus]').click(); for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}")
    # Tasche: einpacken, auspacken, höchstens drei
    await js("()=>{const s=__spiel; for(const id of ['frosch','blatt']){ if(!s.stand.haus.inventar.spielzeug.includes(id)) s.stand.haus.inventar.spielzeug.push(id); s.spielzeug.dazu(id); } s.stand.haus.beutel=[]; document.getElementById('taschenknopf').click()}"); await pg.wait_for_timeout(700)
    for id in ('ball','frosch','blatt','tau'): await pg.tap(f'#beutel [data-pack={id}]')
    ok(await js("__spiel.stand.haus.beutel.join()")=='ball,frosch,blatt' and 'Mehr passt' in await pg.inner_text('#beuteltext'), 'einpacken'); await pg.tap('#beutel [data-pack=frosch]'); ok(await js("JSON.parse(localStorage.pawvale_haushalt).beutel.join()")=='ball,blatt', 'auspacken oder nicht gespeichert'); await js("()=>document.querySelector('#tasche [data-zu]').click()")

async def funde(pg, ok, info):
    js=pg.evaluate; G='__spiel.gassi'; bilder=lambda n: js("n=>{window.__ohneBild=1; for(let i=0;i<n;i++) __spiel.bildschritt(1/60)}",n)
    # Regeln: fünf Stück, kein Preis, nicht zu kaufen, jedes nur einmal, höchstens sechs Glitzermünzen am Tag, Abend nach der Uhr
    r=await js('''async()=>{ const G=await import("./gassi.js"), W=await import("./waren.js"), S=await import("./stand.js"), f=[], h=JSON.parse(JSON.stringify(__spiel.stand.haus)); h.inventar.spielzeug=["ball"]; h.muenzen=9999; h.fund={seit:0,tag:"",prisma:0}; if(G.SPEZIAL.join()!=="blasenstab,aeroring,bumerang,leuchtscheibe,prisma") f.push("andere Fundstücke "+G.SPEZIAL); for(const id of G.SPEZIAL) if(W.kaufbar(h,"spielzeug",id)||W.kaufe(h,"spielzeug",id)||W.SPIELZEUG[id].preis!==undefined||W.vorrat(h,"spielzeug",id)) f.push(id+" ist zu kaufen");
      const da=[]; for(let i=0;i<20000;i++){ const m=G.machAuf(h); if(m.art==="spielzeug") da.push(m.id); } if(da.length!==5||new Set(da).size!==5) f.push("Funde: "+da); let n=0; for(let i=0;i<200;i++) n+=G.prismaFang(h); if(n!==6) f.push("Glitzermünzen am Tag: "+n); const a=(m,t,s,mi=0)=>G.abendlicht(new Date(2027,m,t,s,mi)); if(a(6,1,12)||a(0,5,12)||a(6,1,18)||a(0,5,19)!==1||a(6,1,23)!==1||a(0,5,3)!==1||a(6,1,8)) f.push("Abend stimmt nicht"); for(let m=0;m<12;m++) for(let s=0;s<24;s+=.25){ const v=a(m,9,s|0,s%1*60); if(!(v>=0&&v<=1)) f.push("Abend "+m+" "+s+" "+v); } return f; }'''); [ok(False,'Funde: '+t) for t in r]
    # unterwegs gefunden: in der Karte am Ende, im Spielstand und in der Kiste, nicht im Katalog
    await js("()=>{const h=__spiel.stand.haus; h.kisten={n:3,am:Date.now()}; h.fund.seit=1e7}"); n=await js(START,[[[200,235],[240,230]],{}]); ok(isinstance(n,(int,float)), f'Fund: geht nicht los {n}'); await js("()=>{__spiel.gassi.liste.push({art:'kiste',s:14,q:1.6})}")
    da=lambda: js("async()=>{const G=await import('./gassi.js'); return __spiel.stand.haus.inventar.spielzeug.filter(id=>G.SPEZIAL.includes(id))}")
    for i in range(40):
        await js(LAUF,[20,0,-.6]); p=await js("()=>{const g=__spiel.gassi,e=g.liste[0]; if(!e||g.sie.s<8.5) return null; g.kam.updateMatrixWorld(); const v=new __THREE.Vector3(e.x,.2,e.z).project(g.kam); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}")
        if p and 10<p[0]<380 and 90<p[1]<770: await pg.touchscreen.tap(*p); await pg.wait_for_timeout(60); await bilder(60*8)
        if await da(): break
    l=await da(); ok(len(l)==1, f'kein Fund aus der Box: {l} {p}'); id=l[0] if l else 'prisma'; ok(await js("id=>!!__spiel.spielzeug.D[id]&&__spiel.spielzeug.D[id].wo==='kiste'&&JSON.parse(localStorage.pawvale_haushalt).inventar.spielzeug.includes(id)",id), 'Fund liegt nicht in der Kiste oder ist nicht gespeichert'); await js("()=>{document.getElementById('gassiraus').click(); document.querySelector('#gassifrage [data-tun=raus]').click(); for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}")
    for i in range(60):
        if not await js(G+'.laeuft'): break
        await js("()=>{document.querySelector('#gassiende .weiter')?.click(); for(let i=0;i<60;i++) __spiel.bildschritt(1/60)}")
    q=await js('''async()=>{ const G=await import("./gassi.js"), s=__spiel; for(const id of G.SPEZIAL){ if(!s.stand.haus.inventar.spielzeug.includes(id)) s.stand.haus.inventar.spielzeug.push(id); s.spielzeug.dazu(id); } s.laden.oeffne("spielzeug"); const k=[...document.querySelectorAll("#laden [data-ware]")].map(b=>b.dataset.ware); s.laden.zu(); return k.filter(i=>G.SPEZIAL.includes(i)).length+"/"+(k.length>15); }'''); ok(q=='0/true', f'Fundstücke im Katalog: {q}')
    # zu Hause: jede Scheibe fliegt, er holt sie, der Bumerang kommt zu ihr zurück, Blasen platzen
    await js('''()=>{ const s=__spiel,z=s.zimmerAlle; window.__ohneBild=1; for(const r of ["wohnen","kueche","schlaf","bad"]) s.baue(r); s.betrete("wohnen"); }''')
    r=await js('''async()=>{ const s=__spiel,S=s.spielzeug,z=s.zimmerAlle.wohnen,H=s.HUND,f=[],aus={}; const lauf=n=>{ for(let i=0;i<n;i++) s.bildschritt(1/60); }; for(const id of ["aeroring","bumerang","leuchtscheibe","prisma"]){ let hat=0; for(let v=0;v<3&&!hat;v++){ for(const k in S.D) if(S.D[k].wo!=="kiste") S.heim(k); Object.assign(s.stand.hund.zustand,{energie:.9,hunger:.1,durst:.1,laune:.8,magen:0}); s.stand.hund.schlaf.bis=0; s.betrete("wohnen"); Object.assign(s.ich,z.punkt(-1.5,2.4,3)); s.ich.w=1.5; Object.assign(H,{ort:"wohnen",...z.punkt(-.6,2.9,3),platz:null,y:.022}); s.hunde.mach("folgen"); const t=S.D[id]; S.nimm(t); lauf(50); const q=S.wurfNach({x:2.4,z:2.3}); S.beimWurf(q.s); let hoch=0, x=t.x, zz=t.z; for(let i=0;i<60*16;i++){ s.bildschritt(1/60); if(t.wo==="raum"){ if(!isFinite(t.x+t.y+t.z)) f.push(id+" NaN"); hoch=Math.max(hoch,t.y); if(Math.abs(t.x)>z.B||Math.abs(t.z)>z.T) f.push(id+" fliegt durch die Wand"); } if(t.wo==="maul"){ hat=1; } if(hat&&t.wo==="raum"&&t.liegt) break; } aus[id]=[+hoch.toFixed(2),+Math.hypot(t.x-s.ich.x,t.z-s.ich.z).toFixed(1)]; } if(!hat) f.push(id+" wird nie geholt"); }
      let geplatzt=0; for(let v=0;v<3&&!geplatzt;v++){ for(const k in S.D) if(S.D[k].wo!=="kiste") S.heim(k); S.nimm(S.D.blasenstab); s.stand.hund.schlaf.bis=0; s.hunde.mach("folgen"); lauf(60); const p=S.blasen.platzt; S.blasen.platzt=b=>{ geplatzt++; p(b); }; const w=S.wurfNach({x:1.5,z:2.3}); if(w||!S.hand) f.push("der Stab fliegt weg"); lauf(30); if(!S.blasen.liste.length) f.push("keine Blasen"); if(s.hunde.name!=="blasen") f.push("er jagt keine Blasen: "+s.hunde.name); lauf(60*12); if(S.blasen.liste.length) f.push("Blasen platzen nicht"); S.blasen.platzt=p; } if(!geplatzt) f.push("er erwischt keine Blase"); aus.blasen=geplatzt; S.heim("blasenstab"); return {f,aus}; }'''); info['Fundstücke zu Hause: Höhe, Abstand am Ende']=r['aus']; [ok(False,'zu Hause: '+t) for t in sorted(set(r['f']))]
    # auf der Spielwiese: alle vier Scheiben und die Blasen, abends
    await js("()=>{window.__abend=1; __spiel.stand.haus.beutel=['bumerang','prisma','blasenstab']}"); n=await js(START,[WIESE,{}])
    for i in range(60):
        if await js(G+".stand==='wiese'"): break
        await js("()=>{const s=__spiel; s.joy.y=-1; for(let i=0;i<60;i++) s.bildschritt(1/60); s.joy.y=0}")
    r=await js('''()=>{ const s=__spiel,g=s.gassi,S=s.spielzeug,f=new Set(),hol={}; let platzt=0; const p=S.blasen.platzt; S.blasen.platzt=b=>{ platzt++; p(b); }; for(const id of ["bumerang","prisma","leuchtscheibe","aeroring","blasenstab","blasenstab"]){ if(g.stand!=="wiese") break; s.stand.hund.zustand.energie=.9; for(const k in S.D) if(S.D[k].wo==="hand") S.heim(k); const t=S.D[id]; if(t.wo!=="kiste") S.heim(id); S.nimm(t); for(let i=0;i<70;i++) s.bildschritt(1/60); g.wiese.wirfNach({x:g.sie.x*.3+1,z:g.sie.z-5}); let vor=[g.ich,...g.wiese.hunde.map(o=>o.D_)].map(d=>[d.H.x,d.H.z]); for(let i=0;i<60*13;i++){ s.bildschritt(1/60); [g.ich,...g.wiese.hunde.map(o=>o.D_)].forEach((d,k)=>{ if(!isFinite(d.H.x+d.H.y+d.H.z)) f.add("NaN"); if(Math.hypot(d.H.x-vor[k][0],d.H.z-vor[k][1])>.16) f.add("Hund "+k+" springt"); vor[k]=[d.H.x,d.H.z]; }); if(t.wo==="maul") hol[id]=1; if(t.wo==="raum"&&(Math.abs(t.x)>9.8||Math.abs(t.z)>8.4)) f.add(id+" ist über dem Zaun"); } } S.blasen.platzt=p; for(const id of ["bumerang","prisma","leuchtscheibe","aeroring"]) if(!hol[id]) f.add(id+" holt keiner"); if(platzt<3) f.add("Blasen auf der Wiese: "+platzt); return {f:[...f],platzt}; }'''); info['Blasen auf der Wiese']=r['platzt']; [ok(False,'Wiese: '+t) for t in r['f']]
    await js("()=>{delete window.__abend; document.getElementById('gassiraus').click(); document.querySelector('#gassifrage [data-tun=raus]').click(); for(let i=0;i<90;i++) __spiel.bildschritt(1/60)}"); q=await js("async()=>{const G=await import('./gassi.js'); return G.SPEZIAL.map(i=>__spiel.spielzeug.D[i].wo).join()}"); ok(q=='kiste,kiste,kiste,kiste,kiste', f'nach der Wiese liegt etwas nicht in der Kiste: {q}')

# Nisi, 31.12.: Der Hund lief durch geöffnete Geschenke. Er und sie bleiben draußen, zu und offen, auch wenn die Box genau im Weg steht
BOX='''([q,hin])=>{ const s=__spiel,g=s.gassi,H=g.ich.H,G=g.sie; window.__ohneBild=1; g.liste.length=0; const E=[{art:'kiste',s:G.s+7,q}]; if(q>1) E.push({art:'kiste',s:G.s+7.5,q:q-1.1}); g.liste.push(...E); let hund=9, sie=9; for(const [n,x,y] of hin) for(let k=0;k<n;k++){ s.joy.x=x; s.joy.y=y; s.bildschritt(1/60); for(const e of E) if(e.ding){ const w=-e.ding.rotation.y, c=Math.cos(w), t=Math.sin(w), M=(X,Z)=>{ const dx=X-e.x, dz=Z-e.z, a=Math.abs(dx*c+dz*t)-.2, b=Math.abs(-dx*t+dz*c)-.2; return a>0&&b>0?Math.hypot(a,b):Math.max(a,b); }; for(let u=-.24;u<=.40;u+=.08) hund=Math.min(hund,M(H.x+Math.sin(H.w)*u,H.z+Math.cos(H.w)*u)); sie=Math.min(sie,M(G.x,G.z)); } } s.joy.x=s.joy.y=0; return {hund,sie,s:G.s,auf:E.some(e=>e.fertig)}; }'''
# Spielwiese: niemand läuft durch Laube, Baum, Teich und so weiter, keiner bleibt hängen
FEST='''([n,wurf])=>{ window.__ohneBild=1; const s=__spiel,g=s.gassi,S=s.spielzeug,D=()=>[g.ich,...g.wiese.hunde.map(o=>o.D_)], F=g.wiese.feste, st=D().map(()=>({x:0,z:0,t:0,h:0,g:0,wo:''})), b=S.D.ball; let drin=0, wo=''; for(let i=0;i<n&&g.stand==='wiese';i++){ s.stand.hund.zustand.energie=.9; if(wurf&&i%360===60&&!S.hand&&b.wo!=='maul') S.nimm(b); if(wurf&&i%360===130&&S.hand){ const a=Math.random()*6.28, l=3+Math.random()*4; g.wiese.wirfNach({x:g.sie.x+Math.cos(a)*l,z:g.sie.z+Math.sin(a)*l}); } s.bildschritt(1/60);
  D().forEach((d,k)=>{ const H=d.H,q=st[k]; if(i%60===0){ const weg=Math.hypot(H.x-q.x,H.z-q.z); if(q.g>30&&weg<.25){ if(++q.t>=5){ q.h++; q.wo=`(${H.x.toFixed(1)}, ${H.z.toFixed(1)})`; } } else q.t=0; q.x=H.x; q.z=H.z; q.g=0; } if(H.v>.6) q.g++; q.nass=H.drin?(q.nass||0)+1:0; if(q.nass>700){ drin++; wo='bleibt im Teich'; } if(!H.drin) for(const f of F) if(Math.hypot(H.x-f.x,H.z-f.z)<f.r){ drin++; wo=`Hund ${k} bei (${H.x.toFixed(1)}, ${H.z.toFixed(1)}), Kreis (${f.x.toFixed(1)}, ${f.z.toFixed(1)}) ${f.r.toFixed(2)}, Bild ${i}, Tempo ${H.v.toFixed(1)}`; } }); } return {drin,wo,haengt:st.filter(q=>q.h).map(q=>q.wo)}; }'''
SITZ="""()=>{ window.__ohneBild=1; const s=__spiel,g=s.gassi,W=g.wiese,H=g.ich.H,aus=[],bild=n=>{ for(let k=0;k<n;k++) s.bildschritt(1/60); }; s.stand.hund.zustand.energie=.9;
 W.sitze.forEach((q,i)=>{ W.setz(q); let n=0; while(n++<1500&&!(g.sitz?.v>=1)) s.bildschritt(1/60); if(!g.sitz) aus.push('sitzt nicht: '+i); s.joy.y=-1; n=0; while(g.sitz&&n++<400) s.bildschritt(1/60); if(g.sitz) aus.push('steht nicht auf: '+i); bild(5); s.joy.y=0; bild(10); if(s.figur.objekt.position.y||s.figur.objekt.rotation.x) aus.push('schief: '+i); });
 for(const [w,x,z] of [['sand',-4.3,4.5],['teich',6.7,2]]){ s.stand.hund.zustand.energie=.9; W.tu(w); let nah=9; for(let i=0;i<1300;i++){ s.bildschritt(1/60); nah=Math.min(nah,Math.hypot(H.x-x,H.z-z)); } if(nah>.7) aus.push(w+' '+nah.toFixed(2)); if(H.drin) aus.push('bleibt im Teich'); const q=s.rudel?.[0]?.fell; if(w==='teich'&&q&&!(q.nassGanz>.1)) aus.push('nicht nass '+q.nassGanz); } return aus; }"""
# Mit dem Finger: kurz über ihn wischen (er freut sich, sie läuft nicht los, es dreht sich nichts), weit weg und mit Wurf-Wisch nicht. Und die Bank antippen
STEHT="""([dx,dz])=>{ const s=__spiel,g=s.gassi,H=g.ich.H; window.__ohneBild=1; if(s.spielzeug.hand) s.spielzeug.leg(); g.sie.x=0; g.sie.z=1; s.sicht.w=0; g.wiese.hunde.forEach((o,i)=>{ o.D_.tu(function*(){ while(true) yield; }()); o.H.x=-7+i; o.H.z=-2; }); g.ich.tu(function*(){ while(true) yield; }()); g.ich.lobt=0; H.x=dx; H.z=1+dz; H.w=0.6; for(let i=0;i<90;i++) s.bildschritt(1/60); }"""
ORT="(p)=>{ const s=__spiel,k=s.gassi.kam,o=s.gassi.ich.objekt.position,v=o.clone(); k.updateMatrixWorld(); if(p) v.set(...p); else v.y+=.26; v.project(k); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]; }"
async def wischen(pg, ok, info):
    js=pg.evaluate; wie="()=>{const g=__spiel.gassi; return [g.ich.lobt,g.sie.x,g.sie.z,__spiel.sicht.w]}"
    async def wisch(ort, dx, dy):
        await js(STEHT,ort); x,y=await js(ORT,None); a=await js(wie); await pg.mouse.move(x-dx/2,y-dy/2); await pg.mouse.down()
        for i in range(1,7): await pg.mouse.move(x-dx/2+dx*i/6,y-dy/2+dy*i/6)
        await pg.mouse.up(); b=await js(wie); await js("()=>{for(let i=0;i<20;i++) __spiel.bildschritt(1/60)}"); return b[0], max(abs(p-q) for p,q in zip(a[1:],b[1:]))
    nah=await wisch([0.9,0.5],60,8); fern=await wisch([1.0,-3.4],50,6); info['Wiese: Drüberwischen']=[round(nah[0],2),round(nah[1],3),fern[0]]
    ok(nah[0]>0.5, f'auf der Wiese drüberwischen: er freut sich nicht {nah}'); ok(nah[1]<0.02, f'auf der Wiese drüberwischen: sie läuft oder dreht {nah}'); ok(fern[0]<=0, f'auf der Wiese: Wischen geht auch von weit weg {fern}')
    await js("()=>{const s=__spiel,q=s.gassi.wiese.sitze[2]; s.gassi.sie.x=q.x*.35; s.gassi.sie.z=q.z*.35; s.sicht.w=Math.atan2(-q.x,-q.z); for(let i=0;i<60;i++) s.bildschritt(1/60)}"); x,y=await js(ORT, await js("(()=>{const q=__spiel.gassi.wiese.sitze[2]; return [q.x,q.hoch,q.z]})()"))
    await pg.mouse.click(x,y); ok(await js("()=>{const s=__spiel; for(let i=0;i<1200&&!s.gassi.sitz;i++) s.bildschritt(1/60); return !!s.gassi.sitz}"), f'Bank antippen: sie setzt sich nicht ({x:.0f},{y:.0f})')

async def festes(pg, ok, info):
    js=pg.evaluate; G='__spiel.gassi'; heim="()=>{document.getElementById('gassiraus').click(); document.querySelector('#gassifrage [data-tun=raus]').click(); for(let i=0;i<120;i++) __spiel.bildschritt(1/60)}"; eng=9
    for q in (1.6,.6,.2,-.6):
        await js("()=>{const h=__spiel.stand.haus; h.kisten={n:3,am:Date.now()}}"); n=await js(START,[DORF,{}]); ok(isinstance(n,(int,float)), f'Boxen: geht nicht los {n}'); r=await js(BOX,[q,[[120,0,-1],[90,0,-.5],[200,0,0],[90,0,-.8],[70,0,1],[70,0,-1],[60,.7,.6],[90,-.4,-.9],[260,0,-1]]]); eng=min(eng,r['hund']); ok(r['hund']>.03, f'er läuft durch die Box (q {q}): {r}'); ok(r['sie']>.10, f'sie läuft durch die Box (q {q}): {r}'); ok(r['s']>18, f'hängt an der Box (q {q}): {r}'); ok(abs(q)>.5 and q>0 or r['auf'], f'die Box im Weg geht nicht auf (q {q})'); await js(heim)
    info['Box: Abstand zu seinem Körper']=round(eng,2); await js("()=>{__spiel.stand.haus.beutel=['ball']}"); await js(START,[WIESE,{}])
    for i in range(300):
        if await js(G+".stand==='wiese'"): break
        await js("()=>{const s=__spiel; if(!s.gassi.gaeste.length) return; window.__ohneBild=1; s.joy.y=-1; for(let i=0;i<60;i++) s.bildschritt(1/60); s.joy.y=0}"); await pg.wait_for_timeout(20)
    drin=0; h=[]; wo=[]
    for i in range(4): r=await js(FEST,[1800,i%2]); drin+=r['drin']; h+=r['haengt']; wo+=[r['wo']]*bool(r['wo'])
    ok(drin<=3, f'auf der Wiese steckt ein Hund in etwas: {drin} Bilder {wo}'); ok(not h, f'auf der Wiese hängt ein Hund fest: {h}')
    r=await js(SITZ); ok(not r, f'Wiese benutzen: {r}')
    # sie läuft kreuz und quer: nie in etwas hinein, die Kamera nie in einem Busch, und es bleibt schlank
    r=await js('''()=>{ const s=__spiel,g=s.gassi,F=g.wiese.feste; let drin=0, x=g.sie.x, z=g.sie.z, weit=0; for(let i=0;i<60*40;i++){ if(i%50===0){ const a=Math.random()*6.28; s.joy.x=Math.sin(a); s.joy.y=Math.cos(a); if(g.sie.z>5.5){ s.joy.y=-1; s.sicht.w=0; } } s.bildschritt(1/60); if(g.stand!=="wiese") break; weit+=Math.hypot(g.sie.x-x,g.sie.z-z); x=g.sie.x; z=g.sie.z; for(const f of F) if(Math.hypot(x-f.x,z-f.z)<f.r) drin++; } s.joy.x=s.joy.y=0; const i=s.rd.info; i.autoReset=false; i.reset(); window.__ohneBild=0; s.bildschritt(1/60); window.__ohneBild=1; const e={drin,weit:Math.round(weit),auftraege:i.render.calls,dreiecke:i.render.triangles}; i.autoReset=true; return e; }'''); info['Spielwiese']=r; ok(not r['drin'], f'sie läuft in etwas hinein: {r}'); ok(r['auftraege']<=136 and r['dreiecke']<850000, f'die Spielwiese ist zu schwer: {r}'); await wischen(pg,ok,info); await js(heim)

# Mehrere Hunde: nur einer kommt mit. Und Nisis Stand von vor dem Paket: Nach einem Spaziergang mit Spielwiese ist alles andere unverändert
async def rudel(p, ok, info):
    from hunde import ALT_HAUS, ALT_HUND, tiere, vor
    heim="()=>{const s=__spiel; window.__ohneBild=1; if(s.gassi.laeuft){ document.getElementById('gassiraus').click(); document.querySelector('#gassifrage [data-tun=raus]').click(); } for(let i=0;i<120;i++) s.bildschritt(1/60)}"
    br, pg, f = await starte(p, vor=vor(ALT_HAUS,{"v":1,"aktiv":"hund1","liste":[ALT_HUND]})); js=pg.evaluate; lies="()=>{__spiel.merke(); return JSON.stringify([JSON.parse(localStorage.pawvale_haushalt),JSON.parse(localStorage.pawvale_hunde).liste[0]])}"
    a=json.loads(await js(lies)); await js(ZU_HAUS:="()=>{document.getElementById('taufe').hidden=true}"); n=await js(START,[WIESE,{}]); ok(isinstance(n,(int,float)), f'alter Stand: geht nicht los {n}')
    for i in range(200):
        if await js("__spiel.gassi.stand==='wiese'"): break
        await js("()=>{const s=__spiel; if(!s.gassi.gaeste.length) return; s.joy.y=-1; for(let i=0;i<60;i++) s.bildschritt(1/60); s.joy.y=0}"); await pg.wait_for_timeout(20)
    ok(await js("__spiel.gassi.stand==='wiese'"), 'alter Stand: kommt nicht auf die Wiese'); await js("()=>{const s=__spiel; for(let i=0;i<900||(i<7200&&!Object.keys(s.stand.hund.freunde).length);i++) s.bildschritt(1/60)}"); await js(heim); b=json.loads(await js(lies))
    for k in ('inventar','tasche','pokale','zimmer','deko','kleidung','outfit','napf','matte','muenzen','figur'): ok(a[0].get(k)==b[0].get(k), f'alter Stand nach dem Spaziergang, {k}: {a[0].get(k)} wurde {b[0].get(k)}')
    for k in ('id','name','rasse','farbe','petDislikeZones','discoveredPetDislikeZones','seit','werte','tricks','training','klassen','agility','wettkampf'): ok(a[1].get(k)==b[1].get(k), f'alter Stand nach dem Spaziergang, Hund {k}: {a[1].get(k)} wurde {b[1].get(k)}')
    ok(b[1]['gassi']['mal']==1 and len(b[1]['freunde'])>=1 and b[1]['zustand']['fell']>a[1]['zustand']['fell'], f'Spaziergang nicht gespeichert: {b[1]["gassi"]} {b[1]["freunde"]}'); await pg.evaluate("()=>{window.__spiel.stand.speichere()}"); await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); c=json.loads(await js(lies)); ok(c[1]['freunde']==b[1]['freunde'] and c[0]['wiese']==b[0]['wiese'] and c[1]['gassi']==b[1]['gassi'] and c[0]['wo']['ort']==b[0]['wo']['ort'], 'nach dem Neuladen fehlt etwas'); ok(not f, f'alter Stand: {f[:3]}'); await br.close()
    # drei Hunde: auf der Karte aussuchen, nur sie geht mit, die anderen bleiben, wie sie sind
    haus=json.loads(json.dumps(ALT_HAUS)); br, pg, f = await starte(p, vor=vor(haus,tiere())); js=pg.evaluate; await js(ZU_HAUS); await js("()=>{for(const q of __spiel.rudel){ Object.assign(q.tier.zustand,{hunger:.1,durst:.1,energie:1,laune:.8,magen:0,fell:.1}); q.tier.schlaf.bis=0; } __spiel.tuerMenue.oeffne('gassi')}"); await pg.wait_for_timeout(450); ok(await js("document.querySelectorAll('#tuerkarte [data-hund]').length")==3, 'die drei Hunde stehen nicht über der Karte'); await pg.tap('#tuerkarte [data-hund="hund2"]'); await pg.wait_for_timeout(80)
    await js("()=>{const s=__spiel, Z=s.plan.zeichnung; for(const [x,y] of [[126,206],[92,194],[62,186]]) Z.zieh({x,y}); s.plan.male()}"); await pg.tap('#tuerkarte [data-gassi]'); await js("()=>{window.__ohneBild=1; for(let i=0;i<120;i++) __spiel.bildschritt(1/60)}")
    q=await js("()=>{const s=__spiel; return {laeuft:s.gassi.laeuft,dran:s.dran.tier.id,mit:s.rudel.map(q=>q.welpe.objekt.parent===s.gassi.landschaft?.szene)}}"); ok(q=={'laeuft':True,'dran':'hund2','mit':[False,True,False]}, f'falscher Hund ist mitgekommen: {q}')
    if q['laeuft']:
        vor_=await js("()=>__spiel.rudel.map(q=>({f:q.tier.zustand.fell,g:q.tier.gassi.bis,x:q.HUND.x,z:q.HUND.z}))"); await js(LAUF,[60*20,0,-1]); r=await js("async()=>{const G=await import('./gassi.js'); const l=[]; const h=JSON.parse(JSON.stringify(__spiel.stand.haus)); for(let t=0;t<60;t++) l.push(...G.wieseHeute(h,__spiel.rudel.map(q=>q.tier),'t'+t)); return l.filter(n=>['schwarz','gelb','schoko'].includes(n.fell)||['Bobby','Luna','Kasimir'].includes(n.name)).map(n=>n.name)}"); ok(not r, f'auf der Wiese sieht jemand aus wie ein eigener Hund: {set(r)}'); await js(heim)
        z=await js("()=>__spiel.rudel.map(q=>({f:q.tier.zustand.fell,pause:q.tier.gassi.bis>Date.now(),da:q.welpe.objekt.parent!==__spiel.gassi.landschaft.szene&&isFinite(q.HUND.x)}))"); ok([v['pause'] for v in z]==[False,True,False] and z[1]['f']>.13 and z[0]['f']<.12 and z[2]['f']<.12 and all(v['da'] for v in z), f'drei Hunde nach dem Spaziergang: {z}'); info['drei Hunde, Schmutz danach']=[round(v['f'],2) for v in z]
        await js("()=>{for(let i=0;i<1800;i++) __spiel.bildschritt(1/60); __spiel.tuerMenue.oeffne('gassi')}"); await pg.wait_for_timeout(450); await pg.tap('#tuerkarte [data-hund="hund1"]'); await pg.wait_for_timeout(60); ok(await js("async()=>{const G=await import('./gassi.js'); return G.bleibtDa(__spiel.rudel[0].tier)===''&&G.bleibtDa(__spiel.rudel[1].tier)!==''}"), 'die Pause gilt nicht nur für den einen')
    ok(not f, f'drei Hunde: {f[:3]}'); await br.close()

async def spaziergang(p, TEXTPASST=None, GROESSEN=()):
    fehler=[]; info={}
    def ok(b, t):
        if not b: fehler.append('Spaziergang: '+t)
    br, pg, f = await starte(p); js=pg.evaluate; await js("()=>{__spiel.stand.hund.name='Testwelpe'; document.getElementById('taufe').hidden=true; window.__ohneBild=1}")
    for t in await js(REGELN): ok(False, t)
    r=info['Rechnung']=await js(RECHNUNG); a=r['zweimal am Tag']['Münzen am Tag']; ok(8<=a<=28 and r['alle halbe Stunde']['Münzen am Tag']<=a*1.25, f'Münzen am Tag, Wettkämpfe sollen vorn bleiben (rund 140): {r}'); w=r['jeden Tag auf der Wiese']; ok(2<=w['Kumpel']<=6 and 8<=w['Freund']<=20 and 18<=w['bester Freund']<=40, f'Freundschaften zu leicht oder zu schwer: {w}'); z=r['zweimal am Tag']; ok(5<=z['erster seltener Fund (Tag)']<=20 and 30<=z['alle fünf (Tag)']<=75, f'seltene Funde zu oft oder zu selten: {z}'); b=r['100 % Bindung (Tag)']; ok(b['mit Spaziergang und Wiese']>=28, f'Bindung zu leicht: {b}')
    await karte(pg, ok)
    await weg(pg, ok, info)
    await unterwegs(pg, ok, info)
    await wiese(pg, ok, info)
    await funde(pg, ok, info)
    await festes(pg, ok, info)
    await rudel(p, ok, info)
    await br.close(); return info, fehler+f
