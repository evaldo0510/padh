import type {SupabaseClient} from "@supabase/supabase-js";
import {supabase} from "../../integrations/supabase/client";
import {type JourneyGame, type JourneyId,normalize,rows} from "./model";
// Reutiliza exatamente o singleton/auth/URL atuais. A interface mínima não
// altera o arquivo gerado Database; Poetisa pode regenerar types após migration.
type Row={user_id:string;game_id:string;activity_id:string;completed_at:string};
type GameDatabase={public:{Tables:{game_progress:{
  Row:Row; Insert:Omit<Row,"completed_at">; Update:never; Relationships:[];
}};Views:Record<never,never>;Functions:Record<never,never>;Enums:Record<never,never>;CompositeTypes:Record<never,never>}};
const db=supabase as unknown as SupabaseClient<GameDatabase>;
export async function loadCloud<G extends JourneyGame>(game:G,userId:string,signal:AbortSignal):Promise<JourneyId<G>[]>{
  const {data,error}=await db.from("game_progress").select("activity_id").eq("user_id",userId).eq("game_id",game).abortSignal(signal);
  if(error)throw error;
  return normalize(game,data?.map(x=>x.activity_id));
}
export async function saveCloud<G extends JourneyGame>(game:G,userId:string,ids:unknown,signal:AbortSignal):Promise<void>{
  const payload=rows(game,userId,ids);if(!payload.length)return;
  const {error}=await db.from("game_progress").upsert(payload,{onConflict:"user_id,game_id,activity_id",ignoreDuplicates:true}).abortSignal(signal);
  if(error)throw error;
}
