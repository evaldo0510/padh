/** Local test fixture ONLY. Supabase responses/auth simulated; never run on production.
 * Local harness uses existing Supabase singleton with storageKey "padh-part5-test-auth",
 * persistSession:true, autoRefreshToken:false, example.supabase.co. */
import {chromium} from "playwright";
import assert from "node:assert/strict";
const base=process.env.PADH_TEST_URL??"http://127.0.0.1:5173";
assert.match(base,/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/);
const A="00000000-0000-4000-8000-000000000001",B="00000000-0000-4000-8000-000000000002";
const key="padh-part5-test-auth",guest="padh-games:prisao-interior:v1";
const account=(id,g)=>"padh-games:account:v1:"+id+":"+g;
const data=new Set([A+"|prisao-interior|rejeicao",A+"|laboratorio|atencao",A+"|batalha-interior|mensagem"]);
const writes=[];let unavailable=false;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
const session=id=>{
 const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
 const exp=Math.floor(Date.now()/1000)+3600;
 return {access_token:b64({alg:"HS256",typ:"JWT"})+"."+b64({sub:id,exp,role:"authenticated"})+".fakesignature",refresh_token:"local-only-token",token_type:"bearer",expires_in:3600,expires_at:exp,user:{id,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:new Date().toISOString(),email:"fixture@example.test"}};
};
async function setup(ctx){
 await ctx.route("**/rest/v1/game_progress**",async r=>{
  const headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"GET,POST,OPTIONS","content-type":"application/json"};
  if(r.request().method()==="OPTIONS")return r.fulfill({status:200,headers,body:""});
  const url=new URL(r.request().url()),auth=r.request().headers().authorization??"";
  let id;try{id=JSON.parse(Buffer.from(auth.split(".")[1],"base64url").toString()).sub}catch{}
  assert.ok(id===A||id===B,"guest must never call cloud");
  if(unavailable)return r.fulfill({status:503,headers,body:'{"message":"offline fixture"}'});
  if(r.request().method()==="GET"){
   assert.equal(url.searchParams.get("user_id"),"eq."+id);
   const g=url.searchParams.get("game_id").slice(3);
   return r.fulfill({status:200,headers,body:JSON.stringify([...data].filter(x=>x.startsWith(id+"|"+g+"|")).map(x=>({activity_id:x.split("|")[2]})))});
  }
  const payload=r.request().postDataJSON();
  assert.ok(Array.isArray(payload));
  for(const row of payload){assert.deepEqual(Object.keys(row).sort(),["activity_id","game_id","user_id"]);assert.equal(row.user_id,id);writes.push(row);data.add([id,row.game_id,row.activity_id].join("|"));}
  return r.fulfill({status:201,headers,body:""});
 });
 await ctx.route("**/auth/v1/user",r=>{const a=r.request().headers().authorization??"";const id=JSON.parse(Buffer.from(a.split(".")[1],"base64url").toString()).sub;return r.fulfill({status:200,headers:{"access-control-allow-origin":"*","content-type":"application/json"},body:JSON.stringify(session(id).user)})});
}
const path="/padh-games/prisao-interior?avatar=2d";
async function login(page,id){await page.goto(base+"/");await page.evaluate(([k,s])=>{if(s)localStorage.setItem(k,JSON.stringify(s));else localStorage.removeItem(k)},[key,id?session(id):null]);await page.goto(base+path);}
async function completePrison(page,title,secret){
 const click=name=>page.getByRole("button",{name,exact:true}).click();
 await page.locator(".pi-map-item").filter({hasText:title}).click();
 await click("Investigar os fragmentos");await click("Revelar pista 1");await click("Revelar pista 2");await click("Decidir com as pistas");
 await page.locator(".pi-option").first().click();await click("Próxima situação");
 await page.locator(".pi-option").first().click();await click("Ir à reflexão");
 await click("Escrever nesta tela (opcional)");await page.locator("textarea").fill(secret);
 await click("Seguir sem registrar");await click("Concluir experiência");
}
try{
 const ctx=await browser.newContext({viewport:{width:1120,height:850}});await setup(ctx);const page=await ctx.newPage();
 await page.goto(base+"/");await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({version:1,completed:["autoimagem","invalid","autoimagem"]})),guest);
 await page.goto(base+path);await page.getByText("Progresso neste navegador",{exact:true}).waitFor();assert.equal(writes.length,0);
 await login(page,A);await page.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();
 assert.equal(await page.locator('.pi-map-item[disabled]').count(),0);assert.equal(writes.length,0);
 assert.equal(await page.locator('.pi-map-item').filter({hasText:"Autoimagem"}).locator('.pi-indicator').getAttribute("aria-label"),"Não concluída");
 page.once("dialog",d=>d.dismiss());await page.getByRole("button",{name:"Importar 1 atividade deste navegador",exact:true}).click();assert.equal(writes.length,0);
 page.once("dialog",d=>d.accept());await page.getByRole("button",{name:"Importar 1 atividade deste navegador",exact:true}).click();
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).completed.includes("autoimagem"),account(A,"prisao-interior"));
 await page.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();
 assert.ok(data.has(A+"|prisao-interior|autoimagem"));
 unavailable=true;await completePrison(page,"Culpa","SEGREDO_PRIVADO_T5");
 await page.getByText("Progresso local. Sincronização pendente.",{exact:true}).waitFor();
 assert.ok(!data.has(A+"|prisao-interior|culpa"));assert.ok(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).completed.includes("culpa"),account(A,"prisao-interior")));
 assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes("SEGREDO_PRIVADO_T5")));
 unavailable=false;await page.getByRole("button",{name:"Tentar sincronizar"}).click();await page.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();assert.ok(data.has(A+"|prisao-interior|culpa"));
 await page.goto(base+"/padh-games?avatar=2d");await page.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();await page.getByText(/Mapa Cerebral: 1 de 5 dimensões acesas/).waitFor();
 // Complete a real lab portal and verify legacy reflection persistence is disabled.
 await page.getByRole("button",{name:"Continuar: Emoção e Corpo",exact:true}).click();
 await page.getByRole("button",{name:"Começar",exact:true}).click();
 for(const option of ["Perceber o aperto e respirar","Informação do corpo pedindo preparo","Nomear: estou com raiva, e pausar"]){
  await page.getByRole("button",{name:option,exact:true}).click();
 }
 await page.locator("textarea").fill("REFLEXAO_LAB_PRIVADA");
 await page.getByRole("button",{name:"Seguir",exact:true}).click();
 await page.getByRole("button",{name:"Acender Emoção e Corpo no Mapa",exact:true}).click();
 await page.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();
 assert.ok(data.has(A+"|laboratorio|emocao"));
 assert.ok(!await page.evaluate(()=>JSON.stringify(localStorage).includes("REFLEXAO_LAB_PRIVADA")));
 await page.goto(base+"/padh-games/batalha-interior?avatar=2d");await page.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();assert.equal(await page.locator(".bi-map-item").first().locator(".bi-indicator").getAttribute("aria-label"),"Concluído");
 await login(page,B);await page.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();
 assert.equal(await page.locator('.pi-map-item').filter({hasText:"Rejeição"}).locator('.pi-indicator').getAttribute("aria-label"),"Não concluída");
 assert.ok(![...data].some(x=>x.startsWith(B+"|")));
 await login(page,null);await page.getByText("Progresso neste navegador",{exact:true}).waitFor();assert.equal(await page.locator('.pi-map-item').filter({hasText:"Culpa"}).locator('.pi-indicator').getAttribute("aria-label"),"Não concluída");
 const fresh=await browser.newContext();await setup(fresh);const p2=await fresh.newPage();await login(p2,A);
 await p2.getByText("Jornada sincronizada na sua conta",{exact:true}).waitFor();assert.equal(await p2.locator('.pi-map-item').filter({hasText:"Culpa"}).locator('.pi-indicator').getAttribute("aria-label"),"Concluída");
 assert.ok(!JSON.stringify(writes).includes("SEGREDO_PRIVADO_T5"));
 console.log("PASS: guest, no automatic import, consent, account isolation, offline pending and retry, 3 routes, new device, text privacy.");
 await ctx.close();await fresh.close();
}finally{await browser.close();}
