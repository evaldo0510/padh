import { test,expect } from "@playwright/test";

test("Doutor Poesia keeps session memory across worlds; reads the mirror script",async({page})=>{
  const requests:Array<Record<string,unknown>>=[];
  await page.route("**/functions/v1/jarvis-chat",async route=>{
    const headers={"access-control-allow-origin":"*","access-control-allow-headers":"authorization,apikey,content-type,x-client-info","access-control-allow-methods":"POST,OPTIONS"};
    if(route.request().method()==="OPTIONS"){await route.fulfill({status:200,headers,body:""});return;}
    const input=route.request().postDataJSON();requests.push(input);
    if(input.action==="game_capabilities"){await route.fulfill({status:200,headers,contentType:"application/json",body:JSON.stringify({game_chat:true,version:1,memory:"session_only"})});return;}
    if(input.action==="tts"){await route.fulfill({status:503,headers,contentType:"application/json",body:JSON.stringify({error:"not_configured"})});return;}
    await route.fulfill({status:200,headers,contentType:"application/json",body:JSON.stringify({reply:input.room==="autoimagem"?"O espelho ajuda a separar acontecimento de identidade.":"Escolha um portal e observe.",memory:"session_only"})});
  });
  await page.goto("/padh-games");
  await page.getByRole("button",{name:"Conversar com o Doutor"}).click();
  await expect(page.getByRole("button",{name:"Enviar pergunta"})).toBeDisabled();
  await page.getByLabel("Concordo em enviar minhas perguntas ao guia de IA.").check();
  await page.getByLabel("Sua pergunta").fill("Como começo?");
  await page.getByRole("button",{name:"Enviar pergunta"}).click();
  await expect(page.getByRole("log")).toContainText("Escolha um portal e observe.");
  expect(requests.find(r=>r.action==="game_chat")).toMatchObject({action:"game_chat",world:"laboratorio",room:"sala",phase:"explore",history:[],consent:true});
  await page.getByRole("link",{name:/Explorar Prisão Interior/}).click();
  await page.getByRole("button",{name:/Autoimagem.*Espelho/}).click();
  await page.getByRole("button",{name:"Ouvir orientação"}).click();
  await expect.poll(()=>requests.find(r=>r.action==="tts")).toMatchObject({action:"tts",text:expect.stringContaining("Diante de um espelho fragmentado")});
  await expect(page.getByText("A voz não está disponível.",{exact:false})).toBeVisible();
  await page.getByRole("button",{name:"Conversar com o Doutor"}).click();
  await expect(page.getByRole("log")).toContainText("Escolha um portal e observe.");
  await page.getByLabel("Concordo em enviar minhas perguntas ao guia de IA.").check();
  await page.getByLabel("Sua pergunta").fill("O que representa o espelho?");
  await page.getByRole("button",{name:"Enviar pergunta"}).click();
  await expect(page.getByRole("log")).toContainText("O espelho ajuda a separar acontecimento de identidade.");
  const chat=requests.filter(r=>r.action==="game_chat");
  expect(chat[1]).toMatchObject({world:"prisao-interior",room:"autoimagem",phase:"dialogue",history:[{role:"user",content:"Como começo?"},{role:"assistant",content:"Escolha um portal e observe."}]});
  await page.getByRole("button",{name:"Apagar conversa da visita"}).click();
  await expect(page.getByRole("log")).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Enviar pergunta"})).toBeDisabled();
  const storage=await page.evaluate(()=>JSON.stringify(localStorage));
  expect(storage).not.toContain("O que representa o espelho?");
  expect(storage).not.toContain("Como começo?");
});

test("opt-in automated narration follows the player into the mirror and stops on pause",async({page})=>{
  const requests:string[]=[];
  await page.route("**/functions/v1/jarvis-chat",async route=>{
    const headers={"access-control-allow-origin":"*","access-control-allow-headers":"authorization,apikey,content-type,x-client-info","access-control-allow-methods":"POST,OPTIONS"};
    if(route.request().method()==="OPTIONS"){await route.fulfill({status:200,headers,body:""});return;}
    const input=route.request().postDataJSON();
    if(input.action==="tts")requests.push(input.text);
    // Deliberately unavailable remote voice: verifies request flow without calling provider or playing audio.
    await route.fulfill({status:503,headers,contentType:"application/json",body:JSON.stringify({error:"not_configured"})});
  });
  await page.goto("/padh-games");
  await expect(page.getByRole("button",{name:"Ativar narração automática"})).toBeVisible();
  expect(requests).toHaveLength(0);
  await page.getByRole("button",{name:"Ativar narração automática"}).click();
  await expect.poll(()=>requests.some(s=>s.includes("Laboratório Cerebral"))).toBe(true);
  await page.getByRole("link",{name:/Explorar Prisão Interior/}).click();
  await expect(page.getByRole("button",{name:"Narração ligada"})).toBeVisible();
  await page.getByRole("button",{name:/Autoimagem.*Espelho/}).click();
  await expect.poll(()=>requests.some(s=>s.includes("Diante de um espelho fragmentado"))).toBe(true);
  await page.getByRole("button",{name:"Pausar",exact:true}).click();
  await expect(page.getByRole("button",{name:"Ouvir orientação"})).toBeDisabled();
  const count=requests.length;
  await page.waitForTimeout(1200);
  expect(requests).toHaveLength(count);
});

test("older Jarvis cannot receive the player's question",async({page})=>{
  const requests:string[]=[];
  await page.route("**/functions/v1/jarvis-chat",async route=>{
    const headers={"access-control-allow-origin":"*","access-control-allow-headers":"authorization,apikey,content-type,x-client-info","access-control-allow-methods":"POST,OPTIONS"};
    if(route.request().method()==="OPTIONS"){await route.fulfill({status:200,headers,body:""});return;}
    requests.push(route.request().postDataJSON()?.action);
    await route.fulfill({status:400,headers,contentType:"application/json",body:JSON.stringify({error:"invalid_message"})});
  });
  await page.goto("/padh-games");
  await page.getByRole("button",{name:"Conversar com o Doutor"}).click();
  await expect(page.getByText("O diálogo contextual ainda não está disponível neste ambiente.",{exact:false})).toBeVisible();
  await expect(page.getByLabel("Sua pergunta")).toBeDisabled();
  expect(requests).toEqual(["game_capabilities"]);
});
