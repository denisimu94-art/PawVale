# aufgesetzte Tasche, Kordeln, Augenflaechen
from zeig import *
def strahl_z(V,F,xy):      # vorderste Flaeche bei (x,y)
    P=V[F]; a,b,c=P[:,0],P[:,1],P[:,2]; de=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]); ok=np.abs(de)>1e-9; a,b,c,de=a[ok],b[ok],c[ok],de[ok]; o=np.full(len(xy),np.nan)
    for i,(x,y) in enumerate(xy):
        u=((x-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(y-a[:,1]))/de; v=((b[:,0]-a[:,0])*(y-a[:,1])-(x-a[:,0])*(b[:,1]-a[:,1]))/de; k=(u>=-1e-4)&(v>=-1e-4)&(u+v<=1.0002)
        if k.any(): o[i]=(a[k,2]+u[k]*(b[k,2]-a[k,2])+v[k]*(c[k,2]-a[k,2])).max()
    return o
def gitternetz(n,m): i,j=np.meshgrid(range(n-1),range(m-1),indexing='ij'); a=(i*m+j).ravel(); return np.vstack([np.c_[a,a+m,a+1],np.c_[a+1,a+m,a+m+1]])
TL=[(429,769),(423,790),(413,812),(401,835),(391,853),(391,870),(395,890),(399,905)]; TR=[(594,769),(600,790),(609,812),(621,835),(631,853),(631,870),(628,890),(624,905)]
TASCHE2D=np.array([(429,769),(594,769),(600,790),(609,812),(621,835),(631,853),(631,870),(628,890),(624,905),(512,909),(399,905),(395,890),(391,870),(391,853),(401,835),(413,812),(423,790)])
def rand_abstand(P):      # Abstand zum Taschenrand in Bildpunkten (innen positiv)
    A=TASCHE2D.astype(float)-[511,0]; A[:,1]=1372-A[:,1]; B=np.roll(A,-1,0); d=np.full(len(P),1e9)
    for a_,b_ in zip(A,B): e=b_-a_; t=np.clip(((P[:,:2]-a_)@e)/(e@e),0,1); d=np.minimum(d,np.linalg.norm(P[:,:2]-a_-t[:,None]*e,axis=1))
    return d*np.where(cv2_innen(P[:,:2],A),1,-1)
def cv2_innen(P,A):
    x,y=P.T; o=np.zeros(len(P),bool); B=np.roll(A,-1,0)
    for (x0,y0),(x1,y1) in zip(A,B): k=((y0>y)!=(y1>y))&(x<(x1-x0)*(y-y0)/(y1-y0+1e-12)+x0); o^=k
    return o
def tasche(V,F,n=15,m=16):      # liegt buendig auf dem Stoff, nur der Rand ist weich gerundet
    L=np.array(TL,float);R=np.array(TR,float); e=lambda k:np.r_[0,np.linspace(.035,.965,k-2),1]; q=e(n); y=769+136*q; l=np.interp(y,L[:,1],L[:,0]); r=np.interp(y,R[:,1],R[:,0]); s=e(m); X=l[:,None]*(1-s)+r[:,None]*s; Yp=y[:,None]+np.where((q[:,None]>.98),4.*(1-(2*s-1)**2),0)
    P=np.stack([X-511,1372-Yp],-1).reshape(-1,2); z=strahl_z(V,F,P); k=np.isnan(z); z[k]=np.interp(np.nonzero(k)[0],np.nonzero(~k)[0],z[~k]); G=z.reshape(n,m)
    for _ in range(3): H=np.pad(G,1,mode='edge'); G=np.maximum(G,(H[:-2,1:-1]+H[2:,1:-1]+H[1:-1,:-2]+H[1:-1,2:]+2*G)/6)
    O=np.c_[P,G.ravel()]; _g=O.reshape(n,m,3); _n=np.cross(np.gradient(_g,axis=1),np.gradient(_g,axis=0)); _n*=np.sign(_n[...,2:]); _n/=np.linalg.norm(_n,axis=2,keepdims=True); _n=_n.reshape(-1,3); d=np.clip(rand_abstand(O),0,None); O=O+_n*(.7+1.8*np.clip(d/11,0,1)**.7)[:,None]; F1=gitternetz(n,m)
    g=np.arange(n*m).reshape(n,m); rand=np.r_[g[0],g[1:,-1],g[-1,::-1][1:],g[::-1,0][1:]]; RB=O[rand].copy(); RB-=_n[rand]*5.; nn=len(O); F2=[]
    for i in range(len(rand)-1): F2+=[[rand[i],rand[i+1],nn+i],[rand[i+1],nn+i+1,nn+i]]
    return np.vstack([O,RB]),np.vstack([F1,np.array(F2)])
def schlauch(P,r,k=7):
    P=np.array(P,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); V=[];F=[]; n=len(P)
    for i in range(n):
        a=np.cross(T[i],[0,0,1.]); a/=np.linalg.norm(a)+1e-9; b_=np.cross(a,T[i])
        for j in range(k): w=2*np.pi*j/k; V.append(P[i]+r[i]*(np.cos(w)*a+np.sin(w)*b_))
    for i in range(n-1):
        for j in range(k): a,b_,c,d=i*k+j,i*k+(j+1)%k,(i+1)*k+j,(i+1)*k+(j+1)%k; F+=[[a,b_,c],[b_,d,c]]
    V+= [P[0],P[-1]]; m=n*k
    for j in range(k): F+=[[m,(j+1)%k,j],[m+1,(n-1)*k+j,(n-1)*k+(j+1)%k]]
    V=np.array(V);F=np.array(F); c=V[F].mean(1); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); i=np.argmin(((c[:,None]-P[None])**2).sum(2),1)
    if (fn*(c-P[i])).sum()<0: F=F[:,::-1]
    return V,F
