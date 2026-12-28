# Bilder auf die Netze legen: grobe Farbe weich gemischt, feine Struktur (Strick, Koeper) aus der besten Ansicht, Luecken ergaenzt
from zeig import *; import xatlas, numba as nb, scipy.sparse as sp, scipy.sparse.linalg as sl, time
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt as edt
from klassen import karte
N=pickle.load(open('netze.pkl','rb')); KL=pickle.load(open('klassen.pkl','rb')); bk=cv2.imread('koerper.jpg').astype(np.float32); kk=cv2.imread('kopf.jpg').astype(np.float32)
def glatt(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def membran(im,m):      # Loch glatt fuellen
    m=m.astype(bool); y,x=np.nonzero(m); id_=-np.ones(m.shape,int); id_[y,x]=np.arange(len(y)); I=[];J=[];rhs=np.zeros((len(y),3))
    for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)): q=id_[y+dy,x+dx]; k=q>=0; I.append(np.nonzero(k)[0]);J.append(q[k]); rhs[~k]+=im[y+dy,x+dx][~k]
    A=sp.diags(np.full(len(y),4.))-sp.coo_matrix((np.ones(sum(map(len,I))),(np.concatenate(I),np.concatenate(J))),shape=(len(y),)*2); lu=sl.splu(A.tocsc()); o=im.copy(); o[y,x]=np.stack([lu.solve(rhs[:,k]) for k in range(3)],1); return o
# ---- Augen und Kordeln aus den Bildern nehmen
def augenmaske(x0,y0,x1,y1):
    c=kk[y0:y1,x0:x1]; haut=(c[...,2]>205)&(c[...,2]-c[...,0]>45)&(c[...,1]>120); m=np.zeros(kk.shape[:2],np.uint8); m[y0:y1,x0:x1]=cv2.dilate(cv2.morphologyEx((~haut).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),np.ones((13,13),np.uint8)); return m
AM=augenmaske(222,652,392,822)|augenmaske(536,652,708,822)|augenmaske(1852,646,1978,820); kh=membran(kk,AM>0)
KO=np.zeros(bk.shape[:2],np.uint8)
for x0,x1 in ((460,488),(543,569)): KO[588:728,x0:x1]=1
hk=bk.copy(); lo_=cv2.GaussianBlur(bk,(0,0),5); tile=bk-lo_
TASCHE=np.array([(427,768),(596,768),(602,790),(612,812),(624,835),(634,853),(634,870),(631,890),(627,906),(512,908),(397,906),(393,890),(389,870),(388,853),(398,835),(411,812),(421,790)])
TM=np.zeros(bk.shape[:2],np.uint8); cv2.fillPoly(TM,[TASCHE],1); TM=cv2.dilate(TM,np.ones((13,13),np.uint8)); TM[903:]=0; KT=((KO+TM)>0)
_b=bk.copy(); q_=np.linspace(0,1,264)[None,:,None]; _b[896:926,380:644]=_b[896:926,376:380].mean(1,keepdims=True)*(1-q_)+_b[896:926,644:648].mean(1,keepdims=True)*q_; TM[903:]=0; hk=membran(_b,KT); hk[912:]=bk[912:]
yy_,xx_=np.nonzero(KT); hk[yy_,xx_]+=tile[620+(yy_%130),495+(np.abs((xx_%76)-38))]
SB=bk.copy(); SM=np.zeros(bk.shape[:2],np.uint8); cv2.fillPoly(SM,[np.array([(1150,752),(1205,758),(1214,800),(1232,850),(1232,915),(1150,915)]),np.array([[1196,560],[1232,560],[1224,600],[1208,660],[1202,728],[1160,728],[1160,690],[1178,640]])],1); SM[903:]=0
def tief_hoch(im,m,sig):      # normierte Glaettung innerhalb der Maske
    w=cv2.GaussianBlur(m.astype(np.float32),(0,0),sig)+1e-4; t=cv2.GaussianBlur(im*m[...,None].astype(np.float32),(0,0),sig)/w[...,None]; return t,im-t
