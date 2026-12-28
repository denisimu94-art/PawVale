# Alles zusammen: Knochen, Gewichte, packen -> figur/maedchen.bin + Bilder
from zeig import *; import json,gzip,os,pathlib
from extras import augenflaeche; from malen import feinnormal
ZIEL=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else pathlib.Path(__file__).resolve().parents[2]/'figur'); ZIEL.mkdir(exist_ok=True)
G=pickle.load(open('gebacken.pkl','rb')); Hh,at=pickle.load(open('haar1.pkl','rb')); N0=pickle.load(open('netze.pkl','rb'))
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ab(p): p=np.array(p,float)[None]; X,V,Z=zurueck(p[:,0],p[:,1],p[:,2],ARM_AUF); return [float(X[0]*np.sign(p[0,0])),float(V[0]),float(p[0,2])]      # Bildhaltung -> abgespreizt
B=[('becken',-1,[0,Y(945),-6]),('bauch',0,[0,Y(880),-6]),('brust',1,[0,Y(770),-6]),('hals',2,[0,Y(578),-14]),('kopf',3,[0,Y(538),-16]),('haar',4,[0,Y(531)+.522*(1012-560),-24]),
 ('armL',2,[SCH[0],SCH[1],SCH[2]]),('unterarmL',6,ab([176,Y(752),-26])),('handL',7,ab([208,Y(888),-7])),('armR',2,[-SCH[0],SCH[1],SCH[2]]),('unterarmR',9,ab([-176,Y(752),-26])),('handR',10,ab([-208,Y(888),-7])),
 ('beinL',0,[75,Y(972),-2]),('wadeL',12,[76,Y(1118),-8]),('fussL',13,[79,Y(1292),-34]),('beinR',0,[-75,Y(972),-2]),('wadeR',15,[-76,Y(1118),-8]),('fussR',16,[-79,Y(1292),-34]),
 ('zeheL',14,[86,16,50]),('zeheR',17,[-86,16,50])]      # die Schuhspitze biegt sich beim Abrollen
NB=[b_[0] for b_ in B]; I=NB.index
def leer(n): return np.zeros((n,len(B)))
def rumpfw(y):      # becken-bauch-brust
    a=st(Y(912),Y(858),y); c=st(Y(850),Y(735),y); W=leer(len(y)); W[:,I('becken')]=1-a; W[:,I('bauch')]=a*(1-c); W[:,I('brust')]=a*c; return W
def w_oben(v,arme=True):
    x,y,z=v.T; W=rumpfw(y); kr=st(Y(588),Y(548),y)*st(-70,20,z)*.35; W[:,I('hals')]=kr; W[:,:3]*=(1-kr)[:,None]
    v_=st(Y(850),Y(925),y)*st(30,95,z)*.0
    if arme:
        a=armw(v); X=np.abs(x); e=np.array(B[I('unterarmL')][2]); s=np.array(B[I('armL')][2]); d=(e-s)[:2]; L=np.linalg.norm(d); d/=L; t=(X-s[0])*d[0]+(y-s[1])*d[1]-L; u=st(-34,34,t)
        for S_,sg in (('L',1),('R',-1)): m=(x*sg>0); W[m,I('arm'+S_)]=(a*(1-u))[m]; W[m,I('unterarm'+S_)]=(a*u)[m]
        o=[I(q) for q in('becken','bauch','brust','hals')]; W[:,o]*=(1-a)[:,None]
    return W
def w_hose(v):
    x,y,z=v.T; W=leer(len(v)); b_=st(Y(930),Y(1012),y-0*x); quer=st(0,26,np.abs(x)); b_=b_*(1-(1-quer)*(y>Y(1002))*st(Y(1012),Y(985),y)); u=st(Y(1080),Y(1154),y)
    for S_,sg in (('L',1),('R',-1)): m=x*sg>=0; W[m,I('bein'+S_)]=(b_*(1-u))[m]; W[m,I('wade'+S_)]=(b_*u)[m]
    W[:,0]=1-b_; return W
def fest(n,k): W=leer(n); W[:,I(k)]=1; return W
def w_schuh(v,S_): W=leer(len(v)); q=st(30,68,v[:,2]); W[:,I('zehe'+S_)]=q; W[:,I('fuss'+S_)]=1-q; return W
def w_haut(v):
    y=v[:,1]; W=leer(len(v)); k=st(Y(566),Y(536),y); h=st(Y(612),Y(575),y)*(1-k); W[:,I('kopf')]=k; W[:,I('hals')]=h; W[:,I('brust')]=1-k-h; return W
def w_haar(v): q=1012-(v[:,1]-Y(531))/.522; s=st(600,985,q); W=leer(len(v)); W[:,I('haar')]=s; W[:,I('kopf')]=1-s; return W
T=[]; FN={}      # (Material, V, F, uv, W, dunkel); FN: feine Normalen je Teil
def teil(mat,v,f,u,W,d=None,sp=False,wr=None,no=None):
    FN[len(T)]=no; FN[len(T)+1]=None if no is None else no*[-1,1,1]
    T.append((mat,v,f,u,W,np.zeros(len(v)) if d is None else d))
    if sp: T.append((mat,v*[-1,1,1],f[:,::-1],u,wr,np.zeros(len(v)) if d is None else d))
