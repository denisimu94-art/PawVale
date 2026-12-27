# Form mit einstellbaren Werten, damit sie sich an die Umrisse anpassen laesst
import numpy as np, numba as nb, math
from form import smin,smax,kegel,ell
P0=[]; NAM=[]
def p(n,*w):
    NAM.extend([f'{n}{i}' for i in range(len(w))]); P0.extend(w)
p('brust',.232,.062,.098,.108,.090); p('bauch',.243,.03,.246,-.10,.093,.084); p('hinter',.246,-.120,.090,.088,.082); p('hals',.30,.055,.40,.078,.083,.078)          # 0-4,5-10,11-15,16-21
p('vb',.066,.205,.065,.067,.11,.062,.047,.0365,.068,.045,.070,.036,.033)     # 22-34
p('vpf',.069,.093,1.05); p('hb',.058,.205,-.120,.043,.084,.068,.064,.155,-.115,.066,.098,-.160,.045,.0285,.066,.042,-.150,.026)   # 35-37, 38-55
p('hpf',.067,-.135,1.0)   # 56-58
p('schw',.292,-.165,.318,-.215,.368,-.246,.420,-.252,.030,.025,.020,.007)  # 59-70
p('schaed',.436,.092,.088,.094,.090); p('back',.036,.385,.118,.064,.058,.070); p('brau',.034,.450,.158,.036,.034,.030)  # 71-75,76-81,82-87
p('schn',.385,.165,.382,.232,.050,.034); p('lef',.022,.356,.212,.032,.030,.043); p('kinn',.336,.180,.046,.021,.058)  # 88-93,94-99,100-104
p('nas',.392,.258,.0275,.0185,.0185,.381,.262,.014,.016,.0145)  # 105-114
p('schl',.045,.445,.088,.058,.075,.074)  # 115-120
P0=np.array(P0)
F=nb.njit(fastmath=True,inline='always')
@F
def pfote(x,y,z,cx,cz,g):
    d=ell(x,y,z,cx,.025*g,cz-.006,.034*g,.027*g,.036*g)
    for i in range(4):
        u=(i-1.5); d=smin(d,ell(x,y,z,cx+u*.0172*g,.0165*g,cz+(.021-.0045*u*u)*g,.0102*g,.0165*g,.0185*g),.0035)
    return smax(d,-y,.006)
@F
def rumpf(x,y,z,q):
    d=ell(x,y,z,0.,q[0],q[1],q[2],q[3],q[4]); d=smin(d,kegel(x,y,z,0.,q[5],q[6],0.,q[7],q[8],q[9],q[10]),.05); d=smin(d,ell(x,y,z,0.,q[11],q[12],q[13],q[14],q[15]),.05)
    return smin(d,kegel(x,y,z,0.,q[16],q[17],0.,q[18],q[19],q[20],q[21]),.06)
@F
def vbein(x,y,z,q):
    d=kegel(x,y,z,q[22],q[23],q[24],q[25],q[26],q[27],q[28],q[29]); d=smin(d,kegel(x,y,z,q[25],q[26],q[27],q[30],q[31],q[32],q[33],q[34]),.02); return smin(d,pfote(x,y,z,q[35],q[36],q[37]),.018)
@F
def hbein(x,y,z,q):
    d=ell(x,y,z,q[38],q[39],q[40],q[41],q[42],q[43],-.12); d=smin(d,kegel(x,y,z,q[44],q[45],q[46],q[47],q[48],q[49],q[50],q[51]),.04)
    d=smin(d,kegel(x,y,z,q[47],q[48],q[49],q[52],q[53],q[54],q[51],q[55]),.02); return smin(d,pfote(x,y,z,q[56],q[57],q[58]),.018)
