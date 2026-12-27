# Grundform des Welpen: weich verschmolzene Koerper, halbe Seite (x>=0). Einheit: Hund ~0.53 hoch, y oben, z nach vorn
import numpy as np, numba as nb, math
from skimage.measure import marching_cubes
F=nb.njit(fastmath=True,inline='always')
@F
def smin(a,b,k):
    h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*h*k/6.
@F
def smax(a,b,k): return -smin(-a,-b,k)
@F
def kegel(x,y,z,ax,ay,az,bx,by,bz,r1,r2):      # gerundeter Kegel
    px,py,pz=x-ax,y-ay,z-az; dx,dy,dz=bx-ax,by-ay,bz-az
    t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz); t=min(1.,max(0.,t)); qx,qy,qz=px-dx*t,py-dy*t,pz-dz*t
    return math.sqrt(qx*qx+qy*qy+qz*qz)-(r1+(r2-r1)*t)
@F
def ell(x,y,z,cx,cy,cz,rx,ry,rz,kipp=0.):       # Ellipsoid, um x gekippt
    px,py,pz=x-cx,y-cy,z-cz
    if kipp!=0.: c,s=math.cos(kipp),math.sin(kipp); py,pz=py*c-pz*s,py*s+pz*c
    k0=math.sqrt((px/rx)**2+(py/ry)**2+(pz/rz)**2); k1=math.sqrt((px/rx**2)**2+(py/ry**2)**2+(pz/rz**2)**2)
    return k0*(k0-1.)/k1 if k1>1e-9 else -min(rx,ry,rz)
@F
def rumpf(x,y,z):
    d=ell(x,y,z,0.,.232,.062,.098,.108,.090)
    d=smin(d,kegel(x,y,z,0.,.243,.03,0.,.246,-.10,.093,.084),.05)
    d=smin(d,ell(x,y,z,0.,.246,-.120,.090,.088,.082),.05)
    d=smin(d,kegel(x,y,z,0.,.30,.055,0.,.40,.078,.083,.078),.06)
    return d
@F
def vbein(x,y,z):
    d=kegel(x,y,z,.066,.205,.065,.067,.11,.062,.047,.0365)
    d=smin(d,kegel(x,y,z,.067,.11,.062,.068,.045,.070,.036,.033),.02)
    return smin(d,pfote(x,y,z,.069,.093,1.),.018)
@F
def pfote(x,y,z,cx,cz,g):
    d=ell(x,y,z,cx,.025,cz-.006,.034*g,.027*g,.036*g)
    for i in range(4):
        u=(i-1.5); tx=cx+u*.0172*g; tz=cz+(.021-.0045*u*u)*g
        d=smin(d,ell(x,y,z,tx,.0165,tz,.0102*g,.0165*g,.0185*g),.0035)
    return smax(d,-y,.006)
@F
def hbein(x,y,z):
    d=ell(x,y,z,.058,.205,-.120,.043,.084,.068,-.12)
    d=smin(d,kegel(x,y,z,.064,.155,-.115,.066,.098,-.160,.045,.0285),.04)
    d=smin(d,kegel(x,y,z,.066,.098,-.162,.066,.042,-.150,.027,.026),.02)
    return smin(d,pfote(x,y,z,.066,-.135,.92),.018)
@F
def schwanz(x,y,z):
    d=kegel(x,y,z,0.,.292,-.165,0.,.318,-.215,.030,.024)
    d=smin(d,kegel(x,y,z,0.,.318,-.215,0.,.368,-.246,.024,.017),.02)
    return smin(d,kegel(x,y,z,0.,.368,-.246,0.,.420,-.250,.017,.003),.012)
@F
def kopf(x,y,z):
    d=ell(x,y,z,0.,.436,.092,.099,.094,.090)
    d=smin(d,ell(x,y,z,.036,.385,.118,.064,.058,.070),.05)                 # Backen
    d=smin(d,ell(x,y,z,.034,.450,.158,.036,.034,.030),.035)                # Brauen
    d=smin(d,kegel(x,y,z,0.,.385,.165,0.,.382,.232,.050,.034),.045)        # Schnauzenruecken
    d=smin(d,ell(x,y,z,.022,.356,.212,.032,.030,.043),.022)                # Lefzen
    d=smin(d,ell(x,y,z,0.,.336,.180,.046,.021,.058),.025)                  # Kinn
    return d
