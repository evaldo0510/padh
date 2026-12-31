import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";

const VERSOS = [
  "Mesmo com medo, minha mão toca a maçaneta.",
  "Vejo o cansaço e não me condeno por ele.",
  "Solto a pedra e o rio leva o que não é meu.",
  "Um degrau por dia já é subida.",
  "E no silêncio, a paz assina meu nome.",
];
const CENARIOS = ["/imagens/prisao-interior.webp","/imagens/poemadiagnostico-abertura.webp","/imagens/verso-gatilho.webp","/imagens/planos.webp","/imagens/ritual-silencio.webp"];

const TravessiaJogo: React.FC = () => {
  const [x, setX] = useState(4);
  const [andando, setAndando] = useState(false);
  const [coletados, setColetados] = useState<number[]>([]);
  const raf = useRef<number>();
  const cenario = Math.min(4, Math.floor(x / 20));
  const fim = x >= 96;

  useEffect(() => {
    if (!andando || fim) return;
    const passo = () => { setX((v) => Math.min(96, v + 0.22)); raf.current = requestAnimationFrame(passo); };
    raf.current = requestAnimationFrame(passo);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [andando, fim]);

  useEffect(() => {
    const i = Math.floor(x / 20);
    if (i < 5 && x > i * 20 + 12 && !coletados.includes(i)) setColetados([...coletados, i]);
  }, [x, coletados]);

  return (
    <PageLayout seo={{ title: "A Travessia — jogo | PADH", description: "Ande pelo cenário, colete os versos e atravesse.", path: "/travessia-jogo" }} currentPage="Travessia">
      <div className="container mx-auto px-4 py-10 max-w-3xl space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading font-bold">A Travessia</h1>
          <p className="text-muted-foreground">Segure o botão para andar. Colete os 5 versos e chegue à luz.</p>
        </div>
        <div className="relative h-[55vh] rounded-3xl overflow-hidden border border-primary/25 select-none">
          <img src={CENARIOS[cenario]} alt="" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
          {VERSOS.map((_, i) => !coletados.includes(i) && (
            <div key={i} className="absolute bottom-[26%] text-3xl animate-bounce" style={{ left: `${i * 20 + 13}%` }}>✦</div>
          ))}
          <img src="/imagens/doutor-poesia-personagem.webp" alt="Doutor Poesia andando"
            className={`absolute bottom-[8%] w-24 md:w-32 drop-shadow-2xl ${andando ? "animate-bounce" : ""}`}
            style={{ left: `${x}%`, transform: "translateX(-50%)" }} />
          <div className="absolute top-3 left-3 right-3 h-2 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full bg-amber-300 transition-all" style={{ width: `${x}%` }} />
          </div>
          <p className="absolute top-6 left-0 right-0 text-center text-white font-heading text-lg drop-shadow">{coletados.length} de 5 versos</p>
          <div className="absolute top-14 left-1/2 -translate-x-1/2 w-[86%] max-w-md rounded-2xl bg-white/95 text-purple-950 px-4 py-3 text-center shadow-xl">
            <p className="text-xs uppercase tracking-widest font-bold text-purple-700">Doutor Poesia</p>
            <p className="font-heading">{["Vem comigo. A porta já está entreaberta.","Olha no espelho sem medo. Eu estou aqui.","Solta a pedra. Você não precisa carregar tudo.","Um degrau de cada vez. Eu conto com você.","Chegamos ao silêncio. Respira. Você atravessou."][cenario]}</p>
          </div>
        </div>
        {coletados.length > 0 && (
          <div className="rounded-3xl border border-primary/20 bg-card/60 p-5 space-y-1 text-center font-heading text-lg">
            {coletados.map((i) => <p key={i}>{VERSOS[i]}</p>)}
          </div>
        )}
        {!fim ? (
          <Button className="w-full h-16 text-lg touch-none"
            onPointerDown={() => setAndando(true)} onPointerUp={() => setAndando(false)} onPointerLeave={() => setAndando(false)}>
            {andando ? "Andando…" : "Segure para andar →"}
          </Button>
        ) : (
          <div className="space-y-3 text-center">
            <p className="font-heading text-2xl">Você atravessou. O poema é seu.</p>
            <Button asChild className="w-full"><Link to="/viver/comecar">Continuar no Viver</Link></Button>
            <Button variant="outline" className="w-full" onClick={() => { setX(4); setColetados([]); }}>Jogar de novo</Button>
          </div>
        )}
      </div>
    </PageLayout>
  );
};
export default TravessiaJogo;
