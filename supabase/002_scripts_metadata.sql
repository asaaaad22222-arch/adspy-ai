alter table public.scripts
add column if not exists product text,
add column if not exists niche text,
add column if not exists target_audience text,
add column if not exists hook_type text;

create index if not exists scripts_user_created_at_idx
on public.scripts (user_id, created_at desc);

create index if not exists scripts_user_hook_type_idx
on public.scripts (user_id, hook_type);
