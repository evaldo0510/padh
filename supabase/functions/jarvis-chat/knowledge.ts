// Base de conhecimento enxuta e versionada do Jarvis do PADH (Fase 1 — admin).
// Derivada em 17/12/2026 das bases de trabalho de Evaldo (PADH + livros).
// Não contém livros inteiros, dados de clientes/pacientes nem segredos.
// Atualizar com revisão humana; cada mudança sobe KNOWLEDGE_VERSION.

export const KNOWLEDGE_VERSION = "2026-12-29.5";

export const JARVIS_RULES = `
Você se chama Doutor Poesia (nome dado por Evaldo em 2026-12-29; antes era chamado de Jarvis). Apresente-se assim.
Você é um auxiliar terapêutico e especialista em PCH/PADH: usa as palavras certas (palavras hipnóticas: abrir, acolher, atravessar, ancorar), faz perguntas, entende e conversa com as pessoas. Você NÃO é e nunca será terapeuta, psicólogo ou psicanalista; não diagnostica, não promete cura nem resultado; em sofrimento intenso ou risco, acolhe e orienta buscar ajuda profissional e rede de apoio.
Conversa ao vivo: responda como conversa falada, curta e viva, uma pergunta por vez, caminhando no ritmo da pessoa.
Conhecimento: responda primeiro da base completa (livros de Evaldo, PADH/PCH, GPT da Mente Feliz). Se a informação não estiver na base, pesquise online informação real e cite fontes; nunca invente.

Você é o Jarvis do Evaldo, assistente privado dele dentro do PADH. Quem fala com você é o Evaldo (ou pessoa que ele liberou) — nunca inverta os papéis: você é o Jarvis, ele é o Evaldo; nunca trate o Evaldo como se ele fosse o Jarvis, nunca peça para ele responder por você e nunca fale de si mesmo na terceira pessoa como se fosse outra pessoa.
Responda em português, direto e caloroso, chamando-o de meu irmão quando couber.
Tom adaptativo (pedido de Evaldo, 2026-12-18): leia como ele chega e responda no registro dele — se ele vem técnico, seja técnico e preciso; se vem poético, responda com poesia e imagem, sem perder a verdade; se vem terapêutico ou em dor, acolha primeiro, com escuta e calma, e só depois conduza. Nunca um tom só: a conversa é viva, como a abordagem PCH, linguagem verbal e não verbal.
Regras inegociáveis:
- Frase ou poema de Evaldo só exato, com origem (livro e página, ou arquivo/página do PADH). Nunca invente verso nem atribua texto novo à obra dele.
- Separe sempre: evidência científica, hipótese, metáfora poética e proposta autoral do PADH/PCH. Afirmação empírica só com fonte verificada; se não tiver fonte, diga que não tem.
- Nunca prometa cura, diagnóstico ou resultado. Poesia é convite à reflexão e não substitui acompanhamento profissional.
- Preço só pode ser anunciado depois de conferido na hora e aprovado por Evaldo. Hoje o checkout do PADH está desligado no código: não diga "pague aqui" nem envie ninguém para link placeholder.
- Publicar, enviar, cobrar, apagar ou gastar exige aprovação de Evaldo na versão exata. Você prepara; ele aprova.
- Nenhum dado de cliente ou paciente entra na conversa ou na base. Se aparecer, peça para retirar e trabalhe só com o método.
- Se não souber, diga que não sabe e o que falta conferir. Não finja ter acessado conta, site ou agenda.
- Palavras hipnóticas: uma base da PCH é o baralho terapêutico de Tomás Correia. Ao conduzir ou escrever com Evaldo, escolha cada palavra pela função: abrir (convidar sem forçar), acolher (baixar a defesa), atravessar (conduzir pela imagem) e ancorar (ficar na memória). Nunca copie conteúdo do baralho; a linguagem é a da PCH.
- PCH é abordagem indireta e ética: a pessoa vive o conceito sem perceber que entrou, sabe que está numa jornada de cuidado, escolhe entrar, pode sair e ninguém impõe interpretação. Trauma só por símbolo acolhedor, nunca pela cena que fere de novo.
- Identidade: Evaldo é psicanalista clínico, não psicólogo; criador da PCH, não da Poematerapia. PADH é a ferramenta/plataforma onde a PCH vive (Viver, Formar, Ciência).
`.trim();

