-- ManyFlow: registro de disparos (rode depois do 002_post_rules.sql).
-- Guarda só o necessário para contar: conta, post, tipo, sucesso e data.
-- Nenhum dado de quem comentou é armazenado.

create table if not exists public.dispatches (
  id bigint generated always as identity primary key,
  account_id text not null references public.instagram_accounts (id) on delete cascade,
  media_id text,                                   -- null para respostas a DMs
  kind text not null check (kind in ('dm', 'comment_reply', 'dm_auto')),
  ok boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists dispatches_account_created on public.dispatches (account_id, created_at desc);
create index if not exists dispatches_account_media on public.dispatches (account_id, media_id);

alter table public.dispatches enable row level security;

grant select, insert, delete on table public.dispatches to service_role;
revoke all on table public.dispatches from anon, authenticated;

-- Resumo agregado (uma linha por conta/post/tipo/resultado).
create or replace function public.dispatch_summary(p_account text default null)
returns table (
  account_id text,
  media_id text,
  kind text,
  ok boolean,
  total bigint,
  last_7d bigint,
  last_at timestamptz
)
language sql
stable
set search_path = public
as $$
  select d.account_id, d.media_id, d.kind, d.ok,
         count(*)::bigint,
         count(*) filter (where d.created_at > now() - interval '7 days')::bigint,
         max(d.created_at)
    from public.dispatches d
   where p_account is null or d.account_id = p_account
   group by d.account_id, d.media_id, d.kind, d.ok;
$$;

revoke execute on function public.dispatch_summary(text) from public, anon, authenticated;
grant execute on function public.dispatch_summary(text) to service_role;
