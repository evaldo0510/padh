/** PostgreSQL via PGlite (dev-only): npm install --save-dev --save-exact @electric-sql/pglite@0.3.15
 * Node tests/database.test.mjs supabase/migrations/20261231172701_padh_games_journey.sql
 * Isolated sandbox, not a production Supabase connection. */
import {PGlite} from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const db=new PGlite();
const A="00000000-0000-4000-8000-000000000001",B="00000000-0000-4000-8000-000000000002";
const sql=await fs.readFile(process.argv[2]??"supabase/migrations/20261231172701_padh_games_journey.sql","utf8");
try{
 await db.exec(`
 create role anon nologin;
 create role authenticated nologin;
 create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb)$$;
 grant usage on schema auth to authenticated,anon;
 grant execute on function auth.uid(),auth.jwt() to authenticated,anon;
 insert into auth.users values ('${A}'),('${B}');
 `);
 await db.exec(sql);
 const q=async(s,p=[])=>db.query(s,p);
 const identity=async(id,anon=false)=>{
  await db.exec("reset role; set role authenticated");
  await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",[id,JSON.stringify({is_anonymous:anon})]);
 };
 await identity(A);
 assert.equal((await q("select * from public.game_activities")).rows.length,17);
 await q("insert into public.game_progress(user_id,game_id,activity_id) values ($1,'laboratorio','atencao') on conflict(user_id,game_id,activity_id) do nothing",[A]);
 await q("insert into public.game_progress(user_id,game_id,activity_id) values ($1,'laboratorio','atencao') on conflict(user_id,game_id,activity_id) do nothing",[A]);
 assert.equal((await q("select * from public.game_progress")).rows.length,1);
 await assert.rejects(()=>q("insert into public.game_progress(user_id,game_id,activity_id) values ($1,'laboratorio','memoria')",[B]),/row-level security/i);
 await assert.rejects(()=>q("insert into public.game_progress(user_id,game_id,activity_id) values ($1,'laboratorio','rejeicao')",[A]),/foreign key/i);
 await assert.rejects(()=>q("insert into public.game_progress(user_id,game_id,activity_id,completed_at) values ($1,'laboratorio','memoria',now())",[A]),/permission denied/i);
 await assert.rejects(()=>q("update public.game_progress set activity_id='memoria'"),/permission denied/i);
 await assert.rejects(()=>q("delete from public.game_progress"),/permission denied/i);
 await assert.rejects(()=>q("insert into public.game_activities values ('laboratorio','novo','fake',6)"),/permission denied/i);
 await identity(B);
 assert.equal((await q("select * from public.game_progress where user_id=$1",[A])).rows.length,0);
 await q("insert into public.game_progress(user_id,game_id,activity_id) values ($1,'prisao-interior','rejeicao')",[B]);
 assert.equal((await q("select * from public.game_progress")).rows.length,1);
 await identity(A,true);
 assert.equal((await q("select * from public.game_progress")).rows.length,0);
 await assert.rejects(()=>q("insert into public.game_progress(user_id,game_id,activity_id) values ($1,'laboratorio','memoria')",[A]),/row-level security/i);
 await db.exec("reset role; set role anon");
 await assert.rejects(()=>q("select * from public.game_progress"),/permission denied/i);
 await db.exec("reset role");
 assert.equal((await q("select * from public.game_progress")).rows.length,2);
 await q("delete from auth.users where id=$1",[A]);
 assert.equal((await q("select * from public.game_progress")).rows.length,1);
 console.log("PASS: 17 activities, RLS A/B, anonymous deny, cross-account insert deny, idempotent completion, catalog/clock/updates protected, FK, deletion cascade.");
}finally{await db.close();}
