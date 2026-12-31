import {createDoutorRig} from "../avatar/doutorRig";
import {createArtifact,createPortalSurround} from "../visual/artFactory";
import {compactScene,fitArtRenderer,installWorldArt,markArtFrame,artStatsEnabled} from "../visual/worldArt";
import * as THREE from "three";
import {ENCOUNTERS,type EncounterId} from "./content";
import {createArch,createBridge,createLantern} from "./models";

export type Phase="explore"|"intro"|"listen"|"sort"|"choose"|"cross"|"reflect"|"practice"|"done";
export type Nearby={kind:"encounter";id:EncounterId}|{kind:"voice";id:EncounterId;index:0|1}|{kind:"step";id:EncounterId}|null;
export type Vector={x:number;y:number};
export type WorldState={phase:Phase;active:EncounterId|null;heard:readonly (0|1)[];classified:number;choice:number|null;completed:readonly EncounterId[];paused:boolean;reducedMotion:boolean};
export interface WorldController { travelTo(id:EncounterId):void;dispose():void }
type Options={getState:()=>WorldState;getInput:()=>Vector;onResetInput:()=>void;onNearby:(n:Nearby)=>void;onInteract:(n:NonNullable<Nearby>)=>void;onError:(s:string)=>void};
function label(text:string,color:string,scale=1){
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=128;
  const c=canvas.getContext("2d");if(!c)return new THREE.Group();
  c.fillStyle="#20142ee6";c.fillRect(0,8,512,112);c.font="bold 34px system-ui";c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;c.fillText(text,256,64,480);
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));
  s.scale.set(3.4*scale,.67*scale,1);return s;
}
export function createWorld(host:HTMLElement,opts:Options):WorldController{
  const renderer=new THREE.WebGLRenderer({antialias:!compactScene(host),powerPreference:"high-performance"});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.setAttribute("aria-hidden","true");host.appendChild(renderer.domElement);const stats=artStatsEnabled();
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x130a24);scene.fog=new THREE.Fog(0x130a24,23,48);
  const camera=new THREE.PerspectiveCamera(56,1,.1,80);
  scene.add(new THREE.HemisphereLight(0xf6e8ff,0x523a75,1.85));
  const light=new THREE.DirectionalLight(0xffefd9,2.0);light.position.set(3,12,7);scene.add(light);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(13.5,80),new THREE.MeshStandardMaterial({color:0x392550,roughness:.83}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const releaseArt=installWorldArt(scene,"batalha-interior",floor);
  for(const r of [2.3,6.7,10.8,13.25]){
    const ring=new THREE.Mesh(new THREE.RingGeometry(r-.035,r+.035,96),new THREE.MeshBasicMaterial({color:r===6.7?0xc6aa67:0x7a5b9a,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.024;scene.add(ring);
  }
  // Duas esferas que permanecem acesas no centro: integração, não combate.
  const center=new THREE.Group();scene.add(center);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.34,1.55,.32,48),new THREE.MeshStandardMaterial({color:0x4b315f,metalness:.22,roughness:.6}));base.position.y=.16;center.add(base);
  const spheres=[0xc0a6ef,0xf1c575].map((color,i)=>{
    const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.45,2),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35,metalness:.35,roughness:.3}));mesh.position.set(i===0?-.62:.62,1.25,0);center.add(mesh);return mesh;
  });
  const link=new THREE.Mesh(new THREE.TorusGeometry(.92,.065,10,48),new THREE.MeshBasicMaterial({color:0xefd192}));link.rotation.x=Math.PI/2;link.position.y=.72;center.add(link);
  const starsPos=new Float32Array(190*3);
  for(let i=0;i<190;i++){const a=i*2.39996,r=16+i%16;starsPos.set([Math.cos(a)*r,2+(i*7%17)*.65,Math.sin(a)*r],i*3)}
  const starsGeo=new THREE.BufferGeometry();starsGeo.setAttribute("position",new THREE.BufferAttribute(starsPos,3));scene.add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0xdbc8ef,size:.065,transparent:true,opacity:.4})));
  const stations=ENCOUNTERS.map((entry,i)=>{
    const angle=2*Math.PI*i/ENCOUNTERS.length+Math.PI/ENCOUNTERS.length;
    const g=new THREE.Group();g.position.set(Math.sin(angle)*10.35,0,Math.cos(angle)*10.35);g.rotation.y=angle+Math.PI;scene.add(g);
    const arch=createArch(entry.color);g.add(arch.object);g.add(createPortalSurround("batalha-interior"));
    const artifact=createArtifact(entry.id);artifact.scale.multiplyScalar(.85);artifact.position.set(0,1.98,-.12);g.add(artifact);
    const bridge=createBridge(entry.color);g.add(bridge.object);
    const title=label(entry.title,entry.color);title.position.set(0,3.77,0);g.add(title);
    const lamps=([0,1] as const).map(index=>{
      const lantern=createLantern(index===0?0xc0a6ef:0xf1c575);
      lantern.object.position.set(index===0?-1.8:1.8,0,2.0);g.add(lantern.object);
      const name=label("Voz "+(index+1),index===0?"#dfcafc":"#ffe2a0",.57);
      name.position.set(lantern.object.position.x,1.91,lantern.object.position.z);g.add(name);
      return {index,lantern,name};
    });
    const marker=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshStandardMaterial({color:entry.color,emissive:entry.color,emissiveIntensity:1.2,roughness:.24}));marker.position.set(0,.65,.15);g.add(marker);
    const markerLabel=label("PRÓXIMO PASSO",entry.color,.6);markerLabel.position.set(0,1.32,.15);g.add(markerLabel);
    g.updateMatrixWorld(true);
    return {id:entry.id,g,arch,bridge,title,lamps,marker,markerLabel,artifact,entry:g.localToWorld(new THREE.Vector3(0,0,3.25))};
  });
  // Reuso dos assets da Parte 1; o GLB rigado terá um adaptador na Parte 4.
  const avatar=new THREE.Group();avatar.position.set(0,0,4.55);scene.add(avatar);
  const rig=createDoutorRig(avatar,host,"batalha-interior"),rigTarget=new THREE.Vector3();
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.48,24),new THREE.MeshBasicMaterial({color:0x0d0716,transparent:true,opacity:.62}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.035;avatar.add(shadow);
  const fallback=new THREE.Group();avatar.add(fallback);
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.30,.66,4,10),new THREE.MeshStandardMaterial({color:0x6e4d95}));body.position.y=.78;fallback.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.26,16,12),new THREE.MeshStandardMaterial({color:0xb9815b}));head.position.y=1.46;fallback.add(head);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));sprite.position.y=1.04;sprite.visible=false;avatar.add(sprite);
  const frames:(THREE.Texture|null)[]=Array(4).fill(null),pending:THREE.Texture[]=[];
  let disposed=false,failed=false;const loader=new THREE.TextureLoader();
  for(let i=0;i<4;i++){
    pending.push(loader.load("/imagens/doutor-andando-"+(i+1)+".png",t=>{if(disposed){t.dispose();return;}t.colorSpace=THREE.SRGBColorSpace;frames[i]=t;},undefined,()=>{}));
  }
  const keys=new Set<string>(),movementKeys=new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"]);
  let nearby:Nearby=null,lastNearby="";
  function reset(){keys.clear();opts.onResetInput()}
  function report(value:Nearby){const k=value?value.kind+":"+value.id+(value.kind==="voice"?":"+value.index:""):"";nearby=value;if(k!==lastNearby){lastNearby=k;opts.onNearby(value)}}
  const down=(e:KeyboardEvent)=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target instanceof HTMLElement&&e.target.closest("input,textarea,select,[contenteditable]"))return;
    const state=opts.getState(),k=e.key.toLowerCase();
    if(state.paused||!["explore","listen","cross"].includes(state.phase))return;
    if(movementKeys.has(k)){e.preventDefault();keys.add(k);}
    if(k==="e"&&!e.repeat&&nearby){e.preventDefault();opts.onInteract(nearby);}
  };
  const up=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
  const visibility=()=>{if(document.hidden)reset()};
  const lost=(e:Event)=>{e.preventDefault();failed=true;reset();opts.onError("O cenário 3D ficou indisponível. Continue pelo mapa e pelos botões de interação.")};
  window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",reset);document.addEventListener("visibilitychange",visibility);
  renderer.domElement.addEventListener("webglcontextlost",lost);
  const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);fitArtRenderer(renderer,host);camera.aspect=w/h;camera.updateProjectionMatrix()};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const tmp=new THREE.Vector3(),goal=new THREE.Vector3(),look=new THREE.Vector3(),view=new THREE.Vector3(),obstacle=new THREE.Vector3();
  let raf=0,last=performance.now(),time=0,facing=1;
  const canMove=(s:WorldState)=>!s.paused&&["explore","listen","cross"].includes(s.phase);
  function nearest(s:WorldState):Nearby {
    let best=Infinity,out:Nearby=null;
    for(const p of stations){
      if(s.phase==="explore"){
        const d=avatar.position.distanceTo(p.entry);if(d<1.8&&d<best){out={kind:"encounter",id:p.id};best=d;}
      }else if(s.active===p.id&&s.phase==="listen"){
        for(const lamp of p.lamps){if(s.heard.includes(lamp.index))continue;lamp.lantern.object.getWorldPosition(tmp);tmp.y=0;const d=avatar.position.distanceTo(tmp);if(d<1.20&&d<best){out={kind:"voice",id:p.id,index:lamp.index};best=d;}}
      }else if(s.active===p.id&&s.phase==="cross"){
        p.marker.getWorldPosition(tmp);tmp.y=0;const d=avatar.position.distanceTo(tmp);if(d<1.12&&d<best){out={kind:"step",id:p.id};best=d;}
      }
    }return out;
  }
  function tick(now:number){
    if(disposed||failed)return;raf=requestAnimationFrame(tick);
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(document.hidden)return;
    const s=opts.getState(),move=canMove(s);if(!move)keys.clear();
    const joy=opts.getInput();
    let x=0,z=0;
    if(move){x=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"))+joy.x;z=Number(keys.has("s")||keys.has("arrowdown"))-Number(keys.has("w")||keys.has("arrowup"))+joy.y}
    const moving=Math.hypot(x,z)>.1;
    if(moving){const norm=Math.max(1,Math.hypot(x,z));avatar.position.x+=x/norm*4.15*dt;avatar.position.z+=z/norm*4.15*dt;
      const r=Math.hypot(avatar.position.x,avatar.position.z);
      if(r>12.65){avatar.position.x*=12.65/r;avatar.position.z*=12.65/r}
      if(r<1.8){const a=Math.atan2(avatar.position.x,avatar.position.z);avatar.position.set(Math.sin(a)*1.8,0,Math.cos(a)*1.8)}
      if(Math.abs(x)>.1)facing=x<0?-1:1;
    }
    if(!s.paused&&!s.reducedMotion)time+=dt;
    const frame=frames[moving&&!s.reducedMotion?Math.floor(time*6)%4:1]||frames.find(f=>f);
    if(frame){fallback.visible=false;sprite.visible=true;if(sprite.material.map!==frame){sprite.material.map=frame;sprite.material.needsUpdate=true;}const image=frame.image as HTMLImageElement;sprite.scale.set(facing*2.05*((image.width||293)/(image.height||560)),2.05,1)}
    sprite.position.y=1.04+(s.reducedMotion?0:.025*Math.sin(time*2));
    goal.set(avatar.position.x*.88,6.6,avatar.position.z*.88+8.0);
    if(s.reducedMotion)camera.position.copy(goal);else camera.position.lerp(goal,1-Math.exp(-dt*7));
    look.set(avatar.position.x,1.40,avatar.position.z-.90);camera.lookAt(look);
    spheres.forEach((m,i)=>{m.rotation.y=time*(i===0 ? .30 : -.30);m.position.y=1.25+(s.reducedMotion?0:.08*Math.sin(time*1.4+i));});
    view.copy(avatar.position).sub(camera.position);view.y=0;const len=view.length();view.normalize();
    for(const station of stations){
      const done=s.completed.includes(station.id),active=s.active===station.id;
      obstacle.copy(station.g.position).sub(camera.position);obstacle.y=0;
      const along=obstacle.dot(view),lateral=Math.sqrt(Math.max(0,obstacle.lengthSq()-along*along));
      const foreground=along>-.4&&along<len-1&&lateral<2.3;
      station.g.visible=!foreground||active;station.title.visible=!foreground;
      station.arch.mat.emissiveIntensity=done?1.1:active ? .65 : .22;
      station.artifact.rotation.y=active?Math.atan2(camera.position.x-station.g.position.x,camera.position.z-station.g.position.z)-station.g.rotation.y:0;
      station.lamps.forEach(l=>{
        l.lantern.object.visible=active||done;
        l.name.visible=active&&s.phase==="listen"&&!s.heard.includes(l.index);
        l.lantern.core.material.emissiveIntensity=(active&&s.heard.includes(l.index))||done?1.25:.45;
        l.lantern.core.rotation.y=time*.72;
      });
      const lit=done?5:active?(s.choice!==null?5:Math.min(5,s.heard.length+s.classified)):0;
      station.bridge.tiles.forEach((tile,i)=>{tile.material.emissiveIntensity=i<lit ? .85 : .035;tile.material.color.set(i<lit?0xb58dca:0x4a325e)});
      station.marker.visible=active&&s.phase==="cross";station.markerLabel.visible=station.marker.visible;
      station.marker.rotation.y=time*.55;
    }
    report(move?nearest(s):null);
    const focus=stations.find(p=>p.id===(s.active??nearby?.id));
    const voiceIndex=nearby?.kind==="voice"?nearby.index:null;
    const voice=voiceIndex!==null?focus?.lamps.find(l=>l.index===voiceIndex):undefined;
    const target=voice?voice.lantern.object.getWorldPosition(rigTarget):focus?(s.phase==="cross"?focus.marker:focus.g).getWorldPosition(rigTarget):null;
    rig.frame({dt,x,z,moving,paused:s.paused,reducedMotion:s.reducedMotion,phase:s.phase,target,camera:camera.position});
    if(rig.isReady()){sprite.visible=false;fallback.visible=false;}
    renderer.render(scene,camera);markArtFrame(renderer,host,stats);
  }
  camera.position.set(0,6.6,12.2);camera.lookAt(0,1.4,3.65);raf=requestAnimationFrame(tick);
  return {
    travelTo(id){if(disposed)return;const p=stations.find(x=>x.id===id);if(p){avatar.position.copy(p.entry);reset();camera.position.set(avatar.position.x*.88,6.6,avatar.position.z*.88+8);}},
    dispose(){
      if(disposed)return;disposed=true;rig.dispose();releaseArt();cancelAnimationFrame(raf);observer.disconnect();reset();
      window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",reset);document.removeEventListener("visibilitychange",visibility);renderer.domElement.removeEventListener("webglcontextlost",lost);
      const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>(pending);
      scene.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Points||obj instanceof THREE.Sprite){if("geometry" in obj)geometries.add(obj.geometry);const ms=Array.isArray(obj.material)?obj.material:[obj.material];for(const mat of ms){materials.add(mat);const texture=(mat as THREE.MeshBasicMaterial).map;if(texture)textures.add(texture);}}});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();
    }
  }
}
