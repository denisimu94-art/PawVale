from gform import *; import time
T={}; t0=time.time()
T['hoodie']=netz(hoodie,(-300,Y(945),-195),(300,Y(515),150),3.)
T['jeans']=netz(jeans,(-160,Y(1275),-115),(160,Y(878),105),3.); T['schuh']=netz(schuh,(10,-2,-92),(160,112,134),2.5); T['knoechel']=netz(knoechel,(30,40,-75),(130,140,20),4.); T['hand']=netz(hand,(150,Y(1026),-70),(345,Y(860),92),2.)
T['haut']=netz(haut,(-200,Y(630),-190),(200,Y(125),175),2.7); print({k:len(v[1]) for k,v in T.items()},round(time.time()-t0)); pickle.dump(T,open('roh1.pkl','wb'))
