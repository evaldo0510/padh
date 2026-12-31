export const stages = [
 {id:'porta',title:'A Porta',phrase:'Todo caminho começa com uma escolha.',voice:'Você não precisa conhecer todos os caminhos. Venha comigo.',choices:['Abrir a porta']},
 {id:'silencio',title:'O Silêncio',phrase:'Perceba o agora.',voice:'Observe o ambiente e o seu ritmo, sem precisar mudar nada.',choices:['Tocar a luz']},
 {id:'espelho',title:'O Espelho',phrase:'Como você se enxerga hoje?',voice:'Escolha uma palavra, se desejar. Ela não define quem você é.',choices:['Em descoberta','Cansado','Esperançoso','Prefiro não responder']},
 {id:'pedra',title:'A Pedra',phrase:'O que você deseja deixar aqui?',voice:'Imagine uma pedra representando algo que deseja soltar. Você não precisa contar sua história.',choices:['Pressa','Autocrítica','Comparação','Apenas depositar a pedra']},
 {id:'batalha',title:'A Batalha',phrase:'Você pode experimentar outra resposta.',voice:'Qual pequeno gesto você gostaria de experimentar?',choices:['Pedir apoio','Respeitar meu ritmo','Tentar novamente','Observar sem decidir']},
 {id:'poema',title:'O Poema',phrase:'Sua travessia tornou-se poesia.',voice:'Estas palavras são um registro simbólico das suas escolhas.',choices:['Revelar meu poema']},
 {id:'viver',title:'Viver',phrase:'A próxima página acontece fora daqui.',voice:'Se desejar, leve um pequeno gesto desta jornada para seu dia.',choices:['Encerrar minha travessia']}
] as const;
export type Answers = Record<string,string>;
export function poem(a:Answers){return ['Entre a porta e o horizonte,','encontrei espaço para escutar.',a.espelho && a.espelho!=='Prefiro não responder' ? `Hoje me percebo: ${a.espelho.toLowerCase()}.`:'Nem tudo precisa de um nome.',a.pedra && a.pedra!=='Apenas depositar a pedra'?`Posso olhar para ${a.pedra.toLowerCase()} com outros olhos.`:'Posso escolher o que levo comigo.',a.batalha?`Meu próximo gesto: ${a.batalha.toLowerCase()}.`:'Meu próximo passo pode esperar.','A vida não exige que eu saiba tudo.','Ainda posso escrever.'].join('\n')}
