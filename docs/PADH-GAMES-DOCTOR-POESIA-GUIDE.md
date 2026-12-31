# Doutor Poesia — guia vivo do PADH Games (proposta de integração v0.1)

## Objetivo de produto
Mariana (persona primária) não precisa sair do jogo ou digitar uma pergunta genérica em um chat flutuante. O guia sabe qual mundo, câmara e etapa estão abertos. Quando ela entra no espelho, escuta a mesma cena, verso e objetivo já presentes na página. Se perguntar "como faço?", recebe uma pista contextual. Se seguir para outra dimensão, o guia reconhece o diálogo recente e o progresso, sem decidir por ela.

## Entrega
- Componente GameGuide reutilizado no Laboratório e Prisão Interior, sem importar outro agente ou criar outro banco.
- Voz do Jarvis já configurada no PADH: mesma função jarvis-chat, action tts; a narração usa somente o texto editorial que a página exibe. Ativação voluntária, continuidade durante a visita, parar/repetir, fallback escrito em falha ou bloqueio de autoplay no iOS. O jogador pode ouvir a resposta do guia; ditado opcional com revisão antes de enviar, se suportado pelo navegador.
- Checagem de compatibilidade game_capabilities antes de enviar qualquer pergunta. Se a Edge Function ainda não foi atualizada, o chat contextual permanece indisponível, sem enviar texto do jogador ao Jarvis geral.
- action game_chat dedicada no mesmo Edge Function. Usa o modelo configurado para o Jarvis, mas não entra no chat geral, pesquisa web, memória administrativa ou escrita em banco. Validação de mundo, sala, etapa; limite de texto e histórico, rate limit existente, contexto fixo do servidor, sem exposição de chaves.
- Memória desta visita: oito mensagens recentes; estados de consentimento e voz acompanhando os mundos. Apagar conversa, sair do universo ou trocar a conta limpa a memória. Não há persistência de conversas/reflexões no navegador ou Supabase. O progresso pedagógico existente (IDs concluídos) é usado no contexto; nada é apresentado como avaliação de saúde. O chat informa que o serviço de IA processa perguntas e pede consentimento antes de enviar. A opção de reflexão temporária não é encaminhada.
- No laboratório, o feedback de uma resposta correta fica visível até o jogador avançar, para que a narração não seja interrompida por um temporizador.
- A interface do guia global fica disponível em todo o resto do site; dentro das rotas do jogo o guia contextual ocupa seu lugar para não competir com o joystick.
- Sem música nova, sem alterações de login, RLS, bancos ou conteúdo autoral.

## Exemplo
Ao entrar no Espelho, o guia lê objetivo + cena + verso do conteúdo do jogo. Se perguntar "O que preciso observar?", responde com a distinção entre o acontecimento registrado e julgamento global. Na investigação orienta revelar dois fragmentos; na decisão sugere observar pistas, sem selecionar opção; na prática explica o convite voluntário. O jogador sempre pode pausar, sair ou seguir sem conversar.

## Integração da Batalha Interior
Depois que a Poetisa integrar a sala, acrescente seus IDs oficiais à whitelist server-side de game-guide.ts, estenda GameGuideContext e passe os textos atuais de cada etapa à mesma interface GameGuide. Não inventar nomes de câmaras, nem criar outro motor de voz ou memória.

## Memória durável, fase posterior
Não reutilizar jarvis_memory (memória administrativa/geral) como diário emocional de jogadores. Para uso entre dispositivos, proposta de guardar apenas progresso e preferências estritamente necessárias por usuário autenticado, com opt-in separado, acesso de leitura/remoção pelo titular, RLS por auth.uid(), revisão de privacidade/LGPD e prazo de retenção. Não armazenar conteúdo clínico, voz, chat ou reflexões sem justificativa, desenho de consentimento e avaliação próprios. Não aplicar migrações até aprovação.

## Validação
- scripts/test-game-guide.mjs: modelo simulado, consentimento, IDs, histórico limitado, contexto e falha de provedor.
- playwright.game-guide.config.ts / tests/game-guide.spec.ts: teste móvel com chamadas Supabase simuladas, memória entre mundos, leitura do espelho, falha de voz e limpeza.
- A voz natural e as respostas IA em produção precisam ser confirmadas no ambiente de teste pelo Muse após publicar separadamente a função atualizada e a frontend (temporariamente use apenas chaves de teste/sem custos). Nenhuma chamada de modelo real foi realizada nesta branch.
- Teste de aceitação: leitor inicia no laboratório, conversa, entra no Espelho, ouve a narração, pergunta sobre símbolos e avança para outro mundo sem reiniciar o diálogo. Apagar conversa e sair limpam as mensagens. Em falha de rede o jogo permanece jogável.

## Publicação
Somente branch de desenvolvimento, baseada na cópia do PADH que já inclui Prisão Interior. Não editar produção nem executar deploy da Edge Function de produção sem coordenação da Poetisa e confirmação do Evaldo. Reconciliar o patch com as mudanças concorrentes da Batalha Interior.
