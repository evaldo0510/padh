import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PATHS, type PortalId } from "./journey";

type Props = { id: PortalId; onComplete: () => void; onScene: (variant: number) => void };
const choiceStyle = "min-h-12 h-auto whitespace-normal justify-start text-left px-4 py-3 border-[#745d9c] bg-[#20143d] hover:bg-[#352653] hover:text-white";
const goldStyle = "min-h-12 h-auto whitespace-normal bg-[#f2c14e] text-[#211437] hover:bg-[#ffda78] font-semibold";
function Choice({ children, onClick, pressed }: { children: React.ReactNode; onClick: () => void; pressed?: boolean }) {
  return <Button type="button" variant="outline" aria-pressed={pressed} onClick={onClick} className={choiceStyle + (pressed ? " border-[#f2c14e] text-[#ffe3a0]" : "")}>{children}</Button>;
}
function Next({ onClick, disabled = false, children = "Continuar" }: { onClick: () => void; disabled?: boolean; children?: React.ReactNode }) {
  return <Button className={goldStyle} disabled={disabled} onClick={onClick}>{children}</Button>;
}
const words = ["portas", "fecham", "fora", "dentro"];
const associations = [
  { text: "A casa guardava o silêncio da tarde.", kind: "texto" },
  { text: "A casa me faz pensar nas férias da infância.", kind: "associação" },
  { text: "A frase menciona a tarde.", kind: "texto" },
  { text: "Talvez seja uma casa abandonada.", kind: "associação" },
] as const;
const gardens = [{ title: "Uma janela aberta", scene: "Luz de fim de tarde", desc: "Uma janela deixa entrar uma faixa de luz." }, { title: "Uma ponte pequena", scene: "Passagem sobre a água", desc: "Uma ponte aproxima margens sem apagar o rio." }, { title: "Um banco à sombra", scene: "Um lugar para pausar", desc: "Uma árvore oferece sombra e espaço para observar." }];
export default function PortalChallenge({ id, onComplete, onScene }: Props) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [branch, setBranch] = useState<number | null>(null);
  const [correct, setCorrect] = useState(false);
  const choose = (value: string, variant: number) => {
    setPicked(prev => [value, ...prev].slice(0, 2));
    onScene(variant);
  };
  if (id === "atencao") return <div className="space-y-4">
    <p className="text-sm text-[#cfc4e8]">Experimento 1 de 2 · Lanterna do foco</p>
    <h3 className="font-serif text-xl">{step === 0 ? "Toque em uma palavra que chamou sua atenção." : "Agora escolha outra palavra e releia os versos."}</h3>
    <div className="grid grid-cols-2 gap-3">{words.map((word, i) => <Choice key={word} pressed={picked[0] === word} onClick={() => { choose(word, i + 1); setFeedback("O foco agora está em “" + word + "”. Perceba se algo mudou na leitura."); }}>{word}</Choice>)}</div>
    <p className="min-h-12 font-serif text-[#ffe3a0]" aria-live="polite">{feedback || "Não há resposta certa."}</p>
    <Next disabled={!feedback} onClick={() => { if (step === 0) { setStep(1); setFeedback(""); } else onComplete(); }}>{step === 0 ? "Reler com outro foco" : "Concluir experimento"}</Next>
  </div>;
  if (id === "emocao") return <div className="space-y-4">
    <h3 className="font-serif text-xl">{step === 0 ? "Onde você percebe algo, se perceber?" : "Que palavra descreve o momento, se quiser?"}</h3>
    {step === 0 && <div className="mx-auto w-36 rounded-full border border-[#ec987e]/50 bg-[#ec987e]/10 p-5 text-center"><div className="mx-auto h-9 w-9 rounded-full border-2 border-[#ec987e]"/> <div className="mx-auto mt-2 h-20 w-14 rounded-t-full rounded-b-lg border-2 border-[#ec987e] flex items-center justify-center text-2xl">♡</div></div>}
    <div className="grid grid-cols-2 gap-2">{(step === 0 ? ["Cabeça", "Peito", "Mãos", "Nenhuma sensação"] : ["Tranquilidade", "Tensão", "Curiosidade", "Não quero nomear"]).map((value, i) => <Choice key={value} pressed={picked[0] === value} onClick={() => { choose(value, i + 1); setFeedback("Você pode apenas observar. Não é necessário mudar o que sente."); }}>{value}</Choice>)}</div>
    <p aria-live="polite" className="text-sm text-[#e4c5ba]">{feedback || "Sua resposta não será registrada."}</p>
    <Next onClick={() => { if (step === 0) { setStep(1); setFeedback(""); setPicked([]); } else onComplete(); }}>{step === 0 ? "Continuar, mesmo sem escolha" : "Concluir observação"}</Next>
  </div>;
  if (id === "memoria") {
    const card = associations[step];
    return <div className="space-y-4">
      <p className="text-sm text-[#cfc4e8]">Conexão {step + 1} de {associations.length}</p>
      <h3 className="font-serif text-xl">Isso está no texto ou é uma associação possível?</h3>
      <div className="rounded-xl border border-[#b7a2ef]/40 bg-[#b7a2ef]/10 p-5 text-center font-serif text-lg">“{card.text}”</div>
      <div className="grid grid-cols-2 gap-3">{["texto", "associação"].map(v => <Choice key={v} pressed={picked[0] === v} onClick={() => { choose(v, step + 1); const ok = v === card.kind; setCorrect(ok); setFeedback(ok ? "Isso mesmo! Observe a diferença entre o que foi escrito e o que acrescentamos." : "Releia: a associação acrescenta algo que não está explícito no verso."); }}>{v === "texto" ? "Pista do texto" : "Associação"}</Choice>)}</div>
      <p aria-live="polite" className="text-[#e2d3ff]">{feedback}</p>
      <Next disabled={!correct} onClick={() => { if (step === associations.length - 1) onComplete(); else { setStep(s => s + 1); setCorrect(false); setFeedback(""); setPicked([]); } }}>Próxima conexão</Next>
    </div>;
  }
  if (id === "imaginacao") return <div className="space-y-4">
    <h3 className="font-serif text-xl">Construa duas paisagens possíveis</h3>
    <p className="text-sm text-[#cfc4e8]">Escolha duas imagens distintas. Cada escolha altera o cenário. Uma possibilidade não é uma previsão.</p>
    <div className="grid gap-3">{gardens.map((v, i) => <Choice key={v.title} pressed={picked.includes(v.title)} onClick={() => { setPicked(prev => prev.includes(v.title) ? prev : [...prev, v.title].slice(-2)); onScene(i + 1); setFeedback(v.scene + " · " + v.desc); }}>{v.title} {picked.includes(v.title) ? "✓" : ""}</Choice>)}</div>
    <p aria-live="polite" className="rounded-xl bg-[#82d5ed]/10 p-4 text-[#d0f6ff]">{feedback || "Toque em uma imagem."}</p>
    <Next disabled={picked.length < 2} onClick={onComplete}>Guardar as possibilidades</Next>
  </div>;
  return <div className="space-y-4">
    <p className="text-sm text-[#cfc4e8]">Cena de aprendizagem · Uma mensagem sem resposta</p>
    {step === 0 ? <>
      <h3 className="font-serif text-xl">Qual frase descreve somente o fato?</h3>
      <div className="grid gap-3">{["Enviei uma mensagem e ainda não recebi resposta.", "A pessoa não se importa comigo.", "Ela está certamente ocupada."].map((v, i) => <Choice key={v} pressed={picked[0] === v} onClick={() => { choose(v, i + 1); setCorrect(i === 0); setFeedback(i === 0 ? "Fato: não houve resposta até agora. O motivo permanece desconhecido." : "Essa é uma hipótese sobre a intenção ou situação da pessoa, não um fato observado."); }}>{v}</Choice>)}</div>
      <p aria-live="polite" className="text-[#cdebd2]">{feedback}</p>
      <Next disabled={!correct} onClick={() => { setStep(1); setFeedback(""); }}>Ver caminhos possíveis</Next>
    </> : <>
      <h3 className="font-serif text-xl">Qual caminho você quer experimentar?</h3>
      <p className="text-sm text-[#cfc4e8]">Os dois são possíveis. Nenhum vale mais pontos que o outro.</p>
      <div className="grid gap-3">{PATHS.map((v, i) => <Choice key={v.id} pressed={branch === i} onClick={() => { setBranch(i); onScene(i + 1); }}>{v.label}</Choice>)}</div>
      {branch !== null && <div className="rounded-xl border border-[#a7e5b0]/30 bg-[#a7e5b0]/10 p-4" aria-live="polite"><h4 className="font-semibold text-[#d1f5d7]">{PATHS[branch].scene}</h4><p className="mt-2 text-sm">{PATHS[branch].description}</p></div>}
      <Next disabled={branch === null} onClick={onComplete}>Seguir com meu caminho</Next>
    </>}
  </div>;
}
