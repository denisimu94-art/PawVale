# Koerperteile als Abstandsfelder. Einheit: Bildpunkt vom Koerperbild. x = px-511 (vorn, rechts im Bild = ihre linke Seite), y = 1372-py, z = 1288-px (Seite)
import numpy as np, pickle, sys
from scipy.interpolate import PchipInterpolator as PI
from skimage.measure import marching_cubes
Y=lambda py:1372.-py
def tab(paare):      # (py, wert) -> weiche Funktion von y
    p=sorted((Y(a),b) for a,b in paare); f=PI([q[0] for q in p],[q[1] for q in p],extrapolate=False); lo,hi=p[0],p[-1]
    return lambda y: np.where(y<lo[0],lo[1],np.where(y>hi[0],hi[1],np.nan_to_num(f(np.clip(y,lo[0],hi[0])))))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def saeule(x,y,z,w,zv,zh,n,oben,unten,rund):      # Querschnitt = Superellipse mit Breite w(y), vorn zv(y), hinten zh(y)
    W,V,H=w(y),zv(y),zh(y); m=(V+H)/2; d=(V-H)/2; nn=n(y) if callable(n) else n
    r=(np.abs(x/W)**nn+np.abs((z-m)/d)**nn)**(1/nn); f=(r-1)*np.minimum(W,d)*.9
    return smax(f,np.maximum(y-Y(oben),Y(unten)-y),rund)
def roehre(x,y,z,achse,rund=8,oben=0,unten=0,n=2.):     # achse: (py, x, z, ru, rv): schraeges Rohr, Schnitt senkrecht zur Achse genaehert
    ys=[a[0] for a in achse]; X=tab([(a[0],a[1]) for a in achse]); Z=tab([(a[0],a[2]) for a in achse]); U=tab([(a[0],a[3]) for a in achse]); V=tab([(a[0],a[4]) for a in achse])
    u=(x-X(y))/U(y); v=(z-Z(y))/V(y); f=((np.abs(u)**n+np.abs(v)**n)**(1/n)-1)*np.minimum(U(y),V(y))*.95
    return smax(f,np.maximum(y-Y(min(ys))+oben,Y(max(ys))-y+unten),rund)
def kapsel(x,y,z,a,b,r1,r2):
    a,b=np.array(a,float),np.array(b,float); d=b-a; t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d@d),0,1)
    return np.sqrt((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2+(z-a[2]-t*d[2])**2)-(r1+(r2-r1)*t)
def ell(x,y,z,c,r,dreh=None):
    p=np.stack([x-c[0],y-c[1],z-c[2]],-1); 
    if dreh is not None: p=p@dreh
    q=p/np.array(r,float); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/np.array(r,float),axis=-1)+1e-9; return k0*(k0-1)/k1
def rot(ax,ay,az):
    c,s=np.cos,np.sin; X=np.array([[1,0,0],[0,c(ax),-s(ax)],[0,s(ax),c(ax)]]); Y_=np.array([[c(ay),0,s(ay)],[0,1,0],[-s(ay),0,c(ay)]]); Z_=np.array([[c(az),-s(az),0],[s(az),c(az),0],[0,0,1]]); return X@Y_@Z_
def netz(f,lo,hi,h):
    lo=np.array(lo,float);hi=np.array(hi,float); n=np.ceil((hi-lo)/h).astype(int)+1; x,y,z=[lo[k]+np.arange(n[k])*h for k in range(3)]; G=np.meshgrid(x,y,z,indexing='ij'); F=f(*G).astype(np.float32)
    v,t,_,_=marching_cubes(F,0.); return v*h+lo,t.astype(int)
