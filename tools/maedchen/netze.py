# Rohnetze glaetten, verdeckte Teile weg, auf Spielgroesse verkleinern
from zeig import *; import pymeshlab, time, scipy.sparse as sp
def taubin(v,f,n=8):
    A=sp.coo_matrix((np.ones(len(f)*3),(np.r_[f[:,0],f[:,1],f[:,2]],np.r_[f[:,1],f[:,2],f[:,0]])),shape=(len(v),)*2); A=((A+A.T)>0).astype(float); L=sp.diags(1/np.asarray(A.sum(1)).ravel())@A-sp.eye(len(v))
    for _ in range(n): v=v+.5*(L@v); v=v-.52*(L@v)
    return v
def klein(v,f,ziel,q=None):
    ms=pymeshlab.MeshSet(); ms.add_mesh(pymeshlab.Mesh(v,f,v_scalar_array=q) if q is not None else pymeshlab.Mesh(v,f)); ms.meshing_decimation_quadric_edge_collapse(targetfacenum=ziel,preservenormal=True,preserveboundary=True,boundaryweight=3.,qualitythr=.45,planarquadric=True,planarweight=.002,qualityweight=q is not None); m=ms.current_mesh(); return m.vertex_matrix().copy(),m.face_matrix().astype(int).copy()
def weg(v,f,m):      # Dreiecke entfernen, deren Ecken alle in m liegen
    f=f[~m[f].all(1)]; u=np.unique(f); n=-np.ones(len(v),int); n[u]=np.arange(len(u)); return v[u],n[f]
if __name__=='__main__':
    R=pickle.load(open('roh1.pkl','rb')); N={}; NO={}; t0=time.time(); merk=lambda k,v,f:NO.__setitem__(k,(v.astype(np.float32),normalen(v,f).astype(np.float32)))
    v,f=R['hoodie']; v=taubin(v,f,10); v,f=weg(v,f,(v[:,1]<Y(939.5))&(np.hypot(v[:,0]/150,v[:,2]/118)<.80)); 
    merk('hoodie',v,f); N['hoodie']=klein(v,f,3800)
    v,f=R['jeans']; v=taubin(v,f,8); v,f=weg(v,f,v[:,1]>Y(893)); merk('jeans',v,f); N['jeans']=klein(v,f,2200)
    v,f=R['schuh']; v=taubin(v,f,6); merk('schuh',v,f); N['schuh']=klein(v,f,860); v,f=R['knoechel']; v,f=weg(v,f,(v[:,1]>Y(1243))|(v[:,1]<Y(1309))); N['knoechel']=klein(v,f,120)
    v,f=R['hand']; v=taubin(v,f,10); X,V,_=zurueck(v[:,0],v[:,1],v[:,2]); v,f=weg(v,f,V>Y(872)); merk('hand',v,f); N['hand']=klein(v,f,1150)
    v,f=R['haut']; v=taubin(v,f,8); X,Q,Z=b2k(v[:,0],v[:,1],v[:,2]); g=np.degrees(np.abs(np.arctan2(X,Z+1e-6))); gr=tq([(0,395),(35,410),(60,520),(80,600),(100,600),(125,760),(145,860),(180,900)],3)(g); v,f=weg(v,f,(Q<gr)&~((np.abs(X)>262)&(Q>670))); v,f=weg(v,f,v[:,1]<Y(622))
    X,Q,Z=b2k(v[:,0],v[:,1],v[:,2]); q=np.where((Z>100)&(Q>560),3.,1.)+6*np.exp(-((X/45)**2+((Q-825)/50)**2))*(Z>250); merk('haut',v,f)
    def grad(p,e=1.5):      # Licht vom glatten Kopf ohne die flachen Partien: das Gesicht bleibt von vorn ruhig
        g=lambda q:kopf_k(*b2k(*q.T),platt=0.); o=np.zeros_like(p)
        for k in range(3): d=np.zeros(3); d[k]=e; o[:,k]=g(p+d)-g(p-d)
        return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-9)
    _s=lambda a,b_,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b_-a),0,1)); w=(_s(40,130,Z)*(1-_s(225,262,np.abs(X)))*(1-_s(985,1008,Q)))[:,None]; n0=NO['haut'][1]; n1=grad(v)*w+n0*(1-w); n1/=np.linalg.norm(n1,axis=1,keepdims=True)+1e-9; NO['haut']=(NO['haut'][0],n1.astype(np.float32)); N['haut']=klein(v,f,3000,q)
    print({k:(len(a),len(b)) for k,(a,b) in N.items()},round(time.time()-t0)); pickle.dump(N,open('netze.pkl','wb')); pickle.dump(NO,open('normalen.pkl','wb'))
