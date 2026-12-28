from haar import *; from straehnen import S; from zeig import *
from scipy.ndimage import distance_transform_edt as edt
HAAR=(46.,77,132)      # matte Grundfarbe (BGR)
KS=np.array([28,48,92.])      # dunkles Haar innen (BGR)
def rund(a3,b3,ab,bb,nt,breit,ende_=0):      # Ende rund statt spitz; Zeilen am Ende dichter. breit: 0 = schmale weiche Spitze (Pony), 1 = breiter Bogen (unten)
    n=200; g=np.linspace(0,1,n); m=np.linspace(0,1,len(a3)); a3,b3,ab,bb=[np.stack([np.interp(g,m,q[:,j]) for j in range(q.shape[1])],1) for q in (a3,b3,ab,bb)]
    c=(a3+b3)/2; w=np.linalg.norm(b3-a3,axis=1)/2; s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; wm=float(w[n//2:].max()); R=np.clip((.24+.50*breit)*wm,6,40); L=s[-1]; j=n//2+int(np.argmax(w[n//2:]))
    while j<n-1 and w[j]>R: j+=1
    ende=L if j>=n-1 else s[j]+(L-s[j])*(ende_ if ende_ else .80 if breit else .72); s0=max(ende-R*(1.75 if breit else 1.5),s[n//2]); W=np.where(s<s0,np.where(s>s[j],np.maximum(w,R*(1-.10*np.clip((s-s[j])/max(s0-s[j],1),0,1))),w),0); w0=float(np.interp(s0,s,W-(s>=s0)*0)) or R; w0=float(W[s<s0][-1])
    zi=np.r_[np.linspace(0,s0,nt-6,endpoint=False),s0+(ende-s0)*np.array([0,.3,.56,.78,.93,1.])]; I=lambda q:np.stack([np.interp(zi,s,q[:,k]) for k in range(q.shape[1])],1); k=np.clip(1-((zi-s0)/(ende-s0)).clip(0,1)**1.75,0,1)**.62; wz=np.interp(zi,s,w); f=np.where(zi>=s0,w0*k,np.interp(zi,s[s<s0],W[s<s0]))/np.maximum(wz,1e-6)
    A,B_,P,Q_=I(a3),I(b3),I(ab),I(bb); C=(A+B_)/2; D=(P+Q_)/2; d3=(B_-A)/np.maximum(2*wz,1e-6)[:,None]; gut=wz>.35*w0; ix=np.maximum.accumulate(np.where(gut,np.arange(len(wz)),0)); d3=d3[ix]; hw=(f*wz)[:,None]; g2=np.minimum(f,1)[:,None]; return C-d3*hw,C+d3*hw,D+(P-D)*g2,D+(Q_-D)*g2,k,zi/zi[-1]
def straehne(nm,nt=0,ns=6,sp=1):
    nt=nt or (19 if nm[0] in 'HD' else 16)
    si,A,B,lage,wo,sch,_=S[nm]; a=aus_bild(si,A); b=aus_bild(si,B); a2=np.array(A,float); b2=np.array(B,float); f=1.
    a3=zug(a,nt); b3=zug(b,nt); ab=zug(np.c_[a2,0*a2[:,:1]],nt)[:,:2]; bb=zug(np.c_[b2,0*b2[:,:1]],nt)[:,:2]
    if nm=='P6': a3=zug(aus_bild(S['P5'][0],S['P5'][2]),nt); b3=zug(aus_bild(S['B1'][0],S['B1'][1])+np.array([0,0,-14.]),nt); a3=zug(huelle(a3+np.array([-10.,8,6])),nt)
    if sp<0: a3=a3*[-1,1,1]; b3=b3*[-1,1,1]
    if sch:
        sc=huelle(SCHEITEL)
        if sp<0:      # auf ihrer rechten Seite kommt die Straehne direkt vom Scheitel
            k=max(int(np.argmax(a3[:,0]<-125)),int(np.argmax(b3[:,0]<-125)),1); a3,b3,ab,bb=a3[k:],b3[k:],ab[k:],bb[k:]
        k=5
        def vor(p,q): w=[huelle((sc*(1-t)+p[0]*t)[None])[0] for t in np.linspace(0,1,k,endpoint=False)]; return np.vstack([w,p]),np.vstack([np.repeat(q[:1],k,0),q])
        a3,ab=vor(a3,ab); b3,bb=vor(b3,bb)
        m=np.linspace(0,1,len(a3)); g=np.linspace(0,1,nt); a3,b3,ab,bb=[np.stack([np.interp(g,m,q[:,j]) for j in range(q.shape[1])],1) for q in (a3,b3,ab,bb)]
    a3,b3,ab,bb,kap,t=rund(a3,b3,ab,bb,nt,dict(P=0.,B=0.,L=0.,S=.5).get(nm[0],1.),dict(D1=.90,D0=.9,S1=.97,S2=.97).get(nm,0)); s=np.linspace(-1,1,ns+1); br0=np.linalg.norm(b3-a3,axis=1); q_=((b3-a3)*np.minimum(.05,3.5/np.maximum(br0,1e-3))[:,None])*np.clip((1-t)/.15,0,1)[:,None]; a3=a3-q_; b3=b3+q_; M=a3[:,None]*(1-(s[None,:,None]+1)/2)+b3[:,None]*((s[None,:,None]+1)/2); M=huelle(M); N=norm3(M)
    br=np.linalg.norm(b3-a3,axis=1); h=np.minimum(wo,br*.30)*kap*np.clip(t/.18+.25,0,1); L=lage*np.clip(t/.25,0.1,1); prof=(1-np.abs(s)**2.4)**.75
    au=M+N*(L[:,None]+h[:,None]*(prof[None]-.45))[...,None]; dick=np.minimum(16,br*.25)*np.clip(t/.2,.2,1)*kap; inn=M+N*(L[:,None]-h[:,None]*.45-dick[:,None]*prof)[...,None]
    if nm[0]=='S':
        zi=np.interp(M[...,1],[480,600,700,800,890,950,1047],[322,340,330,321,309,290,238]); sg=np.sign(M[...,0])
        for q in (au,inn): q[...,0]+=sg*(zi-np.abs(M[...,0])-np.clip((M[...,2]+5)/115,0,1)**1.3*44)
    if nm=='D0':
        for q in (au,inn): q[...,0]-=np.sign(M[...,0])*14
    return au,inn,ab,bb,s,t
def kappe(nw=48,nt=14):
    w=np.linspace(-np.pi,np.pi,nw+1); qm=tq([(0,425),(35,445),(60,560),(78,655),(100,650),(114,664),(126,740),(140,840),(155,900),(180,925)],3)(np.abs(np.degrees(w))); V=np.zeros((nt+1,nw+1,3)); q0=238.
    for i in range(nt+1):
        t=i/nt; Q=q0+(qm-q0)*t**1.35; d=np.stack([np.sin(w),0*w,np.cos(w)],1); r=np.zeros(nw+1); hi=np.full(nw+1,450.); 
        for _ in range(28): m=(r+hi)/2; inn=norm_(d[:,0]*m,Q,d[:,2]*m)<1; r=np.where(inn,m,r); hi=np.where(inn,hi,m)
        f_=.972-.077*min(t*1.4,1.); r=r*min(1.,i*1.); V[i]=np.stack([d[:,0]*r*f_,Q+5*(1-t)+3,d[:,2]*r*f_],1)
    return V
# ---- Bilder zum Abgreifen: Haarflaeche freistellen, Rand mit der naechsten Haarfarbe fuellen
def haarbild(im,mitte,kasten,yh=560):
    m=np.zeros(im.shape[:2],np.uint8); g=im.astype(int); B,G,R=g[...,0],g[...,1],g[...,2]; h=((R-B)>22)&(R<215)&(R>45)&((R-G)>18)&((G-B)>8)&(R*1.0/np.maximum(B,1)>1.45); h&=np.where(np.arange(im.shape[0])[:,None]>yh,R<150,R<204); hautn=cv2.dilate(((R>165)&(np.arange(im.shape[0])[:,None]>yh)).astype(np.uint8),np.ones((25,25),np.uint8))>0; h&=~hautn; x0,y0,x1,y1=kasten; m[y0:y1,x0:x1]=h[y0:y1,x0:x1]; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); m=cv2.erode(m,np.ones((3,3),np.uint8),iterations=2)
    _,(iy,ix)=edt(m==0,return_indices=True); f_=im[iy,ix]; bl=cv2.GaussianBlur(f_,(0,0),6); m2=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),1.2)[...,None]; return (im*m2+bl*(1-m2)).astype(np.uint8),m
kbild=cv2.imread('kopf.jpg'); 
HB={'v':haarbild(kbild,0,(50,230,880,1060)),'s':haarbild(kbild,0,(1740,230,2560,1060)),'h':haarbild(b,0,(1830,120,2300,560),520)}
KA,KH,RAND=96,320,4; SP=10; AT=1024
GL=[None]
def matt(k):      # Glanzstreifen raus: grobe Helligkeit einebnen, die feinen Haarlinien bleiben; Farbe nur aus der Helligkeit, damit nichts grau wird
    k=k.astype(np.float32)@np.array([.114,.587,.299],np.float32); l=cv2.GaussianBlur(k,(0,0),sigmaX=8,sigmaY=15,borderType=cv2.BORDER_REPLICATE); h=np.clip(1+(k/np.maximum(l,1)-1)*.95,.80,1.075); g=np.clip(l/max(float(l.mean()),1),.7,1.25)**.16; q=(h*g)[...,None]; z=np.array(HAAR,np.float32); return z*q**np.array([1.25,1.12,1.],np.float32)
def kacheln():
    atlas=np.zeros((AT,AT,3),np.uint8); atlas[:]=KS; pl={}
    for i,nm in enumerate(S):
        *_,ab,bb,s,t=straehne(nm); q=np.linspace(0,1,KH); ss=(np.linspace(0,KA-1,KA)-RAND)/(KA-1-2*RAND); ss=np.clip(ss,0.05,.95); ss=ss*.76+.12 if nm[0]=='S' else ss*.84+.13 if nm=='D1' else ss; 
        A=np.stack([np.interp(q,t,ab[:,j]) for j in (0,1)],1); B=np.stack([np.interp(q,t,bb[:,j]) for j in (0,1)],1); P=A[:,None]*(1-ss[None,:,None])+B[:,None]*ss[None,:,None]
        k=cv2.remap(HB[S[nm][0]][0],P[...,0].astype(np.float32),P[...,1].astype(np.float32),cv2.INTER_CUBIC); r0=int(KH*(.21 if S[nm][5] else .04)); k=k.copy(); z_=k[r0:2*r0][::-1].astype(float); k[:r0]=np.clip(z_*np.linspace(.74,1,r0)[:,None,None],0,255); k=matt(k)*(.80 if nm=='D0' else 1.); k=np.clip(k,0,255).astype(np.uint8); x,y=(i%SP)*(KA+6)+2,(i//SP)*(KH+8)+4; atlas[y:y+KH,x:x+KA]=k; atlas[y-2:y,x:x+KA]=k[:1]; atlas[y+KH:y+KH+2,x:x+KA]=k[-1:]; pl[nm]=(x,y)
    return atlas,pl
def alle(pl):      # Teile: Name -> Ecken, Dreiecke, uv, dunkel(0..1)
    T={}
    for nm in S:
        for sp in ((1,-1) if S[nm][6] else (1,)):
            au,inn,_,_,s,t=straehne(nm,sp=sp); n,m=au.shape[:2]; x,y=pl[nm]; u=(x+.5+RAND+(s+1)/2*(KA-1-2*RAND))/AT; v=(y+.5+t*(KH-1))/AT; UV=np.stack(np.meshgrid(u,v),-1).reshape(-1,2)
            # aussen: offener Bogen, innen: grob
            sr_=1 if nm[0]=='S' else 2; ig=inn[::sr_,::3]; n2,m2=ig.shape[:2]; V=np.vstack([au.reshape(-1,3),ig.reshape(-1,3)]); q=n*m; i,j=np.meshgrid(range(n-1),range(m-1),indexing='ij'); a=(i*m+j).ravel(); F=np.vstack([np.c_[a,a+m,a+1],np.c_[a+1,a+m,a+m+1]]); i,j=np.meshgrid(range(n2-1),range(m2-1),indexing='ij'); a=(i*m2+j).ravel(); G=np.vstack([np.c_[a,a+1,a+m2],np.c_[a+1,a+m2+1,a+m2]])+q; UV2=UV.reshape(n,m,2)[::sr_,::3].reshape(-1,2)
            if sp<0: F=F[:,::-1];G=G[:,::-1]
            V=np.stack(k2b(V[:,0],V[:,1],V[:,2]),1); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); r=V[F].mean(1)-np.array([0,Y(531)+(1012-640)*.522,-24]); 
            if (fn*r).sum()<0: F=F[:,::-1];G=G[:,::-1]
            T[nm+('r' if sp<0 else '')]=(V,np.vstack([F,G]),np.vstack([UV,UV2]),np.r_[np.zeros(q),np.tile(.30+.70*(1-np.abs(s[::3])**2.4)**.75,n2)])
    K=kappe(); n,m=K.shape[:2]; V=K.reshape(-1,3); V=np.stack(k2b(V[:,0],V[:,1],V[:,2]),1); i,j=np.meshgrid(range(n-1),range(m-1),indexing='ij'); a=(i*m+j).ravel(); F=np.vstack([np.c_[a,a+m,a+1],np.c_[a+1,a+m,a+m+1]]); x,y=pl['D2']; wi=np.linspace(0,9,m); tri=1-np.abs((wi%2)-1); tk=np.linspace(0,1,n); UK=np.stack([np.tile((x+12+tri*(KA-24))/AT,(n,1)),np.tile(((y+KH*(.16+.70*tk))/AT)[:,None],(1,m))],-1).reshape(-1,2); T['kappe']=(V,F,UK,np.repeat(.06+.6*np.clip((tk-.35)/.3,0,1),m)); return T
def male2(T,az,el=0,s=1.,W=600,H=1300,mitte=(0,621,0),grund=(235,235,240)):      # wie male, aber Farbe je Punkt schon fertig oder aus Textur; T: name->(V,F,farbe) oder (V,F,uv,dunkel,textur)
    R=blick(az,el); D=60000.; c=np.array(mitte,float)+R[2]*D; V=[];F=[];n=0;TI=[];U=[];C=[]
    tx=[]
    for k,q in T.items():
        V.append(q[0]);F.append(q[1]+n);n+=len(q[0]); TI+= [len(tx)]*len(q[1])
        if len(q)==3: C.append(np.tile(np.asarray(q[2],float),(len(q[0]),1)) if np.ndim(q[2])==1 else q[2]); U.append(np.zeros((len(q[0]),2))); tx.append(None)
        else: C.append(np.repeat(q[3][:,None],3,1)); U.append(q[2]); tx.append(q[4])
    V=np.vstack(V);F=np.vstack(F);C=np.vstack(C);U=np.vstack(U);TI=np.array(TI); zb,fi,bc=raster(V,F,(D*s,c,R),W,H); N=np.vstack([normalen(q[0],q[1]) for q in T.values()]); n_=attr(N,F,fi,bc); n_/=np.linalg.norm(n_,axis=2,keepdims=True)+1e-9; L=np.array([-.35,.6,.7]); l=np.abs((n_@R.T)@(L/np.linalg.norm(L)))*.5+.5
    Cc=attr(C,F,fi,bc); uv=attr(U,F,fi,bc); ti=np.where(fi>=0,TI[fi],-1); ld=(.72+.36*l)[:,:,None]; im=Cc*(.45+.62*l)[:,:,None]
    for i,t in enumerate(tx):
        if t is None: continue
        m=ti==i; 
        if not m.any(): continue
        h,w=t.shape[:2]; k=cv2.remap(t,(uv[...,0]*w-.5).astype(np.float32),(uv[...,1]*h-.5).astype(np.float32),cv2.INTER_LINEAR)[m].astype(float); d=Cc[m][:,:1]; im[m]=(k*(1-d)+KS*d*.9)*ld[m]
    im[fi<0]=grund; return np.clip(im,0,255).astype(np.uint8),fi,zb
if __name__=='__main__':
    T=pickle.load(open('roh1.pkl','rb')); 
    for k in ('schuh','knoechel','hand'): T[k]=spiegel(*T[k])
    T={k:(bildhaltung(v,np.ones(len(v)) if k=='hand' else None) if k in('hoodie','hand') else v,t,FA[k]) for k,(v,t) in T.items()}
    at,pl=kacheln(); cv2.imwrite('haaratlas.png',at); Hh=alle(pl)
    for k,q in Hh.items(): T[k]=(*q,at)
    print(len(Hh),sum(len(q[1]) for q in Hh.values())); pickle.dump((Hh,at),open('haar1.pkl','wb')); A=[]
    for a in 'vsh':
        im,az,_=ANS[a]; H=im.shape[0]; r,fi,_=male2(T,az,0,1,600,H,(0,1372-72-H/2,0)); A+=[r[40:560],im[40:560]]
    H=1322
    for q,e in ((.62,.08),(-.62,.08),(-1.57,0),(0.,.9),(2.3,.3),(0,-.4)): A.append(male2(T,q,e,1,600,H,(0,1300-H/2,0))[0][40:560])
    cv2.imwrite('z3.jpg',np.vstack([np.hstack(A[i:i+4]) for i in (0,4,8)]),[1,90])
