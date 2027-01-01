import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { lazy, Suspense } from "react";
import JarvisFloatingButton from "./components/jarvis/JarvisFloatingButton";
import PWAUpdatePrompt from "./components/layout/PWAUpdatePrompt";
import SupabaseErrorBoundary from "./components/layout/SupabaseErrorBoundary";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { ProfileProvider } from "./providers/ProfileProvider";
import GamesHome from "./pages/GamesHome";

const ESe = lazy(() => import("./pages/ESe"));
const CicatrizInvisivel = lazy(() => import("./pages/CicatrizInvisivel"));
const Despertar = lazy(() => import("./pages/Despertar"));
const AutoimagemFase = lazy(() => import("./pages/AutoimagemFase"));
const PrisaoInteriorGame = lazy(() => import("./pages/PrisaoInteriorGame"));
const TravessiaDois = lazy(() => import("./pages/TravessiaDois"));
const BatalhaInteriorGame = lazy(() => import("./pages/BatalhaInteriorGame"));
const PadhGames = lazy(() => import("./pages/PadhGames"));
const TravessiaJogo = lazy(() => import("./pages/TravessiaJogo"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const Privacidade = lazy(() => import("./pages/Privacidade"));
const AdminJarvis = lazy(() => import("./pages/AdminJarvis"));

const JogoMVP = lazy(() => import("./pages/JogoMVP"));
const PilulasCartas = lazy(() => import("./pages/PilulasCartas"));
const queryClient = new QueryClient();

function GameRoutes() {
  return <Suspense fallback={<main className="min-h-screen bg-[#110c1c] p-8 text-amber-100" role="status">Abrindo a jornada…</main>}>
    <Routes>
      <Route path="/" element={<JogoMVP />} />
      <Route path="/jogo" element={<JogoMVP />} />
      <Route path="/padh-games/pilulas" element={<PilulasCartas />} />
      <Route path="/padh-games/e-se" element={<ESe />} />
      <Route path="/padh-games" element={<GamesHome />} />
      <Route path="/padh-games/cicatriz-invisivel" element={<CicatrizInvisivel />} />
      <Route path="/padh-games/batalha-invisivel" element={<Despertar />} />
      <Route path="/padh-games/prisao-autoimagem" element={<AutoimagemFase />} />
      <Route path="/padh-games/prisao-interior" element={<PrisaoInteriorGame />} />
      <Route path="/padh-games/travessia" element={<TravessiaDois />} />
      <Route path="/padh-games/batalha-interior" element={<BatalhaInteriorGame />} />
      <Route path="/padh-games/laboratorio" element={<PadhGames />} />
      <Route path="/travessia-jogo" element={<TravessiaJogo />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/privacidade" element={<Privacidade />} />
      <Route path="/admin/jarvis" element={<ProtectedRoute requireAdmin authMessage="Acesso restrito a administradores."><AdminJarvis /></ProtectedRoute>} />
      <Route path="/travessia" element={<Navigate replace to="/padh-games/travessia" />} />
      <Route path="/prisao-interior" element={<Navigate replace to="/padh-games/prisao-interior" />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  </Suspense>;
}

const App = () => (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>

          <Toaster />
          <Sonner position="top-center" closeButton richColors />
          <BrowserRouter>

            <PWAUpdatePrompt />
            <ProfileProvider>

              <SupabaseErrorBoundary>
                <GameRoutes />
              </SupabaseErrorBoundary>
              <JarvisFloatingButton />
            </ProfileProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
);
export default App;
