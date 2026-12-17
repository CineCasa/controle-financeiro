-- Caixa: cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar de novo sem perder dados.
create table if not exists public.documentos (
  user_id uuid not null default auth.uid() references auth.users(id),
  id text not null,
  data jsonb not null,
  atualizado timestamptz not null default now(),
  primary key (user_id, id)
);
create table if not exists public.documentos_historico (
  seq bigint generated always as identity primary key,
  user_id uuid not null,
  id text not null,
  data jsonb not null,
  trocado_em timestamptz not null default now()
);
alter table public.documentos enable row level security;
alter table public.documentos_historico enable row level security;

drop policy if exists ler on public.documentos;
create policy ler on public.documentos for select using (auth.uid() = user_id);
drop policy if exists criar on public.documentos;
create policy criar on public.documentos for insert with check (auth.uid() = user_id);
drop policy if exists alterar on public.documentos;
create policy alterar on public.documentos for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- Sem regra de exclusão: o aplicativo não consegue apagar linhas.

drop policy if exists ler_historico on public.documentos_historico;
create policy ler_historico on public.documentos_historico for select using (auth.uid() = user_id);

-- Guarda a versão anterior a cada alteração (últimas 30 por mês de lançamentos).
create or replace function public.guardar_versao() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into documentos_historico (user_id, id, data) values (old.user_id, old.id, old.data);
  delete from documentos_historico where seq in (
    select seq from documentos_historico where user_id = old.user_id and id = old.id order by seq desc offset 30);
  return new;
end $$;
drop trigger if exists versao on public.documentos;
create trigger versao before update on public.documentos for each row execute function public.guardar_versao();

grant select, insert, update on public.documentos to authenticated;
grant select on public.documentos_historico to authenticated;

-- ---- Etapa 2: manter ativo e excluir a própria conta (LGPD) ----
create or replace function public.ping() returns timestamptz
language sql stable security invoker set search_path = '' as $$ select now() $$;
revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

create or replace function public.apagar_minha_conta() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.documentos_historico where user_id = uid;
  delete from public.documentos where user_id = uid;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;
