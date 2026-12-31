/**
 * Sete prisões do Cap. 2 de Prisão Interior — Só Você Pode Sair.
 * Fonte: base editorial do PADH, knowledge-full.ts (livros-temas), pp. impressas 29–49.
 * Personagens, ordem e símbolos preservados. Diálogos, versos, desafios e práticas
 * abaixo são propostas originais de adaptação ao jogo; não são citações do livro.
 */
export const PRISON_SOURCE = "Prisão Interior — Só Você Pode Sair, cap. 2, pp. impressas 29–49 (base editorial PADH/Jarvis).";
export const DIMENSIONS = {
  atencao: "Atenção",
  emocao: "Emoção e Corpo",
  memoria: "Memória e Associação",
  imaginacao: "Imaginação",
  escolha: "Interpretação e Escolha",
} as const;
export type Dimension = keyof typeof DIMENSIONS;
export type PrisonId = "autoimagem" | "rejeicao" | "culpa" | "medo" | "ansiedade" | "comparacao" | "aprovacao";
export type SymbolId = "mirror" | "mask" | "court" | "door" | "clock" | "binoculars" | "gavel";
export interface Option { text: string; feedback: string; supported: boolean }
export interface Round { prompt: string; options: readonly Option[] }
export interface Prison {
  id: PrisonId;
  title: string;
  person: string;
  symbol: string;
  model: SymbolId;
  color: string;
  dimensions: readonly Dimension[];
  objective: string;
  scene: string;
  verse: string;
  clues: readonly [string, string];
  rounds: readonly Round[];
  reflection: string;
  practice: string;
  key: string;
}
const o = (text: string, supported: boolean, feedback: string): Option => ({text, supported, feedback});
export const PRISONS: readonly Prison[] = [
  {
    id: "autoimagem", title: "Autoimagem", person: "O Prisioneiro do Espelho", symbol: "Espelho", model: "mirror", color: "#c0a6ff",
    dimensions: ["atencao", "escolha"], objective: "Distinguir uma característica observável de um julgamento global sobre si.",
    scene: "Diante de um espelho fragmentado, um personagem olha apenas para a parte de que não gosta. Ele lê um bilhete: ‘Errei uma apresentação, então não sirvo para isso’. Explore os dois fragmentos e ajude-o a separar acontecimento e identidade.",
    verse: "O espelho mostra um instante, / não a história por inteiro. / Um erro não escreve sozinho / o nome de um caminheiro.",
    clues: ["Ele esqueceu uma parte da apresentação, mas terminou o restante.", "Uma colega elogiou a organização dos slides."],
    rounds: [
      {prompt: "Qual frase descreve algo que aconteceu, sem transformar o acontecimento em identidade?", options:[
        o("Ele não serve para falar em público.", false, "Essa conclusão vai além do acontecimento registrado."),
        o("Ele esqueceu uma parte da apresentação.", true, "É uma observação específica, que não define a pessoa."),
        o("Ele é perfeito; nada aconteceu.", false, "Uma perspectiva equilibrada não precisa negar o erro.") ]},
      {prompt: "O que o personagem poderia testar na próxima apresentação?", options:[
        o("Ensaiar uma abertura e pedir feedback sobre um ponto.", true, "Um passo praticável permite aprender sem depender de perfeição."),
        o("Parar de tentar para nunca mais errar.", false, "Evitar pode oferecer alívio, mas também limitar oportunidades. Ele pode escolher um passo seguro."),
        o("Exigir que todos o admirem.", false, "A reação dos outros não está sob seu controle.") ]},
    ], reflection: "Em uma situação fictícia ou cotidiana leve, que palavras distinguem um erro de uma identidade?",
    practice: "Se desejar, escreva uma característica concreta, uma qualidade e algo que ainda pode aprender. Não precisa avaliar sua aparência.", key: "Chave da perspectiva",
  },
  {
    id: "rejeicao", title: "Rejeição", person: "O Rejeitado Invisível", symbol: "Máscara", model: "mask", color: "#f39baf",
    dimensions: ["emocao", "escolha"], objective: "Reconhecer interpretações de exclusão e considerar comunicação e limites.",
    scene: "Um personagem recebe notícia de que alguns colegas se encontraram sem ele. Ele segura uma máscara sorridente, embora esteja decepcionado. Explore os indícios antes de escolher um modo de conversar.",
    verse: "Nem toda porta que se fecha / conhece o valor de quem ficou. / Entre a máscara e o rosto, / há espaço para dizer como estou.",
    clues: ["O encontro foi marcado em um grupo do qual ele não faz parte.", "Uma colega já o convidou para outra atividade na semana anterior."],
    rounds: [
      {prompt: "O que sabemos com certeza?", options:[
        o("Todos decidiram rejeitá-lo.", false, "A intenção de todos não foi observada."),
        o("Ele nunca terá amigos.", false, "Uma experiência não determina todas as relações futuras."),
        o("Houve um encontro sem a presença dele.", true, "Esse é o fato; os motivos ainda podem ser investigados.") ]},
      {prompt: "Qual resposta combina expressão e respeito?", options:[
        o("Fingir que não se incomodou, sempre.", false, "Ele pode escolher não conversar agora, mas não precisa esconder toda emoção."),
        o("Perguntar em particular e dizer como se sentiu, se for seguro.", true, "A conversa permite esclarecer e estabelecer limites."),
        o("Exigir ser convidado para tudo.", false, "Pertencimento não depende de controlar escolhas dos outros.") ]},
    ], reflection: "Como uma pessoa pode expressar um incômodo sem presumir a intenção de outra?",
    practice: "Se for apropriado e seguro, ensaie uma frase: ‘Quando aconteceu X, senti Y. Podemos conversar?’ Use um exemplo fictício se preferir.", key: "Chave do pertencimento",
  },
  {
    id: "culpa", title: "Culpa", person: "O Condenado pelo Passado", symbol: "Tribunal", model: "court", color: "#e6b36f",
    dimensions: ["memoria", "escolha"], objective: "Diferenciar responsabilidade por um ato de condenação pessoal permanente.",
    scene: "No tribunal simbólico, um personagem perdeu um prazo combinado. A balança está desequilibrada: de um lado está a ação; do outro, uma sentença sobre seu valor.",
    verse: "O ontem pode ensinar, / sem virar sentença eterna. / Reparar é abrir espaço / para uma resposta mais serena.",
    clues: ["Houve atraso e isso afetou um trabalho compartilhado.", "O personagem pode avisar, reconhecer o impacto e combinar um novo prazo."],
    rounds: [
      {prompt: "Qual leitura reconhece responsabilidade sem condenar a pessoa inteira?", options:[
        o("Falhei no prazo; preciso lidar com o impacto.", true, "Reconhecer uma ação permite considerar reparação."),
        o("Sou uma pessoa sem valor.", false, "Isso transforma um ato específico num julgamento global."),
        o("O impacto não importa.", false, "Cuidado consigo não exige negar o efeito sobre outras pessoas.") ]},
      {prompt: "Qual ação é uma possibilidade concreta de reparação?", options:[
        o("Prometer que nunca mais errará.", false, "Uma garantia absoluta não é necessária nem realista."),
        o("Pedir desculpas com honestidade e negociar um plano.", true, "É uma resposta que reconhece impacto e propõe um próximo passo."),
        o("Punir-se para sempre.", false, "Autopunição não resolve necessariamente o impacto.") ]},
    ], reflection: "Qual é a diferença entre reconhecer uma responsabilidade e transformar um erro em sentença?",
    practice: "Com uma situação leve ou fictícia, anote uma responsabilidade específica e uma ação possível. Não é necessário contactar ninguém.", key: "Chave da reparação",
  },
  {
    id: "medo", title: "Medo", person: "O Refém do Amanhã", symbol: "Porta Fechada", model: "door", color: "#71c9e9",
    dimensions: ["emocao", "imaginacao", "escolha"], objective: "Distinguir risco conhecido, incerteza e alternativas graduais.",
    scene: "Uma porta simbólica leva a uma oficina nova. O personagem quer aprender, mas teme não acompanhar o grupo. Ele pode examinar a situação antes de decidir.",
    verse: "Uma porta guarda perguntas, / não respostas já escritas. / Entre esperar e avançar, / cabem pausas e pequenas visitas.",
    clues: ["A oficina aceita iniciantes e oferece uma visita de apresentação.", "O personagem pode sair se não se sentir confortável."],
    rounds: [
      {prompt: "Qual alternativa considera o receio sem ignorar informações?", options:[
        o("O medo prova que a oficina é perigosa.", false, "Medo pode sinalizar risco, mas não é uma prova isolada."),
        o("Ele deve entrar de qualquer modo.", false, "Não é necessário impor uma exposição; a decisão deve ser voluntária."),
        o("Verificar condições e, se quiser, fazer uma visita.", true, "Informação e um passo reversível ajudam a tomar uma decisão.") ]},
      {prompt: "O personagem prefere não entrar hoje. Qual atitude respeita sua autonomia?", options:[
        o("Definir um próximo passo opcional, como pedir informações.", true, "Pausar não impede que ele escolha explorar mais tarde."),
        o("Envergonhá-lo até entrar.", false, "Pressão e vergonha não respeitam autonomia."),
        o("Garantir que nada difícil acontecerá.", false, "Não precisamos prometer um resultado para considerar possibilidades.") ]},
    ], reflection: "Que informação poderia ajudar alguém a distinguir uma possibilidade de um risco real?",
    practice: "Escolha uma tarefa leve e opcional. Liste informações úteis e um passo pequeno e reversível, ou simplesmente deixe para outro momento.", key: "Chave da possibilidade",
  },
  {
    id: "ansiedade", title: "Ansiedade", person: "O Prisioneiro do Futuro", symbol: "Relógio", model: "clock", color: "#85d4c3",
    dimensions: ["atencao", "emocao", "imaginacao"], objective: "Diferenciar pensamento sobre o futuro de evidência presente e planejar uma ação manejável.",
    scene: "O relógio exibe muitos horários imaginados. Um personagem tem uma conversa marcada amanhã e repassa desfechos negativos. Toque nos indícios para distinguir o que já sabe do que está antecipando.",
    verse: "O relógio mede o tempo, / não o destino que virá. / O amanhã tem muitas páginas; / hoje, uma ação cabe no lugar.",
    clues: ["A conversa foi marcada para amanhã às 10h.", "O personagem ainda não sabe qual será a resposta da outra pessoa."],
    rounds: [
      {prompt: "Qual frase representa uma antecipação, e não um fato confirmado?", options:[
        o("A conversa está marcada.", false, "Isso é uma informação disponível no cenário."),
        o("A conversa vai acontecer da pior maneira possível.", true, "É uma previsão mental, não um resultado conhecido."),
        o("Ele ainda não sabe o desfecho.", false, "Isso descreve a incerteza atual.") ]},
      {prompt: "Qual ação pode ser realizada agora?", options:[
        o("Anotar duas perguntas e decidir quando descansar.", true, "É uma preparação concreta; não exige eliminar todo desconforto."),
        o("Tentar garantir como a outra pessoa vai reagir.", false, "Essa parte não depende somente dele."),
        o("Repetir a pior previsão até ter certeza.", false, "Repetir uma previsão não a transforma em evidência.") ]},
    ], reflection: "Em uma situação imaginária, o que está disponível no presente e o que ainda não sabemos?",
    practice: "Se quiser, em uma preocupação cotidiana leve, anote algo conhecido, algo incerto e uma ação possível. Você pode pular.", key: "Chave do presente",
  },
  {
    id: "comparacao", title: "Comparação", person: "O Observador da Cela Alheia", symbol: "Binóculo", model: "binoculars", color: "#9cbaff",
    dimensions: ["atencao", "memoria", "escolha"], objective: "Reconhecer informações parciais e comparar progresso com critérios relevantes.",
    scene: "Um personagem usa binóculos para observar a vitrine de conquistas de outra pessoa. Sua própria trilha desaparece da vista enquanto ele compara apenas os resultados.",
    verse: "Do outro lado da janela / vejo um recorte, não a estrada. / Posso aprender com quem caminha / sem esquecer minha própria jornada.",
    clues: ["A vitrine mostra resultados, sem mostrar tempo, recursos ou tentativas.", "O personagem conseguiu aprender uma habilidade que antes não dominava."],
    rounds: [
      {prompt: "O que falta à comparação da vitrine?", options:[
        o("Nada; resultados mostram tudo.", false, "Resultados não revelam todas as condições e trajetórias."),
        o("Uma nota para dizer quem vale mais.", false, "Desempenho não mede valor pessoal."),
        o("Informações sobre contextos e percursos diferentes.", true, "Comparações podem ser incompletas quando o contexto é desconhecido.") ]},
      {prompt: "Que critério pode orientar o próximo passo dele?", options:[
        o("Copiar a meta alheia sem considerar seus recursos.", false, "Metas precisam fazer sentido para a situação de cada pessoa."),
        o("Escolher uma habilidade a praticar e acompanhar o próprio progresso.", true, "É um critério observável e ligado à sua trajetória."),
        o("Só tentar quando tiver certeza de ser melhor que todos.", false, "Aprender não exige vencer uma comparação.") ]},
    ], reflection: "Que informações normalmente ficam de fora quando observamos a conquista de alguém?",
    practice: "Defina uma pequena meta de aprendizagem com um critério próprio, sem usar a posição de outra pessoa como medida de valor.", key: "Chave da própria trajetória",
  },
  {
    id: "aprovacao", title: "Aprovação", person: "O Dependente do Tribunal", symbol: "Martelo do Juiz", model: "gavel", color: "#f4d26f",
    dimensions: ["emocao", "escolha"], objective: "Distinguir feedback útil de aprovação universal e considerar escolhas coerentes com valores e limites.",
    scene: "O martelo do tribunal toca a cada nova opinião. Um personagem precisa escolher entre aceitar mais um compromisso ou respeitar seu tempo. Há vozes diferentes, nenhuma decide por ele.",
    verse: "Toda voz pode ser ouvida, / nenhuma precisa ser dona. / Quando escuto os meus limites, / minha escolha ganha forma.",
    clues: ["O personagem já tem dois compromissos e tempo limitado.", "A nova tarefa pode ser negociada ou recusada com respeito."],
    rounds: [
      {prompt: "Qual critério favorece uma decisão consciente?", options:[
        o("Conseguir aprovação de todas as pessoas.", false, "Não é possível garantir todas as opiniões."),
        o("Considerar compromissos, limites e valores.", true, "É possível ponderar esses dados antes de responder."),
        o("Rejeitar qualquer feedback.", false, "Feedback pode ser útil sem ter autoridade absoluta.") ]},
      {prompt: "Que frase poderia expressar um limite respeitoso?", options:[
        o("Aceito tudo, mesmo sem tempo.", false, "Aceitar sem avaliar pode prejudicar compromissos existentes."),
        o("Se discordar de mim, não vale nada.", false, "Respeitar limites inclui respeitar a outra pessoa."),
        o("Não consigo assumir agora. Posso combinar outra data?", true, "Expressa um limite e abre uma alternativa de negociação.") ]},
    ], reflection: "Como alguém pode escutar uma opinião sem entregar toda a sua decisão a ela?",
    practice: "Ensaie uma resposta educada para um convite fictício que conflite com seu tempo. Não é necessário fazer uma ação real.", key: "Chave da autonomia",
  },
];
export function getPrison(id: PrisonId): Prison {
  const prison = PRISONS.find(p => p.id === id);
  if (!prison) throw new Error("Prisão desconhecida: " + id);
  return prison;
}
