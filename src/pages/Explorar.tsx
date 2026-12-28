import React, { useState } from "react";
import PageLayout from "@/components/layout/PageLayout";
import { motion } from "framer-motion";
import { 
  Wind, Brain, PenTool, Sparkles, 
  Search, Heart, Shield, Compass,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

const CATEGORIES = [
  { id: 'ansiedade', label: 'Ansiedade', icon: Wind, color: 'bg-blue-500/20 text-blue-400', desc: 'Práticas para calma e presença.' },
  { id: 'foco', label: 'Foco', icon: Brain, color: 'bg-amber-500/20 text-amber-400', desc: 'Clareza mental e concentração.' },
  { id: 'escrita', label: 'Escrita', icon: PenTool, color: 'bg-purple-500/20 text-purple-400', desc: 'Cura através da palavra.' },
  { id: 'reprogramacao', label: 'Identidade', icon: Sparkles, color: 'bg-emerald-500/20 text-emerald-400', desc: 'Fortalecimento do eu.' },
  { id: 'espiritualidade', label: 'Espiritual', icon: Heart, color: 'bg-rose-500/20 text-rose-400', desc: 'Conexão com o sagrado.' },
  { id: 'coragem', label: 'Coragem', icon: Shield, color: 'bg-orange-500/20 text-orange-400', desc: 'Enfrentamento de medos.' },
];

const COLLECTIONS = [
  { title: 'Ritual do Amanhã', items: '12 sessões', color: 'bg-blue-500' },
  { title: 'Sombra e Luz', items: '8 sessões', color: 'bg-purple-500' },
  { title: 'Voz Interior', items: '15 sessões', color: 'bg-amber-500' },
  { title: 'Travessia Poética', items: '10 sessões', color: 'bg-emerald-500' },
];

const Explorar = () => {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  const filteredCategories = CATEGORIES.filter((category) =>
    `${category.id} ${category.label} ${category.desc}`
      .toLocaleLowerCase("pt-BR")
      .includes(normalizedQuery),
  );
  const filteredCollections = COLLECTIONS.filter((collection) =>
    `${collection.title} ${collection.items}`
      .toLocaleLowerCase("pt-BR")
      .includes(normalizedQuery),
  );

  return (
    <PageLayout
      seo={{
        title: "Explorar — PCH",
        description: "Descubra novas práticas e categorias terapêuticas.",
        path: "/explorar",
      }}
      currentPage="Explorar"
      showBackButton={false}
      hideHeader
    >
      <div className="streaming-container py-24 space-y-16 min-h-screen">
        <header className="max-w-2xl space-y-6">
           <Badge variant="outline" className="border-primary/20 text-primary py-1 px-4 uppercase tracking-[0.2em] font-black text-[10px] rounded-full">
              Catálogo Completo
           </Badge>
           <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white">Explorar</h1>
           <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" />
              <Input 
                aria-label="Buscar categorias e coleções"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por sentimento, categoria ou coleção..."
                className="h-16 pl-16 bg-white/5 border-white/5 rounded-2xl text-lg focus-visible:ring-primary/20 focus-visible:border-primary/30 transition-all"
              />
           </div>
        </header>

        <figure className="mb-12">
          <div className="relative overflow-hidden rounded-3xl">
            <img src="/imagens/explorar.webp" alt="Janela aberta para o céu do entardecer: Explorar" className="w-full h-[70vh] object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
              <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">Explorar</p>
              <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">Olhar para fora para voltar para dentro.</p>
            </figcaption>
          </div>
          <p className="mt-5 text-center text-white/60 leading-relaxed max-w-xl mx-auto">Vídeos e aulas para respirar antes de aprofundar.</p>
        </figure>

        <section className="space-y-8">
           <div className="flex items-center gap-3">
              <div className="w-1.5 h-6 bg-primary rounded-full" />
              <h2 className="text-2xl font-bold tracking-tight">Categorias em Destaque</h2>
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCategories.map((cat, i) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-8 flex flex-col justify-between h-64 group"
                >
                  <div className="flex justify-between items-start">
                    <div className={`p-4 rounded-2xl ${cat.color}`}>
                       <cat.icon className="w-6 h-6" />
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-2xl font-bold text-white group-hover:text-primary transition-colors">{cat.label}</h3>
                    <p className="text-sm text-white/40 font-light leading-relaxed">{cat.desc}</p>
                  </div>
                </motion.div>
              ))}
           </div>
        </section>

        <section className="space-y-8">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-primary rounded-full" />
                <h2 className="text-2xl font-bold tracking-tight">Coleções Originais</h2>
              </div>
              <Link to="/biblioteca-exercicios" className="text-xs font-black uppercase tracking-[0.2em] text-primary hover:underline">Ver Todas</Link>
           </div>

           <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {filteredCollections.map((coll) => (
                <motion.div
                  key={coll.title}
                  className="aspect-[3/4] relative rounded-2xl overflow-hidden group border border-white/5"
                >
                   <div className={`absolute inset-0 opacity-20 ${coll.color}`} />
                   <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                   <div className="absolute inset-0 p-6 flex flex-col justify-end">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">{coll.items}</span>
                      <h4 className="text-xl font-bold text-white leading-tight">{coll.title}</h4>
                   </div>
                </motion.div>
              ))}
           </div>
        </section>
        {normalizedQuery && filteredCategories.length === 0 && filteredCollections.length === 0 && (
          <p role="status" className="text-center text-muted-foreground">
            Nenhuma categoria ou coleção corresponde à busca.
          </p>
        )}
      </div>
    </PageLayout>
  );
};

export default Explorar;
