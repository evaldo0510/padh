export const PORTALS = [
  { id: "atencao", title: "Atenção", room: "O Observatório", color: "#f2c14e", symbol: "◉", verse: "Há portas que se fecham por fora.\nHá portas que permanecem fechadas por dentro.", guide: "Leia os versos como quem aproxima uma lanterna. Escolha uma palavra e observe como ela altera a leitura.", practice: "Leia um poema duas vezes. Na segunda, escolha uma palavra e veja o que ela acrescenta ao conjunto.", reflection: "Que palavra ou pausa chamou sua atenção?", skill: "Direcionar e retornar o foco" },
  { id: "emocao", title: "Emoção e corpo", room: "Câmara das Sensações", color: "#ec987e", symbol: "♡", verse: "A tarde guarda um silêncio\nna dobra azul da janela;", guide: "Se quiser, perceba como chega a esta sala. Não existe uma maneira certa de sentir. Uma sensação também pode não aparecer.", practice: "Diante de uma situação cotidiana, faça uma pausa para observar o corpo, se isso for confortável.", reflection: "O que você percebeu, se percebeu algo?", skill: "Observar sensações sem julgamento" },
  { id: "memoria", title: "Memória e associação", room: "Galeria das Conexões", color: "#b7a2ef", symbol: "◇", verse: "A casa guardava o silêncio da tarde.", guide: "A memória pode se relacionar com um verso, mas não é uma gravação exata. Vamos separar a frase das ideias que ela desperta.", practice: "Ao ler um verso, separe o que está escrito daquilo que sua imaginação acrescentou.", reflection: "Que diferença você percebe entre texto e associação?", skill: "Distinguir pistas e associações" },
  { id: "imaginacao", title: "Imaginação", room: "Jardim das Possibilidades", color: "#82d5ed", symbol: "✧", verse: "um pensamento passa devagar\ne deixa luz sobre a mesa.", guide: "Imagine possibilidades, sem precisar acreditar que sejam previsões. Cada escolha constrói um jardim diferente.", practice: "Escolha uma pequena preocupação e imagine dois desfechos possíveis, sem tratá-los como certezas.", reflection: "Que nova possibilidade essa imagem abriu?", skill: "Explorar alternativas possíveis" },
  { id: "escolha", title: "Interpretação e escolha", room: "Sala dos Caminhos", color: "#a7e5b0", symbol: "↗", verse: "A mesma porta, um novo olhar.", guide: "Entre o acontecimento e a resposta existe espaço para observar. Escolher não significa controlar tudo.", practice: "Antes de concluir sobre uma situação, separe fato, hipótese e uma ação possível.", reflection: "Que escolha faria sentido para você?", skill: "Distinguir fato, leitura e resposta" },
] as const;
export type PortalId = typeof PORTALS[number]["id"];
export type Portal = typeof PORTALS[number];
export const PROGRESS_KEY = "padh-games-concluidas";
export function readProgress(): PortalId[] {
  try {
    const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? (localStorage.getItem("padh-games-atencao") === "1" ? '["atencao"]' : "[]"));
    return Array.isArray(raw) ? PORTALS.filter(p => raw.includes(p.id)).map(p => p.id) : [];
  } catch { return []; }
}
export function saveProgress(ids: PortalId[]) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(ids)); } catch { /* playable without storage */ }
}
export const PATHS = [
  { id: "esperar", label: "Dar um tempo e seguir meu dia", scene: "O caminho do intervalo", description: "Você guarda o telefone e volta a uma atividade. Mais tarde, pode revisar o que aconteceu. A situação permanece aberta; não há certeza sobre o motivo do silêncio." },
  { id: "perguntar", label: "Perguntar com respeito se está tudo bem", scene: "O caminho do diálogo", description: "Você escreve uma pergunta breve e respeitosa. A outra pessoa pode responder ou não; você abriu espaço para informação sem presumir a intenção dela." },
] as const;
