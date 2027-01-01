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
  await expect(page.getByRole('button',{name:'Ouvir pelo aparelho',exact:true})).toHaveCount(0);
  for(let i=0;i<8;i++) await page.locator('main button').filter({hasText:'→'}).first().click();
  await expect(page.getByText('Seu poema',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Explorar jornadas'}).click();
  await expect(page).toHaveURL(/\/padh-games$/);
  await page.getByRole('checkbox',{name:'Prisão Interior'}).or(page.getByRole('button',{name:'Prisão Interior'})).click();
  await expect(page.getByRole('link',{name:'Entrar nas câmaras'})).toHaveAttribute('href','/padh-games/prisao-interior');
});

for(const path of ['/jornada','/fundamentacao','/livro-curso','/formacao']){
  test('entrada antiga leva ao jogo '+path,async({page})=>{
    await page.goto(path);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button',{name:/Toque para começar/})).toBeVisible();
  });
}

test('E se mantém os dois percursos e a comparação após recarregar', async ({page})=>{
  await page.goto('/');
  await page.getByRole('link',{name:'E se…?',exact:true}).click();
  await expect(page).toHaveURL(/\/padh-games\/e-se$/);
  const historia=page.frameLocator('iframe[title="A Cicatriz Invisível — E se?"]');
  for(const name of [/Abrir o caderno/,/Dobrar a folha/,/Anos depois/,/Abrir a folha/,/Por que só/,/professora interrompe/,/Ouvir o que o menino/,/terminar amanhã/,/Voltar ao mesmo/,/lado a lado/]){
    await historia.getByRole('button',{name}).click();
  }
  await page.reload();
  await expect(historia.getByText('As duas páginas',{exact:true})).toBeVisible();
  await expect(historia.locator('#duas > div')).toHaveCount(2);
  await expect(historia.locator('#duas')).toContainText('Nina apanha o pedaço');
  await expect(historia.locator('#duas')).toContainText('A professora põe o giz');
  await historia.getByRole('button',{name:'Pausar'}).click();
  await expect(page.getByRole('button',{name:'Ouvir',exact:true})).toBeDisabled();
  await historia.getByRole('button',{name:'Retomar'}).click();
  await expect(page.getByRole('button',{name:'Ouvir',exact:true})).toBeEnabled();
  await historia.getByRole('button',{name:/Levar uma escolha/}).click();
  await historia.getByRole('button',{name:/Dividir a leitura/}).click();
  await historia.getByRole('button',{name:/Abrir a história/}).click();
  await expect(historia.getByText('Bastidores · Hoje',{exact:true})).toBeVisible();
  await page.goto('/padh-games/e-se');
  await expect(historia.getByText('Na margem de hoje',{exact:true})).toBeVisible();
});


test('o caderno mantém arte e legendas sem voz robótica quando o Jarvis falha', async ({page})=>{
  await page.route('**/functions/v1/jarvis-chat',route=>route.fulfill({status:502,json:{error:'tts_error'}}));
  await page.addInitScript(()=>{
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[],cancel:()=>{},speak:(u:SpeechSynthesisUtterance)=>{
        document.body.dataset.lastVoice=u.lang;
        setTimeout(()=>u.onend?.call(u,new Event('end') as SpeechSynthesisEvent),10);
      }
    }});
  });
  await page.goto('/padh-games/e-se');
  const story=page.frameLocator('iframe[title="A Cicatriz Invisível — E se?"]');
  await story.getByText('Abrir o caderno',{exact:true}).click();
  await expect(story.locator('#art')).toHaveAttribute('src','/cenas/escola.webp');
  await expect.poll(()=>story.locator('#art').evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(500);
  await page.getByRole('button',{name:'Ouvir',exact:true}).click();
  await expect(page.getByText(/A voz natural do Jarvis está temporariamente indisponível/)).toBeVisible();
  await expect(page.getByRole('button',{name:'Tentar voz do Jarvis novamente'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Ouvir pelo aparelho',exact:true})).toHaveCount(0);
  await expect(page.getByLabel('Voz de leitura')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveAttribute('data-last-voice','pt-BR');
});


test('O Despertar preserva a narração Jarvis e permite continuar sem áudio', async ({page})=>{
  await page.route('**/functions/v1/jarvis-chat',route=>route.fulfill({status:502,json:{error:'tts_error'}}));
  await page.goto('/padh-games/batalha-invisivel');
  const story=page.frameLocator('iframe[title="A Batalha Invisível — O despertar"]');
  await expect(story.getByRole('heading',{name:'A voz na serra'})).toBeVisible();
  await page.getByRole('button',{name:'Ouvir esta etapa',exact:true}).click();
  await expect(page.getByText(/A voz natural do Jarvis está temporariamente indisponível/)).toBeVisible();
  await expect(page.getByRole('button',{name:'Ouvir pelo aparelho',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Fechar o Doutor Poesia'}).click();
  await story.getByRole('button',{name:/Procurar marcas no chão/}).click();
  await expect(story.getByRole('heading',{name:'Luz rente ao chão'})).toBeVisible();
});


test('MVP não cobra narração automática sem gravação e conserva Jarvis sob demanda', async ({page})=>{
  let calls=0;
  await page.route('**/functions/v1/jarvis-chat',route=>{calls++;return route.fulfill({status:502,json:{error:'tts_error'}})});
  await page.goto('/');
  await page.getByRole('button',{name:/Toque para começar/}).click();
  await expect(page.getByText(/A narração gravada desta cena ainda está sendo preparada/)).toBeVisible();
  expect(calls).toBe(0);
  await page.getByRole('button',{name:'Ouvir com Jarvis',exact:true}).click();
  await expect(page.getByText(/A voz natural do Jarvis está temporariamente indisponível/)).toBeVisible();
  expect(calls).toBe(1);
  await expect(page.getByRole('button',{name:'Explicar',exact:true})).toBeVisible();
  await page.getByRole('button',{name:/Estou pronto/}).click();
  await expect(page.getByText('Medo',{exact:true}).first()).toBeVisible();
  expect(calls).toBe(1);
});