# ------------------------------------------------------------------ Hoodie
ARM_AUF=np.radians(11)       # im Netz stehen die Arme etwas weiter ab als im Bild
SCH=np.array([112.,Y(622),-22.])
tW=tab([(548,62),(560,84),(575,104),(592,116),(610,122),(650,126),(690,129),(740,136),(790,142),(830,150),(870,156.5),(888,157),(897,153),(903,150),(910,153.5),(930,153.5),(940,149)])
tV=tab([(548,58),(575,76),(600,92),(650,102),(700,108),(760,112.5),(800,115),(850,117),(880,116),(895,112.5),(903,109.5),(910,112),(930,112),(940,108)])
tH=tab([(548,-72),(575,-90),(600,-96),(650,-101),(700,-103),(750,-107),(800,-115),(850,-128),(872,-130),(895,-122),(903,-117.5),(910,-121),(930,-120),(940,-116)])
def rumpf(x,y,z): return saeule(x,y,z,tW,tV,tH,tab([(560,2.1),(700,2.3),(850,2.55),(940,2.6)]),548,941,6)
ARM=[(582,90,-19,31,38),(600,101,-21,44,50),(622,117,-23,51,56),(650,137,-25,50,58.5),(700,159,-28,46,58.5),(750,174,-27,44.5,59),(790,187,-23,46.5,58.5),(818,195,-19,48.5,56.5),(836,199,-15,47,53),(847,201,-11,41.5,47),(852,202,-10,39,44.5),(860,203,-8.5,40,45),(884,206,-7,38.5,43.5),(892,207,-7,36.5,41)]
def zurueck(x,y,z,w=-ARM_AUF): c,s=np.cos(w),np.sin(w); X=np.abs(x)-SCH[0]; V=y-SCH[1]; return X*c-V*s+SCH[0],X*s+V*c+SCH[1],z      # abgespreizt -> Bildhaltung
def aermel(x,y,z): X,V,Z=zurueck(x,y,z); return roehre(X,V,Z,ARM,5)
def band(x,y,z,pts,ra,rb,kipp):      # Schlauch mit ovalem Schnitt entlang einer Kurve (gespiegelt in x)
    P=np.array(pts,float); from_=[]; t=np.linspace(0,1,len(P)); T=np.linspace(0,1,110); C=np.stack([PI(t,P[:,k])(T) for k in range(3)],1); A=PI(t,ra)(T); B=PI(t,rb)(T); K=PI(t,kipp)(T)
    X=np.abs(x); best=np.full(x.shape,1e9,np.float32); tn=np.gradient(C,axis=0); tn/=np.linalg.norm(tn,axis=1,keepdims=True)
    for i in range(len(C)):
        a=np.array([0,1.,0]); a=a-tn[i]*(a@tn[i]); a/=np.linalg.norm(a); b=np.cross(tn[i],a); c,s=np.cos(K[i]),np.sin(K[i]); a,b=a*c+b*s,b*c-a*s
        dx,dy,dz=X-C[i,0],y-C[i,1],z-C[i,2]; u=dx*a[0]+dy*a[1]+dz*a[2]; v=dx*b[0]+dy*b[1]+dz*b[2]; w=dx*tn[i,0]+dy*tn[i,1]+dz*tn[i,2]
        q=np.sqrt((u/A[i])**2+(v/B[i])**2+(w/max(B[i],8))**2); best=np.minimum(best,(q-1)*B[i])
    return best
KRAGEN=[(2,Y(597),79),(34,Y(577),78),(66,Y(562),66),(97,Y(551),40),(110,Y(549),0),(106,Y(551),-50),(84,Y(552),-92),(45,Y(556),-122),(0,Y(560),-132)]
def kragen(x,y,z): return band(x,y,z,KRAGEN,[9,17,23,26,25,26,28,29,30],[8,12,15,17,18,18,18,18,18],[-.55,-.5,-.42,-.3,-.15,.0,.15,.2,.25])
def sack_(x,y,z):
    w=tab([(520,118),(545,130),(570,134),(610,119),(650,92),(685,60),(705,31),(716,14)]); h=tab([(520,-148),(540,-155),(565,-166),(582,-167),(620,-158),(660,-148),(690,-132),(708,-114),(716,-103)]); v=tab([(520,-40),(600,-55),(716,-86)])
    sack=saeule(x,y,z,w,v,h,2.25,532,712,16); hohl=ell(x,y,z,(0,Y(524),-88),(98,44,62)); return smax(sack,-hohl,10)
def kapuze(x,y,z): return smin(kragen(x,y,z),sack_(x,y,z),14)
def hals_aus(x,y,z):      # Ausschnitt: Halsloch oben und V vorn
    loch=ell(x,y,z,(0,Y(520),-8),(78,60,72)); v=smax(np.abs(x)*.74-(y-Y(597))*.66,-(z-10),4)
    return smin(loch,v,6)
def hoodie(x,y,z):
    a=np.minimum(aermel(x,y,z),1e3); t=rumpf(x,y,z); k=np.interp(y,[Y(760),Y(690),Y(640),Y(600)],[5,20,40,48]); f=smin(t,a,k); f=smax(f,-hals_aus(x,y,z),5); return smin(f,kapuze(x,y,z),5)
