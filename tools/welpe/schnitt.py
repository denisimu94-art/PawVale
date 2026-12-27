from verform2 import *; import pickle
from zeig import bilder
def teile_iso(V,F,d,eps=2e-5):
    """trennt Dreiecke an d=0; gibt V,F,d zurueck, danach liegt jede Ecke auf einer Seite"""
    d=d.copy(); d[np.abs(d)<eps]=0; V=list(V); D=list(d); neu={}; out=[]
    def kante(a,b):
        k=(min(a,b),max(a,b))
        if k not in neu:
            t=D[a]/(D[a]-D[b]); p=V[a]+(V[b]-V[a])*t
            if V[a][0]==0 and V[b][0]==0: p[0]=0
            neu[k]=len(V); V.append(p); D.append(0.)
        return neu[k]
    for t in F:
        s=[np.sign(D[i]) for i in t]
        if min(s)>=0 or max(s)<=0: out.append(list(t)); continue
        if 0 in s:
            k=s.index(0); a,b,c=t[k],t[(k+1)%3],t[(k+2)%3]; m=kante(b,c); out+=[[a,b,m],[a,m,c]]; continue
        k=[i for i in range(3) if s[i]*s[(i+1)%3]<0 and s[i]*s[(i+2)%3]<0][0]; a,b,c=t[k],t[(k+1)%3],t[(k+2)%3]; m=kante(a,b); n=kante(a,c); out+=[[a,m,n],[m,b,c],[m,c,n]]
    return np.array(V),np.array(out),np.array(D)
def aufraeumen(V,F,*mehr):
    u,i=np.unique(F,return_inverse=True); return (V[u],i.reshape(F.shape))+tuple(m[u] for m in mehr)
def lagekarte(V,F,S):      # 3D-Lage je Bildpunkt
    k,cx,cy,W_,H_=S; zb,fi,bc=raster(V,F,k,W_,H_,cx,cy); return attr(V,F,fi,bc),fi>=0,zb
def hebe(P,karte):
    pos,m,_=karte; x=np.clip(P[:,0].astype(int),0,m.shape[1]-1); y=np.clip(P[:,1].astype(int),0,m.shape[0]-1); return pos[y,x],m[y,x]
def bogen(P,n):
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; t=np.linspace(0,s[-1],n); return np.stack([np.interp(t,s,P[:,k]) for k in range(P.shape[1])],1)
AU=[7,8,7]     # Index der aeusseren Augenecke je Nahaufnahme
def lokal(j,k): return KOPF[j][k]-KOPF[j]['mitte']+[403,302]
def augenkurve(j,n=16):
    P=lokal(j,'augeL'); o=bogen(P[:AU[j]+1],n); u=bogen(np.vstack([P[AU[j]:],P[:1]]),n); return np.vstack([o[:-1],u[:-1]])
def merkmale(V,F,S):
    """3D-Kurven von Auge, Mund, Nase auf dem Netz"""
    A,FA,_,_=spiegeln(V,F); Ks=[lagekarte(A,FA,S[5+j]) for j in range(3)]; baum=cKDTree(V)
    def auf(P): return V[baum.query(P)[1]]
    E=[hebe(augenkurve(j),Ks[j])[0] for j in range(3)]; auge=(E[0]*1.+E[1]*1.2+E[2]*.5)/2.7
    print('Auge: Abweichung der drei Ansichten mm',[round(float(np.linalg.norm(e-auge,axis=1).mean()*1000),1) for e in E],'Breite',np.linalg.norm(auge[0]-auge[15]).round(4),'Hoehe',np.linalg.norm(auge[7]-auge[22]).round(4))
    M=hebe(bogen(lokal(1,'mundL'),40),Ks[1])[0]; Mf=hebe(bogen(lokal(0,'mundL'),40),Ks[0])[0]; k=np.linspace(0,1,40)[:,None]; mund=M*(.35+.65*k)+Mf*(.65-.65*k); mund[0,0]=0
    print('Mund Abweichung mm',(np.linalg.norm(M-Mf,axis=1)*1000).round(1)[::8],'Ecke',mund[-1].round(3),'Mitte',mund[0].round(3))
    n0=hebe(lokal(0,'nase'),Ks[0]); n1=hebe(lokal(1,'nase'),Ks[1]); ns=(n0[0]+n1[0])/2; print('Nase Abw mm',(np.linalg.norm(n0[0]-n1[0],axis=1)*1000).round(1))
    return auge,mund,ns
if __name__=='__main__':
    a,f,o,g,q,c=pickle.load(open('stand2.pkl','rb')); S=sicht(c)
    nm=np.array([nase(abs(x),y,z,q,False) for x,y,z in a]); Z=koerperziele(); print('Start Netz',len(a))
    for r in range(3):
        m=np.clip((nm-.001)/.006,0,1); 
        zeh=np.clip((a[:,1]-.03)/.03,0.15,1); a=glaette(a,f,[40,25,8][r],la=.55,mu=-.2,maske=m*zeh)
        a1=a.copy()
        for it in range(2): a,e=schritt(a,a1,f,True,Z,S,[2e9,1e9,1e9][r],1e2,weit=13)
        print(r,round(e,2))
    pickle.dump((a,f,o,g,q,c),open('stand3.pkl','wb')); auge,mund,ns=merkmale(a,f,S); pickle.dump((auge,mund,ns),open('merk.pkl','wb'))
    A,FA,_,_=spiegeln(a,f); O,GO,_,_=spiegeln(o,g,False); bilder(np.vstack([A,O]),np.vstack([FA,GO+len(A)]),c,'v5.jpg')
