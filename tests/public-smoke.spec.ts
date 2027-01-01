import { test, expect } from '@playwright/test';

test('login renders usable email and password controls without a session', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Acesse o PADH Games' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'E-mail', exact: true })).toBeVisible();
  await expect(page.getByLabel('Senha', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Entrar e continuar', exact: true })).toBeVisible();
});


test('a abertura e o episódio funcionam sem login ou voz', async ({page}) => {
  await page.route('**/functions/v1/jarvis-chat', route => route.fulfill({json:{}}));
  await page.goto('/');
  await expect(page.getByRole('heading',{ name:'A Batalha Invisível' })).toBeVisible();
  await page.getByRole('button',{name:/Toque para começar/}).click();
  await expect(page.getByRole('button',{name:/Estou pronto/})).toBeVisible();
  for(let i=0;i<7;i++) await page.locator('main button').filter({hasText:'→'}).first().click();
  await expect(page.getByText('Seu poema',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Explorar jornadas'}).click();
  await expect(page).toHaveURL(/\/padh-games$/);
  await page.getByRole('button',{name:'Prisão Interior'}).click();
  await expect(page.getByRole('link',{name:'Entrar nas câmaras'})).toHaveAttribute('href','/padh-games/prisao-interior');
});

for(const path of ['/jornada','/fundamentacao','/livro-curso','/formacao']){
  test('entrada antiga leva ao jogo '+path,async({page})=>{
    await page.goto(path);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button',{name:/Toque para começar/})).toBeVisible();
  });
}
