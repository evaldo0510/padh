import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Volume2, Square } from "lucide-react";

// Botão Ouvir em todo o PADH (Evaldo, 2026-12-18): um toque e a página
// é lida em voz natural do aparelho, frase a frase, sem voz de robô.
export default function ListenButton() {
  const [speaking, setSpeaking] = useState(false);
  const utterances = useRef<SpeechSynthesisUtterance[]>([]);
  const location = useLocation();

  useEffect(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [location.pathname]);

  const stop = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const listen = () => {
    if (speaking) return stop();
    const selected = window.getSelection()?.toString().trim() ?? "";
    const main = document.querySelector("main")?.innerText ?? document.body.innerText;
    const text = (selected.length > 20 ? selected : main).replace(/\s+/g, " ").slice(0, 6000);
    const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => v.lang.startsWith("pt") && /natural|premium|enhanced|luciana|francisca|antonio/i.test(v.name)) ??
      voices.find((v) => v.lang === "pt-BR") ??
      voices.find((v) => v.lang.startsWith("pt"));
    utterances.current = sentences.map((sentence) => {
      const utterance = new SpeechSynthesisUtterance(sentence.trim());
      utterance.lang = "pt-BR";
      if (voice) utterance.voice = voice;
      utterance.rate = 0.98;
      return utterance;
    });
    const last = utterances.current[utterances.current.length - 1];
    if (last) last.onend = () => setSpeaking(false);
    setSpeaking(true);
    utterances.current.forEach((utterance) => window.speechSynthesis.speak(utterance));
  };

  return (
    <button
      type="button"
      onClick={listen}
      aria-label={speaking ? "Parar a leitura" : "Ouvir esta página"}
      className="fixed bottom-28 left-4 z-[90] flex items-center gap-2 rounded-full border border-primary/40 bg-background/90 px-4 py-2 text-sm font-medium text-foreground shadow-lg backdrop-blur transition hover:bg-background"
    >
      {speaking ? <Square className="h-4 w-4 text-primary" /> : <Volume2 className="h-4 w-4 text-primary" />}
      {speaking ? "Parar" : "Ouvir"}
    </button>
  );
}
