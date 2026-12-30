import React from "react";
import PageLayout from "@/components/layout/PageLayout";

const Privacidade: React.FC = () => (
  <PageLayout seo={{ title: "Política de Privacidade — PADH", description: "Como o PADH trata seus dados, conforme a LGPD.", path: "/privacidade" }} currentPage="Privacidade">
    <div className="container mx-auto px-6 py-16 max-w-3xl space-y-6">
      <h1 className="text-4xl font-heading font-bold">Política de Privacidade</h1>
      <p className="text-muted-foreground">Última atualização: 30 de dezembro de 2026. Responsável: Evaldo de Jesus Santana (Mente Feliz Terapias).</p>
      {[
        ["O que coletamos", "Dados de conta (nome e e-mail) quando você se cadastra, seu progresso e registros que você mesmo escreve nas ferramentas, e dados técnicos de uso para manter o site funcionando."],
        ["Para que usamos", "Para você acessar o conteúdo, salvar seu progresso, conversar com o Doutor Poesia e receber comunicações que você pedir. Não vendemos seus dados."],
        ["Doutor Poesia e IA", "As conversas com o Doutor Poesia são processadas por modelo de IA para gerar a resposta. Não envie dados de terceiros nem informações que você não queira processadas."],
        ["Seus direitos (LGPD)", "Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento pelo e-mail mentefelizterapias@gmail.com."],
        ["Cookies e armazenamento local", "Usamos armazenamento local do navegador para lembrar preferências, progresso e manter sua sessão."],
        ["Segurança", "Adotamos medidas técnicas para proteger seus dados e limitamos o acesso administrativo ao responsável."],
      ].map(([t, d]) => (
        <section key={t} className="space-y-2">
          <h2 className="text-2xl font-heading font-semibold">{t}</h2>
          <p className="text-muted-foreground leading-relaxed">{d}</p>
        </section>
      ))}
    </div>
  </PageLayout>
);
export default Privacidade;
