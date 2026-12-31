import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const FASES = [
  { simbolo: "A Porta", imagem: "/imagens/prisao-interior.webp", pergunta: "Você está diante de uma porta entreaberta. O que sente?", opcoes: [
    ["Medo do que há fora", "Mesmo com medo, minha mão já toca a maçaneta."],
    ["Cansaço de ficar dentro", "Cansado de dentro, eu escolho o ar de fora."],
    ["Curiosidade pela luz", "A luz que vaza me chama pelo nome."]] },
  { simbolo: "O Espelho", imagem: "/imagens/poemadiagnostico-abertura.webp", pergunta: "No espelho, o que você vê primeiro?", opcoes: [
    ["Um rosto cansado", "Vejo o cansaço, e não me condeno por ele."],
    ["Alguém que eu fui", "Quem eu fui me olha sem me prender."],
    ["Alguém que posso ser", "Quem posso ser já respira em mim."]] },
  { simbolo: "A Pedra", imagem: "/imagens/verso-gatilho.webp", pergunta: "Uma pedra pesa na sua mão. O que faz com ela?", opcoes: [
    ["Solto no rio", "Solto a pedra e o rio leva o que não é meu."],
    ["Guardo como lembrança", "Guardo a pedra como prova de que atravessei."],
    ["Planto no caminho", "Planto a pedra e dela nasce um marco."]] },
  { simbolo: "A Escada", imagem: "/imagens/planos.webp", pergunta: "A escada sobe na luz. Qual é o seu passo?", opcoes: [
    ["Um degrau de cada vez", "Um degrau por dia já é subida."],
    ["Paro para respirar", "Paro, respiro, e o caminho espera por mim."],
    ["Subo cantando", "Subo cantando baixo, para não assustar a esperança."]] },
  { simbolo: "O Silêncio", imagem: "/imagens/ritual-silencio.webp", pergunta: "No alto, só silêncio e vela acesa. O que fica?", opcoes: [
    ["Paz", "E no silêncio, a paz assina meu nome."],
    ["Uma palavra nova", "Uma palavra nova nasce onde doía."],
    ["Gratidão", "Agradeço até a prisão: ela me ensinou a porta."]] },
];

const Travessia: React.FC = () => {
  const [fase, setFase] = useState(0);
  const [versos, setVersos] = useState<string[]>([]);
  const [respirando, setRespirando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  useEffect(() => {
    if (!respirando) return;
    setSegundos(0);
    const t = setInterval(() => setSegundos((v) => v + 1), 1000);
    const fim = setTimeout(() => { setRespirando(false); setFase((f) => f + 1); }, 8000);
    return () => { clearInterval(t); clearTimeout(fim); };
  }, [respirando]);
  const fim = fase >= FASES.length;
  return (
    <PageLayout seo={{ title: "A Travessia — jogo que ajuda | PADH", description: "Cinco símbolos, cinco escolhas, um poema seu no fim. Leitura simbólica da PCH.", path: "/travessia" }} currentPage="Travessia">
      <div className="container mx-auto px-6 py-14 max-w-2xl space-y-8">
        <div className="text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Jogo que ajuda</p>
          <h1 className="text-4xl font-heading font-bold">A Travessia</h1>
          <p className="text-muted-foreground">Cinco símbolos, cinco escolhas. No fim, o poema é seu. Sem pontos, sem pressa — você pode sair quando quiser.</p>
        </div>
        <div className="h-2 rounded-full bg-primary/15 overflow-hidden"><motion.div className="h-full bg-primary" animate={{ width: `${(fase / FASES.length) * 100}%` }} transition={{ duration: 0.6 }} /></div>
        {respirando ? (
          <Card className="border-primary/20"><CardContent className="p-10 flex flex-col items-center gap-6">
            <motion.div className="w-36 h-36 rounded-full bg-primary/25 border-2 border-primary flex items-center justify-center font-heading text-lg"
              animate={{ scale: [1, 1.35, 1] }} transition={{ duration: 8, ease: "easeInOut" }}>
              {segundos < 4 ? "Inspira" : "Solta"}
            </motion.div>
            <p className="text-muted-foreground text-center">Respira com o círculo. O verso já está guardado.</p>
          </CardContent></Card>
        ) : !fim ? (
          <AnimatePresence mode="wait"><motion.div key={fase} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.45 }}>
          <Card className="border-primary/20 overflow-hidden">
            <motion.img src={FASES[fase].imagem} alt={FASES[fase].simbolo} className="w-full h-64 object-cover" loading="lazy" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.5 }} />
            <CardContent className="p-6 space-y-5">
              <p className="text-sm text-muted-foreground">Fase {fase + 1} de {FASES.length} · {FASES[fase].simbolo}</p>
              <h2 className="text-2xl font-heading font-semibold">{FASES[fase].pergunta}</h2>
              <div className="grid gap-3">
                {FASES[fase].opcoes.map(([rotulo, verso]) => (
                  <Button key={rotulo} variant="outline" className="justify-start h-auto py-4 text-left whitespace-normal"
                    onClick={() => { setVersos([...versos, verso]); setRespirando(true); }}>{rotulo}</Button>
                ))}
              </div>
            </CardContent>
          </Card>
          </motion.div></AnimatePresence>
        ) : (
          <Card className="border-primary/30">
            <CardContent className="p-8 space-y-6 text-center">
              <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Seu poema da travessia</p>
              <div className="space-y-2 font-heading text-xl leading-relaxed">
                {versos.map((v) => <p key={v}>{v}</p>)}
              </div>
              <p className="text-sm text-muted-foreground">Leitura simbólica, não diagnóstico. Se a dor pesar, procure ajuda humana — e conte com o Doutor Poesia aqui no PADH.</p>
              <div className="grid gap-3">
                <Button asChild><Link to="/viver/comecar">Continuar no Viver</Link></Button>
                <Button variant="outline" onClick={() => { setFase(0); setVersos([]); }}>Atravessar de novo</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </PageLayout>
  );
};
export default Travessia;
