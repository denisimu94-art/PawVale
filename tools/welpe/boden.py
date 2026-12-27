# misst je Körperteil den tiefsten Punkt (mm, Boden = 0)
from browser import *; import json
JS='''([h,z,o])=>{ Object.assign(HALTUNG[h],z); H.bewege.sofort({haltung:h,...o}); H.objekt.updateMatrixWorld(true); const n=H.netz, g=n.geometry, si=g.attributes.skinIndex, sw=g.attributes.skinWeight, v=new THREE.Vector3(), out={}, kn=n.skeleton.bones; 
 for(let i=0;i<g.attributes.position.count;i++){ let b=0,m=0; for(let k=0;k<4;k++){ const w=sw.getComponent(i,k); if(w>m){m=w;b=si.getComponent(i,k);} } n.getVertexPosition(i,v); n.localToWorld(v); const q=out[kn[b].name]??={n:9,x:0,z:0,u:0}; if(v.y<q.n){q.n=v.y;q.x=v.x;q.z=v.z;} if(v.y<-.002) q.u++; }
 return Object.fromEntries(Object.entries(out).map(([k,q])=>[k,[Math.round(q.n*1000),Math.round(q.x*1000),Math.round(q.z*1000),q.u]])) }'''
async def messen(liste,zeig=None):
    async with async_playwright() as p:
        br,pg,fe=await start(p); R=[]
        for h,z,o in liste:
            r=await pg.evaluate(JS,[h,z,o]); print(h,z,'\n ',{k:v for k,v in r.items()})
            if zeig: 
                q=[]
                for az,el in ((.75,.16),(1.57,.06),(-.9,.3),(3.0,.35)): b=bild(await pg.evaluate('a=>schau(...a)',[az,el,1.45,.12,430,330])); q.append(cv2.resize(b[:,:,:3],(430,330),interpolation=cv2.INTER_AREA))
                R.append(np.hstack(q))
        if zeig: cv2.imwrite(zeig,np.vstack(R),[1,88])
        print(fe[:3]); await br.close()
if __name__=='__main__': asyncio.run(messen([('liegt',{},{}),('schlaeft',{},{'schlaf':True}),('sitzt',{},{})]))