@nb.njit(fastmath=True)
def uvraster(U,T,n):
    fi=np.full((n,n),-1,np.int32); bc=np.zeros((n,n,2),np.float32)
    for t in range(len(T)):
        i,j,k=T[t]; x0,y0=U[i]*n; x1,y1=U[j]*n; x2,y2=U[k]*n; d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-9: continue
        for y in range(max(0,int(min(y0,y1,y2))-1),min(n-1,int(max(y0,y1,y2))+1)+1):
            for x in range(max(0,int(min(x0,x1,x2))-1),min(n-1,int(max(x0,x1,x2))+1)+1):
                px,py=x+.5,y+.5; u=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d; v=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d
                if u>=-1e-3 and v>=-1e-3 and u+v<=1.001: fi[y,x]=t; bc[y,x,0]=u; bc[y,x,1]=v
    return fi,bc
def abwickeln(teile,TEX,pad=5):      # teile: Liste (V,F,Groessenfaktor)
    at=xatlas.Atlas()
    for v,f,g in teile: at.add_mesh((v*g).astype(np.float32),f.astype(np.uint32),normalen(v,f).astype(np.float32))
    co=xatlas.ChartOptions(); co.max_iterations=4; co.normal_deviation_weight=1.6; co.max_cost=5; po=xatlas.PackOptions(); po.resolution=TEX; po.padding=pad; po.bilinear=True; po.bruteForce=False; at.generate(co,po); W=max(at.width,at.height); print('Atlas',at.width,at.height,'Inseln',at.chart_count,'Nutzung',round(at.utilization,2)); r=[]
    for k in range(len(teile)): m,i,u=at.get_mesh(k); r.append((m.astype(int),i.astype(int),u*np.array([at.width,at.height])/W))
    return r
def alles_sdf(p):
    x,y,z=p[:,0],p[:,1],p[:,2]; return np.minimum.reduce([hoodie(x,y,z),jeans(x,y,z),haut(x,y,z),schuh(x,y,z)])
def ao(p,n):
    o=np.ones(len(p)); 
    for d,g in ((10,.35),(24,.35),(48,.30)): q=p+n*d; o-=g*np.clip(1-np.concatenate([alles_sdf(q[i:i+60000]) for i in range(0,len(q),60000)])/d,0,1)
    return np.clip(o,0,1)
ANSICHT={}
TEILD={}
def teilkarte(id_,na,az,b0,px0):      # Sprungstellen in der Tiefe = Teilgrenzen
    _,_,zb=karte(az,b0,px0); z=np.where(zb>1e8,-1e5,zb).astype(np.float32); k=np.abs(cv2.morphologyEx(z,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)))>16; return zb,edt(~k)
def ansichten():
    for nm,az,px in (('v',0,511),('s',np.pi/2,1288),('h',np.pi,2066)):
        ko,na,x0=KL[nm]; c=bk[:,x0:x0+ko.shape[1]]; zb,TEILD[nm]=teilkarte(None,na,az,c,px-x0); ANSICHT[nm]=(ko,na,x0,zb,px)
