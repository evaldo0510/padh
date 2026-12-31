import {ENCOUNTERS,type EncounterId} from "./content";
export const KEY="padh-games:batalha-interior:v1";
export type Progress={version:1; completed:EncounterId[]};
export function normalize(value:unknown):Progress {
  const raw=(value as {version?:unknown;completed?:unknown}|null)?.version===1?(value as {completed?:unknown}).completed:null;
  const arr=Array.isArray(raw)?raw:[];
  return {version:1,completed:ENCOUNTERS.map(x=>x.id).filter(id=>arr.includes(id))};
}
export function readProgress():Progress {
  try {return normalize(JSON.parse(window.localStorage.getItem(KEY)||"null"));} catch {return normalize(null);}
}
export function complete(p:Progress,id:EncounterId):Progress{return normalize({version:1,completed:[...p.completed,id]});}
export function persist(progress:Progress):boolean {
  try{window.localStorage.setItem(KEY,JSON.stringify(normalize(progress)));return true;}catch{return false;}
}
