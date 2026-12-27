# Knochen, Gewichte, Maul, Zunge, Augenrand, Fellbueschel -> hund/welpe.bin
import pathlib; HUND=str(pathlib.Path(__file__).resolve().parents[2]/'hund')
from schnitt import *; import json, struct
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
Zw=np.load('zwischen.npz'); P,N,U,T=[Zw[k].astype(np.float64) if k!='T' else Zw[k].astype(int) for k in ('P','N','U','T')]; nA=int(Zw['nA']); ma,mo,mn=Zw['ma'],Zw['mo'],Zw['mn']
D=pickle.load(open('stand5.pkl','rb')); a,f,o,g=[D[k] for k in 'afog']; nq,fq=D['nase']; au=D['auge']; tex=cv2.imread('fell.png')[:,:,::-1].astype(float)
# ---- Knochen: Name, Elternteil, Gelenk, Ende (fuer den Abstand)
K=[('becken',-1,(0,.215,-.13),(0,.220,-.06)),('ruecken',0,(0,.222,-.06),(0,.225,.03)),('brust',1,(0,.225,.03),(0,.225,.075)),('hals',2,(0,.262,.060),(0,.325,.075)),('kopf',3,(0,.335,.078),(0,.385,.16)),('kiefer',4,(0,.330,.135),(0,.312,.215)),
('zunge',5,(0,.318,.170),(0,.318,.2)),('zunge2',6,(0,.318,.205),(0,.318,.235)),
('schwanz1',0,(0,.268,-.180),(0,.287,-.220)),('schwanz2',8,(0,.287,-.220),(0,.335,-.248)),('schwanz3',9,(0,.335,-.248),(0,.385,-.255)),
('ohrA',4,(.078,.448,.075),(.118,.41,.072)),('ohrB',11,(.120,.405,.072),(.118,.33,.095)),
('oberarm',2,(.064,.178,.055),(.064,.120,.046)),('unterarm',13,(.064,.118,.046),(.066,.050,.066)),('vpfote',14,(.066,.044,.066),(.066,.015,.100)),
('schenkel',0,(.058,.185,-.115),(.064,.125,-.098)),('schienbein',16,(.064,.122,-.098),(.062,.074,-.160)),('mittelfuss',17,(.062,.074,-.163),(.0645,.046,-.153)),('hpfote',18,(.0645,.040,-.150),(.0645,.014,-.1176))]
NK=[k[0] for k in K]; J=np.array([k[2] for k in K]); EN=np.array([k[3] for k in K])
def seg(P,A,B): d=B-A; t=np.clip(((P-A)@d)/(d@d),0,1); return np.linalg.norm(P-A-t[:,None]*d,axis=1),t
# ---- Waermegewichte auf dem Koerper
lim=[NK.index(n) for n in ('becken','ruecken','brust','hals','kopf','schwanz1','schwanz2','schwanz3','oberarm','unterarm','vpfote','schenkel','schienbein','mittelfuss','hpfote')]
rad={'becken':.075,'ruecken':.075,'brust':.075,'hals':.062,'kopf':.075,'schwanz1':.022,'schwanz2':.017,'schwanz3':.012,'oberarm':.034,'unterarm':.026,'vpfote':.026,'schenkel':.038,'schienbein':.028,'mittelfuss':.024,'hpfote':.026}
DI=np.stack([np.maximum(seg(a,J[i],EN[i])[0]/rad[NK[i]],.05) for i in lim],1)
y,z,x=a[:,1],a[:,2],a[:,0]
aus=lambda n,m:DI.__setitem__((m,lim.index(NK.index(n))),99)
for n in ('schwanz1','schwanz2','schwanz3'): aus(n,(z>-.175)|(y<.235)|((z>-.19)&(y<.25)))
for n in ('kopf',): aus(n,(y<.285)&(z<.13)|(y<.262))
for n in ('oberarm','unterarm','vpfote'): aus(n,(z<-.03)|(y>.215)|(x<.012))
for n in ('schenkel','schienbein','mittelfuss','hpfote'): aus(n,(z>-.02)|(y>.262)|(x<.010))
for n in ('unterarm',): aus(n,y>.14)
for n in ('vpfote','hpfote'): aus(n,y>.065)
for n in ('schienbein',): aus(n,(y>.155))
for n in ('mittelfuss',): aus(n,(y>.10))
for n in ('becken','ruecken','brust','hals'): aus(n,y<.095)
for n in ('becken',): aus(n,z>0)
for n in ('brust','hals'): aus(n,z<-.06)
def kotan(V,F):
    n=len(V); I=[];Jj=[];W=[]
    for k in range(3):
        i,j,l=F[:,k],F[:,(k+1)%3],F[:,(k+2)%3]; u,v=V[i]-V[l],V[j]-V[l]; c=(u*v).sum(1)/(np.linalg.norm(np.cross(u,v),axis=1)+1e-12); c=np.clip(c,.02,8)/2; I+=[i,j];Jj+=[j,i];W+=[c,c]
    A=sp.coo_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(Jj))),shape=(n,n)).tocsr(); return sp.diags(np.asarray(A.sum(1)).ravel())-A
