import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Original PADH art. +Y up, front +Z. Each artifact is merged by palette
 * material: at most five opaque draws; no images, words, or imported models. */
export const ART_IDS = [
  "atencao","emocao","memoria","imaginacao","escolha",
  "mirror","mask","court","door","clock","binoculars","gavel",
  "mensagem","limites","feedback","possibilidades","decisao"
] as const;
export type ArtId = typeof ART_IDS[number];
export type WorldTheme = "laboratorio" | "prisao-interior" | "batalha-interior";
export const PALETTE = { gold:0xd8b46e, ivory:0xf4e6cb, purple:0x392353, dark:0x20132e, lavender:0x9577b8 };
type Finish = keyof typeof PALETTE;
function material(key:Finish):THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color:PALETTE[key], metalness:key==="gold"?.62:.12,
    roughness:key==="gold"?.34:.67,
    emissive:key==="gold"?0x6b4714:0x000000, emissiveIntensity:key==="gold"?.22:0
  });
}
/** Geometry is transformed once and merged by finish, then all temporary
 * primitives are disposed. Keeping only opaque surfaces avoids blend sorting. */
class Sculpt {
  private batches=new Map<Finish,THREE.BufferGeometry[]>();
  put(geo:THREE.BufferGeometry,finish:Finish,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
    geo.applyMatrix4(m);
    const flat=geo.index?geo.toNonIndexed():geo;
    if(flat!==geo)geo.dispose();
    const batch=this.batches.get(finish)??[];batch.push(flat);this.batches.set(finish,batch);
  }
  box(w:number,h:number,d:number,f:Finish,x=0,y=0,z=0,rz=0,ry=0){this.put(new THREE.BoxGeometry(w,h,d),f,x,y,z,0,ry,rz)}
  tube(r:number,h:number,f:Finish,x=0,y=0,z=0,rx=0,rz=0,rBottom=r){this.put(new THREE.CylinderGeometry(r,rBottom,h,16,1),f,x,y,z,rx,0,rz)}
  ring(r:number,t:number,f:Finish,x=0,y=0,z=0,rx=0,ry=0,rz=0,arc=Math.PI*2,sx=1,sy=1){this.put(new THREE.TorusGeometry(r,t,6,24,arc),f,x,y,z,rx,ry,rz,sx,sy,1)}
  ball(r:number,f:Finish,x=0,y=0,z=0,sx=1,sy=1,sz=1){this.put(new THREE.SphereGeometry(r,12,8),f,x,y,z,0,0,0,sx,sy,sz)}
  gem(r:number,f:Finish,x=0,y=0,z=0,sx=1,sy=1,sz=1){this.put(new THREE.OctahedronGeometry(r),f,x,y,z,0,0,0,sx,sy,sz)}
  line(a:THREE.Vector3,b:THREE.Vector3,r:number,f:Finish){
    const d=b.clone().sub(a),center=a.clone().add(b).multiplyScalar(.5);
    const g=new THREE.CylinderGeometry(r,r,d.length(),8,1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
    this.put(g,f,center.x,center.y,center.z);
  }
  finish(name:string){const group=new THREE.Group();group.name=name;
    for(const [f,gs] of this.batches){
      const combined=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!combined)throw new Error("PADH art geometry merge failed");
      combined.computeBoundingSphere();const mesh=new THREE.Mesh(combined,material(f));mesh.name=name+"-"+f;group.add(mesh);
    }return group;
  }
}
const V=(x:number,y:number,z=0)=>new THREE.Vector3(x,y,z);
export function createArtifact(id:ArtId):THREE.Group {
  const b=new Sculpt();
  switch(id){
    // Five original cognitive instruments.
    case "atencao": // objective lens in a fixed stand (not binoculars)
      b.ring(.64,.085,"gold");b.put(new THREE.CylinderGeometry(.51,.51,.12,24), "lavender",0,0,0,Math.PI/2);
      b.ring(.38,.035,"ivory",0,0,.11);b.gem(.14,"ivory",0,0,.16);
      b.tube(.07,.52,"gold",0,-.81);b.tube(.49,.14,"purple",0,-1.07);break;
    case "emocao": // a continuous pulse ribbon, no medical device claim
      {const p=[V(-.85,-.16),V(-.51,-.16),V(-.26,.36),V(.01,-.55),V(.27,.74),V(.51,-.16),V(.85,-.16)];
      p.slice(1).forEach((v,i)=>b.line(p[i],v,.065,"gold"));p.forEach(v=>b.ball(.078,"ivory",v.x,v.y,v.z));
      b.box(1.88,.12,.36,"purple",0,-.78);break;}
    case "memoria": // bound archive folios, no lettering
      for(let i=0;i<3;i++){const y=-.52+i*.36;const rz=[-.08,.09,-.02][i];b.box(1.34,.26,.72,"ivory",0,y,0,rz);b.box(1.43,.045,.78,i===1?"lavender":"purple",0,y+.16,0,rz);b.box(1.43,.045,.78,"gold",0,y-.16,0,rz);}
      b.gem(.19,"gold",0,.73);break;
    case "imaginacao": // asymmetric folding star / origami
      b.gem(.61,"ivory",0,.0,0,1,1.25,.70);b.gem(.41,"lavender",-.53,.29,.0,1.2,.65,.6);
      b.gem(.34,"gold",.55,.45,.10,1.15,1.2,.65);b.gem(.30,"gold",.37,-.45,.05,1,.7,.5);break;
    case "escolha": // two paths branch from a single origin, orientation not prescription
      b.line(V(0,-.87),V(0,-.15),.085,"gold");
      b.line(V(0,-.15),V(-.57,.43),.075,"ivory");b.line(V(0,-.15),V(.57,.43),.075,"lavender");
      for(const [x,f] of [[-.57,"ivory"],[.57,"lavender"]] as const){b.put(new THREE.ConeGeometry(.18,.35,12),f,x,.57,.0,0,0,x<0?.56:-.56);}
      b.ball(.136,"gold",0,-.15);b.tube(.41,.13,"purple",0,-.96);break;
    // Seven symbols preserved from Evaldo's book.
    case "mirror":
      b.ring(.62,.078,"gold",0,.06,0,0,0,0,Math.PI*2,1,1.27);
      b.put(new THREE.CircleGeometry(.60,32),"lavender",0,.06,.025,0,0,0,1,1.26,1);
      b.ring(.54,.027,"ivory",0,.06,.043,0,0,0,Math.PI*2,1,1.27);
      b.line(V(-.3,-.20,.065),V(-.05,.38,.065),.025,"ivory");
      b.tube(.07,.42,"gold",0,-.91);b.tube(.42,.12,"purple",0,-1.14);break;
    case "mask": { // sculpted crescent mask with eye cutouts, no real face
      const shape=new THREE.Shape();shape.moveTo(-.81,.45);shape.quadraticCurveTo(-.67,.87,0,.70);shape.quadraticCurveTo(.67,.87,.81,.45);shape.quadraticCurveTo(.78,-.22,.31,-.36);shape.quadraticCurveTo(0,-.18,-.31,-.36);shape.quadraticCurveTo(-.78,-.22,-.81,.45);
      for(const x of [-.39,.39]){const hole=new THREE.Path();hole.absellipse(x,.27,.215,.108,0,Math.PI*2,true);shape.holes.push(hole);}
      b.put(new THREE.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:1,curveSegments:10}),"gold",0,0,-.06);
      b.gem(.16,"ivory",0,.52,.14,.8,1,.55);b.ring(.24,.025,"lavender",0,-.03,.15,0,0,Math.PI,Math.PI);break;}
    case "court":
      b.tube(.13,1.25,"gold",0,-.09);b.tube(.47,.15,"purple",0,-.78);b.box(1.55,.09,.13,"gold",0,.52);
      for(const x of [-.61,.61]){b.line(V(x,.5),V(x-.18,-.10),.021,"ivory");b.line(V(x,.5),V(x+.18,-.10),.021,"ivory");b.tube(.31,.075,"gold",x,-.13,0,0,0,.23);}
      b.ball(.14,"ivory",0,.64);break;
    case "door":
      b.box(.94,1.56,.17,"purple");for(const x of [-.58,.58]){b.box(.15,1.77,.27,"gold",x,-.01);b.box(.08,1.51,.06,"ivory",x*.76,0,.12);}
      b.box(1.32,.15,.28,"gold",0,.88);b.box(.64,.48,.04,"lavender",0,.38,.105);b.box(.64,.43,.04,"lavender",0,-.37,.105);b.ball(.085,"gold",.29,-.05,.18);break;
    case "clock":
      b.ring(.73,.084,"gold");b.put(new THREE.CircleGeometry(.70,32),"ivory",0,0,.02);
      for(let i=0;i<12;i++){const a=i*Math.PI/6;b.box(.04,i%3===0?.13:.08,.045,"purple",Math.sin(a)*.59,Math.cos(a)*.59,.06,-a);}
      b.line(V(0,0,.11),V(-.12,.35,.11),.038,"purple");b.line(V(0,0,.11),V(.46,-.16,.11),.026,"gold");b.ball(.073,"gold",0,0,.14);break;
    case "binoculars":
      for(const x of [-.38,.38]){b.tube(.28,.80,"purple",x,0,0,Math.PI/2);b.ring(.25,.061,"gold",x,0,.43);b.put(new THREE.CircleGeometry(.22,24),"lavender",x,0,.45);b.ring(.20,.046,"ivory",x,0,-.44);}
      b.box(.49,.18,.34,"gold");break;
    case "gavel":
      b.tube(.23,.71,"gold",-.16,.38,.04,0,Math.PI/2);b.tube(.26,.12,"ivory",-.52,.38,.04,0,Math.PI/2);b.tube(.26,.12,"ivory",.20,.38,.04,0,Math.PI/2);
      b.line(V(-.16,.34,.04),V(.44,-.56,.04),.075,"purple");b.tube(.55,.14,"gold",0,-.81);b.tube(.43,.045,"purple",0,-.72);break;
    // Five encounter artifacts. Never "weapons" or enemy bodies.
    case "mensagem":
      b.box(1.49,.98,.19,"ivory");b.line(V(-.72,.44,.12),V(0,-.07,.12),.035,"gold");b.line(V(0,-.07,.12),V(.72,.44,.12),.035,"gold");
      b.line(V(-.72,-.45,.12),V(-.31,-.08,.12),.026,"lavender");b.line(V(.72,-.45,.12),V(.31,-.08,.12),.026,"lavender");b.gem(.15,"gold",0,-.07,.17,.9,.9,.45);break;
    case "limites":
      for(const x of [-.48,.48]){b.tube(.27,.48,x<0?"ivory":"purple",x,-.11,0,0,0,.21);b.ring(.28,.043,"gold",x,.14,0,Math.PI/2);b.ring(.16,.04,"gold",x+(x<0?-.32:.32),-.06,0,0,0,0,Math.PI*2, .72,1.12);}
      b.box(1.83,.12,.73,"lavender",0,-.42);break;
    case "feedback": // tuning fork and two wave crescents, distinct from the archive
      b.line(V(0,-.76),V(0,-.04),.075,"gold");b.ring(.27,.08,"gold",0,.18,0,0,0,Math.PI,Math.PI);
      for(const x of [-.27,.27])b.line(V(x,.18),V(x,.80),.073,"ivory");
      b.ring(.59,.035,"lavender",0,.37,-.10,0,0,.1,1.05);b.ring(.79,.027,"lavender",0,.37,-.10,0,0,2.0,1.05);break;
    case "possibilidades":
      b.ball(.41,"purple",0,-.43,0,1,.50,.86);b.line(V(0,-.38),V(0,.68),.047,"gold");
      b.ball(.36,"ivory",-.29,.28,.05,1.33,.40,.34);
      b.ball(.31,"lavender",.28,.55,.03,1.25,.39,.35);b.gem(.12,"gold",0,.82);break;
    case "decisao": // two dovetail forms meeting, not one defeating the other
      b.box(.67,.89,.24,"ivory",-.43,.0,0);b.box(.67,.89,.24,"lavender",.43,.0,0);
      b.box(.31,.28,.25,"ivory",.05,.20,0,0);b.box(.31,.28,.25,"lavender",-.05,-.20,0,0);
      b.ring(.20,.036,"gold",0,0,.16);break;
  }
  const result=b.finish("padh-"+id);
  // Bound all artwork to a predictable envelope so it fits existing portals.
  const bounds=new THREE.Box3().setFromObject(result),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  result.children.forEach(m=>m.position.sub(center));
  const fit=1.72/Math.max(size.x,size.y,size.z);result.scale.setScalar(fit);
  return result;
}

