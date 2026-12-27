# Echtes Spiel-Modell genau in die Zielbilder legen
import sys; sys.argv=['x']
from browser import *; from schnitt import *; from maske import im,X0
kp=cv2.imread('kopf.jpg'); D=pickle.load(open('stand5.pkl','rb')); S=sicht(D['c'])
async def main():
    async with async_playwright() as p:
        br,pg,fe=await start(p); R1=[];R2=[];R3=[]; await pg.evaluate('()=>{H.bewege.sofort=0; H.augen.uBlick.value.set(0,0); H.augen.uLid.value=0; H.augen.uUnten.value=0}')
        for i in range(8):
            (f,C,R),cx,cy,w,h=S[i]; b=bild(await pg.evaluate('a=>foto(...a)',[float(f),C.tolist(),R.tolist(),float(cx),float(cy),w,h,2])); b=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA).astype(float)
            ziel=(im[:,X0[i]:X0[i]+515] if i<5 else kp[int(KOPF[i-5]['mitte'][1])-302:int(KOPF[i-5]['mitte'][1])+302,int(KOPF[i-5]['mitte'][0])-403:int(KOPF[i-5]['mitte'][0])+403]); al=b[:,:,3:]/255; n=(ziel*(1-al)+b[:,:,:3]*al).astype(np.uint8); mix=((ziel.astype(float)+n)/2).astype(np.uint8)
            m=al[:,:,0]>.5; print(i,'Farbabstand',round(float(np.abs(ziel[m].astype(float)-n[m]).mean()),1), 'Umriss-Deckung',round(float((MA[i]&m).sum()/(MA[i]|m).sum()),3) if i<5 else '')
            s=slice(590,1125) if i<5 else slice(2,600); t=slice(0,515) if i<5 else slice(2,804); (R1 if i<5 else R2).append((ziel[s,t],n[s,t],mix[s,t]))
        for k,R in (('u1',R1),('u2',R2)): cv2.imwrite(k+'.jpg',np.vstack([np.hstack([r[j] for r in R]) for j in ((0,1) if k=='u1' else (0,1,2))]),[1,87])
        print('Fehler',fe[:6]); await br.close()
asyncio.run(main())
