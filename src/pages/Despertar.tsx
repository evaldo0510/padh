import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import GameJarvisControls from "../components/jarvis/GameJarvisControls";

export default function Despertar() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [scene, setScene] = useState<{title: string; text: string} | null>(null);
  useEffect(() => {
    function receive(event: MessageEvent) {
      const data = event.data;
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow ||
        data?.type !== "padh-despertar" || typeof data.title !== "string" ||
        typeof data.text !== "string" || data.text.length > 1800 || data.title.length > 90) return;
      setScene({ title: data.title, text: data.text });
    }
    window.addEventListener("message", receive);
    frame.current?.contentWindow?.postMessage("padh-sync", location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  return <main style={{background:"#120d1e",minHeight:"100dvh",color:"#fff4da"}}>
    <nav className="flex flex-wrap justify-between p-3">
      <Link to="/padh-games">← PADH Games</Link>
      <Link to="/padh-games/batalha-interior">Batalha Interior</Link>
      <a href="#voz">Ouvir ou conversar ↓</a>
    </nav>
    <iframe title="A Batalha Invisível — O despertar" ref={frame} src="/despertar/index.html"
      style={{width:"100%",height:"82dvh",border:0}}/>
    <div id="voz">
      {/* Envelope de exploração já aceito pelo jarvis-chat. A cena está no texto. */}
      {scene && <GameJarvisControls context={{
        game:"batalha-interior", route:"/padh-games/batalha-invisivel",
        roomId:"hall", roomTitle:"O despertar", stage:"explore", stageTitle:scene.title,
        text:"A Batalha Invisível. O despertar. "+scene.text
      }}/>}
    </div>
  </main>;
}
