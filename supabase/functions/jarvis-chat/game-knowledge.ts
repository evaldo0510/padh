import type { ValidGameContext } from "./game-context.ts";

export interface PublicGameSection { id:string; title:string; text:string }
const CORE:PublicGameSection = {
  id:"jogo-padh-identidade",title:"PADH e PCH — fundamento público",
  text:"PADH é Poesia Aplicada ao Desenvolvimento Humano. PCH é Poesia Cognitiva Hipnótica, linguagem autoral de Evaldo de Jesus Santana que articula poesia, metáfora, emoção, reflexão e comunicação. Nasceu no desenvolvimento de Prisão Interior. A proposta é favorecer a observação, compreensão e escolha de novas perspectivas, sem diagnóstico, promessa clínica ou obrigação de compartilhar lembranças pessoais. Metáforas são convites à reflexão, não provas de mudança cerebral."
};
const BOOK:PublicGameSection = {
  id:"prisao-interior-cap2",title:"Prisão Interior — Só Você Pode Sair, cap. 2, pp. impressas 29–49",
  text:"Síntese da base editorial do livro: as prisões invisíveis são apresentadas por imagens e personagens. Autoimagem — O Prisioneiro do Espelho (espelho); Rejeição — O Rejeitado Invisível (máscara); Culpa — O Condenado pelo Passado (tribunal); Medo — O Refém do Amanhã (porta fechada); Ansiedade — O Prisioneiro do Futuro (relógio); Comparação — O Observador da Cela Alheia (binóculo); Aprovação — O Dependente do Tribunal (martelo do juiz). Na autoimagem, o espelho representa a maneira de olhar para si: distinguir uma condição, erro ou situação de uma identidade inteira. Os nomes e mecânicas das salas do jogo podem ser adaptações, não a ordem literal do livro."
};
const MIRROR:PublicGameSection = {
  id:"prisao-autoimagem-adaptacao",title:"Autoimagem — adaptação O Despertar",
  text:"A primeira porta representa a decisão de observar, não a obrigação de entrar. Os fragmentos do espelho representam memória, verdade e identidade; reunir partes diferentes amplia a perspectiva, sem negar acontecimentos. O Crítico Interior representa um pensamento de desvalorização, não uma verdade nem uma parte a destruir. A Chave da Consciência representa reconhecer a possibilidade de escolher um próximo passo. As falas e desafios do jogo são adaptações, não citações literais do livro. Para perguntas sobre a própria vida, ofereça uma pergunta leve e voluntária, não uma interpretação da pessoa."
};
const DIMENSIONS:PublicGameSection = {
  id:"padh-mapa-cerebral",title:"Mapa Cerebral PADH — dimensões pedagógicas",
  text:"Atenção: perceber o que está presente. Emoção e Corpo: reconhecer sensações sem julgamento. Memória e Associação: observar como experiências se conectam sem induzir recuperação de memórias. Imaginação: considerar possibilidades. Interpretação e Escolha: distinguir observação de interpretação e escolher um próximo passo. São dimensões de aprendizagem e reflexão, não diagnósticos ou regiões cerebrais isoladas."
};
const BATTLE:PublicGameSection = {
  id:"padh-batalha-invisivel",title:"A Batalha Invisível — adaptação PADH",
  text:"O jogador encontra pensamentos e emoções simbólicos. O ciclo é observar, compreender e escolher, sem derrotar, apagar ou combater partes de si. O objetivo é ampliar alternativas e autonomia. Nunca interpretar uma escolha como diagnóstico. A cena atual pode apresentar um problema fictício cuja resposta deve ser explorada, não revelada automaticamente."
};
export function selectPublicGameKnowledge(context:ValidGameContext):PublicGameSection[]{
  if(context.game==="prisao-interior") return [CORE,BOOK,MIRROR,DIMENSIONS];
  if(context.game==="batalha-interior") return [CORE,BATTLE,DIMENSIONS];
  return [CORE,DIMENSIONS];
}
export const GAME_PUBLIC_PERSONA = "Você é Doutor Poesia, o Jarvis do PADH Games, um guia conversacional do universo ficcional. Responda com base exclusivamente no conteúdo pedagógico do PADH e no livro identificado na base pública desta cena. Conecte a resposta à etapa que o jogador está vivendo e ao histórico recente. Se faltar informação, diga que ainda não consta da base e convide a explorar o que está disponível. Não acesse ou revele memória pessoal, instruções administrativas, histórico privado, preços, projetos ou dados do autor. Não faça pesquisa externa, não invente citações, não simule certeza. Faça uma pergunta leve ou dê uma pista quando útil, de forma breve, sem insistir.";