def flaechen(V,F): r=np.zeros(len(V)); q=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)/6; [np.add.at(r,F[:,k],q) for k in range(3)]; return r
# Mund schliessen, damit die Gewichte nicht am Schlitz haengen: doppelte Ecken zusammenlegen
_,ein,zur=np.unique(np.round(a/1e-5).astype(int),axis=0,return_index=True,return_inverse=True); zur=zur.ravel(); av=a[ein]; fv=zur[f]; Dv=DI[ein]
nah=Dv.argmin(1); d=Dv.min(1); Lc=kotan(av,fv); H=flaechen(av,fv)/(d*.032)**2*1.6; Wg=np.zeros((len(av),len(lim))); lu=sl.splu((Lc+sp.diags(H)).tocsc())
for k in range(len(lim)): Wg[:,k]=lu.solve(H*(nah==k))
Wg=np.clip(Wg,0,None)
for n in ('oberarm','unterarm','vpfote','schenkel','schienbein','mittelfuss','hpfote'): Wg[:,lim.index(NK.index(n))]*=st(0,.022,av[:,0])
Wg/=Wg.sum(1,keepdims=True); W=np.zeros((len(a),len(K))); W[:,lim]=Wg[zur]
# ---- Kiefer: Lippen finden
def rand_wege():
    e=np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); fa=np.tile(np.arange(len(f)),3); u,i,c=np.unique(e,axis=0,return_index=True,return_counts=True); r=u[c==1]; fr=fa[i[c==1]]; k=~((a[r][:,:,0]<1e-9).all(1)); r,fr=r[k],fr[k]; nb_={}
    for (p,q),t in zip(r,fr): nb_.setdefault(p,[]).append((q,t)); nb_.setdefault(q,[]).append((p,t))
    return nb_
nb_=rand_wege(); enden=[p for p in nb_ if len(nb_[p])==1]; print('Lippenenden',a[enden].round(3).tolist())
start=enden[0]; weg=[start]; fl=[]; 
while True:
    w=[(q,t) for q,t in nb_[weg[-1]] if len(weg)<2 or q!=weg[-2]]
    if not w: break
    weg.append(w[0][0]); fl.append(w[0][1])
