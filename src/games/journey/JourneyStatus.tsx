import {Link} from "react-router-dom";
import {useAuth} from "../../hooks/useAuth";
import type {ComponentType} from "react";
import type {SyncStatus} from "./useJourney";

/** Existing site auth only; key remounts room when identity changes. */
export function JourneyScope({Room}:{Room:ComponentType<{userId:string|null}>}){
  const {user,loading}=useAuth();
  if(loading)return <main className="min-h-[40vh] bg-[#120826] p-6 text-[#f5efe0]" role="status">Carregando sua jornada…</main>;
  return <Room key={user?.id??"guest"} userId={user?.id??null}/>;
}
const LABELS:Record<SyncStatus,string>={
  local:"Progresso neste navegador",
  syncing:"Sincronizando jornada…",
  synced:"Jornada sincronizada na sua conta",
  pending:"Progresso local. Sincronização pendente.",
  memory:"Progresso apenas nesta sessão; armazenamento indisponível.",
};
interface Props{status:SyncStatus;userId:string|null;guestCount:number;retry:()=>void;importGuest:()=>void}
export function JourneyStatus({status,userId,guestCount,retry,importGuest}:Props){
  return <div className="my-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#b89b60]/40 bg-[#211239] p-3 text-sm text-[#f5efe0]">
    <span role="status" aria-live="polite">{LABELS[status]}</span>
    {!userId&&<Link className="underline text-[#f2c14e]" to="/login">Entrar para salvar na conta</Link>}
    {userId&&(status==="pending"||status==="memory")&&<button type="button" className="underline text-[#f2c14e]" onClick={retry}>Tentar sincronizar</button>}
    {userId&&guestCount>0&&<button type="button" className="underline text-[#f2c14e]" onClick={importGuest}>Importar {guestCount} atividade{guestCount===1?"":"s"} deste navegador</button>}
  </div>;
}