v,f,u,t_oben=G['oben']; a,b_,c=G['obenteile']; W=w_oben(v); W2=w_oben(v,False); W[a:]=W2[a:]; teil('oben',v,f,u,W,no=G['obennormal'])
v,f,u,t_hose=G['hose']; teil('hose',v,f,u,w_hose(v),no=feinnormal('jeans',v)); v,f,u,t_schuh=G['schuh']; teil('schuh',v,f,u,w_schuh(v,'L'),sp=True,wr=w_schuh(v,'R'),no=feinnormal('schuh',v))
v,f,u,t_haut=G['haut']; a,b_,c=G['hautteile']; hn=G['hautnormal']; teil('haut',v[:a],f[(f<a).all(1)],u[:a],w_haut(v[:a]),no=hn[:a]); q=((f>=a)&(f<a+b_)).all(1); teil('haut',v[a:a+b_],f[q]-a,u[a:a+b_],fest(b_,'handL'),sp=True,wr=fest(b_,'handR'),no=hn[a:a+b_]); q=(f>=a+b_).all(1); teil('haut',v[a+b_:],f[q]-a-b_,u[a+b_:],fest(c,'fussL'),sp=True,wr=fest(c,'fussR'))
for k,(v,f,u,d) in Hh.items(): teil('haar',v,f,u,w_haar(v),d)
vh,fh=N0['haut']
for wer in 'rl':
    P,F,U=augenflaeche(vh,fh,wer); P[:,2]+=1.1; F=F if np.cross(P[F[0,1]]-P[F[0,0]],P[F[0,2]]-P[F[0,0]])[2]>0 else F[:,::-1]; teil('auge',P,F,U,fest(len(P),'kopf'),np.full(len(P),1. if wer=='l' else 0.))
MAT=['oben','hose','schuh','haut','haar','auge']; T=[(*q,FN.get(i)) for i,q in enumerate(T)]; T.sort(key=lambda q:MAT.index(q[0])); V=[];F=[];U=[];Wg=[];Du=[];Nn=[];gr=[];n=0;ni=0
for m in MAT:
    i0=ni
    for q in T:
        if q[0]!=m: continue
        no=normalen(q[1],q[2]) if q[6] is None else q[6]*1.
        # an Kachelnaehten doppelte Ecken: Normalen mitteln
        _,z=np.unique(np.round(q[1],2),axis=0,return_inverse=True); z=z.ravel(); s_=np.zeros((z.max()+1,3)); np.add.at(s_,z,no); no=s_[z] if m not in('haar','auge') else no; no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9
        V.append(q[1]);F.append(q[2]+n);U.append(q[3]);Wg.append(q[4]);Du.append(q[5]);Nn.append(no);n+=len(q[1]);ni+=len(q[2])*3
    gr.append([m,i0,ni-i0])
V=np.vstack(V);F=np.vstack(F);U=np.vstack(U);V[:,1]=strecke(V[:,1]); B=[(a,p,[o[0],float(strecke(o[1])),o[2]]) for a,p,o in B];Wg=np.vstack(Wg);Du=np.concatenate(Du);Nn=np.vstack(Nn); Wg/=Wg.sum(1,keepdims=True)
idx=np.argsort(-Wg,1)[:,:4]; w=np.take_along_axis(Wg,idx,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1)
mn,mx=V.min(0),V.max(0); kopf=json.dumps(dict(n=len(V),t=len(F),mn=mn.round(3).tolist(),mx=mx.round(3).tolist(),knochen=[[a,p,[round(float(x),2) for x in o]] for a,p,o in B],gruppen=gr,spreiz=float(ARM_AUF),boden=float(V[:,1].min()))).encode(); kopf+=b' '*((-len(kopf)-4)%8)
roh=np.uint32(len(kopf)).tobytes()+kopf+np.round((V-mn)/(mx-mn)*65535).astype('<u2').tobytes()+np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes()+F.astype('<u2').tobytes()+np.clip(np.round(Nn*127),-127,127).astype('i1').tobytes()+np.round(Du*255).astype('u1').tobytes()+idx.astype('u1').tobytes()+w8.astype('u1').tobytes()
(ZIEL/'maedchen.bin').write_bytes(gzip.compress(roh,9))
q=[cv2.IMWRITE_WEBP_QUALITY]
for k,t,g in (('oben',t_oben,84),('hose',t_hose,84),('schuh',t_schuh,86),('haut',t_haut,88),('haar',at,86)): cv2.imwrite(str(ZIEL/f'{k}.webp'),t,q+[g])
cv2.imwrite(str(ZIEL/'augen.webp'),cv2.imread('augen.png',cv2.IMREAD_UNCHANGED),q+[92])
print('Ecken',len(V),'Dreiecke',len(F),{p.name:p.stat().st_size for p in sorted(ZIEL.iterdir())},'Hoehe',mx[1]-mn[1],gr)
