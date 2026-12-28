import React from "react";
import PageLayout from "@/components/layout/PageLayout";
import TheoreticalSections from "@/components/dashboard/TheoreticalSections";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const FundamentacaoTeorica = () => {
  const navigate = useNavigate();

  return (
    <PageLayout
      seo={{
        title: "Fundamentação Teórica — PCH",
        description: "Conheça a base científica, neurocientífica e fenomenológica da Poesia Cognitiva Hipnótica.",
        path: "/fundamentacao",
      }}
      currentPage="Teoria"
    >
      <div className="min-h-screen bg-[#050505] text-white pt-24 pb-32">
        <div className="streaming-container">
          <Button 
            variant="ghost" 
            className="mb-8 text-white/40 hover:text-white gap-2 px-0"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>


          <figure className="mb-12">
            <div className="relative overflow-hidden rounded-3xl">
              <img src="/imagens/fundamentacao.webp" alt="Raízes grossas de árvore antiga: a fundamentação" className="w-full h-[70vh] object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">Fundamentação</p>
                <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">Quem tem raiz não teme o vento.</p>
              </figcaption>
            </div>
            <p className="mt-5 text-center text-white/60 leading-relaxed max-w-xl mx-auto">Base científica, neurocientífica e fenomenológica — com fonte e cautela.</p>
          </figure>

          <TheoreticalSections />
        </div>
      </div>
    </PageLayout>
  );
};

export default FundamentacaoTeorica;
