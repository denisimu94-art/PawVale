// Licht für alle Zimmer: warmer Himmel, tiefe Nachmittagssonne von links
import * as THREE from 'three';
export function lichter(szene, rd){
  szene.add(new THREE.HemisphereLight(0xfff8ee, 0xf0d6b8, 2.35));
  const sonne = new THREE.DirectionalLight(0xffdfb0, 1.35);
  sonne.position.set(-6.2, 8.2, 3.6); sonne.castShadow = true;
  sonne.shadow.mapSize.set(2048,2048); sonne.shadow.bias = -0.0005; sonne.shadow.normalBias = 0.025; sonne.shadow.radius = 5;
  Object.assign(sonne.shadow.camera, {left:-6.6,right:6.6,top:6.2,bottom:-6.2,near:1,far:24});
  szene.add(sonne); return {sonne};
}
