# Haare: Huelle um den Kopf + einzeln nachgezeichnete Straehnen. Einheit: Bildpunkt vom Kopfbild (X = px-463, Q = py, Z = 2140-px Seite)
import numpy as np, cv2, pickle
from gform import tq,k2b,PI
H0=237.
def t2(paare): p=sorted(paare); f=PI([np.sqrt(a-H0) for a,_ in p],[b for _,b in p]); return lambda q:f(np.sqrt(np.clip(q,H0,p[-1][0])-H0))
eW=t2([(237,0),(250,98),(275,176),(300,220),(350,264),(400,297),(450,322),(500,340),(550,350),(600,358),(650,364),(700,369),(750,377),(800,386),(850,394),(900,391),(950,378),(1000,350),(1060,310)])
eV=t2([(237,0),(250,150),(275,215),(300,260),(350,305),(400,338),(450,360),(500,373),(550,378),(600,374),(650,366),(700,360),(800,352),(900,348),(1000,330),(1060,310)])
eH=t2([(237,0),(250,140),(275,190),(300,226),(350,272),(400,305),(450,328),(500,345),(550,356),(600,362),(650,366),(700,371),(750,378),(800,387),(850,393),(900,391),(950,376),(1000,348),(1060,318)])
eF=t2([(237,0),(250,98),(275,176),(300,218),(350,258),(400,288),(450,309),(500,322),(550,327),(600,326),(650,314),(700,304),(750,302),(1060,302)])      # vorn (Pony) liegt es seitlich enger an
nF=tq([(237,2.1),(300,2.05),(400,1.8),(500,1.62),(560,1.6),(1060,1.6)],1)
def norm_(X,Q,Z):
    v=np.clip((Z-5)/110.,0,1); v=v*v*(3-2*v); W=eW(Q)*(1-v)+eF(Q)*v+1e-6; D=np.where(Z>0,eV(Q),eH(Q))+1e-6; n=2.15*(1-v)+nF(Q)*v; return (np.abs(X/W)**n+np.abs(Z/D)**n)**(1/n)
CQ=640.
def huelle(P):      # Punkt radial auf die Huelle ziehen
    P=np.array(P,float); out=P.copy(); unten=P[...,1]>=CQ
    n=norm_(P[...,0],P[...,1],P[...,2]); n=np.maximum(n,1e-6); out[...,0]=np.where(unten,P[...,0]/n,0); out[...,2]=np.where(unten,P[...,2]/n,0)
    d=P-np.array([0,CQ,0]); lo=np.zeros(P.shape[:-1]); hi=np.full(P.shape[:-1],8.)
    for _ in range(34):
        m=(lo+hi)/2; q=np.array([0,CQ,0])+d*m[...,None]; innen=(q[...,1]>H0)&(norm_(q[...,0],q[...,1],q[...,2])<1); lo=np.where(innen,m,lo); hi=np.where(innen,hi,m)
    o2=np.array([0,CQ,0])+d*lo[...,None]; return np.where(unten[...,None],out,o2)
def norm3(P):      # Normale der Huelle
    e=2.; o=np.zeros_like(P)
    def g(p):
        d=p-np.array([0,CQ,0]); r=np.linalg.norm(huelle(p)-np.array([0,CQ,0]),axis=-1); return np.where(p[...,1]>=CQ,(norm_(p[...,0],p[...,1],p[...,2])-1)*300,np.linalg.norm(d,axis=-1)-r)
    for k in range(3): a=P.copy();b=P.copy();a[...,k]+=e;b[...,k]-=e; o[...,k]=(g(a)-g(b))/(2*e)
    return o/(np.linalg.norm(o,axis=-1,keepdims=True)+1e-9)
SCHEITEL=np.array([-80.,262.,85.])      # hier laufen alle Straehnen zusammen
def aus_bild(sicht,pts):      # 2D-Zug -> 3D auf der Huelle
    p=np.array(pts,float); o=np.zeros((len(p),3)); o[:,1]=p[:,1] if sicht!='h' else (p[:,1]-131)/.521+238
    if sicht=='v': o[:,0]=p[:,0]-463; o[:,2]=1
    if sicht=='s': o[:,2]=2140-p[:,0]; o[:,0]=1
    if sicht=='h': o[:,0]=-(p[:,0]-2066)/.554; o[:,2]=-1
    Q=np.maximum(o[:,1],H0+1)
    # fehlende Koordinate: groesster Wert, der noch in der Huelle liegt
    lo=np.zeros(len(p)); hi=np.full(len(p),420.); k=0 if sicht=='s' else 2; vz=-1 if sicht=='h' else 1
    for _ in range(30): m=(lo+hi)/2; q=o.copy(); q[:,k]=vz*m; i=norm_(q[:,0],Q,q[:,2])<1; lo=np.where(i,m,lo); hi=np.where(i,hi,m)
    o[:,k]=vz*lo
    return o
def zug(P,n,glatt=True):      # gleichmaessig abtasten
    P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; k=np.r_[True,np.diff(d)>1e-6]; P=P[k]; d=d[k]/d[-1]; f=PI(d,P); return f(np.linspace(0,1,n))
