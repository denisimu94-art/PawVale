import numpy as np, cv2
from anpassen import *; from raster import *; from maske import im,X0
kp=cv2.imread('kopf.jpg')
def bilder(V,F,c,name,N=None,farbe=None,nur=range(8),neben=False):
    N=normalen(V,F) if N is None else N; K=kset(c); o=[]
    for i in nur:
        f,C,R,cx,cy=K[i]
        if i<5: W_,H_=515,1449; ziel=im[:,X0[i]:X0[i]+515]; y0,y1=590,1125
        else: W_,H_=806,604; mx,my=KOPF[i-5]['mitte']; cx+=403; cy+=302; ziel=kp[int(my)-302:int(my)+302,int(mx)-403:int(mx)+403]; y0,y1=0,604
        zb,fi,bc=raster(V,F,(f,C,R),W_,H_,cx,cy); m=fi>=0; g=ziel.copy() if neben=='misch' else np.full((H_,W_,3),235,np.uint8)
        if farbe is None:
            n=attr(N,F,fi,bc); l=R.T@np.array([-.45,.6,.65]); s=np.clip(n@l,0,1)*.8+.2; g[m]=(np.array([150,190,215])*s[m][:,None]).astype(np.uint8)
        else: g[m]=np.clip(attr(farbe,F,fi,bc)[m],0,255).astype(np.uint8)
        if i<5: ks=[MA[i].astype(np.uint8)]; cs=cv2.findContours(ks[0],cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]; cv2.drawContours(g,cs,-1,(200,0,200),1)
        else:
            for k in ('nase','augeL','augeR','mundL','ohrL','ohrR'):
                if k in KOPF[i-5]: cv2.polylines(g,[np.round((KOPF[i-5][k]-KOPF[i-5]['mitte']+[403,302])*8).astype(np.int32)],k[0] in 'nao',(200,0,200),1,cv2.LINE_AA,3)
            for r in KOPF[i-5]['rand']: cv2.polylines(g,[np.round((r-KOPF[i-5]['mitte']+[403,302])*8).astype(np.int32)],False,(200,0,200),1,cv2.LINE_AA,3)
        o.append(g[y0:y1])
    a=[x for x,i in zip(o,nur) if i<5]; b=[x for x,i in zip(o,nur) if i>=5]
    z=[]
    if a: z.append(np.hstack(a))
    if b: q=np.hstack(b); z.append(cv2.resize(q,(int(q.shape[1]*535/604),535)) if a else q)
    if len(z)==2: w=max(x.shape[1] for x in z); z=[np.pad(x,((0,0),(0,w-x.shape[1]),(0,0)),constant_values=255) for x in z]
    cv2.imwrite(name,np.vstack(z),[1,86])
if __name__=='__main__':
    v=np.load('pv.npy'); q=v[:nP]; c=v[nP:nP+len(c0)]; a,f=netz(q,.004); V,F,_,_=spiegeln(a,f); bilder(V,F,c,'v3.jpg')
    print(dict(zip(NAM,q.round(3))))
