import * as THREE from "three";
import { getGameJarvis, type GameId, type VoiceStatus } from "../../components/jarvis/gameBridge";

export const DOUTOR_GLB="/padh-games/avatar/doutor-poesia.glb";
export const MOTIONS=["repouso","caminhada","apresentar","apontar","refletir","celebrar"] as const;
export type DoutorMotion=typeof MOTIONS[number];
export interface FrameInput {
  dt:number; x:number; z:number; moving:boolean; paused:boolean; reducedMotion:boolean;
  phase:string; target?:THREE.Vector3|null; camera:THREE.Vector3;
}
const COMPLETION=new Set(["fim","finish","done"]);
const REFLECTION=new Set(["reflexao","reflect","pratica","practice"]);
const INTRO=new Set(["dialogo","dialogue","intro"]);
const POINT=new Set(["explorar","explore","clues","listen","cross","desafio","challenge","sort","choose"]);
/** Pure intent selector; actual Jarvis status, not synthesized speech or inferred emotion. */
export function selectDoutorMotion(input:{
  moving:boolean;reducedMotion:boolean;status:VoiceStatus;phase:string;target:boolean;celebrate:boolean;
}):DoutorMotion {
  if(input.reducedMotion)return "repouso";
  if(input.moving)return "caminhada";
  if(input.celebrate)return "celebrar";
  if(input.status==="speaking")return "apresentar";
  if(input.status==="thinking"||input.status==="listening")return "refletir";
  if(REFLECTION.has(input.phase))return "refletir";
  if(INTRO.has(input.phase))return "apresentar";
  if(input.target&&POINT.has(input.phase))return "apontar";
  return "repouso";
}
export interface DoutorRig {
  isReady():boolean;
  frame(input:FrameInput):void;
  dispose():void;
}
function disposeModel(root:THREE.Object3D) {
  const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>(),skeletons=new Set<THREE.Skeleton>();
  root.traverse(o=>{
    if(o instanceof THREE.SkinnedMesh)skeletons.add(o.skeleton);
    if(!(o instanceof THREE.Mesh))return;
    geometries.add(o.geometry);
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      materials.add(m);for(const value of Object.values(m))if(value instanceof THREE.Texture)textures.add(value);
    }
  });
  skeletons.forEach(s=>s.dispose());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
}
/** Attach to existing player root (feet at y=0). Existing movement, collision,
 * shadow, camera and official sprite fallback remain the caller's; no own RAF.
 * GLB is fetched from same site, with fetch cancellation on route disposal.
 */
