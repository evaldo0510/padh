import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense } from "react";
import PageTransition from "./components/layout/PageTransition";
import { PageSkeleton, SessionSkeleton } from "./components/ui/page-skeleton";
import PWAPrompt from "./components/layout/PWAPrompt";
import JarvisFloatingButton from "./components/jarvis/JarvisFloatingButton";
import PWAUpdatePrompt from "./components/layout/PWAUpdatePrompt";
import SupabaseErrorBoundary from "./components/layout/SupabaseErrorBoundary";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { PCHWelcomeGate } from "./components/onboarding/PCHWelcome";
import { ProfileProvider } from "./providers/ProfileProvider";
import { cancelAllPrefetches } from "./lib/route-prefetch";
import { useEffect, useState } from "react";
import SplashScreen from "./components/layout/SplashScreen";
import { useAuth } from "./hooks/useAuth";

const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const LivroCurso = lazy(() => import("./pages/LivroCurso"));
const Formacao = lazy(() => import("./pages/Formacao"));
const ModuloFormacao = lazy(() => import("./pages/formacao/ModuloFormacao"));
const MapaCerebral = lazy(() => import("./pages/MapaCerebral"));
const AulaExclusiva = lazy(() => import("./pages/AulaExclusiva"));
const Contato = lazy(() => import("./pages/Contato"));
const Sobre = lazy(() => import("./pages/Sobre"));
const Privacidade = lazy(() => import("./pages/Privacidade"));
const ViverComecar = lazy(() => import("./pages/ViverComecar"));
const Travessia = lazy(() => import("./pages/Travessia"));
const TravessiaJogo = lazy(() => import("./pages/TravessiaJogo"));
const JardimPalavras = lazy(() => import("./pages/JardimPalavras"));
const LaboratorioCerebral = lazy(() => import("./pages/LaboratorioCerebral"));
const ObservatorioPiloto = lazy(() => import("./pages/ObservatorioPiloto"));
const PadhGames = lazy(() => import("./pages/PadhGames"));
const TravessiaDois = lazy(() => import("./pages/TravessiaDois"));
const PrisaoInteriorGame = lazy(() => import("./pages/PrisaoInteriorGame"));
const AutoimagemFase = lazy(() => import("./pages/AutoimagemFase"));
const CicatrizInvisivel = lazy(() => import("./pages/CicatrizInvisivel"));
const Despertar = lazy(() => import("./pages/Despertar"));
const JogoMVP = lazy(() => import("./pages/JogoMVP"));
const BatalhaInteriorGame = lazy(() => import("./pages/BatalhaInteriorGame"));
const CursoPCH = lazy(() => import("./pages/CursoPCH"));
const FerramentasIndex = lazy(
  () => import("./pages/ferramentas/FerramentasIndex"),
);
const PoemaFunil = lazy(() => import("./pages/ferramentas/PoemaFunil"));
const VersoGatilho = lazy(() => import("./pages/ferramentas/VersoGatilho"));
const Poemadiagnostico = lazy(
  () => import("./pages/ferramentas/Poemadiagnostico"),
);
const CadernoVozInterna = lazy(
  () => import("./pages/ferramentas/CadernoVozInterna"),
);
const EncenacaoPoetica = lazy(
  () => import("./pages/ferramentas/EncenacaoPoetica"),
);
const ReescritaPoetica = lazy(
  () => import("./pages/ferramentas/ReescritaPoetica"),
);
const RitualSilencio = lazy(() => import("./pages/ferramentas/RitualSilencio"));
const PoesiaHipnotica = lazy(
  () => import("./pages/ferramentas/PoesiaHipnotica"),
);
const VendaPoemaFunil = lazy(() => import("./pages/venda/VendaPoemaFunil"));
const VendaVersoGatilho = lazy(() => import("./pages/venda/VendaVersoGatilho"));
const VendaPoemadiagnostico = lazy(
  () => import("./pages/venda/VendaPoemadiagnostico"),
);
const VendaCadernoVozInterna = lazy(
  () => import("./pages/venda/VendaCadernoVozInterna"),
);
const VendaEncenacaoPoetica = lazy(
  () => import("./pages/venda/VendaEncenacaoPoetica"),
);
const VendaReescritaPoetica = lazy(
  () => import("./pages/venda/VendaReescritaPoetica"),
);
const VendaRitualSilencio = lazy(
  () => import("./pages/venda/VendaRitualSilencio"),
);
const VendaPoesiaHipnotica = lazy(
  () => import("./pages/venda/VendaPoesiaHipnotica"),
);
const CienciaPoesia = lazy(() => import("./pages/CienciaPoesia"));
const ComboPADH = lazy(() => import("./pages/ComboPADH"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminJarvis = lazy(() => import("./pages/AdminJarvis"));
const Prontuario = lazy(() => import("./pages/Prontuario"));
const RecursosClinicos = lazy(() => import("./pages/RecursosClinicos"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Diagnostico = lazy(() => import("./pages/Diagnostico"));
const JornadaHome = lazy(() => import("./pages/JornadaHome"));
const DiagnosticoJornada = lazy(() => import("./pages/DiagnosticoJornada"));
const BibliotecaExercicios = lazy(() => import("./pages/BibliotecaExercicios"));
const SessaoView = lazy(() => import("./pages/SessaoView"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const Videos = lazy(() => import("./pages/Videos"));
const DiagnosticsPage = lazy(() => import("./pages/DiagnosticsPage"));
const ConfigGuidePage = lazy(() => import("./pages/ConfigGuidePage"));
const UiGuide = lazy(() => import("./pages/UiGuide"));
const PrisaoInteriorVenda = lazy(() => import("./pages/venda/PrisaoInteriorVenda"));
const PlanosPage = lazy(() => import("./pages/PlanosPage"));
const MeuProduto = lazy(() => import("./pages/MeuProduto"));
const Explorar = lazy(() => import("./pages/Explorar"));
const ConscienciaHistorico = lazy(() => import("./pages/ConscienciaHistorico"));
const Changelog = lazy(() => import("./pages/Changelog"));
const Offline = lazy(() => import("./pages/Offline"));
const FundamentacaoTeorica = lazy(() => import("./pages/FundamentacaoTeorica"));

const AdminPWAHealth = lazy(() => import("./pages/AdminPWAHealth"));
const AdminPWADiagnostics = lazy(() => import("./pages/AdminPWADiagnostics"));
const AdminWebVitals = lazy(() => import("./pages/AdminWebVitals"));

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();

  useEffect(() => {
    // Cancel any pending low-priority prefetches when route changes
    cancelAllPrefetches();
  }, [location.pathname]);

  return (
    <Suspense fallback={<PageSkeleton />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                {typeof window !== "undefined" && window.location.hostname.startsWith("padhgames") ? <Navigate to="/jogo" replace /> : <Index />}
              </PageTransition>
            }
          />
          <Route
            path="/livro-curso"
            element={
              <PageTransition>
                <ProtectedRoute requireAuth redirectTo="/login?mode=signup" authMessage="O aprofundado pede conta gratuita. Crie a sua ou entre."><LivroCurso /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/formacao"
            element={
              <PageTransition>
                <ProtectedRoute requireAuth redirectTo="/login?mode=signup" authMessage="A formação aprofundada pede conta gratuita. Crie a sua ou entre."><Formacao /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/formacao/modulo/:id"
            element={
              <PageTransition>
                <ProtectedRoute
                  redirectTo="/login?mode=signup"
                  authMessage="Crie uma conta ou entre para acessar este módulo de estudo."
                >
                  <ModuloFormacao />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/mapa-cerebral"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><MapaCerebral /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/aula-exclusiva"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><AulaExclusiva /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/padh-games/travessia"
            element={<TravessiaDois />}
          />
          <Route
            path="/padh-games"
            element={<PadhGames />}
          />
          <Route
            path="/jogo"
            element={<JogoMVP />}
          />
          <Route
            path="/padh-games/batalha-invisivel"
            element={<Despertar />}
          />
          <Route
            path="/padh-games/cicatriz-invisivel"
            element={<CicatrizInvisivel />}
          />
          <Route
            path="/padh-games/prisao-autoimagem"
            element={<AutoimagemFase />}
          />
          <Route
            path="/padh-games/prisao-interior"
            element={<PrisaoInteriorGame />}
          />
          <Route
            path="/padh-games/batalha-interior"
            element={<BatalhaInteriorGame />}
          />
          <Route
            path="/observatorio"
            element={<ObservatorioPiloto />}
          />
          <Route
            path="/laboratorio-cerebral"
            element={<LaboratorioCerebral />}
          />
          <Route
            path="/jardim-das-palavras"
            element={<JardimPalavras />}
          />
          <Route
            path="/travessia-jogo"
            element={<TravessiaJogo />}
          />
          <Route
            path="/travessia"
            element={<Travessia />}
          />
          <Route
            path="/viver/comecar"
            element={<ViverComecar />}
          />
          <Route
            path="/privacidade"
            element={<Privacidade />}
          />
          <Route
            path="/sobre"
            element={
              <PageTransition>
                <Sobre />
              </PageTransition>
            }
          />
          <Route
            path="/contato"
            element={
              <PageTransition>
                <Contato />
              </PageTransition>
            }
          />
          <Route
            path="/curso-padh"
            element={
              <PageTransition>
                <ProtectedRoute
                  redirectTo="/login?mode=signup"
                  authMessage="Crie uma conta ou entre para acessar o conteúdo de estudo PCH."
                >
                  <CursoPCH />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas"
            element={
              <PageTransition>
                <FerramentasIndex />
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/poema-funil"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><PoemaFunil /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/verso-gatilho"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><VersoGatilho /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/poemadiagnostico"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><Poemadiagnostico /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/caderno-voz-interna"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><CadernoVozInterna /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/encenacao-poetica"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><EncenacaoPoetica /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/reescrita-poetica"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><ReescritaPoetica /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/ritual-silencio"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><RitualSilencio /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ferramentas/poesia-hipnotica"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Crie uma conta ou entre para acessar o conteúdo completo."><PoesiaHipnotica /></ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/venda/poema-funil"
            element={
              <PageTransition>
                <VendaPoemaFunil />
              </PageTransition>
            }
          />
          <Route
            path="/venda/verso-gatilho"
            element={
              <PageTransition>
                <VendaVersoGatilho />
              </PageTransition>
            }
          />
          <Route
            path="/venda/poemadiagnostico"
            element={
              <PageTransition>
                <VendaPoemadiagnostico />
              </PageTransition>
            }
          />
          <Route
            path="/venda/caderno-voz-interna"
            element={
              <PageTransition>
                <VendaCadernoVozInterna />
              </PageTransition>
            }
          />
          <Route
            path="/venda/encenacao-poetica"
            element={
              <PageTransition>
                <VendaEncenacaoPoetica />
              </PageTransition>
            }
          />
          <Route
            path="/venda/reescrita-poetica"
            element={
              <PageTransition>
                <VendaReescritaPoetica />
              </PageTransition>
            }
          />
          <Route
            path="/venda/ritual-silencio"
            element={
              <PageTransition>
                <VendaRitualSilencio />
              </PageTransition>
            }
          />
          <Route
            path="/venda/poesia-hipnotica"
            element={
              <PageTransition>
                <VendaPoesiaHipnotica />
              </PageTransition>
            }
          />
          <Route
            path="/fundamentacao"
            element={
              <PageTransition>
                <FundamentacaoTeorica />
              </PageTransition>
            }
          />
          <Route
            path="/ciencia-da-poesia"
            element={
              <PageTransition>
                <CienciaPoesia />
              </PageTransition>
            }
          />
          <Route
            path="/combo-padh"
            element={
              <PageTransition>
                <ComboPADH />
              </PageTransition>
            }
          />
          <Route
            path="/admin/pwa-health"
            element={
              <PageTransition>
                <ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores.">
                  <AdminPWAHealth />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/admin/web-vitals"
            element={
              <PageTransition>
                <ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores.">
                  <AdminWebVitals />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/admin/pwa-diagnostics"
            element={
              <PageTransition>
                <ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores.">
                  <AdminPWADiagnostics />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/admin/jarvis"
            element={
              <PageTransition>
                <ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores.">
                  <AdminJarvis />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/admin"
            element={
              <PageTransition>
                <ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores.">
                  <Admin />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/prontuario-pch"
            element={
              <PageTransition>
                <ProtectedRoute authMessage="Faça login para acessar o prontuário clínico.">
                  <Prontuario />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/recursos-clinicos"
            element={
              <PageTransition>
                <ProtectedRoute authMessage="Faça login para acessar os recursos clínicos.">
                  <RecursosClinicos />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/prisao-interior"
            element={
              <PageTransition>
                <PrisaoInteriorVenda />
              </PageTransition>
            }
          />
          <Route
            path="/planos"
            element={
              <PageTransition>
                <PlanosPage />
              </PageTransition>
            }
          />
          <Route
            path="/meu-produto"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <MeuProduto />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/explorar"
            element={
              <PageTransition>
                <Explorar />
              </PageTransition>
            }
          />
          <Route
            path="/consciencia/historico"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <ConscienciaHistorico />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/changelog"
            element={
              <PageTransition>
                <Changelog />
              </PageTransition>
            }
          />
          <Route
            path="/offline"
            element={
              <PageTransition>
                <Offline />
              </PageTransition>
            }
          />
          <Route
            path="/jornada"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <JornadaHome />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/jornada/:phaseId/:sessionId"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <Suspense fallback={<SessionSkeleton />}>
                    <SessaoView />
                  </Suspense>
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/diagnostico-jornada"
            element={
              <PageTransition>
                <DiagnosticoJornada />
              </PageTransition>
            }
          />
          <Route
            path="/biblioteca-exercicios"
            element={
              <PageTransition>
                <BibliotecaExercicios />
              </PageTransition>
            }
          />
          <Route
            path="/login"
            element={
              <PageTransition>
                <LoginPage />
              </PageTransition>
            }
          />
          <Route
            path="/videos"
            element={
              <PageTransition>
                <ProtectedRoute redirectTo="/login?mode=signup" authMessage="Entre ou crie uma conta para acessar as aulas e vídeos.">
                  <Videos />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/diagnostico"
            element={
              <PageTransition>
                <Diagnostico />
              </PageTransition>
            }
          />
          <Route
            path="/diagnosticos"
            element={
              <PageTransition>
                <ProtectedRoute authMessage="Acesso restrito.">
                  <DiagnosticsPage />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/configurar-supabase"
            element={
              <PageTransition>
                <ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores.">
                  <ConfigGuidePage />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/ui-guide"
            element={
              <PageTransition>
                <ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores.">
                  <UiGuide />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="*"
            element={
              <PageTransition>
                <NotFound />
              </PageTransition>
            }
          />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
};

const App = () => {
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const { loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading) {
      setIsInitialLoading(false);
    }
    // Teto: a tela de carregamento nunca segura o conteúdo por mais de
    // 1,2s, mesmo se a checagem de login demorar no celular.
    const cap = setTimeout(() => setIsInitialLoading(false), 1200);
    return () => clearTimeout(cap);
  }, [authLoading]);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SplashScreen isLoading={isInitialLoading} />
          <Toaster />
          <Sonner position="top-center" closeButton richColors />
          <BrowserRouter>
            <PWAPrompt />
            <PWAUpdatePrompt />
            <ProfileProvider>
              <PCHWelcomeGate />
              <SupabaseErrorBoundary>
                <AnimatedRoutes />
              </SupabaseErrorBoundary>
              <JarvisFloatingButton />
            </ProfileProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

export default App;
