import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";

const FASES = [
  { nome: "A Porta", img: "/imagens/prisao-interior.webp", fala: "Nem toda porta se abre com as mãos. Algumas esperam que você reconheça a vontade de atravessar.", pergunta: "O que você escolhe diante da porta?", opcoes: [["Reconhecer minha vontade de atravessar", "Levo comigo a coragem de acolher minha própria história."], ["Dar o primeiro passo, mesmo com medo", "Meu primeiro passo já é uma travessia."]] },
  { nome: "O Espelho", img: "/imagens/poemadiagnostico-abertura.webp", fala: "O espelho mostra seu reflexo. Mas será que consegue revelar tudo aquilo que você é?", pergunta: "Como você se olha hoje?", opcoes: [["Com gentileza", "Aprendo a me olhar com a gentileza que ofereço ao mundo."], ["Com verdade, sem me condenar", "Vejo quem sou sem reduzir minha vida ao que doeu."]] },
  { nome: "A Pedra", img: "/imagens/verso-gatilho.webp", fala: "Nem toda pedra precisa ser carregada para sempre. Algumas precisam apenas ser compreendidas.", pergunta: "O que você escolhe fazer com aquilo que pesa?", opcoes: [["Reconhecer e acolher minha experiência", "Reconheço o que vivi e sigo mais leve."], ["Experimentar soltar um pouco do peso", "Solto a pedra e o rio leva o que não é meu."]] },
  { nome: "A Escada", img: "/imagens/planos.webp", fala: "Não se preocupe com o tamanho da escada. Observe o próximo degrau.", pergunta: "Qual é o seu passo agora?", opcoes: [["Um degrau de cada vez", "Escolho a constância possível, um passo de cada vez."], ["Parar para respirar e continuar", "Paro, respiro, e o caminho espera por mim."]] },
  { nome: "O Silêncio", img: "/imagens/ritual-silencio.webp", fala: "Agora, não precisa procurar uma resposta. Permita-se escutar o que o silêncio revela.", pergunta: "O que o silêncio te entrega?", opcoes: [["Presença", "Permaneço presente, sem apressar o que aprendo."], ["Uma palavra nova", "Uma palavra nova nasce onde doía."]] },
];

