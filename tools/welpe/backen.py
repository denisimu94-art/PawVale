# Fell: die Zielbilder werden auf das Netz projiziert, verrechnet und Luecken ergaenzt
from schnitt import *; import xatlas, numba as nb, sys
from maske import im,X0
kp=cv2.imread('kopf.jpg'); D=pickle.load(open('stand4.pkl','rb')); a,f,o,g,q,c=[D[k] for k in 'afogqc']; S=sicht(c); TEX=1536
A,FA,herA,sgA=spiegeln(a,f); O,GO,_,_=spiegeln(o,g,False); NA_=normalen(A,FA)[:len(a)]; NO_=normalen(O,GO)[:len(o)]
nn_,fn_=D['nase']; NQ,FQ,_,_=spiegeln(nn_,fn_); NN_=normalen(NQ,FQ)[:len(nn_)]; G=np.vstack([A,O,NQ]); FG=np.vstack([FA,GO+len(A),FQ+len(A)+len(O)])
# ---- Abwicklung
def uv():
    at=xatlas.Atlas(); at.add_mesh(a.astype(np.float32),f.astype(np.uint32),NA_.astype(np.float32)); at.add_mesh(o.astype(np.float32),g.astype(np.uint32),NO_.astype(np.float32))
    at.add_mesh(nn_.astype(np.float32),fn_.astype(np.uint32),NN_.astype(np.float32)); co=xatlas.ChartOptions(); co.max_iterations=4; co.normal_deviation_weight=1.2; co.max_cost=6; po=xatlas.PackOptions(); po.resolution=TEX; po.padding=5; po.bilinear=True; po.bruteForce=False; at.generate(co,po)
    print('Atlas',at.width,at.height,'Inseln',at.chart_count,'Nutzung',round(at.utilization,2)); W_=max(at.width,at.height); r=[]
    for k in range(3): m,i,u=at.get_mesh(k); r.append((m.astype(int),i.astype(int),u*np.array([at.width,at.height])/W_))
    return r
_t=np.clip((.362-o[:,1])/.041,0,1.05); o=o.copy(); o[:,1]-=.0095*_t**2; o[:,0]+=.0005*_t**2; O,GO,_,_=spiegeln(o,g,False); NO_=normalen(O,GO)[:len(o)]; G=np.vstack([A,O,NQ]); D['o']=o; pickle.dump(D,open('stand5.pkl','wb'))
(ma,fa,ua),(mo,fo,uo),(mn,fn,un)=uv(); nA=len(ma)
P=np.vstack([a[ma],o[mo],nn_[mn]]); N=np.vstack([NA_[ma],NO_[mo],NN_[mn]]); U=np.vstack([ua,uo,un]); T=np.vstack([fa,fo+nA,fn+nA+len(mo)])
@nb.njit(fastmath=True)
def uvraster(U,T,n):
    fi=np.full((n,n),-1,np.int32); bc=np.zeros((n,n,2),np.float32)
    for t in range(len(T)):
        i,j,k=T[t]; x0,y0=U[i]*n; x1,y1=U[j]*n; x2,y2=U[k]*n; d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-9: continue
        for y in range(max(0,int(min(y0,y1,y2))-1),min(n-1,int(max(y0,y1,y2))+1)+1):
            for x in range(max(0,int(min(x0,x1,x2))-1),min(n-1,int(max(x0,x1,x2))+1)+1):
                px,py=x+.5,y+.5; u=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d; v=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d
                if u>=-1e-4 and v>=-1e-4 and u+v<=1.0001: fi[y,x]=t; bc[y,x,0]=u; bc[y,x,1]=v
    return fi,bc
fi,bc=uvraster(U.astype(np.float64),T.astype(np.int64),TEX); M=fi>=0; print('Texel',M.sum()); 
pos=attr(P,T,fi,bc)[M].astype(np.float64); nor=attr(N,T,fi,bc)[M]; nor/=np.linalg.norm(nor,axis=1,keepdims=True); istohr=(fi[M]>=len(fa))&(fi[M]<len(fa)+len(fo)); istnase=fi[M]>=len(fa)+len(fo)
# ---- Verzerrung je Nahaufnahme: Auge, Mund auf ihre gezeichnete Stelle ziehen
Mu=D['mund']; au=D['auge']; E3=au['m']+au['U'][:,:1]*au['ax']+au['U'][:,1:]*au['ay']; E3=G[cKDTree(G[:len(a)]).query(E3)[1]]
def pr(i,X): (k,cx,cy)=S[i][:3]; return proj(X,k,cx,cy)
def naechste(Pp,K,zu):    # Punkte -> naechster Punkt auf gezeichneter Kurve
    Q=dicht(K,.7,zu); d,j=cKDTree(Q).query(Pp); return Q[j]
VERZ={}
for j in range(3):
    p=[];z=[]
    e=pr(5+j,E3); K=lokal(j,'augeL'); m0,m1=e.mean(0),dicht(K,1,True).mean(0); s=(K.std(0)/e.std(0)); e2=(e-m0)*s+m1; p.append(e); z.append(naechste(e2,K,True))
    m=pr(5+j,Mu[::3]); K=lokal(j,'mundL'); 
    b=bogen(K,len(m)); n_=naechste(m,K,False); z.append(n_ if j!=1 else n_); p.append(m)
    p=np.vstack(p); z=np.vstack(z); VERZ[5+j]=(p,z-p); print('Verzug',j,np.abs(z-p).mean(0).round(1),'max',np.abs(z-p).max().round(1))
