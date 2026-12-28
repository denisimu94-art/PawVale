from backe import *
t0=time.time(); ansichten(); aus={}
st=lambda im,y0,y1,x0,x1:(lambda c:np.block([[[c],[c[:,::-1]]],[[c[::-1]],[c[::-1,::-1]]]]) if False else np.vstack([np.hstack([c,c[:,::-1]]),np.hstack([c[::-1],c[::-1,::-1]])]))((im-cv2.GaussianBlur(im,(0,0),9))[y0:y1,x0:x1])
B={'v':hk,'s':bk,'h':bk}; Bs={'v':hk,'s':bk,'h':bk}; ko=KL['s'][0]; x0=KL['s'][2]; fern=np.zeros(bk.shape[:2],np.uint8); cv2.fillPoly(fern,[np.array([(1130,1236),(1252,1236),(1236,1264),(1222,1278),(1200,1293),(1182,1309),(1166,1332),(1130,1340)]),np.array([(1190,940),(1204,940),(1214,1020),(1226,1100),(1240,1180),(1244,1262),(1180,1262)])],1); ko[fern[:,x0:x0+ko.shape[1]]>0]=0; ko[SM[:,x0:x0+ko.shape[1]]>0]=0
from extras import *; from malen import *
TX=1536; v,f=N['hoodie']; vt,ft=tasche(v,f); vk_,fk_=kordeln(v,f); vo_,fo_=oesen(v,f); drin=(rand_abstand(v)>7)&(v[:,2]>30); f=f[~drin[f].all(1)]      # unter der Tasche braucht es keinen Stoff
def stapel(TX,pad,*teile):      # mehrere Netze auf ein Bild: Ecken, Dreiecke, uv, Normalen je Teil
    r=abwickeln([(a,b_,g) for a,b_,g,_ in teile],TX,pad); V=[];F=[];U=[];Nn=[];Z=[];n=0
    for (mm,ii,uu),(a,b_,g,no) in zip(r,teile): V.append(a[mm]);F.append(ii+n);U.append(uu);Nn.append(no[mm]);Z.append(len(mm));n+=len(mm)
    return np.vstack(V),np.vstack(F),np.vstack(U),np.vstack(Nn),Z
def teile(F,Z): e=np.cumsum([0]+Z); return [F[((F>=e[i])&(F<e[i+1])).all(1)] for i in range(len(Z))]
def malen_alle(TX,V,F,U,Nn,Z,wer):
    t=np.zeros((TX,TX,3),np.float32); M=np.zeros((TX,TX),bool)
    for f_,w_ in zip(teile(F,Z),wer): m,c=w_(V,f_,U,TX,Nn); q=np.zeros((TX,TX,3),np.float32); q[m]=c; t[m]=q[m]; M|=m
    return fertig_(M,t[M],TX)
V,F,U,Nn,Z=stapel(TX,7,(v,f,1.,feinnormal('hoodie',v)),(vt,ft,1.,normalen(vt,ft)),(vk_,fk_,1.3,normalen(vk_,fk_)),(vo_,fo_,1.5,normalen(vo_,fo_)))
_bild=malen_alle(TX,V,F,U,Nn,Z,(lambda *q:mal_hoodie(*q,tasche_rand=1),mal_tasche,mal_kordel,mal_oese)); _a=np.arange(len(V))<Z[0]; V[:,2]-=np.where(_a&(V[:,2]>30),6.*np.clip(rand_abstand(V)/9.,0,1),0); aus['oben']=(V,F,U,_bild)      # was vom Pulli unter die Tasche reicht, taucht ab (sonst sticht es beim Sitzen durch)
aus['obenteile']=(Z[0],Z[1],Z[2]+Z[3]); aus['obennormal']=Nn
v,f=N['jeans']; V,F,U,Nn,Z=stapel(1024,5,(v,f,1.,feinnormal('jeans',v))); aus['hose']=(V,F,U,malen_alle(1024,V,F,U,Nn,Z,(mal_hose,)))
v,f=N['schuh']; V,F,U,Nn,Z=stapel(512,5,(v,f,1.,feinnormal('schuh',v))); aus['schuh']=(V,F,U,malen_alle(512,V,F,U,Nn,Z,(mal_schuh,)))
vh,fh=N['haut']; va,fa=N['hand']; vk,fk=N['knoechel']; Hh,_=pickle.load(open('haar1.pkl','rb')); HP=[]
for k,q in Hh.items():
    if k=='kappe': continue
    t=q[0][q[1]]; 
    for a_ in ((1/3,1/3,1/3),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)): HP.append((t*np.array(a_)[None,:,None]).sum(1))
HP=np.vstack(HP); V,F,U,Nn,Z=stapel(1024,5,(vh,fh,1.,feinnormal('haut',vh)),(va,fa,.8,feinnormal('hand',va)),(vk,fk,.5,normalen(vk,fk)))
aus['haut']=(V,F,U,malen_alle(1024,V,F,U,Nn,Z,(lambda *q:mal_haut(*q,HP),mal_hand,lambda V,F,U,TX,N_:(lambda m,p,n:(m,np.tile(HAUT*.93,(len(p),1))))(*flaeche_(V,F,U,TX,N_))))); aus['hautteile']=tuple(Z); aus['hautnormal']=Nn
for k in ('oben','hose','schuh','haut'): cv2.imwrite(f'tex_{k}.png',aus[k][3])
pickle.dump(aus,open('gebacken.pkl','wb')); print(round(time.time()-t0),'s')
