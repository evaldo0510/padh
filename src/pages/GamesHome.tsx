import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Play, Users, X } from "lucide-react";
import "./games-home.css";

const stories = [
  { name:"A Batalha", accent:"Invisível", art:"medo", path:"batalha-invisivel", chapter:"Prólogo  ·  A Cicatriz Invisível",
    intro:"Uma risada interrompeu o verso de um menino. Anos depois, você leva a mesma folha ao sarau. O que vai fazer quando o Medo fechar a passagem?",
    action:"Começar a jogar" },
  { name:"Prisão", accent:"Interior", art:"critico-interior", path:"prisao-interior", chapter:"As sete câmaras",
    intro:"Um espelho mostra só parte da história. Explore as sete prisões, investigue as pistas e escolha o que levar de cada encontro.",
    action:"Entrar nas câmaras" },
  { name:"A", accent:"Travessia", art:"coragem", path:"travessia", chapter:"Uma jornada em versos",
    intro:"Uma porta, um espelho, uma pedra. Atravesse cada passagem no seu ritmo e descubra os versos que nascem das suas escolhas.",
    action:"Iniciar travessia" }
];
const cast = [
  ["medo","Medo","Na passagem estreita, ele ergue a mão. O que terá visto antes de você?"],
  ["esperanca","Esperança","A luz da sua lanterna revela os brotos que resistem nas frestas."],
  ["coragem","Coragem","Ela também treme. Mesmo assim, oferece companhia para cruzar a serra."],
  ["ansiedade","Ansiedade","Ela já imaginou o fim do sarau antes de a primeira pessoa subir ao palco."],
  ["critico-interior","Crítico Interior","Seu espelho insiste em mostrar uma única linha riscada do poema."],
  ["doutor-poesia","Doutor Poesia","O mentor da jornada. Peça uma leitura ou converse sobre a cena pelo Jarvis."]
];
const scenes = ["start","light","call","trail","echo","time","window","mirror","verse","duet","road","home"];
function resume() {
  try {
    const path: unknown = JSON.parse(localStorage.getItem("padh.despertar.v1") || "null");
    if (Array.isArray(path) && path.length > 1 && path[0] === "start" && path.every(id=>scenes.includes(id)))
      return ["road","home"].includes(path[path.length-1]) ? "Rever meu poema" : "Continuar episódio";
    if(localStorage.getItem("padh.cicatriz.concluida")==="1") return "Jogar O Despertar";
  } catch { return null; }
  return null;
}
export default function GamesHome(){
  const [index,select] = useState(0);
  const [member,setMember] = useState(0);
  const [panel,setPanel] = useState<"cast"|"help">("help");
  const dialog=useRef<HTMLDialogElement>(null);
  const story=stories[index];
  const saved=resume();
  const portrait=(name:string)=>"/despertar/"+name+".png";
  function open(kind:"cast"|"help"){
    setPanel(kind);
    dialog.current?.showModal();
  }
  return <main className="padh-cover">
    <header>
      <Link to="/" aria-label="Menu do jogo" className="pc-logo"><img src="/favicon.svg" alt=""/>PADH <span>Games</span></Link>
      <nav aria-label="Jogo">
        <button onClick={()=>open("cast")}><Users size={18}/>Personagens</button>
        <button onClick={()=>open("help")}><BookOpen size={18}/>Como jogar</button>
      </nav>
    </header>
    <section className="pc-stage" aria-label="Jornada em destaque">
      <div className="pc-art"><img key={story.art} src={portrait(story.art)} alt={cast.find(c=>c[0]===story.art)?.[1]}/></div>
      <div className="pc-story" aria-live="polite">
        <div className="pc-chapter">{index===0 && saved ? "Episódio 1  ·  O Despertar" : story.chapter}</div>
        <h1>{story.name} <em>{story.accent}</em></h1>
        <p>{story.intro}</p>
        <Link className="pc-play" to={"/padh-games/"+(index===0 && !saved ? "cicatriz-invisivel" : story.path)}><Play size={17} fill="currentColor"/>{index===0 && saved ? saved : story.action}<ArrowRight size={19}/></Link>
      </div>
    </section>
    <nav className="pc-journeys" aria-label="Escolha uma jornada">
      {stories.map((s,i)=><button key={s.path} aria-pressed={index===i} onClick={()=>select(i)}>
        <span>{s.name} {s.accent}</span>
      </button>)}
    </nav>
    <div className="flex flex-wrap justify-center gap-x-6 px-4 text-sm text-amber-200">
      <Link to="/padh-games/e-se">E se…? · Reviver a cena</Link>
      <Link to="/padh-games/e-se?historia=completa">A história do menino</Link>
    </div>
    <footer>
      <Link to={saved ? "/padh-games/cicatriz-invisivel" : "/padh-games/batalha-invisivel"}>{saved ? "Rever prólogo" : "Pular para O Despertar"}</Link>
      <Link to="/padh-games/batalha-interior">Batalha Interior</Link>
      <Link to="/padh-games/prisao-autoimagem">Autoimagem</Link>
      <Link to="/login">Entrar</Link>
      <Link to="/privacidade">Privacidade</Link>
    </footer>
    <dialog ref={dialog} aria-labelledby="pc-title">
      <button className="pc-close" aria-label="Fechar" onClick={()=>dialog.current?.close()}><X/></button>
      {panel==="cast"?<>
        <h2 id="pc-title">Personagens</h2>
        <div className="pc-cast">
          <button aria-label="Anterior" onClick={()=>setMember((member+cast.length-1)%cast.length)}><ChevronLeft/></button>
          <img src={portrait(cast[member][0])} alt={cast[member][1]}/>
          <button aria-label="Próximo" onClick={()=>setMember((member+1)%cast.length)}><ChevronRight/></button>
        </div>
        <div aria-live="polite"><h3>{cast[member][1]}</h3><p>{cast[member][2]}</p></div>
      </>:<>
        <h2 id="pc-title">Como jogar</h2>
        <h3>Escolha uma jornada</h3><p>Selecione um título na capa e use o botão dourado para entrar.</p>
        <h3>Em O despertar</h3><p>No prólogo, recue para descobrir o que as grades escondem. Você também pode pular ou rever essa cena. Na serra, toque nas pedras na ordem indicada pelas pistas. Use Voltar para testar outra escolha.</p>
        <p>O episódio salva a cena neste navegador. Recomeçar apaga esse percurso. Ao terminar, você pode rever o poema ou explorar outro caminho.</p>
        <h3>Doutor Poesia</h3><p>No episódio, abra “Ouvir ou conversar” para pedir ao Jarvis uma leitura ou uma explicação. O microfone é opcional.</p>
      </>}
    </dialog>
  </main>;
}

