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


        <section className="streaming-container pt-16">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">Viver na prática</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight">Hoje, em cinco movimentos</h2>
          <p className="mt-3 max-w-2xl text-white/70 leading-relaxed">O PADH não se estuda de fora: vive-se por dentro. Cada movimento junta conceito, exercício e registro — dez minutos que atravessam o dia.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {[
              ["1 · Chegar", "Respira e nomeia o que você sente agora, sem julgar.", "/viver/comecar", "Responder e avançar"],
              ["2 · Escutar", "Deixa a ferramenta da sua dor falar com você hoje.", "/ferramentas", "Abrir as ferramentas"],
              ["3 · Praticar", "Um exercício curto da biblioteca, feito no corpo.", "/biblioteca-exercicios", "Escolher a prática"],
              ["4 · Registrar", "Escreve o que mudou por dentro, com suas palavras.", "/ferramentas/caderno-voz-interna", "Abrir o caderno"],
              ["5 · Silenciar", "Fecha com o Ritual do Silêncio e ancora a frase do dia.", "/ferramentas/ritual-silencio", "Entrar no silêncio"],
            ].map(([titulo, desc, href, cta]) => (
              <div key={titulo} className="rounded-3xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3">
                <p className="font-heading font-bold text-lg">{titulo}</p>
                <p className="text-sm text-white/70 leading-relaxed flex-1">{desc}</p>
                <Button asChild variant="secondary" className="w-full"><Link to={href}>{cta}</Link></Button>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-white/60">Conceito sem prática vira informação. Prática sem registro se perde. No Viver, os três andam juntos.</p>
        </section>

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


        {/* Conteúdo completo da PCH (Evaldo, 2026-12-27) */}
        <section className="streaming-container pt-20">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/80 font-bold">A abordagem</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight">O que é a PCH, por inteiro</h2>
          <div className="mt-6 max-w-3xl space-y-5 text-white/65 leading-relaxed">
            <p>A <strong className="text-white">PCH — Poesia Cognitiva Hipnótica</strong> — é a abordagem criada por Evaldo de Jesus Santana, psicanalista clínico, nascida dentro do livro <em>Prisão Interior — Só Você Pode Sair</em>. Ela não é um método de passos decorados: é uma <strong className="text-white">linguagem única de comunicação verbal e não verbal</strong>, em que palavra, ritmo, metáfora, imagem e silêncio trabalham juntos.</p>
            <p>A PCH é <strong className="text-white">indireta</strong>: a pessoa vive o conceito sem perceber que está entrando nele. Em vez de ouvir uma explicação sobre a própria dor — que a defesa recusa —, ela se reconhece numa imagem, num verso, numa cena. E é <strong className="text-white">ética</strong>: indireta não é escondida. A pessoa sabe que está numa jornada de cuidado, escolhe entrar, pode sair a qualquer momento e ninguém impõe interpretação.</p>
            <p>O <strong className="text-white">PADH — Poesia Aplicada ao Desenvolvimento Humano</strong> — é a ferramenta, a plataforma onde a PCH vive: a trilha Viver para quem atravessa, a trilha Formar para quem quer conduzir outros, e a Ciência da Poesia como base honesta do que se sabe.</p>
          </div>
          <h3 className="mt-12 text-2xl font-black tracking-tight">Os cinco pilares</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {[
              { t: "Sugestão", d: "A palavra que abre caminho sem forçar a porta." },
              { t: "Ritmo", d: "A cadência que o corpo reconhece antes da razão." },
              { t: "Metáfora", d: "A imagem que diz o que o conceito não alcança." },
              { t: "Emoção", d: "O afeto que fixa o sentido na memória viva." },
              { t: "Silêncio", d: "A pausa onde o vivido assenta e vira seu." },
            ].map((pilar) => (
              <article key={pilar.t} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h4 className="font-bold text-primary">{pilar.t}</h4>
                <p className="mt-2 text-sm text-white/55 leading-relaxed">{pilar.d}</p>
              </article>
            ))}
          </div>
          <h3 className="mt-12 text-2xl font-black tracking-tight">As oito ferramentas, na sequência da travessia</h3>
          <div className="mt-6 max-w-3xl space-y-4 text-white/65 leading-relaxed">
            <p><strong className="text-white">1 · Poemadiagnóstico</strong> — o espelho que abre: “Qual te escolhe hoje?” revela a imagem emocional predominante. <strong className="text-white">2 · Caderno de Voz Interna</strong> — a escuta que vira escrita. <strong className="text-white">3 · Poema-Funil</strong> — a descida em espiral da superfície à raiz. <strong className="text-white">4 · Encenação Poética</strong> — as partes internas frente a frente.</p>
            <p><strong className="text-white">5 · Reescrita Poética</strong> — outra forma de narrar a história, sem negar o que aconteceu. <strong className="text-white">6 · Verso-Gatilho</strong> — a palavra-âncora para o dia a dia. <strong className="text-white">7 · Poesia Hipnótica</strong> — a imersão conduzida pelo ritmo. <strong className="text-white">8 · Ritual do Silêncio</strong> — o fechamento que sela a travessia.</p>
          </div>

          <h3 className="mt-12 text-2xl font-black tracking-tight">As palavras hipnóticas</h3>
          <div className="mt-6 max-w-3xl space-y-5 text-white/65 leading-relaxed">
            <p>Uma das bases que Evaldo usou na construção da PCH foi o <strong className="text-white">baralho terapêutico de Tomás Correia</strong> e o trabalho dele com as <strong className="text-white">palavras hipnóticas</strong>: palavras escolhidas não só pelo significado, mas pelo efeito — o som, o ritmo e a imagem que despertam em quem ouve.</p>
            <p>Na PCH, essa base vira linguagem própria. Cada palavra do poema é trabalhada em quatro funções: <strong className="text-white">abrir</strong> — convidar sem forçar; <strong className="text-white">acolher</strong> — baixar a defesa e dar segurança; <strong className="text-white">atravessar</strong> — conduzir a pessoa pela imagem até o sentido; e <strong className="text-white">ancorar</strong> — ficar na memória como palavra que liberta no dia a dia, como faz o Verso-Gatilho.</p>
            <p>É por isso que, no PADH, nenhuma palavra entra por acaso: verso, imagem, voz do Doutor Poesia e silêncio são escolhidos para a pessoa viver o conceito — indireta e eticamente, sempre com liberdade de interpretação.</p>
          </div>
          <h3 className="mt-12 text-2xl font-black tracking-tight">Ciência, sem exagero</h3>
          <div className="mt-6 max-w-3xl space-y-5 text-white/65 leading-relaxed">
            <p>A poesia terapêutica tem história e literatura no mundo — associações, periódicos com revisão por pares e estudos sobre escrita expressiva e leitura poética. A forma poética, com métrica, rima e paralelismo, facilita o processamento e intensifica a emoção em laboratório. Isso é base e contexto.</p>
            <p>O que a PCH <strong className="text-white">não afirma</strong>: cura, diagnóstico ou resultado clínico garantido. A PCH é proposta autoral de Evaldo, ainda sem estudo direto publicado — e é apresentada exatamente assim, separando evidência, hipótese, metáfora e proposta. Quem está em sofrimento intenso ou risco deve procurar ajuda profissional e, em emergência, os serviços de urgência da sua região.</p>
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