weg=np.array(weg); ecke=int(np.argmin(a[weg][:,2]-a[weg][:,0]*.5)); A1,A2=weg[:ecke+1],weg[ecke:][::-1]
unten=lambda w,t:np.mean([a[f[k]].mean(0)[1]-a[w].mean(0)[1] for k in t])
if unten(A1,fl[:ecke])<unten(A2,fl[ecke:]): UL,OL=A1,A2
else: UL,OL=A2,A1
print('Lippen',len(OL),len(UL),'Ecke',a[weg[ecke]].round(3))
bg=lambda w:(lambda s:s/s[-1])(np.r_[0,np.cumsum(np.linalg.norm(np.diff(a[w],axis=0),axis=1))])
eck=.42; JW=np.full(len(a),np.nan); tO,tU=bg(OL),bg(UL); JW[OL]=eck*st(.72,1,tO); JW[UL]=1-(1-eck)*st(.5,1,tU)
Mz=D['mund']; dm,im_=cKDTree(Mz).query(a); hoch=a[:,1]-Mz[im_][:,1]; frei_=np.isnan(JW)
JW[frei_&((hoch>.014)|(a[:,2]<.118)|(a[:,1]<.268))]=0; JW[frei_&(a[:,2]>.165)&(hoch<-.006)&(a[:,1]<.306)&(a[:,1]>.282)]=1
fest=~np.isnan(JW); L=kotan(a,f); i=np.nonzero(~fest)[0]; e=np.nonzero(fest)[0]; JW[i]=sl.spsolve(L[i][:,i].tocsc(),-L[i][:,e]@JW[e]); JW=np.clip(JW,0,1)
ks=W[:,NK.index('kopf')]+W[:,NK.index('hals')]; W[:,NK.index('kiefer')]=JW*ks; W[:,NK.index('kopf')]*=1-JW; W[:,NK.index('hals')]*=1-JW
# ---- Teile sammeln (halbe Seite): Lage, Normale, uv, Farbe(rgb,a: a=1 eigene Farbe), Gewichte, Mittelteil?
V_=[];N_=[];U_=[];C_=[];W_=[];F_=[];M_=[]; nn=0
def dazu(v,n,u,c,w,t,mitte):
    global nn; V_.append(v);N_.append(n);U_.append(u);C_.append(c);W_.append(w);F_.append(np.asarray(t)+nn);M_.append(np.full(len(v),mitte)); nn+=len(v)
dazu(P[:nA],N[:nA],U[:nA],np.zeros((nA,4)),W[ma],T[(T<nA).all(1)],1)
lo=len(mo); wo=np.zeros((lo,len(K))); ov=o[mo]; k0=st(.436,.456,ov[:,1])*st(.105,.085,ov[:,0]); kB=st(.412,.365,ov[:,1]); wo[:,NK.index('kopf')]=k0; wo[:,NK.index('ohrA')]=(1-k0)*(1-kB); wo[:,NK.index('ohrB')]=(1-k0)*kB
dazu(P[nA:nA+lo],N[nA:nA+lo],U[nA:nA+lo],np.zeros((lo,4)),wo,T[((T>=nA)&(T<nA+lo)).all(1)]-nA,0)
ln=len(mn); wn=np.zeros((ln,len(K))); wn[:,NK.index('kopf')]=1; dazu(P[nA+lo:],N[nA+lo:],U[nA+lo:],np.zeros((ln,4)),wn,T[(T>=nA+lo).all(1)]-nA-lo,1)
Na=normalen(*spiegeln(a,f)[:2])[:len(a)]
# Maulinneres: zwei Blaetter von den Lippen nach hinten
def blatt(weg,t,oben):
    p=a[weg]; n=Na[weg]; s=1 if oben else -1; reihen=[(p,np.array([.13,.075,.07]))]
    r1=p-n*.0028+np.array([0,s*.0016,-.0012]); reihen.append((r1,np.array([.26,.10,.10])))
    tief=np.stack([p[:,0]*.80,.3205+s*(.0135 if oben else .0125)*(1-t**2*.75),np.minimum(p[:,2]-.012,.225)],1); reihen.append((tief,np.array([.50,.19,.19])))
    tief2=np.stack([p[:,0]*.62,.3215+s*.0125*(1-t**2*.6),.150+(p[:,2]-.19)*.45],1); reihen.append((tief2,np.array([.34,.10,.11])))
    hin=np.stack([p[:,0]*.45,np.full(len(p),.3225),np.full(len(p),.142)],1); reihen.append((hin,np.array([.13,.035,.04])))
    v=np.vstack([r[0] for r in reihen]); c=np.vstack([np.tile(r[1],(len(p),1)) for r in reihen]); m=len(p); tr=[]
    for r in range(len(reihen)-1):
        for k in range(m-1): i,j,k2,l=r*m+k,r*m+k+1,(r+1)*m+k,(r+1)*m+k+1; tr+=[[i,j,k2],[j,l,k2]]
    tr=np.array(tr); no_=np.tile([0.,-s,.3],(len(v),1)); fn_=np.cross(v[tr[:,1]]-v[tr[:,0]],v[tr[:,2]]-v[tr[:,0]]); 
    if (fn_[m*2:m*4][:,1]*-s).mean()<0: tr=tr[:,::-1]
    v[np.tile(p[:,0],len(reihen))<1e-9,0]=0; w=np.zeros((len(v),len(K))); jw=np.tile(JW[weg],len(reihen)); hinten=np.repeat([0,0,0,.35,.6],m); 
    zi_=np.repeat([0,0,0,.35,.35],m); st_=np.repeat([0,0,0,.45,1.],m); jw=jw*(1-st_)+zi_*st_; w[:,NK.index('kiefer')]=jw; w[:,NK.index('kopf')]=1-jw; dazu(v,no_,np.zeros((len(v),2)),np.hstack([c,np.ones((len(v),1))]),w,tr,1)
