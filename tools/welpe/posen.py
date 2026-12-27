import sys; from browser import *
P=[('steht',{}),('trab',dict(tempo=1.0)),('trab2',dict(tempo=1.4)),('galopp',dict(tempo=2.8)),('sitzt',dict(haltung='sitzt')),('sitzt hechelt',dict(haltung='sitzt',froh=1,hecheln=1)),('liegt',dict(haltung='liegt')),('schlaeft',dict(haltung='schlaeft',schlaf=True)),('bogen',dict(haltung='bogen',froh=1)),('frisst',dict(haltung='frisst',kauen=1)),('schnueffelt',dict(haltung='schnueffelt',tempo=.4)),('streckt',dict(haltung='streckt',gaehnen=1))]
async def main(nur=None,name='posen.jpg',sichten=((0.75,.16),(1.57,.1)),d=2.0,y=.2,groesse=330,extra=None):
    async with async_playwright() as p:
        br,pg,fe=await start(p); R=[]
        for n,o in P:
            if nur and n not in nur: continue
            await pg.evaluate('o=>{H.bewege.sofort(o); H.objekt.updateMatrixWorld(true)}',o); r=[]
            for az,el in sichten: b=bild(await pg.evaluate('a=>schau(...a)',[az,el,d,y,groesse,groesse])); b=cv2.resize(b[:,:,:3],(groesse,groesse),interpolation=cv2.INTER_AREA); r.append(b)
            cv2.putText(r[0],n,(8,20),0,.6,(40,60,120),2,cv2.LINE_AA); R.append(np.vstack(r))
        k=6 if len(R)>6 else len(R); Z=[np.hstack(R[i:i+k]) for i in range(0,len(R),k)]; m=max(z.shape[1] for z in Z); Z=[np.pad(z,((0,0),(0,m-z.shape[1]),(0,0)),constant_values=255) for z in Z]; cv2.imwrite(name,np.vstack(Z),[1,86]); print('Fehler',fe[:5]); await br.close()
if __name__=='__main__': asyncio.run(main(sys.argv[1:] or None))
