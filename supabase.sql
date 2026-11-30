-- Volta Cliente | modelo para nuvem (Supabase). NÃO está ligado ao app ainda.
-- Cada negócio (usuário) só enxerga os próprios clientes (RLS).
create table perfis (
  user_id uuid primary key references auth.users on delete cascade,
  nome text, fone text,
  msg_sumiu text, msg_pos text, msg_aniv text
);
create table clientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  nome text not null, fone text, servico text,
  intervalo_dias int not null default 30 check (intervalo_dias between 1 and 365),
  nascimento text, obs text, contato_em date, criado date default current_date
);
create table visitas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  cliente_id uuid not null references clientes on delete cascade,
  data date not null, servico text, valor numeric(12,2) default 0
);
create index on visitas (cliente_id, data);
alter table perfis enable row level security;
alter table clientes enable row level security;
alter table visitas enable row level security;
create policy "meus perfis" on perfis for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "meus clientes" on clientes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "minhas visitas" on visitas for all using (user_id = auth.uid()) with check (user_id = auth.uid());
