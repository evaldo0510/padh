// Neurociência aprofundada da PCH na base do Doutor Poesia (29/12/2026,
// a pedido de Evaldo). Só estudo com DOI, resumo próprio, mecanismo +
// limite + ponte com a PCH como hipótese de desenho. Laboratório não é
// clínica: nenhum estudo aqui testou a PCH, e ativação cerebral não é
// prova de cura, de crença mudada nem de "reprogramação".

export interface NeuroSection {
  id: string;
  title: string;
  tags: string[];
  text: string;
}

export const NEURO_PCH: NeuroSection[] = [
  {
    id: "neuro-mapa-cinco-pilares",
    title: "Neurociência da PCH — mapa dos cinco pilares",
    tags: ["neurociencia", "cerebro", "cinco pilares", "mecanismo pch", "neuro"],
    text: `Mapa honesto, pilar a pilar, do que a neurociência sugere como mecanismo plausível — hipótese de desenho, não prova da PCH. Sugestão: atenção focada e resposta à sugestão têm correlatos em redes de controle executivo, saliência e modo padrão (hipnose, Jiang et al. 2017). Ritmo: métrica, rima, paralelismo e prosódia facilitam processamento, intensificam emoção e sincronizam a atividade cerebral com o contorno da fala, ajudando a prever o que vem. Metáfora: linguagem figurada recruta rede frontotemporal predominantemente esquerda e pode engajar resposta afetiva; metáfora coelaborada associa-se a engajamento na sessão. Emoção: nomear o sentimento em palavras relaciona-se a menor resposta da amígdala e maior controle pré-frontal no paradigma experimental; poesia recitada pode gerar arrepio com circuitos de recompensa/anticipação. Silêncio: pausa, respiração lenta e sono participam de regulação corporal e consolidação de memória, com efeitos modestos e condições. Ao responder: dizer estudo, população, achado e limite; nunca "a PCH reprograma o cérebro", "ativa o hemisfério direito" ou "libera dopamina" sem medida direta — BOLD não é dopamina.`,
  },
  {
    id: "neuro-forma-poetica",
    title: "Forma poética no cérebro — métrica, rima, paralelismo, fechamento",
    tags: ["metrica", "rima", "paralelismo", "arrepio", "wassiliwizky", "forma poetica", "neurociencia poesia"],
    text: `Obermeier et al. (2016), Cognitive, Affective & Behavioral Neuroscience, DOI 10.3758/s13415-015-0396-x: em EEG (N=18), métrica e rima reduziram componentes de esforço de processamento (N400/P600 menores) e aumentaram apreciação — forma regular pode deixar a frase mais fácil de processar. Menninghaus et al. (2017), Poetics, DOI 10.1016/j.poetic.2016.12.001: paralelismos poéticos intensificam a emoção, inclusive a tristeza — forma amplifica sentimento, não só o positivo; cuidado com ruminação. Wassiliwizky et al. (2017), Social Cognitive and Affective Neuroscience 12(8):1229-1240, DOI 10.1093/scan/nsx069: poesia recitada elicita picos emocionais, arrepios e piloereção objetiva, engajando circuito de recompensa com papel do núcleo accumbens na antecipação; arrepios concentram-se em fechamentos de verso, estrofe e poema. Hurschler et al. (2015), DOI 10.1016/j.bandl.2015.05.004, fMRI pequeno (N=14). Limites: amostras pequenas, laboratório, emoção imediata; métrica também pode custar tempo (Andreetta et al. 2023). Ponte PCH: desenhar verso com ritmo, repetição e fechamento forte como variável de exercício, medindo emoção e também piora.`,
  },
  {
    id: "neuro-metafora-cerebro",
    title: "Metáfora no cérebro — rede esquerda, sem mito do hemisfério direito",
    tags: ["metafora cerebro", "hemisferio direito", "linguagem figurada", "bohrn", "neurociencia metafora"],
    text: `Bohrn, Altmann & Jacobs (2012), Neuropsychologia 50(11):2669-2683, DOI 10.1016/j.neuropsychologia.2012.07.021: meta-análise quantitativa de neuroimagem, 354 participantes em 23 estudos; linguagem figurada recruta giro frontal inferior bilateral, grande parte do lobo temporal esquerdo, giros frontais mediais e região próxima à amígdala esquerda. Não houve vantagem geral do hemisfério direito para metáfora — os agrupamentos foram majoritariamente esquerdos; o direito aparece mais em metáforas novas. Stringaris et al. (2007), Brain and Language, PMID 16165201: derivar sentido de metáfora envolveu giro frontal inferior esquerdo e tálamo esquerdo, ligado à construção de conceito sob medida e à abertura de interpretação. Leitura para a PCH: metáfora nova pede trabalho de sentido — por isso coelaborar com a pessoa e deixar a imagem aberta funciona melhor que metáfora pronta e fechada; e a frase "poesia é do hemisfério direito" está errada como ciência.`,
  },
  {
    id: "neuro-hipnose-redes",
    title: "Hipnose e redes cerebrais — atenção, corpo e eu",
    tags: ["hipnose cerebro", "redes cerebrais", "jiang", "atencao", "sugestao neurociencia", "dmn"],
    text: `Jiang, White, Greicius, Waelde & Spiegel (2017), Cerebral Cortex 27(8):4083-4093, DOI 10.1093/cercor/bhw220: fMRI com 57 participantes selecionados nos extremos de hipnotizabilidade (36 altos, 21 baixos, de 545 triados). Durante a hipnose nos altos: menor atividade do córtex cingulado anterior dorsal (rede de saliência, monitoramento), maior conectividade entre córtex pré-frontal dorsolateral (controle executivo) e ínsula (estado interno do corpo) e menor conectividade entre controle executivo e rede de modo padrão (autorreflexão). Interpretação dos autores: atenção focada, maior controle somático/emocional e menor autoconsciência. Landry et al. (2017), Neuroscience & Biobehavioral Reviews, DOI 10.1016/j.neubiorev.2017.02.020: meta-análise de neuroimagem da hipnose sem assinatura cerebral única e consistente — o que muda depende da sugestão dada. Limites: extremos de hipnotizabilidade, saudáveis, laboratório; não autoriza chamar poema de hipnose nem prometer estado especial. Ponte PCH: sugestão indireta em verso pode ser estudada como foco de atenção + imagem corporal, medindo resposta, sem mística de transe.`,
  },
  {
    id: "neuro-prosodia-ritmo-voz",
    title: "Prosódia, ritmo e voz — o cérebro prevê a frase",
    tags: ["prosodia", "ritmo voz", "entrainment", "sincronia cerebral", "declamacao", "neurociencia voz"],
    text: `Lamekina, Titone, Maess & Meyer (2024), Journal of Neuroscience 44(28), DOI 10.1523/JNEUROSCI.1041-23.2024: com magnetoencefalografia, a prosódia (melodia da fala) sincroniza a atividade cerebral ao seu ritmo — entrainment — e essa atividade continua segundos depois do fim do contorno, deslocando-se de áreas auditivas para o córtex frontal, ajudando a prever a duração do que vem e acelerando a compreensão. Prosódia emocional recruta sobretudo regiões temporais laterais, com lateralização à direita para a melodia afetiva, e a produção/preparação envolve gânglios da base e ínsula anterior (Journal of Neuroscience, 2013, DOI 10.1523/JNEUROSCI.3530-12.2013). Ponte PCH: declamação pausada, com ritmo regular e pausa antes do verso-chave, não é enfeite — é desenho de atenção e expectativa; voz humana com emoção carrega informação que o texto frio não carrega. Limite: previsão de duração/compreensão em laboratório não é efeito terapêutico demonstrado.`,
  },
  {
    id: "neuro-nomear-regular-emocao",
    title: "Nomear e regular a emoção — palavras que organizam",
    tags: ["nomear emocao cerebro", "amigdala", "regulacao emocional", "affect labeling", "prefrontal"],
    text: `Lieberman et al. (2007), Psychological Science 18(5):421-428, DOI 10.1111/j.1467-9280.2007.01916.x: nomear o estímulo emocional em palavras associou-se a menor resposta da amígdala e maior atividade do córtex pré-frontal ventrolateral direito em fMRI (N=30, paradigma experimental). Torre & Lieberman (2018), Emotion Review 10(2):116-124, DOI 10.1177/1754073917742706: revisão — nomear funciona como regulação emocional implícita, com pouco esforço deliberado. Brooks et al. (2017), DOI 10.1093/scan/nsw121: meta-análise de 386 estudos de neuroimagem sobre linguagem e emoção. Kircanski, Lieberman & Craske (2012), DOI 10.1177/0956797612443830: pôr o medo em palavras durante exposição. Ponte PCH: Poemadiagnóstico e Verso-Gatilho nomeiam a dor em imagem e palavra antes de qualquer conselho — mecanismo plausível de organização emocional. Limite: efeito de paradigma, curto prazo; nomear não apaga trauma nem substitui acompanhamento.`,
  },
  {
    id: "neuro-corpo-respiracao",
    title: "Corpo e respiração — o pilar Silêncio tem fisiologia",
    tags: ["respiracao", "hrv", "vago", "silencio", "corpo", "ansiedade respiracao"],
    text: `Laborde et al. (2022), Neuroscience & Biobehavioral Reviews 138:104711: revisão sistemática e meta-análise de 223 estudos — respiração lenta voluntária aumenta a variabilidade da frequência cardíaca mediada pelo vago durante a prática, logo depois de uma sessão e após programas de várias sessões. Fincham et al. (2023), Scientific Reports 13:432, DOI 10.1038/s41598-022-27247-y: meta-análise de ensaios randomizados de breathwork — redução pequena a moderada de estresse (g=-0,35), ansiedade (g=-0,32) e sintomas depressivos (g=-0,40) contra controles, com risco de viés moderado. Respirar perto de seis vezes por minuto amplia a oscilação cardíaca ligada ao barorreflexo. Ponte PCH: pausa, silêncio e respiração lenta entre versos são parte fisiológica do exercício, não intervalo vazio; áudio noturno calmo faz sentido como desenho. Limite: HRV é sinal corporal, não prova de ansiedade curada; efeito médio modesto e duração incerta.`,
  },
  {
    id: "neuro-memoria-sono-repeticao",
    title: "Memória, sono e repetição — o verso que fica",
    tags: ["memoria", "sono", "consolidacao", "repeticao", "verso decorado", "pilulas noite"],
    text: `Tillmann & Dowling (2007), DOI 10.3758/BF03193301: detalhe de superfície de poesia é preservado em memória de curto prazo melhor que prosa comparável — forma ajuda a guardar a frase exata. Sono e memória emocional, com cautela: Lipinska et al. (2019), Frontiers in Psychology 10:1014, DOI 10.3389/fpsyg.2019.01014, meta-análise de 31 estudos sem efeito geral de consolidação preferencial do emocional sobre o neutro, com efeito só sob condições metodológicas específicas; Schäfer et al. (2020), Sleep Medicine Reviews 51:101280, DOI 10.1016/j.smrv.2020.101280, N=1.059, também sem apoio geral à hipótese, com sinal apenas para sono REM em poucos estudos. Sono em geral consolida memória declarativa complexa. Ponte PCH: verso curto, repetido e ouvido à noite é desenho razoável para a frase ficar — hipótese a medir (recordação no dia seguinte, uso na hora da dor), nunca promessa de gravar crença no inconsciente durante o sono.`,
  },
  {
    id: "neuro-vinculo-sincronia-grupo",
    title: "Vínculo e sincronia — declamar junto aproxima",
    tags: ["grupo", "sincronia", "vinculo", "cantar junto", "comunidade", "endorfinas"],
    text: `Weinstein et al. (2016), Evolution and Human Behavior 37(2):152-158, DOI 10.1016/j.evolhumbehav.2015.10.002: cantar em grupo (coros de 20 a 232 pessoas, 90 minutos) aumentou inclusão, conectividade, afeto positivo e limiar de dor — medida indireta associada a endorfinas. Pearce et al. (2015), Royal Society Open Science 2:150221, DOI 10.1098/rsos.150221: turmas novas de canto criaram vínculo muito mais rápido que turmas sem canto ao longo de sete meses — efeito quebra-gelo. Tarr, Launay & Dunbar (2014), Frontiers in Psychology 5:1096, DOI 10.3389/fpsyg.2014.01096: revisão de dois mecanismos, fusão eu-outro por sincronia interpessoal e sistema opioide endógeno em atividade rítmica com esforço. Ponte PCH: grupo de oração, leitura em voz alta e refrão repetido juntos têm plausibilidade de vínculo — relevante para grupos de apoio e comunidade. Limite: canto/ritmo com esforço, limiar de dor é proxy, não medida direta de endorfina no cérebro; declamação sentada pode não reproduzir o efeito.`,
  },
  {
    id: "neuro-mitos-limites",
    title: "Mitos e limites — o que a neurociência não autoriza dizer",
    tags: ["mito", "reprogramar cerebro", "dopamina", "limite neurociencia", "neuromito"],
    text: `Frases proibidas na boca do Doutor Poesia e em qualquer material da PCH: reprograma o cérebro; ativa o hemisfério direito da poesia; libera dopamina/serotonina/ocitocina (sem medida direta no estudo citado); acessa o inconsciente como fato cerebral; grava crença durante o sono; neurociência comprova a PCH. O que pode dizer: estudos de laboratório mostram que forma poética pode facilitar processamento, intensificar emoção e elicitar arrepio com circuitos de recompensa/anticipação; nomear emoção, ritmo da voz, respiração lenta e sincronia de grupo têm mecanismos plausíveis e efeitos médios modestos nos contextos estudados. Lacunas reais: quase tudo é laboratório, jovem, universitário, em inglês/alemão; falta poesia em português, fé como variável, idosos, baixa escolaridade, escuta noturna real, desfecho clínico validado, controle ativo, seguimento e registro de efeitos adversos. Componentes vêm embrulhados — texto, voz, ritmo, música, repetição, expectativa, vínculo e ritual ainda não foram separados. A ponte científica da PCH é hipótese de método a testar, com protocolo e medida.`,
  },
];

const STOP = new Set("jarvis qual como para uma com que dos das pelo pela sobre isso esse essa meu minha seu sua voce você".split(" "));

function norm(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function selectNeuroPch(message: string, limit = 2): NeuroSection[] {
  const words = norm(message).split(/[^a-z0-9%]+/).filter((w) => w.length > 3 && !STOP.has(w));
  if (!words.length) return [];
  const scored = NEURO_PCH.map((section) => {
    const title = norm(section.title + " " + section.tags.join(" "));
    const hay = norm(section.text);
    let score = 0;
    for (const word of words) {
      if (title.includes(word)) score += 3;
      if (hay.includes(word)) score += 1;
    }
    return { section, score };
  }).sort((a, b) => b.score - a.score);
  return scored.filter((item) => item.score >= 5).slice(0, limit).map((item) => item.section);
}
