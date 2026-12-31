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

async def spaziergang(p, TEXTPASST=None, GROESSEN=()):
    fehler=[]; info={}
    def ok(b, t):
        if not b: fehler.append('Spaziergang: '+t)
    br, pg, f = await starte(p); js=pg.evaluate; await js("()=>{__spiel.stand.hund.name='Testwelpe'; document.getElementById('taufe').hidden=true; window.__ohneBild=1}")
    for t in await js(REGELN): ok(False, t)
    await karte(pg, ok)
    await br.close(); return info, fehler+f
