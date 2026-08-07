create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'stripe' check (provider in ('stripe', 'paypal')),
  plan text not null,
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, stripe_subscription_id),
  unique (user_id, provider)
);

alter table public.subscriptions enable row level security;

drop policy if exists "Users can read their subscription" on public.subscriptions;

create policy "Users can read their subscription"
on public.subscriptions for select
using (user_id = auth.uid());

create index if not exists subscriptions_user_id_idx
on public.subscriptions (user_id);

create index if not exists subscriptions_status_idx
on public.subscriptions (status);
