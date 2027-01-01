import { useEffect, useRef, useState } from "react";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";
import { vozJarvis, lerAparelho, pararLeitor, prefereAparelho, escolherVoz, semVoz } from "../components/jarvis/vozCena";

// MVP único da Batalha Invisível: abertura com voz no primeiro toque,
// um episódio completo, escolhas grandes e poema no fim.
const CENAS = [
  { quem: "Doutor Poesia", img: "/despertar/doutor-poesia.png", fala: "Olá, eu sou o Doutor Poesia. Bem-vindo à Batalha Invisível. Aqui, seus pensamentos e sentimentos ganham voz — e eu caminho com você.", escolhas: ["Estou pronto", "Estou com medo, mas vou"] },
  { quem: "Medo", img: "/despertar/medo.png", fala: "Eu só quero te proteger. Se você não tentar, ninguém ri de você.", escolhas: ["Ouvir o Medo", "Dar um passo mesmo assim"] },
  { quem: "Esperança", img: "/despertar/esperanca.png", fala: "A luz só alcança um passo. Quando você der esse, eu chego mais perto.", escolhas: ["Dar o primeiro passo", "Pedir ajuda ao Doutor"] },
  { quem: "Crítico Interior", img: "/despertar/critico-interior.png", fala: "Você sempre desiste no meio. Para que começar de novo?", escolhas: ["Responder com calma", "Deixar ele falar e seguir"] },
  { quem: "Coragem", img: "/despertar/coragem.png", fala: "Coragem não é não sentir medo. É caminhar com ele ao lado.", escolhas: ["Caminhar com o Medo ao lado", "Segurar a mão da Esperança"] },
  { quem: "Ansiedade", img: "/despertar/ansiedade.png", fala: "E se der tudo errado amanhã? E depois? E depois?", escolhas: ["Voltar para o agora", "Respirar e olhar a pedra de hoje"] },
  { quem: "Doutor Poesia", img: "/despertar/doutor-poesia.png", fala: "Às vezes carregamos uma cicatriz e nem percebemos — a da falta de perdão, a do medo, a da ansiedade. Mas quando você entende o processo dela, ela não é mais ferida: vira remédio para outra pessoa.", escolhas: ["Minha cicatriz pode virar remédio", "Quero sair dessa prisão"] },
  { quem: "Doutor Poesia", img: "/despertar/doutor-poesia.png", fala: "Você atravessou a névoa um passo de cada vez. Agora, o poema é seu.", escolhas: ["Revelar meu poema"] },
];

