import * as THREE from "three";
/** Modelos originais compostos de primitivas Three.js, sem assets externos. */
export function createLantern(color:THREE.ColorRepresentation):{object:THREE.Group;core:THREE.Mesh<THREE.OctahedronGeometry,THREE.MeshStandardMaterial>}{
  const object=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.18,metalness:.45,roughness:.32});
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.43,.58,.18,24),mat);foot.position.y=.09;object.add(foot);
  const support=new THREE.Mesh(new THREE.CylinderGeometry(.055,.105,.65,12),mat);support.position.y=.48;object.add(support);
  const hoop=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,8,32),mat);hoop.position.y=1.14;object.add(hoop);
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(.31),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.55,roughness:.25,metalness:.32}));
  core.position.y=1.14;object.add(core);
  return {object,core};
}
export function createBridge(color:THREE.ColorRepresentation): {object:THREE.Group;tiles:THREE.Mesh<THREE.BoxGeometry,THREE.MeshStandardMaterial>[]} {
  const object=new THREE.Group();
  const tiles=Array.from({length:5},(_,i)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(1.55,.12,.51),new THREE.MeshStandardMaterial({color:0x32455e,emissive:color,emissiveIntensity:.035,roughness:.6,metalness:.15}));
    mesh.position.set(0,.11,2.8-i*.58);object.add(mesh);return mesh;
  });
  return {object,tiles};
}
export function createArch(color:THREE.ColorRepresentation){
  const object=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.22,metalness:.45,roughness:.35});
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.23,1.35,.18,32),new THREE.MeshStandardMaterial({color:0x2c4057,roughness:.75}));
  base.position.y=.09;object.add(base);
  const left=new THREE.Mesh(new THREE.CylinderGeometry(.085,.14,2.15,16),mat);left.position.set(-1.22,1.20,0);object.add(left);
  const right=left.clone();right.position.x=1.22;object.add(right);
  // Arco semicircular; não há grades nem figuras de inimigos.
  const top=new THREE.Mesh(new THREE.TorusGeometry(1.22,.085,10,48,Math.PI),mat);top.position.y=2.20;object.add(top);
  return {object,mat};
}
