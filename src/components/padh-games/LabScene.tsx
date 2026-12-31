import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PORTALS, type PortalId } from "./journey";

type Direction = { x: number; z: number };
type Props = { active: PortalId | null; variant: number; completed: PortalId[]; target: PortalId | null; onNear: (id: PortalId | null) => void; onTarget: (id: PortalId) => void; paused: boolean; direction: Direction };
const color = (id: PortalId) => PORTALS.find(p => p.id === id)!.color;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const standard = (hex: THREE.ColorRepresentation, roughness = 0.7) => new THREE.MeshStandardMaterial({ color: hex, roughness });
function mesh<M extends THREE.Material>(geometry: THREE.BufferGeometry, material: M, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); return m;
}
function label(text: string) {
  const c = document.createElement("canvas"); c.width = 768; c.height = 128;
  const ctx = c.getContext("2d"); if (!ctx) return new THREE.Group();
  ctx.font = "bold 46px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff3d4"; ctx.fillText(text, 384, 64, 730);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sprite.scale.set(5.4, 0.9, 1); return sprite;
}
function doctor() {
  const person = new THREE.Group();
  const purple = standard("#8155ad"), dark = standard("#272538"), skin = standard("#a96037"), hair = standard("#211818"), white = standard("#eee7ef"), gold = standard("#f2c14e"), glasses = standard("#191322");
  const sphere = (r: number, mat: THREE.Material, x: number, y: number, z: number) => mesh(new THREE.SphereGeometry(r, 16, 12), mat, x, y, z);
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => mesh(new THREE.BoxGeometry(w,h,d), mat,x,y,z);
  person.add(box(.65,.8,.42,purple,0,1.05,0), box(.24,.68,.44,dark,0,1.08,.01), sphere(.32,skin,0,1.76,0), box(.23,.18,.24,skin,0,1.52,0));
  for(let i=0;i<12;i++) { const a=i*Math.PI/6; person.add(sphere(.13,hair,Math.cos(a)*.24,1.99+Math.sin(i*2)*.026,Math.sin(a)*.23)); }
  person.add(sphere(.22,hair,0,2.02,0),sphere(.06,skin,-.31,1.76,0),sphere(.06,skin,.31,1.76,0),sphere(.07,skin,0,1.74,.28));
  for(const x of [-.13,.13]) { const rim=mesh(new THREE.TorusGeometry(.105,.018,8,20),glasses,x,1.81,.285); person.add(rim,sphere(.025,dark,x,1.81,.3)); }
  person.add(box(.075,.025,.025,glasses,0,1.81,.3), box(.22,.045,.05,hair,0,1.62,.265), box(.08,.18,.03,gold,-.22,1.31,.23));
  const legs=[], arms=[];
  for(const sign of [-1,1]) {
    const leg = new THREE.Group(); leg.position.set(sign*.16,.7,0);
    leg.add(box(.225,.59,.24,dark,0,-.25,0),box(.25,.13,.36,white,0,-.59,.05)); person.add(leg); legs.push(leg);
    const arm=new THREE.Group(); arm.position.set(sign*.43,1.38,0);
    arm.add(box(.22,.53,.24,purple,0,-.23,0),sphere(.12,skin,0,-.53,0)); person.add(arm); arms.push(arm);
    if(sign===-1) arm.add(box(.23,.34,.08,dark,-.08,-.39,.15),box(.23,.035,.085,gold,-.08,-.26,.15));
  }
  return { person, legs, arms };
}
export default function LabScene(props: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const latest = useRef(props); latest.current = props;
  const [available, setAvailable] = useState(true);
  useEffect(() => {
    const host = mount.current; if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" }); }
    catch { setAvailable(false); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setClearColor("#10091d"); renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-hidden","true"); host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color("#10091d"); scene.fog = new THREE.Fog("#10091d", 24, 52);
    const camera = new THREE.PerspectiveCamera(56,1,.1,80); camera.position.set(0,5.3,12);
    scene.add(new THREE.HemisphereLight("#f5e1ff","#59446d",2.5));
    const light = new THREE.DirectionalLight("#ffe4a7",2.8); light.position.set(3,8,7); scene.add(light);
    const hub = new THREE.Group(); scene.add(hub);
    const floor = mesh(new THREE.CylinderGeometry(12,12,.18,80),standard("#211538"),0,-.12,0); hub.add(floor);
    for(const r of [2,5.5,9,11.5]) { const ring = mesh(new THREE.RingGeometry(r-.035,r+.035,96),new THREE.MeshBasicMaterial({color:"#9a79d7",side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; ring.position.y=.01; hub.add(ring); }
    const core = mesh(new THREE.IcosahedronGeometry(1.18,2),new THREE.MeshBasicMaterial({color:"#b88ef1",wireframe:true}),0,2.4,0); hub.add(core);
    hub.add(mesh(new THREE.CylinderGeometry(.6,1,1.1,24),standard("#493669"),0,.55,0));
    const starPos = new Float32Array(210*3); for(let i=0;i<210;i++){ const a=i*2.39996; const r=16+(i%13); starPos.set([Math.cos(a)*r,2+(i%17),Math.sin(a)*r],i*3); }
    const starGeo=new THREE.BufferGeometry(); starGeo.setAttribute("position",new THREE.BufferAttribute(starPos,3));
    scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:"#c5b5e3",size:.075})));
    const portalMeshes = PORTALS.map((p,i) => {
      // Arc ahead of avatar in a third-person layout, all five destinations reachable.
      const a = -Math.PI/2 + (i-2)*.72;
      const position=v(Math.cos(a)*9,0,Math.sin(a)*9);
      const group=new THREE.Group(); group.position.copy(position); group.lookAt(0,0,0); group.userData.portal=p.id;
      const ring=mesh(new THREE.TorusGeometry(1.24,.14,16,48),new THREE.MeshStandardMaterial({color:p.color,emissive:p.color,emissiveIntensity:.65}),0,1.5,0);
      const door=mesh(new THREE.CircleGeometry(1.12,40),new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:.16,side:THREE.DoubleSide}),0,1.5,0);
      const name=label(p.title); name.position.set(0,3.24,0); group.add(ring,door,name,mesh(new THREE.CylinderGeometry(1.55,1.65,.16,32),standard("#594172"),0,.07,0)); hub.add(group);
      const path=new THREE.Group(); for(let j=1;j<7;j++){const f=j/7; path.add(mesh(new THREE.CylinderGeometry(.095,.095,.02,10),new THREE.MeshBasicMaterial({color:p.color}),position.x*f,.025,position.z*f));} hub.add(path);
      return { id:p.id, position, group, ring, door };
    });
    const chamber=new THREE.Group(); scene.add(chamber);
    const ground=mesh(new THREE.CylinderGeometry(7,7,.16,64),standard("#30224b"),0,-.12,0); chamber.add(ground);
    const objects=new THREE.Group(); chamber.add(objects);
    const { person, legs, arms }=doctor(); person.position.set(0,0,4.2); scene.add(person);
    const shadow=mesh(new THREE.CircleGeometry(.48,32),new THREE.MeshBasicMaterial({color:"#07040d",transparent:true,opacity:.5})); shadow.rotation.x=-Math.PI/2; shadow.position.y=.012; scene.add(shadow);
    const dispose=(root:THREE.Object3D)=>{const materials=new Set<THREE.Material>();root.traverse(obj=>{const m=obj as THREE.Mesh; if(m.geometry)m.geometry.dispose();if(m.material) (Array.isArray(m.material)?m.material:[m.material]).forEach(x=>materials.add(x));});materials.forEach(m=>{const map=(m as THREE.MeshBasicMaterial).map;map?.dispose();m.dispose();});};
    const makeRoom=(id:PortalId,variant:number)=>{
      dispose(objects); objects.clear();
      const mat=standard(color(id)); const glow=new THREE.MeshBasicMaterial({color:color(id),transparent:true,opacity:.8});
      const add=(geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const object=mesh(geo,m,x,y,z);objects.add(object);return object;};
      if(id==="atencao"){ for(let i=0;i<4;i++){ const x=(i-1.5)*2.4; add(new THREE.CylinderGeometry(.6,.85,.25,24),mat,x,.12,-1); const orb=add(new THREE.OctahedronGeometry(i===variant-1?.68:.38),i===variant-1?glow:standard("#574269"),x,1.3,-1);orb.rotation.z=.25;} }
      if(id==="emocao"){ for(let i=0;i<3;i++){const m=add(new THREE.TorusGeometry(1+i*.7,.05,12,64),i===variant%3?glow:standard("#79516b"),0,.08+i*.03,-1);m.rotation.x=-Math.PI/2;} add(new THREE.SphereGeometry(.8,24,18),mat,0,1.6,-1); }
      if(id==="memoria"){for(let i=0;i<4;i++){const m=add(new THREE.BoxGeometry(1.05,1.5,.18), i===variant-1?glow:mat,(i-1.5)*1.6,1.2,-1.4);m.rotation.y=(i-1.5)*.16;} }
      if(id==="imaginacao"){for(let i=0;i<3;i++){const x=(i-1)*3;add(new THREE.CylinderGeometry(.09,.15,1.65,12),standard("#705139"),x,.83,-2);add(new THREE.IcosahedronGeometry(i===variant-1?1.05:.7,1), mat,x,2,-2);} if(variant===2){for(let i=0;i<8;i++)add(new THREE.BoxGeometry(.9,.12,.32),glow,0,.3,-.9-i*.34);} else if(variant===1){add(new THREE.BoxGeometry(2.3,.15,1),glow,0,1,-2.5);} else if(variant===3){add(new THREE.BoxGeometry(2,.3,.65),glow,0,.6,-1.4);} }
      if(id==="escolha"){for(const sign of [-1,1]){const selected=(sign<0&&variant===1)||(sign>0&&variant===2);for(let i=0;i<9;i++)add(new THREE.BoxGeometry(.65,.09,.44),selected?glow:standard("#47596b"),sign*i*.39,.07,-i*.38);const arch=add(new THREE.TorusGeometry(.85,.11,12,40),selected?glow:mat,sign*3.1,1.1,-3.5);arch.rotation.y=sign*.18;}}
    };
    let priorActive:PortalId|null=null, priorVariant=-1, priorNear:PortalId|null=null, priorTarget:PortalId|null=null, target:THREE.Vector3|null=null;
    const keys=new Set<string>(); const kdown=(e:KeyboardEvent)=>{if(latest.current.active || latest.current.paused || /INPUT|TEXTAREA|BUTTON/.test((e.target as HTMLElement)?.tagName ?? ""))return;if(["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(e.key.toLowerCase())){e.preventDefault();keys.add(e.key.toLowerCase());}};
    const kup=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase()); const blur=()=>keys.clear();
    window.addEventListener("keydown",kdown);window.addEventListener("keyup",kup);window.addEventListener("blur",blur);
    const ray=new THREE.Raycaster();
    const click=(e:PointerEvent)=>{if(latest.current.active||latest.current.paused)return;const rect=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hit=ray.intersectObjects(portalMeshes.map(p=>p.group),true)[0];let obj=hit?.object;while(obj&&!obj.userData.portal)obj=obj.parent as THREE.Object3D;if(obj?.userData.portal)latest.current.onTarget(obj.userData.portal);};
    renderer.domElement.addEventListener("pointerup",click);
    const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.fov=w/h<1.2?72:58;camera.updateProjectionMatrix();renderer.setSize(w,h,true);};
    const observer=new ResizeObserver(resize);observer.observe(host);resize();
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const contextLost=(e:Event)=>{e.preventDefault();setAvailable(false);};renderer.domElement.addEventListener("webglcontextlost",contextLost);
    let raf=0,last=performance.now(), phase=0;
    const tick=(now:number)=>{
      raf=requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.05);last=now;const p=latest.current;
      if(p.active!==priorActive){priorActive=p.active;person.position.set(0,0,4.2);target=null;priorTarget=null;priorVariant=-1;keys.clear();}
      hub.visible=!p.active;chamber.visible=!!p.active;
      if(p.active&&p.variant!==priorVariant){priorVariant=p.variant;makeRoom(p.active,p.variant);}
      portalMeshes.forEach(({id,ring,door})=>{ring.material.emissiveIntensity=p.completed.includes(id)?1.65:.55;door.material.opacity=p.completed.includes(id)?.38:.16;});
      core.material.color.set(p.completed.length===5?"#ffd97b":"#b88ef1");
      if(!reduce&&!p.paused)core.rotation.y+=dt*.24;
      if(p.target!==priorTarget){priorTarget=p.target;target=portalMeshes.find(x=>x.id===p.target)?.position.clone()??null;}
      let mx=0,mz=0;
      if(!p.active&&!p.paused){
        mx=p.direction.x+(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
        mz=p.direction.z+(keys.has("s")||keys.has("arrowdown")?1:0)-(keys.has("w")||keys.has("arrowup")?1:0);
        if(Math.hypot(mx,mz)>.1)target=null;
        else if(target){mx=target.x-person.position.x;mz=target.z-person.position.z;if(Math.hypot(mx,mz)<1.1){target=null;mx=mz=0;}}
      }
      const len=Math.hypot(mx,mz);
      if(len>.1){person.position.x+=mx/len*6.5*dt;person.position.z+=mz/len*6.5*dt;
        const radius=Math.hypot(person.position.x,person.position.z);if(radius>10.8){person.position.x*=10.8/radius;person.position.z*=10.8/radius;}
        person.rotation.y=Math.atan2(mx,mz);phase+=dt*10;
      }
      for(let i=0;i<2;i++){const swing=len>.1&&!reduce?Math.sin(phase+i*Math.PI)*.44:0;legs[i].rotation.x=swing;arms[i].rotation.x=-swing*.72;}
      if(p.active)person.rotation.y=Math.PI;
      shadow.position.x=person.position.x;shadow.position.z=person.position.z;
      let near:PortalId|null=null;if(!p.active)for(const portal of portalMeshes)if(person.position.distanceTo(portal.position)<2.6)near=portal.id;
      if(near!==priorNear){priorNear=near;p.onNear(near);}
      const desired=p.active?v(0,6.8,13.5):v(person.position.x*.73,7.8,person.position.z+12.5);
      camera.position.lerp(desired,reduce?1:Math.min(1,dt*5));camera.lookAt(p.active?v(0,1.1,.2):v(person.position.x*.85,1.1,person.position.z-2.2));
      renderer.render(scene,camera);
    };raf=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener("keydown",kdown);window.removeEventListener("keyup",kup);window.removeEventListener("blur",blur);renderer.domElement.removeEventListener("pointerup",click);renderer.domElement.removeEventListener("webglcontextlost",contextLost);dispose(scene);renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <div className="relative w-full h-[clamp(300px,46vh,500px)] overflow-hidden bg-[#10091d]" aria-label={props.active ? "Ambiente tridimensional da dimensão selecionada" : "Laboratório tridimensional, com cinco portais"}>
    <div ref={mount} className="absolute inset-0" />
    {!available && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#211437] p-6 text-center"><img src="/imagens/doutor-poesia-personagem.webp" alt="Doutor Poesia" className="h-32 object-contain"/><p>Modo leve: o cenário 3D não está disponível neste aparelho. Você pode jogar todos os portais pelos botões abaixo.</p></div>}
  </div>;
}
