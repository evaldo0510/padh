import {useCallback,useEffect,useRef,useState} from "react";
import {type JourneyGame,type JourneyId,merge,read,write} from "./model";
import {loadCloud,saveCloud} from "./cloud";

function storage(){try{return window.localStorage}catch{return null}}
function same(a:readonly string[],b:readonly string[]){return a.length===b.length&&a.every((x,i)=>x===b[i])}
export type SyncStatus="local"|"syncing"|"synced"|"pending"|"memory";

/** Parent MUST be keyed by account ID (or guest), so identity changes discard
 * all in-flight scene/component state. Server RLS is the authority.
 * No anonymous auth, new backend, voice or tracking calls.
 */
export function useJourney<G extends JourneyGame>(game:G,userId:string|null){
  const [completed,setCompleted]=useState<JourneyId<G>[]>(()=>read(storage(),game,userId));
  const live=useRef(completed);
  const [status,setStatus]=useState<SyncStatus>(userId?"syncing":"local");
  const [guestIds,setGuestIds]=useState<JourneyId<G>[]>(()=>userId?read(storage(),game,null):[]);
  const controller=useRef<AbortController|null>(null);
  const busy=useRef(false),again=useRef(false);
  const commit=useCallback((ids:unknown)=>{
    // Also union current persisted data to protect parallel tabs.
    const next=merge(game,merge(game,live.current,read(storage(),game,userId)),ids);
    if(!same(next,live.current)){live.current=next;setCompleted(next);}
    const saved=write(storage(),game,userId,next);
    return {next,saved};
  },[game,userId]);
  const sync=useCallback(async()=>{
    if(!userId)return;
    const control=controller.current;if(!control||control.signal.aborted)return;
    if(busy.current){again.current=true;return;}
    busy.current=true;setStatus("syncing");
    try{
      do{
        again.current=false;
        const remote=await loadCloud(game,userId,control.signal);
        if(control.signal.aborted)return;
        const {next}=commit(remote);
        const pending=next.filter(id=>!remote.includes(id));
        await saveCloud(game,userId,pending,control.signal);
        if(control.signal.aborted)return;
      }while(again.current);
      setStatus("synced");
    }catch{
      if(!control.signal.aborted)setStatus(write(storage(),game,userId,live.current)?"pending":"memory");
    }finally{
      if(controller.current===control){busy.current=false;again.current=false;}
    }
  },[commit,game,userId]);
  useEffect(()=>{
    const control=new AbortController();controller.current=control;busy.current=false;again.current=false;
    if(userId)void sync();
    function retry(){if(userId)void sync();}
    function shared(e:StorageEvent){
      if(control.signal.aborted)return;
      // Read only the current scope; cross-tab changes cannot merge other identities.
      const incoming=read(storage(),game,userId);
      if(incoming.some(id=>!live.current.includes(id))){
        commit(incoming);if(userId)void sync();
      }
      if(userId)setGuestIds(read(storage(),game,null));
    }
    window.addEventListener("online",retry);window.addEventListener("focus",retry);
    window.addEventListener("storage",shared);
    return()=>{control.abort();window.removeEventListener("online",retry);window.removeEventListener("focus",retry);window.removeEventListener("storage",shared)};
  },[commit,game,userId,sync]);
  const complete=useCallback((id:string)=>{
    const result=commit([id]);
    if(userId)void sync();else setStatus(result.saved?"local":"memory");
    return result.next;
  },[commit,sync,userId]);
  const importGuest=useCallback(()=>{
    if(!userId)return;
    const ids=read(storage(),game,null);
    if(!ids.some(id=>!live.current.includes(id)))return;
    if(!window.confirm("Importar as atividades concluídas por visitantes neste navegador para a sua conta? Confirme apenas se esse progresso for seu."))return;
    commit(ids);setGuestIds(ids);void sync();
  },[commit,game,sync,userId]);
  return {completed,complete,status,retry:sync,importGuest,guestCount:guestIds.filter(id=>!completed.includes(id)).length,userId};
}
export type JourneyState=ReturnType<typeof useJourney>;
