import numpy as np, cv2, json, sys
from kam import kamera; from raster import *
from maske import im,X0
KAM0=dict(p=.209,d=1.662,yt=.4,yaw=np.radians([0,30.2,86,130,180]))
def kams(K=KAM0): return [kamera(w,K['p'],K['d'],K['yt'],ox=K.get('ox',0),oz=K.get('oz',0)) for w in K['yaw']]
def zusammen(teile):
    Vs,Fs,o=[],[],0
    for V,F in teile: Vs.append(V); Fs.append(F+o); o+=len(V)
    return np.vstack(Vs),np.vstack(Fs)
def bild(V,F,KS,name,y0=590,y1=1125,N=None):
    N=normalen(V,F) if N is None else N; oben=[];unten=[]
    for i,K in enumerate(KS):
        zb,fi,bc=raster(V,F,K,515,1449); n=attr(N,F,fi,bc); m=fi>=0; L=np.array([.25,.6,.6]); R=K[2]; l=(R.T@np.array([-.35,.55,.75])); s=np.clip((n@l)/np.linalg.norm(l),0,1)*.75+.25
        ziel=im[:,X0[i]:X0[i]+515].copy(); g=np.full(ziel.shape,235,np.uint8); g[m]=(np.array([150,190,215])*s[m][:,None]).astype(np.uint8)
        M=cv2.imread(f'm{i}.png',0)>0; c,_=cv2.findContours(M.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); cv2.drawContours(g,c,-1,(200,0,200),1)
        iou=(M&m).sum()/(M|m).sum(); cv2.putText(g,f'{iou:.3f}',(8,y0+16),0,.55,(0,0,160),1,cv2.LINE_AA); oben.append(g[y0:y1])
    cv2.imwrite(name,np.hstack(oben),[1,88])
if __name__=='__main__':
    from form import *
    v,f=koerpernetz(.005); o,g=ohrnetz(.004); V,F=zusammen([spiegeln(v,f)[:2],spiegeln(o,g,False)[:2]]); bild(V,F,kams(),'v0.jpg')
