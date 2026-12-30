# Mehrere Hunde in der Wohnung (Nisi, 30.12.).  python3 tools/pruefen.py hunde
# Im Spiel gibt es noch keinen zweiten Hund, hier werden Labradore in anderen Farben in den Spielstand gesetzt.
import json, pathlib
from browser import starte, W

# So sah ein Stand am 30.12. aus, bevor es mehrere Hunde gab. Nicht ändern: Er muss immer heil durchkommen
ALT_HAUS={"v":1,"stand":0,"gesichert":1798400000000,"muenzen":613,"halterpunkte":0,"hundeplaetze":1,"inventar":{"futter":{"basis":"immer","dose":3},"leckerli":{"keks":7,"lachs":2},"spielzeug":["ball","tau","knochen"],"pflege":{"weich":1,"glanz":2}},"kleidung":[],"deko":[],"zimmer":{"moebel":{"sessel":{"ort":"wohnen","x":1.2,"z":2.1,"w":2.4}}},"napf":{"futter":"dose","menge":0.4,"wasser":0.6},"tasche":{"keks":3},"pokale":{"anfaenger":{"am":1798300000000,"hund":"Bobby"}},"fleck":None,"wanne":{"wasser":0,"schaum":0,"laeuft":0,"benutzt":0},"outfit":{},"rotation":{"boutique":"","tierheim":""},"wo":{"ort":"kueche","ich":{"x":0.5,"z":0.6,"w":1},"sicht":{"w":0.7,"h":0.5,"d":6},"lage":None,"spielzeug":{"ball":{"wo":"raum","ort":"schlaf","x":0.2,"z":0.9}}}}
ALT_HUND={"id":"hund1","name":"Bobby","rasse":"labrador","farbe":"gelb","persoenlichkeit":None,"petDislikeZones":["tail","paws"],"discoveredPetDislikeZones":[],"seit":"2026-12-27","kleidung":[],"werte":{"tempo":6,"sprungkraft":6,"ausdauer":7,"lernfreude":5,"gelassenheit":6},"zustand":{"hunger":0.42,"durst":0.31,"fell":0.2,"energie":0.77,"laune":0.71,"bindung":0.333,"magen":0.1,"glanz":0.4},"heute":{"tag":"2026-12-29","bindung":{"streicheln":0.03}},"mahl":"dose","pflege":{"staub":1,"matt":0.5},"schmuse":{"satt":0.5,"am":1798000000000},"schlaf":{"seit":0,"bis":0,"von":0,"wach":0},"uebelBis":0,"tricks":[],"training":{"sitz":{"k":0.93,"f":0.5,"am":1798000000000,"bis":0,"n":31,"gut":25},"pfote":{"k":0.61,"f":1,"am":1798000000000,"bis":0,"n":20,"gut":11}},"klassen":{"gehorsam":{"k":1,"p":4,"champion":False,"siege":2,"starts":6,"verteidigt":0,"zuletzt":["Mokka","Luna"]}},"wettkampf":{"starts":1,"am":0},"wo":{"ort":"kueche","x":-0.5,"z":0.4,"w":0.5,"schlaf":None},"spaeter":{"neu":"bleibt erhalten"}}
FARBEN=[('hund1','Bobby','gelb'),('hund2','Luna','schwarz'),('hund3','Kasimir','schoko')]
def tiere(namen=None, **z):
    return {"v":1,"aktiv":"hund1","liste":[{"id":i,"name":(namen or {}).get(i,n),"farbe":f,"petDislikeZones":[["tail"],["ears"],["belly"]][k],"zustand":{"hunger":0.2,"durst":0.2,"fell":0.1,"energie":0.9,"laune":0.8,"bindung":[0.5,0.2,0.1][k],"magen":0,"glanz":0,**z},"training":{t:{"k":0.95,"f":1,"am":0,"bis":0,"n":9,"gut":9} for t in (('sitz','pfote','platz','laut') if k<2 else ('sitz',))}} for k,(i,n,f) in enumerate(FARBEN)]}
def vor(haus, hunde): return 'if(!localStorage.pawvale_hunde){ const h=%s; h.stand=Date.now(); localStorage.pawvale_haushalt=JSON.stringify(h); localStorage.pawvale_hunde=JSON.stringify(%s); }' % (json.dumps(haus), json.dumps(hunde))

