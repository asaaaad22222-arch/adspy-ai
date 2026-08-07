alter table public.subscriptions
add column if not exists paypal_order_id text,
add column if not exists paypal_capture_id text;

create index if not exists subscriptions_paypal_order_id_idx
on public.subscriptions (paypal_order_id);