def backen(name,V,F,U,TEX,klasse,bild,sig=9,strick=None,pose=None,kopf=False,haerte=5.,rampe=26.,maske=None,anf=2.):
    fi,bc=uvraster(U.astype(np.float64),F.astype(np.int64),TEX); M=fi>=0; Nn=normalen(V,F); Vb=V if pose is None else pose(V); Nb=normalen(Vb,F); pos=attr(Vb,F,fi,bc)[M].astype(float); nor=attr(Nb,F,fi,bc)[M]; nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9; pr=attr(V,F,fi,bc)[M].astype(float); nr=attr(Nn,F,fi,bc)[M]; nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
    tief=np.zeros((len(pos),3)); wt=np.zeros(len(pos)); best=np.zeros(len(pos)); hoch=np.zeros((len(pos),3))
    D=60000.
    for nm,R in (('v',(0,0,1)),('s',(1,0,0)),('sr',(-1,0,0)),('h',(0,0,-1))):
        q=nm[0]; ko,na,x0,zb,px=ANSICHT[q]; cosw=nor@np.array(R,float); 
        X=(px+pos[:,0]) if q=='v' else (px-pos[:,0]) if q=='h' else px-pos[:,2]; Yp=1372-pos[:,1]
        if kopf and q in 'vs' :      # Kopfbild ist schaerfer
            a,b_,c_=b2k(pos[:,0],pos[:,1],pos[:,2]); X=463+a if q=='v' else 2140-c_; Yp=b_; im=kh; m=KOPFKL[q]; sichtbar=np.ones(len(pos),bool)
            if q=='v': sichtbar=cosw>.05
        else:
            im=bild[q]; m=np.zeros(im.shape[:2],bool); m[:,x0:x0+ko.shape[1]]=np.isin(ko,[na.index(k)+1 for k in klasse]) if maske is None else (maske[:,x0:x0+ko.shape[1]]>0 if q=='v' else False); 
            ok=(X>x0+1)&(X<x0+ko.shape[1]-2); xi=np.clip((X-x0).astype(int),0,ko.shape[1]-1); yi=np.clip(Yp.astype(int),0,ko.shape[0]-1); t=pos@np.array(R,float); 
            if nm=='sr': sichtbar=ok&(-pos[:,0]>=0)      # rechte Seite: dasselbe Seitenbild gespiegelt; Tiefe von links
            if nm=='sr': tz=D-(-pos[:,0]); sichtbar&=zb[yi,xi]>tz-7
            else: tz=D-t; sichtbar=ok&((zb[yi,xi]>tz-7)|(maske is not None))
        if (nm,name) not in _c: d=edt(m) if (kopf and q in 'vs') else edt(m) if maske is not None else np.pad(np.minimum(edt(m[:,x0:x0+ko.shape[1]]),TEILD[q]),((0,0),(x0,m.shape[1]-x0-ko.shape[1]))); _c[(nm,name)]=(d.astype(np.float32),*tief_hoch(im,m,sig))
        d,t_,h_=_c[(nm,name)]; g=lambda B:cv2.remap(B,(X-.0).astype(np.float32).reshape(1,-1)[:, :] if False else _f(X),_f(Yp),cv2.INTER_LINEAR).reshape(-1,B.shape[2] if B.ndim==3 else 1)[:len(pos)]
        dd=g(d)[:,0]; w=np.clip((cosw-.08)/.92,0,1)**1.6*(glatt(anf,rampe,dd)+.0)*sichtbar; T_=g(t_); H_=g(h_); tief+=T_*w[:,None]; wt+=w; b2=np.clip(cosw,0,1)**haerte*glatt(3.,8.,dd)*sichtbar; k=b2>best; hoch[k]=H_[k]; best=np.maximum(best,b2)
    konf=glatt(.002,.05,wt); farbe=tief/np.maximum(wt,1e-6)[:,None]; hk_=glatt(.004,.05,best)[:,None]
    # Luecken: Farbe ueber das Netz verlaufen lassen
    kd=cKDTree(pr[konf>.7][::3]); f3=farbe[konf>.7][::3]; dd,j=kd.query(V,k=10); wv=np.exp(-(dd.mean(1)/5.)**2)*4; C0=f3[j].mean(1); e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); _,ein,zur=np.unique(np.round(V,3),axis=0,return_index=True,return_inverse=True); zur=zur.ravel(); nV=len(ein); ez=zur[e]; A=sp.coo_matrix((np.ones(len(ez)),(ez[:,0],ez[:,1])),shape=(nV,nV)); A=((A+A.T)>0).astype(float); L=sp.diags(np.asarray(A.sum(1)).ravel())-A; W=np.zeros(nV); np.maximum.at(W,zur,wv); lu=sl.splu((L+sp.diags(W+1e-5)).tocsc()); C=np.stack([lu.solve(W*C0[ein][:,k]) for k in range(3)],1)[zur]
    fill=attr(C,F,fi,bc)[M]; schatten=ao(pr,nr); fill=fill*(1-(1-schatten)[:,None]*np.array([.36,.29,.21]))
    if strick is not None:      # feine Struktur fuer verdeckte Stellen
        th,tw=strick.shape[:2]; seite=np.abs(nr[:,0])>np.abs(nr[:,2]); u=np.where(seite,pr[:,2],pr[:,0])%tw; v=(-pr[:,1])%th; st=strick[v.astype(int),u.astype(int)]; hoch=hoch*hk_+st*(1-hk_)
    else: hoch=hoch*hk_
    aus=fill*(1-konf[:,None])+farbe*konf[:,None]+hoch; tex=np.zeros((TEX,TEX,3),np.float32); tex[M]=np.clip(aus,0,255); _,(iy,ix)=edt(~M,return_indices=True); print(name,'gesehen',round(float((konf>.5).mean()),2)); return tex[iy,ix].astype(np.uint8)
