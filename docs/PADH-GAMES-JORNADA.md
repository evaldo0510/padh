# PADH Games · Jornada da Consciência

Branch de desenvolvimento: a produção permanece intacta. O Laboratório Cerebral 3D é o primeiro produto, integrando o Mapa Cerebral do Leitor Poético e o conteúdo já existente. A rota pública é `/padh-games`; o Laboratório existente oferece acesso à nova jornada.

## Arquitetura
- `journey.ts`: dimensões, versos e práticas adaptados do Mapa Cerebral e do capítulo 5; persistência apenas da conclusão no dispositivo.
- `LabScene.tsx`: Three.js, avatar 3D procedural inspirado no Doutor Poesia, câmera em terceira pessoa, portais, cenários distintos e controle com teclado/toque. Alternativa funcional de cartões quando WebGL não está disponível.
- `PortalChallenge.tsx`: cinco minijogos com mecânicas distintas: foco em palavras, percepção corporal opcional, classificação de pistas e associações, construção de duas paisagens e situação ramificada com duas escolhas legítimas.
- `PadhGames.tsx`: entrada, mapa, guia, experimento, reflexão opcional não persistida, prática cotidiana, recompensa e retomada. Áudio opcional pela voz natural do Doutor Poesia já disponível na plataforma (TextReader/Jarvis); sem música automática. O serviço remoto de voz não foi exercitado no teste local.

## Open source
Reutiliza a dependência Three.js já instalada no PADH (licença MIT, https://github.com/mrdoob/three.js/blob/dev/LICENSE); nenhuma dependência nova nem ativo de terceiros. A biblioteca já fornece geometria e renderização WebGL; o avatar e o cenário são construídos em código. Os ativos de identidade do próprio PADH são usados na interface.

## Critérios de aceitação
- Teclado, toque, clique no portal e navegação direta por cartões. O botão flutuante do guia do site fica oculto apenas na rota do jogo para não cobrir os controles.
- Completar as cinco salas, salvar apenas IDs de conclusão, recarregar e revisitar.
- Pausar sem perder a atividade, sair e pular reflexão.
- Interpretar fato versus hipótese; dois caminhos narrativos sem pontuar escolhas pessoais.
- Linguagem educativa, sem prometer cura ou diagnosticar, sem interpretar emoção como prova de atividade cerebral ou de lembrança real.
- Prisão Interior e Batalha Interior permanecem expansões identificadas, não se apresentam como jogos concluídos. Integrar os textos oficiais atualizados e proteger as permissões existentes antes de torná-los jogáveis.
