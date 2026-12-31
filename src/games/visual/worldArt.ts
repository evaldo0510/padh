import * as THREE from "three";
import {createShell,type WorldTheme} from "./artFactory";

/** Cap fill rate on phones, even 3x/4x DPR displays. No UA sniffing.
 * Conservative sizing, no shadow maps, postprocess or external requests. */
export function compactScene(host:HTMLElement):boolean{
  return host.clientWidth<720 || window.matchMedia("(pointer: coarse)").matches;
}
export function fitArtRenderer(renderer:THREE.WebGLRenderer,host:HTMLElement){
  const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
  const compact=compactScene(host),budget=compact?900_000:2_200_000;
  const ratio=Math.min(window.devicePixelRatio||1,compact?1.4:1.5,Math.sqrt(budget/(w*h)));
  renderer.setPixelRatio(Math.max(.5,ratio));renderer.setSize(w,h,false);
}
/** The only extra runtime network resources: two local 512px WebP files
 * per world. Solid-color fallback works before load, offline or on 404. */
export function installWorldArt(scene:THREE.Scene,theme:WorldTheme,floor:THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>){
  const shell=createShell(theme);scene.add(shell);
  const wall=shell.getObjectByName("padh-wall") as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
  const waiting=new Set<THREE.Texture>();let released=false;
  const loader=new THREE.TextureLoader();
  function apply(target:THREE.MeshStandardMaterial,file:string,x:number,y:number){
    const texture=loader.load("/padh-games/art/textures/"+theme+"-"+file+".webp",loaded=>{
      waiting.delete(loaded);
      if(released){loaded.dispose();return;}
      loaded.colorSpace=THREE.SRGBColorSpace;loaded.wrapS=loaded.wrapT=THREE.RepeatWrapping;
      loaded.repeat.set(x,y);loaded.anisotropy=2;
      target.map=loaded;target.color.set(0xffffff);target.needsUpdate=true;
    },undefined,()=>{waiting.delete(texture);texture.dispose();});
    waiting.add(texture);
  }
  apply(floor.material,"piso",4,4);apply(wall.material,"parede",theme==="prisao-interior"?14:10,1);
  return ()=>{released=true;waiting.forEach(t=>t.dispose());waiting.clear();};
}
/** Reuse existing resource lifecycle in prison/battle; lab had no scene
 * disposal, so this helper frees geometries/materials/maps exactly once. */
export function disposeArtScene(scene:THREE.Scene){
  const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>();
  scene.traverse(obj=>{
    if(obj instanceof THREE.Mesh||obj instanceof THREE.Points||obj instanceof THREE.Sprite){
      if("geometry" in obj)geometries.add(obj.geometry);
      for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]){
        materials.add(mat);const tex=(mat as THREE.MeshStandardMaterial).map;if(tex)textures.add(tex);
      }
    }
  });
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
}
/** Opt-in QA, not analytics. Read by Playwright only via ?artStats=1. */
export function markArtFrame(renderer:THREE.WebGLRenderer,host:HTMLElement,enabled:boolean){
  if(!enabled||renderer.info.render.frame%30!==0)return;
  host.dataset.padhDrawCalls=String(renderer.info.render.calls);
  host.dataset.padhTriangles=String(renderer.info.render.triangles);
  host.dataset.padhDpr=String(renderer.getPixelRatio());
  host.dataset.padhPixels=String(renderer.domElement.width*renderer.domElement.height);
  host.dataset.padhTextures=String(renderer.info.memory.textures);
}
export const artStatsEnabled=()=>new URLSearchParams(window.location.search).get("artStats")==="1";