_c={}
_FORM=[0]
def _f(a):      # remap mag keine sehr langen Zeilen
    n=len(a); w=4096; h=-(-n//w); b=np.zeros(h*w,np.float32); b[:n]=a; return b.reshape(h,w)
_remap=cv2.remap
def remap2(B,x,y,i): return _remap(B,x,y,i)
def kopfklassen():
    H,S_,V=cv2.split(cv2.cvtColor(cv2.GaussianBlur(kh,(0,0),1.).astype(np.uint8),cv2.COLOR_BGR2HSV)); R=kh[...,2]; yy=np.arange(kh.shape[0])[:,None]; m=(H<19)&(S_>55)&np.where(yy<545,R>214,R>166); m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); r={}; m[592:634,254:378]=1; m[590:626,546:602]=1; m[880:925,400:528]=1; a_=m[:1000,:2140]; a_[:,1775:]=0
    for q,(x0,y0,x1,y1) in {'v':(115,440,812,1172),'s':(1775,540,2230,1090)}.items(): a=np.zeros_like(m); a[y0:y1,x0:x1]=m[y0:y1,x0:x1]; n,l,st,_=cv2.connectedComponentsWithStats(a); a=np.isin(l,[i for i in range(1,n) if st[i,4]>900]); r[q]=a
    return r
KOPFKL=kopfklassen()

def verlauf(V,F,U,TEX,fi,bc,M,pr,Tt,k):      # grobe Farbe ueber das Netz in ungesehene Stellen laufen lassen
    g=k>.8; kd=cKDTree(pr[g][::3]); f3=Tt[g][::3]; ben=np.unique(F); dd,j=kd.query(V[ben],k=10); wv=np.exp(-(dd.mean(1)/5.)**2)*4; C0=f3[j].mean(1); m=-np.ones(len(V),int); m[ben]=np.arange(len(ben)); G=m[F]; Vv=V[ben]; e=np.vstack([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]); _,ein,zur=np.unique(np.round(Vv,3),axis=0,return_index=True,return_inverse=True); zur=zur.ravel(); nV=len(ein); ez=zur[e]; A=sp.coo_matrix((np.ones(len(ez)),(ez[:,0],ez[:,1])),shape=(nV,nV)); A=((A+A.T)>0).astype(float); L=sp.diags(np.asarray(A.sum(1)).ravel())-A; W=np.zeros(nV); np.maximum.at(W,zur,wv); lu=sl.splu((L+sp.diags(W+1e-5)).tocsc()); C=np.zeros((len(V),3)); C[ben]=np.stack([lu.solve(W*C0[ein][:,q]) for q in range(3)],1)[zur]; f=attr(C,F,fi,bc)[M]; return f*(1-k[:,None])+Tt*k[:,None]
