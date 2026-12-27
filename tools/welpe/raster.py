import numpy as np, numba as nb
from kam import proj
@nb.njit(fastmath=True)
def _r(P,Z,Fa,W,H):
    zb=np.full((H,W),1e9,np.float32); fi=np.full((H,W),-1,np.int32); bc=np.zeros((H,W,2),np.float32)
    for t in range(len(Fa)):
        a,b,c=Fa[t]; x0,y0=P[a]; x1,y1=P[b]; x2,y2=P[c]; A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(A)<1e-9: continue
        X0=max(0,int(np.ceil(min(x0,x1,x2)-.5))); X1=min(W-1,int(np.floor(max(x0,x1,x2)-.5))); Y0=max(0,int(np.ceil(min(y0,y1,y2)-.5))); Y1=min(H-1,int(np.floor(max(y0,y1,y2)-.5)))
        for y in range(Y0,Y1+1):
            for x in range(X0,X1+1):
                px,py=x+.5,y+.5; u=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/A; v=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/A
                if u<-1e-6 or v<-1e-6 or u+v>1+1e-6: continue
                iz=(1-u-v)/Z[a]+u/Z[b]+v/Z[c]; z=1/iz
                if z<zb[y,x]: zb[y,x]=z; fi[y,x]=t; bc[y,x,0]=u/Z[b]*z; bc[y,x,1]=v/Z[c]*z
    return zb,fi,bc
def raster(V,Fa,K,W,H,cx=None,cy=None,ss=1):
    f,c,R=K; q=(V-c)@R.T; z=-q[:,2]; cx=W/2 if cx is None else cx; cy=H/2 if cy is None else cy
    P=np.stack([cx+f*q[:,0]/z,cy-f*q[:,1]/z],1)*ss
    return _r(P,z.astype(np.float64),Fa.astype(np.int64),W*ss,H*ss)
def attr(A,Fa,fi,bc):
    m=fi>=0; F=Fa[fi[m]]; u=bc[m][:,:1]; v=bc[m][:,1:]; o=np.zeros(fi.shape+(A.shape[1],),np.float32); o[m]=A[F[:,0]]*(1-u-v)+A[F[:,1]]*u+A[F[:,2]]*v; return o
def normalen(V,Fa):
    n=np.cross(V[Fa[:,1]]-V[Fa[:,0]],V[Fa[:,2]]-V[Fa[:,0]]); N=np.zeros_like(V)
    for k in range(3): np.add.at(N,Fa[:,k],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def spiegeln(V,Fa,naht=True):      # halbe Seite -> ganz; Naht bei x=0 verschweisst; gibt auch Zuordnung zur Haelfte
    n=len(V); r=np.arange(n); mit=(np.abs(V[:,0])<1e-7) if naht else np.zeros(n,bool); neu=np.where(mit,r,0); k=(~mit).sum(); neu[~mit]=n+np.arange(k)
    V2=np.vstack([V,V[~mit]*[-1,1,1]]); F2=np.vstack([Fa,neu[Fa][:,::-1]]); her=np.concatenate([r,r[~mit]]); sg=np.concatenate([np.ones(n),-np.ones(k)]); return V2,F2,her,sg
