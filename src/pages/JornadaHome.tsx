import React from 'react';
import PageLayout from '@/components/layout/PageLayout';
import { useJornada } from '@/hooks/useJornada';
import { JORNADA_DATA } from '@/lib/jornada-data';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { ChevronRight, Library, ScanSearch, DoorOpen, Route, PencilRuler, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import JourneyHero from '@/components/jornada/JourneyHero';
import JourneyPhases from '@/components/jornada/JourneyPhases';
import { PCHObjectiveId } from '@/types/objectives';

const STORAGE_KEY = "pch_user_objectives";

const JornadaHome = () => {
  const { jornada, nextSession } = useJornada();
  const { profile, loading: profileLoading, isUpdating } = useProfile();

  const completedSessionsCount = jornada.completedSessions.length;
  const totalSessionsCount = JORNADA_DATA.reduce((acc, f) => acc + f.sessoes.length, 0);
  const totalProgress = Math.round((completedSessionsCount / totalSessionsCount) * 100);
  
  const dbObjectives = profile?.objectives || [];
  const localRaw = localStorage.getItem(STORAGE_KEY);
  let localObjectives: PCHObjectiveId[] = [];
  try {
    if (localRaw) localObjectives = JSON.parse(localRaw);
  } catch { /* noop */ }

  const userObjectives = dbObjectives.length > 0 ? dbObjectives : localObjectives;

  if (profileLoading && completedSessionsCount === 0) {
    return (
      <PageLayout seo={{ title: "Carregando Jornada...", description: "", path: "/jornada" }} hideHeader>
        <div className="min-h-screen bg-background flex items-center justify-center">
           <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      seo={{
        title: 'Jornada de Transformação — PCH',
        description: 'Sua trilha estruturada de desenvolvimento pessoal e exercícios terapêuticos.',
        path: '/jornada',
      }}
      currentPage="Jornada"
      showBackButton={false}
      hideHeader={false}
    >
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        className="min-h-screen bg-[#050505] text-white flex flex-col"
      >
        <JourneyHero 
          nextSession={nextSession} 
          totalProgress={totalProgress} 
          isUpdating={isUpdating}
        />


        {/* Sequência do Viver (organização de Evaldo, 2026-12-18) */}
        <section className="streaming-container pt-16">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Trilha Viver</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight">A sequência da sua travessia</h2>
          <p className="mt-2 max-w-2xl text-white/50">Um passo de cada vez: descubra onde você está, entre pela porta, caminhe a Jornada e pratique com as ferramentas.</p>
          
            <div className="mt-12 space-y-16">
              {[
                { img: "/imagens/jornada-despertar.webp", alt: "Primeira luz entrando pela fresta da porta", passo: "Fase 1 · Despertar", frase: "A primeira luz não pede licença.", texto: "Você percebe que algo aí dentro quer viver de outro jeito. No Despertar, a pessoa nomeia o incômodo sem se condenar: o Poemadiagnóstico mostra a imagem emocional predominante e o Caderno de Voz Interna recolhe as frases que se repetem. É a fase de escutar antes de corrigir — ninguém acorda sendo empurrado; acorda quando a luz entra." },
                { img: "/imagens/jornada-sombra.webp", alt: "Sombra suave projetada na parede ao entardecer", passo: "Fase 2 · Encontro com a Sombra", frase: "Olhar para a sombra sem medo dela.", texto: "O que foi escondido não é o inimigo — é a parte que pede cuidado. Aqui a Encenação Poética coloca as partes internas frente a frente e o Poema-Funil desce, volta a volta, da queixa da superfície à raiz que a sustenta. A sombra é olhada por símbolo acolhedor, nunca pela cena que fere de novo: distância segura, ritmo da pessoa, liberdade de parar." },
                { img: "/imagens/jornada-reprogramacao.webp", alt: "Fio dourado sendo tecido em tear de madeira", passo: "Fase 3 · Reprogramação", frase: "Tecer de novo, fio por fio.", texto: "Novos sentidos se tecem na prática, uma sessão de cada vez. A Reescrita Poética muda o sentido da história sem negar o que aconteceu, e a Poesia Hipnótica conduz pelo ritmo aquilo que a força de vontade não alcança. Não é apagar o passado: é trocar o fio com que ele é tecido no presente." },
                { img: "/imagens/jornada-expansao.webp", alt: "Janela aberta para o céu amplo da manhã", passo: "Fase 4 · Expansão", frase: "Respirar o mundo de novo.", texto: "A travessia vira vida: presença, fé e palavra que liberta. O Verso-Gatilho vira âncora para o dia a dia e o Ritual do Silêncio sela cada ciclo sem pressa de explicar. Expansão não é euforia — é constância: a pessoa passa a conduzir a própria palavra em vez de ser conduzida por ela." },
              ].map((m) => (
                <figure key={m.passo}>
                  <div className="relative overflow-hidden rounded-3xl">
                    <img src={m.img} alt={m.alt} className="w-full h-[70vh] object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                      <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">{m.passo}</p>
                      <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">{m.frase}</p>
                    </figcaption>
                  </div>
                  <p className="mt-5 text-center text-white/60 leading-relaxed max-w-xl mx-auto">{m.texto}</p>
                </figure>
              ))}
            </div>
            <h3 className="mt-20 text-2xl font-black tracking-tight">Por onde caminhar</h3>
            <p className="mt-2 max-w-2xl text-white/50">Na ordem da travessia — um passo de cada vez.</p>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { n: '1', icon: ScanSearch, title: 'Diagnóstico', text: 'Descubra por onde começar.', to: '/diagnostico-jornada' },
              { n: '2', icon: DoorOpen, title: 'Prisão Interior', text: 'A porta de entrada, pelo livro.', to: '/prisao-interior' },
              { n: '3', icon: Route, title: 'Jornada PADH', text: '4 fases, 18 sessões, no seu ritmo.', to: '/jornada' },
              { n: '4', icon: PencilRuler, title: 'Ferramentas', text: 'As 8 ferramentas poéticas.', to: '/ferramentas' },
              { n: '5', icon: Library, title: 'Biblioteca de Práticas', text: 'Exercícios para o dia a dia.', to: '/biblioteca-exercicios' },
              { n: '6', icon: BookOpen, title: 'Livro-Curso', text: 'O livro que você pratica.', to: '/livro-curso' },
            ].map((step) => (
              <Link key={step.n} to={step.to} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-primary/40 hover:bg-primary/5 transition-colors">
                <div className="flex items-center justify-between">
                  <step.icon className="h-6 w-6 text-primary" />
                  <span className="text-xs font-black text-white/25">{step.n}</span>
                </div>
                <h3 className="mt-3 font-bold">{step.title}</h3>
                <p className="mt-1 text-sm text-white/50">{step.text}</p>
              </Link>
            ))}
          </div>
        </section>

        <div className="streaming-container py-16 space-y-24">
          <JourneyPhases 
            completedSessions={jornada.completedSessions} 
            userObjectives={userObjectives} 
          />
        </div>

        {/* Footer Navigation */}
        <footer className="streaming-container py-32 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10">
           <div className="flex flex-wrap justify-center items-center gap-6">
              <Button asChild variant="ghost" className="rounded-full gap-2 text-white/40 hover:text-primary transition-colors">
                <Link to="/dashboard"><ChevronRight className="w-4 h-4 rotate-180" /> Meu painel</Link>
              </Button>
              <Button asChild variant="ghost" className="rounded-full gap-2 text-white/40 hover:text-primary transition-colors">
                <Link to="/biblioteca-exercicios"><Library className="w-4 h-4" /> Biblioteca de Práticas</Link>
              </Button>
           </div>
           <p className="text-white/10 text-[10px] font-black uppercase tracking-[0.6em]">PADH — Poesia Aplicada ao Desenvolvimento Humano</p>
        </footer>
      </motion.div>
    </PageLayout>
  );
};

export default JornadaHome;