export default function JogoMVP() {
  const [comecou, setComecou] = useState(false);
  const [cena, setCena] = useState(0);
  const [escolhas, setEscolhas] = useState<string[]>([]);
  const [voz,setVoz]=useState(prefereAparelho);
  const [estado,setEstado]=useState<'idle'|'loading'|'playing'|'retry'|'error'>('idle');
  const [aviso,setAviso]=useState('');
  const audioRef=useRef<HTMLAudioElement|null>(null);
  const abort=useRef<AbortController|null>(null);
  function interromper(){
    abort.current?.abort(); abort.current=null;
    const a=audioRef.current;
    if(a){a.onended=a.onerror=null;a.pause();a.removeAttribute('src')}
    audioRef.current=null;
    pararLeitor();
  }
  useEffect(()=>{
    const pause=()=>{if(document.hidden){interromper();setEstado('idle')}};
    document.addEventListener('visibilitychange',pause);
    return ()=>{document.removeEventListener('visibilitychange',pause);interromper()};
  },[]);
  function reproduzir(a:HTMLAudioElement){
    setEstado('playing');
    void a.play().catch((err:unknown)=>{
      if(audioRef.current!==a)return;
      if(err instanceof DOMException && err.name==='NotAllowedError')setEstado('retry');
      else {setAviso('Falha ao tocar o áudio. Toque de novo.');setEstado('error')}
    });
  }
  async function falar(texto:string, aparelho=prefereAparelho()){
    interromper();setAviso('');setVoz(aparelho);
    const ctrl=new AbortController();abort.current=ctrl;
    if(aparelho){
      setEstado('playing');
      lerAparelho(texto,ok=>{
        if(ctrl.signal.aborted)return;
        setEstado(ok?'idle':'error');if(!ok)setAviso(semVoz);
      });
      return;
    }
    setEstado('loading');
    try{
      const idx=CENAS.findIndex(c=>c.fala===texto);const src=idx>=0&&idx!==5?`/audio/cena-${idx+1}.wav`:await vozJarvis(texto,ctrl.signal,true);
      if(ctrl.signal.aborted)return;
      const a=new Audio(src);audioRef.current=a;
      a.onended=()=>setEstado('idle');
      a.onerror=()=>{setAviso('Não foi possível tocar o áudio. Toque de novo.');setEstado('error')};
      reproduzir(a);
    }catch{
      if(!ctrl.signal.aborted){setEstado('error');setAviso('Preparando a voz do Doutor… toque de novo.')}
    }
  }
  const comecar = () => { setComecou(true); falar(CENAS[0].fala); };
  const escolher = (e: string) => {
    const novas = [...escolhas, e]; setEscolhas(novas);
    const prox = cena + 1; setCena(prox);
    if (prox < CENAS.length) void falar(CENAS[prox].fala); else {interromper();setEstado("idle");setAviso("")}
  };
  const atual = CENAS[cena];
  const poema = escolhas.length ? [
    "Na névoa, eu " + (escolhas[0]?.toLowerCase() || "comecei") + ".",
    "O medo falou, e eu segui mesmo assim.",
    "Um passo de cada vez, a luz chegou mais perto.",
    "Hoje, a história continua sendo minha.",
  ] : [];

  const leitor=(texto:string)=><div className="mt-3">
    <div className="flex flex-wrap gap-2">
      <button type="button" className="min-h-11 rounded-full border border-amber-200/60 px-4 text-sm" onClick={()=>{
        if(estado==='loading'||estado==='playing'){interromper();setEstado('idle');return}
        if(estado==='retry'&&audioRef.current)reproduzir(audioRef.current);
        else void falar(texto);
      }}>{estado==='playing'||estado==='loading'?'Parar':estado==='retry'?'Tocar áudio':'Ouvir com Jarvis'}</button>
    </div>
    <button type="button" data-padh-som="" className="min-h-11 text-sm text-amber-100 underline" onClick={()=>{interromper();setEstado("idle")}}>Testar som</button>
    <div role="status" className="mt-1 text-sm text-amber-100">{estado==='loading'?'Preparando a voz…':estado==='retry'?'Toque para liberar o áudio.':aviso}</div>
  </div>;
  return (
    <main className="fixed inset-0 overflow-y-auto bg-[#170d28] text-[#f2e8d5]">
      <style>{`@keyframes flutuar{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}@keyframes entrar{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}@keyframes pulsar{0%,100%{box-shadow:0 0 0 0 #f3c67400}50%{box-shadow:0 0 26px 6px #f3c67488}}@keyframes respirar{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}@keyframes tremer{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}@keyframes brilhar{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25) drop-shadow(0 0 24px #f3c674aa)}}`}</style>
      {!comecou ? (
        <div className="flex min-h-full flex-col pb-24 items-center justify-center px-6 text-center" style={{ animation: "entrar .7s ease both" }}>
          <img src="/despertar/doutor-poesia.png" alt="Doutor Poesia" className="max-h-[36svh] rounded-[2rem] object-contain" style={{ animation: "flutuar 4.5s ease-in-out infinite, respirar 3.5s ease-in-out infinite" }} />
          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-amber-300">PADH Games</p>
          <h1 className="mt-2 font-serif text-4xl leading-tight">A Batalha Invisível</h1>
          <p className="mt-3 max-w-sm text-base text-[#e8e0f5]">O Medo fechou a passagem. O que você vai dizer a ele?</p>
          <button onClick={comecar} className="mt-8 min-h-[64px] w-full max-w-sm rounded-full bg-[#c9a35d] text-xl font-bold text-[#170d28]" style={{ animation: "pulsar 2s ease-in-out infinite" }}>▶ Toque para começar</button>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 text-amber-200">
            <a className="py-3 font-semibold underline" href="/padh-games/e-se">E se…?</a>
            <a className="py-3 underline" href="/padh-games">Explorar jornadas</a>
          </div>
        </div>
      ) : cena < CENAS.length ? (
        <div key={cena} className="flex min-h-full flex-col px-6 pb-[max(6rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]" style={{ animation: "entrar .6s ease both" }}>
          <div className="flex gap-1">{CENAS.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= cena ? "bg-amber-300" : "bg-white/20"}`} />)}</div>
          <img src={atual.img} alt={atual.quem} className="mx-auto mt-6 max-h-[38svh] rounded-[2rem] object-contain" style={{ animation: (atual.quem==="Ansiedade"||atual.quem==="Medo"?"tremer .5s ease-in-out infinite, ":"flutuar 4.5s ease-in-out infinite, ")+"respirar 3.5s ease-in-out infinite"+(atual.quem==="Esperança"||atual.quem==="Coragem"?", brilhar 2.5s ease-in-out infinite":"") }} />
          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-amber-300">{atual.quem}{estado==="playing" ? " · falando…" : ""}</p>
          <h1 className="mt-2 font-serif text-2xl italic leading-snug">“{atual.fala}”</h1>
          {leitor(atual.fala)}
          <GameJarvisControls context={{game:"batalha-interior",route:"/jogo",roomId:"hall",roomTitle:"A Batalha Invisível",stage:"explore",stageTitle:atual.quem,text:"A Batalha Invisível. "+atual.quem+": "+atual.fala}} />
          <a href="/padh-games" className="my-2 py-2 text-amber-200 underline">Sair para o menu</a>
          <div className="mt-auto flex flex-col gap-3">
            {atual.escolhas.map(e => <button key={e} onClick={() => escolher(e)} className="min-h-[60px] w-full rounded-2xl border border-amber-200/50 bg-black/50 px-5 text-left text-lg active:scale-[0.98]">{e} →</button>)}
          </div>
        </div>
      ) : (
        <div className="flex min-h-full flex-col pb-24 items-center justify-center px-6 text-center" style={{ animation: "entrar .7s ease both" }}>
          <p className="text-xs uppercase tracking-[0.35em] text-amber-300">Seu poema</p>
          <div className="mt-6 space-y-3 font-serif text-2xl italic leading-snug">{poema.map(v => <p key={v}>{v}</p>)}</div>
          {leitor(poema.join(" "))}
          <button onClick={() => { interromper();setAviso("");setEstado("idle");setCena(0); setEscolhas([]); setComecou(false); }} className="mt-10 min-h-[60px] w-full max-w-sm rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">Jogar de novo</button>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 text-amber-200">
            <a className="py-3 font-semibold underline" href="/padh-games/e-se">E se…?</a>
            <a className="py-3 underline" href="/padh-games">Explorar jornadas</a>
          </div>
        </div>
      )}
    </main>
  );
}

