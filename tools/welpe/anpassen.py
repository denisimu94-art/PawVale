import numpy as np, cv2, time
from scipy.optimize import least_squares
from kam import kamera; from pform import *; from kopfdaten import *; from verform import MA,OHR,konturen,polymaske
MEHR={1:[(630-515,645),(618-515,662),(610-515,690),(609-515,738),(620-515,738),(624-515,700),(634-515,667),(642-515,648)],3:[(1788-1545,628),(1812-1545,640),(1845-1545,686),(1820-1545,724),(1800-1545,740),(1800-1545,700),(1793-1545,660)]}
# Randpunkte der fuenf Koerperbilder, ohne Ohren
O2=[np.any([cv2.dilate(polymaske(p).astype(np.uint8),np.ones((13,13)))>0 for _,p in OHR[i]],0) for i in range(5)]
for _i,_P in MEHR.items(): O2[_i]|=cv2.dilate(polymaske(_P).astype(np.uint8),np.ones((9,9)))>0
pts=[];
for i in range(5):
    r=konturen(MA[i])&~O2[i]; r[:,:3]=False; r[:,-3:]=False
    if i==2: r[770:830,0:0]=False
    if i==3: r[690:785,60:100]=False   # Schnauze hinterm Ohr unsicher
    ys,xs=np.nonzero(r); k=np.arange(0,len(xs),5); pts+= [(i,xs[j]+.5,ys[j]+.5,0,1.) for j in k]
pts+=[(4,x,y,0,.8) for y in range(680,752,9) for x in (184+(y-715)*.05,331-(y-715)*.05)]
for j,K in enumerate(KOPF):
    for R in K['rand']: pts+=[(5+j,x-K['mitte'][0],y-K['mitte'][1],0,1.) for x,y in dicht(R,9)]
    pts+=[(5+j,x-K['mitte'][0],y-K['mitte'][1],1,1.2) for x,y in dicht(K['nase'],9,True)]
pts=np.array(pts); print('Punkte',len(pts))
YAW=np.array([0,33,85,129,180,0,33,86.])
# Kameraparameter: p,d,yt,oz | yaw-Abweichung 8 | je Bild dx,dy,s
c0=np.concatenate([[.17,1.67,.4,0],np.zeros(8),np.zeros(15),[0,0,.8,115,0,.8,272,21,.8],[0,0,0]])
def kset(c):
    K=[]
    for i in range(8):
        f,C,R=kamera(np.radians(YAW[i]+c[4+i]),c[0]+(c[36+i-5] if i>=5 else 0),c[1],c[2],oz=c[3]); dx,dy,s=c[12+3*i:15+3*i]; a,b=(257.5,724.5) if i<5 else (0,0); K.append((f*np.exp(s),C,R,a+dx,b+dy))
    return K
def strahlen(c,pts):
    K=kset(c); C=np.empty((len(pts),3)); D=np.empty_like(C)
    for i in range(8):
        m=pts[:,0]==i; f,o,R,cx,cy=K[i]; d=np.stack([(pts[m,1]-cx)/f,-(pts[m,2]-cy)/f,-np.ones(m.sum())],1)@R; C[m]=o; D[m]=d/np.linalg.norm(d,axis=1,keepdims=True)
    return C,D
nP=len(P0); sig=np.maximum(np.abs(P0)*.12,.008); sig[59:67]=np.maximum(sig[59:67],.02)
csig=np.concatenate([[.03,.05,.01,.01],np.full(8,4.),np.tile([4,4,.03],5),np.tile([60,60,.1],3),[.05]*3]); csig[4]=csig[8]=csig[9]=.6; csig[6]=2; csig[12+3*1]=8
# feste Punkte: Augen und Mundwinkel aus mehreren Bildern (muessen auf der Oberflaeche liegen) -> als Unbekannte
LM=[('auge',[(0,310.5,709,1),(0,203,709,-1),(1,206,711,1),(1,119,706.7,-1),(2,91,702.5,1)]+[(5+j,*(KOPF[j]['augeL'].mean(0)-KOPF[j]['mitte']),1) for j in range(3)]+[(5+j,*(KOPF[j]['augeR'].mean(0)-KOPF[j]['mitte']),-1) for j in range(2)],[.054,.436,.195]),
    ('mund',[(0,321.7,790.5,1),(0,194,790.5,-1),(1,207,798,1),(2,89.6,778,1)]+[(5+j,*(KOPF[j]['mundL'][-1]-KOPF[j]['mitte']),1) for j in range(3)]+[(5,*(KOPF[0]['mundR'][-1]-KOPF[0]['mitte']),-1)],[.06,.355,.195])]
