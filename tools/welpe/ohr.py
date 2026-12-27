# Ohr: Flaeche x=X(z,y) ueber dem Seitenumriss, Ausschlag an alle Ansichten angepasst
from verform2 import *; import pickle
from scipy.interpolate import RBFInterpolator
from matplotlib.path import Path
from scipy.ndimage import distance_transform_edt as edt
def ohrfit(c):
    S=sicht(c); U=KOPF[2]['ohrL']-KOPF[2]['mitte']+[403,302]; (f,C,R),cx,cy=S[7][:3]
    U=dicht(U,5,True)[:-1]; k=np.ones(5)/5; U=np.stack([np.convolve(np.r_[U[-2:,a],U[:,a],U[:2,a]],k,'valid') for a in (0,1)],1)
    D=np.stack([(U[:,0]-cx)/f,-(U[:,1]-cy)/f,-np.ones(len(U))],1)@R
    def heben(X,D,x0=.12):      # Strahl mit x=X(z,y) schneiden
        x=np.full(len(D),x0)
        for _ in range(12): P=C+D*((x-C[0])/D[:,0])[:,None]; x=x*.4+.6*X(P[:,[2,1]])
        return C+D*((x-C[0])/D[:,0])[:,None]
    # Stuetzpunkte im Bild (Profil): oben vorn, oben, hinten oben, Ecke, hinten unten, Spitze, vorn unten, vorn Mitte, Mitte..
    B=np.array([(565,175),(640,140),(760,162),(850,250),(915,335),(900,410),(770,550),(655,628),(585,560),(570,440),(580,300),(700,250),(690,380),(660,500),(800,350)])/1.3+[55,775]-KOPF[2]['mitte']+[403,302]
    DB=np.stack([(B[:,0]-cx)/f,-(B[:,1]-cy)/f,-np.ones(len(B))],1)@R
    x0=np.array([.078,.076,.090,.118,.142,.142,.128,.118,.108,.100,.092,.112,.122,.122,.135])
    # Vielecke als Abstandsfelder
    Z=[]
    for i in (0,1,3,4): 
        for s,P in OHR[i]: Z.append((i,s,np.array(P)))
    for j in (0,1):
        for k_,s in (('ohrL',1),('ohrR',-1)):
            if k_ in KOPF[j]: Z.append((5+j,s,KOPF[j][k_]-KOPF[j]['mitte']+[403,302]))
    ZZ=[]
    for i,s,P in Z:
        W_,H_=S[i][3:]; m=np.zeros((H_,W_),np.uint8); cv2.fillPoly(m,[np.round(P*8).astype(np.int32)],1,shift=3); sd_=(edt(m==0)-edt(m>0)).astype(np.float32); ZZ.append((i,s,sd_,dicht(P,8,True),1. if i<5 else .45))
    mask=Path(U).contains_points; gx,gy=np.meshgrid(np.arange(U[:,0].min(),U[:,0].max(),14),np.arange(U[:,1].min(),U[:,1].max(),14)); I=np.stack([gx.ravel(),gy.ravel()],1); I=np.vstack([I[mask(I)],U[::2]]); DI=np.stack([(I[:,0]-cx)/f,-(I[:,1]-cy)/f,-np.ones(len(I))],1)@R
    def flaeche(x):
        P=C+DB*((x-C[0])/DB[:,0])[:,None]; return RBFInterpolator(P[:,[2,1]],x,smoothing=1e-6,kernel='thin_plate_spline')
    from kam import proj
    def res(x):
        X=flaeche(x); P=heben(X,DI); r=[]
        for i,s,sd_,T,g in ZZ:
            q=proj(P*[s,1,1],S[i][0],S[i][1],S[i][2]); a=np.clip(q[:,1].astype(int),0,sd_.shape[0]-1); b=np.clip(q[:,0].astype(int),0,sd_.shape[1]-1)
            r.append(np.maximum(map_(sd_,q),0)*g*.5); d,_=cKDTree(q).query(T); r.append(np.maximum(d-5,0)*g)
        return np.concatenate(r+[(x-x0)/.006, (x[14]-(x[3]+x[5])/2)/.002*np.ones(1), (x[12]-(x[3]+x[6]+x[9]+x[4])/4-.006)/.003*np.ones(1)])
    from scipy.ndimage import map_coordinates
    def map_(A,q): return map_coordinates(A,[q[:,1]-.5,q[:,0]-.5],order=1,mode='nearest')
    s=least_squares(res,x0,x_scale=.01,diff_step=.01,loss='soft_l1',f_scale=6,max_nfev=25); x=s.x; print('Ohr-X',x.round(3),'Kosten',round(s.cost,1),'Start',round((res(x0)**2).sum()/2,1))
    X=flaeche(x); rand3=heben(X,D); return X,rand3
def ohrvoll(X,rand3,h=.0025,dicke=.0062):
    from skimage.measure import marching_cubes
    r=rand3[:,[2,1]]; zs=np.arange(r[:,0].min()-.012,r[:,0].max()+.012,h); ys=np.arange(r[:,1].min()-.012,r[:,1].max()+.012,h); Zz,Y=np.meshgrid(zs,ys,indexing='ij'); g=np.stack([Zz.ravel(),Y.ravel()],1)
    drin=Path(r).contains_points(g).reshape(Zz.shape); d2=cKDTree(r).query(g)[0].reshape(Zz.shape); d2=np.where(drin,-d2,d2); XX=X(g).reshape(Zz.shape); gz,gy=np.gradient(XX,h); n=np.sqrt(1+gz**2+gy**2)
    xs=np.arange(XX[drin].min()-.03,XX[drin].max()+.02,h); V=np.empty((len(xs),)+Zz.shape,np.float32); yt=r[:,1].max()
    e=np.clip(-(d2+.000)/.012,0,1); t=dicke*np.sqrt(np.clip(1-(1-e)**2,0,1)); tin=t+.014*np.clip((Y-(yt-.045))/.03,0,1)*np.clip(e,0,1)      # innen an der Wurzel dicker, steckt im Kopf
    for i,x in enumerate(xs):
        a=(x-XX)/n; V[i]=np.where(d2<0,np.maximum(a-t*.75,-a-tin*1.25),np.sqrt(a**2+d2**2))
    v,f,_,_=marching_cubes(V,0.,spacing=(h,h,h)); v=v+[xs[0],zs[0],ys[0]]; return v[:,[0,2,1]],f[:,::-1]
