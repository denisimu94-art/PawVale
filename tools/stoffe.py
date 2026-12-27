# Malt die Oberflächen (nahtlos kachelbar) nach stoffe/*.webp. Fast weiß, im Spiel mit der Farbe malgenommen; hell = hoch (Relief).
# pip install numpy numba opencv-python   ->   python3 tools/stoffe.py [vorschau.jpg]
import sys, math, pathlib, numpy as np, numba as nb, cv2
ZIEL=pathlib.Path(__file__).resolve().parents[1]/'stoffe'; ZIEL.mkdir(exist_ok=True)
@nb.njit(fastmath=True)
def h2(i,j,s): 
    n=(i*374761393+j*668265263+s*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
@nb.njit(fastmath=True)
def rau(x,y,px,py,s):                      # weiches Rauschen, wiederholt sich nach px, py
    i,j=math.floor(x),math.floor(y); u,v=x-i,y-j; u=u*u*(3-2*u); v=v*v*(3-2*v)
    return (h2(i%px,j%py,s)*(1-u)+h2((i+1)%px,j%py,s)*u)*(1-v)+(h2(i%px,(j+1)%py,s)*(1-u)+h2((i+1)%px,(j+1)%py,s)*u)*v
@nb.njit(parallel=True,fastmath=True)
def feld(h,w,px,py,s,okt=1):
    o=np.zeros((h,w),np.float32)
    for y in nb.prange(h):
        for x in range(w):
            a=1.; g=0.; q=0.
            for k in range(okt): f=1<<k; q+=a*rau(x/w*px*f,y/h*py*f,px*f,py*f,s+k); g+=a; a*=.5
            o[y,x]=q/g
    return o
glatt=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def farbe(hell,ton): return np.clip(1-(1-hell)[...,None]*np.array(ton,np.float32),0,1.0)      # je dunkler, desto wärmer
def raus(n,rgb,q=88): cv2.imwrite(str(ZIEL/(n+'.webp')),(np.clip(rgb,0,1)[:,:,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]); return rgb
R=np.random.default_rng(11)

def holz(w=1024,h=512):                    # Maserung läuft waagrecht: Jahresringe, Äste, Poren
    u,v=np.meshgrid(np.arange(w)/w,np.arange(h)/h); vv=v.copy(); ast=np.zeros((h,w),np.float32); kern=np.zeros((h,w),np.float32)
    for (x,y,g) in ((.21,.30,1.),(.68,.74,.8),(.88,.16,.5)):
        dx=((u-x+.5)%1-.5)/(.085*g); dy=((v-y+.5)%1-.5)/(.052*g); d=np.sqrt(dx*dx+dy*dy); vv+=np.sign(dy)*.052*g*np.exp(-d*.95)*(1-np.exp(-d*1.6)); ast=np.maximum(ast,np.exp(-(d*1.15)**2)); kern+=(.5+.5*np.cos(d*13))*np.exp(-(d*1.05)**2)*.6
    r=vv*24+3.4*feld(h,w,2,3,1,2)+.9*feld(h,w,5,7,5,2); p=r%1; j=np.floor(r).astype(int); jahr=R.uniform(.25,1.,400)[j%24+(j//24)*0]; spaet=(glatt(.10,.78,p)**1.5*(1-glatt(.80,1.,p))); stark=jahr*(.55+.6*feld(h,w,3,9,9,1))
    faser=feld(h,w,14,170,21,2); poren=glatt(.70,.86,feld(h,w,30,230,31,1))*glatt(.35,.7,feld(h,w,9,40,33,1)); breit=feld(h,w,3,8,41,2)
    dunkel=.44*spaet*stark+.20*(faser-.32)+.20*poren+.22*(breit-.38)+.30*ast+.24*kern
    return raus('holz',farbe(1.0-np.clip(dunkel,0,.8),[.78,1.0,1.16]),86)
def leinen(n=512,f=56,kn=.0,name='leinen',ton=(.74,1.,1.22)):       # Leinwandbindung, Fäden unterschiedlich dick, mit Noppen
    y,x=np.mgrid[0:n,0:n].astype(np.float32); y+=.9*(feld(n,n,7,7,3,2)-.5)*n/f; x+=.9*(feld(n,n,7,7,4,2)-.5)*n/f; k=n/f; i=np.floor(x/k).astype(int)%f; j=np.floor(y/k).astype(int)%f; fx=(x/k)%1-.5; fy=(y/k)%1-.5
    ka=R.normal(0,1,f); sa=R.normal(0,1,f); ober=((i+j)%2)==0
    kette=np.sqrt(np.clip(1-(fx*2/(1.16+.09*ka[i]))**2,0,1))*(.55+.45*np.cos(fy*math.pi)); schuss=np.sqrt(np.clip(1-(fy*2/(1.16+.09*sa[j]))**2,0,1))*(.55+.45*np.cos(fx*math.pi)); h=np.where(ober,np.maximum(kette,.42*schuss),np.maximum(schuss,.42*kette))
    faden=np.where(ober,ka[i],sa[j]); dreh=np.where(ober,np.sin((y*1.0+x*.8)*1.55),np.sin((x*1.0+y*.8)*1.55))
    nopp=np.where(ober,glatt(.80,.95,feld(n,n,f,9,51,1)),glatt(.80,.95,feld(n,n,9,f,52,1))); meso=feld(n,n,3,3,61,3)
    hell=.50+.45*h+.035*faden+.030*dreh+.07*nopp+.15*(meso-.5); return raus(name,farbe(np.clip(hell,.3,1),ton),84)
def flor(n=512,z=60):                      # Teppich: kleine Wollbüschel in lockeren Reihen
    y,x=np.mgrid[0:n,0:n].astype(np.float32)/n*z; best=np.full((n,n),9.,np.float32); ton=np.zeros((n,n),np.float32); rx=R.uniform(-.34,.34,(z,z)); ry=R.uniform(-.34,.34,(z,z)); rt=R.normal(0,1,(z,z)); w_=R.uniform(0,3.14,(z,z))
    for a in (-1,0,1):
        for b in (-1,0,1):
            i=(np.floor(x).astype(int)+a); j=(np.floor(y).astype(int)+b); I,J=i%z,j%z; dx=x-(i+.5+rx[J,I]); dy=y-(j+.5+ry[J,I]); c,s=np.cos(w_[J,I]),np.sin(w_[J,I]); d=np.hypot((dx*c+dy*s)*.82,(-dx*s+dy*c)*1.18); m=d<best; best=np.where(m,d,best); ton=np.where(m,rt[J,I],ton)
    hell=1.0-.27*glatt(.22,.92,best)+.040*ton+.06*(feld(n,n,140,140,71,1)-.5)+.10*(feld(n,n,4,4,72,2)-.5)-.05; return raus('flor',farbe(np.clip(hell,.25,1),[.88,1.,1.1]),82)
def korb(n=512,f=16):                      # Flechtwerk aus je drei Weidenruten
    y,x=np.mgrid[0:n,0:n].astype(np.float32); k=n/f; i=(x//k).astype(int); j=(y//k).astype(int); fx=(x/k)%1; fy=(y/k)%1; ob=((i+j)%2)==0; quer=np.where(ob,fy,fx); laengs=np.where(ob,fx,fy); r=np.floor(quer*3).astype(int); q=(quer*3)%1-.5
    rute=np.sqrt(np.clip(1-(q*2.05)**2,0,1))*(.45+.55*np.sin(np.clip(laengs*1.04-.02,0,1)*math.pi)**.55); t=R.normal(0,1,(f,f,3))[j,i,r]; fas=np.where(ob,feld(n,n,20,220,81,1),feld(n,n,220,20,82,1))
    hell=.30+.68*rute+.045*t+.11*(fas-.5); return raus('korb',farbe(np.clip(hell,.12,1),[.80,1.,1.25]),84)
def putz(n=768):                           # Kalkputz: weiche Kellenzüge mit feinen Graten
    g=np.zeros((n*3,n*3),np.float32)
    for _ in range(260):
        x,y=R.uniform(n*.0,n*1.,2); a=R.uniform(0,math.pi); l,b=R.uniform(50,150),R.uniform(16,46); p=np.zeros((int(2*b)+1,int(2*l)+1),np.float32); yy,xx=np.mgrid[-1:1:p.shape[0]*1j,-1:1:p.shape[1]*1j]; p=(np.clip(1-xx**2-yy**2,0,1)**.6*(yy*.75+.25)*np.sign(R.uniform(-1,1))).astype(np.float32)
        M=cv2.getRotationMatrix2D((l,b),math.degrees(a),1); q=int(l+b)*2; M[0,2]+=q/2-l; M[1,2]+=q/2-b; p=cv2.warpAffine(p,M,(q,q))
        for ox in (0,n,2*n):
            for oy in (0,n,2*n):
                X,Y=int(x+ox-q/2),int(y+oy-q/2); x0,y0,x1,y1=max(X,0),max(Y,0),min(X+q,3*n),min(Y+q,3*n)
                if x1>x0 and y1>y0: g[y0:y1,x0:x1]+=p[y0-Y:y1-Y,x0-X:x1-X]*.5
    g=g[n:2*n,n:2*n]; g=g/g.std(); fb=feld(n,n,5,5,91,5)-.5; korn=feld(n,n,190,190,92,2)-.5; H=.55*g+2.6*fb+.5*korn; H=np.tile(H,(3,3)); H=cv2.GaussianBlur(H,(0,0),1.1); d=(np.roll(H,2,0)-np.roll(H,-2,0))*.55+(np.roll(H,2,1)-np.roll(H,-2,1))*.35; d=d[n:2*n,n:2*n]
    hell=.95-.060*np.tanh(d*1.5)+.055*fb*1.2+.012*np.tanh(g); return raus('putz',farbe(np.clip(hell,.6,1),[.80,1.,1.2]),84)
def paneel(n=512):                         # gestrichene Holzpaneele: Fuge, Rundstab, durchscheinende Maserung, Pinselspuren
    v,u=np.meshgrid(np.arange(n)/n,np.arange(n)/n,indexing='ij'); p=(u*4)%1; i=np.floor(u*4).astype(int)
    fuge=np.exp(-((p-.0)/.030)**2)+np.exp(-((p-1.)/.030)**2); stab=np.exp(-((p-.115)/.012)**2)*.6; rund_=np.exp(-((p-.072)/.026)**2)
    m=feld(n,n,150,5,101,2); a=feld(n,n,44,4,102,2); pi=feld(n,n,260,9,103,1); br=np.array([-.02,.025,-.01,.015])[i]
    hell=.90+.09*rund_-.62*fuge-.26*stab+br+.13*(m-.5)+.10*(a-.5)+.07*(pi-.5); return raus('paneel',farbe(np.clip(hell,.12,1),[1.02,.98,1.06]),84)
B=dict(holz=holz(),leinen=leinen(),flor=flor(),korb=korb(),putz=putz(),paneel=paneel())
if len(sys.argv)>1:
    t=[(np.array(f,np.float32)/255) for f in ((191,134,80),(238,228,211),(236,174,147),(217,174,120),(247,236,217),(157,181,146))]; z=[]
    for (k,b),f in zip(B.items(),t): z.append(cv2.resize((np.clip(np.tile(b,(2,2,1))[:620,:620]*f,0,1)*255).astype(np.uint8),(620,620)))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(z[:3]),np.hstack(z[3:])])[:,:,::-1],[1,88])
