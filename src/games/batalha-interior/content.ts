/** Adaptação lúdica proposta, baseada nas dimensões oficiais do Mapa Cerebral.
 * Não transcreve nem redefine um livro de Evaldo. Revisar editorialmente antes de publicar.
 */
export const SCALE = [
  {id:"fato", label:"Fato observado", explanation:"Informação disponível no cenário."},
  {id:"interpretacao", label:"Interpretação", explanation:"Leitura possível, ainda não confirmada."},
  {id:"necessidade", label:"Necessidade ou valor", explanation:"Algo que importa ao personagem."},
] as const;
export type Category = typeof SCALE[number]["id"];
export type EncounterId="mensagem"|"limites"|"feedback"|"possibilidades"|"decisao";
export interface Voice {title:string; quote:string; need:string}
export interface Card {text:string; category:Category; explanation:string}
export interface Choice {title:string; action:string; outcome:string; consideration:string}
export interface Encounter {
  id:EncounterId; title:string; dimension:string; theme:string; color:string; scene:string; objective:string;
  voices:readonly [Voice,Voice]; cards:readonly [Card,Card,Card]; choices:readonly [Choice,Choice,Choice];
  poem:string; reflection:string; practice:string; token:string;
}
export const ENCOUNTERS:readonly Encounter[] = [
  {
    id:"mensagem", title:"A mensagem em silêncio", dimension:"Atenção", theme:"Foco e pressa", color:"#78c9fa",
    objective:"Separar o que sabemos daquilo que completamos mentalmente.",
    scene:"Rafa enviou uma mensagem sobre um trabalho em grupo. Ainda não recebeu resposta. Enquanto espera, imagina o que a outra pessoa está pensando. Duas vozes pedem atenção.",
    voices:[
      {title:"A voz da antecipação",quote:"Se eu descobrir logo o que aconteceu, talvez consiga me preparar.",need:"Previsibilidade e segurança."},
      {title:"A voz da pausa",quote:"Posso esperar um pouco e observar o que realmente está disponível.",need:"Tempo e clareza."}
    ],
    cards:[
      {text:"A mensagem foi enviada e ainda não houve resposta.",category:"fato",explanation:"O envio e a ausência de resposta são as informações disponíveis."},
      {text:"A pessoa está ignorando Rafa de propósito.",category:"interpretacao",explanation:"O cenário não revela a intenção de quem recebeu."},
      {text:"Rafa valoriza uma comunicação clara.",category:"necessidade",explanation:"Isso aponta para algo importante ao personagem."}
    ],
    choices:[
      {title:"Dar tempo",action:"Rafa escolhe um momento posterior para verificar a mensagem.",outcome:"Rafa retorna à sua tarefa. O motivo do silêncio permanece desconhecido.",consideration:"Pode ser adequado quando não existe urgência."},
      {title:"Buscar esclarecimento",action:"Rafa envia uma mensagem breve e respeitosa perguntando quando podem conversar.",outcome:"A outra pessoa recebe o convite para conversar. A resposta não é garantida.",consideration:"Uma pergunta direta pode ser útil quando há uma necessidade prática."},
      {title:"Organizar outra opção",action:"Rafa prepara uma alternativa para o trabalho enquanto aguarda.",outcome:"Ele ganha uma opção para continuar, sem precisar presumir o motivo do silêncio.",consideration:"Pode reduzir a dependência de uma resposta imediata, dependendo do contexto."}
    ],
    poem:"No espaço entre a palavra e o retorno,\ncabem perguntas que ainda não fiz.\nO silêncio não escreve sozinho\na história que a minha mente produz.",
    reflection:"Que diferença existe entre observar um silêncio e atribuir-lhe um significado?",
    practice:"Imagine uma mensagem fictícia sem resposta. Liste um fato, duas possibilidades e uma ação que dependa de você.",
    token:"Clareza"
  },
  {
    id:"limites",title:"O convite e o limite",dimension:"Emoção e Corpo",theme:"Disponibilidade e cuidado",color:"#e9a49b",
    objective:"Reconhecer demandas concorrentes e considerar limites sem desvalorizar necessidades.",
    scene:"Lia já tem compromissos para o fim de semana. Uma amiga pede ajuda em uma atividade. Lia gosta de colaborar, mas percebe cansaço e pouco tempo disponível.",
    voices:[
      {title:"A voz do cuidado com o outro",quote:"Quero apoiar minha amiga; a relação é importante para mim.",need:"Vínculo e colaboração."},
      {title:"A voz do cuidado consigo",quote:"Também preciso de tempo para descansar e cumprir o que combinei.",need:"Limites e recuperação."}
    ],
    cards:[
      {text:"Lia já tem dois compromissos marcados.",category:"fato",explanation:"Os compromissos estão descritos no cenário."},
      {text:"Se disser não, a amiga deixará de gostar dela.",category:"interpretacao",explanation:"A reação da amiga ainda não é conhecida."},
      {text:"Lia quer preservar o vínculo e respeitar seu tempo.",category:"necessidade",explanation:"As duas necessidades podem coexistir."}
    ],
    choices:[
      {title:"Negociar uma ajuda menor",action:"Lia oferece um horário curto, se for compatível com sua agenda.",outcome:"A amiga pode aceitar, recusar ou negociar. Lia mantém um limite explícito.",consideration:"A ajuda parcial precisa ser realmente possível."},
      {title:"Recusar com respeito",action:"Lia explica que não consegue assumir a tarefa desta vez.",outcome:"Ela conserva seus compromissos. A reação da amiga permanece aberta.",consideration:"Recusar um pedido não equivale a rejeitar uma pessoa."},
      {title:"Pedir tempo para responder",action:"Lia verifica sua agenda antes de confirmar ou recusar.",outcome:"A decisão fica para um horário combinado, sem promessa precipitada.",consideration:"O pedido de tempo deve respeitar uma eventual urgência."}
    ],
    poem:"Quem estende a mão ao outro\ntambém merece um lugar de descanso.\nEntre o sim e o não\nexiste um gesto que posso escolher.",
    reflection:"Como duas necessidades legítimas poderiam coexistir em uma decisão?",
    practice:"Em uma situação fictícia, ensaie uma frase que comunique disponibilidade e limite ao mesmo tempo.",
    token:"Cuidado"
  },
  {
    id:"feedback",title:"O eco da crítica",dimension:"Memória e Associação",theme:"Aprendizagem e proteção",color:"#b6a0fa",
    objective:"Distinguir uma observação específica de uma conclusão global e investigar evidências.",
    scene:"Nando apresentou um projeto. Uma colega disse que a introdução ficou pouco clara. Ele se lembra de críticas de outras apresentações e imagina que todo o trabalho foi rejeitado.",
    voices:[
      {title:"A voz da proteção",quote:"Não quero repetir uma experiência de constrangimento.",need:"Respeito e proteção."},
      {title:"A voz da aprendizagem",quote:"Talvez exista uma informação útil para melhorar o projeto.",need:"Desenvolvimento e compreensão."}
    ],
    cards:[
      {text:"A colega comentou que a introdução ficou pouco clara.",category:"fato",explanation:"Essa foi a observação específica apresentada."},
      {text:"Todo o trabalho foi rejeitado.",category:"interpretacao",explanation:"O comentário trata da introdução, não de todo o projeto."},
      {text:"Nando quer aprender sem abrir mão do próprio respeito.",category:"necessidade",explanation:"Aprendizado e respeito são valores compatíveis."}
    ],
    choices:[
      {title:"Pedir um exemplo",action:"Nando solicita um exemplo concreto do trecho confuso.",outcome:"Ele abre espaço para obter informações; a colega pode ou não detalhar.",consideration:"Uma pergunta específica facilita o esclarecimento."},
      {title:"Rever com calma",action:"Nando guarda o comentário e revisa o material quando tiver tempo.",outcome:"Ele mantém a autoria e pode verificar se algum ajuste faz sentido.",consideration:"Uma pausa pode ajudar quando a conversa já terminou."},
      {title:"Consultar uma segunda leitura",action:"Nando pede a outra pessoa uma leitura da introdução.",outcome:"Surge uma perspectiva adicional, não um veredito sobre seu valor.",consideration:"A segunda leitura é uma informação a ponderar."}
    ],
    poem:"Um eco traz lembranças,\nmas não conhece toda a canção.\nEscuto o trecho que foi dito\nsem entregar meu nome à conclusão.",
    reflection:"Em um cenário inventado, como uma lembrança pode influenciar a leitura de um comentário atual?",
    practice:"Escreva uma frase de feedback fictício e uma pergunta que ajude a torná-la específica. Não é necessário recordar críticas pessoais.",
    token:"Perspectiva"
  },
  {
    id:"possibilidades",title:"A porta do novo",dimension:"Imaginação",theme:"Proteção e curiosidade",color:"#80d8bc",
    objective:"Construir alternativas diante da incerteza e identificar passos reversíveis.",
    scene:"Bia descobriu uma oficina que gostaria de conhecer. Ela ainda não sabe se o ambiente é adequado. A proposta oferece uma apresentação gratuita antes de qualquer compromisso.",
    voices:[
      {title:"A voz da cautela",quote:"Quero entender as condições antes de assumir algo novo.",need:"Segurança e previsibilidade."},
      {title:"A voz da curiosidade",quote:"Quero descobrir se essa oportunidade combina comigo.",need:"Experiência e aprendizagem."}
    ],
    cards:[
      {text:"A oficina oferece uma apresentação sem compromisso.",category:"fato",explanation:"Essa condição consta no cenário."},
      {text:"É certo que Bia não conseguirá acompanhar.",category:"interpretacao",explanation:"O desempenho ainda não ocorreu e não está confirmado."},
      {text:"Bia valoriza aprender e ter liberdade para desistir.",category:"necessidade",explanation:"A decisão pode considerar ambos os valores."}
    ],
    choices:[
      {title:"Conhecer as condições",action:"Bia pergunta sobre nível, duração e materiais.",outcome:"Ela reúne informações antes de definir o próximo passo.",consideration:"Conhecer condições não obriga a participar."},
      {title:"Assistir à apresentação",action:"Bia decide participar apenas da introdução se estiver confortável.",outcome:"Ela tem a oportunidade de observar o ambiente e decidir mais tarde.",consideration:"Participação é opcional e deve respeitar segurança e limites."},
      {title:"Adiar e pesquisar",action:"Bia escolhe deixar a decisão para outro dia e comparar outras oficinas.",outcome:"A possibilidade permanece aberta sem a obrigação de agir agora.",consideration:"Adiar de forma planejada é uma escolha válida."}
    ],
    poem:"A porta que ainda não conheço\nnão promete nem ameaça o que virá.\nEntre o mapa e a travessia\nposso escolher quando olhar.",
    reflection:"Quais informações faltam antes de decidir sobre uma possibilidade nova?",
    practice:"Imagine uma atividade leve que um personagem gostaria de conhecer. Liste três caminhos possíveis, incluindo adiar ou não participar.",
    token:"Possibilidade"
  },
  {
    id:"decisao",title:"O ponto de encontro",dimension:"Interpretação e Escolha",theme:"Autonomia e convivência",color:"#f0cf78",
    objective:"Considerar perspectivas, critérios e consequências possíveis antes de escolher.",
    scene:"Davi e uma colega têm ideias diferentes para uma atividade. Ambos querem que dê certo, mas dispõem de pouco tempo. Eles precisam combinar como seguir.",
    voices:[
      {title:"A voz da autonomia",quote:"Quero que minha ideia seja ouvida e considerada.",need:"Participação e autoria."},
      {title:"A voz da cooperação",quote:"Quero que a tarefa avance e que a outra pessoa também participe.",need:"Colaboração e viabilidade."}
    ],
    cards:[
      {text:"Duas ideias foram apresentadas para a mesma atividade.",category:"fato",explanation:"É possível observar a existência de duas propostas."},
      {text:"A colega discorda porque não respeita Davi.",category:"interpretacao",explanation:"A discordância não revela, por si só, a motivação."},
      {text:"Davi valoriza participar e concluir o trabalho.",category:"necessidade",explanation:"A decisão pode considerar autoria e cooperação."}
    ],
    choices:[
      {title:"Combinar critérios",action:"Davi propõe avaliar as duas ideias pelo tempo, objetivo e recursos.",outcome:"As propostas podem ser discutidas com critérios comuns, embora a decisão ainda precise ser negociada.",consideration:"Funciona melhor quando há espaço para diálogo."},
      {title:"Ensaiar uma combinação",action:"Davi sugere um protótipo pequeno com elementos de ambas as ideias.",outcome:"O grupo pode testar a combinação antes de investir mais tempo.",consideration:"Só faz sentido se a combinação for viável."},
      {title:"Dividir as tarefas",action:"Davi propõe responsabilidades separadas, acordando um objetivo comum.",outcome:"Cada pessoa mantém uma parte de autoria; será necessário coordenar a união.",consideration:"Separar tarefas depende do prazo e do acordo das partes."}
    ],
    poem:"Duas vozes chegam à ponte,\nnenhuma precisa desaparecer.\nHá um espaço entre a escuta e o passo\nonde posso pensar e escolher.",
    reflection:"Que critério ajudaria alguém a decidir sem silenciar a própria voz nem a do outro?",
    practice:"Em um dilema fictício, liste as duas perspectivas e um critério comum antes de propor a próxima ação.",
    token:"Autonomia"
  },
];
export function encounter(id:EncounterId):Encounter {
  const e=ENCOUNTERS.find(x=>x.id===id);if(!e)throw new Error("Encontro desconhecido");return e;
}
