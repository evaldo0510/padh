import {JourneyScope,JourneyStatus} from "../games/journey/JourneyStatus";
import {useJourney} from "../games/journey/useJourney";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";
import { useState } from "react";
import { Link } from "react-router-dom";

// PADH Games — Laboratório Cerebral (MVP 0.1)
// Direção aprovada por Evaldo com o GPT (31/12/2026): experiência híbrida,
// câmera em terceira pessoa, Doutor Poesia guia, Three.js, módulo do PADH.
// PCH = Poesia Cognitiva Hipnótica. PADH = Poesia Aplicada ao Desenvolvimento Humano.

const PORTAIS = [
  { id: "atencao", nome: "Atenção", cor: 0xf2c14e, pergunta: "Para onde sua atenção está indo agora?" },
  { id: "emocao", nome: "Emoção e Corpo", cor: 0xe07a5f, pergunta: "O que seu corpo percebe antes de sua mente explicar?" },
  { id: "memoria", nome: "Memória e Associação", cor: 0x9b7ede, pergunta: "O que o presente está despertando do passado?" },
  { id: "imaginacao", nome: "Imaginação", cor: 0x6fc3df, pergunta: "Que futuro sua imaginação está construindo?" },
  { id: "escolha", nome: "Interpretação e Escolha", cor: 0x8fd694, pergunta: "Que significado você está dando ao que aconteceu?" },
];

type Etapa = "explorar" | "dialogo" | "desafio" | "reflexao" | "pratica" | "fim";


type Rodada = { pergunta: string; opcoes: { texto: string; certa?: boolean; retorno: string }[] };
type Conteudo = { frase: string; dialogo: string; rodadas: Rodada[]; reflexao: string; pratica: string };