@F
def nase(x,y,z):
    d=ell(x,y,z,0.,.392,.258,.0275,.0185,.0185)
    d=smin(d,ell(x,y,z,0.,.381,.262,.014,.016,.0145),.012)
    d=smax(d,-ell(x,y,z,.0135,.3835,.2755,.0052,.0060,.0075),.004)
    return d
@F
def koerper(x,y,z):
    x=abs(x); d=rumpf(x,y,z)
    d=smin(d,vbein(x,y,z),.035); d=smin(d,hbein(x,y,z),.040); d=smin(d,schwanz(x,y,z),.022); d=smin(d,kopf(x,y,z),.045)
    return smin(d,nase(x,y,z),.005)
@nb.njit(parallel=True,fastmath=True)
def feld(xs,ys,zs):
    V=np.empty((len(xs),len(ys),len(zs)),np.float32)
    for i in nb.prange(len(xs)):
        for j in range(len(ys)):
            for k in range(len(zs)): V[i,j,k]=koerper(xs[i],ys[j],zs[k])
    return V
def koerpernetz(h=.0035):
    xs=np.arange(0,.13+h,h); ys=np.arange(-.008,.55+h,h); zs=np.arange(-.29,.30+h,h)
    V=feld(xs,ys,zs); v,f,_,_=marching_cubes(V,0.,spacing=(h,h,h)); v=v+[xs[0],ys[0],zs[0]]; v[v[:,0]<1e-6,0]=0
    return v,f[:,::-1]
# Ohr: Umriss in (z,y), Ausschlag x als glatte Flaeche durch Stuetzpunkte
OHR_RAND=np.array([(.126,.485),(.108,.500),(.085,.503),(.060,.492),(.036,.468),(.018,.430),(.022,.402),(.046,.369),(.076,.339),(.100,.329),(.118,.345),(.1255,.384),(.127,.430)])
OHR_X=np.array([(.126,.485,.078),(.108,.500,.074),(.085,.503,.072),(.060,.492,.080),(.036,.468,.112),(.018,.430,.146),(.022,.402,.149),(.046,.369,.143),(.076,.339,.131),(.100,.329,.123),(.118,.345,.115),(.1255,.384,.107),(.127,.430,.100),(.080,.430,.130),(.080,.380,.133),(.09,.47,.100)])
def ohrnetz(h=.003):
    from scipy.interpolate import RBFInterpolator, splprep, splev
    from matplotlib.path import Path
    from scipy.ndimage import distance_transform_edt as edt
    R=np.vstack([OHR_RAND,OHR_RAND[:1]]); tck,_=splprep(R.T,s=0,per=True); rand=np.array(splev(np.linspace(0,1,400),tck)).T
    zs=np.arange(-.01,.155,h); ys=np.arange(.30,.53,h); Z,Y=np.meshgrid(zs,ys,indexing='ij'); g=np.stack([Z.ravel(),Y.ravel()],1)
    drin=Path(rand).contains_points(g).reshape(Z.shape)
    from scipy.spatial import cKDTree
    d2=cKDTree(rand).query(g)[0].reshape(Z.shape); d2=np.where(drin,-d2,d2)
    X=RBFInterpolator(OHR_X[:,:2],OHR_X[:,2],smoothing=1e-5)(g).reshape(Z.shape)
    gz,gy=np.gradient(X,h); n=np.sqrt(1+gz**2+gy**2)
    dick=.0085+.004*np.clip((Y-.44)/.05,0,1)
    xs=np.arange(.03,.19,h); V=np.empty((len(xs),)+Z.shape,np.float32)
    for i,x in enumerate(xs):
        a=np.abs(x-X)/n; e=np.clip(-d2/.016,0,1); t=dick*np.sqrt(np.clip(1-(1-e)**2,0,1)); 
        V[i]=np.where(d2<0,a-t,np.sqrt(a**2+d2**2))
    v,f,_,_=marching_cubes(V,0.,spacing=(h,h,h)); v=v+[xs[0],zs[0],ys[0]]; return v[:,[0,2,1]],f
if __name__=='__main__':
    v,f=koerpernetz(); print(v.shape,f.shape,v.min(0),v.max(0)); v,f=ohrnetz(); print(v.shape,f.shape)
