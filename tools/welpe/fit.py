import numpy as np, cv2, pickle, sys
from scipy.optimize import least_squares
from scipy.ndimage import map_coordinates, distance_transform_edt as edt
from kam import kamera,proj; from raster import *
from schau import zusammen,bild
MA=[cv2.imread(f'm{i}.png',0)>0 for i in range(5)]
SD=[(edt(~m)-edt(m)).astype(np.float32) for m in MA]      # aussen +, innen -
def kv(t):      # Parametervektor -> 5 Kameras mit 2D-Versatz/Skalierung
    p,d,yt,oz=t[:4]; yaw=t[4:9]; K=[]
    for i in range(5):
        dx,dy,s=t[9+3*i:12+3*i]; f,c,R=kamera(yaw[i],p,d,yt,oz=oz); K.append(((f*np.exp(s),c,R),257.5+dx,724.5+dy))
    return K
T0=np.array([.209,1.662,.4,0,*np.radians([0,30,88,130,180]),*[0,0,0]*5])
def rand(V,F,K,ss=1):
    (k,cx,cy)=K; zb,fi,bc=raster(V,F,k,515,1449,cx,cy); m=(fi>=0).astype(np.uint8); in_=cv2.erode(m,np.ones((3,3),np.uint8)); r=(m>0)&(in_==0); r[:, [0,-1]]=False
    ys,xs=np.nonzero(r); fa=fi[ys,xs]; b=bc[ys,xs]; w=np.stack([1-b.sum(1),b[:,0],b[:,1]],1); P=(V[F[fa]]*w[:,:,None]).sum(1); return P,fa,w,np.stack([xs+.5,ys+.5],1),m
def pr(P,K): k,cx,cy=K; return proj(P,k,cx,cy)
def sd(i,q): return map_coordinates(SD[i],[q[:,1]-.5,q[:,0]-.5],order=1,mode='nearest')
def kamerafit(V,F,t,runden=4,reg2d=1.):
    for r in range(runden):
        Pk=[rand(V,F,K)[0][::3] for K in kv(t)]
        def e(t):
            K=kv(t); o=[np.clip(sd(i,pr(Pk[i],K[i])),-25,25)/np.sqrt(len(Pk[i])) for i in range(5)]
            o.append(np.array([(t[2]-.4)*20,t[3]*5,(t[1]-1.662)*2,(t[4])*6,(t[8]-np.pi)*6])); o.append(np.concatenate([[t[9+3*i]/8,t[10+3*i]/8,t[11+3*i]*25] for i in range(5)])*reg2d); return np.concatenate(o)
        s=least_squares(e,t,x_scale=np.array([.05,.1,.02,.02]+[.05]*5+[5,5,.02]*5),max_nfev=40); t=s.x
    return t
def iou(V,F,t):
    o=[]
    for i,K in enumerate(kv(t)):
        m=raster(V,F,K[0],515,1449,K[1],K[2])[1]>=0; o.append((m&MA[i]).sum()/(m|MA[i]).sum())
    return np.round(o,4)
def bildk(V,F,t,name,**k):
    # wie schau.bild, aber mit Versatz
    out=[]; N=normalen(V,F); from maske import im,X0
    for i,(K,cx,cy) in enumerate(kv(t)):
        zb,fi,bc=raster(V,F,K,515,1449,cx,cy); n=attr(N,F,fi,bc); m=fi>=0; l=(K[2].T@np.array([-.45,.6,.65])); s=np.clip((n@l),0,1)*.8+.2
        g=np.full((1449,515,3),235,np.uint8); g[m]=(np.array([150,190,215])*s[m][:,None]).astype(np.uint8)
        c,_=cv2.findContours(MA[i].astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); cv2.drawContours(g,c,-1,(200,0,200),1); out.append(g[590:1125])
    cv2.imwrite(name,np.hstack(out),[1,88])
if __name__=='__main__':
    from form import *
    v,f=koerpernetz(.005); o,g=ohrnetz(.004); f=f[:,::-1]; g=g[:,::-1]
    V,F=zusammen([spiegeln(v,f)[:2],spiegeln(o,g,False)[:2]]); print(iou(V,F,T0)); t=kamerafit(V,F,T0,6); np.set_printoptions(precision=3,suppress=True)
    print(t[:4],np.degrees(t[4:9]),t[9:].reshape(5,3)); print(iou(V,F,t)); np.save('t.npy',t); bildk(V,F,t,'v1.jpg')
