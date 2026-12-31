import { useLayoutEffect, useRef } from "react";
import { Mic, Volume2, MessageCircle, Square } from "lucide-react";
import { type GameContext, invokeGameAction, registerGame, unregisterGame, useGameJarvis } from "./gameBridge";
import "./game-jarvis.css";

const LABELS = { idle: "Pronto para conversar", listening: "Ouvindo…", thinking: "Preparando resposta…", speaking: "Falando…", "needs-play": "Toque em Reproduzir no painel", error: "Confira a mensagem no painel" };
export default function GameJarvisControls({ context, paused = false }: { context: GameContext; paused?: boolean }) {
  const owner = useRef(Symbol("game-jarvis"));
  const { status } = useGameJarvis();
  const key = JSON.stringify(context);
  // Synchronize before paint; update only if visible authored content changes.
  useLayoutEffect(() => { registerGame(owner.current, JSON.parse(key) as GameContext, paused); }, [key, paused]);
  useLayoutEffect(() => { const id = owner.current; return () => unregisterGame(id); }, []);
  return <section className="gj-controls" data-jarvis-controls aria-label="Doutor Poesia: voz e conversa">
    <div className="gj-identity"><img src="/imagens/doutor-poesia-personagem.webp" alt="" width={48} height={48}/><div><strong>Doutor Poesia</strong><small>{context.roomTitle} · {context.stageTitle}</small><small role="status">{paused ? "Experiência pausada" : LABELS[status]}</small></div></div>
    <div className="gj-actions">
      <button type="button" disabled={paused} onClick={()=>invokeGameAction("talk")}><Mic size={17} aria-hidden="true"/> Conversar</button>
      <button type="button" disabled={paused || !context.text.trim()} onClick={()=>invokeGameAction("read")}><Volume2 size={17} aria-hidden="true"/> Ouvir esta etapa</button>
      <button type="button" disabled={paused} onClick={()=>invokeGameAction("explain")}><MessageCircle size={17} aria-hidden="true"/> Explicar</button>
      <button type="button" onClick={()=>invokeGameAction("stop")}><Square size={16} aria-hidden="true"/> Parar</button>
    </div>
    <p>Microfone opcional. O que você disser ou enviar no chat vai ao assistente para responder; as reflexões do jogo não são enviadas automaticamente.</p>
  </section>;
}
