# Augen nach dem Zielbild gezeichnet: 4 Kacheln (Augapfel, Iris, Wimpern, zu) je 256
import numpy as np, cv2
from scipy.interpolate import splprep,splev
N=256; SS=4; M=N*SS; f=M/174.; P=lambda p:(np.array(p,float)-[222,652])*f
def kurve(p,zu=True,n=300,s=0): p=np.array(p,float); p=np.vstack([p,p[:1]]) if zu else p; t,_=splprep(p.T,s=s,per=zu,k=min(3,len(p)-1)); return np.stack(splev(np.linspace(0,1,n),t),1)
def flaeche(p): m=np.zeros((M,M),np.uint8); cv2.fillPoly(m,[np.round(P(p)).astype(np.int32)],255); return m.astype(np.float32)/255
def ellp(c,r,w=0): t=np.linspace(0,2*np.pi,200); a=np.radians(w); x,y=np.cos(t)*r[0],np.sin(t)*r[1]; return np.stack([c[0]+x*np.cos(a)-y*np.sin(a),c[1]+x*np.sin(a)+y*np.cos(a)],1)
yy,xx=np.mgrid[0:M,0:M]/f; xx=xx+222; yy=yy+652
def leer(): return np.zeros((M,M,3),np.float32),np.zeros((M,M),np.float32)
def drauf(b,a,c,m): c=np.asarray(c,np.float32); c=c if c.ndim==3 else np.tile(c,(M,M,1)); a2=m+a*(1-m); b[:]=np.where(a2[...,None]>1e-4,(c*m[...,None]+b*a[...,None]*(1-m[...,None]))/np.maximum(a2,1e-4)[...,None],b); a[:]=a2
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return (t*t*(3-2*t)).astype(np.float32)
# Augapfel
w,wa=leer(); m=flaeche(ellp((321.5,748),(63.5,67))); g=st(700,765,yy)[...,None]; drauf(w,wa,np.array([190,178,196.])*(1-g)+np.array([252,249,250.])*g,m); r=np.hypot((xx-322.5)/61,(yy-748)/66); w*=(1-.10*st(.86,1,r))[...,None]
# Iris
i,ia=leer(); c=(330.5,747); drauf(i,ia,(33,3,66),flaeche(ellp(c,(49.8,66.2)))); g=st(690,790,yy)[...,None]; drauf(i,ia,np.array([34,4,78.])*(1-g)+np.array([62,16,120.])*g,flaeche(ellp((330.5,746),(45.5,61.5))))
s=flaeche(ellp((330.5,752),(40.5,54.5)))*st(753,763,yy+np.abs(xx-330.5)*.06); g=st(755,806,yy)[...,None]; drauf(i,ia,np.array([140,72,176.])*(1-g)+np.array([176,96,204.])*g,s); drauf(i,ia,(182,108,212),flaeche(ellp((330.5,752),(33,47)))*st(772,786,yy)*.45)
drauf(i,ia,(30,2,68),flaeche(ellp((331,741),(26.5,38.5)))); m=flaeche(ellp((331,741),(26.5,38.5))); 
drauf(i,ia,(255,253,252),flaeche(ellp((311.5,716.5),(15.6,20.2),8)))
# Wimpern oben
l,la=leer(); 
aussen=[(259,773),(251,754),(246.5,734)]; band=np.vstack([kurve([(260,774),(252,756),(246.5,734),(238,726),(227.5,712.5)],False,60),kurve([(227.5,712.5),(240,712),(250.5,707)],False,30),kurve([(250.5,707),(244,697),(240,683)],False,30),kurve([(240,683),(251,687.5),(263,686.5),(280,675.5),(300,667.5),(318,664.5),(340,667),(360,679),(374,699),(381,724),(382,748)],False,160),kurve([(382,748),(377,722),(366,700),(350,688),(330,683.5),(310,684),(292,690),(275,704),(264.5,724),(260,748),(260,774)],False,160)])
drauf(l,la,(38,6,40),flaeche(band)); 
# zu: Bogen mit Wimpern
z,za=leer(); o=kurve([(256,757),(275,779),(305,792),(338,791),(364,778),(381,759)],False,120); n_=np.gradient(o,axis=0); n_=np.stack([-n_[:,1],n_[:,0]],1); n_/=np.linalg.norm(n_,axis=1,keepdims=True); d=(5.4*np.sin(np.linspace(.30,np.pi-.22,120))**.6)[:,None]; drauf(z,za,(38,6,40),flaeche(np.vstack([o+n_*d,(o-n_*d)[::-1]])))
for a,b,c_ in (((258,756),(238,763),(268,772)),((270,772),(251,784),(283,785)),((290,784),(278,800),(304,792))): drauf(z,za,(38,6,40),flaeche(np.vstack([kurve([a,((a[0]+b[0])/2,(a[1]+b[1])/2-1.5),b],False,20,0) if False else np.array([a,b,c_],float)])))
def fertig(b,a):
    # Farbe unter durchsichtige Raender ziehen, dann verkleinern
    from scipy.ndimage import distance_transform_edt as edt
    _,(iy,ix)=edt(a<.5,return_indices=True); b=b[iy,ix]; return np.dstack([cv2.resize(b,(N,N),interpolation=cv2.INTER_AREA)[...,::-1],cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA)*255]).clip(0,255).astype(np.uint8)
K=[fertig(*q) for q in ((w,wa),(i,ia),(l,la),(z,za))]; T=np.vstack([np.hstack(K[:2]),np.hstack(K[2:])]); cv2.imwrite('augen.png',T)
def setze(basis,k): a=k[...,3:]/255.; return basis*(1-a)+k[...,:3]*a
if __name__=='__main__':
    kb=cv2.imread('kopf.jpg'); o=cv2.resize(kb[652:826,222:396],(512,512),interpolation=cv2.INTER_CUBIC); h=np.zeros((N,N,3))+[176,214,252]; offen=setze(setze(setze(h,K[0]),K[1]),K[2]); zu=setze(h,K[3]); cv2.imwrite('z9.png',np.hstack([o,cv2.resize(offen.astype(np.uint8),(512,512)),cv2.resize(zu.astype(np.uint8),(512,512))]))