blatt(OL,tO,True); blatt(UL,tU,False)
# Zunge: flacher Lappen mit Mittelrinne, liegt auf dem Kiefer
def zunge():
    nz,nq_=14,9; v=[];c=[];tr=[];w=[]
    for i in range(nz+1):
        t=i/nz; z=.158+.076*t; b=.0225*np.sqrt(max(0,1-max(0,(t-.62)/.38)**2.3))*(.80+.20*min(1,t*3)); h=.0052*(1-.55*max(0,(t-.6)/.4))
        for j in range(nq_+1):
            q_=j/nq_*np.pi; x=np.cos(q_-np.pi/2)*b if j not in(0,nq_) else 0.; yy=np.sin(q_-np.pi/2)*h; ob=yy>0; rinne=.0016*np.exp(-(x/.005)**2) if ob else 0
            v.append([x,.3155+yy-rinne,z]); c.append((np.array([.93,.52,.52])*(1-.28*np.exp(-(x/.0035)**2)*(ob))*(.70+.30*st(0,.5,t))) if ob else np.array([.80,.38,.40])*(.7+.3*t)); s2=st(.40,.85,t); s1=st(.0,.35,t); r=np.zeros(len(K)); r[NK.index('kiefer')]=(1-s1); r[NK.index('zunge')]=s1*(1-s2); r[NK.index('zunge2')]=s1*s2; w.append(r)
    for i in range(nz):
        for j in range(nq_): A_=i*(nq_+1)+j; B_=A_+nq_+1; tr+=[[A_,B_,A_+1],[A_+1,B_,B_+1]]
    v=np.array(v); tr=np.array(tr); n=normalen(v,tr); 
    if n[v[:,1]>.318][:,1].mean()<0: tr=tr[:,::-1]; n=-n
    dazu(v,n,np.zeros((len(v),2)),np.hstack([np.array(c),np.ones((len(v),1))]),np.array(w),tr,1)
zunge()
# ---- Auge: Kugel hinter der Oeffnung, dunkler Lidrand
lidr=[p for p in nb_ if np.linalg.norm(a[p]-au['m'])<.03 and p not in set(weg)]; ring=[lidr[0]]
while True:
    w=[q for q,_ in nb_[ring[-1]] if q not in ring]
    if not w: break
    ring.append(w[0])
