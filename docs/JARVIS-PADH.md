# Jarvis dentro do PADH

Decisão de Evaldo (17/12/2026): “o jarvis deve ficar dentro do padh”, aprovado em fases. Este documento descreve o **Lote 1 — protótipo local da Fase 1**. Nada aqui está publicado até Evaldo homologar a versão exata e autorizar push/deploy.

## Fases

1. **Fase 1 — Jarvis fechado, só Evaldo (este lote).** O Jarvis é o agente pessoal de Evaldo dentro do app PADH, para ele estudar PADH/PCH e operar as frentes dele. Página `/admin/jarvis`, protegida por `ProtectedRoute requireAdmin` no frontend e por allowlist/admin no servidor. Conversa e prepara texto; não publica, envia, cobra, apaga nem gasta.
2. **Fase 2 — Liberação individual, só se Evaldo autorizar.** Uma ou outra pessoa autorizada por ele, nome a nome, entra numa allowlist explícita. Não é abertura para membros: estar logado, ter conta ou ter comprado não dá acesso ao Jarvis.
3. **Fase 3 — Abertura maior só se Evaldo decidir depois.** Qualquer uso por público ou membros em geral exige decisão nova e explícita dele, com desenho próprio de consentimento, limites, custo e LGPD. Nada neste lote prepara abertura automática.

## O que o Lote 1 contém

- `src/pages/AdminJarvis.tsx` — interface de conversa na identidade existente do PADH, com comandos rápidos: pílula de hoje, coluna PCH News, qual ferramenta indicar, exercício PCH, pendências e vender com preço conferido. Se o servidor responder `not_configured`, a página mostra “protótipo — cérebro ainda não ligado”, sem fingir resposta de IA.
- Rota `/admin/jarvis` em `src/App.tsx` e cartão de entrada no painel `/admin`.
- `supabase/functions/jarvis-chat/` — Edge Function `jarvis-chat` com `verify_jwt = true` em `supabase/config.toml` e base de conhecimento enxuta e versionada em `knowledge.ts` (derivada das bases PADH + livros de Evaldo; sem livros inteiros e sem dado de pessoa).
- `supabase/migrations/20261217180000_jarvis_audit_log.sql` — auditoria mínima. **Não aplicada em produção neste lote.**

## Segurança (como a função decide quem entra)

Acesso ao Jarvis é fechado: só Evaldo. Admin no PADH hoje é: linha em `public.user_roles` com `role = 'admin'` **e** e-mail igual ao configurado (`useIsAdmin` no frontend). A Edge Function repete a verificação **no servidor**, sem confiar no navegador:

1. Exige `Authorization: Bearer <JWT>` e valida o usuário com `auth.getUser`.
2. Exige o secret `PADH_ADMIN_EMAIL` configurado e igual ao e-mail do usuário. Sem esse secret, a função recusa tudo (`503 not_configured`) — falha fechada.
3. Confere `user_roles.role = 'admin'` via `service_role`. Qualquer usuário fora dessa allowlist/admin — inclusive membro logado ou comprador — recebe `403 forbidden`. Liberação futura a outra pessoa exige allowlist individual autorizada por Evaldo e mudança revisada nesta verificação; nunca basta estar logado.
4. Valida comando (lista fechada) e mensagem (1–4000 caracteres) e aplica rate limit básico de 20 pedidos/minuto por usuário (em memória, por isolate).
5. A chave do modelo é lida só de secret do servidor. Nenhuma chave vai para o frontend nem para variáveis `VITE_*`.

Regras de conteúdo aplicadas no prompt do servidor: frase exata com origem, separar evidência/hipótese/metáfora/proposta autoral, sem promessa de cura ou diagnóstico, preço só conferido e aprovado, aprovação humana para publicar/enviar/cobrar, nenhum dado de cliente/paciente.

## Auditoria e LGPD

`public.jarvis_audit_log` guarda apenas: `user_id`, `command`, hash SHA-256 e tamanho da mensagem, versão da base, fontes usadas, estado e data. **Não guarda o conteúdo da conversa** nem dado sensível. RLS ativa: leitura só para admin (`has_role(auth.uid(), 'admin')`); escrita só via `service_role` na função. Retenção e exclusão devem ser definidas antes de qualquer liberação a outra pessoa, junto com consentimento e direitos do titular.

## Como ligar de verdade (passos que exigem Evaldo)

Nada disso foi feito neste lote:

1. **Acesso de escrita** ao repositório `evaldo0510/padh` para abrir branch/PR com este lote e Evaldo homologar a versão exata.
2. **Secrets no Supabase** (nomes apenas; valores nunca no código nem no chat):
   - `PADH_ADMIN_EMAIL` — e-mail admin, o mesmo da configuração atual.
   - `JARVIS_MODEL_API_KEY` — chave do provedor do modelo.
   - `JARVIS_MODEL_NAME` — nome do modelo escolhido.
   - `JARVIS_MODEL_BASE_URL` — opcional; padrão é a API compatível com OpenAI. Trocar de provedor é trocar base URL, modelo e chave.
   - `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` já são injetados pela plataforma nas Edge Functions.
3. **Modelo gratuito por enquanto (decisão de Evaldo, 17/12/2026): não pagar modelo nesta fase**, como nos outros projetos dele. Usar camada gratuita de provedor (ex.: Gemini free tier, com chave gratuita guardada só no servidor), sem ativar faturamento; se o limite gratuito acabar, o Jarvis para e avisa, sem gerar cobrança. Modelo pago só com decisão nova e custo aprovado por Evaldo. Desligar continua simples: remover `JARVIS_MODEL_API_KEY` volta ao estado `not_configured`.
4. **Migration** de auditoria aplicada no projeto Supabase de produção, com backup e janela combinada.
5. **Deploy da função** `jarvis-chat` e **publicação do frontend** pelo caminho oficial do projeto, conferindo `/admin/jarvis` logado como admin e recusado para não admin.

Enquanto qualquer item faltar, o comportamento esperado é o estado honesto de protótipo, não uma resposta inventada.

## Testes

Rodar no clone antes de homologar:

```sh
npm run lint
npm run build
npm run test:jornada
npm run test:study
npm run test:livro-curso-progress
```

Testes manuais após deploy em ambiente de homologação: sem login não entra; logado sem papel admin é recusado no frontend e na função; admin sem secrets do modelo recebe `not_configured`; admin com modelo recebe resposta com fontes; comando inválido e mensagem longa são recusados; auditoria registra sem conteúdo da conversa.

## Rollback

- Frontend: remover a rota `/admin/jarvis`, o cartão no `/admin` e `AdminJarvis.tsx`, ou reverter o commit do lote.
- Função: apagar/desativar `jarvis-chat` no Supabase ou remover `JARVIS_MODEL_API_KEY` para desligar o cérebro na hora.
- Banco: a migration é aditiva; rollback é `DROP TABLE public.jarvis_audit_log;` após exportar o que Evaldo quiser guardar.
- Nenhum dado de membro, cliente ou paciente é tocado por este lote, então o rollback não afeta a operação atual do PADH.

## Ligação do cérebro (2026-12-17)

- Integração GitHub do Supabase conectada por Evaldo: repositório `evaldo0510/padh`, branch de produção `main`, deploy to production ligado.
- Secret `JARVIS_MODEL_API_KEY` salvo por Evaldo no Supabase com a chave gratuita `jarvis-padh` (Google AI Studio, sem faturamento). Valor nunca registrado aqui.
- Este merge dispara o deploy da função `jarvis-chat` e da migration de auditoria.
