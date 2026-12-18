# Lote SEO PADH — 18/12/2026 (para homologação)

Origem: auditoria dos 20 itens de SEO de 18/12/2026 (PADH 4,5/20).
Decisão do Evaldo: depois do PADH, seguir os outros sites até 20/20, nesta
ordem: **PADH → Pura Graça → Cathedra → Folheando a Fé**, cada lote com
homologação dele; Folheando sem redesign.

## O que este lote muda (sem layout/design/conteúdo visível)

1. `public/robots.txt`: sitemap anunciado no endereço oficial
   `padhpoesia.vercel.app` (antes: `padhpoesia.lovable.app`).
2. `public/sitemap.xml`: 22 URLs públicas reais no domínio oficial
   (home, formação, sobre, contato, ferramentas, fundamentação,
   ciência da poesia, combo, Prisão Interior, planos, explorar,
   biblioteca de exercícios, diagnóstico, diagnóstico da jornada e as
   8 páginas de venda). Fora: áreas logadas/admin/Jarvis e rotas
   protegidas (livro-curso, mapa cerebral, aula exclusiva, ferramentas
   internas, jornada, dashboard, prontuário, recursos clínicos).
3. `index.html`: schema Person (Evaldo de Jesus Santana, psicanalista
   clínico, criador da PCH) + Organization (PADH) + WebSite, com sameAs
   dos perfis oficiais (@oevaldopoeta, @folheandofe, TikTok
   @oevaldopoeta, folheandoafe.com.br), já na primeira entrega ao robô.
4. `SEOHead`: mesmo schema enriquecido nas páginas que usam PageLayout
   (title/descrição/canonical únicos por página já existiam ali).
5. `ProtectedRoute`: `noindex, nofollow` em toda área interna/logada.

## O que não muda

Layout, design, textos visíveis, rotas, login, Jarvis, preços e checkout.

## Próximo lote (fora deste PR)

- Pré-renderização das páginas públicas principais (texto pronto sem JS,
  item 1) e 404 real em vez de soft 404 (item 8): exige mudança de
  build/servidor, lote próprio com homologação.
- Search Console (itens 4 e 20) e Core Web Vitals (14–16): só fecham com
  os dados da conta do Evaldo.

## Riscos

- Baixo: arquivos estáticos + metadados. Reversível revertendo o merge.
- O Google pode levar dias/semanas para reler sitemap e schema.