export function createDoutorRig(parent:THREE.Object3D,host:HTMLElement,game:GameId):DoutorRig {
  const control=new AbortController();
  const pivot=new THREE.Group();pivot.name="PADH-DoutorPoesia-3D";pivot.visible=false;parent.add(pivot);
  const playerWorld=new THREE.Vector3();
  let disposed=false,ready=false,model:THREE.Object3D|null=null,mixer:THREE.AnimationMixer|null=null;
  const actions=new Map<DoutorMotion,THREE.AnimationAction>();\n  let active:DoutorMotion|null=null;
  let phaseBefore="",celebrationPending=false,celebrationPlaying=false,celebrationSeen=false,wasReduced=false;
  let yaw=0,firstFrame=true;
  host.dataset.padhAvatar="loading";
  function status(value:string){if(!disposed)host.dataset.padhAvatar=value}
  function setClip(name:DoutorMotion,immediate=false){
    if(!mixer)return;
    if(active===name&&!immediate)return;
    const next=actions.get(name);if(!next)return;
    const old=active?actions.get(active):undefined;
    if(immediate){mixer.stopAllAction();}
    else if(old&&old!==next)old.fadeOut(.18);
    next.reset().setEffectiveTimeScale(name==="caminhada"?1.42:1).setEffectiveWeight(1);
    next.setLoop(name==="celebrar"?THREE.LoopOnce:THREE.LoopRepeat,name==="celebrar"?1:Infinity);
    next.clampWhenFinished=name==="celebrar";next.play();
    if(!immediate)next.fadeIn(.18);
    active=name;host.dataset.padhMotion=name;
  }
  const onFinish=(e:{action:THREE.AnimationAction})=>{
    if(e.action===actions.get("celebrar"))celebrationPlaying=false;
  };
  const artworkOnly=new URLSearchParams(window.location.search).get("avatar")==="2d";
  if(artworkOnly)status("fallback");
  else (async()=>{
    let loaded:THREE.Object3D|null=null;
    try {
      const response=await fetch(DOUTOR_GLB,{signal:control.signal,cache:"default"});
      if(!response.ok)throw new Error("GLB "+response.status);
      const bytes=await response.arrayBuffer();if(disposed)return;
      const {GLTFLoader}=await import("three/examples/jsm/loaders/GLTFLoader.js");if(disposed)return;
      const gltf=await new GLTFLoader().parseAsync(bytes,"");loaded=gltf.scene;
      if(disposed){disposeModel(loaded);return;}
      const clips=new Map(gltf.animations.map(c=>[c.name,c]));
      if(MOTIONS.some(n=>!clips.has(n)))throw new Error("Clipes incompletos");
      let bones=0,skinned=0;
      loaded.traverse(o=>{if(o instanceof THREE.SkinnedMesh){skinned++;bones=Math.max(bones,o.skeleton.bones.length);o.frustumCulled=false;}});
      if(!skinned||bones<12)throw new Error("Rig inválido");
      loaded.updateMatrixWorld(true);
      const box=new THREE.Box3().setFromObject(loaded,true);
      const size=box.getSize(new THREE.Vector3());if(!Number.isFinite(size.y)||size.y<.2||size.y>10)throw new Error("Escala inválida");
      // Scale once and offset the lowest bind-pose point to the same floor.
      loaded.position.y-=box.min.y;pivot.scale.setScalar(2.05/size.y);
      pivot.add(loaded);model=loaded;loaded=null;
      mixer=new THREE.AnimationMixer(model);
      for(const name of MOTIONS)actions.set(name,mixer.clipAction(clips.get(name)!));
      mixer.addEventListener("finished",onFinish);
      ready=true;pivot.visible=true;host.dataset.padhRigBones=String(bones);setClip("repouso",true);status("rigged");
    } catch(err) {
      if(loaded)disposeModel(loaded);
      if(!disposed){ready=false;status("fallback");pivot.visible=false;}
    }
  })();

  return {
    isReady:()=>ready&&!disposed,
    frame(input) {
      if(disposed)return;
      const bridge=getGameJarvis(),valid=bridge.context?.game===game;
      const paused=input.paused||(valid&&bridge.paused);
      const voice:VoiceStatus=valid?bridge.status:"idle";
      if(input.phase!==phaseBefore){
        if(COMPLETION.has(input.phase)&&!celebrationSeen){celebrationPending=true;celebrationSeen=true;}
        else if(!COMPLETION.has(input.phase)){celebrationPending=false;celebrationPlaying=false;celebrationSeen=false;}
        phaseBefore=input.phase;
      }
      if(!ready||!mixer||paused)return;
      if(input.reducedMotion){
        celebrationPending=false;celebrationPlaying=false;
        if(!wasReduced||active!=="repouso"){setClip("repouso",true);mixer.update(0);}
        wasReduced=true;
      }else{
        if(wasReduced){active=null;wasReduced=false;}
        if(input.moving&&celebrationPlaying)celebrationPlaying=false;
        if(!input.moving&&celebrationPending){celebrationPending=false;celebrationPlaying=true;}
        const next=selectDoutorMotion({moving:input.moving,reducedMotion:false,status:voice,phase:input.phase,target:!!input.target,celebrate:celebrationPlaying});
        setClip(next);
        mixer.update(Math.min(.05,Math.max(0,input.dt)));
      }
      // +Z front in glTF. Orient body (not the player root), so movement and
      // shadow coordinates remain exact. Point at a real target, speak to camera.
      let angle=yaw;
      parent.getWorldPosition(playerWorld);
      if(input.moving)angle=Math.atan2(input.x,input.z);
      else if(active==="apontar"&&input.target)angle=Math.atan2(input.target.x-playerWorld.x,input.target.z-playerWorld.z);
      else if(firstFrame||active==="apresentar"||active==="refletir"||active==="celebrar")angle=Math.atan2(input.camera.x-playerWorld.x,input.camera.z-playerWorld.z);
      const diff=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw));
      yaw+=diff*(firstFrame||input.reducedMotion?1:1-Math.exp(-Math.max(0,input.dt)*9));pivot.rotation.y=yaw;firstFrame=false;
    },
    dispose(){
      if(disposed)return;disposed=true;ready=false;control.abort();
      if(mixer){mixer.removeEventListener("finished",onFinish);mixer.stopAllAction();if(model)mixer.uncacheRoot(model);}
      if(model)disposeModel(model);pivot.removeFromParent();actions.clear();model=null;mixer=null;
      delete host.dataset.padhAvatar;delete host.dataset.padhMotion;delete host.dataset.padhRigBones;
    }
  };
}