@F
def schwanz(x,y,z,q):
    d=kegel(x,y,z,0.,q[59],q[60],0.,q[61],q[62],q[67],q[68]); d=smin(d,kegel(x,y,z,0.,q[61],q[62],0.,q[63],q[64],q[68],q[69]),.02); return smin(d,kegel(x,y,z,0.,q[63],q[64],0.,q[65],q[66],q[69],q[70]),.012)
@F
def kopf(x,y,z,q):
    d=ell(x,y,z,0.,q[71],q[72],q[73],q[74],q[75]); d=smin(d,ell(x,y,z,q[115],q[116],q[117],q[118],q[119],q[120]),.05); d=smin(d,ell(x,y,z,q[76],q[77],q[78],q[79],q[80],q[81]),.05); d=smin(d,ell(x,y,z,q[82],q[83],q[84],q[85],q[86],q[87]),.035)
    d=smin(d,kegel(x,y,z,0.,q[88],q[89],0.,q[90],q[91],q[92],q[93]),.045); d=smin(d,ell(x,y,z,q[94],q[95],q[96],q[97],q[98],q[99]),.034); return smin(d,ell(x,y,z,0.,q[100],q[101],q[102],q[103],q[104]),.035)
@F
def nase(x,y,z,q,loch=True):
    d=ell(x,y,z,0.,q[105],q[106],q[107],q[108],q[109]); d=smin(d,ell(x,y,z,0.,q[110],q[111],q[112],q[113],q[114]),.012)
    if loch: d=smax(d,-ell(x,y,z,q[107]*.48,q[105]-q[108]*.45,q[106]+q[109]*.93,.0052,.0060,.0075),.004)
    return d
@F
def koerper(x,y,z,q):
    x=abs(x); d=rumpf(x,y,z,q); d=smin(d,vbein(x,y,z,q),.035); d=smin(d,hbein(x,y,z,q),.040); d=smin(d,schwanz(x,y,z,q),.022); d=smin(d,kopf(x,y,z,q),.045); return smin(d,nase(x,y,z,q),.009)
@nb.njit(parallel=True,fastmath=True)
def strahlmin(C,D,T0,T1,art,q,n):      # kleinster Abstand entlang jedes Strahls (0 = streift genau)
    o=np.empty(len(D))
    for i in nb.prange(len(D)):
        b=1e9; bt=0.
        for k in range(n):
            t=T0+(T1-T0)*k/(n-1); x,y,z=C[i,0]+D[i,0]*t,C[i,1]+D[i,1]*t,C[i,2]+D[i,2]*t; d=nase(abs(x),y,z,q,False) if art[i]==1 else koerper(x,y,z,q)
            if d<b: b=d; bt=t
        h=(T1-T0)/(n-1)
        for r in range(12):
            h*=.5
            for s in (-1,1):
                t=bt+s*h; x,y,z=C[i,0]+D[i,0]*t,C[i,1]+D[i,1]*t,C[i,2]+D[i,2]*t; d=nase(abs(x),y,z,q,False) if art[i]==1 else koerper(x,y,z,q)
                if d<b: b=d; bt=t
        o[i]=b
    return o
@nb.njit(parallel=True,fastmath=True)
def feld(xs,ys,zs,q):
    V=np.empty((len(xs),len(ys),len(zs)),np.float32)
    for i in nb.prange(len(xs)):
        for j in range(len(ys)):
            for k in range(len(zs)): V[i,j,k]=koerper(xs[i],ys[j],zs[k],q)
    return V
@nb.njit
def punkte(X,q): return np.array([koerper(a[0],a[1],a[2],q) for a in X])
def netz(q,h=.0035):
    from skimage.measure import marching_cubes
    xs=np.arange(0,.16+h,h); ys=np.arange(-.02,.58+h,h); zs=np.arange(-.32,.33+h,h); v,f,_,_=marching_cubes(feld(xs,ys,zs,q),0.,spacing=(h,h,h)); v=v+[xs[0],ys[0],zs[0]]; v[v[:,0]<1e-6,0]=0; return v,f
