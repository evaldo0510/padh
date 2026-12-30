import React, { useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const PERGUNTAS = [
  { id: "sentimento", texto: "Como você está chegando hoje?", opcoes: ["Ansioso, mente acelerada", "Triste, sem força", "Confuso, sem direção", "Bem, quero aprofundar"] },
  { id: "corpo", texto: "Onde isso mora no seu corpo?", opcoes: ["Peito apertado", "Cabeça cheia", "Ombros pesados", "Corpo leve"] },
  { id: "desejo", texto: "O que você mais quer agora?", opcoes: ["Acalmar", "Entender o que sinto", "Soltar um peso antigo", "Criar um novo caminho"] },
];

const DESTINOS: Record<string, { titulo: string; desc: string; href: string }> = {
  "Ansioso, mente acelerada": { titulo: "Ritual do Silêncio", desc: "Primeiro acalmar o corpo, depois pensar. Comece pelo silêncio guiado.", href: "/ferramentas/ritual-silencio" },
  "Triste, sem força": { titulo: "Poemadiagnóstico", desc: "Deixe um poema escolher você e nomear o que está aí dentro.", href: "/ferramentas/poemadiagnostico" },
  "Confuso, sem direção": { titulo: "Caderno de Voz Interna", desc: "Escreva sem filtro por alguns minutos e ouça o que a sua voz interna diz.", href: "/ferramentas/caderno-voz-interna" },
  "Bem, quero aprofundar": { titulo: "Poema-Funil", desc: "Você está pronto para descer um nível: do sentimento ao símbolo.", href: "/ferramentas/poema-funil" },
};

const ViverComecar: React.FC = () => {
  const [passo, setPasso] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const fim = passo >= PERGUNTAS.length;
  const destino = DESTINOS[respostas.sentimento] ?? DESTINOS["Confuso, sem direção"];

  return (
    <PageLayout seo={{ title: "Começar o Viver — PADH", description: "Formulário inteligente que conduz você ao próximo passo da trilha Viver.", path: "/viver/comecar" }} currentPage="Viver">
      <div className="container mx-auto px-6 py-16 max-w-2xl space-y-8">
        <div className="space-y-3 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Trilha Viver · Chegar</p>
          <h1 className="text-4xl font-heading font-bold">Como você chega hoje?</h1>
          <p className="text-muted-foreground">Três perguntas rápidas. Suas respostas conduzem você ao próximo passo — sem cadastro, sem pressa.</p>
        </div>
        {!fim ? (
          <Card className="border-primary/20">
            <CardContent className="p-6 space-y-5">
              <p className="text-sm text-muted-foreground">Pergunta {passo + 1} de {PERGUNTAS.length}</p>
              <h2 className="text-2xl font-heading font-semibold">{PERGUNTAS[passo].texto}</h2>
              <div className="grid gap-3">
                {PERGUNTAS[passo].opcoes.map((op) => (
                  <Button key={op} variant="outline" className="justify-start h-auto py-4 text-left whitespace-normal"
                    onClick={() => { setRespostas({ ...respostas, [PERGUNTAS[passo].id]: op }); setPasso(passo + 1); }}>
                    {op}
                  </Button>
                ))}
              </div>
              {passo > 0 && <Button variant="ghost" onClick={() => setPasso(passo - 1)}>Voltar</Button>}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-primary/30">
            <CardContent className="p-6 space-y-5 text-center">
              <p className="text-sm text-muted-foreground">Você chegou {respostas.sentimento?.toLowerCase()}, com {respostas.corpo?.toLowerCase()}, querendo {respostas.desejo?.toLowerCase()}.</p>
              <h2 className="text-3xl font-heading font-bold">Seu próximo passo: {destino.titulo}</h2>
              <p className="text-muted-foreground leading-relaxed">{destino.desc}</p>
              <Button asChild className="w-full"><Link to={destino.href}>Ir para {destino.titulo}</Link></Button>
              <Button variant="ghost" onClick={() => { setPasso(0); setRespostas({}); }}>Responder de novo</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </PageLayout>
  );
};
export default ViverComecar;
