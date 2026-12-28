# Hoodie, Tasche, Kordeln und Haut sauber gemalt: eine Grundfarbe, Struktur aus Nisis Bild, Naehte und Buendchen gerechnet. Dadurch gibt es keine Flecken zwischen den Ansichten.
from backe import *; from backe import _f
from extras import rand_abstand
NO=pickle.load(open('normalen.pkl','rb')); _kd={}
def feinnormal(k,V):      # Normale vom fein aufgeloesten Netz
    if k not in _kd: _kd[k]=cKDTree(NO[k][0])
    d,j=_kd[k].query(V,k=4); w=1/(d+.5); n=(NO[k][1][j]*w[...,None]).sum(1); return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
def kachel(T,u,v,fx=1.):      # Strukturkachel (gespiegelt, darum nahtlos) weich abgreifen
    h,w=T.shape[:2]; return cv2.remap(T.astype(np.float32),_f(np.mod(u*fx,w)),_f(np.mod(v*fx,h)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP).reshape(-1)[:len(u)]
def spiegelkachel(im,y0,y1,x0,x1,sig=7):
    g=im@np.array([.114,.587,.299],np.float32); l=cv2.GaussianBlur(g,(0,0),sig); c=(g/l-1)[y0:y1,x0:x1]; c=np.clip(c,-.12,.12); return np.vstack([np.hstack([c,c[:,::-1]]),np.hstack([c[::-1],c[::-1,::-1]])])
STRICK=spiegelkachel(hk,628,742,490,540)*1.15; BLAU=spiegelkachel(bk,790,860,470,550)
def flaeche_(V,F,U,TX,Nv):
    fi,bc=uvraster(U.astype(np.float64),F.astype(np.int64),TX); M=fi>=0; p=attr(V,F,fi,bc)[M].astype(float); n=attr(Nv,F,fi,bc)[M]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; return M,p,n
def fertig_(M,c,TX):
    t=np.zeros((TX,TX,3),np.float32); t[M]=np.clip(c,0,255); _,(iy,ix)=edt(~M,return_indices=True); return t[iy,ix].astype(np.uint8)
def weich_ao(p,n,sdf=alles_sdf,st_=((4,.12),(10,.26),(24,.32),(48,.30))):
    o=np.ones(len(p))
    for d,g in st_: q=p+n*d; o-=g*np.clip(1-np.concatenate([sdf(q[i:i+60000]) for i in range(0,len(q),60000)])/d,0,1)
    return np.clip(o,0,1)
def linie(d,b): return np.exp(-(d/b)**2)
CREME=np.array([200.,223,236]); 
def mal_hoodie(V,F,U,TX,Nv,tasche_rand=None):
    M,p,n=flaeche_(V,F,U,TX,Nv); x,y,z=p.T; a=aermel(x,y,z); t=rumpf(x,y,z); kr=kragen(x,y,z); sk=sack_(x,y,z); wer=np.argmin(np.stack([t,a,np.where(z<-55,1e3,kr),sk]),0); kr_=wer==2
    # Stoffrichtung je Teil
    u=np.arctan2(x/126,z/112)*132; v=y.copy()
    X,Va,Z=zurueck(x,y,z); aX=tab([(q[0],q[1]) for q in ARM])(Va); aZ=tab([(q[0],q[2]) for q in ARM])(Va); th=np.arctan2(Z-aZ,X-aX); m=wer==1; u[m]=th[m]*50; v[m]=Va[m]*1.05
    P=np.array(KRAGEN,float); T=np.linspace(0,1,500); C=np.stack([PI(np.linspace(0,1,len(P)),P[:,k])(T) for k in range(3)],1); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; _,j=cKDTree(C).query(np.c_[np.abs(x),y,z]); r=np.hypot(np.abs(x),z+20)-np.hypot(C[j,0],C[j,2]+20); psi=np.arctan2(y-C[j,1],r); m=kr_; u[m]=(L[j]*np.sign(x))[m]; v[m]=psi[m]*20
    m=wer==3; u[m]=(np.arctan2(x,-(z+70))*105)[m]; v[m]=(y*1.02)[m]
    k=kachel(STRICK,u,v)*2.1
    hell=np.ones(len(p))
    # Rippen am Saum und an den Aermeln
    saum=(1-glatt(Y(907),Y(902),y))*(wer==0); bund=(1-glatt(Y(860),Y(854),Va))*(wer==1)
    rs=np.cos(u*2*np.pi/8.6); rb=np.cos(th*50*2*np.pi/8.2); hell*=1+saum*(.045*rs-.012)+bund*(.05*rb-.012); k*=1-.45*np.maximum(saum,bund)
    # Naehte
    naht=.20*linie(y-Y(904.5),2.3)*(wer==0)+.22*linie(Va-Y(857),2.4)*(wer==1)+.075*linie((t-a)*.75,1.7)*glatt(Y(725),Y(700),-0*y+y)*(wer<2)*(np.minimum(kr,sk)>1)+.17*linie(np.abs(x),1.5)*(wer==3)*(z<-60)*(y<Y(552))
    naht+=.10*linie(np.minimum(kr,sk)-np.minimum(t,a),3.)*(np.minimum(np.minimum(kr,sk),np.minimum(t,a))<6)
    licht_=.012*linie((t-a)*.75-4.2,2.4)*glatt(Y(725),Y(700),y)*(wer<2)+.04*linie(np.abs(x)-4,2.)*(wer==3)*(z<-60)*(y<Y(552))
    # weiche Falten: am Ellbogen und ueber den Buendchen
    fa=np.zeros(len(p)); ia=wer==1
    for vv,schr,br,st_ in ((742,14,6.5,.055),(758,-12,7,.05),(775,16,7.5,.035),(823,7,5.5,.05),(836,-6,5,.05)): d=Va-Y(vv)-schr*np.sin(th*1.+1.2); s_=np.clip(.35+.65*np.cos(th-(-.6 if vv<800 else 2.2*np.sign(schr))),0,1); fa+=ia*st_*s_*(linie(d,br)-.62*linie(d-br*1.5,br))
    for x0,vv,schr,br,st_ in ((95,872,.18,6,.045),(-90,868,-.2,6.5,.045),(30,884,.05,5.5,.03),(-35,882,-.06,5.5,.03)): d=y-Y(vv)-schr*(x-x0); fa+=(wer==0)*st_*linie(x-x0,48)*(linie(d,br)-.6*linie(d-br*1.6,br))
    A=weich_ao(p,n); 
    if tasche_rand is not None: d=rand_abstand(p); vor=(z>40)&(wer==0); A=np.where(vor,A*(1-.11*np.exp(-np.clip(-d,0,99)/8.)*(d<3)),A)
    c=CREME*(hell*(1+k)*(1-naht+licht_-fa))[:,None]*(1-(1-A)[:,None]*np.array([.46,.385,.30])); print('Hoodie gemalt, AO',A.min().round(2),A.mean().round(2)); return M,c
def mal_tasche(V,F,U,TX,Nv):
    M,p,n=flaeche_(V,F,U,TX,Nv); d=rand_abstand(p); k=kachel(BLAU,p[:,0],p[:,1])*1.35; x=np.abs(p[:,0]); schraeg=(p[:,1]<1372-772)&(p[:,1]>1372-852)
    c=np.array([146.,122,97])*((1+k)*(1-.13*linie(d-9.5,1.5)+.05*linie(d-12.8,1.6)+.045*linie(d-4,3.)-.10*np.exp(-np.clip(d,0,99)/2.6)-.05*glatt(Y(880),Y(905),p[:,1]*1.))*(1-.06*glatt(60,118,x)))[:,None]; return M,c
def mal_kordel(V,F,U,TX,Nv):
    M,p,n=flaeche_(V,F,U,TX,Nv); y=p[:,1]; dreh=np.arctan2(n[:,0],n[:,2]); c=np.where((y<Y(697.5))[:,None],np.array([140.,108,78]),np.array([196.,218,230])*(1+.035*np.cos(y*2*np.pi/5.2+dreh*1.))[:,None]); return M,c*(1-.18*linie(y-Y(698),1.4))[:,None]*(1-.22*np.exp(-np.clip(Y(588)-y,0,99)/7.))[:,None]*(1-.20*np.clip(-n[:,2]+.2,0,1))[:,None]
def mal_oese(V,F,U,TX,Nv): M,p,n=flaeche_(V,F,U,TX,Nv); return M,np.array([122.,150,172])*(.80+.30*np.clip(n[:,1]*.6+n[:,2]*.4+.2,0,1))[:,None]
# ------------------------------------------------------------------ Haut
HAUT=np.array([179.,216,253])
def bildflicken(x0,y0,x1,y1,rand=7):      # Ausschnitt aus dem Gesicht (Nase, Mund) als Farbunterschied zur Haut drumherum
    c=kk[y0:y1,x0:x1].copy(); h,w=c.shape[:2]; R=np.r_[c[:3].reshape(-1,3),c[-3:].reshape(-1,3)]; yy,xx=np.mgrid[0:h,0:w]; A=np.c_[np.ones(h*w),xx.ravel()/w,yy.ravel()/h]; e=((yy<3)|(yy>=h-3)|(xx<3)|(xx>=w-3)).ravel(); co=np.linalg.lstsq(A[e],c.reshape(-1,3)[e],rcond=None)[0]; d=c-(A@co).reshape(h,w,3); m=np.clip(np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/rand,0,1); return d*(m*m*(3-2*m))[...,None]
FL=[(431,796,495,872,'n'),(388,868,540,936,'')]
_br=np.stack([PI([0,.28,.62,1],[256,281,328,377])(np.linspace(0,1,60)),PI([0,.28,.62,1],[628,608,600,615])(np.linspace(0,1,60))],1); _bw=7.4*np.sin(np.pi*np.linspace(.10,.93,60))**.55      # Augenbraue
def mal_haut(V,F,U,TX,Nv,haarpunkte):
    M,p,n=flaeche_(V,F,U,TX,Nv); X,Q,Z=b2k(*p.T); D=np.zeros((len(p),3)); vorn=(Z>40)
    for x0,y0,x1,y1,b_ in FL:
        f=bildflicken(x0,y0,x1,y1); f=cv2.GaussianBlur(f.astype(np.float32),(0,0),3.)*.85 if b_ else f
        px=463+X-x0; py=Q-y0; k=vorn&(px>0)&(px<x1-x0-1)&(py>0)&(py<y1-y0-1); D[k]+=cv2.remap(f,_f(px[k]),_f(py[k]),cv2.INTER_CUBIC).reshape(-1,3)[:k.sum()]
    c=np.tile(HAUT,(len(p),1)); A=weich_ao(p,n,lambda q:hoodie(*q.T)); un=1-glatt(Y(552),Y(532),p[:,1]); A2=weich_ao(p,n); A=A*(1-un)+A2*un; A3=weich_ao(p,n,lambda q:haut(*q.T),((4,.16),(10,.22))); A3=np.clip(A3/np.percentile(A3,60),0,1); ges=glatt(40,100,Z)*(1-glatt(215,250,np.abs(X)))*(1-glatt(985,1012,Q)); A=A*(A3*(1-ges)+ges)      # im Gesicht keine gerechneten Schatten
    d_,j=cKDTree(_br).query(np.c_[463-np.abs(X),Q]); w=(1-glatt(-1.1,1.1,d_-_bw[j]))*vorn*.95; c=c*(1-w[:,None])+np.array([48.,78,138])*w[:,None]
    kn=(glatt(860,1012,Q)*(Q<1400)*(1-un*.4)*.55)[:,None]; c=c*(1-kn)+np.array([152.,192,243])*kn
    # Wangen: runder Fleck auf der Haut, nicht projiziert
    for sg in (1,-1):
        i=np.argmin((X-sg*180)**2+(Q-838)**2+1e6*(Z<40)); d=np.linalg.norm(p-p[i],axis=1)/.54; w=1-glatt(20,43,d); c=c*(1-w[:,None]*.80)+np.array([142.,164,250])*w[:,None]*.80
    ohr=np.abs(X)>258; oi=np.abs(ell(np.abs(X),Q,Z,(322,778,-24),(20,50,31),rot(0,-.55,0)@rot(0,0,-.06))); w=(1-glatt(0,26,oi))*ohr*glatt(262,280,np.abs(X)); c=c*(1-w[:,None]*np.array([.22,.17,.03]))
    # weicher Schatten der Haare auf der Haut
    dh,_=cKDTree(haarpunkte).query(p); s=.55*np.exp(-(dh/12.)**2)*(p[:,1]>Y(600)); c=c*(1-s[:,None]*np.array([.30,.24,.13]))
    c=(c+D)*(1-(1-A)[:,None]*np.array([.50,.40,.20])); return M,c
def mal_hand(V,F,U,TX,Nv):
    M,p,n=flaeche_(V,F,U,TX,Nv); X,Va,Z=zurueck(*p.T); A=weich_ao(p,n,lambda q:np.minimum(hand(*q.T),hoodie(*q.T))); innen=glatt(.25,.85,-(n[:,0]*np.cos(ARM_AUF)+n[:,1]*np.sin(ARM_AUF))); w=(1-glatt(Y(985),Y(930),Va))*.6; w=np.maximum(w,innen*(1-glatt(14,30,np.hypot((Va-Y(945))/1.15,Z+7)))*.95)      # Handflaeche und Spitze leicht rosig
    c=HAUT*(1-w[:,None]*np.array([.16,.11,.01])); return M,c*(1-(1-A)[:,None]*np.array([.55,.44,.22]))

# ------------------------------------------------------------------ Jeans
def nahtlos(im,y0,x0,h,w,ue=22,sig=7):      # Kachel ohne Spiegeln (der Koeper laeuft schraeg): Raender ueberblenden
    g=im@np.array([.114,.587,.299],np.float32); l=cv2.GaussianBlur(g,(0,0),sig); c=np.clip((g/l-1)[y0:y0+h+ue,x0:x0+w+ue],-.16,.16); a=np.linspace(0,1,ue); f=np.sqrt(a); g_=np.sqrt(1-a)
    c[:,:ue]=c[:,:ue]*f+c[:,w:w+ue]*g_; c[:ue]=c[:ue]*f[:,None]+c[h:h+ue]*g_[:,None]; return c[:h,:w]
DENIM=nahtlos(bk,1030,395,100,80); UMSCHL=nahtlos(bk,1226,392,24,80,8)
def vieleck(P,A):      # Abstand zum Rand, innen positiv
    A=np.array(A,float); B=np.roll(A,-1,0); d=np.full(len(P),1e9)
    for a_,b_ in zip(A,B): e=b_-a_; t=np.clip(((P-a_)@e)/(e@e),0,1); d=np.minimum(d,np.linalg.norm(P-a_-t[:,None]*e,axis=1))
    from extras import cv2_innen
    return d*np.where(cv2_innen(P,A),1,-1)
def mal_hose(V,F,U,TX,Nv):
    M,p,n=flaeche_(V,F,U,TX,Nv); x,y,z=p.T; X=np.abs(x); bz=tab([(q[0],q[2]) for q in BEIN])(y); th=np.arctan2(z-bz,X-75); u=th*66*np.sign(x); um=1-glatt(Y(1218.5),Y(1215.5),y)
    ob=glatt(Y(1005),Y(975),y); u2=np.arctan2(x/144,z/98)*122
    yl=strecke(y); k=(kachel(DENIM,u,-yl)*(1-ob)+kachel(DENIM,u2,-yl)*ob)*1.35*(1-um)+kachel(UMSCHL,u,-y)*1.1*um
    c=np.array([138.,119,99])*(1-um)[:,None]+np.array([161.,149,137])*um[:,None]
    vorn=glatt(-.15,.75,np.sin(th)); hint=glatt(-.15,.75,-np.sin(th)); hell=1+(1-um)*(.21*vorn*np.exp(-((y-Y(1075))/85)**2)+.15*hint*np.exp(-((y-Y(1090))/80)**2)-.05)
    # Naehte: aussen doppelt, innen einfach, Mitte vorn und hinten, Hosenstall, Taschen
    q=(z-tab([(945,-6),(1000,-10),(1100,-16),(1200,-24),(1270,-26)])(y)); aussen=(X>75)*glatt(.55,.8,np.cos(th)); N_=.20*linie(q-3.8,1.25)*aussen+.20*linie(q+3.8,1.25)*aussen-.05*linie(q,2.4)*aussen
    N_+=.16*linie(z-bz,1.4)*(X<75)*glatt(.5,.8,-np.cos(th))*(y<Y(1003))
    mitte=(y>Y(1000)); N_+=.22*linie(x,1.4)*mitte; N_+=.10*linie(np.abs(x)-4.2,1.)*mitte*(z<0)
    e=np.hypot(x/28.,(np.minimum(y-Y(946),0))/36.); N_+=.15*(linie((e-1)*29,1.1)+linie((e-.86)*29,1.1))*(x>0)*(z>40)
    for r_ in (1.,1.14): e=np.hypot((X-150)/34.,(y-Y(926))/38.); N_+=.15*linie((e-r_)*35,1.15)*(z>10)
    d=vieleck(np.c_[X,1372-y],[(46,900),(131,900),(128,970),(89,990),(50,970)])+0.; ta=(z<-20); N_+=ta*(.24*linie(d,1.5)+.14*linie(d-5,1.)-.06*linie(d-2.6,1.5)-.05*linie(d+3,1.6))
    # Falten: Schritt, Kniekehle, Knie
    fa=np.zeros(len(p))
    for vo_,x0,vv,schr,br,st_,l_ in ((1,40,992,.30,5.5,.05,34),(1,46,1006,.36,6,.035,30),(-1,58,1006,-.22,6.5,.05,36),(-1,75,1112,.05,7,.05,40),(-1,70,1128,-.10,6.5,.035,34),(1,92,1140,.16,7.5,.035,38),(1,66,1196,-.06,6,.045,44),(-1,80,1198,.06,6,.045,44)):
        d=y-Y(vv)+schr*(X-x0); fa+=((z-bz)*vo_>0)*st_*linie(X-x0,l_)*(linie(d,br)-.6*linie(d-br*1.6,br))
    N_+=.26*linie(y-Y(1214.5),2.6)*1.+.11*linie(y-Y(1226),1.2)*um; A=weich_ao(p,n)
    return M,c*(hell*(1+k)*(1-N_-fa*(1-um)))[:,None]*(1-(1-A)[:,None]*np.array([.40,.42,.43]))
# ------------------------------------------------------------------ Schuhe
def zugabstand(P,pts,glattheit=60):      # Abstand zu einer weichen Kurve
    p=np.array(pts,float); t=np.linspace(0,1,len(p)); T=np.linspace(0,1,glattheit); C=np.stack([PI(t,p[:,k])(T) for k in range(p.shape[1])],1); d,_=cKDTree(C).query(P); return d
def mal_schuh(V,F,U,TX,Nv):
    M,p,n=flaeche_(V,F,U,TX,Nv); x,y,z=p.T; X=x-88; A_=np.abs(X); s=np.sign(X)
    c=np.tile(np.array([219.,230,239]),(len(p),1)); so=np.interp(z,[-86,0,110],[30,25,21])
    k=kachel(STRICK,z*1.3,y*1.3)*.35; L=np.ones(len(p))+k
    sohle=1-glatt(so-1,so+1,y); rau=np.sin(z*1.9+np.sin(y*1.3)*2)*np.sin(y*1.7+z*.6); L+=sohle*(-.045+.02*rau); L-=.24*linie(y-so,1.3); L+=.05*linie(y-so+4,2.)-.10*linie(y-so+7.5,1.2)*(np.abs(n[:,1])<.8)
    seite=glatt(18,26,A_)
    N_=.15*linie(zugabstand(np.c_[z,y],[(66,20),(68,36),(66,52),(60,60)]),1.2)*seite+.14*linie(zugabstand(np.c_[z,y],[(60,60),(38,67),(13,82),(-6,92)]),1.2)*seite+.14*linie(zugabstand(np.c_[z,y],[(-46,28),(-51,50),(-61,68),(-73,84)]),1.2)*glatt(8,20,A_)+.10*linie(zugabstand(np.c_[z,y],[(-2,84),(-22,73),(-45,66),(-62,66)]),1.4)*seite*(z<0)
    N_+=.15*linie(zugabstand(np.c_[A_,z],[(12,84),(24,80),(34,72),(44,62)]),1.2)*(y>so+4)*(z>40)      # Kappe vorn
    N_+=.10*linie(A_-15.5,1.4)*(z<74)*(z>-8)*(y>66)      # Zunge
    L-=N_
    for zc in (75,57,39,22):
        w=(z-(zc-16*(np.clip(A_,0,34)/28)**1.5))*1.22; ende=1-glatt(28.5,31,A_); oben=(n[:,1]>.12)&(y>so+9)&(z>-12); d=np.abs(w); band_=(1-glatt(4.,5.2,d))*ende*oben; sch=np.exp(-np.clip(d-4.6,0,99)/2.0)*(1-glatt(30,34,A_))*oben*(1-band_); L=L*(1-.20*sch); L=L*(1-band_)+band_*(1.065-.10*(d/5.)**2+.015*np.sin(X*2.2))
        L-=.18*linie(np.hypot(A_-30.5,w)-2.2,1.2)*oben*(1-band_)
    A=weich_ao(p,n,lambda q:np.minimum(jeans(*q.T),schuh(*q.T))); A=np.clip(A/np.percentile(A,75),0,1); boden=1-.22*np.exp(-np.clip(y,0,99)/7.); return M,c*(np.clip(L,.5,1.12)*boden)[:,None]*(1-(1-A)[:,None]*np.array([.42,.37,.33]))
