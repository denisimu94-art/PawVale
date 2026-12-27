import numpy as np
from scipy.optimize import least_squares
H=1449; W=515
def kamera(w,p,d,yt,fov=52,ox=0,oz=0):
    f=H/2/np.tan(np.radians(fov/2)); t=np.array([ox,yt,oz]); c=t+d*np.array([np.sin(w)*np.cos(p),np.sin(p),np.cos(w)*np.cos(p)])
    z=(c-t)/np.linalg.norm(c-t); x=np.cross([0,1,0],z); x/=np.linalg.norm(x); y=np.cross(z,x)
    return f,c,np.stack([x,y,z])
def proj(P,K,cx=W/2,cy=H/2):
    f,c,R=K; q=(np.asarray(P)-c)@R.T; return np.stack([cx+f*q[...,0]/-q[...,2], cy-f*q[...,1]/-q[...,2]],-1)
if __name__=='__main__':
    # Pfoten-Unterkanten: Name -> (Panel, x, y)
    pts=[('vl',0,323,1105),('vr',0,190,1102),
     ('vr',1,690-515,1086),('vl',1,790-515,1116),('hl',1,905-515,1039),
     ('vl',2,1205-1030,1082),('hl',2,1405-1030,1082),('vr',2,1190-1030,1026),('hr',2,1382-1030,1019),
     ('vl',3,1708-1545,1053),('vr',3,1773-1545,1022),('hl',3,1857-1545,1112),('hr',3,1945-1545,1077),
     ('hl',4,2250-2060,1101),('hr',4,2382-2060,1101)]
    def ent(v):
        p,d,yt,af,zf,ah,zh=v[:7]; yaw=v[7:12]; ox,oz=v[12:14]
        F={'vl':[af,0,zf],'vr':[-af,0,zf],'hl':[ah,0,zh],'hr':[-ah,0,zh]}
        r=[]
        for n,i,x,y in pts:
            q=proj(np.array(F[n]),kamera(yaw[i],p,d,yt,ox=ox,oz=oz)); r+=[q[0]-x,q[1]-y]
        return np.array(r+[ (yt-0.4)*300, ox*100, oz*30, yaw[0]*200, (yaw[4]-np.pi)*200])
    v0=[0.2,2.3,0.4,0.1,0.13,0.1,-0.18,0,0.6,1.57,2.5,3.14,0,0]
    s=least_squares(ent,v0); np.set_printoptions(precision=3,suppress=True)
    print(s.x[:7],'yaw',np.degrees(s.x[7:12]),'off',s.x[12:]); print(ent(s.x)[:30].reshape(-1,2).round(1).tolist())