const CONTEUDO: Record<string, Conteudo> = {
  atencao: {
    frase: "A atenção é uma lanterna. Ela não cria tudo o que existe, mas decide o que ganha presença.",
    dialogo: "Nesta sala, muitos estímulos chamam ao mesmo tempo. Encontre a palavra que acalma e sustente o olhar nela.",
    rodadas: [
      { pergunta: "Entre o ruído, toque na palavra-foco.", opcoes: ["pressa","ontem","respira","e se","barulho","depois"].map(t=>({texto:t,certa:t==="respira",retorno:t==="respira"?"Isso. O foco acende.":"Ruído. Volte a lanterna."})) },
      { pergunta: "O ambiente mudou. Encontre o foco de novo.", opcoes: ["amanhã","agora","culpa","talvez","eco","tarde"].map(t=>({texto:t,certa:t==="agora",retorno:t==="agora"?"Presença.":"Isso puxa para fora. Volte."})) },
      { pergunta: "Última vez: sustente a atenção.", opcoes: ["ruído","antes","quem","escuta","vento","nunca"].map(t=>({texto:t,certa:t==="escuta",retorno:t==="escuta"?"Você sustentou.":"Quase. Respire e olhe de novo."})) },
    ],
    reflexao: "Onde sua atenção tem morado nos últimos dias?",
    pratica: "Hoje, escolha uma atividade e fique nela por cinco minutos, sem trocar de estímulo.",
  },
  emocao: {
    frase: "Nem toda emoção pede uma reação imediata. Algumas pedem primeiro escuta.",
    dialogo: "Aqui o cenário respira com você. Antes de explicar, perceba: o corpo sempre fala primeiro.",
    rodadas: [
      { pergunta: "Uma mensagem difícil chega. O peito aperta. Qual é o primeiro passo?", opcoes: [
        {texto:"Responder na hora, do jeito que vier", retorno:"A reação manda. Respire antes."},
        {texto:"Perceber o aperto e respirar", certa:true, retorno:"Isso: escuta antes da resposta."},
        {texto:"Ignorar e fingir que não sentiu", retorno:"O corpo continua falando. Escute."}]},
      { pergunta: "O coração acelera antes de uma conversa importante. O que isso é?", opcoes: [
        {texto:"Um defeito meu", retorno:"Não é defeito. É informação."},
        {texto:"Informação do corpo pedindo preparo", certa:true, retorno:"Emoção é energia e movimento."},
        {texto:"Sinal para desistir", retorno:"Nem sempre. Primeiro escute."}]},
      { pergunta: "A raiva sobe. Como atravessar sem se machucar nem machucar?", opcoes: [
        {texto:"Nomear: estou com raiva, e pausar", certa:true, retorno:"Nomear já muda a intensidade."},
        {texto:"Descontar em quem estiver perto", retorno:"A emoção passa, o estrago fica."},
        {texto:"Engolir e sorrir forçado", retorno:"Guardado, volta maior. Nomeie."}]},
    ],
    reflexao: "O que seu corpo tem tentado te dizer ultimamente?",
    pratica: "Antes de responder a algo difícil hoje, faça uma pausa de respiração e nomeie o que o corpo sente.",
  },
  memoria: {
    frase: "A memória não guarda apenas acontecimentos. Ela guarda significados.",
    dialogo: "Este é o arquivo vivo. Cada porta guarda uma cena — e cada cena, um significado que pode ser revisto.",
    rodadas: [
      { pergunta: "Uma crítica pequena dói demais. O que pode estar acontecendo?", opcoes: [
        {texto:"A pessoa é má e pronto", retorno:"Talvez. Mas olhe o eco."},
        {texto:"O presente despertou uma lembrança antiga", certa:true, retorno:"Não reagimos só ao que acontece."},
        {texto:"Sou fraco, é isso", retorno:"Não é fraqueza. É associação."}]},
      { pergunta: "Fato, lembrança ou interpretação: 'Ele não respondeu minha mensagem.'", opcoes: [
        {texto:"Fato", certa:true, retorno:"Fato é o que aconteceu. O resto é leitura."},
        {texto:"Interpretação", retorno:"A frase só diz o que houve. Interpretação vem depois."},
        {texto:"Lembrança", retorno:"Isso é presente. A lembrança entra no significado."}]},
      { pergunta: "E a frase 'ele não se importa comigo'?", opcoes: [
        {texto:"Fato", retorno:"Isso é uma leitura, não um fato."},
        {texto:"Interpretação", certa:true, retorno:"Separar fato de interpretação liberta."},
        {texto:"Prova", retorno:"Sentimento não é prova. É sinal."}]},
    ],
    reflexao: "Que lembrança antiga ainda colore o seu presente?",
    pratica: "Diante de uma reação intensa hoje, pergunte: isso pertence somente ao presente?",
  },
  imaginacao: {
    frase: "Imaginar não é prever. É ensaiar possibilidades.",
    dialogo: "Neste espaço, o pensamento muda a paisagem. A mesma ponte pode ser medo — ou caminho.",
    rodadas: [
      { pergunta: "Você imagina que tudo vai dar errado amanhã. Isso é:", opcoes: [
        {texto:"Uma previsão certa", retorno:"Imaginação não é profecia."},
        {texto:"Um ensaio de um futuro possível", certa:true, retorno:"Um entre vários. Ensaiar outros também."},
        {texto:"Um sinal para não tentar", retorno:"Medo ensaiado não é destino."}]},
      { pergunta: "Diante de uma preocupação, o que amplia o caminho?", opcoes: [
        {texto:"Imaginar três desfechos possíveis", certa:true, retorno:"Possibilidade separada de certeza."},
        {texto:"Repetir o pior cenário", retorno:"Isso estreita. Amplie."},
        {texto:"Não pensar em nada", retorno:"Evitar não constrói ponte."}]},
      { pergunta: "A ponte à frente parece quebrada. Como atravessar?", opcoes: [
        {texto:"Imaginar a ponte inteira e dar o primeiro passo", certa:true, retorno:"A imagem nova sustenta o passo."},
        {texto:"Esperar a ponte se consertar sozinha", retorno:"A paisagem muda com você."},
        {texto:"Voltar e desistir do outro lado", retorno:"O outro lado continua chamando."}]},
    ],
    reflexao: "Que futuro sua imaginação tem construído — e qual você quer construir?",
    pratica: "Diante de uma preocupação hoje, imagine pelo menos três desfechos possíveis antes de decidir.",
  },
  escolha: {
    frase: "Você nem sempre escolhe o que acontece. Mas pode participar da escolha do significado e da resposta.",
    dialogo: "Chegamos à encruzilhada. A mesma cena, vários ângulos. Entre o acontecimento e a resposta, mora a sua liberdade.",
    rodadas: [
      { pergunta: "Um amigo cancela o encontro. Primeira leitura: 'não sou importante'. Segunda leitura possível?", opcoes: [
        {texto:"Ele está sobrecarregado hoje", certa:true, retorno:"Segunda interpretação, mesma cena."},
        {texto:"Ninguém gosta de mim", retorno:"Isso amplia a dor, não a leitura."},
        {texto:"Vou cancelar tudo também", retorno:"Reação, não escolha."}]},
      { pergunta: "Onde nasce parte da liberdade?", opcoes: [
        {texto:"Em controlar os outros", retorno:"Isso nunca esteve na sua mão."},
        {texto:"Na interpretação entre fato e resposta", certa:true, retorno:"É aí que você participa."},
        {texto:"Em nunca sentir nada", retorno:"Sentir faz parte. Escolher, também."}]},
      { pergunta: "Antes de concluir sobre alguém, o passo sábio é:", opcoes: [
        {texto:"Formular uma segunda interpretação", certa:true, retorno:"E escolher a resposta coerente com seus valores."},
        {texto:"Concluir rápido para não sofrer", retorno:"Pressa fecha a encruzilhada."},
        {texto:"Perguntar para todo mundo menos para a pessoa", retorno:"A cena tem outro ângulo: o dela."}]},
    ],
    reflexao: "Que significado você tem dado ao que aconteceu — e qual quer dar daqui em diante?",
    pratica: "Antes de concluir algo hoje, formule uma segunda interpretação possível.",
  },
};