# ------------------------------------------------------------------ Jeans
BEIN=[(955,71,2,66,82),(1000,74,1,65,77.5),(1050,75.5,-2,63.5,73),(1100,76,-6,61.5,68.5),(1150,76,-13,60.5,65),(1190,75.5,-18,58,61.5),(1215,75,-21,56,60),(1240,74,-22,53,58)]
def jeans(x,y,z):
    X=np.abs(x); b=roehre(X,y,z,BEIN,6,n=2.25); h=saeule(x,y,z,tab([(880,126),(910,135.5),(950,137),(985,136.5),(1010,135)]),tab([(880,90),(950,91),(1000,79)]),tab([(880,-90),(930,-95),(958,-96),(1000,-78)]),2.6,880,990,34)
    f=smin(b,h,30); f=smax(f,-(X-4.5-(Y(998)-y).clip(0,60)*.10+(y-Y(996)).clip(0,30)*.8),3)
    um=roehre(X,y,z,[(1213,74.5,-20,57,62),(1219,74.5,-20.5,61,65.5),(1230,74.5,-21,62,66.5),(1252,74.5,-21.5,61.5,66),(1265,74.5,-22,58.5,63),(1270,74.5,-22,54,58)],4,n=2.25)
    f=np.minimum(f,um); loch=roehre(X,y,z,[(1246,74.5,-22,40,45),(1256,74.5,-22,46,51),(1290,74.5,-22,49,54)],4,n=2.2); return smax(f,-loch,3)
# ------------------------------------------------------------------ Schuhe
def schuh(x,y,z):
    X=np.abs(x)-88; br=np.interp(z,[-86,-60,-20,30,70,100,126],[46,50,52,58,61,59,50]); m=20.; l=104.
    um=(np.abs(X/br)**2.5+np.abs((z-m)/l)**2.5)**(1/2.5); so=smax((um-1)*50,np.maximum(y-24,3-y),6)
    ob=ell(X,y,z,(1,27,66),(59,37,55)); fe=ell(X,y,z,(0,46,-38),(49,60,43)); mi=ell(X,y,z,(0,42,16),(53,52,64)); zu=ell(X,y,z,(0,74,10),(32,27,42),rot(.62,0,0))
    o=smin(smin(ob,mi,24),fe,22); o=smin(o,zu,14); o=smax(o,(um-.955)*50,10); o=smax(o,-(y-12),3)
    loch=ell(X,y,z,(0,120,-32),(35,42,39)); o=smax(o,-loch,5); o=smax(o,y-105,6); return np.minimum(so,o)
def knoechel(x,y,z): return roehre(np.abs(x),y,z,[(1240,76,-24,30,33),(1275,78,-28,30,32),(1312,84,-30,33,36)],4)
# ------------------------------------------------------------------ Hand (Bildhaltung, ihre linke = +x; danach abgespreizt)
def hand_bild(X,y,z):
    q=lambda px,py,zz:(px,Y(py),zz)
    p=ell(X,y,z,q(220,938,-5),(31,52,43),rot(0,0,.07)); p=smin(p,kapsel(X,y,z,q(208,882,-6),q(214,908,-5),26,31),18)
    d=kapsel(X,y,z,q(212,901,15),q(207,932,44),20.5,13.8); return smin(p,d,6)      # Daumen: ein glatter, kurzer Zapfen
def hand(x,y,z): X,V,Z=zurueck(x,y,z); return hand_bild(X,V,Z)

# ------------------------------------------------------------------ Kopf in Bildpunkten vom Kopfbild: X = px-463, Q = py, Z = 2140-px(Seite)
SK=(.545,.522,.54)
def k2b(X,Q,Z): return X*SK[0],Y(531)+(1012-Q)*SK[1],Z*SK[2]-24
def b2k(x,y,z): return x/SK[0],1012-(y-Y(531))/SK[1],(z+24)/SK[2]
def tq(paare,sig=9.):
    from scipy.ndimage import gaussian_filter1d as gf
    p=sorted(paare); f=PI([a for a,_ in p],[b for _,b in p]); lo,hi=p[0][0],p[-1][0]; q=np.arange(lo,hi+1.); v=f(q); w=gf(v,sig,mode='nearest'); t=np.clip(np.minimum(q-lo,hi-q)/40.,0,1); v=v*(1-t)+w*t; return lambda Q:np.interp(Q,q,v)