def stoffbacken(name,V,F,U,TEX,klasse,bild,tile,pose=None,flach=.3,sig=26.,rampe=22.,dunkel=(.30,.25,.19),haerte=2.2,py=(0,9999),grund=None,fein=1.,uvr=30.,aofrei=1.):
    """Stoff: grobe Helligkeit eines Bildes wird auf eine gemeinsame Grundfarbe eingeebnet, Falten, Naehte und Struktur kommen aus der besten Ansicht"""
    fi,bc=uvraster(U.astype(np.float64),F.astype(np.int64),TEX); M=fi>=0; Nn=normalen(V,F); Vb=V if pose is None else pose(V); Nb=normalen(Vb,F); pos=attr(Vb,F,fi,bc)[M].astype(float); nor=attr(Nb,F,fi,bc)[M]; nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9; pr=attr(V,F,fi,bc)[M].astype(float); nr=attr(Nn,F,fi,bc)[M]; nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
    D=60000.; masken={}; 
    for q in 'vsh':
        ko,na,x0,zb,px=ANSICHT[q]; m=np.zeros(bk.shape[:2],bool); m[:,x0:x0+ko.shape[1]]=np.isin(ko,[na.index(k)+1 for k in klasse]); m[:py[0]]=0; m[py[1]:]=0; masken[q]=m
    mi=np.median(np.vstack([bild[q][edt(masken[q])>9] for q in 'vsh']),0) if grund is None else np.array(grund,float)
    Su=np.zeros((len(pos),3)); wt=np.zeros(len(pos)); T_=np.zeros((len(pos),3)); wT=np.zeros(len(pos))
    for nm,R in (('v',(0,0,1)),('s',(1,0,0)),('sr',(-1,0,0)),('h',(0,0,-1))):
        q=nm[0]; ko,na,x0,zb,px=ANSICHT[q]; m=masken[q]; cosw=nor@np.array(R,float); X=(px+pos[:,0]) if q=='v' else (px-pos[:,0]) if q=='h' else px-pos[:,2]; Yp=1372-pos[:,1]
        ok=(X>x0+1)&(X<x0+ko.shape[1]-2); xi=np.clip((X-x0).astype(int),0,ko.shape[1]-1); yi=np.clip(Yp.astype(int),0,ko.shape[0]-1); tz=D-pos@np.array(R,float); si=ok&(zb[yi,xi]>tz-7)
        if (nm,name) not in _c:
            t,h=tief_hoch(bild[q],m,sig); e=np.minimum(edt(m[:,x0:x0+ko.shape[1]]),TEILD[q]); _c[(nm,name)]=(np.pad(e,((0,0),(x0,m.shape[1]-x0-ko.shape[1]))).astype(np.float32),t,h)
        d,t,h=_c[(nm,name)]; g=lambda B:cv2.remap(B,_f(X),_f(Yp),cv2.INTER_LINEAR).reshape(-1,B.shape[2] if B.ndim==3 else 1)[:len(pos)]
        dd=g(d)[:,0]; w=np.clip((cosw-.12)/.88,0,1)**haerte*glatt(3.,rampe,dd)*si; wi_=np.ones((TEX,TEX),bool); wi_[M]=w>.012; w=w*glatt(0.,uvr,edt(wi_)[M]); Su+=g(h)*w[:,None]; T_+=g(t)*w[:,None]; wt+=w
    k=glatt(.004,.09,wt)[:,None]; H_=Su/np.maximum(wt,1e-6)[:,None]; Tt=T_/np.maximum(wt,1e-6)[:,None]; Tt=verlauf(V,F,U,TEX,fi,bc,M,pr,Tt,k[:,0]); th,tw=tile.shape[:2]; seite=np.abs(nr[:,0])>np.abs(nr[:,2]); u=np.where(seite,pr[:,2],pr[:,0])%tw; v=(-pr[:,1])%th; st=tile[v.astype(int),u.astype(int)]
    a_=ao(pr,nr); a_=np.clip(a_/aofrei,0,1); aus=(mi+(Tt-mi)*flach)+(H_*k+st*(1-k))*fein; aus=aus*(1-(1-a_)[:,None]*np.array(dunkel)*(1.35-.35*k)); tex=np.zeros((TEX,TEX,3),np.float32); tex[M]=np.clip(aus,0,255); _,(iy,ix)=edt(~M,return_indices=True); print(name,'gesehen',round(float((k>.5).mean()),2),'Grundfarbe',mi[::-1].round()); pt=np.zeros((TEX,TEX),np.float32); pt[M]=pos[:,1]; return tex[iy,ix].astype(np.uint8),pt[iy,ix]
