-- Kekayaan bersih: akun aset, tenor utang, pengaturan, dan snapshot bulanan.
-- Dana darurat tetap di emergency_funds; utang tetap di running_debts.
-- Snapshot menyimpan angka jadi pada bulan itu, bukan rumus Excel.

create type public.asset_kind as enum ('cash', 'investment', 'fixed');
create type public.debt_tenor as enum ('short', 'long');

alter table public.running_debts
  add column tenor public.debt_tenor not null default 'short';

create table public.asset_accounts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null,
  kind public.asset_kind not null,
  balance bigint not null default 0,
  is_active boolean not null default true,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint asset_accounts_name_length check (char_length(btrim(name)) between 1 and 80),
  constraint asset_accounts_balance_non_negative check (balance >= 0),
  constraint asset_accounts_balance_max check (balance <= 999999999999)
);

create index asset_accounts_household_active_idx
  on public.asset_accounts (household_id, is_active, kind, name);

create table public.wealth_settings (
  household_id uuid primary key references public.households (id) on delete cascade,
  include_fixed_assets boolean not null default true,
  snapshot_day integer not null default 0,
  updated_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wealth_settings_snapshot_day_range check (snapshot_day between 0 and 28)
);

create table public.wealth_snapshots (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  month text not null,
  cash_assets bigint not null,
  invest_assets bigint not null,
  fixed_assets bigint not null,
  short_debt bigint not null,
  long_debt bigint not null,
  include_fixed_assets boolean not null,
  total_assets bigint not null,
  total_debt bigint not null,
  net_worth bigint not null,
  taken_on date not null,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wealth_snapshots_month_format check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  constraint wealth_snapshots_household_month unique (household_id, month)
);

create trigger asset_accounts_set_updated_at
before update on public.asset_accounts
for each row execute function private.set_updated_at();

create trigger wealth_settings_set_updated_at
before update on public.wealth_settings
for each row execute function private.set_updated_at();

create trigger wealth_snapshots_set_updated_at
before update on public.wealth_snapshots
for each row execute function private.set_updated_at();

alter table public.asset_accounts enable row level security;
alter table public.wealth_settings enable row level security;
alter table public.wealth_snapshots enable row level security;

revoke all on table public.asset_accounts from anon, authenticated;
revoke all on table public.wealth_settings from anon, authenticated;
revoke all on table public.wealth_snapshots from anon, authenticated;

grant select, insert, update, delete on table public.asset_accounts to authenticated;
grant select, insert, update, delete on table public.wealth_settings to authenticated;
grant select, insert, update, delete on table public.wealth_snapshots to authenticated;

create policy asset_accounts_select
on public.asset_accounts
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy asset_accounts_insert
on public.asset_accounts
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and created_by = (select auth.uid())
);

create policy asset_accounts_update
on public.asset_accounts
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy asset_accounts_delete
on public.asset_accounts
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

create policy wealth_settings_select
on public.wealth_settings
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy wealth_settings_insert
on public.wealth_settings
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and updated_by = (select auth.uid())
);

create policy wealth_settings_update
on public.wealth_settings
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (
  household_id in (select private.user_household_ids())
  and updated_by = (select auth.uid())
);

create policy wealth_settings_delete
on public.wealth_settings
for delete
to authenticated
using (household_id in (select private.user_household_ids()));

create policy wealth_snapshots_select
on public.wealth_snapshots
for select
to authenticated
using (household_id in (select private.user_household_ids()));

create policy wealth_snapshots_insert
on public.wealth_snapshots
for insert
to authenticated
with check (
  household_id in (select private.user_household_ids())
  and created_by = (select auth.uid())
);

create policy wealth_snapshots_update
on public.wealth_snapshots
for update
to authenticated
using (household_id in (select private.user_household_ids()))
with check (household_id in (select private.user_household_ids()));

create policy wealth_snapshots_delete
on public.wealth_snapshots
for delete
to authenticated
using (household_id in (select private.user_household_ids()));
