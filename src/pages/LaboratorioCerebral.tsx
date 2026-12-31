import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";

const FLORES = [
  { dura: "Atenção — O Observatório", fala: "Antes de procurar respostas, aprenda a observar. O que muda o caminho é o pequeno detalhe.", opcoes: [["Observo um detalhe", "Observei o mundo e encontrei detalhes."], ["Volto minha atenção", "Minha atenção volta, e eu volto com ela."]] },
  { dura: "Emoção e Corpo — Câmara das Sensações", fala: "Nem tudo que sentimos chega em forma de palavra. Observe, respire, procure um nome possível.", opcoes: [["Dou nome ao que sinto", "Dei nome ao que meu silêncio sentia."], ["Escuto meu corpo", "Meu corpo fala, e eu aprendo a escutar."]] },
  { dura: "Memória e Associação — Galeria das Conexões", fala: "Nem tudo que passou precisa ser revivido. Às vezes basta perceber a conexão que ficou.", opcoes: [["Percebo a conexão", "Nas lembranças, encontrei novas conexões."], ["Guardo o significado", "Guardo o significado, solto o peso."]] },
  { dura: "Imaginação — Jardim das Possibilidades", fala: "A imaginação pode abrir uma janela para aquilo que ainda pode ser construído.", opcoes: [["Imagino uma possibilidade", "Na imaginação, plantei outras possibilidades."], ["Abro uma janela nova", "Abri uma janela onde havia parede."]] },
  { dura: "Interpretação e Escolha — Sala dos Caminhos", fala: "Entre o que acontece e o que fazemos, existe um espaço para observar e escolher.", opcoes: [["Escolho meu caminho", "Diante dos caminhos, descobri que escolher também é construir."], ["Reinterpreto a situação", "A mesma porta, um novo olhar."]] },
];

const LaboratorioCerebral: React.FC = () => {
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
    <PageLayout seo={{ title: "Laboratório Cerebral — jogo | PADH", description: "Experiência interativa do Mapa Cerebral do Leitor Poético: atenção, emoção, memória, imaginação e escolha, com hipnose poética PCH.", path: "/laboratorio-cerebral" }} currentPage="Jardim">
      <div className="container mx-auto px-4 py-10 max-w-3xl space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading font-bold">Laboratório Cerebral</h1>
          <p className="text-muted-foreground">Cinco dimensões. Um universo dentro de você.</p>
        </div>
        <div className="relative h-[58vh] rounded-3xl overflow-hidden border border-primary/25 select-none bg-gradient-to-b from-purple-950 via-purple-900 to-emerald-950">
          <div className="absolute bottom-0 inset-x-0 h-[22%] bg-emerald-900/70" />
          {FLORES.map((f, i) => (
            <div key={f.dura} className="absolute bottom-[16%] text-center" style={{ left: `${i * 20 + 11}%` }}>
              <div className={`text-5xl transition-all duration-700 ${plantadas.length > i ? "scale-125" : "grayscale opacity-50 animate-pulse"}`}>🧠</div>
            </div>
          ))}
          <img src={`/imagens/doutor-andando-${quadro}.png`} alt="Doutor Poesia andando no laboratório cerebral"
            className="absolute bottom-[5%] w-28 md:w-36 drop-shadow-2xl"
            style={{ left: `${x}%`, transform: `translateX(-50%) scaleX(${dir < 0 ? -1 : 1})` }} />
          <div className="absolute top-3 left-3 right-3 h-2 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full bg-amber-300 transition-all" style={{ width: `${x}%` }} />
          </div>
          <div className="absolute top-7 left-1/2 -translate-x-1/2 w-[88%] max-w-md rounded-2xl bg-white/95 text-purple-950 px-4 py-3 text-center shadow-xl">
            <p className="text-xs uppercase tracking-widest font-bold text-purple-700">Doutor Poesia · {plantadas.length} de 5 dimensões</p>
            <p className="font-heading">{escolhendo !== null ? FLORES[escolhendo].fala : "Bem-vindo ao laboratório. Vamos observar como as respostas nascem dentro de você."}</p>
          </div>
          {escolhendo !== null && (
            <div className="absolute inset-x-3 bottom-3 rounded-3xl bg-purple-950/95 border border-amber-300/40 p-5 space-y-3">
              <p className="text-center font-heading text-lg text-amber-100">{FLORES[escolhendo].dura}<br />O que você experimenta aqui?</p>
              {FLORES[escolhendo].opcoes.map(([rotulo, verso]) => (
                <Button key={rotulo} variant="secondary" className="w-full h-auto py-3 whitespace-normal"
                  onClick={() => { setPlantadas([...plantadas, verso]); setEscolhendo(null); }}>{rotulo}</Button>
              ))}
            </div>
          )}
        </div>
        {plantadas.length > 0 && !fim && (
          <div className="rounded-3xl border border-primary/20 bg-card/60 p-5 space-y-1 text-center font-heading text-lg">
            {plantadas.map((v) => <p key={v}>🧠 {v}</p>)}
          </div>
        )}
        {!fim ? (
          <div className="grid grid-cols-2 gap-3">
            <Button className="h-16 text-lg touch-none" onPointerDown={() => setDir(-1)} onPointerUp={() => setDir(0)} onPointerLeave={() => setDir(0)}>← Voltar</Button>
            <Button className="h-16 text-lg touch-none" onPointerDown={() => setDir(1)} onPointerUp={() => setDir(0)} onPointerLeave={() => setDir(0)}>Andar →</Button>
          </div>
        ) : (
          <div className="space-y-4 text-center rounded-3xl border border-primary/30 bg-card/60 p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Mapa da Minha Jornada</p>
            <div className="space-y-2 font-heading text-xl">{plantadas.map((v) => <p key={v}>{v}</p>)}
              <p>O mapa não é o território. É um convite para continuar explorando.</p></div>
            <Button asChild className="w-full"><Link to="/travessia-jogo">Jogar A Travessia</Link></Button>
            <Button variant="outline" className="w-full" onClick={() => { setX(4); setPlantadas([]); }}>Explorar de novo</Button>
          </div>
        )}
        <p className="text-center text-sm text-muted-foreground">Leitura simbólica, sem diagnóstico nem promessa de cura. Você pode sair quando quiser.</p>
      </div>
    </PageLayout>
  );
};
export default LaboratorioCerebral;
