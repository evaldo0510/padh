import React, { useState, useMemo } from "react";
import {
  FlaskConical,
  Calendar,
  Tag,
  Wrench,
  Filter,
  Search,
  BookOpen,
  Brain,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageLayout from "@/components/layout/PageLayout";
import { Link } from "react-router-dom";
import { StudyCard } from "@/components/sections/ScientificValidation";
import heroImage from "@/assets/hero-ciencia-poesia.webp";
import ScienceStats from "@/components/sections/ScienceStats";
import {
  scientificStudies,
  getAllCategories,
  getAllYears,
  toolLabels,
  categoryColors,
  type StudyCategory,
  type ToolTag,
} from "@/lib/scientific-studies";
const CienciaPoesia = () => {
  const [activeCategory, setActiveCategory] = useState<StudyCategory | "all">(
    "all",
  );
  const [activeTool, setActiveTool] = useState<ToolTag | "all">("all");
  const [activeYear, setActiveYear] = useState<number | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const categories = getAllCategories();
  const years = getAllYears();
  const tools = Object.keys(toolLabels) as ToolTag[];
  const filteredStudies = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return scientificStudies.filter((s) => {
      if (activeCategory !== "all" && !s.categories.includes(activeCategory))
        return false;
      if (activeTool !== "all" && !s.tools.includes(activeTool)) return false;
      if (activeYear !== "all" && s.year !== activeYear) return false;
      if (
        query &&
        !(
          s.title.toLowerCase().includes(query) ||
          s.authors.toLowerCase().includes(query) ||
          s.journal.toLowerCase().includes(query) ||
          s.summary.toLowerCase().includes(query) ||
          s.results.toLowerCase().includes(query)
        )
      )
        return false;
      return true;
    });
  }, [activeCategory, activeTool, activeYear, searchQuery]);
  const clearFilters = () => {
    setActiveCategory("all");
    setActiveTool("all");
    setActiveYear("all");
    setSearchQuery("");
  };
  const hasFilters =
    activeCategory !== "all" ||
    activeTool !== "all" ||
    activeYear !== "all" ||
    searchQuery.trim() !== "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Ciência da Poesia — Estudos Científicos",
    description: `Mais de ${scientificStudies.length}
estudos publicados em revistas internacionais validam o uso terapêutico da poesia e fundamentam o P.A.D.H.`,
    url: "https://padhpoesia.lovable.app/ciencia-da-poesia",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: scientificStudies.length,
      itemListElement: scientificStudies.map((study, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "ScholarlyArticle",
          name: study.title,
          author: study.authors,
          datePublished: String(study.year),
          publisher: study.journal,
          description: study.summary,
          ...(study.link
            ? {
                url: study.link,
              }
            : {}),
        },
      })),
    },
    author: {
      "@type": "Person",
      name: "Evaldo de Jesus Santana",
    },
    publisher: {
      "@type": "Organization",
      name: "P.A.D.H.",
    },
  };
  return (
    <PageLayout
      seo={{
        title: "Ciência da Poesia — Estudos Científicos",
        description: `Mais de ${scientificStudies.length}
estudos sobre poesia, linguagem e cérebro reunidos como base de leitura do PADH, separando evidência, hipótese e proposta autoral.`,
        path: "/ciencia-da-poesia",
        jsonLd,
      }}
      currentPage="Ciência da Poesia"
    >
      {" "}
      {/* Hero */}
      <section className="relative overflow-hidden">
        {" "}
        <div className="absolute inset-0 gradient-glow" />{" "}
        <div className="relative container mx-auto px-6 py-20 text-center">
          {" "}
          <div className="animate-fade-in-up max-w-3xl mx-auto">
            {" "}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium mb-6">
              {" "}
              <FlaskConical className="spiritual-icon spiritual-icon-sm" /> Base
              Científica P.A.D.H.{" "}
            </div>{" "}
            <h1 className="text-4xl md:text-6xl font-heading font-bold mb-4 text-foreground">
              {" "}
              A <span className="text-primary italic">Ciência</span> por Trás da
              Poesia{" "}
            </h1>{" "}
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              {" "}
              {scientificStudies.length}
              estudos sobre poesia, linguagem e cérebro, reunidos como base
              de leitura — separando evidência, hipótese e proposta autoral
              da PCH.{" "}
            </p>{" "}
            <div className="mx-auto w-full max-w-lg mt-6">
              {" "}
              <img
                src={heroImage}
                alt="Ciência da Poesia — neurociência e linguagem poética"
                className="w-full rounded-xl shadow-lg opacity-90"
                width={1920}
                height={768}
              />{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}

      {/* Sequência da Ciência (organização de Evaldo, 2026-12-18) */}
      <section className="py-12 border-b border-border/20">
        <div className="container mx-auto px-6 max-w-5xl">
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-bold text-center">Trilha Ciência</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-center">A sequência da base</h2>
          <div className="mt-12 space-y-16">
              <figure>
                <div className="relative overflow-hidden rounded-3xl">
                  <img src="/imagens/ciencia-fundamentacao.webp" alt="Livro antigo com lupa de latão: a fundamentação" className="w-full h-[70vh] object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">1 · Fundamentação</p>
                    <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">Conceito com raiz, não com enfeite.</p>
                  </figcaption>
                </div>
                <p className="mt-5 text-center text-muted-foreground leading-relaxed max-w-xl mx-auto">Os conceitos que sustentam a abordagem, com fonte.</p>
              </figure>
              <figure>
                <div className="relative overflow-hidden rounded-3xl">
                  <img src="/imagens/ciencia-estudos.webp" alt="Frasco de vidro com luz dourada: os estudos" className="w-full h-[70vh] object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">2 · Estudos</p>
                    <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">Evidência com cautela, sempre.</p>
                  </figcaption>
                </div>
                <p className="mt-5 text-center text-muted-foreground leading-relaxed max-w-xl mx-auto">Estudo alheio é contexto — nunca prova da PCH.</p>
              </figure>
              <figure>
                <div className="relative overflow-hidden rounded-3xl">
                  <img src="/imagens/ciencia-mapa.webp" alt="Rede de luz dourada: o mapa cerebral" className="w-full h-[70vh] object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">3 · Mapa cerebral</p>
                    <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">A forma poética toca a rede viva.</p>
                  </figcaption>
                </div>
                <p className="mt-5 text-center text-muted-foreground leading-relaxed max-w-xl mx-auto">Ritmo e metáfora facilitam e intensificam — sem exagero.</p>
              </figure>
          </div>
          <div className="mt-16 grid gap-4 md:grid-cols-3">
            <Link to="/fundamentacao" className="rounded-2xl border border-border/50 bg-card/60 p-5 hover:border-primary/40 transition-colors">
              <div className="flex items-center justify-between"><BookOpen className="h-6 w-6 text-primary" /><span className="text-xs font-black text-muted-foreground">1</span></div>
              <h3 className="mt-3 font-bold">Fundamentação</h3>
              <p className="mt-1 text-sm text-muted-foreground">Os conceitos que sustentam a abordagem.</p>
            </Link>
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
              <div className="flex items-center justify-between"><FlaskConical className="h-6 w-6 text-primary" /><span className="text-xs font-black text-muted-foreground">2</span></div>
              <h3 className="mt-3 font-bold">Estudos</h3>
              <p className="mt-1 text-sm text-muted-foreground">A biblioteca de estudos, com fonte e cautela.</p>
            </div>
            <Link to="/mapa-cerebral" className="rounded-2xl border border-border/50 bg-card/60 p-5 hover:border-primary/40 transition-colors">
              <div className="flex items-center justify-between"><Brain className="h-6 w-6 text-primary" /><span className="text-xs font-black text-muted-foreground">3</span></div>
              <h3 className="mt-3 font-bold">Mapa cerebral</h3>
              <p className="mt-1 text-sm text-muted-foreground">Como a linguagem poética toca o cérebro.</p>
            </Link>
          </div>
        </div>
      </section>
      <ScienceStats /> {/* Search + Filters + Content */}
      <section className="py-16">
        {" "}
        <div className="container mx-auto px-6 max-w-5xl">
          {" "}
          {/* Search */}
          <div className="relative mb-8">
            {" "}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 spiritual-icon text-muted-foreground" />{" "}
            <Input
              type="text"
              placeholder="Buscar por título, autor, revista ou tema..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card border-border/50"
            />{" "}
          </div>{" "}
          <Tabs
            defaultValue="category"
            className="space-y-8"
            onValueChange={() => {
              setActiveCategory("all");
              setActiveTool("all");
              setActiveYear("all");
            }}
          >
            {" "}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              {" "}
              <TabsList className="grid h-auto w-full grid-cols-3 bg-card border border-border/50 p-1 sm:inline-flex sm:w-auto">
                {" "}
                <TabsTrigger value="category" className="min-h-11 min-w-0 whitespace-normal px-1.5 text-[10px] leading-tight gap-1 sm:px-3 sm:text-xs">
                  {" "}
                  <Tag className="h-3 w-3" /> Por Categoria{" "}
                </TabsTrigger>{" "}
                <TabsTrigger value="year" className="min-h-11 min-w-0 whitespace-normal px-1.5 text-[10px] leading-tight gap-1 sm:px-3 sm:text-xs">
                  {" "}
                  <Calendar className="h-3 w-3" /> Por Ano{" "}
                </TabsTrigger>{" "}
                <TabsTrigger value="tool" className="min-h-11 min-w-0 whitespace-normal px-1.5 text-[10px] leading-tight gap-1 sm:px-3 sm:text-xs">
                  {" "}
                  <Wrench className="h-3 w-3" /> Por Ferramenta{" "}
                </TabsTrigger>{" "}
              </TabsList>{" "}
              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-xs gap-1"
                >
                  {" "}
                  <Filter className="h-3 w-3" /> Limpar filtros{" "}
                </Button>
              )}
            </div>{" "}
            {/* Category Filter */}
            <TabsContent value="category" className="space-y-4">
              {" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                <Badge
                  variant={activeCategory === "all" ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setActiveCategory("all")}
                >
                  {" "}
                  Todas{" "}
                </Badge>{" "}
                {categories.map((cat) => (
                  <Badge
                    key={cat}
                    variant="outline"
                    className={`cursor-pointer ${activeCategory === cat ? categoryColors[cat] + " font-semibold" : ""}`}
                    onClick={() =>
                      setActiveCategory(cat === activeCategory ? "all" : cat)
                    }
                  >
                    {" "}
                    {cat}
                  </Badge>
                ))}
              </div>{" "}
            </TabsContent>{" "}
            {/* Year Filter */}
            <TabsContent value="year" className="space-y-4">
              {" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                <Badge
                  variant={activeYear === "all" ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setActiveYear("all")}
                >
                  {" "}
                  Todos{" "}
                </Badge>{" "}
                {years.map((year) => (
                  <Badge
                    key={year}
                    variant="outline"
                    className={`cursor-pointer ${activeYear === year ? "bg-primary/10 text-primary border-primary/20 font-semibold" : ""}`}
                    onClick={() =>
                      setActiveYear(year === activeYear ? "all" : year)
                    }
                  >
                    {" "}
                    {year}
                  </Badge>
                ))}
              </div>{" "}
            </TabsContent>{" "}
            {/* Tool Filter */}
            <TabsContent value="tool" className="space-y-4">
              {" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                <Badge
                  variant={activeTool === "all" ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setActiveTool("all")}
                >
                  {" "}
                  Todas{" "}
                </Badge>{" "}
                {tools.map((t) => (
                  <Badge
                    key={t}
                    variant="outline"
                    className={`cursor-pointer ${activeTool === t ? "bg-primary/10 text-primary border-primary/20 font-semibold" : ""}`}
                    onClick={() => setActiveTool(t === activeTool ? "all" : t)}
                  >
                    {" "}
                    {toolLabels[t]}
                  </Badge>
                ))}
              </div>{" "}
            </TabsContent>{" "}
          </Tabs>{" "}
          {/* Results */}
          <div className="mt-8 space-y-4">
            {" "}
            <p className="text-sm text-muted-foreground">
              {" "}
              {filteredStudies.length}
              {filteredStudies.length === 1
                ? "estudo encontrado"
                : "estudos encontrados"}
            </p>{" "}
            {filteredStudies.map((study) => (
              <StudyCard key={study.id} study={study} />
            ))}
            {filteredStudies.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                {" "}
                <p>
                  Nenhum estudo encontrado com os filtros selecionados.
                </p>{" "}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="mt-2"
                >
                  {" "}
                  Limpar filtros{" "}
                </Button>{" "}
              </div>
            )}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Referências e Organizações */}
      <section className="py-24 border-t border-border/30 bg-primary/[0.01]">
        {" "}
        <div className="container mx-auto px-6 max-w-4xl">
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl font-heading font-bold text-foreground mb-4">
              Referências e Organizações
            </h2>{" "}
            <p className="text-muted-foreground">
              Instituições de renome que fundamentam e promovem a terapia
              poética em nível global.
            </p>{" "}
          </div>{" "}
          <div className="glass-card p-8 rounded-2xl border-primary/10">
            {" "}
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
              {" "}
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                {" "}
                <span className="text-primary font-heading font-bold text-xl">
                  NAPT
                </span>{" "}
              </div>{" "}
              <div className="space-y-4">
                {" "}
                <h3 className="text-xl font-heading font-semibold text-foreground">
                  NAPT — National Association for Poetry Therapy
                </h3>{" "}
                <p className="text-muted-foreground leading-relaxed">
                  {" "}
                  Criada em 1980 nos Estados Unidos, a NAPT é uma organização
                  sem fins lucrativos dedicada a promover o uso da poesia e da
                  escrita como ferramentas de cura e crescimento pessoal. É a
                  principal referência mundial na formação e certificação de
                  terapeutas poéticos.{" "}
                </p>{" "}
                <a
                  href="https://poetrytherapy.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-primary-dark font-medium transition-colors"
                >
                  {" "}
                  Visitar site oficial <Tag className="spiritual-icon" />{" "}
                </a>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
    </PageLayout>
  );
};
export default CienciaPoesia;
