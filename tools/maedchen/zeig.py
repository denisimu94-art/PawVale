import sys; sys.path.insert(0,__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','welpe'))
import numpy as np, cv2, pickle
from raster import raster,attr,normalen
from gform import *
def blick(az,el=0):      # Kamera schaut aus Richtung az (0 = vorn, pi/2 = ihre linke Seite)
    Zc=np.array([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)]); X=np.cross([0,1,0],Zc); X/=np.linalg.norm(X); return np.stack([X,np.cross(Zc,X),Zc])
def male(T,az,el=0,s=1.,W=600,H=1300,mitte=(0,621,0),farbe=None,grund=(235,235,240),kante=None):
    R=blick(az,el); D=60000.; c=np.array(mitte,float)+R[2]*D; V=[];F=[];C=[];n=0
    for k,(v,t) in T.items(): V.append(v);F.append(t+n);n+=len(v);C.append(np.tile((farbe or {}).get(k,(190,190,190)),(len(v),1)) if not isinstance((farbe or {}).get(k),np.ndarray) else farbe[k])
    V=np.vstack(V);F=np.vstack(F);C=np.vstack(C).astype(float); zb,fi,bc=raster(V,F,(D*s,c,R),W,H); N=normalen(V,F); n_=attr(N,F,fi,bc); n_/=np.linalg.norm(n_,axis=2,keepdims=True)+1e-9; L=np.array([-.35,.6,.7])@np.eye(3); vn=n_@R.T; l=(vn@(L/np.linalg.norm(L)))*.5+.5
    im=attr(C,F,fi,bc)*(.35+.75*l)[:,:,None]; im[fi<0]=grund; return np.clip(im,0,255).astype(np.uint8),fi,zb
def armw(v,f=None):      # Gewicht: gehoert der Punkt zum Arm (0..1)
    X=np.abs(v[:,0]); a=np.array([SCH[0],SCH[1]]); d=np.array([np.sin(.30+ARM_AUF),-np.cos(.30+ARM_AUF)]); t=(X-a[0])*d[0]+(v[:,1]-a[1])*d[1]; q=np.clip((t-2)/70,0,1); q=q*q*(3-2*q); r=rumpf(v[:,0],v[:,1],v[:,2]); ae=aermel(v[:,0],v[:,1],v[:,2]); return q*np.clip((r-ae+14)/28,0,1)
def bildhaltung(v,w=None):
    w=armw(v) if w is None else w; X,V,_=zurueck(v[:,0],v[:,1],v[:,2]); p=v.copy(); p[:,0]=np.sign(v[:,0])*(np.abs(v[:,0])*(1-w)+X*w); p[:,1]=v[:,1]*(1-w)+V*w; return p
FA=dict(haut=(160,195,245),hoodie=(190,222,235),jeans=(150,115,85),schuh=(235,240,242),knoechel=(150,180,235),hand=(150,185,245),kopf=(160,195,245),haar=(45,75,125))
def spiegel(v,t): n=len(v); return np.vstack([v,v*[-1,1,1]]),np.vstack([t,t[:,::-1]+n])
b=cv2.imread('koerper.jpg')
ANS={'v':(b[72:1372+22,511-300:511+300],0.,(0,1372-72-650+0,0)),'s':(b[72:1394,1288-300:1288+300],np.pi/2,(0,650,0)),'h':(b[72:1394,2066-300:2066+300],np.pi,(0,650,0))}
