import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// MVP único da Batalha Invisível: abertura com voz no primeiro toque,
// um episódio completo, escolhas grandes e poema no fim.
const CENAS = [
  { quem: "Doutor Poesia", img: "/despertar/doutor-poesia.png", fala: "Olá, eu sou o Doutor Poesia. Bem-vindo à Batalha Invisível. Aqui, seus pensamentos e sentimentos ganham voz — e eu caminho com você.", escolhas: ["Estou pronto", "Estou com medo, mas vou"] },
  { quem: "Medo", img: "/despertar/medo.png", fala: "Eu só quero te proteger. Se você não tentar, ninguém ri de você.", escolhas: ["Ouvir o Medo", "Dar um passo mesmo assim"] },
  { quem: "Esperança", img: "/despertar/esperanca.png", fala: "A luz só alcança um passo. Quando você der esse, eu chego mais perto.", escolhas: ["Dar o primeiro passo", "Pedir ajuda ao Doutor"] },
  { quem: "Crítico Interior", img: "/despertar/critico-interior.png", fala: "Você sempre desiste no meio. Para que começar de novo?", escolhas: ["Responder com calma", "Deixar ele falar e seguir"] },
  { quem: "Coragem", img: "/despertar/coragem.png", fala: "Coragem não é não sentir medo. É caminhar com ele ao lado.", escolhas: ["Caminhar com o Medo ao lado", "Segurar a mão da Esperança"] },
  { quem: "Ansiedade", img: "/despertar/ansiedade.png", fala: "E se der tudo errado amanhã? E depois? E depois?", escolhas: ["Voltar para o agora", "Respirar e olhar a pedra de hoje"] },
  { quem: "Doutor Poesia", img: "/despertar/doutor-poesia.png", fala: "Você atravessou a névoa um passo de cada vez. Agora, o poema é seu.", escolhas: ["Revelar meu poema"] },
];

export default function JogoMVP() {
  const [comecou, setComecou] = useState(false);
  const [cena, setCena] = useState(0);
  const [escolhas, setEscolhas] = useState<string[]>([]);
  const [falando, setFalando] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const falar = async (texto: string) => {
    setFalando(true);
    try {
      const { data } = await supabase.functions.invoke("jarvis-chat", { body: { action: "tts", text: texto } });
      if (data?.audio) {
        audioRef.current?.pause();
        const a = new Audio(`data:audio/wav;base64,${data.audio}`);
        audioRef.current = a;
        a.onended = () => setFalando(false);
        await a.play();
      } else setFalando(false);
    } catch { setFalando(false); }
  };
  const comecar = () => { setComecou(true); falar(CENAS[0].fala); };
  const escolher = (e: string) => {
    const novas = [...escolhas, e]; setEscolhas(novas);
    const prox = cena + 1; setCena(prox);
    if (prox < CENAS.length) falar(CENAS[prox].fala);
  };
  const atual = CENAS[cena];
  const poema = escolhas.length ? [
    "Na névoa, eu " + (escolhas[0]?.toLowerCase() || "comecei") + ".",
    "O medo falou, e eu segui mesmo assim.",
    "Um passo de cada vez, a luz chegou mais perto.",
    "Hoje, a história continua sendo minha.",
  ] : [];

  return (
    <main className="fixed inset-0 overflow-y-auto bg-[#170d28] text-[#f2e8d5]">
      <style>{`@keyframes flutuar{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}@keyframes entrar{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}@keyframes pulsar{0%,100%{box-shadow:0 0 0 0 #f3c67400}50%{box-shadow:0 0 26px 6px #f3c67488}}`}</style>
      {!comecou ? (
        <div className="flex min-h-full flex-col pb-24 items-center justify-center px-6 text-center" style={{ animation: "entrar .7s ease both" }}>
          <img src="/despertar/doutor-poesia.png" alt="Doutor Poesia" className="max-h-[36svh] rounded-[2rem] object-contain" style={{ animation: "flutuar 4.5s ease-in-out infinite" }} />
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
          <img src={atual.img} alt={atual.quem} className="mx-auto mt-6 max-h-[38svh] rounded-[2rem] object-contain" style={{ animation: "flutuar 4.5s ease-in-out infinite" }} />
          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-amber-300">{atual.quem}{falando ? " · falando…" : ""}</p>
          <h1 className="mt-2 font-serif text-2xl italic leading-snug">“{atual.fala}”</h1>
          <button onClick={() => falar(atual.fala)} className="mt-4 self-start rounded-full border border-amber-200/60 px-4 py-2 text-sm">🔊 Ouvir de novo</button>
          <a href="/padh-games" className="my-2 py-2 text-amber-200 underline">Sair para o menu</a>
          <div className="mt-auto flex flex-col gap-3">
            {atual.escolhas.map(e => <button key={e} onClick={() => escolher(e)} className="min-h-[60px] w-full rounded-2xl border border-amber-200/50 bg-black/50 px-5 text-left text-lg active:scale-[0.98]">{e} →</button>)}
          </div>
        </div>
      ) : (
        <div className="flex min-h-full flex-col pb-24 items-center justify-center px-6 text-center" style={{ animation: "entrar .7s ease both" }}>
          <p className="text-xs uppercase tracking-[0.35em] text-amber-300">Seu poema</p>
          <div className="mt-6 space-y-3 font-serif text-2xl italic leading-snug">{poema.map(v => <p key={v}>{v}</p>)}</div>
          <button onClick={() => { setCena(0); setEscolhas([]); setComecou(false); }} className="mt-10 min-h-[60px] w-full max-w-sm rounded-full bg-[#c9a35d] text-lg font-bold text-[#170d28]">Jogar de novo</button>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 text-amber-200">
            <a className="py-3 font-semibold underline" href="/padh-games/e-se">E se…?</a>
            <a className="py-3 underline" href="/padh-games">Explorar jornadas</a>
          </div>
        </div>
      )}
    </main>
  );
}