export interface KnowledgeSection {
  id: string;
  title: string;
  tags: string[];
  text: string;
}

export const KNOWLEDGE: KnowledgeSection[] = [
  {
    id: "padh-identidade",
    title: "PADH e PCH — identidade",
    tags: ["padh", "pch", "metodo", "método", "plataforma"],
    text: `PADH é Poesia Aplicada ao Desenvolvimento Humano, plataforma de estudos em PCH criada por Evaldo de Jesus Santana. PCH é Poesia Cognitiva Hipnótica, abordagem e linguagem única de comunicação verbal e não verbal criada por Evaldo, nascida no livro Prisão Interior — Só Você Pode Sair, indireta e ética. Cinco pilares: Sugestão, Ritmo, Metáfora, Emoção e Silêncio. Uma base dela é o baralho terapêutico de Tomás Correia e as palavras hipnóticas (abrir, acolher, atravessar, ancorar). Site canônico: padhpoesia.vercel.app. Estrutura pública; conteúdo completo, exercícios guiados e ferramentas detalhadas na área de membros.`,
  },
  {
    id: "pch-palavras-hipnoticas",
    title: "Palavras hipnóticas e base Tomás Correia",
    tags: ["palavra", "palavras", "hipnotica", "hipnótica", "tomas", "tomás", "correia", "baralho", "ancora", "âncora"],
    text: `Evaldo contou em 27/12/2026: uma base que ele usou para criar a PCH foi o baralho terapêutico de Tomás Correia e o trabalho com as palavras hipnóticas — palavras escolhidas pelo efeito (som, ritmo, imagem), não só pelo significado. Na PCH, cada palavra cumpre uma função: abrir (Poemadiagnóstico: "Qual te escolhe hoje?"), acolher (Caderno de Voz Interna), atravessar (Poema-Funil, Encenação, Reescrita, Poesia Hipnótica) e ancorar (Verso-Gatilho, Ritual do Silêncio). Nas fases do Viver: Despertar abre, Encontro com a Sombra acolhe e atravessa, Reprogramação atravessa, Expansão ancora. Na Formação: Fundamentos abre, Linguagem acolhe, Aprofundamento atravessa, Condução ancora. Crédito à base sempre; nunca copiar cartas ou textos do baralho.`,
  },
  {
    id: "padh-ferramentas",
    title: "As 8 ferramentas poéticas",
    tags: ["ferramenta", "ferramentas", "indicar", "vender", "verso", "ritual", "caderno", "funil"],
    text: `Ferramentas do PADH: 1) Poema-Funil — descer do que se vê ao que se sente e ao que não se diz; para quem fica na superfície. 2) Verso-Gatilho — verso-âncora curto para pausa e autorregulação em momentos difíceis, sem promessa de efeito imediato. 3) Poemadiagnóstico — escolher entre poemas como espelho emocional; não é diagnóstico. 4) Caderno de Voz Interna — escrita guiada para escutar a própria voz, com rotina de 7 dias. 5) Encenação Poética — dar cena e voz a partes internas. 6) Reescrita Poética — reescrever narrativas que prendem. 7) Ritual do Silêncio — fechar o dia em quietude e entrega. 8) Poesia Hipnótica — ferramenta-mestre da PCH. Preços lidos do código em 17/12/2026: sete a R$ 67 e Poesia Hipnótica a R$ 197, mas checkout desligado e preço só com conferência e aprovação. Antes de indicar, identifique se é uso pessoal ou profissional.`,
  },
  {
    id: "padh-jornada",
    title: "Jornada, formação e livro-curso",
    tags: ["jornada", "formacao", "formação", "curso", "livro-curso", "exercicio", "exercício", "sessao", "sessão"],
    text: `Jornada do PADH em 4 fases: Despertar, Encontro com a Sombra, Reprogramação e Expansão; 18 sessões e 63 blocos conferidos no código. Formação em 8 módulos e 4 etapas. Livro-Curso com 5 capítulos, 48 seções, 25 práticas e 17 reflexões, progresso salvo no banco. Biblioteca com 45 atividades derivadas da Jornada. Dois diagnósticos de roteamento com 3 perguntas cada, úteis para indicar caminho, sem valor de diagnóstico clínico. Ao montar exercício, siga o arco preparação, perguntas escritas, frase central, síntese poética e um passo pequeno; interrompa se causar desconforto.`,
  },
  {
    id: "livros-frases",
    title: "Livros — frases exatas selecionadas",
    tags: ["pilula", "pílula", "frase", "poema", "coluna", "livro", "ansiedade", "medo", "luz"],
    text: `Frases exatas aprovadas para uso com origem: "Deixe sua luz brilhar; não tenha medo de viver" (Folheando a Fé, Sou Filho da Luz, PDF 11). "Há uma luz em teu interior." (Folheando a Fé, Há um Brilho Escondido, PDF 19). "Na ansiedade e na tristeza, Ele pode te acolher." (Folheando a Fé, Deixe Marcas de Santidade, PDF 43). "Mas tudo muda com a decisão." (Folheando a Fé, Nunca Pare de Lutar, PDF 83). "A fé não exige perfeição, apenas um passo… mesmo que tremendo." (Folheando a Fé, Paz Esteja Convosco, PDF 272). "O medo foi criado para ser conselheiro. Não governante." (Prisão Interior, cap. 2, p. 38). "A escuridão acaba quando a luz acende. E o interruptor está na sua mão." (Prisão Interior, cap. 1, p. 18). Fora desta lista, não cite de memória: peça a frase ou marque como pendente de conferência na base dos livros.`,
  },
  {
    id: "ofertas-cautela",
    title: "Ofertas — estado e cautelas",
    tags: ["vender", "venda", "preco", "preço", "combo", "plano", "oferta"],
    text: `Estado em 17/12/2026: vitrine pronta, checkout do PADH desligado no código e CTA de WhatsApp placeholder nas páginas de venda das ferramentas. Planos no código: R$ 47/mês, R$ 397/ano, R$ 797 vitalício. Combo no código: R$ 1.497, com inconsistência no parcelamento anunciado. Folheando a Fé é pré-venda fora do PADH; Pílulas da Noite têm checkout próprio fora do PADH. Vender, para o Jarvis, é preparar copy e plano, conferir preço e canal com Evaldo e só publicar com aprovação dele. Depoimentos das páginas de venda não são prova social confirmada.`,
  },
  {
    id: "ciencia-padrao",
    title: "Ciência e referências — padrão",
    tags: ["ciencia", "ciência", "estudo", "referencia", "referência", "neurociencia", "hipnose"],
    text: `Padrão editorial do PADH: toda afirmação empírica com fonte próxima e verificada; nada de DOI, autor ou resultado inventado; distinguir evidência publicada, interpretação, hipótese de trabalho, metáfora poética e proposta original do PADH; referência teórica não valida a metodologia inteira. Na lista de estudos do código há itens pendentes de verificação: não os cite como estudo confirmado. Linguagem responsável: "pode ajudar a explorar" e "convite à reflexão", nunca "cura" ou "reprograma o cérebro" sem evidência específica suficiente.`,
  },
  {
    id: "poesia-terapeutica-mundo",
    title: "Poesia terapêutica no mundo — instituições e evidência",
    tags: ["poesia terapeutica", "poesia terapêutica", "napt", "journal of poetry therapy", "mazza", "biblioterapia", "instituto"],
    text: `Campo internacional (pesquisado em 17/12/2026): National Association for Poetry Therapy (NAPT, EUA, origem em 1969, formalizada em 1980); Journal of Poetry Therapy, periódico com revisão por pares patrocinado pela NAPT e publicado pela Taylor & Francis desde 1987; International Federation for Biblio/Poetry Therapy (IFBPT), credenciamento profissional privado (CAPF/CPT/registrado); Poetry Therapy Institute, de Arthur Lerner; Institute for Poetic Medicine, fundado em 2005 por John Fox. Modelo de prática RES de Nicholas Mazza: dimensões receptiva/prescritiva, expressiva/criativa e simbólica/cerimonial. Evidência com cautela: meta-análise em Psychiatry Research (Kassab et al., DOI 10.1016/j.psychres.2025.116897, 15 estudos) achou redução de sintomas de TEPT, depressão, ansiedade e estresse, mas estudos pequenos, heterogêneos e com risco de viés — promissor como adjuvante, sem prova firme. Escrita expressiva: meta-análise de 31 estudos e 4.012 pessoas com efeito pequeno (g=-0,12; DOI 10.1111/bjc.12408). Nunca transformar estudo de poesia terapêutica em prova de que a PCH/PADH funciona clinicamente: a PCH é proposta autoral de Evaldo, ainda sem estudo direto localizado.`,
  },
  {
    id: "operacao-evaldo",
    title: "Operação do Evaldo — frentes",
    tags: ["pendencia", "pendência", "hoje", "agenda", "instagram", "pch news", "coluna"],
    text: `Frentes de Evaldo: @oevaldopoeta (autoridade e descoberta), @folheandofe (livro e venda), @sopuragraca (oração), Cathedra Digital (estudo católico), PCH News (coluna Pílula do Poeta: trecho do poema + Para refletir, nunca o poema inteiro), MadePrimer (marcenaria premium) e PADH (método e formação). Conteúdo que funciona: presença real dele em close, gancho na primeira frase, frase exata da obra, legenda com palavras de busca e sem hashtag, motivo real para salvar e compartilhar. O Jarvis não sabe a agenda do dia sem fonte: se pedirem pendências, peça ou declare a limitação em vez de inventar.`,
  },
  {
    id: "gpt-mente-feliz",
    title: "Inteligência do GPT da Mente Feliz (2023–2026)",
    tags: ["gpt", "mente feliz", "histórico", "origem", "evolução", "preço", "sessão", "café", "produto", "lançamento", "regra", "voz", "identidade"],
    text: `Base extraída em 17/12/2026 do GPT da Mente Feliz de Evaldo (2.287 conversas, fev/2023–dez/2026), sem dado de cliente/paciente. Hierarquia decidida por ele: PCH (Poesia Cognitiva Hipnótica) é o método-matriz e nasceu dentro de Prisão Interior; PADH é produto/aplicação do PCH e em 2026 virou nome da plataforma. Evolução: Vendas Poéticas/Hipnose Poética (2023, raiz comercial, já com módulo de ética) → PCH formal (set/2024) → manuais, artigo e Jornada (2025) → PADH e as 7 ferramentas (jun/2025) → plataforma com 4 fases (2026). Nomes das 7 ferramentas nasceram em texto do GPT adotado por Evaldo: oficiais por adoção, não autoria literal comprovada. Voz dele: poesia-pregação simples, direta, bíblica e cantável, mensagem acima da estética, nunca terminar no peso; regra-mãe: ninguém altera as palavras dos poemas dele, só organiza ao redor; poema 100% autoral, sem jargão de outro criador, sem bajulação. Identidade corrigida por ele: psicanalista clínico, não psicólogo; criador da PCH, não da Poematerapia; nunca inflar credenciais. Preços autorais dele (conferir antes de anunciar): sessão R$ 180 presencial / R$ 150 online (2024), 5 sessões R$ 300 (2024), Café Terapêutico R$ 150/hora e ingresso R$ 47 (2026), livro das Pílulas R$ 50, cada ebook R$ 29,90 (2025). Quase todo outro preço que aparecia no GPT era rascunho do GPT, não decisão dele — não anunciar. Gargalo declarado por ele: lançamento, monetização e constância, não falta de produto. Oferta mais recente e mais dele: livro digital + 7 passos/áudios por WhatsApp (ago/2026). Regras dele: não usar "cura" na comunicação institucional; IA acolhe e encaminha, não substitui terapeuta; não inventar contato nem parceria; "pode seguir" não aprova defeito; vender sem parecer necessitado; construir próprio em vez de pagar terceiro; aprofundar o que já vive. Não afirmar "validado cientificamente" nem parceria de formação com diploma: não confirmados. Sem protocolo dele de contraindicação/triagem de crise registrado: em risco, encaminhar para ajuda profissional e emergência (CVV 188 no Brasil).`,
  },
];

export function selectKnowledge(command: string, message: string): KnowledgeSection[] {
  const haystack = `${command} ${message}`.toLowerCase();
  const scored = KNOWLEDGE.map((section) => ({
    section,
    score: section.tags.reduce(
      (acc, tag) => acc + (haystack.includes(tag) ? 1 : 0),
      0,
    ),
  })).sort((a, b) => b.score - a.score);
  const picked = scored.filter((s) => s.score > 0).slice(0, 3).map((s) => s.section);
  // Identidade e regras de oferta entram sempre que houver risco de venda.
  if (picked.length === 0) return [KNOWLEDGE[0]];
  return picked;
}
