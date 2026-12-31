import { test, expect } from "@playwright/test";

test("mobile: five portals, distinct mechanics, branching and privacy", async ({ page }) => {
  await page.goto("/padh-games");
  await page.getByRole("button", { name: "Entrar no laboratório" }).click();
  await expect(page.getByRole("heading", { name: "Laboratório Cerebral 3D" })).toBeVisible();
  await page.getByRole("button", { name: /continuar pelo portal atenção/i }).click();
  await page.getByRole("button", { name: "Começar experimento" }).click();
  await page.getByRole("button", { name: "portas", exact: true }).click();
  await page.getByRole("button", { name: "Pausar", exact: true }).click();
  await page.getByRole("button", { name: "Retomar experiência" }).click();
  await expect(page.getByRole("button", { name: "portas", exact: true })).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button", { name: "Reler com outro foco" }).click();
  await page.getByRole("button", { name: "dentro", exact: true }).click();
  await page.getByRole("button", { name: "Concluir experimento" }).click();
  await page.getByLabel("Escreva, se quiser.", { exact: false }).fill("anotação privada");
  await page.getByRole("button", { name: "Seguir para a prática" }).click();
  await page.getByRole("button", { name: "Acender dimensão no mapa" }).click();
  await expect(page.getByRole("heading", { name: "Atenção acesa!" })).toBeVisible();
  await page.getByRole("button", { name: "Próximo portal" }).click();
  await page.getByRole("button", { name: "Começar experimento" }).click();
  await page.getByRole("button", { name: "Nenhuma sensação" }).click();
  await page.getByRole("button", { name: "Continuar, mesmo sem escolha" }).click();
  await page.getByRole("button", { name: "Não quero nomear" }).click();
  await page.getByRole("button", { name: "Concluir observação" }).click();
  async function finish() {
    await page.getByRole("button", { name: "Pular reflexão" }).click();
    await page.getByRole("button", { name: "Acender dimensão no mapa" }).click();
  }
  await finish();
  await page.getByRole("button", { name: "Próximo portal" }).click();
  await page.getByRole("button", { name: "Começar experimento" }).click();
  for (const value of ["Pista do texto","Associação","Pista do texto","Associação"]) {
    await page.getByRole("button", { name: value, exact: true }).click();
    await page.getByRole("button", { name: "Próxima conexão" }).click();
  }
  await finish();
  await page.getByRole("button", { name: "Próximo portal" }).click();
  await page.getByRole("button", { name: "Começar experimento" }).click();
  await page.getByRole("button", { name: "Uma janela aberta" }).click();
  await page.getByRole("button", { name: "Uma ponte pequena" }).click();
  await page.getByRole("button", { name: "Guardar as possibilidades" }).click();
  await finish();
  await page.getByRole("button", { name: "Próximo portal" }).click();
  await page.getByRole("button", { name: "Começar experimento" }).click();
  await page.getByRole("button", { name: "Enviei uma mensagem e ainda não recebi resposta." }).click();
  await page.getByRole("button", { name: "Ver caminhos possíveis" }).click();
  await page.getByRole("button", { name: "Dar um tempo e seguir meu dia" }).click();
  await expect(page.getByRole("heading", { name: "O caminho do intervalo" })).toBeVisible();
  await page.getByRole("button", { name: "Perguntar com respeito se está tudo bem" }).click();
  await expect(page.getByRole("heading", { name: "O caminho do diálogo" })).toBeVisible();
  await page.getByRole("button", { name: "Seguir com meu caminho" }).click();
  await finish();
  await expect(page.getByRole("heading", { name: "Mapa Cerebral completo!" })).toBeVisible();
  const storage = await page.evaluate(() => ({ progress: JSON.parse(localStorage.getItem("padh-games-concluidas") || "[]"), privateNotes: Object.keys(localStorage).filter(k => k.startsWith("padh-games-reflexao-")) }));
  expect(storage.progress).toHaveLength(5);
  expect(storage.privateNotes).toEqual([]);
  await page.reload();
  await page.getByRole("button", { name: "Continuar minha jornada" }).click();
  await expect(page.getByLabel("5 de 5 dimensões concluídas")).toBeVisible();
});

test("touch entry, visible 3D canvas and keyboard locomotion", async ({ page }) => {
  await page.goto("/padh-games");
  await page.getByRole("button", { name: "Entrar no laboratório" }).tap();
  await expect(page.locator("canvas")).toBeVisible();
  const canvasFits = await page.locator("canvas").evaluate(el => {
    const canvas = el.getBoundingClientRect();
    const host = el.parentElement!.getBoundingClientRect();
    return Math.abs(canvas.width - host.width) < 2 && Math.abs(canvas.height - host.height) < 2;
  });
  expect(canvasFits).toBe(true);
  // Start at the hub, advance to the center-facing Memory portal.
  await page.locator("canvas").tap({position:{x:10,y:10}});
  await page.keyboard.down("w");
  await expect(page.getByRole("button",{name:/Entrar · Memória e associação/i})).toBeVisible({timeout:12000});
  await page.keyboard.up("w");
  await page.getByRole("button",{name:/Entrar · Memória e associação/i}).tap();
  await expect(page.getByRole("heading",{name:"Galeria das Conexões"})).toBeVisible();
  await page.getByRole("button",{name:"Sair da sala"}).tap();
  await page.getByRole("button",{name:/PORTAL 5/}).tap();
  await expect(page.getByRole("heading",{name:"Sala dos Caminhos"})).toBeVisible();
});