const TravessiaJogo: React.FC = () => {
  const [x, setX] = useState(4);
  const [dir, setDir] = useState(0);
  const [quadro, setQuadro] = useState(2);
  const [versos, setVersos] = useState<string[]>([]);
  const [escolhendo, setEscolhendo] = useState<number | null>(null);
  const raf = useRef<number>();
  const cenario = Math.min(4, Math.floor(x / 20));
  const fim = versos.length === 5 && x >= 94;

  useEffect(() => {
    if (!dir || escolhendo !== null || fim) return;
    const passo = () => { setX((v) => Math.max(2, Math.min(96, v + dir * 0.25))); raf.current = requestAnimationFrame(passo); };
    raf.current = requestAnimationFrame(passo);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [dir, escolhendo, fim]);

  useEffect(() => {
    const i = Math.floor(x / 20);
    if (i < 5 && x > i * 20 + 13 && versos.length === i && escolhendo === null) { setEscolhendo(i); setDir(0); }
  }, [x, versos, escolhendo]);

  useEffect(() => {
    if (!dir) { setQuadro(2); return; }
    const t = setInterval(() => setQuadro((q) => q % 4 + 1), 160);
    return () => clearInterval(t);
  }, [dir]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === "ArrowRight" || e.key === "d") setDir(1); if (e.key === "ArrowLeft" || e.key === "a") setDir(-1); };
    const up = () => setDir(0);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  const escolher = (verso: string) => { setVersos([...versos, verso]); setEscolhendo(null); };

  return (
    <PageLayout seo={{ title: "A Travessia — jogo | PADH", description: "O Doutor Poesia conduz você andando pelo cenário. Colete versos e receba seu poema.", path: "/travessia-jogo" }} currentPage="Travessia">
      <div className="container mx-auto px-4 py-10 max-w-3xl space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading font-bold">A Travessia</h1>
          <p className="text-muted-foreground">A pessoa não joga para vencer. Ela caminha para perceber.</p>
        </div>
        <div className="relative h-[58vh] rounded-3xl overflow-hidden border border-primary/25 select-none">
          <img src={FASES[cenario].img} alt={FASES[cenario].nome} className="absolute inset-0 w-[120%] h-full object-cover" style={{ transform: `translateX(${-x * 0.15}%)` }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />
          {FASES.map((_, i) => versos.length <= i && (
            <div key={i} className="absolute bottom-[30%] text-3xl text-amber-300 animate-bounce" style={{ left: `${i * 20 + 13}%` }}>✦</div>
          ))}
          <img src={`/imagens/doutor-andando-${quadro}.png`} alt="Doutor Poesia 3D andando"
            className="absolute bottom-[6%] w-28 md:w-36 drop-shadow-2xl"
            style={{ left: `${x}%`, transform: `translateX(-50%) scaleX(${dir < 0 ? -1 : 1})` }} />
          <div className="absolute top-3 left-3 right-3 h-2 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full bg-amber-300 transition-all" style={{ width: `${x}%` }} />
          </div>
          <div className="absolute top-7 left-1/2 -translate-x-1/2 w-[88%] max-w-md rounded-2xl bg-white/95 text-purple-950 px-4 py-3 text-center shadow-xl">
            <p className="text-xs uppercase tracking-widest font-bold text-purple-700">Doutor Poesia · {FASES[cenario].nome}</p>
            <p className="font-heading">{FASES[cenario].fala}</p>
          </div>
          {escolhendo !== null && (
            <div className="absolute inset-x-3 bottom-3 rounded-3xl bg-purple-950/95 border border-amber-300/40 p-5 space-y-3">
              <p className="text-center font-heading text-lg text-amber-100">{FASES[escolhendo].pergunta}</p>
              {FASES[escolhendo].opcoes.map(([rotulo, verso]) => (
                <Button key={rotulo} variant="secondary" className="w-full h-auto py-3 whitespace-normal" onClick={() => escolher(verso)}>{rotulo}</Button>
              ))}
            </div>
          )}
        </div>
        {versos.length > 0 && !fim && (
          <div className="rounded-3xl border border-primary/20 bg-card/60 p-5 space-y-1 text-center font-heading text-lg">
            {versos.map((v) => <p key={v}>{v}</p>)}
          </div>
        )}
        {!fim ? (
          <div className="grid grid-cols-2 gap-3">
            <Button className="h-16 text-lg touch-none" onPointerDown={() => setDir(-1)} onPointerUp={() => setDir(0)} onPointerLeave={() => setDir(0)}>← Voltar</Button>
            <Button className="h-16 text-lg touch-none" onPointerDown={() => setDir(1)} onPointerUp={() => setDir(0)} onPointerLeave={() => setDir(0)}>Andar →</Button>
          </div>
        ) : (
          <div className="space-y-4 text-center rounded-3xl border border-primary/30 bg-card/60 p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Seu poema da travessia</p>
            <div className="space-y-2 font-heading text-xl">{versos.map((v) => <p key={v}>{v}</p>)}
              <p>E sigo, não porque todas as respostas chegaram, mas porque posso continuar fazendo perguntas.</p></div>
            <Button asChild className="w-full"><Link to="/viver/comecar">Continuar no Viver</Link></Button>
            <Button variant="outline" className="w-full" onClick={() => { setX(4); setVersos([]); }}>Atravessar de novo</Button>
          </div>
        )}
        <p className="text-center text-sm text-muted-foreground">Leitura simbólica, sem diagnóstico nem promessa de cura. Você pode sair quando quiser.</p>
      </div>
    </PageLayout>
  );
};
export default TravessiaJogo;
