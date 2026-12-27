# Hinterpfote: die gelungene Vorderpfote als Vorlage ansetzen; Ohren glätten. stand3b.pkl -> stand3c.pkl
from bau_netz import *
S_PF=.94; T_PF=np.array([.0025,.0004,-.093-.1262*S_PF]); YH=.066; YV=.043          # Größe, Versatz, Schnitthöhe hinten und vorn
def randschleife(F):
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); k={(a,b) for a,b in e}; nxt={a:b for a,b in k if (b,a) not in k}; return nxt
def kette(nxt,start):
    L=[start]; 
    while nxt[L[-1]]!=start: L.append(nxt[L[-1]])
    return L
def abschneiden(V,F,d,drin):      # Dreiecke mit d<0 im Bereich drin wegnehmen
    V,F,d=teile_iso(V,F,d,1e-6); weg=(d[F]<=1e-9).all(1); return V,F,d,weg
def reissverschluss(VA,LA,VB,LB):    # zwei geschlossene Schleifen gleicher Laufrichtung verbinden
    la=np.r_[0,np.cumsum(np.linalg.norm(np.diff(VA[LA+[LA[0]]],axis=0),axis=1))]; lb=np.r_[0,np.cumsum(np.linalg.norm(np.diff(VB[LB+[LB[0]]],axis=0),axis=1))]; la/=la[-1]; lb/=lb[-1]; i=j=0; T=[]
    while i<len(LA) or j<len(LB):
        if j>=len(LB) or (i<len(LA) and la[i+1]<=lb[j+1]): T.append((0,i%len(LA),(i+1)%len(LA),j%len(LB))); i+=1
        else: T.append((1,j%len(LB),(j+1)%len(LB),i%len(LA))); j+=1
    return T
