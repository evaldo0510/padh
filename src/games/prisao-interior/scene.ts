import {createDoutorRig} from "../avatar/doutorRig";
import {createPortalSurround} from "../visual/artFactory";
import {compactScene,fitArtRenderer,installWorldArt,markArtFrame,artStatsEnabled} from "../visual/worldArt";
import * as THREE from "three";
import { PRISONS, type PrisonId } from "./content";
import { createSymbol } from "./models";

type ClueIndex = 0 | 1;
export type Nearby = {kind:"portal"; id:PrisonId} | {kind:"clue";id:PrisonId; index:ClueIndex} | null;
export interface WorldState {
  phase: "explore" | "dialogue" | "clues" | "challenge" | "reflect" | "practice" | "finish";
  active: PrisonId | null;
  completed: readonly PrisonId[];
  collected: readonly ClueIndex[];
  paused: boolean;
  reducedMotion: boolean;
}
export type Vector = {x:number; y:number};
export interface WorldController { travelTo(id:PrisonId):void; dispose():void }
type WorldOptions = {
  getState:()=>WorldState; getInput:()=>Vector; onResetInput:()=>void;
  onNearby:(value:Nearby)=>void; onInteract:(value:NonNullable<Nearby>)=>void;
  onError:(message:string)=>void;
};
function label(text:string, color:string){
  const c=document.createElement("canvas");c.width=512;c.height=128;
  const ctx=c.getContext("2d");
  if (!ctx) return new THREE.Group();
  ctx.fillStyle="#160d2ae8";ctx.fillRect(0,10,512,108);
  ctx.font="bold 38px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle=color;ctx.fillText(text,256,64,480);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.scale.set(3.65,.76,1);return s;
}
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function createWorld(host:HTMLElement, opts:WorldOptions):WorldController {
  const renderer=new THREE.WebGLRenderer({antialias:!compactScene(host),alpha:false,powerPreference:"high-performance"});
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.setClearColor(0x11091e);renderer.domElement.setAttribute("aria-hidden","true");
  host.appendChild(renderer.domElement);const stats=artStatsEnabled();
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x11091e);scene.fog=new THREE.Fog(0x11091e,24,48);
  const camera=new THREE.PerspectiveCamera(53,1,.1,80);
  scene.add(new THREE.HemisphereLight(0xf4e7ff,0x594078,1.85));
  const light=new THREE.DirectionalLight(0xffefd9,2.0);light.position.set(4,10,6);scene.add(light);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(14,80),new THREE.MeshStandardMaterial({color:0x271b43,roughness:.85}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const releaseArt=installWorldArt(scene,"prisao-interior",floor);
  for(const r of [3.1,6.7,10.2,13.8]){
    const ring=new THREE.Mesh(new THREE.RingGeometry(r-.025,r+.025,96),new THREE.MeshBasicMaterial({color:r===10.2?0xd5ad66:0x6f5298,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.025;scene.add(ring);
  }
  // Farol central, não bloqueia a caminhada.
  const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.6,.65,40),new THREE.MeshStandardMaterial({color:0x48325e,metalness:.25,roughness:.52}));pedestal.position.y=.325;scene.add(pedestal);
  const beacon=new THREE.Mesh(new THREE.IcosahedronGeometry(.78,1),new THREE.MeshStandardMaterial({color:0xf4d26f,emissive:0xa57b2c,emissiveIntensity:.58,metalness:.4,roughness:.25}));beacon.position.y=1.65;scene.add(beacon);
  const beacons=PRISONS.map((p,i)=>{
    const a=Math.PI*2*i/PRISONS.length;
    const m=new THREE.Mesh(new THREE.OctahedronGeometry(.16),new THREE.MeshStandardMaterial({color:p.color,emissive:p.color,emissiveIntensity:.12}));
    m.position.set(Math.sin(a)*2.05,.65,Math.cos(a)*2.05);scene.add(m);return m;
  });
  const points=new Float32Array(220*3);
  for(let i=0;i<220;i++){const angle=i*2.39996;const rad=17+(i%13);points.set([Math.cos(angle)*rad,2+(i*7%19)*.65,Math.sin(angle)*rad],i*3)}
  const stars=new THREE.BufferGeometry();stars.setAttribute("position",new THREE.BufferAttribute(points,3));scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0xb7a4de,size:.07,transparent:true,opacity:.5})));
  const portals=PRISONS.map((p,i)=>{
    // Sete câmaras radiais, abertas para um corredor comum.
    const angle=2*Math.PI*i/PRISONS.length+Math.PI/PRISONS.length;
    const group=new THREE.Group();
    group.position.set(Math.sin(angle)*10.5,0,Math.cos(angle)*10.5);
    group.rotation.y=angle+Math.PI; scene.add(group);
    const mat=new THREE.MeshStandardMaterial({color:p.color,emissive:p.color,emissiveIntensity:.23,metalness:.4,roughness:.4});
    const portal=new THREE.Mesh(new THREE.TorusGeometry(1.65,.12,10,48),mat);portal.position.y=1.85;group.add(portal);
    const plinth=new THREE.Mesh(new THREE.CylinderGeometry(1.72,1.86,.18,28),new THREE.MeshStandardMaterial({color:0x3d2c53,roughness:.75}));plinth.position.y=.09;group.add(plinth);group.add(createPortalSurround("prisao-interior"));
    const bars:THREE.Mesh[]=[];
    for(const x of [-.8,-.4,0,.4,.8]){
      const bar=new THREE.Mesh(new THREE.BoxGeometry(.10,2.35,.12),mat);bar.position.set(x,1.55,0);group.add(bar);bars.push(bar);
    }
    const turn=new THREE.Group();const artifact=createSymbol(p.model,p.color);artifact.scale.multiplyScalar(.78);turn.add(artifact);turn.position.set(0,1.85,.40);group.add(turn);
    const sign=label(p.title,p.color);sign.position.set(0,3.95,0);group.add(sign);
    const clueObjects=([0,1] as const).map(index=>{
      const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshStandardMaterial({color:p.color,emissive:p.color,emissiveIntensity:.6,roughness:.23,metalness:.35}));
      crystal.position.set(index===0?-1.8:1.8,.75,2.35);
      group.add(crystal);
      const text=label("Pista "+(index+1),p.color);text.scale.multiplyScalar(.5);text.position.set(crystal.position.x,1.45,crystal.position.z);group.add(text);
      return {index,crystal,text};
    });
    group.updateMatrixWorld(true);
    const entry=group.localToWorld(new THREE.Vector3(0,0,2.4));
    return {id:p.id, group, mat, bars, turn, sign, clueObjects, entry};
  });
  // Mantém a identidade existente do Doutor Poesia (sprite animado no espaço 3D).
  const avatar=new THREE.Group();avatar.position.set(0,0,4.8);scene.add(avatar);
  const rig=createDoutorRig(avatar,host,"prisao-interior"),rigTarget=new THREE.Vector3();
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.52,24),new THREE.MeshBasicMaterial({color:0x080510,transparent:true,opacity:.6}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.04;avatar.add(shadow);
  const fallback=new THREE.Group();avatar.add(fallback);
  const coat=new THREE.Mesh(new THREE.CapsuleGeometry(.31,.68,4,10),new THREE.MeshStandardMaterial({color:0xeacfa1}));coat.position.y=.78;fallback.add(coat);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),new THREE.MeshStandardMaterial({color:0xb9815b}));head.position.y=1.47;fallback.add(head);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));sprite.visible=false;sprite.position.y=1.07;avatar.add(sprite);
  const frames:(THREE.Texture|null)[]=Array(4).fill(null);
  let disposed=false, contextFailed=false;
  const pending:THREE.Texture[]=[];
  const loader=new THREE.TextureLoader();
  for(let i=0;i<4;i++){
    const tex=loader.load("/imagens/doutor-andando-"+(i+1)+".png",loaded=>{
      if(disposed){loaded.dispose();return;}
      loaded.colorSpace=THREE.SRGBColorSpace;frames[i]=loaded;
    },undefined,()=>{/* modelo de contingência permanece visível */});
    pending.push(tex);
  }
  const keyset=new Set<string>(); const movementKeys=new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"]);
  function reset(){keyset.clear();opts.onResetInput();}
  const keydown=(e:KeyboardEvent)=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable]"))return;
    if(opts.getState().paused)return;
    const k=e.key.toLowerCase();
    if(movementKeys.has(k)){e.preventDefault();keyset.add(k);}
    if(k==="e"&&!e.repeat&&nearby){e.preventDefault();opts.onInteract(nearby);}
  };
  const keyup=(e:KeyboardEvent)=>keyset.delete(e.key.toLowerCase());
  const lost=(e:Event)=>{e.preventDefault();contextFailed=true;reset();opts.onError("O 3D ficou indisponível. Você pode continuar pelos botões da sala.");};
  const visibility=()=>{if(document.hidden)reset();};
  window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);window.addEventListener("blur",reset);
  document.addEventListener("visibilitychange",visibility);renderer.domElement.addEventListener("webglcontextlost",lost);
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);fitArtRenderer(renderer,host);camera.aspect=w/h;camera.updateProjectionMatrix()};
  const ro=new ResizeObserver(resize);ro.observe(host);resize();
  const tmp=new THREE.Vector3(),camGoal=new THREE.Vector3(),look=new THREE.Vector3(),cameraToAvatar=new THREE.Vector3(),occluder=new THREE.Vector3();
  let last=performance.now(),elapsed=0,raf=0,nearby:Nearby=null,facing=1;
  let lastNearKey="";
  function report(value:Nearby){
    const key=value?value.kind+":"+value.id+(value.kind==="clue"?":"+value.index:""):"";
    nearby=value;if(key!==lastNearKey){lastNearKey=key;opts.onNearby(value);}
  }
  function nearest(state:WorldState):Nearby{
    let best=Infinity,out:Nearby=null;
    for(const p of portals){
      if(state.phase==="explore"){
        const dist=avatar.position.distanceTo(p.entry);
        if(dist<2.05&&dist<best){best=dist;out={kind:"portal",id:p.id};}
      }
      if(state.phase==="clues"&&p.id===state.active){
        for(const c of p.clueObjects){
          if(state.collected.includes(c.index))continue;
          c.crystal.getWorldPosition(tmp);tmp.y=0;
          const d=avatar.position.distanceTo(tmp);
          if(d<1.2&&d<best){best=d;out={kind:"clue",id:p.id,index:c.index};}
        }
      }
    }return out;
  }
  function animate(now:number){
    if(disposed||contextFailed)return;
    raf=requestAnimationFrame(animate);
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    const state=opts.getState(); if(document.hidden)return;
    const canMove=!state.paused&&(state.phase==="explore"||state.phase==="clues");
    if(!canMove)keyset.clear();
    let x=0,z=0; const input=opts.getInput();
    if(canMove){
      x=Number(keyset.has("d")||keyset.has("arrowright"))-Number(keyset.has("a")||keyset.has("arrowleft"))+input.x;
      z=Number(keyset.has("s")||keyset.has("arrowdown"))-Number(keyset.has("w")||keyset.has("arrowup"))+input.y;
    }
    const moving=Math.hypot(x,z)>.1;
    if(moving){
      const n=Math.max(1,Math.hypot(x,z));avatar.position.x+=x/n*4.1*dt;avatar.position.z+=z/n*4.1*dt;
      const r=Math.hypot(avatar.position.x,avatar.position.z);
      if(r>12.65){avatar.position.x*=12.65/r;avatar.position.z*=12.65/r}
      if(r<1.9){const a=Math.atan2(avatar.position.x,avatar.position.z);avatar.position.set(Math.sin(a)*1.9,0,Math.cos(a)*1.9)}
      if(Math.abs(x)>.1)facing=x<0?-1:1;
    }
    if(!state.paused&&!state.reducedMotion)elapsed+=dt;
    const t=elapsed;
    const frame=frames[moving&&!state.reducedMotion?Math.floor(t*6)%4:1]||frames.find(f=>f);
    if(frame){
      sprite.visible=true;fallback.visible=false;
      if(sprite.material.map!==frame){sprite.material.map=frame;sprite.material.needsUpdate=true;}
      const img=frame.image as HTMLImageElement;
      sprite.scale.set(facing*2.05*((img.width||293)/(img.height||560)),2.05,1);
    }
    const lift=state.reducedMotion?0:Math.sin(t*2)*.04;sprite.position.y=1.04+lift;
    camGoal.set(avatar.position.x*.88,6.6,avatar.position.z*.88+8.0);
    if(state.reducedMotion)camera.position.copy(camGoal);else camera.position.lerp(camGoal,1-Math.exp(-dt*7));
    look.set(avatar.position.x,1.40,avatar.position.z-.9);camera.lookAt(look);
    beacon.rotation.y=t*.35;
    // Evita que um portal situado atrás do avatar tape o campo de visão.
    // Mantém a aproximação física e o portal ativo; só oculta obstáculos na linha câmera/personagem.
    cameraToAvatar.copy(avatar.position).sub(camera.position);cameraToAvatar.y=0;
    const viewLength=cameraToAvatar.length();cameraToAvatar.normalize();
    beacons.forEach((b,i)=>b.material.emissiveIntensity=state.completed.includes(PRISONS[i].id)?1.7:.12);
    for(const p of portals){
      const done=state.completed.includes(p.id);
      occluder.copy(p.group.position).sub(camera.position);occluder.y=0;
      const along=occluder.dot(cameraToAvatar);
      const lateral=Math.sqrt(Math.max(0,occluder.lengthSq()-along*along));
      const inForeground=along>-.4&&along<viewLength-1&&lateral<2.4;
      p.group.visible=!inForeground||p.id===state.active;
      p.sign.visible=!inForeground;
      p.mat.emissiveIntensity=done?1.5:(state.active===p.id ? .72 : .24);
      for(let i=0;i<p.bars.length;i++){
        const target=done?(i-2)*.72:(i-2)*.4;const y=done? .37:1.55;
        p.bars[i].position.x=state.reducedMotion?target:THREE.MathUtils.lerp(p.bars[i].position.x,target,clamp(dt*5,0,1));
        p.bars[i].position.y=state.reducedMotion?y:THREE.MathUtils.lerp(p.bars[i].position.y,y,clamp(dt*5,0,1));
        p.bars[i].scale.y=done ? .24 : 1;
      }
      p.turn.rotation.y=p.id===state.active?Math.atan2(camera.position.x-p.group.position.x,camera.position.z-p.group.position.z)-p.group.rotation.y:Math.sin(t*.7)*.28;
      p.clueObjects.forEach(c=>{const visible=state.phase==="clues"&&state.active===p.id&&!state.collected.includes(c.index);c.crystal.visible=visible;c.text.visible=visible;c.crystal.rotation.y=t*.85;c.crystal.position.y=.75+(state.reducedMotion?0:.10*Math.sin(t*2+c.index));});
    }
    report(canMove?nearest(state):null);
    const focus=portals.find(p=>p.id===(state.active??nearby?.id));
    const clueIndex=nearby?.kind==="clue"?nearby.index:null;
    const clue=clueIndex!==null?focus?.clueObjects.find(c=>c.index===clueIndex):undefined;
    const target=clue?clue.crystal.getWorldPosition(rigTarget):focus?focus.group.getWorldPosition(rigTarget):null;
    rig.frame({dt,x,z,moving,paused:state.paused,reducedMotion:state.reducedMotion,phase:state.phase,target,camera:camera.position});
    if(rig.isReady()){sprite.visible=false;fallback.visible=false;}
    renderer.render(scene,camera);markArtFrame(renderer,host,stats);
  }
  camera.position.set(0,6.6,12.2);camera.lookAt(0,1.4,3.9);
  raf=requestAnimationFrame(animate);
  return {
    travelTo(id){
      if(disposed)return;const portal=portals.find(p=>p.id===id);if(!portal)return;
      avatar.position.copy(portal.entry);reset();
      camGoal.set(avatar.position.x*.88,6.6,avatar.position.z*.88+8.0);camera.position.copy(camGoal);
    },
    dispose(){
      if(disposed)return;disposed=true;rig.dispose();releaseArt();cancelAnimationFrame(raf);ro.disconnect();reset();
      window.removeEventListener("keydown",keydown);window.removeEventListener("keyup",keyup);window.removeEventListener("blur",reset);
      document.removeEventListener("visibilitychange",visibility);renderer.domElement.removeEventListener("webglcontextlost",lost);
      const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>(pending);
      scene.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Points||obj instanceof THREE.Sprite){
        if("geometry" in obj)geometries.add(obj.geometry);
        const m=Array.isArray(obj.material)?obj.material:[obj.material];m.forEach(mat=>{materials.add(mat);const mapped=(mat as THREE.MeshBasicMaterial).map;if(mapped)textures.add(mapped);});
      }});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
      renderer.dispose();renderer.domElement.remove();
    }
  };
}