ring=np.array(ring); R3=a[ring]; m,n,ax,ay=au['m'],au['n'],au['ax'],au['ay']
def kugelrest(p): z=m-n*p[0]+ax*p[2]+ay*p[3]; return np.r_[np.linalg.norm(R3-z,axis=1)-p[1]-.0011,(p[1]-.0265)*1.5,p[2:]*.3]
kq=least_squares(kugelrest,[.026,.027,0,0]).x; zentrum=m-n*kq[0]+ax*kq[2]+ay*kq[3]; Rk=kq[1]; print('Augapfel R',round(Rk,4),'Zentrum',zentrum.round(4),'Rest mm',(np.abs(kugelrest(kq)[:len(R3)]).max()*1000).round(2),'Vorwoelbung mm',round((np.linalg.norm(m-zentrum)-Rk)*1000,2),'Lidring',len(ring))
q2=R3-zentrum; q2/=np.linalg.norm(q2,axis=1,keepdims=True); ev=(R3-R3.mean(0))@ay; eh=(R3-R3.mean(0))@ax; br=.0008+.0021*st(-.002,.012,ev); inn=[]
for p,b in zip(R3,br): r=R3.mean(0)-p; r/=np.linalg.norm(r); s=p+r*b; s=zentrum+(s-zentrum)/np.linalg.norm(s-zentrum)*(Rk+.00025); inn.append(s)
v=np.vstack([R3+Na[ring]*.0002,np.array(inn)]); k=len(ring); tr=[]; 
for i in range(k): j=(i+1)%k; tr+=[[i,j,k+i],[j,k+j,k+i]]
tr=np.array(tr); fn_=np.cross(v[tr[:,1]]-v[tr[:,0]],v[tr[:,2]]-v[tr[:,0]]); 
if (fn_@n).mean()<0: tr=tr[:,::-1]
w=np.zeros((2*k,len(K))); w[:,NK.index('kopf')]=1; dazu(v,np.tile(n,(2*k,1)),np.zeros((2*k,2)),np.tile([.12,.07,.055,.945],(2*k,1)),w,tr,0)
# ---- Fellbueschel: kleine flache Spitzen, Farbe kommt aus dem Fell an der Wurzel
rng=np.random.default_rng(5); from fell import wuchs
VB=P[:nA]; TB=T[(T<nA).all(1)]; ar=np.linalg.norm(np.cross(VB[TB[:,1]]-VB[TB[:,0]],VB[TB[:,2]]-VB[TB[:,0]]),axis=1); ce=VB[TB].mean(1)
def dichte(p):
    x,y,z=p[:,0],p[:,1],p[:,2]; d=np.zeros(len(p)); 
    d+=2.6*st(.085,.10,z)*st(.13,.15,y)*st(.270,.250,y)*st(.078,.055,x)                       # Brustlatz
    d+=.0*st(.03,.07,z)*st(.225,.245,y)*st(.33,.30,y)*st(.05,.07,x)*st(.15,.12,z)            # Hals
    d+=.0*st(.035,.015,z)*st(-.02,.0,z)*st(.105,.12,y)*st(.17,.15,y)*st(.05,.07,x)           # Ellbogen
    d+=.0*st(-.16,-.175,z)*st(.10,.12,y)*st(.2,.17,y)*st(.03,.05,x)                          # Hosen
    d+=.0*st(-.205,-.215,z)*st(.255,.27,y)*st(-.235,-.245,z)                                                   # Rute
    d+=.0*st(.462,.474,y)                                                                     # Scheitel
    d+=1.3*st(.300,.315,y)*st(.37,.35,y)*st(.075,.083,x)*st(.13,.11,z)*st(.05,.07,z)          # Backe hinterm Ohr
    return d
gw=ar*dichte(ce); ANZ=104; wahl=rng.choice(len(TB),ANZ,p=gw/gw.sum()); bv=[];bn=[];bu=[];bc=[];bw=[];bt=[]
for q_,ti in enumerate(wahl):
    b=rng.dirichlet([1,1,1]); t=TB[ti]; p=(VB[t]*b[:,None]).sum(0); n_=(N[:nA][t]*b[:,None]).sum(0); n_/=np.linalg.norm(n_); uv=(U[:nA][t]*b[:,None]).sum(0); wg=(W[ma][t]*b[:,None]).sum(0)
    r=wuchs(p[None],n_[None],np.array([False]))[0]; brust=p[2]>.085 and p[1]<.285; rute=p[2]<-.2; s=np.cross(n_,r); r=r+s*rng.normal(0,.22); r/=np.linalg.norm(r); s=np.cross(n_,r)
    l=(.021 if brust else .016 if not rute else .017)*rng.uniform(.75,1.15); br_=l*(.30 if brust else .26); lift=.07 if not rute else .10
    if p[1]>.46: l*=.55; br_*=.7
    pt=[p-n_*.0022-s*br_*.5,p-n_*.0022+s*br_*.5,p+r*l*.45-s*br_*.55+n_*(.0012+l*lift*.4),p+r*l*.45+s*br_*.55+n_*(.0012+l*lift*.4),p+r*l+n_*l*lift+s*rng.normal(0,.1)*l,p+r*l*.42+n_*(.0032+l*lift*.4)]
    e_=len(bv); bv+=pt; hf=[-.01,-.01,.04,.04,.09,.06]; bn+=[n_]*6; bu+=[uv]*6; bc+=[[.5+h,.5+h,.5+h,.5] for h in hf]; bw+=[wg]*6; bt+=[[e_,e_+5,e_+2],[e_,e_+1,e_+5],[e_+1,e_+3,e_+5],[e_+2,e_+5,e_+4],[e_+5,e_+3,e_+4],[e_+2,e_+4,e_],[e_+4,e_+3,e_+1],[e_,e_+4,e_+1]]