if __name__=='__main__':
    a,f,o,g,q,c,nn_,fn_=pickle.load(open('stand3b.pkl','rb')); 
    # Vorderpfote ausschneiden
    d=np.where(a[:,2]>.0,a[:,1]-YV,1.); d[(a[:,2]>.0)&(d>.02)]=.02; V1,F1,d1=teile_iso(a,f,d,1e-6); pf=(d1[F1]<=1e-9).all(1); PF=F1[pf]; use=np.unique(PF); m=-np.ones(len(V1),int); m[use]=np.arange(len(use)); PV=V1[use]*S_PF+T_PF; PF=m[PF]
    # Hinterbein abschneiden (schräg, quer zum Mittelfuß)
    hin=a[:,2]<-.06; dh=(a[:,1]-YH)+(a[:,2]+.157)*(.34); d=np.where(hin&(a[:,1]<.10),np.clip(dh,-.02,.02),.02); V2,F2,d2=teile_iso(a,f,d,1e-6); weg=(d2[F2]<=1e-9).all(1); print('weg',weg.sum(),'neu',len(PF)); V2,F2=aufraeumen(V2,F2[~weg])
    def loop(V,F,ok):
        n=randschleife(F); s=[k for k in n if ok(V[k])]; L=kette(n,s[0]); return L
    LB=loop(V2,F2,lambda p:p[2]<-.05 and p[1]<.1 and p[0]>.02); LP=loop(PV,PF,lambda p:p[1]>.02)
    print('Schleifen',len(LB),len(LP)); 
    # Zwischenringe: beide Schleifen nach Winkel abtasten
    def nach_winkel(P,n=56):
        m=P.mean(0); w=np.arctan2(P[:,2]-m[2],P[:,0]-m[0]); s=np.argsort(w); w=w[s]; Q=P[s]; ww=np.r_[w-2*np.pi,w,w+2*np.pi]; QQ=np.vstack([Q,Q,Q]); t=np.linspace(-np.pi,np.pi,n,endpoint=False); return np.stack([np.interp(t,ww,QQ[:,k]) for k in range(3)],1)
    RB,RP=nach_winkel(V2[LB]),nach_winkel(PV[LP]); nR=7; ringe=[]
    tB=np.array([0,-1.,.34])/np.hypot(1,.34)*.016; tP=np.array([0,1.,-.18])*.016
    for k in range(1,nR+1):
        t=k/(nR+1); h=[2*t**3-3*t**2+1,t**3-2*t**2+t,-2*t**3+3*t**2,t**3-t**2]; ringe.append(h[0]*RB+h[1]*tB*1.2+h[2]*RP-h[3]*tP*1.2)
    V=[V2,PV]+ringe; off=np.cumsum([0]+[len(x) for x in V]); V=np.vstack(V); FA=[F2,PF+off[1]]; n=56
    def dreieck_orient(T):   # nach außen zeigen lassen
        T=np.array(T); m=V[np.unique(T)].mean(0); fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); r=V[T].mean(1)-m; r[:,1]=0; return T if (fn*r).sum(1).mean()>0 else T[:,::-1]
    def verbinde(A,B):       # A,B: Listen globaler Indizes; gleiche Laufrichtung und Startwinkel herstellen
        wa=lambda L:np.unwrap(np.arctan2(V[L][:,2]-V[L][:,2].mean(),V[L][:,0]-V[L][:,0].mean()))
        A,B=list(A),list(B)
        if wa(A)[-1]<wa(A)[0]: A=A[::-1]
        if wa(B)[-1]<wa(B)[0]: B=B[::-1]
        a0=np.arctan2(V[A][:,2]-V[A][:,2].mean(),V[A][:,0]-V[A][:,0].mean()); i=int(np.argmin(a0)); A=A[i:]+A[:i]; b0=np.arctan2(V[B][:,2]-V[B][:,2].mean(),V[B][:,0]-V[B][:,0].mean()); i=int(np.argmin(b0)); B=B[i:]+B[:i]
        return dreieck_orient([((A[x],A[y],B[z]) if s==0 else (B[y],B[x],A[z])) for s,x,y,z in reissverschluss(V,A,V,B)])
    R_=[list(range(off[2+k],off[3+k])) for k in range(nR)]; LBg=list(LB); LPg=[x+off[1] for x in LP]
    ket=[LBg]+R_+[LPg]; 
    for x,y in zip(ket[:-1],ket[1:]): FA.append(verbinde(x,y))
    F=np.vstack(FA); 
    # Übergang weich ziehen
    L=laplace(len(V),F); h=V[:,1]+(V[:,2]+.157)*.34; ziel=(V[:,2]<-.05)&(V[:,1]<.13); fest=np.where(ziel,np.clip(np.maximum((h-(YH+.020))/.034,(YV*S_PF-.004-V[:,1])/.012),0,1),1.); W=sp.diags(fest*50+.02); A=(L.T@L)*1.+W; lu=sl.splu(A.tocsc()); V=np.stack([lu.solve(W@V[:,k]) for k in range(3)],1); V[np.abs(V[:,0])<2e-4,0]=0
    e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,cn=np.unique(e,axis=0,return_counts=True); b=u[cn==1]; print('offene Kanten ausser Naht',(~(V[b][:,:,0]<1e-6).all(1)).sum(),'mehrfach',(cn>2).sum())
    # Sprunggelenk hinten: Ecke rund ziehen
    An=sp.coo_matrix((np.ones(len(F)*3),(np.r_[F[:,0],F[:,1],F[:,2]],np.r_[F[:,1],F[:,2],F[:,0]])),shape=(len(V),len(V))); An=((An+An.T)>0).astype(float); Lk=sp.diags(1/np.asarray(An.sum(1)).ravel())@An-sp.eye(len(V)); gk=np.exp(-(np.linalg.norm((V-[.062,.080,-.186])*[.6,1,1],axis=1)/.017)**4)[:,None]
    for _ in range(22): V=V+.5*gk*(Lk@V)
    # Ohren: Ecken und Kerben glätten (Taubin, schrumpft nicht)
    I=sp.eye(len(o)); Ad=sp.coo_matrix((np.ones(len(g)*3),(np.r_[g[:,0],g[:,1],g[:,2]],np.r_[g[:,1],g[:,2],g[:,0]])),shape=(len(o),len(o))); Ad=((Ad+Ad.T)>0).astype(float); Ln=sp.diags(1/np.asarray(Ad.sum(1)).ravel())@Ad-I; o2=o.copy()
    for _ in range(26): o2=o2+.52*(Ln@o2); o2=o2-.54*(Ln@o2)
    print('Ohr bewegt mm',(np.linalg.norm(o2-o,axis=1)*1000).mean().round(2),(np.linalg.norm(o2-o,axis=1)*1000).max().round(2)); o=o2
    pickle.dump((V,F,o,g,q,c,nn_,fn_),open('stand3c.pkl','wb')); 
