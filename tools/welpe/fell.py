from schnitt import *; import math, numba as nb
Zw=np.load('zwischen.npz'); F_,W_,pos,nor,istohr,M,P,N,U,T,nA,fi=[Zw[k] for k in ('F','W','pos','nor','istohr','M','P','N','U','T','nA','fi')]; istnase=Zw['istnase']; nA=int(nA); TEX=M.shape[0]
D=pickle.load(open('stand5.pkl','rb')); a,f,o,g,c=[D[k] for k in 'afogc']; S=sicht(c)
def glatt(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
su=W_.sum(0); w3=W_**3; s3=w3.sum(0); farbe=(F_*w3[:,:,None]).sum(0)/np.maximum(s3,1e-12)[:,None]; konf=glatt(.015,.12,su)*(1-.85*np.where(istohr,glatt(.442,.456,pos[:,1]),glatt(.458,.472,pos[:,1])))
# ---- Hals und Hinterkopf rund ums Ohr: dort hat die Projektion Ohrfarbe, helle Fetzen und Raender erwischt -> neu verlaufen lassen
istkoerper=~istohr&~istnase; do_=np.full(len(pos),9.); _n=istkoerper&(pos[:,1]>.22)&(pos[:,2]>-.06)&(pos[:,2]<.20); do_[_n]=cKDTree(pos[istohr][::7]).query(pos[_n])[0]
hinterm=glatt(.050,.026,do_)*glatt(.108,.086,pos[:,2]+.10*np.clip(pos[:,1]-.36,0,1)); konf=konf*(1-hinterm)
def beruhigen(m,k,ab,auf,schritt=9):      # Ausreisser gegen die Umgebung begrenzen: haarfeine Struktur bleibt, Flecken und Kratzer gehen
    q=pos[m][::schritt]; b=cKDTree(q); f_=farbe[m][::schritt]; o=farbe[m]; med=np.empty_like(o)
    for i in range(0,len(o),40000): med[i:i+40000]=np.median(f_[b.query(pos[m][i:i+40000],k=k)[1]],axis=1)
    return med+np.clip(o-med,-ab,auf)
# ---- Luecken: Farbe ueber das Netz verlaufen lassen
def verlauf(V,Fa,m,abdunkeln):
    b=cKDTree(pos[m&(konf>.6)]); d,j=b.query(V,k=12); C0=farbe[m&(konf>.6)][j].mean(1); w=np.exp(-(d.mean(1)/.004)**2)*3; L=laplace(len(V),Fa); A=(L.T@L)*6+sp.diags(w+1e-6); lu=sl.splu(A.tocsc()); C=np.stack([lu.solve(w*C0[:,k]) for k in range(3)],1); n=normalen(V,Fa)
    unten=glatt(.2,-.7,n[:,1])*(1-np.clip(w/2,0,1)); return C*(1-abdunkeln*unten[:,None]*[1.15,1.0,.8])
Ca=verlauf(a,f,~istohr&~istnase,.16); Co=verlauf(o,g,istohr,.10); nq,fq=D['nase']; Cn=verlauf(nq,fq,istnase,.0)
for V,C,m in ((a,Ca,~istohr&~istnase),(o,Co,istohr),(nq,Cn,istnase)):
    d,j=cKDTree(V).query(pos[m],k=4); w=1/(d+1e-5)**2; w/=w.sum(1,keepdims=True); v=(C[j]*w[:,:,None]).sum(1); farbe[m]=v*(1-konf[m][:,None])+farbe[m]*konf[m][:,None]
hals_=istkoerper&(do_<.085)&(pos[:,2]<.15)&(pos[:,1]<.45); _w=(glatt(.085,.060,do_)*glatt(.15,.13,pos[:,2]))[hals_][:,None]; farbe[hals_]=farbe[hals_]*(1-_w)+_w*beruhigen(hals_,60,7,7)
_nk=istkoerper&(pos[:,2]>-.07)&(pos[:,2]<.085)&(pos[:,1]>.27)&(pos[:,1]<.44); farbe[_nk]=beruhigen(_nk,80,5,6)      # Nacken: Kratzer und Raender der Ansichten
_nah=glatt(.022,.002,do_)*(.35+.65*glatt(.115,.09,pos[:,2])); farbe*=1-_nah[:,None]*np.array([.15,.10,.07])       # weicher Schatten direkt unterm Ohr
farbe[istohr]=beruhigen(istohr,70,13,9)
_e=istohr&(pos[:,1]<.36); _lum=farbe@np.array([.11,.59,.3]); _med=np.median(farbe[istohr&(pos[:,1]>.35)&(pos[:,1]<.40)&(nor[:,0]>.3)],0); _t=glatt(.345,.322,pos[:,1])[:,None]*istohr[:,None]*.8; farbe=farbe*(1-_t)+_t*_med*(.55+.45*np.clip(_lum/(_med@np.array([.11,.59,.3])),0.7,1.05))[:,None]
# ---- Hinterpfote: gleiche Form wie die Vorderpfote (pfote.py), also auch deren gemaltes Fell mit Zehen und Krallen
from pfote import S_PF,T_PF
_h=istkoerper&(pos[:,2]<-.06)&(pos[:,1]<.062); _v=istkoerper&(pos[:,2]>.0)&(pos[:,1]<.075); d_,j_=cKDTree(pos[_v]).query((pos[_h]-T_PF)/S_PF,k=5); w_=1/(d_+2e-4)**2; w_/=w_.sum(1,keepdims=True); neu_=(farbe[_v][j_]*w_[:,:,None]).sum(1); kn_=(konf[_v][j_]*w_).sum(1)
_g=(pos[:,1]>.056)&(pos[:,1]<.070)&istkoerper&(pos[:,2]<-.06); _gv=istkoerper&(pos[:,2]>.0)&(pos[:,1]>.046)&(pos[:,1]<.060); print('Bein hinten/vorn',farbe[_g].mean(0).round(),farbe[_gv].mean(0).round())
_t=glatt(.060,.034,pos[_h][:,1])[:,None]; farbe[_h]=farbe[_h]*(1-_t)+neu_*_t; konf[_h]=konf[_h]*(1-_t[:,0])+kn_*_t[:,0]
# ---- Sohlen: helles Fell zwischen den Ballen, rund um die Ballen ein weicher Schatten
import ballen
_oben=np.median(farbe[istkoerper&(pos[:,2]>.05)&(pos[:,1]>.02)&(pos[:,1]<.045)&(nor[:,1]>.2)],0); _um=np.vstack([u if len(u)>200 else u for u,_,_ in ballen.alle(200,400)])
for _S,_O,_m in ((1.,np.zeros(3),istkoerper&(pos[:,2]>.03)&(pos[:,1]<.03)),(S_PF,T_PF,istkoerper&(pos[:,2]<-.06)&(pos[:,1]<.03))):
    _q=(pos[_m]-_O)/_S*100; _d=cKDTree(_um).query(_q[:,[0,2]])[0]; _w=(glatt(.50,.80,-nor[_m][:,1])*glatt(.024,.014,pos[_m][:,1]))[:,None]; _zi=np.array([148,187,220.])*(1-np.exp(-(_d/.24)**2)[:,None]*np.array([.36,.29,.20])); farbe[_m]=farbe[_m]*(1-_w)+_zi*_w
print('Pfote oben',_oben.round())
# ---- Kinn und Kehle: der harte dunkle Bart von unten wird weich
_s=istkoerper&(pos[:,2]>.09)&(pos[:,1]>.265)&(pos[:,1]<.345)&(nor[:,1]<.25); _q=pos[_s]; _sb=cKDTree(_q[::9]); _sf=farbe[_s][::9]; _tief=np.concatenate([_sf[_sb.query(_q[i:i+40000],k=90)[1]].mean(1) for i in range(0,len(_q),40000)])
_L=np.array(D['mund']); _L=np.vstack([_L[i]+(_L[i+1]-_L[i])*t for i in range(len(_L)-1) for t in np.linspace(0,1,12)]); _ref=np.median(farbe[istkoerper&(pos[:,2]>.10)&(pos[:,2]<.16)&(pos[:,1]>.33)&(pos[:,1]<.36)&(nor[:,0]>.6)],0)
_z=np.maximum(_tief,_ref*np.array([1.06,.97,.94])); _r=glatt(.007,.016,cKDTree(_L).query(_q)[0])*glatt(.25,-.05,nor[_s][:,1])*glatt(.09,.115,_q[:,2])*glatt(.265,.280,_q[:,1]); _r=(_r*np.clip((_z/_tief).max(1)*6-6,0,1))[:,None]; farbe[_s]=farbe[_s]*(1-_r)+_z*np.clip(farbe[_s]/_tief,.9,1.1)*_r; print('Kinn',_ref.round(),_r.mean().round(2))
# ---- Vorderseite und Innenseite vom Oberschenkel: im Bild lag dort tiefer Schatten; im Liegen klappt sie nach aussen und saehe aus wie ein Loch
_s=istkoerper&(pos[:,2]<.045)&(pos[:,2]>-.15)&(pos[:,1]>.055)&(pos[:,1]<.215)&(pos[:,0]>.002); _q=pos[_s]; _ref=np.median(farbe[istkoerper&(pos[:,2]<-.06)&(pos[:,2]>-.13)&(pos[:,1]>.12)&(pos[:,1]<.19)&(nor[:,0]>.85)],0)
_sb=cKDTree(_q[::11]); _sf=farbe[_s][::11]; _tief=np.concatenate([_sf[_sb.query(_q[i:i+40000],k=90)[1]].mean(1) for i in range(0,len(_q),40000)])
_r=glatt(.045,-.045,_q[:,2])*glatt(-.15,-.125,_q[:,2])*glatt(.055,.080,_q[:,1])*glatt(.215,.185,_q[:,1])*glatt(.002,.030,_q[:,0]); _z=np.maximum(_tief,_ref*.88*np.array([.86,.95,1.03])); _fein=np.clip(farbe[_s]/_tief,.90,1.10); _r=(_r*np.clip((_z/_tief).max(1)*6-6,0,1))[:,None]; farbe[_s]=farbe[_s]*(1-_r)+_z*_fein*_r
# ---- Ruecken: Helligkeitsstufen zwischen den Ansichten weich auslaufen lassen
def ausgleich(V,Fa,m):
    nv=normalen(V,Fa); r=glatt(.15,.5,nv[:,1])*glatt(-.075,-.035,V[:,2])*glatt(.095,.06,V[:,2])*glatt(.20,.23,V[:,1])*glatt(.075,.05,abs(V[:,0]))*glatt(.35,.32,V[:,1]); d,j=cKDTree(pos[m]).query(V,k=24); C=farbe[m][j].mean(1); L=laplace(len(V),Fa); LL=L.T@L; E=sp.eye(len(V))
    l0=sl.splu((E+LL*4).tocsc()); w=1-r+.01; l1=sl.splu((sp.diags(w)+LL*900).tocsc()); g=np.stack([np.clip(l1.solve(w*C[:,k])/np.maximum(l0.solve(C[:,k]),1),.72,1.35) for k in range(3)],1); g=g*[.11,.59,.3]; g=np.repeat(g.sum(1,keepdims=True),3,1); g=1+(g-1)*r[:,None]
    d,j=cKDTree(V).query(pos[m],k=4); w=1/(d+1e-5)**2; w/=w.sum(1,keepdims=True); farbe[m]=np.clip(farbe[m]*(g[j]*w[:,:,None]).sum(1),0,255); print('Ausgleich',g.min().round(2),g.max().round(2))
ausgleich(a,f,~istohr&~istnase)
# ---- feine Haare: Rauschen entlang der Wuchsrichtung verwischt
@nb.njit(fastmath=True)
def h3(i,j,k):
    n=(i*374761393+j*668265263+k*2147483647)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
@nb.njit(fastmath=True)
def rausch(x,y,z):
    i,j,k=math.floor(x),math.floor(y),math.floor(z); u,v,w=x-i,y-j,z-k; u=u*u*(3-2*u); v=v*v*(3-2*v); w=w*w*(3-2*w); r=0.
    for a in (0,1):
        for b in (0,1):
            for c_ in (0,1): r+=(u if a else 1-u)*(v if b else 1-v)*(w if c_ else 1-w)*h3(i+a,j+b,k+c_)
    return r
@nb.njit(parallel=True,fastmath=True)
def haare(X,R,fein,lang,n):
    o=np.empty(len(X))
    for i in nb.prange(len(X)):
        s=0.; g=0.
        for t in range(-n,n+1): w=1-abs(t)/(n+1); q=X[i]+R[i]*(lang*t/n); s+=w*rausch(q[0]*fein+100,q[1]*fein+100,q[2]*fein+100); g+=w
        o[i]=s/g
    return o
def wuchs(p,n,ohr):
    d=np.zeros_like(p); d[:,2]=-1; d[:,1]=-.45
    bein=glatt(.15,.09,p[:,1]); d=d*(1-bein[:,None])+np.array([0,-1,-.1])*bein[:,None]
    brust=glatt(.10,.13,p[:,2])*glatt(.31,.27,p[:,1]); d=d*(1-brust[:,None])+np.array([0,-1,.0])*brust[:,None]
    kopf=glatt(.27,.31,p[:,1]+(p[:,2]-.08)*.35)*glatt(-.03,.03,p[:,2]); k=p-np.array([0,.37,.235]); k/=np.linalg.norm(k,axis=1,keepdims=True)+1e-6; d=d*(1-kopf[:,None])+k*kopf[:,None]
    d[ohr]=np.array([0,-1,-.25]); schw=glatt(-.19,-.21,p[:,2])*glatt(.24,.26,p[:,1]); d=d*(1-schw[:,None])+np.array([0,.9,-.45])*schw[:,None]
    d-=(d*n).sum(1)[:,None]*n; return d/(np.linalg.norm(d,axis=1,keepdims=True)+1e-9)
R=wuchs(pos,nor,istohr); h1=haare(pos,R,1100.,.0055,9); h2=haare(pos,R,420.,.011,8); norm=lambda x:(x-x.mean())/x.std()
fellig=np.where(istnase,0.,1.)
st=(norm(h1)*(.007+.016*(1-konf))+norm(h2)*(.004+.018*(1-konf)))*fellig
farbe=np.clip(farbe*(1+st[:,None]*np.array([1.25,1.0,.8])),0,255)
tex=np.zeros((TEX,TEX,3),np.float32); tex[M]=farbe
# Rand der Inseln auffuellen
from scipy.ndimage import distance_transform_edt as edt
_,(iy,ix)=edt(~M,return_indices=True); tex=tex[iy,ix]; cv2.imwrite('fell.png',tex.astype(np.uint8)); np.save('konf.npy',konf)
print('ungesehen',round(float((konf<.3).mean()),3))
# ---- Vergleich rendern
def rend(i,ss=1):
    k,cx,cy,w,h=S[i]; n=len(P); V2=np.vstack([P,P*[-1,1,1]]); T2=np.vstack([T,T[:,::-1]+n]); U2=np.vstack([U,U]); zb,fz,bc=raster(V2,T2,k,w,h,cx,cy); uv=attr(U2,T2,fz,bc); im_=cv2.remap(tex.astype(np.float32),(uv[:,:,0]*TEX-.5).astype(np.float32),(uv[:,:,1]*TEX-.5).astype(np.float32),cv2.INTER_LINEAR); return im_,fz>=0
if __name__=='__main__':
    from maske import im,X0; kp=cv2.imread('kopf.jpg'); z1=[];z2=[]
    for i in range(5):
        r,m=rend(i); zi=im[:,X0[i]:X0[i]+515].copy(); g_=zi.copy(); g_[m]=r[m]; z1.append(zi[590:1125]); z2.append(g_[590:1125])
    cv2.imwrite('w1.jpg',np.vstack([np.hstack(z1),np.hstack(z2)]),[1,88]); z1=[];z2=[]
    for i in range(5,8):
        r,m=rend(i); mx,my=KOPF[i-5]['mitte']; zi=kp[int(my)-302:int(my)+302,int(mx)-403:int(mx)+403].copy(); g_=zi.copy(); g_[m]=r[m]; z1.append(zi[2:600,2:-2]); z2.append(g_[2:600,2:-2])
    cv2.imwrite('w2.jpg',np.vstack([np.hstack(z1),np.hstack(z2)]),[1,86])
