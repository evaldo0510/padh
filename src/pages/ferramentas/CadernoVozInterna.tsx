import React from "react";
import { NotebookPen, BookOpen, Brain, PenTool, Lightbulb } from "lucide-react";
import FerramentaHero from "@/components/ferramentas/FerramentaHero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PageLayout from "@/components/layout/PageLayout";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import toolImage from "@/assets/tool-caderno-voz.jpg";
import { pagesSEO } from "@/lib/seo-config";
import ScientificValidation from "@/components/sections/ScientificValidation";
const CadernoVozInterna = () => {
  const contentAnim = useScrollAnimation(0.15);
  const stimuliAnim = useScrollAnimation(0.15);
  const theoryAnim = useScrollAnimation(0.15);
  const estimulos = [
    {
      emocao: "Medo",
      estimulo: '"Fingi que estava tudo bem... e quase acreditei."',
    },
    {
      emocao: "Raiva",
      estimulo: '"Há um grito que mora no meu sorriso."',
    },
    {
      emocao: "Amor",
      estimulo: '"Te perdoei, mas me esqueci de avisar meu coração."',
    },
    {
      emocao: "Cansaço",
      estimulo: '"Estou tão cansado que até meu sono está dormindo."',
    },
    {
      emocao: "Esperança",
      estimulo: '"Ainda acredito no impossível — com um pouco de raiva."',
    },
  ];
  return (
    <PageLayout
      seo={pagesSEO.cadernoVozInterna}
      currentPage="Caderno de Voz Interna"
    >
      {" "}
      <FerramentaHero
        icon={NotebookPen}
        badgeLabel="Ferramenta 4 — P.A.D.H."
        title={
          <>
            Caderno de{" "}
            <span className="text-primary italic">Voz Interna Poética</span>
          </>
        }
        subtitle="O Diário Onde a Alma Gagueja Verdade"
        description="Oferecer um espaço de escrita para observar pensamentos, emoções e necessidades com curiosidade e sem julgamento — a escrita como oráculo e ferramenta de autoconhecimento profundo."
        image={{
          src: toolImage,
          alt: "Caderno de Voz Interna — diário poético",
        }}
      />{" "}
      {/* Objetivo e Modo de Uso */}
      <section className="py-20 border-t border-border/30">
        {" "}
        <div
          ref={contentAnim.ref}
          className={`container mx-auto px-6 transition-all duration-1000 ${
            contentAnim.isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-12"
          }`}
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Card className="border-border/50 mb-8">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-2xl font-heading flex items-center gap-3">
                  {" "}
                  <Brain className="spiritual-icon spiritual-icon-xl text-primary" />{" "}
                  Objetivo Terapêutico{" "}
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4 text-muted-foreground leading-relaxed">
                {" "}
                <p>
                  {" "}
                  Permitir que o cliente{" "}
                  <strong className="text-foreground">
                    acesse, registre e se reconecte com suas vozes internas
                  </strong>
                  , emoções ambíguas e desejos não nomeados através de uma
                  escrita livre, guiada por estímulos poéticos.{" "}
                </p>{" "}
                <p>
                  {" "}
                  É um processo de{" "}
                  <strong className="text-foreground">
                    diálogo interno mediado pela metáfora
                  </strong>
                  , onde o sujeito pode escrever, responder, brigar e acolher
                  suas próprias partes.{" "}
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-border/50 mb-8">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-2xl font-heading flex items-center gap-3">
                  {" "}
                  <BookOpen className="spiritual-icon spiritual-icon-xl text-primary" />{" "}
                  Como Funciona na Prática{" "}
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-6">
                {" "}
                <div>
                  {" "}
                  <h4 className="font-heading font-semibold text-foreground mb-2">
                    1. Estímulo Poético Inicial
                  </h4>{" "}
                  <p className="text-sm text-muted-foreground mb-3">
                    {" "}
                    O terapeuta oferece uma frase-poema, um verso inacabado, ou
                    um verso contraditório como disparador:{" "}
                  </p>{" "}
                  <div className="space-y-2">
                    {" "}
                    {[
                      '"Sinto falta do que ainda nem vivi."',
                      '"Tenho medo de melhorar."',
                      '"Sou eu... ou só uma versão de mim que não quero mais vestir?"',
                    ].map((v, i) => (
                      <div
                        key={i}
                        className="bg-primary/5 border border-primary/10 p-3 rounded-lg"
                      >
                        {" "}
                        <p className="poem-text text-sm text-muted-foreground italic">
                          {v}
                        </p>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-heading font-semibold text-foreground mb-2">
                    2. Instrução Terapêutica
                  </h4>{" "}
                  <div className="bg-primary/5 border border-primary/10 p-4 rounded-lg">
                    {" "}
                    <p className="text-sm text-muted-foreground italic">
                      "A partir desse verso, escreva por 5 a 10 minutos como se
                      você estivesse escutando uma parte de si mesma te contando
                      algo. Não corrija, não censure, não revise. Apenas escute
                      e escreva."{" "}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-heading font-semibold text-foreground mb-2">
                    3. Reflexão
                  </h4>{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Após o tempo, o cliente comenta sobre{" "}
                    <strong className="text-foreground">
                      o que foi surpreendente
                    </strong>
                    , qual parte parecia mais autêntica, o que ficou por
                    dizer.{" "}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-heading font-semibold text-foreground mb-2">
                    4. Retorno Criativo
                  </h4>{" "}
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {" "}
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>Um poema
                      finalizado
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>Uma carta para
                      si mesmo
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>Um exercício
                      de performance (ler em voz alta)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>Uma devolutiva
                      ilustrada (desenho, colagem)
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Estímulos */}
      <section className="py-20 border-t border-border/30 relative overflow-hidden">
        {" "}
        <div className="absolute inset-0 gradient-warm" />{" "}
        <div
          ref={stimuliAnim.ref}
          className={`relative container mx-auto px-6 transition-all duration-1000 ${
            stimuliAnim.isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-12"
          }`}
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <p className="text-sm uppercase tracking-[0.2em] text-primary mb-3 font-medium">
                Biblioteca
              </p>{" "}
              <h2 className="text-3xl font-heading font-bold text-foreground">
                Estímulos Poéticos
              </h2>{" "}
            </div>{" "}
            <div className="space-y-3">
              {" "}
              {estimulos.map((item, i) => (
                <Card
                  key={i}
                  className="border-border/50 hover:border-primary/20 transition-colors"
                >
                  {" "}
                  <CardContent className="p-5 flex items-start gap-4">
                    {" "}
                    <span className="text-xs uppercase tracking-widest text-primary font-medium min-w-[80px]">
                      {item.emocao}
                    </span>{" "}
                    <p className="poem-text text-sm text-foreground/80 italic">
                      {item.estimulo}
                    </p>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
            <div className="mt-8 poem-block text-center">
              {" "}
              <p className="poem-text text-foreground/80">
                "O que você escreveu hoje…
                <br /> é o que seu silêncio gritou por anos?"{" "}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Fundamentos */}
      <section className="py-20 border-t border-border/30">
        {" "}
        <div
          ref={theoryAnim.ref}
          className={`container mx-auto px-6 transition-all duration-1000 ${
            theoryAnim.isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-12"
          }`}
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Card className="border-border/50">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-xl font-heading">
                  Fundamentos Teóricos
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>Dialoga com a
                    técnica de{" "}
                    <strong className="text-foreground">
                      escrita automática de Freud e Breton
                    </strong>
                    , mas com direção terapêutica.
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>Baseado no{" "}
                    <strong className="text-foreground">
                      Modelo dos Estados do Ego
                    </strong>{" "}
                    (Análise Transacional): cada parte que emerge é uma
                    subpersonalidade.
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>Favorece o{" "}
                    <strong className="text-foreground">
                      processo de integração emocional
                    </strong>
                    , ao dar palavra e forma ao que é silenciado.
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>Inspiração em
                    práticas de{" "}
                    <strong className="text-foreground">
                      journaling terapêutico
                    </strong>
                    , com ênfase poética, simbólica, imagética.
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              {" "}
              {[
                {
                  title: "Entre sessões",
                  desc: "Como tarefa poética para continuar o processo.",
                },
                {
                  title: "Momentos de crise",
                  desc: "Como ancoragem escrita em emergências emocionais.",
                },
                {
                  title: "Transição de ciclos",
                  desc: "Luto, término, recomeço — rituais de passagem.",
                },
                {
                  title: "Adolescentes",
                  desc: "Libera a expressão sem precisar falar diretamente.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg border border-border/50 bg-card/50"
                >
                  {" "}
                  <h4 className="font-heading font-semibold text-foreground text-sm mb-1">
                    {item.title}
                  </h4>{" "}
                  <p className="text-xs text-muted-foreground">
                    {item.desc}
                  </p>{" "}
                </div>
              ))}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {/* Exercício Prático */}
      <section className="py-20 border-t border-border/30 relative overflow-hidden">
        {" "}
        <div className="absolute inset-0 gradient-mesh" />{" "}
        <div className="relative container mx-auto px-6">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium mb-4">
                {" "}
                <PenTool className="spiritual-icon spiritual-icon-sm" />{" "}
                Pratique Agora{" "}
              </div>{" "}
              <h2 className="text-3xl font-heading font-bold text-foreground">
                Exercício: 7 Dias de Voz Interna
              </h2>{" "}
              <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
                Um roteiro semanal de estímulos poéticos para criar o hábito da
                escuta interior.
              </p>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              {[
                {
                  dia: "Dia 1 — Escuta",
                  estimulo: '"Hoje minha voz interna diz..."',
                  instrucao:
                    "Escreva por 5 minutos sem parar. O que vier, veio.",
                },
                {
                  dia: "Dia 2 — Contradição",
                  estimulo: '"Fingi que estava bem, mas por dentro..."',
                  instrucao:
                    "Explore a distância entre o que mostra e o que sente.",
                },
                {
                  dia: "Dia 3 — Desejo",
                  estimulo: '"Se eu pudesse pedir uma coisa ao silêncio..."',
                  instrucao: "O que você pediria se ninguém ouvisse?",
                },
                {
                  dia: "Dia 4 — Gratidão Honesta",
                  estimulo: '"Sou grato até pelo que doeu, porque..."',
                  instrucao:
                    "Agradeça algo difícil. Veja o que muda na escrita.",
                },
                {
                  dia: "Dia 5 — Carta",
                  estimulo: '"Querida versão de mim que sofreu..."',
                  instrucao:
                    "Escreva uma carta poética para seu eu do passado.",
                },
                {
                  dia: "Dia 6 — Futuro",
                  estimulo: '"Daqui a um ano, quero poder dizer..."',
                  instrucao: "Projete um verso-promessa. Guarde-o.",
                },
                {
                  dia: "Dia 7 — Integração",
                  estimulo: '"Releia tudo que escreveu esta semana."',
                  instrucao:
                    "Escolha 1 verso de cada dia e monte um poema completo — seu autorretrato poético semanal.",
                },
              ].map((item, i) => (
                <Card key={i} className="border-border/50">
                  {" "}
                  <CardContent className="p-5">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading text-sm font-bold shrink-0">
                        {i + 1}
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <h4 className="font-heading font-semibold text-foreground text-sm mb-1">
                          {item.dia}
                        </h4>{" "}
                        <div className="poem-block my-2">
                          {" "}
                          <p className="poem-text text-sm text-foreground/80 italic">
                            {item.estimulo}
                          </p>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground">
                          {item.instrucao}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
            <Card className="border-primary/20 bg-primary/[0.02] mt-8">
              {" "}
              <CardContent className="p-6">
                {" "}
                <h4 className="font-heading font-semibold text-foreground mb-3">
                  📖 Como Usar com Clientes
                </h4>{" "}
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <strong className="text-foreground">
                      Tarefa entre sessões:
                    </strong>{" "}
                    Envie 1 estímulo por dia via WhatsApp. Na sessão seguinte, o
                    cliente traz o caderno para compartilhar.
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <strong className="text-foreground">
                      Caderno físico:
                    </strong>{" "}
                    Incentive o uso de um caderno bonito, dedicado apenas à voz
                    interna — o gesto de abrir o caderno vira ritual.
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <strong className="text-foreground">Sem revisão:</strong> A
                    regra de ouro: nunca reler para corrigir. Reler apenas para
                    se escutar.
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <strong className="text-foreground">
                      Anonimato opcional:
                    </strong>{" "}
                    Se o cliente resistir, sugira escrever em terceira pessoa
                    —"Ela sentia que..." — até estar pronto para usar"eu".
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      
      <section className="py-16 border-t border-border/30">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <p className="text-xs uppercase tracking-[0.2em] text-primary mb-3 font-medium">Prática ampliada</p>
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Aprofundamento: registrar, escutar e responder</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">O caderno é um espaço de observação, não uma prova de positividade. Pensamentos podem ser intensos sem serem fatos; a pessoa pode registrar dúvida, ambivalência ou ausência de palavras.</p>
            </div>
            <div className="space-y-5">
              <article className="rounded-xl border border-border/50 bg-card/60 p-5 md:p-6">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-3">Modelo de registro</h3>
                <p className="text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-line">Situação (o que aconteceu, de forma observável); voz ou pensamento que apareceu; emoção que reconheço; necessidade ou valor importante; resposta mais realista e respeitosa; próximo passo escolhido.</p>
              </article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5 md:p-6">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-3">Perguntas para aprofundar</h3>
                <p className="text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-line">“O que essa voz diz exatamente?”; “Que evidências tenho e o que estou supondo?”; “Eu falaria assim com alguém de quem gosto?”; “Que resposta reconhece a dificuldade sem me atacar?”; “O que está sob meu controle agora?”.</p>
              </article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5 md:p-6">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-3">Exemplo</h3>
                <p className="text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-line">Voz automática: “Eu estrago tudo.” Resposta cuidadosa: “Estou frustrado com este resultado; isso não resume quem sou. Posso identificar uma coisa para ajustar.” A resposta não precisa soar positiva, apenas mais justa e concreta.</p>
              </article>
              <article className="rounded-xl border border-primary/30 bg-primary/5 p-5">
                <h3 className="font-heading font-semibold text-foreground mb-2">Palavra hipnótica · acolher</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Escrever sem corrigir: a palavra acolhida baixa a defesa e mostra o que se repete.</p>
              </article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5 md:p-6">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-3">Revisão sem cobrança</h3>
                <p className="text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-line">Ao reler, procure padrões e necessidades, não defeitos. É permitido não reler, apagar um rascunho ou escrever “não sei”. Não transforme uma entrada isolada em conclusão sobre a personalidade.</p>
              </article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5 md:p-6">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-3">Privacidade e continuidade</h3>
                <p className="text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-line">Registre apenas o que deseja guardar. A disponibilidade de histórico e a privacidade dependem de como o aplicativo armazena os dados; não prometa confidencialidade absoluta se isso não estiver tecnicamente garantido.</p>
              </article>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground border-l-2 border-primary/40 pl-4">Se a escrita aumentar o sofrimento, pause e escolha uma atividade de aterramento ou apoio humano. O caderno não substitui atendimento profissional quando necessário.</p>
          </div>
        </div>
      </section>
      
      <section className="py-16 border-t border-border/30"><div className="container mx-auto px-6"><div className="max-w-4xl mx-auto"><p className="text-xs uppercase tracking-[0.2em] text-primary mb-3 font-medium">Guia de aplicação</p><h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground">Modelo completo de registro</h2><p className="mt-4 text-muted-foreground leading-relaxed">Use uma página por situação, sem obrigação de responder a todos os campos. O objetivo é organizar a experiência com gentileza, não vigiar pensamentos nem produzir uma interpretação definitiva.</p><div className="mt-6 grid gap-4 md:grid-cols-2">              <article className="rounded-xl border border-border/50 bg-card/60 p-5"><h3 className="font-heading text-lg font-semibold text-foreground mb-2">1. Situação observável</h3><p className="text-sm leading-relaxed text-muted-foreground">O que aconteceu, de forma concreta? Registre apenas o que você viu, ouviu ou fez, evitando adivinhar intenções de outras pessoas.</p></article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5"><h3 className="font-heading text-lg font-semibold text-foreground mb-2">2. Voz automática</h3><p className="text-sm leading-relaxed text-muted-foreground">Que frase apareceu na sua mente? Escreva-a entre aspas, como um pensamento que surgiu — não como um fato comprovado.</p></article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5"><h3 className="font-heading text-lg font-semibold text-foreground mb-2">3. Emoção e necessidade</h3><p className="text-sm leading-relaxed text-muted-foreground">Nomeie uma ou duas emoções e pergunte o que pode estar precisando: descanso, respeito, segurança, pertencimento, clareza ou limite.</p></article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5"><h3 className="font-heading text-lg font-semibold text-foreground mb-2">4. Resposta equilibrada</h3><p className="text-sm leading-relaxed text-muted-foreground">Experimente responder como responderia a alguém querido: reconheça a dificuldade sem exagerar nem minimizar. Inclua o que ainda não sabe.</p></article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5"><h3 className="font-heading text-lg font-semibold text-foreground mb-2">5. Próximo passo viável</h3><p className="text-sm leading-relaxed text-muted-foreground">Escolha um gesto pequeno e observável, ou decida conscientemente esperar. Você não precisa resolver tudo nesta página.</p></article></div><article className="mt-4 rounded-xl border border-primary/20 bg-primary/[0.03] p-5"><h3 className="font-heading text-lg font-semibold text-foreground mb-2">Exemplo preenchido</h3><p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">Situação: recebi uma mensagem curta e não tive resposta depois.\nVoz automática: “Fiz alguma coisa errada; ninguém quer falar comigo.”\nEmoção/necessidade: ansiedade; preciso de clareza e conexão.\nResposta possível: “Não sei por que a pessoa não respondeu. Há várias explicações. Posso esperar e perguntar diretamente se for importante.”\nPróximo passo: deixar o telefone de lado por 20 minutos e retomar uma atividade.</p></article><p className="mt-5 text-sm leading-relaxed text-muted-foreground border-l-2 border-primary/40 pl-4">A participação é voluntária. Se a atividade causar desconforto, pause ou encerre. Não use as respostas para diagnosticar, impor interpretações ou substituir apoio profissional.</p></div></div></section>
      {/* Aprofundamento autoral (Evaldo, 2026-12-18) */}
      <section className="py-16 border-t border-border/30">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs uppercase tracking-[0.2em] text-primary mb-3 font-medium">Ferramenta 2 de 8 · Trilha Viver</p>
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground">A escuta que vira escrita</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">Depois do espelho, a pessoa precisa ouvir a própria voz. O Caderno transforma quem lê em autor da própria escuta: escrita livre guiada por estímulos poéticos, sem correção e sem plateia.</p>
            
            <figure className="mt-12">
              <div className="relative overflow-hidden rounded-3xl">
                <img src="/imagens/caderno-voz-interna.webp" alt="Caderno aberto em branco com caneta descansando: a escuta que vira escrita" className="w-full h-[70vh] object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                  <p className="text-xs uppercase tracking-[0.3em] text-amber-200/90 mb-2">Abertura</p>
                  <p className="font-heading text-2xl md:text-4xl font-bold text-white leading-tight">A sua voz interna já está falando.</p>
                </figcaption>
              </div>
              <p className="mt-5 text-center text-muted-foreground leading-relaxed max-w-xl mx-auto">Antes de escrever, escute o que se repete aí dentro.</p>
            </figure>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <article className="rounded-xl border border-border/50 bg-card/60 p-5">
                <h3 className="font-heading font-semibold text-foreground mb-2">Quando usar</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Quando a pessoa já se reconheceu numa imagem e precisa dar palavra ao que sente, dia após dia.</p>
              </article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5">
                <h3 className="font-heading font-semibold text-foreground mb-2">O que ela não é</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Não é diário de desabafo sem direção nem terapia pela escrita. É prática de escuta com estímulo, ritmo e retorno.</p>
              </article>
              <article className="rounded-xl border border-border/50 bg-card/60 p-5">
                <h3 className="font-heading font-semibold text-foreground mb-2">Próximo passo</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Poema-Funil, ferramenta 3: da superfície à raiz.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <ScientificValidation tool="caderno-voz-interna" />{" "}
    </PageLayout>
  );
};
export default CadernoVozInterna;