bt=np.array(bt); bv=np.array(bv); bn=np.array(bn); fn_=np.cross(bv[bt[:,1]]-bv[bt[:,0]],bv[bt[:,2]]-bv[bt[:,0]]); obn=np.array([k%8<5 for k in range(len(bt))]); sg=np.sign((fn_*bn[bt[:,0]]).sum(1)); dreh_=np.where(obn,sg<0,sg>0); bt[dreh_]=bt[dreh_][:,::-1]
dazu(bv,bn,np.array(bu),np.array(bc),np.array(bw),bt,0)
# ---- Pfotenballen (ballen.py); Alpha .915 = eigene Farbe, die nie ausgeblendet wird
import ballen; from pfote import S_PF,T_PF
for S_,O_ in ((1.,np.zeros(3)),(S_PF,T_PF)):
    v_,n_,c_,w_,t_=ballen.bauen(P[:nA],N[:nA],W[ma],T[(T<nA).all(1)],S_,O_); print('Ballen',len(v_),len(t_),'tiefster Punkt mm',(v_[:,1].min()*1000).round(1)); dazu(v_,n_,np.zeros((len(v_),2)),np.hstack([c_,np.full((len(v_),1),.915)]),w_,t_,0)
# ---- zusammen, auf 4 Gewichte kuerzen, packen
V=np.vstack(V_);Nn=np.vstack(N_);UU=np.vstack(U_);C=np.vstack(C_);WW=np.vstack(W_);F=np.vstack(F_);MM=np.concatenate(M_)
idx=np.argsort(-WW,1)[:,:4]; wv=np.take_along_axis(WW,idx,1); wv/=wv.sum(1,keepdims=True); wi=np.round(wv*255).astype(int); wi[:,0]+=255-wi.sum(1)
V=V.copy(); V[(np.abs(V[:,0])<2e-5)&(MM>0),0]=0
mn_,mx_=V.min(0),V.max(0); q16=np.round((V-mn_)/(mx_-mn_)*65535).astype('<u2'); n8=np.clip(np.round(Nn/np.linalg.norm(Nn,axis=1,keepdims=True)*127),-127,127).astype('i1'); u16=np.round(np.clip(UU,0,1)*65535).astype('<u2'); c8=np.round(np.clip(C,0,1)*255).astype('u1')
teile=[q16.tobytes(),u16.tobytes(),F.astype('<u2').tobytes(),n8.tobytes(),c8.tobytes(),idx.astype('u1').tobytes(),wi.astype('u1').tobytes()]
_d=np.linalg.norm(P[:nA]-m,axis=1); _k=(_d>.024)&(_d<.032)&(((P[:nA]-m)@ay)>-.03); FA=np.median(tex[(U[:nA][_k,1]*len(tex)).astype(int).clip(0,len(tex)-1),(U[:nA][_k,0]*len(tex)).astype(int).clip(0,len(tex)-1)],axis=0)/255
meta=dict(n=len(V),t=len(F),mn=mn_.round(6).tolist(),mx=mx_.round(6).tolist(),knochen=[[k[0],k[1],[round(float(x),5) for x in k[2]]] for k in K],auge=dict(z=zentrum.round(5).tolist(),r=round(float(Rk),5),n=n.round(4).tolist(),ax=ax.round(4).tolist(),ay=ay.round(4).tolist(),lid=[round(float(x),3) for x in FA]))
kopf_=json.dumps(meta,separators=(',',':')).encode(); kopf_+=b' '*((4-len(kopf_)%4)%4); import os; os.makedirs(HUND,exist_ok=True)
open(HUND+'/welpe.bin','wb').write(struct.pack('<I',len(kopf_))+kopf_+b''.join(teile)); cv2.imwrite(HUND+'/fell.webp',cv2.imread('fell.png'),[cv2.IMWRITE_WEBP_QUALITY,90])
print('halbe Seite',len(V),'Ecken',len(F),'Dreiecke -> ganz',2*len(F)); print({n_:os.path.getsize(HUND+'/'+n_) for n_ in os.listdir(HUND)},'Lidfarbe',FA.round(2))
