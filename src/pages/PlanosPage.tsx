import React, { useState } from "react";
import PageLayout from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth, PRODUCT_PRISAO_INTERIOR, PRODUCT_FORMACAO_PCH } from "@/hooks/useAuth";
import { usePurchase } from "@/hooks/usePurchase";
import CheckoutDialog, { PLAN_OPTIONS, type PlanKey } from "@/components/checkout/CheckoutDialog";

const PLAN_FEATURES: Record<PlanKey, string[]> = {
  mensal: ["Acesso aos conteúdos básicos", "Progresso salvo na nuvem", "Cancele quando quiser"],
  anual: ["Acesso completo por 1 ano", "Economia significativa", "Suporte prioritário", "Materiais bônus"],
  vitalicio: ["Acesso vitalício ilimitado", "Atualizações para sempre", "Certificação inclusa", "Comunidade VIP"],
};

const PlanosPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  
  const productId = searchParams.get("product") === "formacao" ? PRODUCT_FORMACAO_PCH : PRODUCT_PRISAO_INTERIOR;
  const productName = productId === PRODUCT_FORMACAO_PCH ? "Formação em PCH" : "Prisão Interior — Jornada";
  
  const { hasAccess } = usePurchase(productId);
  const [open, setOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanKey>("vitalicio");

  const choose = (plan: PlanKey) => {
    if (hasAccess) { 
      navigate(productId === PRODUCT_FORMACAO_PCH ? "/formacao" : "/meu-produto"); 
      return; 
    }
    if (!isAuthenticated) { navigate("/login", { state: { from: `/planos?product=${searchParams.get("product")}` } }); return; }
    setSelectedPlan(plan);
    setOpen(true);
  };

  return (
    <PageLayout
      seo={{ 
        title: `Planos — ${productName}`, 
        description: "Escolha o plano ideal para sua transformação.", 
        path: "/planos" 
      }}
      currentPage="Planos"
    >
      <div className="container mx-auto px-6 py-20">
        <div className="text-center mb-14 max-w-2xl mx-auto space-y-4">
          <Badge className="bg-primary/10 text-primary border-primary/20">
            <Sparkles className="w-3 h-3 mr-1" /> {productId === PRODUCT_FORMACAO_PCH ? "Profissional" : "Transformação"}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-heading font-bold">Escolha seu plano</h1>
          <p className="text-muted-foreground text-lg">
            {productId === PRODUCT_FORMACAO_PCH 
              ? "Invista na sua carreira e torne-se um especialista em Poesia Cognitiva Hipnótica."
              : "Embarque na jornada de libertação emocional com o plano ideal para você."}
          </p>
        </div>


        <figure className="max-w-4xl mx-auto mb-16">
          <div className="relative overflow-hidden rounded-3xl">
            <img src="/imagens/planos.webp" alt="Escada de pedra subindo para a luz: os planos do PADH" className="w-full h-[70vh] object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
              <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">Planos</p>
              <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">Degrau por degrau, no seu ritmo.</p>
            </figcaption>
          </div>
          <p className="mt-5 text-center text-muted-foreground leading-relaxed max-w-xl mx-auto">Comece onde você está. A travessia não pede pressa.</p>
        </figure>

        <section className="max-w-5xl mx-auto mb-16">
          <h2 className="text-3xl font-heading font-bold text-center mb-3">A escada do PADH</h2>
          <p className="text-center text-muted-foreground mb-8">Comece gratuito e suba degrau por degrau. Pagou, o e-mail da compra destrava o seu degrau.</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              ["Gratuito", "R$ 0", "Conta, diagnóstico e o Doutor Poesia lendo para você.", "/login"],
              ["Ferramenta avulsa", "R$ 67", "Uma das 8 ferramentas da PCH, destravada só para você.", "https://central-pagamentos-blush.vercel.app/?produto=padh-ferramenta"],
              ["Jornada Viver", "R$ 47/mês", "As 4 fases da travessia, ferramentas e biblioteca de práticas.", "https://central-pagamentos-blush.vercel.app/?produto=padh-jornada"],
              ["Livro-Curso", "R$ 197", "O livro que você pratica, capítulo a capítulo.", "https://central-pagamentos-blush.vercel.app/?produto=padh-livro-curso"],
              ["Formação completa", "R$ 1.497", "8 módulos em 4 etapas para conduzir outros com a PCH.", "https://central-pagamentos-blush.vercel.app/?produto=padh-formacao"],
              ["Acesso Total", "Tudo", "Viver, Formar e Ciência + conversa com o Doutor Poesia.", "/combo-padh"],
            ].map(([nome, preco, desc, href]) => (
              <Card key={nome} className="border-primary/20">
                <CardHeader>
                  <p className="text-sm font-semibold text-primary">{nome}</p>
                  <p className="text-3xl font-heading font-bold">{preco}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                  <Button asChild className="w-full">
                    <a href={href}>{preco === "R$ 0" ? "Começar gratuito" : "Quero este degrau"}</a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">Pagamento pela central oficial do Evaldo Poeta. Entrega assistida: após a confirmação, liberamos o acesso no e-mail da compra.</p>
        </section>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {PLAN_OPTIONS.map((opt) => {
            const featured = opt.key === "anual";
            return (
              <Card
                key={opt.key}
                className={`relative flex flex-col transition-all hover:shadow-xl ${
                  featured ? "border-primary shadow-lg md:scale-105" : "border-primary/10"
                }`}
              >
                {featured && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">Mais popular</Badge>
                )}
                <CardHeader className="text-center pb-3">
                  <div className="text-sm uppercase tracking-widest text-muted-foreground">{opt.label}</div>
                  <div className="text-4xl font-heading font-black text-primary mt-2">{opt.priceLabel}</div>
                  <div className="text-xs text-muted-foreground mt-1">{opt.helper}</div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <ul className="space-y-2 mb-6 flex-1">
                    {PLAN_FEATURES[opt.key].map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => choose(opt.key)}
                    className="w-full"
                    variant={featured ? "default" : "outline"}
                    size="lg"
                  >
                    {hasAccess ? "Acessar" : "Escolher " + opt.label.toLowerCase()}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-10">
          Checkout temporariamente indisponível: nenhum pagamento é processado nesta página.
        </p>
      </div>

      <CheckoutDialog
        open={open}
        onOpenChange={setOpen}
        productName={productName}
        defaultPlan={selectedPlan}
      />
    </PageLayout>
  );
};

export default PlanosPage;
