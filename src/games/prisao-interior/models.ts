import * as THREE from "three";
import type { SymbolId } from "./content";

// Sete modelos 3D originais, procedurais: sem download, textura ou licença externa.
export function createSymbol(id: SymbolId, color: THREE.ColorRepresentation): THREE.Group {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({color, metalness:.55, roughness:.3, emissive:color, emissiveIntensity:.14});
  const dark = new THREE.MeshStandardMaterial({color:0x302545, metalness:.35, roughness:.58});
  const glass = new THREE.MeshStandardMaterial({color:0xa9d5e9, metalness:.82, roughness:.18});
  const ivory = new THREE.MeshStandardMaterial({color:0xffebcb, roughness:.38});
  const add = (geom: THREE.BufferGeometry, mat: THREE.Material, x=0,y=0,z=0) => {
    const m = new THREE.Mesh(geom,mat); m.position.set(x,y,z); g.add(m); return m;
  };
  const box=(w:number,h:number,d:number,mat:THREE.Material,x=0,y=0,z=0)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  const sphere=(r:number,mat:THREE.Material,x=0,y=0,z=0)=>add(new THREE.SphereGeometry(r,16,12),mat,x,y,z);
  const cyl=(r:number,h:number,mat:THREE.Material,x=0,y=0,z=0)=>add(new THREE.CylinderGeometry(r,r,h,20),mat,x,y,z);
  const ring=(r:number,th:number,mat:THREE.Material,x=0,y=0,z=0)=>add(new THREE.TorusGeometry(r,th,8,36),mat,x,y,z);
  switch(id){
    case "mirror": {
      const frame=ring(.63,.09,gold); frame.scale.y=1.32;
      const face=add(new THREE.CircleGeometry(.60,40),glass,0,0,.01); face.scale.y=1.3;
      box(.13,.5,.13,dark,0,-1); box(.7,.12,.38,gold,0,-1.18); break;
    }
    case "mask": {
      const mask=sphere(.7,gold);mask.scale.set(1,1.23,.26);
      for(const x of [-.27,.27]) {const eye=sphere(.18,dark,x,.16,.16);eye.scale.set(1,.52,.3);}
      const mouth=ring(.16,.032,dark,0,-.29,.17);mouth.scale.y=.3;break;
    }
    case "court": {
      cyl(.19,1.3,gold,0,-.05); cyl(.48,.13,dark,0,-.76);
      box(1.35,.10,.12,gold,0,.49);
      for(const x of [-.54,.54]){
        cyl(.018,.58,gold,x,.15); const tray=add(new THREE.CylinderGeometry(.27,.22,.075,22),dark,x,-.17);tray.position.z=.03;
      }sphere(.15,gold,0,.64);break;
    }
    case "door":
      box(.92,1.62,.14,dark);box(.13,1.8,.24,gold,-.53);box(.13,1.8,.24,gold,.53);box(1.18,.13,.24,gold,0,.91);
      sphere(.075,gold,.30,0,.13);box(.65,.08,.07,gold,0,.39,.10);box(.65,.08,.07,gold,0,-.39,.10);break;
    case "clock": {
      ring(.72,.08,gold);add(new THREE.CircleGeometry(.70,40),ivory,0,0,.015);
      for(let i=0;i<12;i++){const a=i*Math.PI/6;const mark=box(.035,.105,.04,dark,Math.sin(a)*.58,Math.cos(a)*.58,.06);mark.rotation.z=-a;}
      const hand1=box(.06,.36,.05,dark,.02,.13,.10);hand1.rotation.z=-.28;
      const hand2=box(.04,.55,.05,dark,.18,-.08,.12);hand2.rotation.z=-Math.PI/2.8;sphere(.07,gold,0,0,.16);break;
    }
    case "binoculars":
      for(const x of [-.37,.37]){
        const body=cyl(.29,.72,dark,x,0);body.rotation.x=Math.PI/2;
        const rim=ring(.25,.075,gold,x,0,.37);rim.rotation.y=0;
        add(new THREE.CircleGeometry(.23,32),glass,x,0,.40);
      }box(.50,.18,.25,gold);break;
    case "gavel": {
      const assembly=new THREE.Group();
      const head=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.70,24),gold);head.rotation.z=Math.PI/2;head.position.y=.35;assembly.add(head);
      const handle=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,1.0,12),dark);handle.position.y=-.22;assembly.add(handle);
      assembly.rotation.z=-.65;g.add(assembly);cyl(.50,.16,gold,0,-.84);break;
    }
  }
  // Dispose materials that were not used by this symbol; used ones are disposed with the scene.
  const used = new Set<THREE.Material>();
  g.traverse(obj=>{if(obj instanceof THREE.Mesh) used.add(obj.material as THREE.Material)});
  [gold,dark,glass,ivory].forEach(m=>{if(!used.has(m))m.dispose()});
  return g;
}
