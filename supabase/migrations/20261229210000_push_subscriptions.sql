-- Langganan web push per perangkat. Anggota hanya boleh melihat dan
-- mengubah langganan miliknya sendiri di rumah tangganya.

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint push_subscriptions_endpoint_unique unique (endpoint),
  constraint push_subscriptions_endpoint_length check (char_length(endpoint) between 10 and 2048),
  constraint push_subscriptions_p256dh_length check (char_length(p256dh) between 10 and 255),
  constraint push_subscriptions_auth_length check (char_length(auth) between 8 and 255)
);

create index push_subscriptions_household_id_idx
  on public.push_subscriptions (household_id);

create index push_subscriptions_user_id_idx
  on public.push_subscriptions (user_id);

create trigger push_subscriptions_set_updated_at
before update on public.push_subscriptions
for each row execute function private.set_updated_at();

alter table public.push_subscriptions enable row level security;

revoke all on table public.push_subscriptions from anon, authenticated;
grant select, insert, update, delete on table public.push_subscriptions to authenticated;

create policy push_subscriptions_select
on public.push_subscriptions
for select
to authenticated
using (
  user_id = (select auth.uid())
  and household_id in (select private.user_household_ids())
);

create policy push_subscriptions_insert
on public.push_subscriptions
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and household_id in (select private.user_household_ids())
);

create policy push_subscriptions_update
on public.push_subscriptions
for update
to authenticated
using (
  user_id = (select auth.uid())
  and household_id in (select private.user_household_ids())
)
with check (
  user_id = (select auth.uid())
  and household_id in (select private.user_household_ids())
);

create policy push_subscriptions_delete
on public.push_subscriptions
for delete
to authenticated
using (
  user_id = (select auth.uid())
  and household_id in (select private.user_household_ids())
);
