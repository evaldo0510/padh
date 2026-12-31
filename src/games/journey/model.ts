/** Lista fechada do conteúdo existente. Nenhum texto do jogador nesta camada. */
export const CATALOG = {
  laboratorio:["atencao","emocao","memoria","imaginacao","escolha"],
  "prisao-interior":["autoimagem","rejeicao","culpa","medo","ansiedade","comparacao","aprovacao"],
  "batalha-interior":["mensagem","limites","feedback","possibilidades","decisao"],
} as const;
export type JourneyGame=keyof typeof CATALOG;
export type JourneyId<G extends JourneyGame>=typeof CATALOG[G][number];
type StoragePort=Pick<Storage,"getItem"|"setItem"|"removeItem">;
const GUEST_KEYS:Record<JourneyGame,string>={
  laboratorio:"padh-games-concluidas",
  "prisao-interior":"padh-games:prisao-interior:v1",
  "batalha-interior":"padh-games:batalha-interior:v1",
};
export function normalize<G extends JourneyGame>(game:G,value:unknown):JourneyId<G>[] {
  const a=Array.isArray(value)?value:[];
  return CATALOG[game].filter(id=>a.includes(id)) as JourneyId<G>[];
}
export function merge<G extends JourneyGame>(game:G,a:unknown,b:unknown):JourneyId<G>[] {
  return normalize(game,[...normalize(game,a),...normalize(game,b)]);
}
export function keyFor(game:JourneyGame,userId:string|null):string{
  return userId?`padh-games:account:v1:${userId}:${game}`:GUEST_KEYS[game];
}
export function read<G extends JourneyGame>(storage:StoragePort|null,game:G,userId:string|null):JourneyId<G>[] {
  try{
    const raw=storage?.getItem(keyFor(game,userId));
    if(!userId&&game==="laboratorio"&&!raw&&storage?.getItem("padh-games-atencao")==="1")return normalize(game,["atencao"]);
    const parsed=JSON.parse(raw??"null");
    if(!userId&&game==="laboratorio")return normalize(game,parsed);
    return normalize(game,parsed?.version===1?parsed.completed:null);
  }catch{return [];}
}
/** Only known IDs. Legacy guest storage is kept readable without sharing it with account. */
export function write<G extends JourneyGame>(storage:StoragePort|null,game:G,userId:string|null,ids:unknown):boolean{
  if(!storage)return false;
  const valid=normalize(game,ids);
  try{
    storage.setItem(keyFor(game,userId),JSON.stringify(!userId&&game==="laboratorio"?valid:{version:1,completed:valid}));
    return true;
  }catch{return false;}
}
export function rows<G extends JourneyGame>(game:G,userId:string,ids:unknown){
  return normalize(game,ids).map(activity_id=>({user_id:userId,game_id:game,activity_id}));
}
