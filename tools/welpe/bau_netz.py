from schnitt import *; from ohr import ohrfit,ohrvoll
import verform2
v=np.load('pv.npy'); q=v[:nP].copy(); c=v[nP:nP+len(c0)]; S=sicht(c)
def strahl(j,P):
    (f,C,R),cx,cy=S[j][:3]; d=np.stack([(P[:,0]-cx)/f,-(P[:,1]-cy)/f,-np.ones(len(P))],1)@R; return C,d/np.linalg.norm(d,axis=1,keepdims=True)
def triang(liste):       # [(Sicht, Punkte, Gewicht)] -> 3D
    n=len(liste[0][1]); A=np.zeros((n,3,3)); b=np.zeros((n,3))
    for j,P,g in liste:
        C,D=strahl(j,P); M=np.eye(3)[None]-D[:,:,None]*D[:,None,:]; A+=M*g; b+=(M@C)*g
    X=np.linalg.solve(A,b[:,:,None])[:,:,0]; e=[]
    for j,P,g in liste: C,D=strahl(j,P); w=X-C; e.append(np.linalg.norm(w-(w*D).sum(1)[:,None]*D,axis=1).mean()*1000)
    return X,np.round(e,1)
E,ee=triang([(5+j,augenkurve(j),g) for j,g in ((0,1),(1,1),(2,.7))]); Mu,em=triang([(5+j,bogen(lokal(j,'mundL'),40),g) for j,g in ((0,1),(1,1),(2,.6))]); Mu[0,0]=0
i=[4,5,6,7,8,9]; Nn,en=triang([(5,lokal(0,'nase')[i],1),(6,lokal(1,'nase')[i],1)]); No=triang([(5,lokal(0,'nase'),1),(6,lokal(1,'nase'),1)])[0]
if True:
    def _m3():
        A=bogen(lokal(1,'mundL'),40); B=bogen(lokal(0,'mundL'),160); C,D=strahl(6,A); (f,Cc,R),cx,cy=S[5][:3]; T=np.linspace(1.05,1.6,1200); X=np.full((40,3),np.nan)
        for k in range(40):
            P=C+D[k]*T[:,None]; u=(P-Cc)@R.T; q_=np.stack([cx+f*u[:,0]/-u[:,2],cy-f*u[:,1]/-u[:,2]],1); d=np.linalg.norm(q_[:,None]-B[None],axis=2); m=d.min(1); j=d.argmin(1); kand=[i for i in range(1,len(T)-1) if m[i]<=m[i-1] and m[i]<=m[i+1] and m[i]<6]
            if kand: X[k]=P[kand[int(np.argmin([abs(j[i]/159-k/39)+m[i]*.02 for i in kand]))]]
        ok=~np.isnan(X[:,0]); t=np.linspace(0,1,40); o=np.zeros((40,3))
        for a in range(3):
            g=np.where((t<.02)|(t>.95),4.,1.); p=np.polyfit(t[ok],X[ok,a],4 if a==1 else 3,w=g[ok]); o[:,a]=np.polyval(p,t)
        o[:,0]-=o[0,0]*(1-t); return o
    Mu=_m3(); print('Mund',Mu[::6].round(3).tolist())
print('Triangulation Rest mm: Auge',ee,'Mund',em,'Nase',en); print('Auge Mitte',E.mean(0).round(3),'Mund Mitte/Ecke',Mu[0].round(3),Mu[-1].round(3))
pickle.dump((E,Mu,No),open('merk.pkl','wb'))
ANK=np.vstack([E,Mu,Mu]); ANK[:,0]=np.abs(ANK[:,0])
_alt=verform2.schritt
def schrittA(V,V0,F,Z,lam,weit,ga=1500.):    # wie schritt, dazu Ankerpunkte (Punkt auf Ebene)
    n=len(V); N=normalen(*spiegeln(V,F)[:2])[:n]; k=np.nonzero((V[:,2]>.12)&(V[:,1]>.28))[0]; d,j=cKDTree(V[k]).query(ANK); j=k[j]
    rows=np.repeat(np.arange(len(ANK)),3); cols=(j[:,None]*3+np.arange(3)).ravel(); verform2.ZUS=(sp.coo_matrix((N[j].ravel()*ga,(rows,cols)),shape=(len(ANK),3*n)).tocsr(),((ANK-V[j])*N[j]).sum(1)*ga)
    r=_alt(V,V0,F,True,Z,S,lam,1e2,weit=weit); verform2.ZUS=None; return r[0],r[1],d
if __name__=='__main__':
    a,f=netz(q,.0027); nm=np.array([nase(abs(x),y,z,q,False) for x,y,z in a]); mn=lambda nm:np.clip((nm-.001)/.006,0,1); mf=lambda a:np.clip((a[:,1]-.034)/.02,0,1)
    a=glaette(a,f,14,maske=mn(nm)*np.maximum(mf(a),.25)); a=glaette(a,f,120,la=.6,mu=0,maske=mn(nm)*mf(a)*np.clip((a[:,1]-.27)/.03,0,1)); a,f=remesh(a,f,.0050); a[np.abs(a[:,0])<.001,0]=0
    nm=np.array([nase(abs(x),y,z,q,False) for x,y,z in a]); st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    schwz=st(-.235,-.21,a[:,2])
    maul=st(.13,.16,a[:,2])*st(.275,.29,a[:,1])*st(.42,.39,a[:,1])*np.clip((nm-.0)/.008,0,1); hk=st(.40,.43,a[:,1])*st(.16,.12,a[:,2])
    a=glaette(a,f,90,la=.6,mu=0,maske=maul); a=glaette(a,f,40,la=.6,mu=0,maske=hk)
    a0=a.copy(); Z=koerperziele()
    for it,lam in enumerate([3e9,1e9,5e8,3e8,3e8]):
        a,e,d=schrittA(a,a0,f,Z,lam,13); print(it,round(e,2),'Anker mm',round(float(d.mean()*1000),1),flush=True)
    # Pfoten nur als Ganzes verschieben
    D=a-a0; g=np.clip((a0[:,1]-.03)/.035,0,1); g=g*g*(3-2*g)
    for vorn in (True,False):
        m=(a0[:,1]<.07)&((a0[:,2]>0)==vorn); fu=m&(a0[:,1]<.035); mi=D[fu].mean(0); print('Pfote',mi.round(4)); a[m]=a0[m]+mi*(1-g[m])[:,None]+D[m]*g[m][:,None]
    for r in range(2):
        a=glaette(a,f,20,la=.5,mu=-.3,maske=mn(nm)*mf(a)*schwz); a1=a.copy()
        for it in range(2): a,e,d=schrittA(a,a1,f,Z,1.5e9,13)
        print('glatt',r,round(e,2),round(float(d.mean()*1000),1))
    X,r3=ohrfit(c); o,g=ohrvoll(X,r3); o,g=remesh(o,g,.0050); o=glaette(o,g,8,naht=False)
    pickle.dump((a,f,o,g,q,c),open('stand3.pkl','wb')); 
    A,FA,_,_=spiegeln(a,f); O,GO,_,_=spiegeln(o,g,False); bilder(np.vstack([A,O]),np.vstack([FA,GO+len(A)]),c,'v5.jpg')