l0=np.concatenate([l[2] for l in LM]); W=1/.004
import pickle,os
_E,_M,_N=pickle.load(open('merk.pkl','rb')); AK=np.vstack([_E[::2],_M[::2],_M[::2]]); AK=np.abs(AK)
def res(v):
    q=v[:nP]; c=v[nP:nP+len(c0)]; l=v[nP+len(c0):].reshape(-1,3); C,D=strahlen(c,pts); r=strahlmin(C,D,1.2,2.1,pts[:,3].astype(np.int64),q,70); r=np.clip(r,-.03,.03)*pts[:,4]*W
    K=kset(c); e=[]
    for (n,ob,_),X in zip(LM,l):
        for i,x,y,s in ob:
            f,o,R,cx,cy=K[int(i)]; u=(X*[s,1,1]-o)@R.T; e+=[(cx+f*u[0]/-u[2]-x)/f*1.6*W*1.5,(cy-f*u[1]/-u[2]-y)/f*1.6*W*1.5]
    return np.concatenate([np.arctan(r/3)*3,np.arctan(np.array(e)/4)*4,punkte(l,q)*W*2, np.arctan(punkte(AK,q)*W*1.6/4)*4,(q-P0)/sig*1.,(c-c0)/csig])
if __name__=='__main__':
    v=np.load('pv_alt.npy'); xs=np.concatenate([sig,csig,np.full(len(l0),.02)]); a=time.time(); print('Start',(res(v)**2).sum(),time.time()-a,flush=True)
    lo=np.full(len(v),-np.inf); hi=np.full(len(v),np.inf)
    rad=[2,3,4,9,10,13,14,15,20,21,28,29,33,34,37,41,42,43,50,51,55,58,67,68,69,70,73,74,75,79,80,81,85,86,87,92,93,97,98,99,102,103,104,107,108,109,112,113,114,118,119,120]
    for k in range(nP): lo[k],hi[k]=(P0[k]*(.62 if not 92<=k<=104 else .45),P0[k]*1.5) if k in rad else (P0[k]-.05,P0[k]+.05)
    hi[73]=.096; hi[118]=.062; hi[115]=.05; hi[79]=.07; hi[76]=.042; 
    for k,dv in ((82,.01),(83,.05),(84,.02),(116,.05),(117,.02)): lo[k],hi[k]=P0[k]-dv,P0[k]+(dv if k not in(83,116) else -.015)
    lo[115]=.03; hi[79]=.066; lo[85],hi[85]=.03,.042; lo[118],lo[119]=.05,.06; a4=nP; lo[a4+1],hi[a4+1]=1.55,1.8
    v=np.clip(v,lo+1e-6,hi-1e-6); s=least_squares(res,v,x_scale=xs,max_nfev=45,bounds=(lo,hi)); v=s.x; print('Ende',(s.fun**2).sum(),s.nfev,time.time()-a); np.save('pv.npy',v); np.set_printoptions(precision=3,suppress=True)
    c=v[nP:nP+len(c0)]; print(c[:4],c[4:12],'\n',c[12:36].reshape(8,3),c[36:]); print(v[-6:])
    C,D=strahlen(c,pts); r=np.abs(strahlmin(C,D,1.2,2.1,pts[:,3].astype(np.int64),v[:nP],90)); print('mittl. Abweichung mm-artig je Bild',[round(float(r[pts[:,0]==i].mean()*1000),2) for i in range(8)])
