# PADH Games — Parte 5: jornada persistente
31/12/2026. PCH = Poesia Cognitiva Hipnótica; PADH = Poesia Aplicada ao Desenvolvimento Humano.
Continuação do PR #166 (Parte 4, Doutor Poesia 3D). Mantém Jarvis, sua voz atual, cenários, conteúdos, rotas e controles.

## Banco
A migration aditiva `20261231172701_padh_games_journey.sql` já foi aplicada ao projeto PADH pelo MCP, com o nome `padh_games_journey` e versão exata `20261231172701`. NÃO executar novamente no mesmo banco. Em projeto novo, seguir histórico normal.
- `game_activities`: catálogo de 17 atividades (5 laboratório, 7 prisão, 5 batalha).
- `game_progress`: PK (user_id, game_id, activity_id), FK para auth.users e catálogo. SELECT/INSERT da própria conta com RLS, sem UPDATE/DELETE pelo cliente, sem acesso anon. O horário é do primeiro registro no servidor, e não do momento real offline.
- Verificação real pós-migration: ambas as tabelas com RLS=true, 5+7+5 atividades, três políticas (catálogo leitura e progresso SELECT/INSERT próprios), anon SELECT e INSERT bloqueados, authenticated UPDATE/DELETE e INSERT de timestamp bloqueados. Advisor de segurança: nenhum aviso sobre game_*; aviso existente de proteção de senhas vazadas desativada (fora deste escopo). Advisor de performance registrou o índice FK recém-criado sem uso, normal no início.
- Não copiar/promover o progresso para certificações, diagnóstico, ranking ou métricas clínicas.

## Aplicação
`src/games/journey/` usa o mesmo cliente Supabase e useAuth do site. Login não é exigido para jogar; registro local de visitante é separado do cache da conta. Importação de visitante por confirmação. A conta recupera conclusões, oferece a próxima atividade não concluída, e permite repetir. Falha de rede mantém cache da conta e botão retry. Não grava nova reflexão, resposta, classificação, texto clínico, voz ou conversa. Reflexões locais antigas do Laboratório não são lidas, exportadas nem apagadas; o usuário pode limpar dados do navegador se quiser.
Cache local por ID não é cifrado; em dispositivo compartilhado usar perfil próprio, sair da conta e limpar dados se necessário. A sincronização é entre atividades, não restaura câmera/etapas intermediárias. Não há reset global; exclusão da conta usa FK cascade no banco e limpeza local requer ação separada.
Sem credenciais ou dependências novas em produção, sem Gemini separado.

## Validação
Prévia local: TypeScript e build Vite aprovados; E2E em Chromium das três salas, API REST e sessão fictícias, falha de conexão/retomada, importação confirmada, isolamento no UI, novo navegador, portal Emoção e Corpo e câmara Culpa, sem armazenamento de novas reflexões. Regressões das três salas e seis animações aprovadas, voz/microfone simulados. SQL testado com PGlite 0.3.15 isolado (roles e funções auth simuladas), incluindo RLS, FK, idempotência, grants e cascade.
Scripts de evidência em `scripts/padh-games/` opt-in e não importados em produção. Teste SQL: instalar PGlite 0.3.15 em ambiente de desenvolvimento/teste isolado e rodar `node scripts/padh-games/database.test.mjs`. Teste E2E usa somente fixture local, com cliente exemplo fictício e storageKey padh-part5-test-auth; não utilizar configuração fixture no site real. Requer Playwright e Chromium. Homologação de conta real e voz em aparelho físico ainda necessária; jamais simular como se fosse teste real.
