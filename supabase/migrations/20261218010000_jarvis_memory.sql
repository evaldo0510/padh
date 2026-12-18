-- Memória durável do Jarvis do Evaldo (Fase 1, fechado: só ele).
-- Fatos que Evaldo manda guardar ("Jarvis, aprende isso: ..."), com origem e
-- data. Sem dado de paciente/cliente. Leitura só do dono; escrita só service_role.
create table if not exists public.jarvis_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  fact text not null check (char_length(fact) between 1 and 1000),
  source text not null default 'conversa',
  created_at timestamptz not null default now()
);

alter table public.jarvis_memory enable row level security;

drop policy if exists "jarvis_memory_select_own" on public.jarvis_memory;
create policy "jarvis_memory_select_own"
  on public.jarvis_memory for select
  to authenticated
  using (auth.uid() = user_id);

grant select on public.jarvis_memory to authenticated;
grant all on public.jarvis_memory to service_role;
