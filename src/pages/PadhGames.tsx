import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Check, Compass, Headphones, Pause, Play, Sparkles, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import LabScene from "@/components/padh-games/LabScene";
import PortalChallenge from "@/components/padh-games/PortalChallenge";
import { PORTALS, readProgress, saveProgress, type PortalId } from "@/components/padh-games/journey";

type Screen = "welcome" | "map" | "intro" | "challenge" | "reflection" | "practice" | "reward";
const primary = "min-h-12 h-auto whitespace-normal bg-[#f2c14e] text-[#211437] hover:bg-[#ffda78] font-semibold";
const secondary = "min-h-12 h-auto whitespace-normal bg-transparent border-[#866dad] text-[#f5efe0] hover:bg-[#352653] hover:text-white";
const zero = { x: 0, z: 0 };
export default function PadhGames() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [progress, setProgress] = useState<PortalId[]>(readProgress);
  const [id, setId] = useState<PortalId>("atencao");
  const [near, setNear] = useState<PortalId|null>(null);
  const [target, setTarget] = useState<PortalId|null>(null);
  const [variant, setVariant] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction,setDirection] = useState(zero);
  const [reflection, setReflection] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const focusRef = useRef<HTMLHeadingElement>(null);
  const portal = PORTALS.find(p => p.id === id)!;
  const nearPortal = PORTALS.find(p => p.id === near);
  const active = ["intro","challenge","reflection","practice","reward"].includes(screen);
  const next = PORTALS.find(p => !progress.includes(p.id));
  const audioSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  const stopAudio = () => { if(audioSupported) window.speechSynthesis.cancel(); setSpeaking(false); };
  useEffect(() => { focusRef.current?.focus({preventScroll:true}); },[screen,id]);
  useEffect(() => () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); },[]);
  const navigate = (s: Screen) => { stopAudio();setDirection(zero);setPaused(false);setScreen(s); };
  const enter = (entry: PortalId) => {setId(entry);setVariant(0);setTarget(null);setReflection("");navigate("intro");};
  const back = () => {setReflection("");setTarget(null);setNear(null);navigate("map");};
  const finish = () => {setProgress(prev=>{const updated=PORTALS.filter(p=>p.id===id||prev.includes(p.id)).map(p=>p.id);saveProgress(updated);return updated;});setReflection("");navigate("reward");};
  const speak = () => {
    if (!audioSupported) return;
    if (speaking) {stopAudio();return;}
    const utterance=new SpeechSynthesisUtterance(portal.guide+"\n\n"+portal.verse);
    utterance.lang="pt-BR";utterance.rate=.85;utterance.onend=()=>setSpeaking(false);utterance.onerror=()=>setSpeaking(false);
    window.speechSynthesis.speak(utterance);setSpeaking(true);
  };
  const control = (x:number,z:number,label:string,Icon:typeof ArrowUp) => <Button variant="outline" aria-label={label} className="h-12 w-12 p-0 border-[#846ab1] bg-[#211437] text-white touch-none hover:bg-[#3d2c59]" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDirection({x,z});setTarget(null);}} onPointerUp={()=>setDirection(zero)} onPointerCancel={()=>setDirection(zero)} onLostPointerCapture={()=>setDirection(zero)} onKeyDown={e=>{if(e.key===" "||e.key==="Enter")setDirection({x,z});}} onKeyUp={()=>setDirection(zero)}><Icon aria-hidden="true" className="h-5 w-5"/></Button>;
  return <main className="min-h-screen bg-[#10091d] text-[#f5efe0]">
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8 space-y-5">
      <header className="flex items-center justify-between gap-3">
        <Link to="/laboratorio-cerebral" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#ded0f3] hover:text-white"><ArrowLeft className="h-4 w-4"/> Laboratório PADH</Link>
        <span className="rounded-full border border-[#b89653]/50 px-3 py-1.5 text-xs tracking-widest text-[#ffdc91]">PADH GAMES</span>
      </header>
      {screen==="welcome" ? <section className="relative isolate overflow-hidden rounded-3xl border border-[#775b9b]/60 bg-gradient-to-br from-[#35204d] via-[#1e1237] to-[#10091d] p-6 sm:p-10">
        <div className="grid gap-6 sm:grid-cols-[1.3fr_1fr] sm:items-center">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[.25em] text-[#f2c14e]">Poesia cognitivo-hipnótica · Experiência 01</p>
            <h1 ref={focusRef} tabIndex={-1} className="outline-none font-serif text-4xl leading-tight sm:text-5xl">A Jornada da Consciência</h1>
            <p className="text-lg text-[#d2bfe9]">Cinco dimensões. Um universo dentro de você.</p>
            <p className="max-w-xl text-sm leading-relaxed text-[#eee5f9]">Caminhe com o Doutor Poesia, explore o mapa simbólico e pratique atenção, observação, associação, imaginação e escolha. Você decide quando pausar, avançar ou sair.</p>
            <Button className={primary+" w-full sm:w-auto"} onClick={()=>navigate("map")}><Play className="mr-2 h-4 w-4"/>{progress.length ? "Continuar minha jornada" : "Entrar no laboratório"}</Button>
          </div>
          <div className="flex justify-center"><img src="/imagens/doutor-poesia-3d.png" alt="Doutor Poesia, seu guia no laboratório" className="max-h-72 w-auto object-contain drop-shadow-[0_12px_35px_rgba(176,115,235,.35)]"/></div>
        </div>
        <p className="mt-6 rounded-xl border border-[#8e72ba]/40 bg-[#10091d]/40 p-4 text-xs leading-relaxed text-[#d9cce9]">Experiência educativa e poética, não diagnóstico ou tratamento. As sensações podem variar. Apenas o progresso das salas é guardado neste navegador; respostas e anotações desta jornada não são armazenadas ou enviadas.</p>
      </section> : <>
        <section className="rounded-3xl border border-[#775b9b]/60 overflow-hidden bg-[#1c1131]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <div><p className="text-xs uppercase tracking-widest text-[#e0bb74]">{active?portal.title:"Mapa Cerebral do Leitor Poético"}</p><h1 ref={focusRef} tabIndex={-1} className="font-serif text-2xl outline-none">{active?portal.room:"Laboratório Cerebral 3D"}</h1></div>
            <div className="flex items-center gap-3"><span aria-label={progress.length+" de 5 dimensões concluídas"} className="rounded-full bg-[#2d2047] px-3 py-2 text-sm text-[#ffe3a0]">{progress.length}/5 ✦</span><Button variant="outline" className={secondary} onClick={()=>{if(paused)setPaused(false);else {stopAudio();setDirection(zero);setPaused(true);}}}>{paused?<Play className="h-4 w-4 mr-1"/>:<Pause className="h-4 w-4 mr-1"/>}{paused?"Retomar":"Pausar"}</Button></div>
          </div>
          <div className="relative">
            <LabScene active={active?id:null} variant={variant} completed={progress} target={target} onNear={setNear} onTarget={setTarget} paused={paused} direction={direction}/>
            {paused && <div className="absolute inset-0 grid place-content-center bg-[#10091d]/85 text-center"><h2 className="font-serif text-2xl">Uma pausa é bem-vinda</h2><Button className={primary+" mt-4"} onClick={()=>setPaused(false)}>Retomar experiência</Button><Button variant="link" className="text-white" onClick={()=>navigate("welcome")}>Voltar ao início</Button></div>}
          </div>
          {!active && !paused && <div className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="flex flex-col gap-1 items-center" aria-label="Controles de movimento"><div>{control(0,-1,"Mover para frente",ArrowUp)}</div><div className="flex gap-1">{control(-1,0,"Mover para esquerda",ArrowLeft)}{control(0,1,"Mover para trás",ArrowDown)}{control(1,0,"Mover para direita",ArrowRight)}</div></div>
            <div className="flex-1 min-w-[145px]"><p className="text-sm text-[#d6c7ec]">{nearPortal ? "Você chegou a "+nearPortal.room+"." : "Ande com as setas, toque num portal ou use os cartões do mapa."}</p>{nearPortal && <Button className={primary+" mt-2 w-full"} onClick={()=>enter(nearPortal.id)}>Entrar · {nearPortal.title}</Button>}</div>
          </div>}
        </section>
        {screen==="map" && !paused && <section className="space-y-3">
          <div className="flex items-baseline justify-between"><h2 className="font-serif text-xl">Escolha seu portal</h2><span className="text-xs text-[#cfc4e8]">Percurso livre</span></div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">{PORTALS.map((p,i)=><button key={p.id} className="min-h-[100px] text-left rounded-2xl border bg-[#1e1237] p-4 hover:bg-[#362454] focus-visible:ring-2 focus-visible:ring-[#f2c14e]" style={{borderColor:p.color+"88"}} onClick={()=>enter(p.id)}><span style={{color:p.color}} className="flex items-center justify-between text-xs">PORTAL {i+1} {progress.includes(p.id)?<Check className="h-5 w-5" aria-label="Concluído"/>:<span className="text-xl">{p.symbol}</span>}</span><strong className="mt-1 block text-sm">{p.title}</strong><span className="text-xs text-[#cfc4e8]">{p.room}</span></button>)}</div>
          {next&&<Button className={primary+" w-full sm:w-auto"} onClick={()=>enter(next.id)}><Compass className="mr-2 h-4 w-4"/> Continuar pelo portal {next.title}</Button>}
          {!next&&<p className="rounded-2xl bg-[#f2c14e]/10 p-4 text-[#ffe3a0]">✦ Mapa completo! Você pode revisitar qualquer sala.</p>}
        </section>}
        {active && <section hidden={paused} className="rounded-3xl border border-[#775b9b]/60 bg-[#1e1237] p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><img className="h-12 w-12 rounded-full object-cover object-top bg-[#714e95]" alt="" src="/imagens/doutor-poesia-personagem.webp"/><div><p className="text-xs uppercase tracking-widest text-[#f2c14e]">Doutor Poesia</p><p className="text-xs text-[#cfc4e8]">{({intro:"1 · Encontro",challenge:"2 · Experimento",reflection:"3 · Reflexão",practice:"4 · Aplicação",reward:"5 · Conquista"} as const)[screen as "intro"]}</p></div></div><Button onClick={back} variant="outline" className={secondary+" text-xs"}>Sair da sala</Button></div>
          {(screen==="intro"||screen==="challenge") && <blockquote className="border-l-2 pl-4 whitespace-pre-line font-serif text-lg italic text-[#ffe3a0]" style={{borderColor:portal.color}}>{portal.verse}</blockquote>}
          {screen==="intro" && <><p className="text-base leading-relaxed">{portal.guide}</p><div className="flex flex-wrap gap-3">{audioSupported&&<Button variant="outline" className={secondary} onClick={speak}>{speaking?<VolumeX className="mr-2 h-4 w-4"/>:<Headphones className="mr-2 h-4 w-4"/>}{speaking?"Parar leitura":"Ouvir o Doutor Poesia"}</Button>}<Button className={primary} onClick={()=>navigate("challenge")}>Começar experimento <ArrowRight className="ml-2 h-4 w-4"/></Button></div></>}
          {screen==="challenge"&&<PortalChallenge key={id} id={id} onScene={setVariant} onComplete={()=>navigate("reflection")}/>}
          {screen==="reflection"&&<><h2 className="font-serif text-xl">{portal.reflection}</h2><label htmlFor="padh-reflection" className="text-sm text-[#cfc4e8]">Escreva, se quiser. O texto fica só nesta sessão e é descartado ao concluir ou sair.</label><textarea id="padh-reflection" value={reflection} onChange={e=>setReflection(e.target.value)} rows={3} maxLength={1500} className="w-full rounded-xl border border-[#846ab1] bg-[#10091d] p-3" placeholder="Uma palavra, um verso, ou nada."/><div className="flex flex-wrap gap-3"><Button className={primary} onClick={()=>navigate("practice")}>Seguir para a prática</Button><Button variant="outline" className={secondary} onClick={()=>{setReflection("");navigate("practice");}}>Pular reflexão</Button></div></>}
          {screen==="practice"&&<><p className="text-xs uppercase tracking-widest text-[#f2c14e]">Da tela para a vida</p><h2 className="font-serif text-xl leading-relaxed">{portal.practice}</h2><p className="text-sm text-[#cfc4e8]">Esta é uma sugestão, não uma obrigação. Você não precisa realizá-la agora.</p><Button className={primary} onClick={finish}><Sparkles className="mr-2 h-4 w-4"/> Acender dimensão no mapa</Button></>}
          {screen==="reward"&&<div className="text-center space-y-4"><div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 text-4xl" style={{borderColor:portal.color,color:portal.color}}>{portal.symbol}</div><h2 className="font-serif text-2xl text-[#ffe3a0]">{progress.length===5?"Mapa Cerebral completo!":portal.title+" acesa!"}</h2><p className="text-sm">Você praticou: {portal.skill}. A conquista marca a conclusão de uma atividade, não uma medida cerebral ou emocional.</p><div className="flex justify-center gap-2">{PORTALS.map(p=><span key={p.id} title={p.title} className="grid h-10 w-10 place-content-center rounded-full border" style={{borderColor:p.color,color:progress.includes(p.id)?p.color:"#817492"}}>{progress.includes(p.id)?"✦":p.symbol}</span>)}</div><div className="flex flex-wrap justify-center gap-3"><Button className={primary} onClick={next?()=>enter(next.id):back}>{next?"Próximo portal":"Voltar ao mapa"}</Button>{next&&<Button variant="outline" className={secondary} onClick={back}>Voltar ao mapa</Button>}</div></div>}
        </section>}
      </>}
      <section className="rounded-2xl bg-[#1b112f] p-5 space-y-3">
        <h2 className="font-serif text-xl text-[#ffe3a0]">Universo PADH Games</h2><p className="text-sm text-[#cfc4e8]">O laboratório é a porta de entrada. Os outros mundos serão integrados por etapas, preservando o conteúdo e as permissões dos livros.</p>
        <div className="grid gap-3 sm:grid-cols-2"><Link to="/prisao-interior" className="rounded-xl border border-[#745d9c] p-4 hover:bg-[#302048]"><BookOpen className="mb-2 h-5 w-5 text-[#e0bb74]"/><p className="font-semibold">Prisão Interior · Jornada da Liberdade</p><p className="text-xs text-[#cfc4e8]">Conhecer a jornada original · integração jogável em etapa futura</p></Link><div className="rounded-xl border border-[#745d9c] p-4"><Compass className="mb-2 h-5 w-5 text-[#e0bb74]"/><p className="font-semibold">Batalha Interior · Conflito das Escolhas</p><p className="text-xs text-[#cfc4e8]">Próxima expansão · sem acesso a conteúdo ainda não integrado</p></div></div>
        <div className="flex flex-wrap gap-3 text-sm"><Link className="underline text-[#e9c67f]" to="/mapa-cerebral">Estudar o Mapa Cerebral</Link><Link className="underline text-[#e9c67f]" to="/jornada">Jornada Viver</Link><Link className="underline text-[#e9c67f]" to="/livro-curso">Livro-Curso</Link></div>
      </section>
      <p className="text-center text-xs leading-relaxed text-[#c4b7dc]">O mapa é um modelo didático, não anatômico. A experiência PCH não faz diagnóstico, não promete cura e não substitui acompanhamento profissional.</p>
    </div>
  </main>;
}
