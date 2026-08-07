-- Run after supabase/015_subscriptions.sql.
-- Allows manually granted beta subscriptions without Stripe or PayPal.

alter table public.subscriptions
drop constraint if exists subscriptions_provider_check;

alter table public.subscriptions
add constraint subscriptions_provider_check
check (provider in ('stripe', 'paypal', 'manual'));
