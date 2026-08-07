create table if not exists public.beta_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  rating integer check (rating between 1 and 5),
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.beta_feedback enable row level security;

drop policy if exists "Users can create their own beta feedback" on public.beta_feedback;
create policy "Users can create their own beta feedback"
on public.beta_feedback
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can read their own beta feedback" on public.beta_feedback;
create policy "Users can read their own beta feedback"
on public.beta_feedback
for select
to authenticated
using (auth.uid() = user_id);

create index if not exists beta_feedback_user_id_idx
on public.beta_feedback (user_id);

create index if not exists beta_feedback_created_at_idx
on public.beta_feedback (created_at desc);
