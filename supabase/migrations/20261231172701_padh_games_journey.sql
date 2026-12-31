-- PADH Games | Parte 5. Migração aditiva. Execute UMA vez, como migration
-- Supabase, após conferir projeto PADH e ausência das duas tabelas.
-- Nenhuma alteração em auth, Jarvis, livro, curso ou outras tabelas.
begin;

create table public.game_activities (
  game_id text not null check (game_id in ('laboratorio','prisao-interior','batalha-interior')),
  activity_id text not null check (activity_id ~ '^[a-z][a-z0-9-]{0,39}$'),
  title text not null check (char_length(title) between 1 and 100),
  display_order smallint not null check (display_order > 0),
  primary key (game_id, activity_id),
  unique (game_id, display_order)
);
insert into public.game_activities(game_id,activity_id,title,display_order) values
('laboratorio','atencao','Atenção',1),
('laboratorio','emocao','Emoção e Corpo',2),
('laboratorio','memoria','Memória e Associação',3),
('laboratorio','imaginacao','Imaginação',4),
('laboratorio','escolha','Interpretação e Escolha',5),
('prisao-interior','autoimagem','Autoimagem',1),
('prisao-interior','rejeicao','Rejeição',2),
('prisao-interior','culpa','Culpa',3),
('prisao-interior','medo','Medo',4),
('prisao-interior','ansiedade','Ansiedade',5),
('prisao-interior','comparacao','Comparação',6),
('prisao-interior','aprovacao','Aprovação',7),
('batalha-interior','mensagem','A mensagem em silêncio',1),
('batalha-interior','limites','O convite e o limite',2),
('batalha-interior','feedback','O eco da crítica',3),
('batalha-interior','possibilidades','A porta do novo',4),
('batalha-interior','decisao','O ponto de encontro',5);

create table public.game_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null,
  activity_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id,game_id,activity_id),
  foreign key (game_id,activity_id) references public.game_activities(game_id,activity_id)
);
-- PK cobre leitura por usuário + sala; índice atende FK.
create index game_progress_activity_idx on public.game_progress(game_id,activity_id);
alter table public.game_activities enable row level security;
alter table public.game_progress enable row level security;
-- Remover grants implícitos do Supabase, habilitar somente o necessário.
revoke all on public.game_activities from public, anon, authenticated;
revoke all on public.game_progress from public, anon, authenticated;
grant select on public.game_activities to authenticated;
grant select on public.game_progress to authenticated;
grant insert (user_id,game_id,activity_id) on public.game_progress to authenticated;

create policy game_activities_read on public.game_activities
  for select to authenticated using (true);
create policy game_progress_read_own on public.game_progress
  for select to authenticated
  using ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') <> 'true');
create policy game_progress_insert_own on public.game_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') <> 'true');
-- Sem UPDATE: a primeira conclusão registrada é imutável; INSERT ON CONFLICT DO NOTHING.
-- Sem DELETE via cliente nesta fase; exclusão de conta usa ON DELETE CASCADE.
-- Horário é da primeira sincronização, não uma prova do horário real da atividade.
comment on table public.game_progress is 'PADH: marcos educativos concluídos, identificadores apenas; não é prontuário, avaliação clínica nem ranking.';
comment on column public.game_progress.completed_at is 'Primeiro registro no servidor; pode ocorrer depois da experiência offline.';
commit;
