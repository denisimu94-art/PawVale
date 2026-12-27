from bau_netz import *
import pymeshlab as pm, xatlas
from matplotlib.path import Path
from scipy.interpolate import splprep,splev
def vieleckabstand(P,U):
    d=np.full(len(P),1e9); 
    for a,b in zip(U,np.roll(U,-1,0)):
        e=b-a; t=np.clip(((P-a)@e)/(e@e+1e-15),0,1); d=np.minimum(d,np.linalg.norm(P-a-t[:,None]*e,axis=1))
    return np.where(Path(U).contains_points(P),-d,d)
def auge_schneiden(V,F,E):
    N=normalen(*spiegeln(V,F)[:2])[:len(V)]; m=E.mean(0); j=np.linalg.norm(V-m,axis=1)<.02; n=N[j].mean(0); n/=np.linalg.norm(n); m=V[j][np.argmin(np.linalg.norm(V[j]-m,axis=1))]
    ax=np.cross([0,1,0],n); ax/=np.linalg.norm(ax); ay=np.cross(n,ax); tck,_=splprep(np.vstack([E,E[:1]]).T,s=len(E)*(.0006**2),per=True); K=np.array(splev(np.linspace(0,1,72)[:-1],tck)).T
    U=np.stack([(K-m)@ax,(K-m)@ay],1); U=U+(U-U.mean(0))/np.linalg.norm(U-U.mean(0),axis=1,keepdims=True)*.0011; P=np.stack([(V-m)@ax,(V-m)@ay],1); nah=(np.linalg.norm(V-m,axis=1)<.034)&(N@n>.1); d=np.full(len(V),.02); d[nah]=np.clip(vieleckabstand(P[nah],U),-.02,.02)
    V,F,d=teile_iso(V,F,d,2e-4); weg=(d[F]<=0).all(1); F=F[~weg]; V,F=aufraeumen(V,F); print('Auge: Mitte',m.round(4),'n',n.round(3),'Groesse',np.ptp(U,axis=0).round(4)); return V,F,dict(m=m,n=n,ax=ax,ay=ay,U=U)
def mund_schneiden(V,F,M):
    b=cKDTree(V); M=bogen(M,80); N=normalen(*spiegeln(V,F)[:2])[:len(V)]
    d_,j=b.query(M,k=6); w=1/(d_+1e-4); w/=w.sum(1,keepdims=True); off=((V[j]-M[:,None])*N[j]).sum(2); M=M+((off*w).sum(1)[:,None])*(N[j]*w[:,:,None]).sum(1); M[0,0]=0      # auf die Haut legen
    k=np.ones(7)/7; M[3:-3]=np.stack([np.convolve(M[:,i],k,'valid') for i in range(3)],1)
    t=M[-1]-M[-6]; t/=np.linalg.norm(t); L=np.vstack([M,[M[-1]+t*s for s in np.arange(.002,.02,.002)]]); nM=len(M); T=np.gradient(L,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
    NL=N[b.query(L)[1]]; up=np.cross(T,NL); up*=np.sign(up[:,1:2]); 
    dd,i=cKDTree(L).query(V); s=((V-L[i])*up[i]).sum(1); ok=(dd<.016)&((N*NL[i]).sum(1)>-.2); d=np.where(ok,s,.03); d[V[:,2]<.12]=.03
    # nah an der Linie liegende Ecken auf die Linie ziehen
    nz=ok&(np.abs(s)<.0011)&(dd<.004); V=V.copy(); V[nz]-=(s[:,None]*up[i])[nz]; V[np.abs(V[:,0])<2e-4,0]=0; d[nz]=0
    V,F,d=teile_iso(V,F,d,1e-5); dd,i=cKDTree(L).query(V); null=(np.abs(d)<1e-9)&(dd<.004)&(i<nM-1)
    unten=(d[F]<0).any(1)&(np.linalg.norm(V[F].mean(1)[:,None]-0,axis=2)[:,0]>0)&~((d[F]>.02).any(1))
    idx=np.nonzero(null)[0]; neu=np.arange(len(V)); neu[idx]=len(V)+np.arange(len(idx)); F=F.copy(); F[unten]=neu[F[unten]]; V=np.vstack([V,V[idx]]); V,F=aufraeumen(V,F); print('Mund: Linie',len(idx),'Ecken'); return V,F,M
def dezimiere(V,F,n,q=None,rand=2.):
    ms=pm.MeshSet(); ms.add_mesh(pm.Mesh(V,F,v_scalar_array=q if q is not None else np.ones(len(V)))); ms.meshing_decimation_quadric_edge_collapse(targetfacenum=n,preserveboundary=True,boundaryweight=rand,preservenormal=True,planarquadric=True,planarweight=.002,qualityweight=q is not None,qualitythr=.5,optimalplacement=True,autoclean=False); m=ms.current_mesh(); return m.vertex_matrix().copy(),m.face_matrix().copy()
def randkanten(F):
    e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,c=np.unique(e,axis=0,return_counts=True); return u[c==1]
if __name__=='__main__':
    a,f,o,g,q,c,nn_,fn_=pickle.load(open('stand3c.pkl','rb')); E,Mu,No=pickle.load(open('merk.pkl','rb'))
    a,f,au=auge_schneiden(a,f,E); a,f,M=mund_schneiden(a,f,Mu)
    st=lambda a,b,x:np.clip((x-a)/(b-a),0,1); wi=1+2.5*st(.27,.3,a[:,1])*st(.10,.13,a[:,2])+1.5*st(.05,.03,a[:,1]); a,f=dezimiere(a,f,8500,wi,30.); rb_=np.unique(randkanten(f)); k_=rb_[np.abs(a[rb_,0])<9e-4]; a[k_,0]=0; print('Naht min',a[:,0].min()); a[:,0]=np.maximum(a[:,0],0); o,g=dezimiere(o,g,1800); nn_,fn_=dezimiere(nn_,fn_,800); nn_[np.abs(nn_[:,0])<2e-4,0]=0
    r=randkanten(f); print('Netz',len(a),len(f),'Ohr',len(o),len(g),'Randkanten',len(r),'davon Naht',(a[r][:,:,0]==0).all(1).sum())
    pickle.dump(dict(a=a,f=f,o=o,g=g,q=q,c=c,auge=au,mund=M,E=E,No=No,nase=(nn_,fn_)),open('stand4.pkl','wb'))
    A,FA,_,_=spiegeln(a,f); O,GO,_,_=spiegeln(o,g,False); NN,FN,_,_=spiegeln(nn_,fn_); bilder(np.vstack([A,O,NN]),np.vstack([FA,GO+len(A),FN+len(A)+len(O)]),c,'v6.jpg',nur=[5,6,7])
