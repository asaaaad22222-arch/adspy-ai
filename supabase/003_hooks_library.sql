alter table public.hooks
alter column ad_id drop not null;

alter table public.hooks
add column if not exists user_id uuid references auth.users(id) on delete cascade,
add column if not exists platform text,
add column if not exists niche text,
add column if not exists target_audience text,
add column if not exists emotion text,
add column if not exists score integer check (score is null or score between 0 and 100),
add column if not exists why_it_works text,
add column if not exists source text not null default 'library';

alter table public.hooks
drop constraint if exists hooks_hook_type_check;

alter table public.hooks
add constraint hooks_hook_type_check
check (
  hook_type in (
    'curiosity',
    'problem',
    'fear',
    'emotional',
    'benefit',
    'social proof',
    'urgency',
    'desire',
    'contrarian',
    'before/after',
    'mistake'
  )
);

create index if not exists hooks_user_created_at_idx
on public.hooks (user_id, created_at desc);

create index if not exists hooks_user_niche_idx
on public.hooks (user_id, niche);

drop policy if exists "Users can read library hooks" on public.hooks;
drop policy if exists "Users can insert library hooks" on public.hooks;
drop policy if exists "Users can update library hooks" on public.hooks;
drop policy if exists "Users can delete library hooks" on public.hooks;

create policy "Users can read library hooks"
on public.hooks for select
using (user_id = auth.uid());

create policy "Users can insert library hooks"
on public.hooks for insert
with check (user_id = auth.uid());

create policy "Users can update library hooks"
on public.hooks for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users can delete library hooks"
on public.hooks for delete
using (user_id = auth.uid());