@nb.njit(parallel=True,fastmath=True)
def verziehen(X,p,d,sig):
    o=X.copy()
    for i in nb.prange(len(X)):
        w0=0.;a=0.;b=0.;mx=0.
        for k in range(len(p)):
            r=((X[i,0]-p[k,0])**2+(X[i,1]-p[k,1])**2)
            if r<2500*4: w=1/(r+4.); w0+=w; a+=w*d[k,0]; b+=w*d[k,1]; mx=max(mx,math.exp(-r/(2*sig*sig)))
        if w0>0: o[i,0]+=a/w0*mx; o[i,1]+=b/w0*mx
    return o
import math
# ---- Farben und Gewichte je Ansicht
from scipy.ndimage import map_coordinates, distance_transform_edt as edt
def glatt(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
F_=[];W_=[]
kopfig=glatt(.26,.30,pos[:,1]+(pos[:,2]-.08)*.35)*glatt(-.03,.02,pos[:,2]); kopfig[istohr]=1
for i in range(8):
    k,cx,cy,w,h=S[i]; bild_=(im[:,X0[i]:X0[i]+515] if i<5 else kp[int(KOPF[i-5]['mitte'][1])-302:int(KOPF[i-5]['mitte'][1])+302,int(KOPF[i-5]['mitte'][0])-403:int(KOPF[i-5]['mitte'][0])+403]).astype(np.float32)
    zb,fz,_=raster(G,FG,k,w,h,cx,cy); mz=fz>=0; zz=np.where(mz,zb,9)
    kante=(cv2.dilate(zz,np.ones((3,3)))-cv2.erode(zz,np.ones((3,3))))>.012; rand_=edt(~(kante|~mz))
    if i<5: rand_=np.minimum(rand_,edt(MA[i]))
    else: rand_=np.minimum(rand_,np.minimum.reduce(np.meshgrid(np.minimum(np.arange(w),w-1-np.arange(w)),np.minimum(np.arange(h),h-1-np.arange(h))))*.4-2)
    pp=proj(pos,k,cx,cy); tief=np.linalg.norm(0*pos,axis=1); f_,C,R=k; tief=-((pos-C)@R[2]); u,v=pp[:,0]-.5,pp[:,1]-.5; ok=(u>1)&(v>1)&(u<w-2)&(v<h-2)
    zs=map_coordinates(zz,[v,u],order=0,mode='nearest'); sichtb=ok&(tief<zs+.006); d=C-pos; d/=np.linalg.norm(d,axis=1,keepdims=True); nv=(nor*d).sum(1)
    rr=map_coordinates(rand_.astype(np.float32),[v,u],order=1,mode='nearest'); px=(1. if i<5 else 2.2)
    wg=np.where(sichtb,np.clip(nv,0,1)**2.2*glatt(.12,.36,nv)*glatt(1.6*px,6*px,rr),0)
    if i>=5: q2=verziehen(pp,VERZ[i][0],VERZ[i][1],22.); u,v=q2[:,0]-.5,q2[:,1]-.5
    if i>=5: wg=wg*(1.2+5*kopfig)*(1 if i!=5 else 1.0)
    else: wg=wg*(1-kopfig*.93)
    F_.append(np.stack([map_coordinates(bild_[:,:,b],[v,u],order=1,mode='nearest') for b in range(3)],1)); W_.append(wg)
F_=np.array(F_); W_=np.array(W_)
# Nase: nur dunkel, wo sie von vorn gesehen wirklich Nase ist
p0=pr(5,pos); K=lokal(0,'nase'); mk=np.zeros((604,806),np.uint8); cv2.fillPoly(mk,[np.round(dicht(K,2,True)*8).astype(np.int32)],1,shift=3); sdn=map_coordinates((edt(mk==0)-edt(mk>0)).astype(np.float32),[p0[:,1],p0[:,0]],order=1,mode='nearest')
nahn=(pos[:,2]>.19)&(pos[:,1]>.318)&(np.abs(pos[:,0])<.05)&~istohr&~istnase
for i in range(8):
    hell=F_[i]@np.array([.11,.59,.3]); 
    W_[i][istnase&(hell>88)]=0; rb=F_[i][:,2]-F_[i][:,0]; W_[i][(istohr|(pos[:,1]>.415))&~istnase&((rb<64)|(hell<120))]=0; W_[i][istohr&(rb<84)&(pos[:,1]<.43)]=0; W_[i][~istohr&~istnase&(pos[:,2]<-.195)&(pos[:,1]>.238)]*=(1. if i==2 else 0.); W_[i][nahn&(hell<135)&(pos[:,1]>.336)&(np.abs(pos[:,0])>.004)]=0
    if i<5: W_[i][nahn|istnase]*=.03
# ---- Helligkeit der Ansichten angleichen
A_=[];b_=[]; ref=[1,5,6]
for x in range(8):
    for y in range(x+1,8):
        m=(W_[x]>.15)&(W_[y]>.15)&(F_[x].max(1)>90)&(F_[y].max(1)>90)
        if m.sum()>800: r=np.log(F_[x][m].mean(0)/F_[y][m].mean(0)); z=np.zeros(8); z[x]=1; z[y]=-1; w=min(1,np.sqrt(m.sum()/2e4)); A_.append(z*w); b_.append(-r*w)
for x in range(8): z=np.zeros(8); z[x]=(1.5 if x in ref else .25); A_.append(z); b_.append(np.zeros(3))
gain=np.exp(np.linalg.lstsq(np.array(A_),np.array(b_),rcond=None)[0]); print('Angleich',gain.mean(1).round(3)); F_=F_*gain[:,None]
np.savez('zwischen.npz',F=F_.astype(np.float32),W=W_.astype(np.float32),pos=pos,nor=nor,istohr=istohr,M=M,P=P,N=N,U=U,T=T,ma=ma,mo=mo,mn=mn,istnase=istnase,nA=nA,fi=fi)
