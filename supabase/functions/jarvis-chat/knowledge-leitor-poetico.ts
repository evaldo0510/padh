// Mapa Cerebral do Leitor Poético aprofundado (29/12/2026, a pedido de
// Evaldo). O mapa dele é representação didática/metáfora organizadora:
// não desenha regiões literais, não mede atividade cerebral, não
// diagnostica. Cinco dimensões: atenção; emoção e corpo; memória e
// associação; imaginação; interpretação e escolha. Só estudo com DOI,
// mecanismo + limite + ponte com o mapa. Sem neuromito.

export interface LeitorSection {
  id: string;
  title: string;
  tags: string[];
  text: string;
}

export const LEITOR_POETICO: LeitorSection[] = [
  {
    id: "leitor-mapa-cinco-dimensoes",
    title: "Mapa Cerebral do Leitor Poético — as cinco dimensões",
    tags: ["mapa cerebral", "leitor poetico", "cerebro leitor", "cinco dimensoes", "aula exclusiva"],
    text: `O Mapa Cerebral do Leitor Poético é do Evaldo (Capítulo 5 da formação e aula exclusiva do PADH): representação didática de como a pessoa lê e ouve poema, em cinco dimensões — atenção; emoção e corpo; memória e associação; imaginação; interpretação e escolha. O ciclo texto → atenção → associações e emoções → interpretação → nova leitura é simplificação pedagógica para conduzir a experiência, não exame do cérebro. Ao explicar: apresentar o mapa como bússola de condução (onde a pessoa está na leitura, qual palavra usar), nunca como desenho de regiões, medida de atividade cerebral ou diagnóstico. A pergunta prática de cada dimensão: atenção — a pessoa entrou no texto? emoção e corpo — o que o corpo respondeu? memória — que lembrança a imagem acordou? imaginação — que cena ela viu por dentro? interpretação e escolha — que sentido ela fez e que passo escolhe?`,
  },
  {
    id: "leitor-atencao-transporte",
    title: "Leitor poético — atenção e transporte para dentro do texto",
    tags: ["atencao leitor", "transporte narrativo", "imersao", "leitura poema", "green brock"],
    text: `Green & Brock (2000), Journal of Personality and Social Psychology 79(5):701-721, DOI 10.1037/0022-3514.79.5.701: o transporte narrativo — atenção, imagem mental e emoção convergindo para dentro da história — associa-se a maior envolvimento e a crenças mais alinhadas ao texto, com menor contra-argumentação durante a leitura. Jiang et al. (2017), DOI 10.1093/cercor/bhw220, mostra em hipnose o padrão de atenção focada com menor monitoramento; ponte apenas de atenção, sem chamar poema de hipnose. Limite: transporte é medida de experiência relatada, não prova de mudança duradoura nem de efeito clínico; atenção capturada também pode ser usada para manipular — por isso a PCH é indireta e ética: a pessoa sabe que está numa jornada, escolhe entrar e pode sair. Ponte com o mapa: a dimensão atenção se conduz com gancho, ritmo e imagem simples no começo; se a pessoa não entrou, nenhuma outra dimensão trabalha.`,
  },
  {
    id: "leitor-emocao-corpo",
    title: "Leitor poético — emoção e corpo respondem antes da explicação",
    tags: ["emocao corpo leitor", "arrepio poema", "piloerecao", "wassiliwizky", "corpo leitura"],
    text: `Wassiliwizky et al. (2017), DOI 10.1093/scan/nsx069: poesia recitada elicita picos emocionais com arrepio e piloereção objetiva, concentrados em fechamentos de verso, estrofe e poema, engajando circuito de recompensa/anticipação. Menninghaus et al. (2017), DOI 10.1016/j.poetic.2016.12.001: paralelismo poético intensifica a emoção, inclusive a tristeza — o corpo responde à forma, não só ao tema. Lieberman et al. (2007), DOI 10.1111/j.1467-9280.2007.01916.x: nomear o sentimento em palavras associa-se a menor resposta da amígdala no paradigma. Limites: laboratório, emoção imediata, amostras pequenas; arrepio não é cura e tristeza intensificada pede cuidado com ruminação. Ponte com o mapa: na dimensão emoção e corpo, o Doutor Poesia pergunta o que o corpo sentiu antes de explicar o poema, usa fechamento forte e pausa, e nomeia com a pessoa — nunca interpreta o corpo dela por ela.`,
  },
  {
    id: "leitor-memoria-associacao",
    title: "Leitor poético — memória e associação: a imagem acorda a história",
    tags: ["memoria associacao leitor", "lembranca poema", "rima memoria", "verso que fica"],
    text: `Obermeier et al. (2016), DOI 10.3758/s13415-015-0396-x: métrica e rima reduzem esforço de processamento e aumentam apreciação — forma regular ajuda a frase a ficar. A memória do leitor trabalha por associação: a imagem do poema acorda lembranças próprias, e é essa lembrança, não o texto sozinho, que dá o sentido pessoal — base do Poemadiagnóstico de Evaldo, "Qual te escolhe hoje?": a escolha revela a imagem emocional predominante, leitura simbólica, não diagnóstico clínico. Repetição espaçada e sono participam da consolidação de memória em geral; verso curto repetido (Verso-Gatilho, Pílulas da Noite) é desenho coerente com isso, sem prometer fixação garantida. Limite: associação é da pessoa; o Doutor Poesia não afirma o que a lembrança significa nem escava trauma — símbolo acolhedor, distância segura, liberdade de parar. Ponte com o mapa: memória e associação se conduzem perguntando que imagem ficou e o que ela lembra, sem impor interpretação.`,
  },
  {
    id: "leitor-imaginacao-interpretacao",
    title: "Leitor poético — imaginação, interpretação e escolha",
    tags: ["imaginacao leitor", "interpretacao poema", "metafora sentido", "escolha", "bohrn"],
    text: `Bohrn, Altmann & Jacobs (2012), DOI 10.1016/j.neuropsychologia.2012.07.021: linguagem figurada recruta rede frontotemporal predominantemente esquerda, sem vantagem geral do hemisfério direito; metáfora nova pede trabalho de construção de sentido. É esse trabalho que torna a leitura viva: a pessoa imagina a cena, interpreta com a própria história e escolhe o que leva — o coração indireto e ético da PCH, entrar no conceito sem perceber, mas sabendo que está numa jornada de cuidado e podendo sair. Metáfora pronta e fechada rouba esse trabalho; imagem aberta e coelaborada devolve a autoria do sentido a quem lê. Limite: interpretação do leitor não é verdade clínica sobre ele, e escolha sugerida pelo poema não substitui decisão acompanhada quando há risco. Ponte com o mapa: imaginação se conduz com imagem sensorial simples; interpretação e escolha, com pergunta aberta e um passo pequeno escolhido pela pessoa — o Doutor Poesia propõe, nunca impõe.`,
  },
];

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function selectLeitorPoetico(message: string, max = 2): LeitorSection[] {
  const q = norm(message);
  return LEITOR_POETICO.map((s) => ({
    s,
    score: s.tags.reduce((acc, t) => acc + (q.includes(norm(t)) ? 2 : 0), 0) +
      norm(s.title).split(/\W+/).filter((w) => w.length > 4 && q.includes(w)).length,
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((x) => x.s);
}
