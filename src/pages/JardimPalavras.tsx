import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";

const FLORES = [
  { dura: "“Eu não consigo.”", fala: "Toda palavra dura já foi uma flor com sede.", opcoes: [["Estou aprendendo", "Planto: estou aprendendo, um dia de cada vez."], ["Consigo um passo", "Planto: consigo um passo, e ele conta."]] },
  { dura: "“É tarde demais.”", fala: "O jardim não olha o relógio. Olha a estação.", opcoes: [["Ainda há estação", "Planto: ainda há estação para mim."], ["Começo de onde estou", "Planto: começo de onde estou."]] },
  { dura: "“Ninguém me vê.”", fala: "Flor escondida também perfuma.", opcoes: [["Eu me vejo", "Planto: eu me vejo, e isso me basta para florescer."], ["Minha presença importa", "Planto: minha presença importa."]] },
  { dura: "“Tenho que ser forte sempre.”", fala: "Até a árvore descansa no inverno.", opcoes: [["Posso descansar", "Planto: posso descansar sem desistir."], ["Pedir ajuda também é força", "Planto: pedir ajuda também é força."]] },
  { dura: "“Não mereço.”", fala: "A chuva não escolhe a flor. Ela rega.", opcoes: [["Eu mereço cuidado", "Planto: eu mereço cuidado."], ["Recebo com gratidão", "Planto: recebo a vida com gratidão."]] },
];

const JardimPalavras: React.FC = () => {
  const [x, setX] = useState(4);
  const [dir, setDir] = useState(0);
  const [quadro, setQuadro] = useState(2);
  const [plantadas, setPlantadas] = useState<string[]>([]);
  const [escolhendo, setEscolhendo] = useState<number | null>(null);
  const raf = useRef<number>();
  const fim = plantadas.length === 5 && x >= 94;

  useEffect(() => {
    if (!dir || escolhendo !== null || fim) return;
    const passo = () => { setX((v) => Math.max(2, Math.min(96, v + dir * 0.25))); raf.current = requestAnimationFrame(passo); };
    raf.current = requestAnimationFrame(passo);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [dir, escolhendo, fim]);

  useEffect(() => {
    if (!dir) { setQuadro(2); return; }
    const t = setInterval(() => setQuadro((q) => q % 4 + 1), 160);
    return () => clearInterval(t);
  }, [dir]);

  useEffect(() => {
    const i = Math.floor(x / 20);
    if (i < 5 && x > i * 20 + 13 && plantadas.length === i && escolhendo === null) { setEscolhendo(i); setDir(0); }
  }, [x, plantadas, escolhendo]);

  return (
    <PageLayout seo={{ title: "O Jardim das Palavras — jogo | PADH", description: "O Doutor Poesia conduz você pelo jardim: troque a palavra dura por uma acolhedora e veja florescer.", path: "/jardim-das-palavras" }} currentPage="Jardim">
      <div className="container mx-auto px-4 py-10 max-w-3xl space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading font-bold">O Jardim das Palavras</h1>
          <p className="text-muted-foreground">Como você conversa consigo? Caminhe e plante palavras novas.</p>
        </div>
        <div className="relative h-[58vh] rounded-3xl overflow-hidden border border-primary/25 select-none bg-gradient-to-b from-purple-950 via-purple-900 to-emerald-950">
          <div className="absolute bottom-0 inset-x-0 h-[22%] bg-emerald-900/70" />
          {FLORES.map((f, i) => (
            <div key={f.dura} className="absolute bottom-[16%] text-center" style={{ left: `${i * 20 + 11}%` }}>
              <div className={`text-5xl transition-all duration-700 ${plantadas.length > i ? "scale-125" : "grayscale opacity-50 animate-pulse"}`}>🌸</div>
            </div>
          ))}
          <img src={`/imagens/doutor-andando-${quadro}.png`} alt="Doutor Poesia andando no jardim"
            className="absolute bottom-[5%] w-28 md:w-36 drop-shadow-2xl"
            style={{ left: `${x}%`, transform: `translateX(-50%) scaleX(${dir < 0 ? -1 : 1})` }} />
          <div className="absolute top-3 left-3 right-3 h-2 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full bg-amber-300 transition-all" style={{ width: `${x}%` }} />
          </div>
          <div className="absolute top-7 left-1/2 -translate-x-1/2 w-[88%] max-w-md rounded-2xl bg-white/95 text-purple-950 px-4 py-3 text-center shadow-xl">
            <p className="text-xs uppercase tracking-widest font-bold text-purple-700">Doutor Poesia · {plantadas.length} de 5 flores</p>
            <p className="font-heading">{escolhendo !== null ? FLORES[escolhendo].fala : "Vem comigo pelo jardim. Cada flor guarda uma palavra."}</p>
          </div>
          {escolhendo !== null && (
            <div className="absolute inset-x-3 bottom-3 rounded-3xl bg-purple-950/95 border border-amber-300/40 p-5 space-y-3">
              <p className="text-center font-heading text-lg text-amber-100">A flor apagada diz: {FLORES[escolhendo].dura}<br />Qual palavra você planta no lugar?</p>
              {FLORES[escolhendo].opcoes.map(([rotulo, verso]) => (
                <Button key={rotulo} variant="secondary" className="w-full h-auto py-3 whitespace-normal"
                  onClick={() => { setPlantadas([...plantadas, verso]); setEscolhendo(null); }}>{rotulo}</Button>
              ))}
            </div>
          )}
        </div>
        {plantadas.length > 0 && !fim && (
          <div className="rounded-3xl border border-primary/20 bg-card/60 p-5 space-y-1 text-center font-heading text-lg">
            {plantadas.map((v) => <p key={v}>🌸 {v}</p>)}
          </div>
        )}
        {!fim ? (
          <div className="grid grid-cols-2 gap-3">
            <Button className="h-16 text-lg touch-none" onPointerDown={() => setDir(-1)} onPointerUp={() => setDir(0)} onPointerLeave={() => setDir(0)}>← Voltar</Button>
            <Button className="h-16 text-lg touch-none" onPointerDown={() => setDir(1)} onPointerUp={() => setDir(0)} onPointerLeave={() => setDir(0)}>Andar →</Button>
          </div>
        ) : (
          <div className="space-y-4 text-center rounded-3xl border border-primary/30 bg-card/60 p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Seu poema-jardim</p>
            <div className="space-y-2 font-heading text-xl">{plantadas.map((v) => <p key={v}>{v}</p>)}
              <p>E o jardim floresce na palavra que eu escolho dizer a mim.</p></div>
            <Button asChild className="w-full"><Link to="/travessia-jogo">Jogar A Travessia</Link></Button>
            <Button variant="outline" className="w-full" onClick={() => { setX(4); setPlantadas([]); }}>Plantar de novo</Button>
          </div>
        )}
        <p className="text-center text-sm text-muted-foreground">Leitura simbólica, sem diagnóstico nem promessa de cura. Você pode sair quando quiser.</p>
      </div>
    </PageLayout>
  );
};
export default JardimPalavras;
