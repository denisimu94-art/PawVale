import numpy as np, cv2, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
from fit import *
def g1(P): return [(x/2.4+80,595+y/2.4) for x,y in P]
OHR={ # Panel -> [(Seite, Vieleck lokal)]
0:[(-1,[(x/1.8+95,595+y/1.8) for x,y in [(125,68),(150,75),(135,105),(122,140),(118,180),(118,230),(115,275),(110,310),(95,345),(80,348),(68,330),(50,285),(30,235),(22,185),(28,155),(60,120),(95,90)]]),
   (1,[(x/1.8+95,595+y/1.8) for x,y in [(450,68),(437,80),(450,110),(465,140),(470,180),(470,230),(470,280),(480,320),(503,347),(520,325),(540,280),(558,230),(566,190),(560,160),(530,130),(500,100),(475,78)]])],
1:[(1,g1([(440,125),(465,90),(525,85),(560,105),(600,140),(650,185),(680,225),(685,250),(670,310),(640,360),(600,405),(565,455),(545,480),(530,487),(505,475),(480,430),(468,370),(466,300),(465,230),(455,175),(435,140)]))],
2:[(1,[(x/2.4,595+y/2.4) for x,y in [(335,145),(345,118),(380,110),(430,110),(480,125),(520,160),(540,205),(572,250),(572,275),(560,300),(530,335),(490,380),(440,430),(410,460),(380,473),(355,460),(340,430),(325,380),(325,330),(330,260),(335,200)]])],
3:[(1,[(x/2.2+55,595+y/2.2) for x,y in [(105,125),(150,103),(200,105),(238,150),(248,200),(240,262),(225,272),(195,285),(170,330),(150,375),(125,400),(105,405),(92,385),(88,330),(80,250),(85,180)]])],
4:[(1,[((x-586)/1.8+120,595+y/1.8) for x,y in [(670,60),(690,55),(725,58),(718,100),(710,150),(698,200),(700,240),(694,270),(680,278),(650,255),(625,220),(613,190),(620,165),(645,120)]])]}
def polymaske(P):
    m=np.zeros((1449,515),np.uint8); cv2.fillPoly(m,[np.round(np.array(P)*8).astype(np.int32)],1,shift=3); return m>0
OM={i:[(s,polymaske(P)) for s,P in l] for i,l in OHR.items()}
OHNE=[np.any([cv2.dilate(m.astype(np.uint8),np.ones((9,9)))>0 for _,m in OM[i]],0) for i in range(5)]     # Bereich der Ohren je Bild
def sdf(m): return (edt(~m)-edt(m)).astype(np.float32)
def konturen(m): return (m>0)&(cv2.erode(m.astype(np.uint8),np.ones((3,3),np.uint8))==0)
BI=False
def laplace(n,F):
    i=np.concatenate([F[:,0],F[:,1],F[:,2]]); j=np.concatenate([F[:,1],F[:,2],F[:,0]]); A=sp.coo_matrix((np.ones(len(i)),(i,j)),shape=(n,n)).tocsr(); A=((A+A.T)>0).astype(float); d=np.asarray(A.sum(1)).ravel(); return sp.eye(n)-sp.diags(1/d)@A
def jac(P,K):
    (f,c,R),cx,cy=K; q=(P-c)@R.T; z=-q[:,2]; dx=f*(R[0][None]/z[:,None]+q[:,:1]/z[:,None]**2*R[2][None]); dy=-f*(R[1][None]/z[:,None]+q[:,1:2]/z[:,None]**2*R[2][None]); return dx,dy
def schritt(V,F,naht,ziele,t,lam,mu,maxpx=22,V0=None,fest=None):
    """V,F halbe Seite; ziele: Liste (Panel, Zielmaske, ignoriermaske|None, nur Seite)"""
    n=len(V); G,FG,her,sg=spiegeln(V,F,naht); KS=kv(t); rows=[];cols=[];val=[];b=[];r=0
    for i,mz,ign,seite in ziele:
        K=KS[i]
        if seite and not naht: k=sg==seite; Fk=FG[(k[FG]).all(1)]
        else: Fk=FG
        P,fa,w,q,mm=rand(G,Fk,K); S=sdf(mz); gy,gx=np.gradient(cv2.GaussianBlur(S,(0,0),1.5))
        if ign is not None: ok=~ign[q[:,1].astype(int),q[:,0].astype(int)]; P,fa,w,q=P[ok],fa[ok],w[ok],q[ok]
        # hin: Modellrand -> Ziel
        s=S[q[:,1].astype(int),q[:,0].astype(int)]; g=np.stack([gx,gy],-1)[q[:,1].astype(int),q[:,0].astype(int)]; g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-6
        e1=(P,fa,w,g,np.clip(-s,-maxpx,maxpx),np.ones(len(P)))
        # her: Zielrand -> naechster Modellrand
        zy,zx=np.nonzero(konturen(mz)&(np.arange(515)>2)&(np.arange(515)<512)&(True if ign is None else ~ign)); zq=np.stack([zx+.5,zy+.5],1); 
        if len(q)==0: continue
        d,j=cKDTree(q).query(zq); u=zq-q[j]; dn=np.linalg.norm(u,axis=1); o2=(dn>1)&(dn<45); j=j[o2]; e2=(P[j],fa[j],w[j],u[o2]/dn[o2][:,None],np.minimum(dn[o2],maxpx),np.full(o2.sum(),.5))
        for P_,fa_,w_,g_,z_,ge in (e1,e2):
            dx,dy=jac(P_,K); a=dx*g_[:,:1]+dy*g_[:,1:]; m=len(P_); idx=Fk[fa_]
            for k in range(3):
                h=her[idx[:,k]]; sx=sg[idx[:,k]]
                for c in range(3): rows.append(np.arange(r,r+m)); cols.append(h*3+c); val.append(a[:,c]*w_[:,k]*(sx if c==0 else 1)*ge)
            b.append(z_*ge); r+=m
    A=sp.coo_matrix((np.concatenate(val),(np.concatenate(rows),np.concatenate(cols))),shape=(r,3*n)).tocsr(); b=np.concatenate(b)
    L=laplace(n,F); L=L@L if BI else L; L3=sp.kron(L,sp.eye(3)).tocsr(); R=L3.T@L3; D0=((V-V0) if V0 is not None else V*0).ravel(); M=(A.T@A)+lam*R+mu*sp.eye(3*n)
    if naht: x0=np.nonzero(V[:,0]<1e-7)[0]*3; D=np.zeros(3*n); D[x0]=1e12; M=M+sp.diags(D)
    if fest is not None: D=np.repeat(fest*1e6,3); M=M+sp.diags(D)
    x=sl.spsolve(M.tocsc(),A.T@b-lam*(R@D0)-mu*D0); U=V+x.reshape(-1,3)
    if naht: k=V[:,0]<1e-7; U[~k,0]=np.maximum(U[~k,0],1e-4); U[k,0]=0
    return U, np.sqrt(np.mean(np.concatenate([b])**2))
def remesh(V,F,h,it=6,adapt=False):
    import pymeshlab as pm
    ms=pm.MeshSet(); ms.add_mesh(pm.Mesh(V,F)); ms.meshing_isotropic_explicit_remeshing(iterations=it,targetlen=pm.PureValue(h),adaptive=adapt,checksurfdist=False,featuredeg=60); m=ms.current_mesh(); v=m.vertex_matrix().copy(); f=m.face_matrix().copy(); return v,f
