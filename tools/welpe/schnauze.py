from schnitt import *
from scipy.interpolate import PchipInterpolator as PI, splprep, splev
from matplotlib.path import Path
from skimage.measure import marching_cubes
from form import smin as _s
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def smx(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.maximum(a,b)+h*h*h*k/6
def nasennetz(c,h=.0011):
    """eigene Nase: Umriss von vorn, Tiefe aus dem Profil"""
    from bau_netz import strahl
    C,D=strahl(5,lokal(0,'nase')); P=C+D*((.243-C[2])/D[:,2])[:,None]; R=P[:,:2]; R=np.vstack([R,R*[-1,1]]); b=np.arctan2(R[:,0],R[:,1]-.357); R=R[np.argsort(b)]
    w=np.linspace(-np.pi,np.pi,121)[:-1]; rr=np.interp(w,np.r_[np.sort(b)-2*np.pi,np.sort(b),np.sort(b)+2*np.pi],np.tile(np.hypot(R[:,0],R[:,1]-.357),3)); rr=(rr+rr[::-1])/2; k=np.ones(9)/9; rr=np.convolve(np.r_[rr[-4:],rr,rr[:4]],k,'valid')*1.015; U=np.stack([np.sin(w)*rr,.357+np.cos(w)*rr],1)
    xs=np.arange(0,.034,h); ys=np.arange(.325,.392,h); zs=np.arange(.205,.272,h); X,Y=np.meshgrid(xs,ys,indexing='ij'); g=np.stack([X.ravel(),Y.ravel()],1); d2=cKDTree(dicht(U,.0004,True)).query(g)[0]; d2=np.where(Path(U).contains_points(g),-d2,d2).reshape(X.shape)
    vor=PI([.325,.334,.340,.347,.354,.361,.367,.372,.378,.392],[.2445,.2475,.2505,.2545,.2575,.2580,.2565,.2530,.2440,.226])(Y)-.0016-4.5*X**2-(X/.03)**6*.004; hint=.2275+.35*np.maximum(.35-Y,0)
    V=np.empty(X.shape+(len(zs),),np.float32)
    for i,z in enumerate(zs):
        d=smx(smx(d2+np.clip(vor-z-.012,0,1)*.32,(z-vor)*.92,.016),hint-z,.004); r=np.sqrt(((X-.0132)/.0052)**2+((Y-.3515)/.0048)**2+((z-vor)/.007)**2); r2=np.sqrt(((X-.0185)/.0052)**2+((Y-.3478)/.0028)**2+((z-vor)/.006)**2); d=smx(d,-(np.minimum(r,r2)-1)*.0045,.003); d=smx(d,-(np.hypot(X/.0011,(z-vor)/.0022)-1)*.0014-np.maximum(Y-.350,0)*1.5,.002); V[:,:,i]=d
    v,f,_,_=marching_cubes(V,0.,spacing=(h,h,h)); v=v+[0,ys[0],zs[0]]; v[v[:,0]<1e-6,0]=0; f=f[:,::-1]; v=glaette(v,f,6); n=normalen(*spiegeln(v,f)[:2])[:len(v)]
    if (n[v[:,2]>v[:,2].max()-.004][:,2]).mean()<0: f=f[:,::-1]
    return v,f
def schnauze(a,f,q):
    import pymeshlab as pm
    m=(a[:,2]>.18)&(a[:,1]>.30)&(a[:,1]<.41); fm=m[f].all(1); ms2=pm.MeshSet(); ms2.add_mesh(pm.Mesh(a,f,f_scalar_array=fm.astype(float))); ms2.compute_selection_by_condition_per_face(condselect='fq > 0.5'); ms2.meshing_isotropic_explicit_remeshing(iterations=5,targetlen=pm.PureValue(.0036),selectedonly=True,checksurfdist=False); k=ms2.current_mesh(); a,f=k.vertex_matrix().copy(),k.face_matrix().copy(); a[np.abs(a[:,0])<.0008,0]=0
    z0=.165; ys=[.315,.326,.340,.352,.362,.372,.382,.395,.410]; T=PI(ys,[.2445,.2475,.2470,.2430,.2380,.2325,.2265,.207,.185]); W_=PI(ys,[.0560,.0565,.0565,.0545,.0515,.049,.048,.048,.05]); PP=PI(ys,[2.8,2.8,2.8,2.7,2.5,2.4,2.3,2.2,2.2])
    y=np.clip(a[:,1],.315,.41); t=T(y)-z0; w=W_(y); p=PP(y); phi=np.arctan2(a[:,0],a[:,2]-z0); r=np.hypot(a[:,0],a[:,2]-z0); rn=((np.abs(np.sin(phi))/w)**p+(np.abs(np.cos(phi))/t)**p)**(-1/p)
    g=st(.178,.198,a[:,2])*st(.318,.330,a[:,1])*st(.393,.372,a[:,1]); r2=r+(rn-r)*g; b=a.copy(); b[:,0]=np.where(g>0,np.sin(phi)*r2,a[:,0]); b[:,2]=np.where(g>0,z0+np.cos(phi)*r2,a[:,2]); b[a[:,0]==0,0]=0
    m=st(.17,.19,b[:,2])*st(.305,.32,b[:,1])*st(.42,.40,b[:,1]); return glaette(b,f,14,la=.5,mu=-.2,maske=m),f
if __name__=='__main__':
    a,f,o,g,q,c=pickle.load(open('stand3.pkl','rb')); S=sicht(c); a,f=schnauze(a,f,q); n,fn=nasennetz(c); print('Nase',len(n),n.min(0).round(4),n.max(0).round(4)); pickle.dump((a,f,o,g,q,c,n,fn),open('stand3b.pkl','wb'))
    A,FA,_,_=spiegeln(a,f); O,GO,_,_=spiegeln(o,g,False); NN,FN,_,_=spiegeln(n,fn); bilder(np.vstack([A,O,NN]),np.vstack([FA,GO+len(A),FN+len(A)+len(O)]),c,'v7.jpg',nur=[5,6,7])
