import numpy as np, cv2, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
from anpassen import *; from verform import laplace,OHR,MA,remesh,jac; from raster import *
def sicht(c):
    K=kset(c); o=[]
    for i in range(8):
        f,C,R,cx,cy=K[i]; o.append(((f,C,R),cx,cy,515,1449) if i<5 else ((f,C,R),cx+403,cy+302,806,604))
    return o
def randp(G,FG,S,xo=0):
    k,cx,cy,W_,H_=S; zb,fi,bc=raster(G,FG,k,W_,H_,cx,cy); m=(fi>=0).astype(np.uint8); r=(m>0)&(cv2.erode(m,np.ones((3,3),np.uint8))==0); r[:,[0,-1]]=False; r[[0,-1]]=False
    ys,xs=np.nonzero(r); fa=fi[ys,xs]; b=bc[ys,xs]; w=np.stack([1-b.sum(1),b[:,0],b[:,1]],1); P=(G[FG[fa]]*w[:,:,None]).sum(1); return P,fa,w,np.stack([xs+.5,ys+.5],1)
def zielpunkte(P,zu): 
    p=dicht(P,3,zu); t=np.roll(p,-1,0)-np.roll(p,1,0)
    if not zu: t[0]=p[1]-p[0]; t[-1]=p[-1]-p[-2]
    n=np.stack([t[:,1],-t[:,0]],1); return p,n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
ZUS=None
def schritt(V,V0,F,naht,ziele,S,lam,mu,weit=30,glatt=0.):
    """ziele: (Sicht, Punkte, Normalen, Seite, Gewicht)"""
    n=len(V); G,FG,her,sg=spiegeln(V,F,naht); rows=[];cols=[];val=[];b=[];r=0; cache={}
    for i,p,nn,seite,ge in ziele:
        ke=(i,seite)
        if ke not in cache:
            Fk=FG if naht or not seite else FG[((sg==seite)[FG]).all(1)]; cache[ke]=(Fk,)+randp(G,Fk,S[i])
        Fk,P,fa,w,q=cache[ke]
        if len(q)==0: continue
        d,j=cKDTree(q).query(p); ok=d<weit*(1 if i<5 else 1.6); j=j[ok]; g=nn[ok]; z=((p[ok]-q[j])*g).sum(1); ma=1 if i<5 else .45; K=S[i][:3]
        dx,dy=jac(P[j],K); a=(dx*g[:,:1]+dy*g[:,1:])*ma*ge; z=z*ma*ge; m=len(j); idx=Fk[fa[j]]
        for k in range(3):
            h=her[idx[:,k]]; sx=sg[idx[:,k]]
            for c in range(3): rows.append(np.arange(r,r+m)); cols.append(h*3+c); val.append(a[:,c]*w[j][:,k]*(sx if c==0 else 1))
        b.append(z); r+=m
    A=sp.coo_matrix((np.concatenate(val),(np.concatenate(rows),np.concatenate(cols))),shape=(r,3*n)).tocsr(); b=np.concatenate(b)
    AA=A.T@A; Ab=A.T@b
    if ZUS is not None: AA=AA+ZUS[0].T@ZUS[0]; Ab=Ab+ZUS[0].T@ZUS[1]
    L=laplace(n,F); L3=sp.kron(L@L,sp.eye(3)).tocsr(); R=L3.T@L3; L1=sp.kron(L,sp.eye(3)).tocsr(); R1=L1.T@L1; D0=(V-V0).ravel(); M=AA+lam*R+lam*.02*R1+mu*sp.eye(3*n)
    rh=Ab-lam*(R@D0)-lam*.02*(R1@D0)-mu*D0
    if naht: x0=np.nonzero(V[:,0]<1e-7)[0]*3; D=np.zeros(3*n); D[x0]=1e13; M=M+sp.diags(D)
    x=sl.spsolve(M.tocsc(),rh); U=V+x.reshape(-1,3)
    if naht: k=V[:,0]<1e-7; U[~k,0]=np.maximum(U[~k,0],1e-4); U[k,0]=0
    return U,float(np.sqrt((b**2).mean()))
def glaette(V,F,n=10,la=.5,mu=-.53,naht=True,maske=None):
    L=laplace(len(V),F); s=V[:,0]<1e-7
    # Rand: nur entlang des Randes glaetten
    for k in range(n):
        for f in (la,mu):
            d=-(L@V)*f; 
            if naht: d[s,0]=0
            if maske is not None: d=d*maske[:,None]
            V=V+d
    if naht: V[s,0]=0
    return V
def koerperziele():
    Z=[]; O3=[cv2.dilate(o.astype(np.uint8),np.ones((w,w)))>0 for o,w in zip(O2,(25,17,17,25,41))]
    for i in range(5):
        cs,_=cv2.findContours(MA[i].astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        for c in cs:
            if len(c)<30: continue
            p=c[:,0].astype(float)+.5; k=np.ones(7)/7; q=np.stack([np.convolve(np.r_[p[-3:,a],p[:,a],p[:3,a]],k,'valid') for a in (0,1)],1); t=np.roll(q,-3,0)-np.roll(q,3,0); nn=np.stack([t[:,1],-t[:,0]],1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
            ok=~(O3 if i in(0,3,4) else O2)[i][np.clip(p[:,1].astype(int),0,1448),np.clip(p[:,0].astype(int),0,514)]&(p[:,0]>4)&(p[:,0]<511)
            if i==3: ok&=~((p[:,0]<100)&(p[:,1]>690)&(p[:,1]<785))
            Z.append((i,q[ok][::2],nn[ok][::2],0,1.))
    for j,K in enumerate(KOPF):
        for R in K['rand']: p,nn=zielpunkte(R-K['mitte']+[403,302],False); Z.append((5+j,p,nn,0,1.))
    return Z
def ohrziele():
    Z=[]
    for i in OHR:
        for s,P in OHR[i]: p,nn=zielpunkte(np.array(P),True); Z.append((i,p,nn,s,1.))
    for j,K in enumerate(KOPF):
        for k,s in (('ohrL',1),('ohrR',-1)):
            if k in K: p,nn=zielpunkte(K[k]-K['mitte']+[403,302],True); Z.append((5+j,p,nn,s,1.))
    return Z