OESEN=[(474.5,587.5),(548.5,587.5)]
def flaechennormal(V,F,x,y,e=5.):
    z=strahl_z(V,F,np.array([[x+e,y],[x-e,y],[x,y+e],[x,y-e],[x,y]])); n=np.array([-(z[0]-z[1])/(2*e),-(z[2]-z[3])/(2*e),1.]); return n/np.linalg.norm(n),z[4]
def oesen(V,F,R=6.6,r=2.3,k=14,m=6):      # kleine Ringe am Kragen
    VV=[];FF=[]
    for ox,oy in OESEN:
        n,z=flaechennormal(V,F,ox-511,1372-oy); a=np.cross([0,1.,0],n); a/=np.linalg.norm(a); b_=np.cross(n,a); c=np.array([ox-511,1372-oy,z])+n*.5; o=len(VV)*k*m
        w=np.arange(k)/k*2*np.pi; u=np.arange(m)/m*2*np.pi; P=np.array([[c+(np.cos(i)*a+np.sin(i)*b_)*(R+r*np.cos(j))+n*r*np.sin(j) for j in u] for i in w]).reshape(-1,3); f=[]
        for i in range(k):
            for j in range(m): p,q,s_,t=i*m+j,((i+1)%k)*m+j,i*m+(j+1)%m,((i+1)%k)*m+(j+1)%m; f+=[[p,q,s_],[q,t,s_]]
        VV.append(P);FF.append(np.array(f)+o)
    return np.vstack(VV),np.vstack(FF)
def kordeln(V,F):      # kommen aus der Oese und liegen am Stoff an
    A=[]
    for (ox,oy),zug in zip(OESEN,([(473.6,600),(472.8,615),(472,632),(470.8,655),(469.4,678),(468,697),(467.6,700),(466.6,712),(466,720)],[(550.4,600),(551.6,615),(553.4,632),(554.6,655),(555.2,678),(555.5,697),(555.6,700),(556,712),(556,720)])):
        n,z0=flaechennormal(V,F,ox-511,1372-oy); p=np.array(zug,float); xy=np.c_[p[:,0]-511,1372-p[:,1]]; z=strahl_z(V,F,xy); z=np.maximum(z,np.convolve(np.pad(z,1,mode='edge'),[.25,.5,.25],'valid')); c=np.array([ox-511,1372-oy,z0]); K=np.vstack([c-n*4,c+n*2.6+[0,-1.,0],np.c_[xy,z+np.r_[3.6,2.8,2.4,2.3,2.3,2.4,2.8,3.,2.6]]]); A.append(schlauch(K,[3.6,4.4,4.6,4.7,4.7,4.7,4.7,4.7,5.9,6.1,4.6]))
    n=len(A[0][0]); return np.vstack([A[0][0],A[1][0]]),np.vstack([A[0][1],A[1][1]+n])
AUGE={'r':(222,652,396,826),'l':(532,652,706,826)}      # Ausschnitte im Kopfbild (x0,y0,x1,y1), je 174 gross
def augenflaeche(V,F,wer,n=15,k=.30):      # Auge folgt der Kopfwoelbung; nach aussen wird es auf der Haut nicht laenger gezogen (k: 0 = wie projiziert, 1 = ueberall gleich breit auf der Haut)
    x0,y0,x1,y1=AUGE[wer]; s=np.linspace(0,1,n); innen,aus=(x1,x0) if wer=='r' else (x0,x1); X=np.linspace(innen,aus,240); yb=k2b(0,739.,0)[1]; z=strahl_z(V,F,np.c_[k2b(X-463,739.,0)[0],np.full(240,yb)]); ok=~np.isnan(z); z=np.interp(np.arange(240),np.nonzero(ok)[0],z[ok]); g=np.sqrt(1+(np.gradient(z)/np.gradient(k2b(X-463,739.,0)[0]))**2); g=np.convolve(np.pad(g,12,mode='edge'),np.ones(25)/25,'valid'); g0=g[95]; f=(np.maximum(g,g0)/g0)**k      # ds auf dem Bild je dx auf dem Kopf
    q=np.r_[0,np.cumsum((f[1:]+f[:-1])/2)]/239.; sx=np.interp(s,q,X); sx=sx[::-1] if wer=='r' else sx; XX,Q=np.meshgrid(sx,y0+(y1-y0)*s); xb,yb,_=k2b(XX.ravel()-463,Q.ravel(),0); z=strahl_z(V,F,np.c_[xb,yb]); U=np.stack(np.meshgrid(s,s),-1).reshape(-1,2); P=np.c_[xb,yb,z]; m=~np.isnan(z); P[~m,2]=np.nanmin(z); return P,gitternetz(n,n),U