HILFE='''async()=>{ const s=__spiel, R=await import('./rudel.js'), W=window; W.__ohneBild=1; for(const r of ['wohnen','kueche','schlaf','bad']) s.lichtFertig(s.baue(r)); const V=new __THREE.Vector3();
  const alt=s.rudel.map(()=>({})); W.zaehlt={bilder:0,dicht:0,mitten:0,wo:{},fehler:[]}; const f=x=>{ if(zaehlt.fehler.length<20&&!zaehlt.fehler.includes(x)) zaehlt.fehler.push(x); };
  const innen=(r,p,m=0)=>s.zimmerAlle[r].hindernisse.some(h=>{ const x=p.x-h.x, z=p.z-h.z; return h.r!==undefined?Math.hypot(x,z)<h.r+m:Math.abs(x*h.c-z*h.s)<h.hx+m&&Math.abs(x*h.s+z*h.c)<h.hz+m; });
  /* läuft n Bilder und passt auf: keiner springt, steckt in Möbeln oder in einem anderen Hund, und nie liegen zwei auf demselben Platz */
  W.lauf=n=>{ for(let i=0;i<n;i++){ s.bildschritt(1/60); if(s.wett?.laeuft){ alt.forEach(a=>{ a.ort=''; }); continue; } zaehlt.bilder++; s.rudel.forEach((q,j)=>{ const H=q.HUND, a=alt[j], n_=q.hunde.name; if(!isFinite(H.x+H.y+H.z+H.w)) f('NaN bei '+n_); if(a.ort===H.ort&&Math.hypot(H.x-a.x,H.z-a.z)>0.12) f('springt bei '+n_); if(!H.platz&&H.y<0.03&&innen(H.ort,H,-0.02)) f('in Möbeln: '+H.ort+' bei '+n_); Object.assign(a,{x:H.x,z:H.z,ort:H.ort}); });
    const L=s.rudel; for(let a=0;a<L.length;a++) for(let b=a+1;b<L.length;b++){ const A=L[a].HUND, B=L[b].HUND; if(A.ort!==B.ort) continue; if(A.platz?.auf&&B.platz?.auf&&Math.hypot(A.x-B.x,A.z-B.z)<0.45) f('zwei auf einem Platz: '+A.platz.id); if(A.platz||B.platz||A.y>.05||B.y>.05) continue; const d=R.zwischen(A,B).d; if(d<0.30){ zaehlt.dicht++; const w=[L[a].hunde.name,L[b].hunde.name].sort().join('+'); zaehlt.wo[w]=(zaehlt.wo[w]||0)+1; if(d<0.15) zaehlt.mitten++; } } } };
  W.bis=(wenn,sek)=>{ for(let i=0;i<sek*6;i++){ if(wenn()) return true; lauf(10); } return !!wenn(); };
  /* L: je Hund [x,z,w,was]. Alle ins selbe Zimmer, sie dazu */
  W.stell=(ort,ich,L,sicht={w:.35,h:.45,d:5})=>{ s.nahAn(false); s.betrete(ort); Object.assign(s.ich,s.zimmerAlle[ort].punkt(ich[0],ich[1],3)); s.ziel.set(s.ich.x,.8,s.ich.z); Object.assign(s.sicht,sicht); L.forEach((l,i)=>{ if(!l) return; const q=s.rudel[i], [x,z,w,was='bleibt']=l; Object.assign(q.HUND,{ort,...s.zimmerAlle[ort].punkt(x,z,3),w,platz:null,y:.022,v:0,geh:0}); q.hunde.T.bleibt={text:'bleibt', *f(){ while(true) yield; }}; q.hunde.mach(was); alt[i].ort=''; }); };
  W.satt=(o={})=>{ for(const q of s.rudel){ q.tier.schlaf.bis=0; Object.assign(q.tier.zustand,{hunger:.1,durst:.1,energie:.9,laune:.8,magen:0,fell:.1,...o}); q.tier.schmuse={satt:0,am:0}; } };
  W.punkt=(x,y,z)=>{ s.bildschritt(0.0001); s.szene.updateMatrixWorld(); V.set(x,y,z).project(__kam); return [(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]; }; W.beiHund=i=>{ const p=s.rudel[i].welpe.objekt.position; return punkt(p.x,p.y+.22,p.z); };
  W.such=art=>{ s.bildschritt(0.0001); s.szene.updateMatrixWorld(); for(let Y=70;Y<innerHeight-20;Y+=10) for(let X=16;X<innerWidth-10;X+=10) if(s.treffer(X,Y)?.art===art) return [X,Y]; return null; }; }'''

