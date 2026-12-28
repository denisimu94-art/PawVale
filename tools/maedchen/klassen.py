# Welcher Bildpunkt gehoert zu welchem Kleidungsstueck? Grobe Lage aus dem Netz, genaue Grenze aus dem Bild
from zeig import *
from scipy.ndimage import distance_transform_edt as edt
def karte(az,b0,px0,klass=('hoodie','jeans','schuh','knoechel','hand','haut')):
    N=pickle.load(open('netze.pkl','rb')); T={}
    for k,(v,f) in N.items():
        if k in('schuh','knoechel','hand'): v,f=spiegel(v,f)
        if k in('hoodie','hand'): v=bildhaltung(v,np.ones(len(v)) if k=='hand' else None)
        T[k]=(v,f)
    H,W=b0.shape[:2]; r,fi,zb=male(T,az,0,1,W,H,(((W/2-px0) if az==0 else -(W/2-px0) if az>3 else 0),1372-H/2,(px0-W/2) if 1<az<2 else 0)); n=np.cumsum([0]+[len(T[k][1]) for k in T]); id_=np.full((H,W),-1); 
    for i,k in enumerate(T): id_[(fi>=n[i])&(fi<n[i+1])]=i
    return id_,list(T),zb
if __name__=='__main__':
    b=cv2.imread('koerper.jpg'); K={}; A=[]
    for nm,az,x0,x1,px in (('v',0,211,811,511),('s',np.pi/2,1030,1590,1288),('h',np.pi,1766,2366,2066)):
        c=b[:,x0:x1]; id_,na,_=karte(az,c,px-x0); fig=id_>=0; H,S_,V=cv2.split(cv2.cvtColor(cv2.GaussianBlur(c,(0,0),1.),cv2.COLOR_BGR2HSV)); ko=np.zeros(c.shape[:2],np.uint8)
        blau=(H>90)&(H<126)&(S_>38)&(V>30); yy=np.arange(c.shape[0])[:,None]
        for i,k in enumerate(na):
            g=(id_==i).astype(np.uint8); 
            if not g.any(): continue
            nah=cv2.dilate(g,np.ones((15,15),np.uint8))>0; kern=cv2.erode(g,np.ones((17,17),np.uint8))>0
            if k=='jeans': m=nah&(blau|((yy>1195)&(H>85)&(H<130)&(S_>18)))&(yy>930)
            elif k=='hoodie':
                m=np.full(g.shape,cv2.GC_BGD,np.uint8); m[nah]=cv2.GC_PR_BGD; m[g>0]=cv2.GC_PR_FGD; m[kern]=cv2.GC_FGD; m[blau&(yy>925)]=0; a_=np.zeros((1,65));b_=np.zeros((1,65)); haar=(V<130)&~blau; m[haar&(yy<560)]=0; cv2.grabCut(c,m,None,a_,b_,4,cv2.GC_INIT_WITH_MASK); m=((m==1)|(m==3))&~((S_>78)&(H<16))
            elif k=='schuh': m=nah&(S_<82)&(V>105)&(yy>1250)&~blau
            else: m=nah&(H<17)&(S_>45)&(V>140)&~((yy<900)&(S_<62)) if k!='haut' else nah&(H<14)&(S_>75)&(V>140)&(yy>530)
            m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0; m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0; ko[m&nah]=i+1
        K[nm]=(ko,na,x0); F=np.array([[0,0,0],[60,200,250],[220,120,40],[250,250,250],[90,90,255],[120,60,255],[60,160,255]],np.uint8); A.append((c*.5+F[ko]*.5).astype(np.uint8)[480:1400])
    pickle.dump(K,open('klassen.pkl','wb')); cv2.imwrite('z4.jpg',np.hstack(A),[1,88])
