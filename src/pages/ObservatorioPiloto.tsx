import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";

const ObservatorioPiloto: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [etapa, setEtapa] = useState("chegar");
  const [verso, setVerso] = useState("");

  useEffect(() => {
    let game: any;
    (async () => {
      const Phaser = (await import("phaser")).default;
      class Cena extends Phaser.Scene {
        detalhes = 0;
        create() {
          const { width, height } = this.scale;
          this.cameras.main.setBackgroundColor("#120826");
          // estrelas do laboratório
          for (let i = 0; i < 90; i++) {
            const s = this.add.circle(Phaser.Math.Between(0, width), Phaser.Math.Between(0, height * 0.8), Phaser.Math.Between(1, 3), 0xd8ad54, 0.5);
            this.tweens.add({ targets: s, alpha: 0.1, duration: Phaser.Math.Between(900, 2200), yoyo: true, repeat: -1 });
          }
          this.add.rectangle(width / 2, height - 30, width, 60, 0x24104a);
          // Doutor Poesia andando
          const frames = [1, 2, 3, 4].map((i) => `doutor${i}`);
          frames.forEach((f, i) => this.load.image(f, `/imagens/doutor-andando-${i + 1}.png`));
          this.load.once("complete", () => {
            this.anims.create({ key: "andar", frames: frames.map((f) => ({ key: f })), frameRate: 6, repeat: -1 });
            const doutor = this.add.sprite(width * 0.18, height - 110, "doutor2").setScale(0.32);
            doutor.play("andar");
            this.tweens.add({ targets: doutor, x: width * 0.55, duration: 4200, ease: "Sine.easeInOut", onComplete: () => { doutor.stop(); doutor.setTexture("doutor2"); } });
          });
          this.load.start();
          // 3 detalhes luminosos para tocar (Atenção)
          const pos = [[0.25, 0.3], [0.6, 0.22], [0.82, 0.42]];
          pos.forEach(([px, py]) => {
            const halo = this.add.circle(width * px, height * py, 26, 0xd8ad54, 0.25);
            const ponto = this.add.circle(width * px, height * py, 10, 0xffe9b0, 1).setInteractive({ useHandCursor: true });
            this.tweens.add({ targets: halo, scale: 1.5, alpha: 0.05, duration: 1100, yoyo: true, repeat: -1 });
            ponto.once("pointerdown", () => {
              ponto.setFillStyle(0xffffff); halo.setFillStyle(0xffe9b0, 0.6);
              this.cameras.main.flash(180, 216, 173, 84);
              this.detalhes++;
              if (this.detalhes === 3) {
                this.cameras.main.setBackgroundColor("#2b1454");
                window.dispatchEvent(new CustomEvent("observatorio-completo"));
              }
            });
          });
        }
      }
      game = new Phaser.Game({ type: Phaser.AUTO, parent: ref.current!, width: ref.current!.clientWidth, height: 460, scene: Cena, transparent: false });
    })();
    const fim = () => setEtapa("registrar");
    window.addEventListener("observatorio-completo", fim);
    return () => { window.removeEventListener("observatorio-completo", fim); game?.destroy(true); };
  }, []);

  return (
    <PageLayout seo={{ title: "Laboratório Cerebral — Observatório | PADH", description: "Fase piloto: atenção, detalhes luminosos e o Doutor Poesia conduzindo.", path: "/observatorio" }} currentPage="Laboratório">
      <div className="container mx-auto px-4 py-10 max-w-3xl space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-heading font-bold">O Observatório</h1>
          <p className="text-muted-foreground">Laboratório Cerebral · Atenção · fase piloto</p>
        </div>
        <div className="rounded-2xl bg-white/95 text-purple-950 px-4 py-3 text-center shadow">
          <p className="text-xs uppercase tracking-widest font-bold text-purple-700">Doutor Poesia · {etapa === "chegar" ? "Chegar e Escutar" : etapa === "registrar" ? "Registrar" : "Silenciar"}</p>
          <p className="font-heading">{etapa === "chegar" ? "Antes de procurar respostas, aprenda a observar. Toque nos 3 detalhes luminosos." : etapa === "registrar" ? "Você percebeu. Qual verso guarda esse momento?" : "Respira. O laboratório acendeu porque você prestou atenção."}</p>
        </div>
        <div ref={ref} className="rounded-3xl overflow-hidden border border-primary/25" />
        {etapa === "registrar" && (
          <div className="space-y-3">
            {["Observei o mundo e encontrei detalhes.", "Minha atenção volta, e eu volto com ela."].map((v) => (
              <Button key={v} variant="secondary" className="w-full h-auto py-3 whitespace-normal" onClick={() => { setVerso(v); setEtapa("silenciar"); }}>{v}</Button>
            ))}
          </div>
        )}
        {etapa === "silenciar" && (
          <div className="space-y-4 text-center rounded-3xl border border-primary/30 bg-card/60 p-8">
            <p className="font-heading text-2xl">{verso}</p>
            <p className="text-muted-foreground">Isso foi só a primeira dimensão. Dentro do PADH, a jornada continua.</p>
            <Button asChild className="w-full"><Link to="/viver/comecar">Continuar no Viver</Link></Button>
          </div>
        )}
      </div>
    </PageLayout>
  );
};
export default ObservatorioPiloto;