async def hunde(p, textpasst, groessen):
    fehler=[]; info={}
    def ok(b, t):
        if not b: fehler.append('Hunde: '+t)

    # ---------- 1. Nisis Stand von vorher: alles muss genau so wieder herauskommen
    br, pg, f = await starte(p, vor=vor(ALT_HAUS,{"v":1,"aktiv":"hund1","liste":[ALT_HUND]})); js=pg.evaluate
    neu=json.loads(await js('()=>{ const s=__spiel; s.merke(); return JSON.stringify([JSON.parse(localStorage.pawvale_haushalt),JSON.parse(localStorage.pawvale_hunde)]) }')); h=neu[1]['liste'][0]
    def gleich(a, b, wo, egal=()):
        for k in a:
            if k in egal: continue
            if isinstance(a[k],dict) and isinstance(b.get(k),dict): gleich(a[k],b[k],wo+'.'+k)
            else: ok(b.get(k)==a[k] or (isinstance(a[k],float) and isinstance(b.get(k),(int,float)) and abs(a[k]-b[k])<0.002), f'alter Stand, {wo}.{k}: {a[k]} wurde {b.get(k)}')
    gleich(ALT_HAUS,neu[0],'haushalt',('stand','wo')); gleich(ALT_HUND,h,'hund',('wo','wettkampf')); ok(len(neu[1]['liste'])==1 and neu[1]['aktiv']=='hund1' and h['wettkampf']['starts']==1, f'alter Stand: {len(neu[1]["liste"])} Hunde, Starts {h["wettkampf"]}')
    q=await js('()=>{ const s=__spiel; document.getElementById("pfotenknopf").click(); s.tuerMenue.oeffne(); const v=x=>{ const e=document.querySelector(x); return !!e&&e.checkVisibility(); }; const r=[s.rudel.length, v("#pfotenhunde"), v("#tuerkarte .hunde"), v("#wermenu"), document.getElementById("hilfeliste").textContent.includes("Mehrere Hunde")]; s.tuerMenue.zu(); return r; }')
    ok(q==[1,False,False,False,False], f'mit einem Hund sieht man etwas von mehreren: {q}'); ok(not f, f'{f[:3]}'); await br.close()

    # ---------- 2. Drei Hunde
    haus={"v":1,"muenzen":200,"tasche":{"keks":5},"wo":{"ort":"wohnen","ich":{"x":0.4,"z":1.2,"w":0.3},"sicht":{"w":0.5,"h":0.5,"d":6}}}
    d=tiere(); d['liste'][0]['wettkampf']={"starts":1,"am":0}; d['liste'][1]['wettkampf']={"starts":3,"am":0}; d['liste'][2]['id']='hund2'      # doppelte id: darf keinen verschlucken
    br, pg, f = await starte(p, vor=UHR_FEST+vor(haus,d)); js=pg.evaluate; await js(HILFE)
    q=await js('()=>{ const s=__spiel, l=s.stand.hunde.liste; return {farben:s.rudel.map(q=>q.welpe.farbe), ids:l.map(h=>h.id), eins:l.every(h=>h.wettkampf===l[0].wettkampf), starts:l[0].wettkampf.starts, abneigung:l.map(h=>h.petDislikeZones.join()), abstand:Math.min(...[[0,1],[0,2],[1,2]].map(([a,b])=>Math.hypot(s.rudel[a].HUND.x-s.rudel[b].HUND.x,s.rudel[a].HUND.z-s.rudel[b].HUND.z)))} }')
    ok(q['farben']==['gelb','schwarz','schoko'] and len(set(q['ids']))==3 and q['eins'] and q['starts']==1 and q['abneigung']==['tail','ears','belly'] and q['abstand']>0.6, f'geladen: {q}')

    # jeder hat seine eigenen Zustände, Tricks und Bindung: Mit einem etwas machen ändert nur ihn
    werte='()=>__spiel.rudel.map(q=>JSON.stringify([q.tier.zustand.bindung,q.tier.zustand.magen,q.tier.training,q.tier.schmuse,q.tier.klassen]))'
    async def nur(wer, was, tun):
        await js('satt()'); a=await js(werte); await tun(); b=await js(werte); ok([x!=y for x,y in zip(a,b)]==[i==wer for i in range(3)], f'{was} mit Hund {wer} ändert {[x!=y for x,y in zip(a,b)]}')
    async def kuess(): ok(await js('()=>{ satt(); stell("wohnen",[.3,1.4],[[-.6,.6,1],[.8,.3,1],[1.8,.9,1]]); const s=__spiel; s.nimmDran(s.rudel[1]); s.streicheln(); if(!bis(()=>s.streichel.an,12)) return false; lauf(80); const S=s.streichel, e=(x,y)=>({pointerId:1,clientX:x,clientY:y}); let [x,y]=beiHund(1); S.runter(e(x,y)); for(let i=0;i<3000&&S.phase==="da";i++){ [x,y]=beiHund(1); S.zieh(e(x+Math.sin(i*.35)*45,y-35+Math.cos(i*.11)*50)); lauf(1); if(i%90===89){ S.hoch(e(x,y)); S.runter(e(x,y-20)); } } const voll=S.phase==="jubel"; lauf(400); s.nahAn(false); lauf(60); return voll; }'), 'Streicheln mit dem zweiten Hund geht nicht')
    async def uebe(): ok(await js('()=>{ satt(); stell("wohnen",[.3,1.4],[[-.9,.6,1],[.8,.3,1],[1.8,.9,1]]); const s=__spiel; s.nimmDran(s.rudel[2]); s.trainieren(); if(!bis(()=>s.training.phase==="da",20)) return false; s.training.sag("sitz"); lauf(420); s.nahAn(false); lauf(60); return s.dran===s.rudel[2]; }'), 'Trainieren mit dem dritten Hund geht nicht')
    async def keks(): ok(await js('()=>{ satt(); stell("wohnen",[.3,1.4],[[-.9,.6,1],[.8,.3,1],[1.8,.9,1]]); const s=__spiel; s.nimmDran(s.rudel[0]); s.leckerli("keks"); return bis(()=>s.rudel[0].tier.zustand.magen>0,20); }'), 'der erste Hund bekommt kein Leckerli')
    await nur(1,'Streicheln',kuess); await nur(2,'Trainieren',uebe); await nur(0,'Leckerli',keks)

    # ---------- Menüs mit echten Fingern
    async def tipp(q): await pg.touchscreen.tap(*q); await pg.wait_for_timeout(420)
    await js('()=>{ satt(); stell("wohnen",[.2,1.3],[[-.7,.3,.6],[.5,-.5,0],[1.3,.2,-.5]],{w:.2,h:.45,d:5.4}); lauf(20); }')
    for i in (2,0,1):
        await tipp(await js('i=>beiHund(i)',i)); q=await js('()=>[__spiel.rudel.indexOf(__spiel.dran), !document.getElementById("hundmenu").hidden]'); ok(q==[i,True], f'Hund {i} angetippt: {q}')
        x=await js('i=>{ lauf(1); const r=document.getElementById("hundmenu").getBoundingClientRect(), [x,y]=beiHund(i); return [Math.abs((r.left+r.right)/2-x), r.bottom-y, r.left<16||r.right>innerWidth-16]; }',i); ok((x[0]<12 or x[2]) and x[1]<10, f'das Menü steht nicht über Hund {i}: {x}')
    await pg.tap('#hundmenu [data-tun=ansehen]'); await js('lauf(60)'); ok(await js('()=>{ const s=__spiel; return s.nah&&s.dran===s.rudel[1]; }'), 'Ansehen zeigt nicht den angetippten Hund'); await pg.tap('#hundknopf')
    for i,(ident,name,_) in enumerate(FARBEN):      # im Pfoten-Menü wechseln und jeden einzeln rufen, auch aus anderen Zimmern
        await js('()=>{ satt(); stell("schlaf",[0,.5],[[-.8,.3,0],[.6,.4,0],[0,1.3,0]]); stell("wohnen",[.2,1.3],[]); lauf(5); }'); await pg.tap('#pfotenknopf'); await pg.wait_for_timeout(350); ids=await js('__spiel.rudel.map(q=>q.tier.id)')
        await pg.tap(f'#pfotenhunde [data-hund={ids[i]}]'); q=await js('()=>{ const t=x=>document.querySelector(x).textContent; return [t("#hundname"), t("#hundart"), document.querySelectorAll("#pfotenhunde [aria-pressed=true]").length, __spiel.stand.hund.name]; }')
        ok(q==[name,'Labrador · '+['Gelb','Schwarz','Schoko'][i],1,name], f'Pfoten-Menü, {name}: {q}'); await pg.tap('#rufen'); q=await js('i=>{ const s=__spiel; const da=bis(()=>s.rudel[i].HUND.ort==="wohnen"&&Math.hypot(s.rudel[i].HUND.x-s.ich.x,s.rudel[i].HUND.z-s.ich.z)<1.4,25); return [da, s.rudel.map(q=>q.hunde.name==="folgen")]; }',i); ok(q[0], f'{name} kommt nicht, wenn man ihn ruft: {q}')
    await pg.tap('#pfotenknopf'); await pg.wait_for_timeout(350); await pg.tap('#stift'); await pg.fill('#namefeld','Kasi'); await pg.press('#namefeld','Enter'); q=await js('()=>[__spiel.rudel.map(q=>q.tier.name).join(), document.getElementById("pfotenhunde").textContent]'); ok(q==['Bobby,Luna,Kasi','BobbyLunaKasi'], f'Umbenennen trifft den falschen: {q}'); await pg.tap('#pfoten [data-zu]')
    # Haustür: aussuchen, wer antritt. Die Starts sind für alle zusammen
    await js('()=>{ satt(); const s=__spiel; Object.assign(s.stand.hund.wettkampf,{starts:2,am:Date.now()}); stell("wohnen",[.2,1.3],[[-.7,.3,.6],[.5,-.5,0],[1.3,.2,-.5]]); s.nimmDran(s.rudel[0]); s.tuerMenue.oeffne(); }'); await pg.wait_for_timeout(420)
    ids=await js('__spiel.rudel.map(q=>q.tier.id)'); a=await js('document.querySelectorAll("#tuerkarte .fehlt").length'); await pg.tap(f'#tuerkarte [data-hund={ids[2]}]'); q=await js('()=>[document.querySelectorAll("#tuerkarte .fehlt").length, document.querySelector("[data-los]").disabled, document.querySelector(".starts small").textContent.startsWith("2 Starts")]'); ok(a==0 and q==[3,True,True], f'Haustür, dritter Hund: {a} {q}')
    await pg.tap(f'#tuerkarte [data-hund={ids[1]}]'); await pg.tap('#tuerkarte [data-los]'); await js('lauf(240)'); q=await js('()=>{ const s=__spiel; return [s.wett.laeuft, s.dran===s.rudel[1], s.wett.ich.objekt===s.rudel[1].welpe.objekt, s.rudel.map(q=>q.tier.wettkampf.starts).join()]; }'); ok(q==[True,True,True,'1,1,1'], f'antreten soll der zweite: {q}')
    q=await js('''async()=>{ const s=__spiel, u=x=>document.querySelector(x); for(let i=0;i<9000&&s.wett.laeuft;i++){ const st=s.wett.stand; if(st==='kommando') u(`#wettunten [data-trick=${s.wett.soll}]`)?.click(); if(st==='bleib'&&s.wett.unruhig) u('#wettunten button')?.click(); if(st==='kuer'&&i%30===0) u('#wettunten button')?.click(); if(st==='noten') u('#wettunten [data-tun]')?.click(); if(st==='karte'){ window.__karte=u('#wettkarte .eigen b')?.textContent; u('#wettkarte [data-tun]')?.click(); } for(let k=0;k<6;k++) s.bildschritt(1/60); if(i%40===0) await new Promise(r=>setTimeout(r)); } lauf(30); return [s.wett.laeuft, window.__karte, s.rudel.map(q=>q.tier.klassen.gehorsam?.starts||0).join(), s.rudel.every(q=>q.HUND.ort!==s.ort||q.welpe.objekt.parent===s.zimmerAlle[s.ort].haus)]; }''')
    ok(q==[False,'Luna','0,1,0',True], f'Wettkampf mit dem zweiten Hund: {q}')
    # Wanne: aussuchen, wer badet
    await js('()=>{ satt(); const s=__spiel; s.rudel[2].tier.zustand.fell=.7; stell("bad",[-.2,1.1],[[.4,1.0,3],[1.1,.5,3],[-1.1,.7,3]],{w:.3,h:.6,d:5}); lauf(5); }'); q=await js('such("wanne")'); ok(q, 'keine Wanne im Bild')
    if q:
        await tipp(q); t=await js('()=>[!document.getElementById("wermenu").hidden, [...document.querySelectorAll("#wermenu small")].map(e=>e.textContent).join()]'); ok(t==[True,'Sauber,Sauber,Schmutzig'], f'wer badet? {t}')
        if t[0]: await pg.tap(f'#wermenu [data-hund={ids[2]}]'); ok(await js('()=>{ const s=__spiel; return bis(()=>s.rudel[2].bade.phase==="da",30)&&!s.rudel[0].bade.phase&&!s.rudel[1].bade.phase; }'), 'der dritte Hund badet nicht'); await js('()=>{ const s=__spiel; s.bade.raus(true); lauf(600); s.nahAn(false); }'); ok(await js('__spiel.rudel[2].tier.zustand.fell')<0.05, 'nach dem Bad nicht sauber')
    q=await js('()=>{ const s=__spiel; s.stand.haus.wanne={wasser:0,schaum:0,laeuft:0,benutzt:0}; satt(); s.rudel[1].tier.schlaf={seit:Date.now(),bis:Date.now()+6e5,von:.2,wach:0}; s.werWahl.oeffne(s.moebel.alle.badewanne,()=>"",t=>t===s.rudel[1].tier,()=>{}); const r=[...document.querySelectorAll("#wermenu button")].map(b=>b.className).join("|"); s.werWahl.zu(); s.rudel[1].tier.schlaf.bis=0; return r; }'); ok(q=='|bald|', f'wer schläft, ist nicht blass: {q}')

    # ---------- Näpfe: einer nach dem anderen, jeder wird satt
    q=await js('''()=>{ const s=__spiel; satt(); stell("kueche",[1.2,1.2],[[-.4,.3,3],[.3,.8,3],[.9,.2,3]]); lauf(30); for(const q of s.rudel) q.tier.zustand.hunger=.95; for(const q of s.rudel) q.hunde.mach('umschauen'); let zugleich=0, gefressen=[], sek=0; const n=s.stand.haus.napf; n.menge=1; n.futter='basis';
      for(;sek<150&&gefressen.length<3;sek+=.1){ lauf(6); const l=s.rudel.filter(q=>q.hunde.text==='frisst'); if(l.length>1) zugleich++; for(const q of l) if(!gefressen.includes(q)&&q.tier.zustand.hunger<.3) gefressen.push(q); if(n.menge<.03&&!l.length) n.menge=1; } return {zugleich, satt:gefressen.length, sek:Math.round(sek), hunger:s.rudel.map(q=>+q.tier.zustand.hunger.toFixed(2)), tun:s.rudel.map(q=>q.hunde.text)}; }''')
    info['drei Hungrige satt nach Sekunden']=q['sek']; ok(q['zugleich']==0 and q['satt']==3, f'Futternapf: {q}')
    q=await js('()=>{ const s=__spiel; satt(); stell("kueche",[1.2,1.2],[[-.4,.3,3],[.3,.8,3],[.9,.2,3]]); lauf(30); Object.assign(s.rudel[0].tier.zustand,{hunger:.3}); Object.assign(s.rudel[2].tier.zustand,{hunger:.8}); s.stand.haus.napf.menge=0; s.fuelle("fressen","basis"); return bis(()=>s.rudel[2].hunde.text==="frisst",40)&&s.rudel[0].hunde.name!=="fressen"; }'); ok(q, 'gefüllter Napf: der Hungrigste kommt nicht zuerst')

    # ---------- Sofa: zwei neben ihr, der dritte bleibt unten. Körbchen: jedem seins
    q=await js('()=>{ const s=__spiel; satt(); stell("wohnen",[-2,1.5],[[-1.2,.4,0],[0,.5,0],[.9,1,0]]); s.setzHin(s.zimmerAlle.wohnen.tipp.find(t=>t.art==="sofa")); bis(()=>s.lage,15); lauf(120); for(const q of s.rudel){ q.hunde.druck("rufen"); lauf(30); } bis(()=>s.rudel.filter(q=>q.hunde.text==="kuschelt mit dir").length>1,20); lauf(120); const l=s.rudel.filter(q=>q.hunde.text==="kuschelt mit dir"); return [l.length, new Set(l.map(q=>q.HUND.spot)).size, l.length>1?Math.hypot(l[0].HUND.x-l[1].HUND.x,l[0].HUND.z-l[1].HUND.z)>.7:0]; }'); ok(q==[2,2,True], f'Kuscheln zu zweit: {q}')
    q=await js('()=>{ const s=__spiel; satt({energie:.05}); stell("wohnen",[1.5,1.2],[[-1.2,.4,0,"umschauen"],[0,.5,0,"umschauen"],[.9,1,0,"umschauen"]]); const da=bis(()=>s.rudel.every(q=>q.hunde.text.startsWith("schläft tief")),70), wo=s.rudel.map(q=>q.HUND.ort+":"+(q.HUND.platz?.id??"Boden")); return [da, new Set(wo).size, wo]; }'); info['drei Müde schlafen']=q[2]; ok(q[0] and q[1]==3, f'drei Müde: {q}')
    # Körbchen antippen: es geht der, um den es gerade geht, und wer schon drin liegt, steht wieder auf
    q=await js('()=>{ const s=__spiel; satt(); s.nimmDran(s.rudel[1]); stell("wohnen",[1.5,1.2],[[-1.2,.4,0],[0,.5,0],[.9,1,0]]); s.rudel[1].hunde.druck("koerbchen","koerbchen"); const da=bis(()=>s.rudel[1].HUND.platz?.id==="koerbchen",20); s.rudel[0].hunde.mach("schlafen","koerbchen"); lauf(300); const frei=s.rudel[0].HUND.platz?.id!=="koerbchen"; s.rudel[1].hunde.druck("koerbchen","koerbchen"); return [da,frei,bis(()=>!s.rudel[1].HUND.platz,8)]; }'); ok(q==[True,True,True], f'Körbchen: {q}')

    # ---------- Spielzeug: einer holt es, nicht alle drei
    q=await js('()=>{ const s=__spiel; satt(); stell("wohnen",[1.2,1.2],[[-.6,.4,0],[.4,.2,0],[1.4,.3,0]]); s.spielzeug.nimm(s.spielzeug.D.ball); lauf(120); const freut=s.rudel.filter(q=>q.hunde.name==="erwartung").length; const w=s.spielzeug.wurf(-1.6,2.5); s.spielzeug.beimWurf(w); lauf(10); const holt=s.rudel.filter(q=>q.hunde.name==="bringen").length; const maul=bis(()=>w.wo==="maul",20); return [freut,holt,maul,s.rudel.filter(q=>q.HUND===w.wer).length]; }'); ok(q==[3,1,True,1], f'Werfen mit drei Hunden: {q}')

    # ---------- sie kommt an drei Hunden vorbei, ohne durch sie zu laufen
    q=await js('''()=>{ const s=__spiel, taste=(c,t)=>dispatchEvent(new KeyboardEvent(t,{code:c})); let durch=0, da=0, nah=9; for(let k=0;k<12;k++){ satt(); const w=k/12*6.28; stell("wohnen",[.6,.9],[]); const m={x:s.ich.x+Math.sin(w)*1.1,z:s.ich.z+Math.cos(w)*1.1}; stell("wohnen",[.6,.9],[[m.x,m.z,w+1.5],[m.x+Math.cos(w)*.75,m.z-Math.sin(w)*.75,w+1.5],[m.x-Math.cos(w)*.75,m.z+Math.sin(w)*.75,w+1.5]]); s.sicht.w=w+Math.PI; const a={...s.ich}; taste('KeyW','keydown'); for(let i=0;i<360;i++){ lauf(1); for(const q of s.rudel) if(q.HUND.ort===s.ort&&!q.HUND.platz) nah=Math.min(nah,Math.hypot(q.HUND.x-s.ich.x,q.HUND.z-s.ich.z)); if(s.ort!=='wohnen'||Math.hypot(s.ich.x-a.x,s.ich.z-a.z)>2){ da++; break; } } taste('KeyW','keyup'); lauf(60); if(s.tuerMenue.offen) s.tuerMenue.zu(); const h=s.zimmerAlle.wohnen, x=a.x+Math.sin(w)*2, z=a.z+Math.cos(w)*2; if(Math.abs(x)>h.B-.4||Math.abs(z)>h.T-.4||!h.punkt(x,z,.1)) da++; } return [da, +nah.toFixed(2)]; }'''); info['vorbei an dreien']=q; ok(q[0]>=12 and q[1]>0.28, f'an drei Hunden vorbei: {q}')

    # drei sitzen direkt vor der Tür: Will sie durch, gehen sie zur Seite
    q=await js('''()=>{ const s=__spiel, taste=(c,t)=>dispatchEvent(new KeyboardEvent(t,{code:c})), aus={}; for(const r of Object.keys(s.zimmerAlle)) for(const t of s.zimmerAlle[r].tueren){ satt(); const [nx,nz]=t.n; stell(r,[t.x-nx*1.9,t.z-nz*1.9],[[t.x-nx*.75,t.z-nz*.75,1,'sitzen'],[t.x-nx*.9+nz*.6,t.z-nz*.9+nx*.6,2,'sitzen'],[t.x-nx*.9-nz*.6,t.z-nz*.9-nx*.6,0,'sitzen']]); taste('KeyW','keydown'); let j=0; for(;s.ort===r&&j<900;j++){ if(j%15===0) s.sicht.w=Math.atan2(s.ich.x-t.x,s.ich.z-t.z); lauf(1); } taste('KeyW','keyup'); lauf(90); aus[r+'>'+t.nach]=s.ort===t.nach?+(j/60).toFixed(1):99; } return aus; }'''); info['drei vor der Tür, Sekunden']=q; ok(len(q)==6 and max(q.values())<9, f'drei Hunde vor der Tür: {q}')
    # Zimmer umstellen: solange sind alle weg, danach wieder da
    q=await js('()=>{ const s=__spiel; satt(); stell("wohnen",[.3,1.2],[[-.5,.4,0],[.4,.2,0],[1.2,.4,0]]); lauf(30); document.getElementById("pinselknopf").click(); const weg=s.pinsel.an&&s.rudel.every(q=>!q.welpe.objekt.visible); lauf(20); document.getElementById("pinselfertig").click(); lauf(120); return [weg, !s.pinsel.an, s.rudel.every(q=>q.welpe.objekt.visible||q.HUND.ort!==s.ort)]; }'); ok(q==[True,True,True], f'Umstellen mit drei Hunden: {q}')

    # ---------- eine halbe Stunde zusammen leben: sie läuft herum, ruft, wirft
    await js('()=>{ zaehlt.bilder=zaehlt.dicht=zaehlt.mitten=0; zaehlt.wo={}; }'); 
    for runde in range(9): await js('''r=>{ const s=__spiel, taste=(c,t)=>dispatchEvent(new KeyboardEvent(t,{code:c})), orte=['wohnen','kueche','schlaf','bad']; if(r%3===0) satt(); for(let i=0;i<50;i++){ const z=Math.random(); if(z<.08){ stell(orte[Math.random()*4|0],[0,.9],[]); } else if(z<.4){ s.sicht.w=Math.random()*6.28; const t=['KeyW','KeyA','KeyS','KeyD'][Math.random()*4|0]; taste(t,'keydown'); lauf(60); taste(t,'keyup'); } else if(z<.5) for(const q of s.rudel) q.hunde.druck('rufen'); else if(z<.56&&!s.spielzeug.hand){ const t=s.spielzeug.D.ball; if(t.wo==='kiste'||t.wo==='raum'&&t.ort===s.ort){ s.spielzeug.nimm(t); lauf(60); const w=s.spielzeug.wurf(); if(w) s.spielzeug.beimWurf(w); } } if(s.tuerMenue.offen) s.tuerMenue.zu(); s.stand.haus.napf.wasser=1; if(s.stand.haus.napf.menge<.1) s.stand.haus.napf.menge=1; lauf(220); } }''',runde)
    z=await js('zaehlt'); info['zusammen leben']={'Minuten':round(z['bilder']/3600),'dicht an dicht %':round(100*z['dicht']/z['bilder'],2),'ineinander %':round(100*z['mitten']/z['bilder'],3)}; ok(z['dicht']<z['bilder']*0.006 and z['mitten']<z['bilder']*0.0012, f'laufen ineinander: {z}'); ok(not z['fehler'], f'beim Zusammenleben: {z["fehler"]}')

    # ---------- speichern, neu laden, sichern und einspielen
    kurz='()=>__spiel.rudel.map(q=>[q.tier.id,q.tier.name,q.tier.farbe,+q.tier.zustand.bindung.toFixed(3),+(q.tier.training.sitz?.k||0).toFixed(3),q.tier.klassen.gehorsam?.starts||0,q.HUND.ort].join())'
    await js('()=>{ const s=__spiel; satt(); s.spielzeug.leg(); stell("kueche",[1.2,1.2],[[-.4,.3,3],null,null]); stell("schlaf",[0,.9],[null,[.3,.8,3],null]); stell("wohnen",[.2,1.2],[null,null,[.9,.2,3]]); s.nimmDran(s.rudel[1]); s.merke(); }'); a=await js(kurz); paket=await js('__spiel.stand.packe()')
    async def neu_(): await pg.reload(); await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await js(HILFE)
    await neu_(); b=await js(kurz); ok(a==b and await js('__spiel.dran.tier.name')=='Luna', f'nach dem Neustart anders: {a} / {b}')
    await js('()=>{ const s=__spiel; for(const q of s.rudel) q.tier.name="X"; s.merke(); }'); await pg.tap('#pfotenknopf'); await pg.tap('#spielstand summary'); await pg.set_input_files('#datei', files=[{'name':'s.json','mimeType':'application/json','buffer':paket.encode()}]); await pg.wait_for_selector('#frage', state='visible'); t=await pg.inner_text('#frage p'); ok('Bobby, Luna und Kasi, ' in t, f'Einspielen fragt: {t}')
    async with pg.expect_navigation(): await pg.tap('#frage [data-ja]')
    await pg.wait_for_function('window.__spiel&&window.__spiel.bereit', timeout=240000); await js(HILFE); c=await js(kurz); ok(a==c, f'nach dem Einspielen anders: {a} / {c}')

    # ---------- passen die Texte? Mit den längsten Namen auf fünf Bildschirmgrößen
    wo={}
    await js('()=>{ const s=__spiel; satt(); ["Prinzessin Wilma","Schnuffelpuffel1","Wolkenflausch II"].forEach((n,i)=>{ s.rudel[i].tier.name=n; }); stell("bad",[-.2,1.1],[[.4,1.0,3],[1.1,.5,3],[-1.1,.7,3]],{w:.3,h:.6,d:5}); lauf(30); }')
    for was,auf,zu_ in (('Pfoten','()=>document.getElementById("pfotenknopf").click()','()=>document.querySelector("#pfoten [data-zu]").click()'),('Haustür','()=>__spiel.tuerMenue.oeffne()','()=>__spiel.tuerMenue.zu()'),('Wer badet','()=>{ const s=__spiel; s.werWahl.oeffne(s.moebel.alle.badewanne,()=>"Sehr schmutzig",()=>false,()=>{}); s.bildschritt(1/60); }','()=>__spiel.werWahl.zu()'),('Hilfe','()=>{ document.getElementById("hilfeknopf").click(); document.querySelectorAll("#hilfeliste details")[4].open=true; }','()=>document.querySelector("#hilfe [data-zu]").click()')):
        for g in groessen:
            await pg.set_viewport_size({'width':g[0],'height':g[1]}); await pg.wait_for_timeout(80); await js(auf); await pg.wait_for_timeout(420)
            for t in await js(textpasst): wo.setdefault(was+' '+t,[]).append(f'{g[0]}x{g[1]}')
            await js(zu_)
    for k,v in wo.items(): ok(False, f'passt nicht: {k}: {", ".join(v)}')
    ok(not f, f'Seite: {f[:3]}'); await br.close()
    return info, fehler
UHR_FEST=''
