# Pfotenballen: ein großes Kissen und vier Zehenballen je Pfote, als kleine gewölbte Kappen auf der Sohle.
# Maße in cm im Maß der Vorderpfote (x nach außen, z nach vorn); die Hinterpfote bekommt sie über S_PF, T_PF aus pfote.py.
import numpy as np
ZEHEN=[(4.10,10.12,.62,.74,-.16),(5.95,10.98,.68,.78,-.05),(7.72,10.96,.68,.78,.07),(9.12,9.56,.61,.74,.20)]     # Mitte x,z, halbe Breite, halbe Länge, Drehung
KISSEN=[(6.62,8.62,1.12),(5.32,7.42,.86),(6.66,7.18,.90),(7.98,7.42,.84)]; KM=np.array([6.64,7.95])                 # weich verschmolzene Kreise
def umriss_zeh(z,n):
    t=np.arange(n)/n*2*np.pi; x,y=np.cos(t)*z[2]*(1-.10*np.sin(t)),np.sin(t)*z[3]; c,s=np.cos(z[4]),np.sin(z[4]); return np.stack([z[0]+x*c+y*s,z[1]-x*s+y*c],1)
def umriss_kissen(n):
    t=np.arange(n)/n*2*np.pi; d=np.stack([np.cos(t),np.sin(t)],1); lo=np.zeros(n); hi=np.full(n,4.)
    f=lambda p:-np.log(sum(np.exp(-5.*(np.linalg.norm(p-[k[0],k[1]],axis=1)-k[2])) for k in KISSEN))/5.
    for _ in range(40): m=(lo+hi)/2; innen=f(KM+d*m[:,None])<0; lo=np.where(innen,m,lo); hi=np.where(innen,hi,m)
    return KM+d*lo[:,None]
def alle(nz=16,nk=30): return [(umriss_zeh(z,nz),np.array(z[:2]),.0030) for z in ZEHEN]+[(umriss_kissen(nk),KM,.0040)]
def treffer(V,T,xz):      # unterste Fläche genau über jedem Punkt: Dreieck und Anteile
    P=V[T]; a,b,c=P[:,0],P[:,1],P[:,2]; de=(b[:,0]-a[:,0])*(c[:,2]-a[:,2])-(c[:,0]-a[:,0])*(b[:,2]-a[:,2]); de=np.where(abs(de)<1e-13,1e-13,de); I=[];B=[]
    for x,z in xz:
        u=((x-a[:,0])*(c[:,2]-a[:,2])-(c[:,0]-a[:,0])*(z-a[:,2]))/de; v=((b[:,0]-a[:,0])*(z-a[:,2])-(x-a[:,0])*(b[:,2]-a[:,2]))/de; ok=np.nonzero((u>-1e-4)&(v>-1e-4)&(u+v<1+1e-4))[0]; y=a[ok,1]+u[ok]*(b[ok,1]-a[ok,1])+v[ok]*(c[ok,1]-a[ok,1]); k=ok[np.argmin(y)]; I.append(k); B.append((1-u[k]-v[k],u[k],v[k]))
    return np.array(I),np.array(B)
RAND,MITTE=np.array([.47,.285,.255]),np.array([.80,.555,.500])       # altrosa mit etwas Braun, am Rand dunkler
def bauen(V,N,W,T,S=1.,O=np.zeros(3),ringe=4):     # -> Ecken, Normalen, Farben, Gewichte, Dreiecke
    vs=[];cs=[];ws=[];ts=[]; nn=0
    for um,mi,h in alle():
        n=len(um); r=np.sin(np.linspace(1,0,ringe+1)*np.pi/2)[:-1]; pk=np.vstack([mi+(um-mi)*q for q in r]+[mi[None]])*.01*S+O[[0,2]]; rr=np.r_[np.repeat(r,n),0.]
        i,b=treffer(V,T,pk); t=T[i]; p=(V[t]*b[:,:,None]).sum(1); nm=(N[t]*b[:,:,None]).sum(1); w=(W[t]*b[:,:,None]).sum(1); nm=nm*.6+nm.mean(0)*.4; nm/=np.linalg.norm(nm,axis=1,keepdims=True)
        hoch=np.sqrt(np.clip(1-rr**2,0,1)); p=p+nm*((-.0007+(h*S+.0007)*hoch)[:,None]); vs.append(p); ws.append(w); k=np.clip(hoch*1.15,0,1)[:,None]; k=k*k*(3-2*k); cs.append(RAND*(1-k)+MITTE*k)
        tr=[]
        for a in range(ringe-1):
            for q in range(n): A,B,C,D=a*n+q,a*n+(q+1)%n,(a+1)*n+q,(a+1)*n+(q+1)%n; tr+=[[A,B,C],[B,D,C]]
        tr+=[[(ringe-1)*n+q,(ringe-1)*n+(q+1)%n,ringe*n] for q in range(n)]; tr=np.array(tr); fn=np.cross(p[tr[:,1]]-p[tr[:,0]],p[tr[:,2]]-p[tr[:,0]])
        if (fn*nm.mean(0)).sum()<0: tr=tr[:,::-1]
        ts.append(tr+nn); nn+=len(p)
    vs=np.vstack(vs); ts=np.vstack(ts); no=np.zeros_like(vs); fn=np.cross(vs[ts[:,1]]-vs[ts[:,0]],vs[ts[:,2]]-vs[ts[:,0]]); [np.add.at(no,ts[:,k],fn) for k in range(3)]; no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-12
    return vs,no,np.vstack(cs),np.vstack(ws),ts