const CENAS: Record<string,string> = {
  atencao: "/imagens/travessia-silencio.webp",
  emocao: "/imagens/travessia-espelho.webp",
  memoria: "/imagens/travessia-pedra.webp",
  imaginacao: "/imagens/travessia-batalha.webp",
  escolha: "/imagens/travessia-viver.webp",
};

export default function PadhGames(){return <JourneyScope Room={LaboratorioRoom}/>;}

function LaboratorioRoom({userId}:{userId:string|null}) {
  const journey=useJourney("laboratorio",userId);
  const concluidas:string[]=journey.completed;
  const [idx,setIdx]=useState(()=>{const i=PORTAIS.findIndex(p=>!concluidas.includes(p.id));return i<0?0:i;});
  const [etapa,setEtapa]=useState<Etapa>("inicio" as Etapa);
  const [rodada,setRodada]=useState(0);
  const [retorno,setRetorno]=useState("");
  const [reflexao,setReflexao]=useState("");
  const portal=PORTAIS[idx]; const conteudo=CONTEUDO[portal.id];
  const todas=concluidas.length>=5;
  const tocar=(op:{certa?:boolean;retorno:string})=>{setRetorno(op.retorno);if(!op.certa)return;setTimeout(()=>{setRetorno("");if(rodada<conteudo.rodadas.length-1)setRodada(rodada+1);else setEtapa("reflexao");},1100);};
  const concluir=()=>{journey.complete(portal.id);setReflexao("");setEtapa("fim");};
  const proxima=()=>{const n=PORTAIS.findIndex((p,i)=>i>idx&&!concluidas.includes(p.id));setIdx(n<0?Math.min(idx+1,4):n);setRodada(0);setEtapa("dialogo");};
  const jarvisText=etapa==="dialogo"?`${portal.pergunta} ${conteudo.dialogo} ${conteudo.frase}`:etapa==="desafio"?conteudo.rodadas[rodada].pergunta:etapa==="reflexao"?conteudo.reflexao:conteudo.pratica;
  return (
    <main className="fixed inset-0 overflow-hidden bg-[#100b1d] text-[#f2e8d5]" style={{backgroundImage:`linear-gradient(rgba(16,11,29,.25),rgba(16,11,29,.88)),url(${CENAS[portal.id]})`,backgroundSize:"cover",backgroundPosition:"center"}}>
      <div className="mx-auto flex h-full max-w-xl flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.25em] text-amber-200">
          <Link to="/padh-games" className="rounded-full bg-black/40 px-3 py-2">Jogos</Link>
          <span>Laboratório Cerebral</span>
          <span>{concluidas.length}/5 ✦</span>
        </div>
        <div className="mt-4 flex gap-1">{PORTAIS.map((p,i)=><span key={p.id} className={`h-1.5 flex-1 rounded-full ${concluidas.includes(p.id)?"bg-amber-300":i===idx?"bg-white":"bg-white/25"}`}/>)}</div>
        <div className="mt-auto">
          <p className="text-xs uppercase tracking-[0.3em] text-amber-300">{portal.nome} · {idx+1} de 5</p>
          {etapa===("inicio" as Etapa)&&<><h1 className="mt-2 font-serif text-3xl leading-tight">Laboratório da Consciência</h1>
          <p className="mt-3 text-base text-[#e8e0f5]">Aqui você encontra seus pensamentos, emoções e sentimentos. O Doutor Poesia caminha com você — e está sempre à disposição quando precisar de um conselho.</p>
          <div className="mt-5 flex flex-col gap-3">
            <button onClick={()=>setEtapa("dialogo")} className="min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Aventura guiada com o Doutor</button>
            <Link to="/padh-games/batalha-invisivel" className="flex min-h-[58px] w-full items-center justify-center rounded-2xl border border-amber-200/50 bg-black/45 text-lg">Batalha Invisível · O despertar</Link>
            <Link to="/padh-games/prisao-autoimagem" className="flex min-h-[58px] w-full items-center justify-center rounded-2xl border border-amber-200/50 bg-black/45 text-lg">🪞 Explorar: Prisão da Autoimagem</Link>
            <Link to="/padh-games/travessia" className="flex min-h-[58px] w-full items-center justify-center rounded-2xl border border-amber-200/50 bg-black/45 text-lg">🚪 A Travessia</Link>
          </div></>}
          {etapa==="dialogo"&&<><h1 className="mt-2 font-serif text-3xl leading-tight">{portal.pergunta}</h1><p className="mt-3 text-base text-[#e8e0f5]">{conteudo.dialogo}</p><p className="mt-3 font-serif text-lg italic text-amber-200">“{conteudo.frase}”</p>
          <button onClick={()=>{setRodada(0);setEtapa("desafio");}} className="mt-6 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Entrar nesta sala</button></>}
          {etapa==="desafio"&&<><p className="text-sm text-amber-200">Toque {rodada+1} de {conteudo.rodadas.length}</p><h1 className="mt-2 font-serif text-2xl leading-tight">{conteudo.rodadas[rodada].pergunta}</h1>
          <div className="mt-5 flex flex-col gap-3">{conteudo.rodadas[rodada].opcoes.map(op=><button key={op.texto} onClick={()=>tocar(op)} className="min-h-[58px] w-full rounded-2xl border border-amber-200/50 bg-black/45 px-5 text-left text-lg backdrop-blur">{op.texto}</button>)}</div>
          {retorno&&<p className="mt-4 font-serif text-lg italic text-amber-200">{retorno}</p>}</>}
          {etapa==="reflexao"&&<><h1 className="mt-2 font-serif text-3xl leading-tight">{conteudo.reflexao}</h1>
          <textarea value={reflexao} onChange={e=>setReflexao(e.target.value)} rows={3} placeholder="Se quiser, escreva. Não será salvo." className="mt-4 w-full rounded-2xl border border-amber-200/40 bg-black/45 p-4 text-base outline-none"/>
          <button onClick={()=>setEtapa("pratica")} className="mt-4 min-h-[58px] w-full rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">Seguir</button></>}
          {etapa==="pratica"&&<><p className="text-sm uppercase tracking-widest text-amber-200">Prática para hoje</p><h1 className="mt-2 font-serif text-3xl leading-tight">{conteudo.pratica}</h1>
          <button onClick={concluir} className="mt-6 min-h-[58px] w-full rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">Acender esta dimensão ✦</button></>}
          {etapa==="fim"&&<><h1 className="mt-2 font-serif text-3xl leading-tight">{todas||concluidas.length>=4?"Seu Mapa Cerebral está aceso.":`${portal.nome} acendeu.`}</h1>
          <p className="mt-3 text-base text-[#e8e0f5]">Mapa Cerebral: {Math.max(concluidas.length,idx+1)} de 5 dimensões.</p>
          {idx<4?<button onClick={proxima} className="mt-6 min-h-[58px] w-full animate-pulse rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Próxima sala</button>
          :<Link to="/padh-games/travessia" className="mt-6 flex min-h-[58px] w-full items-center justify-center rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">▶ Fazer A Travessia</Link>}
          <div className="mt-4 flex justify-center gap-4 text-sm text-amber-200"><Link to="/padh-games/prisao-interior">Prisão Interior</Link><Link to="/padh-games/batalha-interior">Batalha Interior</Link></div></>}
          <div className="mt-5"><GameJarvisControls context={{game:"laboratorio",route:"/padh-games/laboratorio",roomId:portal.id,roomTitle:portal.nome,stage:etapa,stageTitle:portal.nome,text:jarvisText}}/></div>
          <JourneyStatus {...journey}/>
        </div>
      </div>
    </main>
  );
}