kW=tq([(300,4),(308,66),(335,136),(380,196),(440,238),(500,256),(600,262),(700,261),(750,259),(800,254),(840,246),(880,232),(910,216),(940,193),(965,166),(985,134),(1000,96),(1008,58),(1013,6)])
kV=tq([(300,6),(308,96),(335,176),(380,240),(440,294),(500,315),(550,322),(600,321),(640,316),(700,309),(740,308),(780,309),(815,313),(850,319),(880,326),(900,327),(915,322),(930,314),(945,305),(961,297),(985,277),(1000,252),(1008,208),(1013,136)])
kH=tq([(300,-6),(308,-76),(335,-166),(380,-230),(440,-280),(500,-296),(650,-290),(740,-255),(800,-215),(850,-180),(885,-142),(910,-112),(940,-74),(965,-40),(985,-8),(1000,30),(1008,76),(1013,122)])
def nase(X,Q): return 37*np.exp(-(np.abs(X)/28.)**2.2)*np.exp(-np.abs(np.where(Q<834,(Q-834)/36.,(Q-834)/31.))**2.2)      # runder Knopf
# Die Augen liegen auf einer fast ebenen, zurueckgesetzten Flaeche (gemessen im Profil-Zielbild vom 28.12.), nicht auf der runden Wange
_aug=PI([0,30,60,83,133,183,205,225,241,254,262,400],[306,300,284,271,244,214,194,170,144,108,50,0])
_mund=PI([0,12,25,40,55,75,100,130,160,190,215,400],[317,316,312.5,304,291.5,278,267,257,244,221,180,0])      # Mundpartie: rundet sich um die Mitte, damit das Laecheln auch von der Seite zu sehen ist
def _gl(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def kopf_k(X,Q,Z,platt=1.):      # platt=0: ohne die flachen Partien, nur fuer weiches Licht
    W,V,H=kW(Q),kV(Q),kH(Q); m=(V+H)/2; d=(V-H)/2; nv=2.08; A=np.abs(X)
    if platt:      # Auge -> Wange -> Mund in einem Zug, darunter langsam ins Kinn
        zv=m+d*np.clip(1-np.clip(A/W,0,1)**nv,0,1)**(1/nv); t=_gl(815,892,Q); B=np.clip(A,0,399); ziel=_aug(B)*(1-t)+(V-317+_mund(B))*t      # am Mund nur die Seiten zuruecknehmen, die Mittellinie bleibt (sonst schiebt sich das Kinn vor: Unterbiss)
        M=_gl(596,655,Q)*(1-_gl(918,1006,Q))*(_gl(18,60,A)*(1-t)+t)*((1-_gl(240,262,A))*(1-t)+(1-_gl(172,212,A))*t)*_gl(30,120,Z); Z=Z+np.clip(zv-ziel,-70,60)*M
    Z=Z-nase(X,Q)*_gl(120,220,Z)
    n=np.where(Z>m,nv,2.3); r=(np.abs(X/W)**n+np.abs((Z-m)/d)**n)**(1/n); f=(r-1)*np.minimum(np.minimum(W,d),150); return np.maximum(f,np.maximum(300-Q,Q-1013))
def ohr_k(X,Q,Z):
    A=np.abs(X); R=rot(0,-.55,0)@rot(0,0,-.06); a=ell(A,Q,Z,(294,783,-44),(25,80,52),R); i=ell(A,Q,Z,(322,778,-24),(20,50,31),R); t=ell(A,Q,Z,(266,790,-16),(36,58,28)); return smin(smax(a,-i,12),t,16)
def haut(x,y,z):
    X,Q,Z=b2k(x,y,z); k=kopf_k(X,Q,Z)*.53; o=ohr_k(X,Q,Z)*.53; k=smin(k,o,5)
    h=saeule(x,y,z,tab([(490,44),(545,45),(560,46),(575,54),(592,62),(625,70)]),tab([(490,26),(552,26),(566,31),(580,43),(594,55),(625,66)]),tab([(490,-56),(560,-56),(600,-62),(625,-64)]),2.15,480,628,8); return smin(k,h,9)

BEINPLUS=38.      # so viel laenger werden die Beine zwischen Schritt und Umschlag; alles darueber rueckt mit
def strecke(y): y=np.asarray(y,float); return y+BEINPLUS*np.clip((y-Y(1205))/(Y(985)-Y(1205)),0,1)
