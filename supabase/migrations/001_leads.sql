-- Выполните в Supabase: SQL Editor → New query → Run

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  partner_id text,
  product_id text,
  name text not null,
  phone text not null,
  telegram text,
  comment text,
  ref text,
  source text default 'site',
  status text default 'new',
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);

alter table public.leads enable row level security;

-- Вставки только с сервера через service_role (ключ в Vercel), анонимный доступ не нужен