/** Architecture, no collision geometry. The single-sided inner wall is visible
 * from inside but culled when the third-person camera crosses outside. */
export function createShell(theme:WorldTheme):THREE.Group {
  const g=new THREE.Group();g.name="padh-shell-"+theme;
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(15.2,15.2,5.4,64,1,true),new THREE.MeshStandardMaterial({color:0x513564,roughness:.95,side:THREE.BackSide}));
  wall.name="padh-wall";wall.position.y=2.82;g.add(wall);
  const b=new Sculpt();
  // Continuous plinth/cornice: horizontal geometry is thin and outside playable area.
  for(const [y,f,r] of [[.13,"purple",14.93],[.37,"gold",14.96],[4.94,"lavender",15.02],[5.47,"gold",15.08]] as const)
    b.ring(r,.055,f,0,y,0,Math.PI/2,0,0);
  // Inlaid path borders differentiate three world motifs: radial spokes, chamber
  // dividers, and pairs of stepping lines. Flat inlays cannot block movement.
  const n=theme==="prisao-interior"?7:5;
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n+(theme==="laboratorio"?-Math.PI/2:Math.PI/n);
    const origin=V(Math.sin(a)*7.1,.037,Math.cos(a)*7.1);
    const end=V(Math.sin(a)*9.45,.037,Math.cos(a)*9.45);
    if(theme==="batalha-interior"){
      const side=V(Math.cos(a)*.36,0,-Math.sin(a)*.36);
      b.line(origin.clone().add(side),end.clone().add(side),.023,"gold");
      b.line(origin.clone().sub(side),end.clone().sub(side),.023,"ivory");
    }else b.line(origin,end,.024,theme==="laboratorio"?"gold":"lavender");
  }
  g.add(b.finish("padh-inlay-"+theme));return g;
}

/** Repeated ARCHITECTURE, not repeated symbolic content. Trim never overlaps
 * clues, lamps, bridge tiles or movement hit areas. */
export function createPortalSurround(theme:WorldTheme):THREE.Group{
  const b=new Sculpt();
  const r=theme==="prisao-interior"?1.78:theme==="laboratorio"?1.63:1.30;
  b.ring(r,.045,"gold",0,.18,0,Math.PI/2);
  b.ring(r+.055,.035,"purple",0,.075,0,Math.PI/2);
  if(theme!=="batalha-interior"){
    // Half-height gilded architectural shoulders, outside opening.
    for(const x of [-1.93,1.93]){
      b.box(.39,.16,.46,"purple",x,.08,-.22);
      b.box(.29,.95,.33,"purple",x,.63,-.22);
      b.box(.26,.045,.38,"gold",x,1.12,-.22);
      b.box(.06,.73,.04,"gold",x,.64,-.03);
      b.gem(.15,"ivory",x,1.25,-.22,.72,1,.72);
    }
  }
  return b.finish("padh-portal-trim-"+theme);
}
