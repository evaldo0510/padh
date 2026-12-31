import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Feather,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { usePageLoading } from "@/hooks/usePageLoading";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import SEOHead from "@/components/seo/SEOHead";
import { pagesSEO } from "@/lib/seo-config";
import TextReader from "@/components/ui/text-reader";
import { supabase } from "@/integrations/supabase/client";
import Logo from "@/components/ui/Logo";

const DeferredPageLayout = lazy(() => import("@/components/layout/PageLayout"));
const DeferredUserWorkspace = lazy(() => import("@/components/dashboard/UserWorkspace"));
const DeferredFloatingParticles = lazy(() =>
  import("@/components/effects/FloatingParticles").then(({ FloatingParticles }) => ({
    default: FloatingParticles,
  })),
);

const DEBUG_FLICKER = import.meta.env.DEV;
const flickerLog = (label: string, extra?: Record<string, unknown>) => {
  if (!DEBUG_FLICKER) return;
  console.log(
    `[flicker] +${Math.round(performance.now())}ms · ${label}`,
    extra ?? "",
  );
};

const Index = () => {
  const ouvirDoutor = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const { data } = await supabase.functions.invoke("jarvis-chat", { body: { action: "tts", text: "Olá, eu sou o Doutor Poesia. Bem-vindo à Batalha Invisível. Aqui, seus pensamentos, emoções e sentimentos ganham voz — e eu caminho com você. Toque em Jogar O Despertar e venha comigo." } });
    if (data?.audio) { const a = new Audio(`data:audio/wav;base64,${data.audio}`); a.play().catch(()=>{}); }
  };
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [showParticles, setShowParticles] = useState(false);

  useEffect(() => {
    flickerLog("Index mount · checkingSession=true → render PageSkeleton");
    let mounted = true;

    const checkSession = async () => {
      const t0 = performance.now();
      try {
        const { data: { session } } = await supabase.auth.getSession();
        flickerLog("getSession resolved", {
          ms: Math.round(performance.now() - t0),
          hasSession: !!session,
        });
        if (mounted) {
          setSession(session);
        }
      } catch (error) {
        console.error("Session check error:", error);
      } finally {
        if (mounted) {
          setCheckingSession(false);
          flickerLog("checkingSession=false → will render PageLayout/UserWorkspace or public Home");
        }
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      flickerLog("onAuthStateChange", { event: _event, hasSession: !!session });
      if (mounted) {
        setSession(session);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (checkingSession || session) return;

    const canUseDecorativeMotion =
      window.matchMedia("(min-width: 768px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canUseDecorativeMotion) return;

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    const revealOnDesktop = () => {
      if (
        window.matchMedia("(min-width: 768px)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setShowParticles(true);
      }
    };

    if (idleWindow.requestIdleCallback) {
      const handle = idleWindow.requestIdleCallback(revealOnDesktop, { timeout: 2500 });
      return () => idleWindow.cancelIdleCallback?.(handle);
    }

    const handle = window.setTimeout(revealOnDesktop, 1800);
    return () => window.clearTimeout(handle);
  }, [checkingSession, session]);


  const isLoading = usePageLoading(150);
  if (checkingSession) return <PageSkeleton />;

  if (session) {
    return (
      <DeferredPageLayout
        seo={{
          title: "Home — Jornada PADH",
          description: "Sua jornada contínua de transformação.",
          path: "/",
        }}
        currentPage="Início"
        showBackButton={false}
        hideHeader={false}
      >
        <div className="min-h-screen bg-[#050505]">
          <DeferredUserWorkspace />
        </div>
      </DeferredPageLayout>
    );
  }

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={pagesSEO.home.title}
        description={pagesSEO.home.description}
        path={pagesSEO.home.path}
      />
      <Header />
      <main>
      <Link to="/padh-games/batalha-invisivel" className="relative block overflow-hidden" aria-label="Entrar no jogo A Batalha Invisível">
        <img src="/despertar/doutor-poesia.png" alt="" className="h-[46vh] w-full object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#100b1d] via-transparent to-transparent" />
        <span className="absolute inset-x-0 bottom-0 p-5 text-center">
          <span className="block text-xs tracking-[0.25em] text-amber-300">PADH GAMES</span>
          <span className="block font-serif text-3xl text-[#f2e8d5]">A Batalha Invisível</span>
          <span className="mt-3 inline-block animate-pulse rounded-full bg-[#c9a35d] px-6 py-3 font-bold text-[#170d28]">▶ Jogar O Despertar</span><button type="button" onClick={ouvirDoutor} className="mt-3 block mx-auto rounded-full border border-amber-200/70 bg-black/50 px-5 py-2 text-sm text-amber-100">🔊 Ouvir o Doutor Poesia</button>
        </span>
      </Link>
      
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {showParticles && (
          <Suspense fallback={null}>
            <DeferredFloatingParticles />
          </Suspense>
        )}
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 gradient-glow" />
        <div className="absolute top-1/4 left-[10%] w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-float" />
        <div
          className="absolute bottom-1/4 right-[10%] w-80 h-80 bg-secondary/5 rounded-full blur-3xl animate-float"
          style={{ animationDelay: "3s" }}
        />
        <div className="relative container mx-auto px-6 md:px-8 py-24 z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in-up space-y-10">
            {/* Selected PADH brand mark */}
            <div className="mx-auto w-32 h-32 md:w-40 md:h-40 mb-4 flex items-center justify-center drop-shadow-lg" aria-label="PADH — Poesia Aplicada ao Desenvolvimento Humano">
              <Logo size="xl" className="w-full h-full" />
            </div>
            {/* Tagline */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium">
              <Feather className="spiritual-icon spiritual-icon-sm" /> Poesia como ciência da transformação
            </div>
            {/* Title */}
            <h1 className="text-6xl sm:text-7xl md:text-9xl font-black leading-[0.85] tracking-tighter">
              <span className="text-foreground">Poesia Cognitiva</span> <br />
              <span className="text-primary italic">Hipnótica (PCH)</span>
            </h1>
            {/* Subtitle */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              A <strong className="text-foreground">PCH</strong> é uma abordagem, uma linguagem única de comunicação verbal e não verbal. O <strong className="text-foreground">PADH</strong> é a ferramenta onde ela vive: Poesia Aplicada ao Desenvolvimento Humano.
            </p>
            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Button asChild size="lg" className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary-dark text-base px-8 shadow-module-glow">
                <Link to="/login?mode=signup&next=%2Fformacao%2Fmodulo%2Fmodulo-1">
                  Criar conta e iniciar os estudos <GraduationCap className="ml-2 spiritual-icon" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto border-primary/30 text-foreground hover:bg-primary/5 text-base px-8">
                <Link to="/formacao">
                  Ver a trilha de módulos
                </Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              A estrutura é pública; o conteúdo completo abre após criar conta.
            </p>
            {/* Poem quote */}
            <div className="pt-8 max-w-lg mx-auto">
              <blockquote className="poem-block">
                <p className="poem-text text-base text-muted-foreground">
                  Quando se olha no espelho,
                  <br /> o que é que você vê?
                  <br /> Eu vi a poesia esperando
                  <br /> do outro lado de mim.
                </p>
                <cite className="text-sm text-primary/70 mt-2 block not-italic">
                  — Evaldo de Jesus Santana, Prisão Interior
                </cite>
              </blockquote>
              <TextReader
                text="Quando se olha no espelho, o que é que você vê? Eu vi a poesia esperando do outro lado de mim."
                label="Ouvir Poema"
                className="mt-3"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Public preview: deeper study is available after account access */}
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 gradient-warm" />
        <div className="relative container mx-auto max-w-6xl px-6 md:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="section-label">As trilhas do PADH</p>
            <h2 className="section-title">Viver. Formar. Ciência.</h2>
            <p className="section-subtitle mt-4">Três trilhas, uma só ferramenta: viver a abordagem, formar-se nela e conhecer a ciência por trás dela.</p>
          </div>
          <div className="mt-12 space-y-16">
            {[
              { img: "/imagens/trilha-viver.webp", alt: "Caminho de pedras em luz quente: a trilha Viver", passo: "Trilha Viver", frase: "A sua travessia pessoal.", texto: "Jornada PADH, ferramentas, Biblioteca de Práticas e diagnóstico — com Prisão Interior como porta de entrada.", to: "/jornada" },
              { img: "/imagens/trilha-formar.webp", alt: "Escada em espiral subindo na luz: a trilha Formar", passo: "Trilha Formar", frase: "Aprender a conduzir outros.", texto: "Formação em PCH para quem quer aprofundar e aplicar a abordagem com outras pessoas.", to: "/formacao" },
              { img: "/imagens/trilha-ciencia.webp", alt: "Raízes profundas iluminadas: a trilha Ciência", passo: "Trilha Ciência", frase: "A base, sem exagero.", texto: "Fundamentação, estudos e o mapa cerebral da poesia — evidência, hipótese e proposta separadas.", to: "/ciencia-da-poesia" },
            ].map((t) => (
              <figure key={t.passo}>
                <Link to={t.to} className="relative block overflow-hidden rounded-3xl">
                  <img src={t.img} alt={t.alt} className="w-full h-[70vh] object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10 text-left">
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">{t.passo}</p>
                    <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">{t.frase}</p>
                  </figcaption>
                </Link>
                <p className="mt-5 text-center text-muted-foreground leading-relaxed max-w-xl mx-auto">{t.texto}</p>
              </figure>
            ))}
          </div>
          <div className="mt-16 rounded-3xl border border-primary/20 bg-card/70 p-8 text-center md:p-12">
            <h3 className="text-2xl font-bold md:text-3xl">Quer acessar o conteúdo completo?</h3>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">Crie sua conta gratuita ou entre na sua conta para continuar o estudo, acessar as ferramentas e acompanhar a formação.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg"><Link to="/login?mode=signup">Criar minha conta <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/login">Já tenho conta — entrar</Link></Button>
            </div>
          </div>
        </div>
      </section>
      </main>
      <div className="hidden lg:block">
        <Footer />
      </div>
      <MobileNav />
    </div>
  );
};

export default Index;
