# Profillinie des Netzes gegen die gemessene Linie vom Zielbild (28.12.)
from zeig import *; import sys
from scipy.interpolate import PchipInterpolator as PI
ZIEL=[(600,152),(650,157),(700,163),(750,167),(800,166),(840,155),(850,145),(870,125),(888,117),(910,122),(930,140),(950,143),(980,147),(1000,155),(1025,166),(1050,180),(1080,205),(1100,235),(1110,265)]
def netzlinie():
    v,f=pickle.load(open('netze.pkl','rb'))['haut']; P=v[f]; q=np.arange(700,1010,3.); o=[]
    for Q in q:
        y=k2b(0,Q,0)[1]; best=-1e9
        for a,b_ in ((0,1),(1,2),(2,0)):
            A,B=P[:,a],P[:,b_]; k=(A[:,1]-y)*(B[:,1]-y)<0; t=(y-A[k,1])/(B[k,1]-A[k,1]); z=A[k,2]+t*(B[k,2]-A[k,2]); best=max(best,z.max()) if k.any() else best
        o.append((best+24)/.54)
    return q,np.array(o)
def zielpunkt(tip=352.,Qtip=834.): return [(Qtip+(y-888)/(1.268 if y>888 else 1.12),tip-(x-117)/1.15) for y,x in ZIEL]
if __name__=='__main__':
    q,z=netzlinie(); Z=zielpunkt(z.max(),q[z.argmax()]); s=3; im=np.full((340*s,260*s,3),255,np.uint8); g=lambda Q,zz:(int((370-zz)*s),int((Q-690)*s))
    cv2.polylines(im,[np.array([g(a,b_) for a,b_ in Z])],False,(60,60,230),3,cv2.LINE_AA); cv2.polylines(im,[np.array([g(a,b_) for a,b_ in zip(q,z)])],False,(200,120,30),3,cv2.LINE_AA)
    cv2.imwrite(sys.argv[1],im); print('Spitze',q[z.argmax()],z.max().round(1)); print([(round(a),round(float(np.interp(a,q,z)-b_),1)) for a,b_ in Z if 700<a<1008])
