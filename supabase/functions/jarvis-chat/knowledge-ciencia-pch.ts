// Camada científica ampliada da base do Doutor Poesia (29/12/2026, a pedido
// de Evaldo). Só estudos com fonte verificável (DOI/OMS), resumo próprio,
// efeito + limite + ligação com a PCH como hipótese. Nenhum estudo aqui
// testou a PCH/PADH em si: evidência de componente vizinho não é prova do método.

export interface CienciaSection {
  id: string;
  title: string;
  tags: string[];
  text: string;
}

export const CIENCIA_PCH: CienciaSection[] = [
  {
    id: "ciencia-mapa-evidencia-pch",
    title: "Ciência da PCH — mapa de evidência e como responder",
    tags: ["ciencia", "cientifico", "cientificamente", "evidencia", "prova", "estudo", "pesquisa", "meta-analise", "validada"],
    text: `A PCH (Poesia Cognitiva Hipnótica) combina quatro componentes estudados separadamente: poesia terapêutica, hipnose conversacional, princípios da TCC e escrita/reflexão guiada. A ciência disponível sustenta, com força diferente, cada componente vizinho — nenhum estudo publicado testou a PCH/PADH como método completo. Ao responder: (1) diga qual componente o estudo testou, em quem, com quantas pessoas e qual efeito; (2) diga o limite (amostra pequena, heterogeneidade, controle fraco, viés); (3) ligue à PCH como hipótese de trabalho, nunca como eficácia demonstrada; (4) nunca prometa cura, diagnóstico ou resultado. Níveis da casa: A síntese robusta, B estudo primário adequado, C evidência indireta/preliminar, D hipótese/proposta autoral. A PCH hoje é D com componentes vizinhos em A/B/C.`,
  },
  {
    id: "ciencia-poesia-terapeutica",
    title: "Poesia terapêutica — meta-análises (Kassab 2026; Rodríguez-Rodríguez 2025; Alfrey EFECT)",
    tags: ["poesia terapeutica", "meta-analise poesia", "kassab", "tept", "trauma poesia", "efect"],
    text: `Kassab, Jayatunge & Bou Khalil (2026), Psychiatry Research 356:116897, DOI 10.1016/j.psychres.2025.116897: revisão sistemática e meta-análise, 15 estudos de intervenções baseadas em poesia; reduções grandes em sintomas de TEPT e melhoras significativas em depressão, ansiedade e estresse (efeitos moderados a grandes); resiliência não significativa e dor sem benefício confiável. Limite: amostras pequenas, qualidade variável, possível viés de publicação; papel adjuvante. Rodríguez-Rodríguez (2025), Revista de Psicoterapia 36(131):85-92, DOI 10.5944/rdp.v36i131.39863: 7 estudos, 377 participantes, g=-1,12 (IC95% -1,72 a -0,53), heterogeneidade alta — efeito grande com base pequena, ler com cautela. Alfrey et al. (2021), The Arts in Psychotherapy 75:101832, DOI 10.1016/j.aip.2021.101832: modelo de mecanismos EFECT (engajar, sentir, explorar, conectar, transferir) — explica como a poesia pode funcionar, não prova eficácia. Ligação com a PCH: sustenta investigar poesia facilitada/estruturada como adjuvante em sofrimento emocional; não valida a PCH nem autoriza promessa.`,
  },
  {
    id: "ciencia-hipnose",
    title: "Hipnose clínica — ansiedade, depressão e visão geral (Valentine, Milling, Souza, Rosendahl)",
    tags: ["hipnose", "hipnoterapia", "erickson", "sugestao", "ansiedade hipnose", "depressao hipnose"],
    text: `Ansiedade: Valentine, Milling, Clark & Moriarty (2019), Int. J. Clinical and Experimental Hypnosis 67(3):336-363, DOI 10.1080/00207144.2019.1613863 — meta-análise, 15 estudos/17 ensaios; efeito médio 0,79 ao fim do tratamento e 0,99 no seguimento mais longo; hipnose combinada com outra intervenção psicológica foi mais eficaz que hipnose isolada. Depressão, com divergência honesta: Milling et al. (2019), Am. J. Clinical Hypnosis 61(3):227-243, DOI 10.1080/00029157.2018.1489777 — 10 estudos/13 ensaios, efeito 0,71 no pós e 0,52 no seguimento; já Souza et al. (2024), Complementary Therapies in Clinical Practice 57:101913, DOI 10.1016/j.ctcp.2024.101913 — revisão de ECRs em depressão maior concluiu que ainda não há evidência suficiente para recomendar hipnose para reduzir gravidade da depressão maior, sem efeitos adversos significativos. Visão geral: Rosendahl, Alldredge & Haddenhorst (2024), Frontiers in Psychology 14:1330238, DOI 10.3389/fpsyg.2023.1330238 — 49 meta-análises, 261 estudos primários; evidência mais robusta em procedimentos médicos e dor; só 9 meta-análises de alta qualidade metodológica. Ligação com a PCH: a sugestão indireta/hipnose conversacional tem apoio melhor para ansiedade, sobretudo combinada — que é o desenho da PCH (poesia + reflexão) — e apoio ainda insuficiente como tratamento da depressão maior.`,
  },
  {
    id: "ciencia-escrita-biblioterapia",
    title: "Escrita expressiva e biblioterapia — efeitos pequenos e reais (Guo, Frattaroli, Gualano)",
    tags: ["escrita expressiva", "escrita terapeutica", "biblioterapia", "pennebaker", "diario", "caderno"],
    text: `Escrita expressiva: Guo (2023), British J. Clinical Psychology 62(1):272-297, DOI 10.1111/bjc.12408 — 31 ECRs, N=4.012, amostras saudáveis/subclínicas; efeito pequeno em depressão/ansiedade/estresse, g=-0,12, aparecendo no seguimento (tardio) e maior com sessões a cada 1-3 dias. Frattaroli (2006), Psychological Bulletin 132(6):823-865, DOI 10.1037/0033-2909.132.6.823 — 146 estudos de disclosure, efeito médio pequeno r=0,075. Biblioterapia: Gualano et al. (2017), Clinical Psychology Review 58:49-58, DOI 10.1016/j.cpr.2017.09.006 — 8 estudos, 1.347 pessoas, seguimento de 3 meses a 3 anos; redução de sintomas depressivos em adultos no longo prazo, sem resultado significativo nos estudos com jovens; a maioria é autoajuda estruturada/TCC, não poesia. Yuan et al. (2018), Neuropsychiatric Disease and Treatment 14:353-365, DOI 10.2147/NDT.S152747 — biblioterapia em crianças/adolescentes, 8 estudos, 979 pessoas, SMD=-0,52, poucos estudos. Ligação com a PCH: escrever/ler com estrutura ajuda um pouco, em média, e com atraso — sustenta o Caderno de Voz e a leitura guiada como prática, sem exagero de efeito.`,
  },
  {
    id: "ciencia-metafora-nomear-emocao",
    title: "Metáfora e nomear a emoção — mecanismos (McMullen & Tay; Lieberman; Torre; Brooks)",
    tags: ["metafora", "nomear emocao", "affect labeling", "linguagem simbolica", "imagem"],
    text: `Metáfora em psicoterapia: McMullen & Tay (2023), Psychotherapy 60(3):255-265, DOI 10.1037/pst0000473 — revisão da literatura empírica: coelaborar metáforas com o cliente se relaciona a desfechos positivos na sessão, sobretudo engajamento cognitivo; a pesquisa ainda é esparsa diante das afirmações teóricas. Nomear a emoção (affect labeling): Lieberman et al. (2007), Psychological Science 18(5):421-428, DOI 10.1111/j.1467-9280.2007.01916.x — pôr o sentimento em palavras reduziu a resposta da amígdala a estímulos emocionais em fMRI; Torre & Lieberman (2018), Emotion Review 10(2):116-124, DOI 10.1177/1754073917742706 — revisão: nomear funciona como regulação emocional implícita. Brooks et al. (2017), Social Cognitive and Affective Neuroscience 12(2):169-183, DOI 10.1093/scan/nsw121 — meta-análise de neuroimagem, 386 estudos: presença de palavras de emoção muda a representação neural da experiência. Ligação com a PCH: dá plausibilidade de mecanismo para metáfora coelaborada e para nomear a dor em verso (Poemadiagnóstico, Verso-Gatilho); mecanismo plausível não é prova de desfecho clínico.`,
  },
  {
    id: "ciencia-neuro-poesia-artes-oms",
    title: "Neurociência da poesia e artes e saúde — OMS (Wassiliwizky; Fancourt & Finn)",
    tags: ["neurociencia", "cerebro", "arrepio", "chills", "oms", "artes saude", "fancourt"],
    text: `Poesia declamada e cérebro: Wassiliwizky et al. (2017), Social Cognitive and Affective Neuroscience 12(8):1229-1240, DOI 10.1093/scan/nsx069 — psicofisiologia e neuroimagem: poesia recitada elicita respostas emocionais de pico, arrepios e piloereção mensurável, engajando o circuito de recompensa (papel crucial do núcleo accumbens); prazer estético máximo pode coexistir com marcadores de afeto negativo — o estado de ser tocado mistura dor e beleza; os arrepios se concentram para o fim do poema e das linhas. É estudo de experiência estética, não de tratamento. Artes e saúde: Fancourt & Finn (2019), OMS Europa, Health Evidence Network Synthesis Report 67, ISBN 978-92-890-5455-3 — revisão de escopo de mais de 900 publicações (200 revisões cobrindo mais de 3.000 estudos): papel importante das artes em prevenção, promoção e manejo/tratamento ao longo da vida, com qualidade de evidência muito variável; mapear o campo não prova cada intervenção. Ligação com a PCH: sustenta a força emocional da declamação e o desenho com clímax no fim (ritmo, pausa, verso final); não autoriza dizer que poesia cura ou reprograma o cérebro.`,
  },
  {
    id: "ciencia-tcc",
    title: "TCC — a base mais forte do tripé (Cuijpers 2016 e 2025)",
    tags: ["tcc", "terapia cognitivo", "cognitivo comportamental", "reestruturacao", "crencas"],
    text: `Cuijpers et al. (2016), World Psychiatry 15(3):245-258, DOI 10.1002/wps.20346 — meta-análise de ECRs de TCC em depressão maior e transtornos de ansiedade: efeitos grandes contra controle (g de 0,75 a 0,88), menores após ajuste de viés de publicação (depressão g=0,65; ansiedade generalizada g=0,59) e pequenos a moderados contra cuidado usual/placebo; poucos ensaios de alta qualidade. Cuijpers et al. (2025), JAMA Psychiatry 82(6):563-571, DOI 10.1001/jamapsychiatry.2025.0482 — série unificada de meta-análises, 375 ensaios, 32.968 pacientes: TCC provavelmente eficaz em depressão, ansiedade, TEPT e TOC (g entre 0,5 e 1,0 nesses quadros), com efeito dependendo do controle (lista de espera infla). Ligação com a PCH: a reestruturação de crenças e a reflexão guiada após o poema bebem da abordagem com evidência mais consolidada do tripé; isso não transfere automaticamente a eficácia da TCC para a PCH.`,
  },
  {
    id: "ciencia-limites-proxima-pesquisa-pch",
    title: "Limites e o que falta para a PCH virar evidência própria",
    tags: ["limite", "validacao", "validada cientificamente", "pch funciona", "pesquisa pch", "ensaio", "seguranca", "risco"],
    text: `Limites que o Doutor Poesia deve dizer sem medo: (1) nenhum estudo publicado testou a PCH/PADH; (2) meta-análises só de poesia têm poucos estudos pequenos e heterogeneidade alta; (3) escrita expressiva tem efeito médio pequeno e nem todo mundo se beneficia — em alguns contextos o resultado é nulo; (4) hipnose para depressão maior ainda não tem evidência suficiente para recomendação clínica; (5) estudo de cérebro é experiência, não tratamento. Segurança: poesia/hipnose são adjuvantes, não substituem acompanhamento profissional; em sofrimento intenso, risco ou trauma agudo, acolher e orientar ajuda profissional e rede de apoio; trauma só por símbolo acolhedor, nunca revivendo a cena que fere. Caminho para evidência própria da PCH: protocolo fechado e registrado antes, amostra definida, escalas validadas (ex.: BAI/BDI ou PHQ-9/GAD-7) antes/depois e seguimento, grupo de comparação, consentimento e ética, dados guardados e análise por quem não aplicou. Até lá, a frase honesta é: componentes vizinhos com evidência promissora, método autoral em validação.`,
  },
];

const STOP = new Set("jarvis qual como para uma com que dos das pelo pela sobre isso esse essa meu minha seu sua voce você".split(" "));

function norm(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Só entra no contexto quando a pergunta toca em ciência/estudo/componente.
export function selectCienciaPch(message: string, limit = 2): CienciaSection[] {
  const words = norm(message).split(/[^a-z0-9%]+/).filter((w) => w.length > 3 && !STOP.has(w));
  if (!words.length) return [];
  const scored = CIENCIA_PCH.map((section) => {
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
